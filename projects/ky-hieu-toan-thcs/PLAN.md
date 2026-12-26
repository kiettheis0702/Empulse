# 40+ ký hiệu toán học lớp 6–9 (Video 3 trong sheet Empire)

- **Nguồn**: sheet `14fSvs5w…`, tab gid 1145473873, dòng VIDEO 3. Video mẫu @empireteamhsa/7721357881638948104 (nền đen, chữ vàng, mỗi trang một công thức) chỉ để biết thể loại; người dùng yêu cầu làm đẹp hơn.
- **Ý tưởng**: một ống đất nặn bóng (three.js) biến hình liên tục thành 54 ký hiệu. Mỗi ký hiệu tự diễn nghĩa bằng bi, khối, vòng (bi gộp thành phép cộng, gạch vàng chém vào dấu bằng thành dấu khác, bi −3 bật khỏi tập ℕ, đường tròn lăn ra số Pi). Học xong thì ký hiệu rơi xuống đáy khung, cuối bài bay lên thành bảng 4 trang để chụp màn hình.
- **Học từ video ký hiệu nhiều view trên YouTube**: đánh số từng ký hiệu (Digital Genius, 3,2 triệu), ký hiệu gắn với nốt nhạc (MathMotion, 1,2 triệu), ký hiệu có tính cách (Math Symbols Band).
- **Thẻ phong cách**: mỗi nhóm một màu nền đặc (đỏ `#E8452C`, xanh dương `#2B50E8`, xanh lá `#0A8A5B`, tím `#6D3BE0`, hồng `#DB2F78`, cam `#D9600A`), mở bài vàng `#FFC928`, bảng cuối kem `#FFF3DC`; ký hiệu màu kem, nét cần nhớ màu vàng.
- **Chữ**: Phudu cho tiêu đề, Montserrat cho nội dung (theo sheet).
- **Logo**: chỉ vương miện. Bản vàng gốc ở phần giới thiệu và cảnh kết, bản kem nhỏ góc phải ở sáu nhóm.
- **Câu thêm so với sheet** (`them` trong `lines.json`): L07 phần trăm, L11 đồng nhất và tỉ lệ thuận, L15 tập con, L20 lũy thừa, L23 vô cực, L29 S, V, độ, L32 n(A). Các ký hiệu này có ở cột chữ trên hình nhưng thiếu trong lời đọc.
- **Vùng an toàn**: x 72–890, y 306–1400, phụ đề tới y 1380.
- **Dựng**: `bash build.sh final` (Git Bash). Soi khung: `VOICE=final python render.py sheet ra.jpg 0 150 2`. Nét ký hiệu ở `web/glyphs.js`, phần diễn ở `DM` trong `web/film.js`, lời ở `mk_lines.py`, phụ đề ở `cap.py`.
