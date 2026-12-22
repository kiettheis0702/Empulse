# Giọng đọc Video 4 · Thì quá khứ hoàn thành

**Bản nháp chờ nghe duyệt, chỉ dùng nội bộ.** Giọng Ngọc Huyền 2.0 được tạo từ [mẫu demo Vbee 24k-st](D:/AI/VoiceStudio/sources/vbee/hn_female_ngochuyen_full_24k-st.mp3). Hồ sơ chưa có xác nhận quyền sử dụng. Cần xác nhận quyền trước khi đăng hoặc chia sẻ. Chưa có người nghe duyệt, phiên này kiểm bằng Whisper và ECAPA, chưa nghe trực tiếp.

[Nghe nhanh các đoạn cần soát trong 30 giây](../../output/mai-qkht-nghe-kiem.wav) · [Kịch bản](VOICE-SCRIPT.md)

- Ở cả hai bản, kiểm “nắm trọn” khoảng 00:02 vì Whisper ghi “nắm chọn”. Câu “Cùng bắt đầu nhé!” khoảng 00:10 đạt ECAPA 0,5595, trên ngưỡng 0,55 của đề bài nhưng dưới mốc tham khảo 0,58 của kho giọng.
- Ở bản dài, chú ý “had” tại 00:14,6 và 00:25,8, “had not” tại 00:27,4. Whisper tiếng Việt vẫn ghi “hết” thay cho phiên âm “hét” sau các lần thử. Riêng “quá khứ phân từ” được nhận đúng trong câu đầy đủ nhưng có lần thành “phân tử” khi cắt ngắn. Các kết quả này cần người nghe xác nhận.
- Đoạn 19 ở bản dài có cả tiếng Anh và tiếng Việt. ViVoice gắn cờ do chuẩn hóa “twenty twenty” thành chữ số rồi quy về tiếng Việt. Hai lần kiểm riêng đều cho ra 2020. Chữ số trong bản chép chưa xác nhận được chính xác cách đọc năm.

Cả hai bản dựng mới từ nội dung gốc, không ghép giọng vào MP4 mẫu. ViVoice Studio chạy cục bộ với VoxCPM2, tiktok-viral, +15%, không gọi API trả phí. Manifest ghi tempo 1,15 và không ép thời lượng. Không có trường tempo_used theo từng câu trong chế độ này. Nguồn WAV 48 kHz 24-bit liền mạch và WAV 48 kHz 16-bit stereo đã căn theo phim có độ dài khác nhau do khoảng nghỉ giữa các cảnh. File WAV căn theo phim giống nhau ở bản thử và bản Full HD.

## Những chỗ đã điều chỉnh

Đã đồng bộ project.json và VOICE-SCRIPT.md. Riêng bản Noel đậm dùng xmas-dam-studio.json với cùng lời ở bốn cảnh tương ứng. Giữ nguyên câu tiếng Anh, phiên âm, công thức và các tệp hình. Không cần đổi bảng MAP. Khi soát hình, lưu ý lời dẫn trước ví dụ thứ nhất và nhịp hiện công thức phủ định đã thay đổi.

| Cảnh | Ban đầu | Bản đang dùng |
|---|---|---|
| form-1 | chủ ngữ cộng hét, cộng động từ ở dạng quá khứ phân từ | chủ ngữ cộng hét. Theo sau là động từ ở dạng quá khứ phân từ |
| form-2 | Với câu phủ định, ta thêm nót sau hét, tạo thành hét nót. | Với câu phủ định, ta thêm nót sau trợ động từ hét. Lúc này ta có chủ ngữ cộng hét nót, cộng vê ba hoặc vê e đê. |
| use-1 | Ví dụ | Các em xem ví dụ sau |
| recap, x2-recap | … hoàn thành: cấu trúc, cách dùng và dấu hiệu nhận biết. | … hoàn thành. Đó là cấu trúc, cách dùng và dấu hiệu nhận biết. |

