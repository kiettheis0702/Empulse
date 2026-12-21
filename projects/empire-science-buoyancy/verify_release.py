"""Decode the final MP4 independently and record evidence for the handoff."""
from pathlib import Path
import hashlib
import json
import subprocess
import sys
from PIL import Image, ImageDraw, ImageOps, ImageStat

ROOT = Path(__file__).resolve().parents[2]
VIDEO = ROOT/"output"/"empire-science-buoyancy.mp4"
OUT = ROOT/"output"/"empire-science-buoyancy-review"


def sha(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def run(args):
    p = subprocess.run(args,capture_output=True)
    if p.returncode:
        raise RuntimeError(p.stderr.decode("utf-8","replace")[-2000:])
    return p


def timing_from_html(path):
    source = path.read_text(encoding="utf-8")
    return json.JSONDecoder().raw_decode(source.split("window.__TIMING=", 1)[1])[0]


def subtitle_text(path):
    blocks = path.read_text(encoding="utf-8").strip().split("\n\n")
    return " ".join(" ".join(block.splitlines()[2:]) for block in blocks)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    info=json.loads(run(["ffprobe","-v","error","-show_streams","-show_format","-of","json",str(VIDEO)]).stdout)
    v=next(s for s in info["streams"] if s["codec_type"]=="video")
    a=next(s for s in info["streams"] if s["codec_type"]=="audio")
    assert (v["width"],v["height"],v["r_frame_rate"]) == (1080,1920,"30/1")
    assert v["codec_name"]=="h264" and a["codec_name"]=="aac"
    run(["ffmpeg","-v","error","-threads","1","-i",str(VIDEO),"-f","null","-"])
    current=json.loads((ROOT/"work/empire-science-buoyancy/build.json").read_text(encoding="utf-8"))
    old=json.loads((ROOT/"work/release-khoa-hoc-tau-thep/build.json").read_text(encoding="utf-8"))
    project=json.loads((ROOT/"projects/empire-science-buoyancy/project.json").read_text(encoding="utf-8"))
    original=json.loads((ROOT/"projects/max-khoa-hoc-tau-thep/production-v2.json").read_text(encoding="utf-8"))
    assert [s["narration"] for s in project["scenes"]]==[s["narration"] for s in original["scenes"]]
    assert not current["warnings"]
    assert all(s["tts"]["voice"]=="Aoede" and s["tts"]["cached"] for s in current["scenes"])
    voice_equal=sha(ROOT/"work/empire-science-buoyancy/audio/voice.wav")==sha(ROOT/"work/release-khoa-hoc-tau-thep/audio/voice.wav")
    subtitle_equal=(ROOT/"output/empire-science-buoyancy.srt").read_bytes()==(ROOT/"output/final/production-v2/release-khoa-hoc-tau-thep.srt").read_bytes()
    narration=" ".join(s["narration"] for s in project["scenes"])
    subtitle_content_equal=subtitle_text(ROOT/"output/empire-science-buoyancy.srt")==subtitle_text(ROOT/"output/final/production-v2/release-khoa-hoc-tau-thep.srt")==narration
    word_timing_equal=all(
        timing_from_html(ROOT/f"work/empire-science-buoyancy/scenes/{s['id']}.html")["words"]
        ==timing_from_html(ROOT/f"work/release-khoa-hoc-tau-thep/scenes/{s['id']}.html")["words"]
        for s in current["scenes"]
    )
    timeline_equal=[(s["id"],s["start"],s["duration"]) for s in current["scenes"]]==[(s["id"],s["start"],s["duration"]) for s in old["scenes"]]
    frames=[]
    for i,s in enumerate(current["scenes"]):
        t=s["start"]+max(.1,s["duration"]-.6)
        frame=OUT/f"final-{s['id']}.jpg"
        run(["ffmpeg","-v","error","-y","-threads","1","-ss",str(t),"-i",str(VIDEO),"-frames:v","1","-q:v","2","-threads","1",str(frame)])
        im=Image.open(frame)
        assert min(ImageStat.Stat(im).stddev)>5, f"Blank frame: {s['id']}"
        frames.append((s["id"],frame,t))
    sheet=Image.new("RGB",(1080,1320),"#e8e8e8")
    draw=ImageDraw.Draw(sheet)
    for i,(name,frame,t) in enumerate(frames):
        im=ImageOps.contain(Image.open(frame).convert("RGB"),(348,620))
        x=(i%3)*360+6;y=(i//3)*660+30
        sheet.paste(im,(x,y));draw.text((x,y-21),f"{name} | {t:.2f}s",fill="#01193d")
    sheet.save(OUT/"final-contact-sheet.jpg",quality=93)
    loudness=run(["ffmpeg","-hide_banner","-nostats","-threads","1","-i",str(VIDEO),"-af","ebur128=peak=true","-f","null","-"])
    audio_log=loudness.stderr.decode("utf-8","replace")
    (OUT/"audio-analysis.txt").write_text(audio_log,encoding="utf-8")
    record={
        "video":str(VIDEO),"sha256":sha(VIDEO),"size_bytes":VIDEO.stat().st_size,
        "duration":float(info["format"]["duration"]),"resolution":[v["width"],v["height"]],
        "fps":v["r_frame_rate"],"codec":v["codec_name"],"audio_codec":a["codec_name"],
        "full_decode":"PASS","original_narration_preserved":True,"voice_pcm_file_identical":voice_equal,
        "srt_identical":subtitle_equal,"timeline_identical":timeline_equal,
        "subtitle_content_identical":subtitle_content_equal,"word_timing_identical":word_timing_equal,
        "subtitle_difference":"Cue grouping changes with the template's 36-character line limit; spoken text and word timings must remain identical.",
        "tts":current["scenes"][0]["tts"],"warnings":current["warnings"],
        "frames":[{"scene":name,"path":str(path),"time":t} for name,path,t in frames],
        "layout_qa":str(OUT/"motion-qa.json"),
        "audio_review_reference":str(ROOT/"docs/audio-review/release-khoa-hoc-tau-thep.md"),
        "limitation":"Word timings are pause estimates inherited from the original video, not forced-alignment ground truth.",
        "brand_logo_source":"https://drive.google.com/file/d/1aQLhyWQaURu3fnJqfGY6MpeFvM1cN614/view",
        "template":"empire/science-lab"
    }
    (OUT/"release-qa.json").write_text(json.dumps(record,ensure_ascii=False,indent=2),encoding="utf-8")
    print(json.dumps({k:record[k] for k in ["duration","resolution","fps","size_bytes","full_decode","voice_pcm_file_identical","srt_identical","subtitle_content_identical","word_timing_identical","timeline_identical","warnings"]}))
    print(audio_log[audio_log.rfind("Summary:"):])
    assert voice_equal and timeline_equal and subtitle_content_equal and word_timing_equal, "Adaptation differs from original speech or word timing"


if __name__=="__main__":
    main()
