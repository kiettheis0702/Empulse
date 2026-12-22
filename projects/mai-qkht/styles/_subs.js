/* ---- subtitles: written form for phonetic voice spellings + sentence-aware cues (no orphan words) ---- */
(function subtitles() {
  const norm = (s) => String(s).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  /* longest patterns first */
  const MAP = [
    [['hai', 'nghìn', 'không', 'trăm', 'hai', 'mươi'], '2020'],
    [['trung', 'học', 'cơ', 'sở'], 'THCS'],
    [['twenty', 'twenty'], '2020'],
    [['vê', 'e', 'đê'], 'V-ed'],
    [['vê', 'ba'], 'V3'],
    [['hét', 'nót'], 'had not'],
    [['hai', 'phút'], '2 phút'],
    [['hét'], 'had'],
    [['nót'], 'not'],
  ];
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
  const PAIRS = new Set(['quá khứ', 'hoàn thành', 'cấu trúc', 'cách dùng', 'dấu hiệu', 'nhận biết', 'chị mai', 'kiến thức', 'kiểm tra',
    'tiếng anh', 'chủ ngữ', 'động từ', 'phân từ', 'khẳng định', 'phủ định', 'nghi vấn', 'số ít', 'số nhiều', 'hành động', 'xảy ra',
    'thời điểm', 'xác định', 'tốt nghiệp', 'đại học', 'nguyên nhân', 'kết quả', 'làm việc', 'cả ngày', 'ghi nhớ', 'từ khóa', 'ngữ cảnh',
    'thứ tự', 'chinh phục', 'nội dung', 'ôn tập', 'luyện tập', 'thường xuyên', 'theo dõi', 'kỳ thi', 'sắp tới', 'công thức', 'mệnh đề',
    'rời đi', 'các em', 'nắm trọn', 'quan trọng', 'bắt đầu', 'cụm từ', 'thường gặp', 'chú ý', 'đầu câu', 'sử dụng', 'diễn tả',
    'had not', 'the time', 'by the', 'by the time', 'until then', 'cô ấy', 'anh ấy', 'tôi đến', 'had left', 'had graduated',
    'had worked', 'was tired', 'all day', 'hoàn thành trước', 'số ít hay', 'hai phút']);
  const low = (t) => t.toLowerCase().replace(/[.,!?:;"“”()…]/g, '').replace(/\s+/g, ' ');
  /* glue listed compounds into one unbreakable word so a line or cue never splits them */
  for (let k = 0; k + 1 < out.length; k++) {
    const a = out[k], b = out[k + 1];
    if (/[.,:;!?]$/.test(a.text) || !PAIRS.has(low(a.text) + ' ' + low(b.text))) continue;
    out.splice(k, 2, { text: a.text + '\u00A0' + b.text, t0: a.t0, t1: b.t1 });  // no-break space: the line wrap cannot split it either
    k = Math.max(-1, k - 2);  // re-check the pair before too, so 'by the' + 'time' and 'quá khứ' + 'hoàn thành' glue
  }
  const isEn = (t) => /^[A-Za-z0-9'’\/.-]+[.,!?:;]*$/.test(t);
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
