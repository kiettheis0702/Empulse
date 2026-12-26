import asyncio
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

from urllib.request import Request, urlopen

from graph import ROOT, build_draft
from verify import check_mp4, sheets

COMMIT = "3541246a9c997f4b8c32f9f88f3c985d02021c79"


def progress():
    if "COMBAT_PROGRESS" in os.environ:
        Path(os.environ["COMBAT_PROGRESS"]).touch()


def should_stop(now, started, last_progress, queue_done) -> str | None:
    if queue_done:
        return "done"
    if now - started >= 7200:
        return "limit"
    if now - last_progress >= 900:
        return "idle"


def gate(gpu, cuda):
    print("GPU", gpu, "CUDA", cuda, flush=True)
    if len(gpu.splitlines()) != 1 or "A100" not in gpu or int(gpu.split(",")[-1]) < 39000:
        raise RuntimeError(f"Expected A100 >= 39000 MiB, got {gpu}")
    if not cuda or int(cuda.split(".")[0]) < 13:
        raise RuntimeError("Requires torch CUDA >= 13.0")


def storage(out):
    if not os.path.ismount("/content/drive") or shutil.disk_usage(out.parent).free < 1e9:
        raise RuntimeError("Drive missing or less than 1 GB free")
    out.mkdir(exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=out) as probe:
        probe.write(b"test")
        probe.flush()
    if shutil.disk_usage("/content").free < 60e9:
        raise RuntimeError("Need 60 GB free on /content")


def digest(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def fetch(url, path, size, sha):
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists() and path.stat().st_size == size and digest(path) == sha:
        progress()
        return
    part = path.with_suffix(".part")
    for attempt in range(4):
        try:
            offset = part.stat().st_size if part.exists() else 0
            if offset >= size:
                offset = 0
            headers = {"Range": f"bytes={offset}-"} if offset else {}
            with urlopen(Request(url, headers=headers), timeout=75) as r:
                if r.status == 200:
                    offset = 0
                elif r.status != 206 or not r.headers.get("Content-Range", "").startswith(f"bytes {offset}-"):
                    raise IOError("Bad range")
                with part.open("ab" if offset else "wb") as f:
                    while chunk := r.read(65536):
                        f.write(chunk)
                        if f.tell() // 2**24 != (f.tell()-len(chunk)) // 2**24:
                            progress()
            if part.stat().st_size != size:
                raise IOError(f"Truncated {path.name}")
            if digest(part) != sha:
                part.unlink()
                raise IOError(f"Wrong SHA {path.name}")
            part.replace(path)
            print("Verified", path.name, flush=True)
            progress()
            return
        except (OSError, KeyError) as exc:
            if attempt == 3:
                raise
            print("Retry", path.name, type(exc).__name__, flush=True)
            time.sleep(2**attempt)


def valid(path, job):
    try:
        check_mp4(path, job["length"], job["width"], job["height"])
        return True
    except ValueError:
        return False


def queue(jobs, out, render, gpu, started):
    out.mkdir(exist_ok=True)
    log = out / "run-log.json"
    history = json.loads(log.read_bytes()) if log.exists() else []
    rows = []
    previous = 0
    for job in jobs:
        t = time.monotonic()
        dest = out / (job["id"] + ".mp4")
        row = dict(job=job, gpu=gpu)
        try:
            if dest.exists() and valid(dest, job):
                row.update(status="skipped", sha256=digest(dest))
            elif t - started + previous + 300 >= 7200:
                print("Insufficient time for", job["id"], flush=True)
                break
            else:
                progress()
                src, stats = render(job)
                row.update(stats)
                check_mp4(src, job["length"], job["width"], job["height"])
                sha = digest(src)
                tmp = dest.with_suffix(".part")
                shutil.copyfile(src, tmp)
                if digest(tmp) != sha:
                    raise IOError("Drive SHA mismatch")
                tmp.replace(dest)
                row.update(status="ok", sha256=sha)
            if any(not dest.with_suffix(ext).exists() for ext in (".overview.jpg", ".contact.jpg")) or row["status"] == "ok":
                sheets(dest)
        except Exception as exc:
            row.update(status="error", error=repr(exc))
        row["seconds"] = time.monotonic() - t
        if row["status"] != "skipped":
            previous = row["seconds"]
        rows.append(row)
        temp = log.with_suffix(".tmp")
        temp.write_text(json.dumps(history + rows, indent=2), encoding="utf-8")
        temp.replace(log)
        print(row, flush=True)
        progress()
    return rows


def weights(inputs, jobs):
    native = any(j.get("draft_name") for j in jobs)
    return [r for r in json.loads((inputs / "weights.json").read_bytes())
            if native or not r["file"].startswith("model_patches/")]


def prepare(jobs, inputs, base):
    for job in jobs:
        build_draft(dict(job, prompt_file=str((inputs / job["prompt_file"]).resolve())))
        if job["lora"] != "H3_Anime_JOKER141.safetensors":
            local = inputs / job["lora"]
            if local.stat().st_size != 155109840 or digest(local) != "2d0890b4b9ce04a4f3069f34fa628d15d63c5be88513ff234affb29b645053e0":
                raise ValueError("Invalid Sakuga LoRA")
    if not shutil.which("ffmpeg") or not shutil.which("ffprobe"):
        raise RuntimeError("Need ffmpeg and ffprobe")
    code = base / "ComfyUI"
    if not code.exists():
        subprocess.run(["git", "clone", "--depth=1", "--branch", "v0.40.0",
                        "https://github.com/Comfy-Org/ComfyUI.git", code], check=True)
    if subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=code, text=True).strip() != COMMIT:
        raise RuntimeError("Unexpected ComfyUI commit")
    progress()
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", "--no-cache-dir",
                    "-r", code / "requirements.txt"], check=True)
    progress()
    for path in inputs.iterdir():
        if path.suffix in (".mp4", ".png"):
            shutil.copy(path, base / "input" / path.name)
        if path.suffix == ".safetensors":
            folder = base / "models/loras"
            folder.mkdir(parents=True, exist_ok=True)
            shutil.copy(path, folder / path.name)
    for record in weights(inputs, jobs):
        fetch(record["url"], base / "models" / record["file"], record["bytes"], record["sha256"])
    return code


