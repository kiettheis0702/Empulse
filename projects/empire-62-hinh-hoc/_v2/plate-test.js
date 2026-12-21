/* Trang công thức chuẩn (dùng cho cả 62 hình) — bố cục theo KICH-BAN.md:
   y160–320 dải đầu (vương miện · mẹ số · bộ đếm) · y310–810 hình của Kiệt (đổi màu) · tên hình ·
   dòng "suy ra từ" màu vàng · thẻ công thức trong cột x120–780 tới y≤1430.
   ST.plate(root, PJ, P):
     P = { no, name, mom, from: html|null, fig: '01', rows: [{ label?, tex, at?, note? }], marksAt?: phrase }
     row.at = cụm từ trong lời đọc để hiện dòng đó (không có → hiện theo nhịp đều). */
(function () {
  const ST = window.ST;
  const NS = 'http://www.w3.org/2000/svg';
  const sv = (tag, a, parent) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; };
  const at = (ph, fb) => { if (!ph) return fb; const t = VG.timeOf(ph); return t == null ? fb : Math.max(0.15, t - 0.12); };

  ST.figure = function (root, id) {
    const F = window.FIGS[id];
    const box = VG.el('div', 'pf'); root.appendChild(box);
    // cùng một tỉ lệ phóng cho mọi hình (tối đa 3×) để nét và chữ đồng cỡ giữa các trang
    const k = Math.min(840 / F.vb[2], 480 / F.vb[3], 3.0);
    const svg = sv('svg', { viewBox: F.vb.join(' ') }, box);
    svg.style.width = (F.vb[2] * k / 10).toFixed(2) + 'rem'; svg.style.height = (F.vb[3] * k / 10).toFixed(2) + 'rem';
    const gFill = sv('g', { 'data-vg-bg': '1' }, svg);
    const gShape = sv('g', {}, svg), gAux = sv('g', {}, svg), gMark = sv('g', {}, svg), gDot = sv('g', {}, svg), gLab = sv('g', {}, svg);
    F.items.forEach((it) => {
      if (it.fill) sv('path', { d: it.d, class: 'fl' }, gFill);
      if (it.k === 'dot') { sv('path', { d: it.d, class: 'dt' }, gDot); return; }
      const g = it.k === 'mark' ? gMark : it.k === 'aux' ? gAux : gShape;
      const p = sv('path', { d: it.d, class: 'ln ' + it.k }, g);
      if (it.dash) p.setAttribute('stroke-dasharray', '4 3');
    });
    F.labels.forEach((l) => {
      const t = sv('text', { x: l.x, y: l.y, class: 'lb' + (l.hl ? ' g' : '') }, gLab);
      t.appendChild(document.createTextNode(l.t));
      if (l.sub) { const s = sv('tspan', { 'baseline-shift': 'sub', 'font-size': '70%' }, t); s.textContent = l.sub; }
    });
    return { box, svg, gFill, gShape, gAux, gMark, gDot, gLab };
  };

  ST.plate = function (root, PJ, P) {
    root.classList.add('plate-pg');
    ST.background(root, PJ);
    ST.brand(root, PJ, P.mom ? 'CÔNG THỨC MẸ SỐ ' + P.mom : 'THUỘC RIÊNG');
    ST.counter(root, () => P.no);

    // hình: nét chính vẽ trong 0.75 s, nền + nhãn + điểm hiện dần; ký hiệu vàng vẽ khi lời đọc nhắc tới
    const fg = ST.figure(root, P.fig);
    const tDrawEnd = VG.draw(fg.gShape, -0.35, 0.8);   // khung 0 đã có hình đang vẽ dở
    VG.draw(fg.gAux, tDrawEnd, 0.3, { stagger: false });
    fg.gFill.style.animation = 'fade-in .5s ease 0s both';
    Array.from(fg.gDot.children).forEach((d, i) => { d.style.animation = 'fade-in .2s ease ' + (0.05 + i * 0.07).toFixed(2) + 's both'; });
    Array.from(fg.gLab.children).forEach((l, i) => { l.style.animation = 'fade-in .25s ease ' + (0.15 + i * 0.05).toFixed(2) + 's both'; });
    VG.draw(fg.gMark, at(P.marksAt, 0.8), 0.45);

    // tên hình + dòng suy ra
    const nm = VG.el('div', 'pn'); nm.innerHTML = '<b>' + String(P.no).padStart(2, '0') + '</b><span>' + VG.esc(P.name) + '</span>';
    root.appendChild(nm);
    if (P.from) { const fr = VG.el('div', 'pfrom a-up'); fr.innerHTML = P.from; VG.reveal(fr, 0.35); root.appendChild(fr); }

    // thẻ công thức
    const card = VG.el('div', 'pc'); root.appendChild(card);
    const rows = [];
    let lastLabel = null;
    P.rows.forEach((r, i) => {
      if (r.label && r.label !== lastLabel) {
        const lb = VG.el('div', 'pl'); lb.textContent = r.label; card.appendChild(lb); lastLabel = r.label;
      }
      const el = VG.el(r.note ? 'div' : 'p', r.note ? 'pnote a-fade' : 'pr a-up');
      el.innerHTML = r.note ? r.note : ST.tex(r.tex, { displayMode: false });
      card.appendChild(el);
      rows.push({ el, r, i });
    });
    // thời điểm hiện từng dòng: theo cụm từ, nếu thiếu thì rải đều; nhãn nhóm hiện cùng dòng đầu của nhóm
    const fb = (i) => 0.6 + i * 0.5;
    let tFirst = 99;
    rows.forEach(({ el, r, i }) => {
      const t = at(r.at, fb(i)) + (r.dt || 0);
      tFirst = Math.min(tFirst, t);
      VG.reveal(el, t);
      const prev = el.previousElementSibling;
      if (prev && prev.classList.contains('pl') && !prev.style.animation) prev.style.animation = 'fade-in .3s ease ' + Math.max(0, t - 0.1).toFixed(3) + 's both';
    });
    card.style.animation = 'pop-in .4s cubic-bezier(.22,1,.36,1) ' + Math.max(0, tFirst - 0.12).toFixed(3) + 's both';
    return { fg, card, rows, nm };
  };

  /* co chữ cho vừa cột (chạy sau khi font đã tải) */
  ST.fitPlate = function (root) {
    const card = root.querySelector('.pc');
    const W = card.clientWidth - 2 * 32;
    card.querySelectorAll('.pr .katex').forEach((k) => {
      const w = k.getBoundingClientRect().width;
      if (w > W) k.style.fontSize = (parseFloat(getComputedStyle(k).fontSize) * W / w).toFixed(1) + 'px';
    });
    const nm = root.querySelector('.pn'), sp = nm.querySelector('span');
    const avail = 660 - nm.querySelector('b').getBoundingClientRect().width - 24;
    const w = sp.getBoundingClientRect().width;
    if (w > avail) sp.style.fontSize = (parseFloat(getComputedStyle(sp).fontSize) * avail / w).toFixed(1) + 'px';
  };
})();
