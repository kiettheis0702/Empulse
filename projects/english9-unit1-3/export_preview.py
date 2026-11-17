"""Offline 28s MP4 exporter. One browser, one encoder thread, no TTS/API.

Run only after checking no other heavy job is active. Refuses to start below 8 GiB available RAM.
"""
from __future__ import annotations
import ctypes
import hashlib
import json
import subprocess
import sys
from pathlib import Path

P = Path(__file__).resolve().parent
ROOT = P.parents[1]
WORK = ROOT / 'work' / P.name
OUT = ROOT / 'output/final/English9-Unit1-3-28s-preview.mp4'


def main():
    class MemoryStatus(ctypes.Structure):
        _fields_ = [('length', ctypes.c_ulong), ('load', ctypes.c_ulong),
                    *[(k, ctypes.c_ulonglong) for k in ['total_phys', 'avail_phys', 'total_page', 'avail_page', 'total_virtual', 'avail_virtual', 'extended']]]
    mem = MemoryStatus(); mem.length = ctypes.sizeof(mem)
    assert ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(mem))
    free = mem.avail_phys / 1024**3
    if free < 8:
        raise SystemExit(f'DEFERRED: {free:.2f} GiB available, project policy requires 8 GiB before rendering.')
    layout = json.loads((P / 'layout-qa.json').read_text())
    assert layout['status'] == 'PASS' and layout['issueCount'] == 0
    sys.path.insert(0, str(ROOT))
    from vidgen.render import Renderer
    from vidgen.ffmpeg import ffmpeg_bin
    WORK.mkdir(parents=True, exist_ok=True); OUT.parent.mkdir(parents=True, exist_ok=True)
    html = WORK / 'export.html'
    html.write_text(f'''<!doctype html><html lang="vi"><meta charset="utf-8">
<link rel="stylesheet" href="{(P / 'style.css').as_uri()}">
<body class="render-mode"><main id="film"></main>
<script src="{(P / 'data.js').as_uri()}"></script>
<script src="{(P / 'visual.js').as_uri()}"></script></body></html>''', encoding='utf-8')
    errors = []
    with Renderer(1080, 1920, 30) as renderer:
        context, page = renderer._page(html)
        page.on('pageerror', lambda err: errors.append(str(err)))
        log = (WORK / 'ffmpeg.log').open('wb')
        command = [ffmpeg_bin(), '-y', '-v', 'error', '-threads', '1', '-f', 'image2pipe', '-vcodec', 'mjpeg',
                   '-framerate', '30', '-i', '-', '-an', '-c:v', 'libx264', '-threads', '1', '-preset', 'veryfast',
                   '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(OUT)]
        encoder = subprocess.Popen(command, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=log)
        try:
            for frame in range(840):
                page.evaluate('t => window.__seek(t)', frame / 30)
                issues = page.evaluate('() => window.EnglishFilm.audit().issues')
                assert not issues, (frame, issues)
                assert not errors, errors
                encoder.stdin.write(page.screenshot(type='jpeg', quality=93))
                if frame % 90 == 0: print(f'{frame}/840 frames', flush=True)
        finally:
            encoder.stdin.close(); code = encoder.wait(); log.close(); context.close()
        assert code == 0, (WORK / 'ffmpeg.log').read_text(errors='replace')
    subprocess.run([ffmpeg_bin(), '-v', 'error', '-threads', '1', '-i', str(OUT), '-threads', '1', '-f', 'null', '-'], check=True)
    result = {'path': str(OUT), 'sha256': hashlib.sha256(OUT.read_bytes()).hexdigest(), 'seconds': 28,
              'width': 1080, 'height': 1920, 'fps': 30, 'audio': None, 'paid_api_requests': 0}
    (P / 'export-result.json').write_text(json.dumps(result, indent=2), encoding='utf-8')
    print(json.dumps(result))


if __name__ == '__main__': main()
