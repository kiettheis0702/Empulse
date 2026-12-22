# Video 4 · Thì quá khứ hoàn thành

**Bản nháp chờ nghe duyệt, chỉ dùng nội bộ.** Ngọc Huyền 2.0 dùng [mẫu Vbee 24k-st](D:/AI/VoiceStudio/sources/vbee/hn_female_ngochuyen_full_24k-st.mp3). Hồ sơ chưa có xác nhận quyền. Cần xác nhận quyền trước khi đăng. Phiên này kiểm âm thanh bằng máy, chưa nghe trực tiếp.

[Phim Full HD](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-kurz.mp4) · [Bản xem thử](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-kurz.preview.mp4) · [Phụ đề](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-kurz.srt) · [Giọng theo phim](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-kurz-voice.wav) · [Nghe nhanh](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-kurz-nghe-kiem.wav)

[Nghe từng câu](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/review.html) · [Giọng liền mạch 24-bit](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.wav) · [Manifest](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/manifest.json) · [Build](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/mai-qkht-kurz/build.json) · [Kịch bản](C:/Users/ADMIN/Documents/ChatGPT/gen-video/projects/mai-qkht-kurz/VOICE-SCRIPT.md)

## Chỗ cần nghe trước

- **00:02, hook.** Whisper tiếng Việt ghi “nắm chọn” cho “nắm trọn”. Đây có thể là cách nhận diện phụ âm đầu trong giọng Bắc. Cần người nghe xác nhận. Câu “Cùng bắt đầu nhé!” ở 00:10,22 có ECAPA 0,5595, vượt ngưỡng 0,55 của dự án nhưng dưới mốc tham khảo 0,58 của kho giọng.
- **00:23–00:29, form-2.** Đoạn 8 bị gắn cờ vì máy viết “ved” cho “vê e đê” và ghi “h” cho “hát”. Cụm cuối được nhận là “Hat not” khi cắt riêng bằng tiếng Anh, còn kiểm ở chế độ tiếng Việt cho đúng “tạo thành hát nót”. Cách đọc này chỉ gần âm tiếng Anh. “Vê hai” không có trong lời đọc của bài này.
- **01:05–01:08, use-2b.** Đoạn 17 bị gắn cờ vì bộ so khớp đổi số 2020 trong bản chép thành sáu âm tiết tiếng Việt. Giữ nguyên chữ số trong kịch bản, thẻ hình và phụ đề. Chữ số trong bản chép tự động chưa chứng minh cách đọc năm.

- **00:43, use-1.** Bản đầu từng được chép “tỷ” thay “thì”. Lần chép lại cả cảnh sau khi điều chỉnh khoảng nghỉ đã ghi đúng “thì”. Khi cắt riêng câu đầu, Whisper ghi “tỷ” trên WAV và “thì” trên tiếng MP4. Cần nghe lại cụm “của thì quá khứ hoàn thành”.

## Nhật ký xử lý

