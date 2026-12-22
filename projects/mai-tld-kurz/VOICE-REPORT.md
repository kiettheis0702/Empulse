# Giọng đọc video 5 · Thì tương lai đơn

**Bản nháp chờ nghe duyệt, chỉ dùng nội bộ.** Giọng Ngọc Huyền 2.0 lấy từ [mẫu demo Vbee 24k-st](D:/AI/VoiceStudio/sources/vbee/hn_female_ngochuyen_full_24k-st.mp3). Hồ sơ chưa có xác nhận quyền sử dụng. Cần xác nhận quyền trước khi đăng hoặc chia sẻ. Phiên này kiểm bằng Whisper và ECAPA, chưa nghe trực tiếp.

[Nghe nhanh 7 đoạn cần duyệt trong 26 giây](../../output/mai-tld-kurz-nghe-kiem.wav) · [Nghe từng câu và các bản dự phòng](../../work/_tts-cache/eb395154a99dc8e0.studio/review.html) · [Kịch bản](VOICE-SCRIPT.md)

[MP4 Full HD](../../output/mai-tld-kurz.mp4) · [Preview](../../output/mai-tld-kurz.preview.mp4) · [SRT](../../output/mai-tld-kurz.srt) · [WAV khớp video](../../output/mai-tld-kurz-voice.wav) · [WAV nguồn 48 kHz 24-bit](../../work/_tts-cache/eb395154a99dc8e0.wav) · [Manifest](../../work/_tts-cache/eb395154a99dc8e0.studio/manifest.json) · [Build](../../work/mai-tld-kurz/build.json)

## Chỗ cần nghe trước

- **00:03,50 và 00:23,02** · WON’T. Trong câu mở đầu, Whisper chép “Won”. Ở phần phủ định, máy ghi “guôn”. Hai mẫu cắt riêng rất ngắn ra “One” và “Good”. Cần người nghe xác nhận nguyên âm và âm cuối, đặc biệt để phân biệt với WILL.
- **00:17,58 đến 00:22,40** · S + WILL + V và WILL NOT. Máy ghi đúng “S cộng Will cộng V nguyên mẫu” khi chép cả câu. Ở câu phủ định máy ghi “guil nót”, còn đoạn cắt riêng lúc 00:21,90 ra “Will not”. Kiểm thêm chữ NOT sau “thêm” lúc 00:20,68.
- **00:13,13 và 00:25,29** · Hai chữ WILL trong câu dài được chép thành “wheel” và “quy”. Khi tách theo mốc từ, cả hai ra “Will”. Cụm “Không thêm S, ES hay ED nhé” được chép đúng.
- Tempo 1,15× cao hơn mức 1,12× đã lưu ý trong hướng dẫn. Cần người nghe soát thanh hỏi, ngã và âm cuối. Các kết quả nhận dạng chỉ dùng để sàng lọc.

## Thử ba cách viết

Cả ba bản dùng cùng câu hỏi, VoxCPM2, preset tiktok-viral và tempo 1,15×. Dưới đây là kết quả Whisper large-v3-turbo với language=en trên toàn câu.

| Cách viết | Máy chép |
|---|---|
| [uiu / uôn](D:/AI/VoiceStudio/temp/mai-tld-kurz-voice/try-uiu/voice_48k.wav) | Khi nào dùng UU và khi nào dùng UU? |
| [uyl / guôn](D:/AI/VoiceStudio/temp/mai-tld-kurz-voice/try-uyl/voice_48k.wav) | Khi nào dùng Ui và khi nào dùng Guon, |
| [guyl / guôn](D:/AI/VoiceStudio/temp/mai-tld-kurz-voice/try-guyl/voice_48k.wav) | Khi nào dùng Wii và khi nào dùng Wun |

Chọn **guyl / guôn** vì máy phân biệt hai từ và nhận được âm đầu gần nhất với WILL và WON’T. Không mẫu nào khớp cả cặp. Khi viết hoa và thêm dấu ngắt ở câu hỏi, ViVoice chép “Will” và “Won”. Các từ đơn vẫn dùng phiên âm Việt. Không thay đổi 9 cụm trong thẻ tiếng Anh.

