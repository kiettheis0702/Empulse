# Bespoke AI Film Studio (`template: "bespoke"`) — Cẩm nang Lõi Đạo diễn Mở Đa Thể Loại & Đa Phong Cách

> **Tách bạch rõ "Phần Lõi Bất Biến" và "Phong Cách Linh Hoạt":**
> - **PHẦN LÕI (Áp dụng cho 100% video):** Không nhồi đoạn văn cạnh tranh với phụ đề (`vidgen qa` khóa trần `≤ 24` từ/khung, `≤ 11` từ/khối), hình ảnh/vật thể/footage chiếm ≥ 75% sân khấu, nhịp biến đổi mỗi 2.0–2.5 giây (`Micro-Beats`), khung `0.00s` rõ ngay lập tức, chuyển động là hàm thuần theo thời gian toàn cục `T`.
> - **PHONG CÁCH MỸ THUẬT (Thay đổi hoàn toàn theo từng nội dung hoặc theo yêu cầu của người dùng — TUYỆT ĐỐI KHÔNG đóng khung vào 1 style duy nhất!):**
>   1. **Nếu người dùng ĐƯA STYLE MONG MUỐN** (gửi video mẫu `.mp4`, ảnh mẫu, link hoặc mô tả kiểu *"tối giản sáng kiểu Apple"*, *"phim tài liệu ấm"*, *"pastel vẽ tay"*, *"cyberpunk"*, ...): dùng `vidgen dissect <video.mp4>` / đọc ảnh mẫu để rút đúng bảng màu hex, font, chất liệu nền, ánh sáng và tốc độ cắt rồi cấu hình trực tiếp vào `BF.film({ theme: { ... } })` + `BF.shader(...)`.
>   2. **Nếu người dùng CHỈ ĐƯA NỘI DUNG (không nói gì về style)**: AI tự phân tích thể loại & cảm xúc để thiết kế phong cách riêng phù hợp nhất (nền sáng tối giản, điện ảnh ấm B-roll, báo chí giấy kem, cắt dán zine, pastel gần gũi, hay sân khấu tối tương phản cao). **Không bao giờ bê nguyên 1 style cố định hay các bản duyệt cũ của dự án áp cho mọi chủ đề.**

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
- `F.actors.backdropMedia(parent, { media, zoomFrom: 1.0, zoomTo: 1.12, filter, scrim })` → `.update(T, t0, dur)`: Ảnh/video B-roll toàn màn hình hoặc nửa màn hình kèm Ken Burns và lớp phủ tăng độ đọc.
- `F.shader('ten-mau', { type: 'radial'|'linear', stops: ['#...', '#...', '#...'] })`: Tự sinh vật liệu/gradient bất kỳ theo đúng bảng màu người dùng yêu cầu (trả về `'url(#bf-sh-ten-mau)'`).
- `BF.THEMES` có sẵn để tham khảo nhanh (`apple-clean`, `warm-cinema`, `pastel-play`, `editorial-paper`, `zine-collage`, `swiss-grid`, `dark-glass`, `midnight-stage`, `cyber-terminal`), **hoặc truyền thẳng object style tùy biến hoàn toàn**:
  ```js
  BF.film({
    theme: {
      bg: '#fbf7f0', surface: 'rgba(255,255,255,0.9)', surfaceSolid: '#ffffff',
      ink: '#1c1917', muted: '#78716c', accent: '#b45309', accent2: '#0f766e', accent3: '#be123c',
      border: 'rgba(28,25,23,0.12)', subColor: '#1c1917', subAccent: '#b45309',
      subShadow: '0 2px 10px rgba(251,247,240,0.95)', fontHead: 'serif', // 'sans' | 'serif' | 'hand' | 'mono'
      layers: [], customCss: '/* CSS riêng theo mẫu người dùng đưa */',
    },
    ...
  });
  ```
- `F.fx.particles` hỗ trợ đủ `'orbit'`, `'embers'`, `'stream'`, `'bokeh'` (hạt nắng/đèn mờ điện ảnh), `'rain'` và vòng nổ `burstT`.
- Khi cần UI số tối giản (`F.ui.phone`, `F.ui.browser`, `F.ui.cursor`), **đặt vật thể đồ họa/biểu tượng/thanh tiến độ vào bên trong màn hình**, tuyệt đối không nhồi đoạn hội thoại dài!

