/* vidgen runtime — injected into every scene by compose.py.
 * Globals provided before this script: __PROJECT, __SCENE, __TIMING, __MEDIA, __GALLERY, __IMAGE, __RENDER.
 * Contract for templates / creative scenes:
 *   - build the DOM synchronously in a <script> after this one (VG.* helpers available);
 *   - animate with CSS animations (any delay/duration) or GSAP; both are scrubbed by VG.seek(t);
 *   - optional hooks: window.__setup() (async, before first frame), window.__onSeek(t) / VG.addSeek(fn) per frame;
 *   - the renderer awaits window.__ready, then calls window.__seek(t) for every frame.
 */
(function () {
  const VG = (window.VG = {});
  VG.project = window.__PROJECT || {};
  VG.scene = window.__SCENE || {};
  VG.timing = window.__TIMING || { duration: 3, voice_offset: 0, voice_duration: 0, words: [], cues: [], envelope: [] };
  VG.media = window.__MEDIA || null;                       // {url, kind:'image'|'video', credit, caption} or null
  VG.gallery = window.__GALLERY || [];                     // [{url, kind, credit, caption}, ...]
  VG.image = window.__IMAGE || (VG.media && VG.media.kind === 'image' ? VG.media : null);
  VG.video = VG.media && VG.media.kind === 'video' ? VG.media : null;
  VG.render = window.__RENDER || { width: 1080, height: 1920, fps: 30 };
  VG.stage = VG.project.stage || null;                     // project-level fixed elements (e.g. compare sides)
  VG.timeline = window.__TIMELINE || [];                   // [{id, start, duration}] of every scene in the video
  VG.duration = VG.timing.duration;
  VG.voiceStart = VG.timing.voice_offset;
  VG.voiceEnd = VG.timing.voice_offset + VG.timing.voice_duration;
  VG.words = VG.timing.words || [];
  VG.cues = VG.timing.cues || [];
  VG.subtitles = true;         // templates may set VG.subtitles = false before __ready resolves
  VG.onSeek = null;            // templates may assign a function(t)
  const seekHooks = [];
  VG.addSeek = (fn) => { seekHooks.push(fn); return fn; };

  /* ---------- text helpers ---------- */
  const norm = (s) => String(s).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  VG.norm = norm;
  VG.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  VG.el = function (tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  const SVG_NS = 'http://www.w3.org/2000/svg';
  VG.svg = function (tag, attrs) {
    const e = document.createElementNS(SVG_NS, tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  };
  VG.clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  VG.ease = (x) => 1 - Math.pow(1 - VG.clamp(x, 0, 1), 3);
  VG.lerp = (a, b, x) => a + (b - a) * x;
  VG.smooth = (t, t0, t1) => {
    const x = VG.clamp((t - t0) / Math.max(1e-6, (t1 == null ? t0 + 1 : t1) - t0), 0, 1);
    return x * x * (3 - 2 * x);
  };
  VG.expoOut = (x) => { x = VG.clamp(x, 0, 1); return x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x); };
  VG.snapEase = (x) => { x = VG.clamp(x, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  /** Deterministic analytical damped spring (0 -> 1) as a pure function of scene time t. */
  VG.spring = function (t, opts) {
    opts = Object.assign({ t0: 0, stiffness: 170, damping: 22, mass: 1 }, opts || {});
    const dt = t - opts.t0;
    if (dt <= 0) return 0;
    const w0 = Math.sqrt(opts.stiffness / Math.max(1e-4, opts.mass));
    const zeta = opts.damping / (2 * Math.sqrt(opts.stiffness * Math.max(1e-4, opts.mass)));
    if (zeta < 1) {
      const wd = w0 * Math.sqrt(1 - zeta * zeta);
      const env = Math.exp(-zeta * w0 * dt);
      return 1 - env * (Math.cos(wd * dt) + ((zeta * w0) / wd) * Math.sin(wd * dt));
    }
    const env = Math.exp(-w0 * dt);
    return 1 - env * (1 + w0 * dt);
  };
  /** Declarative 2D camera rig: keyframes = [{t, x:0, y:0, scale:1, rotate:0}, ...]. Pure function of t. */
  VG.camera = function (el, keyframes) {
    const kf = (keyframes || []).slice().sort((a, b) => a.t - b.t);
    if (!el || !kf.length) return el;
    const apply = (t) => {
      let a = kf[0], b = kf[kf.length - 1], p = 0;
      if (t <= a.t) { b = a; p = 0; }
      else if (t >= b.t) { a = b; p = 1; }
      else {
        for (let i = 0; i < kf.length - 1; i++) {
          if (t >= kf[i].t && t <= kf[i + 1].t) {
            a = kf[i]; b = kf[i + 1];
            p = VG.smooth(t, a.t, b.t);
            break;
          }
        }
      }
      const x = VG.lerp(a.x || 0, b.x || 0, p);
      const y = VG.lerp(a.y || 0, b.y || 0, p);
      const s = VG.lerp(a.scale == null ? 1 : a.scale, b.scale == null ? 1 : b.scale, p);
      const r = VG.lerp(a.rotate || 0, b.rotate || 0, p);
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${s.toFixed(4)})` + (r ? ` rotate(${r.toFixed(2)}deg)` : '');
    };
    VG.addSeek(apply);
    return el;
  };
  /** Spotlight focus: highlights active item while dimming inactive items smoothly. */
  VG.spotlight = function (els, times, opts) {
    opts = Object.assign({ dim: 0.28, activeScale: 1.02, transition: 0.28 }, opts || {});
    const items = Array.from(els || []);
    if (!items.length || !times || !times.length) return items;
    VG.addSeek((t) => {
      let active = -1;
      for (let i = 0; i < times.length; i++) if (t >= times[i]) active = i;
      if (active < 0) return;
      items.forEach((el, i) => {
        const dt = t - times[i];
        if (dt < 0) return;
        const focus = i === active ? VG.clamp(dt / opts.transition, 0, 1) : 1 - VG.clamp((t - times[active]) / opts.transition, 0, 1);
        const op = VG.lerp(opts.dim, 1, focus);
        const sc = VG.lerp(1, opts.activeScale, focus);
        el.style.opacity = op.toFixed(3);
        el.style.transform = `scale(${sc.toFixed(4)})`;
      });
    });
    return items;
  };
  /** Deterministic PRNG (same frames every render). */
  VG.rand = function (seed) {
    let s = (typeof seed === 'number' ? seed : String(seed).split('').reduce((a, c) => a + c.charCodeAt(0), 7)) || 1;
    return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  };
  VG.fmtNum = (x, decimals) => x.toLocaleString('vi-VN', { minimumFractionDigits: decimals || 0, maximumFractionDigits: decimals || 0 });

  /** Mark which tokens belong to an emphasis phrase. Returns [{text, em}]. */
  VG.splitWords = function (text, emphasis) {
    const tokens = String(text || '').split(/\s+/).filter(Boolean);
    const flags = new Array(tokens.length).fill(false);
    const phrases = (emphasis || VG.scene.emphasis || []).map((p) => String(p).split(/\s+/).map(norm).filter(Boolean)).filter((p) => p.length);
    const nt = tokens.map(norm);
    phrases.forEach((ph) => {
      for (let i = 0; i + ph.length <= nt.length; i++) {
        let ok = true;
        for (let j = 0; j < ph.length; j++) if (nt[i + j] !== ph[j]) { ok = false; break; }
        if (ok) for (let j = 0; j < ph.length; j++) flags[i + j] = true;
      }
    });
    return tokens.map((t, i) => ({ text: t, em: flags[i] }));
  };

  /** Title text -> spans per word (class w, em for emphasized), staggered animation-delay. */
  VG.wordSpans = function (el, text, opts) {
    opts = Object.assign({ start: 0.15, step: 0.08, emphasis: null }, opts || {});
    el.innerHTML = '';
    VG.splitWords(text, opts.emphasis).forEach((w, i) => {
      const s = VG.el('span', 'w' + (w.em ? ' em' : ''), VG.esc(w.text));
      s.style.animationDelay = (opts.start + i * opts.step).toFixed(3) + 's';
      el.appendChild(s);
      el.appendChild(document.createTextNode(' '));
    });
    return el;
  };

  /** HTML string with emphasis phrases wrapped in <em>. */
  VG.emphasize = function (text, emphasis) {
    return VG.splitWords(text, emphasis).map((w) => (w.em ? '<em>' + VG.esc(w.text) + '</em>' : VG.esc(w.text))).join(' ');
  };

  /* ---------- timing helpers ---------- */
  /** n moments spread across the narration between fractions a..b (defaults 0.1..0.7). */
  VG.spread = function (n, a, b, min) {
    a = a == null ? 0.1 : a; b = b == null ? 0.7 : b; min = min == null ? 0 : min;
    const span = Math.max(0.5, VG.timing.voice_duration);
    const out = [];
    for (let i = 0; i < n; i++) out.push(+Math.max(min, VG.voiceStart + span * (n === 1 ? a : a + ((b - a) * i) / (n - 1))).toFixed(3));
    return out;
  };
  /** ASCII slug of Vietnamese text ("Diện tích" -> "dien tich"). */
  VG.ascii = (s) => String(s || '').replace(/đ/g, 'd').replace(/Đ/g, 'D').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  /** n moments starting at t0 every `step` seconds. */
  VG.seq = (n, t0, step) => Array.from({ length: n }, (_, i) => +(t0 + i * step).toFixed(3));
  /** Time (s) when the narration first says `phrase` (token sequence), or null. */
  VG.timeOf = function (phrase) {
    const ph = String(phrase).split(/\s+/).map(norm).filter(Boolean);
    const w = VG.words.map((x) => norm(x.text));
    for (let i = 0; i + ph.length <= w.length; i++) {
      let ok = true;
      for (let j = 0; j < ph.length; j++) if (w[i + j] !== ph[j]) { ok = false; break; }
      if (ok) return VG.words[i].t0;
    }
    return null;
  };
  VG.reveal = function (el, t0) { el.style.animationDelay = (+t0).toFixed(3) + 's'; return el; };
  /** Start time of every sentence in the narration (from word timestamps), e.g. to reveal title -> lede -> photo per sentence. */
  VG.sentenceTimes = function () {
    const out = [];
    let startNext = true;
    VG.words.forEach((w) => {
      if (startNext) { out.push(w.t0); startNext = false; }
      if (/[.!?…]$/.test(w.text)) startNext = true;
    });
    return out.length ? out : [VG.voiceStart];
  };
  /** Time to reveal block i of n: the i-th sentence start if there are enough sentences, otherwise spread over the narration. */
  VG.blockTime = function (i, n, minT, maxT) {
    const st = VG.sentenceTimes();
    const t = st.length >= n ? st[Math.min(i, st.length - 1)] : VG.spread(n, 0.05, 0.7)[i];
    let out = Math.max(minT == null ? 0.2 : minT, +(t - 0.15).toFixed(3));
    if (maxT != null) out = Math.min(out, maxT);
    return out;
  };
  VG.sentenceCount = () => VG.sentenceTimes().length;
  /** Reveal items with their sentences; reserve an intro only when the narration has one. */
  VG.stagger = function (n, floor, step) {
    floor = floor == null ? 0.6 : floor; step = step == null ? 0.15 : step;
    const off = VG.sentenceCount() === n ? 0 : 1;
    return Array.from({ length: n }, (_, i) => Math.max(floor + i * step, VG.blockTime(i + off, n + off)));
  };
  /** Wrap the closing `ratio` of a title's words in <em> when no emphasis phrase matches (two-tone titles). */
  VG.twoTone = function (el, ratio) {
    if (el.querySelector('.em, em')) return el;
    const ws = el.querySelectorAll('.w');
    const from = Math.floor(ws.length * (1 - (ratio == null ? 0.4 : ratio)));
    ws.forEach((w, i) => { if (i >= from && ws.length > 1) w.classList.add('em'); });
    return el;
  };
  /** Voice loudness 0..1 at scene time t (for waveforms, talking indicators). */
  VG.amp = function (t) {
    const env = VG.timing.envelope || [];
    const rate = VG.timing.env_rate || 20;
    const x = (t - VG.voiceStart) * rate;
    if (!env.length || x < 0 || x >= env.length - 1) return 0;
    const i = Math.floor(x);
    return VG.lerp(env[i], env[i + 1], x - i);
  };
  /** Count-up number: `value` like "20 lần", "1,5 tỷ", "45%". Prefix/suffix kept. */
  VG.countUp = function (el, value, t0, dur, opts) {
    const m = /^([^\d]*)([\d.,]+)(.*)$/.exec(String(value || ''));
    el.textContent = value;
    if (!m || (opts && opts.animate === false)) return;
    if (/^(1[89]|2[01])\d\d$/.test(m[2]) && !/[\d]/.test(m[1] + m[3])) return;   // a year, not a quantity
    const num = parseFloat(m[2].replace(/\./g, '').replace(',', '.'));
    const decimals = (m[2].split(',')[1] || '').length;
    VG.addSeek((t) => { el.textContent = m[1] + VG.fmtNum(num * VG.ease((t - (t0 || 0.3)) / (dur || 1.4)), decimals) + m[3]; });
  };

  /* ---------- drawing helpers ---------- */
  /** Lucide icon (window.LUCIDE from {{SHARED}}/icons.js). Falls back to a circle. */
  VG.icon = function (name, opts) {
    opts = Object.assign({ size: null, stroke: 2 }, opts || {});
    const ALIAS = { home: 'house', chart: 'chart-line', graph: 'chart-line', money: 'coins', dollar: 'circle-dollar-sign', warning: 'triangle-alert', 'alert-triangle': 'triangle-alert', check: 'check', tick: 'check', 'check-circle': 'circle-check', star: 'star', idea: 'lightbulb', people: 'users', person: 'user', doctor: 'stethoscope', medicine: 'pill', food: 'utensils', clock: 'clock', calendar: 'calendar', location: 'map-pin', pin: 'map-pin', phone: 'smartphone', mail: 'mail', edit: 'pencil', trend: 'trending-up', down: 'trending-down', up: 'trending-up', 'file-text': 'file-text', security: 'shield-check', book: 'book-open', school: 'graduation-cap', 'graduation': 'graduation-cap' };
    if (window.LUCIDE && !window.LUCIDE[name] && ALIAS[name]) name = ALIAS[name];
    const nodes = window.LUCIDE && window.LUCIDE[name];
    if (window.LUCIDE && !nodes && window.console) console.warn('VG.icon: unknown icon "' + name + '"');
    const svg = VG.svg('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': opts.stroke, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    svg.classList.add('vg-icon');
    if (opts.size) svg.style.width = svg.style.height = opts.size;
    if (!nodes) svg.appendChild(VG.svg('circle', { cx: 12, cy: 12, r: 9 }));
    else nodes.forEach(([tag, attrs]) => svg.appendChild(VG.svg(tag, attrs)));
    return svg;
  };
  /** Animate every stroke inside `root` as if hand-drawn, one after another from t0 over `dur` seconds. Returns end time. */
  VG.draw = function (root, t0, dur, opts) {
    opts = Object.assign({ stagger: true, ease: 'linear', minLen: 1 }, opts || {});
    const els = root.querySelectorAll('path,line,polyline,polygon,circle,rect,ellipse');
    const lens = []; let total = 0;
    els.forEach((e) => { let L = 100; try { L = Math.max(opts.minLen, e.getTotalLength()); } catch (x) {} lens.push(L); total += L; });
    let t = t0;
    const plan = [];
    els.forEach((e, i) => {
      const L = lens[i];
      const d = opts.stagger ? dur * (L / (total || 1)) : dur;
      e.style.strokeDasharray = L + 'px';
      e.style.strokeDashoffset = L + 'px';
      e.style.animation = 'vg-draw ' + Math.max(0.05, d).toFixed(3) + 's ' + opts.ease + ' ' + t.toFixed(3) + 's both';
      plan.push({ el: e, t0: t, t1: t + d, len: L });
      if (opts.stagger) t += d;
    });
    root.__vgPlan = plan;          // per-stroke timing, e.g. for a hand that follows the pen
    VG.draw.lastPlan = plan;
    return opts.stagger ? t : t0 + dur;
  };

  function chartFrame(o) {
    const svg = VG.svg('svg', { viewBox: '0 0 ' + o.w + ' ' + o.h });
    svg.classList.add('vg-chart');
    const pad = o.pad;
    const allVals = o.series.flatMap((s) => s.values);
    let min = o.min != null ? o.min : Math.min(0, ...allVals), max = o.max != null ? o.max : Math.max(...allVals);
    if (max === min) max = min + 1;
    const range = max - min; max += range * 0.08;
    const X = (i) => pad.l + (o.labels.length > 1 ? (i * (o.w - pad.l - pad.r)) / (o.labels.length - 1) : (o.w - pad.l - pad.r) / 2);
    const Y = (v) => pad.t + (1 - (v - min) / (max - min)) * (o.h - pad.t - pad.b);
    for (let g = 0; g <= o.grid; g++) {
      const v = min + ((max - min) * g) / o.grid; const y = Y(v);
      svg.appendChild(VG.svg('line', { x1: pad.l, x2: o.w - pad.r, y1: y, y2: y, class: 'vg-grid' }));
      const tx = VG.svg('text', { x: pad.l - 12, y: y + 5, 'text-anchor': 'end', class: 'vg-axis' });
      tx.textContent = VG.fmtNum(v, range < 5 ? 1 : 0) + (o.unit || ''); svg.appendChild(tx);
    }
    o.labels.forEach((lab, i) => {
      const tx = VG.svg('text', { x: X(i), y: o.h - pad.b + 34, 'text-anchor': 'middle', class: 'vg-axis' });
      tx.textContent = lab; svg.appendChild(tx);
    });
    return { svg, X, Y, min, max };
  }
  /** Animated line chart. o = {labels, series:[{name, values}], colors, unit, t0, dur, w, h, area} */
  VG.lineChart = function (el, o) {
    o = Object.assign({ labels: [], series: [], colors: ['#22d3ee', '#ffd166', '#f472b6', '#a3e635'], unit: '', t0: 0.4, dur: 1.6, w: 900, h: 520, grid: 4, area: true, pad: { l: 90, t: 30, r: 40, b: 60 } }, o || {});
    const f = chartFrame(o);
    o.series.forEach((s, si) => {
      const color = s.color || o.colors[si % o.colors.length];
      const pts = s.values.map((v, i) => [f.X(i), f.Y(v)]);
      const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
      if (o.area) {
        const area = VG.svg('path', { d: d + ' L' + pts[pts.length - 1][0].toFixed(1) + ' ' + f.Y(f.min) + ' L' + pts[0][0].toFixed(1) + ' ' + f.Y(f.min) + ' Z', fill: color, class: 'vg-area' });
        area.style.animationDelay = (o.t0 + o.dur * 0.6).toFixed(3) + 's';
        f.svg.appendChild(area);
      }
      const line = VG.svg('path', { d, fill: 'none', stroke: color, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: 'vg-line' });
      f.svg.appendChild(line);
      VG.draw(line.parentNode === f.svg ? { querySelectorAll: () => [line] } : line, o.t0 + si * 0.3, o.dur, { stagger: false, ease: 'ease-in-out' });
      pts.forEach((p, i) => {
        const c = VG.svg('circle', { cx: p[0], cy: p[1], r: 9, fill: color, stroke: '#fff', 'stroke-width': 3, class: 'vg-fade' });
        c.style.animationDelay = (o.t0 + si * 0.3 + (o.dur * i) / Math.max(1, pts.length - 1)).toFixed(3) + 's';
        f.svg.appendChild(c);
      });
      if (o.showLast === false) return;
      const last = pts[pts.length - 1];
      const lab = VG.svg('text', { x: last[0] - 6, y: last[1] - 18, 'text-anchor': 'end', class: 'vg-value vg-fade', fill: color });
      lab.textContent = (s.name ? s.name + ' ' : '') + VG.fmtNum(s.values[s.values.length - 1], 0) + (o.unit || '');
      lab.style.animationDelay = (o.t0 + o.dur + 0.1).toFixed(3) + 's';
      f.svg.appendChild(lab);
    });
    el.appendChild(f.svg);
    return f.svg;
  };
  /** Animated bar chart. o = {labels, series:[{name, values}], colors, unit, t0, step, w, h} */
  VG.barChart = function (el, o) {
    o = Object.assign({ labels: [], series: [], colors: ['#22d3ee', '#ffd166', '#f472b6', '#a3e635'], unit: '', t0: 0.4, step: 0.12, w: 900, h: 520, grid: 4, pad: { l: 90, t: 30, r: 40, b: 60 } }, o || {});
    const f = chartFrame(Object.assign({}, o, { labels: o.labels }));
    const n = o.labels.length, m = o.series.length;
    const slot = (o.w - o.pad.l - o.pad.r) / n, bw = (slot * 0.7) / m;
    o.series.forEach((s, si) => {
      const baseColor = s.color || o.colors[si % o.colors.length];
      s.values.forEach((v, i) => {
        const color = o.colorFn ? o.colorFn(v, i, si) : baseColor;
        const x = o.pad.l + slot * i + slot * 0.15 + bw * si;
        const y = f.Y(v), y0 = f.Y(Math.max(f.min, 0));
        const r = VG.svg('rect', { x, y: Math.min(y, y0), width: bw - 6, height: Math.abs(y0 - y), rx: 8, fill: color, class: 'vg-bar' });
        r.style.animationDelay = (o.t0 + i * o.step + si * 0.05).toFixed(3) + 's';
        f.svg.appendChild(r);
        if (o.showValues === false) return;
        const t = VG.svg('text', { x: x + (bw - 6) / 2, y: y - 12, 'text-anchor': 'middle', class: 'vg-value vg-fade', fill: color });
        t.textContent = VG.fmtNum(v, 0) + (o.unit || '');
        t.style.animationDelay = (o.t0 + i * o.step + si * 0.05 + 0.5).toFixed(3) + 's';
        f.svg.appendChild(t);
      });
    });
    el.appendChild(f.svg);
    return f.svg;
  };
  /** World map (window.WORLD_MAP from {{SHARED}}/world.js). o = {highlight:[ISO3], focus:ISO3|[ISO3], labels:[{code,text}], zoom, t0} */
  VG.map = function (el, o) {
    o = Object.assign({ highlight: [], focus: null, labels: [], zoom: 1, t0: 0.4, pad: 60 }, o || {});
    if (!window.WORLD_MAP) { el.appendChild(VG.el('div', 'vg-map-missing', 'world.js chưa được nạp')); return null; }
    const V = window.WORLD_MAP_VIEW, W = V[2], H = V[3];
    const svg = VG.svg('svg', { viewBox: V.join(' ') }); svg.classList.add('vg-map');
    const g = VG.svg('g', { class: 'vg-map-g' }); svg.appendChild(g);
    const hl = new Set(o.highlight.map((c) => String(c).toUpperCase()));
    for (const code in window.WORLD_MAP) {
      const p = VG.svg('path', { d: window.WORLD_MAP[code].d, class: 'vg-country' + (hl.has(code) ? ' hl' : ''), 'data-code': code });
      g.appendChild(p);
    }
    const bboxOf = (codes) => {
      const bs = codes.map((c) => (window.WORLD_MAP[String(c).toUpperCase()] || {}).b).filter(Boolean);
      if (!bs.length) return null;
      return [Math.min(...bs.map((b) => b[0])), Math.min(...bs.map((b) => b[1])), Math.max(...bs.map((b) => b[2])), Math.max(...bs.map((b) => b[3]))];
    };
    const placed = [];
    (o.labels || []).forEach((l, i) => {
      const b = bboxOf([l.code]); if (!b) return;
      const cx = (b[0] + b[2]) / 2; let cy = (b[1] + b[3]) / 2;
      let dy = +(l.dy || 0);
      placed.forEach((p) => { if (Math.abs(p[0] - cx) < 60 && Math.abs(p[1] + dy - cy) < 24) dy += 26; });   // avoid overlapping neighbours
      placed.push([cx, cy + dy]);
      const dot = VG.svg('circle', { cx, cy, r: 4, class: 'vg-map-dot' }); const ring = VG.svg('circle', { cx, cy, r: 4, class: 'vg-map-ring' });
      const tx = VG.svg('text', { x: cx, y: cy - 10 + dy, 'text-anchor': 'middle', class: 'vg-map-label vg-fade' }); tx.textContent = l.text || window.WORLD_MAP[l.code].n;
      [dot, ring, tx].forEach((n) => { n.style.animationDelay = (o.t0 + 0.9 + i * 0.25).toFixed(3) + 's'; g.appendChild(n); });
    });
    const focus = o.focus ? bboxOf([].concat(o.focus)) : (hl.size ? bboxOf([...hl]) : null);
    if (focus) {
      const bw = focus[2] - focus[0] + o.pad * 2, bh = focus[3] - focus[1] + o.pad * 2;
      const s = Math.min(W / bw, H / bh) * o.zoom;
      const cx = (focus[0] + focus[2]) / 2, cy = (focus[1] + focus[3]) / 2;
      g.style.setProperty('--vg-from', 'translate(0px,0px) scale(1)');
      g.style.setProperty('--vg-to', 'translate(' + (W / 2 - cx * s).toFixed(1) + 'px,' + (H / 2 - cy * s).toFixed(1) + 'px) scale(' + s.toFixed(3) + ')');
      g.style.animation = 'vg-zoom 1.6s cubic-bezier(.22,1,.36,1) ' + o.t0.toFixed(3) + 's both';
    }
    el.appendChild(svg);
    return svg;
  };
  /** <img> or <video> element for a media block (VG.media / VG.gallery[i]). Videos loop, muted, seeked per frame. */
  VG.mediaEl = function (m, cls) {
    if (!m) return null;
    if (m.kind === 'video') {
      const v = VG.el('video', cls); v.src = m.url; v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
      return v;
    }
    const img = VG.el('img', cls); img.src = m.url; return img;
  };

  /** B-roll: cycle several media (videos/images) full-bleed inside `el`, switching at sentence starts
   *  (or every `every` seconds). Each clip plays from its own start; images get a slow Ken Burns via CSS class. */
  VG.broll = function (el, list, opts) {
    opts = Object.assign({ every: null, fade: 0.5, cls: 'vg-broll' }, opts || {});
    list = (list || []).filter(Boolean);
    if (!list.length) return [];
    const times = opts.every ? Array.from({ length: Math.ceil(VG.duration / opts.every) }, (_, i) => i * opts.every)
                             : [0].concat(VG.sentenceTimes().slice(1));
    const items = [];
    times.forEach((t, i) => {
      const m = list[i % list.length];
      const node = VG.mediaEl(m, opts.cls + (m.kind === 'video' ? ' video' : ' image'));
      node.dataset.start = t.toFixed(3);
      node.style.cssText += 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;';
      el.appendChild(node);
      items.push({ node, t0: t, t1: times[i + 1] == null ? VG.duration + 1 : times[i + 1] });
    });
    VG.addSeek((t) => {
      items.forEach((it) => {
        const on = t >= it.t0 - 0.001 && t < it.t1;
        const k = on ? Math.min(1, (t - it.t0) / opts.fade) : 0;
        it.node.style.opacity = on ? k.toFixed(3) : '0';
      });
    });
    return items;
  };

  /* ---------- mascot: project.mascot = {pose: url} (PNG with alpha) ---------- */
  /** Absolute-positioned layer with one <img> per pose. Size/position it with CSS (class `cls`).
   *  Per frame call box.show(pose, prevPose, k): k in 0..1 cross-fades prevPose -> pose deterministically. */
  VG.mascot = function (cls) {
    const poses = VG.project.mascot || {};
    const names = Object.keys(poses);
    if (!names.length) return null;
    const box = VG.el('div', 'vg-mascot' + (cls ? ' ' + cls : ''));
    const imgs = {};
    names.forEach((n) => { const im = document.createElement('img'); im.src = poses[n]; im.className = 'vg-pose'; im.alt = ''; imgs[n] = im; box.appendChild(im); });
    box.poses = names;
    box.pick = (p) => (imgs[p] ? p : (imgs.neutral ? 'neutral' : names[0]));
    box.show = function (pose, prev, k) {
      pose = box.pick(pose); prev = prev == null ? pose : box.pick(prev);
      k = (k == null || pose === prev) ? 1 : Math.max(0, Math.min(1, k));
      names.forEach((n) => { imgs[n].style.opacity = n === pose ? k.toFixed(3) : (n === prev ? (1 - k).toFixed(3) : '0'); });
      box.dataset.pose = pose;
      return box;
    };
    box.show('neutral');
    return box;
  };

  /* ---------- subtitles ---------- */
  let subCache = null;
  function buildSubtitles() {
    if (!VG.subtitles || !VG.cues.length || document.getElementById('vg-subs')) return;
    const box = VG.el('div', null); box.id = 'vg-subs';
    subCache = [];
    VG.cues.forEach((cue, ci) => {
      const div = VG.el('div', 'vg-cue'); div.dataset.i = ci;
      const words = VG.splitWords(cue.words.map((w) => w.text).join(' '));
      const wordNodes = [];
      cue.words.forEach((w, wi) => {
        const s = VG.el('span', 'vg-w' + (words[wi] && words[wi].em ? ' em' : ''), VG.esc(w.text));
        s.dataset.t0 = w.t0; s.dataset.t1 = w.t1;
        div.appendChild(s); div.appendChild(document.createTextNode(' '));
        wordNodes.push({ el: s, t0: +w.t0, t1: +w.t1 });
      });
      box.appendChild(div);
      subCache.push({ el: div, t0: +cue.t0, t1: +cue.t1, words: wordNodes });
    });
    document.body.appendChild(box);
  }
  function updateSubtitles(t) {
    if (!subCache) {
      const box = document.getElementById('vg-subs');
      if (!box) return;
      const cues = box.children;
      for (let i = 0; i < cues.length; i++) {
        const cue = VG.cues[i];
        const on = t >= cue.t0 && t < cue.t1;
        cues[i].classList.toggle('on', on);
        if (!on) continue;
        cues[i].querySelectorAll('.vg-w').forEach((s) => {
          const t0 = +s.dataset.t0, t1 = +s.dataset.t1;
          s.classList.toggle('said', t >= t0);
          s.classList.toggle('now', t >= t0 && t < t1);
        });
      }
      return;
    }
    for (let i = 0; i < subCache.length; i++) {
      const cue = subCache[i];
      const on = t >= cue.t0 && t < cue.t1;
      cue.el.classList.toggle('on', on);
      if (!on) continue;
      const ws = cue.words;
      for (let j = 0; j < ws.length; j++) {
        const w = ws[j];
        w.el.classList.toggle('said', t >= w.t0);
        w.el.classList.toggle('now', t >= w.t0 && t < w.t1);
      }
    }
  }

  /* ---------- seeking ---------- */
  async function seekVideos(t) {
    const videos = document.querySelectorAll('video');
    for (const v of videos) {
      v.pause();
      const offset = +(v.dataset.start || 0);
      let local = t - offset;
      if (local < 0) local = 0;
      if (v.duration && isFinite(v.duration)) local = v.loop ? local % v.duration : Math.min(local, v.duration - 0.05);
      if (Math.abs(v.currentTime - local) < 0.005) continue;
      await new Promise((resolve) => {
        const done = () => { v.removeEventListener('seeked', done); resolve(); };
        v.addEventListener('seeked', done);
        setTimeout(done, 400);
        try { v.currentTime = local; } catch (e) { done(); }
      });
    }
  }

  VG.seek = async function (t) {
    t = +t;
    const anims = document.getAnimations();
    for (let i = 0; i < anims.length; i++) {
      try { anims[i].pause(); anims[i].currentTime = t * 1000; } catch (e) { /* ignore transitions */ }
    }
    if (window.gsap && gsap.globalTimeline) { gsap.globalTimeline.pause(); gsap.globalTimeline.time(t, true); }
    if (document.querySelector('video')) await seekVideos(t);
    updateSubtitles(t);
    for (const fn of seekHooks) await fn(t);
    if (typeof VG.onSeek === 'function') await VG.onSeek(t);
    if (typeof window.__onSeek === 'function') await window.__onSeek(t);
    document.documentElement.style.setProperty('--vg-t', t.toFixed(3));
    void document.documentElement.offsetHeight;
    return t;
  };
  window.__seek = VG.seek;

  /* ---------- readiness ---------- */
  function domReady() {
    return new Promise((r) => (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', r) : r()));
  }
  async function mediaReady() {
    const imgs = Array.from(document.images);
    await Promise.all(imgs.map((img) => (img.complete ? Promise.resolve() : new Promise((r) => { img.onload = r; img.onerror = r; }))));
    await Promise.all(imgs.map((img) => img.decode().catch(() => {})));
    const vids = Array.from(document.querySelectorAll('video'));
    await Promise.all(vids.map((v) => (v.readyState >= 2 ? Promise.resolve() : new Promise((r) => { v.onloadeddata = r; v.onerror = r; setTimeout(r, 8000); }))));
  }
  window.__ready = (async () => {
    await domReady();
    document.documentElement.style.setProperty('--vg-w', VG.render.width + 'px');
    document.documentElement.style.setProperty('--vg-h', VG.render.height + 'px');
    document.documentElement.style.setProperty('--vg-scale', (Math.min(VG.render.width, VG.render.height) / 1080).toFixed(4));
    if (typeof window.__setup === 'function') await window.__setup();
    buildSubtitles();
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    await mediaReady();
    await VG.seek(0);
    window.__vgReady = true;
    return true;
  })();

  /* ---------- browser preview (open the html with ?play) ---------- */
  if (/[?&]play/.test(location.search)) {
    window.__ready.then(() => {
      const start = performance.now();
      const loop = async () => {
        const t = ((performance.now() - start) / 1000) % VG.duration;
        await VG.seek(t);
        requestAnimationFrame(loop);
      };
      loop();
    });
  }
})();
