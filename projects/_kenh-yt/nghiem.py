"""Nghiệm thu một phim: stats + qa + trung -> render -> kiểm MP4 -> bảng khung từ MP4.
Dùng: python nghiem.py <slug> [--chi-kiem]   Kết quả: work/<slug>/nghiem.txt, nghiem-1.jpg, nghiem-2.jpg"""
import json, re, subprocess, sys
from pathlib import Path
R = Path(__file__).resolve().parents[2]; S = sys.argv[1]; W = R/"work"/S; W.mkdir(parents=True, exist_ok=True); log = []; bad = []
def ghi(*a): s = " ".join(map(str, a)); print(s, flush=True); log.append(s); (W/"nghiem.txt").write_text("\n".join(log), "utf-8")
def sh(*c):
    p = subprocess.run([str(x) for x in c], capture_output=True, text=True, encoding="utf-8", errors="replace"); return p.returncode, p.stdout+p.stderr
def kz(*a): return sh(sys.executable, "-X", "utf8", R/"projects/_kenh-yt/kz.py", *a)
from concurrent.futures import ThreadPoolExecutor
def buoc(c):
    for lan in range(3):
        rc, o = kz(*c)
        if rc == 0: break
    return c, rc, o
if "--chi-kiem" not in sys.argv:
    with ThreadPoolExecutor(5) as ex: kq = list(ex.map(buoc, [["stats", S], ["trung", S], ["qa", S], ["qa", S, "--chu", "vi"], ["render", S]]))
    for c, rc, o in kq:
        last = [x for x in o.strip().splitlines() if x][-1:] or [""]; ghi(" ".join(c), "| rc", rc, "|", last[0])
        if rc: bad.append(c[0]); [ghi("   ", x) for x in o.splitlines() if "LỖI" in x or "KHUNG" in x or "ĐỨNG" in x][:12]
        if rc and c[0] == "render": ghi("HỎNG", o[-600:]); sys.exit(1)
f = R/"output/kenh-yt"/f"{S}.chua-giong.mp4"
rc, o = sh("ffprobe", "-v", "error", "-show_entries", "format=duration,size:stream=codec_name,width,height,r_frame_rate,channels,nb_frames", "-of", "json", f); d = json.loads(o); dur = float(d["format"]["duration"]); v = d["streams"][0]
ghi(f"{f.name} {dur:.1f}s {int(d['format']['size'])/1e6:.0f}MB {v['width']}x{v['height']} {v['r_frame_rate']} {[s['codec_name'] for s in d['streams']]}")
if (v["width"], v["height"], v["r_frame_rate"]) != (1920, 1080, "30/1") or len(d["streams"]) < 3: bad.append("thông số")
rc, o = sh("ffmpeg", "-hide_banner", "-nostats", "-i", f, "-vf", "scale=480:-2,blackdetect=d=0.4:pix_th=0.06,freezedetect=n=0.0004:d=2.5", "-af", "ebur128=peak=true", "-f", "null", "-")
t = o.splitlines(); er = [x for x in t if re.search(r"error|invalid|corrupt", x, re.I)]
ghi("giải mã rc", rc, "lỗi", len(er)); bad += ["giải mã"] if rc or er else []
prj = json.loads((R/"projects"/S/"project.json").read_text("utf-8")); rc2, st = kz("stats", S)
tl = [(m[3], float(m[1]), float(m[2])) for m in re.finditer(r"^\s*([\d.]+)s\s+([\d.]+)s\s+\d+ \S+\s+\S+\s+(\S+)", st, re.M)]
def canh(x): return next((f"{i}+{x-a:.1f}" for i, a, n in tl if a <= x < a+n), "?")
for x in t:
    if m := re.search(r"black_start:([\d.]+) black_end:([\d.]+)", x): ghi("  ĐEN", canh(float(m[1])), f"{float(m[2])-float(m[1]):.1f}s")
    if m := re.search(r"freeze_start: ([\d.]+)", x): fs = float(m[1])
    if m := re.search(r"freeze_duration: ([\d.]+)", x): ghi("  ĐỨNG", canh(fs), m[1]+"s")
I = [x for x in t if re.search(r"^\s+I:", x)][-1:]; P = [x for x in t if "Peak:" in x][-1:]; ghi("âm", *(x.strip() for x in I+P))
from PIL import Image, ImageDraw, ImageFont
import io
def g(x): return subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{x:.2f}", "-i", str(f), "-frames:v", "1", "-vf", "scale=288:162", "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True).stdout
mk = [(i, a+q*n) for i, a, n in tl for q in (.08, .5, .93)]
with ThreadPoolExecutor(6) as ex: im = list(ex.map(g, [x for _, x in mk]))
ft = ImageFont.truetype(str(R/"templates/_shared/fonts/BeVietnamPro-SemiBold.ttf"), 13); half = -(-len(tl)//2)*3
for k in (0, 1):
    part = list(zip(mk, im))[k*half:(k+1)*half]; rows = -(-len(part)//9); s = Image.new("RGB", (9*288+16, rows*180), "#111"); dr = ImageDraw.Draw(s)
    for j, ((i, x), b) in enumerate(part):
        X, Y = j%9*288+j%9//3*8, j//9*180
        if b: s.paste(Image.open(io.BytesIO(b)), (X, Y+18))
        if j%3 == 0: dr.text((X+3, Y+1), i, "#fff", font=ft)
    s.save(W/f"nghiem-{k+1}.jpg", quality=86)
ghi(f"{len(tl)} cảnh · KẾT LUẬN", "ĐẠT" if not bad else "CÓ LỖI: "+", ".join(bad))
