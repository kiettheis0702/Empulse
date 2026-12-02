# Viết template cho gen-video

Một template = thư mục `templates/<nhóm>/<tên>/` gồm `template.html` và `template.json`.
`template.html` là tài liệu HTML tự dựng DOM từ dữ liệu được tiêm vào; renderer mở nó bằng Chrome,
tua từng frame bằng `window.__seek(t)` và chụp lại. Tham khảo `templates/news/light/template.html`.

Đọc `design-quality.md` trước: giải phẫu khung, cỡ chữ, phụ đề, hiện dần theo câu, màu theo nhóm.

## Quy tắc bắt buộc

1. Trong `<head>` có dòng `<!--VIDGEN_HEAD-->` (trước `<style>` của template). Compose thay nó bằng CSS nền,
   dữ liệu (`window.__PROJECT`, `__SCENE`, `__TIMING`, `__MEDIA`, `__GALLERY`, `__IMAGE`, `__RENDER`) và runtime `window.VG`.
2. Cần icon hoặc bản đồ thì thêm ngay sau marker: `<script src="{{SHARED}}/icons.js"></script>` và/hoặc
   `<script src="{{SHARED}}/world.js"></script>` (`{{SHARED}}` được thay bằng đường dẫn thư mục `templates/_shared`).
3. Mọi chuyển động là **CSS animation** (`@keyframes` + `animation: … both`). Không dùng `transition`, `setTimeout`,
   `requestAnimationFrame`. Chỉ animation mới tua được; `VG.addSeek(fn)` cho logic theo thời gian (đếm số, sóng âm).
4. Kích thước theo `rem` (1rem = 10px ở khung rộng 1080; runtime tự scale cho 16:9). Body đã đúng kích thước và `overflow: hidden`.
5. Dựng DOM đồng bộ trong một `<script>` cuối `<body>`; không fetch, không tải tài nguyên ngoài (font/icon/map đã có sẵn).
6. `switch (VG.scene.kind)` có `default` render tử tế (tiêu đề + narration) để không cảnh nào trống.
7. Vùng đáy 0–16% dành cho phụ đề (`--vg-sub-bottom`); không đặt nội dung quan trọng ở đó.
8. Không dùng dữ liệu ngẫu nhiên (`Math.random`) — dùng `VG.rand(seed)` để mọi lần render giống nhau.
9. Khối ảnh có `aspect-ratio` + `max-height` chỉ giữ đủ chiều rộng khi là flex item; đặt trong container flex hoặc set width rõ ràng.
10. Media lồng trong `compare.left/right.image` không được pipeline tải; dùng `images[]` (gallery) nếu cần 2 ảnh.

## Dữ liệu có sẵn

| Biến | Nội dung |
|---|---|
| `VG.project` | `title, slug, template, aspect, brand{name, handle, kicker, date, source}, scene_index, scene_count` |
| `VG.scene` | `id, kind, narration, data{…các trường theo kind…}, emphasis[], image, images` |
| `VG.timing` | `duration, start, total, voice_offset, voice_duration, words[{text,t0,t1}], cues[], envelope[], env_rate` |
| `VG.media` | media chính của cảnh: `{url, kind:'image'|'video', credit, caption}` hoặc `null` |
| `VG.image` / `VG.video` | `VG.media` nếu là ảnh / nếu là video, ngược lại `null` |
| `VG.gallery` | mảng media của `images[]` |
| `VG.render` | `{width, height, fps}` |

## Helper (window.VG)

| Hàm | Ý nghĩa |
|---|---|
| `VG.el(tag, cls, html)`, `VG.svg(tag, attrs)`, `VG.esc(s)` | tạo phần tử / escape |
| `VG.emphasize(text)` | HTML với cụm `emphasis` bọc `<em>` |
| `VG.wordSpans(el, text, {start, step})` | tách từng từ thành `span.w` (từ nhấn có class `em`) với delay tăng dần |
| `VG.reveal(el, t0)` | đặt `animation-delay` (giây) |
| `VG.sentenceTimes()` / `VG.blockTime(i, n, min)` | mốc bắt đầu từng câu; thời điểm hiện khối i trong n khối (câu thứ i, fallback trải đều) |
| `VG.spread(n, a, b, min)` | n mốc thời gian trải đều theo lời đọc (a..b tỉ lệ của voice; `min` chặn dưới) |
| `VG.seq(n, t0, step)` | n mốc cách đều |
| `VG.timeOf("cụm từ")` | thời điểm lời đọc nói cụm từ (giây) hoặc null |
| `VG.countUp(el, "1,5 tỷ", t0, dur, {animate})` | số đếm tăng dần, giữ tiền tố/hậu tố; năm (1900–2199) không đếm |
| `VG.ascii(text)` | bỏ dấu tiếng Việt để so khớp từ khoá ("Diện tích" → "dien tich") |
| `VG.amp(t)` | độ lớn giọng đọc 0..1 tại t (sóng âm, nhân vật "đang nói") |
| `VG.addSeek(fn)` | gọi `fn(t)` mỗi frame |
| `VG.icon(name, {size, stroke})` | SVG icon Lucide (1815 icon: rocket, brain, chart-line, heart-pulse, car, plane, house, graduation-cap, …; alias home→house, warning→triangle-alert; tên sai → vòng tròn + console.warn). Không truyền `size` thì CSS quyết định |
| `VG.draw(root, t0, dur, {stagger})` | mọi nét SVG trong `root` được "vẽ tay" lần lượt từ t0 trong dur giây; trả về thời điểm vẽ xong; `root.__vgPlan = [{el, t0, t1, len}]` cho hiệu ứng bàn tay theo nét |
| `VG.lineChart(el, {labels, series, unit, colors, t0, dur, area, showLast})` | biểu đồ đường có animation vẽ |
| `VG.barChart(el, {labels, series, unit, colors, t0, step, colorFn(v,i,si), showValues})` | biểu đồ cột mọc lên (màu từng cột qua `colorFn`) |
| `VG.map(el, {highlight:[ISO3], focus, labels:[{code,text,dy}], zoom, t0})` | bản đồ thế giới tô màu + zoom vào vùng; nhãn gần nhau tự đẩy xuống. Khung 9:16: đặt `preserveAspectRatio="xMidYMid slice"` lên svg trả về |
| `VG.mediaEl(m, cls)` | `<img>` hoặc `<video>` (muted, loop, tua theo frame) cho một media |
| `VG.broll(el, [media...], {every, fade})` | b-roll: nhiều clip/ảnh nối tiếp toàn khung trong `el`, đổi clip ở đầu mỗi câu (hoặc mỗi `every` giây), mờ chồng `fade` s; dùng `VG.gallery` cho cảnh cinematic/du lịch |
| `VG.rand(seed)` | PRNG xác định |
| `VG.subtitles = false` | tắt phụ đề tự động |

