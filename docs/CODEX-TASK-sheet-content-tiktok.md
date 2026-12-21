# Việc cho Codex: đưa dữ liệu content TikTok tham khảo lên Google Sheet

Ngày giao: 23/10/2026 · Người yêu cầu: chủ dự án Empire · Repo: gen-video

## 1. Mục tiêu

Ghi dữ liệu content của **5 kênh TikTok tham khảo** (người dùng đã chọn) vào Google Sheet dưới đây,
**mỗi kênh một tab**, kèm một tab **Tổng quan**, để người dùng xem kênh nào làm dạng nội dung gì và dạng nào hiệu quả.

- Sheet: https://docs.google.com/spreadsheets/d/1Uj8jFdRFlc4gXUjkoUqYiMfKLidRjPu_mSRQd_oYD5w/edit?gid=0#gid=0
- Hiện trạng (kiểm 23/10/2026): sheet trống, tên mặc định "Bảng tính không có tiêu đề", một tab `gid=0` trống, link xem công khai.
- Chỉ dùng 5 kênh sau, **không tự thêm kênh khác** (người dùng đã dừng việc mở rộng kênh):

| Tab | Kênh | Handle | Link |
|---|---|---|---|
| BaiLearn | BaiLearn Toán Học | @bailearn.toan | https://www.tiktok.com/@bailearn.toan |
| Tram Dung Toan Hoc | Trạm Dừng Toán Học | @tiemtoantuduy | https://www.tiktok.com/@tiemtoantuduy |
| 29edu | Trung tâm luyện thi 29edu | @29education | https://www.tiktok.com/@29education |
| AIducation Vat Ly | VẬT LÝ với AIducation | @aiducation.funny6 | https://www.tiktok.com/@aiducation.funny6 |
| Aiducation Official | Aiducation Official | @aiducation.official0 | https://www.tiktok.com/@aiducation.official0 |

## 2. Dữ liệu đã có sẵn (không cần cào lại)

Thư mục `research/tiktok-2026-10-23/`:

| File | Nội dung |
|---|---|
| `sheet/Tong quan.csv` | Bảng so sánh 5 kênh (dòng 1–6) + một dòng trống + bảng so sánh dạng nội dung (dòng 8–22) |
| `sheet/BaiLearn.csv` (79 dòng), `sheet/Tram Dung Toan Hoc.csv` (120), `sheet/29edu.csv` (53), `sheet/AIducation Vat Ly.csv` (45), `sheet/Aiducation Official.csv` (221) | Mọi video của từng kênh, xếp theo lượt xem giảm dần |
| `items-<handle>.json` | Dữ liệu gốc từ API TikTok (lượt xem, thích, bình luận, chia sẻ, lưu, thời lượng, ngày đăng, caption) |
| `transcripts-<handle>.json` | Phụ đề tự động (WebVTT) của 10 video mỗi kênh: top 8 theo view + 2 video ở mức trung vị |
| `build_sheet.py` | Sinh lại toàn bộ CSV từ hai loại file trên (không truy cập mạng) |

CSV mã hoá UTF-8 có BOM, tiếng Việt có dấu. Số liệu là ảnh chụp lúc ~09:00 ngày 23/10/2026 (giờ Việt Nam).
Sinh lại khi cần sửa phân loại: `.venv\Scripts\python -X utf8 research/tiktok-2026-10-23/build_sheet.py`.

Cột của mỗi tab kênh (giữ đúng thứ tự):
`Hạng (theo view) · Ngày đăng · Nội dung (caption) · Dạng nội dung · Môn · Thời lượng (giây) · Lượt xem · Thích · Bình luận · Chia sẻ · Lưu · % Lưu / xem · % Chia sẻ / xem · Hook ~7 giây đầu (phụ đề tự động) · Hashtag · Link`

- `Dạng nội dung` là phân loại tự động theo từ khoá caption (+ hook nếu có), xem `RULES` trong `build_sheet.py`. Đây là bản đầu, có thể sai vài video.
- `Hook` chỉ có cho 10 video/kênh. Vài hook TikTok trả về bản tự dịch sang tiếng Anh, đã ghi chú "(phụ đề TikTok tự dịch sang tiếng Anh)".
- `% Lưu / xem`, `% Chia sẻ / xem` đã là số phần trăm (2.17 nghĩa là 2,17%), không phải tỉ lệ 0–1.
- Video ảnh (carousel) có `Thời lượng` trống và link dạng `/photo/`.

## 3. Cấu trúc sheet cần tạo

1. Đổi tên tab `gid=0` thành **Tổng quan** (không xoá, giữ link `gid=0`), ghi `sheet/Tong quan.csv` vào từ ô A1.
2. Thêm 5 tab đúng tên ở bảng mục 1, ghi CSV tương ứng từ A1.
3. Định dạng mỗi tab: hàng 1 in đậm + nền nhạt + cố định (freeze) hàng 1; bật bộ lọc cho vùng dữ liệu; cột số định dạng phân cách nghìn;
   cột caption và hook bật xuống dòng (wrap) với độ rộng vừa phải; cột Link để dạng link bấm được.
