# Phân tích video hướng dẫn bấm máy của LXO

[Reel gốc của LXO](https://www.facebook.com/reel/4745833695639209/) dài 178,5 giây, khung dọc 1440 × 2560, 30 fps, âm thanh stereo. Mở đầu là mục lục 24 kỹ năng, có khung nhấn cột đầu. Trong bản video tại đường dẫn này chỉ có 11 mục được làm mẫu. Mục cuối vẫn đang hiển thị nghiệm khi hết clip.

## Nhịp của bản gốc

Các mốc xấp xỉ được đo trên vùng tên mục ở 5 khung/giây, kết hợp xem màn hình và thao tác. Dò cắt toàn khung bằng `vidgen dissect` cho 0 điểm cắt cứng vì phần lớn hình giữ nguyên.

| Thời gian | Nội dung thực sự nhìn thấy |
|---|---|
| 0–8,5 s | Tên bài xuất hiện dần. Hai cột liệt kê 24 mục, phân màu số học, đại số, giải tích, vectơ và thống kê. Khung cam chọn cột bên trái. |
| 8,5–21,2 s | Chia có dư. Khoảng 12,9 s xuất hiện chỉ báo A, sau đó ký hiệu ÷R. Khoảng 15,7 s có thương 289 và dư 3. |
| 21,2–40,8 s | GCD với hai số, sau đó lồng hai lần để tìm ước của ba số. |
| 40,8–52,4 s | LCM của 12 và 18 ra 36. |
| 52,4–64,6 s | Nhập số, bấm bằng, dùng FACT để hiện các thừa số và số mũ. |
| 64,6–88,8 s | So sánh Int và Intg. Ví dụ âm cho thấy điểm khác nhau. |
| 88,8–101,8 s | Đổi định dạng Fix, tính lại rồi dùng Rnd với Ans. Kết quả có thể hiển thị dạng phân số. |
| 101,8–115,2 s | Lần lượt giai thừa, chỉnh hợp và tổ hợp. |
| 115,2–132 s | Tổng Σ. Con trỏ đi từ biểu thức sang cận dưới rồi cận trên. Minh họa cả bình phương và lũy thừa. |
| 132–144 s | Tích Π. Biểu thức chứa phân số, màn hình giữ cả hai cận khi hiện kết quả. |
| 144–158 s | CALC. Thay nhiều giá trị vào một đa thức, dòng nhập biến có nền đảo màu. |
| 158–178,5 s | SOLVE cho 2ˣ = x². Khoảng 166,7 s thấy nghiệm 2, khoảng 173,5 s thấy nghiệm 4 sau khi đổi giá trị đầu. Hai nghiệm này không phải toàn bộ nghiệm thực. |

## Cách dựng có thể tái sử dụng

- Phông gần đen, lưới phối cảnh mảnh ở trên và dưới, trục máy giữ yên hơi lệch trái. Hình chuyển chủ yếu nhờ nhấp phím, ký tự mới, con trỏ và sự thay đổi nội dung màn hình.
- Đo tại 13,43 s, khung LCD lớn rộng khoảng 73% chiều ngang, ở khoảng 23–40% chiều cao. Máy rộng khoảng 30%, nằm từ khoảng 40% đến 77% chiều cao. Phần số thứ tự xanh, tên cam đậm, dòng phím vàng chân chữ nằm trên LCD. Không có dòng phụ đề liên tục che bàn phím.
- Khi bấm, một phím sáng cam. Chỉ báo A hoặc S, ký tự, ô nhập và đáp án ở hai nơi thay đổi cùng nhau. Nhịp giữa các phím trong một cụm nhanh hơn khoảng nghỉ giữa câu hỏi và kết quả.
- Có lời giảng tiếng Việt, nhạc nền, hiệu ứng mở bài, chuyển mục và tiếng bấm. Không đủ căn cứ từ video để xác định phần mềm giả lập, công cụ dựng hoặc nguồn giọng.

## Các lựa chọn ở bản minh họa mới

`projects/casio-fx580` dùng 11 ví dụ mới. Mục lục chia hai lượt để đọc được trên điện thoại. Màn hình lớn khoảng 78% bề ngang, thân máy khoảng 35%. Tên phím đang bấm được phóng lớn bên hông. Câu hỏi dùng chung vị trí với dòng phím tắt, lần lượt xuất hiện. Hai LCD lấy hình từ cùng một vùng đệm. Không dùng lại ảnh, logo LXO, tem, giọng hay nhạc của Reel.

Bài làm tròn đặt cuối để chế độ Fix không gây nhầm ở bài tiếp theo. Mục tổ hợp chọn một ví dụ, hai dạng giai thừa và chỉnh hợp cũng có trong thư viện. Các phép Σ, Π, CALC và SOLVE giới hạn ở biểu thức ghi trong [bảng hỗ trợ](operations.md). Đây là minh họa sư phạm, không chạy firmware của máy.

Đối chiếu [hướng dẫn fx-580VN X của Casio](https://www.casio.com/content/dam/casio/global/support/manuals/calculators/pdf/004-vi/f/fx-580VNX_VI.pdf) và [danh sách hàm theo máy](https://support.casio.com/global/vi/fx/manual/fx-580VNX_VI/function_calculations/).
