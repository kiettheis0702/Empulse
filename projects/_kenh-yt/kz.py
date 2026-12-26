r"""Trình dựng cho loạt video kênh YouTube (bộ vẽ kz). Chạy từ gốc repo:

  .venv/Scripts/python -X utf8 projects/_kenh-yt/kz.py <lệnh> <slug> [...]
  stats  <slug>                      thời lượng ước tính từng cảnh, kiểm lời đọc / phụ đề
  shot   <slug> [--scenes a,b] [--every 2 | --t 0.5,2] [--cols 4] [--out f.jpg] [--full]   bảng khung hình
  strip  <slug> --scenes a --t 3 --dur 1.2 [--n 12]        chuỗi khung liền nhau để soi chuyển động
  qa     <slug> [--scenes a,b] [--step 0.5] [--tempo 1.15]  kiểm chữ đè, chữ bị che, chữ nhỏ, hình đứng yên, lỗi JS
  khung  <slug> [--tempo 1.15 | --voice]                     vẽ thử MỌI khung để bắt lỗi chỉ hiện trong vài khung (qa lấy mẫu nên có thể lọt)
  render <slug> [--preview] [--from s --to s] [--voice]      dựng MP4 (mặc định chưa có giọng; --voice dùng voice/final.wav + final.timing.json, hoặc giọng trong project.json)
  trung  <slug>                      dò lời trùng (chuỗi 7 tiếng) và hàm vẽ chép lại so với mọi phim yt-* khác
  loi    <slug>                      xuất LOI-DOC.md, CODEX-VOICE.md, voice/lines.json cho người làm giọng
"""
from __future__ import annotations
import argparse, base64, json, math, os, re, subprocess, sys, time, wave
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[1]
sys.path[:0] = [str(ROOT), str(HERE)]
SLOTS = ROOT/"work"/"_kz-slots"; MAX_BROWSERS = 9; MIN_FREE_GB = 8.0
SYL, COMMA, STOP = .232, .20, .46          # nhịp đọc ước tính: khoảng 4,3 âm tiết/giây

def proj(slug): return ROOT/"projects"/slug
def load(slug): return json.loads((proj(slug)/"project.json").read_text("utf-8"))

CHU = None          # --chu vi: dựng với chữ trên hình tra từ chu.vi.json
def bundle(slug):
    p = proj(slug); parts = [*sorted((HERE/"kit").glob("*.js")), *sorted((p/"src").glob("*.js"))]
    body = "\n".join(f"// ==== {f.parent.name}/{f.name}\n{f.read_text('utf-8')}" for f in parts)
    if CHU: body += "\nKZ.tr="+json.dumps(json.loads((p/f"chu.{CHU}.json").read_text("utf-8")), ensure_ascii=False)+";"
    new = "// TỆP SINH TỰ ĐỘNG bởi kz.py. Sửa trong src/, không sửa ở đây.\n(()=>{\n" + body + "\n})();\n"
    out = p/"film.js"
    if not out.exists() or out.read_text("utf-8") != new: out.write_text(new, "utf-8", newline="\n")

# ---------- lời đọc và mốc từ ước tính ----------
SYL_EN = .238        # tiếng Anh: khoảng 150–160 từ/phút kể cả nghỉ
def syl_en(w):
    w = re.sub(r"[^a-z]", "", w.lower()); n = len(re.findall(r"[aeiouy]+", w))
    if n > 1 and re.search(r"[^aeiouyl]e$|[^aeiouytd]ed$", w): n -= 1
    return max(1, n)

