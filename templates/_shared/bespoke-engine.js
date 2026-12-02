/* Bespoke Film Studio Engine (`window.BF`) — Universal Non-Template Motion & Mixed-Media Core.
 * Works across ANY content genre (Tech/Product UI, Documentary/News, Zine/Pop-Culture Collage,
 * Psychology/Storytelling, Marketing/Brand, History/Atlas, Finance/Science).
 * Every state is a pure deterministic function of global film time `T = VG.timing.start + t`.
 */
(function () {
  const BF = (window.BF = {});
  const SVG_NS = 'http://www.w3.org/2000/svg';

  /* ---------- Units & Safe Zone (1080x1920 design coordinates -> auto-scaled rem) ---------- */
  BF.r = (px) => (Number(px || 0) / 10).toFixed(3) + 'rem';
  BF.SAFE = { left: 68, right: 936, top: 148, bottom: 1545, cx: 540, cy: 845, w: 868, h: 1397 };

  /* ---------- Math, Easing & Springs ---------- */
  BF.clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  BF.lerp = (a, b, p) => a + (b - a) * p;
  BF.ease = (p) => { p = BF.clamp(p); return p * p * (3 - 2 * p); };
  BF.easeOut = (p) => 1 - Math.pow(1 - BF.clamp(p), 3);
  BF.expoOut = (p) => { p = BF.clamp(p); return p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.pow(2, -10 * p); };
  BF.snap = (p) => { p = BF.clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
  BF.at = (T, t0, dur = 0.5, fn) => (fn || BF.easeOut)((T - t0) / Math.max(1e-5, dur));
  BF.spring = (T, t0, opts) => VG.spring(T, Object.assign({ t0: t0 || 0, stiffness: 190, damping: 20, mass: 1 }, opts || {}));

  /* ---------- Global Timeline & Cross-Scene Data (`window.__ALL_SCENES`) ---------- */
  const rawAll = Array.isArray(window.__ALL_SCENES) && window.__ALL_SCENES.length
    ? window.__ALL_SCENES
    : [{
        index: VG.project.scene_index || 0,
        id: VG.scene.id || 's1',
        kind: VG.scene.kind || 'points',
        narration: VG.scene.narration || '',
        data: VG.scene.data || {},
        emphasis: VG.scene.emphasis || [],
        start: VG.timing.start || 0,
        duration: VG.duration || 4,
        end: (VG.timing.start || 0) + (VG.duration || 4),
        voice_offset: VG.timing.voice_offset || 0,
        voice_duration: VG.timing.voice_duration || 0,
        words: VG.words || [],
        media: VG.media || null,
        gallery: VG.gallery || [],
      }];

  BF.scenes = rawAll;
  BF.total = VG.timing.total || rawAll[rawAll.length - 1].end || VG.duration;
  BF.T0 = VG.timing.start || 0;

  const sceneMap = {};
  rawAll.forEach((sc, idx) => {
    sc.index = idx;
    if (sc.end == null) sc.end = (sc.start || 0) + (sc.duration || 0);
    sceneMap[sc.id] = sc;
  });

  BF.scene = (idOrIdx) => (typeof idOrIdx === 'number' ? rawAll[idOrIdx] : sceneMap[idOrIdx]) || null;
  BF.S = (id) => { const s = BF.scene(id); return s ? s.start : Infinity; };
  BF.E = (id) => { const s = BF.scene(id); return s ? s.end : Infinity; };

  /** Find global timestamp `T` when `phrase` is spoken inside scene `sceneId` (or across all scenes if `sceneId` is null). */
  BF.cueT = function (sceneId, phrase, fallbackOffset) {
    const targets = String(phrase || '').split(/\s+/).map(VG.norm).filter(Boolean);
    const pool = sceneId ? [BF.scene(sceneId)].filter(Boolean) : rawAll;
    if (targets.length) {
      for (const sc of pool) {
        const ws = sc.words || [];
        for (let i = 0; i <= ws.length - targets.length; i++) {
          let ok = true;
          for (let j = 0; j < targets.length; j++) {
            if (VG.norm(ws[i + j].text) !== targets[j]) { ok = false; break; }
          }
          if (ok) return (sc.start || 0) + (+ws[i].t0 || 0);
        }
      }
    }
    const base = pool[0] ? (pool[0].start || 0) : 0;
    return base + (fallbackOffset == null ? 0.35 : fallbackOffset);
  };

  /* ---------- Curated Art-Direction Presets ---------- */
  BF.THEMES = {
    'midnight-stage': {
      bg: '#060913', surface: 'rgba(13, 20, 38, 0.86)', surfaceSolid: '#0e172b',
      ink: '#f8fafc', muted: '#94a3b8', accent: '#38bdf8', accent2: '#facc15', accent3: '#fb7185',
      border: 'rgba(148, 163, 184, 0.22)', subColor: '#ffffff', subAccent: '#facc15',
      subShadow: '0 2px 18px rgba(0,0,0,0.9)', layers: ['aurora', 'grid', 'vignette'],
      gridLine: 'rgba(99, 102, 241, 0.08)',
      glow1: 'rgba(56, 189, 248, 0.16)', glow2: 'rgba(99, 102, 241, 0.14)', glow3: 'rgba(250, 204, 21, 0.08)',
    },
    'dark-glass': {
      bg: '#070a12', surface: 'rgba(15, 23, 42, 0.82)', surfaceSolid: '#111a2e',
      ink: '#f8fafc', muted: '#94a3b8', accent: '#38bdf8', accent2: '#facc15', accent3: '#a78bfa',
      border: 'rgba(148, 163, 184, 0.22)', subColor: '#ffffff', subAccent: '#38bdf8',
      subShadow: '0 2px 16px rgba(0,0,0,0.8)', layers: ['aurora', 'grid'],
    },
    'editorial-paper': {
      bg: '#f5f0e6', surface: 'rgba(255, 252, 245, 0.90)', surfaceSolid: '#fffdf9',
      ink: '#161412', muted: '#57534e', accent: '#dc2626', accent2: '#1d4ed8', accent3: '#d97706',
      border: 'rgba(22, 20, 18, 0.14)', subColor: '#161412', subAccent: '#dc2626',
      subShadow: '0 1px 10px rgba(245,240,230,0.95)', layers: ['grid'],
      gridLine: 'rgba(22, 20, 18, 0.06)',
    },
    'zine-collage': {
      bg: '#efece3', surface: 'rgba(255, 255, 255, 0.94)', surfaceSolid: '#ffffff',
      ink: '#111111', muted: '#52525b', accent: '#e11d48', accent2: '#facc15', accent3: '#2563eb',
      border: 'rgba(17, 17, 17, 0.85)', subColor: '#111111', subAccent: '#e11d48',
      subShadow: '0 2px 0 rgba(255,255,255,0.92)', layers: ['halftone'],
      dotColor: 'rgba(17, 17, 17, 0.12)',
    },
    'cinema-noir': {
      bg: '#0b0a09', surface: 'rgba(24, 21, 18, 0.86)', surfaceSolid: '#171412',
      ink: '#fafaf9', muted: '#a8a29e', accent: '#f59e0b', accent2: '#ef4444', accent3: '#38bdf8',
      border: 'rgba(245, 158, 11, 0.24)', subColor: '#fafaf9', subAccent: '#f59e0b',
      subShadow: '0 2px 18px rgba(0,0,0,0.9)', layers: ['aurora', 'vignette'],
      glow1: 'rgba(245, 158, 11, 0.16)', glow2: 'rgba(239, 68, 68, 0.12)', glow3: 'rgba(56, 189, 248, 0.08)',
    },
    'swiss-grid': {
      bg: '#fafafa', surface: 'rgba(255, 255, 255, 0.95)', surfaceSolid: '#ffffff',
      ink: '#09090b', muted: '#52525b', accent: '#ff3e00', accent2: '#0284c7', accent3: '#16a34a',
      border: 'rgba(9, 9, 11, 0.15)', subColor: '#09090b', subAccent: '#ff3e00',
      subShadow: '0 1px 8px rgba(255,255,255,0.95)', layers: ['grid'],
      gridLine: 'rgba(9, 9, 11, 0.07)',
    },
    'cyber-terminal': {
      bg: '#040a0d', surface: 'rgba(8, 22, 27, 0.88)', surfaceSolid: '#091920',
      ink: '#ecfeff', muted: '#64748b', accent: '#22c55e', accent2: '#38bdf8', accent3: '#f59e0b',
      border: 'rgba(34, 197, 94, 0.28)', subColor: '#ecfeff', subAccent: '#22c55e',
      subShadow: '0 2px 14px rgba(0,0,0,0.9)', layers: ['grid', 'scanlines'],
      gridLine: 'rgba(34, 197, 94, 0.08)',
    },
    'apple-clean': {
      bg: '#f5f5f7', surface: 'rgba(255, 255, 255, 0.90)', surfaceSolid: '#ffffff',
      ink: '#1d1d1f', muted: '#6e6e73', accent: '#0071e3', accent2: '#0f172a', accent3: '#e11d48',
      border: 'rgba(29, 29, 31, 0.10)', subColor: '#1d1d1f', subAccent: '#0071e3',
      subShadow: '0 2px 12px rgba(255,255,255,0.96)', layers: [],
    },
    'warm-cinema': {
      bg: '#14110f', surface: 'rgba(32, 26, 22, 0.86)', surfaceSolid: '#211b17',
      ink: '#f5ebe0', muted: '#b09d8c', accent: '#e09f3e', accent2: '#f4a261', accent3: '#e76f51',
      border: 'rgba(224, 159, 62, 0.25)', subColor: '#f5ebe0', subAccent: '#f4a261',
      subShadow: '0 2px 18px rgba(0,0,0,0.92)', layers: ['aurora', 'vignette'], fontHead: 'serif',
      glow1: 'rgba(224, 159, 62, 0.18)', glow2: 'rgba(231, 111, 81, 0.12)', glow3: 'rgba(244, 162, 97, 0.08)',
    },
    'pastel-play': {
      bg: '#fff8f1', surface: 'rgba(255, 255, 255, 0.94)', surfaceSolid: '#ffffff',
      ink: '#292524', muted: '#78716c', accent: '#ea580c', accent2: '#0d9488', accent3: '#db2777',
      border: 'rgba(41, 37, 36, 0.14)', subColor: '#292524', subAccent: '#ea580c',
      subShadow: '0 2px 10px rgba(255,248,241,0.96)', layers: ['halftone'],
      dotColor: 'rgba(234, 88, 12, 0.09)',
    },
  };

  function placeBox(el, o) {
    if (o.x != null) el.style.left = BF.r(o.x);
    if (o.y != null) el.style.top = BF.r(o.y);
    if (o.w != null) el.style.width = BF.r(o.w);
    if (o.h != null) el.style.height = BF.r(o.h);
    if (o.zIndex != null) el.style.zIndex = String(o.zIndex);
    return el;
  }
  BF.place = placeBox;

  /** Mount the root Bespoke Stage + theme variables + optional top brand header. */
  BF.stage = function (opts) {
    opts = Object.assign({ theme: 'dark-glass', topbar: true, brand: null }, opts || {});
    const presetName = typeof opts.theme === 'string' ? opts.theme : (opts.theme && opts.theme.preset) || 'dark-glass';
    const cfg = Object.assign({}, BF.THEMES[presetName] || BF.THEMES['dark-glass'], typeof opts.theme === 'object' ? opts.theme : {});

    const root = VG.el('div', 'bf-root');
    const docStyle = document.documentElement.style;
    docStyle.setProperty('--bf-bg', cfg.bg);
    docStyle.setProperty('--bf-surface', cfg.surface);
    docStyle.setProperty('--bf-surface-solid', cfg.surfaceSolid);
    docStyle.setProperty('--bf-ink', cfg.ink);
    docStyle.setProperty('--bf-muted', cfg.muted);
    docStyle.setProperty('--bf-accent', cfg.accent);
    docStyle.setProperty('--bf-accent2', cfg.accent2);
    docStyle.setProperty('--bf-accent3', cfg.accent3 || cfg.accent);
    docStyle.setProperty('--bf-border', cfg.border);
    docStyle.setProperty('--vg-sub-color', cfg.subColor);
    docStyle.setProperty('--vg-sub-accent', cfg.subAccent);
    docStyle.setProperty('--vg-sub-shadow', cfg.subShadow);
    docStyle.setProperty('--vg-sub-bottom', opts.subBottom || '11.5%');
    if (cfg.pillBg) docStyle.setProperty('--bf-pill-bg', cfg.pillBg);
    if (cfg.onAccent) docStyle.setProperty('--bf-on-accent', cfg.onAccent);
    const fontMap = { sans: 'var(--bf-font-sans)', serif: 'var(--bf-font-serif)', hand: 'var(--bf-font-hand)', mono: 'var(--bf-font-mono)' };
    if (cfg.fontHead) docStyle.setProperty('--bf-font-head', fontMap[cfg.fontHead] || cfg.fontHead);
    if (cfg.customCss) {
      const stTag = document.createElement('style');
      stTag.textContent = cfg.customCss;
      document.head.appendChild(stTag);
    }
    if (cfg.gridLine) docStyle.setProperty('--bf-grid-line', cfg.gridLine);
    if (cfg.dotColor) docStyle.setProperty('--bf-dot-color', cfg.dotColor);
    if (cfg.glow1) docStyle.setProperty('--bf-glow1', cfg.glow1);
    if (cfg.glow2) docStyle.setProperty('--bf-glow2', cfg.glow2);
    if (cfg.glow3) docStyle.setProperty('--bf-glow3', cfg.glow3);

    (cfg.layers || []).forEach((l) => root.appendChild(VG.el('div', 'bf-bg-layer bf-' + l)));

    let progEl = null;
    if (opts.topbar !== false) {
      const bar = VG.el('div', 'bf-topbar');
      const bName = opts.brand || (VG.project.brand && (VG.project.brand.name || VG.project.brand.series)) || VG.project.title || 'STUDIO';
      const pill = VG.el('div', 'bf-brand-pill');
      pill.appendChild(VG.el('span', 'bf-brand-dot'));
      pill.appendChild(VG.el('span', '', VG.esc(String(bName).slice(0, 28))));
      bar.appendChild(pill);
      progEl = VG.el('div', 'bf-progress-pill', '01 / ' + String(BF.scenes.length).padStart(2, '0'));
      bar.appendChild(progEl);
      root.appendChild(bar);
    }
    document.body.appendChild(root);
    return {
      root,
      theme: cfg,
      updateChrome(T) {
        if (!progEl) return;
        let idx = 0;
        for (let i = 0; i < BF.scenes.length; i++) if (T >= BF.scenes[i].start - 0.01) idx = i;
        progEl.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(BF.scenes.length).padStart(2, '0');
      },
    };
  };

  /* ---------- Deterministic Procedural Canvas Layer ---------- */
  BF.canvasLayer = function (parent, drawFn, opts) {
    opts = Object.assign({ zIndex: 2, opacity: 1 }, opts || {});
    const cv = document.createElement('canvas');
    cv.width = VG.render.width || 1080;
    cv.height = VG.render.height || 1920;
    cv.style.cssText = `position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:${opts.zIndex};opacity:${opts.opacity};`;
    parent.appendChild(cv);
    const ctx = cv.getContext('2d');
    return {
      canvas: cv,
      ctx,
      render(T) {
        ctx.clearRect(0, 0, cv.width, cv.height);
        drawFn(ctx, T, cv.width, cv.height);
      },
    };
  };

  /* ---------- 3D CSS Perspective World & Camera Rig ---------- */
  BF.world3D = function (parent, opts) {
    opts = Object.assign({ perspective: 1250 }, opts || {});
    const vp = VG.el('div', 'bf-viewport-3d');
    vp.style.perspective = BF.r(opts.perspective);
    const rig = VG.el('div', 'bf-camera-rig');
    vp.appendChild(rig);
    parent.appendChild(vp);
    const planes = [];

    return {
      viewport: vp,
      rig,
      plane(pOpts) {
        pOpts = Object.assign({ x: 0, y: 0, w: 1080, h: 1920, z: 0, rx: 0, ry: 0, rz: 0, className: '' }, pOpts || {});
        const el = VG.el('div', ('bf-plane ' + pOpts.className).trim());
        placeBox(el, pOpts);
        const baseTransform = () =>
          `translate3d(0, 0, ${BF.r(pOpts.z)})` +
          (pOpts.rx ? ` rotateX(${pOpts.rx}deg)` : '') +
          (pOpts.ry ? ` rotateY(${pOpts.ry}deg)` : '') +
          (pOpts.rz ? ` rotateZ(${pOpts.rz}deg)` : '');
        el.style.transform = baseTransform();
        rig.appendChild(el);
        const item = { el, opts: pOpts, setPose(next) { Object.assign(pOpts, next); el.style.transform = baseTransform(); } };
        planes.push(item);
        return item;
      },
      camera(T, keyframes) {
        const kf = (keyframes || []).slice().sort((a, b) => a.t - b.t);
        if (!kf.length) return;
        let a = kf[0], b = kf[kf.length - 1], p = 0;
        if (T <= a.t) { b = a; p = 0; }
        else if (T >= b.t) { a = b; p = 1; }
        else {
          for (let i = 0; i < kf.length - 1; i++) {
            if (T >= kf[i].t && T <= kf[i + 1].t) {
              a = kf[i]; b = kf[i + 1];
              const raw = (T - a.t) / Math.max(1e-5, b.t - a.t);
              p = b.ease === 'snap' ? BF.snap(raw) : b.ease === 'expo' ? BF.expoOut(raw) : BF.ease(raw);
              break;
            }
          }
        }
        const cx = BF.lerp(a.x || 0, b.x || 0, p);
        const cy = BF.lerp(a.y || 0, b.y || 0, p);
        const cz = BF.lerp(a.z || 0, b.z || 0, p);
        const rx = BF.lerp(a.rx || 0, b.rx || 0, p);
        const ry = BF.lerp(a.ry || 0, b.ry || 0, p);
        const rz = BF.lerp(a.rz || 0, b.rz || 0, p);
        const sc = BF.lerp(a.scale == null ? 1 : a.scale, b.scale == null ? 1 : b.scale, p);
        rig.style.transform =
          `translate3d(${BF.r(-cx)}, ${BF.r(-cy)}, ${BF.r(-cz)}) ` +
          `rotateX(${(-rx).toFixed(2)}deg) rotateY(${(-ry).toFixed(2)}deg) rotateZ(${(-rz).toFixed(2)}deg) ` +
          `scale(${sc.toFixed(4)})`;

        const dof = b.dof != null ? b.dof : a.dof;
        if (dof) {
          planes.forEach((pl) => {
            const dist = Math.abs((pl.opts.z || 0) - cz);
            const blur = dist > 90 ? Math.min(8, ((dist - 90) / 140) * dof) : 0;
            pl.el.style.filter = blur > 0.2 ? `blur(${blur.toFixed(2)}px)` : 'none';
          });
        }
      },
    };
  };

  /* ---------- Declarative Multi-Track Beat Container ---------- */
  BF.beat = function (parent, opts) {
    opts = Object.assign({
      start: 0, end: BF.total, enter: 'fade-up', exit: 'fade-out',
      enterDur: 0.34, exitDur: 0.24, zIndex: 10,
    }, opts || {});
    const el = VG.el('div', 'bf-beat');
    el.style.zIndex = String(opts.zIndex);
    parent.appendChild(el);

    function applyAnim(mode, p, isExit) {
      // p goes 0 -> 1 during entrance; for exit p goes 1 -> 0 (visibility)
      const inv = 1 - p;
      el.style.clipPath = 'none';
      if (mode === 'whip-left') {
        const dx = (isExit ? -1 : 1) * inv * 96;
        el.style.opacity = BF.clamp(p * 1.35).toFixed(3);
        el.style.transform = `translate3d(${dx.toFixed(2)}rem, 0, 0) skewX(${(dx * -0.06).toFixed(2)}deg)`;
      } else if (mode === 'whip-up') {
        const dy = (isExit ? -1 : 1) * inv * 90;
        el.style.opacity = BF.clamp(p * 1.35).toFixed(3);
        el.style.transform = `translate3d(0, ${dy.toFixed(2)}rem, 0)`;
      } else if (mode === 'zoom-in' || mode === 'zoom-through') {
        const sc = isExit ? 1 + inv * 0.28 : 0.84 + p * 0.16;
        el.style.opacity = p.toFixed(3);
        el.style.transform = `scale(${sc.toFixed(4)})`;
      } else if (mode === 'iris') {
        const rad = Math.max(0, p * 125);
        el.style.opacity = '1';
        el.style.transform = 'none';
        el.style.clipPath = `circle(${rad.toFixed(1)}% at 50% 48%)`;
      } else if (mode === 'cut') {
        el.style.opacity = '1';
        el.style.transform = 'none';
      } else {
        // 'fade-up' / 'fade-out'
        const dy = isExit ? -inv * 3.2 : inv * 4.2;
        el.style.opacity = p.toFixed(3);
        el.style.transform = `translate3d(0, ${dy.toFixed(2)}rem, 0)`;
      }
    }

    return {
      el,
      opts,
      update(T) {
        if (T < opts.start - 0.001 || T >= opts.end - 0.001) {
          el.style.display = 'none';
          return false;
        }
        el.style.display = 'block';
        const dIn = opts.enterDur || 0.001;
        const dOut = opts.exitDur || 0.001;
        if (opts.enter !== 'cut' && T - opts.start < dIn) {
          applyAnim(opts.enter, BF.expoOut((T - opts.start) / dIn), false);
        } else if (opts.exit !== 'cut' && opts.end - T < dOut) {
          applyAnim(opts.exit, BF.ease((opts.end - T) / dOut), true);
        } else {
          el.style.opacity = '1';
          el.style.transform = 'none';
          el.style.clipPath = 'none';
        }
        return true;
      },
    };
  };

  /* ---------- Cross-Beat Transition FX Layer ---------- */
  BF.transitions = function (parent, list) {
    const layer = VG.el('div', 'bf-trans-layer');
    parent.appendChild(layer);
    const items = (list || []).map((tr) => Object.assign({ dur: 0.34, type: 'flash', color: '#ffffff' }, tr));
    return {
      layer,
      update(T) {
        let active = null;
        for (const tr of items) {
          const half = tr.dur / 2;
          if (Math.abs(T - tr.t) <= half) { active = { tr, u: (T - (tr.t - half)) / tr.dur }; break; }
        }
        if (!active) {
          layer.style.display = 'none';
          return;
        }
        layer.style.display = 'block';
        const { tr, u } = active;
        const peak = 1 - Math.abs(u * 2 - 1); // 0 -> 1 -> 0 centered on cut
        if (tr.type === 'shutter') {
          const pct = (peak * 52).toFixed(1);
          layer.style.background = `linear-gradient(to bottom, #05070c 0%, #05070c ${pct}%, transparent ${pct}%, transparent ${100 - pct}%, #05070c ${100 - pct}%, #05070c 100%)`;
          layer.style.opacity = '1';
        } else if (tr.type === 'whip') {
          const pos = (-60 + u * 220).toFixed(1);
          layer.style.background = `linear-gradient(105deg, transparent ${pos - 28}%, ${tr.color} ${pos}%, transparent ${pos + 28}%)`;
          layer.style.opacity = (peak * 0.85).toFixed(3);
        } else {
          layer.style.background = tr.color;
          layer.style.opacity = (Math.pow(peak, 1.5) * 0.72).toFixed(3);
        }
      },
    };
  };

  /* ---------- Kinetic Typography Studio (`BF.type`) ---------- */
  BF.type = {
    kicker(parent, text, opts) {
      opts = Object.assign({ x: 68, y: 168, dotColor: null }, opts || {});
      const el = VG.el('div', 'bf-kicker');
      placeBox(el, { x: opts.x, y: opts.y });
      el.style.position = 'absolute';
      const dot = VG.el('span', 'bf-brand-dot');
      if (opts.dotColor) { dot.style.background = opts.dotColor; dot.style.boxShadow = 'none'; }
      el.appendChild(dot);
      el.appendChild(VG.el('span', '', VG.esc(text)));
      parent.appendChild(el);
      return el;
    },

    /** Impact Slam Headline: words marked with `*word*` get accent styling; animates via pure spring(T). */
    slam(parent, text, opts) {
      opts = Object.assign({
        x: 68, y: 245, w: 868, size: 66, align: 'left', serif: false,
        t0: 0.08, stagger: 0.055, color: null,
      }, opts || {});
      const h = VG.el('h1', 'bf-slam');
      h.style.position = 'absolute';
      placeBox(h, { x: opts.x, y: opts.y, w: opts.w });
      h.style.fontSize = BF.r(opts.size);
      h.style.textAlign = opts.align;
      if (opts.serif) h.style.fontFamily = 'var(--bf-font-serif)';
      if (opts.color) h.style.color = opts.color;

      // Parse multi-word `*accent*` and `~accent2~` segments first, then split into word spans
      const segments = [];
      const rawStr = String(text || '').trim();
      const segRe = /\*([^*]+)\*|~([^~]+)~/g;
      let lastIdx = 0, m;
      while ((m = segRe.exec(rawStr)) !== null) {
        if (m.index > lastIdx) segments.push({ str: rawStr.slice(lastIdx, m.index), cls: '' });
        if (m[1] != null) segments.push({ str: m[1], cls: ' is-accent' });
        else if (m[2] != null) segments.push({ str: m[2], cls: ' is-accent2' });
        lastIdx = segRe.lastIndex;
      }
      if (lastIdx < rawStr.length) segments.push({ str: rawStr.slice(lastIdx), cls: '' });

      const spans = [];
      let wIdx = 0;
      segments.forEach((seg) => {
        seg.str.trim().split(/\s+/).filter(Boolean).forEach((word) => {
          const sp = VG.el('span', 'bf-slam-word' + seg.cls, VG.esc(word));
          h.appendChild(sp);
          spans.push({ sp, delay: wIdx * opts.stagger });
          wIdx++;
        });
      });
      parent.appendChild(h);
      return {
        el: h,
        update(T) {
          spans.forEach(({ sp, delay }) => {
            const s = BF.spring(T, opts.t0 + delay, { stiffness: 230, damping: 19 });
            const op = BF.at(T, opts.t0 + delay, 0.18);
            const sc = 1.32 - 0.32 * s;
            const dy = (1 - s) * 2.6;
            sp.style.opacity = op.toFixed(3);
            sp.style.transform = `translate3d(0, ${dy.toFixed(2)}rem, 0) scale(${sc.toFixed(4)})`;
          });
        },
      };
    },

    /** Editorial Masked Line Reveal (Apple / Vox style). */
    maskLines(parent, lines, opts) {
      opts = Object.assign({ x: 68, y: 250, w: 868, size: 54, gap: 10, t0: 0.1, stagger: 0.12, color: null, serif: false }, opts || {});
      const wrap = VG.el('div', 'bf-block');
      wrap.style.position = 'absolute';
      placeBox(wrap, { x: opts.x, y: opts.y, w: opts.w });
      const rows = (lines || []).map((txt, i) => {
        const mask = VG.el('div', 'bf-mask-row');
        if (i > 0) mask.style.marginTop = BF.r(opts.gap);
        const line = VG.el('span', 'bf-line');
        line.style.fontSize = BF.r(opts.size);
        if (opts.color) line.style.color = opts.color;
        if (opts.serif) line.style.fontFamily = 'var(--bf-font-serif)';
        // Support *highlight* marker span inside a line
        const html = VG.esc(txt).replace(/\*([^*]+)\*/g, '<span class="bf-hl">$1</span>');
        line.innerHTML = html;
        mask.appendChild(line);
        wrap.appendChild(mask);
        return { line, idx: i };
      });
      parent.appendChild(wrap);
      return {
        el: wrap,
        update(T) {
          rows.forEach(({ line, idx }) => {
            const p = BF.expoOut((T - (opts.t0 + idx * opts.stagger)) / 0.42);
            line.style.opacity = BF.clamp(p * 1.25).toFixed(3);
            line.style.transform = `translate3d(0, ${((1 - p) * 105).toFixed(1)}%, 0)`;
            line.querySelectorAll('.bf-hl').forEach((hl) => {
              const hp = BF.easeOut((T - (opts.t0 + idx * opts.stagger + 0.22)) / 0.36);
              hl.style.setProperty('--bf-hl-p', hp.toFixed(3));
            });
          });
        },
      };
    },

    /** Rolling Number Counter (pure function of T). */
    formatCounter(T, opts) {
      opts = Object.assign({ from: 0, to: 100, t0: 0, dur: 1.1, decimals: 0, prefix: '', suffix: '' }, opts || {});
      const p = BF.expoOut((T - opts.t0) / Math.max(0.05, opts.dur));
      const val = BF.lerp(opts.from, opts.to, p);
      return opts.prefix + VG.fmtNum(val, opts.decimals) + opts.suffix;
    },

    /* Motion-kit type helpers below (scramble / drum / flipstack / mark / drop) re-implement beat ideas described by
     * ghost-editor (github.com/kurbaitaev/ghost-editor, MIT) as pure functions of T for this engine. */

    /**
     * Decode / scramble lock-in: glyphs cycle then lock left→right; the line never reflows (real glyph keeps the width).
     * `F.type.scramble(el, 'Mở *khoá* AI', { x, y, w, size, t0, preroll, lockDur, rate, upper, shakeAt })` → `.update(T)`.
     */
    scramble(parent, text, opts) {
      opts = Object.assign({
        x: 68, y: 300, w: 868, size: 72, align: 'left', t0: 0, preroll: 0.35, lockDur: 0.7, rate: 18,
        upper: true, color: null, mono: false, glyphs: null, shakeAt: null, shakeAmp: 10,
      }, opts || {});
      const pool = (opts.glyphs || 'ABCDĐEGHIKLMNOPQRSTUVXYĂÂÊÔƠƯ0123456789#%&*+<>/=?').split('');
      const box = VG.el('div', 'bf-scramble');
      box.style.position = 'absolute';
      placeBox(box, { x: opts.x, y: opts.y, w: opts.w });
      box.style.fontSize = BF.r(opts.size);
      box.style.textAlign = opts.align;
      if (opts.color) box.style.color = opts.color;
      if (opts.mono) box.style.fontFamily = 'var(--bf-font-mono)';
      const chars = [];
      splitAccent(text).forEach((seg) => {
        seg.str.trim().split(/\s+/).filter(Boolean).forEach((word) => {
          const ws = VG.el('span', 'bf-scr-word' + seg.cls);
          Array.from(opts.upper ? word.toLocaleUpperCase('vi-VN') : word).forEach((ch) => {
            const cs = VG.el('span', 'bf-scr-ch');
            cs.textContent = ch;
            ws.appendChild(cs);
            chars.push(cs);
          });
          box.appendChild(ws);
          box.appendChild(document.createTextNode(' '));
        });
      });
      parent.appendChild(box);
      const n = Math.max(1, chars.length);
      return {
        el: box,
        update(T) {
          box.style.opacity = BF.at(T, opts.t0, 0.12).toFixed(3);
          const step = Math.floor(T * opts.rate);
          chars.forEach((cs, i) => {
            const lockT = opts.t0 + opts.preroll + (n > 1 ? i / (n - 1) : 1) * opts.lockDur;
            if (T >= lockT) {
              if (cs.classList.contains('is-scr')) { cs.classList.remove('is-scr'); cs.removeAttribute('data-g'); }
            } else {
              cs.classList.add('is-scr');
              cs.setAttribute('data-g', pool[((((i + 1) * 73856093) ^ ((step + 7) * 19349663)) >>> 0) % pool.length]);
            }
          });
          if (opts.shakeAt != null && T >= opts.shakeAt) {
            const amp = opts.shakeAmp * (1 - BF.at(T, opts.shakeAt, 0.35));
            box.style.transform = `translate3d(${BF.r(Math.sin(T * 95) * amp)}, ${BF.r(Math.cos(T * 71) * amp * 0.4)}, 0)`;
          } else {
            box.style.transform = '';
          }
        },
      };
    },

    /**
     * 3D word drum: words sit on a cylinder that turns to land each word on its time (`times[i]`, e.g. from `F.cueT`).
     * `F.type.drum(el, ['nhanh', 'rẻ', '*đẹp*'], { x, y, w, size, times, turn, lead })` → `.update(T)`.
     */
    drum(parent, items, opts) {
      opts = Object.assign({
        x: 68, y: 760, w: 868, size: 110, times: null, t0: 0, step: 0.6, turn: 0.38, slots: null,
        spacing: 1.25, align: 'center', color: null, activeColor: 'var(--bf-accent)', lead: null, leadSize: 54,
        falloff: 6,
      }, opts || {});
      items = (items || []).map(String);
      const N = Math.max(1, items.length);
      const times = (opts.times && opts.times.length === N) ? opts.times : items.map((_, i) => opts.t0 + i * opts.step);
      const slots = opts.slots || Math.max(8, 2 * N);
      const stepRad = (2 * Math.PI) / slots;
      const radius = (opts.size * opts.spacing) / (2 * Math.sin(stepRad / 2));
      const leadH = opts.lead ? opts.leadSize * 1.7 : 0;
      const cylTop = leadH + opts.size * 1.45;
      const wrap = VG.el('div', 'bf-drum');
      wrap.style.position = 'absolute';
      placeBox(wrap, { x: opts.x, y: opts.y, w: opts.w, h: cylTop + opts.size * 1.6 });
      wrap.style.fontSize = BF.r(opts.size);
      let leadEl = null;
      if (opts.lead) {
        leadEl = VG.el('div', 'bf-drum-lead', VG.esc(opts.lead));
        leadEl.style.fontSize = BF.r(opts.leadSize);
        leadEl.style.textAlign = opts.align;
        wrap.appendChild(leadEl);
      }
      const cyl = VG.el('div', 'bf-drum-cyl');
      cyl.style.top = BF.r(cylTop);
      wrap.appendChild(cyl);
      const els = items.map((txt) => {
        const it = VG.el('div', 'bf-drum-item');
        it.style.textAlign = opts.align;
        splitAccent(txt).forEach((seg) => it.appendChild(VG.el('span', seg.cls.trim(), VG.esc(seg.str))));
        if (opts.color) it.style.color = opts.color;
        cyl.appendChild(it);
        return it;
      });
      parent.appendChild(wrap);
      const rRem = BF.r(radius);
      return {
        el: wrap,
        times,
        update(T) {
          let f = -1;
          times.forEach((t) => { f += BF.snap((T - t) / opts.turn); });
          wrap.style.opacity = BF.at(T, times[0] - opts.turn, opts.turn).toFixed(3);
          if (leadEl) leadEl.style.opacity = BF.at(T, times[0] - opts.turn, 0.3).toFixed(3);
          els.forEach((it, i) => {
            const ang = -(i - f) * stepRad;
            const vis = Math.cos(ang);
            it.style.transform = `translate3d(0, -50%, 0) rotateX(${(ang * 180 / Math.PI).toFixed(2)}deg) translateZ(${rRem})`;
            it.style.opacity = (vis <= 0.05 ? 0 : Math.pow(vis, opts.falloff)).toFixed(3);
            it.style.color = Math.abs(i - f) < 0.5 ? opts.activeColor : (opts.color || '');
          });
          cyl.style.transform = `translateZ(-${rRem})`;
        },
      };
    },

    /**
     * Flip-stack: one card per word drops (top hinge) onto a messy pile on its time; earlier cards sink back & dim.
     * `F.type.flipstack(el, ['Ý tưởng', 'Kịch bản', '*Video*'], { x, y, w, size, times, card: { bg, ink, radius } })`.
     */
    flipstack(parent, items, opts) {
      opts = Object.assign({
        x: 68, y: 700, w: 868, size: 76, times: null, t0: 0, step: 0.55, offset: null,
        scaleStep: 0.06, dimStep: 0.22, mess: 3.2, lastAccent: true,
        card: {},
      }, opts || {});
      const card = Object.assign({ bg: 'var(--bf-surface-solid, #ffffff)', ink: 'var(--bf-ink, #111111)', radius: 30, pad: 46 }, opts.card || {});
      items = (items || []).map(String);
      const N = Math.max(1, items.length);
      const times = (opts.times && opts.times.length === N) ? opts.times : items.map((_, i) => opts.t0 + i * opts.step);
      const cardH = opts.size * 1.1 + card.pad * 1.1;
      const offset = opts.offset == null ? cardH * 0.62 : opts.offset;
      const wrap = VG.el('div', 'bf-flip');
      wrap.style.position = 'absolute';
      placeBox(wrap, { x: opts.x, y: opts.y, w: opts.w, h: cardH * 1.2 + offset * Math.min(4, N - 1) });
      wrap.style.fontSize = BF.r(opts.size);
      const cards = items.map((txt, i) => {
        const isAcc = opts.lastAccent && i === N - 1;
        const c = VG.el('div', 'bf-flip-card' + (isAcc ? ' is-acc-card' : ''));
        c.style.background = isAcc ? 'var(--bf-accent)' : card.bg;
        c.style.color = isAcc ? 'var(--bf-on-accent, #ffffff)' : card.ink;
        c.style.borderRadius = BF.r(card.radius);
        c.style.padding = `${BF.r(card.pad * 0.55)} ${BF.r(card.pad)}`;
        c.style.zIndex = String(10 + i);
        splitAccent(txt).forEach((seg) => c.appendChild(VG.el('span', seg.cls.trim(), VG.esc(seg.str))));
        const shade = VG.el('div', 'bf-flip-shade');
        c.appendChild(shade);
        wrap.appendChild(c);
        const rot = ((((i + 3) * 37) % 7) - 3) / 3 * opts.mess;
        return { c, shade, rot };
      });
      parent.appendChild(wrap);
      return {
        el: wrap,
        times,
        update(T) {
          cards.forEach(({ c, shade, rot }, i) => {
            const s = BF.spring(T, times[i], { stiffness: 210, damping: 17 });
            let depth = 0;
            for (let j = i + 1; j < N; j++) depth += BF.easeOut((T - times[j]) / 0.35);
            const flip = (1 - s) * -96;
            const dy = -depth * offset;
            const sc = 1 - depth * opts.scaleStep;
            c.style.opacity = BF.at(T, times[i] - 0.03, 0.08).toFixed(3);
            c.style.transform = `translate3d(-50%, ${BF.r(dy)}, 0) rotateX(${flip.toFixed(2)}deg) rotate(${(rot * s).toFixed(2)}deg) scale(${sc.toFixed(4)})`;
            shade.style.opacity = Math.min(0.65, depth * opts.dimStep).toFixed(3);
          });
        },
      };
    },

    /**
     * Headline with a hand-drawn brush mark on `*marked*` words: 'under' | 'marker' | 'strike' | 'box' | 'circle'.
     * Words rise from masks, then the mark draws on at `markAt` and "boils" (3 jittered variants) while held.
     * `F.type.mark(el, ['Video đẹp', 'không cần *phần mềm*'], { x, y, w, size, t0, style: 'under', markAt })`.
     */
    mark(parent, lines, opts) {
      opts = Object.assign({
        x: 68, y: 300, w: 868, size: 84, gap: 6, t0: 0, stagger: 0.07, style: 'under', markAt: null, markDur: 0.5,
        color: null, markColor: 'var(--bf-accent)', serif: false, weight: 900, boil: true, align: 'left',
      }, opts || {});
      const wrap = VG.el('div', 'bf-markhead');
      wrap.style.position = 'absolute';
      placeBox(wrap, { x: opts.x, y: opts.y, w: opts.w });
      wrap.style.fontSize = BF.r(opts.size);
      wrap.style.fontWeight = String(opts.weight);
      wrap.style.textAlign = opts.align;
      if (opts.color) wrap.style.color = opts.color;
      if (opts.serif) wrap.style.fontFamily = 'var(--bf-font-serif)';
      const words = [];
      const marks = [];
      (Array.isArray(lines) ? lines : [lines]).forEach((ln, li) => {
        const row = VG.el('div', 'bf-mark-row');
        if (li > 0) row.style.marginTop = BF.r(opts.gap);
        splitAccent(ln).forEach((seg) => {
          const marked = !!seg.cls;
          let holder = row;
          if (marked) {
            holder = VG.el('span', 'bf-mark-w is-' + opts.style);
            const svg = document.createElementNS(SVG_NS, 'svg');
            svg.setAttribute('class', 'bf-mark-svg');
            const path = document.createElementNS(SVG_NS, 'path');
            path.setAttribute('fill', 'none');
            path.setAttribute('stroke', opts.markColor);
            path.setAttribute('stroke-linecap', 'round');
            path.setAttribute('stroke-linejoin', 'round');
            path.setAttribute('pathLength', '1');
            path.setAttribute('stroke-dasharray', '1 1');
            path.setAttribute('stroke-dashoffset', '1');
            path.setAttribute('data-vg-bg', '1');
            svg.appendChild(path);
            holder.appendChild(svg);
            row.appendChild(holder);
            marks.push({ holder, svg, path, w: 0, h: 0, v: -1 });
          }
          const ws = seg.str.trim().split(/\s+/).filter(Boolean);
          ws.forEach((word, wi) => {
            const mask = VG.el('span', 'bf-mark-mask');
            const sp = VG.el('span', 'bf-mark-word', VG.esc(word));
            mask.appendChild(sp);
            holder.appendChild(mask);
            if (!marked || wi < ws.length - 1) holder.appendChild(document.createTextNode(' '));
            words.push(sp);
          });
          if (marked) row.appendChild(document.createTextNode(' '));
        });
        wrap.appendChild(row);
      });
      parent.appendChild(wrap);
      const markAt = opts.markAt == null ? opts.t0 + words.length * opts.stagger + 0.3 : opts.markAt;
      const gen = {
        under: (w, h, j) => ({ d: `M ${-0.02 * w} ${0.93 * h + j} C ${0.3 * w} ${0.86 * h - j}, ${0.66 * w} ${0.99 * h + j}, ${1.02 * w} ${0.9 * h}`, sw: 0.08 * h }),
        marker: (w, h, j) => ({ d: `M ${0.2 * h - 0.02 * w} ${0.64 * h + j} L ${w - 0.2 * h + 0.02 * w} ${0.6 * h - j}`, sw: 0.46 * h }),
        strike: (w, h, j) => ({ d: `M ${-0.04 * w} ${0.58 * h + j} L ${1.04 * w} ${0.5 * h - j}`, sw: 0.08 * h }),
        box: (w, h, j) => ({ d: `M ${-0.04 * w} ${0.06 * h} L ${1.03 * w} ${0.03 * h + j} L ${1.04 * w} ${0.98 * h} L ${-0.03 * w} ${1.0 * h - j} Z`, sw: 0.05 * h }),
        circle: (w, h, j) => ({ d: `M ${0.52 * w} ${-0.3 * h} C ${1.1 * w} ${-0.28 * h + j}, ${1.13 * w} ${1.24 * h}, ${0.5 * w} ${1.22 * h} C ${-0.11 * w} ${1.2 * h}, ${-0.12 * w} ${-0.2 * h - j}, ${0.62 * w} ${-0.34 * h}`, sw: 0.06 * h }),
      };
      const g = gen[opts.style] || gen.under;
      return {
        el: wrap,
        markAt,
        update(T) {
          words.forEach((sp, i) => {
            const p = BF.expoOut((T - (opts.t0 + i * opts.stagger)) / 0.45);
            sp.style.opacity = BF.clamp(p * 1.3).toFixed(3);
            sp.style.transform = `translate3d(0, ${((1 - p) * 105).toFixed(1)}%, 0)`;
          });
          const mp = BF.snap((T - markAt) / opts.markDur);
          const variant = opts.boil ? Math.floor(Math.max(0, T) * 8) % 3 : 0;
          marks.forEach((m) => {
            const w = m.holder.offsetWidth, h = m.holder.offsetHeight;
            if (w !== m.w || h !== m.h || variant !== m.v) {
              m.w = w; m.h = h; m.v = variant;
              m.svg.setAttribute('viewBox', `0 0 ${Math.max(1, w)} ${Math.max(1, h)}`);
              const out = g(w, h, (variant - 1) * h * 0.025);
              m.path.setAttribute('d', out.d);
              m.path.setAttribute('stroke-width', out.sw.toFixed(2));
            }
            m.path.setAttribute('stroke-dashoffset', (1 - mp).toFixed(4));
            m.path.setAttribute('opacity', mp <= 0.001 ? '0' : (opts.style === 'marker' ? '0.55' : '1'));
          });
        },
      };
    },

    /**
     * Spring-drop letters with squash & stretch (section titles, logo words, "PHẦN 2").
     * `F.type.drop(el, 'Loop', { x, y, w, size, t0, stagger, from: 'drop'|'rise', sub: 'Ghi chú quay về' })`.
     */
    drop(parent, text, opts) {
      opts = Object.assign({
        x: 68, y: 700, w: 868, size: 150, t0: 0, stagger: 0.045, from: 'drop', upper: false, color: null,
        align: 'center', tilt: 14, weight: 900, serif: false, sub: null, subSize: 46, subColor: null,
        stiffness: 260, damping: 14,
      }, opts || {});
      const wrap = VG.el('div', 'bf-drop');
      wrap.style.position = 'absolute';
      placeBox(wrap, { x: opts.x, y: opts.y, w: opts.w });
      wrap.style.textAlign = opts.align;
      const line = VG.el('div', 'bf-drop-line');
      line.style.fontSize = BF.r(opts.size);
      line.style.fontWeight = String(opts.weight);
      if (opts.color) line.style.color = opts.color;
      if (opts.serif) line.style.fontFamily = 'var(--bf-font-serif)';
      const letters = [];
      splitAccent(text).forEach((seg) => {
        seg.str.trim().split(/\s+/).filter(Boolean).forEach((word) => {
          const ws = VG.el('span', 'bf-drop-word' + seg.cls);
          Array.from(opts.upper ? word.toLocaleUpperCase('vi-VN') : word).forEach((ch) => {
            const ls = VG.el('span', 'bf-drop-ch');
            ls.textContent = ch;
            ws.appendChild(ls);
            letters.push(ls);
          });
          line.appendChild(ws);
          line.appendChild(document.createTextNode(' '));
        });
      });
      wrap.appendChild(line);
      let subEl = null;
      if (opts.sub) {
        subEl = VG.el('div', 'bf-drop-sub', VG.esc(opts.sub));
        subEl.style.fontSize = BF.r(opts.subSize);
        if (opts.subColor) subEl.style.color = opts.subColor;
        wrap.appendChild(subEl);
      }
      parent.appendChild(wrap);
      const dir = opts.from === 'rise' ? 1 : -1;
      const sp = { stiffness: opts.stiffness, damping: opts.damping };
      return {
        el: wrap,
        update(T) {
          letters.forEach((ls, i) => {
            const t = opts.t0 + i * opts.stagger;
            const s = VG.spring(T, Object.assign({ t0: t }, sp));
            const v = (s - VG.spring(T - 1 / 60, Object.assign({ t0: t }, sp))) * 60;
            const moving = s < 1 ? BF.clamp(Math.abs(v) * 0.03, 0, 0.3) : 0;
            const squash = s > 1 ? BF.clamp((s - 1) * 1.6, 0, 0.26) : 0;
            const sy = 1 + moving - squash;
            const sx = 1 / Math.max(0.6, sy);
            const rot = (1 - BF.clamp(s)) * opts.tilt * (i % 2 ? 1 : -1);
            ls.style.opacity = BF.at(T, t - 0.02, 0.1).toFixed(3);
            ls.style.transform = `translate3d(0, ${((1 - s) * dir * 1.6).toFixed(3)}em, 0) rotate(${rot.toFixed(2)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
          });
          if (subEl) {
            const sp2 = BF.expoOut((T - (opts.t0 + letters.length * opts.stagger + 0.25)) / 0.5);
            subEl.style.opacity = sp2.toFixed(3);
            subEl.style.transform = `translate3d(0, ${((1 - sp2) * 0.6).toFixed(3)}em, 0)`;
          }
        },
      };
    },
  };

  /** Split `*accent*` / `~accent2~` markup into [{ str, cls }] segments (shared by the kinetic type helpers). */
  function splitAccent(text) {
    const out = [];
    const raw = String(text == null ? '' : text).trim();
    const re = /\*([^*]+)\*|~([^~]+)~/g;
    let last = 0, m;
    while ((m = re.exec(raw)) !== null) {
      if (m.index > last) out.push({ str: raw.slice(last, m.index), cls: '' });
      out.push(m[1] != null ? { str: m[1], cls: ' is-accent' } : { str: m[2], cls: ' is-accent2' });
      last = re.lastIndex;
    }
    if (last < raw.length) out.push({ str: raw.slice(last), cls: '' });
    return out.filter((s) => s.str.trim());
  }

  /* ---------- Universal Digital & Product UI Mockup Kit (`BF.ui`) ---------- */
  BF.ui = {
    browser(parent, opts) {
      opts = Object.assign({ x: 68, y: 470, w: 868, h: 860, url: 'https://studio.ai/insight' }, opts || {});
      const box = VG.el('div', 'bf-browser');
      placeBox(box, opts);
      const bar = VG.el('div', 'bf-browser-bar');
      const dots = VG.el('div', 'bf-dots', '<span></span><span></span><span></span>');
      const url = VG.el('div', 'bf-url', VG.esc(opts.url));
      bar.appendChild(dots);
      bar.appendChild(url);
      const body = VG.el('div', 'bf-browser-body');
      box.appendChild(bar);
      box.appendChild(body);
      parent.appendChild(box);
      return { el: box, body, urlEl: url };
    },

    phone(parent, opts) {
      opts = Object.assign({ x: 180, y: 450, w: 660, h: 1020 }, opts || {});
      const box = VG.el('div', 'bf-phone');
      placeBox(box, opts);
      const screen = VG.el('div', 'bf-phone-screen');
      screen.appendChild(VG.el('div', 'bf-island'));
      box.appendChild(screen);
      parent.appendChild(box);
      return { el: box, screen };
    },

    searchBar(parent, opts) {
      opts = Object.assign({ x: 68, y: 500, w: 868, query: '', t0: 0.25, dur: 1.1 }, opts || {});
      const bar = VG.el('div', 'bf-search');
      placeBox(bar, { x: opts.x, y: opts.y, w: opts.w });
      const ico = VG.icon('search', { size: '3.6rem', stroke: 2.4 });
      ico.style.color = 'var(--bf-accent)';
      const txtWrap = VG.el('div', 'bf-search-text');
      const span = VG.el('span', '');
      const caret = VG.el('span', 'bf-caret');
      txtWrap.appendChild(span);
      txtWrap.appendChild(caret);
      bar.appendChild(ico);
      bar.appendChild(txtWrap);
      parent.appendChild(bar);
      const chars = Array.from(String(opts.query || ''));
      return {
        el: bar,
        update(T) {
          const p = BF.clamp((T - opts.t0) / Math.max(0.08, opts.dur));
          const n = Math.round(p * chars.length);
          span.textContent = chars.slice(0, n).join('');
          caret.style.opacity = p < 1 || Math.floor(T * 2.5) % 2 === 0 ? '1' : '0';
        },
      };
    },

    chat(parent, opts) {
      opts = Object.assign({ x: 68, y: 500, w: 850, messages: [] }, opts || {});
      const box = VG.el('div', 'bf-chat');
      placeBox(box, { x: opts.x, y: opts.y, w: opts.w });
      const items = (opts.messages || []).map((m) => {
        const wrap = VG.el('div', 'bf-bubble-wrap ' + (m.side === 'right' ? 'is-right' : 'is-left'));
        if (m.author) wrap.appendChild(VG.el('div', 'bf-bubble-author', VG.esc(m.author)));
        const bub = VG.el('div', 'bf-bubble', VG.esc(m.text));
        if (m.bg) bub.style.background = m.bg;
        if (m.color) bub.style.color = m.color;
        wrap.appendChild(bub);
        box.appendChild(wrap);
        return { wrap, t: m.t == null ? 0.2 : m.t };
      });
      parent.appendChild(box);
      return {
        el: box,
        update(T) {
          items.forEach(({ wrap, t }) => {
            if (T < t - 0.01) {
              wrap.style.opacity = '0';
              wrap.style.transform = 'translate3d(0, 2.4rem, 0) scale(0.92)';
              return;
            }
            const s = BF.spring(T, t, { stiffness: 220, damping: 18 });
            const op = BF.at(T, t, 0.16);
            wrap.style.opacity = op.toFixed(3);
            wrap.style.transform = `translate3d(0, ${((1 - s) * 2.4).toFixed(2)}rem, 0) scale(${(0.92 + 0.08 * s).toFixed(4)})`;
          });
        },
      };
    },

    codeWindow(parent, opts) {
      opts = Object.assign({ x: 68, y: 500, w: 868, title: 'terminal — zsh', lines: [], t0: 0.2, step: 0.25 }, opts || {});
      const win = VG.el('div', 'bf-code-win');
      placeBox(win, { x: opts.x, y: opts.y, w: opts.w });
      const bar = VG.el('div', 'bf-browser-bar');
      bar.appendChild(VG.el('div', 'bf-dots', '<span></span><span></span><span></span>'));
      bar.appendChild(VG.el('div', 'bf-url', VG.esc(opts.title)));
      const body = VG.el('div', 'bf-code-body');
      const rows = (opts.lines || []).map((ln, i) => {
        const row = VG.el('div', 'bf-code-line');
        row.appendChild(VG.el('span', 'bf-code-ln', String(i + 1)));
        const txt = VG.el('span', '', VG.esc(ln));
        if (/^\s*(#|\/\/)/.test(ln)) txt.style.color = '#64748b';
        else if (/^\s*(\$|❯|>)/.test(ln)) txt.style.color = '#38bdf8';
        else if (/✓|OK|DONE|PASS/.test(ln)) txt.style.color = '#34d399';
        row.appendChild(txt);
        body.appendChild(row);
        return { row, t: opts.t0 + i * opts.step };
      });
      win.appendChild(bar);
      win.appendChild(body);
      parent.appendChild(win);
      return {
        el: win,
        update(T) {
          rows.forEach(({ row, t }) => {
            const p = BF.at(T, t, 0.22);
            row.style.opacity = p.toFixed(3);
            row.style.transform = `translate3d(${((1 - p) * 1.6).toFixed(2)}rem, 0, 0)`;
          });
        },
      };
    },

    newsCard(parent, opts) {
      opts = Object.assign({
        x: 68, y: 500, w: 868, source: 'BÁO CÁO NGHIÊN CỨU', date: '2026',
        headline: '', excerpt: '', tHighlight: 0.6, rot: 0,
      }, opts || {});
      const card = VG.el('div', 'bf-news-card');
      placeBox(card, { x: opts.x, y: opts.y, w: opts.w });
      if (opts.rot) card.style.transform = `rotate(${opts.rot}deg)`;
      const meta = VG.el('div', 'bf-news-meta');
      meta.appendChild(VG.el('span', '', VG.esc(opts.source)));
      meta.appendChild(VG.el('span', '', VG.esc(opts.date)));
      const h = VG.el('h2', 'bf-news-headline');
      h.innerHTML = VG.esc(opts.headline).replace(/\*([^*]+)\*/g, '<span class="bf-hl" style="--bf-hl-color:rgba(250,204,21,0.65)">$1</span>');
      card.appendChild(meta);
      card.appendChild(h);
      if (opts.excerpt) {
        const ex = VG.el('p', 'bf-news-excerpt');
        ex.innerHTML = VG.esc(opts.excerpt).replace(/\*([^*]+)\*/g, '<span class="bf-hl" style="--bf-hl-color:rgba(250,204,21,0.55)">$1</span>');
        card.appendChild(ex);
      }
      parent.appendChild(card);
      return {
        el: card,
        update(T) {
          const hp = BF.easeOut((T - opts.tHighlight) / 0.45);
          card.querySelectorAll('.bf-hl').forEach((hl) => hl.style.setProperty('--bf-hl-p', hp.toFixed(3)));
        },
      };
    },

    metricCard(parent, opts) {
      opts = Object.assign({
        x: 68, y: 520, w: 418, label: 'CHỈ SỐ', value: '100%', delta: '', positive: true,
        accent: null, countOpts: null,
      }, opts || {});
      const card = VG.el('div', 'bf-metric');
      placeBox(card, { x: opts.x, y: opts.y, w: opts.w });
      const lbl = VG.el('div', 'bf-metric-lbl', VG.esc(opts.label));
      const val = VG.el('div', 'bf-metric-val', VG.esc(opts.value));
      if (opts.accent) val.style.color = opts.accent;
      card.appendChild(lbl);
      card.appendChild(val);
      let deltaEl = null;
      if (opts.delta) {
        deltaEl = VG.el('div', 'bf-metric-delta', VG.esc(opts.delta));
        deltaEl.style.background = opts.positive ? 'rgba(52, 211, 153, 0.18)' : 'rgba(244, 63, 94, 0.18)';
        deltaEl.style.color = opts.positive ? '#16a34a' : '#e11d48';
        card.appendChild(deltaEl);
      }
      parent.appendChild(card);
      return {
        el: card,
        valEl: val,
        deltaEl,
        update(T) {
          if (opts.countOpts) val.textContent = BF.type.formatCounter(T, opts.countOpts);
        },
      };
    },

    /** Animated Pointer Cursor with Click Ripple: keyframes = [{ t, x, y, click: true }]. */
    cursor(parent, keyframes) {
      const kf = (keyframes || []).slice().sort((a, b) => a.t - b.t);
      const wrap = VG.el('div', 'bf-cursor');
      const ripple = VG.el('div', 'bf-cursor-ripple');
      const svg = document.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('viewBox', '0 0 36 36');
      svg.style.cssText = 'width:100%;height:100%;filter:drop-shadow(0 0.6rem 1.2rem rgba(0,0,0,0.45));';
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', 'M5 3 L5 29 L12.5 22 L17.8 33 L22.2 31 L16.8 20 L27 20 Z');
      path.setAttribute('fill', '#ffffff');
      path.setAttribute('stroke', '#0f172a');
      path.setAttribute('stroke-width', '2.4');
      path.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(path);
      wrap.appendChild(ripple);
      wrap.appendChild(svg);
      parent.appendChild(wrap);

      const clicks = kf.filter((k) => k.click);
      return {
        el: wrap,
        update(T) {
          if (!kf.length || T < kf[0].t - 0.15) { wrap.style.display = 'none'; return; }
          wrap.style.display = 'block';
          let a = kf[0], b = kf[kf.length - 1], p = 0;
          if (T <= a.t) { b = a; p = 0; }
          else if (T >= b.t) { a = b; p = 1; }
          else {
            for (let i = 0; i < kf.length - 1; i++) {
              if (T >= kf[i].t && T <= kf[i + 1].t) {
                a = kf[i]; b = kf[i + 1];
                p = BF.ease((T - a.t) / Math.max(1e-5, b.t - a.t));
                break;
              }
            }
          }
          const x = BF.lerp(a.x, b.x, p);
          const y = BF.lerp(a.y, b.y, p);
          let press = 1;
          let ripOp = 0, ripSc = 0.4;
          for (const ck of clicks) {
            const dt = T - ck.t;
            if (dt >= 0 && dt < 0.42) {
              const u = dt / 0.42;
              press = 1 - 0.18 * Math.sin(Math.min(1, dt / 0.16) * Math.PI);
              ripOp = (1 - u) * 0.9;
              ripSc = 0.45 + u * 1.55;
            }
          }
          wrap.style.transform = `translate3d(${BF.r(x)}, ${BF.r(y)}, 0) scale(${press.toFixed(3)})`;
          ripple.style.opacity = ripOp.toFixed(3);
          ripple.style.transform = `scale(${ripSc.toFixed(3)})`;
        },
      };
    },
  };

  /* ---------- Mixed-Media Collage & Storytelling Kit (`BF.collage`) ---------- */
  BF.collage = {
    polaroid(parent, opts) {
      opts = Object.assign({ x: 110, y: 480, w: 780, h: 860, media: null, caption: '', rot: -2, tape: true, startOffset: 0 }, opts || {});
      const box = VG.el('div', 'bf-polaroid');
      placeBox(box, opts);
      box.style.transform = `rotate(${opts.rot}deg)`;
      if (opts.tape) box.appendChild(VG.el('div', 'bf-tape'));
      const frame = VG.el('div', 'bf-polaroid-frame');
      if (opts.media && opts.media.url) {
        const node = VG.mediaEl(opts.media);
        if (node && opts.media.kind === 'video') {
          node.dataset.start = String(opts.startOffset || 0);
        }
        if (node) frame.appendChild(node);
      } else if (opts.svgBuilder) {
        opts.svgBuilder(frame);
      }
      box.appendChild(frame);
      if (opts.caption) box.appendChild(VG.el('div', 'bf-polaroid-cap', VG.esc(opts.caption)));
      parent.appendChild(box);
      return { el: box, frame };
    },

    tornNote(parent, opts) {
      opts = Object.assign({ x: 76, y: 540, w: 840, title: '', body: '', bg: '#fef08a', color: '#111827', rot: -1.2 }, opts || {});
      const note = VG.el('div', 'bf-torn');
      placeBox(note, { x: opts.x, y: opts.y, w: opts.w });
      note.style.background = opts.bg;
      note.style.color = opts.color;
      note.style.transform = `rotate(${opts.rot}deg)`;
      if (opts.title) {
        const h = VG.el('div', 'bf-block', VG.esc(opts.title));
        h.style.cssText = 'font-size:3.5rem;font-weight:900;line-height:1.18;margin-bottom:2.1rem;';
        note.appendChild(h);
      }
      if (opts.body) {
        const p = VG.el('p', '', VG.esc(opts.body));
        p.style.cssText = 'font-size:2.65rem;font-weight:600;line-height:1.38;margin:0;opacity:0.9;';
        note.appendChild(p);
      }
      parent.appendChild(note);
      return note;
    },

    sticker(parent, opts) {
      opts = Object.assign({ x: 580, y: 420, text: 'MỚI!', bg: 'var(--bf-accent2)', color: '#111827', rot: 6, t0: 0.35 }, opts || {});
      const st = VG.el('div', 'bf-sticker', VG.esc(opts.text));
      placeBox(st, { x: opts.x, y: opts.y });
      st.style.background = opts.bg;
      st.style.color = opts.color;
      parent.appendChild(st);
      return {
        el: st,
        update(T) {
          if (T < opts.t0 - 0.01) { st.style.opacity = '0'; st.style.transform = 'scale(0.3)'; return; }
          const s = BF.spring(T, opts.t0, { stiffness: 260, damping: 15 });
          st.style.opacity = BF.at(T, opts.t0, 0.12).toFixed(3);
          st.style.transform = `rotate(${opts.rot}deg) scale(${s.toFixed(4)})`;
        },
      };
    },
  };

  /* ---------- Visual-First Lighting, Particles, 3D-Shaded SVG Studio & Actors (`BF.fx`, `BF.svgStage`, `BF.actors`, `BF.hud`) ---------- */
  BF.fx = {
    /** Dynamic Theatrical Spotlight + Vignette (`spot.set(x, y, r, color, alpha)` or `spot.keyframes(T, [...])`). */
    spotlight(parent, opts) {
      opts = Object.assign({ x: 540, y: 860, r: 460, color: '56, 189, 248', alpha: 0.22 }, opts || {});
      const el = VG.el('div', 'bf-spotlight');
      parent.appendChild(el);
      function render(x, y, r, rgb, a) {
        const xp = ((x / 1080) * 100).toFixed(1) + '%';
        const yp = ((y / 1920) * 100).toFixed(1) + '%';
        el.style.background =
          `radial-gradient(${BF.r(r)} ${BF.r(r)} at ${xp} ${yp}, rgba(${rgb}, ${a.toFixed(3)}) 0%, rgba(${rgb}, ${(a * 0.25).toFixed(3)}) 48%, rgba(3, 5, 11, 0.58) 100%)`;
      }
      render(opts.x, opts.y, opts.r, opts.color, opts.alpha);
      return {
        el,
        set: render,
        keyframes(T, kf) {
          if (!kf || !kf.length) return;
          let a = kf[0], b = kf[kf.length - 1], p = 0;
          if (T <= a.t) { b = a; p = 0; }
          else if (T >= b.t) { a = b; p = 1; }
          else {
            for (let i = 0; i < kf.length - 1; i++) {
              if (T >= kf[i].t && T <= kf[i + 1].t) {
                a = kf[i]; b = kf[i + 1];
                p = BF.ease((T - a.t) / Math.max(1e-5, b.t - a.t));
                break;
              }
            }
          }
          render(
            BF.lerp(a.x, b.x, p),
            BF.lerp(a.y, b.y, p),
            BF.lerp(a.r || 460, b.r || 460, p),
            p < 0.5 ? (a.color || opts.color) : (b.color || opts.color),
            BF.lerp(a.alpha == null ? opts.alpha : a.alpha, b.alpha == null ? opts.alpha : b.alpha, p)
          );
        },
      };
    },

    /** Deterministic `<canvas>` Particle & Energy Field (`orbit`, `embers`, `stream`, `burst`). */
    particles(parent, opts) {
      opts = Object.assign({ count: 34, zIndex: 4 }, opts || {});
      const seeds = Array.from({ length: opts.count }, (_, i) => ({
        a: (i * 2.399963) % (Math.PI * 2),
        r: 0.28 + ((i * 37) % 100) / 115,
        s: 2.8 + ((i * 19) % 7) * 0.9,
        ph: (i * 1.71) % 6.28,
        sp: 0.65 + ((i * 29) % 10) * 0.09,
      }));
      let state = { mode: 'orbit', cx: 540, cy: 840, radius: 220, speed: 1.2, chaos: 0.25, color: '#fb7185', alpha: 0.75, burstT: -10, x2: 540, y2: 500 };
      const layer = BF.canvasLayer(parent, (ctx, T, w, h) => {
        if (state.alpha <= 0.01) return;
        const sx = w / 1080, sy = h / 1920;
        ctx.save();
        ctx.fillStyle = state.color;
        ctx.shadowColor = state.color;
        ctx.shadowBlur = 14 * sx;

        seeds.forEach((sd, idx) => {
          let x = state.cx, y = state.cy, op = state.alpha;
          if (state.mode === 'orbit') {
            const ang = sd.a + T * state.speed * sd.sp * (idx % 2 ? 1 : -0.85);
            const jitter = state.chaos * 38 * Math.sin(T * 5.2 + sd.ph);
            const rad = state.radius * sd.r + jitter;
            x = state.cx + Math.cos(ang) * rad;
            y = state.cy + Math.sin(ang) * (rad * 0.86);
            op *= 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(T * 3 + sd.ph));
          } else if (state.mode === 'embers') {
            const u = ((T * state.speed * sd.sp * 0.45) + sd.r) % 1;
            x = state.cx + (sd.r - 0.6) * state.radius * 1.6 + Math.sin(T * 2.4 + sd.ph) * 22;
            y = state.cy - u * 340;
            op *= Math.sin(u * Math.PI);
          } else if (state.mode === 'stream') {
            const u = ((T * state.speed * 0.65 * sd.sp) + sd.r) % 1;
            const arc = Math.sin(u * Math.PI) * (idx % 2 ? 28 : -28) * state.chaos;
            x = BF.lerp(state.cx, state.x2, u) + arc;
            y = BF.lerp(state.cy, state.y2, u) + arc * 0.5;
            op *= Math.sin(u * Math.PI);
          } else if (state.mode === 'bokeh') {
            x = ((sd.r * 1080 + T * 22 * sd.sp + idx * 97) % 1160) - 40;
            y = ((sd.a * 310 + idx * 140 - T * 18 * sd.sp) % 2000 + 2000) % 2000 - 40;
            op *= 0.25 + 0.35 * Math.sin(T * 1.4 + sd.ph);
          } else if (state.mode === 'rain') {
            x = ((idx * 137 + sd.r * 980) % 1120) - 20;
            y = ((T * state.speed * 580 * sd.sp + idx * 210) % 2040) - 60;
            op *= 0.55;
          }
          ctx.globalAlpha = BF.clamp(op, 0, 1);
          ctx.beginPath();
          const radDraw = state.mode === 'bokeh' ? (sd.s * 3.8) * sx : sd.s * sx;
          ctx.arc(x * sx, y * sy, radDraw, 0, Math.PI * 2);
          ctx.fill();
        });

        // Optional radial shockwave + burst sparks at `burstT`
        const dtB = T - (state.burstT || -99);
        if (dtB >= 0 && dtB < 0.85) {
          const u = BF.expoOut(dtB / 0.85);
          ctx.globalAlpha = (1 - u) * 0.85;
          ctx.strokeStyle = state.burstColor || '#facc15';
          ctx.lineWidth = (6 * (1 - u) + 1.5) * sx;
          ctx.beginPath();
          ctx.arc(state.cx * sx, state.cy * sy, (45 + u * 290) * sx, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }, { zIndex: opts.zIndex });

      return {
        canvas: layer.canvas,
        update(T, next) {
          if (next) Object.assign(state, next);
          layer.render(T);
        },
      };
    },

    /**
     * Self-drawing SVG stroke (logo stings, diagrams, "one red line becomes the logo").
     * `F.fx.drawPath(st, { d, t0, dur, stroke, width, dot: { r, color }, fill, fillAt, fillDur })` → `.update(T)`.
     * Pure function of T: pathLength=1 + stroke-dashoffset 1→0; optional leading dot rides the pen tip;
     * optional `fill` fades in after the stroke closes (the shape "becomes" solid, never a fade/scale-in of the logo).
     */
    drawPath(target, opts) {
      opts = Object.assign({
        d: 'M 0 0', t0: 0, dur: 1.2, ease: 'snap', stroke: 'var(--bf-accent)', width: 10,
        linecap: 'round', linejoin: 'round', dot: null, fill: null, fillAt: null, fillDur: 0.35,
        reverse: false, parent: null, bg: true, glow: false, attrs: null,
      }, opts || {});
      const par = opts.parent || (target && target.svg) || target;
      const path = document.createElementNS(SVG_NS, 'path');
      const attrs = Object.assign({
        d: opts.d, fill: 'none', stroke: opts.stroke, 'stroke-width': opts.width,
        'stroke-linecap': opts.linecap, 'stroke-linejoin': opts.linejoin,
        pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1',
      }, opts.attrs || {});
      if (opts.bg) attrs['data-vg-bg'] = '1';
      if (opts.glow) attrs.filter = 'url(#bf-glow)';
      for (const k in attrs) path.setAttribute(k, attrs[k]);
      par.appendChild(path);
      let dot = null;
      if (opts.dot) {
        const dOpts = Object.assign({ r: opts.width * 1.15, color: opts.stroke }, opts.dot === true ? {} : opts.dot);
        dot = document.createElementNS(SVG_NS, 'circle');
        dot.setAttribute('r', dOpts.r);
        dot.setAttribute('fill', dOpts.color);
        dot.setAttribute('opacity', '0');
        if (opts.bg) dot.setAttribute('data-vg-bg', '1');
        par.appendChild(dot);
      }
      const easeFn = typeof opts.ease === 'function' ? opts.ease : (BF[opts.ease] || BF.snap);
      let total = null;
      function progress(T) { return easeFn((T - opts.t0) / Math.max(1e-4, opts.dur)); }
      return {
        el: path,
        dot,
        progress,
        update(T) {
          const p = progress(T);
          path.setAttribute('stroke-dashoffset', (opts.reverse ? -(1 - p) : (1 - p)).toFixed(4));
          path.setAttribute('opacity', p <= 0.001 ? '0' : '1');
          if (dot) {
            if (total == null) { try { total = path.getTotalLength(); } catch (e) { total = 0; } }
            const tipP = opts.reverse ? 1 - p : p;
            const showDot = (T >= opts.t0 - 0.25) && p < 0.999;
            if (total > 0 && showDot) {
              const pt = path.getPointAtLength(total * BF.clamp(tipP));
              dot.setAttribute('cx', pt.x.toFixed(2));
              dot.setAttribute('cy', pt.y.toFixed(2));
            }
            const appear = BF.at(T, opts.t0 - 0.25, 0.22);
            const vanish = 1 - BF.at(T, opts.t0 + opts.dur - 0.08, 0.12);
            dot.setAttribute('opacity', (showDot ? appear * vanish : 0).toFixed(3));
          }
          if (opts.fill) {
            const fp = opts.fillAt == null ? 0 : BF.at(T, opts.fillAt, opts.fillDur);
            path.setAttribute('fill', fp > 0.001 ? opts.fill : 'none');
            path.setAttribute('fill-opacity', fp.toFixed(3));
          }
        },
      };
    },
  };

  function ensureSharedSvgDefs() {
    if (document.getElementById('bf-shared-svg-defs')) return;
    const holder = document.createElementNS(SVG_NS, 'svg');
    holder.setAttribute('id', 'bf-shared-svg-defs');
    holder.setAttribute('aria-hidden', 'true');
    holder.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;';
    const defs = document.createElementNS(SVG_NS, 'defs');
    defs.innerHTML = `
      <radialGradient id="bf-sh-gold" cx="32%" cy="28%" r="72%">
        <stop offset="0%" stop-color="#fef08a"/><stop offset="48%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/>
      </radialGradient>
      <radialGradient id="bf-sh-crimson" cx="32%" cy="28%" r="72%">
        <stop offset="0%" stop-color="#fda4af"/><stop offset="46%" stop-color="#e11d48"/><stop offset="100%" stop-color="#881337"/>
      </radialGradient>
      <radialGradient id="bf-sh-cyan" cx="32%" cy="28%" r="72%">
        <stop offset="0%" stop-color="#bae6fd"/><stop offset="48%" stop-color="#0284c7"/><stop offset="100%" stop-color="#0c4a6e"/>
      </radialGradient>
      <radialGradient id="bf-sh-emerald" cx="32%" cy="28%" r="72%">
        <stop offset="0%" stop-color="#a7f3d0"/><stop offset="48%" stop-color="#10b981"/><stop offset="100%" stop-color="#065f46"/>
      </radialGradient>
      <radialGradient id="bf-sh-violet" cx="32%" cy="28%" r="72%">
        <stop offset="0%" stop-color="#ddd6fe"/><stop offset="48%" stop-color="#7c3aed"/><stop offset="100%" stop-color="#3b0764"/>
      </radialGradient>
      <linearGradient id="bf-sh-metal" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f1f5f9"/><stop offset="45%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#334155"/>
      </linearGradient>
      <linearGradient id="bf-sh-ceramic" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff"/><stop offset="68%" stop-color="#e2e8f0"/><stop offset="100%" stop-color="#94a3b8"/>
      </linearGradient>
      <linearGradient id="bf-sh-slate" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1e293b"/><stop offset="100%" stop-color="#090d16"/>
      </linearGradient>
      <filter id="bf-glow" x="-35%" y="-35%" width="170%" height="170%">
        <feGaussianBlur stdDeviation="12" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <filter id="bf-drop" x="-25%" y="-25%" width="150%" height="160%">
        <feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#000000" flood-opacity="0.52"/>
      </filter>
    `;
    holder.appendChild(defs);
    document.body.appendChild(holder);
  }

  /** Register any custom SVG gradient/shader on the fly (`BF.shader('peach', { type: 'radial', stops: ['#ffedd5', '#fb923c', '#9a3412'] })` -> `'url(#bf-sh-peach)'`). */
  BF.shader = function (name, opts) {
    ensureSharedSvgDefs();
    opts = Object.assign({ type: 'radial', stops: ['#ffffff', '#94a3b8', '#334155'], x1: '0', y1: '0', x2: '0', y2: '1' }, opts || {});
    const id = 'bf-sh-' + name;
    const holder = document.getElementById('bf-shared-svg-defs');
    const defs = holder && holder.querySelector('defs');
    if (defs && !document.getElementById(id)) {
      const g = document.createElementNS(SVG_NS, opts.type === 'linear' ? 'linearGradient' : 'radialGradient');
      g.setAttribute('id', id);
      if (opts.type === 'linear') {
        g.setAttribute('x1', opts.x1); g.setAttribute('y1', opts.y1); g.setAttribute('x2', opts.x2); g.setAttribute('y2', opts.y2);
      } else {
        g.setAttribute('cx', '32%'); g.setAttribute('cy', '28%'); g.setAttribute('r', '72%');
      }
      const arr = opts.stops;
      arr.forEach((col, i) => {
        const st = document.createElementNS(SVG_NS, 'stop');
        st.setAttribute('offset', Math.round((i / Math.max(1, arr.length - 1)) * 100) + '%');
        st.setAttribute('stop-color', col);
        g.appendChild(st);
      });
      defs.appendChild(g);
    }
    return `url(#${id})`;
  };

  /** Full-frame `1080x1920` 3D-Shaded SVG Stage preloaded with specular radial/linear materials & glow filters. */
  BF.svgStage = function (parent) {
    ensureSharedSvgDefs();
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 1080 1920');
    svg.setAttribute('class', 'bf-svg-stage');
    const defs = document.createElementNS(SVG_NS, 'defs');
    svg.appendChild(defs);
    parent.appendChild(svg);

    function el(tag, attrs, par) {
      const node = document.createElementNS(SVG_NS, tag);
      for (const k in attrs || {}) node.setAttribute(k, attrs[k]);
      (par || svg).appendChild(node);
      return node;
    }
    function group(par, attrs) { return el('g', attrs || {}, par || svg); }
    function label(par, x, y, text, o) {
      o = Object.assign({ size: 28, weight: 800, color: '#f8fafc', anchor: 'middle' }, o || {});
      const t = el('text', {
        x, y, fill: o.color, 'font-size': o.size, 'font-weight': o.weight,
        'text-anchor': o.anchor, 'font-family': 'Be Vietnam Pro, sans-serif',
      }, par || svg);
      t.textContent = text;
      return t;
    }
    return { svg, defs, el, group, label };
  };

  /* ---------- HUD Callouts & Bottom Punch Pill (`BF.hud` — Max 1–6 words!) ---------- */
  BF.hud = {
    punchPill(parent, opts) {
      opts = Object.assign({ y: 1410, color: '#facc15' }, opts || {});
      const wrap = VG.el('div', 'bf-punch-wrap');
      wrap.style.top = BF.r(opts.y);
      const pill = VG.el('div', 'bf-punch-pill', '');
      wrap.appendChild(pill);
      parent.appendChild(wrap);
      let lastText = null;
      return {
        wrap,
        pill,
        set(T, text, tPop, accent) {
          if (!text) { wrap.style.display = 'none'; return; }
          wrap.style.display = 'flex';
          if (text !== lastText) { pill.textContent = text; lastText = text; }
          const col = accent || opts.color;
          pill.style.borderColor = col;
          pill.style.color = col;
          const s = BF.spring(T, tPop == null ? 0 : tPop, { stiffness: 250, damping: 17 });
          const op = BF.at(T, tPop == null ? 0 : tPop, 0.16);
          pill.style.opacity = op.toFixed(3);
          pill.style.transform = `translate3d(0, ${((1 - s) * 2.2).toFixed(2)}rem, 0) scale(${(0.88 + 0.12 * s).toFixed(4)})`;
        },
      };
    },

    callout(st, opts) {
      opts = Object.assign({ x: 240, y: 520, tx: 420, ty: 700, text: 'NHÃN', color: '#facc15', w: 230 }, opts || {});
      const g = st.group(opts.parent);
      const line = st.el('line', {
        x1: opts.x, y1: opts.y + 26, x2: opts.tx, y2: opts.ty,
        stroke: opts.color, 'stroke-width': 3.5, 'stroke-dasharray': '7 6', opacity: 0.8,
      }, g);
      const dot = st.el('circle', { cx: opts.tx, cy: opts.ty, r: 8, fill: opts.color }, g);
      const badgeG = st.group(g);
      st.el('rect', {
        x: opts.x - opts.w / 2, y: opts.y - 26, width: opts.w, height: 52, rx: 26,
        fill: '#0f172a', stroke: opts.color, 'stroke-width': 2.8, 'data-vg-bg': '1',
      }, badgeG);
      const lbl = st.label(badgeG, opts.x, opts.y + 9, opts.text, { size: 24, weight: 800, color: opts.color });
      return {
        g, line, dot, lbl,
        update(op) { g.setAttribute('opacity', BF.clamp(op).toFixed(3)); },
      };
    },
  };

  /* ---------- Composable 3D-Shaded Visual Actors (`BF.actors` — Zero Wall-of-Text!) ---------- */
  BF.actors = {
    /** Full-bleed or Split-bleed Photo / B-Roll Video Backdrop with Ken Burns & Readable Scrim (for Cinema/News/Travel/Product styles). */
    backdropMedia(parent, opts) {
      opts = Object.assign({
        x: 0, y: 0, w: 1080, h: 1920, media: null, startOffset: 0,
        zoomFrom: 1.0, zoomTo: 1.12, filter: 'none',
        scrim: 'linear-gradient(to bottom, rgba(0,0,0,0.52) 0%, rgba(0,0,0,0.18) 45%, rgba(0,0,0,0.72) 100%)',
      }, opts || {});
      const wrap = VG.el('div', '');
      placeBox(wrap, opts);
      wrap.style.position = 'absolute';
      wrap.style.overflow = 'hidden';
      let node = null;
      if (opts.media && opts.media.url) {
        node = VG.mediaEl(opts.media);
        if (node) {
          if (opts.media.kind === 'video') node.dataset.start = String(opts.startOffset || 0);
          node.style.cssText = `width:100%;height:100%;object-fit:cover;filter:${opts.filter};will-change:transform;`;
          wrap.appendChild(node);
        }
      }
      if (opts.scrim) {
        const sc = VG.el('div', '');
        sc.style.cssText = `position:absolute;inset:0;pointer-events:none;background:${opts.scrim};`;
        wrap.appendChild(sc);
      }
      parent.appendChild(wrap);
      return {
        el: wrap,
        mediaNode: node,
        update(T, t0, dur) {
          if (!node) return;
          const p = BF.clamp((T - (t0 || 0)) / Math.max(0.5, dur || 6));
          node.style.transform = `scale(${BF.lerp(opts.zoomFrom, opts.zoomTo, p).toFixed(4)})`;
        },
      };
    },

    /** Floating 3D-tilted Hero Frame for real photos, AI images, or B-roll `<video>`. */
    heroMedia(parent, opts) {
      opts = Object.assign({ x: 90, y: 420, w: 840, h: 880, media: null, badge: '', startOffset: 0 }, opts || {});
      const box = VG.el('div', 'bf-hero-frame');
      placeBox(box, opts);
      let node = null;
      if (opts.media && opts.media.url) {
        node = VG.mediaEl(opts.media);
        if (node && opts.media.kind === 'video') node.dataset.start = String(opts.startOffset || 0);
        if (node) box.appendChild(node);
      }
      if (opts.badge) box.appendChild(VG.el('div', 'bf-hero-badge', VG.esc(opts.badge)));
      parent.appendChild(box);
      return {
        el: box,
        mediaNode: node,
        update(T, t0) {
          const p = BF.expoOut((T - (t0 || 0)) / 0.55);
          const drift = 1 + 0.045 * Math.sin(T * 0.55);
          box.style.opacity = BF.clamp(p * 1.2).toFixed(3);
          box.style.transform = `translate3d(0, ${((1 - p) * 4).toFixed(2)}rem, 0) scale(${(0.92 + 0.08 * p).toFixed(4)})`;
          if (node) node.style.transform = `scale(${drift.toFixed(4)})`;
        },
      };
    },

    /** Shaded 3D Sphere / Orb with Specular Glint + Optional 1–2 char Glyph (`✓`, `?`, `⚡`). */
    orb3D(st, opts) {
      opts = Object.assign({ x: 540, y: 860, r: 58, shader: 'crimson', glyph: '' }, opts || {});
      const g = st.group(opts.parent, { filter: 'url(#bf-drop)' });
      const halo = st.el('circle', { cx: 0, cy: 0, r: opts.r * 1.38, fill: opts.halo || 'rgba(244,63,94,0.22)', 'data-vg-bg': '1' }, g);
      const ball = st.el('circle', { cx: 0, cy: 0, r: opts.r, fill: `url(#bf-sh-${opts.shader})`, 'data-vg-bg': '1' }, g);
      const glintG = st.group(g);
      st.el('ellipse', { cx: -opts.r * 0.28, cy: -opts.r * 0.32, rx: opts.r * 0.28, ry: opts.r * 0.16, fill: 'rgba(255,255,255,0.42)', transform: 'rotate(-28)', 'data-vg-bg': '1' }, glintG);
      const gl = opts.glyph ? st.label(g, 0, opts.r * 0.26, opts.glyph, { size: Math.round(opts.r * 0.72), weight: 900, color: '#ffffff' }) : null;
      g.setAttribute('transform', `translate(${opts.x} ${opts.y})`);
      return {
        g, halo, ball, gl,
        setPos(x, y, sc = 1, op = 1) {
          g.setAttribute('opacity', BF.clamp(op).toFixed(3));
          g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(3)})`);
        },
      };
    },

    /** Stylized Human Head Silhouette + Glowing Neural Core + Spinning Open/Closed Thought Loop! */
    mindHead(st, opts) {
      opts = Object.assign({ x: 500, y: 890, scale: 1.0 }, opts || {});
      const root = st.group(opts.parent, { transform: `translate(${opts.x} ${opts.y}) scale(${opts.scale})`, filter: 'url(#bf-drop)' });
      const aura = st.el('circle', { cx: 0, cy: -45, r: 235, fill: 'rgba(225, 29, 72, 0.20)', 'data-vg-bg': '1' }, root);
      // Clean stylized head-and-neck silhouette
      st.el('path', {
        d: 'M -95 230 L -95 135 C -155 95 -182 15 -176 -68 C -170 -185 -82 -260 28 -256 C 132 -252 194 -180 196 -82 L 228 -22 C 234 -10 226 4 210 6 L 188 10 L 184 72 C 181 116 150 138 106 140 L 72 140 L 72 230 Z',
        fill: 'url(#bf-sh-slate)', stroke: '#475569', 'stroke-width': 5, 'data-vg-bg': '1',
      }, root);
      // Inner brain chamber glow
      const core = st.el('ellipse', { cx: 4, cy: -86, rx: 118, ry: 96, fill: 'rgba(244, 63, 94, 0.24)', 'data-vg-bg': '1' }, root);
      // Spinning Open Loop Ring inside head (closes into full emerald circle when resolved!)
      const loopG = st.group(root, { transform: 'translate(4 -86)' });
      const ring = st.el('circle', {
        cx: 0, cy: 0, r: 74, fill: 'none', stroke: '#fb7185', 'stroke-width': 15,
        'stroke-linecap': 'round', 'stroke-dasharray': '360 120', filter: 'url(#bf-glow)', 'data-vg-bg': '1',
      }, loopG);
      const centerIcon = st.label(loopG, 0, 16, '!', { size: 54, weight: 900, color: '#fda4af' });

      return {
        root, aura, core, ring, centerIcon,
        update(T, stOpts) {
          stOpts = Object.assign({ overload: 1, closed: 0, spinSpeed: 220 }, stOpts || {});
          const cl = BF.clamp(stOpts.closed);
          const ang = (T * stOpts.spinSpeed * (1 - cl * 0.85)) % 360;
          const circum = 2 * Math.PI * 74; // ~465
          const dash = BF.lerp(345, circum + 5, cl);
          ring.setAttribute('stroke-dasharray', `${dash.toFixed(1)} ${circum.toFixed(1)}`);
          ring.setAttribute('transform', `rotate(${ang.toFixed(1)})`);
          const strokeCol = cl > 0.5 ? '#34d399' : '#fb7185';
          ring.setAttribute('stroke', strokeCol);
          aura.setAttribute('fill', cl > 0.5 ? 'rgba(16, 185, 129, 0.22)' : `rgba(225, 29, 72, ${(0.14 + 0.14 * Math.sin(T * 6) * stOpts.overload).toFixed(3)})`);
          core.setAttribute('fill', cl > 0.5 ? 'rgba(16, 185, 129, 0.24)' : 'rgba(244, 63, 94, 0.26)');
          centerIcon.textContent = cl > 0.65 ? '✓' : '!';
          centerIcon.setAttribute('fill', cl > 0.65 ? '#6ee7b7' : '#fecdd3');
        },
      };
    },

    /** Shaded 3D Clock Dial with Sweeping Hands & Midnight Shake. */
    clock3D(st, opts) {
      opts = Object.assign({ x: 805, y: 560, r: 92 }, opts || {});
      const g = st.group(opts.parent, { filter: 'url(#bf-drop)' });
      st.el('circle', { cx: 0, cy: 0, r: opts.r + 10, fill: 'url(#bf-sh-metal)', 'data-vg-bg': '1' }, g);
      st.el('circle', { cx: 0, cy: 0, r: opts.r - 4, fill: '#0b1120', stroke: '#334155', 'stroke-width': 3, 'data-vg-bg': '1' }, g);
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        const r1 = opts.r - 18, r2 = opts.r - 8;
        st.el('line', {
          x1: Math.cos(a) * r1, y1: Math.sin(a) * r1, x2: Math.cos(a) * r2, y2: Math.sin(a) * r2,
          stroke: i % 3 === 0 ? '#facc15' : '#64748b', 'stroke-width': i % 3 === 0 ? 4 : 2.2, 'data-vg-bg': '1',
        }, g);
      }
      const hHand = st.el('line', { x1: 0, y1: 0, x2: 0, y2: -opts.r * 0.48, stroke: '#f8fafc', 'stroke-width': 7, 'stroke-linecap': 'round', 'data-vg-bg': '1' }, g);
      const mHand = st.el('line', { x1: 0, y1: 0, x2: 0, y2: -opts.r * 0.72, stroke: '#fb7185', 'stroke-width': 5, 'stroke-linecap': 'round', 'data-vg-bg': '1' }, g);
      st.el('circle', { cx: 0, cy: 0, r: 8, fill: '#facc15', 'data-vg-bg': '1' }, g);
      return {
        g,
        update(T, hours = 2.0, shake = 0) {
          const hAng = (hours % 12) * 30;
          const mAng = (hours * 360) % 360;
          hHand.setAttribute('transform', `rotate(${hAng.toFixed(1)})`);
          mHand.setAttribute('transform', `rotate(${mAng.toFixed(1)})`);
          const rot = shake ? Math.sin(T * 36) * 4.5 * shake : 0;
          g.setAttribute('transform', `translate(${opts.x} ${opts.y}) rotate(${rot.toFixed(2)})`);
        },
      };
    },

    /** Giant Glowing Circular Ring Gauge (`0..100%`) with Magnetic Open-Gap Pulse! */
    ringGauge(st, opts) {
      opts = Object.assign({ x: 500, y: 890, r: 215, color: '#facc15', track: '#1e293b', sub: 'CHƯA XONG' }, opts || {});
      const g = st.group(opts.parent, { transform: `translate(${opts.x} ${opts.y})`, filter: 'url(#bf-drop)' });
      const circum = 2 * Math.PI * opts.r;
      st.el('circle', { cx: 0, cy: 0, r: opts.r + 32, fill: 'rgba(15, 23, 42, 0.85)', stroke: 'rgba(148,163,184,0.18)', 'stroke-width': 2, 'data-vg-bg': '1' }, g);
      st.el('circle', { cx: 0, cy: 0, r: opts.r, fill: 'none', stroke: opts.track, 'stroke-width': 34, 'data-vg-bg': '1' }, g);
      const arc = st.el('circle', {
        cx: 0, cy: 0, r: opts.r, fill: 'none', stroke: opts.color, 'stroke-width': 34,
        'stroke-linecap': 'round', transform: 'rotate(-90)',
        'stroke-dasharray': `0 ${circum.toFixed(1)}`, filter: 'url(#bf-glow)', 'data-vg-bg': '1',
      }, g);
      // Pulsing missing-gap warning arc
      const gapArc = st.el('circle', {
        cx: 0, cy: 0, r: opts.r, fill: 'none', stroke: '#fb7185', 'stroke-width': 14,
        'stroke-dasharray': '18 14', transform: 'rotate(-90)', opacity: 0, 'data-vg-bg': '1',
      }, g);
      const valTxt = st.label(g, 0, 18, '0%', { size: 96, weight: 900, color: '#f8fafc' });
      const subTxt = st.label(g, 0, 78, opts.sub, { size: 28, weight: 800, color: '#94a3b8' });
      return {
        g, valTxt, subTxt,
        update(T, pct, showGap) {
          const p = BF.clamp(pct / 100, 0, 1);
          arc.setAttribute('stroke-dasharray', `${(circum * p).toFixed(1)} ${circum.toFixed(1)}`);
          valTxt.textContent = Math.round(pct) + '%';
          if (showGap && p < 0.99) {
            const gapLen = circum * (1 - p - 0.03);
            gapArc.setAttribute('stroke-dasharray', `${Math.max(0, gapLen).toFixed(1)} ${circum.toFixed(1)}`);
            gapArc.setAttribute('stroke-dashoffset', (-circum * (p + 0.015)).toFixed(1));
            gapArc.setAttribute('opacity', (0.45 + 0.45 * Math.sin(T * 8)).toFixed(3));
          } else {
            gapArc.setAttribute('opacity', '0');
          }
        },
      };
    },

    /** Twin 3D-Shaded Glowing Pillars (`BaiLearn` / `Vox` visual comparison — zero clutter!). */
    pillarPair(st, opts) {
      opts = Object.assign({
        x: 500, y: 1210, maxH: 490, w: 175, gap: 110,
        left: { label: 'ĐÃ TRẢ', val: '1.0×', ratio: 0.44, shader: 'metal', color: '#94a3b8' },
        right: { label: 'CHƯA TRẢ', val: '≈ 2.0×', ratio: 0.92, shader: 'crimson', color: '#facc15' },
      }, opts || {});
      const g = st.group(opts.parent, { filter: 'url(#bf-drop)' });
      st.el('line', { x1: opts.x - 320, y1: opts.y, x2: opts.x + 320, y2: opts.y, stroke: '#334155', 'stroke-width': 5, 'stroke-linecap': 'round', 'data-vg-bg': '1' }, g);

      function mkCol(cx, spec) {
        const cg = st.group(g);
        const bar = st.el('rect', { x: cx - opts.w / 2, y: opts.y, width: opts.w, height: 0, rx: 22, fill: `url(#bf-sh-${spec.shader})`, 'data-vg-bg': '1' }, cg);
        const val = st.label(cg, cx, opts.y - 28, spec.val, { size: 46, weight: 900, color: spec.color });
        const lbl = st.label(cg, cx, opts.y + 52, spec.label, { size: 28, weight: 800, color: '#cbd5e1' });
        return { bar, val, lbl, spec, cx };
      }
      const cL = mkCol(opts.x - opts.w / 2 - opts.gap / 2, opts.left);
      const cR = mkCol(opts.x + opts.w / 2 + opts.gap / 2, opts.right);

      return {
        g,
        update(p) {
          p = BF.clamp(p);
          [cL, cR].forEach((c) => {
            const h = Math.max(8, opts.maxH * c.spec.ratio * p);
            c.bar.setAttribute('y', (opts.y - h).toFixed(1));
            c.bar.setAttribute('height', h.toFixed(1));
            c.val.setAttribute('y', (opts.y - h - 26).toFixed(1));
            c.val.setAttribute('opacity', BF.clamp(p * 1.4).toFixed(3));
          });
        },
      };
    },

    /** Shaded Notepad (visual skeleton bars, NO text paragraphs!) + Animated Pen Drawing Emerald Checkmark! */
    penPad(st, opts) {
      opts = Object.assign({ x: 500, y: 1090 }, opts || {});
      const g = st.group(opts.parent, { transform: `translate(${opts.x} ${opts.y})`, filter: 'url(#bf-drop)' });
      // Warm tactile card
      st.el('rect', { x: -250, y: -135, width: 500, height: 250, rx: 28, fill: '#fef9c3', stroke: '#facc15', 'stroke-width': 4, 'data-vg-bg': '1' }, g);
      st.el('rect', { x: -250, y: -135, width: 500, height: 42, rx: 24, fill: '#fde047', 'data-vg-bg': '1' }, g);
      // Checkbox + visual ink bar (represents "1 line written" visually without forcing viewer to read sentences!)
      st.el('rect', { x: -205, y: -42, width: 68, height: 68, rx: 16, fill: '#ffffff', stroke: '#0f172a', 'stroke-width': 5, 'data-vg-bg': '1' }, g);
      const inkLine = st.el('rect', { x: -110, y: -22, width: 0, height: 26, rx: 13, fill: '#1e293b', 'data-vg-bg': '1' }, g);
      const subBar = st.el('rect', { x: -110, y: 20, width: 0, height: 14, rx: 7, fill: '#94a3b8', 'data-vg-bg': '1' }, g);
      const check = st.el('path', {
        d: 'M -190 -8 L -172 12 L -146 -26', fill: 'none', stroke: '#16a34a',
        'stroke-width': 11, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
        'stroke-dasharray': '90', 'stroke-dashoffset': '90', 'data-vg-bg': '1',
      }, g);
      // Stylized Fountain Pen gliding across
      const pen = st.group(g);
      st.el('path', { d: 'M 0 0 L 22 -14 L 118 -110 L 96 -132 L 0 -36 Z', fill: 'url(#bf-sh-slate)', stroke: '#facc15', 'stroke-width': 3, 'data-vg-bg': '1' }, pen);
      st.el('path', { d: 'M 0 0 L 14 -28 L 28 -14 Z', fill: 'url(#bf-sh-gold)', 'data-vg-bg': '1' }, pen);

      return {
        g,
        update(writeP, checkP) {
          const wp = BF.clamp(writeP);
          const cp = BF.clamp(checkP);
          inkLine.setAttribute('width', (310 * wp).toFixed(1));
          subBar.setAttribute('width', (195 * BF.clamp((wp - 0.35) / 0.65)).toFixed(1));
          check.setAttribute('stroke-dashoffset', (90 * (1 - cp)).toFixed(1));
          if (wp <= 0.01) {
            pen.setAttribute('opacity', '0');
          } else if (cp < 0.98) {
            pen.setAttribute('opacity', '1');
            const px = cp > 0.02 ? BF.lerp(-190, -146, cp) : BF.lerp(-110, 200, wp);
            const py = cp > 0.02 ? BF.lerp(-8, -26, cp) : -12 + Math.sin(wp * 18) * 4;
            pen.setAttribute('transform', `translate(${px.toFixed(1)} ${py.toFixed(1)})`);
          } else {
            pen.setAttribute('opacity', (1 - BF.clamp((cp - 0.98) * 50)).toFixed(3));
          }
        },
      };
    },
  };

  /* ---------- Registration & Visual-First Auto-Director Fallback ---------- */
  let registeredSpec = null;
  BF.film = function (spec) {
    registeredSpec = spec;
  };

  function trimWords(str, maxW) {
    const ws = String(str || '').trim().split(/\s+/).filter(Boolean);
    return ws.length <= maxW ? ws.join(' ') : ws.slice(0, maxW).join(' ') + '…';
  }

  /** Automatic Visual-First Director when no custom `projects/<slug>/film.js` is present. */
  BF.autoDirect = function () {
    const S = VG.scene, D = S.data || {}, kind = S.kind || 'points';
    const stg = BF.stage({ theme: (VG.project.brand && VG.project.brand.theme) || 'midnight-stage' });
    const spot = BF.fx.spotlight(stg.root);
    const world = BF.world3D(stg.root);
    const main = world.plane({ x: 0, y: 0, w: 1080, h: 1920, z: 0 }).el;

    const kickerTxt = trimWords(D.kicker || D.label || (VG.project.brand && VG.project.brand.kicker) || String(kind).toUpperCase(), 4);
    BF.type.kicker(main, kickerTxt, { x: 68, y: 156 });

    const rawHead = D.title || D.headline || D.question || VG.project.title;
    const headText = trimWords(rawHead, 8);
    const updaters = [];
    if (headText) {
      const slam = BF.type.slam(main, headText, { x: 68, y: 236, w: 840, size: 56, t0: 0.05 });
      updaters.push((t) => slam.update(t));
    }

    const st = BF.svgStage(main);
    const punch = BF.hud.punchPill(main);
    const punchLabel = trimWords(D.takeaway || D.cta || D.sub || D.verdict || '', 6);

    if (VG.media && (kind === 'image' || VG.video || kind === 'website')) {
      const hm = BF.actors.heroMedia(main, {
        x: 78, y: 450, w: 840, h: 880,
        media: VG.media, badge: trimWords(D.caption || VG.media.caption || kind, 3), startOffset: 0,
      });
      updaters.push((t) => hm.update(t, 0.05));
    } else if (kind === 'gallery' && VG.gallery && VG.gallery.length) {
      VG.gallery.slice(0, 3).forEach((g, idx) => {
        BF.collage.polaroid(main, {
          x: 78 + idx * 48, y: 470 + idx * 95, w: 720, h: 640,
          media: g, caption: trimWords((g && g.caption) || '', 4), rot: (idx - 1) * 2.5, tape: idx === 0,
        });
      });
    } else if (kind === 'chart' && Array.isArray(D.series) && D.series.length) {
      const chartBox = VG.el('div', '');
      placeBox(chartBox, { x: 68, y: 520, w: 840, h: 640 });
      chartBox.style.position = 'absolute';
      VG.lineChart(chartBox, { labels: D.labels || [], series: D.series, unit: D.unit || '', w: 840, h: 540 });
      main.appendChild(chartBox);
    } else if (kind === 'map') {
      const mapBox = VG.el('div', '');
      placeBox(mapBox, { x: 68, y: 500, w: 840, h: 740 });
      mapBox.style.position = 'absolute';
      if (window.WORLD_PATHS) VG.map(mapBox, D);
      main.appendChild(mapBox);
    } else if (kind === 'stat' || kind === 'score') {
      const numMatch = /([\d.,]+)/.exec(String(D.value || D.score || '85'));
      const target = numMatch ? Math.min(100, parseFloat(numMatch[1].replace(',', '.'))) : 85;
      const rg = BF.actors.ringGauge(st, { x: 500, y: 890, r: 210, sub: trimWords(D.unit || D.scale || 'TRỌNG TÂM', 3) });
      updaters.push((t) => rg.update(t, target * BF.expoOut((t - 0.15) / 1.0), false));
    } else {
      const cols = BF.actors.pillarPair(st, {
        x: 500, y: 1180,
        left: { label: 'TRƯỚC', val: '1×', ratio: 0.42, shader: 'metal', color: '#94a3b8' },
        right: { label: 'TIÊU ĐIỂM', val: '2×', ratio: 0.90, shader: 'gold', color: '#facc15' },
      });
      updaters.push((t) => cols.update(BF.expoOut((t - 0.15) / 0.95)));
    }

    VG.addSeek((t) => {
      const GT = BF.T0 + t;
      stg.updateChrome(GT);
      updaters.forEach((fn) => fn(t));
      if (punchLabel) punch.set(t, punchLabel, 0.35);
      spot.set(500 + Math.sin(t * 1.1) * 40, 880, 500, '56, 189, 248', 0.22);
      world.camera(t, [
        { t: 0, x: 0, y: 0, z: 0, scale: 0.985 },
        { t: Math.max(0.8, VG.duration * 0.5), x: 0, y: -8, z: 24, scale: 1.02 },
      ]);
    });
  };

  BF.boot = function () {
    if (!registeredSpec) {
      BF.autoDirect();
      return;
    }
    const stg = BF.stage(registeredSpec.stage || { theme: registeredSpec.theme || 'midnight-stage' });
    const state = registeredSpec.build ? (registeredSpec.build(BF, stg) || {}) : {};
    VG.addSeek((t) => {
      const GT = BF.T0 + t;
      stg.updateChrome(GT);
      if (registeredSpec.frame) registeredSpec.frame(BF, state, GT, t, stg);
    });
  };
})();
