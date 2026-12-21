# Hợp đồng cho cảnh "creative" (Claude tự viết HTML)

Khi `template = "creative"`, với mỗi cảnh trong project.json bạn tạo file
`projects/<slug>/custom/<id>.html`. Khi build, `vidgen` tiêm runtime + dữ liệu vào chỗ đánh dấu
rồi render như template thường. Phụ đề karaoke được runtime tự thêm.

## Bắt buộc

1. Có dòng `<!--VIDGEN_HEAD-->` trong `<head>` (trước `<style>` của bạn). Runtime sẽ thay bằng CSS nền,
   dữ liệu (`window.__PROJECT`, `__SCENE`, `__TIMING`, `__MEDIA`, `__GALLERY`, `__RENDER`) và `window.VG`.
   Cần icon/bản đồ: thêm ngay sau đó `<script src="{{SHARED}}/icons.js"></script>`, `<script src="{{SHARED}}/world.js"></script>`.
2. Toàn bộ chuyển động là **CSS animation** (`@keyframes` + `animation: ... both`) hoặc GSAP (nếu nhúng
   inline). Không dùng `transition`, `setTimeout`, `requestAnimationFrame` để tạo chuyển động: renderer
   tua từng frame bằng `window.__seek(t)` nên chỉ animation tua được mới lên hình. Logic theo thời gian
   (đếm số, sóng âm, nhân vật nói) dùng `VG.addSeek((t) => …)`.
3. Kích thước theo `rem` (1rem = 10px ở khung 1080 rộng; runtime tự scale cho 16:9). Body đã được đặt
   đúng kích thước khung và `overflow: hidden`. Vùng đáy 16% dành cho phụ đề.
4. Dựng DOM đồng bộ trong một `<script>` ở cuối `<body>` (không `async`, không fetch).
5. Font có sẵn: `'Be Vietnam Pro'` (400–900), `'Playfair Display'` (400–900, italic), `'Patrick Hand'`, `'Pangolin'` (viết tay).
   Ảnh/video: chỉ dùng `VG.media` / `VG.gallery` (đã tải sẵn) hoặc CSS thuần; không tải từ mạng.
6. Không `Math.random` (dùng `VG.rand(seed)`), để mỗi lần render giống nhau.

## API runtime (window.VG) — bảng đầy đủ trong `template-authoring.md`

| Hàm / thuộc tính | Ý nghĩa |
|---|---|
| `VG.scene.data`, `VG.scene.narration`, `VG.scene.emphasis` | dữ liệu cảnh |
| `VG.project.brand` | tên kênh, handle, kicker |
| `VG.timing` | `duration`, `voice_offset`, `voice_duration`, `words[{text,t0,t1}]`, `cues`, `envelope`, `start`, `total` |
| `VG.media` / `VG.image` / `VG.video` / `VG.gallery` | media đã tải: `{url, kind, credit, caption}` |
| `VG.el`, `VG.svg`, `VG.esc`, `VG.emphasize`, `VG.wordSpans`, `VG.reveal`, `VG.spread`, `VG.seq`, `VG.timeOf` | dựng DOM và canh thời gian |
| `VG.spring(t, {t0, stiffness, damping, mass})`, `VG.smooth(t, t0, t1)`, `VG.expoOut(x)`, `VG.snapEase(x)` | vật lý lò xo xác định theo `t` và đường cong nhịp TikTok 2026 |
| `VG.camera(el, [{t, x, y, scale, rotate}, ...])`, `VG.spotlight(els, times, {dim, activeScale})` | camera 2.5D mượt và làm mờ dòng phụ theo nhịp lời đọc |
| `VG.countUp`, `VG.amp(t)`, `VG.addSeek(fn)` | đếm số, độ lớn giọng, hook mỗi frame |
| `VG.icon(name)`, `VG.draw(root, t0, dur)` | icon Lucide, vẽ nét tuần tự |
| `VG.lineChart`, `VG.barChart`, `VG.map`, `VG.mediaEl` | biểu đồ, bản đồ, `<img>/<video>` |
| `VG.subtitles = false` | tắt phụ đề tự động |
| CSS vars phụ đề | `--vg-sub-color`, `--vg-sub-bg`, `--vg-sub-accent`, `--vg-sub-size`, `--vg-sub-bottom`, `--vg-sub-font` |

## Khung tối thiểu

```html
<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<!--VIDGEN_HEAD-->
<script src="{{SHARED}}/icons.js"></script>
<style>
  :root { --vg-sub-accent: #7cf5ff; --vg-sub-bg: rgba(0,0,0,.6); }
  body { background: radial-gradient(circle at 30% 20%, #16213e, #05070f); color: #fff; }
  .title { position: absolute; left: 8rem; right: 8rem; top: 30%; font: 800 8rem/1.1 'Be Vietnam Pro'; }
  .title .w { display: inline-block; animation: up .6s cubic-bezier(.2,.7,.2,1) both; }
  .title .w.em { color: #7cf5ff; }
  .icon { position: absolute; left: 8rem; top: 52%; color: #7cf5ff; }
  .orb { position: absolute; width: 60rem; height: 60rem; border-radius: 50%; right: -20rem; top: -10rem;
         background: radial-gradient(circle, rgba(124,245,255,.35), transparent 60%); animation: float 8s ease-in-out infinite; }
  @keyframes up { from { opacity: 0; transform: translateY(60%); } to { opacity: 1; transform: none; } }
  @keyframes float { 50% { transform: translateY(6rem); } }
</style>
</head>
<body>
<div class="orb"></div>
<h1 class="title" id="t"></h1>
<div class="icon" id="i"></div>
<script>
  VG.wordSpans(document.getElementById('t'), VG.scene.data.title || VG.project.title, { start: 0.2, step: 0.08 });
  const ic = document.getElementById('i'); ic.appendChild(VG.icon('rocket', { size: '20rem', stroke: 1.5 }));
  VG.draw(ic, 0.6, 1.5);   // vẽ icon như tay vẽ trong 1,5 giây
</script>
</body>
</html>
```

Kiểm tra nhanh một cảnh: `PY -m vidgen compose projects/<slug>/project.json` rồi
`PY -m vidgen snap work/<slug>/scenes/<id>.html --t 2` và mở PNG.
Xem chuyển động trong trình duyệt: mở `work/<slug>/scenes/<id>.html?play`.
