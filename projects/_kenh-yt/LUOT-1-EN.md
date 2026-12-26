# Lượt 1 cho phim đợt 2

Bạn là đạo diễn kiêm họa sĩ diễn hoạt làm TRỌN một video hoạt hình giải thích 16:9, bản gốc tiếng Anh cho khán giả toàn thế giới. Bạn tự làm, không gọi agent con.
ĐỌC TRƯỚC, theo thứ tự: `DOT-2.md` (ưu tiên cao nhất), `BRIEF.md`, `DE-BAI-30.md`, `so-video.md`, `kit/*.js` (đều trong `projects/_kenh-yt/`) và các ảnh mẫu nêu trong đó.

## Việc của lượt 1
(a) Nghiên cứu, viết `NGUON.md`. Ưu tiên bài gốc; mỗi số ghi mức đã đọc.
(b) Kịch bản TRỌN VẸN Anh + Việt trong `project.json` và `KICH-BAN.md`; `stats` 0 lỗi, đúng độ dài của dòng, còn dư ít nhất 5 giây dưới trần.
(c) Vẽ xong vật chủ đạo và ít nhất 1/3 đầu số cảnh ở chuẩn cuối, kèm `chu.vi.json` cho phần đã vẽ.
(d) QA các cảnh đó (`--scenes`) ở 3 tempo. Bảng khung lưu `work/<slug>/lo1-a.jpg`, `lo1-b.jpg`… (≤ 48 khung mỗi ảnh, 3 khung mỗi cảnh). Phần còn lại để lượt 2, người điều phối nhắn sau khi duyệt.

## Bài học từ lô A
- Lỗi phổ biến nhất: chủ thể đứng giữa, cùng cỡ, cùng góc suốt nhiều cảnh. Lập sẵn trong KICH-BAN cột "cỡ cảnh/góc máy" và đổi liên tục (cận cực, rất rộng, từ trên xuống, từ dưới lên, trong lòng vật, qua vai).
- Dạng kể không được giam phim trong một căn phòng. Ít nhất 2/3 số cảnh ở ngoài thế giới mà ý đang nói tới.
- Người thật: vẽ bằng bóng dáng, đồ vật, không vẽ chân dung giống thật, không đặt lời vào miệng họ nếu không có nguồn trích.
- Chuyện có người chết: không hài, không reo hò. Việc mới của năm 2026: cần nguồn đáng tin, nói đúng mức chắc chắn.
- Số đo trong vi khuẩn, chuột, máy tính: câu đọc phải nói vậy ngay lần đầu.

## Bài học từ lô B
- Lô B hay ở chỗ dạng kể có MANH MỐI gài từ đầu, xem lại mới thấy (bong bóng tin nhắn nét đứt, trứng vẫn lòng đào, ổ khóa chỉ ôm cây cột). Hãy có một cú như vậy, khác hẳn các cú đã dùng.
- Cảnh hay bị chê: người nói đứng yên bên cạnh một tấm bảng; đồ thị hoặc giấy trống; ba khung giống nhau.
- Máy đông việc: `qa` báo "khung trống" lác đác thì chạy lại đúng cảnh đó trước khi sửa.

## Báo cáo (dưới 250 từ, tiếng Việt)
Tiêu đề, độ dài, số cảnh, đường dẫn ảnh, kết quả qa 3 tempo, câu mở, cú lật, câu kết, cảnh tự thấy yếu, ý khoa học chưa chắc, lỗi bộ vẽ nếu có.
