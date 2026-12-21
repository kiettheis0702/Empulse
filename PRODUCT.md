# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Creator, đạo diễn nội dung giáo dục/kiến thức/công nghệ và kỹ thuật viên vận hành hệ thống `gen-video` trên máy trạm Windows cục bộ (có GPU NVIDIA NVENC và kho model AI trên ổ `D:\AI\VoiceStudio`). Khi mở cổng Web Studio Hub (`http://127.0.0.1:8888`), người dùng vừa cần nhìn bao quát toàn bộ kho năng lực và sản phẩm thực tế của dự án sau một thời gian quay lại, vừa cần bấm chạy kiểm tra, nghe thử giọng, dựng nháp hoặc đẩy sang CapCut ngay trên trình duyệt.

## Product Purpose

`gen-video` biến ý tưởng, kịch bản, link bài báo hoặc video quay thô thành video dọc 9:16 hoàn chỉnh có giọng đọc tiếng Việt chất lượng phòng thu, đồ hoạ chuyển động 3D/SVG/Canvas, phụ đề động, màu điện ảnh và thiết kế âm thanh đa lớp. **Unified Studio Hub (`studio_hub`)** gom cả 3 trụ cột độc lập của dự án vào một cổng điều khiển và triển lãm năng lực duy nhất:
1. **Gen Video (`vidgen`)**: Đạo diễn mở Bespoke AI Film (`template: "bespoke"` + `window.BF`) cùng 56 phong cách dựng sẵn, chuẩn giáo dục Empire, backend Remotion, kiểm định va chạm tự động (`vidgen qa`), giải phẫu video mẫu (`vidgen dissect`) và biến thể mở đầu (`vidgen hooks`).
2. **Phòng Thu Giọng (`voice_studio` & đa nguồn TTS)**: Clone giọng 1 chạm 48 kHz / 24-bit offline (`VoxCPM2 2B` + `VieNeu-TTS v3 Turbo`), tách nhạc nền `HDemucs` GPU, chuẩn hoá công thức Toán–Lý `<math>...</math>` & song ngữ Anh–Việt, chống ngọng bằng `Whisper-large-v3-turbo` ASR rerank, kèm các nguồn Edge (0đ), Gemini, FPT.AI, OpenAI và đóng gói LoRA Google Colab.
3. **Hậu Kỳ & SFX (`edit_studio`)**: Autopilot cắt khoảng lặng có đệm hơi thở, bóc phụ đề từng chữ bằng `Whisper GPU Offline`, đặt chữ lớn sau lưng người nói 2.4s đầu (`u2netp.onnx`), phủ 6 bộ màu 3D LUT `.cube`, 7 kiểu phụ đề động, phối 73 tiếng SFX phòng thu 48 kHz CC0/MIT, bàn dựng Live Timeline 2 chiều (`:8765`) và xuất thẳng nháp đa track sang CapCut Desktop v9.6 / DaVinci `.fcpxml` / Premiere `.xml`.

## Positioning

Khác với các công cụ SaaS đám mây bị khóa khuôn template hoặc tính phí theo từng giây render, `gen-video` vận hành 100% xác định ngay trên máy người dùng (Chrome CDP + FFmpeg NVENC + GPU Voice/ASR cục bộ 0đ), cho phép AI tự viết ngôn ngữ thị giác Bespoke riêng cho từng chủ đề, kiểm định toán học sự đè lấn chữ–hình đa độ rộng trước khi xuất và mở thông trực tiếp sang bàn dựng CapCut Desktop để tinh chỉnh tay 30 giây cuối.

## Operating Context

- Môi trường chạy chính: Windows 11, `.venv\Scripts\python -m studio_hub --port 8888` (hoặc `run_studio_hub.bat`), kết nối tới kho dữ liệu giọng 48 kHz tại `D:\AI\VoiceStudio` và hai cổng phụ khi cần (`:7865` Gradio ViVoice Studio, `:8765` Edit Studio Live Timeline).
- Quy trình phối hợp chuẩn: (1) Nghe mẫu & chốt giọng đọc chuẩn thanh điệu / thuật ngữ -> (2) Dựng hình kể chuyện & kiểm `vidgen qa` -> (3) Hậu kỳ màu LUT, phụ đề động, 73 SFX & kiểm `.safezone.jpg` -> (4) Xuất MP4 hoặc đẩy sang CapCut Desktop.

## Capabilities and Constraints

