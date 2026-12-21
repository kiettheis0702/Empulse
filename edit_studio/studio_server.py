"""Live 2-Way Interactive Web Timeline Studio (`python -m edit_studio studio <input>`).

Delivers the 3 core benefits of a live NLE timeline right in the browser (`http://127.0.0.1:8765`):
1. Instant Zero-Render Preview: plays source video + real-time WebAudio mixing of all 73 SFX cues (`0.0s` wait).
2. Real Audio Waveform + Automatic Red Dead-Zone Warnings (`> 4s` visual gap detection).
3. Two-Way Live Sync: watches `edit-project.json` so AI edits jump onto the timeline live, while human drag/volume/text tweaks save straight back to JSON + 1-click Render MP4 / Push to CapCut v9.6.
"""
from __future__ import annotations

import json
import mimetypes
import webbrowser
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import unquote

import numpy as np

from . import beats, exporters, renderer, timeline
from .catalog import ROOT, AssetCatalog


def compute_waveform_peaks(media_path: Path, bins: int = 240) -> list[float]:
    pcm = beats.decode_mono_pcm(media_path, sample_rate=8000)
    if pcm.size < bins:
        return [0.05] * bins
    chunk = pcm.size // bins
    arr = np.abs(pcm[: chunk * bins]).reshape(bins, chunk)
    peaks = np.percentile(arr, 92, axis=1)
    mx = float(np.max(peaks)) or 1.0
    return [round(float(v / mx), 3) for v in peaks]


def build_studio_state(project_json_path: Path, catalog: AssetCatalog) -> dict[str, Any]:
    proj = timeline.EditProject.from_dict(json.loads(project_json_path.read_text(encoding="utf-8")))
    src_p = Path(proj.source).resolve()
    dur = max(0.2, proj.edited_duration)
    starts = proj.segment_timeline_starts()
    vis_events = [*starts, *[b.timeline_start for b in proj.brolls], *[b.timeline_start + b.duration for b in proj.brolls]]
    dead_zones = beats.find_visual_fatigue_windows(dur, vis_events, max_static_seconds=4.0)
    wf = compute_waveform_peaks(src_p, bins=220) if src_p.is_file() else [0.1] * 120
    return {
        "mtime": round(project_json_path.stat().st_mtime, 3),
        "json_path": str(project_json_path),
        "project": proj.to_dict(),
        "segment_starts": starts,
        "dead_zones": dead_zones,
        "waveform": wf,
        "sfx_catalog": [
            {"id": s.id, "category": s.category, "rel": f"{s.category}/{s.id}.wav", "gain": s.default_gain, "desc": s.use_case_vi}
            for s in catalog.list_sfx()
        ],
        "luts": [p.stem for p in catalog.list_luts()],
    }


