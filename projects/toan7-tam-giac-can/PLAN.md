# Bài hình kinh điển lớp 7: tam giác cân (Video 4 trong sheet Empire)

- **Nguồn**: sheet `14fSvs5w…`, gid 1145473873, dòng VIDEO 4. Kênh trong lời: thầy Văn Allancia. Mẫu trong ô "MẪU": @dustin.dam/7721611392096455956.
- **Nghiên cứu mẫu**: xem `NGHIEN-CUU.md`.
- **Ý tưởng**: tam giác là một tờ giấy. Cắt đôi theo AM (cam và xanh), so từng cặp cạnh, gấp nửa trái úp khít lên nửa phải; chứng minh xong thì hai nửa về cùng một màu xanh lá.
- **Thẻ phong cách**: trang vở ô ly dựng trên mặt bàn vàng; mực xanh đen `#1B2A5B`, cam `#E8471C`, lam `#0B7CBD`, xanh lá `#0F8A58` = đã chứng minh, đỏ `#E03131` = điều cần chứng minh.
- **Chữ**: Phudu cho tiêu đề, Montserrat cho nội dung (theo sheet).
- **Thầy chibi**: vẽ bằng code ở `web/thay.js`, là nhân vật tạm vì chưa có ảnh thầy Văn. Có khẩu hình theo từng từ, chớp mắt, que chỉ.
- **Khác lời trong sheet**: phần "Yêu cầu" thêm ý "chứng minh hai tam giác ABM và ACM bằng nhau" cho khớp đề bài 3 ý ở cột bên cạnh. Còn lại giữ nguyên.
- **Vùng an toàn**: x 72–890, y 306–1400. `python soi.py` quét chữ ra ngoài vùng và chữ đè chữ.
- **Dựng**: `bash build.sh hai-dang` (Git Bash). Đổi giọng: đặt `voice/<tên>.wav` + `<tên>.timing.json` rồi `bash build.sh <tên>`; hình tự chạy theo.

## Bản nền tối (25/12/2026)
Người dùng: "đa phần có vẻ chuộng màu tối hơn". Dựng: `NEN=toi bash build.sh hai-dang` → `output/toan7-tam-giac-can-toi.mp4`. Cùng lời, giọng, chuyển động; bảng màu nằm ở đầu `web/film.js` (biến `D`): than `#15161B`, chữ ngà, cạnh đang xét phát sáng cam, xanh lá = đã chứng minh, thầy chibi có viền trắng kiểu nhãn dán.

## Bản v2 (2026-12-25)

Người dùng chuộng nền tối và đồng ý rút nhịp. Mở đầu còn khoảng 7 giây, bỏ câu L17, phim 69,5 giây. Dựng: `NEN=toi bash build.sh hai-dang-v2 5` → `output/toan7-tam-giac-can-toi.mp4`. Kịch bản và hình giờ theo v2, không dựng lại được bằng giọng `hai-dang` cũ. File sáng `output/toan7-tam-giac-can.mp4` vẫn là bản 79 giây.

## Bản v3 (2026-12-25)

- Nhân vật là sticker thầy Văn do người dùng gửi (`web/sticker.js`, ảnh rời trong `web/sticker/`), thay chibi vẽ bằng code (`web/thay.js`, không dùng nữa). Sticker chỉ nhún, nghiêng, nhảy nguyên hình; không chỉnh khuôn mặt.
- Chữ M đọc là "mờ" (`lines.json`; bản cũ `lines-v2.json`). Dựng: `NEN=toi bash build.sh hai-dang-v3 5`.
