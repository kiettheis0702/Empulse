# Bản thử giọng mới — 08/09/2026

Áp dụng cập nhật voice của dự án vào video “Vì sao tàu thép vẫn nổi?”.

| | Bản cũ | Bản thử mới |
|---|---|---|
| Provider | Edge | Gemini |
| Giọng | NamMinh, nam | Aoede, nữ |
| Model | vi-VN-NamMinhNeural | gemini-3.1-flash-tts-preview |
| Khoảng nghỉ dài được nén về | 0,42 giây | 0,7 giây |
| Cách đọc | Liền cả kịch bản, rồi cắt cảnh | Liền cả kịch bản, rồi cắt cảnh |
| Căn phụ đề | Mốc từ từ Edge | Ước lượng theo khoảng lặng giữa câu |

File cấu hình mới: `voice-moi.json`. Nội dung, hình ảnh, template và mức nhạc dùng cùng bản cũ để so sánh. Khoảng thời gian cảnh và phụ đề được dựng lại theo lời đọc mới.

Key Gemini được lấy từ biến môi trường cấp User của Windows cho từng lệnh chạy, không chép vào project. Provider được thử trực tiếp trước khi build để tránh báo nhầm bản Edge dự phòng thành Gemini.

Đã xuất: `../../output/max-khoa-hoc-tau-thep-voice-moi.mp4`, phụ đề cùng tên `.srt`, giọng đọc riêng `.mp3`. Video dài 55,8 giây, 6 cảnh, 1080×1920, 30 fps. Trang so sánh: `../../output/voice-compare-tau-thep.html`. Báo cáo kiểm tra: `voice-moi-verification.json`.

Đã xem khung hình preview ở giây 1 và 3 của ba cảnh chính. Lượt chấm video tự động trong `voice-review/judge.txt` có nhắc cả chữ trên hình không thuộc lời đọc, nên không dùng nhận xét phát âm đó làm căn cứ sửa kịch bản. Kiểm tra lại riêng file âm thanh đối chiếu đúng kịch bản trong `voice-review/audio-check.txt` không phát hiện thiếu/sai từ rõ ràng, câu bị đứt, lỗi cắt âm hoặc khoảng im lặng bất thường. Kết quả đánh giá tự động là hỗ trợ kiểm tra, không thay thế cảm nhận của người nghe.

Giá tham khảo Gemini 3.1 Flash TTS: có free tier; nếu dùng paid tier, 1 USD/triệu token văn bản đầu vào, 20 USD/triệu token audio đầu ra, 25 audio token/giây. Khoảng một phút giọng đọc tương đương khoảng 0,03–0,04 USD, không phải số tiền thực tế đã bị tính. Nguồn: https://ai.google.dev/gemini-api/docs/pricing

Việc thay giọng đọc không tự sửa các vấn đề phát tiếng của trình phát hoặc thiết bị âm thanh trên máy.
