# Bộ khung 3 video HSA 2027 (style theo `video-khong-nhac.mp4` người dùng gửi 26/12/2026)

Mỗi video chỉ gồm `projects/<slug>/film.js` + `film.css`. Khung lo sẵn: nền lưới phối cảnh, chuyển cảnh nhiễu TV + quét thẻ có vạch vàng, tiêu đề, danh sách đánh số, vương miện gắn góc thẻ, cảnh kết thẻ kênh, tiếng động. Ví dụ sống: `projects/hsa-2027-de-an/film.js`.

## Viết cảnh
`FILM({scenes:()=>[ {...}, ... , CTA({...}) ]})`. Cảnh: `id`, `from` (giây bắt đầu, thường `at('L03')`), `kicker`, `title:[dòng vàng, dòng trắng]`, `card:{tone:'paper'|'dark', head, note, html, foot}`, `items:[{at, html}]` (chữ trong `<b>` là vàng), `hi:[[selector, từ giây, đến giây]]` (tô vàng ô `.o`), `tick(t, el)` (chuyển động riêng), `html`/`build(el)` (vẽ tự do), `glow`.
- `at('L04','hai mươi',1,-.1)`: giây giọng đọc tới cụm từ thứ n trong dòng. Lấy từ `lines.json`. Mọi mốc hình phải lấy bằng `at()`/`end()`, không ghi số giây cứng: giọng thật sẽ thay mốc ước lượng.
- `P(t,a,d,ease)` tiến độ 0–1; `win(t,a,b)` bật rồi tắt; `lerp`, `EB` (nảy), `EIO`; `st(el,{...})` gán style; `sfx(giây,'tên',mức)` gọi trong `scenes()` (tên file trong `assets/sfx`).
- Hình phải là hàm thuần của `t`: không CSS animation/transition, không `Date`, không `Math.random`.

## Khung toạ độ (trước khi thu nhỏ vào vùng an toàn)
Nội dung trong x 97–983, y 215–1425. Thẻ: 97,557 rộng 886 cao 556; ruột thẻ dùng được 818 × ~400 khi có `head` và `foot`. Danh sách bắt đầu y 1146, mỗi dòng 72, tối đa 4 dòng, mỗi dòng tối đa khoảng 24 ký tự.

## Chuẩn hình
- Giữ đúng ngôn ngữ mẫu: nền đen, giấy kem, vàng, Phudu cho tiêu đề và số, Montserrat cho chú thích. Không thêm màu mới ngoài biến trong `kit.css` (`--do`, `--luc` chỉ để báo giảm/đúng).
- Mỗi cảnh, thẻ phải **minh họa bằng hình có chuyển động theo lời** (số đếm, lịch, thanh thời gian, đồng hồ, công tắc, hồ sơ…), không chỉ vài ô chữ sáng lên. Cứ 2–3 giây có một thay đổi. Hai cảnh liền nhau không dùng cùng một bố cục thẻ.
- Danh sách là ý rút gọn, không chép nguyên lời đọc. Không để rơi một từ lẻ xuống dòng, không tách từ ghép (dùng `&nbsp;`).
- Chữ nhỏ nhất 22px (trước thu nhỏ). Không emoji; biểu tượng vẽ bằng SVG.
- Số liệu chỉ lấy từ `nguon/DU-KIEN.md`. Lịch 2027 luôn có chữ "dự kiến" trên thẻ.

## Lệnh (Git Bash, đứng ở `projects/_kenh-hsa`, `export PYTHONUTF8=1 P=<slug> VOICE=nhap; PY=../../.venv/Scripts/python`)
- `$PY make_timing.py <slug>` mốc ước lượng; `$PY make_timing.py <slug> hai-dang` khi đã có giọng.
- `$PY render.py stills ra.jpg "1,2.5,4" 5` · `$PY render.py sheet ra.jpg 0 20 1 7` · `$PY render.py full ra.png 12.3` (`PHU=0` bỏ khung đỏ vùng TikTok che).
- `$PY soi.py` phải ra `SẠCH`. Chỉ gắn `data-qa="bo"` cho chữ trang trí cố ý.
- `bash build.sh <slug> <nhap|hai-dang> 4` dựng MP4.
