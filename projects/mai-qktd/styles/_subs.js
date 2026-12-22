/* ---- subtitles: written form for phonetic voice spellings + sentence-aware cues (no orphan words) ---- */
(function subtitles() {
  const norm = (s) => String(s).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  const MAP = [[['đuôi', 'inh'], 'đuôi -ing'], [['tu', 'bi'], 'to be'], [['nót'], 'not'], [['mếch'], 'make'], [['inh'], '-ing']];
  const ws = [].concat(...(VG.cues || []).map((c) => c.words.map((w) => Object.assign({}, w))));
  if (!ws.length) return;
  const out = [];
  for (let k = 0; k < ws.length; k++) {
    let hit = null;
    for (const [pat, rep] of MAP) {
      if (pat.every((p, j) => ws[k + j] && norm(ws[k + j].text) === norm(p))) { hit = [pat.length, rep]; break; }
    }
    if (!hit) { out.push(ws[k]); continue; }
    const last = ws[k + hit[0] - 1];
    const punct = (last.text.match(/[.,:;!?]+$/) || [''])[0];
    out.push({ text: hit[1] + punct, t0: ws[k].t0, t1: last.t1 });
    k += hit[0] - 1;
  }
  const PAIRS = new Set(['quá khứ', 'tiếp diễn', 'ngữ pháp', 'chủ điểm', 'quan trọng', 'cách dùng', 'cấu trúc', 'dấu hiệu', 'nhận biết', 'lỗi sai', 'thường gặp', 'chị mai', 'hệ thống', 'kiến thức', 'trọng tâm', 'chinh phục', 'hành động', 'xảy ra', 'thời điểm', 'trường hợp', 'ví dụ', 'xen vào', 'song song', 'khẳng định', 'phủ định', 'nghi vấn', 'động từ', 'to be', 'ngữ cảnh', 'phù hợp', 'ôn tập', 'theo dõi', 'tiếng anh', 'kỳ thi', 'chủ ngữ', 'số nhiều', 'chính tả', 'kết thúc', 'diễn ra', 'nhiều bạn', 'dễ nhầm', 'các em']);
  const low = (t) => t.toLowerCase().replace(/[.,!?:;"“”()…]/g, '');
  /* glue listed compounds into one unbreakable word so a line or cue never splits them */
  for (let k = 0; k + 1 < out.length; k++) {
    const a = out[k], b = out[k + 1];
    if (/[.,:;!?]$/.test(a.text) || !PAIRS.has(low(a.text) + ' ' + low(b.text))) continue;
    out.splice(k, 2, { text: a.text + ' ' + b.text, t0: a.t0, t1: b.t1 });
  }
  const isEn = (t) => /^[A-Za-z'’\/.-]+[.,!?:;]*$/.test(t);
  const len = (a, b) => { let n = 0; for (let k = a; k < b; k++) n += out[k].text.length + 1; return n - 1; };
  const pen = (j) => {
    const a = out[j - 1].text, b = out[j].text;
    if (/[,:;]$/.test(a)) return 0;
    if (PAIRS.has(low(a) + ' ' + low(b))) return 40;
    if (isEn(a) && isEn(b)) return 12;
    return 9;
  };
  const MAX = 40, IDEAL = 28;
  const sents = []; let s0 = 0;
  out.forEach((w, i) => { if (/[.!?]$/.test(w.text)) { sents.push([s0, i + 1]); s0 = i + 1; } });
  if (s0 < out.length) sents.push([s0, out.length]);
  let segs = [];
  for (const [a, b] of sents) {
    if (len(a, b) <= MAX) { segs.push([a, b]); continue; }
    const n = b - a, best = new Array(n + 1).fill(Infinity), prev = new Array(n + 1).fill(-1); best[0] = 0;
    for (let j = 1; j <= n; j++) for (let i = 0; i < j; i++) {
      const L = len(a + i, a + j); if (L > MAX && j - i > 1) continue;
      const c = best[i] + (L - IDEAL) * (L - IDEAL) / 60 + (j - i <= 2 ? 14 : 0) + (a + j < b ? pen(a + j) : 0);
      if (c < best[j]) { best[j] = c; prev[j] = i; }
    }
    const cut = []; for (let j = n; j > 0; j = prev[j]) cut.unshift([a + prev[j], a + j]);
    segs = segs.concat(cut);
  }
  for (let k = 0; k < segs.length; k++) {
    const [a, b] = segs[k];
    if (b - a > 2) continue;
    if (k > 0 && len(segs[k - 1][0], b) <= MAX + 4) { segs[k - 1][1] = b; segs.splice(k, 1); k--; }
    else if (k + 1 < segs.length && len(a, segs[k + 1][1]) <= MAX + 4) { segs[k + 1][0] = a; segs.splice(k, 1); k--; }
  }
  VG.cues = segs.map(([a, b]) => ({ t0: out[a].t0, t1: out[b - 1].t1, words: out.slice(a, b) }));
  VG.cues.forEach((c, k) => { const nx = VG.cues[k + 1]; c.t1 = nx ? Math.min(nx.t0, c.t1 + 0.35) : c.t1 + 0.4; });
})();
