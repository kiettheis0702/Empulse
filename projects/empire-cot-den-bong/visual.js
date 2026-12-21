/* Empire | Vì sao? — Đo chiều cao cột đèn bằng bóng (Tam giác vuông đồng dạng).
 * Kết hợp tài sản sơ đồ local đã chốt ở khâu Tiền kỳ (`scene.image`) với sân khấu chuyển động liên tục `EK.visual`
 * ở cảnh chốt tỉ lệ (`answer`), giữ an toàn tuyệt đối trong dải y = 610..1155, x = 90..910 (TikTok Safe-Zone).
 */
EK.visual({
  build(K) {
    const C = K.C;
    // Ensure local diagram images inside `.ek-media` show in full without cropping labels
    const mediaImg = document.querySelector('.ek-media img');
    if (mediaImg) {
      mediaImg.style.objectFit = 'contain';
      mediaImg.parentElement.style.background = '#fffaf2';
    }

    const gStage = K.g();
    // Ground line for animated ratio stage (shown when scene has no static media card)
    const ground = K.s('line', { x1: 110, y1: 1065, x2: 880, y2: 1065, stroke: C.ink, 'stroke-width': 5, 'stroke-linecap': 'round' }, gStage);

    // Small triangle (1m stick, 0.5m shadow)
    const smFill = K.s('polygon', { points: '170,1065 170,955 245,1065', fill: '#ea580c', opacity: 0.16 }, gStage);
    const smTri = K.s('polygon', { points: '170,1065 170,955 245,1065', fill: 'none', stroke: '#dc2626', 'stroke-width': 6, 'stroke-linejoin': 'round' }, gStage);
    const smLblH = K.text(132, 1018, '1 m', { size: 30, weight: 900, color: '#dc2626', anchor: 'end', parent: gStage });
    const smLblS = K.text(208, 1112, '0,5 m', { size: 28, weight: 800, color: '#dc2626', anchor: 'middle', parent: gStage });

    // Large triangle (6m lamp, 3m shadow)
    const lgFill = K.s('polygon', { points: '510,1065 510,655 810,1065', fill: '#0284c7', opacity: 0.15 }, gStage);
    const lgTri = K.s('polygon', { points: '510,1065 510,655 810,1065', fill: 'none', stroke: '#0284c7', 'stroke-width': 6, 'stroke-linejoin': 'round' }, gStage);
    const lgLblH = K.text(476, 945, '6 m', { size: 38, weight: 900, color: '#0284c7', anchor: 'end', parent: gStage });
    const lgLblS = K.text(660, 1112, '3 m', { size: 30, weight: 800, color: '#0284c7', anchor: 'middle', parent: gStage });

    // Animated ratio connector arc (0,5 m -> 3 m : ×6, and 1 m -> 6 m : ×6), cleanly above '6 m'
    const ratioBridge = K.s('path', { d: 'M195 925 Q325 755 485 755', fill: 'none', stroke: C.gold, 'stroke-width': 5, 'stroke-dasharray': '10 8', 'stroke-linecap': 'round' }, gStage);
    const ratioPill = K.g(gStage);
    K.s('rect', { x: 245, y: 678, width: 205, height: 64, rx: 16, fill: C.gold }, ratioPill);
    K.text(347, 721, 'GẤP 6 LẦN', { size: 28, weight: 900, color: '#0b1e33', anchor: 'middle', parent: ratioPill });

    return { gStage, ground, smFill, smTri, smLblH, smLblS, lgFill, lgTri, lgLblH, lgLblS, ratioBridge, ratioPill };
  },

  frame(K, s, T) {
    const t = T - K.T0;
    const hasMedia = !!(K.scene && K.scene.image);
    if (hasMedia) {
      K.show(s.gStage, 0);
      return;
    }
    K.show(s.gStage, 1);
    const p1 = K.at(t, 0.05, 0.75);
    const p2 = K.at(t, K.cue('gấp sáu lần', 0.8), K.cue('gấp sáu lần', 0.8) + 0.8);
    const p3 = K.at(t, K.cue('sáu mét', 2.4), K.cue('sáu mét', 2.4) + 0.7);

    K.show(s.smTri, p1);
    K.show(s.smFill, p1 * 0.18);
    K.show(s.smLblH, p1);
    K.show(s.smLblS, p1);

    K.show(s.lgTri, p1);
    K.show(s.lgFill, p1 * 0.16);
    K.show(s.lgLblS, p1);

    K.show(s.ratioBridge, p2);
    K.show(s.ratioPill, p2);
    K.show(s.lgLblH, Math.max(0.25, p3));
  },
});