ECAPA ở ví dụ thứ nhất tăng từ 0,5498 lên 0,5943. Cụm tổng kết tăng từ 0,5385 lên 0,7038. Khi dựng Full HD, tất cả các cảnh đều lấy giọng từ bộ nhớ đệm.

## Noel đậm · 4 cảnh theo MP4 mẫu

[MP4](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-xmas-dam-studio.mp4) · [WAV khớp mốc phim](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-xmas-dam-studio-voice.wav) · [SRT](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-xmas-dam-studio.srt) · [Preview](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-xmas-dam-studio.preview.mp4) · [Nghe từng câu](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/bbc15c5d2c7c75ac.studio/review.html) · [Manifest](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/bbc15c5d2c7c75ac.studio/manifest.json) · [Bản thu gốc 48 kHz](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/bbc15c5d2c7c75ac.wav) · [Build](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/mai-qkht-xmas-dam-studio/build.json)

Giữ bốn cảnh x2, ảnh, nhạc và hiệu ứng trong xmas-dam.json. Dùng ngữ điệu và mốc từ mới, không canh theo 41,50 giây của MP4 gốc. Cảnh x2-use-3 có cảnh báo thời gian đọc dòng “Cô ấy mệt vì đã làm việc cả ngày.”, hiện 2,00 giây so với gợi ý 2,17 giây. Không có đoạn nào bị ViVoice gắn cờ cần nghe lại.

Phim dài 00:35.83, 4 cảnh, 25 mục SRT lấy từ VG.cues. MP4 H.264 1080 × 1920, 30 fps, AAC stereo 48 kHz. Giải mã không lỗi, đỉnh âm -1.2 dBFS. QA bố cục 320, 360 và 736 px đạt.

| Cảnh | Bắt đầu | Dài (s) | Provider | Giọng | Model | Căn từ |
|---|---:|---:|---|---|---|---|
| x2-hook | 00:00.00 | 10.967 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| x2-use-3 | 00:10.97 | 9.967 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| x2-recap | 00:20.93 | 6.667 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| x2-cta | 00:27.60 | 8.233 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |

### Đối chiếu tiếng Việt và màu giọng

ViVoice chia 10 đoạn. ECAPA thấp nhất 0.5595, trung bình 0.7484. Tổng điểm lỗi âm tiết có trọng số 0.2. Các đoạn ViVoice yêu cầu nghe lại (đánh số từ 1) gồm không có. Số mẫu bị cắt đỉnh ở nguồn là 0.

| Đoạn | Câu gốc | Lỗi âm tiết | ECAPA | Ghi chú tự động |
|---:|---|---:|---:|---|
| [1](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/bbc15c5d2c7c75ac.studio/takes/chunk_000_best_seed821.wav) | Chỉ với hai phút, chị Mai sẽ giúp các em nắm trọn kiến thức về thì quá khứ hoàn thành, từ cấu trúc, | 0.2 | 0.7522 | 'trọn' → ASR nghe 'chọn' |
| [2](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/bbc15c5d2c7c75ac.studio/takes/chunk_001_best_seed385.wav) | Cách dùng cho đến dấu hiệu nhận biết. | 0.0 | 0.6677 | — |
| [3](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/bbc15c5d2c7c75ac.studio/takes/chunk_002_best_seed990.wav) | Đây là một trong những thì quan trọng thường xuất hiện trong các bài kiểm tra tiếng Anh. | 0.0 | 0.7362 | — |
| [4](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/bbc15c5d2c7c75ac.studio/takes/chunk_003_best_seed740.wav) | Cùng bắt đầu nhé! | 0.0 | 0.5595 | — |
| [5](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/bbc15c5d2c7c75ac.studio/takes/chunk_004_best_seed468.wav) | Thứ ba, diễn tả một hành động xảy ra trước và là nguyên nhân dẫn đến một kết quả trong quá khứ. | 0.0 | 0.8485 | — |
| [6](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/bbc15c5d2c7c75ac.studio/takes/chunk_005_best_seed512.wav) | Ví dụ, She was tired because she had worked all day. Cô ấy mệt vì đã làm việc cả ngày. | 0.0 | 0.7732 | — |
| [7](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/bbc15c5d2c7c75ac.studio/takes/chunk_006_best_seed472.wav) | Vậy là chúng ta đã cùng nhau chinh phục ba nội dung quan trọng của thì quá khứ hoàn thành. | 0.0 | 0.8257 | — |
| [8](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/bbc15c5d2c7c75ac.studio/takes/chunk_007_best_seed77.wav) | Đó là cấu trúc, cách dùng và dấu hiệu nhận biết. | 0.0 | 0.7038 | — |
| [9](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/bbc15c5d2c7c75ac.studio/takes/chunk_008_best_seed221.wav) | Hãy lưu video này lại để ôn tập và luyện tập thường xuyên nhé! | 0.0 | 0.7508 | — |
| [10](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/bbc15c5d2c7c75ac.studio/takes/chunk_009_best_seed510.wav) | Đừng quên theo dõi chị Mai để học thêm nhiều kiến thức tiếng Anh trung học cơ sở quan trọng và chinh phục các kỳ thi sắp tới! | 0.0 | 0.8665 | — |