- Đọc liền bằng ViVoice Studio trên máy, không dùng API tính phí. Dựng từ project.json theo mốc từ MMS-FA. Không dùng âm thanh hay hình từ MP4 tạm để ghép phim.
- Bốn lượt đầu ở form-1 đều bị ghi thành “phân tử”. Ngắt sau HAD và đưa “quá khứ phân từ” vào cùng câu với V3, V-ed. Ở recap, tách câu trước danh sách, ECAPA của phần cuối tăng từ 0,5385 lên 0,7038.
- Ở use-2b, sau bốn lượt thử, bản cũ được Whisper tiếng Anh chép “By 24, McHain Kitty had graduated from university.” Kéo dài lời dẫn và xuống đoạn trước phần dịch để ViVoice đọc hai ngôn ngữ riêng. Câu tiếng Anh giữ nguyên. Không thay đổi ba ví dụ hay danh sách bảy dấu hiệu.
- Tại giây 1,36 của use-1 ở lượt đầu, phụ đề “Tiếp theo là 3 cách dùng quan trọng” đè chân nhân vật và mặt bàn. Có hai lỗi text_hits_stroke với path và hai lỗi text_hits_shape với ellipse. [Khung lỗi ban đầu](D:/AI/VoiceStudio/runs/mai-qkht-kurz-qa/use1-before.jpg). Đã đặt nghỉ thêm 2,65 giây giữa hai phần để người xem đọc nốt sơ đồ và máy quay thu về. Lời dẫn mới bắt đầu ở giây 1,759 của cảnh. Kiểm lại không còn lỗi này. Tất cả các tệp hình giữ nguyên.
- [Nhật ký lượt đầu](D:/AI/VoiceStudio/runs/mai-qkht-kurz-qa/ff3c87e746f9e5c8-studio.log) và [nhật ký sau chỉnh](D:/AI/VoiceStudio/runs/mai-qkht-kurz-qa/434e0f017eb95808-studio.log). Các câu sửa đã được thử riêng, 66 bản thu ứng viên được lấy từ cache khi ghép lại. Không có mốc hình hay âm thanh báo thiếu.
- Ở lượt đầu dùng giọng đã sửa, bộ dựng làm tròn một số cảnh dư một khung hình. Lượt giao đặt min_duration ở 12 cảnh theo độ dài phần đọc để điểm cắt nằm trên cả lưới 12 fps và 30 fps. Phần cộng thêm nằm sau lời đọc. Giữ thêm 0,30 giây sau “dấu hiệu nhận biết” ở đầu bài.
- Mốc “By” do MMS-FA tính sớm khoảng 0,4 giây. Trên WAV riêng, lát cắt theo mốc này lẫn đuôi “ví dụ sau”, khiến Whisper ghi thêm “Sao”. Bảng bên dưới dùng lượt kiểm bổ sung bắt đầu giữa khoảng lặng ở 01:05,18. Hình hiện cụm “By 2020” sớm tương ứng, cụm “he had graduated” giữ mốc riêng. Nếu cần tinh chỉnh hình, xem thẻ năm ở use-2b. Không thay đổi mã hình.





## Bốn cách đọc HAD

Cùng câu “Với câu phủ định, ta thêm nót sau …, tạo thành … nót.” Bấm vào từng cách viết để so sánh. Whisper large-v3-turbo chạy với language=en, không cung cấp đáp án. Vì câu có tiếng Việt, kiểm thêm cụm cuối riêng với hai chế độ giải mã.

| Mẫu | Whisper cả câu | Hai âm cuối, beam 3 | Hai âm cuối, greedy | ECAPA |
|---|---|---|---|---|
| [hét](D:/AI/VoiceStudio/runs/mai-qkht-kurz-qa/trials/1.wav) | Với câu phủ định, ta thêm nó sau hết, tạo thành hết nó. | Head nod. | Head nod. | 0.5854 |
| [hẹt](D:/AI/VoiceStudio/runs/mai-qkht-kurz-qa/trials/2.wav) | With the statement, to add a note to the note, to the note to the note. | Head nod. | Head nod. | 0.6296 |
| [hed](D:/AI/VoiceStudio/runs/mai-qkht-kurz-qa/trials/3.wav) | Với câu phủ định, ta thêm nót sau hết, tạo thành hết nót. | Headnot. | Headnot. | 0.6246 |
| [hát](D:/AI/VoiceStudio/runs/mai-qkht-kurz-qa/trials/4.wav) | With a statement, I add a note to a note, create a note to a note. | Hadnod. | Hat not. | 0.6477 |

Chọn “hát” cho cả bốn cảnh công thức vì có một lần nhận được âm đầu “Had” và một lần tách đúng “not”. Không mẫu nào được nhận đúng trọn cụm một cách ổn định. Bảng ALIAS trong kit.js vẫn tìm được các mốc hình cũ.

## Các thay đổi lời đọc