def est_words(text, tempo=1.0, lang="vi"):
    from vidgen.timing import Word
    ws, t = [], 0.0
    for tok in text.split():
        core = re.sub(r"\W", "", tok)
        if not core: continue
        n = max(1, len(re.findall(r"[^\W\d_]+", re.sub(r"[-–]", " ", tok))))
        d = (SYL_EN*sum(syl_en(x) for x in re.split(r"[-–]", tok) if x) if lang == "en" else SYL*n)/tempo; ws.append(Word(tok, round(t, 3), round(t+d*.95, 3))); t += d
        if re.search(r"[.!?…:]$", tok): t += STOP/tempo
        elif re.search(r"[,;–]$", tok): t += COMMA/tempo
    return ws, t

def prepare(slug, tempo=1.0, voice=False, log=lambda *_: None):
    """Dựng timeline + HTML. Không có giọng thì thay TTS bằng tệp im lặng có mốc từ ước tính."""
    from vidgen import build, tts, timing
    bundle(slug); raw = load(slug); hold = {s["id"]: float(s.get("hold", 0)) for s in raw["scenes"]}
    orig = build.scene_timeline
    def tl(items, **k):
        out = orig(items, **k); st = 0.0
        for x in out: x.start = round(st, 3); x.duration = round(x.duration+hold.get(x.id, 0), 3); st += x.duration
        return out
    keep = (build.WORK_ROOT, tts.synthesize_script, tts.synthesize, build.scene_timeline)
    build.scene_timeline = tl
    if not voice:
        tag = f"{slug}-{os.getpid()}"; build.WORK_ROOT = ROOT/"work"/"_kz"/tag
        def fake(text, *a, **k):
            ws, d = est_words(text, tempo, raw.get("lang", "vi")); return tts.TTSResult(Path("silent.wav"), d, ws, True, True, [], "none", "none", None, "estimate")
        tts.synthesize = fake; tts.synthesize_script = lambda items, *a, **k: {i: fake(t) for i, t in items}
    else:
        import loi
        ext = loi.external(proj(slug), raw, ROOT/"work"/slug/"voice-cat")
        if ext:
            def pick(text, *a, **k): raise SystemExit("Thiếu giọng cho một cảnh")
            tts.synthesize = pick; tts.synthesize_script = lambda items, *a, **k: ext
        elif raw["voice"].get("provider", "edge") == "edge": raise SystemExit(f"Chưa có giọng: cần projects/{slug}/voice/final.wav và final.timing.json, hoặc đặt voice trong project.json (không dùng Edge).")
    try:
        return build.prepare(proj(slug)/"project.json", log=log)
    finally:
        build.WORK_ROOT, tts.synthesize_script, tts.synthesize, build.scene_timeline = keep

def sentences(s): return [x.strip() for x in re.split(r"(?<=[.!?…])[\"”']?\s+", s.strip()) if x.strip()]

def srt(prep, raw):
    def stamp(t): ms = max(0, round(t*1000)); return f"{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}"
    out, n = [], 1
    for s, tl in zip(raw["scenes"], prep.timeline):
        nar, dis = sentences(re.sub(r"<[^>]+>", "", s["narration"])), sentences(s.get("display") or s["narration"]); k = 0
        for a, b in zip(nar, dis):
            m = len([w for w in a.split() if re.sub(r"\W", "", w)]); ws = tl.words[k:k+m]; k += m
            if not ws: continue
            t0, t1 = tl.start+ws[0].t0, tl.start+ws[-1].t1; words, lines, cur = b.split(), [], ""
            parts = max(1, math.ceil(len(b)/72)); target = len(b)/parts
            for i, w in enumerate(words):                       # chia đều, không để chữ mồ côi
                cur = (cur+" "+w).strip()
                if len(cur) >= target and len(lines) < parts-1: lines.append(cur); cur = ""
            if cur: lines.append(cur)
            tot, t = sum(map(len, lines)), t0
            for l in lines:
                e = t+(t1-t0)*len(l)/tot
                if len(l) > 42:
                    ww = l.split(); c = min(range(1, len(ww)), key=lambda i: abs(len(" ".join(ww[:i]))-len(" ".join(ww[i:])))) ; l = " ".join(ww[:c])+"\n"+" ".join(ww[c:])
                out.append(f"{n}\n{stamp(t)} --> {stamp(e+.12)}\n{l}\n"); n += 1; t = e
    return "\n".join(out)

