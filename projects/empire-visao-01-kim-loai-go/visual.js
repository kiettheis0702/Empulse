/* Vì sao? #01 — metal vs wood at the same temperature.
 * One pair of samples persists through every scene; states are functions of global time T,
 * anchored on scene starts, so cuts between scenes do not reset the picture.
 * Qualitative cross-section: dot speed/spread illustrate faster vs slower conduction, not measured rates.
 */
EK.visual({
  build(K) {
    const C = K.C, defs = K.defs;
    const grad = (id, stops, x2 = 1, y2 = .3) => { const g = K.s('linearGradient', { id, x1: 0, y1: 0, x2, y2 }, defs); stops.forEach(([o, c]) => K.s('stop', { offset: o, 'stop-color': c }, g)); };
    grad('metal', [['0%', '#9caebc'], ['30%', '#e2e9eb'], ['52%', '#b4c3cc'], ['72%', '#d3dee2'], ['100%', '#8fa5b5']]);
    grad('wood', [['0%', '#c9965d'], ['50%', '#e6c189'], ['100%', '#bb8549']]);
    grad('skin', [['0%', '#d88765'], ['45%', '#f7c398'], ['85%', '#efb389'], ['100%', '#d88563']]);
    grad('ice', [['0%', '#effdff'], ['45%', '#bfe9f1'], ['100%', '#7cc3d3']]);
    const radial = (id, color, op) => { const r = K.s('radialGradient', { id }, defs); K.s('stop', { offset: '0%', 'stop-color': color, 'stop-opacity': op }, r); K.s('stop', { offset: '100%', 'stop-color': color, 'stop-opacity': 0 }, r); };
    radial('heat', '#ffa630', .9);
    radial('cold', C.teal, .75);
    const orange = '#ffa630';
    const arrowHead = K.marker(orange);

    function sample(type) {
      const metal = type === 'metal';
      const g = K.g(), clipId = 'clip-' + type;
      const clip = K.s('clipPath', { id: clipId }, defs); K.s('rect', { x: -180, y: 0, width: 360, height: 180, rx: 10 }, clip);
      K.s('ellipse', { cx: 0, cy: 202, rx: 205, ry: 18, fill: '#000', opacity: .28 }, g);
      K.s('path', { d: 'M-180 0 L-150 -24 H180 L180 0 Z', fill: metal ? '#dfe8ec' : '#efd2a3', stroke: metal ? '#7b93a1' : '#a9743c', 'stroke-width': 2 }, g);
      const body = K.s('rect', { x: -180, y: 0, width: 360, height: 180, rx: 10, fill: `url(#${type})`, stroke: metal ? '#6f8b9d' : '#9f6e3c', 'stroke-width': 3 }, g);
      const tex = K.g(g, { 'clip-path': `url(#${clipId})`, opacity: metal ? .3 : .42 });
      if (metal) for (let i = 0; i < 15; i++) K.s('path', { d: `M-175 ${10 + i * 12} H175`, stroke: '#f8fcff', 'stroke-width': 1 }, tex);
      else for (let i = 0; i < 9; i++) K.s('path', { d: `M-210 ${15 + i * 22} C-90 ${-10 + i * 22} -60 ${58 + i * 22} 55 ${25 + i * 22} S150 ${18 + i * 22} 210 ${40 + i * 22}`, fill: 'none', stroke: '#8a582b', 'stroke-width': 2 }, tex);
      // outro re-skin: tile grid on the metal, carpet pile on the wood
      const skin = K.g(g, { 'clip-path': `url(#${clipId})`, opacity: 0 });
      if (metal) { K.s('rect', { x: -180, y: 0, width: 360, height: 180, fill: '#e9edf0' }, skin); for (let i = 1; i < 4; i++) K.s('path', { d: `M${-180 + i * 90} 0 V180`, stroke: '#aab6c0', 'stroke-width': 4 }, skin); K.s('path', { d: 'M-180 90 H180', stroke: '#aab6c0', 'stroke-width': 4 }, skin); }
      else { K.s('rect', { x: -180, y: 0, width: 360, height: 180, fill: '#b5473a' }, skin); for (let i = 0; i < 46; i++) K.s('path', { d: `M${-176 + (i % 23) * 16} ${12 + Math.floor(i / 23) * 80} q4 30 0 60`, fill: 'none', stroke: '#d9695a', 'stroke-width': 4, 'stroke-linecap': 'round' }, skin); }
      const spread = K.s('ellipse', { cx: 0, cy: 8, rx: 0, ry: 0, fill: 'url(#heat)', 'clip-path': `url(#${clipId})` }, g);
      // finger cross-section
      const finger = K.g(g);
      K.s('path', { d: 'M-67 -310 H67 V-76 C67 -25 42 -1 0 -1 C-42 -1 -67 -25 -67 -76 Z', fill: 'url(#skin)', stroke: '#b67658', 'stroke-width': 3 }, finger);
      K.s('path', { d: 'M-44 -171 Q0 -190 44 -171 V-105 Q0 -82 -44 -105 Z', fill: '#f9d8be', stroke: '#dcaa8b', 'stroke-width': 2 }, finger);
      K.s('path', { d: 'M-55 -225 Q0 -216 55 -225 M-50 -238 Q0 -230 50 -238', fill: 'none', stroke: '#bb7e60', 'stroke-width': 2, opacity: .6 }, finger);
      const chill = K.s('ellipse', { cx: 0, cy: -34, rx: 70, ry: 36, fill: metal ? 'url(#cold)' : 'url(#heat)', opacity: 0 }, finger);
      // heat leaving the finger into the sample
      const flowG = K.g(g), flows = [];
      for (let j = 0; j < 3; j++) {
        const end = (j - 1) * (metal ? 140 : 46), depth = metal ? 140 : 64;
        const p = K.s('path', { d: `M${(j - 1) * 22} -62 C${(j - 1) * 22} 22 ${end} 50 ${end} ${depth}`, fill: 'none', stroke: orange, 'stroke-width': 4, 'stroke-opacity': .55, 'marker-end': arrowHead }, flowG);
        flows.push(K.flow(p, { n: 4, speed: metal ? .5 : .16, color: orange, r: 5, parent: flowG }));
      }
      // thermometer
      const thermo = K.g(g);
      K.s('path', { d: 'M-17 -290 A17 17 0 0 1 17 -290 V-105 A31 31 0 1 1 -17 -105 Z', fill: '#f6f1e7', stroke: '#0b1e33', 'stroke-width': 3 }, thermo);
      K.s('circle', { cx: 0, cy: -80, r: 21, fill: '#087f8c' }, thermo);
      K.s('rect', { x: -6, y: -230, width: 12, height: 155, rx: 6, fill: '#087f8c' }, thermo);
      for (let i = 0; i < 6; i++) K.s('path', { d: `M24 ${-120 - i * 29} H${i % 2 ? 35 : 42}`, stroke: C.muted, 'stroke-width': 2 }, thermo);
      K.text(0, -318, '25°C', { size: 60, weight: 900, parent: thermo });
      // ice + meltwater + heat going up into the ice
      const water = K.s('ellipse', { cx: 0, cy: -3, rx: 0, ry: 0, fill: '#7ec7da', stroke: '#4499b1', 'stroke-width': 2 }, g);
      const ice = K.g(g);
      K.s('path', { d: 'M-67 -151 L-44 -174 H79 L58 -151 Z', fill: '#f2fdff', stroke: '#67aebf', 'stroke-width': 2 }, ice);
      K.s('path', { d: 'M58 -151 L79 -174 V-22 L58 0 Z', fill: '#7cc3d3', stroke: '#67aebf', 'stroke-width': 2 }, ice);
      K.s('rect', { x: -67, y: -151, width: 125, height: 151, rx: 10, fill: 'url(#ice)', stroke: '#67aebf', 'stroke-width': 2 }, ice);
      K.s('path', { d: 'M-47 -120 L30 -136 M-39 -93 L12 -104', stroke: '#ffffffb0', 'stroke-width': 7, 'stroke-linecap': 'round' }, ice);
      const upG = K.g(g), ups = [];
      for (let i = 0; i < 3; i++) {
        const p = K.s('path', { d: `M${(i - 1) * 40} 96 V-60`, fill: 'none', stroke: orange, 'stroke-width': 4, 'stroke-opacity': .55, 'marker-end': arrowHead }, upG);
        ups.push(K.flow(p, { n: 3, speed: metal ? .55 : .17, color: orange, r: 5, parent: upG }));
      }
      const label = K.text(0, 252, metal ? 'KIM LOẠI' : 'GỖ', { size: 34, weight: 900, ls: 3, parent: g });
      const label2 = K.text(0, 252, metal ? 'GẠCH' : 'THẢM', { size: 34, weight: 900, ls: 3, color: C.gold_hi, parent: g });
      [finger, flowG, thermo, ice, upG, water, label2].forEach((e) => K.show(e, 0));
      return {
        g, finger, chill, spread, thermo, ice, water, upG, label, label2, skin,
        place: (x, y, s) => K.place(g, x, y, s),
        hand(contact, alpha) { K.show(finger, alpha); K.place(finger, 0, -K.mix(135, 0, contact)); K.show(chill, contact * (metal ? .9 : .35)); },
        heat(T, start, strength = 1) {
          const p = K.at(T, start, start + .8) * strength, grow = K.at(T, start, start + 3.5);
          K.show(flowG, p); K.show(spread, p);
          spread.setAttribute('rx', metal ? K.mix(12, 185, grow) : K.mix(12, 58, grow));
          spread.setAttribute('ry', metal ? K.mix(10, 155, grow) : K.mix(10, 60, grow));
          flows.forEach((f) => f(T, p));
        },
        melt(T, start, p) {
          K.show(ice, 1 - K.at(p, .93, 1));
          K.place(ice, 0, -K.mix(170, 0, K.at(T, start, start + .7)), Math.max(.02, 1 - p * .97));
          K.show(water, K.at(T, start + .7, start + 1.3));
          water.setAttribute('rx', 12 + p * 150); water.setAttribute('ry', 3 + p * 19);
          const a = K.at(T, start + .9, start + 1.8) * (1 - K.at(p, .85, .98));
          K.show(upG, a); ups.forEach((f) => f(T, a));
        },
      };
    }
    const A = sample('metal'), B = sample('wood');
    const q = K.text(540, 860, '?', { size: 190, weight: 900, color: C.gold });
    const neq = K.text(540, 830, '=', { size: 120, weight: 900, color: C.gold });
    return { A, B, q, neq };
  },

  frame(K, s, T) {
    const { A, B, q, neq } = s;
    const S = (id) => K.sceneStart(id);
    const Y = 945;
    // camera: pair → zoom on metal (scene metal) → pair again (scene wood onwards)
    const zin = K.at(T, S('metal'), S('metal') + 1.2), zout = K.at(T, S('wood'), S('wood') + 1.2);
    const z = zin * (1 - zout);
    A.place(K.mix(300, 540, z), K.mix(Y, 1015, z), K.mix(.8, 1, z));
    B.place(K.mix(780, 1320, z), Y, .8);
    K.show(B.g, 1 - z);
    
    // fingers: hover on the cover, touch at ~1 s, lift in "equal", press again in "metal"/"wood"
    const touch1 = K.at(T, .8, 1.5);
    const lift = K.at(T, S('equal'), S('equal') + .9);
    // inside the metal scene, sync the press with the words "Khi chạm"; later scenes only need the end state
    const mt = K.scene.id === 'metal' ? K.cue('Khi chạm', 1.6) - .5 : 1.6;
    const metalTouch = K.at(T, S('metal') + mt, S('metal') + mt + .7);
    const woodTouch = K.at(T, S('wood') + .7, S('wood') + 1.6);
    const gone = K.at(T, S('ice'), S('ice') + .6);
    const answer = K.at(T, S('answer'), S('answer') + .8);
    const aContact = T < S('equal') ? touch1 : T < S('metal') ? 1 - lift : T < S('ice') ? metalTouch : answer;
    const bContact = T < S('equal') ? touch1 : T < S('metal') ? 1 - lift : T < S('wood') ? 0 : T < S('ice') ? woodTouch : answer;
    const handAlpha =
      T < S('equal') ? 1 :
      T < S('metal') ? 1 - K.at(T, S('equal') + .15, S('equal') + .55) :      // lift away for the thermometers
      T < S('ice') ? K.at(T, S('metal') + .3, S('metal') + .9) :                // come back for the touch
      T < S('answer') ? 1 - gone :
      T < S('outro') ? answer :
      1 - K.at(T, S('outro'), S('outro') + .6);
    A.hand(aContact * (1 - gone * (1 - answer)), handAlpha);
    B.hand(bContact * (1 - gone * (1 - answer)), T >= S('metal') && T < S('wood') ? 0 : handAlpha);

    // heat leaving the hand: strong in metal, local in wood
    if (T < S('equal')) { A.heat(T, 1.7, .75); B.heat(T, 1.7, .55); }
    else if (T < S('metal')) { A.heat(T, -9, 1 - lift); B.heat(T, -9, 1 - lift); }
    else if (T < S('ice')) { A.heat(T, S('metal') + mt + .6, 1 - gone); B.heat(T, S('wood') + 1.5, T >= S('wood') ? 1 : 0); }
    else if (T < S('answer')) { A.heat(T, -9, 0); B.heat(T, -9, 0); }
    else { A.heat(T, S('answer') + .6, 1 - K.at(T, S('outro'), S('outro') + .6)); B.heat(T, S('answer') + .6, 1 - K.at(T, S('outro'), S('outro') + .6)); }

    // thermometers: equal scene (and the answer, where 25 °C ≠ feeling)
    const th = K.at(T, S('equal') + .9, S('equal') + 1.8) * (1 - K.at(T, S('metal') - .45, S('metal') - .05));
    [A, B].forEach((m) => { K.show(m.thermo, th); K.place(m.thermo, 0, K.mix(40, 0, th)); });
    if (K.scene.id === 'equal') { const said = K.cue('hai mươi lăm', 6); K.show(neq, K.at(T - K.T0, said - .2, said + .4)); }
    else K.show(neq, 0);

    // cover question mark: visible on the first frame, gone once the fingers touch
    K.show(q, 1 - K.at(T, .9, 1.4));
    K.place(q, 0, K.wave(T, 2.4, 6));

    // ice test: metal melts much faster (qualitative)
    const iceStart = S('ice') + .5, iceEnd = S('answer') - .3;
    if (T >= S('ice') && T < S('answer')) {
      const p = K.at(T, iceStart + 1, iceEnd);
      A.melt(T, iceStart, p * .99); B.melt(T, iceStart, p * .3);
    } else { [A, B].forEach((m) => { K.show(m.ice, 0); K.show(m.water, 0); K.show(m.upG, 0); }); }

    // outro: the same blocks become floor tile and carpet
    const re = K.at(T, S('outro') + .2, S('outro') + 1);
    [A, B].forEach((m) => { K.show(m.skin, re); K.show(m.label2, re); K.show(m.label, (1 - re) * (m === A ? 1 - z : 1)); });
  },
});
