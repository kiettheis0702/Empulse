# Cấu hình cảnh và đồng bộ phím

Trong `projects/<slug>/project.json`, giữ project do `vidgen scaffold <slug> --mode casio` sinh ra và thay `scenes`. Mỗi cảnh có `id` duy nhất. Chỉ cảnh đầu được phép là `kind: "hook"` với `title` ngắn, `narration` và danh sách lấy tự động từ các cảnh sau. Mỗi trang mục lục chứa tối đa 6 dòng. Những cảnh còn lại dùng cấu trúc sau.

```json
{
  "id": "uoc",
  "kind": "casio",
  "op": "gcd",
  "args": [48, 80],
  "expect": "16",
  "narration": "Bấm an pha, nhân. Nhập bốn mươi tám. Bấm síp rồi đóng ngoặc để gõ dấu phẩy. Nhập tám mươi, đóng ngoặc, bấm bằng. Ước chung lớn nhất là mười sáu.",
  "sync": {"1":"an pha", "2":"nhân", "3":"nhập bốn", "5":"síp", "6":"đóng ngoặc để", "7":"nhập tám", "9":"đóng ngoặc bấm", "10":"bấm bằng"}
}
```

## Các trường hợp đã dựng

Máy ở Calculate, nhập và xuất dạng toán học. Từng cảnh bắt đầu với màn hình trống. CALC và SOLVE giữ giá trị x của ví dụ trước. Khi cần đổi định dạng, để `round_ln` cuối hoặc nói rõ cần về Norm trước ví dụ kế tiếp.

| op | args | Phím và phạm vi |
|---|---|---|
| degree | ["cos", 60] | Bắt đầu với kết quả tính theo radian. SHIFT MENU 2 1, AC, nhập lại ở chế độ độ. Hỗ trợ cos của 60, 90, 120, 180 độ, sin của 30, 90, 150, 180 độ hoặc tan của 45, 135, 180 độ. |
| remainder | [37, 6] | ALPHA và phím phân số. Hai số nguyên dương đến 99999, thương dương. `expect` là `"6, R=1"`. |
| gcd, lcm | [48, 80] | ALPHA × hoặc ALPHA ÷. Hai số nguyên dương đến 99999. Dấu phẩy dùng SHIFT và phím đóng ngoặc. |
| factor | [144] | Số nguyên 2–99999, bấm = rồi SHIFT °′″. `expect` là `"2⁴×3²"`. |
| int, intg | [-3.6] | ALPHA + lấy phần nguyên về 0, ALPHA − lấy số nguyên lớn nhất không vượt quá đầu vào. Dùng phím (−) để nhập số âm. |
| factorial | [5] | SHIFT x⁻¹ cho giai thừa từ 0 đến 13. |
| npr, ncr | [9, 3] | SHIFT × cho chỉnh hợp, SHIFT ÷ cho tổ hợp. 1 ≤ n ≤ 99, 0 ≤ k ≤ n. |
| sum, product | ["x²", 1, 10] | SHIFT x cho tổng, ALPHA x cho tích. Biểu thức x hoặc x², cận nguyên từ 0 đến 999. Phím ▶ chuyển lần lượt đến cận dưới và trên. |
| calc | [3, 4] | Tính x² + bx tại x. b nguyên từ 2 đến 99, x nguyên từ −999 đến 999. |
| solve | [36, 5, -5] | x² = a với a chính phương dương đến 99999 và một hoặc hai mốc nguyên khác 0 từ −999 đến 999. ALPHA CALC nhập dấu bằng, SHIFT CALC gọi SOLVE. `expect` đối chiếu nghiệm ở lần cuối. |
| round_ln | [5, 2] | SHIFT MENU 3 1 chọn Fix, nhập số chữ số thập phân, tính ln(a), rồi SHIFT 0 Ans ) =. a nguyên 2–99, số chữ số 1–3. `expect` là phân số tối giản hoặc số nguyên. |

Các phép trả kết quả nguyên giới hạn 10 chữ số. Khi vượt phạm vi, đổi ví dụ khi người dùng cho phép hoặc mở rộng `trace` trong `vidgen/casio.py`, bổ sung màn hình và phím trong `film.js`, thêm ca kiểm thử với hướng dẫn đúng máy. SOLVE thật dùng phương pháp Newton và có thể không hội tụ. Mô phỏng chỉ minh họa hai nhánh nghiệm đã biết của x² = a. Không dùng cho phương trình tùy ý.

## Căn thao tác theo lời

Xem trước thứ tự từng phím mà không tạo giọng.

```powershell
.\.venv\Scripts\python -c "from vidgen.casio import trace; print(*enumerate(trace('gcd',[48,80]),1),sep='\n')"
```

`sync` đánh số từ 1, kể cả từng chữ số và phím SHIFT, ALPHA. Giá trị là giây cục bộ hoặc cụm từ xuất hiện trong lời đọc. Khi cụm lặp, ghi cụm dài hơn hoặc dùng `{"phrase":"bấm bằng","occurrence":2}` cho lần thứ hai. Thiếu vị trí hoặc cụm trùng chưa phân biệt sẽ báo lỗi trước khi gọi giọng. Có thể bỏ bớt mốc để nội suy. Gắn ít nhất phím đầu, phím chức năng, phím chốt và điểm đổi nghĩa quan trọng. Mốc đảo thứ tự hoặc quá sát sẽ bị chặn. Trường `casio_labels` ở cấp dự án đổi lời phiên âm thành nhãn phím trước khi chia dòng SRT. Ưu tiên cụm dài hơn. Kiểm lại từ đồng âm khi sửa lời.

Với `degree` và `guided`, thêm `"challenge": {"at":"giờ bạn", "reveal":"ra âm một chưa", "degrees":180}` ở cấp cảnh để thử lại cùng hàm với góc khác. Góc phải nằm trong danh sách của hàm đó. Chờ ít nhất 1,3 giây sau khi ra kết quả chính và 1 giây giữa hai mốc câu thử. Đặt `reveal` vào đầu lời bật mí, để tách phụ đề khỏi câu hỏi. Xem [thiết lập góc fx-580VN X](https://www.casio.com/content/dam/casio/global/support/manuals/calculators/pdf/004-vi/f/fx-580VNX_VI.pdf#page=13).

Dùng [trang Casio về GCD](https://support.casio.com/global/vi/fx/manual/fx-580VNX_VI/function_calculations/divisor_multiple/divisor.html), [Int và Intg](https://support.casio.com/global/vi/fx/manual/fx-580VNX_VI/function_calculations/integer_exceed/) và [hướng dẫn đầy đủ](https://www.casio.com/content/dam/casio/global/support/manuals/calculators/pdf/004-vi/f/fx-580VNX_VI.pdf) để đối chiếu.
