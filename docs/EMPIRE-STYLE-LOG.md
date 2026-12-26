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
| 23/12/2026 | bac-ho-7-moc | trắng `#FAFBF5` + xanh quân đội `#3E5A2C`/`#1D3016`, nhấn vàng, đỏ chỉ cho cờ 1945 | bản đồ hành quân, camera bay theo hành trình, năm cuộn số, ảnh tư liệu nở ra từ ghim, phụ đề băng tên vải | chỉ vương miện vàng góc trái trên, tắt ở cảnh cờ; có trong ảnh đại diện kênh ở thẻ Follow | người dùng yêu cầu tông trắng – xanh quân đội, vương miện không chữ, tham khảo @cosendaysu; chờ duyệt |
| 24/12/2026 | asean-6-moc | trắng `#FAFBF5` + xanh quân đội, nhấn vàng (cùng bộ với bac-ho-7-moc), đỏ cho nhầm lẫn và Việt Nam | bản đồ Đông Nam Á sáng dần theo năm gia nhập, phim tư liệu lễ ký 1967, bậc thang 5–10 thành viên, nhà ba trụ cột, thẻ TỪ KHÓA | chỉ vương miện vàng góc trái trên; có trong ảnh đại diện kênh ở thẻ Follow | người dùng yêu cầu làm cùng kiểu Video 7; đã duyệt 24/12 |
| 24/12/2026 | 3-chien-luoc | trắng `#FAFBF5` + xanh quân đội (cùng bộ với bac-ho-7-moc); màu mã hóa: xanh, đỏ, vàng cho ba chiến lược | ba lá bài tráo nhau, thẻ chương có biểu đồ quân Mỹ, đội hình người lính "lực lượng chủ yếu", bản đồ cắm cờ giải phóng, dấu THẤT BẠI, bảng so sánh | chỉ vương miện vàng góc trái trên | người dùng yêu cầu làm tiếp Video 9 cùng loạt; chờ duyệt |
| 24/12/2026 | 3-chien-luoc-cat-giay | giấy báo đen trắng ngả kem + một màu đỏ | cắt dán giấy 3D (three.js, skill paper-collage-film): mỗi chiến lược là một áp phích, thất bại thì bị tay xé lộ lỗ hình Việt Nam, máy quay lao qua lỗ sang chiến lược sau; chữ cắt rời, phụ đề dải giấy | chỉ vương miện, dán ở cảnh kết | bản thử kiểu khác của Video 9, cùng giọng với 3-chien-luoc; chờ duyệt |
| 24/12/2026 | ky-hieu-toan-thcs | mỗi nhóm một màu nền đặc (đỏ, xanh dương, xanh lá, tím, hồng, cam), ký hiệu màu kem, nét nhấn vàng | ống đất nặn 3D biến hình liên tục thành 54 ký hiệu, bi và khối diễn nghĩa, ký hiệu rơi gom ở đáy rồi thành bảng tổng kết | chỉ vương miện: bản kem nhỏ góc phải, bản vàng ở phần giới thiệu và cảnh kết | mẫu nền đen chữ vàng chỉ để tham khảo thể loại; chờ duyệt |
| 25/12/2026 | toan7-tam-giac-can | trang vở ô ly trắng, mặt bàn vàng, mực xanh đen; cam và lam cho hai nửa, xanh lá = đã chứng minh, đỏ = cần chứng minh | tam giác bằng giấy ghim nửa trên, tách đôi rồi gấp khít; bài làm hiện từng dòng nửa dưới; thầy chibi vẽ bằng code có khẩu hình, que chỉ | vương miện vàng, không chữ: to giữa phần mở đầu và kết, góc phải trên khi giảng (người dùng nhắc thiếu logo 26/12) | người dùng: đa phần chuộng màu tối hơn; làm thêm bản nền than, cạnh phát sáng (`-toi`), chờ duyệt |
| 25/12/2026 | casio-7-thao-tac | nền than, bàn tối, màn LCD xanh nhạt phóng to; vàng = phím đang bấm, xanh lá = đúng, đỏ = sai, cam = tên kênh | máy fx-580VN X vẽ vector bấm theo từng từ, dãy phím hiện bên phải, bảng 7 phím ở cuối; thầy chibi chỉ que theo phím | vương miện vàng, không chữ: to giữa phần mở đầu và kết, góc phải trên khi giảng (người dùng nhắc thiếu logo 26/12) | bản nháp, chờ duyệt |
| 26/12/2026 | ky-hieu-toan-thay-van | nền than, thẻ ký hiệu màu đặc theo nhóm (cam, xanh dương, lục, tím, hồng, xanh lam), vàng = điểm cần nhớ | chồng thẻ học lật nhanh, thầy Văn đứng cạnh thẻ, bảng minh họa phẳng bên dưới; mở bài điểm 10 tụt dần theo cặp ký hiệu dễ nhầm | vương miện vàng, không chữ: to giữa phần mở đầu và kết, góc phải trên khi giảng (người dùng nhắc thiếu logo 26/12) | bản nháp, chờ duyệt |
| 26/12/2026 | hsa-2027-de-an | nền đen, sàn và trần lưới phối cảnh; kem và vàng ánh kim, đỏ chỉ cho cảnh báo | số thứ tự → tiêu đề hai dòng → thẻ minh họa → danh sách dồn dần; quyết định đóng dấu, bảng chấm điểm 150 ô, đồng hồ 90 giây | vương miện vàng: to ở mở đầu và kết, đội góc thẻ khi giảng; logo chìm trên sàn lưới | người dùng yêu cầu theo kiểu video V-ACT mẫu, không nhạc; giọng Hải Đăng; bản nháp, chờ nghe duyệt |
| 26/12/2026 | hsa-2027-5-dot | nền đen, sàn và trần lưới phối cảnh; kem và vàng ánh kim, đỏ chỉ cho cảnh báo | cùng khung; số 6 đổi thành 5, trục thời gian hai kỳ chồng nhau, bảng 5 đợt, cung nối 28 ngày | vương miện vàng: to ở mở đầu và kết, đội góc thẻ khi giảng; logo chìm trên sàn lưới | người dùng yêu cầu theo kiểu video V-ACT mẫu, không nhạc; giọng Hải Đăng; bản nháp, chờ nghe duyệt |
| 26/12/2026 | hsa-2027-dang-ky | nền đen, sàn và trần lưới phối cảnh; kem và vàng ánh kim, đỏ chỉ cho cảnh báo | cùng khung; tờ lịch "?" bị xé tới tháng 1, hai bước tài khoản và ca thi, trục kỳ 2026, danh mục hồ sơ đếm 5/5 | vương miện vàng: to ở mở đầu và kết, đội góc thẻ khi giảng; logo chìm trên sàn lưới | người dùng yêu cầu theo kiểu video V-ACT mẫu, không nhạc; giọng Hải Đăng; bản nháp, chờ nghe duyệt |
