"""Build the Empire buoyancy demonstration with the verified local voice cache.

Run from the repository root:
  .venv/Scripts/python projects/empire-science-buoyancy/build_local.py compose|preview|final
No speech/image API calls are permitted in this adaptation.
"""
from pathlib import Path
import json
import sys
import urllib.request

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from vidgen import build, ffmpeg, render, tts
from vidgen.spec import load_project


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    mode = sys.argv[1] if len(sys.argv) > 1 else "compose"
    if mode not in {"compose", "preview", "final"}:
        raise SystemExit("Use compose, preview or final")
    project_path = Path(__file__).with_name("project.json")
    project = load_project(project_path)
    text = " ".join(s.narration for s in project.scenes)
    key = tts.cache_key(text, "Aoede", "+4%", "-5Hz", "gemini", "|gemini-3.1-flash-tts-preview")
    cache = ROOT / "work" / "_tts-cache" / f"{key}.json"
    if not cache.is_file():
        raise SystemExit("Required original Aoede cache is missing; no replacement voice will be generated.")
    meta = json.loads(cache.read_text(encoding="utf-8"))
    if not (cache.parent / meta["file"]).is_file() or meta.get("voice") != "Aoede":
        raise SystemExit("Original Aoede audio is unavailable.")

    def deny_network(*args, **kwargs):
        raise RuntimeError("This visual adaptation is offline; network generation is disabled.")

    urllib.request.urlopen = deny_network
    original_run = ffmpeg.run
    def serial_ffmpeg(args, **kwargs):
        return original_run(["-threads", "1", "-filter_threads", "1", "-filter_complex_threads", "1", *args], **kwargs)
    ffmpeg.run = serial_ffmpeg
    original_encoder_args = render.encoder_args
    render.encoder_args = lambda preview: [*original_encoder_args(preview), "-threads", "1"]
    if mode == "compose":
        prep = build.prepare(project_path, log=print)
        for sid, result in prep.voice.items():
            if result.voice != "Aoede" or not result.cached:
                raise RuntimeError(f"Unexpected voice for {sid}")
        print("COMPOSE_OK: cached Aoede; no remote generation.")
    else:
        result = build.build(project_path, preview=mode == "preview", log=print)
        print(result)


if __name__ == "__main__":
    main()