def run_session(jobs, inputs: Path, drive_out: Path) -> list[dict]:
    started = float(os.getenv("COMBAT_START", time.monotonic()))
    gpu = subprocess.check_output(["nvidia-smi", "--query-gpu=name,memory.total",
                                   "--format=csv,noheader,nounits"], text=True).strip()
    print("System RAM GB", round(os.sysconf("SC_PAGE_SIZE") * os.sysconf("SC_PHYS_PAGES") / 1e9, 1))
    cuda = subprocess.check_output([sys.executable, "-c", "import torch; print(torch.version.cuda or '')"],
                                   text=True).strip()
    gate(gpu, cuda)
    storage(drive_out)
    base = inputs.parent / "runtime"
    (base / "input").mkdir(parents=True, exist_ok=True)
    jobs = [dict(j, width=1344, height=768) if j.get("draft_name") else dict(j) for j in jobs]
    if all(valid(drive_out / (j["id"] + ".mp4"), j) for j in jobs):
        return queue(jobs, drive_out, None, gpu, started)
    code = prepare(jobs, inputs, base)
    from worker import start
    with asyncio.Runner() as runner:
        render = runner.run(start(code, base, False))
        progress()
        def execute(job):
            prompt = (inputs / job["prompt_file"]).resolve()
            return runner.run(render(dict(job, prompt_file=str(prompt))))

        return queue(jobs, drive_out, execute, gpu, started)


if __name__ == "__main__":
    run_session(json.loads((ROOT / "jobs-s1.json").read_bytes()), ROOT, Path(sys.argv[1]))

