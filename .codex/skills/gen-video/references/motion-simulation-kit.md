# Bộ Dựng Chuyển Động & Mô Phỏng Bằng Code (`motion-kit.js` · `vidgen scaffold` · `vidgen qa`)

Tài liệu dành riêng cho phần **"tự làm gen video"** (sinh video hoạt họa/mô phỏng hoàn chỉnh từ ý tưởng bằng code HTML/SVG xác định theo thời gian, không cần quay sẵn và không bắt buộc tốn phí API ngoài).

---

## 1. Quy trình 4 bước Tự Làm Gen Video Chuẩn 2026

```powershell
# Bước 1: Khởi tạo khung project (chọn mode: empire | simulation | kinetic | vox | cinema)
.venv\Scripts\python -m vidgen scaffold <slug> --mode empire --title "Tiêu đề câu hỏi gây tò mò"

# Bước 2: Soạn kịch bản trong project.json + lập trình chuyển động trong visual.js (hoặc stage.js) rồi compose
.venv\Scripts\python -m vidgen compose projects/<slug>/project.json

# Bước 3: Kiểm định tự động đè chữ–chữ, chữ–hình (kể cả độ dày stroke & xoay) và vùng an toàn TikTok
.venv\Scripts\python -m vidgen qa projects/<slug>/project.json --widths 320,360,736
# (Với dòng Empire, chạy thêm: .venv\Scripts\python tools/empire_review.py projects/<slug>/project.json)

# Bước 4: Mở ảnh qa-sheet.jpg kiểm trực quan -> Dựng MP4 thật -> Giải mã kiểm tra MP4 cuối
.venv\Scripts\python -m vidgen build projects/<slug>/project.json
.venv\Scripts\python tools/mp4_sheet.py output/<slug>.mp4
```

---

## 2. Thư viện Mô phỏng `window.MK` (tự động gắn sẵn vào cả `window.EK` của Empire)

Mọi cảnh được `vidgen compose` tiêm sẵn `templates/_shared/motion-kit.js`. Tất cả hàm đều là **hàm thuần theo thời gian `T`**, tua tới/lùi ở bất kỳ frame nào cũng cho cùng trạng thái chính xác 100%:

| Hàm trong `MK` / `EK` | Công dụng thực chiến |
|---|---|
| `MK.cameraRig(svg, {x, y, w, h, cx, cy})` / `K.cameraRig(opts)` | Tạo camera 2D có **khung cắt `clipPath` tự động** để khi `zoom` lớn hình minh họa không bao giờ tràn lên tiêu đề hoặc phụ đề. Hỗ trợ `cam.focus(px, py, zoom)` và `cam.keyframes(T, [{t, x, y, zoom, rotate}, ...])`. |
| `MK.spring(T, t0, {stiffness, damping, mass})` | Chuyển động lò xo vật lý có độ nảy tự nhiên tính giải tích trực tiếp từ `T`. |
| `MK.pulse(T, t0, dur, amp)` | Nhịp nhấn phóng nhẹ `0 → amp → 0` khi lời đọc chạm từ khóa. |
| `MK.axes(parent, opts)` + `ax.plot(fnOrPts, opts)` | Hệ trục tọa độ Toán/Lý/Kinh tế kèm đường cong vẽ dần, hạt sáng bám mũi đường cong và nhãn đọc giá trị động (`readoutFmt`). |
| `MK.scaleBalance(parent, {x, y, arm, drop})` | Cân đòn hai đĩa vật lý: thanh đòn nghiêng góc `deg` trong khi hai đĩa treo vẫn giữ phương thẳng đứng (`bal.left`, `bal.right` chứa vật thể đặt lên cân). |
| `MK.lens(parent, {r, stroke, fill})` | Kính lúp phóng đại vi mô (`clipPath` tròn + đường gióng đứt nét nối từ tâm vật thể `(tx, ty)` ra kính `(lx, ly)`). |
| `MK.brace(parent, x1, y1, x2, y2, label, opts)` | Dấu ngoặc nhọn đo khoảng cách / độ chênh lệch kiểu Manim (`brace.update(p)`). |
| `MK.geoAngle(parent, vx, vy, ax, ay, bx, by, opts)` | Cung góc hình học hoặc ký hiệu góc vuông `∟` tại đỉnh `(vx, vy)`. |
| `MK.gauge(parent, {x, y, r, min, max, unit})` | Đồng hồ cung tròn đo phần trăm / nhiệt độ / tốc độ kèm số nhảy ở tâm. |
| `MK.flowGraph(parent, nodes, edges, opts)` | Sơ đồ khối hệ thống: các nút bật ra theo thứ tự và hạt tín hiệu chạy dọc dây nối. |

> **Quy tắc thiết kế quan trọng**: Khi tự tạo `<rect>` hoặc `<circle>` làm nền bọc cho chữ bên trong một nhóm `<g>`, đặt thuộc tính `'data-vg-bg': '1'` để bộ kiểm `vidgen qa` hiểu đó là nền nhãn có chủ đích (bộ kiểm vẫn tự động bắt lỗi nếu chữ tràn ra ngoài lòng hộp/vòng tròn đó!).

---

## 3. Bộ Kiểm Định Va Chạm `vidgen qa` kiểm những gì?

Được xây dựng trực tiếp từ các lỗi thực tế ghi trong `AGENTS.md`:
1. **`out_of_frame` & `safe_zone_tiktok`**: Chữ tràn khỏi khung hoặc lấn vào cột nút tương tác bên phải TikTok (`x > 945, y > 860`) / dải caption đáy.
2. **`text_overlap`**: Hai khối chữ HTML hoặc SVG đè lên nhau ở bất kỳ thời điểm chuyển cảnh / scale / overshoot nào.
3. **`text_overflows_container`**: Chữ/số nằm trong vòng tròn hoặc thẻ nhãn nhưng bị tràn ra ngoài viền lòng chứa.
4. **`text_hits_stroke` & `text_hits_shape`**: Chữ đè lên đường đồ thị, mũi tên hoặc hình minh họa (tính cả nửa độ dày nét vẽ `stroke-width / 2` và lấy mẫu tọa độ thực sau ma trận xoay `getScreenCTM()`, không chỉ dùng bounding box thô của nhóm).
5. **Đa độ rộng (`--widths 320,360,736`)**: Kiểm tra bố cục responsive sau khi font `Be Vietnam Pro` đã nạp xong.