### Kiểm tra tiếng Anh

Tách WAV theo mốc từ trong từng cảnh cộng thời điểm bắt đầu cảnh, chừa 80 ms trước và tối đa 90 ms sau, dừng ở giữa khoảng nghỉ nếu từ kế tiếp sát hơn. Whisper large-v3-turbo chạy cục bộ, language=en, không mớm câu. So sánh bỏ qua dấu câu và viết hoa, quy đổi 2020 thành twenty twenty.

| Cảnh | Nghe tại | Câu chuẩn | Whisper en | Kết quả |
|---|---|---|---|---|
| x2-use-3 | [00:16.47](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-xmas-dam-studio-review/x2-use-3-en-1.wav) | She was tired because she had worked all day. | She was tired because she had worked all day. | Đạt |

## Bài học đầy đủ · 12 cảnh VHS

[MP4](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht.mp4) · [WAV khớp mốc phim](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-voice.wav) · [SRT](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht.srt) · [Preview](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht.preview.mp4) · [Nghe từng câu](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/review.html) · [Manifest](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/manifest.json) · [Bản thu gốc 48 kHz](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.wav) · [Build](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/mai-qkht/build.json)

Giữ hình gốc theo CODEX-VOICE.md. Cả 5 đoạn tiếng Anh khớp sau khi chuẩn hóa. Ba câu mẫu đều có had. Ở signs-2, lần cắt dư 90 ms lấy cả đầu từ “cộng”, Whisper ghi “by the time code”. Khi cắt ở giữa hai từ, kết quả là “by the time”.

Phim dài 01:58.40, 12 cảnh, 76 mục SRT lấy từ VG.cues. MP4 H.264 1080 × 1920, 30 fps, AAC stereo 48 kHz. Giải mã không lỗi, đỉnh âm -0.5 dBFS. QA bố cục 320, 360 và 736 px đạt.

| Cảnh | Bắt đầu | Dài (s) | Provider | Giọng | Model | Căn từ |
|---|---:|---:|---|---|---|---|
| hook | 00:00.00 | 11.000 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| form-1 | 00:11.00 | 8.200 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| form-2 | 00:19.20 | 10.300 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| form-3 | 00:29.50 | 10.733 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| use-1 | 00:40.23 | 10.600 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| use-1b | 00:50.83 | 6.633 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| use-2 | 00:57.47 | 11.867 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| use-3 | 01:09.33 | 9.933 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| signs-1 | 01:19.27 | 10.033 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| signs-2 | 01:29.30 | 14.233 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| recap | 01:43.53 | 6.633 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| cta | 01:50.17 | 8.233 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |

### Đối chiếu tiếng Việt và màu giọng

ViVoice chia 31 đoạn. ECAPA thấp nhất 0.5595, trung bình 0.7638. Tổng điểm lỗi âm tiết có trọng số 9.2. Các đoạn ViVoice yêu cầu nghe lại (đánh số từ 1) gồm 6, 9, 10, 19. Số mẫu bị cắt đỉnh ở nguồn là 0.