| Cảnh | Trước | Sau |
|---|---|---|
| hook | Chỉ với hai phút, chị Mai sẽ giúp các em nắm trọn kiến thức về thì quá khứ hoàn thành, từ cấu trúc, cách dùng cho đến dấu hiệu nhận biết. Đây là một trong những thì quan trọng thường xuất hiện trong các bài kiểm tra tiếng Anh. Cùng bắt đầu nhé! Đầu tiên là cấu trúc. | Chỉ với hai phút, chị Mai sẽ giúp các em nắm trọn kiến thức về thì quá khứ hoàn thành, từ cấu trúc, cách dùng cho đến dấu hiệu nhận biết. [nghỉ 0.30s] Đây là một trong những thì quan trọng thường xuất hiện trong các bài kiểm tra tiếng Anh. Cùng bắt đầu nhé! Đầu tiên là cấu trúc. |
| form-1 | Thì quá khứ hoàn thành có công thức chung là chủ ngữ, cộng hét, cộng động từ ở dạng quá khứ phân từ, tức là vê ba hoặc vê e đê. | Thì quá khứ hoàn thành có công thức chung là chủ ngữ, cộng hát. Theo sau là động từ ở dạng quá khứ phân từ, tức là vê ba hoặc vê e đê. |
| form-2 | Với câu khẳng định, ta có: chủ ngữ, cộng hét, cộng vê ba hoặc vê e đê. Với câu phủ định, ta thêm nót sau hét, tạo thành hét nót. | Với câu khẳng định, ta có: chủ ngữ, cộng hát, cộng vê ba hoặc vê e đê. Với câu phủ định, ta thêm nót sau hát, tạo thành hát nót. |
| form-3 | Còn với câu nghi vấn, ta đưa hét lên đầu câu, sau đó đến chủ ngữ và động từ dạng vê ba hoặc vê e đê. | Còn với câu nghi vấn, ta đưa hát lên đầu câu, sau đó đến chủ ngữ và động từ dạng vê ba hoặc vê e đê. |
| note | Các em chỉ cần nhớ một điều: hét được sử dụng với tất cả các chủ ngữ, dù là số ít hay số nhiều. | Các em chỉ cần nhớ một điều: hát được sử dụng với tất cả các chủ ngữ, dù là số ít hay số nhiều. |
| use-1 | Tiếp theo là ba cách dùng quan trọng nhất của thì quá khứ hoàn thành. Thứ nhất, diễn tả một hành động đã xảy ra và hoàn thành trước một hành động khác trong quá khứ. | [nghỉ 2.65s] Tiếp theo là ba cách dùng quan trọng nhất của thì quá khứ hoàn thành. Thứ nhất, diễn tả một hành động đã xảy ra và hoàn thành trước một hành động khác trong quá khứ. |
| use-2b | Ví dụ: By 2020, he had graduated from university. Có nghĩa là trước năm 2020, anh ấy đã tốt nghiệp đại học. | Các em xem ví dụ sau: By 2020, he had graduated from university. ⏎ Có nghĩa là trước năm 2020, anh ấy đã tốt nghiệp đại học. |
| recap | Vậy là chúng ta đã cùng nhau chinh phục ba nội dung quan trọng của thì quá khứ hoàn thành: cấu trúc, cách dùng và dấu hiệu nhận biết. | Vậy là chúng ta đã cùng nhau chinh phục ba nội dung quan trọng của thì quá khứ hoàn thành. Đó là cấu trúc, cách dùng và dấu hiệu nhận biết. |

## Kiểm tiếng Anh trên giọng riêng và phim đã trộn nhạc

Cắt theo mốc từ window.__TIMING.words cộng start của mỗi cảnh trong build.json, chừa tối đa 55 ms trước và 95 ms sau, giới hạn ở giữa khoảng cách tới từ liền kề. Chạy Whisper large-v3-turbo với language=en, không mớm từ. Bấm mốc để nghe phần giọng riêng. So khớp bỏ qua hoa thường và dấu câu.

