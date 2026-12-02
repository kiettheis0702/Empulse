/* Hand-drawn pen kit for this film (inlined into every custom/*.html by make_scenes.py).
 * World = the 1080x1920 frame in px; an SVG with that viewBox + HTML text placed in rem (px/10).
 * Everything is a pure function of scene time t (VG.addSeek). */
const PEN = (() => {
  const W = 1080, H = 1920, NS = 'http://www.w3.org/2000/svg';
  const items = [];               // {update(t)}
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const ease = (x) => { x = clamp(x, 0, 1); return 1 - Math.pow(1 - x, 2.2); };
  const inout = (x) => { x = clamp(x, 0, 1); return x < .5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2; };
  function rng(seed) { let s = (seed * 2654435761) % 4294967296 || 1; return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }

  function resample(pts, step) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(L / step));
      for (let k = 1; k <= n; k++) out.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n]);
    }
    return out;
  }
  /** Wobbly path string: three layered sines along the normal; `boil` shifts the phases a little. */
  function wobble(pts, seed, amp, boil) {
    const r = rng(seed), p1 = r() * 6.28, p2 = r() * 6.28, p3 = r() * 6.28;
    const b = boil * 0.5;
    const rs = resample(pts, 5);
    let acc = 0, d = '';
    for (let i = 0; i < rs.length; i++) {
      const [x, y] = rs[i];
      const [xa, ya] = rs[Math.max(0, i - 1)], [xb, yb] = rs[Math.min(rs.length - 1, i + 1)];
      let nx = -(yb - ya), ny = xb - xa; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      if (i) acc += Math.hypot(x - rs[i - 1][0], y - rs[i - 1][1]);
      const o = amp * (0.9 * Math.sin(acc / 90 + p1 + b) + 0.45 * Math.sin(acc / 23 + p2 + b * 1.3) + 0.25 * Math.sin(acc / 6 + p3 + b * 1.7));
      d += (i ? 'L' : 'M') + (x + nx * o).toFixed(1) + ' ' + (y + ny * o).toFixed(1);
    }
    return d;
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const out = []; n = n || Math.max(12, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 8));
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
    return out;
  }
  function roundRect(x, y, w, h, r, seed) {
    const s = rng(seed)(); const ov = 10 + s * 8;   // closed shapes overshoot their start
    const p = [];
    p.push([x + r + ov * 0.2, y - 1]); p.push([x + w - r, y]);
    p.push(...arcPts(x + w - r, y + r, r, r, -Math.PI / 2, 0, 6));
    p.push([x + w, y + h - r]);
    p.push(...arcPts(x + w - r, y + h - r, r, r, 0, Math.PI / 2, 6));
    p.push([x + r, y + h]);
    p.push(...arcPts(x + r, y + h - r, r, r, Math.PI / 2, Math.PI, 6));
    p.push([x, y + r]);
    p.push(...arcPts(x + r, y + r, r, r, Math.PI, Math.PI * 1.5, 6));
    p.push([x + r + ov, y + 2]);
    return p;
  }

  function svgLayer(parent, cls) {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.setAttribute('class', 'pen-svg ' + (cls || ''));
    parent.appendChild(s); return s;
  }
  /** A pen stroke: pts drawn from t0 over dur. opts: {w, color, seed, amp, double, op, cap, blend, dash} */
  function stroke(svg, pts, t0, dur, opts) {
    opts = Object.assign({ w: 4, color: 'var(--ink)', seed: 1, amp: 1.1, double: true, op: 1 }, opts || {});
    const paths = [];
    const passes = opts.double ? [[1, 1, opts.amp], [0.6, 0.5, opts.amp * 1.5]] : [[1, 1, opts.amp]];
    passes.forEach(([wk, ak, amp], pi) => {
      const el = document.createElementNS(NS, 'path');
      el.setAttribute('fill', 'none'); el.setAttribute('stroke', opts.color);
      el.setAttribute('stroke-width', (opts.w * wk).toFixed(2)); el.setAttribute('stroke-linecap', opts.cap || 'round');
      el.setAttribute('stroke-linejoin', 'round'); el.style.opacity = (opts.op * ak).toFixed(3);
      if (opts.blend) el.style.mixBlendMode = opts.blend;
      if (opts.bg) el.setAttribute('data-vg-bg', '1');
      svg.appendChild(el);
      const variants = [0, 1, 2].map((b) => wobble(pts, opts.seed * 7 + pi * 131, amp, opts.static ? 0 : b));
      paths.push({ el, variants, len: null, cur: -1 });
    });
    const it = {
      t0, dur, paths,
      update(t) {
        const k = opts.static ? 0 : Math.floor(t * 12) % 3;           // boil on twos
        const pr = dur <= 0 ? (t >= t0 ? 1 : 0) : ease((t - t0) / dur);
        paths.forEach((p) => {
          if (p.cur !== k) { p.el.setAttribute('d', p.variants[k]); p.cur = k; p.len = p.el.getTotalLength() + 2; }
          if (opts.dash) { p.el.setAttribute('stroke-dasharray', opts.dash); p.el.style.visibility = pr > 0 ? 'visible' : 'hidden';
            p.el.style.clipPath = ''; return; }
          p.el.setAttribute('stroke-dasharray', p.len.toFixed(1) + ' ' + (p.len + 10).toFixed(1));
          p.el.setAttribute('stroke-dashoffset', (p.len * (1 - pr)).toFixed(1));
          p.el.style.visibility = pr > 0 ? 'visible' : 'hidden';
        });
      },
    };
    items.push(it); return it;
  }
  /** Filled shape (paper fill / dark screen) that pops in fully at t0 (drawn under its outline). */
  function fill(svg, pts, t0, color, op) {
    const el = document.createElementNS(NS, 'path');
    el.setAttribute('d', 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z');
    el.setAttribute('fill', color); el.setAttribute('data-vg-bg', '1'); el.style.opacity = op == null ? 1 : op; svg.appendChild(el);
    const it = { update(t) { el.style.visibility = t >= t0 ? 'visible' : 'hidden'; } };
    items.push(it); return el;
  }
  /** Translucent marker: a row of bowed broad streaks at one angle, laid one after another. */
  function marker(svg, x, y, w, h, t0, dur, opts) {
    opts = Object.assign({ color: 'var(--yellow)', seed: 3, op: 0.8, angle: -0.012 }, opts || {});
    const r = rng(opts.seed); const n = Math.max(1, Math.round(h / 22));
    const g = document.createElementNS(NS, 'g'); g.style.mixBlendMode = 'multiply'; svg.appendChild(g);
    const each = dur / n;
    for (let i = 0; i < n; i++) {
      const yy = y + h * (i + 0.5) / n + (r() - 0.5) * 4;
      const bow = (r() - 0.5) * 8, x0 = x - 4 + r() * 6, x1 = x + w + 2 - r() * 8;
      const pts = [[x0, yy + (x0 - x) * opts.angle], [(x0 + x1) / 2, yy + bow + ((x0 + x1) / 2 - x) * opts.angle], [x1, yy + (x1 - x) * opts.angle]];
      stroke(g, pts, t0 + i * each, each * 1.05, { w: h / n * 1.5, color: opts.color, seed: opts.seed * 11 + i, amp: 0.6, double: false, op: opts.op, cap: 'butt', static: true, bg: true });
    }
    return g;
  }
  /** Hand lettering written letter by letter. el is an absolutely-placed HTML element in the world. */
  function write(el, text, t0, cps, opts) {
    opts = Object.assign({ seed: 5, tilt: 1.3, bob: 0.018 }, opts || {});
    const r = rng(opts.seed); el.textContent = '';
    const chars = Array.from(text.normalize('NFC'));
    const spans = [];
    let k = 0;
    chars.forEach((c) => {
      const s = document.createElement('span'); s.className = 'ch'; s.textContent = c;
      if (c === ' ') { s.style.whiteSpace = 'pre'; }
      s.style.transform = `rotate(${((r() - 0.5) * 2 * opts.tilt).toFixed(2)}deg) translateY(${((r() - 0.5) * 2 * opts.bob).toFixed(3)}em)`;
      el.appendChild(s); spans.push({ s, at: t0 + k / cps }); if (c !== ' ') k++;
    });
    const it = { end: t0 + k / cps, update(t) {
      spans.forEach(({ s, at }) => {
        const p = clamp((t - at) / 0.09, 0, 1);
        s.style.opacity = p > 0 ? 1 : 0;
        s.style.clipPath = p >= 1 ? 'none' : `inset(0 ${(100 - p * 100).toFixed(0)}% 0 0)`;
      });
    } };
    items.push(it); return it;
  }
  /** Same as write but every token appears at its own time: parts = [[text, t], ...] */
  function writeParts(el, parts, cps, opts) {
    el.textContent = '';
    parts.forEach(([txt, at, cls], i) => {
      const sp = document.createElement('span'); if (cls) sp.className = cls; el.appendChild(sp);
      write(sp, txt, at, cps, Object.assign({ seed: 40 + i }, opts || {}));
    });
  }
  function text(world, x, y, cls, txt, t0, cps, opts) {
    const el = document.createElement('p'); el.className = 'tx ' + (cls || '');
    el.style.left = (x / 10) + 'rem'; el.style.top = (y / 10) + 'rem';
    world.appendChild(el);
    if (Array.isArray(txt)) writeParts(el, txt, cps || 14, opts); else write(el, txt, t0, cps || 14, opts);
    return el;
  }
  function arrow(svg, x0, y0, x1, y1, t0, dur, opts) {
    opts = Object.assign({ head: 22, w: 4 }, opts || {});
    const a = Math.atan2(y1 - y0, x1 - x0), h = opts.head;
    const mx = (x0 + x1) / 2 + (opts.bend || 0) * Math.cos(a + Math.PI / 2), my = (y0 + y1) / 2 + (opts.bend || 0) * Math.sin(a + Math.PI / 2);
    const shaft = [];
    for (let i = 0; i <= 12; i++) { const u = i / 12; shaft.push([(1 - u) ** 2 * x0 + 2 * u * (1 - u) * mx + u * u * x1, (1 - u) ** 2 * y0 + 2 * u * (1 - u) * my + u * u * y1]); }
    const ea = Math.atan2(y1 - shaft[10][1], x1 - shaft[10][0]);
    stroke(svg, shaft, t0, dur * 0.7, opts);
    stroke(svg, [[x1, y1], [x1 - h * Math.cos(ea - 0.45), y1 - h * Math.sin(ea - 0.45)]], t0 + dur * 0.7, dur * 0.15, Object.assign({}, opts, { seed: (opts.seed || 1) + 1 }));
    stroke(svg, [[x1, y1], [x1 - h * Math.cos(ea + 0.45), y1 - h * Math.sin(ea + 0.45)]], t0 + dur * 0.85, dur * 0.15, Object.assign({}, opts, { seed: (opts.seed || 1) + 2 }));
  }
  /** Camera over the world: keys [{t, x, y, z, e:'io'|'q'}] (x,y = world point at frame centre). Zoom interpolated in log space. */
  function camera(world, keys, frameCY) {
    const fcy = frameCY == null ? H / 2 : frameCY;
    const f = (t) => {
      if (t <= keys[0].t) return keys[0];
      for (let i = 1; i < keys.length; i++) {
        const a = keys[i - 1], b = keys[i];
        if (t <= b.t) {
          const u = (t - a.t) / Math.max(1e-6, b.t - a.t);
          const e = b.e === 'q' ? inout(u) : u * u * (3 - 2 * u);
          const lz = Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * e;
          return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, z: Math.exp(lz), r: (a.r || 0) + ((b.r || 0) - (a.r || 0)) * e };
        }
      }
      return keys[keys.length - 1];
    };
    items.push({ update(t) {
      const c = f(t);
      world.style.transform = `translate(${((W / 2 - c.x * c.z) / 10).toFixed(3)}rem, ${((fcy - c.y * c.z) / 10).toFixed(3)}rem) scale(${c.z.toFixed(4)}) rotate(${(c.r || 0).toFixed(3)}deg)`;
    } });
    return f;
  }
  /** Spoken-symbol captions: replace token runs in the runtime subtitles with symbols (ô mê ga -> ω). */
  function symbolCaptions(map) {
    let done = false;
    const nrm = (s) => String(s).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
    VG.addSeek(() => {
      if (done) return; const box = document.getElementById('vg-subs'); if (!box) return; done = true;
      box.querySelectorAll('.vg-cue').forEach((cue) => {
        const ws = Array.from(cue.querySelectorAll('.vg-w'));
        for (let i = 0; i < ws.length; i++) {
          for (const [toks, sym] of map) {
            if (i + toks.length > ws.length) continue;
            let ok = true; for (let j = 0; j < toks.length; j++) if (nrm(ws[i + j].textContent) !== toks[j]) { ok = false; break; }
            if (!ok) continue;
            const tail = ws[i + toks.length - 1].textContent.match(/[^\p{L}\p{N}]+$/u);
            ws[i].textContent = sym + (tail ? tail[0] : '');
            for (let j = 1; j < toks.length; j++) { ws[i + j].style.display = 'none'; if (ws[i + j].nextSibling) ws[i + j].nextSibling.textContent = ''; }
            ws[i].dataset.t1 = ws[i + toks.length - 1].dataset.t1;
            i += toks.length - 1; break;
          }
        }
      });
    });
  }
  const SYMBOLS = [
    [['hai', 'mươi', 'xăng', 'ti', 'mét', 'trên', 'giây'], '20 cm/s'],
    [['bốn', 'ra', 'đi', 'an', 'trên', 'giây'], '4 rad/s'],
    [['năm', 'xăng', 'ti', 'mét'], '5 cm'],
    [['ba', 'mươi', 'giây'], '30 giây'],
    [['ô', 'mê', 'ga'], 'ω'], [['cô', 'sin'], 'cos'], [['ích'], 'x'], [['tê'], 't'], [['phi'], 'φ'], [['a'], 'A'],
  ];
  function run() { VG.addSeek((t) => { for (const it of items) it.update(t); }); }
  /** Time the narration says `phrase`, or the fallback. */
  const at = (phrase, fb) => { const v = VG.timeOf(phrase); return v == null ? fb : v; };
  return { W, H, rng, stroke, fill, marker, write, text, arrow, camera, arcPts, roundRect, svgLayer, symbolCaptions, SYMBOLS, run, at, clamp, ease, inout, items };
})();
