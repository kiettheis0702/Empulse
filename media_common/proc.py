"""Run a foreground process for the lifetime of its CLI launcher."""
import os
import signal
import subprocess
import warnings


def _run_windows(cmd, cwd):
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
    try:
        # JobObjectExtendedLimitInformation = 9. Configure before spawning the child.
        ready = job and kernel.SetInformationJobObject(job, 9, ct.byref(limits), ct.sizeof(limits))
        if not ready:
            warnings.warn(f"Cannot configure launcher job: {ct.WinError(ct.get_last_error())}")
        with subprocess.Popen(cmd, cwd=cwd) as child:
            if ready and not kernel.AssignProcessToJobObject(job, child._handle):
                warnings.warn(f"Cannot assign child to launcher job: {ct.WinError(ct.get_last_error())}")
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