def srt_vi(prep, raw):
    from types import SimpleNamespace as N
    tl = []; rows = []
    for s, t in zip(raw["scenes"], prep.timeline):
        ws, d = est_words(s["vi"]); a = t.words[0].t0 if t.words else 0; b = t.words[-1].t1 if t.words else t.duration; k = (b-a)/max(.1, ws[-1].t1)
        tl.append(N(start=t.start, words=[N(t0=a+w.t0*k, t1=a+w.t1*k) for w in ws])); rows.append({"narration": s["vi"], "display": s.get("vi_display") or s["vi"]})
    return srt(N(timeline=tl), {"scenes": rows})

# ---------- trình duyệt, có giới hạn số lượng và RAM ----------
class Slot:
    def __enter__(self):
        import psutil
        SLOTS.mkdir(parents=True, exist_ok=True); t0 = time.time()
        while True:
            for i in range(MAX_BROWSERS):
                f = SLOTS/f"{i}.lock"
                try:
                    if f.exists():
                        try: dead = not psutil.pid_exists(int(f.read_text() or 0)) and time.time()-f.stat().st_mtime > 5
                        except (ValueError, OSError): dead = False
                        if dead: f.unlink(missing_ok=True)
                        else: continue
                    if psutil.virtual_memory().available/2**30 < MIN_FREE_GB: break
                    fd = os.open(f, os.O_CREAT | os.O_EXCL | os.O_WRONLY); os.write(fd, str(os.getpid()).encode()); os.close(fd); self.f = f; return self
                except (FileExistsError, PermissionError): continue
            if time.time()-t0 > 1500: raise SystemExit("Chờ quá 25 phút mà chưa có chỗ trống (RAM trống < 8 GB hoặc đủ trình duyệt). Thử lại sau.")
            time.sleep(1.5)
    def __exit__(self, *a):
        for _ in range(40):  # Windows: tiến trình khác có thể đang đọc tệp khóa
            try: self.f.unlink(missing_ok=True); return
            except PermissionError: time.sleep(.1)

# Canvas vẽ bằng CPU: khi nhiều Chrome cùng chạy, canvas GPU có thể mất ngữ cảnh và trả khung đen (chỉ chậm hơn ~13%)
CPU2D = "{const G=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){return G.call(this,t,t==='2d'?{...(o||{}),willReadFrequently:true}:o)}}"
class Page:
    def __init__(self, html, check=False): self.html, self.check = html, check
    def __enter__(self):
        from playwright.sync_api import sync_playwright
        from vidgen.render import launch_browser
        self.slot = Slot().__enter__()
        try:
            self.pw = sync_playwright().start(); self.b = launch_browser(self.pw)
            self.p = self.b.new_context(viewport={"width": 1920, "height": 1080}, device_scale_factor=.25).new_page(); errs = []
            self.p.add_init_script(CPU2D)
            self.p.on("pageerror", lambda e: errs.append(str(e))); self.p.goto(Path(self.html).resolve().as_uri()+("#kzcheck" if self.check else ""))
            try: self.p.wait_for_function("window.__vgReady===true", timeout=30000)
            except Exception as e: raise SystemExit(f"Trang không chạy được. Lỗi JS: {errs or e}")
            if errs: raise SystemExit(f"Lỗi JS: {errs}")
            return self.p
        except BaseException: self.__exit__(); raise
    def __exit__(self, *a):
        for f in ("b", "pw"):
            try: getattr(self, f).close() if f == "b" else getattr(self, f).stop()
            except Exception: pass
        self.slot.__exit__()

