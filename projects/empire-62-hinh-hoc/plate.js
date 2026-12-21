/* 62 công thức hình học — các loại cảnh dùng chung (bản đầy đủ).
   Dữ liệu: window.FIGS (hình rút từ PDF, tools/extract_figs.py), window.FORMULAS (data/formulas.json).
   Khung TikTok 1080×1920: nội dung x120–960, y160–1440; dưới y840 chỉ dùng cột x120–780.
   Mọi chuyển động đều tua được (CSS animation có delay, hoặc VG.addSeek). */
(function () {
  const ST = window.ST;
  const NS = 'http://www.w3.org/2000/svg';
  const sv = (tag, a, parent) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; };
  const at = (ph, fb) => { if (ph == null) return fb; if (typeof ph === 'number') return ph; const t = VG.timeOf(ph); return t == null ? fb : Math.max(0.15, t - 0.12); };
  const anim = (el, name, dur, t, ease) => { el.style.animation = name + ' ' + dur + 's ' + (ease || 'cubic-bezier(.22,1,.36,1)') + ' ' + Math.max(0, t).toFixed(3) + 's both'; return el; };
  const gold = (s) => '\\textcolor{' + ST.GOLD + '}{' + s + '}';
  ST.at = at;
  /** chữ thường có công thức nội dòng $...$ */
  ST.md = (s) => String(s || '').split(/(\$[^$]+\$)/).map((p) => (p.startsWith('$') && p.endsWith('$') && p.length > 1 ? ST.tex(p.slice(1, -1)) : VG.esc(p))).join('');

  /* ---------- 6 chặng: 5 họ công thức mẹ + 6 đặc biệt ---------- */
  ST.FAM = [10, 7, 5, 24, 10, 6];
  ST.progress = function (root, done, cur) {
    const bar = VG.el('div', 'prog'); root.appendChild(bar);
    let off = 0;
    ST.FAM.forEach((n, i) => {
      const seg = VG.el('div', 'seg' + (i === cur ? ' cur' : '')); seg.style.flex = n + ' 1 0';
      const fill = VG.el('i'); fill.style.width = (100 * Math.max(0, Math.min(n, done - off)) / n).toFixed(1) + '%';
      seg.appendChild(fill); bar.appendChild(seg); off += n;
    });
    return bar;
  };
  ST.top = function (root, PJ, sub, count, fam) {
    root.classList.add('plate-pg', 'fx-C', 'fam-' + (fam == null ? 0 : fam));  // logo chìm xuống vùng trống cuối khung; fam-N = màu chặng
    ST.background(root, PJ);
    ST.brand(root, PJ, sub);
    ST.counter(root, () => count);
    ST.progress(root, count, fam);
  };

  /* ---------- hình của Kiệt ---------- */
  // Dịch nhãn theo đơn vị viewBox của hình gốc. Với các mặt elip hẹp,
  // thu cả chữ và chỉ số để chúng nằm trọn giữa hai nét.
  const labelFit = {
    '01': { B: [-4, 3] }, '58': { a: [0, -4] },
    '48': { 'α': [4, 2, 14] }, '51': { x: [0, -4] },
    '07': { A: [-5, 0], d1: [5, -5], d2: [0, -8] },
    '14': { B: [0, -7] }, '15': { B: [0, -7] }, '19': { A: [0, -4] },
    '35': { B2: [0, -4, 13], B1: [0, -1, 14], h: [-4, 0] },
    '32': { B2: [0, -4, 13] },
    '42': { r: [-6, 0, 15] }, '41': { r: [-9, -1, 14] },
    '37': { R: [-5, -3, 15] },
    '38': { r: [-2, -6, 14], h: [0, -6, 14] },
    '39': { r2: [-9, -4, 10.5], r1: [-10, -3, 10.5] },
    '55': { a: [0, -4] }, '47': { 'α': [3, 2, 15] },
    '43': { R: [-6, -1, 15] }, '45': { L: [0, -3, 14] },
  };
  ST.figure = function (root, id, cls, box) {
    const F = window.FIGS[id];
    const wrap = VG.el('div', cls || 'pf'); root.appendChild(wrap);
    const bw = (box && box[0]) || 840, bh = (box && box[1]) || 480, kmax = (box && box[2]) || 3.0;
    const k = Math.min(bw / F.vb[2], bh / F.vb[3], kmax);          // cùng tỉ lệ cho mọi hình → nét/chữ đồng cỡ
    const svg = sv('svg', { viewBox: F.vb.join(' ') }, wrap);
    svg.style.width = (F.vb[2] * k / 10).toFixed(2) + 'rem'; svg.style.height = (F.vb[3] * k / 10).toFixed(2) + 'rem';
    const gid = 'fg' + (ST._gid = (ST._gid || 0) + 1);               // gradient tô mặt hình (màu lấy từ CSS --fc1/--fc2)
    const defs = sv('defs', {}, svg), lg = sv('linearGradient', { id: gid, x1: 0, y1: 0, x2: 0.35, y2: 1 }, defs);
    sv('stop', { offset: '0', class: 'gs1' }, lg); sv('stop', { offset: '1', class: 'gs2' }, lg);
    const gFill = sv('g', { 'data-vg-bg': '1', class: 'gfill' }, svg);
    gFill.style.setProperty('--gf', 'url(#' + gid + ')');
    const gShape = sv('g', {}, svg), gAux = sv('g', {}, svg), gMark = sv('g', {}, svg), gDot = sv('g', {}, svg), gLab = sv('g', { 'data-qa-pass': '1' }, svg);   // nhãn đặt đúng vị trí PDF của Kiệt (đã soát bằng mắt)
    F.items.forEach((it) => {
      if (it.fill) sv('path', { d: it.d, class: 'fl' }, gFill);
      if (it.k === 'dot') { sv('path', { d: it.d, class: 'dt' }, gDot); return; }
      const g = it.k === 'mark' ? gMark : it.k === 'aux' ? gAux : gShape;
      const p = sv('path', { d: it.d, class: 'ln ' + it.k + (it.dash ? ' dash' : '') }, g);
      if (it.dash) p.setAttribute('stroke-dasharray', '4 3');
    });
    if (gShape.children.length > 60) wrap.classList.add('dense');      // hình lưới dày (giao hai/ba khối trụ): nét mảnh, không quầng
    if (!F.items.some((it) => it.fill)) {                              // PDF không tô mặt (37 cầu, 52, 55): tô vùng nét lớn nhất
      let best = null, ba = 0;
      gShape.querySelectorAll('path').forEach((p) => { const b = p.getBBox(), a = b.width * b.height; if (a > ba) { ba = a; best = p; } });
      if (best) sv('path', { d: best.getAttribute('d'), class: 'fl' }, gFill);
    }
    F.labels.forEach((l) => {
      const [dx, dy, size] = labelFit[id]?.[l.t + (l.sub || '')] || [0, 0];
      const t = sv('text', { x: l.x + dx, y: l.y + dy, class: 'lb' + (l.hl ? ' g' : ''), 'data-qa-pass': '1' }, gLab);
      if (size) t.style.fontSize = size + 'px';
      t.appendChild(document.createTextNode(l.t));
      if (l.sub) { const s = sv('tspan', { 'baseline-shift': 'sub', 'font-size': '70%' }, t); s.textContent = l.sub; }
    });
    return { wrap, svg, gFill, gShape, gAux, gMark, gDot, gLab };
  };
  /** vẽ hình: nét liền vẽ dần, nét đứt (dasharray riêng) hiện mờ dần, nhãn/điểm hiện sau, ký hiệu vàng vẽ cuối */
  ST.drawFigure = function (fg, t0, dur) {
    const solid = Array.from(fg.gShape.querySelectorAll('path:not(.dash)'));
    const dashed = Array.from(fg.svg.querySelectorAll('path.dash'));
    if (solid.length > 60) anim(fg.gShape, 'fade-in', 0.6, t0, 'ease');      // hình lưới dày (giao hai/ba khối trụ)
    else VG.draw({ querySelectorAll: () => solid }, t0, dur);
    const aux = Array.from(fg.gAux.querySelectorAll('path:not(.dash)'));
    if (aux.length > 60) anim(fg.gAux, 'fade-in', 0.6, t0, 'ease');
    else VG.draw({ querySelectorAll: () => aux }, t0 + dur * 0.6, dur * 0.4, { stagger: false });
    dashed.forEach((p) => anim(p, 'fade-in', 0.35, t0 + dur * 0.55, 'ease'));
    anim(fg.gFill, 'fade-in', 0.5, t0 + 0.1, 'ease');
    Array.from(fg.gDot.children).forEach((d, i) => anim(d, 'fade-in', 0.2, t0 + 0.3 + i * 0.06, 'ease'));
    Array.from(fg.gLab.children).forEach((l, i) => anim(l, 'fade-in', 0.25, t0 + 0.4 + i * 0.04, 'ease'));
    const marks = Array.from(fg.gMark.querySelectorAll('path:not(.dash)'));
    VG.draw({ querySelectorAll: () => marks }, t0 + dur + 0.1, 0.45);
  };

  /* ---------- trang công thức (một hình) ---------- */
  ST.plate = function (root, PJ, P) {
    root.classList.add('plate-pg');
    ST.top(root, PJ, P.mom ? 'CÔNG THỨC MẸ SỐ ' + P.mom : '6 CÔNG THỨC ĐẶC BIỆT', P.no, P.fam);
    const F = window.FORMULAS[P.pdf];

    const fg = ST.figure(root, P.pdf);
    ST.drawFigure(fg, -0.3, 0.85);                                      // khung 0 đã có nét đang vẽ

    const nm = VG.el('div', 'pn'); nm.innerHTML = '<b>' + String(P.no).padStart(2, '0') + '</b><span>' + VG.esc(P.name || F.name) + '</span>';
    root.appendChild(nm);
    if (P.from) { const fr = VG.el('div', 'pfrom'); fr.innerHTML = ST.md(P.from); anim(fr, 'up-in', 0.4, 0.3); root.appendChild(fr); }

    const card = VG.el('div', 'pc'); root.appendChild(card);
    const inner = VG.el('div', 'pci'); card.appendChild(inner);
    const seq = [];
    (F.pre || []).forEach((n) => { const e = VG.el('p', 'pnote'); e.innerHTML = ST.md(n); inner.appendChild(e); seq.push(e); });
    F.groups.forEach((g, gi) => {
      let lb = null;
      if (g.label) { lb = VG.el('div', 'pl'); lb.innerHTML = ST.md(g.label); inner.appendChild(lb); }
      g.rows.forEach((r, ri) => {
        const hl = P.hl && P.hl[0] === gi && P.hl[1] === ri;
        const e = VG.el('p', 'pr' + (hl ? ' hl' : '')); e.innerHTML = ST.tex(hl ? gold(r) : r); inner.appendChild(e);
        if (ri === 0 && lb) e.__lb = lb;
        seq.push(e);
      });
    });
    (F.notes || []).forEach((n) => { const e = VG.el('p', 'pnote'); e.innerHTML = ST.md(n); inner.appendChild(e); seq.push(e); });
    const t0 = 0.4, step = Math.min(0.24, 1.6 / Math.max(1, seq.length));
    anim(card, 'pop-in', 0.4, t0 - 0.15);
    seq.forEach((e, i) => {
      const t = t0 + i * step, note = e.classList.contains('pnote');
      anim(e, note ? 'fade-in' : 'up-in', 0.4, t, note ? 'ease' : null);
      if (e.__lb) anim(e.__lb, 'fade-in', 0.3, t - 0.05, 'ease');
    });
    return { fg, card, nm };
  };
  /* co chữ cho vừa (chạy sau khi font đã tải) */
  ST.remPx = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
  // Keep fitted geometry proportional when the viewport changes after setup.
  const rem = (px) => (px / ST.remPx()).toFixed(4) + "rem";
  ST.fitText = function (el, availPx) {
    if (!el) return;
    const w = el.getBoundingClientRect().width;
    if (w > availPx) el.style.fontSize = rem(parseFloat(getComputedStyle(el).fontSize) * availPx / w * 0.99);
  };
  ST.fitPlate = function (root) {
    const rp = ST.remPx();
    const card = root.querySelector('.pc');
    if (card) {
      const inner = card.querySelector('.pci');
      const W = inner.clientWidth;
      inner.querySelectorAll('.pr .katex').forEach((k) => ST.fitText(k, W));
      const maxH = 41.5 * rp, h = inner.scrollHeight;
      if (h > maxH) { const z = maxH / h; inner.style.zoom = z.toFixed(3); inner.style.width = (100 / z).toFixed(2) + '%'; }
    }
    const nm = root.querySelector('.pn');
    if (nm) ST.fitText(nm.querySelector('span'), 66 * rp - nm.querySelector('b').getBoundingClientRect().width - 2.4 * rp);
    const fr = root.querySelector('.pfrom');
    if (fr) ST.fitText(fr, 66 * rp);
  };

  /* ---------- giới thiệu công thức mẹ ---------- */
  ST.mom = function (root, PJ, M) {
    ST.top(root, PJ, 'CÔNG THỨC MẸ SỐ ' + M.mom, M.count, M.mom - 1);
    const big = VG.el('div', 'mbx'); big.innerHTML = '<div class="mk">CÔNG THỨC MẸ <b>SỐ ' + M.mom + '</b></div><p class="fx">' + ST.tex(M.tex) + '</p><div class="lb">' + VG.esc(M.label) + '</div>';
    anim(big, 'punch', 0.5, 0); root.appendChild(big);
    const fg = ST.figure(root, M.fig, 'mfig', [840, 205, 3.4]);
    ST.drawFigure(fg, 0.15, 0.8);
    const kids = VG.el('div', 'kids'); root.appendChild(kids);
    kids.innerHTML = '<div class="kt"><b>' + M.kids.length + '</b> công thức con</div><div class="kl"></div>';
    const kl = kids.querySelector('.kl');
    if (M.kids.length > 12) kl.classList.add('dense');
    const tA = 0.9, span = Math.min(3.2, 0.14 * M.kids.length + 0.8);
    anim(kids, 'pop-in', 0.4, tA - 0.2);
    M.kids.forEach((c, i) => {
      const e = VG.el('div', 'kc'); e.innerHTML = '<b>' + String(c.no).padStart(2, '0') + '</b><span>' + VG.esc(c.name) + '</span>';
      kl.appendChild(e); anim(e, 'up-in', 0.35, tA + span * i / Math.max(1, M.kids.length - 1));
    });
  };
  ST.fitMom = function (root) {
    const rp = ST.remPx();
    ST.fitText(root.querySelector('.mbx .katex'), 80 * rp);
    // hình nằm giữa hộp công thức và thẻ "công thức con": hộp cao (tích phân) thì hạ hình xuống, thu nhỏ cho vừa
    const kx = root.querySelector('.mbx .katex');
    if (kx && kx.offsetHeight > 13 * rp) kx.style.fontSize = rem(parseFloat(getComputedStyle(kx).fontSize) * 13 * rp / kx.offsetHeight);   // offset*: không bị transform của hiệu ứng làm sai
    const mb = root.querySelector('.mbx'), mf = root.querySelector('.mfig'), kd = root.querySelector('.kids');
    if (mb && mf && kd) {
      const top = mb.offsetTop + mb.offsetHeight + 2.4 * rp, bot = kd.offsetTop - 2.0 * rp;
      if (mf.offsetTop < top) {
        const h = Math.max(8 * rp, bot - top), sv0 = mf.querySelector('svg');
        mf.style.top = rem(top); mf.style.height = rem(h);
        if (sv0) { const w0 = parseFloat(sv0.style.width) * rp, h0 = parseFloat(sv0.style.height) * rp; if (h0 > h) { sv0.style.width = rem(w0 * h / h0); sv0.style.height = rem(h); } }
      }
    }
    // tên dài: co ĐỀU cả danh sách (tối đa còn 85%), tên nào vẫn dài thì xuống 2 dòng — không cắt "…", không chữ tí hon
    const sp = [...root.querySelectorAll('.kc span')];
    const room = (s) => { const kc = s.parentElement, nb = kc.querySelector('b'); return kc.clientWidth - nb.offsetWidth - parseFloat(getComputedStyle(kc).columnGap || 0) - 2; };
    if (sp.length) {
      sp.forEach((s) => { s.style.whiteSpace = 'nowrap'; });
      const r = Math.min(1, ...sp.map((s) => room(s) / s.scrollWidth));
      if (r < 1) {
        const k = Math.max(r, 0.85), fs = parseFloat(getComputedStyle(sp[0]).fontSize) * k;
        sp.forEach((s) => { s.style.fontSize = rem(fs); });
        sp.forEach((s) => { if (s.scrollWidth > room(s)) s.classList.add('wrap'); });
      }
      sp.forEach((s) => { s.style.whiteSpace = ''; });
    }
  };

  /* ---------- thẻ chữ lớn (lưu lại / chặng / đặc biệt) ---------- */
  const ICONS = {
    save: '<svg viewBox="0 0 100 120"><path class="ic" d="M14 8h72v104L50 86 14 112z"/></svg>',
    check: '<svg viewBox="0 0 120 120"><circle class="ic" cx="60" cy="60" r="50"/><path class="ic2" d="M36 62l16 16 34-36"/></svg>',
    star: '<svg viewBox="0 0 120 120"><path class="ic" d="M60 8l15 33 36 4-27 24 8 36-32-19-32 19 8-36L9 45l36-4z"/></svg>',
  };
  ST.card = function (root, PJ, C) {
    ST.top(root, PJ, C.sub || 'ÔN THI V-ACT 2027', C.count, C.fam);
    const ic = VG.el('div', 'cic'); ic.innerHTML = ICONS[C.icon] || ICONS.save; anim(ic, 'pop-in', 0.5, 0); root.appendChild(ic);
    const ph = C.phases.map((p, i) => ({ p, t: i === 0 ? 0 : at(p.at, 1.5 + i * 2) }));
    ph.forEach(({ p, t }, i) => {
      const box = VG.el('div', 'cbig'); box.innerHTML = p.lines.map((l) => '<div class="cl">' + l + '</div>').join('');
      if (p.small) box.innerHTML += '<div class="cs">' + p.small + '</div>';
      const a = [(i === 0 ? 'punch .5s' : 'up-in .45s') + ' cubic-bezier(.22,1,.36,1) ' + t.toFixed(3) + 's both'];
      const nx = ph[i + 1];
      if (nx) a.push('fade-out .18s linear ' + (nx.t - 0.2).toFixed(3) + 's forwards');
      box.style.animation = a.join(', ');
      if (i === 0 && nx) box.dataset.qaPass = '1';
      root.appendChild(box);
    });
    if (C.fillAt) { const tf = at(C.fillAt, 2); ic.querySelectorAll('.ic').forEach((p) => anim(p, 'ic-fill', 0.4, tf, 'ease')); }
  };
  ST.fitCard = function (root) { const rp = ST.remPx(); root.querySelectorAll('.cbig .cl').forEach((d) => ST.fitText(d, 66 * rp)); };

  /* ---------- 4 khối đặc biệt trong một khung 2×2 ---------- */
  ST.grid4 = function (root, PJ, G) {
    ST.top(root, PJ, '6 CÔNG THỨC ĐẶC BIỆT', G.count, 5);
    const k = VG.el('div', 'g4k'); k.innerHTML = G.kicker; root.appendChild(k);
    const grid = VG.el('div', 'g4'); root.appendChild(grid);
    G.items.forEach((it, i) => {
      const F = window.FORMULAS[it.pdf];
      const cell = VG.el('div', 'g4c'); grid.appendChild(cell);
      const fg = ST.figure(cell, it.pdf, 'g4f', [280, 300, 1.75]);
      const t = 0.15 + i * (G.step || 0.6);
      anim(cell, 'pop-in', 0.4, t - 0.1);
      ST.drawFigure(fg, t, 0.6);
      const nm = VG.el('div', 'g4n'); nm.innerHTML = '<b>' + String(it.no).padStart(2, '0') + '</b> ' + VG.esc(it.name); cell.appendChild(nm);
      const fx = VG.el('p', 'g4x'); fx.innerHTML = ST.tex(F.groups[0].rows[0]); cell.appendChild(fx);
    });
  };
  ST.fitGrid = function (root) {
    const rp = ST.remPx();
    root.querySelectorAll('.g4c').forEach((c) => { ST.fitText(c.querySelector('.g4x .katex'), c.clientWidth - 2.4 * rp); ST.fitText(c.querySelector('.g4n'), c.clientWidth - 2.4 * rp); });
  };

  /* ---------- tổng kết ---------- */
  ST.sum = function (root, PJ, S) {
    ST.top(root, PJ, 'TỔNG KẾT', 62, 6);
    const h = VG.el('div', 'h1'); h.style.top = '28rem'; h.style.fontSize = '7.4rem'; h.innerHTML = S.title; anim(h, 'punch', 0.5, 0); root.appendChild(h);
    const M = VG.el('div', 'moms'); root.appendChild(M);
    const rows = ST.MOMS.map((m, i) => ST.momRow(M, m, i));
    const rest = VG.el('div', 'rest'); rest.innerHTML = '<b>+6</b> công thức đặc biệt phải thuộc riêng'; M.appendChild(rest);
    rows.forEach((r, i) => { r.querySelector('.ct span').textContent = ST.FAM[i]; anim(r, 'pop-in', 0.4, 0.15 + i * 0.12); });
    anim(rest, 'fade-in', 0.35, 0.8, 'ease');
    const tH = at(S.hotAt, 1.2);
    VG.addSeek((t) => rows.forEach((r, i) => r.classList.toggle('hot', t >= tH + i * 0.1)));
  };

  /* ---------- kêu gọi + thẻ kênh TikTok ---------- */
  ST.cta = function (root, PJ, C) {
    root.classList.add('plate-pg');
    ST.background(root, PJ);
    ST.brand(root, PJ, 'ÔN THI V-ACT 2027');
    const ch = VG.el('div', 'tk'); root.appendChild(ch);
    ch.innerHTML =
      '<div class="row"><img class="av" src="' + PJ + '/media/tiktok-avatar.jpg" alt="">' +
      '<div class="ti"><div class="nm">' + VG.esc(C.name) + '</div><div class="hd">@' + VG.esc(C.handle) + '</div>' +
      '<div class="stt"><span><b>' + C.followers + '</b> Follower</span><span><b>' + C.likes + '</b> Thích</span></div></div></div>' +
      '<div class="bio">' + C.bio.map(VG.esc).join('<br>') + '</div>' +
      '<div class="btns"><span class="fo">Follow</span><span class="msg">Nhắn tin</span></div>';
    anim(ch, 'punch', 0.5, 0);
    const msg = ch.querySelector('.msg'); const tM = at(C.msgAt, 4);
    VG.addSeek((t) => msg.classList.toggle('on', t >= tM));
    const tx = VG.el('div', 'ctx'); root.appendChild(tx);
    tx.innerHTML = C.lines.map((l, i) => '<div class="c' + i + '">' + l + '</div>').join('');
    Array.from(tx.children).forEach((d, i) => anim(d, 'up-in', 0.45, i === C.lines.length - 1 ? tM - 0.1 : 0.35 + i * 0.35));
  };
  ST.fitCta = function (root) { const rp = ST.remPx(); root.querySelectorAll('.ctx .c1').forEach((d) => ST.fitText(d, 66 * rp)); };
})();
