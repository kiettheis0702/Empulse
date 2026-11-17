/* Empire kit — brand chrome + drawing helpers shared by every Empire format template.
 * Load after <!--VIDGEN_HEAD--> (needs window.VG). The format template calls EK.boot(format) at the end of <body>.
 * The per-video illustration lives in projects/<slug>/visual.js and registers itself with EK.visual({build, frame}).
 * Contract and examples: skills/gen-video/references/empire-brand.md and empire-visual.md.
 */
(function () {
  const EK = (window.EK = {});
  const S = VG.scene, D = S.data || {}, P = VG.project, B = P.brand || {};
  EK.scene = S; EK.data = D; EK.brand = B;
  const SVGNS = 'http://www.w3.org/2000/svg';

  /* ---------- crown: vector trace of the crown in assets/brand/empire/logo-original.png (same coordinates) ---------- */
  EK.CROWN_VIEW = '102 765 294 246';
  EK.CROWN_D = [
    'M127.3 880 L150.5 962 L346.5 962 L369.7 880 L353 865.6 L299.5 887 L258.5 805 L238.5 805 L197.5 887 L144 865.6 Z',
    'M150.5 973 H346.5 V1001 Q346.5 1010 337.5 1010 H159.5 Q150.5 1010 150.5 1001 Z',
    'M126.5 839.5 a23.5 23.5 0 1 0 0.01 0 Z M126.5 851 a12 12 0 1 1 -0.01 0 Z',
    'M370.5 839.5 a23.5 23.5 0 1 0 0.01 0 Z M370.5 851 a12 12 0 1 1 -0.01 0 Z',
    'M248.5 765.5 a24.5 24.5 0 1 0 0.01 0 Z M248.5 777.5 a12.5 12.5 0 1 1 -0.01 0 Z',
  ];
  /** <svg> crown (class ek-crown-ico); colour it with CSS `path { fill }` or opts.fill. */
  EK.crown = function (cls, opts) {
    opts = opts || {};
    const svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', EK.CROWN_VIEW);
    svg.setAttribute('class', 'ek-crown-ico' + (cls ? ' ' + cls : ''));
    EK.CROWN_D.forEach((d) => {
      const p = document.createElementNS(SVGNS, 'path');
      p.setAttribute('d', d); p.setAttribute('fill-rule', 'evenodd');
      if (opts.fill) p.setAttribute('fill', opts.fill);
      svg.appendChild(p);
    });
    return svg;
  };

  /* ---------- math & time ---------- */
  EK.clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  EK.ease = (v) => { v = EK.clamp(v); return v * v * (3 - 2 * v); };              // smoothstep
  EK.easeOut = (v) => 1 - Math.pow(1 - EK.clamp(v), 3);
  EK.back = (v) => { v = EK.clamp(v); const c = 1.7; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };
  EK.at = (t, a, b) => EK.ease((t - a) / Math.max(1e-6, b - a));                // 0→1 eased between times a..b
  EK.mix = (a, b, p) => a + (b - a) * p;
  EK.wave = (T, period, amp) => Math.sin((T / period) * Math.PI * 2) * (amp == null ? 1 : amp);
  EK.T0 = VG.timing.start || 0;                 // global start of this scene
  EK.total = VG.timing.total || VG.duration;
  EK.timeline = VG.timeline.length ? VG.timeline : [{ id: S.id, start: EK.T0, duration: VG.duration }];
  const tl = (id) => EK.timeline.find((s) => s.id === id);
  /** Global time (s) when scene `id` starts / ends. Unknown id → Infinity (so EK.at(...) stays 0). */
  EK.sceneStart = (id) => (tl(id) ? tl(id).start : Infinity);
  EK.sceneEnd = (id) => (tl(id) ? tl(id).start + tl(id).duration : Infinity);
  /** Local time (s) in this scene when the narration says `phrase`; fallback when not found. */
  const cueMemo = {};
  EK.cue = (phrase, fallback) => {
    if (!(phrase in cueMemo)) {
      cueMemo[phrase] = phrase ? VG.timeOf(phrase) : null;
      if (cueMemo[phrase] == null && phrase) (EK.missingCues = EK.missingCues || []).push(phrase);
    }
    const t = cueMemo[phrase];
    return t == null ? (fallback == null ? 0 : fallback) : t;
  };
  /** Global time of a phrase spoken in THIS scene. */
  EK.cueT = (phrase, fallback) => EK.T0 + EK.cue(phrase, fallback);

  /* ---------- theme colours (resolved CSS vars, usable in SVG attributes) ---------- */
  EK.theme = B.theme === 'kem' ? 'kem' : 'navy';
  document.body.dataset.theme = EK.theme;
  const css = getComputedStyle(document.body);
  EK.col = (name) => css.getPropertyValue('--ek-' + name).trim() || name;
  EK.C = {};
  ['ink', 'muted', 'line', 'gold', 'gold-hi', 'gold-text', 'teal', 'blue', 'red', 'green', 'bg', 'card'].forEach((k) => { EK.C[k.replace('-', '_')] = EK.col(k); });

  /* ---------- stage (full-frame SVG under the text) ---------- */
  const stage = document.createElementNS(SVGNS, 'svg');
  stage.setAttribute('viewBox', '0 0 1080 1920');
  stage.setAttribute('class', 'ek-stage');
  EK.stage = stage;
  EK.defs = document.createElementNS(SVGNS, 'defs');
  stage.appendChild(EK.defs);
  /** Create an SVG element with attributes, appended to parent (default: stage). */
  EK.s = function (tag, attrs, parent) {
    const e = document.createElementNS(SVGNS, tag);
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    (parent || stage).appendChild(e);
    return e;
  };
  EK.g = (parent, attrs) => EK.s('g', attrs || {}, parent);
  /** SVG text. o = {size, color, weight, anchor, parent, ls, opacity} */
  EK.text = function (x, y, str, o) {
    o = Object.assign({ size: 34, color: EK.C.ink, weight: 700, anchor: 'middle' }, o || {});
    const e = EK.s('text', { x, y, fill: o.color, 'font-size': o.size, 'font-weight': o.weight, 'text-anchor': o.anchor,
      'letter-spacing': o.ls || 0 }, o.parent);
    e.textContent = str;
    return e;
  };
  EK.show = (e, p) => { e.setAttribute('opacity', EK.clamp(p).toFixed(3)); return e; };
  EK.place = (e, x, y, s, r) => { e.setAttribute('transform', `translate(${x} ${y})` + (r ? ` rotate(${r})` : '') + (s == null || s === 1 ? '' : ` scale(${s})`)); return e; };
  let markerN = 0;
  /** Arrow-head marker in `color`; returns 'url(#id)' for marker-end. */
  EK.marker = function (color) {
    const id = 'ek-arrow-' + (markerN++);
    const m = EK.s('marker', { id, viewBox: '0 0 12 12', refX: 9, refY: 6, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, EK.defs);
    EK.s('path', { d: 'M1 1 L11 6 L1 11 Z', fill: color || EK.C.gold }, m);
    return `url(#${id})`;
  };
  /** Straight arrow from (x1,y1) to (x2,y2). Returns <line>; grow it with EK.grow(line, p). */
  EK.arrow = function (x1, y1, x2, y2, o) {
    o = Object.assign({ color: EK.C.gold, width: 8, parent: null }, o || {});
    const l = EK.s('line', { x1, y1, x2, y2, stroke: o.color, 'stroke-width': o.width, 'stroke-linecap': 'round', 'marker-end': EK.marker(o.color) }, o.parent);
    l.__ek = { x1, y1, x2, y2 };
    return l;
  };
  /** Grow a line made by EK.arrow from its start: p = 0..1. */
  EK.grow = function (l, p) {
    const a = l.__ek; p = EK.clamp(p);
    l.setAttribute('x2', EK.mix(a.x1, a.x2, p)); l.setAttribute('y2', EK.mix(a.y1, a.y2, p));
    EK.show(l, p > 0.02 ? 1 : 0);
    return l;
  };
  /** Draw a path progressively: p = 0..1 (uses dash offset on the measured length). */
  EK.trace = function (path, p) {
    const L = path.__ekLen || (path.__ekLen = path.getTotalLength());
    path.style.strokeDasharray = L; path.style.strokeDashoffset = (L * (1 - EK.clamp(p))).toFixed(2);
    return path;
  };
  /** Dots travelling along a path (heat, current, flow). Returns update(T, alpha). */
  EK.flow = function (path, o) {
    o = Object.assign({ n: 5, speed: 0.35, color: EK.C.gold, r: 7, parent: null }, o || {});
    const L = path.getTotalLength();
    const dots = Array.from({ length: o.n }, () => EK.s('circle', { r: o.r, fill: o.color }, o.parent || path.parentNode));
    return function (T, alpha) {
      dots.forEach((d, i) => {
        const u = ((T * o.speed) + i / o.n) % 1;
        const pt = path.getPointAtLength(u * L);
        d.setAttribute('cx', pt.x.toFixed(1)); d.setAttribute('cy', pt.y.toFixed(1));
        EK.show(d, (alpha == null ? 1 : alpha) * EK.clamp(u / 0.08) * EK.clamp((1 - u) / 0.08));
      });
    };
  };
  /** Counter text that tweens a number between t0..t1 (local time). fmt(v) → string. Returns update(t). */
  EK.counter = function (textEl, from, to, fmt) {
    fmt = fmt || ((v) => VG.fmtNum(v, 0));
    return (p) => { textEl.textContent = fmt(EK.mix(from, to, EK.clamp(p))); };
  };
  /** Rounded label card in SVG: returns group; o = {w, h, fill, stroke, size, color, weight, parent} */
  EK.tag = function (x, y, str, o) {
    o = Object.assign({ w: 300, h: 76, fill: EK.C.card, stroke: EK.C.gold, size: 32, color: EK.C.ink, weight: 800, r: 18 }, o || {});
    const g = EK.g(o.parent);
    EK.place(g, x, y);
    EK.s('rect', { x: -o.w / 2, y: -o.h / 2, width: o.w, height: o.h, rx: o.r, fill: o.fill, stroke: o.stroke, 'stroke-width': 4, 'data-vg-bg': '1' }, g);
    const t = EK.text(0, o.size * 0.36, str, { size: o.size, color: o.color, weight: o.weight, parent: g });
    g.label = t;
    return g;
  };
  /* ---------- 2026 simulation & diagram primitives (delegated to window.MK) ---------- */
  if (window.MK) {
    EK.spring = MK.spring;
    EK.pulse = MK.pulse;
    EK.cameraRig = (opts) => MK.cameraRig(stage, opts);
    EK.axes = (opts, parent) => MK.axes(parent || stage, Object.assign({ textColor: EK.C.ink, axisColor: EK.C.muted }, opts || {}));
    EK.brace = (x1, y1, x2, y2, label, opts, parent) => MK.brace(parent || stage, x1, y1, x2, y2, label, Object.assign({ color: EK.C.gold, textColor: EK.C.ink }, opts || {}));
    EK.geoAngle = (vx, vy, ax, ay, bx, by, opts, parent) => MK.geoAngle(parent || stage, vx, vy, ax, ay, bx, by, Object.assign({ color: EK.C.teal }, opts || {}));
    EK.lens = (opts, parent) => MK.lens(parent || stage, Object.assign({ stroke: EK.C.gold, fill: EK.C.card }, opts || {}));
    EK.gauge = (opts, parent) => MK.gauge(parent || stage, Object.assign({ color: EK.C.gold, textColor: EK.C.ink }, opts || {}));
    EK.scaleBalance = (opts, parent) => MK.scaleBalance(parent || stage, Object.assign({ color: EK.C.gold }, opts || {}));
    EK.flowGraph = (nodes, edges, opts, parent) => MK.flowGraph(parent || stage, nodes, edges, Object.assign({ cardBg: EK.C.card, stroke: EK.C.gold, textColor: EK.C.ink }, opts || {}));
  }

  /* ---------- chrome ---------- */
  const el = (tag, cls, html, parent) => { const e = VG.el(tag, cls, html); (parent || document.body).appendChild(e); return e; };
  const lines = (v) => (Array.isArray(v) ? v : String(v || '').split('\n')).map((s) => String(s).trim()).filter(Boolean);
  const isHook = S.kind === 'hook' || P.scene_index === 0;

  function chrome(format) {
    el('div', 'ek-grid');
    const wm = EK.crown('ek-wm'); wm.classList.remove('ek-crown-ico'); document.body.appendChild(wm); EK.wm = wm;
    if (VG.media) {                       // scene.image: a real photo/video in the stage area (credit required)
      const m = el('div', 'ek-media');
      m.appendChild(VG.mediaEl(VG.media));
      if (VG.media.credit) el('div', 'ek-credit', VG.esc(VG.media.credit), m);
      EK.mediaEl = m;
    }
    document.body.appendChild(stage);
    // header: series badge (left) + original logo artwork (right)
    const series = B.series || format.series || 'EMPIRE';
    const badge = el('div', 'ek-badge');
    badge.innerHTML = `<span>${VG.esc(series)}</span>` + (B.episode ? `<span class="ek-ep">${VG.esc(B.episode)}</span>` : '');
    const logo = document.createElementNS(SVGNS, 'svg');
    logo.setAttribute('class', 'ek-logo'); logo.setAttribute('viewBox', '102 765 1653 246'); logo.setAttribute('aria-label', 'Empire Team');
    const im = document.createElementNS(SVGNS, 'image');
    im.setAttribute('href', EK.LOGO_URL); im.setAttribute('width', '1875'); im.setAttribute('height', '1875');
    logo.appendChild(im); document.body.appendChild(logo);
    // poster on the first scene: frame 0 is the TikTok cover (series badge + big question), gone by ~0.9 s
    const poster = isHook && D.cover !== false;
    if (poster) {
      document.body.classList.add('ek-has-poster');
      const pz = el('div', 'ek-poster');
      const pb = el('div', 'ek-poster-badge', null, pz);
      pb.appendChild(EK.crown());
      pb.appendChild(document.createTextNode(series));
      if (B.episode) pb.appendChild(VG.el('span', null, VG.esc(B.episode)));
      const pt = el('h1', 'ek-poster-title', lines(D.cover || D.title || P.title).map((l) => `<span>${VG.esc(l)}</span>`).join(''), pz);
      EK.posterTitle = pt;
      EK.posterBar = el('div', 'ek-poster-bar', null, pz);
    }
    // title: rises in; on the first scene it waits for the poster to leave
    const title = el('h1', 'ek-title' + (isHook && !poster ? '' : ' rise'));
    title.innerHTML = lines(D.title || P.title).map((l) => `<span>${VG.esc(l)}</span>`).join('');
    EK.titleEl = title;
    if (D.lede) { EK.ledeEl = el('div', 'ek-lede', VG.esc(D.lede)); }
    // chapter label above the stage (the first scene has none by default: the badge already names the series)
    const chap = D.chapter || (isHook ? '' : (format.chapters || {})[S.kind]);
    if (chap) {
      const c = el('div', 'ek-chapter', `<i></i><span>${VG.esc(chap)}</span>`);
      if (isHook && !poster) c.style.animation = 'none';
      else if (!poster) c.style.animationDelay = '.15s';
    }
    // footer: note + progress with travelling crown
    const note = D.note || B.note || (B.source ? 'Nguồn: ' + B.source : '');
    if (note) el('div', 'ek-note', VG.esc(note));
    const prog = el('div', 'ek-progress');
    const bar = el('i', null, null, prog);
    const pc = EK.crown(); prog.appendChild(pc);
    return { bar, pc };
  }

  /* ---------- mid band: pill / options / stamp / follow ---------- */
  const firstSentenceEnd = () => { const st = VG.sentenceTimes(); return st[1] != null ? st[1] - 0.1 : VG.voiceStart + 1.2; };
  const lastSentenceStart = () => { const st = VG.sentenceTimes(); return st[st.length - 1]; };
  const delay = (e, t) => { e.style.animationDelay = Math.max(0, +t).toFixed(3) + 's'; return e; };

  function band(format) {
    const k = S.kind;
    if (k === 'outro') {
      const f = el('div', 'ek-follow');
      const cta = el('div', 'ek-cta', null, f);
      cta.appendChild(EK.crown()); cta.appendChild(document.createTextNode(D.cta || format.cta || 'Follow EMPIRE'));
      delay(cta, EK.cue(D.cta_at || '', Math.max(0.6, VG.voiceEnd - 2.6)));
      if (D.next) delay(el('div', 'ek-next', D.next_label === false ? VG.esc(D.next) : `<b>Tập sau:</b> ${VG.esc(D.next)}`, f), EK.cue(D.cta_at || '', Math.max(0.6, VG.voiceEnd - 2.6)) + 0.45);
      return;
    }
    const b = el('div', 'ek-band');
    if (D.options && D.options.length) {
      const t0 = EK.cue(D.options_at || '', firstSentenceEnd());
      D.options.slice(0, 3).forEach((o, i) => {
        const m = /^\s*([A-DĐ])[.)]\s*(.*)$/.exec(o) || [null, String.fromCharCode(65 + i), o];
        const card = delay(el('div', 'ek-opt', `<b>${VG.esc(m[1])}</b>${VG.esc(m[2])}`, b), t0 + i * 0.25);
        if (D.answer != null && +D.answer === i) EK.winOption = { card, t: EK.cue(D.answer_at || '', VG.voiceEnd - 0.8) };
      });
      return;
    }
    if (D.takeaway) {
      b.style.top = '112rem';
      const st = el('div', 'ek-stamp', null, b);
      st.appendChild(EK.crown()); st.appendChild(VG.el('span', null, VG.esc(D.takeaway)));
      delay(st, EK.cue(D.takeaway_at || '', lastSentenceStart()));
      EK.stampEl = st;
      return;
    }
    if (D.pill) delay(el('div', 'ek-pill', VG.esc(D.pill), b), EK.cue(D.pill_at || '', firstSentenceEnd()));
  }

  /* ---------- visual registration ---------- */
  let visualDef = null;
  /** Called by projects/<slug>/visual.js: EK.visual({build(EK) → state, frame(EK, state, T, t)}). */
  EK.visual = (def) => { visualDef = def; };
  function fail(where, err) {
    console.error('[EK] ' + where, err);
    window.__ekError = where + ': ' + (err && err.message || err);
    el('div', 'ek-error', VG.esc(window.__ekError));
  }
  function fallbackVisual() {
    // no visual.js: a large crown + question mark so the frame is not empty; QA flags window.__ekMissingVisual
    window.__ekMissingVisual = true;
    const g = EK.g();
    const c = EK.crown(); c.setAttribute('x', 340); c.setAttribute('y', 640); c.setAttribute('width', 400); c.setAttribute('height', 334);
    c.querySelectorAll('path').forEach((p) => p.setAttribute('fill', EK.C.gold)); g.appendChild(c);
    return { frame: (T) => EK.place(g, 0, EK.wave(T, 4, 10)) };
  }

  /* ---------- boot ---------- */
  /** format = {series, chapters:{kind: label}, cta} — the format template's defaults. */
  EK.boot = function (format) {
    format = format || {};
    VG.subtitles = D.subtitles !== false;
    const ui = chrome(format);
    band(format);
    let state = null, frame = null;
    if (visualDef) {
      try { state = visualDef.build ? visualDef.build(EK) : null; frame = visualDef.frame || null; }
      catch (e) { fail('visual.build', e); }
    } else {
      const fb = fallbackVisual(); frame = (K, s, T) => fb.frame(T);
    }
    // fit the title to two lines once the heavy weight is loaded
    window.__setup = async () => {
      try { await document.fonts.load('900 82px "Be Vietnam Pro"', EK.titleEl.textContent); } catch (e) { /* fonts.ready below */ }
      let size = 82;
      while (EK.titleEl.scrollHeight > 82 * 1.08 * 2 * (size / 82) + 4 && size > 54) { size -= 2; EK.titleEl.style.fontSize = size / 10 + 'rem'; }
      if (EK.ledeEl) EK.ledeEl.style.top = (265 + EK.titleEl.offsetHeight + 22) / 10 + 'rem';
      if (EK.posterTitle) {
        // poster lines never wrap: shrink until the widest line fits and the block stays above the subtitle band
        const pt = EK.posterTitle, maxW = pt.clientWidth;
        let ps = 130;
        const widest = () => Math.max(...[...pt.children].map((c) => c.scrollWidth));
        while ((widest() > maxW || pt.offsetHeight > 640) && ps > 70) { ps -= 4; pt.style.fontSize = ps / 10 + 'rem'; }
        EK.posterBar.style.top = (500 + pt.offsetHeight + 40) / 10 + 'rem';
      }
    };
    const grid = document.querySelector('.ek-grid');
    VG.addSeek((t) => {
      const T = EK.T0 + t;
      grid.style.backgroundPosition = `0 ${((T * 9) % 60).toFixed(2)}px`;
      const p = EK.clamp(T / EK.total);
      ui.bar.style.transform = `scaleX(${p.toFixed(4)})`;
      ui.pc.style.left = (p * 100).toFixed(3) + '%';
      if (EK.winOption) EK.winOption.card.classList.toggle('win', t >= EK.winOption.t);
      if (frame) { try { frame(EK, state, T, t); } catch (e) { if (!window.__ekError) fail('visual.frame', e); } }
    });
  };
  EK.LOGO_URL = (document.currentScript && document.currentScript.src || '').replace(/_kit\/kit\.js.*$/, '') + '../../assets/brand/empire/logo-original.png';
})();