- **An toàn chi phí mặc định (`0đ` local)**: Mọi tác vụ mặc định đều chạy miễn phí trên máy. Các tích hợp API trả phí tuỳ chọn (Higgsfield, fal.ai, OpenAI, Gemini trả phí, FPT.AI) luôn bị chặn ở bước kiểm tra kế hoạch (`vidgen plan`, `edit_studio broll-plan`) để người dùng duyệt trước khi gọi mạng.
- **Chế độ dựng mặc định**: `template: "bespoke"` (`projects/<slug>/film.js`) là mặc định cho các chủ đề chung — không áp một style cố định cho mọi video và không áp nhận diện Empire sang video ngoài kênh Empire.
- **Quy tắc kiểm duyệt giọng đọc**: Mọi đề xuất/danh sách giọng phải kèm trình phát hoặc link nghe thử trực tiếp đúng phiên bản (tách biệt rõ bản `1.0`, `2.0`, `Beta`); không gán mẫu bản cũ cho bản 2.0. Đã loại bỏ vĩnh viễn mẫu `gpt-realtime-2.1-mini` + `marin` và 4 giọng prompt-to-voice custom ngày 03/11 do lỗi phát âm tiếng Việt ("ngọng kiểu tây nói lớ tiếng Việt").
- **Kiến trúc kỹ thuật Web Hub**: Phục vụ trực tiếp từ Python standard library (`ThreadingHTTPServer` hỗ trợ `HTTP 206 Partial Content` byte-range cho MP4 lớn và chuyển đổi `.srt` -> `WebVTT` tức thì), sử dụng font cục bộ trong `templates/_shared/fonts/` để hoạt động hoàn toàn độc lập không phụ thuộc CDN mạng ngoài.

## Brand Commitments

- Riêng nhánh video giáo dục kênh **Empire** (chỉ kích hoạt khi chọn rõ `empire/*` hoặc làm cho kênh Empire): giữ nhận diện nhỏ gọn linh hoạt (dùng riêng vương miện vector gốc, chữ `EMPIRE` hoặc logo tuỳ bố cục, không bắt buộc cụm dài `EMPIRE TEAM`), nền sáng để hình minh hoạ và chuyển động liên tục chiếm sân khấu.

## Evidence on Hand

- `56` mẫu giao diện trong `templates/` + bộ lõi `templates/_shared/bespoke-engine.js` (`6` chất liệu nền thủ tục).
- `27` dự án trong `projects/*` (`21` dự án đã có bản render MP4 thực tế trong `output/` và `output/final/`).
- `32` hồ sơ giọng clone 48 kHz thực tế tại `D:\AI\VoiceStudio\voices\*` cùng 2 bộ đối chiếu A/B (`ngoc-huyen-clone-eval`, `ab-empire-nam-v2`) và kho mẫu giọng vòng 2 tại `output/final/empire-voice-ab/`.
- `73` file âm thanh hiệu ứng 48 kHz Stereo WAV CC0/MIT (`assets/sfx/manifest.json`), `6` file màu 3D LUT `.cube` (`assets/luts/`), `5` cấu hình nhịp dựng (`assets/presets/editing-profiles.json`), `5` lớp phủ điện ảnh & khung `tiktok-safe-zone-1080x1920.png` (`assets/overlays/`), `3` bản nhạc nền mẫu (`assets/music/`), và `9` bộ kỹ năng điều phối AI (`skills/*`).
- Không có số liệu thương mại khách hàng ngoài hoặc bảng giá SaaS (không được bịa thêm).

## Product Principles

1. **Nhìn thấy bằng chứng thật trong 5 giây đầu**: Khi mở cổng lên, sản phẩm mẫu thực tế (video 9:16, mẫu giọng 48 kHz, hiệu ứng SFX, màu LUT) và bản đồ năng lực 3 trụ cột phải tự chứng minh khả năng của hệ thống thay vì các thẻ quảng cáo chung chung.
2. ** Thao tác liền mạch không rời trình duyệt**: Từ việc xem một project hay video mẫu, người dùng chuyển thẳng sang kiểm chi phí (`plan`), kiểm va chạm (`qa`), nghe thử/tổng hợp giọng hoặc đẩy sang CapCut chỉ bằng 1 thao tác rõ trạng thái.
3. **Minh bạch ranh giới 0đ Local vs API trả phí**: Mọi nút bấm và nguồn tài nguyên phải ghi rõ chạy cục bộ miễn phí hay cần API key.
4. **Trung thực tuyệt đối về phiên bản tài nguyên**: Giọng đọc, bản dựng preview vs Full HD, và trạng thái phần cứng (`Doctor`) hiển thị đúng dữ liệu thực trên ổ đĩa.