## Thay đổi lời đọc

| Cảnh | Trước | Sau |
|---|---|---|
| hook | Uiu đi với động từ nào? Khi nào dùng uiu và khi nào dùng uôn? Nếu vẫn còn nhầm lẫn những kiến thức này, hãy dành hai phút cùng chị Mai ôn lại toàn bộ thì tương lai đơn nhé! | Guyl đi với động từ nào? Khi nào dùng Guyl, và khi nào dùng Guôn? Nếu vẫn còn nhầm lẫn những kiến thức này, hãy dành hai phút cùng chị Mai ôn lại toàn bộ thì tương lai đơn nhé! |
| form-1 | Đầu tiên là cấu trúc. Thì tương lai đơn có công thức chung là chủ ngữ, cộng uiu, cộng động từ nguyên mẫu. | Đầu tiên là cấu trúc. Thì tương lai đơn có công thức chung là chủ ngữ, cộng Guyl, cộng động từ nguyên mẫu. |
| form-2 | Với câu khẳng định, ta có: ét cộng uiu cộng vê nguyên mẫu. Với câu phủ định, thêm nót sau uiu, tạo thành uiu nót, viết tắt là uôn. | Với câu khẳng định, ta có: ét, cộng Guyl, cộng vê nguyên mẫu. Với câu phủ định, các em thêm nót sau Guyl, tạo thành Guyl nót, viết tắt là guôn. |
| form-3 | Còn với câu nghi vấn, đưa uiu lên đầu câu, sau đó đến chủ ngữ và động từ nguyên mẫu. | Còn với câu nghi vấn, đưa Guyl lên đầu câu, sau đó đến chủ ngữ và động từ nguyên mẫu. |
| note | Các em lưu ý: uiu được sử dụng với tất cả các chủ ngữ, và động từ phía sau luôn ở dạng nguyên mẫu, không thêm ét, e ét hay e đê nhé! | Các em lưu ý: Guyl được sử dụng với tất cả các chủ ngữ, và động từ phía sau luôn ở dạng nguyên mẫu. Không thêm ét, e ét hay e đê nhé! |
| use-1 | Tiếp theo là ba cách dùng quan trọng của thì tương lai đơn. Thứ nhất, diễn tả một hành động hoặc sự việc sẽ xảy ra trong tương lai. | Tiếp theo, các em hãy cùng chị Mai tìm hiểu ba cách dùng quan trọng của thì tương lai đơn nhé! Thứ nhất, diễn tả một hành động hoặc sự việc sẽ xảy ra trong tương lai. |
| use-2 | Thứ hai, diễn tả một quyết định được đưa ra ngay tại thời điểm nói. Ví dụ: The phone is ringing. I will answer it. Điện thoại đang reo. Tôi sẽ nghe máy. | Thứ hai, diễn tả một quyết định được đưa ra ngay tại thời điểm nói. Ví dụ: The phone is ringing. I will answer it. Điện thoại đang reo, tôi sẽ nghe máy. |

Bản thử đầu dài 103,867 giây. Câu dẫn vào ba cách dùng được mở rộng để làm rõ lời chuyển ý và đạt khoảng thời lượng yêu cầu. Đọc liền cụm S, ES, ED nâng ECAPA từ 0,5316 lên 0,6300. Nối hai vế tiếng Việt ở ví dụ điện thoại giúp tránh tách riêng “Tôi sẽ nghe máy” có điểm 0,4634. Đoạn mới đạt 0,7067.

ViVoice chạy cục bộ. Một lượt đã dừng khi có cảnh báo chuyển sang Edge do kiểm màu giọng trước lúc có điểm. Lượt sau kiểm trên manifest. Lần tổng hợp lời chốt sử dụng lại 59 bản đọc và chỉ sinh thêm 3 bản cho câu phủ định. Đã ưu tiên bản đọc theo lời ở các đoạn 1, 2, 6, 7 và 9, giữ điểm QA gốc. Khi dựng lại nên giữ bộ nhớ đệm eb395154a99dc8e0 vì lựa chọn tự động khi tạo lại từ đầu có thể khác.

