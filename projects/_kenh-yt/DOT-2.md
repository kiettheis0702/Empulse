# Đợt 2: bổ sung cho BRIEF.md (chỗ nào khác nhau thì theo tệp này)

## 1. Khán giả toàn thế giới, bản gốc tiếng Anh
Kênh nhắm view quốc tế: MỘT bản hình, nhiều đường tiếng lồng. Vì vậy:
- `project.json` có `"lang": "en"`, `title` tiếng Anh. Mỗi cảnh:
  - `narration`: tiếng Anh cho giọng đọc, số viết bằng chữ, **không có chữ số**. `display`: câu thật cho phụ đề (được dùng chữ số). Cùng số câu.
  - `vi`: bản tiếng Việt cùng ý, để chủ kênh duyệt và để lồng tiếng. Viết tự nhiên như người Việt kể, không dịch từng chữ, **không có chữ số**, và **đọc vừa trong cảnh** (`stats` báo lỗi nếu dài quá). `vi_display`: bản có chữ số, cùng số câu với `vi`; bỏ qua nếu giống hệt.
- Tiếng Anh dễ: câu ngắn, từ thông dụng, nghe một lần là hiểu. Hài bằng tình huống, **không chơi chữ, không thành ngữ, không tham chiếu riêng của một nước**, vì phải lồng được ra 15–20 tiếng. Đơn vị mét, ki lô gam, độ C.
- Viết tiếng Anh trước như người bản ngữ viết kịch bản, không dịch từ tiếng Việt.
- Neo hình `s.at/s.on('…')` dùng cụm từ trong `narration` tiếng Anh. Chọn cụm quan trọng, tránh neo dày từng chữ, vì tiếng lồng khác sẽ lệch một chút trong cảnh. Mỗi cảnh phải trọn một ý để lồng tiếng nào cũng khớp ở mức cảnh.
- **Chữ trên hình bằng tiếng Anh, càng ít càng tốt**: ưu tiên số, ký hiệu, biểu tượng, hình. Khoảng một nửa số cảnh không có chữ nào. Mỗi cụm tối đa 4 từ. Tắt tiếng và che chữ vẫn hiểu được chuyện. Số viết kiểu Anh: `enNum(12345.6,1)` ra `12,345.6`.
- `chu.vi.json`: bảng `{"English on screen": "Tiếng Việt"}` cho MỌI chuỗi chữ trên hình (kit tự tra khi dựng `--chu vi`; chuỗi phải y hệt, kể cả `\n`). Con số thuần không cần. Thử bằng `shot <slug> --chu vi`.
- Học từ kênh TOI (nhiều video 5–35 triệu view, lồng 15 tiếng): tiêu đề một câu ai cũng hiểu ngay, kiểu "What If…" hoặc một điều nghe vô lý; gọi người xem là "you"; vào thẳng tình huống ở giây đầu; mỗi phút nâng mức cược. Chỉ học cách đặt vấn đề, không lấy nhân vật hay cốt truyện của họ. Vẫn giữ dạng kể riêng của phim bạn.

## 2. Độ dài
Theo cột "Dài" trong `DE-BAI-30.md`: L = 10:00–11:15 (khoảng 1.500–1.700 từ), M = 8:45–9:45 (khoảng 1.300–1.480 từ). `stats` mới là số quyết định.

## 3. Không trùng
Đọc bảng "Đã dùng gì" trong `so-video.md` và cả bảng `DE-BAI-30.md`: không lặp câu mở, cú lật, câu kết, bối cảnh, vật dẫn. Không chép hàm vẽ từ `projects/yt-*/src/` khác; được đọc một phim để hiểu cách dùng kit. Đừng mở phim bằng "This is…", "Imagine…", "Have you ever wondered…".

## 4. Lỗi đã gặp ở đợt 1, tránh từ đầu
- `floor(...)%n` ra số âm khi thời gian còn trước mốc, làm màu thành undefined và phim không dựng được. Luôn `max(0, …)` trước khi lấy phần dư hay chỉ số mảng.
- Khung trống trong 0,5 giây đầu cảnh; cảnh trên 6 giây chỉ có một bố cục (cần 2–3 pha); ba cảnh liền nhau cùng khuôn "chủ thể giữa, nhãn góc" hoặc cùng tông màu; nền trống quanh chủ thể ở cảnh cận.
- Mặt nhân vật chồng nhau, tay rời thân, vật lơ lửng, chữ bị che ở tempo 0,85 hoặc 1,2.
- Hook yếu: 3 giây đầu phải có chuyện đang xảy ra, chủ thể to.
- Nửa sau phim nghèo hơn nửa đầu. Chia công đều. Cảnh kết là hình nhớ được, gọi lại hình mở đầu, không phải bảng chữ.
- Nhân vật chung là đom đóm Dom: 3–6 cảnh, chỉ khi nó làm một việc có ích cho ý đang nói. Không gọi tên nó trong lời.

## 5. Khoa học
Mỗi con số trong lời có dòng trong `NGUON.md`, ghi rõ đã đọc bài gốc, tóm tắt hay nguồn thứ cấp. Ước lượng tự tính thì ghi phép tính. Nghiên cứu trên chuột, trong đĩa, bằng mô hình thì lời phải nói vậy.

## 6. Tệp
Như BRIEF mục 2, thêm `chu.vi.json`. `KICH-BAN.md` viết tiếng Việt cho chủ kênh đọc: bảng cảnh gồm id · lời Anh · lời Việt · hình làm gì; 3 tiêu đề tiếng Anh kèm nghĩa; mô tả YouTube tiếng Anh; ý tưởng ảnh bìa; chỗ `[CHỦ KÊNH ĐIỀN: …]`. Ảnh mẫu để tự so mức: `work/yt-ho-den/mp4-sheet.jpg`, `work/yt-kien/mp4-sheet.jpg` (đã duyệt) và `work/_kenh-yt/mau/<id>.jpg`.

## 7. Làm việc
- Dựng theo cụm 8–12 cảnh: vẽ, `shot`, tự nhìn ảnh, sửa, rồi mới sang cụm sau. Soi `strip` ít nhất 8 chỗ khó.
- Mọi lệnh kz.py chạy ở nền trước (foreground), chờ xong rồi đi tiếp. Lệnh lâu thì chia `--scenes` cho nhỏ. Hàng đợi trình duyệt chung cho cả 10 agent nên có lúc phải chờ.
- Tệp nháp chỉ đặt trong `work/<slug>/`. Chỉ sửa trong `projects/<slug>/` và `work/<slug>/`; `kit/`, `kz.py` chỉ đọc. Không render MP4, không commit, không API trả phí, không chạy giọng, không tắt tiến trình của người khác, không gọi agent con.
- **QA trước khi nộp cả phim:** `stats` lỗi 0; `qa` ĐẠT ở 0.85, 1.0, 1.2; `khung` ĐẠT ở 0.85, 1.0, 1.2; `qa --chu vi` không có chữ tràn; `trung` không còn trùng.
