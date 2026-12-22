# Khung kịch bản lời đọc

Hai video đã đăng (Hiện tại hoàn thành, Quá khứ đơn) dùng cùng một khung. Dài khoảng 750–800 chữ, ra 3 phút 00 đến 3 phút 15 giây ở tốc độ +15% (Video 2: 772 chữ, 3 phút 08 giây). Kit in ước lượng thời lượng mỗi lần chạy `make_scenes.py`.

## Giọng văn

- Chị Mai xưng "chị", gọi "các em" (đôi khi "nhiều bạn"). Câu ngắn, thân thiện, hay kết bằng "nhé!".
- Mỗi ý đi theo nhịp: nêu quy tắc bằng tiếng Việt → "Ví dụ như sau:" → câu tiếng Anh → dịch nghĩa tiếng Việt.
- Không giảng lan man. Một câu lời tương ứng một thứ hiện trên hình.

## Khung 5 phần

| Đoạn | Câu mẫu (đã dùng) | Cảnh |
|---|---|---|
| Hook | "Hệ thống toàn bộ kiến thức thì quá khứ đơn." / "Ba phút tổng ôn tất tần tật về thì hiện tại hoàn thành!" | 1 cảnh, 2–3 giây, thẻ tiêu đề + vương miện EMPIRE TEAM + tem 2K12 |
| Vấn đề + lộ trình | "Thì … là chủ điểm ngữ pháp quan trọng nhưng cũng khiến nhiều bạn dễ nhầm lẫn về công thức, cách dùng và … Cùng chị Mai hệ thống lại những kiến thức trọng tâm để chinh phục thì này nhé!" | 1 cảnh: giấy note câu hỏi bay đi, danh sách 01–05 hiện lần lượt |
| 01 Cách dùng | "Thứ nhất, các em cần nắm chắc cách dùng của thì … Thì này được sử dụng trong hai trường hợp chính." Rồi mỗi trường hợp: "Trường hợp một: diễn tả … Ví dụ như sau: `<en>…</en>` [dịch]." | 1 cảnh mở + 1 cảnh mỗi trường hợp |
| 02 Công thức | "Thứ hai, các em phải ghi nhớ công thức … nhé! Công thức gồm ba dạng." Khẳng định / phủ định / nghi vấn đọc bằng lời ("chủ ngữ cộng …"). Ví dụ ba dạng cùng một câu. "Các em lưu ý nhé, …" | 1 cảnh mở + ví dụ + lưu ý (2–4 cảnh) |
| 03 Phần riêng của chủ điểm | Quá khứ đơn: chia động từ có quy tắc / bất quy tắc. Hiện tại hoàn thành: since và for. "Thứ ba, các em cần phân biệt … Đây là phần rất quan trọng khi làm bài tập." | 1 cảnh mở + 1–2 cảnh |
| 04 Dấu hiệu nhận biết | "Thứ tư, đừng quên những dấu hiệu nhận biết của thì … Một số từ và cụm từ thường gặp bao gồm: `<en>yesterday</en>`, hôm qua. `<en>Last night</en>`, tối hôm qua. …" | 1–2 cảnh, mỗi dấu hiệu một thẻ đóng dấu |
| 05 Lỗi sai thường gặp | "Thứ năm, các em cần tránh bốn lỗi sai thường gặp." Mỗi lỗi: "Lỗi một: … Ví dụ câu sai như sau: `<en>She were happy.</en>` Phải sửa thành `<en>She was happy</en>`." | 1 cảnh mở + 1 cảnh mỗi lỗi (+ 1 cảnh "nhớ kĩ" nếu có quy tắc chung) |
| Tổng kết | "Cuối cùng, hãy ghi nhớ thật chắc cách dùng, công thức, … và những lỗi sai thường gặp để vận dụng tốt thì … vào bài tập nhé!" | 1 cảnh, ô tick theo lời |
| CTA | "Đừng quên lưu video và `<en>follow</en>` Mai Tiếng Anh để cùng chị Mai chinh phục kiến thức ngữ pháp từ cơ bản đến nâng cao!" | 1 cảnh, nút LƯU VIDEO + FOLLOW |

Video 2 (Quá khứ đơn) chia thành 21 cảnh như sau:

1. hook
2. intro
3. p1 (mở phần 01)
4. th1
5. th2
6. p2 (mở phần 02)
7. ví dụ
8. to be
9. lưu ý
10. p3 (mở phần 03)
11. có quy tắc
12. bất quy tắc
13. dấu hiệu
14. p5 (mở phần 05)
15. lỗi 1
16. lỗi 2
17. lỗi 3
18. lỗi 4
19. nhớ kĩ
20. tổng kết
21. CTA

Lời của từng cảnh có trong [examples/qua_khu_don.py](../examples/qua_khu_don.py).

## Cắt lời thành cảnh

- Một cảnh mang một ý: một trường hợp, một bộ công thức, một lỗi. Cảnh dài 2–15 giây. Ý dài hơn 15 giây thì tách làm hai cảnh.
- Câu mở phần ("Thứ hai, …") luôn là đầu một cảnh mới. Cảnh đó dùng `bighead`, trừ khi nội dung cần chỗ ngay từ y 37rem; khi đó dùng `head` (xem visual-kit.md).
- Cụm từ dùng làm mốc hình (`data-at`) phải nằm nguyên văn trong lời của cảnh đó, đúng như giọng sẽ đọc. Ví dụ dùng `data-at="vê hai"`, không dùng `data-at="V2"`.
- Đặt mốc vào những cụm có nghĩa và chỉ xuất hiện một lần trong cảnh: "khẳng định", "phủ định", "câu sai", "phải sửa". Nếu cụm lặp lại, thêm `data-nth="1"` để lấy lần thứ hai.

## Khi người dùng đưa kịch bản sẵn

1. Giữ nguyên nội dung kiến thức, thứ tự và các ví dụ.
2. Chỉ sửa cho giọng đọc, theo [voice-and-subtitles.md](voice-and-subtitles.md):
   - bọc tiếng Anh bằng `<en>`;
   - đổi ký hiệu thành lời;
   - viết phiên âm Việt cho nhãn ngữ pháp;
   - đổi từ tiếng Anh đứng lẻ thành câu trọn vẹn;
   - viết năm bằng chữ.
3. Kiểm lại kiến thức trước khi dựng. Nhãn trên hình phải đúng ngữ pháp. Ví dụ "He / She / It → thêm s → has" từng làm học sinh hiểu thành "haves"; nhãn đúng là "He / She / It dùng has".
4. Liệt kê cho người dùng mọi chỗ đã đổi so với kịch bản gốc.