## Mốc cảnh và giọng thực tế

Phim dài **01:46.93**, gồm 14 cảnh. Dựng mới theo giọng đọc liền mạch. Lượt làm giọng không ghi vào MP4 Edge. Tệp mẫu được cập nhật ngoài lượt này lúc 21:24, kích thước đổi từ 160.545.436 thành 157.916.669 byte. Không ép thời lượng hay thay tốc độ lần hai. Toàn bộ cảnh dùng lại giọng đã kiểm. WAV nguồn dài 103.359 giây, WAV theo phim có thêm khoảng nghỉ giữa cảnh.

| Cảnh | Bắt đầu | Dài (giây) | Provider | Giọng | Model | Căn từ |
|---|---|---:|---|---|---|---|
| hook | 00:00.00 | 9.100 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| form-1 | 00:09.10 | 5.867 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| form-2 | 00:14.97 | 8.700 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| form-3 | 00:23.67 | 4.800 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| note | 00:28.47 | 7.733 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| use-1 | 00:36.20 | 7.800 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| use-1b | 00:44.00 | 5.100 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| use-2 | 00:49.10 | 8.733 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| use-3 | 00:57.83 | 8.633 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| signs-1 | 01:06.47 | 6.367 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| signs-2 | 01:12.83 | 10.633 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| signs-3 | 01:23.47 | 9.567 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| recap | 01:33.03 | 5.633 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |
| cta | 01:38.67 | 8.267 | studio | ngoc-huyen-2-0 | voice_studio:voxcpm2 | engine |

## Kiểm tiếng Anh

Đã cắt 9 đoạn theo thẻ tiếng Anh và 10 cụm con từ WAV theo phim, cộng thời điểm bắt đầu cảnh vào mốc từ trong window.__TIMING.words. Kiểm bằng Whisper large-v3-turbo, language=en. Đạt khi khớp từ theo thứ tự, bỏ qua dấu câu và hoa thường. Với “Soon”, mốc đầu lẫn đuôi “tới”, nên lấy từ khoảng lặng kế tiếp cho mẫu kiểm. Không chỉnh âm thanh video.

| Cảnh | Từ – đến | Kịch bản | Whisper | Kết quả |
|---|---|---|---|---|
| use-1b | 00:44.98 – 00:46.70 | I will visit my grandmother tomorrow. | I will visit my grandmother tomorrow. | Đạt |
| use-2 | 00:53.26 – 00:55.26 | The phone is ringing. I will answer it. | The phone is ringing. I will answer it. | Đạt |
| use-2 | 00:53.26 – 00:54.12 | The phone is ringing | The phone is ringing. | Đạt |
| use-2 | 00:54.62 – 00:55.26 | I will answer it | I will answer it. | Đạt |
| use-3 | 01:02.66 – 01:03.87 | I will help you with your homework. | I will help you with your homework. | Đạt |
| signs-1 | 01:11.23 – 01:11.68 | Tomorrow. | Tomorrow. | Đạt |
| signs-2 | 01:13.24 – 01:14.94 | Next week, next month, next year. | Next week, next month, next year. | Đạt |
| signs-2 | 01:17.50 – 01:17.68 | Soon. | Soon. | Đạt |
| signs-2 | 01:18.67 – 01:19.27 | In the future. | In the future. | Đạt |
| signs-2 | 01:21.39 – 01:21.73 | Someday. | Someday | Đạt |
| signs-2 | 01:13.24 – 01:13.62 | Next week | Next week? | Đạt |
| signs-2 | 01:13.86 – 01:14.30 | next month | Next month. | Đạt |
| signs-2 | 01:14.56 – 01:14.94 | next year | Next year. | Đạt |
| signs-3 | 01:26.04 – 01:28.58 | I think, I hope, I believe, probably and perhaps. | I think I hope, I believe, probably and perhaps, | Đạt |
| signs-3 | 01:26.04 – 01:26.28 | I think | I think | Đạt |
| signs-3 | 01:26.44 – 01:26.70 | I hope | I hope. | Đạt |
| signs-3 | 01:26.90 – 01:27.24 | I believe | I believe. | Đạt |
| signs-3 | 01:27.44 – 01:27.88 | probably | Probably. | Đạt |
| signs-3 | 01:28.20 – 01:28.58 | perhaps | Perhaps? | Đạt |

