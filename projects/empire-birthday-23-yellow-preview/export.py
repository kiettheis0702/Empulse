"""Export the approved 20-second HTML preview without its player controls.

Runs offline with one browser and one encoder thread; never invokes TTS or APIs.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from vidgen import ffmpeg
from vidgen.render import Renderer

PROJECT = Path(__file__).resolve().parent
WORK = ROOT / "work" / PROJECT.name
OUTPUT = ROOT / "output" / "final" / "Empire-23-nguoi-trung-sinh-nhat-vang-20s.mp4"
WIDTH, HEIGHT, FPS, DURATION = 1080, 1920, 30, 20


def prepare() -> Path:
    source = PROJECT / "source.html"
    html = source.read_text(encoding="utf-8")
    assert 'id="empire-yellow-crown"' in html, "Unexpected preview source"
    html = re.sub(r"@import\s+url\([^;]+;", "", html)
    faces = []
    for weight, name in [(400, "Regular"), (500, "Medium"), (600, "SemiBold"),
                         (700, "Bold"), (800, "ExtraBold"), (900, "Black")]:
        font = ROOT / "templates" / "_shared" / "fonts" / f"BeVietnamPro-{name}.ttf"
        assert font.is_file(), font
        faces.append(f"@font-face{{font-family:'Be Vietnam Pro';font-weight:{weight};"
                     f"src:url('{font.as_uri()}') format('truetype');font-display:block;}}")
    css = """
html,body{margin:0;padding:0;width:1080px;height:1920px;overflow:hidden;background:#fff9e9;}
#empire-yellow-crown,#empire-yellow-crown .em-preview,
#empire-yellow-crown .em-player{width:1080px;height:1920px;max-width:none;padding:0;margin:0;display:block;}
#empire-yellow-crown .em-video{width:1080px;height:1920px;border-radius:0;box-shadow:none;aspect-ratio:auto;}
#empire-yellow-crown .em-name,#empire-yellow-crown .em-scenes,
#empire-yellow-crown .em-toolbar,#empire-yellow-crown .em-scrub,
#empire-yellow-crown .em-state{display:none!important;}
"""
    bridge = """
<script>
window.__seek = function(t) {
  const input = document.querySelector('.em-scrub');
  input.value = String(Math.max(0, Math.min(20, t)));
  input.dispatchEvent(new Event('input', {bubbles:true}));
};
Promise.all([400,500,600,700,800,900].map(w => document.fonts.load(`${w} 20px "Be Vietnam Pro"`)))
  .then(() => document.fonts.ready).then(() => {window.__seek(0);window.__vgReady=true;});
</script>
"""
    WORK.mkdir(parents=True, exist_ok=True)
    page = WORK / "export.html"
    page.write_text('<!doctype html><html lang="vi"><head><meta charset="utf-8">'
                    + '<style>' + ''.join(faces) + '</style></head><body>' + html
                    + '<style>' + css + '</style>' + bridge + '</body></html>', encoding="utf-8")
    (WORK / "manifest.json").write_text(json.dumps({
        "source": str(source), "source_sha256": hashlib.sha256(source.read_bytes()).hexdigest(),
        "duration_seconds": DURATION, "width": WIDTH, "height": HEIGHT, "fps": FPS,
        "audio": None, "fonts": "local Be Vietnam Pro, six weights", "paid_api_requests": 0,
        "output": str(OUTPUT), "render": "original preview scrubber, deterministic frame seek",
    }, ensure_ascii=False, indent=2), encoding="utf-8")
    return page


def preflight(renderer: Renderer, html: Path) -> None:
    ctx, page = renderer._page(html)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("http://**/*", lambda route: route.abort())
    page.route("https://**/*", lambda route: route.abort())
    issues = []
    try:
        for i in range(201):
            t = i / 10
            page.evaluate("t => window.__seek(t)", t)
            found = page.evaluate("""() => {
              const svg=document.querySelector('.em-video'), bounds=svg.getBoundingClientRect();
              const texts=[...svg.querySelectorAll('text')].filter(el=>{
                if(!el.textContent.trim())return false;
                let opacity=1;for(let p=el;p&&p!==svg;p=p.parentElement)opacity*=Number(getComputedStyle(p).opacity);
                return opacity>.05;
              }).map(el=>({text:el.textContent,box:el.getBoundingClientRect()}));
              const issues=[];
              for(const {text,box} of texts)if(box.left<bounds.left||box.right>bounds.right||box.top<0||box.bottom>1920)
                issues.push({type:'outside_frame',text});
              for(let i=0;i<texts.length;i++)for(let j=i+1;j<texts.length;j++){
                const a=texts[i],b=texts[j];
                if(Math.min(a.box.right,b.box.right)-Math.max(a.box.left,b.box.left)>1 &&
                   Math.min(a.box.bottom,b.box.bottom)-Math.max(a.box.top,b.box.top)>1)
                  issues.push({type:'text_overlap',a:a.text,b:b.text});
              }
              return issues;
            }""")
            issues.extend({"t": t, **issue} for issue in found)
        for t in [0, 2.4, 7.8, 12.6, 18.4]:
            page.evaluate("t => window.__seek(t)", t)
            page.screenshot(path=str(WORK / f"preview-{t:04.1f}.png"))
        result = {"samples": 201, "step_seconds": .1, "js_errors": errors, "layout_issues": issues}
        (WORK / "preflight.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
        assert not errors and not issues, result
        print("Preflight: 201 time samples; no JS errors, text collisions, or text outside frame", flush=True)
    finally:
        ctx.close()


def render(renderer: Renderer, html: Path) -> None:
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    ctx, page = renderer._page(html)
    cmd = [ffmpeg.ffmpeg_bin(), "-hide_banner", "-loglevel", "error", "-y",
           "-threads", "1", "-f", "image2pipe", "-framerate", str(FPS), "-vcodec", "mjpeg", "-i", "-",
           "-an", "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-threads", "1",
           "-pix_fmt", "yuv420p", "-r", str(FPS), "-movflags", "+faststart", str(OUTPUT)]
    start = time.monotonic()
    try:
        with (WORK / "encode.log").open("wb") as log:
            proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=log)
            try:
                for frame in range(FPS * DURATION):
                    page.evaluate("t => window.__seek(t)", frame / FPS)
                    proc.stdin.write(page.screenshot(type="jpeg", quality=95))
                    if frame % 60 == 0:
                        print(f"Rendered {frame}/{FPS*DURATION} frames", flush=True)
            finally:
                proc.stdin.close()
                proc.wait()
            assert proc.returncode == 0, (WORK / "encode.log").read_text()
    finally:
        ctx.close()
    print(f"Exported 600 frames in {time.monotonic()-start:.1f}s: {OUTPUT}", flush=True)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--preflight-only", action="store_true")
    args = parser.parse_args()
    html = prepare()
    with Renderer(WIDTH, HEIGHT, FPS) as renderer:
        preflight(renderer, html)
        if not args.preflight_only:
            render(renderer, html)


if __name__ == "__main__":
    main()
