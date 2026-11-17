"""Interactive frame-accurate HTML5 Review & Pin-Comment UI (`review.html`) + Cut-Boundary Verifier.

Inspired by `petergyang/video-short` and `Agentchengfeng/chengfeng-videocut-skills`:
lets the user watch the rendered MP4, inspect segments / B-roll / SFX on a visual timeline,
pin comments at exact timestamps (`t=3.42s`), and copy a structured AI revision prompt in one click.
"""
from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any

from .timeline import EditProject


def write_interactive_review_html(project: EditProject, mp4_path: Path, out_html: Path | None = None) -> Path:
    mp4_path = mp4_path.resolve()
    html_path = (out_html or mp4_path.with_suffix(".review.html")).resolve()
    rel_mp4 = os.path.relpath(mp4_path, html_path.parent).replace("\\", "/")

    starts = project.segment_timeline_starts()
    seg_blocks: list[dict[str, Any]] = []
    for i, s in enumerate(project.segments):
        eff = round(max(0.05, s.duration - project.effective_overlap(i)), 3)
        seg_blocks.append({
            "index": s.index,
            "start": round(starts[i], 3),
            "duration": eff,
            "role": s.role,
            "transition": s.transition,
            "zoom": s.zoom,
            "note": s.note,
        })

    payload = {
        "title": project.title,
        "mp4": rel_mp4,
        "mp4_abs": str(mp4_path).replace("\\", "/"),
        "profile": project.profile,
        "lut": project.lut,
        "duration": project.edited_duration,
        "segments": seg_blocks,
        "brolls": [
            {"index": b.index, "start": b.timeline_start, "duration": b.duration, "mode": b.mode, "path": Path(b.path).name}
            for b in project.brolls
        ],
        "sfx": [
            {"id": c.sfx_id, "time": c.time, "gain": c.gain, "reason": c.reason}
            for c in project.sfx_cues
        ],
    }
    data_js = json.dumps(payload, ensure_ascii=False)

    html = f"""<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Review Bản Dựng — {project.title}</title>
<style>
  :root {{ --bg:#090d16; --panel:#111827; --border:#243247; --txt:#f1f5f9; --muted:#94a3b8; --acc:#38bdf8; --warn:#f59e0b; --ok:#22c55e; }}
  * {{ box-sizing:border-box; }}
  body {{ margin:0; background:var(--bg); color:var(--txt); font-family:'Segoe UI',system-ui,sans-serif; padding:20px; }}
  .layout {{ max-width:1320px; margin:0 auto; display:grid; grid-template-columns:minmax(320px,420px) 1fr; gap:22px; align-items:start; }}
  @media (max-width:900px) {{ .layout {{ grid-template-columns:1fr; }} }}
  .player-box {{ background:var(--panel); border:1px solid var(--border); border-radius:16px; padding:14px; position:sticky; top:16px; }}
  video {{ width:100%; max-height:74vh; border-radius:10px; background:#000; display:block; }}
  .time-bar {{ display:flex; justify-content:space-between; align-items:center; margin-top:10px; font-family:Consolas,monospace; font-size:14px; }}
  .right {{ display:flex; flex-direction:column; gap:16px; }}
  .card {{ background:var(--panel); border:1px solid var(--border); border-radius:16px; padding:16px 18px; }}
  h1 {{ margin:0 0 6px; font-size:20px; }}
  h2 {{ margin:0 0 12px; font-size:15px; color:#cbd5e1; text-transform:uppercase; letter-spacing:0.04em; }}
  .sub {{ font-size:13px; color:var(--muted); }}
  .track {{ position:relative; height:30px; background:#0b1120; border:1px solid var(--border); border-radius:8px; margin-bottom:8px; overflow:hidden; cursor:pointer; }}
  .seg {{ position:absolute; top:2px; bottom:2px; background:#1e3a5f; border-right:1px solid #38bdf8; border-radius:4px; font-size:11px; padding:4px 6px; white-space:nowrap; overflow:hidden; color:#e0f2fe; }}
  .broll {{ position:absolute; top:3px; bottom:3px; background:#78350f; border:1px solid var(--warn); border-radius:4px; font-size:11px; padding:3px 6px; color:#fef3c7; }}
  .sfx-dot {{ position:absolute; top:5px; width:8px; height:18px; background:var(--ok); border-radius:3px; transform:translateX(-50%); }}
  .playhead {{ position:absolute; top:0; bottom:0; width:2px; background:#ef4444; pointer-events:none; z-index:5; }}
  .pin-row {{ display:flex; gap:8px; margin-top:10px; }}
  input[type=text] {{ flex:1; padding:10px 12px; border-radius:10px; border:1px solid var(--border); background:#0b1120; color:var(--txt); font-size:14px; }}
  button {{ padding:9px 14px; border-radius:10px; border:none; font-weight:700; cursor:pointer; font-size:13px; }}
  .btn-acc {{ background:var(--acc); color:#082f49; }}
  .btn-copy {{ background:var(--warn); color:#1c1917; }}
  .btn-ghost {{ background:#1e293b; color:var(--txt); border:1px solid var(--border); }}
  .notes {{ display:flex; flex-direction:column; gap:8px; margin-top:12px; }}
  .note-item {{ display:flex; justify-content:space-between; align-items:center; gap:10px; padding:9px 12px; border-radius:10px; background:#0b1120; border:1px solid var(--border); font-size:13px; }}
  .ts-badge {{ font-family:Consolas,monospace; background:#1e293b; color:var(--acc); padding:2px 8px; border-radius:6px; cursor:pointer; }}
</style>
</head>
<body>
<div class="layout">
  <div class="player-box">
    <video id="vid" controls playsinline src="{rel_mp4}"></video>
    <div class="time-bar">
      <span id="curTime">t = 0.00s</span>
      <span class="sub">Profile: <b>{project.profile}</b> · LUT: <b>{project.lut}</b></span>
    </div>
  </div>
  <div class="right">
    <div class="card">
      <h1>{project.title}</h1>
      <div class="sub">Bấm vào thanh Timeline để tua nhanh, dừng ở khung hình cần sửa rồi ghi chú bên dưới và bấm <b>Copy Lệnh Sửa Cho AI</b>.</div>
    </div>

    <div class="card">
      <h2>Timeline Đa Lớp (V1 Cảnh · V2 B-Roll · A1 SFX)</h2>
      <div class="sub" style="margin-bottom:4px">V1 — Các đoạn cắt ({len(seg_blocks)})</div>
      <div class="track" id="trSeg"><div class="playhead" id="ph1"></div></div>
      <div class="sub" style="margin-bottom:4px">V2 — B-Roll / Thẻ nổi ({len(payload['brolls'])})</div>
      <div class="track" id="trBroll"><div class="playhead" id="ph2"></div></div>
      <div class="sub" style="margin-bottom:4px">A1 — Điểm nổ SFX ({len(payload['sfx'])})</div>
      <div class="track" id="trSfx"><div class="playhead" id="ph3"></div></div>
    </div>

    <div class="card">
      <h2>Ghim Nhận Xét Chính Xác Theo Khung Hình (Pin Comment)</h2>
      <div class="pin-row">
        <input id="noteInp" type="text" placeholder="Ví dụ: Đoạn này chữ hơi sát mép phải / Đổi tiếng whoosh nhẹ hơn / Chèn thêm ảnh minh hoạ...">
        <button class="btn-acc" id="addBtn">+ Ghim tại mốc hiện tại</button>
      </div>
      <div class="notes" id="notesList"></div>
      <div style="display:flex;gap:10px;margin-top:14px">
        <button class="btn-copy" id="copyBtn">📋 Copy Lệnh Sửa Gửi Cho AI</button>
        <button class="btn-ghost" id="clearBtn">Xoá ghi chú</button>
      </div>
    </div>
  </div>
</div>
<script>
const DATA = {data_js};
const vid = document.getElementById('vid');
const curTimeEl = document.getElementById('curTime');
const notes = [];
const dur = Math.max(0.2, DATA.duration || 1);

function seekTrack(ev, el) {{
  const r = el.getBoundingClientRect();
  const u = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));
  vid.currentTime = u * (vid.duration || dur);
}}

for (const id of ['trSeg', 'trBroll', 'trSfx']) {{
  document.getElementById(id).onclick = (e) => seekTrack(e, e.currentTarget);
}}

for (const s of DATA.segments) {{
  const d = document.createElement('div');
  d.className = 'seg';
  d.style.left = (s.start / dur * 100) + '%';
  d.style.width = Math.max(1, s.duration / dur * 100) + '%';
  d.title = `#${{s.index}} (${{s.role}}, zoom=${{s.zoom}}x, trans=${{s.transition}})`;
  d.textContent = `#${{s.index}} ${{s.role}}`;
  document.getElementById('trSeg').appendChild(d);
}}
for (const b of DATA.brolls) {{
  const d = document.createElement('div');
  d.className = 'broll';
  d.style.left = (b.start / dur * 100) + '%';
  d.style.width = Math.max(1.5, b.duration / dur * 100) + '%';
  d.title = `${{b.mode}}: ${{b.path}}`;
  d.textContent = `${{b.mode}}`;
  document.getElementById('trBroll').appendChild(d);
}}
for (const x of DATA.sfx) {{
  const d = document.createElement('div');
  d.className = 'sfx-dot';
  d.style.left = (x.time / dur * 100) + '%';
  d.title = `${{x.time.toFixed(2)}}s: ${{x.id}} (${{x.reason}})`;
  document.getElementById('trSfx').appendChild(d);
}}

vid.ontimeupdate = () => {{
  const t = vid.currentTime || 0;
  const pct = Math.min(100, (t / (vid.duration || dur)) * 100) + '%';
  curTimeEl.textContent = `t = ${{t.toFixed(2)}}s / ${{(vid.duration || dur).toFixed(2)}}s`;
  for (const ph of ['ph1', 'ph2', 'ph3']) document.getElementById(ph).style.left = pct;
}};

document.getElementById('noteInp').onfocus = () => vid.pause();

function renderNotes() {{
  const box = document.getElementById('notesList');
  box.innerHTML = '';
  notes.sort((a, b) => a.t - b.t);
  notes.forEach((n, idx) => {{
    const row = document.createElement('div');
    row.className = 'note-item';
    row.innerHTML = `<div><span class="ts-badge">@ ${{n.t.toFixed(2)}}s</span> ${{n.text}}</div><button class="btn-ghost" style="padding:4px 8px">✕</button>`;
    row.querySelector('.ts-badge').onclick = () => {{ vid.currentTime = n.t; }};
    row.querySelector('button').onclick = () => {{ notes.splice(idx, 1); renderNotes(); }};
    box.appendChild(row);
  }});
}}

document.getElementById('addBtn').onclick = () => {{
  const inp = document.getElementById('noteInp');
  const txt = inp.value.trim();
  if (!txt) return;
  notes.push({{ t: Number((vid.currentTime || 0).toFixed(2)), text: txt }});
  inp.value = '';
  renderNotes();
}};

document.getElementById('clearBtn').onclick = () => {{ notes.length = 0; renderNotes(); }};

document.getElementById('copyBtn').onclick = (ev) => {{
  const lines = [
    `Hãy cập nhật bản edit cho video "${{DATA.title}}" (${{DATA.mp4_abs}}) theo các mốc khung hình sau:`,
    ...(notes.length ? notes.map(n => `- Tại t=${{n.t.toFixed(2)}}s: ${{n.text}}`) : ['- (Chưa ghim ghi chú nào)']),
  ];
  navigator.clipboard.writeText(lines.join('\\n'));
  ev.target.textContent = '✅ Đã copy! Dán thẳng vào khung chat AI';
  setTimeout(() => ev.target.textContent = '📋 Copy Lệnh Sửa Gửi Cho AI', 1800);
}};
</script>
</body>
</html>
"""
    html_path.write_text(html, encoding="utf-8")
    return html_path