JPG = "([t,w,q])=>{KZ.at(t);let c=KZ.canvas;if(w<1920){const s=document.createElement('canvas');s.width=w;s.height=w*9/16;const x=s.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,s.width,s.height);c=s}return c.toDataURL('image/jpeg',q).slice(23)}"
def _grab(a):
    html, ts, w = a
    with Page(html) as p: return [base64.b64decode(p.evaluate(JPG, [t, w, .9])) for t in ts], p.evaluate("KZ.errors")

def _pick(prep, ids):
    want = [x for x in (ids or "").split(",") if x]; bad = set(want)-{t.id for t in prep.timeline}
    if bad: raise SystemExit(f"Không có cảnh: {', '.join(bad)}")
    return [t for t in prep.timeline if not want or t.id in want]

def sheet(html, marks, out, cols, w):
    import io
    from PIL import Image, ImageDraw, ImageFont
    n = min(3, max(1, len(marks)//24+1)); chunks = [marks[i::n] for i in range(n)]
    with ProcessPoolExecutor(n) as ex: res = list(ex.map(_grab, [(html, [m[1] for m in c], w) for c in chunks]))
    im = {}; errs = []
    for c, (js, e) in zip(chunks, res): im.update(zip([m[1] for m in c], js)); errs += e
    h = w*9//16; rows = math.ceil(len(marks)/cols); sh = Image.new("RGB", (cols*w, rows*(h+22)), "#111"); d = ImageDraw.Draw(sh)
    ft = ImageFont.truetype(str(ROOT/"templates/_shared/fonts/BeVietnamPro-SemiBold.ttf"), 14)
    for i, (lab, t) in enumerate(marks):
        x, y = i % cols*w, i//cols*(h+22); sh.paste(Image.open(io.BytesIO(im[t])).resize((w, h)), (x, y+22)); d.text((x+5, y+2), lab, "#fff", font=ft)
    out.parent.mkdir(parents=True, exist_ok=True); sh.save(out, quality=88); print("Ảnh:", out)
    for e in dict.fromkeys(errs): print("LỖI", e)

def cmd_shot(a):
    prep = prepare(a.slug, a.tempo); html = next(iter(prep.scene_htmls.values())); marks = []
    for t in _pick(prep, a.scenes):
        ts = [float(x) for x in a.t.split(",")] if a.t else [min(t.duration-.03, .35+i*a.every) for i in range(max(1, math.ceil((t.duration-.35)/a.every)))]
        marks += [(f"{t.id} +{x:.1f}s / {t.duration:.1f}", round(t.start+x, 3)) for x in ts]
    if len(marks) > 96: print(f"{len(marks)} khung là quá nhiều, chỉ lấy 96 khung đầu. Dùng --scenes để chia nhỏ."); marks = marks[:96]
    w = 1280 if a.full else 480; sheet(html, marks, Path(a.out) if a.out else ROOT/"work"/a.slug/"shot.jpg", 1 if a.full else a.cols, w)

def cmd_strip(a):
    prep = prepare(a.slug, a.tempo); t = _pick(prep, a.scenes)[0]; t0 = float(a.t or 0)
    sheet(next(iter(prep.scene_htmls.values())), [(f"+{t0+i*a.dur/(a.n-1):.2f}s", round(t.start+t0+i*a.dur/(a.n-1), 4)) for i in range(a.n)], Path(a.out) if a.out else ROOT/"work"/a.slug/"strip.jpg", a.cols, 480)

def anchors(slug): return "\n".join(f.read_text("utf-8") for f in sorted((proj(slug)/"src").glob("*.js")))
def cmd_stats(a):
    raw = load(a.slug); prep = prepare(a.slug, a.tempo); syl = 0; bad = 0; en = raw.get("lang") == "en"
    for s, t in zip(raw["scenes"], prep.timeline):
        n = len(s["narration"].split()); syl += n; x, y = len(sentences(s["narration"])), len(sentences(s.get("display") or s["narration"])); note = ""
        if x != y: note += f"  LỖI: narration {x} câu, display {y} câu"; bad += 1
        if re.search(r"\d", s["narration"]): note += "  LỖI: narration còn chữ số, phải viết thành chữ"; bad += 1
        if en:
            v = s.get("vi") or ""
            if not v: note += "  LỖI: thiếu bản tiếng Việt (vi)"; bad += 1
            elif re.search(r"\d", v): note += "  LỖI: vi còn chữ số"; bad += 1
            elif est_words(v)[1]/1.12 > t.duration: note += f"  LỖI: vi dài {est_words(v)[1]:.1f} s, không lồng vừa cảnh"; bad += 1
            if len(sentences(v)) != len(sentences(s.get("vi_display") or v)): note += "  LỖI: vi và vi_display khác số câu"; bad += 1
        if t.duration > 16: note += "  DÀI: nên tách cảnh"
        print(f"{t.start:7.1f}s  {t.duration:5.1f}s  {n:3} {'từ' if en else 'tiếng'}  {s.get('mood','-'):8} {s['id']}{note}")
    print(f"TỔNG {prep.total/60:.2f} phút ({prep.total:.1f} s) · {len(raw['scenes'])} cảnh · {syl} {'từ' if en else 'tiếng'} · lỗi {bad}")
    return bad

def _probe(a):
    html, ts = a
    with Page(html, True) as p: return [(t, p.evaluate("t=>KZ.probe(t)", t)) for t in ts]

def cmd_loi(a):
    import loi
    m = re.search(rf"^\| {re.escape(a.slug)} \|.*\|\s*([^|]+?)\s*\|\s*$", (HERE/"so-video.md").read_text("utf-8"), re.M)
    loi.export(a.slug, proj(a.slug), load(a.slug), prepare(a.slug, voice=a.voice).timeline, m[1].lower() if m else "kể chuyện")

def cmd_qa(a):
    prep = prepare(a.slug, a.tempo, a.voice); html = next(iter(prep.scene_htmls.values())); tls = _pick(prep, a.scenes); marks = []
    for t in tls: marks += [(t.id, round(t.start+x, 3)) for x in _fr(t.duration, a.step)]
    n = 1 if len(marks) < 30 else 3 if len(marks) < 500 else 4; size = math.ceil(len(marks)/n); ts = [m[1] for m in marks]
    with ProcessPoolExecutor(n) as ex: res = dict(x for r in ex.map(_probe, [(html, ts[i:i+size]) for i in range(0, len(ts), size)]) for x in r)
    st = {t.id: t.start for t in prep.timeline}; issues, still, prev, seen = [], 0, None, {}
    def add(kind, sid, t, msg):
        k = (kind, sid, msg)
        if k in seen: seen[k][1] = t; seen[k][2] += 1
        else: seen[k] = [t, t, 1]
    for sid, t in marks:
        r = res[t]; lt = t-st[sid]
        for e in r["errors"]: add("LỖI JS/MỐC", "*", 0, e)
        if prev and prev[0] == sid:
            d = sum(abs(x-y) for x, y in zip(prev[1], r["thumb"]))/len(r["thumb"]); still = still+a.step if d < .22 else 0
            if still >= 2.5: add("ĐỨNG YÊN", sid, lt, f"hình gần như không đổi ≥2,5 s")
        else: still = 0
        prev = (sid, r["thumb"]); m = sum(r["thumb"])/len(r["thumb"]); sp = max(r["thumb"])-min(r["thumb"])
        if sp < 14 and not r["trans"]: add("KHUNG TRỐNG", sid, lt, "gần như một màu")
        if r["trans"]: continue
        for x, y in r["hits"]: add("CHỮ ĐÈ CHỮ", sid, lt, f"“{x}” × “{y}”")
        if len({x['s'] for x in r["texts"]}) > 7: add("NHIỀU CHỮ", sid, lt, f"{len(r['texts'])} cụm chữ cùng lúc")
        for x in r["texts"]:
            if x["a"] < .6: continue
            if x["px"] < 26: add("CHỮ NHỎ", sid, lt, f"“{x['s']}” chỉ {x['px']}px (cần ≥26)")
            if (x["x0"] < 24 or x["y0"] < 16 or x["x1"] > 1896 or x["y1"] > 1064) and x["x1"] > 60 and x["x0"] < 1860 and x["y1"] > 60 and x["y0"] < 1020: add("CHỮ SÁT/TRÀN MÉP", sid, lt, f"“{x['s']}” [{x['x0']},{x['y0']},{x['x1']},{x['y1']}]")
            if x.get("covered", 0) > .10: add("CHỮ BỊ CHE", sid, lt, f"“{x['s']}” bị vẽ đè")
            if x.get("contrast", 255) < 60: add("CHỮ MỜ", sid, lt, f"“{x['s']}” khó đọc, chênh sáng {x['contrast']}")
    for (kind, sid, msg), (t0, t1, c) in seen.items(): issues.append((kind, sid, round(t0, 1), round(t1, 1), c, msg))
    issues.sort(); hard = [i for i in issues if i[0] != "NHIỀU CHỮ"]
    for k, sid, t0, t1, c, msg in issues: print(f"{k:17} {sid:18} {t0:5}–{t1:<5} ×{c:<3} {msg}")
    print(f"QA {'ĐẠT' if not hard else f'CÒN {len(hard)} LỖI'} · {len(marks)} khung · tempo {a.tempo}")
    f = ROOT/"work"/a.slug/f"kz-qa-{a.tempo}.json"; f.parent.mkdir(parents=True, exist_ok=True); f.write_text(json.dumps(issues, ensure_ascii=False, indent=1), "utf-8")
    return len(hard)
def _fr(d, step): return [min(d-.02, .02)] + [i*step for i in range(1, int((d-.05)/step)+1)]

FRAMES = "([a,n,f,w,q])=>{const o=[];let s,x;if(w<1920){s=document.createElement('canvas');s.width=w;s.height=w*9/16;x=s.getContext('2d')}for(let i=0;i<n;i++){KZ.at((a+i)/f);let c=KZ.canvas;if(s){x.drawImage(c,0,0,s.width,s.height);c=s}o.push(c.toDataURL('image/jpeg',q).slice(23))}return o}"
def _chunk(a):
    html, f0, f1, fps, w, out, preview = a
    from vidgen import ffmpeg, render
    enc = ["-c:v", "h264_nvenc", "-preset", "p5", "-rc", "vbr", "-cq", "30" if preview else "21", "-b:v", "0"] if render.pick_encoder() == "h264_nvenc" else ["-c:v", "libx264", "-threads", "3", "-preset", "veryfast", "-crf", "28" if preview else "19"]
    cmd = [ffmpeg.ffmpeg_bin(), "-hide_banner", "-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", str(fps), "-vcodec", "mjpeg", "-i", "-", *enc, "-pix_fmt", "yuv420p", "-r", str(fps), str(out)]
    with Page(html) as p:
        pr = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE); i = f0
        while i < f1:
            n = min(12, f1-i)
            for j in p.evaluate(FRAMES, [i, n, fps, w, .93 if not preview else .8]): pr.stdin.write(base64.b64decode(j))
            i += n
        pr.stdin.close(); pr.wait()
        if pr.returncode: raise RuntimeError(pr.stderr.read().decode("utf-8", "replace")[-500:])
        return p.evaluate("KZ.errors")

def cmd_render(a):
    import score
    from vidgen import audio, render
    from vidgen.ffmpeg import run
    t_all = time.time(); raw = load(a.slug); prep = prepare(a.slug, a.tempo, a.voice, print if a.voice else (lambda *_: None))
    html = next(iter(prep.scene_htmls.values())); work = ROOT/"work"/a.slug; fps = 15 if a.preview else prep.project.fps; w = 960 if a.preview else 1920
    t0, t1 = a.frm or 0, min(a.to or prep.total, prep.total); f0, f1 = round(t0*fps), round(t1*fps); n = max(1, min(a.workers, (f1-f0)//150+1)); size = math.ceil((f1-f0)/n)
    work.mkdir(parents=True, exist_ok=True); jobs = [(html, f0+i*size, min(f1, f0+(i+1)*size), fps, w, work/f"kz-part{i}.mp4", a.preview) for i in range(n) if f0+i*size < f1]
    with ProcessPoolExecutor(len(jobs)) as ex: errs = [e for r in ex.map(_chunk, jobs) for e in r]
    if errs: print("LỖI", *dict.fromkeys(errs), sep="\n  "); return 1
    silent = render.concat_videos([j[5] for j in jobs], work/"kz-silent.mp4"); sc = raw.get("score") or {}
    mus = score.compose([(t.start, t.duration) for t in prep.timeline], [s.get("mood", "calm") for s in raw["scenes"]], work/"score.wav", **{k: sc[k] for k in ("key", "bpm", "lead", "seed") if k in sc})
    if a.voice: v = audio.build_voice_track(prep.timeline, {k: r.audio for k, r in prep.voice.items()}, prep.total, work/"kz-voice.wav", master=audio.should_master_voice(prep.project.voice, prep.voice))
    else:
        v = work/"kz-voice.wav"
        with wave.open(str(v), "wb") as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(48000); f.writeframes(b"\0\0"*int(prep.total*48000))
    ev = audio.resolve_sfx_events(prep.project, prep.timeline, work); vol = float((raw.get("music") or {}).get("volume", .5)); master = work/"kz-master.wav"
    audio.mix_master(v, mus, vol, None, [], prep.total, master, sfx_events=ev)
    out = ROOT/"output"/"kenh-yt"/f"{a.slug}{f'.chu-{CHU}' if CHU else ''}{'' if a.voice else '.chua-giong'}{'.nhap' if a.preview else ''}{f'.{t0:g}-{t1:g}' if a.frm or a.to else ''}.mp4"; out.parent.mkdir(parents=True, exist_ok=True)
    sub = out.with_suffix(".srt"); sub.write_text(srt(prep, raw), "utf-8"); en = raw.get("lang") == "en"
    if en: out.with_suffix(".vi.srt").write_text(srt_vi(prep, raw), "utf-8")
    run(["-i", str(silent), "-ss", str(t0), "-t", str(t1-t0), "-i", str(master), "-ss", str(t0), "-t", str(t1-t0), "-i", str(sub), "-map", "0:v", "-map", "1:a", "-map", "2:s", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-c:s", "mov_text", "-metadata:s:s:0", f"language={'eng' if en else 'vie'}", "-movflags", "+faststart", str(out)])
    for f in [*(j[5] for j in jobs), silent, master, v]: Path(f).unlink(missing_ok=True)      # tệp trung gian nặng, dựng lại được
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out)])); print(f"XONG {out} · {dur:.1f} s (timeline {t1-t0:.1f}) · {f1-f0} khung trong {time.time()-t_all:.0f} s")
    return 0 if abs(dur-(t1-t0)) < .5 else 1

SCAN = "([a,b,f])=>{const o=[];for(let i=a;i<b;i++){const n=KZ.errors.length;KZ.at(i/f);for(const e of KZ.errors.slice(n))o.push([i/f,e])}KZ.canvas.toDataURL('image/jpeg',.1);return o}"
def _scan(a):
    html, f0, f1, fps = a; out = []
    with Page(html) as p:
        for i in range(f0, f1, 60): out += p.evaluate(SCAN, [i, min(f1, i+60), fps])
    return out

def cmd_khung(a):
    prep = prepare(a.slug, a.tempo, a.voice); html = next(iter(prep.scene_htmls.values())); fps = prep.project.fps; N = round(prep.total*fps); n = 3; size = math.ceil(N/n)
    with ProcessPoolExecutor(n) as ex: errs = {e: t for r in ex.map(_scan, [(html, i, min(N, i+size), fps) for i in range(0, N, size)]) for t, e in r}
    for e, t in errs.items(): print(f"LỖI {t:7.2f}s  {e}")
    print(f"{a.slug}: MỌI KHUNG {'ĐẠT' if not errs else f'CÒN {len(errs)} LỖI'} · {N} khung · tempo {a.tempo}"); return 1 if errs else 0

NUM = set("năm một hai ba bốn sáu bảy tám chín mười mươi trăm nghìn triệu tỉ không lẻ year years one two three four five six seven eight nine ten twenty thirty hundred thousand million billion and".split())
def cmd_trung(a):
    def grams(slug):
        o = {}
        for s in load(slug)["scenes"]:
            w = re.findall(r"\w+", s["narration"].lower())
            for i in range(len(w)-6):
                if sum(x in NUM for x in w[i:i+7]) < 3: o.setdefault(" ".join(w[i:i+7]), s["id"])
        return o
    def funcs(slug):
        o = {}
        for f in sorted((proj(slug)/"src").glob("*.js")):
            for l in f.read_text("utf-8").splitlines():
                k = re.sub(r"\s+", "", l)
                if len(k) > 90: o[k] = f.name
        return o
    g, fn, bad = grams(a.slug), funcs(a.slug), 0
    for d in sorted((ROOT/"projects").glob("yt-*")):
        if d.name == a.slug or not (d/"project.json").exists(): continue
        try: og, of = grams(d.name), funcs(d.name)
        except (ValueError, KeyError, OSError): print(f"bỏ qua {d.name}: đang ghi dở"); continue
        for k in g.keys() & og.keys(): print(f"LỜI TRÙNG  {g[k]} ~ {d.name}/{og[k]}: “{k}”"); bad += 1
        same = fn.keys() & of.keys()
        if same: print(f"HÌNH TRÙNG {len(same)} dòng mã giống {d.name}: {', '.join(sorted({fn[k] for k in same}))}"); bad += len(same)
    print(f"{a.slug}: TRÙNG {'KHÔNG CÓ' if not bad else bad}"); return 1 if bad else 0

if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); ap.add_argument("cmd", choices=["stats", "shot", "strip", "qa", "khung", "render", "loi", "trung"]); ap.add_argument("slug")
    ap.add_argument("--scenes"); ap.add_argument("--every", type=float, default=2); ap.add_argument("--t"); ap.add_argument("--cols", type=int, default=4); ap.add_argument("--out"); ap.add_argument("--full", action="store_true")
    ap.add_argument("--dur", type=float, default=1.2); ap.add_argument("--n", type=int, default=12); ap.add_argument("--step", type=float, default=.5); ap.add_argument("--tempo", type=float, default=1.0)
    ap.add_argument("--preview", action="store_true"); ap.add_argument("--voice", action="store_true"); ap.add_argument("--chu", help="chữ trên hình theo chu.<tiếng>.json, ví dụ vi"); ap.add_argument("--from", dest="frm", type=float); ap.add_argument("--to", type=float); ap.add_argument("--workers", type=int, default=3)
    a = ap.parse_args(); CHU = a.chu
    try: code = {"stats": cmd_stats, "shot": cmd_shot, "strip": cmd_strip, "qa": cmd_qa, "khung": cmd_khung, "render": cmd_render, "loi": cmd_loi, "trung": cmd_trung}[a.cmd](a) or 0
    finally:
        import shutil; shutil.rmtree(ROOT/"work"/"_kz"/f"{a.slug}-{os.getpid()}", ignore_errors=True)      # HTML tạm của chính lần chạy này
    sys.exit(code)