## Kiểm từng đoạn giọng

Manifest ghi 24 đoạn căn bằng MMS-FA, điểm màu giọng thấp nhất 0.6098, trung bình 0.7517. Tổng lỗi âm tiết có trọng số 7.4, trong đó có trường hợp máy nhận đúng “Will” nhưng khác cách viết “Guyl”. Có 2 từ gần âm trong đoạn 7. ViVoice đánh dấu các đoạn 1, 2, 5, 6, 7, 8, 9 khi đánh số từ 1. Nguồn có 0 mẫu cắt đỉnh. Manifest ghi tempo chung 1,15 và không cung cấp tempo_used riêng từng câu.

| Đoạn | Seed | Văn bản | Lỗi âm tiết | ECAPA | Máy chép | Ghi chú QA |
|---|---:|---|---:|---:|---|---|
| [1](../../work/_tts-cache/eb395154a99dc8e0.studio/takes/chunk_000_best_seed655.wav) | 655 | Guyl đi với động từ nào? | 1.0 | 0.6633 | Will đi với động từ nào. | 'guyl' → ASR nghe 'will' |
| [2](../../work/_tts-cache/eb395154a99dc8e0.studio/takes/chunk_001_best_seed862.wav) | 862 | Khi nào dùng Guyl, và khi nào dùng Guôn? | 2.0 | 0.6927 | khi nào dùng Will và khi nào dùng Won. | 'guyl' → ASR nghe 'will' · 'guôn' → ASR nghe 'won' |
| [3](../../work/_tts-cache/eb395154a99dc8e0.studio/takes/chunk_002_best_seed885.wav) | 885 | Nếu vẫn còn nhầm lẫn những kiến thức này, hãy dành hai phút cùng chị Mai ôn lại toàn bộ thì tương lai đơn nhé! | 0.0 | 0.8162 | Nếu vẫn còn nhầm lẫn những kiến thức này, hãy dành 2 phút cùng chị Mai ôn lại toàn bộ thì tương lai đơn nhé. | — |
| [4](../../work/_tts-cache/eb395154a99dc8e0.studio/takes/chunk_003_best_seed331.wav) | 331 | Đầu tiên là cấu trúc. | 0.0 | 0.6768 | Đầu tiên là cấu trúc. | — |
| [5](../../work/_tts-cache/eb395154a99dc8e0.studio/takes/chunk_004_best_seed627.wav) | 627 | Thì tương lai đơn có công thức chung là chủ ngữ, cộng Guyl, cộng động từ nguyên mẫu. | 1.0 | 0.8045 | thì tương lai đơn có công thức chung là chủ ngữ, cộng wheel, cộng động từ nguyên mẫu. | 'guyl' → ASR nghe 'wheel' |
| [6](../../work/_tts-cache/eb395154a99dc8e0.studio/takes/chunk_005_best_seed526.wav) | 526 | Với câu khẳng định, ta có: ét, cộng Guyl, cộng vê nguyên mẫu. | 1.0 | 0.6098 | với câu khẳng định ta có S cộng Will cộng V nguyên mẫu | 'guyl' → ASR nghe 'will' |
| [7](../../work/_tts-cache/eb395154a99dc8e0.studio/takes/chunk_006_best_seed281.wav) | 281 | Với câu phủ định, các em thêm nót sau Guyl, tạo thành Guyl nót, viết tắt là guôn. | 0.4 | 0.7354 | Với câu phủ định, các em thêm nót sau guil, tạo thành guil nót, viết tắt là guôn. | 'guyl' → ASR nghe 'guil' · 'guyl' → ASR nghe 'guil' |
| [8](../../work/_tts-cache/eb395154a99dc8e0.studio/takes/chunk_007_best_seed897.wav) | 897 | Còn với câu nghi vấn, đưa Guyl lên đầu câu, sau đó đến chủ ngữ và động từ nguyên mẫu. | 1.0 | 0.8002 | Còn với câu nghi vấn, đưa quy lên đầu câu, sau đó đến chủ ngữ và động từ nguyên mẫu. | 'guyl' → ASR nghe 'quy' |
| [9](../../work/_tts-cache/eb395154a99dc8e0.studio/takes/chunk_008_best_seed444.wav) | 444 | Các em lưu ý: Guyl được sử dụng với tất cả các chủ ngữ, và động từ phía sau luôn ở dạng nguyên mẫu. | 1.0 | 0.7741 | Các em lưu ý, Will được sử dụng với tất cả các chủ ngữ và động từ phía sau luôn ở dạng nguyên mẫu. | 'guyl' → ASR nghe 'will' |
| [10](../../work/_tts-cache/eb395154a99dc8e0.studio/takes/chunk_009_best_seed341.wav) | 341 | Không thêm ét, e ét hay e đê nhé! | 0.0 | 0.6300 | Không thêm S, ES hay ED nhé. | — |
| [11](../../work/_tts-cache/eb395154a99dc8e0.studio/takes/chunk_010_best_seed280.wav) | 280 | Tiếp theo, các em hãy cùng chị Mai tìm hiểu ba cách dùng quan trọng của thì tương lai đơn nhé! | 0.0 | 0.8140 | Tiếp theo, các em hãy cùng chị Mai tìm hiểu 3 cách dùng quan trọng của thì tương lai đơn nhé! | — |
| [12](../../work/_tts-cache/eb395154a99dc8e0.studio/takes/chunk_011_best_seed965.wav) | 965 | Thứ nhất, diễn tả một hành động hoặc sự việc sẽ xảy ra trong tương lai. | 0.0 | 0.7673 | Thứ nhất, diễn tả một hành động hoặc sự việc sẽ xảy ra trong tương lai | — |
| [13](../../work/_tts-cache/eb395154a99dc8e0.studio/takes/chunk_012_best_seed279.wav) | 279 | Ví dụ: I will visit my grandmother tomorrow. Có nghĩa là ngày mai tôi sẽ đến thăm bà. | 0.0 | 0.7043 | Ví dụ, I will visit my grandmother tomorrow, có nghĩa là ngày mai tôi sẽ đến thăm bà. | — |
| [14](../../work/_tts-cache/eb395154a99dc8e0.studio/takes/chunk_013_best_seed817.wav) | 817 | Thứ hai, diễn tả một quyết định được đưa ra ngay tại thời điểm nói. | 0.0 | 0.7925 | Thứ hai, diễn tả một quyết định được đưa ra ngay tại thời điểm nói. | — |
| [15](../../work/_tts-cache/eb395154a99dc8e0.studio/takes/chunk_014_best_seed649.wav) | 649 | Ví dụ: The phone is ringing. I will answer it. Điện thoại đang reo, tôi sẽ nghe máy. | 0.0 | 0.7067 | Ví dụ, the phone is ringing. I will answer it. Điện thoại đang reo, tôi sẽ nghe máy. | — |
| [16](../../work/_tts-cache/eb395154a99dc8e0.studio/takes/chunk_015_best_seed243.wav) | 243 | Thứ ba, diễn tả một lời hứa, lời đề nghị hoặc lời dự đoán về tương lai. | 0.0 | 0.8300 | Thứ ba, diễn tả một lời hứa, lời đề nghị hoặc lời dự đoán về tương lai. | — |
| [17](../../work/_tts-cache/eb395154a99dc8e0.studio/takes/chunk_016_best_seed528.wav) | 528 | Ví dụ: I will help you with your homework. Có nghĩa là tôi sẽ giúp bạn làm bài tập về nhà. | 0.0 | 0.7027 | Ví dụ, I will help you with your homework, có nghĩa là tôi sẽ giúp bạn làm bài tập về nhà. | — |
| [18](../../work/_tts-cache/eb395154a99dc8e0.studio/takes/chunk_017_best_seed783.wav) | 783 | Vậy làm thế nào để nhận biết thì tương lai đơn? | 0.0 | 0.7409 | Vậy làm thế nào để nhận biết thì tương lai đơn? | — |
| [19](../../work/_tts-cache/eb395154a99dc8e0.studio/takes/chunk_018_best_seed593.wav) | 593 | Các em hãy ghi nhớ những từ và cụm từ thường gặp như: Tomorrow. Ngày mai. | 0.0 | 0.7685 | Các em hãy ghi nhớ những từ và cụm từ thường gặp như Tomorrow, Ngày Mai. | — |
| [20](../../work/_tts-cache/eb395154a99dc8e0.studio/takes/chunk_019_best_seed91.wav) | 91 | Next week, next month, next year. Tuần tới, tháng tới, năm tới. Soon. Sớm. In the future. Trong tương lai. Someday. Một ngày nào đó. | 0.0 | 0.7651 | Next week, next month, next year, tuần tới, tháng tới, năm tới, soon, sớm, in the future. Trong tương lai. Someday. Một ngày nào đó. | — |
| [21](../../work/_tts-cache/eb395154a99dc8e0.studio/takes/chunk_020_best_seed642.wav) | 642 | Đặc biệt, các em cần chú ý những cụm từ như I think, I hope, I believe, probably and perhaps. Đây cũng là những dấu hiệu thường xuất hiện trong câu diễn tả dự đoán về tương lai. | 0.0 | 0.8110 | Đặc biệt, các em cần chú ý những cụm từ như I think, I hope, I believe, probably and perhaps. Đây cũng là những dấu hiệu thường xuất hiện trong câu diễn tả dự đoán về tương lai. | — |
| [22](../../work/_tts-cache/eb395154a99dc8e0.studio/takes/chunk_021_best_seed775.wav) | 775 | Vậy là chỉ trong hai phút, chúng ta đã nắm được cấu trúc, ba cách dùng và các dấu hiệu nhận biết thì tương lai đơn. | 0.0 | 0.8179 | Vậy là chỉ trong 2 phút, chúng ta đã nắm được cấu trúc, 3 cách dùng và các dấu hiệu nhận biết thì tương lai đơn. | — |
| [23](../../work/_tts-cache/eb395154a99dc8e0.studio/takes/chunk_022_best_seed221.wav) | 221 | Hãy lưu video này lại để ôn tập và luyện tập thường xuyên nhé! | 0.0 | 0.7508 | Hãy lưu video này lại để ôn tập và luyện tập thường xuyên nhé! | — |
| [24](../../work/_tts-cache/eb395154a99dc8e0.studio/takes/chunk_023_best_seed510.wav) | 510 | Đừng quên theo dõi chị Mai để học thêm nhiều kiến thức tiếng Anh trung học cơ sở quan trọng và chinh phục các kỳ thi sắp tới! | 0.0 | 0.8665 | Đừng quên theo dõi chị Mai để học thêm nhiều kiến thức tiếng Anh, trung học cơ sở quan trọng và chinh phục các kỳ thi sắp tới. | — |