CSS var phụ đề: `--vg-sub-color --vg-sub-bg --vg-sub-accent --vg-sub-size --vg-sub-bottom --vg-sub-font --vg-sub-dim --vg-sub-stroke` (viền chữ, ví dụ `3px` khi nền footage rối).
CSS var bản đồ/biểu đồ: `--vg-map-land --vg-map-line --vg-map-hl --vg-map-label --vg-chart-grid --vg-chart-axis`.
Font sẵn: `'Be Vietnam Pro'` 400–900, `'Playfair Display'` 400–900 (+italic), `'Patrick Hand'`, `'Pangolin'` (viết tay, có tiếng Việt).

## Các kind và trường dữ liệu (`VG.scene.data`)

Template khai báo `kinds` hỗ trợ trong `template.json`. Sáu kind đầu là bắt buộc.

| kind | trường | mô tả |
|---|---|---|
| `hook` | `kicker, title, subtitle` + media | mở đầu |
| `points` | `title, points[]` | 2–4 ý |
| `stat` | `value, label, desc` | một con số |
| `quote` | `quote, author` | trích dẫn |
| `image` | `title, caption` + media | ảnh/video lớn |
| `outro` | `title, line, cta` | kết |
| `compare` | `title, left{name, points[], image?}, right{name, points[], image?}, verdict` | so sánh hai bên |
| `timeline` | `title, items[{label, text}]` | mốc thời gian / lộ trình |
| `chart` | `title, chart{type:'line'|'bar', labels[], series[{name, values[]}], unit}, note` | biểu đồ |
| `table` | `title, rows[[k, v]], note` | bảng thông số / chi phí |
| `checklist` | `title, items[], note` | danh sách tick |
| `score` | `title, home{name, score, sub}, away{name, score, sub}, status, stats[[label, h, a]]` | tỉ số thể thao |
| `ranking` | `title, items[{name, note, value}]` | xếp hạng |
| `gallery` | `title` + `images[]` (media có caption/credit) | nhiều ảnh |
| `map` | `title, highlight[], focus, labels[{code, text}], note` | bản đồ (mã ISO3: VNM, USA, CHN, JPN, KOR, THA…) |
| `formula` | `title, steps[{formula, note}]` | công thức: `formula` là HTML/MathML (`<math>…</math>`, Chrome hỗ trợ) |
| `website` | `title, caption` + media `{website: url}` | ảnh chụp toàn trang, cuộn trong khung điện thoại |
| `alert` | `title, level, groups[], actions[], note` | cảnh báo (level: cao / trung bình / thấp) |
| `profile` | `name, role, facts[[k, v]], quote` + media | nhân vật |
| `specs` | `title, specs[[label, value]], price` + media | thông số (xe, nhà, sản phẩm) |
| `steps` | `title, steps[{title, text, icon}]` | các bước |
| `cards` | `title, cards[{title, text, icon, value}]` | thẻ thông tin |

`icon` là tên Lucide. Media: `image` một khối `{url|path|query|video_query|video_url|prompt|website, credit, caption}`.

## template.json

```json
{ "name": "sports/scoreboard-dark", "title": "Thể thao tone tối", "description": "…",
  "kinds": ["hook","points","stat","quote","image","outro","score","ranking","timeline"],
  "lead_in": 0.5, "tail": 0.7, "music_mood": "tech", "subtitle_max_chars": 30,
  "fields": { "score": "home, away, status, stats" } }
```

## Kiểm tra

```
python -m vidgen compose projects/showcase-kinds/project.json      # (đổi "template" trong file trước)
python -m vidgen snap work/<slug>/scenes/<id>.html --t 2.5 --out work/<slug>/<id>.png
```
Mở PNG để xem. Kiểm tra ít nhất: hook, points, stat, quote, outro và mọi kind đặc thù của template ở 2 thời điểm (t≈0.8 và t≈3).
Mở `work/<slug>/scenes/<id>.html?play` trong trình duyệt để xem chuyển động.
`python -m vidgen new-template <nhóm/tên> --from news/light` để tạo khung từ template sẵn có.