| Đoạn | Câu gốc | Lỗi âm tiết | ECAPA | Ghi chú tự động |
|---:|---|---:|---:|---|
| [1](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_000_best_seed821.wav) | Chỉ với hai phút, chị Mai sẽ giúp các em nắm trọn kiến thức về thì quá khứ hoàn thành, từ cấu trúc, | 0.2 | 0.7522 | 'trọn' → ASR nghe 'chọn' |
| [2](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_001_best_seed385.wav) | Cách dùng cho đến dấu hiệu nhận biết. | 0.0 | 0.6677 | — |
| [3](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_002_best_seed990.wav) | Đây là một trong những thì quan trọng thường xuất hiện trong các bài kiểm tra tiếng Anh. | 0.0 | 0.7362 | — |
| [4](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_003_best_seed740.wav) | Cùng bắt đầu nhé! | 0.0 | 0.5595 | — |
| [5](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_004_best_seed331.wav) | Đầu tiên là cấu trúc. | 0.0 | 0.6768 | — |
| [6](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_005_best_seed526.wav) | Thì quá khứ hoàn thành có công thức chung là chủ ngữ cộng hét. | 1.0 | 0.7913 | 'hét' → ASR nghe 'hết' |
| [7](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_006_best_seed595.wav) | Theo sau là động từ ở dạng quá khứ phân từ, tức là vê ba hoặc vê e đê. | 0.0 | 0.8265 | — |
| [8](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_007_best_seed1031.wav) | Với câu khẳng định, ta có, chủ ngữ cộng hét, cộng vê ba hoặc vê e đê. | 0.0 | 0.7516 | — |
| [9](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_008_best_seed557.wav) | Với câu phủ định, ta thêm nót sau trợ động từ hét. | 1.0 | 0.7626 | 'hét' → ASR nghe 'hết' |
| [10](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_009_best_seed74.wav) | Lúc này ta có chủ ngữ cộng hét nót, cộng vê ba hoặc vê e đê. | 1.0 | 0.7541 | 'hét' → ASR nghe 'hết' |
| [11](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_010_best_seed434.wav) | Còn với câu nghi vấn, ta đưa hét lên đầu câu, sau đó đến chủ ngữ và động từ dạng vê ba hoặc vê e đê. | 0.0 | 0.8165 | — |
| [12](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_011_best_seed208.wav) | Các em chỉ cần nhớ một điều, hét được sử dụng với tất cả các chủ ngữ, dù là số ít hay số nhiều. | 0.0 | 0.7931 | — |
| [13](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_012_best_seed812.wav) | Tiếp theo là ba cách dùng quan trọng nhất của thì quá khứ hoàn thành. | 0.0 | 0.7908 | — |
| [14](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_013_best_seed634.wav) | Thứ nhất, diễn tả một hành động đã xảy ra và hoàn thành trước một hành động khác trong quá khứ. | 0.0 | 0.8189 | — |
| [15](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_014_best_seed484.wav) | Các em xem ví dụ sau, When I arrived, she had left. | 0.0 | 0.5943 | — |
| [16](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_015_best_seed1015.wav) | Nghĩa là khi tôi đến, cô ấy đã rời đi rồi. | 0.0 | 0.6395 | — |
| [17](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_016_best_seed415.wav) | Như vậy, hành động cô ấy rời đi xảy ra trước, còn hành động tôi đến xảy ra sau. | 0.0 | 0.7878 | — |
| [18](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_017_best_seed116.wav) | Thứ hai, diễn tả một hành động đã hoàn thành trước một thời điểm xác định trong quá khứ. | 0.0 | 0.8373 | — |
| [19](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_018_best_seed970.wav) | Ví dụ, By twenty twenty, he had graduated from university. Có nghĩa là trước năm hai nghìn không trăm hai mươi, anh ấy đã tốt nghiệp đại học. | 6.0 | 0.7867 | 'twenty twenty' → ASR nghe 'hai nghìn không trăm hai mươi' |
| [20](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_019_best_seed468.wav) | Thứ ba, diễn tả một hành động xảy ra trước và là nguyên nhân dẫn đến một kết quả trong quá khứ. | 0.0 | 0.8485 | — |
| [21](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_020_best_seed512.wav) | Ví dụ, She was tired because she had worked all day. Cô ấy mệt vì đã làm việc cả ngày. | 0.0 | 0.7732 | — |
| [22](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_021_best_seed966.wav) | Vậy làm thế nào để nhận biết thì quá khứ hoàn thành? | 0.0 | 0.8061 | — |
| [23](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_022_best_seed891.wav) | Các em hãy ghi nhớ một số từ và cụm từ thường gặp như, before, after, by the time, until then, already, just, and never. | 0.0 | 0.7565 | — |
| [24](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_023_best_seed436.wav) | Đặc biệt, hãy chú ý cấu trúc by the time cộng với một mệnh đề ở thì quá khứ đơn. | 0.0 | 0.7749 | — |
| [25](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_024_best_seed701.wav) | Khi đó, hành động xảy ra trước thường được chia ở thì quá khứ hoàn thành. | 0.0 | 0.8543 | — |
| [26](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_025_best_seed764.wav) | Tuy nhiên, các em đừng chỉ nhìn vào từ khóa để xác định thì nhé! | 0.0 | 0.7748 | — |
| [27](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_026_best_seed933.wav) | Hãy chú ý đến ngữ cảnh và thứ tự xảy ra của các hành động. | 0.0 | 0.799 | — |
| [28](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_027_best_seed472.wav) | Vậy là chúng ta đã cùng nhau chinh phục ba nội dung quan trọng của thì quá khứ hoàn thành. | 0.0 | 0.8257 | — |
| [29](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_028_best_seed77.wav) | Đó là cấu trúc, cách dùng và dấu hiệu nhận biết. | 0.0 | 0.7038 | — |
| [30](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_029_best_seed221.wav) | Hãy lưu video này lại để ôn tập và luyện tập thường xuyên nhé! | 0.0 | 0.7508 | — |
| [31](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/a98318791dd77edd.studio/takes/chunk_030_best_seed510.wav) | Đừng quên theo dõi chị Mai để học thêm nhiều kiến thức tiếng Anh trung học cơ sở quan trọng và chinh phục các kỳ thi sắp tới! | 0.0 | 0.8665 | — |

