/* Hiệu ứng Zeigarnik — Visual-First Dark-Stage Film (`window.BF`).
 * 9 distinct visual micro-beats across 39.7s; ≤ 16 stage words per frame; 0 text paragraphs.
 * Inspired by empirical viral mechanics: BaiLearn (1.1M views), Aurora 3D, Kim loại vs Gỗ, Zack D. Films & Kurzgesagt.
 */
BF.film({
  theme: 'midnight-stage',

  build(F, stg) {
    const S = F.S, E = F.E;
    const spot = F.fx.spotlight(stg.root);
    const pt = F.fx.particles(stg.root, { count: 36 });
    const world = F.world3D(stg.root, { perspective: 1260 });
    const punch = F.hud.punchPill(stg.root, { y: 1415 });

    /* ==================== SCENE 1: HOOK — 2:00 AM OVERLOADED BRAIN ==================== */
    const bHook = F.beat(world.plane({ z: 0 }).el, { start: 0, end: E('hook'), enter: 'cut', exit: 'whip-left' });
    F.type.kicker(bHook.el, 'HIỆU ỨNG TÂM LÝ', { x: 68, y: 156 });
    const hHook = F.type.slam(bHook.el, 'Vì sao *việc bỏ dở* ~ám ảnh?~', { x: 68, y: 234, w: 840, size: 58, t0: -0.55 });

    const stHook = F.svgStage(bHook.el);
    const head1 = F.actors.mindHead(stHook, { x: 460, y: 955, scale: 1.08 });
    const clock1 = F.actors.clock3D(stHook, { x: 785, y: 615, r: 82 });

    // 3 completed green orbs that float away & vanish in Phase 1A
    const doneOrbs = [
      F.actors.orb3D(stHook, { x: 250, y: 740, r: 42, shader: 'emerald', halo: 'rgba(16,185,129,0.2)', glyph: '✓' }),
      F.actors.orb3D(stHook, { x: 460, y: 620, r: 46, shader: 'emerald', halo: 'rgba(16,185,129,0.2)', glyph: '✓' }),
      F.actors.orb3D(stHook, { x: 660, y: 700, r: 40, shader: 'emerald', halo: 'rgba(16,185,129,0.2)', glyph: '✓' }),
    ];
    const tUnfinished = F.cueT('hook', 'bỏ dở', 2.45);

    /* ==================== SCENE 2: VIENNA 1927 — CAFE TRAY -> COIN DROP -> 2X PILLARS ==================== */
    const bVienna = F.beat(world.plane({ z: 20 }).el, { start: S('vienna'), end: E('vienna'), enter: 'whip-left', exit: 'fade-out' });
    F.type.kicker(bVienna.el, 'VIENNA • 1927', { x: 68, y: 156 });
    const hVienna = F.type.slam(bVienna.el, 'Bí mật bàn *chưa tính tiền*', { x: 68, y: 234, w: 840, size: 56, t0: S('vienna') + 0.06 });

    const stVienna = F.svgStage(bVienna.el);

    // Phase 2A & 2B Group: 3D-shaded Cafe Tray + Porcelain Cup + Steam + Glowing Bill + Dropping Gold Coin + Memory Orb
    const cafeG = stVienna.group(null, { filter: 'url(#bf-drop)' });
    // Brain memory orb at top-center receiving memory beam
    const memOrb = F.actors.orb3D(stVienna, { parent: cafeG, x: 500, y: 555, r: 66, shader: 'gold', halo: 'rgba(250,204,21,0.26)', glyph: '🧠' });
    const beamLine = stVienna.el('line', {
      x1: 635, y1: 935, x2: 500, y2: 630, stroke: '#facc15', 'stroke-width': 7,
      'stroke-dasharray': '16 14', filter: 'url(#bf-glow)', 'data-vg-bg': '1',
    }, cafeG);

    // Brushed metallic serving tray
    stVienna.el('ellipse', { cx: 495, cy: 1155, rx: 355, ry: 56, fill: 'url(#bf-sh-metal)', stroke: '#cbd5e1', 'stroke-width': 4, 'data-vg-bg': '1' }, cafeG);
    stVienna.el('ellipse', { cx: 495, cy: 1148, rx: 315, ry: 40, fill: '#1e293b', 'data-vg-bg': '1' }, cafeG);

    // Porcelain Coffee Cup on left of tray + 3 animated steam wisps
    const cupG = stVienna.group(cafeG, { transform: 'translate(345 1065)' });
    stVienna.el('ellipse', { cx: 0, cy: 65, rx: 98, ry: 22, fill: 'url(#bf-sh-ceramic)', 'data-vg-bg': '1' }, cupG);
    stVienna.el('path', { d: 'M -72 -35 L -56 56 C -52 74 52 74 56 56 L 72 -35 Z', fill: 'url(#bf-sh-ceramic)', 'data-vg-bg': '1' }, cupG);
    stVienna.el('path', { d: 'M 66 -22 C 108 -22 108 36 60 38', fill: 'none', stroke: '#e2e8f0', 'stroke-width': 13, 'stroke-linecap': 'round', 'data-vg-bg': '1' }, cupG);
    stVienna.el('ellipse', { cx: 0, cy: -35, rx: 70, ry: 16, fill: '#451a03', stroke: '#ffffff', 'stroke-width': 4, 'data-vg-bg': '1' }, cupG);
    const steamPaths = [-28, 0, 28].map((dx) =>
      stVienna.el('path', {
        d: `M ${dx} -62 Q ${dx - 16} -105 ${dx + 12} -148 T ${dx - 6} -215`,
        fill: 'none', stroke: 'rgba(248,250,252,0.55)', 'stroke-width': 6, 'stroke-linecap': 'round', 'data-vg-bg': '1',
      }, cupG)
    );

    // Bill Receipt Card on right of tray
    const billG = stVienna.group(cafeG, { transform: 'translate(635 1030)' });
    const billRect = stVienna.el('rect', {
      x: -88, y: -110, width: 176, height: 215, rx: 18,
      fill: '#fef9c3', stroke: '#facc15', 'stroke-width': 5, 'data-vg-bg': '1',
    }, billG);
    stVienna.el('rect', { x: -58, y: -74, width: 116, height: 14, rx: 7, fill: '#94a3b8', 'data-vg-bg': '1' }, billG);
    stVienna.el('rect', { x: -58, y: -44, width: 88, height: 14, rx: 7, fill: '#cbd5e1', 'data-vg-bg': '1' }, billG);
    const billBadge = stVienna.label(billG, 0, 42, '?', { size: 74, weight: 900, color: '#e11d48' });

    // Dropping 3D Gold Coin (`paid` trigger!)
    const coin = F.actors.orb3D(stVienna, { parent: cafeG, x: 635, y: 420, r: 52, shader: 'gold', halo: 'rgba(250,204,21,0.32)', glyph: '$' });

    // Phase 2C Group: Twin 3D Glowing Pillars (`1.0x` vs `~2.0x`)
    const pillarsG = stVienna.group(null, { opacity: '0' });
    const pillars = F.actors.pillarPair(stVienna, {
      parent: pillarsG, x: 500, y: 1215, maxH: 520, w: 185, gap: 115,
      left: { label: 'ĐÃ TRẢ', val: '1.0×', ratio: 0.44, shader: 'metal', color: '#94a3b8' },
      right: { label: 'DỞ DANG', val: '≈ 2.0×', ratio: 0.92, shader: 'crimson', color: '#facc15' },
    });

    const tPaid = F.cueT('vienna', 'quên rất nhanh', S('vienna') + 5.6);
    const tDouble = F.cueT('vienna', 'nhớ tốt hơn', S('vienna') + 10.2);

    /* ==================== SCENE 3: APPS — CLIFFHANGER FREEZE -> 85% MAGNETIC RING ==================== */
    const bApps = F.beat(world.plane({ z: -15 }).el, { start: S('apps'), end: E('apps'), enter: 'zoom-in', exit: 'fade-out' });
    F.type.kicker(bApps.el, 'CƠ CHẾ GIỮ CHÂN', { x: 68, y: 156 });
    const hApps = F.type.slam(bApps.el, 'Bẫy *vòng lặp mở* mỗi ngày', { x: 68, y: 234, w: 840, size: 56, t0: S('apps') + 0.06 });

    const stApps = F.svgStage(bApps.el);

    // Phase 3A: Cinema Player Screen freezing at 99% Climax!
    const playerG = stApps.group(null, { transform: 'translate(500 885)', filter: 'url(#bf-drop)' });
    stApps.el('rect', { x: -350, y: -250, width: 700, height: 460, rx: 36, fill: 'url(#bf-sh-slate)', stroke: '#fb7185', 'stroke-width': 5, 'data-vg-bg': '1' }, playerG);
    // Climax waveform / pause icon in center
    const playCircle = stApps.el('circle', { cx: 0, cy: -45, r: 86, fill: 'url(#bf-sh-crimson)', 'data-vg-bg': '1' }, playerG);
    const playSym = stApps.label(playerG, 0, -18, '❚❚', { size: 72, weight: 900, color: '#ffffff' });
    // Scrub timeline bar racing to 99%
    stApps.el('rect', { x: -285, y: 125, width: 570, height: 22, rx: 11, fill: '#1e293b', 'data-vg-bg': '1' }, playerG);
    const cliffBar = stApps.el('rect', { x: -285, y: 125, width: 0, height: 22, rx: 11, fill: '#fb7185', filter: 'url(#bf-glow)', 'data-vg-bg': '1' }, playerG);
    const cliffTag = stApps.label(playerG, 0, -175, 'TẬP 7 • 99%', { size: 34, weight: 900, color: '#facc15' });

    // Phase 3B: Giant 85% Open-Gap Ring Gauge
    const ringG = stApps.group(null, { opacity: '0' });
    const ring85 = F.actors.ringGauge(stApps, { parent: ringG, x: 500, y: 895, r: 220, color: '#facc15', sub: 'CHƯA HOÀN TẤT' });

    const t85 = F.cueT('apps', 'ứng dụng', S('apps') + 5.1);

    /* ==================== SCENE 4: TAKEAWAY — PEN WRITES 1 LINE -> BRAIN CLOSES EMERALD ==================== */
    const bTake = F.beat(world.plane({ z: 0 }).el, { start: S('takeaway'), end: E('takeaway') + 0.6, enter: 'fade-up', exit: 'cut' });
    F.type.kicker(bTake.el, 'MẸO ĐÓNG VÒNG LẶP', { x: 68, y: 156 });
    const hTake = F.type.slam(bTake.el, 'Cách *tắt tab ngầm* ngay tối nay', { x: 68, y: 234, w: 840, size: 54, t0: S('takeaway') + 0.06 });

    const stTake = F.svgStage(bTake.el);
    const headEnd = F.actors.mindHead(stTake, { x: 500, y: 655, scale: 0.78 });
    const padEnd = F.actors.penPad(stTake, { x: 500, y: 1130 });

    const tWrite = F.cueT('takeaway', 'ghi ra giấy', S('takeaway') + 3.6);

    const fx = F.transitions(stg.root, [
      { t: E('hook'), type: 'whip', color: 'rgba(244, 63, 94, 0.72)', dur: 0.30 },
      { t: E('vienna'), type: 'flash', color: '#ffffff', dur: 0.24 },
      { t: E('apps'), type: 'whip', color: 'rgba(250, 204, 21, 0.65)', dur: 0.30 },
    ]);

    return {
      spot, pt, world, punch, beats: [bHook, bVienna, bApps, bTake], fx,
      hHook, head1, clock1, doneOrbs, tUnfinished,
      hVienna, cafeG, memOrb, beamLine, steamPaths, billRect, billBadge, coin, pillarsG, pillars, tPaid, tDouble,
      hApps, playerG, playCircle, playSym, cliffBar, cliffTag, ringG, ring85, t85,
      hTake, headEnd, padEnd, tWrite,
    };
  },

  frame(F, s, T) {
    const S = F.S, E = F.E;
    s.beats.forEach((b) => b.update(T));
    s.fx.update(T);

    /* ---------- SCENE 1: HOOK (2 Micro-Beats) ---------- */
    if (T < E('hook')) {
      s.hHook.update(T);
      const isOverload = T >= s.tUnfinished - 0.15;
      const ovP = F.expoOut((T - (s.tUnfinished - 0.15)) / 0.55);

      // Phase 1A: 3 green completed orbs float up and fade away!
      const baseCoords = [[250, 760], [460, 620], [665, 720]];
      s.doneOrbs.forEach((orb, idx) => {
        const rise = BF.clamp((T - idx * 0.18) / 2.2, 0, 1);
        const fadeOut = 1 - BF.clamp((T - (1.4 + idx * 0.2)) / 0.85, 0, 1);
        orb.setPos(baseCoords[idx][0], baseCoords[idx][1] - rise * 145, 1 - (1 - fadeOut) * 0.3, fadeOut);
      });

      // Phase 1B: Brain ignites crimson open-loop + midnight clock shakes!
      s.head1.update(T, { overload: ovP, closed: 0, spinSpeed: isOverload ? 260 : 80 });
      s.clock1.g.setAttribute('opacity', ovP.toFixed(3));
      s.clock1.update(T, 2.0 + Math.max(0, T - s.tUnfinished) * 0.85, ovP * 0.85);

      s.pt.update(T, {
        mode: 'orbit', cx: 460, cy: 870, radius: isOverload ? 235 : 150,
        speed: isOverload ? 1.8 : 0.7, chaos: isOverload ? 0.55 : 0.1,
        color: isOverload ? '#fb7185' : '#34d399', alpha: isOverload ? 0.85 : 0.45,
        burstT: s.tUnfinished, burstColor: '#fb7185',
      });
      if (!isOverload) {
        s.punch.set(T, 'Việc đã xong → Tự xóa', 0.25, '#34d399');
      } else {
        s.punch.set(T, '1 việc bỏ dở → Ám ảnh cả đêm', s.tUnfinished, '#fb7185');
      }
    }

    /* ---------- SCENE 2: VIENNA 1927 (3 Micro-Beats!) ---------- */
    else if (T < E('vienna')) {
      s.hVienna.update(T);
      const paidP = F.expoOut((T - s.tPaid) / 0.45);
      const showPillars = T >= s.tDouble;
      const pilP = F.expoOut((T - s.tDouble) / 0.75);

      if (!showPillars) {
        s.cafeG.setAttribute('opacity', '1');
        s.pillarsG.setAttribute('opacity', '0');

        // Animate coffee steam rising smoothly
        s.steamPaths.forEach((sp, i) => {
          const dy = -((T * 28 + i * 18) % 36);
          const op = 0.25 + 0.35 * Math.sin(T * 3 + i);
          sp.setAttribute('transform', `translate(${(Math.sin(T * 2.5 + i) * 6).toFixed(1)} ${dy.toFixed(1)})`);
          sp.setAttribute('opacity', op.toFixed(3));
        });

        // Coin drops onto receipt at `tPaid`!
        if (T < s.tPaid - 0.05) {
          s.coin.setPos(635, 360, 0.5, 0);
          s.billBadge.textContent = '?';
          s.billBadge.setAttribute('fill', '#e11d48');
          s.billRect.setAttribute('stroke', '#facc15');
          s.beamLine.setAttribute('opacity', '0.9');
          s.beamLine.setAttribute('stroke-dashoffset', (-T * 65).toFixed(1));
          s.memOrb.setPos(500, 555 + Math.sin(T * 4) * 8, 1.06, 1);
          s.pt.update(T, { mode: 'stream', cx: 635, cy: 940, x2: 500, y2: 565, speed: 1.4, chaos: 0.35, color: '#facc15', alpha: 0.85 });
          s.punch.set(T, 'Chưa tính tiền → Nhớ vanh vách', S('vienna') + 0.35, '#facc15');
        } else {
          const dropS = F.spring(T, s.tPaid, { stiffness: 260, damping: 16 });
          s.coin.setPos(635, F.lerp(420, 915, dropS), 1.0, 1);
          s.billBadge.textContent = '✓';
          s.billBadge.setAttribute('fill', '#16a34a');
          s.billRect.setAttribute('stroke', '#34d399');
          s.beamLine.setAttribute('opacity', Math.max(0, 1 - paidP * 2).toFixed(3));
          s.memOrb.setPos(500, 555, 0.88, 0.32);
          s.pt.update(T, { mode: 'orbit', cx: 635, cy: 915, radius: 90, speed: 0.5, chaos: 0.1, color: '#94a3b8', alpha: 0.2, burstT: s.tPaid, burstColor: '#facc15' });
          s.punch.set(T, 'Vừa trả tiền → Xóa khỏi bộ nhớ', s.tPaid, '#38bdf8');
        }
      } else {
        // Phase 2C: Twin 3D Pillars (`1.0x` vs `~2.0x`)
        s.cafeG.setAttribute('opacity', Math.max(0, 1 - pilP * 2.5).toFixed(3));
        s.pillarsG.setAttribute('opacity', BF.clamp(pilP * 1.4).toFixed(3));
        s.pillars.update(pilP);
        s.pt.update(T, { mode: 'embers', cx: 650, cy: 1180, radius: 135, speed: 1.5, color: '#facc15', alpha: 0.78, burstT: s.tDouble, burstColor: '#fb7185' });
        s.punch.set(T, 'Việc bỏ dở → Nhớ gấp gần 2 lần', s.tDouble, '#facc15');
      }
    }

    /* ---------- SCENE 3: APPS & CLIFFHANGER (2 Micro-Beats!) ---------- */
    else if (T < E('apps')) {
      s.hApps.update(T);
      const showRing = T >= s.t85;
      if (!showRing) {
        s.playerG.setAttribute('opacity', '1');
        s.ringG.setAttribute('opacity', '0');
        const raceP = F.expoOut((T - (S('apps') + 0.25)) / 1.6);
        const pct99 = Math.min(99, Math.round(raceP * 99));
        s.cliffBar.setAttribute('width', (564 * (pct99 / 100)).toFixed(1));
        s.cliffTag.textContent = `TẬP 7 • ${pct99}%`;
        const pulse = pct99 >= 98 ? 1 + 0.08 * Math.sin(T * 12) : 1;
        s.playCircle.setAttribute('transform', `scale(${pulse.toFixed(3)})`);
        s.playSym.textContent = pct99 >= 98 ? '❚❚' : '▶';
        s.pt.update(T, { mode: 'orbit', cx: 500, cy: 840, radius: 250, speed: 1.6, chaos: 0.4, color: '#fb7185', alpha: 0.65 });
        s.punch.set(T, 'Phim luôn cắt đúng đỉnh cao trào', S('apps') + 0.35, '#fb7185');
      } else {
        const rp = F.expoOut((T - s.t85) / 0.9);
        s.playerG.setAttribute('opacity', Math.max(0, 1 - rp * 2.6).toFixed(3));
        s.ringG.setAttribute('opacity', BF.clamp(rp * 1.4).toFixed(3));
        s.ring85.update(T, 85 * rp, true);
        s.pt.update(T, { mode: 'orbit', cx: 500, cy: 895, radius: 265, speed: 1.3, chaos: 0.25, color: '#facc15', alpha: 0.72, burstT: s.t85, burstColor: '#facc15' });
        s.punch.set(T, 'Hồ sơ 85% → Kéo bạn quay lại', s.t85, '#facc15');
      }
    }

    /* ---------- SCENE 4: TAKEAWAY — PEN CLOSES THE MENTAL LOOP (2 Micro-Beats!) ---------- */
    else {
      s.hTake.update(T);
      const writeP = F.expoOut((T - s.tWrite) / 0.85);
      const checkP = F.expoOut((T - (s.tWrite + 0.65)) / 0.55);
      s.padEnd.update(writeP, checkP);
      s.headEnd.update(T, { overload: 1 - checkP, closed: checkP, spinSpeed: 220 });

      const resolved = checkP > 0.35;
      s.pt.update(T, {
        mode: resolved ? 'embers' : 'orbit',
        cx: 500, cy: resolved ? 720 : 610, radius: 190,
        speed: resolved ? 0.85 : 1.7, chaos: resolved ? 0.1 : 0.45,
        color: resolved ? '#34d399' : '#fb7185', alpha: 0.75,
        burstT: s.tWrite + 0.7, burstColor: '#34d399',
      });
      if (!resolved) {
        s.punch.set(T, 'Đừng cố làm xong hết trong đêm', S('takeaway') + 0.3, '#38bdf8');
      } else {
        s.punch.set(T, 'Ghi 1 dòng → Tâm trí nhẹ tênh', s.tWrite + 0.65, '#34d399');
      }
    }

    /* ---------- Dynamic Spotlight Choreography ---------- */
    s.spot.keyframes(T, [
      { t: 0, x: 460, y: 780, r: 460, color: '52, 211, 153', alpha: 0.20 },
      { t: s.tUnfinished, x: 480, y: 880, r: 520, color: '244, 63, 94', alpha: 0.28 },
      { t: S('vienna'), x: 500, y: 920, r: 520, color: '250, 204, 21', alpha: 0.24 },
      { t: s.tDouble, x: 620, y: 980, r: 500, color: '244, 63, 94', alpha: 0.26 },
      { t: S('apps'), x: 500, y: 880, r: 500, color: '244, 63, 94', alpha: 0.24 },
      { t: s.t85, x: 500, y: 895, r: 520, color: '250, 204, 21', alpha: 0.26 },
      { t: S('takeaway'), x: 500, y: 880, r: 520, color: '56, 189, 248', alpha: 0.22 },
      { t: s.tWrite + 0.7, x: 500, y: 760, r: 560, color: '16, 185, 129', alpha: 0.28 },
    ]);

    /* ---------- Continuous 3D Camera Push/Pull Every Micro-Beat ---------- */
    s.world.camera(T, [
      { t: 0, x: 0, y: 0, z: 0, scale: 0.98 },
      { t: s.tUnfinished + 0.4, x: -12, y: -18, z: 75, scale: 1.08, ease: 'expo' },
      { t: E('hook') - 0.1, x: -12, y: -18, z: 85, scale: 1.10 },
      { t: S('vienna'), x: 0, y: 0, z: 0, ry: -1.5, scale: 0.99, ease: 'expo' },
      { t: s.tPaid, x: 24, y: 18, z: 55, ry: 0, scale: 1.05, ease: 'expo' },
      { t: s.tDouble, x: 0, y: 0, z: 10, ry: 1.2, scale: 1.0, ease: 'expo' },
      { t: S('apps'), x: 0, y: 0, z: 0, ry: 0, scale: 0.99, ease: 'expo' },
      { t: s.t85, x: 0, y: -8, z: 50, scale: 1.05, ease: 'expo' },
      { t: S('takeaway'), x: 0, y: 0, z: 0, scale: 0.99 },
      { t: s.tWrite + 0.8, x: 0, y: -10, z: 35, scale: 1.03, ease: 'expo' },
    ]);
  },
});
