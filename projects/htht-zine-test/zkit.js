/* Zine kit helpers. Static positions in rem; every motion is a seekable CSS animation. */
(function () {
  const Z = (window.Z = {});
  const REM = ['left', 'top', 'right', 'bottom', 'width', 'height'];
  Z.MEDIA = '';   // set by the scene: '{{PROJECT}}/media/'

  Z.T = function (phrase, frac, off) {
    const t = phrase ? VG.timeOf(phrase) : null;
    const base = t == null ? (frac || 0) * VG.duration : t;
    return Math.max(0, +(base + (off == null ? -0.12 : off)).toFixed(3));
  };
  Z.init = function () {
    const root = VG.el('div'); root.id = 'z-root'; document.body.appendChild(root);
    root.appendChild(VG.el('div', 'z-bg'));
    Z.layer = VG.el('div', 'z-layer'); root.appendChild(Z.layer);
    Z.root = root;
    Z.doodles();
    return Z;
  };
  Z.h = function (tag, cls, html, style, parent) {
    const e = VG.el(tag, cls, html);
    if (style) Object.keys(style).forEach((k) => {
      const v = style[k];
      if (k === 'r') e.style.setProperty('--r', v + 'deg');
      else e.style[k] = typeof v === 'number' && REM.includes(k) ? v + 'rem' : v;
    });
    if (style && style.r != null) e.style.transform = `rotate(${style.r}deg)`;
    (parent || Z.layer).appendChild(e);
    return e;
  };
  Z.a = function (el, name, t, dur, ease, fill) {
    const spec = `${name} ${(dur == null ? 0.5 : dur).toFixed(3)}s ${ease || 'cubic-bezier(.2,.8,.2,1)'} ${(+t).toFixed(3)}s ${fill || 'both'}`;
    el.style.animation = el.style.animation ? el.style.animation + ', ' + spec : spec;
    return el;
  };
  Z.out = (el, t) => Z.a(el, 'z-out', t, 0.3, 'ease-in', 'forwards');

  /** Torn-edge paper. o = {left, top, width, height, r, color, seed, t, anim} */
  Z.paper = function (o) {
    const rnd = VG.rand(o.seed || 7);
    const pts = [];
    const n = 14;
    for (let i = 0; i <= n; i++) pts.push(`${(i / n * 100).toFixed(1)}% ${(rnd() * 2.6).toFixed(1)}%`);
    for (let i = 1; i <= n; i++) pts.push(`${(100 - rnd() * 1.4).toFixed(1)}% ${(i / n * 100).toFixed(1)}%`);
    for (let i = n - 1; i >= 0; i--) pts.push(`${(i / n * 100).toFixed(1)}% ${(100 - rnd() * 2.6).toFixed(1)}%`);
    for (let i = n - 1; i >= 1; i--) pts.push(`${(rnd() * 1.4).toFixed(1)}% ${(i / n * 100).toFixed(1)}%`);
    const p = Z.h('div', 'z-paper', '', { left: o.left, top: o.top, width: o.width, height: o.height, r: o.r || 0 });
    const fill = VG.el('div', 'fill'); fill.style.clipPath = `polygon(${pts.join(',')})`;
    if (o.color) p.style.setProperty('--pc', o.color);
    p.appendChild(fill);
    p.inner = VG.el('div', 'z-abs'); p.inner.style.inset = '0'; p.appendChild(p.inner);
    if (o.t != null) Z.a(p, o.anim || 'z-rise', o.t, 0.5);
    return p;
  };
  Z.tape = function (left, top, width, r, t, parent) {
    const e = Z.h('div', 'z-tape', '', { left, top, width, r }, parent);
    if (t != null) Z.a(e, 'z-peel', t, 0.3, 'ease-out');
    return e;
  };
  /** Die-cut sticker (PNG with alpha). o = {left, top, width, r, t, anim, dur} */
  Z.sticker = function (file, o) {
    const img = VG.el('img', 'z-sticker');
    img.src = Z.MEDIA + file;
    Z.layer.appendChild(img);
    img.style.left = o.left + 'rem'; img.style.top = o.top + 'rem'; img.style.width = o.width + 'rem';
    img.style.setProperty('--r', (o.r || 0) + 'deg'); img.style.transform = `rotate(${o.r || 0}deg)`;
    if (o.t != null) Z.a(img, o.anim || 'z-slap', o.t, o.dur || 0.5, 'cubic-bezier(.2,.9,.3,1.25)');
    if (o.wobble) Z.a(img, 'z-wobble', (o.t || 0) + 0.6, 2.4, 'ease-in-out', 'none').style.animationIterationCount = '1, infinite';
    return img;
  };
  /** Printed photo sticker with white border (for JPG art). */
  Z.photo = function (file, o) {
    const d = Z.h('div', 'z-photo', `<img src="${Z.MEDIA + file}">`, { left: o.left, top: o.top, width: o.width, r: o.r || 0 });
    if (o.t != null) Z.a(d, o.anim || 'z-slap', o.t, 0.5, 'cubic-bezier(.2,.9,.3,1.25)');
    return d;
  };
  Z.pill = function (html, o) {
    const e = Z.h('div', 'z-pill', html, { left: o.left, top: o.top, r: o.r || 0 });
    if (o.bg) e.style.background = o.bg;
    if (o.size) e.style.fontSize = o.size + 'rem';
    if (o.t != null) Z.a(e, o.anim || 'z-pop', o.t, 0.45, 'cubic-bezier(.2,.9,.3,1.3)');
    return e;
  };
  Z.svg = function (left, top, w, h, inner, t, anim) {
    const d = Z.h('div', 'z-abs', `<svg viewBox="0 0 ${w * 10} ${h * 10}" width="100%" height="100%" style="overflow:visible">${inner}</svg>`, { left, top, width: w, height: h });
    if (t != null) Z.a(d, anim || 'z-pop', t, 0.45);
    return d;
  };
  /** Animate every stroke path inside el like a pen. */
  Z.draw = function (el, t, dur) {
    el.querySelectorAll('path').forEach((p) => {
      let L = 400; try { L = p.getTotalLength(); } catch (e) {}
      p.style.setProperty('--len', L + 'px'); p.style.strokeDasharray = L + 'px';
      Z.a(p, 'z-draw', t, dur || 0.5, 'cubic-bezier(.5,0,.2,1)');
    });
    return el;
  };
  Z.sparkle = function (left, top, size, color, t) {
    const d = Z.svg(left, top, size, size,
      `<path d="M${size * 5} 0 L${size * 6.1} ${size * 3.9} L${size * 10} ${size * 5} L${size * 6.1} ${size * 6.1} L${size * 5} ${size * 10} L${size * 3.9} ${size * 6.1} L0 ${size * 5} L${size * 3.9} ${size * 3.9} Z" fill="${color}"/>`, t);
    const s = d.firstChild; s.style.transformOrigin = 'center';
    Z.a(s, 'z-twinkle', (t || 0) + 0.4, 1.6, 'ease-in-out', 'none'); s.style.animationIterationCount = 'infinite';
    return d;
  };
  Z.mark = function (el, t) {
    el.querySelectorAll('.z-mk').forEach((s, i) => Z.a(s, 'z-mark', t + i * 0.25, 0.45, 'cubic-bezier(.3,.7,.2,1)'));
  };
  /** Background doodles shared by every scene (same seed = continuity across cuts). */
  Z.doodles = function () {
    const W = 'rgba(255,255,255,.22)';
    Z.svg(4, 150, 30, 10, `<path d="M10 60 C 50 10, 90 110, 130 60 S 210 10, 250 60" fill="none" stroke="${W}" stroke-width="8" stroke-linecap="round"/>`);
    Z.svg(80, 8, 22, 12, `<path d="M10 90 C 60 20, 120 20, 200 70" fill="none" stroke="${W}" stroke-width="8" stroke-linecap="round" stroke-dasharray="2 22"/>`);
    Z.svg(92, 136, 10, 10, `<circle cx="50" cy="50" r="36" fill="none" stroke="${W}" stroke-width="8"/>`);
  };
})();
