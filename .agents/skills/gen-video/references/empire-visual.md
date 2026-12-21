# Empire — viết hình minh hoạ (visual.js) như một đạo diễn motion

> Chỉ cho template cũ `empire/*` (khi người dùng gọi tên). Nguyên tắc đạo diễn motion ở mục 1 vẫn đúng cho mọi video;
> phần kit/bố cục thì không áp cho video Empire mới.

Mỗi video Empire có một file `projects/<slug>/visual.js`. Template gọi nó ở mọi cảnh; nó vẽ SVG lên
sân khấu toàn khung (1080×1920) **dưới** lớp chữ của kit. Mẫu tham khảo:
`projects/empire-visao-01-kim-loai-go/visual.js` (một cặp vật thể xuyên suốt, camera zoom),
`empire-visao-02-noi-com` (mặt cắt máy + đồng hồ nhiệt + đồ thị),
`empire-visao-03-ngan-da` (nhiều bối cảnh chuyển mờ theo thời gian, kính lúp phân tử).

## 1. Làm việc như đạo diễn motion, không như người làm slide

Trước khi viết code, viết storyboard (trong `projects/<slug>/STORYBOARD.txt`):

| Cảnh | Lời đọc (cụm mốc) | Vật thể đang thấy | Thay đổi nhìn được | Kiến thức rút ra |
|---|---|---|---|---|
| boil | "một trăm độ" | mặt cắt nồi, đồng hồ nhiệt | số dừng ở 100, bọt + hơi nước | sôi: nhiệt độ không đổi |

Quy tắc:
1. **Một vật thể/bối cảnh xuyên suốt** khi có thể (cặp kim loại–gỗ, cái nồi). Đổi bối cảnh thì chuyển mờ hoặc zoom từ chi tiết của bối cảnh cũ (ống đong → kính lúp phân tử).
2. **Mỗi câu một thay đổi có nghĩa**: vật chạm, lực đổi chiều, mực nước lên, số đếm dừng, camera zoom vào chỗ cần nhìn. Không để thẻ hiện ra rồi đứng yên.
3. **Mở bằng kết quả gây tò mò** rồi "tua lại" giải thích (nồi cơm: "cạch!" trước, tua lại sau).
4. **Đồng bộ lời**: hành động chính xảy ra đúng lúc lời đọc nói tới (dùng `K.cue`).
5. **Đúng khoa học trước, đẹp sau**: chiều mũi tên, tỷ lệ (đá chìm 91,7 % vì 0,917 g/cm³), đơn vị. Hình không theo tỷ lệ thì ghi `note`.
6. **Khung đầu (T=0) là ảnh bìa**: poster của kit che vùng hình 0,9 s đầu; sau đó vật thể phải thấy ngay câu hỏi.

## 2. Hợp đồng visual.js

```js
EK.visual({
  build(K) {            // chạy 1 lần mỗi cảnh: tạo phần tử SVG, trả về state
    const box = K.g();                       // nhóm trên sân khấu
    K.s('rect', { x: -90, y: -60, width: 180, height: 120, rx: 16, fill: K.C.blue }, box);
    return { box };
  },
  frame(K, s, T, t) {   // mỗi frame. T = giây tính từ đầu VIDEO; t = giây trong cảnh hiện tại
    const S = K.sceneStart;                  // mốc bắt đầu cảnh (giây toàn video)
    const p = K.at(T, S('explain'), S('explain') + 1.2);   // 0→1 trong 1,2 s đầu cảnh explain
    K.place(s.box, K.mix(300, 540, p), 900, K.mix(.8, 1.2, p));
  },
});
```

Trạng thái phải là **hàm của T** (thời gian toàn video), neo vào `K.sceneStart(id)`. Mỗi cảnh là một trang
render riêng; vì state tính từ T nên cảnh sau mở đúng trạng thái cảnh trước kết thúc → không "reset" ở chỗ cắt.

### API `K` (= `window.EK`)