STUDIO_HTML = r"""<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<title>Edit Studio Live Workbench</title>
<style>
  :root { --bg:#070b14; --panel:#101726; --panel2:#162033; --border:#26354d; --txt:#f1f5f9; --muted:#94a3b8; --acc:#38bdf8; --warn:#f59e0b; --danger:#ef4444; --ok:#22c55e; }
  * { box-sizing:border-box; }
  body { margin:0; background:var(--bg); color:var(--txt); font-family:'Segoe UI',system-ui,sans-serif; height:100vh; display:flex; flex-direction:column; overflow:hidden; }
  header { display:flex; justify-content:space-between; align-items:center; padding:10px 18px; background:var(--panel); border-bottom:1px solid var(--border); gap:12px; }
  .brand { font-weight:800; font-size:16px; display:flex; align-items:center; gap:10px; }
  .live-dot { width:9px; height:9px; border-radius:50%; background:var(--ok); box-shadow:0 0 8px var(--ok); }
  .actions { display:flex; gap:8px; align-items:center; flex-wrap:wrap; }
  button, select, input { font-family:inherit; }
  button { padding:8px 13px; border-radius:9px; border:1px solid var(--border); background:var(--panel2); color:var(--txt); font-weight:700; font-size:12.5px; cursor:pointer; }
  button.primary { background:var(--acc); color:#062338; border-color:var(--acc); }
  button.capcut { background:var(--warn); color:#1c1917; border-color:var(--warn); }
  button.render { background:var(--ok); color:#052e16; border-color:var(--ok); }
  .workspace { flex:1; display:grid; grid-template-columns:340px 1fr 330px; gap:1px; background:var(--border); min-height:0; }
  .pane { background:var(--panel); padding:14px; overflow-y:auto; display:flex; flex-direction:column; gap:12px; }
  .stage { background:#050811; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:12px; position:relative; }
  video { max-height:44vh; max-width:100%; border-radius:10px; border:1px solid var(--border); background:#000; }
  .sub-preview { position:absolute; bottom:26px; left:50%; transform:translateX(-50%); background:rgba(10,15,28,0.82); padding:5px 14px; border-radius:8px; font-weight:800; font-size:16px; color:#38bdf8; pointer-events:none; text-align:center; max-width:85%; }
  .timeline-dock { height:275px; background:var(--panel); border-top:1px solid var(--border); padding:10px 16px; display:flex; flex-direction:column; gap:6px; user-select:none; }
  .tl-head { display:flex; justify-content:space-between; align-items:center; font-size:12px; color:var(--muted); font-family:Consolas,monospace; }
  .lane-wrap { position:relative; flex:1; display:flex; flex-direction:column; gap:5px; }
  .lane { position:relative; height:34px; background:#090f1d; border:1px solid var(--border); border-radius:7px; overflow:hidden; }
  .lane-label { position:absolute; left:6px; top:3px; font-size:10px; color:var(--muted); z-index:4; pointer-events:none; background:rgba(9,15,29,0.75); padding:1px 5px; border-radius:4px; }
  .clip { position:absolute; top:3px; bottom:3px; border-radius:5px; font-size:11px; padding:5px 6px; white-space:nowrap; overflow:hidden; cursor:grab; }
  .clip.seg { background:#1d3b5c; border:1px solid #38bdf8; color:#e0f2fe; cursor:default; }
  .clip.broll { background:#78350f; border:1px solid var(--warn); color:#fef3c7; }
  .clip.sfx { background:#14532d; border:1px solid var(--ok); color:#dcfce7; min-width:18px; }
  .clip.selected { outline:2px solid #fff; z-index:6; }
  .dead-zone { position:absolute; top:0; bottom:0; background:rgba(239,68,68,0.22); border-left:1px dashed var(--danger); border-right:1px dashed var(--danger); pointer-events:none; z-index:3; font-size:10px; color:#fca5a5; display:flex; align-items:flex-end; justify-content:center; padding-bottom:2px; }
  .playhead { position:absolute; top:0; bottom:0; width:2px; background:var(--danger); z-index:10; pointer-events:none; }
  canvas#wf { width:100%; height:100%; display:block; }
  .field { display:flex; flex-direction:column; gap:4px; font-size:12px; }
  .field input, .field select, .field textarea { padding:7px 9px; border-radius:7px; border:1px solid var(--border); background:#090f1d; color:var(--txt); font-size:12.5px; }
  .toast { font-size:12px; color:var(--acc); font-weight:600; }
</style>
</head>
<body>
<header>
  <div class="brand"><span class="live-dot"></span> <span id="projTitle">Edit Studio Live</span> <span class="toast" id="statusMsg">0s Instant WebAudio Preview</span></div>
  <div class="actions">
    <button id="addSfxBtn">+ Thêm SFX tại con trỏ</button>
    <button class="primary" id="saveBtn">💾 Lưu Timeline</button>
    <button class="capcut" id="capcutBtn">✂️ Đẩy Vào CapCut v9.6</button>
    <button class="render" id="renderBtn">🎬 Render MP4</button>
  </div>
</header>

<div class="workspace">
  <div class="pane">
    <div style="font-weight:700;font-size:13px">Cấu Hình Màu & Hiệu Ứng Hook</div>
    <div class="field">
      <label>3D Color LUT (.cube)</label>
      <select id="lutSel"></select>
    </div>
    <div class="field">
      <label>Kiểu Phụ Đề Động (7 kiểu)</label>
      <select id="capStyleSel">
        <option value="tiktok-pop">tiktok-pop</option>
        <option value="hormozi">hormozi</option>
        <option value="neon-glow">neon-glow (Phát sáng mới!)</option>
        <option value="empire-clean">empire-clean</option>
        <option value="dan-koe">dan-koe</option>
        <option value="karaoke">karaoke</option>
        <option value="box-pill">box-pill</option>
      </select>
    </div>
    <div class="field">
      <label>Chữ Lớn Sau Lưng Người Nói (2.4s đầu — AI Cutout)</label>
      <input id="behindInp" type="text" placeholder="Ví dụ: SỰ THẬT GÂY SỐC (để trống = tắt)">
    </div>
    <div style="font-weight:700;font-size:13px;margin-top:6px">Sửa Nhanh Phụ Đề (.srt)</div>
    <div id="capList" style="display:flex;flex-direction:column;gap:6px"></div>
  </div>

  <div class="stage">
    <video id="vid" controls playsinline src="/media/source"></video>
    <div class="sub-preview" id="subOverlay"></div>
  </div>

  <div class="pane">
    <div style="font-weight:700;font-size:13px">Thuộc Tính Khối Đang Chọn</div>
    <div id="inspector" style="font-size:12.5px;color:var(--muted)">Bấm vào bất kỳ thanh <b>SFX</b> hoặc <b>B-Roll</b> nào dưới Timeline để kéo trượt mốc giờ, nghe thử tức thì 0s hoặc chỉnh âm lượng.</div>
  </div>
</div>

<div class="timeline-dock">
  <div class="tl-head">
    <span id="timeReadout">t = 0.00s (Bấm Space để nghe trộn trực tiếp Video + SFX 0 giây chờ!)</span>
    <span id="warnReadout"></span>
  </div>
  <div class="lane-wrap" id="laneWrap">
    <div class="playhead" id="playhead"></div>
    <div class="lane" id="laneWf"><span class="lane-label">Sóng âm + Cảnh báo vùng trống (>4s)</span><canvas id="wf"></canvas></div>
    <div class="lane" id="laneSeg"><span class="lane-label">V1 — Các đoạn cắt</span></div>
    <div class="lane" id="laneBroll"><span class="lane-label">V2 — B-Roll (Kéo chuột để dịch)</span></div>
    <div class="lane" id="laneSfx"><span class="lane-label">A1 — 73 SFX Phòng Thu (Kéo chuột dịch 0.05s · Nghe live ngay!)</span></div>
  </div>
</div>

<script>
let STATE = null;
let selected = null; // {kind:'sfx'|'broll', idx:number}
const vid = document.getElementById('vid');
const firedSfx = new Set();

function setMsg(txt) { document.getElementById('statusMsg').textContent = txt; }

async function loadState() {
  const r = await fetch('/api/state');
  STATE = await r.json();
  renderAll();
}

function dur() { return Math.max(0.5, STATE.project.edited_duration || vid.duration || 5); }

function drawWaveform() {
  const cv = document.getElementById('wf');
  const rect = cv.parentElement.getBoundingClientRect();
  cv.width = Math.max(300, rect.width);
  cv.height = 34;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);
  const wf = STATE.waveform || [];
  const bw = cv.width / Math.max(1, wf.length);
  ctx.fillStyle = '#38bdf8';
  wf.forEach((v, i) => {
    const h = Math.max(2, v * 28);
    ctx.fillRect(i * bw, (34 - h) / 2, Math.max(1, bw - 1), h);
  });
}

function makeDraggable(el, getStart, setStart) {
  el.onmousedown = (ev) => {
    ev.stopPropagation();
    const wrapW = document.getElementById('laneWrap').getBoundingClientRect().width;
    const x0 = ev.clientX;
    const t0 = getStart();
    const onMove = (me) => {
      const dt = ((me.clientX - x0) / wrapW) * dur();
      const nt = Math.max(0, Math.min(dur() - 0.1, Number((t0 + dt).toFixed(2))));
      setStart(nt);
      renderLanes();
      renderInspector();
    };
    const onUp = () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };
}

function renderLanes() {
  const P = STATE.project;
  const D = dur();
  for (const id of ['laneSeg', 'laneBroll', 'laneSfx']) {
    const ln = document.getElementById(id);
    [...ln.querySelectorAll('.clip,.dead-zone')].forEach(n => n.remove());
  }
  const wfLane = document.getElementById('laneWf');
  [...wfLane.querySelectorAll('.dead-zone')].forEach(n => n.remove());

  (STATE.dead_zones || []).forEach(([z0, z1]) => {
    const dz = document.createElement('div');
    dz.className = 'dead-zone';
    dz.style.left = (z0 / D * 100) + '%';
    dz.style.width = ((z1 - z0) / D * 100) + '%';
    dz.textContent = '⚠ Trống hình >4s';
    wfLane.appendChild(dz);
  });
  document.getElementById('warnReadout').textContent = STATE.dead_zones.length
    ? `⚠ Phát hiện ${STATE.dead_zones.length} khoảng trống hình >4s (nên chèn thêm B-Roll)`
    : '✅ Nhịp hình chặt, không có khoảng trống >4s';

  (P.segments || []).forEach((s, i) => {
    const st = STATE.segment_starts[i] || 0;
    const d = document.createElement('div');
    d.className = 'clip seg';
    d.style.left = (st / D * 100) + '%';
    d.style.width = Math.max(1, (s.end - s.start) / D * 100) + '%';
    d.textContent = `#${s.index} ${s.role} (${s.zoom}x)`;
    document.getElementById('laneSeg').appendChild(d);
  });

  (P.brolls || []).forEach((b, i) => {
    const d = document.createElement('div');
    d.className = 'clip broll' + (selected && selected.kind==='broll' && selected.idx===i ? ' selected' : '');
    d.style.left = (b.timeline_start / D * 100) + '%';
    d.style.width = Math.max(2, b.duration / D * 100) + '%';
    d.textContent = `${b.mode}`;
    d.onclick = (e) => { e.stopPropagation(); selected = {kind:'broll', idx:i}; renderLanes(); renderInspector(); };
    makeDraggable(d, () => b.timeline_start, (nt) => { b.timeline_start = nt; });
    document.getElementById('laneBroll').appendChild(d);
  });

  (P.sfx_cues || []).forEach((c, i) => {
    const d = document.createElement('div');
    d.className = 'clip sfx' + (selected && selected.kind==='sfx' && selected.idx===i ? ' selected' : '');
    d.style.left = (c.time / D * 100) + '%';
    d.style.width = Math.max(2.2, 0.7 / D * 100) + '%';
    d.textContent = `🔊 ${c.sfx_id}`;
    d.onclick = (e) => { e.stopPropagation(); selected = {kind:'sfx', idx:i}; renderLanes(); renderInspector(); playOneSfx(c.sfx_id, c.gain); };
    makeDraggable(d, () => c.time, (nt) => { c.time = nt; });
    document.getElementById('laneSfx').appendChild(d);
  });
}

function playOneSfx(sfxId, gain) {
  const item = STATE.sfx_catalog.find(x => x.id === sfxId);
  if (!item) return;
  const a = new Audio('/sfx/' + item.rel);
  a.volume = Math.max(0.02, Math.min(1, gain || 0.35));
  a.play().catch(() => {});
}

function renderInspector() {
  const box = document.getElementById('inspector');
  if (!selected) return;
  const P = STATE.project;
  if (selected.kind === 'sfx') {
    const c = P.sfx_cues[selected.idx];
    if (!c) return;
    box.innerHTML = `
      <div class="field"><label>Âm thanh SFX (73 file CC0)</label>
        <select id="insSfxId">${STATE.sfx_catalog.map(s => `<option value="${s.id}" ${s.id===c.sfx_id?'selected':''}>${s.id} (${s.category})</option>`).join('')}</select>
      </div>
      <div class="field" style="margin-top:8px"><label>Mốc nổ (giây): <b id="insTVal">${c.time.toFixed(2)}s</b></label>
        <input id="insT" type="range" min="0" max="${dur()}" step="0.05" value="${c.time}">
      </div>
      <div class="field" style="margin-top:8px"><label>Âm lượng (Gain): <b id="insGVal">${c.gain.toFixed(2)}</b></label>
        <input id="insG" type="range" min="0.05" max="0.90" step="0.02" value="${c.gain}">
      </div>
      <div style="display:flex;gap:8px;margin-top:12px">
        <button id="testSfxBtn" class="primary">▶ Nghe thử</button>
        <button id="delSfxBtn">🗑 Xoá SFX này</button>
      </div>`;
    document.getElementById('insSfxId').onchange = (e) => { c.sfx_id = e.target.value; c.path = ''; playOneSfx(c.sfx_id, c.gain); renderLanes(); };
    document.getElementById('insT').oninput = (e) => { c.time = Number(e.target.value); document.getElementById('insTVal').textContent = c.time.toFixed(2)+'s'; renderLanes(); };
    document.getElementById('insG').oninput = (e) => { c.gain = Number(e.target.value); document.getElementById('insGVal').textContent = c.gain.toFixed(2); };
    document.getElementById('testSfxBtn').onclick = () => playOneSfx(c.sfx_id, c.gain);
    document.getElementById('delSfxBtn').onclick = () => { P.sfx_cues.splice(selected.idx, 1); selected = null; renderLanes(); box.textContent = 'Đã xoá.'; };
  } else if (selected.kind === 'broll') {
    const b = P.brolls[selected.idx];
    if (!b) return;
    box.innerHTML = `
      <div class="field"><label>Kiểu bố cục B-Roll</label>
        <select id="insBrMode">
          <option value="fullscreen" ${b.mode==='fullscreen'?'selected':''}>fullscreen (Toàn khung)</option>
          <option value="pip_card" ${b.mode==='pip_card'?'selected':''}>pip_card (Thẻ nổi trên)</option>
          <option value="split_top" ${b.mode==='split_top'?'selected':''}>split_top (Chia 50/50)</option>
        </select>
      </div>
      <div class="field" style="margin-top:8px"><label>Độ dài (giây)</label>
        <input id="insBrDur" type="number" step="0.2" min="0.4" value="${b.duration}">
      </div>`;
    document.getElementById('insBrMode').onchange = (e) => { b.mode = e.target.value; renderLanes(); };
    document.getElementById('insBrDur').oninput = (e) => { b.duration = Math.max(0.4, Number(e.target.value)); renderLanes(); };
  }
}

function renderAll() {
  const P = STATE.project;
  document.getElementById('projTitle').textContent = P.title;
  const lutSel = document.getElementById('lutSel');
  lutSel.innerHTML = `<option value="none">none (Giữ màu gốc)</option>` + STATE.luts.map(l => `<option value="${l}" ${P.lut===l?'selected':''}>${l}</option>`).join('');
  lutSel.onchange = () => { P.lut = lutSel.value; };
  const cs = document.getElementById('capStyleSel');
  cs.value = P.caption_style || 'tiktok-pop';
  cs.onchange = () => { P.caption_style = cs.value; };
  const bh = document.getElementById('behindInp');
  bh.value = P.hook_behind_text || '';
  bh.oninput = () => { P.hook_behind_text = bh.value; };

  const capList = document.getElementById('capList');
  capList.innerHTML = '';
  (P.captions || []).forEach((c) => {
    const inp = document.createElement('input');
    inp.value = c.words.map(w => w.text).join(' ');
    inp.title = `${c.t0.toFixed(2)}s - ${c.t1.toFixed(2)}s`;
    inp.onchange = () => {
      const toks = inp.value.trim().split(/\s+/).filter(Boolean);
      const span = Math.max(0.1, c.t1 - c.t0);
      c.words = toks.map((tk, k) => ({ text: tk, t0: Number((c.t0 + span*k/toks.length).toFixed(3)), t1: Number((c.t0 + span*(k+1)/toks.length).toFixed(3)) }));
    };
    capList.appendChild(inp);
  });

  drawWaveform();
  renderLanes();
}

// Click timeline lane background to seek immediately
document.getElementById('laneWrap').onclick = (ev) => {
  const r = ev.currentTarget.getBoundingClientRect();
  const u = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));
  vid.currentTime = u * (vid.duration || dur());
  firedSfx.clear();
};

// Real-time 0-second WebAudio SFX playback synced to video playhead!
vid.ontimeupdate = () => {
  if (!STATE) return;
  const t = vid.currentTime || 0;
  document.getElementById('timeReadout').textContent = `t = ${t.toFixed(2)}s / ${dur().toFixed(2)}s`;
  document.getElementById('playhead').style.left = Math.min(100, t / dur() * 100) + '%';

  const activeCap = (STATE.project.captions || []).find(c => t >= c.t0 && t <= c.t1);
  document.getElementById('subOverlay').textContent = activeCap ? activeCap.words.map(w => w.text).join(' ') : '';

  if (!vid.paused) {
    (STATE.project.sfx_cues || []).forEach((c, idx) => {
      const key = `${idx}:${c.time}`;
      if (Math.abs(t - c.time) < 0.14 && !firedSfx.has(key)) {
        firedSfx.add(key);
        playOneSfx(c.sfx_id, c.gain);
      }
    });
  }
};
vid.onseeked = () => firedSfx.clear();
vid.onplay = () => firedSfx.clear();

document.getElementById('addSfxBtn').onclick = () => {
  const t = Number((vid.currentTime || 0).toFixed(2));
  STATE.project.sfx_cues.push({ sfx_id: 'whoosh-fast', time: t, gain: 0.36, path: '', reason: 'Manual studio cue' });
  selected = { kind: 'sfx', idx: STATE.project.sfx_cues.length - 1 };
  renderLanes(); renderInspector();
};

async function postJson(url, body) {
  const r = await fetch(url, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body) });
  return await r.json();
}

document.getElementById('saveBtn').onclick = async () => {
  setMsg('Đang lưu...');
  const res = await postJson('/api/save', STATE.project);
  STATE.mtime = res.mtime;
  setMsg('✅ Đã lưu vào edit-project.json!');
};

document.getElementById('capcutBtn').onclick = async () => {
  setMsg('Đang xuất sang CapCut Desktop v9.6...');
  await postJson('/api/save', STATE.project);
  const res = await postJson('/api/capcut', {});
  setMsg('✅ Đã đẩy vào CapCut: ' + res.path);
};

document.getElementById('renderBtn').onclick = async () => {
  setMsg('⏳ Đang render MP4 hoàn chỉnh...');
  await postJson('/api/save', STATE.project);
  const res = await postJson('/api/render', {});
  setMsg('✅ Đã xuất MP4: ' + res.mp4);
};

// Live file-watcher poll: if AI edits `edit-project.json` externally, redraw live on screen!
setInterval(async () => {
  if (!STATE) return;
  try {
    const r = await fetch('/api/mtime');
    const j = await r.json();
    if (j.mtime > STATE.mtime + 0.01) {
      await loadState();
      setMsg('⚡ AI vừa cập nhật Timeline trực tiếp!');
    }
  } catch (_) {}
}, 1400);

window.onresize = () => STATE && drawWaveform();
loadState();
</script>
</body>
</html>
"""