### 3.4 Motion Kit: Nét Tự Vẽ & Chữ Động Nâng Cao (logo sting, showreel motion graphic)
Mọi helper đều trả về `.update(T)` và là **hàm thuần của `T`** (gọi trong `frame()`); mốc thời gian lấy từ `F.S(id)` / `F.cueT(id, 'cụm từ')` để khớp lời đọc. Đánh dấu chữ nhấn bằng `*từ*` (accent) hoặc `~từ~` (accent3).
- `F.fx.drawPath(st, { d, t0, dur, width, stroke, dot: { r }, fill, fillAt })`: nét SVG tự vẽ (`pathLength=1`, dashoffset 1→0), chấm dẫn đầu chạy theo ngòi bút, rồi tô đầy sau khi khép nét. Dùng cho **logo sting** ("một chấm đỏ chạy thành logo"), sơ đồ, mũi tên, đường đi trên bản đồ.
- `F.type.drop(el, 'EMPIRE', { t0, size, stagger, from: 'drop'|'rise', sub })`: từng chữ cái rơi lò xo co giãn (squash & stretch); hợp với tên thương hiệu và tiêu đề phần ("PHẦN 2").
- `F.type.scramble(el, 'Mở khoá *AI*', { t0, preroll, lockDur, rate, shakeAt })`: ký tự nhảy loạn rồi khoá dần từ trái sang phải mà dòng không bị nhảy độ rộng; hợp với mở khoá, tiết lộ, chủ đề công nghệ.
- `F.type.drum(el, ['nhanh hơn', 'rẻ hơn', '*cuốn hơn*'], { lead: 'Video của bạn sẽ', times })`: trụ chữ 3D xoay tới từng từ đúng mốc; hợp với danh sách 2–4 lợi ích.
- `F.type.flipstack(el, ['Ý tưởng', 'Kịch bản', '*Video*'], { times, card: { bg, ink, radius } })`: mỗi từ là một thẻ lật xuống chồng lên nhau, thẻ cũ lùi về sau và tối dần; thẻ cuối dùng màu accent (`theme.onAccent` = màu chữ trên accent).
- `F.type.mark(el, ['Không cần', '*phần mềm* dựng'], { style: 'under'|'marker'|'strike'|'box'|'circle', markAt })`: các từ trồi lên từ mặt nạ, sau đó nét cọ vẽ tay vẽ vào từ được đánh dấu và rung nhẹ 8 lần/giây (boil) khi giữ khung. Dùng `strike` cho ý "không phải X".
- Mặc định bề rộng `868` (= `BF.SAFE.w`), không vượt vùng nút bấm bên phải của TikTok. `vidgen qa` tính cả cụm `drop`, `flipstack`, trụ `drum` là một khối chữ, nên chữ cái chồng nhau trong lúc chuyển động không bị báo lỗi.

### 3.5 Brief Motion theo Giây (cách viết đề bài cho logo sting / clip ra mắt)
Trước khi code một cảnh motion thuần (không có lời đọc dày), viết brief trong `STORYBOARD.txt` theo 5 khối:
```
BRAND  : sản phẩm là gì, cảm giác (vd: điềm tĩnh, thông minh, cao cấp)
LOGO   : hình dáng & nét (vd: một nét liền màu đỏ, nét đều, nhỏ vẫn đọc được)
IDEA   : chuyển động kể chuyện gì; logo phải ĐƯỢC TẠO RA từ chính chuyển động, KHÔNG fade/scale logo vào
TIMING : 0–1s chấm đỏ xuất hiện · 1–3s vẽ nét đi rồi vòng lại · 3–4.5s khép thành logo · 4.5–6s giữ yên + tagline
LOOK   : nền #F2EFE9 · logo #15140F · accent #E5432D — không thêm màu nào khác; font tagline
```
Luật: mỗi clip motion 3–6s chỉ nói một ý; giữa các clip dùng cắt cứng; khung cuối giữ yên ≥ 0.8s; khoá cứng bảng màu tối đa 3 mã hex.

### 3.6 Luật Render (rút từ lỗi thật của HTML-to-video)
- Chuyển động phải là **hàm thuần của `T`**: không dùng `requestAnimationFrame`, `setTimeout`, `Math.random()` hay biến cộng dồn qua từng frame. Renderer có thể tua tới tua lui; ngẫu nhiên thì dùng hàm băm theo `(i, floor(T * rate))`.
- SVG: đổi kích thước bằng thuộc tính (`r`, `d`, `width`) hoặc `transform` trên `<g>`; không dựa vào `transform-origin` trên phần tử SVG lẻ.
- Đo layout (offsetWidth) chỉ để dựng hình theo kích thước chữ, không dùng làm trạng thái tích luỹ.
- Hình nền hoặc nét trang trí nằm dưới chữ phải gắn `data-vg-bg="1"` (drawPath và mark tự gắn).

---

## 4. Quy trình Thực thi & Kiểm định Bắt buộc

1. Chia mỗi cảnh thành **2–3 micro-beats** trong `STORYBOARD.txt` (ghi rõ tại giây nào vật thể đổi trạng thái gì, camera zoom đi đâu).
2. `PY -m vidgen compose projects/<slug>/project.json`
3. `PY -m vidgen qa projects/<slug>/project.json --widths 320,360,736` → **bắt buộc `QA OK`** (cả 0 đè chữ–hình lẫn đạt chuẩn mật độ chữ `≤ 24` từ/khung, `≤ 11` từ/khối). Xử lý cả các dòng `WARN read_too_short` (chữ chưa kịp đọc đã biến mất), xem `lemo-library.md` §3. Muốn nhạc nền bám đúng mốc cảnh hoặc mượn ngữ pháp hình của một phong cách phim (phấn bảng, sketchnote, máy hiện sóng…), cũng đọc `lemo-library.md`.
4. Đọc `work/<slug>/qa/qa-sheet.jpg` bằng mắt: kiểm xem **hình khối/vật thể đã chiếm sân khấu chưa, có khung nào bị trống hoặc đứng yên quá 3 giây không**.
5. `PY -m vidgen build projects/<slug>/project.json` → `PY tools/mp4_sheet.py output/<slug>.mp4` → xem sheet MP4 giải mã thật trước khi bàn giao.
