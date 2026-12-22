/* ---- shared timing helpers (all style variants) ---- */
const T = VG.duration;
const at = (p, fb) => { const t = VG.timeOf(p); return t == null ? fb : t; };
const tFix = at('cùng chị mai', T * 0.72);
const tMai = at('chị mai', tFix + 0.3);
const ITEMS = [['clock', 'Cách dùng', 'cách dùng'], ['blocks', 'Cấu trúc', 'cấu trúc'], ['scan-search', 'Dấu hiệu', 'dấu hiệu'], ['triangle-alert', 'Lỗi sai', 'lỗi sai']];
const itemT = ITEMS.map((it, i) => at(it[2], 2.4 + i * 0.7));
const stickerUrl = (cap) => { const g = (VG.gallery || []).find((x) => x.caption === cap) || (VG.gallery || [])[0]; return g ? g.url : ''; };
/* draw an SVG stroke from t0 over dur seconds (pure function of t, seekable) */
function drawPath(path, t0, dur) {
  const L = path.getTotalLength();
  path.style.strokeDasharray = L.toFixed(1);
  path.style.strokeDashoffset = L.toFixed(1);
  VG.addSeek((t) => { const k = VG.clamp((t - t0) / dur, 0, 1); path.style.strokeDashoffset = (L * (1 - VG.ease(k))).toFixed(1); });
  return path;
}
function wave(x0, x1, y, amp, half) {
  let d = `M${x0} ${y}`, up = true;
  for (let x = x0; x < x1; x += half) { d += ` Q${x + half / 2} ${y + (up ? -amp : amp)} ${Math.min(x + half, x1)} ${y}`; up = !up; }
  return d;
}
