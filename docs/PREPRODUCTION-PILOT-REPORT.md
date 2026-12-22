# Báo Cáo Triển Khai & Đo Lường Pilot: Tiền Kỳ & Duyệt Bản Nháp Trong Studio Hub

Ngày nghiệm thu · 18/11/2026  
Đối chiếu theo đặc tả: [`CODEX-TASK-preproduction-review.md`](CODEX-TASK-preproduction-review.md)

---

## 1. Kiến trúc đã bàn giao

| Thành phần | Đường dẫn | Trách nhiệm chính |
| --- | --- | --- |
| **Bộ dựng Animatic Offline** | [`vidgen/animatic.py`](../vidgen/animatic.py) | Ghép sơ đồ/ảnh/clip local + khung phác thảo Storyboard Sketch + dải lời đọc theo từng nhịp câu (`cues`) + âm thanh 48 kHz thành MP4 H.264 (`540×960 @ 20fps`, keyframe dày `-g 10`) + `.srt` + `contact-sheet.jpg`. Tự gỡ biến API ngoài và khóa proxy ở luồng nháp; kiểm nghiêm ngặt file hỏng bằng `PIL` + `ffprobe`. |
| **Quản lý Tiền kỳ, Revision & Handoff** | [`vidgen/preprod.py`](../vidgen/preprod.py) | Quản lý phiên tiền kỳ không phá hủy `project.json` nguồn, bảng Reference (tách bạch `content_source` và `style_sample`, tích hợp `vidgen dissect`), tài sản dùng chung xuyên cảnh (`shared_assets`), trạng thái duyệt (`pending` / `needs_work` / `approved`), cờ kiểm nhịp nối khi đổi thứ tự (`transition_check_needed`), ghi chú neo theo `(revision_id, scene_id, scene_offset_sec)`, khóa phiên bản và xuất gói bàn giao (`project.json`, `STORYBOARD.md`, `OPEN-NOTES.md`, `plan.json`, `diff.json`). |
| **API & Tác vụ bất đồng bộ** | [`studio_hub/server.py`](../studio_hub/server.py) · [`studio_hub/jobs.py`](../studio_hub/jobs.py) | Hệ endpoint `/api/preprod/*` (`list`, `session`, `voice-check`, `create`, `save`, `import`, `scene-status`, `view`, `notes`, `dissect-ref`, `render`, `voice-local`, `approve`, `handoff`) an toàn đa luồng kể cả khi job cũ hoàn tất muộn sau job mới. |
| **Giao diện Tiền kỳ trên Hub** | [`studio_hub/static/index.html`](../studio_hub/static/index.html) · [`app.js`](../studio_hub/static/app.js) · [`styles.css`](../studio_hub/static/styles.css) | Tab **Tiền kỳ & Animatic**: trình phát 9:16 kèm Safe-Zone, thanh timeline đa cảnh theo thời lượng thực (hỗ trợ cả phím mũi tên), tự lưu chỉnh sửa đang nhập trước khi dựng/chốt (`PP_DIRTY`), đánh dấu mẫu học nhịp theo từng cảnh (`style_ref_ids`), ghim ghi chú theo khung hình, đối chiếu ghi chú cũ sang bản mới, kiểm sẵn sàng model giọng local kèm mẫu nghe trực tiếp, xem Diff trước khi cập nhật `project.json` nguồn. Đạt `0` cảnh báo `impeccable detect` và kiểm thử E2E trên Chrome thật (`320px–1440px`). |
| **Pilot hoàn chỉnh** | [`projects/empire-cot-den-bong/`](../projects/empire-cot-den-bong/project.json) | Ví dụ **“Đo chiều cao cột đèn bằng bóng”** (Empire · Toán THCS) gồm `preprod.json` (`v1`, `v2`, ghi chú đối chiếu, sạch URL tạm), bộ sơ đồ hình học local, lời đọc 48 kHz, gói bàn giao bảo toàn đầy đủ `cover`/`chapter`/`pill`/`takeaway` và `visual.js` đạt `vidgen qa --widths 320,360,736` + `tools/empire_review.py`. |
| **Bộ kiểm thử hồi quy** | [`vidgen/tests/test_preprod.py`](../vidgen/tests/test_preprod.py) · [`studio_hub/tests/test_preprod_api.py`](../studio_hub/tests/test_preprod_api.py) | 12 bài kiểm thử chuyên sâu: bảo toàn SHA-256 project gốc, bảo toàn trường mở rộng `extra_data` & lọc sạch URL tạm, hủy hiệu lực duyệt đúng cảnh bị ảnh hưởng (kể cả khi đổi `shared_assets`, mốc `full_track_markers` hoặc gắn voice nháp mới), đánh dấu nhịp nối khi đổi thứ tự, chặn mạng tuyệt đối với API key giả, chặn traversal `..` & biến thể đường dẫn `style_sample`, chống đè file trùng tên khi bàn giao, dịch/kẹp/lược timecode ghi chú qua `v1 → v2`, job cũ về đích muộn, render lỗi giữ bản tốt trước đó, báo thiếu model local và dọn `work/`. |

---

## 2. Kết quả đo lường Pilot thực tế

### 2.1. Kịch bản Pilot Empire (`empire-cot-den-bong` — “Đo chiều cao cột đèn bằng bóng”)