| Hàm | Ý nghĩa |
|---|---|
| `K.s(tag, attrs, parent)`, `K.g(parent)` | tạo phần tử SVG / nhóm (mặc định gắn vào sân khấu) |
| `K.text(x, y, str, {size, color, weight, anchor, parent, ls})` | chữ SVG (font Be Vietnam Pro) |
| `K.tag(x, y, str, {w, h, size, stroke, parent})` | nhãn bo góc |
| `K.place(el, x, y, scale, rotate)`, `K.show(el, opacity)` | đặt vị trí / độ mờ (gọi mỗi frame) |
| `K.at(t, a, b)` (smoothstep 0→1), `K.mix(a, b, p)`, `K.clamp`, `K.ease`, `K.easeOut`, `K.back`, `K.wave(T, chu kỳ, biên độ)` | nội suy và nhịp |
| `K.sceneStart(id)`, `K.sceneEnd(id)`, `K.T0`, `K.total`, `K.scene` (`id`, `kind`, `data`) | mốc thời gian |
| `K.cue("cụm từ", fallback)` | giây (trong cảnh hiện tại) lời đọc nói cụm đó |
| `K.arrow(x1,y1,x2,y2,{color,width})` + `K.grow(line, p)` | mũi tên mọc dần |
| `K.trace(path, p)` | vẽ dần một path (đường đi, đồ thị, vết nứt) |
| `K.flow(path, {n, speed, color, r})` → `update(T, alpha)` | chấm chạy dọc path (nhiệt, dòng điện, dòng chảy) |
| `K.counter(textEl, from, to, fmt)` → `update(p)` | số đếm |
| `K.marker(color)` | đầu mũi tên cho `marker-end` |
| `K.crown()` | vương miện vector (thương hiệu) |
| `K.C.gold / gold_hi / teal / blue / red / green / ink / muted / line / card` | màu theo theme |
| `K.defs` | nơi đặt gradient, clipPath |

Giới hạn: không `Math.random` (dùng `VG.rand(seed)`), không `setTimeout`/`requestAnimationFrame`, không tải mạng.
Vùng hình nên nằm trong y 590–1190; từ y 860 trở xuống giữ chi tiết bên trái x 940.

## 3. Mẫu chuyển động hay dùng

- **Camera**: bọc mọi thứ trong `cam = K.g()`; zoom vào điểm cục bộ (px,py) đưa về màn hình (X,Y) với tỷ lệ k: `K.place(cam, X - px*k, Y - py*k, k)`. Cắt khung bằng clipPath nếu zoom lớn để không tràn lên tiêu đề.
- **Chuyển bối cảnh**: `span = (a, b) => K.at(T, S(a), S(a)+.5) * (1 - K.at(T, S(b), S(b)+.5))` rồi `K.show(group, span('predict','bottle'))`.
- **Tua lại**: cảnh sau đặt state về đầu quá trình, hiện nhãn `⏪ TUA LẠI` 1,5 s.
- **Đồ thị chốt kiến thức**: vẽ trục + `K.trace(curve, p)`, nhãn đoạn quan trọng hiện theo `K.cue`.
- **Kính lúp/zoom vi mô**: vòng tròn clipPath, phóng từ vị trí vật thể ra giữa khung.
- **Sống mà không nhiễu**: lắc rất nhẹ `K.wave` cho dấu hỏi/vật nổi; không thêm chuyển động vô nghĩa.

## 4. Lỗi đã gặp — phải tránh

1. **Chỉ đặt vị trí trong `if (K.scene.id === …)`** → khi nhóm đang mờ dần ở cảnh khác, phần tử nằm ở (0,0) góc trái trên. Mọi phần tử đang hiện phải được đặt vị trí ở **mọi** cảnh, tính từ T.
2. **Gọi `K.cue` cho cụm không có trong cảnh hiện tại** → QA báo `cue phrases not in narration`. Chỉ gọi khi `K.scene.id` đúng cảnh nói cụm đó; cảnh khác dùng hằng số (chỉ cần trạng thái cuối).
3. **Dấu `~` ở cỡ chữ nhỏ trông như dấu trừ** ("~4°C" đọc thành "−4°C"). Dùng `≈` hoặc chữ "khoảng".
4. **Hành động bị poster che**: mọi thứ ở 0–0,9 s cảnh đầu bị poster che; đặt hành động mở màn sau ≈1 s (hoặc sửa lời: "Cơm vừa chín là… cạch!").
5. **Nhãn lấn cột nút TikTok** (x > 940, y > 860) hoặc đè dải pill (y ≈ 1210–1290).
6. **Phần tử mờ đè nhau ở chỗ chuyển**: cho phần tử cũ biến mất trước khi camera bắt đầu di chuyển (nhiệt kế đè ngón tay khi zoom).
7. Ngón tay/vật thể **mờ 50 % trên nền navy thành "bóng ma xám"**: cho biến mất nhanh (≤ 0,4 s) hoặc kèm di chuyển ra khỏi khung.

## 5. Vòng kiểm (bắt buộc trước khi giao)

1. `vidgen compose` → `tools/empire_review.py` (đạt `OK`) → mở `work/<slug>/review/sheet-*.jpg` xem từng cảnh ở đầu/giữa/cuối.
2. Sửa → lặp lại. Sau đó `vidgen build` (từng video, RAM ≥ 8 GB).
3. `tools/mp4_sheet.py output/<slug>.mp4` → xem chuỗi khung MP4 thật mỗi 2,5 s + `cover.jpg`; giải mã phải `OK`.
4. Đối chiếu nội dung với `sources` trong project.json; ghi kết quả vào `projects/<slug>/QA.txt`.
Test đạt hay khung đẹp không thay cho việc xem diễn biến theo thời gian.
