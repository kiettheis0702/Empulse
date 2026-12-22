/* ULAW 2027 — one builder per scene. Times come from the narration (UL.t), with spread fallbacks. */
(function () {
  const S = (window.ULS = {});
  const E = UL.el, at = UL.at, T = UL.t;
  const sp = (n, a, b) => VG.spread(n, a, b);

  /* 1 · hook: the notice lands, "ĐÃ CHỐT", three exam chips fly out */
  S.hook = (R, PJ) => {
    UL.base(R, PJ);
    at(E('div', 'ul-kicker', 'ĐH Luật TP.HCM · ULAW', R), 'a-settle', 0);
    at(E('h1', 'ul-title', 'ULAW chốt<br>tuyển sinh <em>2027</em>', R), 'a-settle', 0);
    const doc = E('div', 'ul-doc hk-doc', null, R);
    at(doc, 'a-rise', 0);
    doc.innerHTML =
      '<div class="hk-top">TRÍCH · THÔNG BÁO SỐ 1928/TB-ĐHL</div>' +
      '<div class="hk-h serif">Tuyển sinh 2027</div>' +
      '<div class="hk-s">Trường Đại học Luật TP. Hồ Chí Minh</div>' +
      '<div class="ul-docline" style="width:92%"></div><div class="ul-docline" style="width:74%"></div>' +
      '<p class="hk-q"><b>Phương thức 4:</b> xét kết quả Kỳ thi đánh giá năng lực <span class="ul-hl" id="hk-hl"><span class="nw">V-SAT,</span> <span class="nw">V-ACT</span> và HSA</span></p>' +
      '<div class="ul-docline" style="width:84%"></div>';
    const tChot = T('vừa chốt', 0.9), tDg = T('đánh giá năng lực', 3.6);
    at(doc.querySelector('#hk-hl'), 'on', tDg);
    const st = E('div', 'ul-stamp gold hk-stamp', 'ĐÃ CHỐT', R); st.style.setProperty('--rot', '9deg');
    at(st, 'a-slam', tChot + 0.1);
    const row = E('div', 'hk-chips', null, R);
    const ts = [T('Vi-ác', sp(3, .55, .75)[0]), T('hát ét a', sp(3, .55, .75)[1]), T('Vi-sát', sp(3, .55, .75)[2])];
    ['V-ACT', 'HSA', 'V-SAT'].forEach((name, i) => {
      const c = E('div', 'ul-chip', null, row);
      c.appendChild(E('span', null, name));
      const tk = E('span', 'ul-tick', null, c); tk.appendChild(UL.icon('check', '3rem', 3.4));
      at(c, 'a-pop', ts[i]);
    });
  };

  /* 2 · four methods, number 4 lights up */
  S.pt = (R, PJ) => {
    UL.base(R, PJ);
    at(E('div', 'ul-kicker', 'ULAW 2027 xét tuyển bằng', R), 'a-up', 0);
    at(E('h1', 'ul-title', '<em>4</em> phương thức', R), 'a-up', 0.05);
    const doc = E('div', 'ul-doc pt-doc', null, R);
    at(doc, 'a-up', 0.15);
    const rows = [
      ['01', 'Tuyển thẳng', 'theo quy chế của Bộ', 'tuyển thẳng'],
      ['02', 'Điểm thi tốt nghiệp', 'THPT năm 2027', 'điểm thi tốt nghiệp'],
      ['03', 'Học bạ', 'trung bình lớp 10, 11, 12', 'học bạ'],
      ['04', 'Đánh giá năng lực', 'V-SAT · V-ACT · HSA', 'phương thức số bốn'],
    ];
    const t4 = T('phương thức số bốn', sp(4, .1, .7)[3]);
    rows.forEach((r, i) => {
      const row = E('div', 'pt-row' + (i === 3 ? ' pt-4' : ''), null, doc);
      E('div', 'pt-n serif', r[0], row);
      const tx = E('div', 'pt-tx', null, row);
      E('div', 'pt-l', r[1], tx); E('div', 'pt-s', r[2], tx);
      const ti = T(r[3], sp(4, .1, .7)[i]) - 0.1;
      if (i < 3) UL.at2(row, 'ul-left .55s var(--ease)', ti, 'ul-dim .45s ease', t4 + 0.25);
      else at(row, 'a-left', ti);
    });
    const band = doc.querySelector('.pt-4');
    at(E('div', 'pt-glow', null, band), 'a-fade', t4 + 0.2);
    const tag = E('div', 'pt-tag', 'TRỌNG TÂM', R); tag.style.setProperty('--rot', '-6deg');
    at(tag, 'a-slam', t4 + 0.55);
  };

  /* 3 · three keys, one door */
  S.khoa = (R, PJ) => {
    UL.base(R, PJ);
    at(E('div', 'ul-kicker', 'Phương thức 4 nhận', R), 'a-up', 0);
    at(E('h1', 'ul-title', '3 kỳ thi,<br><em>chung 1 cửa</em>', R), 'a-up', 0.05);
    const tDoor = T('chung một cửa', VG.duration - 1.6);
    const cards = [
      ['V-ACT', 'ĐHQG TP.HCM', T('Vi-ác', sp(3, .12, .55)[0])],
      ['HSA', 'ĐHQG Hà Nội', T('hát ét a', sp(3, .12, .55)[1])],
      ['V-SAT', 'Đánh giá đầu vào', T('và Vi-sát', sp(3, .12, .55)[2])],
    ];
    const svg = VG.svg('svg', { class: 'kh-wires', viewBox: '0 0 1080 1920' }); R.appendChild(svg);
    cards.forEach((c, i) => {
      const y = 62 + i * 25;
      const card = UL.abs(E('div', 'kh-card', null, R), 7, y, 50, 21);
      const key = E('div', 'kh-key', null, card); key.appendChild(UL.icon('key-round', '5.4rem', 2.4));
      const tx = E('div', null, null, card);
      E('div', 'kh-name', c[0], tx); E('div', 'kh-org', c[1], tx);
      at(card, 'a-left', c[2] - 0.05);
      const yc = (y + 10.5) * 10;
      const p = VG.svg('path', { d: `M570 ${yc} C 620 ${yc}, 600 ${980}, 640 ${980}`, class: 'kh-wire' }); svg.appendChild(p);
      p.style.strokeDasharray = '400px'; p.style.strokeDashoffset = '400px';
      p.style.animation = `vg-draw .55s ease-out ${(c[2] + 0.25).toFixed(3)}s both`;
    });
    const door = UL.abs(E('div', 'kh-door', null, R), 64, 61, 30, 74);
    const leaf = E('div', 'kh-leaf', null, door);
    E('div', 'kh-lbl serif', 'PT4', leaf); E('div', 'kh-sub', 'ĐGNL', leaf);
    const hole = E('div', 'kh-hole', null, leaf); hole.appendChild(UL.icon('lock', '4.6rem', 2.4));
    at(door, 'a-right', 0.2);
    at(E('div', 'kh-light', null, door), 'a-fade', tDoor);
    at(leaf, 'kh-open', tDoor);
    const ok = E('div', 'kh-ok', null, R); ok.appendChild(UL.icon('check', '6rem', 3.6));
    at(ok, 'a-pop', tDoor + 0.35);
  };

  /* 4 · converted to a 30-point scale — but the rate is not out yet */
  S.quydoi = (R, PJ) => {
    UL.base(R, PJ);
    at(E('div', 'ul-kicker', 'Điểm ĐGNL được', R), 'a-up', 0);
    at(E('h1', 'ul-title', 'Quy đổi về<br><em>thang 30</em>', R), 'a-up', 0.05);
    const tNo = T('chưa có đâu', VG.duration * 0.42), tA = T('số liệu các kỳ thi', VG.duration * 0.62), tB = T('kết quả thi tốt nghiệp', VG.duration * 0.78);
    const row = E('div', 'qd-chips', null, R);
    ['V-ACT', 'HSA', 'V-SAT'].forEach((n, i) => at(E('div', 'qd-chip', n, row), 'a-up', 0.3 + i * 0.12));
    // gauge
    const g = UL.abs(E('div', 'qd-gauge', null, R), 19, 74, 70, 38);
    const svg = VG.svg('svg', { viewBox: '0 0 700 380' }); g.appendChild(svg);
    svg.appendChild(VG.svg('path', { d: 'M 70 350 A 280 280 0 0 1 630 350', class: 'qd-arc', 'data-vg-bg': '1' }));
    const fill = VG.svg('path', { d: 'M 70 350 A 280 280 0 0 1 630 350', class: 'qd-fill', 'data-vg-bg': '1' }); svg.appendChild(fill);
    for (let i = 0; i <= 6; i++) {
      const a = Math.PI * (1 - i / 6), x = 350 + 330 * Math.cos(a), y = 350 - 330 * Math.sin(a);
      const lb = VG.svg('text', { x: x.toFixed(1), y: (y + 10).toFixed(1), class: 'qd-num', 'text-anchor': 'middle' });
      lb.textContent = String(i * 5); svg.appendChild(lb);
    }
    const needle = VG.svg('g', {}); svg.appendChild(needle);
    needle.appendChild(VG.svg('line', { x1: 350, y1: 350, x2: 350, y2: 120, class: 'qd-needle' }));
    needle.appendChild(VG.svg('circle', { cx: 350, cy: 350, r: 22, class: 'qd-hub' }));
    const q = E('div', 'qd-q serif', '?', g);
    at(g, 'a-up', 0.35);
    VG.addSeek((t) => {
      const sweep = Math.min(1, Math.max(0, (t - 0.6) / 1.4));
      const up = -90 + 180 * (1 - Math.pow(1 - sweep, 3));
      const hunt = Math.sin((t - tNo) * 5.2) * 34;
      const k = VG.smooth(t, tNo, tNo + 0.5);
      needle.setAttribute('transform', `rotate(${(up * (1 - k) + hunt * k).toFixed(2)} 350 350)`);
      fill.style.strokeDashoffset = (880 * (1 - sweep) + 880 * k).toFixed(1);
      q.style.opacity = VG.smooth(t, tNo + 0.1, tNo + 0.5).toFixed(3);
      needle.style.opacity = (1 - VG.smooth(t, tNo, tNo + 0.4)).toFixed(3);
    });
    const plus = E('div', 'qd-plus', '+ điểm ưu tiên (nếu có)', R);
    at(plus, 'a-up', T('cộng điểm ưu tiên', VG.duration * 0.25));
    const st = E('div', 'ul-stamp qd-stamp', 'CHƯA CÔNG BỐ', R); st.style.setProperty('--rot', '-7deg');
    at(st, 'a-slam', tNo + 0.05);
    // what the rate waits for
    const flow = E('div', 'qd-flow', null, R);
    const a = E('div', 'qd-in', 'Số liệu các kỳ thi', flow); at(a, 'a-up', tA - 0.1);
    const p1 = E('div', 'qd-op', '+', flow); at(p1, 'a-fade', tB - 0.15);
    const b = E('div', 'qd-in', 'Kết quả THPT 2027', flow); at(b, 'a-up', tB - 0.1);
    const ar = E('div', 'qd-op qd-down', '↓', flow); at(ar, 'a-fade', tB + 0.9);
    const res = E('div', 'qd-out', 'Mức quy đổi', flow); at(res, 'a-pop', tB + 1.1);
  };

  /* 5 · the trap: class-12 "giỏi" is required for the three law majors */
  S.bay = (R, PJ) => {
    UL.base(R, PJ);
    const tTrap = T('cái bẫy', 0.5), tGioi = T('từ giỏi trở lên', VG.duration * 0.5);
    const tHi = T('Điểm thi cao', VG.duration * 0.66), tLo = T('lớp 12 chưa giỏi', VG.duration * 0.78), tNo = T('không đủ điều kiện', VG.duration * 0.88);
    at(E('div', 'by-red', null, R), 'a-fade', tTrap);
    const k = E('div', 'ul-kicker by-k', null, R); k.appendChild(UL.icon('triangle-alert', '3.6rem', 2.6)); k.appendChild(document.createTextNode(' Cẩn thận'));
    at(k, 'a-up', 0);
    at(E('h1', 'ul-title', '<span class="by-t">Cái bẫy</span><br>ngành Luật', R), 'a-up', 0.05);
    const tags = E('div', 'by-tags', null, R);
    ['Luật', 'Luật TM quốc tế', 'Luật Kinh tế'].forEach((n, i) => at(E('div', 'by-tag', n, tags), 'a-up', 0.35 + i * 0.12));
    const doc = E('div', 'ul-doc by-doc', null, R);
    doc.innerHTML = '<div class="by-cite">Xét bằng học bạ hoặc ĐGNL</div><p class="by-q">Học lực cả năm lớp 12 <span class="ul-hl nw" id="by-hl">từ giỏi trở lên</span></p>';
    at(doc, 'a-up', T('bằng điểm đánh giá', 2.6) - 0.2);
    at(doc.querySelector('#by-hl'), 'on', tGioi);
    const card = E('div', 'by-case', null, R);
    const r1 = E('div', 'by-row', null, card); const i1 = E('span', 'by-ic ok', null, r1); i1.appendChild(UL.icon('check', '3.6rem', 3.4)); E('span', null, 'Điểm ĐGNL cao', r1);
    const r2 = E('div', 'by-row', null, card); const i2 = E('span', 'by-ic no', null, r2); i2.appendChild(UL.icon('x', '3.6rem', 3.4)); E('span', null, 'Lớp 12 chưa giỏi', r2);
    at(r1, 'a-left', tHi - 0.1); at(r2, 'a-left', tLo - 0.1);
    UL.at2(card, 'ul-fade .3s ease', tHi - 0.15, 'ul-shake .5s ease', tNo + 0.1);
    const st = E('div', 'ul-stamp by-stamp', 'KHÔNG ĐỦ ĐIỀU KIỆN', R); st.style.setProperty('--rot', '-6deg');
    at(st, 'a-slam', tNo);
  };

  /* 6 · two thresholds in July */
  S.nguong = (R, PJ) => {
    UL.base(R, PJ);
    at(E('div', 'ul-kicker', 'Ba ngành Luật còn cần', R), 'a-up', 0);
    at(E('h1', 'ul-title', '<em>2 ngưỡng</em><br>tháng 7/2027', R), 'a-up', 0.05);
    const t1 = T('ngưỡng của Bộ', 1.2), t2 = T('và ngưỡng', VG.duration * 0.45), t3 = T('Ngành khác', VG.duration * 0.75);
    [['09', 'Ngưỡng của Bộ', t1, 7], ['10', 'Ngưỡng của trường', t2, 51]].forEach(([d, lb, t, x]) => {
      const c = UL.abs(E('div', 'ng-cal', null, R), x, 60, 43, 40);
      E('div', 'ng-mo', 'THÁNG 7 · 2027', c); E('div', 'ng-d serif', d, c); E('div', 'ng-lb', lb, c);
      at(c, 'ng-flip', t - 0.1);
    });
    at(E('div', 'ng-note', '+ Chuẩn chương trình đào tạo lĩnh vực Pháp luật', R), 'a-fade', t2 + 1.2);
    const tb = E('div', 'ng-tbl', null, R);
    const ra = E('div', 'ng-r', null, tb); E('div', 'ng-who', '3 ngành Luật', ra); E('div', 'ng-pill', 'Bộ', ra); E('div', 'ng-pill', 'Trường', ra);
    const rb = E('div', 'ng-r', null, tb); E('div', 'ng-who', 'Ngành khác', rb); E('div', 'ng-pill off', 'Bộ', rb); E('div', 'ng-pill', 'Trường', rb);
    at(ra, 'a-up', t2 + 1.5); at(rb, 'a-up', t3 - 0.1);
  };

  /* 7 · eleven majors, ĐGNL for all */
  S.nganh = (R, PJ) => {
    UL.base(R, PJ);
    at(E('div', 'ul-kicker', 'Trụ sở chính tuyển', R), 'a-up', 0);
    at(E('h1', 'ul-title', '<em>11</em> ngành', R), 'a-up', 0.05);
    const tNew = T('ngành mới', 2.4), tAll = T('tất cả các ngành', VG.duration - 1.6);
    const names = ['Luật', 'Luật TM quốc tế', 'Luật Kinh tế', 'Ngôn ngữ Anh', 'Ngôn ngữ Trung Quốc', 'Quản trị kinh doanh',
      'Kinh doanh quốc tế', 'Tài chính – Ngân hàng', 'Thương mại điện tử', 'Công nghệ tài chính', 'Kinh tế số'];
    const grid = E('div', 'ga-grid', null, R);
    names.forEach((n, i) => {
      const tile = E('div', 'ga-tile' + (i === 2 ? ' new' : ''), null, grid);
      E('span', null, n, tile);
      const ck = E('span', 'ga-ck', null, tile); ck.appendChild(UL.icon('check', '2.6rem', 3.4));
      at(tile, 'a-up', 0.35 + i * 0.09);
      at(ck, 'a-pop', tAll + 0.1 + i * 0.05);
    });
    const badge = E('div', 'ga-new', 'MỚI', grid.children[2]);
    at(badge, 'a-pop', tNew);
    at(E('div', 'ga-band', 'ĐGNL xét <b>tất cả</b> các ngành', R), 'a-up', tAll);
  };

  /* 8 · CTA with the Empire logo large */
  S.cta = (R, PJ) => {
    UL.base(R, PJ, { noLogo: true });
    at(E('h1', 'ul-title ct-t', 'Nhắm <em>Luật TP.HCM?</em>', R), 'a-up', 0);
    at(E('div', 'ct-halo', null, R), 'ct-pulse', 0.6);
    const logo = E('img', 'ct-logo', null, R); logo.src = PJ + '/media/empire-logo.png'; logo.alt = 'Empire Team';
    at(logo, 'ct-in', 0.2);
    const acts = E('div', 'ct-acts', null, R);
    [['bookmark', 'Lưu video này', 'Lưu video'], ['send', 'Gửi bạn ôn cùng', 'gửi cho bạn'], ['user-plus', 'Theo dõi @dgnl.empireteam', 'theo dõi Empire']].forEach(([ic, lb, ph], i) => {
      const b = E('div', 'ct-btn' + (i === 2 ? ' main' : ''), null, acts);
      const ii = E('span', 'ct-ic', null, b); ii.appendChild(UL.icon(ic, '4rem', 2.6)); E('span', null, lb, b);
      at(b, 'a-up', T(ph, sp(3, .25, .6)[i]) - 0.1);
    });
    at(E('div', 'ul-src ct-src', 'Nguồn: Thông báo 1928/TB-ĐHL ngày 19/11/2026, Trường ĐH Luật TP.HCM', R), 'a-fade', 0.8);
  };
})();