| Cảnh | Mốc | Kịch bản | WAV riêng | Âm thanh MP4 | Đánh giá |
|---|---|---|---|---|---|
| use-1b | [00:51.07](D:/AI/VoiceStudio/runs/mai-qkht-kurz-qa/434e0f017eb95808/use-1b.wav) | When I arrived, she had left. | When I arrived, she had left | When I arrived, she had left | Đạt |
| use-2b | [01:05.18](D:/AI/VoiceStudio/runs/mai-qkht-kurz-qa/434e0f017eb95808/year.wav) | By 2020, he had graduated from university. | By 2020, he had graduated from university. | By 2020, he had graduated from university | Đạt |
| use-3 | [01:17.41](D:/AI/VoiceStudio/runs/mai-qkht-kurz-qa/434e0f017eb95808/use-3.wav) | She was tired because she had worked all day. | She was tired because she had worked all day. | She was tired because she had worked all day. | Đạt |
| signs-1 | [01:27.63](D:/AI/VoiceStudio/runs/mai-qkht-kurz-qa/434e0f017eb95808/signs-1.wav) | before, after, by the time, until then, already, just and never. | Before, after, by the time until then already, just and never. | before after by the time until then already just and never | Đạt |
| signs-2 | [01:33.69](D:/AI/VoiceStudio/runs/mai-qkht-kurz-qa/434e0f017eb95808/signs-2.wav) | by the time | By the time | By the time. | Đạt |

[Bản chép đầy đủ từ WAV](D:/AI/VoiceStudio/runs/mai-qkht-kurz-qa/434e0f017eb95808/asr.json) · [Bản chép từ âm thanh MP4](D:/AI/VoiceStudio/runs/mai-qkht-kurz-qa/434e0f017eb95808-mix/asr.json)

## Giọng và phát âm theo từng đoạn

Preset tiktok-viral, tempo 1.15×, không ép thời lượng. Chế độ đọc liên tục không ghi tempo_used riêng từng đoạn. Không có thẻ đổi tốc độ. Nguồn 115.256 giây, 48 kHz, 0 mẫu bị cắt đỉnh. WAV theo phim có thêm khoảng nghỉ giữa các cảnh.

ECAPA thấp nhất 0.5595, trung bình 0.7727. Tổng điểm lỗi âm tiết của máy 9.2. Các đoạn bị gắn cờ theo số thứ tự trên trang nghe là 8, 17.