Các đoạn cắt có thêm tối đa 1,65 giây hai bên để kiểm tra trong ngữ cảnh. Bấm vào thời gian để nghe.

| Cảnh | Mốc | Phiên âm dự kiến | Whisper vi |
|---|---|---|---|
| hook | [00:02.07](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-review/hook-vi-10.wav) | nắm trọn kiến thức | ASR không cho kết quả tin cậy, xem câu đầy đủ ở trên. |
| form-1 | [00:14.59](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-review/form-1-vi-17.wav) | cộng hét | ASR không cho kết quả tin cậy, xem câu đầy đủ ở trên. |
| form-1 | [00:17.77](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-review/form-1-vi-32.wav) | vê ba hoặc vê e đê | ở dạng quá khứ phân tử, tức là V3 hoặc VED. |
| form-2 | [00:21.48](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-review/form-2-vi-8.wav) | cộng hét | câu khẳng định ta có chủ ngữ cộng hét cộng V3 hoặc VED. |
| form-2 | [00:27.19](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-review/form-2-vi-35.wav) | cộng hét | Từ hết, lúc này ta có chủ ngữ cộng hết nót, cộng V3 hoặc VED. |
| form-2 | [00:24.78](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-review/form-2-vi-23.wav) | nót sau trợ động từ hét | Với câu phủ định, ta thêm nó sau trở động từ hết. Lúc này ta có chủ ngữ cộng hết. |
| form-2 | [00:27.36](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-review/form-2-vi-36.wav) | hét nót | Hết. Lúc này ta có chủ ngữ cộng Hết Nót, cộng V3 hoặc VED. |
| form-2 | [00:22.22](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-review/form-2-vi-11.wav) | vê ba hoặc vê e đê | ASR không cho kết quả tin cậy, xem câu đầy đủ ở trên. |
| form-2 | [00:28.10](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-review/form-2-vi-39.wav) | vê ba hoặc vê e đê | ASR không cho kết quả tin cậy, xem câu đầy đủ ở trên. |
| form-3 | [00:31.12](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-review/form-3-vi-6.wav) | đưa hét lên | Còn với câu nghi vấn, ta đưa hét lên đầu câu, sau đó đến chủ ngữ |
| form-3 | [00:36.73](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-review/form-3-vi-33.wav) | hét được sử dụng | Các em chỉ cần nhớ một điều, hét được sử dụng với tất cả các chủ ngữ. |
| form-3 | [00:33.79](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-review/form-3-vi-20.wav) | vê ba hoặc vê e đê | Sau đó đến chủ ngữ và động từ dạng V3 hoặc VED. Các em chỉ cần nhớ một điều. |
| use-2 | [01:06.55](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-review/use-2-vi-34.wav) | hai nghìn không trăm hai mươi | University, có nghĩa là trước năm 2020, anh ấy đã tốt nghiệp đại học. |

