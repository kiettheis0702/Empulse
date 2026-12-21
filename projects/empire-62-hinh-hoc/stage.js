/* 62 công thức hình học — v2 "5 công thức mẹ". Shared stage + data. All motion is seekable. */
(function () {
  const S = (window.ST = {});
  S.GOLD = '#F5A524';

  /* 5 công thức mẹ + nhóm thuộc riêng */
  S.MOMS = [
    { id: 'sin', label: 'Diện tích đa giác', tex: 'S=\\tfrac12\\,ab\\sin C' },
    { id: 'tron', label: 'Hình tròn', tex: 'S=\\tfrac12\\,\\alpha r^2' },
    { id: 'para', label: 'Parabol · Archimedes', tex: 'S=\\tfrac23\\,Dh' },
    { id: 'simp', label: 'Thể tích · Simpson', tex: 'V=\\tfrac h6(B_1+4M+B_2)' },
    { id: 'tp', label: 'Thể tích · Tích phân', tex: 'V=\\int S(x)\\,dx' },
  ];

  /* 62 công thức theo đúng thứ tự PDF của Kiệt (trang 1→6). f = họ. */
  S.F = [
    ['Tam giác bất kỳ', 'sin', 'S=\\tfrac12 ab\\sin C'], ['Tam giác vuông', 'sin', 'S=\\tfrac12 ab'], ['Tam giác đều', 'sin', 'S=\\tfrac{a^2\\sqrt3}{4}'],
    ['Hình vuông', 'sin', 'S=a^2'], ['Hình chữ nhật', 'sin', 'S=ab'], ['Hình bình hành', 'sin', 'S=ah'],
    ['Hình thoi', 'sin', 'S=\\tfrac{d_1d_2}{2}'], ['Hình thang', 'sin', 'S=\\tfrac{(a+b)h}{2}'], ['Tứ giác chéo vuông góc', 'sin', 'S=\\tfrac{AC\\cdot BD}{2}'],
    ['Tứ giác lồi', 'sin', 'S=\\tfrac12 d_1d_2\\sin\\varphi'], ['Hình tròn', 'tron', 'S=\\pi r^2'], ['Hình elip', 'tron', 'S=\\pi ab'],
    ['Hình vành khuyên', 'tron', 'S=\\pi(R^2-r^2)'], ['Hình quạt tròn', 'tron', 'S=\\tfrac12\\alpha r^2'], ['Hình viên phân', 'tron', 'S=\\tfrac{r^2}{2}(\\alpha-\\sin\\alpha)'],
    ['Cánh hoa cung tròn', 'tron', 'S_1=(\\tfrac\\pi2-1)\\tfrac{a^2}{4}'], ['Mảnh parabol đối xứng', 'para', 'S=\\tfrac23 Dh'], ['Cánh hoa parabol', 'para', 'S_1=\\tfrac{a^2}{12}'],
    ['Tam giác đều bo parabol', 'para', 'S_1=\\tfrac{\\sqrt3}{12}d^2'], ['Tam giác đều bo cung tròn', 'tron', 'S_1=\\tfrac{3\\sqrt3-\\pi}{9}d^2'], ['Parabol có dây xiên', 'para', 'S=\\tfrac{|a|}{6}(x_2-x_1)^3'],
    ['Miền giữa hai parabol', 'para', 'S=\\tfrac{|a_1-a_2|}{6}\\Delta x^3'], ['Khối lăng trụ', 'simp', 'V=Bh'], ['Khối hộp chữ nhật', 'simp', 'V=abc'],
    ['Khối lập phương', 'simp', 'V=a^3'], ['Khối tứ diện đều', 'simp', 'V=\\tfrac{a^3\\sqrt2}{12}'], ['Khối bát diện đều', 'simp', 'V=\\tfrac{a^3\\sqrt2}{3}'],
    ['Khối mười hai mặt đều', 'rieng', 'V=\\tfrac{15+7\\sqrt5}{4}a^3'], ['Khối hai mươi mặt đều', 'rieng', 'V=\\tfrac{5(3+\\sqrt5)}{12}a^3'], ['Khối chóp', 'simp', 'V=\\tfrac13 Bh'],
    ['Tỉ số thể tích', 'rieng', '\\tfrac{V\'}{V}=\\tfrac{SA\'}{SA}\\cdot\\tfrac{SB\'}{SB}\\cdot\\tfrac{SC\'}{SC}'], ['Khối chóp cụt', 'simp', 'V=\\tfrac h3(B_1+B_2+\\sqrt{B_1B_2})'], ['Khối bát diện cụt', 'rieng', 'V=8\\sqrt2\\,a^3'],
    ['Khối mười hai mặt thoi', 'rieng', 'V=\\tfrac{16\\sqrt3}{9}a^3'], ['Đa diện hai đáy song song', 'simp', 'V=\\tfrac h6(B_1+4M+B_2)'], ['Khối mái nhà', 'simp', 'V=\\tfrac{bh}{6}(2a+c)'],
    ['Khối cầu', 'simp', 'V=\\tfrac43\\pi R^3'], ['Khối chỏm cầu', 'simp', 'V=\\pi h^2(R-\\tfrac h3)'], ['Khối đới cầu', 'simp', 'V=\\tfrac{\\pi h}{6}(3r_1^2+3r_2^2+h^2)'],
    ['Khối cầu khoan lỗ xuyên tâm', 'simp', 'V=\\tfrac{\\pi h^3}{6}'], ['Khối nón', 'simp', 'V=\\tfrac13\\pi r^2h'], ['Khối trụ', 'simp', 'V=\\pi r^2h'],
    ['Khối trụ cắt xiên', 'tp', 'V=\\pi R^2\\tfrac{h_1+h_2}{2}'], ['Khối nón cụt', 'simp', 'V=\\tfrac{\\pi h}{3}(R^2+Rr+r^2)'], ['Khối xuyến', 'tp', 'V=2\\pi^2L\\rho^2'],
    ['Mặt cầu nội tiếp tứ diện', 'rieng', 'r=\\tfrac{3V}{S_{tp}}'], ['Khối nêm trụ', 'simp', 'V=\\tfrac23 r^2h'], ['Phần bù của khối nêm trụ', 'simp', 'V=(\\tfrac\\pi2-\\tfrac23)r^2h'],
    ['Giao của hai khối trụ', 'simp', 'V=\\tfrac{16}{3}r^3'], ['Hợp của hai khối trụ', 'simp', 'V=\\pi r^2(h_1+h_2)-\\tfrac{16}{3}r^3'], ['Quay miền parabol quanh Ox', 'tp', 'V=\\tfrac{\\pi a^2}{30}(x_2-x_1)^5'],
    ['Khối paraboloid tròn xoay', 'simp', 'V=\\tfrac12\\pi r^2h'], ['Giao cầu và trụ (Viviani)', 'tp', 'V=\\tfrac23R^3(\\pi-\\tfrac43)'], ['Giao của ba khối trụ', 'tp', 'V=8(2-\\sqrt2)r^3'],
    ['Khối elipsoid', 'simp', 'V=\\tfrac43\\pi abc'], ['Thiết diện hình vuông', 'tp', 'V=\\int_a^b s(x)^2dx'], ['Khối nón đáy elip', 'simp', 'V=\\tfrac13\\pi abh'],
    ['Hyperboloid một tầng', 'simp', 'V=\\pi a^2(h+k+\\tfrac{h^3+k^3}{3b^2})'], ['Đường hình tim', 'tp', 'V=\\tfrac83\\pi a^3'], ['Đường sao bốn cánh', 'tp', 'V=\\tfrac{32}{105}\\pi a^3'],
    ['Đường giọt nước', 'tp', 'V=\\tfrac{\\pi a^2h}{20}'], ['Một vòm cycloid', 'tp', 'V=5\\pi^2a^3'],
  ].map((r, i) => ({ no: i + 1, name: r[0], f: r[1], tex: r[2] }));
  S.count = (f) => S.F.filter((x) => x.f === f).length;

  S.tex = (s, o) => window.katex.renderToString(s, Object.assign({ throwOnError: false, output: 'html' }, o || {}));
  S.gt = () => (VG.timing && VG.timing.start) || 0;
  S.clamp = (x) => Math.max(0, Math.min(1, x));
  S.ease = (x) => { x = S.clamp(x); return 1 - Math.pow(1 - x, 3); };
  S.inout = (x) => { x = S.clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

  S.background = function (root, pj) {
    root.appendChild(VG.el('div', 'bg'));
    const g = VG.el('div', 'bg-grid'); g.style.animationDelay = (-S.gt()).toFixed(3) + 's'; root.appendChild(g);
    const wm = VG.el('div', 'wm'); wm.innerHTML = '<img src="' + pj + '/media/logo-gold.png" alt="">'; root.appendChild(wm);
  };
  S.brand = function (root, pj, sub) {
    const b = VG.el('div', 'brand');
    b.innerHTML = '<img src="' + pj + '/media/crown-gold.png" alt=""><div><div class="bt">EMPIRE TEAM</div><div class="bs">' + VG.esc(sub || 'ÔN THI V-ACT 2027') + '</div></div>';
    root.appendChild(b); return b;
  };
  S.counter = function (root, fn) {
    const c = VG.el('div', 'cnt'); c.innerHTML = '<span class="n">00</span><small>/62</small>'; root.appendChild(c);
    const n = c.querySelector('.n'); VG.addSeek((t) => { n.textContent = String(fn(t)).padStart(2, '0'); }); return c;
  };

  /* Bức tường 62 thẻ: 5 cột x 13 hàng trong cột an toàn x120–780 */
  S.CELL = { w: 12.4, h: 6.9, gx: 1.0, gy: 0.64 };
  S.cellPos = (i) => ({ x: (i % 5) * (S.CELL.w + S.CELL.gx), y: Math.floor(i / 5) * (S.CELL.h + S.CELL.gy) });
  S.wall = function (root) {
    const w = VG.el('div', 'wall'); root.appendChild(w);
    const chips = S.F.map((f, i) => {
      const c = VG.el('div', 'chip' + (f.f === 'rieng' ? ' rieng' : ''));
      const p = S.cellPos(i); c.style.left = p.x + 'rem'; c.style.top = p.y + 'rem';
      c.innerHTML = '<p class="kx">' + S.tex(f.tex) + '</p>'; w.appendChild(c);
      // co chữ cho vừa thẻ (KaTeX có thể rộng hơn thẻ)
      const k = c.querySelector('.katex');
      return { el: c, k, f, p };
    });
    return { el: w, chips };
  };
  S.fitChips = function (chips) {
    chips.forEach((c) => {
      const cw = c.el.clientWidth - 14, ch = c.el.clientHeight - 10;
      const r = c.k.getBoundingClientRect();   // bề rộng thật của công thức đang hiển thị (inline span không có scrollWidth)
      const sc = Math.min(1, cw / Math.max(1, r.width), ch / Math.max(1, r.height));
      if (sc < 1) c.k.style.fontSize = (2 * sc).toFixed(2) + 'rem';
      // KaTeX extends a radical 400em past its clipping box. Bound the
      // actual overbar to the radicand so it stays inside the moving tile.
      c.k.querySelectorAll('.sqrt svg[width="400em"] path').forEach((path) => {
        const svg = path.ownerSVGElement;
        const em = parseFloat(getComputedStyle(svg).fontSize);
        const bar = Math.ceil(1000 * svg.parentElement.offsetWidth / em);
        if (bar > 850 && bar < 12000) {
          path.setAttribute('d', path.getAttribute('d').replaceAll('400000', String(bar)));
        }
      });
    });
  };

  /* Hàng công thức mẹ */
  S.MOM_TOP = (i) => i * 16.4;
  S.momRow = function (parent, m, i) {
    const r = VG.el('div', 'mom'); r.style.top = S.MOM_TOP(i) + 'rem';
    r.innerHTML = '<div class="no">' + (i + 1) + '</div><div class="body"><div class="lb">' + VG.esc(m.label) + '</div><p class="fx">' + S.tex(m.tex) + '</p></div>' +
      '<div class="ct"><span>0</span><small>CÔNG THỨC</small></div>';
    if (m.id === 'simp') r.querySelector('.fx').style.fontSize = '3.3rem';   // công thức dài nhất
    parent.appendChild(r); return r;
  };
})();
