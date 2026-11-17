"""Real CLI failures must be explicit and must preserve the completed video."""
from __future__ import annotations

import hashlib
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / "work/empire-buoyancy-continuous"


def sha(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def call(args: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run(args, cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=120)


def main():
    folder = WORK / "failure-probes"
    folder.mkdir(exist_ok=True)
    final = ROOT / "output/empire-buoyancy-continuous.mp4"
    before = sha(final)
    source = ROOT / "projects/empire-buoyancy-continuous/project.json"
    project = json.loads(source.read_text(encoding="utf-8"))
    project["scenes"][3]["motionCues"]["cargo"] = "cụm từ cố ý không có"
    bad_project = folder / "broken-project.json"
    bad_project.write_text(json.dumps(project, ensure_ascii=False), encoding="utf-8")
    result = call([sys.executable, "-m", "vidgen", "build", str(bad_project)])
    transcript = result.stdout + result.stderr
    assert result.returncode != 0 and "absent from narration" in transcript, transcript
    assert "[1/6]" not in transcript, "Invalid storyboard reached TTS"
    assert sha(final) == before
    results = [{"name": "invalid narration cue before TTS", "passed": True, "exit": result.returncode}]

    props = json.loads((WORK / "remotion/props.json").read_text(encoding="utf-8"))
    props["assets"]["fonts"]["900"] = "assets/intentional-missing-font.ttf"
    bad_props = WORK / "remotion/probe-missing-font.json"
    bad_props.write_text(json.dumps(props, ensure_ascii=False), encoding="utf-8")
    missing_output = folder / "missing-font-result.png"
    result = call([shutil.which("node"), "remotion/render.mjs", "still", "--props", str(bad_props),
                   "--output", str(missing_output), "--frame", "450", "--browser",
                   "C:/Program Files/Google/Chrome/Application/chrome.exe"])
    transcript = result.stdout + result.stderr
    (folder / "missing-font.log").write_text(transcript, encoding="utf-8")
    assert result.returncode != 0 and not missing_output.exists(), transcript
    assert "Error" in transcript, transcript
    assert sha(final) == before
    results.append({"name": "missing brand font fails real Chrome render instead of silent fallback", "passed": True, "exit": result.returncode})

    silent = WORK / "remotion/silent.mp4"
    stamp_before = (sha(silent), silent.stat().st_mtime_ns)
    result = call([sys.executable, "-m", "vidgen", "build", str(source)])
    assert result.returncode == 0 and "cache verified" in result.stdout, result.stdout + result.stderr
    assert (sha(silent), silent.stat().st_mtime_ns) == stamp_before
    assert sha(final) == before
    results.append({"name": "repeat real build reuses unchanged silent video and preserves identical MP4", "passed": True})
    (folder / "result.json").write_text(json.dumps(results, indent=2), encoding="utf-8")
    print(json.dumps(results, indent=2))


if __name__ == "__main__":
    main()
