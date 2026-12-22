/* Poster in lưới: một cú máy liền mạch. Nắng -> lăng kính -> phân tử khí -> mắt. Mọi trạng thái là hàm của T. */
(() => {
  const BACKGROUND = '#EAF4FB';
  const PAPER = '#f4ecd8', INK = '#17213a', BLUE = '#1f5fd0', SKY = '#4f97e8', RED = '#e4533a', SUN = '#f2b630';
  const SPECTRUM = [RED, '#f08a2c', SUN, '#3f9e6b', '#2a8fd6', BLUE, '#6a4bb0'];

  const clamp = BF.clamp;
  const ease = BF.ease;
  const hash = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

  function line(c, pts, color, width, p) {
    if (p <= 0) return;
    const len = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      len.push(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      total += len[i - 1];
    }
    let left = total * clamp(p);
    c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length && left > 0; i++) {
      const k = Math.min(1, left / len[i - 1]);
      c.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k);
      left -= len[i - 1];
    }
    c.stroke();
  }

  function disc(c, x, y, r, color) {
    if (r <= 0) return;
    c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  }

  function sun(c, x, y, r, T) {
    c.save(); c.translate(x, y); c.rotate(T * 0.18);
    c.fillStyle = SUN;
    for (let i = 0; i < 12; i++) {
      c.rotate(Math.PI / 6);
      c.beginPath(); c.moveTo(-r * 0.17, -r * 1.14); c.lineTo(0, -r * 1.55); c.lineTo(r * 0.17, -r * 1.14); c.fill();
    }
    c.restore();
    disc(c, x, y, r, SUN);
    disc(c, x + 9, y + 8, r * 0.72, '#f7c84e');
  }

  /* Cảnh 1: chùm trắng vào lăng kính, tách thành dải màu */
  function prism(c, T, t) {
    sun(c, 210, 560, 105, T);
    const inP = ease((t + 0.25) / 1.1);
    line(c, [[280, 630], [500, 850]], INK, 46, inP);
    line(c, [[280, 630], [500, 850]], '#ffffff', 32, inP);
    const split = ease((t - 2.3) / 1.2);
    SPECTRUM.forEach((col, i) => {
      line(c, [[580, 875], [990, 760 + i * 82]], col, 34, clamp(split * 1.35 - i * 0.05));
    });
    c.fillStyle = 'rgba(255,255,255,0.78)'; c.strokeStyle = INK; c.lineWidth = 12; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(540, 700); c.lineTo(715, 1010); c.lineTo(365, 1010); c.closePath(); c.fill(); c.stroke();
  }

  /* Cảnh 2: ánh đỏ đi thẳng, ánh xanh đụng phân tử rồi văng nhiều hướng */
  const MOLS = [[270, 610], [560, 760], [820, 560], [380, 960], [720, 990], [200, 1180], [560, 1220], [880, 1200], [860, 840]];

  function molecules(c, T) {
    MOLS.forEach(([x, y], i) => {
      const a = T * 0.9 + i * 1.7;
      const bx = x + Math.sin(a) * 9, by = y + Math.cos(a * 1.3) * 9;
      disc(c, bx - 17, by, 27, INK); disc(c, bx + 19, by + 6, 27, INK);
    });
  }

  function scatter(c, T, t) {
    const red = ease((t - 0.4) / 1.4);
    line(c, [[40, 860], [1040, 860]], RED, 30, red);
    if (red >= 1) for (let i = 0; i < 4; i++) disc(c, 60 + ((T * 330 + i * 255) % 960), 860, 11, PAPER);

    const hit = [560, 760];
    line(c, [[40, 500], hit], BLUE, 30, ease((t - 2.2) / 1.0));
    const burst = ease((t - 3.3) / 1.0);
    [[270, 610], [820, 560], [380, 960], [720, 990], [860, 840]].forEach((m) => line(c, [hit, m], BLUE, 22, burst));
    const burst2 = ease((t - 4.4) / 1.0);
    [[[380, 960], [200, 1180]], [[380, 960], [560, 1220]], [[720, 990], [880, 1200]], [[720, 990], [560, 1220]], [[270, 610], [60, 760]], [[820, 560], [1020, 470]]]
      .forEach((s) => line(c, s, BLUE, 15, burst2));
    molecules(c, T);
    const ring = (t - 3.3) % 1.1;
    if (t > 3.3) {
      c.globalAlpha = clamp(1 - ring / 1.1); c.strokeStyle = BLUE; c.lineWidth = 9;
      c.beginPath(); c.arc(hit[0], hit[1], 55 + ring * 100, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1;
    }
  }

  /* Cảnh 3: trời phủ xanh, các vệt sáng từ mọi hướng dồn vào mắt */
  function eye(c, T, t) {
    const cx = 540, cy = 930, open = ease((t - 0.15) / 0.7);
    for (let i = 0; i < 26; i++) {
      const a = Math.PI * (0.92 + 1.16 * (i / 25));
      const p = (T * 0.55 + hash(i)) % 1;
      const far = 690 - 470 * p, near = Math.max(215, far - 120);
      c.globalAlpha = ease(t / 1.2) * clamp(p * 4);
      line(c, [[cx + Math.cos(a) * far, cy + Math.sin(a) * far], [cx + Math.cos(a) * near, cy + Math.sin(a) * near]], i % 3 ? '#ffffff' : '#bfe0ff', 17, 1);
    }
    c.globalAlpha = 1;
    const h = 165 * open + 6;
    c.fillStyle = PAPER; c.strokeStyle = INK; c.lineWidth = 16; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(cx - 300, cy);
    c.quadraticCurveTo(cx, cy - h * 1.6, cx + 300, cy);
    c.quadraticCurveTo(cx, cy + h * 1.6, cx - 300, cy);
    c.closePath(); c.fill(); c.stroke();
    c.save(); c.clip();
    disc(c, cx, cy - 18, 112, BLUE); disc(c, cx, cy - 18, 56, INK); disc(c, cx + 34, cy - 52, 22, '#ffffff');
    c.restore();
  }

  function ground(c) {
    c.fillStyle = INK;
    c.beginPath(); c.roundRect(50, 1320, 980, 240, 48); c.fill();
  }

  /* Phụ đề: từ ghép không bị ngắt đôi giữa hai dòng */
  const COMPOUNDS = ['vì sao', 'bầu trời', 'ánh nắng', 'trông trắng', 'thật ra', 'nhiều màu', 'không khí', 'ánh sáng', 'phân tử',
    'màu xanh', 'bước sóng', 'tán xạ', 'màu đỏ', 'màu tím', 'kém nhạy', 'ánh xanh', 'khắp nơi', 'mọi hướng', 'vì thế'];

  function keepCompounds() {
    document.querySelectorAll('.vg-cue').forEach((cue) => {
      const words = Array.from(cue.querySelectorAll('.vg-w'));
      for (let i = 0; i < words.length - 1; i++) {
        if (!COMPOUNDS.includes((words[i].textContent + ' ' + words[i + 1].textContent).toLowerCase().replace(/[.,?!]/g, ''))) continue;
        const box = document.createElement('span');
        box.style.whiteSpace = 'nowrap';
        cue.insertBefore(box, words[i]);
        box.append(words[i], ' ', words[i + 1]);
        if (box.nextSibling && box.nextSibling.nodeType === 3 && box.nextSibling.nextSibling && box.nextSibling.nextSibling.nodeType === 3) box.nextSibling.remove();
        i++;
      }
    });
  }

  /* Giữa hai câu: giữ câu vừa đọc trên dải tối thay vì để trống */
  function holdSubtitle(t) {
    const cues = Array.from(document.querySelectorAll('.vg-cue'));
    cues.forEach((el) => el.classList.remove('hold'));
    if (!cues.length || cues.some((el) => el.classList.contains('on'))) return;
    let last = 0;
    VG.cues.forEach((cue, i) => { if (t >= cue.t0) last = i; });
    cues[last].classList.add('hold');
  }

  BF.film({
    stage: {
      topbar: false,
      theme: {
        bg: BACKGROUND, ink: INK, accent: BLUE, accent2: SUN, accent3: RED,
        subColor: '#ffffff', subAccent: '#ffd35c', subShadow: 'none', layers: [],
        customCss: '#vg-subs{top:132rem;height:24rem;bottom:auto;align-items:center;padding:0 13.5%} .vg-cue{text-wrap:balance} .vg-cue.hold{display:block}.vg-cue{font-size:6.5rem;line-height:1.25}',
      },
    },
    build(F, stg) {
      const s2 = F.S('tanxa'), s3 = F.S('mat');

      const art = F.canvasLayer(stg.root, (c, T) => {
        c.fillStyle = BACKGROUND; c.fillRect(0, 0, 1080, 1920);
        const flood = ease((T - s3 + 0.35) / 0.8);
        if (flood > 0) disc(c, 560, 760, flood * 1500, SKY);
        for (let y = 24; y < 1360; y += 36) {
          for (let x = 24 + ((y / 36) % 2) * 18; x < 1080; x += 36) disc(c, x, y, 2.6, 'rgba(23,33,58,0.11)');
        }
        // Đẩy máy sang trái để nối ba cảnh
        const w1 = ease((T - s2 + 0.3) / 0.6), w2 = ease((T - s3 + 0.3) / 0.6);
        if (w1 < 1) { c.save(); c.translate(-1100 * w1, 0); prism(c, T, T); c.restore(); }
        if (w1 > 0 && w2 < 1) { c.save(); c.translate(1100 * (1 - w1) - 1100 * w2, 0); scatter(c, T, T - s2); c.restore(); }
        if (w2 > 0) { c.save(); c.translate(1100 * (1 - w2), 0); eye(c, T, T - s3); c.restore(); }
        ground(c);
      });

      const label = (text, x, y, size, color, bg) => {
        const el = VG.el('div', '', VG.esc(text));
        el.style.cssText = `position:absolute;left:${BF.r(x)};top:${BF.r(y)};font-size:${BF.r(size)};font-weight:900;line-height:1.15;white-space:nowrap;color:${color};z-index:5;`
          + (bg ? `background:${bg};padding:0.12em 0.45em;border-radius:0.25em;` : '');
        stg.root.appendChild(el);
        return el;
      };

      const tags = [
        { el: label('Trời xanh?', 80, 190, 138, INK), a: -1, b: s2 - 0.3 },
        { el: label('Nắng = nhiều màu', 190, 1130, 68, PAPER, INK), a: F.cueT('nang', 'thật', 3.0) - 0.5, b: s2 - 0.3 },
        { el: label('Đỏ: đi thẳng', 80, 210, 76, '#ffffff', RED), a: s2 + 0.5, b: s3 - 0.35 },
        { el: label('Xanh: toả khắp', 80, 340, 76, '#ffffff', BLUE), a: F.cueT('tanxa', 'tán', 4.0) - 0.5, b: s3 - 0.35 },
        { el: label('Mắt: xanh > tím', 80, 210, 76, '#ffffff', '#5b3fa0'), a: s3 + 0.4, b: F.cueT('mat', 'trời', 3.8) - 0.15 },
        { el: label('Trời xanh!', 80, 200, 138, '#ffffff'), a: F.cueT('mat', 'trời', 3.8), b: F.total + 1 },
      ];
      return { art, tags };
    },
    frame(F, state, T, t) {
      if (!state.wrapped && document.querySelector('.vg-cue')) { keepCompounds(); state.wrapped = true; }
      holdSubtitle(t);
      state.art.render(T);
      state.tags.forEach((g) => {
        const show = T >= g.a && T < g.b;
        const p = g.a < 0 ? 1 : BF.expoOut((T - g.a) / 0.4);
        g.el.style.visibility = show ? 'visible' : 'hidden';
        g.el.style.opacity = clamp(p * 1.3).toFixed(3);
        g.el.style.transform = `translate3d(0, ${BF.r((1 - p) * 40)}, 0)`;
      });
    },
  });
})();