### Kiểm tra tiếng Anh

Tách WAV theo mốc từ trong từng cảnh cộng thời điểm bắt đầu cảnh, chừa 80 ms trước và tối đa 90 ms sau, dừng ở giữa khoảng nghỉ nếu từ kế tiếp sát hơn. Whisper large-v3-turbo chạy cục bộ, language=en, không mớm câu. So sánh bỏ qua dấu câu và viết hoa, quy đổi 2020 thành twenty twenty.

| Cảnh | Nghe tại | Câu chuẩn | Whisper en | Kết quả |
|---|---|---|---|---|
| use-1 | [00:48.87](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-review/use-1-en-1.wav) | When I arrived, she had left. | When I arrived, she had left. | Đạt |
| use-2 | [01:02.42](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-review/use-2-en-1.wav) | By twenty twenty, he had graduated from university. | By 2020, he had graduated from university. | Đạt |
| use-3 | [01:14.80](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-review/use-3-en-1.wav) | She was tired because she had worked all day. | She was tired because she had worked all day. | Đạt |
| signs-1 | [01:24.68](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-review/signs-1-en-1.wav) | before, after, by the time, until then, already, just, and never. | before, after, by the time, until then, already, just, and never. | Đạt |
| signs-2 | [01:31.21](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-review/signs-2-en-1.wav) | by the time | by the time | Đạt |

### Chữ hiện nhanh trên bản dài

QA bố cục đạt 97 trạng thái. Có 12 cảnh báo về thời gian đọc. Giữ nguyên hình theo chỉ dẫn. Mốc tính trong từng cảnh.

| Cảnh | Giây | Nội dung | Hiện (s) | Gợi ý (s) |
|---|---:|---|---:|---:|
| form-1 | 7.2 | work → worked | 1.1 | 1.23 |
| form-1 | 7.3 | play → played | 1.0 | 1.23 |
| form-1 | 7.5 | end → ended | 0.8 | 1.1 |
| form-3 | 9.0 | không đổi thành has / have | 1.8 | 1.9 |
| use-1 | 9.9 | ① 19:00 · TRƯỚC | 0.8 | 1.3 |
| use-1 | 9.9 | she had left | 0.8 | 1.17 |
| use-1 | 9.9 | QK hoàn thành | 0.8 | 1.23 |
| use-1 | 10.1 | → | 0.6 | 0.8 |
| use-1b | 4.9 | Việc nào xảy ra trước → chia quá khứ hoàn thành | 1.8 | 2.97 |
| use-1b | 5.8 | quá khứ đơn | 0.9 | 1.1 |
| use-3 | 8.0 | Cô ấy mệt vì đã làm việc cả ngày. | 2.0 | 2.17 |
| signs-1 | 9.4 | never | 0.7 | 0.83 |