4. Tab Tổng quan: thêm khối ghi chú ngắn bên dưới hai bảng (mục 4), ghi rõ ngày chốt số liệu và giới hạn.
5. **Không** đổi tên file trừ khi người dùng đồng ý (gợi ý tên: "Empire – Phân tích content TikTok tham khảo").

Lưu ý khi ghi giá trị (Sheets phân tích dữ liệu như người gõ tay):
- Caption bắt đầu bằng `=`, `+`, `-`, `@` phải ghi dạng text (thêm `'` đứng đầu hoặc dùng chế độ RAW), nếu không Sheets hiểu là công thức.
- Cột `Ngày đăng` (YYYY-MM-DD) giữ dạng ngày; cột số ghi số thật, không ghi chuỗi.
- Không đổi phân số `% Lưu / xem` thành định dạng phần trăm của Sheets (sẽ thành 217%). Nếu muốn định dạng %, chia 100 trước.

## 4. Nội dung ghi chú cho tab Tổng quan

Ghi ngắn gọn (mỗi ý 1 dòng):

- Số liệu chốt ~09:00 23/10/2026; lượt xem là số TikTok hiển thị, video có tuổi khác nhau; chưa có dữ liệu giữ chân/nguồn traffic.
- Dạng mạnh nhất về lượt xem: Trend/game đời sống (trung vị ~81K) nhưng ít lưu (0,5%).
- "Lưu lại / tổng hợp công thức" (~67K) có tỉ lệ lưu cao nhất (~5%); "Đề thi / câu chặn" (~58K).
- "Hiện tượng (series)" (~30K) có tỉ lệ chia sẻ cao nhất (~3,3%) và nhiều bình luận.
- Yếu: ảnh carousel, "lý thuyết mỗi ngày", quảng bá app, meme đời sống (trung vị 1–4K).
- 29edu đăng chưa tới 1 video/tuần nhưng có view trung vị cao nhất (78K): chất lượng hơn số lượng.
- Phân loại dạng nội dung là tự động theo từ khoá; hook chỉ có cho 10 video/kênh.

## 5. Cách ghi vào Google Sheet

Ghi vào **đúng file trên** (giữ nguyên link). Không tạo spreadsheet mới để né việc sửa file cũ.

Thứ tự ưu tiên:
1. Công cụ/connector Google Sheets có sẵn trong môi trường của bạn (đọc metadata → `addSheet`/`updateSheetProperties` → ghi values → định dạng bằng `batchUpdate`).
2. Google Sheets API bằng thông tin xác thực **người dùng cấp** (ví dụ service account + `gspread`, người dùng phải chia sẻ quyền sửa sheet cho email service account). Không tự tạo tài khoản, không nhập mật khẩu.
3. Nếu không có quyền ghi: dừng và báo người dùng. Có thể đề nghị họ tự nhập: Sheets → Tệp → Nhập → Tải lên từng CSV → "Chèn trang tính mới" (hoặc "Thay thế trang tính hiện tại" cho tab Tổng quan).

## 6. Kiểm tra trước khi báo xong

- Đọc lại sheet: có đúng 6 tab với tên ở mục 3; mỗi tab kênh có 1 hàng tiêu đề + số video bằng CSV (29edu 53, AIducation Vat Ly 45, Aiducation Official 221, BaiLearn 79, Tram Dung Toan Hoc 120); Tổng quan có 22 hàng như CSV (kể cả 2 hàng tiêu đề và 1 hàng trống) + khối ghi chú.
- Dấu tiếng Việt hiển thị đúng; caption không bị biến thành công thức; số liệu là số (sắp xếp/lọc được); ngày là ngày.
- Mở ngẫu nhiên 2 link mỗi tab, link đúng video của kênh đó.
- Báo người dùng: link sheet (không đổi), các tab đã tạo, giới hạn dữ liệu (ngày chốt, phân loại tự động, hook 10 video/kênh).

## 7. Nếu người dùng muốn cập nhật số liệu mới hoặc transcript đủ mọi video

Không bắt buộc cho việc này. Ghi lại để làm sau:
- Đã dùng Chrome DevTools: mở trang kênh với script chặn bắt phản hồi `/api/post/item_list` khi cuộn trang (xem `research/tiktok-2026-10-23/scrape_channel.js`); mỗi video có URL phụ đề WebVTT trong `video.claInfo.captionInfos` (chọn bản `vi`, `isOriginalCaption`).
- TikTok bật **CAPTCHA** sau nhiều lượt truy cập. **Không tự giải hoặc vượt CAPTCHA**; dừng và nhờ người dùng tự giải trong cửa sổ trình duyệt, hoặc đợi lúc khác.
- yt-dlp cần `curl_cffi` (giả lập trình duyệt) và vẫn bị chặn sau vài lượt; tìm kiếm/hashtag/video liên quan của TikTok cần đăng nhập.
- Lấy xong thì chạy lại `build_sheet.py` rồi ghi đè dữ liệu các tab (giữ tên tab và định dạng).
