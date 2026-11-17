# QA script TTS — 03/11/2026

Ghi chú cập nhật: báo cáo này ghi lại giai đoạn chuẩn bị miễn phí. Sau đó người dùng đã duyệt 1 mẫu, đã chạy API và ghép MP4; kết quả mới nằm trong `AUDITION_QA.md`.

Trạng thái: XONG phần chuẩn bị script và kiểm tra cục bộ. CHƯA chạy API OpenAI thật hoặc nghe giọng thật.

Gate: `.venv/Scripts/python.exe projects/english9-unit1-3/test_openai_voice.py` → 11 tests PASS, gồm nhiều trường hợp lỗi trong subtests. Chỉ kiểm tra phần script riêng; không thay đổi provider/pipeline dùng chung, không chạy lại toàn bộ suite của repo đang có nhiều thay đổi ngoài phạm vi. Dependency thực tế: Python 3.13, websockets 17.4.

E2E: WebSocket thật trên loopback → nhận PCM sin tổng hợp → ghi WAV/receipt/transcript/manifest → ghép 6 đoạn. Không có request OpenAI. Có kiểm tra tên model, định dạng session, số response.create, lưu response ID trước response.done và khóa chạy lặp. Chạy thành công lặp lại khi tạo bằng chứng WAV độc lập.

Probe: Luồng mẫu và toàn bộ 6 đoạn đạt; đủ 28 scene IDs đúng thứ tự, lời đọc trùng story.json. Plan bị sửa, không có hash duyệt, thiếu key, ngân sách quá thấp đều bị chặn trước kết nối. Kết quả đã hoàn tất không bị ghi đè/chạy lại.

Đường hỏng: 10 trường hợp được ép ở máy chủ cục bộ: timeout, lỗi API, sai giọng, response incomplete, transcript đổi lời, base64 hỏng, âm thanh im lặng, mất kết nối trước response, function call ngoài phạm vi, thiếu usage. Tất cả dừng và không tạo audio.wav thành công. Thử riêng mất kết nối sau khi đã nhận audio: giữ response ID và audio.partial.wav, không gửi generation lần hai. Full plan incomplete ở đoạn đầu: không mở 5 request còn lại. Timeout gửi response.cancel trước khi đóng socket.

Người thứ hai: n/a — công cụ một người. Test dùng một máy chủ loopback và client; không phải ứng dụng hội thoại nhiều người. Khóa bằng tạo thư mục độc quyền, đã kiểm tra chạy lặp; chưa ép tranh chấp hai tiến trình đồng thời.

Lưu trữ: đọc receipt từ đĩa trước response.done, mở WAV lại, kiểm số frame; FFprobe 8.1.1 kiểm chứng độc lập file `work/english9-voice-offline-qa-20261103/synthetic-loopback.wav`: PCM s16le, mono, 24.000 Hz, 16 bit, 1.000 giây, 48.044 byte. File này là âm sin kiểm tra, không phải giọng AI và không dùng trong video. Bằng chứng giao thức nằm cạnh file trong protocol-summary.json.

Chưa chạy: xác thực key/quyền model/schema trên tài khoản OpenAI; generation thật; nghe đánh giá tiếng Việt/tiếng Anh; căn lời theo audio và dựng MP4. Key đang thiếu. Theo AGENTS.md, cần duyệt riêng request có phí; không dùng live API để thử lỗi. Các giới hạn này không ngăn hoàn thành phần chuẩn bị mà người dùng yêu cầu.

Bug đã biết: không có lỗi còn biết trong luồng cục bộ. Đã phát hiện và sửa lỗi Windows từ chối thay receipt.json khi có tiến trình đang đọc: chờ ngắn rồi thử lại riêng thao tác đổi tên file; không retry network/API. Không khẳng định test cục bộ chứng minh endpoint OpenAI sẽ chấp nhận hay giọng đọc đạt chất lượng.

Quyết định: mẫu 2 cảnh, 1 request, max_output_tokens 2048; toàn bộ 28 cảnh chia 6 request tuần tự, tối đa 4096 token/đoạn. Giữ renderer và dự án hình hiện có. Hướng dẫn giọng vui vẻ, đọc nguyên văn; Marin chưa được so giọng trực tiếp. Transcript được đối chiếu chữ, không phải căn lời độc lập.

Tôi sẽ lo: sau khi có key và duyệt rõ mẫu, chạy đúng một request, lưu usage/IDs, nghe kiểm tra giọng rồi mới đề xuất bước tiếp theo. Không tự gửi request thay thế khi lỗi.

Cần bạn: nhập key bằng configure_openai_key.py trên máy; không dán vào chat. Chưa cần thao tác trả phí để hoàn tất phần chuẩn bị. Lần chạy mẫu có phí sẽ cần duyệt riêng theo AGENTS.md.