## Hình và phụ đề

Cả 74 lệnh at trong scenes.js vẫn tìm được cụm từ tương ứng. Không cần sửa bảng MAP hoặc đổi nội dung các ví dụ. Lượt làm giọng không thay nội dung kit.js, scenes.js, hook.html hay 14 tệp custom. Các cụm đổi nhịp cần đối chiếu là câu hỏi mở đầu, công thức phủ định, phần lưu ý, câu dẫn ba cách dùng và ví dụ điện thoại.

**QA bố cục chưa đạt.** [Báo cáo 113 trạng thái](../../work/mai-tld-kurz/qa/qa-report.json) · [Các khung kiểm](../../work/mai-tld-kurz/qa/qa-sheet.jpg). Công cụ báo giao chữ với hình, vượt khung và thời gian đọc ngắn khi kiểm thêm ở 320, 360 và 736 px. Một số cảnh báo nằm trên nhãn có nền. Các mốc cần người phụ trách hình kiểm tiếp được ghi dưới đây.
- **00:10,60–00:13,00** · Các thẻ visits, visited, visiting đi từ ngoài khung vào. Đuôi -s, -ed, -ing lướt qua chữ visit. Xem nhịp tách đuôi tại 00:12,50.
- **00:20,00** · Hai hàng chữ She / will / visit giao nhau khi tách ví dụ phủ định. **00:35,00, 00:45,00, 01:10,00–01:12,50 và 01:42,50** · Chân nhân vật hoặc phần dưới hình chạm vào dòng phụ đề. Cần xem lại khoảng cách.
- **01:13,33–01:15,13 và 01:18,73–01:19,13** · Biển thời gian lướt khỏi vùng an toàn bên trái. Biển next year đi qua mặt nhân vật ở 01:15,00.
- **01:35,73–01:38,13** · Chữ sửa visit và answer nằm sát dòng bị gạch trên bài kiểm tra. Đây là hiệu ứng sửa bài, cần kiểm khả năng đọc ở màn hình nhỏ.

