"""Render this project's fixed animation and original score without a speech service."""
from pathlib import Path
import subprocess
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT))

from media_common.video_library import after_render
from vidgen import compose, ffmpeg, render
from vidgen.spec import load_project
from vidgen.timing import SceneTiming


def main() -> None:
    if not ffmpeg.have_ffmpeg():
        raise SystemExit("Install ffmpeg and ffprobe on PATH, then run python -m vidgen doctor.")

    project = load_project(HERE / "project.json")
    work = ROOT / "work" / project.slug / "offline-demo"
    music = HERE / "tide.wav"
    if not music.is_file():
        subprocess.run([sys.executable, str(HERE / "score.py")], check=True)

    # film.js draws its own captions and uses only global time. One continuous
    # pass follows the original cut in export.py without estimating speech cues.
    duration = 45.55
    scene = project.scenes[0]
    clock = SceneTiming(scene.id, start=0, duration=duration, voice_offset=0, voice_duration=0)
    page = compose.compose_scene(project, scene, clock, None, duration, work / "film.html")
    print("Rendering the music preview (540 x 960, 12 fps)...", flush=True)
    with render.Renderer(project.width, project.height, project.fps, preview=True, log=print) as renderer:
        video = renderer.render_scene(page, work / "film.mp4", duration)
    output = render.mux(video, music, ROOT / "output" / f"{project.slug}.music.preview.mp4")
    after_render(output, trial=True)
    print(output)


if __name__ == "__main__":
    main()
