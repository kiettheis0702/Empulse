# Video Casio dạng mô phỏng trên TikTok

Đối chiếu ngày 20/12/2026. Xem các khung rải dọc video, kiểm thêm một số đoạn có tiếng. Số xem, tim và lượt lưu lấy trực tiếp từ trang TikTok ở thời điểm tra cứu, có thể thay đổi và có số được nền tảng làm tròn. Chọn theo hình thức bài giảng, không suy ra hiệu quả của một cách dựng chỉ từ lượt xem.

**Giới hạn xác minh AI.** Trong 12 bài được kiểm, trường `IsAigc` đều là false, mô tả `AIGCDescription` trống. `ShowAIGC` một mình không chứng minh nguồn gốc. Chưa xác nhận được bài nào do AI sản xuất. Bảng dưới chỉ dùng 6 mẫu phù hợp về hình ảnh đồ họa, không dùng video người đứng lớp hay thao tác trên máy quay thật. Không nhận diện nhà cung cấp giọng qua cảm giác nghe.

| TikTok | Xem | Tim | Lưu | Quan sát có thể áp dụng |
|---|---:|---:|---:|---|
| [LXO · kỹ năng Casio](https://www.tiktok.com/@toanlxo/video/7706747732626656520) | 489.200 | 48.900 | 36.814 | Mục lục, tiêu đề gọn, LCD lớn và máy cùng một trục. Dùng cho bài tổng hợp. Xem [mốc từng mục](reel-lxo.md). |
| [Aurora · vectơ lớp 10](https://www.tiktok.com/@thuydungtoan/video/7711590907958627602) | 321.500 | 42.900 | 27.601 | 15–22 giây, từng phím đã bấm được giữ bên máy. Người xem chậm một nhịp vẫn lần lại được chuỗi phím. |
| [Toán Hiếu Liên · lỗi lượng giác](https://www.tiktok.com/@toanhieulien/video/7708249513672051986) | 219.000 | 19.900 | 9.445 | 0–4 giây cho thấy kết quả bất ngờ, 6–12 giây chỉ đúng chữ R và cách chuyển chế độ. Cuối clip có câu tự thử. |
| [BaiLearn · bản chất SHIFT SOLVE](https://www.tiktok.com/@bailearn.toan/video/7706504478760979713) | 213.100 | 20.500 | 7.687 | 33–40 giây diễn giải ý nghĩa giá trị khởi đầu, sau đó chuyển sang đồ thị. Chọn hình minh họa để giải thích tại sao máy cho kết quả đó. |
| [LXO · giới hạn](https://www.tiktok.com/@toanlxo/video/7717517481119649045) | 202.900 | 28.300 | 18.739 | Dãy bài nối cách bấm với lập luận. Nhấn vào phần biểu thức đang biến đổi và dọn máy ra khi cần chỗ cho lời giải. |
| [FlashStudy · đại số](https://www.tiktok.com/@anhgiaokid.thcs2026/video/7714981810685480213) | 166.000 | 22.200 | 15.809 | 32–39 giây có đề, LCD và phím theo nhóm, chuyển câu ngay sau khi chốt. Không coi thử một giá trị bằng máy là chứng minh đẳng thức. |

## Cách áp dụng trong dự án

- Bài giải thích một lỗi dùng `guided`. Đưa tình huống vào ngay khung đầu. Cho thấy đơn vị, dấu hoặc vị trí gây nhầm trước khi chỉ phím. Chuyển màu cùng với nhãn R/D để khi xem không phân biệt màu vẫn hiểu.
- Bài dạy quy trình giữ đề và dãy phím đã bấm. Bài tổng hợp theo LXO dùng `classic`. Không áp một kiểu nền hay một bố cục cho mọi chủ đề.
- Với góc, minh họa hình chiếu trên trục tương ứng. Đối chiếu [bảng Angle Unit, trang 13 trong PDF của Casio](https://www.casio.com/content/dam/casio/global/support/manuals/calculators/pdf/004-vi/f/fx-580VNX_VI.pdf#page=13). Không gắn nhãn sai cho giá trị tính bằng radian khi chính đề bài yêu cầu radian.
- Với câu tự thử, giữ câu hỏi đủ lâu, ghi đáp án mới lên cả hình và phụ đề đúng mốc mở đáp án. Không đặt đáp án ở khung đầu của câu hỏi.

Những video trên chỉ là tài liệu đối chiếu. Bản thử ở `projects/casio-fx580/kiem-tra-goc.json` có lời dẫn mới, hình tự vẽ bằng Canvas, nhạc tự tạo và giọng tổng hợp Edge. Không chèn đoạn nào từ TikTok.
