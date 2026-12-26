"""Use one PromptExecutor for all jobs. --check substitutes model names only."""
import asyncio
import json
import sys
import tempfile
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from graph import ROOT, build_draft, build_native


async def start(code, base, check):
    sys.path.insert(0, str(code))
    sys.argv = ["main.py", "--offline", "--disable-all-custom-nodes", "--disable-assets",
                "--base-directory", str(base)] + (["--cpu"] if check else [])
    import comfy.options
    comfy.options.enable_args_parsing()
    import folder_paths, nodes, execution, server
    from app.assets.manager import default_asset_manager

    assets = default_asset_manager()
    srv = server.PromptServer(asyncio.get_running_loop(), assets)
    await nodes.init_extra_nodes(init_custom_nodes=False, init_api_nodes=False)
    folder_paths.set_input_directory(str(base / "input"))
    folder_paths.set_output_directory(str(base / "output"))
    if check:
        names = {}
        for record in json.loads((ROOT / "weights.json").read_bytes()):
            kind, name = record["file"].split("/")
            names.setdefault(kind, []).append(name)
        names["loras"].append("sakuga_staging_r16.safetensors")
        real = folder_paths.get_filename_list
        folder_paths.get_filename_list = lambda k: names[k] if k in names else real(k)
    engine = execution.PromptExecutor(srv, cache_type=execution.CacheType.CLASSIC,
                                      cache_args={"lru": 0, "ram": 0, "ram_inactive": 0},
                                      asset_manager=assets)

    async def render(job):
        g = build_native(job, job["draft_name"]) if job.get("draft_name") else build_draft(job)
        key = job["id"]
        valid, err, outs, bad = await execution.validate_prompt(key, g, None)
        if not valid or bad or set(outs) != {"92"}:
            raise RuntimeError((err, bad, outs))
        if check:
            print("Graph OK", len(g), "nodes schema only", key, flush=True)
            return
        import torch
        import comfy.utils
        from session import progress
        times = []

        def step(value, total, *args, **kwargs):
            progress()
            if total == 20:
                times.append(time.monotonic())
                print(key, value, "/", total, flush=True)

        comfy.utils.set_progress_bar_global_hook(step)
        torch.cuda.reset_peak_memory_stats()
        prefix = f"{key}-{time.time_ns()}"
        g["92"]["inputs"]["filename_prefix"] = prefix
        await engine.execute_async(g, key, extra_data={}, execute_outputs=outs)
        if not engine.success:
            raise RuntimeError(str(engine.status_messages)[-1500:])
        path, = (base / "output").glob(prefix + "*.mp4")
        return path, dict(peak_mib=torch.cuda.max_memory_allocated() / 2**20,
                          seconds_per_step=(times[-1]-times[0])/(len(times)-1) if len(times)>1 else None)
    return render


if __name__ == "__main__":
    from PIL import Image
    import subprocess

    if sys.argv[1] != "--check":
        raise SystemExit("Usage: worker.py --check COMFY_DIRECTORY")
    code = Path(sys.argv[2]).resolve()
    with tempfile.TemporaryDirectory() as tmp:
        base = Path(tmp)
        inputs = base / "input"
        inputs.mkdir()
        for name in ("sheet-1.png", "sheet-2.png", "s1-contact.png"):
            Image.new("RGB", (160, 90)).save(inputs / name)
        subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "color=s=160x90:d=1",
                        "-threads", "1", str(inputs / "s1-draft.mp4")], check=True)
        jobs = json.loads((ROOT / "jobs-s1.json").read_bytes())
        with asyncio.Runner() as runner:
            render = runner.run(start(code, base, True))
            for job in jobs + [dict(jobs[0], id="native", draft_name="s1-draft.mp4")]:
                runner.run(render(job))

