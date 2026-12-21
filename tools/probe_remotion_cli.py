"""Real CLI failure/rerun probes against the completed quiz, without changing its spec."""
import hashlib
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def digest(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main() -> None:
    evidence = ROOT / "work/empire-remotion-cli-probes"
    evidence.mkdir(parents=True, exist_ok=True)
    project = ROOT / "projects/empire-remotion-quiz/project.json"
    final = ROOT / "output/empire-remotion-quiz.mp4"
    silent = ROOT / "work/empire-remotion-quiz/remotion/silent.mp4"
    env = {**os.environ, "PYTHONIOENCODING": "utf-8"}

    def call(name: str, arguments: list[str], overrides: dict | None = None):
        result = subprocess.run([sys.executable, "-m", "vidgen", *arguments], cwd=ROOT,
                                env={**env, **(overrides or {})}, capture_output=True,
                                text=True, encoding="utf-8", errors="replace")
        text = result.stdout + result.stderr
        (evidence / f"{name}.log").write_text(text, encoding="utf-8")
        return result.returncode, text

    data = json.loads(project.read_text(encoding="utf-8"))
    data["slug"] = "empire-remotion-invalid-probe"
    data["scenes"][0]["visual"] = "misspelled-visual"
    bad = evidence / "invalid.json"
    bad.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    code, output = call("invalid-visual", ["build", str(bad)])
    assert code == 2 and "unknown visual" in output and "[1/6]" not in output

    before = {"final": digest(final), "silent": digest(silent)}
    code, output = call("missing-browser", ["build", str(project), "--force"],
                        {"VIDGEN_REMOTION_BROWSER": str(evidence / "browser-not-installed.exe")})
    assert code == 2 and "VIDGEN_REMOTION_BROWSER not found" in output
    assert before == {"final": digest(final), "silent": digest(silent)}

    timestamp = silent.stat().st_mtime_ns
    code, output = call("cache-rerun", ["build", str(project)])
    assert code == 0 and "Remotion: cache verified" in output
    assert timestamp == silent.stat().st_mtime_ns and digest(silent) == before["silent"]
    result = {"invalid_visual_fails_before_tts": True, "missing_browser_exit_code": 2,
              "previous_outputs_preserved_on_error": True, "cache_rerun": True,
              "final_sha256": digest(final), "final_bytes_identical_after_rerun": digest(final) == before["final"]}
    (evidence / "results.json").write_text(json.dumps(result, indent=2), encoding="utf-8")
    print(json.dumps(result))


if __name__ == "__main__":
    main()