| Đoạn | Lời đọc | Lỗi âm tiết | ECAPA | Ghi chú tự động |
|---|---|---|---|---|
| [1](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_000_best_seed821.wav) | Chỉ với hai phút, chị Mai sẽ giúp các em nắm trọn kiến thức về thì quá khứ hoàn thành, từ cấu trúc, | 0.2 | 0.7522 | 'trọn' → ASR nghe 'chọn' |
| [2](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_001_best_seed385.wav) | cách dùng cho đến dấu hiệu nhận biết. | 0.0 | 0.6677 | — |
| [3](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_002_best_seed990.wav) | Đây là một trong những thì quan trọng thường xuất hiện trong các bài kiểm tra tiếng Anh. | 0.0 | 0.7362 | — |
| [4](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_003_best_seed740.wav) | Cùng bắt đầu nhé! | 0.0 | 0.5595 | — |
| [5](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_004_best_seed331.wav) | Đầu tiên là cấu trúc. | 0.0 | 0.6768 | — |
| [6](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_005_best_seed471.wav) | Thì quá khứ hoàn thành có công thức chung là chủ ngữ, cộng hát. | 0.0 | 0.7405 | — |
| [7](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_006_best_seed595.wav) | Theo sau là động từ ở dạng quá khứ phân từ, tức là vê ba hoặc vê e đê. | 0.0 | 0.8265 | — |
| [8](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_007_best_seed375.wav) | Với câu khẳng định, ta có: chủ ngữ, cộng hát, cộng vê ba hoặc vê e đê. | 3.0 | 0.7871 | 'vê e đê' → ASR nghe 'ved' |
| [9](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_008_best_seed460.wav) | Với câu phủ định, ta thêm nót sau hát, tạo thành hát nót. | 0.0 | 0.7126 | — |
| [10](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_009_best_seed1020.wav) | Còn với câu nghi vấn, ta đưa hát lên đầu câu, sau đó đến chủ ngữ và động từ dạng vê ba hoặc vê e đê. | 0.0 | 0.8238 | — |
| [11](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_010_best_seed751.wav) | Các em chỉ cần nhớ một điều: hát được sử dụng với tất cả các chủ ngữ, dù là số ít hay số nhiều. | 0.0 | 0.7561 | — |
| [12](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_011_best_seed812.wav) | Tiếp theo là ba cách dùng quan trọng nhất của thì quá khứ hoàn thành. | 0.0 | 0.7908 | — |
| [13](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_012_best_seed634.wav) | Thứ nhất, diễn tả một hành động đã xảy ra và hoàn thành trước một hành động khác trong quá khứ. | 0.0 | 0.8189 | — |
| [14](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_013_best_seed871.wav) | Ví dụ: When I arrived, she had left. Nghĩa là khi tôi đến, cô ấy đã rời đi rồi. | 0.0 | 0.7521 | — |
| [15](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_014_best_seed415.wav) | Như vậy, hành động cô ấy rời đi xảy ra trước, còn hành động tôi đến xảy ra sau. | 0.0 | 0.7878 | — |
| [16](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_015_best_seed116.wav) | Thứ hai, diễn tả một hành động đã hoàn thành trước một thời điểm xác định trong quá khứ. | 0.0 | 0.8373 | — |
| [17](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_016_best_seed1197.wav) | Các em xem ví dụ sau: By 2020, he had graduated from university. | 6.0 | 0.7402 | '2020' → ASR nghe 'hai nghìn không trăm hai mươi' |
| [18](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_017_best_seed826.wav) | Có nghĩa là trước năm 2020, anh ấy đã tốt nghiệp đại học. | 0.0 | 0.8297 | — |
| [19](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_018_best_seed468.wav) | Thứ ba, diễn tả một hành động xảy ra trước và là nguyên nhân dẫn đến một kết quả trong quá khứ. | 0.0 | 0.8485 | — |
| [20](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_019_best_seed512.wav) | Ví dụ: She was tired because she had worked all day. Cô ấy mệt vì đã làm việc cả ngày. | 0.0 | 0.7732 | — |
| [21](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_020_best_seed966.wav) | Vậy làm thế nào để nhận biết thì quá khứ hoàn thành? | 0.0 | 0.8061 | — |
| [22](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_021_best_seed219.wav) | Các em hãy ghi nhớ một số từ và cụm từ thường gặp như: before, after, by the time, until then, already, just and never. | 0.0 | 0.8064 | — |
| [23](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_022_best_seed436.wav) | Đặc biệt, hãy chú ý cấu trúc by the time cộng với một mệnh đề ở thì quá khứ đơn. | 0.0 | 0.7749 | — |
| [24](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_023_best_seed701.wav) | Khi đó, hành động xảy ra trước thường được chia ở thì quá khứ hoàn thành. | 0.0 | 0.8543 | — |
| [25](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_024_best_seed764.wav) | Tuy nhiên, các em đừng chỉ nhìn vào từ khóa để xác định thì nhé! | 0.0 | 0.7748 | — |
| [26](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_025_best_seed933.wav) | Hãy chú ý đến ngữ cảnh và thứ tự xảy ra của các hành động. | 0.0 | 0.799 | — |
| [27](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_026_best_seed472.wav) | Vậy là chúng ta đã cùng nhau chinh phục ba nội dung quan trọng của thì quá khứ hoàn thành. | 0.0 | 0.8257 | — |
| [28](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_027_best_seed77.wav) | Đó là cấu trúc, cách dùng và dấu hiệu nhận biết. | 0.0 | 0.7038 | — |
| [29](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_028_best_seed221.wav) | Hãy lưu video này lại để ôn tập và luyện tập thường xuyên nhé! | 0.0 | 0.7508 | — |
| [30](C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/_tts-cache/434e0f017eb95808.studio/takes/chunk_029_best_seed510.wav) | Đừng quên theo dõi chị Mai để học thêm nhiều kiến thức tiếng Anh trung học cơ sở quan trọng và chinh phục các kỳ thi sắp tới! | 0.0 | 0.8665 | — |