Bộ kiểm riêng qa_text.py lấy mẫu mỗi 0,2 giây, báo 12 nhóm cần xem ở form-1, signs-2 và recap. Bộ này không kiểm khoảng cách phụ đề với hình nhân vật. Xem [khung MP4 phần đầu](../../output/mai-tld-kurz-review/sheet-1.jpg) và [phần sau](../../output/mai-tld-kurz-review/sheet-2.jpg).

Trong lúc tạo giọng, mã băm của kit.js và scenes.js thay đổi ngoài thao tác của lượt này lúc 21:16 và 21:17, trước khi dựng preview và Full HD. Cả hai bản dùng phiên bản đã cập nhật. Không hoàn tác các thay đổi này. Mã băm của hook.html và 14 tệp custom trùng với lần kiểm đầu.

## Kiểm tra đầu ra

[MP4 đã giải mã](../../output/mai-tld-kurz-review/mp4.json) không có lỗi. Video H.264 dọc 1080 × 1920 ở 30 fps, âm thanh AAC stereo 48 kHz, đỉnh −0,9 dBFS. WAV khớp phim có cùng SHA-256 ở bản thử và bản Full HD. Tệp SRT do subs_srt.py lấy từ phụ đề trên hình, gồm 69 đoạn không chồng thời gian, có WILL, WILL NOT, WON’T, ES và ED, không còn các phiên âm Việt. Mọi tệp được giữ trên máy.


