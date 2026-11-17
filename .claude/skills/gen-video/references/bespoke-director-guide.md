# Bespoke AI Film Studio (`template: "bespoke"`) — Cẩm nang Đạo diễn Visual-First (Thực chiến Viral TikTok/Shorts)

> **4 Quy luật Sống còn rút từ các Video Triệu View thực chiến (`BaiLearn` 1.1M views, `Aurora` 3D, `Suez`, `Kim loại vs Gỗ`, Zack D. Films, Kurzgesagt, Fern, MagnatesMedia):**
> 1. **Show, Never Write Paragraphs (Cấm nhồi chữ):** Mắt người xem không thể vừa nghe voice, vừa đọc phụ đề dưới, vừa đọc thêm các hộp văn bản trên màn hình. **Cổng `vidgen qa` sẽ tự động `FAIL` nếu có bất kỳ khối nào > 11 từ (`long_text_block`) hoặc tổng chữ trên sân khấu > 24 từ (`text_density_high`).**
> 2. **Dark Stage + 1 Glowing Hero Object (≥ 75% diện tích):** Mặc định dùng nền tối sâu có lưới mảnh (`theme: 'midnight-stage'`) + đèn sân khấu động (`BF.fx.spotlight`) + trường hạt vật lý (`BF.fx.particles`) làm nổi bật **một vật thể/cảnh vật có khối 3D-shaded hoặc ảnh/footage thật** ở chính giữa khung hình.
> 3. **Nhịp Micro-Beat 2.0–2.5 giây (Không có khung hình chết):** Một cảnh dài 8–12 giây **bắt buộc chia làm 2–3 pha biến đổi thị giác liên tiếp** (ví dụ: Pha A hiện vật thể đang hoạt động → Pha B sự kiện tác động làm đổi trạng thái vật lý → Pha C zoom cận cảnh hoặc bật cột đối chiếu). Tuyệt đối không để một hình đứng yên quá 3 giây.
> 4. **Chữ chỉ là Dấu nhấn Thị giác:** Mỗi khung hình chỉ gồm: 1 tiêu đề ngắn phía trên (**≤ 7 từ**), nhãn gắn trực tiếp lên vật thể (**1–3 từ**), và 1 `BF.hud.punchPill` phát sáng phía dưới (**≤ 6 từ**).

---

## 1. Kiến trúc `template: "bespoke"` & Cổng Kiểm định Chống Tràn Chữ

- **Không giới hạn `kind`:** Trong `project.json` (`"template": "bespoke"`), đặt tên `kind` tự do theo hành động thị giác của từng cảnh (`"brain-overload"`, `"vienna-cafe-coin"`, `"ring-cliffhanger"`, `"pen-close-loop"`, ...).
- **Timeline liên tục toàn phim (`window.__ALL_SCENES` + `T = 0 .. BF.total`):** `projects/<slug>/film.js` nhận toàn bộ cảnh qua `BF.scenes` và tính mọi trạng thái theo thời gian toàn cục `T`, cho phép **camera 3D bay xuyên cảnh, spotlight dịch chuyển, hạt nổ shockwave và chuyển cảnh whip/flash** liền mạch 100% qua ranh giới cắt cảnh.
- **Cổng `vidgen qa` kép:** Kiểm đồng thời (1) đè chữ–chữ, chữ–hình (tính cả độ dày stroke & góc xoay), vùng an toàn TikTok ở `1080px` + `320,360,736px` VÀ (2) **trần mật độ chữ** (`max_stage_words = 24`, `max_block_words = 11`).

---

## 2. Cách Chuyển Mọi Chủ đề thành Vật thể & Hành động Thị giác (Visual Metaphor)

Trước khi viết code, tự hỏi: **"Nếu tắt tiếng và che phụ đề, người xem nhìn vật thể ở giữa màn hình có hiểu câu chuyện đang diễn ra không?"**

| Chủ đề | SAI (Bệnh nghiện chữ của LLM — CẤM!) | ĐÚNG (Visual-First Hero Object — Thực chiến Viral!) |
|---|---|---|
| **Tâm lý / Não bộ / Thói quen** | Viết 3 thẻ chữ liệt kê triệu chứng mất ngủ | Đầu người 3D-shaded (`BF.actors.mindHead`) với vòng lặp đỏ mở quay tít + hạt tia lửa bắn ra bên cạnh đồng hồ 2h sáng rung lắc (`clock3D`), sau đó nét bút tích xanh đóng kín vòng thành ngọc lục bảo êm dịu |
| **Kể chuyện lịch sử / Thí nghiệm** | Tạo thẻ báo viết lại đoạn văn 25 chữ | Dựng cảnh vật trực tiếp trên `BF.svgStage`: khay cà phê bốc khói + hóa đơn phát sáng nối tia sáng vào bộ nhớ → đồng xu vàng rơi xuống đóng dấu `PAID` làm tia sáng tắt phụt → 2 cột 3D phát sáng `1×` vs `2×` (`pillarPair`) |
| **Xác suất / Tài chính / Kinh doanh** | Bảng chữ giải thích dài dòng | Quân bài / đồng xu 3D lật mặt, hoặc 2 cột phát sáng đối đầu (`pillarPair`) kèm dòng hạt năng lượng (`BF.fx.particles` `stream` / `embers`) kiểu `BaiLearn` |
| **Công nghệ / App / Hệ thống** | Cửa sổ trình duyệt / khung chat nhồi 40 chữ | Vòng tiến độ neon khổng lồ (`BF.actors.ringGauge`) dừng ở `85%` với khe hở `15%` nhấp nháy hút ánh nhìn, hoặc sơ đồ nút truyền xung sáng (`MK.flowGraph`) |
| **Địa lý / Công trình / Đời thực** | Thẻ điểm tin chữ | Khung ảnh/video thật nổi 3D có viền sáng (`BF.actors.heroMedia` + Ken Burns) mở màn như bản `Suez` / `Aurora`, nối sang bản đồ `VG.map` có vật thể di chuyển |

