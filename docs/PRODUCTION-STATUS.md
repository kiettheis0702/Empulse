# Production pass — 08/09/2026

Bộ bàn giao gồm bốn video dọc 1080×1920, 30 fps: khoa học tàu thép (`whiteboard/hand`), SSD/HDD (`compare/duo-light`), Suez (`geo/map-fullscreen`) và cinematic sống chậm (`cinematic/video-bg`). Xem [gallery có tiếng](https://github.com/kiettheis0702/gen-video/blob/5572fbdaadc89c37100b4ce5a0b8a7dee7c70bf8/output/final/production-v2/index.html), [nguồn và tài sản](https://github.com/kiettheis0702/gen-video/blob/5572fbdaadc89c37100b4ce5a0b8a7dee7c70bf8/output/final/production-v2/SOURCES.md), [hướng dẫn tái tạo](https://github.com/kiettheis0702/gen-video/blob/5572fbdaadc89c37100b4ce5a0b8a7dee7c70bf8/output/final/production-v2/README.md).

## Những thay đổi hoàn tất

- Cả 45 template được cập nhật bố cục, phân cấp chữ, khoảng trắng và nhịp xuất hiện. Phụ đề dùng vùng an toàn; compare dành dải giữa cho phụ đề để tách khỏi mascot.
- Whiteboard dùng ảnh bàn tay cầm bút có alpha, mũi bút bám nét vẽ. Các tranh minh họa giữ màu; ví dụ tàu thép có sơ đồ lực SVG riêng.
- Compare sáng/tối dùng sân khấu A/B, focus theo cụm từ trong lời đọc, mascot PNG chuyển tư thế; giữ đúng dữ liệu chung, bảng và giá trị 0. Hai tư thế gốc đã kiểm trên nền sáng và tối.
- Sửa ảnh postcard bị co, gallery hai ảnh kiến trúc, danh sách bỏ qua câu đầu, stat lặp nhãn và meter không có dữ liệu. Nhịp danh sách dùng chung `VG.stagger`.
- TTS đọc liền, căn câu/dấu phẩy theo khoảng lặng; retry lỗi tạm thời có giới hạn, phân biệt quota và lỗi dịch vụ. Metadata ghi giọng/model thực tế; cache cũ không biết model ghi `null`.
- Cache media/render phụ thuộc nội dung file, tránh tái dùng khung cũ khi thay ảnh cùng đường dẫn. Cache tiếng phụ thuộc pause, phiên bản aligner và ranh giới cắt.
- Benchmark lưu từng lượt riêng, mã băm nguồn và MP4, model chấm thực tế. Chấm lại chỉ dùng đúng file đã render, từ chối nguồn bị đổi.

## Kiểm tra đã chạy

- **110 test non-integration đạt**; 14 integration được tách riêng.
- Smoke và render integration: **2 đạt**. Chrome kiểm **45 template / 587 cảnh / 1.761 trạng thái**, gồm 45 fixture video; không lỗi JS, media hỏng, chữ nhìn thấy vượt khung hoặc request HTTP(S). Có render MP4 1 giây. Fixture nằm trong thư mục tạm, không gọi TTS/API.
- Compare integration: **10 đạt**, bổ sung kiểm 9:16, 1:1, 16:9 và các cảnh bảng/ranking/cards/focus/mascot. Chi tiết trong [COMPARE-QA](../projects/production-qa/COMPARE-QA.md).
- Bốn MP4 thành phẩm decode toàn bộ thành công; H.264 + AAC stereo 48 kHz, tiếng đo được, không clipping; thời lượng audio/video khớp trong ngưỡng 0,15 giây.
- Nội dung SRT khớp từng token với kịch bản, cue liên tục theo thời gian và nằm trong video. Đây là kiểm văn bản, không chứng minh mốc từng từ chính xác.
- Kiểm 18 trạng thái theo timing cuối cho mỗi video, xem contact sheet và bàn tay/mascot; không ảnh hỏng. Script tái tạo: `projects/production-qa/verify_release.py`.
- Kiểm âm thanh riêng bằng model từ MP3 trích MP4, không đưa chữ trên màn hình hoặc kịch bản vào prompt. Bản chép đủ nội dung khoa học, SSD/HDD và Suez. Cinematic đã tạo lại voice để đọc rõ phụ âm, kiểm lại audio không phát hiện lỗi đã ghi ở bản đầu; [bản chép và manifest](audio-review/README.md) lưu riêng. Nhận xét nghe của model chỉ là hỗ trợ QA.

## Phạm vi và giới hạn

Mục tiêu thiết kế được đánh giá trên **9 template đại diện**, không gán điểm đó cho cả 45. Kịch bản benchmark quy hoạch là **dữ liệu giả định để thử bố cục**, không dùng làm tin thật. Các demo cũ được giữ nguyên và gắn nhãn trong `output/final/README.md`; bộ production v2 dùng nội dung có nguồn hoặc lời viết sáng tác.

Gemini sử dụng `pause_estimate`, chưa có mốc từ chuẩn từ engine. Audit 66 clip Edge có mốc thật cho sai số endpoint bình quân 0,175 giây (cân theo số endpoint), còn một số ngoại lệ trên 1 giây; không suy ra chính xác tương đương cho Gemini. [Voice audit](VOICE-ALIGNMENT-AUDIT.md) ghi rõ cách tính và metadata bốn bản xuất.

503 đã quan sát là `UNAVAILABLE` do model quá tải. 429 đã quan sát trên hai model chấm mặc định là quota ngày của tài khoản; chờ vài giây không khôi phục quota ngày. Không khẳng định hạn mức cố định cho mọi người dùng.

Nhạc hiện là các bản tổng hợp gốc của dự án. Chưa có tích hợp lấy nhạc TikTok thịnh hành. Mascot chuyển tư thế, không phải nhân vật có lip-sync; whiteboard dùng hoạt ảnh reveal theo nét, không suy luận trình tự vẽ từ mọi ảnh đầu vào. Video tham chiếu bên thứ ba chỉ được giữ local.

## Kết quả benchmark

Cả **9/9 template đại diện đạt 8–9/10**. Bảng và bằng chứng chấm cuối được lưu trong [benchmark-production](benchmark-production/README.md). Lượt này dùng cùng `gemini-3-flash-preview`, cùng prompt và proxy 540 px / 12 fps cho cả mẫu và bản cần chấm. MP4 gốc render 1080×1920 / 30 fps. Điểm AI có biến động, không phải chứng nhận khách quan hoặc bằng chứng về tốc độ chuyển động ở từng frame 30 fps. Baseline bàn giao dùng model không ghi nhận nên không diễn giải chênh điểm thành phép đo cải thiện tuyệt đối.