## Cập nhật 2026-12-20 (Claude dựng lại bản cuối)

Lời mở đầu mới theo sheet. Bản dựng dùng `studio` / `ngoc-huyen-2-0` / voxcpm2 ở cả 14 cảnh và dài **105,7 giây**. Bản trước còn ở `output/mai-tld-kurz.mo-dau-cu.mp4`.

**Bộ tách câu ViVoice đổi ngày 19/12.** Câu sau `</en>.` bị tách riêng, gây hai lỗi khi nghe máy:
- "Ví dụ" bị đọc thành "Vizu".
- "Someday" bị đọc thành "sô mê đây".

**Cách sửa.** Chỉ đổi dấu câu ở use-1b, use-2 và signs-2: thay dấu chấm sau `</en>` bằng dấu phẩy. Kết quả sau khi sửa:
- Máy chép "Ví dụ, I will visit my grandmother tomorrow, có nghĩa là…".
- Máy chép "Ví dụ, the phone is ringing, I will answer it…".
- Câu cuối signs-2 ra "…Someday, một ngày nào đó."

**Còn cần nghe tai.** Các khối 4–8 có Guyl. Máy nghe thành "wheel / Will / guil / quy / GUI", giống bản 18/12.

**Phụ đề.** Ở `kit.js`, phần ngắt dòng không còn tách rời chữ cuối của cụm tiếng Anh và giữ "có nghĩa là" liền nhau.