## Đối chiếu sau khi xuất

- Đã kiểm 30 đoạn được chọn, 67 liên kết audio trong review.html và 76 mốc phụ đề. Từng khối SRT trùng với nội dung và thời điểm lấy từ KIT.dumpCaptions(). Không có mốc chồng nhau hay phiên âm lọt vào SRT.
- Bản Full HD có 3.650 khung ở 30 fps, bản xem thử có 1.460 khung ở 12 fps. Sai số tích lũy từ số khung so với mốc đầu cảnh trong build.json dưới 0,5 ms. Đã đối chiếu tương quan tín hiệu giữa giọng WAV và tiếng AAC giải mã ở từng cảnh, độ lệch tuyệt đối lớn nhất 4.979 ms.
- Lượt kiểm hình cuối đã hết cả tám cảnh báo về thời gian đọc. Vùng an toàn dùng tiêu chí TikTok trong zone_check.py. Nhật ký vẫn ghi các khung lướt qua biên khi máy quay di chuyển và các mục ngoài vùng hẹp hơn dành cho nhiều nền tảng.
- [Số khung](D:/AI/VoiceStudio/runs/mai-qkht-kurz-qa/434e0f017eb95808-frames.json) · [Đối chiếu tiếng](D:/AI/VoiceStudio/runs/mai-qkht-kurz-qa/434e0f017eb95808-sync.json) · [Đối chiếu năm 2020](D:/AI/VoiceStudio/runs/mai-qkht-kurz-qa/434e0f017eb95808-boundaries.json) · [Ảnh từ MP4](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-kurz-review/sheet-1.jpg)

## Thời lượng và kiểm hình

Giọng thực tế trên cả 15 cảnh là studio / ngoc-huyen-2-0 / voice_studio:voxcpm2, alignment=engine. Tổng 02:01.67, cảnh dài nhất 13.00 giây. Bản Full HD dùng lại toàn bộ giọng đã lưu. WAV trùng SHA-256 với bản xem thử.

[Kiểm bố cục](D:/AI/VoiceStudio/runs/mai-qkht-kurz-qa/434e0f017eb95808-qa.log) ở 320, 360 và 736 px — QA OK. [Kiểm vùng an toàn](D:/AI/VoiceStudio/runs/mai-qkht-kurz-qa/434e0f017eb95808-zones.log) ở 15 fps — 15/15 ZONE OK, tổng 1833 khung. Mỗi lần chạm biên khi chuyển động được ghi trong nhật ký.

[Kết quả giải mã](C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/mai-qkht-kurz-review/mp4.json) — 1080 × 1920, 30/1 fps, AAC 48000 Hz, đỉnh -1.5 dBFS, không có lỗi giải mã. Phụ đề gồm 76 mốc lấy từ KIT.dumpCaptions().

| Cảnh | Bắt đầu | Thời lượng (giây) | Giọng (giây) |
|---|---|---|---|
| hook | 00:00.00 | 13.000 | 12.366 |
| form-1 | 00:13.00 | 7.833 | 7.216 |
| form-2 | 00:20.83 | 8.000 | 7.672 |
| form-3 | 00:28.83 | 5.500 | 5.103 |
| note | 00:34.33 | 6.833 | 6.458 |
| use-1 | 00:41.17 | 9.000 | 8.623 |
| use-1b | 00:50.17 | 9.000 | 8.737 |
| use-2 | 00:59.17 | 4.500 | 4.058 |
| use-2b | 01:03.67 | 8.333 | 7.966 |
| use-3 | 01:12.00 | 10.333 | 9.681 |
| signs-1 | 01:22.33 | 9.500 | 8.912 |
| signs-2 | 01:31.83 | 7.833 | 7.563 |
| signs-3 | 01:39.67 | 6.833 | 6.575 |
| recap | 01:46.50 | 6.833 | 6.361 |
| cta | 01:53.33 | 8.333 | 7.965 |