---

## 3. Bộ Công cụ Lõi Visual-First trong `window.BF` (`bespoke-engine.js`)

### 3.1 Sân khấu Tối, Đèn Spotlight & Hạt Vật lý (`BF.stage`, `BF.fx`)
```js
BF.film({
  theme: 'midnight-stage', // Nền tối sâu + lưới mảnh chuẩn TikTok viral
  build(F, stg) {
    const spot = F.fx.spotlight(stg.root);          // Đèn spotlight hướng mắt người xem
    const pt = F.fx.particles(stg.root, { count: 34 }); // 'orbit' | 'embers' | 'stream' + shockwave `burstT`
    const world = F.world3D(stg.root, { perspective: 1250 });
    const punch = F.hud.punchPill(stg.root);        // Nhãn chốt 1 dòng phát sáng (≤ 6 từ)
    ...
  }
});
```

### 3.2 Sân khấu Vector 3D-Shaded (`BF.svgStage`) & Vật liệu Ánh sáng
`const st = F.svgStage(parent)` tạo khung `1080×1920` tích hợp sẵn các shader tạo khối có chiều sâu:
- Gradient cầu/trụ có điểm phản quang: `url(#bf-sh-gold)`, `url(#bf-sh-crimson)`, `url(#bf-sh-cyan)`, `url(#bf-sh-emerald)`, `url(#bf-sh-violet)`.
- Vật liệu bề mặt: `url(#bf-sh-metal)` (kim loại phay), `url(#bf-sh-ceramic)` (sứ sáng), `url(#bf-sh-slate)` (khối tối).
- Hiệu ứng ánh sáng & bóng đổ: `filter="url(#bf-glow)"`, `filter="url(#bf-drop)"`.
- Lưu ý: Khi tự vẽ hình nền/hào quang nằm dưới chữ SVG, gắn `'data-vg-bg': '1'` để `vidgen qa` phân biệt nền có chủ đích với vật thể tiền cảnh.

### 3.3 Các Vật thể Động Dựng sẵn (`BF.actors` & `BF.hud`)
- `F.actors.heroMedia(parent, { x, y, w, h, media, badge })` → `.update(T, t0)`: Khung ảnh/video thực tế nổi 3D + Ken Burns.
- `F.actors.mindHead(st, { x, y, scale })` → `.update(T, { overload: 0..1, closed: 0..1 })`: Đầu người & lõi suy nghĩ chuyển từ quá tải đỏ sang đóng vòng xanh êm dịu.
- `F.actors.clock3D(st, { x, y, r })` → `.update(T, hours, shake)`: Đồng hồ 3D quay kim & rung báo động.
- `F.actors.ringGauge(st, { x, y, r, color, sub })` → `.update(T, pct, showGap)`: Vòng đo neon khổng lồ + khe hở nhấp nháy.
- `F.actors.pillarPair(st, { x, y, left, right })` → `.update(progress)`: Cặp cột 3D phát sáng đối chiếu trực diện.
- `F.actors.orb3D(st, { x, y, r, shader, glyph })` → `.setPos(x, y, scale, opacity)`: Khối cầu 3D có bóng phản quang.
- `F.actors.penPad(st, { x, y })` → `.update(writeP, checkP)`: Sổ ghi chú tối giản (dùng thanh mực thị giác thay cho câu chữ!) + bút máy lướt viết & đánh dấu tích xanh.
- `F.hud.callout(st, { x, y, tx, ty, text, color, w })`: Đường chỉ giải phẫu 1–3 từ gắn thẳng vào bộ phận vật thể.
- `F.hud.punchPill(parent)` → `.set(T, 'Tối đa 5 từ đắt giá', tPop, '#facc15')`.
- Khi cần UI số tối giản (`F.ui.phone`, `F.ui.browser`, `F.ui.cursor`), **đặt vật thể đồ họa/biểu tượng/thanh tiến độ vào bên trong màn hình**, tuyệt đối không nhồi đoạn hội thoại dài!

---

## 4. Quy trình Thực thi & Kiểm định Bắt buộc

1. Chia mỗi cảnh thành **2–3 micro-beats** trong `STORYBOARD.txt` (ghi rõ tại giây nào vật thể đổi trạng thái gì, camera zoom đi đâu).
2. `PY -m vidgen compose projects/<slug>/project.json`
3. `PY -m vidgen qa projects/<slug>/project.json --widths 320,360,736` → **bắt buộc `QA OK`** (cả 0 đè chữ–hình lẫn đạt chuẩn mật độ chữ `≤ 24` từ/khung, `≤ 11` từ/khối).
4. Đọc `work/<slug>/qa/qa-sheet.jpg` bằng mắt: kiểm xem **hình khối/vật thể đã chiếm sân khấu chưa, có khung nào bị trống hoặc đứng yên quá 3 giây không**.
5. `PY -m vidgen build projects/<slug>/project.json` → `PY tools/mp4_sheet.py output/<slug>.mp4` → xem sheet MP4 giải mã thật trước khi bàn giao.
