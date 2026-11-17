/* Vì sao? #02 — why a basic (lever-switch) rice cooker flips to "Ủ" by itself.
 * One cross-section of the cooker persists through the video. The hook shows the click first, then the
 * story rewinds ("TUA LẠI") and replays cooking: heat-up → boiling plateau at ~100 °C → zoom on the
 * magnet/ferrite thermostat → water gone, temperature rises past the Curie point → click to warm.
 * Illustration only: shapes, water level and temperature curve are schematic, not measurements.
 */
EK.visual({
  build(K) {
    const C = K.C, defs = K.defs;
    const lin = (id, stops, x2 = 1, y2 = 0) => { const g = K.s('linearGradient', { id, x1: 0, y1: 0, x2, y2 }, defs); stops.forEach(([o, c, op]) => K.s('stop', { offset: o, 'stop-color': c, 'stop-opacity': op == null ? 1 : op }, g)); };
    lin('shell', [['0%', '#e9dfca'], ['45%', '#fbf5e9'], ['100%', '#dcd0b6']]);
    lin('pot', [['0%', '#7f8d98'], ['40%', '#c9d3da'], ['70%', '#a9b6bf'], ['100%', '#76848f']]);
    lin('water', [['0%', '#7cc4f2', .85], ['100%', '#2f7fc6', .9]], 0, 1);
    lin('heat', [['0%', '#ffb347'], ['100%', '#ff4f2e']], 0, 1);
    const clip = K.s('clipPath', { id: 'win' }, defs); K.s('rect', { x: 40, y: 585, width: 1000, height: 610, rx: 34 }, clip);
    const win = K.g(null, { 'clip-path': 'url(#win)' });
    const cam = K.g(win);                       // camera: translate/scale of the whole cooker
    const ck = K.g(cam);                        // cooker in local coords, origin = centre of the pot bottom

    // steam (behind the lid opening)
    const steam = K.g(ck), steamPaths = [];
    for (let i = 0; i < 3; i++) steamPaths.push(K.s('path', { d: `M${100 + i * 22} -345 c-26 -40 26 -70 0 -110 s26 -70 0 -110`, fill: 'none', stroke: '#e8f3ff', 'stroke-width': 9, 'stroke-linecap': 'round', opacity: .55 }, steam));
    // outer shell + lid
    K.s('rect', { x: -255, y: -305, width: 510, height: 440, rx: 70, fill: 'url(#shell)', stroke: '#b5a689', 'stroke-width': 4 }, ck);
    K.s('path', { d: 'M-262 -300 Q0 -395 262 -300 Z', fill: '#f4ecdc', stroke: '#b5a689', 'stroke-width': 4 }, ck);
    K.s('rect', { x: -45, y: -372, width: 90, height: 26, rx: 13, fill: '#cfc2a6', stroke: '#a8987a', 'stroke-width': 3 }, ck);
    K.s('rect', { x: 92, y: -352, width: 50, height: 16, rx: 8, fill: '#8b7d63' }, ck);
    // inner pot + water + rice
    K.s('rect', { x: -212, y: -268, width: 424, height: 272, rx: 26, fill: 'url(#pot)', stroke: '#5f6d78', 'stroke-width': 4 }, ck);
    const potClip = K.s('clipPath', { id: 'potin' }, defs); K.s('rect', { x: -200, y: -262, width: 400, height: 258, rx: 20 }, potClip);
    const inside = K.g(ck, { 'clip-path': 'url(#potin)' });
    K.s('rect', { x: -200, y: -262, width: 400, height: 258, fill: '#0b1e33', opacity: .55 }, inside);
    const water = K.s('rect', { x: -200, y: -180, width: 400, height: 176, fill: 'url(#water)' }, inside);
    const rice = K.g(inside), rnd = VG.rand(7);
    for (let i = 0; i < 150; i++) K.s('ellipse', { cx: -192 + rnd() * 384, cy: -8 - rnd() * 92, rx: 9, ry: 4.5, transform: '', fill: '#fff8ea', opacity: .95 }, rice)
      .setAttribute('transform', `rotate(${(rnd() * 180).toFixed(0)} ${(-192 + rnd() * 384).toFixed(0)} 0)`);
    rice.querySelectorAll('ellipse').forEach((e, i) => { const r2 = VG.rand(i + 3); e.setAttribute('transform', `rotate(${(r2() * 160 - 80).toFixed(0)} ${e.getAttribute('cx')} ${e.getAttribute('cy')})`); });
    const bubbles = K.g(inside), bub = [];
    for (let i = 0; i < 16; i++) { const r2 = VG.rand(i * 13 + 5); bub.push({ e: K.s('circle', { r: 5 + r2() * 7, fill: 'none', stroke: '#e8f6ff', 'stroke-width': 3 }, bubbles), x: -185 + r2() * 370, ph: r2(), sp: .55 + r2() * .5 }); }
    // heater plate
    K.s('rect', { x: -170, y: 6, width: 340, height: 16, rx: 8, fill: '#5d4c3c' }, ck);
    const glow = K.s('rect', { x: -170, y: 6, width: 340, height: 16, rx: 8, fill: 'url(#heat)' }, ck);
    const glowHalo = K.s('ellipse', { cx: 0, cy: 8, rx: 220, ry: 40, fill: '#ff6a3c', opacity: .25 }, ck);
    const cut = K.s('rect', { x: -246, y: 24, width: 492, height: 104, rx: 18, fill: '#0b1e33', opacity: 0 }, ck);
    // thermostat: ferrite button touching the pot, magnet held under it, spring below, lever to the switch
    const ferrite = K.s('rect', { x: -34, y: 22, width: 68, height: 16, rx: 5, fill: '#4b5560', stroke: '#2b333b', 'stroke-width': 2 }, ck);
    const magnet = K.g(ck);
    K.s('rect', { x: -28, y: 0, width: 28, height: 44, fill: '#e2453c' }, magnet);
    K.s('rect', { x: 0, y: 0, width: 28, height: 44, fill: '#3d7be0' }, magnet);
    K.s('text', { x: -14, y: 30, fill: '#fff', 'font-size': 20, 'font-weight': 900, 'text-anchor': 'middle' }, magnet).textContent = 'N';
    K.s('text', { x: 14, y: 30, fill: '#fff', 'font-size': 20, 'font-weight': 900, 'text-anchor': 'middle' }, magnet).textContent = 'S';
    const field = K.g(ck);
    [26, 40, 54].forEach((r) => K.s('path', { d: `M-28 ${60} C-28 ${60 + r} 28 ${60 + r} 28 60`, fill: 'none', stroke: C.gold_hi, 'stroke-width': 2.5, 'stroke-dasharray': '6 6' }, field));
    const spring = K.s('path', { d: '', fill: 'none', stroke: '#c9d3da', 'stroke-width': 4, 'stroke-linejoin': 'round' }, ck);
    const lever = K.s('path', { d: '', fill: 'none', stroke: '#8b7d63', 'stroke-width': 8, 'stroke-linecap': 'round' }, ck);
    // front lights
    const lamp = (x, label, color) => { const g = K.g(ck); K.place(g, x, 66); const c = K.s('circle', { r: 15, fill: color, opacity: .25 }, g); const h = K.s('circle', { r: 28, fill: color, opacity: 0 }, g); K.s('text', { x: 0, y: 44, fill: '#6b5f49', 'font-size': 22, 'font-weight': 900, 'text-anchor': 'middle' }, g).textContent = label; return { c, h }; };
    const cook = lamp(-70, 'NẤU', '#ff4f2e'), warm = lamp(70, 'Ủ', '#ffb21a');

    // screen-space overlays
    const readout = K.g();
    K.s('rect', { x: 715, y: 615, width: 230, height: 150, rx: 22, fill: '#071423', stroke: C.line, 'stroke-width': 3 }, readout);
    K.text(830, 652, 'ĐÁY NỒI', { size: 22, weight: 800, color: C.muted, ls: 3, parent: readout });
    const tempTxt = K.text(830, 728, '30°C', { size: 66, weight: 900, color: C.ink, parent: readout });
    const boilTag = K.tag(830, 805, 'ĐANG SÔI', { w: 200, h: 54, size: 26, parent: null, stroke: C.blue });
    const rewind = K.tag(540, 650, '⏪  TUA LẠI 20 PHÚT', { w: 430, h: 70, size: 32, stroke: C.gold });
    const labels = K.g();
    const lab = (x, y, s, col) => { const t = K.text(x, y, s, { size: 30, weight: 900, color: col || C.ink, parent: labels }); return t; };
    const lFer = lab(260, 838, 'FERIT', C.gold_hi), lMag = lab(260, 912, 'NAM CHÂM', C.ink), lSpr = lab(260, 1030, 'LÒ XO', C.muted);
    const clickFx = K.g();
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; K.s('line', { x1: Math.cos(a) * 60, y1: Math.sin(a) * 60, x2: Math.cos(a) * 110, y2: Math.sin(a) * 110, stroke: C.gold, 'stroke-width': 8, 'stroke-linecap': 'round' }, clickFx); }
    K.text(0, 22, 'CẠCH!', { size: 64, weight: 900, color: C.gold_hi, parent: clickFx });
    // answer: temperature–time graph
    const graph = K.g();
    const gx = (u) => 560 + u * 360, gy = (c) => 1060 - ((c - 20) / 90) * 380;
    K.s('path', { d: `M${gx(0)} ${gy(20) - 400} V${gy(20)} H${gx(1) + 10}`, fill: 'none', stroke: C.muted, 'stroke-width': 3 }, graph);
    K.s('line', { x1: gx(0), y1: gy(100), x2: gx(1), y2: gy(100), stroke: C.blue, 'stroke-width': 2, 'stroke-dasharray': '8 8' }, graph);
    K.text(gx(0) - 12, gy(100) + 9, '100', { size: 24, weight: 800, color: C.blue, anchor: 'end', parent: graph });
    K.text(gx(0) - 12, gy(20) - 380, '°C', { size: 24, weight: 800, color: C.muted, anchor: 'end', parent: graph });
    K.text(gx(1), gy(20) + 38, 'thời gian', { size: 24, weight: 700, color: C.muted, anchor: 'end', parent: graph });
    const curve = K.s('path', { d: `M${gx(0)} ${gy(30)} C${gx(.12)} ${gy(60)} ${gx(.2)} ${gy(98)} ${gx(.28)} ${gy(100)} L${gx(.8)} ${gy(100)} C${gx(.85)} ${gy(100)} ${gx(.88)} ${gy(104)} ${gx(.93)} ${gy(108)}`, fill: 'none', stroke: C.gold, 'stroke-width': 7, 'stroke-linecap': 'round' }, graph);
    const plateauTag = K.text(gx(.54), gy(100) + 44, 'còn nước: đứng yên', { size: 26, weight: 800, color: C.gold_hi, parent: graph });
    const spikeDot = K.s('circle', { cx: gx(.93), cy: gy(108), r: 12, fill: C.gold }, graph);
    const spikeTag = K.text(gx(.93), gy(108) - 26, 'CẠCH', { size: 26, weight: 900, color: C.gold_hi, parent: graph });
    const q = K.text(800, 860, '?', { size: 170, weight: 900, color: C.gold });
    return { cut, cam, ck, steam, steamPaths, water, rice, bubbles, bub, glow, glowHalo, ferrite, magnet, field, spring, lever, cook, warm,
      readout, tempTxt, boilTag, rewind, labels, lFer, lMag, lSpr, clickFx, graph, curve, plateauTag, spikeDot, spikeTag, q };
  },

  frame(K, s, T) {
    const S = (id) => K.sceneStart(id), id = K.scene.id, t = T - K.T0;
    const at = K.at;
    const local = (phrase, fb) => K.cue(phrase, fb);       // only meaningful inside the scene that says it

    // ---------- story clock: hook = finished cooking; predict onwards = replay from the start ----------
    let temp, level, cooking, release, clickT = null;
    if (id === 'hook') {
      clickT = Math.max(1, local('cạch', 1.3));
      cooking = t < clickT; release = at(t, clickT - .15, clickT + .15);
      temp = cooking ? 100 + at(t, 0, clickT) * 3.5 : 104 - at(t, clickT, clickT + 6) * 8;
      level = -100;
    } else if (id === 'predict') {
      cooking = true; release = 0; temp = K.mix(30, 72, at(t, .8, VG.duration)); level = -180;
    } else if (id === 'boil' || id === 'magnet') {
      cooking = true; release = 0;
      temp = id === 'boil' ? K.mix(72, 100, at(t, 0, 1.6)) : 100;
      level = id === 'boil' ? K.mix(-180, -150, at(t, 1.5, VG.duration)) : K.mix(-150, -132, at(t, 0, VG.duration));
    } else if (id === 'click') {
      const dry = local('hút hết nước', 1.5), up = local('vọt lên', 4), sp = local('lò xo bật', 5.5);
      clickT = local('Cạch', 6.2);
      level = K.mix(-132, -100, at(t, 0, dry + 1.2));
      temp = 100 + at(t, up - .6, sp) * 4.5;
      release = at(t, sp - .1, sp + .25); cooking = t < clickT;
    } else {                                               // answer, outro: finished, keeping warm
      cooking = false; release = 1; temp = 70; level = id === 'outro' ? -100 : -100;
    }
    const boiling = cooking && temp >= 99.5 && level < -102;

    // ---------- camera: zoom on the thermostat during "magnet", cooker slides left for the graph ----------
    const zin = id === 'magnet' ? at(t, .2, 1.4) : id === 'click' ? 1 - at(t, 0, 1.1) : 0;
    const side = id === 'answer' ? at(t, 0, 1) : id === 'outro' ? 1 : 0;
    // base pose → slid left for the graph → zoomed so the thermostat (local 0,60) sits at screen (540,900)
    let cx = K.mix(430, 300, side), cy = K.mix(1050, 1035, side), cs = K.mix(1, .62, side);
    cx = K.mix(cx, 540, zin); cy = K.mix(cy, 900 - 60 * 2.5, zin); cs = K.mix(cs, 2.5, zin);
    K.place(s.cam, cx, cy, cs);

    // ---------- pot contents ----------
    const lv = Math.min(level, -100);
    s.water.setAttribute('y', lv); s.water.setAttribute('height', -4 - lv);
    K.show(s.water, K.clamp((-100 - level) / 6));
    s.bub.forEach((b) => {
      const u = ((T * b.sp) + b.ph) % 1, y = K.mix(-14, lv + 10, u);
      b.e.setAttribute('cx', (b.x + Math.sin((T + b.ph) * 6) * 6).toFixed(1)); b.e.setAttribute('cy', y.toFixed(1));
      K.show(b.e, boiling ? K.clamp(u / .15) * K.clamp((1 - u) / .15) : 0);
    });
    s.steamPaths.forEach((p, i) => { p.style.strokeDasharray = '60 40'; p.style.strokeDashoffset = (-(T * 120 + i * 33) % 100).toFixed(1); });
    K.show(s.steam, cooking ? at(temp, 92, 100) : id === 'hook' ? 1 - at(t, clickT, clickT + 2) : 0);
    K.show(s.glow, cooking ? 1 : .18); K.show(s.glowHalo, cooking ? .3 + K.wave(T, 1.6, .06) : 0);

    // ---------- thermostat ----------
    const drop = release * 46;
    K.place(s.magnet, 0, 38 + drop);
    s.spring.setAttribute('d', (() => { const y0 = 82 + drop, y1 = 128; let d = `M0 ${y0}`; const n = 6; for (let i = 1; i <= n; i++) d += ` L${i % 2 ? 18 : -18} ${K.mix(y0, y1, i / n)}`; return d; })());
    s.lever.setAttribute('d', `M30 ${60 + drop} L70 ${92 - drop * .3}`);
    s.ferrite.setAttribute('fill', temp > 100.5 ? '#c85a2a' : '#4b5560');
    K.show(s.field, 1 - release);
    K.show(s.cut, zin * .92);
    [s.cook, s.warm].forEach((l) => K.show(l.c.parentNode, 1 - zin));
    s.cook.c.setAttribute('opacity', cooking ? 1 : .2); s.cook.h.setAttribute('opacity', cooking ? .25 + K.wave(T, 1.2, .08) : 0);
    s.warm.c.setAttribute('opacity', cooking ? .2 : 1); s.warm.h.setAttribute('opacity', cooking ? 0 : .3);

    // ---------- overlays ----------
    s.tempTxt.textContent = Math.round(temp) + '°C';
    s.tempTxt.setAttribute('fill', temp > 100.5 ? K.C.red : K.C.ink);
    K.show(s.readout, id === 'answer' ? 1 - at(t, 0, .6) : id === 'outro' ? 0 : 1);
    K.show(s.boilTag, boiling && id !== 'answer' ? 1 : 0);
    K.show(s.rewind, id === 'predict' ? at(t, 0, .25) * (1 - at(t, 1.6, 2.1)) : 0);
    const lab = id === 'magnet' ? at(t, 1.2, 1.8) : id === 'click' ? 1 - at(t, 0, .5) : 0;
    [s.lFer, s.lMag, s.lSpr].forEach((e, i) => K.show(e, at(lab, i * .15, .6 + i * .15)));
    if (clickT != null) {
      const c = at(t, clickT - .05, clickT + .12) * (1 - at(t, clickT + .9, clickT + 1.4));
      K.show(s.clickFx, c); K.place(s.clickFx, 820, 1000, .7 + c * .35);
    } else K.show(s.clickFx, 0);

    // ---------- answer graph & outro question ----------
    const g = id === 'answer' ? at(t, .5, 1) : 0;
    K.show(s.graph, g);
    if (id === 'answer') {
      K.trace(s.curve, at(t, .7, 3.6));
      K.show(s.plateauTag, at(t, local('Đang sôi', 2) - .2, local('Đang sôi', 2) + .4));
      K.show(s.spikeDot, at(t, 3.4, 3.7)); K.show(s.spikeTag, at(t, 3.5, 3.9));
    }
    K.show(s.q, id === 'outro' ? at(t, .4, .9) : 0);
    K.place(s.q, 0, K.wave(T, 2.2, 8));
  },
});
