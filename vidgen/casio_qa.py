"""Audit a full Casio export against its composed scene timelines (offline)."""
from __future__ import annotations

import argparse
import json
import math
from pathlib import Path
import re
import subprocess

import numpy as np

from .casio import prepare_lesson
from .spec import load_project

ROOT = Path(__file__).resolve().parents[1]
# Fixed fx-580VN X locations, independent of the browser's active-key lookup.
KEYS = {"SHIFT": (54,302), "ALPHA": (101,302), "MENU": (273,302), "▶": (231,321),
        "CALC": (109,368), "x": (317,368), "frac": (57,412), "x²": (161,412),
        "ln": (317,412), "(-)": (57,456), "°′″": (109,456), "x⁻¹": (161,456),
        "sin": (213,456), "cos": (265,456), "tan": (317,456), ")": (213,500)}
for i, row in enumerate(["7 8 9 DEL AC", "4 5 6 × ÷", "1 2 3 + −", "0 . EXP Ans ="]):
    for j, key in enumerate(row.split()):
        KEYS[key] = (63+j*62, 550+i*53)


def _lcd(frame, box):
    # Pool to cells larger than a dot. This compensates for scaling and H.264.
    x, y, w, h = box
    ys = y + (np.arange(144) + .5) * h / 144
    xs = x + (np.arange(384) + .5) * w / 384
    pixels = frame[ys.astype(int)[:, None], xs.astype(int), 1].astype(float)
    return np.maximum(210-pixels, 0).reshape(36,4,96,4).mean(axis=(1,3))[1:-1,1:-1]


def compare(frame, key, guided):
    x, y, scale = (66,763,1.12) if guided else (334,765,1)
    u, v = KEYS[key]
    cx, cy = round(x+u*scale), round(y+v*scale)
    r,g,b = frame[cy-10:cy+10, cx-12:cx+12].transpose(2,0,1)
    hot = ((r>210) & (g>113) & (b<118)).mean()
    big = _lcd(frame, (117,380 if guided else 419,808,304))
    small = _lcd(frame, (x+37*scale,y+123*scale,300*scale,119*scale))
    similarity = (big*small).sum()/max(1,math.sqrt((big**2).sum()*(small**2).sum()))
    return round(float(hot),3), round(float(similarity),3)


def snapshots(mp4, indices):
    expr = "+".join(f"eq(n\\,{idx})" for idx in indices)
    cmd = ["ffmpeg","-v","error","-threads","2","-i",str(mp4),"-filter_threads","1",
           "-vf","select="+expr,"-fps_mode","passthrough","-pix_fmt","rgb24","-f","rawvideo","-"]
    with subprocess.Popen(cmd, stdout=subprocess.PIPE) as proc:
        for idx in indices:
            data = proc.stdout.read(1080*1920*3)
            if len(data) != 1080*1920*3:
                raise ValueError(f"Thiếu khung hình {idx}")
            yield np.frombuffer(data, np.uint8).reshape(1920,1080,3)
        if proc.wait():
            raise ValueError("Không giải mã được MP4")


def read_timeline(p, work):
    events = []
    start = 0
    for sc in p.scenes:
        html = (work/"scenes"/(sc.id+".html")).read_text("utf-8")
        def read(name):
            return json.JSONDecoder().raw_decode(html.split("window.__"+name+"=",1)[1])[0]
        timing, data = read("TIMING"), read("SCENE")["data"]
        if abs(start-timing["start"]) > .002:
            raise ValueError(f"{sc.id}: mốc cảnh không liên tục")
        if sc.kind == "casio":
            steps = data["steps"]
            expected = sc.data["steps"]
            if [{k:v for k,v in s.items() if k!="t"} for s in steps] != expected:
                raise ValueError(f"{sc.id}: chuỗi phím đã thay đổi, cần compose lại")
            if steps[-1]["t"] + 1.59 > timing["duration"]:
                raise ValueError(f"{sc.id}: thời gian giữ kết quả quá ngắn")
            for step in steps:
                at = round(timing["start"]+step["t"],4)
                frame = math.ceil((at+.045)*p.fps)
                events.append((frame, sc.id, at, step["key"]))
        start += timing["duration"]
    return events, start


def check(project, mp4=None):
    p = load_project(project)
    prepare_lesson(p)
    work = ROOT / "work" / p.slug
    mp4 = Path(mp4) if mp4 else ROOT/"output"/(p.slug+".mp4")
    events, total = read_timeline(p, work)
    meta = json.loads(subprocess.check_output(
        ["ffprobe","-v","error","-show_streams","-of","json",str(mp4)]))
    streams = {s["codec_type"]:s for s in meta["streams"]}
    vid = streams["video"]
    if (vid["width"], vid["height"]) != (1080,1920):
        raise ValueError("Cần bản dọc 1080 × 1920")
    errors = []
    if int(vid["nb_frames"]) != round(total*p.fps):
        errors.append("Sai số khung hình so với timeline")
    if abs(float(streams["audio"]["duration"])-total) > 1/p.fps:
        errors.append("Lệch thời lượng âm thanh")
    if streams.get("subtitle",{}).get("tags",{}).get("language") != "vie":
        errors.append("Thiếu phụ đề tiếng Việt")
    else:
        embedded = subprocess.check_output(
            ["ffmpeg","-v","error","-i",str(mp4),"-map","0:s:0","-f","srt","-"]).decode("utf8")
        expected = mp4.with_suffix(".srt").read_text("utf-8-sig")
        def cues(srt):
            return [tuple(block.splitlines()[1:]) for block in re.split(r"\n\s*\n",srt.strip().replace("\r",""))]
        if not expected.strip() or cues(embedded) != cues(expected):
            errors.append("Nội dung hoặc mốc phụ đề khác SRT")
    guided = p.stage.get("casio_layout") == "guided"
    results = []
    frames = snapshots(mp4, [e[0] for e in events])
    for frame, (idx, scene, at, key) in zip(frames, events, strict=True):
        hot, lcd = compare(frame,key,guided)
        results.append(dict(scene=scene,frame=idx,at=at,key=key,hot=hot,lcd=lcd))
        if hot < .25:
            errors.append(f"{scene} {at}s: phím {key} không sáng đúng vị trí ({hot})")
        if lcd < .80:
            errors.append(f"{scene} {at}s: hai LCD không khớp ({lcd})")
    return {"file":str(mp4),"frames":int(vid["nb_frames"]),"presses":len(results),
            "errors":errors,"events":results}


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("project",type=Path)
    ap.add_argument("--mp4",type=Path)
    args = ap.parse_args()
    report = check(args.project,args.mp4)
    target = ROOT/"work"/load_project(args.project).slug/"casio-qa.json"
    target.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf8")
    print(report["frames"],"frames,",report["presses"],"keys,",len(report["errors"]),"issues",target)
    for error in report["errors"][:12]:
        print(error)
    return int(bool(report["errors"]))


if __name__ == "__main__":
    raise SystemExit(main())