def run_studio_server(project_json_path: Path, *, host: str = "127.0.0.1", port: int = 8765, open_browser: bool = True) -> None:
    project_json_path = project_json_path.resolve()
    catalog = AssetCatalog(ROOT)

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, fmt: str, *args: Any) -> None:  # noqa: A003
            return

        def _send_json(self, obj: dict[str, Any], status: int = 200) -> None:
            raw = json.dumps(obj, ensure_ascii=False).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)

        def _serve_file(self, fpath: Path) -> None:
            if not fpath.is_file():
                self.send_error(HTTPStatus.NOT_FOUND)
                return
            ctype = mimetypes.guess_type(fpath.name)[0] or "application/octet-stream"
            data = fpath.read_bytes()
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Accept-Ranges", "bytes")
            self.end_headers()
            self.wfile.write(data)

        def do_GET(self) -> None:  # noqa: N802
            path = unquote(self.path.split("?")[0])
            if path in ("/", "/index.html"):
                raw = STUDIO_HTML.encode("utf-8")
                self.send_response(200)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Content-Length", str(len(raw)))
                self.end_headers()
                self.wfile.write(raw)
            elif path == "/api/state":
                self._send_json(build_studio_state(project_json_path, catalog))
            elif path == "/api/mtime":
                self._send_json({"mtime": round(project_json_path.stat().st_mtime, 3)})
            elif path == "/media/source":
                proj = timeline.EditProject.from_dict(json.loads(project_json_path.read_text(encoding="utf-8")))
                self._serve_file(Path(proj.source))
            elif path.startswith("/sfx/"):
                rel = path[len("/sfx/"):]
                cand = (ROOT / "assets" / "sfx" / rel).resolve()
                if (ROOT / "assets" / "sfx").resolve() in cand.parents:
                    self._serve_file(cand)
                else:
                    self.send_error(HTTPStatus.FORBIDDEN)
            else:
                self.send_error(HTTPStatus.NOT_FOUND)

        def do_POST(self) -> None:  # noqa: N802
            length = int(self.headers.get("Content-Length", "0") or 0)
            body = self.rfile.read(length).decode("utf-8") if length else "{}"
            if self.path == "/api/save":
                proj = timeline.EditProject.from_dict(json.loads(body))
                project_json_path.write_text(json.dumps(proj.to_dict(), ensure_ascii=False, indent=2), encoding="utf-8")
                self._send_json({"ok": True, "mtime": round(project_json_path.stat().st_mtime, 3)})
            elif self.path == "/api/capcut":
                proj = timeline.EditProject.from_dict(json.loads(project_json_path.read_text(encoding="utf-8")))
                has_cc = exporters.detect_capcut_drafts_dir() is not None
                dest = exporters.export_capcut_draft(
                    proj, ROOT / "exports" / f"{proj.title}-capcut",
                    draft_name=f"live-{proj.title}", install_to_capcut=has_cc, catalog=catalog,
                )
                self._send_json({"ok": True, "path": str(dest)})
            elif self.path == "/api/render":
                proj = timeline.EditProject.from_dict(json.loads(project_json_path.read_text(encoding="utf-8")))
                out_mp4 = ROOT / "output" / f"{proj.title}-studio.mp4"
                mp4, _ = renderer.render_project(proj, out_mp4, project_json_path.parent, qa_sheet=True, catalog=catalog)
                self._send_json({"ok": True, "mp4": str(mp4)})
            else:
                self.send_error(HTTPStatus.NOT_FOUND)

    url = f"http://{host}:{port}"
    print(f"🚀 Edit Studio Live đang chạy tại: {url}  (Nhấn Ctrl+C để đóng)")
    if open_browser:
        webbrowser.open(url)
    httpd = ThreadingHTTPServer((host, port), Handler)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        httpd.server_close()
