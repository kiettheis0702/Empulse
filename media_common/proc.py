"""Run a foreground process for the lifetime of its CLI launcher."""
import os
import signal
import subprocess
import warnings


def _windows_job():
    import ctypes as ct
    from ctypes.wintypes import DWORD, HANDLE, LARGE_INTEGER, ULONG

    class BasicLimits(ct.Structure):
        _fields_ = [
            ("PerProcessUserTimeLimit", LARGE_INTEGER), ("PerJobUserTimeLimit", LARGE_INTEGER),
            ("LimitFlags", DWORD), ("MinimumWorkingSetSize", ct.c_size_t),
            ("MaximumWorkingSetSize", ct.c_size_t), ("ActiveProcessLimit", DWORD),
            ("Affinity", ct.c_size_t), ("PriorityClass", DWORD), ("SchedulingClass", DWORD),
        ]

    class ExtendedLimits(ct.Structure):
        _fields_ = [("BasicLimitInformation", BasicLimits), ("IoInfo", ct.c_ulonglong * 6),
                    ("MemoryLimits", ct.c_size_t * 4)]

    kernel = ct.WinDLL("kernel32", use_last_error=True)
    kernel.CreateJobObjectW.restype = HANDLE
    kernel.SetInformationJobObject.argtypes = (HANDLE, ct.c_int, ct.c_void_p, ULONG)
    kernel.AssignProcessToJobObject.argtypes = (HANDLE, HANDLE)
    kernel.CloseHandle.argtypes = (HANDLE,)
    limits = ExtendedLimits()
    limits.BasicLimitInformation.LimitFlags = 0x2000  # JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE
    job = kernel.CreateJobObjectW(None, None)
    if not job:
        raise ct.WinError(ct.get_last_error())
    if not kernel.SetInformationJobObject(job, 9, ct.byref(limits), ct.sizeof(limits)):
        error = ct.WinError(ct.get_last_error())
        kernel.CloseHandle(job)
        raise error
    return kernel, job


def _assign(kernel, job, child):
    import ctypes as ct

    if not kernel.AssignProcessToJobObject(job, child._handle):
        raise ct.WinError(ct.get_last_error())


class ProcessTree:
    """Interactive child with mandatory containment on Windows. Close even after EOF."""

    def __init__(self, cmd, **options):
        self._job = None
        if os.name != "nt":
            self.child = subprocess.Popen(cmd, start_new_session=True, **options)
            return

        import ctypes as ct
        from ctypes.wintypes import HANDLE

        # Popen closes the primary thread handle. Resume the suspended process only
        # after assigning the job, so even a fast launcher cannot escape via a fork.
        resume = ct.WinDLL("ntdll").NtResumeProcess
        resume.argtypes = (HANDLE,)
        resume.restype = ct.c_long
        kernel, job = _windows_job()
        try:
            self.child = subprocess.Popen(cmd, creationflags=0x00000004, **options)  # CREATE_SUSPENDED
            try:
                _assign(kernel, job, self.child)
                if resume(self.child._handle) != 0:
                    raise OSError("Could not resume child process")
            except BaseException:
                self.child.kill()
                self.child.wait()
                raise
            self._job = kernel, job
        except BaseException:
            kernel.CloseHandle(job)
            raise

    def close(self):
        if os.name == "nt":
            if self._job:
                kernel, job = self._job
                self._job = None
                kernel.CloseHandle(job)
        else:
            try:
                os.killpg(self.child.pid, signal.SIGKILL)
            except ProcessLookupError:
                pass
        self.child.wait()


def _run_windows(cmd, cwd):
    job = None
    try:
        try:
            kernel, job = _windows_job()
        except OSError as exc:
            warnings.warn(f"Cannot configure launcher job: {exc}")
        with subprocess.Popen(cmd, cwd=cwd) as child:
            if job:
                try:
                    _assign(kernel, job, child)
                except OSError as exc:
                    warnings.warn(f"Cannot assign child to launcher job: {exc}")
            try:
                return child.wait()
            except KeyboardInterrupt:
                # The console normally delivers Ctrl+C to both processes.
                if child.poll() is None:
                    child.terminate()
                return child.wait()
    finally:
        if job:
            kernel.CloseHandle(job)


def run_tied(cmd: list[str], cwd: os.PathLike | str) -> int:
    """Wait for the child, forwarding termination from the foreground CLI."""
    if os.name == "nt":
        return _run_windows(cmd, cwd)

    with subprocess.Popen(cmd, cwd=cwd, start_new_session=True) as child:
        def forward(signum, frame):
            child.send_signal(signum)

        previous = {}
        try:
            for sig in (signal.SIGINT, signal.SIGTERM):
                previous[sig] = signal.signal(sig, forward)
            return child.wait()
        finally:
            for sig, handler in previous.items():
                signal.signal(sig, handler)
