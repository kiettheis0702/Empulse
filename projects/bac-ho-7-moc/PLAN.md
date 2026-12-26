# 7 mốc vàng về Bác Hồ (Video 7, kênh @dgnlqda.empireteam)

- **Ý tưởng**: một tấm bản đồ hành quân; camera bay theo hành trình Sài Gòn → Versailles → Tours → Quảng Châu → Hương Cảng → Pác Bó → Hà Nội. Năm cuộn số khi bay, tới nơi thì ảnh tư liệu nở ra từ ghim.
- **Thẻ phong cách**: trắng `#FAFBF5`, xanh quân đội `#3E5A2C` / `#1D3016`, nhấn vàng `#FFD54A`; đỏ chỉ dùng cho lỗi sai ở đề thi, "hàng đầu" và cờ 1945. Tiêu đề Toony Sans Bold (đang thay bằng Lalezar, OFL), chữ phụ Bahnschrift. Phụ đề dạng băng tên vải.
- **Logo**: chỉ vương miện vàng, góc trái trên, tắt khi cờ đỏ sao vàng kín khung; có thêm trong ảnh đại diện kênh ở thẻ Follow.
- **Đổi font**: chép `ToonySans-Bold.ttf` vào `web/fonts/` rồi dựng lại, không phải sửa mã.
- **Ảnh**: nguồn và giấy phép từng ảnh trong `nguon-anh.json` (Wikimedia Commons, phạm vi công cộng). Ảnh chỉ chỉnh tông màu, tách nền chân dung, không sửa người. Tờ yêu sách và Luận cương là hình minh họa vẽ lại, không phải bản gốc.
- **Khác kịch bản gốc**: mốc 1930 thêm "Năm 1930" vì câu gốc không nhắc năm; "Tháng 12/1920" đọc là "Tháng mười hai cùng năm", "Tháng 5/1941" đọc là "Tháng năm cùng năm"; chữ trên hình giữ nguyên.
- **Dựng**: `bash build.sh final` (Git Bash). Soi khung: `VOICE=final python soi.py ra.jpg`. Mốc hình neo theo từ trong `voice/final.timing.json`.

## Vùng an toàn (cập nhật 24/12/2026)

Nội dung và vương miện: x 72-890, y 306-1400; phụ đề kết thúc ở y 1380. Đo từ video 7 đã đăng (mở bằng link trên điện thoại) gộp với app. Phép thu nhỏ `SK/SX/SY` ở `web/core.js`; `soi.py` vẽ vùng bị che.
