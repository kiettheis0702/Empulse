# Nhật ký phong cách video Empire

Đọc trước khi thiết kế một video Empire mới, rồi thêm một dòng khi giao. Mục đích: video sau **khác** video trước về
bảng màu, định dạng và chỗ đặt logo. Người dùng (19/12/2026): “mở chat nào cũng có 1 kiểu video này, đặc biệt là
thanh nửa phần trên kèm màu… tôi kh muốn điều này xảy ra ở các lần sau”.

## Đã dùng quá nhiều: không dùng lại khi người dùng không yêu cầu
- Nền navy / xanh đêm (`#0B1E33`, `#0f2236`, `#1C2740`…) kẻ lưới + một màu nhấn vàng-cam Empire.
- Thanh trên cùng cố định: logo EMPIRE TEAM + pill nhãn + thanh tiến độ chia đoạn.
- Khuôn slide lặp ở mọi cảnh: nhãn nhỏ → tiêu đề 2 dòng to (dòng 2 màu vàng) → khối thẻ/giấy bên dưới.
- Watermark vương miện nền, badge series góc trái, thanh tiến độ có vương miện chạy (kit `empire/vi-sao`).

## Cách chọn hướng mới
1. Xem bảng dưới; tránh bảng màu và định dạng của 3 dòng gần nhất.
2. Chọn định dạng theo nội dung, ví dụ: một cú máy liền mạch trên một vật thể; khung chat / thông báo điện thoại;
   bàn học nhìn từ trên (flat lay); trang báo / tạp chí; bản đồ; mô phỏng thí nghiệm; quiz đoán trước; kinetic type;
   ảnh/video thật + chú thích; giấy kẻ ô viết tay.
3. Bảng màu theo chủ đề và định dạng (nền sáng, pastel, giấy, ảnh thật, đen-trắng + 1 màu…). Màu vàng Empire chỉ cần ở logo.
4. Logo/vương miện gốc (`assets/brand/empire/logo-original.png`) xuất hiện ở một khoảnh khắc có chủ đích, đủ to.
5. Ghi “thẻ phong cách” vào `projects/<slug>/PLAN.md` và thêm dòng dưới đây.

## Nhật ký
| Ngày | Slug | Bảng màu | Định dạng / bố cục | Logo | Phản hồi |
|---|---|---|---|---|---|
| 23/10/2026 | empire-visao-01..03 | navy `#0B1E33` kẻ lưới + vàng | kit `empire/vi-sao`: badge góc, tiêu đề 2 màu, thanh tiến độ | góc trên + watermark | kit chờ duyệt, về sau bị chê giống template |
| 26/11/2026 | empire-onthi-vl11-test | kit Empire | template mỏng trên kit | góc trên | “hơi xấu”, giống template cũ |
| 19/12/2026 | empire-62-hinh-hoc | xanh đêm `#1C2740→#0A0E16` + lưới + vàng | trang công thức theo cảnh | logo mờ nền | — |
| 19/12/2026 | ulaw-2027-dgnl | navy `#0f2236` + giấy ngà + vàng | thanh trên cùng (logo + pill + tiến độ), slide tiêu đề + tờ giấy | thanh trên + cảnh kết | **bị chê: dính template Empire, “thanh nửa phần trên kèm màu”** |
| 20/12/2026 | empire-62-hinh-hoc-giong-1-nhanh | Giữ màu của bản đã duyệt | Bổ sung phép ghép hình, mô hình khối, thiết diện, mặt tròn xoay vào 71 cảnh có sẵn | Giữ vị trí gốc, giảm độ đậm hình chìm | Người dùng yêu cầu chỉnh trực tiếp bản cũ |
| 20/12/2026 | empire-62-hinh-hoc-giong-1-nhanh | Giữ bảng màu của dự án | 11 cảnh đổi lời, nhãn đọc sớm, lát cắt ở 52–53 | Dời logo và đếm số vào vùng an toàn | Chỉnh trên bản có sẵn |
| 22/12/2026 | 2k10-mot-nam-sau | than ấm `#121113`, nét ngà, cam kênh `#FF9417`, xanh `#69B4FF` | người que vẽ tay nét rung, 15 cảnh ẩn dụ, chữ hai dòng phía trên | chỉ vương miện vàng: nhỏ ở đỉnh khung suốt video, cuối bài hạ xuống thành logo kết; vương miện trên cột cờ; logo kênh trong điện thoại và mặt trời | bản đầu thiếu logo Empire, người dùng nhắc; bản 2 theo góp ý của team: bỏ chữ EMPIRE TEAM dài, chỉ để vương miện nhỏ, hạ hình và chữ 80 px, thêm bản nền sáng `#FFFAF0` để so |
| 22/12/2026 | 2k10-no-luc-ao | thật: giấy ô ly nhiều màu; ảo: tím dither, nét lệch hồng–lam | người que giữa hai thế giới: trang vở và trò chơi điểm ảnh nhìn qua kính VR | chỉ vương miện vàng nhỏ ở đỉnh khung và cảnh kết | người dùng khen hiệu ứng đẹp, giữ hình; bản final đổi câu mở đầu, rút nghỉ, rút câu kết |
| 22/12/2026 | 2k10-di-truoc-mot-buoc | phong cảnh phẳng nhiều màu, từ bình minh sang đêm sao rồi lại bình minh | hai người que khăn vàng và khăn xanh, cách một bước thành cách một ngọn núi | chỉ vương miện vàng nhỏ ở đỉnh khung và cảnh kết | người dùng khen hiệu ứng đẹp, giữ hình; bản final đổi câu mở đầu, rút nghỉ, rút câu kết |
| 22/12/2026 | 2k10-khong-all-in | giấy bìa thủ công nhiều màu, phụ đề băng giấy kem | sân khấu rối giấy: dây kéo, que kem, kẹp gỗ, người que khớp đinh ghim | vương miện treo chỉ, cuối bài rơi xuống thành logo kết | người dùng khen hiệu ứng đẹp, giữ hình; bản final đổi câu mở đầu, rút nghỉ, rút câu kết; có poster ghi học phí |
| 22/12/2026 | 2k10-no-luc-ao-den, 2k10-di-truoc-mot-buoc-den, 2k10-khong-all-in-den | nền đen `#121113`, nét ngà, cam `#FF9417`, xanh `#69B4FF`, giống 2k10-mot-nam-sau | người que nét phấn, mỗi cảnh một ý, chuyển cảnh mờ chồng, phụ đề Nunito | vương miện vàng nhỏ ở đỉnh khung và cảnh kết | team góp ý: cả loạt về một format nền đen, bớt rối, chậm lại, nhạc nhỏ hơn, câu Follow đủ kịch bản; ba bản nhiều màu phía trên bị thay |
