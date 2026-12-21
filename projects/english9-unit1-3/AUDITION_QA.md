# Mẫu video có giọng Marin — 03/11/2026

Trạng thái: ĐÃ XUẤT MP4 MẪU 22,105 giây, 2 cảnh mở đầu. Chưa tạo toàn bộ video 28 cảnh. Mẫu còn cần người dùng nghe đánh giá giọng.

Phê duyệt: “vậy chạy rồi ghép tiếng vô video tiếng anh thử đi”; chạy đúng 1 sample request từ plan SHA `0391750b081eb4b15f0ae70b3637accd1bd42349fd8aede2d31716db143003de`, ngân sách dự phòng $0.05. Sau đó người dùng cho phép riêng mẫu này render dưới 8 GB, một luồng. Thực tế lúc bắt đầu render còn 8,19 GiB; một browser/page và một encoder thread, không có heavy job khác được phát hiện trước lúc bắt đầu.

API thực tế: model `gpt-realtime-2.1-mini`, voice `marin`, response `resp_Eg5nuvcQcN97pDvnBVitX`, session `sess_Eg5nt6wcD8q4l7y0SfS6R`, response_status=completed. Input text 225 token; output text 186 token, audio 457 token. Chi phí tính theo usage và giá đã lưu: **$0.0097214**; chưa phải hóa đơn xác nhận. Một request generation, không gửi lại, không chạy paid alignment hay model chấm video.

Lỗi nội dung/giới hạn: transcript API thiếu đúng một chữ “để”: “từ để hỏi” thành “từ hỏi” trong câu đầu phần giải thích; câu “what là từ để hỏi” phía sau vẫn đủ. Bộ so nguyên văn đã dừng đúng thiết kế, giữ audio.partial.wav dù response API đã completed. Bản âm thanh hoàn tất đó được dùng làm audition với ghi chú rõ, không tự coi là đạt chuẩn lời đọc cuối và không tốn phí tạo lại. Không có công cụ nghe audio trực tiếp trong phiên này; không tuyên bố đã nghe và đánh giá chất lượng dấu/phát âm.

Hình/ghép: dùng lại 2 cảnh xanh lá, sticker gốc, nhận diện và bố cục đã chuẩn bị. Cắt cảnh ở 6,9 giây, trong khoảng lặng đo được 6,56–7,10 giây. Đây là mốc suy theo khoảng lặng và thứ tự câu, không phải word alignment/ASR độc lập. Không có karaoke chạy theo từ giả lập.

Gate thực tế: 664 frame ở 30 fps, khung 1080×1920. Kiểm bố cục mỗi frame và tại 320/360/736 px ở các mốc chuyển động: tổng 712 checks, 0 lỗi safe zone, chữ–chữ, chữ–hình; 0 JS error. Xem contact sheets giải mã trực tiếp từ MP4, gồm khung đầu, chuyển cảnh và khung cuối: chữ đọc được, sticker không che chữ.

E2E: OpenAI PCM → WAV → HTML timeline → FFmpeg H.264/AAC → MP4 → giải mã toàn file. Dùng `tools/mp4_sheet.py` với wrapper buộc mọi FFmpeg call một thread, không sửa tool dùng chung. Decode OK; video H.264 1080×1920 30/1; audio AAC mono 48 kHz; 1.555.514 byte; mean -21,4 dBFS, peak -3,7 dBFS. Giải mã audio MP4 về PCM 24 kHz rồi so với WAV nguồn: hệ số tương quan 0,999983, xác nhận ghép đúng audio đã tạo.

Lưu trữ: receipt/usage/audio gốc giữ nguyên trong work/english9-openai-voice/<SHA>/01-sample. Package xem offline, MP4 và báo cáo nằm tại output/final/English9-Unit1-3-Marin-sample/. Hash MP4: `a296aab79b49d61725bab0ec3cb38899d7c42088d8b17ac03296e42825519786`.

Chưa chạy: nghe kiểm chứng chủ quan tiếng Việt/tiếng Anh, sửa từ bị bỏ, toàn bộ 28 cảnh. Không gửi thêm API ngoài mẫu được duyệt. Không thay provider mặc định hoặc renderer dùng chung.

Người thứ hai: n/a — file mẫu xem/nghe một người. Cần người dùng phản hồi giọng có đủ vui vẻ, rõ và hợp nội dung hay không trước khi duyệt bất kỳ generation tiếp theo.
