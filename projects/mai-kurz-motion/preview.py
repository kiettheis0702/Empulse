"""Offline excerpt test. From repo root, run this script with --compose, then --render.
Uses the two existing videos for comparison, with their internal demo audio.
"""
from pathlib import Path
import argparse
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from vidgen import compose, render, subtitles
from vidgen.edit import parse_srt_cues
from vidgen.spec import load_project
from vidgen.timing import scene_timeline

PROJECT = load_project(Path(__file__).with_name("project.json"))
WORK = ROOT / "work" / PROJECT.slug
OUT = ROOT / "output"


def ff(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-y", *map(str, args)], check=True, cwd=ROOT)


def verify_frames(video, expected):
    count = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0",
                                     "-show_entries", "stream=nb_frames", "-of", "default=nw=1:nk=1", video])
    if int(count) != expected:
        raise ValueError(f"{video}: expected {expected} frames, got {count.strip()!r}")


def prepare():
    timeline = scene_timeline([(s.id, [], s.target_duration) for s in PROJECT.scenes], lead_in=0, tail=0)
    for scene, timing in zip(PROJECT.scenes, timeline):
        compose.compose_scene(PROJECT, scene, timing, None, timeline[-1].end,
                              WORK / "scenes" / f"{scene.id}.html", timeline=timeline)
    return timeline


def draw():
    timeline = prepare()
    with render.Renderer(PROJECT.width, PROJECT.height, PROJECT.fps, log=print) as engine:
        for scene in PROJECT.scenes:
            engine.render_scene(WORK / "scenes" / f"{scene.id}.html", WORK / f"{scene.id}.mp4",
                                scene.target_duration, force=True)
    tracks, originals, new = [], [], []
    for sc, timing in zip(PROJECT.scenes, timeline):
        src = OUT / (sc.data["source"] + ".mp4")
        start, length = sc.data["start"], sc.target_duration
        # Keep a verbatim sidecar even where the illustration uses shorter labels.
        for cue in parse_srt_cues(src.with_suffix(".srt").read_text(encoding="utf-8-sig")):
            if start <= cue.t0 < cue.t1 <= start + length:
                cue.t0 -= start
                cue.t1 -= start
                for word in cue.words:
                    word.t0 -= start
                    word.t1 -= start
                timing.cues.append(cue)
        video, audio = WORK / f"{sc.id}-old.mp4", WORK / f"{sc.id}.wav"
        frames = render.frame_count(length, PROJECT.fps)
        ff("-ss", start, "-i", src, "-frames:v", frames, "-an",
           "-vf", f"fps={PROJECT.fps}:start_time=0,scale=540:960",
           "-c:v", "libx264", "-threads", 2, "-preset", "veryfast", "-crf", 16, video)
        verify_frames(video, frames)
        # Remove the next scene's transition sound at the end of the HAD excerpt.
        fade = "afade=out:st=9.30:d=0.066" if sc.id == "had" else f"afade=out:st={length-.015}:d=0.015"
        ff("-ss", start, "-i", src, "-t", length, "-vn", "-ar", 48000, "-ac", 2,
           "-af", f"afade=in:d=0.012,{fade}", "-c:a", "pcm_s24le", audio)
        tracks.extend(["-i", audio])
        originals.append(video)
        new.append(WORK / f"{sc.id}.mp4")
    render.concat_videos(originals, WORK / "before.mp4")
    render.concat_videos(new, WORK / "after.mp4")
    ff(*tracks, "-filter_complex", "[0:a][1:a]concat=n=2:v=0:a=1", "-c:a", "pcm_s24le", WORK / "mix.wav")
    preview = OUT / f"{PROJECT.slug}.preview.mp4"
    render.mux(WORK / "after.mp4", WORK / "mix.wav", preview)
    font = "projects/mai-qkht-kurz/fonts/BeVietnamPro-Bold.ttf"
    graph = ("[1:v]scale=540:960[new];[0:v][new]hstack=shortest=1,pad=1080:1040:0:80:color=0x101627,"
             f"drawtext=fontfile={font}:text='A   /   GỐC':x=270-tw/2:y=23:fontsize=30:fontcolor=white,"
             f"drawtext=fontfile={font}:text='B   /   MỚI':x=810-tw/2:y=23:fontsize=30:fontcolor=0x80FFCE,"
             "drawbox=x=539:y=0:w=2:h=ih:color=0x101627:t=fill[compare]")
    comparison = OUT / f"{PROJECT.slug}.ab.preview.mp4"
    ff("-i", WORK / "before.mp4", "-i", preview, "-filter_complex", graph,
       "-map", "[compare]", "-map", "1:a", "-c:a", "copy", "-c:v", "libx264", "-threads", 2,
       "-preset", "veryfast", "-crf", 16, "-movflags", "+faststart", comparison)
    expected = sum(render.frame_count(s.target_duration, PROJECT.fps) for s in PROJECT.scenes)
    verify_frames(preview, expected)
    verify_frames(comparison, expected)
    preview.with_suffix(".srt").write_text(subtitles.to_srt(timeline), encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    action = parser.add_mutually_exclusive_group(required=True)
    action.add_argument("--compose", action="store_true")
    action.add_argument("--render", action="store_true")
    args = parser.parse_args()
    draw() if args.render else prepare()
