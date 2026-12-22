/* ULAW 2027 shared stage: chrome (Empire logo, pill, progress), timing helpers, sentence-aware subtitles. */
(function () {
  const UL = (window.UL = {});
  const SVGNS = 'http://www.w3.org/2000/svg';
  UL.ORDER = ['hook', 'pt', 'khoa', 'quydoi', 'bay', 'nguong', 'nganh', 'cta'];

  /* Crown: the same vector trace of assets/brand/empire/logo-original.png used by the Empire kit (not redrawn). */
  UL.CROWN_VIEW = '102 765 294 246';
  UL.CROWN_D = [
    'M127.3 880 L150.5 962 L346.5 962 L369.7 880 L353 865.6 L299.5 887 L258.5 805 L238.5 805 L197.5 887 L144 865.6 Z',
    'M150.5 973 H346.5 V1001 Q346.5 1010 337.5 1010 H159.5 Q150.5 1010 150.5 1001 Z',
    'M126.5 839.5 a23.5 23.5 0 1 0 0.01 0 Z M126.5 851 a12 12 0 1 1 -0.01 0 Z',
    'M370.5 839.5 a23.5 23.5 0 1 0 0.01 0 Z M370.5 851 a12 12 0 1 1 -0.01 0 Z',
    'M248.5 765.5 a24.5 24.5 0 1 0 0.01 0 Z M248.5 777.5 a12.5 12.5 0 1 1 -0.01 0 Z',
  ];
  UL.crown = function (cls, fill) {
    const svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', UL.CROWN_VIEW);
    if (cls) svg.setAttribute('class', cls);
    UL.CROWN_D.forEach((d) => {
      const p = document.createElementNS(SVGNS, 'path');
      p.setAttribute('d', d); p.setAttribute('fill', fill || '#faa414'); p.setAttribute('fill-rule', 'evenodd');
      svg.appendChild(p);
    });
    return svg;
  };

  UL.el = (tag, cls, html, parent) => { const e = VG.el(tag, cls, html); if (parent) parent.appendChild(e); return e; };
  UL.abs = (e, x, y, w, h) => { const s = e.style; s.position = 'absolute'; s.left = x + 'rem'; s.top = y + 'rem'; if (w != null) s.width = w + 'rem'; if (h != null) s.height = h + 'rem'; return e; };
  /** Scene time when `phrase` is spoken, else fallback. */
  UL.t = (phrase, fb) => { const v = VG.timeOf(phrase); return v == null ? fb : v; };
  /** Apply animation class `cls` starting at t (seconds). */
  UL.at = (e, cls, t) => { cls.split(' ').forEach((c) => e.classList.add(c)); e.style.animationDelay = (+t).toFixed(3) + 's'; return e; };
  /** Two animations on one element (enter at t0, then e.g. dim at t1). */
  UL.at2 = (e, a0, t0, a1, t1) => { e.style.animation = a0 + ' ' + t0.toFixed(3) + 's both, ' + a1 + ' ' + t1.toFixed(3) + 's both'; return e; };
  UL.icon = (name, size, stroke) => VG.icon(name, { size: size || '5rem', stroke: stroke || 2.2 });

  /** Desk background, Empire logo bug, topic pill and segmented progress. */
  UL.base = function (root, PJ, opts) {
    opts = opts || {};
    UL.el('div', 'ul-desk', null, root);
    UL.el('div', 'ul-glow', null, root);
    const bug = UL.el('div', 'ul-bug', null, root);
    const logo = UL.el('img', 'ul-logo', null, bug); if (opts.noLogo) logo.style.visibility = 'hidden'; logo.src = PJ + '/media/empire-logo.png'; logo.alt = 'Empire Team';
    UL.el('div', 'ul-pill', 'TUYỂN SINH 2027', bug);
    const prog = UL.el('div', 'ul-prog', null, root);
    const idx = UL.ORDER.indexOf(VG.scene.id);
    let bar = null;
    UL.ORDER.forEach((id, i) => {
      const seg = UL.el('i', i < idx ? 'done' : i === idx ? 'now' : '', null, prog);
      if (i === idx) bar = UL.el('b', null, null, seg);
    });
    if (bar) VG.addSeek((t) => { bar.style.transform = 'scaleX(' + Math.min(1, t / Math.max(0.1, VG.duration)).toFixed(4) + ')'; });
    UL.resegment();
  };

  /* ---------- subtitles: one cue per sentence, balanced splits, display spellings ---------- */
  const DISPLAY = [
    [['hai', 'không', 'hai', 'bảy'], '2027'],
    [['vi-ác'], 'V-ACT'],
    [['hát', 'ét', 'a'], 'HSA'],
    [['vi-sát'], 'V-SAT'],
    [['đại', 'học', 'quốc', 'gia'], 'ĐHQG'],
    [['thành', 'phố', 'hồ', 'chí', 'minh'], 'TP.HCM'],
  ];
  const WEAK = new Set(['của', 'và', 'khi', 'mà', 'là', 'để', 'bằng', 'các', 'có', 'cho', 'với', 'thì', 'sau', 'chỉ', 'những', 'nhưng']);
  const KEEP = ['đại học', 'quốc gia', 'thành phố', 'hồ chí', 'chí minh', 'hà nội', 'đánh giá', 'giá năng', 'năng lực', 'tốt nghiệp', 'học lực',
    'lớp 12', 'điều kiện', 'ưu tiên', 'quy đổi', 'phương thức', 'tuyển sinh', 'kinh tế', 'luật kinh', 'kỳ thi', 'học bạ', 'tuyển thẳng', 'trở lên',
    'theo dõi', 'công bố', 'số liệu', 'kết quả', 'thang 30', 'tháng 7', 'ngày 9', 'ngày 10', '9 tháng', '10 tháng', 'trụ sở', 'sở chính', 'ngành luật',
    'ba ngành', 'cái bẫy', 'chưa giỏi', 'từ giỏi', 'bắt buộc', 'của bộ', 'của trường', 'ngưỡng của', 'điểm thi', 'cộng điểm', 'mức quy', 'cửa vào', 'một cửa',
    'thi tốt', 'điểm đánh', 'bằng điểm', 'ôn cùng', 'video này', 'lưu video', 'tất cả', 'các ngành', 'ngành mới', 'số bốn', 'bốn phương', 'ba kỳ', 'nghe kỹ', 'không lỡ', 'dân ôn'];
  const norm = (s) => String(s).toLowerCase().replace(/[.,!?:;…"“”()]/g, '');
  const keep = new Set(KEEP);
  const MAX = 40;

  function displayWords(words) {
    const out = [];
    for (let i = 0; i < words.length; i++) {
      let hit = null;
      for (const [seq, disp] of DISPLAY) {
        if (i + seq.length > words.length) continue;
        let ok = true;
        for (let j = 0; j < seq.length; j++) if (norm(words[i + j].text) !== seq[j]) { ok = false; break; }
        if (ok) { hit = [seq.length, disp]; break; }
      }
      if (hit) {
        const last = words[i + hit[0] - 1];
        const punct = (last.text.match(/[.,!?:;…]+$/) || [''])[0];
        out.push({ text: hit[1] + punct, t0: words[i].t0, t1: last.t1 });
        i += hit[0] - 1;
      } else out.push({ text: words[i].text, t0: words[i].t0, t1: words[i].t1 });
    }
    return out;
  }
  const len = (ws) => ws.map((w) => w.text).join(' ').length;

  function splitSentence(ws) {
    if (len(ws) <= MAX) return [ws];
    const n = ws.length, INF = 1e12;
    const best = new Array(n + 1).fill(INF), prev = new Array(n + 1).fill(-1);
    best[0] = 0;
    for (let j = 1; j <= n; j++) {
      if (j < n && keep.has(norm(ws[j - 1].text) + ' ' + norm(ws[j].text))) continue;   // never break inside a compound
      for (let i = 0; i < j; i++) {
        if (best[i] >= INF) continue;
        const part = ws.slice(i, j), L = len(part);
        let c = L > MAX ? 1e7 + L * 1000 : (MAX - L) * (MAX - L);
        if (part.length <= 2) c += 4000;
        if (j < n && /,$/.test(ws[j - 1].text)) c -= 250;
        if (j < n && WEAK.has(norm(ws[j - 1].text))) c += 1500;
        if (best[i] + c < best[j]) { best[j] = best[i] + c; prev[j] = i; }
      }
    }
    const parts = []; let j = n;
    while (j > 0) { const i = prev[j]; parts.unshift(ws.slice(i, j)); j = i; }
    return parts;
  }

  UL.resegment = function () {
    if (!VG.words || !VG.words.length) return;
    const ws = displayWords(VG.words);
    const sentences = []; let cur = [];
    ws.forEach((w) => { cur.push(w); if (/[.!?:]$/.test(w.text) && cur.length >= 3) { sentences.push(cur); cur = []; } });
    if (cur.length) sentences.push(cur);
    const chunks = [];
    sentences.forEach((s) => splitSentence(s).forEach((p) => chunks.push(p)));
    const cues = chunks.map((p, i) => ({ t0: p[0].t0, t1: p[p.length - 1].t1, words: p }));
    cues.forEach((c, i) => { const nx = cues[i + 1]; c.t1 = +(nx ? nx.t0 : c.t1 + 0.35).toFixed(3); });
    VG.cues.splice(0, VG.cues.length, ...cues);
    window.__ulCues = cues.map((c) => ({ t0: c.t0, t1: c.t1, text: c.words.map((w) => w.text).join(' ') }));
  };
})();