| Chỉ số đo Pilot | Kết quả thực đo | Ghi chú chi tiết |
| --- | --- | --- |
| **Thời gian từ mở Brief + tài sản có sẵn → Bản phát thử `v1`** | **`~0,05 phút` (`2,8 giây` render)** | Ghép 3 ảnh/sơ đồ local + 1 khung phác thảo (`answer`) + 4 file lời đọc 48 kHz thu sẵn thành `animatic-v1.mp4` (`40,70s`, `mean -19,8 dB`, `peak -4,0 dB`). (Nếu tính cả bước tổng hợp mới lời đọc 48 kHz bằng VoxCPM2 local offline từ kịch bản chữ: `~3,1 phút`). |
| **Số vòng sửa lời/hình sau duyệt (`post_review_edit_cycles`)** | **`1 lượt` (`v1 → v2`)** | Tại `v1` (`18,10s`, tức `+1,4s` trong cảnh `compare-shadows`), ghim ghi chú yêu cầu tăng tương phản nét tam giác sang đỏ/xanh và làm nổi cung góc nắng; đồng thời nối dài cảnh `measure` với ví dụ chiều muộn. |
| **Độ dịch mốc thời gian & bám phiên bản của ghi chú** | **`16,70s → 20,55s` (`+3,85s`)** | Khi cảnh `measure` kéo dài thêm `3,85s` ở `v2` (`total = 44,55s`), cảnh `compare-shadows` tự dịch lên `20,55s`; ghi chú gốc `v1 @ 00:18.1` vừa mở lại đúng khung hình cũ của `v1`, vừa chiếu sang mốc tương ứng `v2 @ 00:21.95`. |
| **Tỷ lệ tận dụng hình & voice có sẵn (`coverage`)** | **Hình: `3/4` cảnh (`75%`) · Voice: `4/4` cảnh (`100%`)** | 3 cảnh đầu dùng hình/sơ đồ local (`streetlamp-photo.png`, `diagram-measure.png`, `diagram-similar-triangles.png`); cảnh `answer` giữ phác thảo ở bước tiền kỳ rồi chuyển sang đồ họa động `EK.visual` khi bàn giao dựng thật. |
| **Chi phí API phát sinh (`vidgen plan --json`)** | **`0` request trả phí (`0đ`)** | Toàn bộ bước xem nháp, sửa revision và xuất gói bàn giao chạy 100% offline trên máy. |
| **Kiểm định sau bàn giao sang `vidgen`** | **`QA OK` (33 trạng thái @ `320, 360, 736, 1080px`) · `empire_review OK` (17 khung)** | Không đè chữ–chữ, không chạm nét hình học, nằm trọn trong vùng an toàn TikTok. |

### 2.2. Đối chiếu ca Bespoke ngoài Empire (`hieu-ung-zeigarnik-2026`)
- Mở từ project có sẵn giữ nguyên mặc định **`bespoke`** (sân khấu tối, không gắn nhận diện vương miện Empire).
- Dựng `animatic-v1.mp4` (`57,55s`) hoàn toàn offline trong `~3,4 giây`; mã băm SHA-256 của `projects/hieu-ung-zeigarnik-2026/project.json` và `film.js` giữ nguyên tuyệt đối `100%`.

---

## 3. So sánh với quy trình cũ & Đề xuất bước tiếp theo sau Pilot

| Khía cạnh | Cách làm trước đây (vào thẳng `film.js`/`visual.js` + `vidgen build`) | Luồng Tiền kỳ mới trong Studio Hub |
| --- | --- | --- |
| **Thời gian thấy bản chạy có hình + tiếng đầu tiên** | Phải viết xong code chuyển động SVG/3D rồi chạy Chrome chụp từng frame (~1,5–3 phút render + công code motion). | **2,8–3,5 giây** từ ảnh phác/sơ đồ tĩnh và file thu, nghe được ngay nhịp câu và chỗ chậm. |
| **Chi phí sửa câu chữ hoặc đổi cấu trúc cảnh** | Sửa lời/đổi thứ tự làm lệch mốc `cue` trong `visual.js`/`film.js`, phải căn lại code chuyển động nhiều lần. | Chốt xong lời, thứ tự và sơ đồ ở `v1 → v2` rồi mới viết code motion 1 lần duy nhất trên bản đã khóa (`v2`). |
| **Trao đổi yêu cầu sửa với AI / người dựng** | Mô tả cảm tính theo trí nhớ (“đoạn tam giác gần cuối hơi mờ”). | Neo chính xác `cảnh compare-shadows, v1, 00:18.1 (+1.4s trong cảnh)` và mở lại được `v1` bất kỳ lúc nào. |

### Quyết định kỹ thuật cho giai đoạn kế tiếp
1. **Thư viện Asset / Đạo cụ dùng chung theo Series (`Series Asset Library`) — Nên ưu tiên trước:** Pilot Toán/Lý của Empire thường lặp lại các đạo cụ chuẩn (thước đo, mặt đất, nguồn sáng, nhân vật, bảng quy ước màu). Nâng `shared_assets` từ cấp từng project lên kho dùng chung theo series sẽ tăng tỷ lệ tận dụng hình sẵn từ `75%` lên gần `100%`.
2. **Trình so sánh 2 Player song song (`Side-by-Side Comparison Viewer`) — Chưa cấp thiết ngay:** Nhờ thanh chuyển nhanh `v1` ↔ `v2` kèm nút nhảy timecode đối chiếu (`Gốc: v1 @ 00:18.1 → v2 @ 00:22.0`), người duyệt một mình đã kiểm tra thay đổi rất nhanh mà chưa cần tốn diện tích màn hình cho hai khung video dọc cạnh nhau. Chỉ cần mở rộng khi phát sinh nhu cầu so A/B hai biến thể chuyển động tinh vi ở khâu hậu kỳ.
