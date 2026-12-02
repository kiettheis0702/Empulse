# QA giọng song ngữ và video HTHT Zine

**Bản Ngọc Huyền 2.0 đạt kiểm tra kỹ thuật để xem và nghe duyệt nội bộ. Bản này mới thực hiện một phần kế hoạch song ngữ.** Ba ví dụ đầu chưa dùng cách tách giọng Việt–Anh đã đề ra, chưa có lượt A/B tám câu để chọn cách đọc từ khóa, và phụ đề in sẵn lệch lời ở một số cụm. Đổi từ giọng chị Mai trong kế hoạch sang Ngọc Huyền 2.0 là đúng yêu cầu của lần lồng này.

[Mở video 2 phút 48 giây](../../output/htht-zine.ngoc-huyen-2-0.draft.mp4) · [Nghe các đoạn trích có nhạc và các câu riêng](D:/AI/VoiceStudio/outputs/htht-zine-ngoc-huyen-2-0/review.html) · [Xem kế hoạch đối chiếu](KE-HOACH-GIONG-SONG-NGU.md)

## Những đoạn cần xem hoặc nghe trước

| Mốc trên MP4 | Quan sát | Đánh giá |
|---|---|---|
| **0:07–0:09** · câu 02 | Ở 7,65 s, hình đã hiện “và since với for.” Căn từ trên tiếng MP4 đặt chữ “và” ở khoảng 8,22 s. | **Phụ đề đi trước lời khoảng nửa giây.** |
| **0:24–0:44** · câu 08, 11, 14 | Cả ba ví dụ dùng `bilingual_ref` thay vì cách nối Việt–Anh trong luật S. Khi cắt riêng cụm Anh, Whisper nhận đủ “I have visited Da Nang twice”, “She has lost her key” và “I have studied English for five years”. | **Chưa đạt luật S.** Nội dung ba ví dụ nhận dạng đúng. Cần người nghe duyệt âm cuối của *lost*, trọng âm và chỗ chuyển ngôn ngữ. |
| **0:59–1:06** · câu 20–21 | Đoạn đủ ngữ cảnh cho “I, you, we, they” và “he, she, it”. Khi cắt riêng danh sách, máy bỏ “I” ở câu 20 và ghi “Hey, she, it” ở câu 21. | **Nghe lại hai danh sách đại từ.** Hai cách kiểm cho kết quả khác nhau. [Nghe đoạn này](D:/AI/VoiceStudio/outputs/htht-zine-ngoc-huyen-2-0/listen-mix/02.mp3) |
| **1:08,80–1:10,67** · câu 23 | “She hasn't finished her homework” nhận đủ cả dạng phủ định. Tốc độ chạm 1,28×. Đuôi bản thu kết thúc ở 70,671 s, quá cửa sổ 41 ms, còn 39 ms trước câu 24. | **Đạt ngưỡng tốc độ tối đa, cần nghe độ gấp.** Đây là một trường hợp quá cửa sổ nhưng vẫn giữ trọn đuôi và chưa đè câu sau. |
| **1:13–1:20** và **2:11–2:17** · câu 25–26, 42–43 | Ở câu 25, máy nhận riêng được *have* và *has*. Ở câu 42–43, cùng từ khóa cho “Sins”, “4”, “Fork” hoặc “For” tùy cách cắt và ngôn ngữ nhận dạng. Câu 42 chạy 1,265×. | **Ưu tiên nghe tính nhất quán của từ khóa.** Kết quả trên một từ rất ngắn không đủ để kết luận người đọc phát âm sai. [Nghe have/has](D:/AI/VoiceStudio/outputs/htht-zine-ngoc-huyen-2-0/listen-mix/03.mp3) · [Nghe since/for](D:/AI/VoiceStudio/outputs/htht-zine-ngoc-huyen-2-0/listen-mix/06.mp3) |
| **1:29–1:31** · câu 29 | Căn từ đặt đầu cụm “for three days” gần 89,86 s. Ở 90,40 s màn hình còn hiện “gian, như là for two years,” và đến khung 90,65 s mới thấy cụm tiếp. | **Phụ đề theo sau lời.** Cụm ví dụ tiếng Anh dài vẫn được máy nhận đủ. |
| **1:53–1:57** · câu 36 | Ở chỗ nối từ “có” sang “since then”, căn từ ước tính khoảng nghỉ 321 ms. Mức giọng ở phần có tiếng trong 250 ms đầu vế Anh thấp hơn cuối vế Việt khoảng 9,1 dB. Ba chỗ nối còn lại chênh tối đa 2,3 dB theo cùng phép đo. | **Nghe lại độ liền mạch và âm lượng.** Âm đầu /s/ ảnh hưởng số đo cục bộ. Chưa có cơ sở kết luận cả vế Anh bị nhỏ. |
| **2:02–2:06** · câu 39 | Khi nhận cả câu, máy từng tự sửa cả hai vế thành “She has finished”. Khi kiểm riêng, hai lần cắt vế đầu cho “she have finished” và “Does she have finished”. Vế sửa cho “She has finished”. Hình ở 2:03 cũng ghi “She have finished” trong thẻ câu sai. | **Giữ nguyên ví dụ sai có chủ đích.** Có bằng chứng cho sự phân biệt *have/has*. [Nghe cả hai vế](D:/AI/VoiceStudio/outputs/htht-zine-ngoc-huyen-2-0/listen-mix/05.mp3) |
| **2:42–2:44** · câu 49 | Khung 163,26 s có chữ “nhé!”. Ở 163,38 s phụ đề đã biến mất. Căn từ đặt đầu tiếng “nhé” gần 163,46 s. | **Chữ biến mất trước khi từ cuối bắt đầu.** Đây là điểm nên chỉnh rõ nhất ở phần tổng kết. |
| **2:44–2:48** · câu 50 | Giữ nguyên toàn bộ lời kết, nhịp 1,238×. Máy nhận đủ tới “nâng cao”, bản thu kết thúc ở 168,139 s. | **Đủ lời, còn chờ nghe nhịp câu kết.** |

[Khung hình đối chiếu tại các mốc lệch phụ đề](../../output/htht-zine.ngoc-huyen-2-0.draft-review/captions-check.jpg)

## Đối chiếu từng phần của kế hoạch

| Mục | Trạng thái trên bản đã xuất |
|---|---|
| Giọng, lời và hình | **Đúng yêu cầu của lần lồng.** Hồ sơ chạy dùng `ngoc-huyen-2-0`, VoxCPM2. Đã so khớp nguyên văn, ID, đầu và cuối của cả 50 mốc với kịch bản giao. Luồng hình H.264 trùng SHA-256 với video nguồn. |
| Luật S · ba câu ví dụ | **Chưa áp dụng.** Câu 08, 11, 14 giữ “Ví dụ như câu” không có dấu hai chấm. Cả ba đều ra `bilingual_ref`. Bốn đoạn thực sự dùng `bilingual_splice` là 22, 23, 24, 36. |
| Luật T · tách câu theo thời gian từng từ | **Chưa áp dụng cho chín câu được nêu.** 02, 20, 21, 28, 35, 39, 41, 45, 46 vẫn có một mốc hình mỗi câu. Các đoạn thu bổ sung nằm trong câu 32 và 33. Tổng 52 đoạn thu cho 50 mốc. |
| Luật K và thử A/B | **Chưa có lựa chọn đã nghe duyệt.** Kịch bản cuối giữ thẻ Anh quanh từ khóa, gần với K1. Thư mục dự án chưa có `pilot_cues.json`, `cue_overrides.json` hoặc kết quả bình chọn tám câu K1/K2. Những lượt thu lại từng câu không thực hiện phép thử K1/K2 trong kế hoạch. |
| Luật V và N | **Đạt ở cấp kịch bản.** Các từ dấu hiệu giữ thẻ tiếng Anh. Bản chạy có sửa riêng âm thanh của *just*. “since twenty twenty” viết bằng chữ, “Da Nang” giữ nguyên. Khi cắt riêng, máy nhận “since 2020, since Monday, since last year” và nhận được địa danh trong các ví dụ. |
| Xuất cue và thu lại có chọn lọc | **Đạt một phần.** `build_novoice.py` có `--cues-only`, lấy mốc từ bản đọc cũ. Mã hiện tại chưa đọc `cue_overrides.json` hoặc hỗ trợ `split_at`. Job đã thực hiện kiểm mốc, dùng cache, thu lại có chọn lọc, rút khoảng nghỉ và chỉnh vài từ bằng âm của chính giọng này. Hai câu từng bị cắt đuôi ở lượt đầu là 17 và 23. |
| Phiếu nghe sáu mục và quyền dùng giọng | **Chờ người nghe duyệt.** Chưa có đánh giá bằng tai về sáu thanh, trọng âm, âm cuối, độ tự nhiên, cao độ chỗ nối và độ giống mẫu xuyên suốt. ECAPA ở đây so với **Ngọc Huyền 2.0**. Hồ sơ giọng lấy từ demo Vbee và chưa xác nhận quyền xuất bản. Bước tùy chọn đổi mẫu mồi của chị Mai không áp dụng cho giọng đang dùng. |

Phân bố thực tế của 52 đoạn thu là **19 Việt thuần, 16 đọc nối với từ Anh, 13 `bilingual_ref` và 4 `bilingual_splice`**. Trong nguyên liệu ban đầu, kế hoạch dự báo lần lượt 19, 14, 15 và 4. Manifest vẫn có 13 đoạn `bilingual_ref`, nên mục tiêu giảm gần hết chế độ này chưa đạt.

## QA trên file MP4

- **Hình và âm thanh.** FFmpeg giải mã hết 2:48,365. Hình dọc 1080×1920, 30 fps, 5.051 khung hình. Âm thanh AAC stereo 48 kHz. Đo lại bằng EBU R128 được −14,8 LUFS-I, đỉnh thực −2,7 dBTP. Đã xem 58 khung trải từ đầu đến cuối và kiểm thêm vùng phụ đề tại các mốc nêu trên. Ở các khung đã xem, thẻ công thức, câu sai và câu sửa đều đọc được. [Chuỗi khung 0–42 s](../../output/htht-zine.ngoc-huyen-2-0.draft-review/sheet-1.jpg) · [45–87 s](../../output/htht-zine.ngoc-huyen-2-0.draft-review/sheet-2.jpg) · [90–132 s](../../output/htht-zine.ngoc-huyen-2-0.draft-review/sheet-3.jpg) · [135 s đến hết](../../output/htht-zine.ngoc-huyen-2-0.draft-review/sheet-4.jpg)
- **Khớp đầu câu và tốc độ.** 50/50 đoạn bắt đầu đúng vị trí đặt trên timeline. Không có mốc bị cắt đuôi. Có **7 mốc vượt 1,12×** cần nghe theo kế hoạch: 08 (1,186×), 11 (1,226×), 23 (1,280×), 24 (1,205×), 32 (1,132×), 42 (1,265×), 50 (1,238×). Không mốc nào vượt 1,28×.
- **Phụ đề bên trong câu.** So 124 thời điểm bắt đầu nhóm chữ trong dữ liệu dựng gốc với đầu từ tương ứng do MMS căn trên AAC của MP4. Độ lệch tuyệt đối trung vị 0,107 s, phân vị 90 là 0,391 s, lớn nhất 0,615 s. Các số này so với **lịch phụ đề gốc**. Thời điểm chữ thực sự xuất hiện trên hình còn chịu nhịp chuyển cảnh. Các kết luận ở câu 02, 29 và 49 đã được kiểm thêm bằng khung MP4 thực tế.
- **Màu giọng và thanh tiếng Việt.** ECAPA thấp nhất 0,5841, trung bình 0,7001. Cả 52 đoạn vượt ngưỡng 0,55 của kế hoạch. Sáu đoạn còn cờ nhận dạng là các câu 14, 20, 28, 29, 42, 43. Các sai khác ghi trong manifest tập trung vào từ Anh hoặc cách viết số. Chưa xác nhận được tiêu chí “đúng toàn bộ sáu thanh” bằng tai.
- **Phần tiếng Anh.** Đã cắt 34 cụm hoặc từ thuộc 23 mốc từ AAC bằng MMS rồi chạy Whisper ở chế độ tiếng Anh. Những ví dụ có *lost*, *finished*, *gone* ở câu 11, 22–24 và 41 đều nhận được từ đích. Ở bài sửa lỗi, cả “I have went / I have gone” và “I have visited Da Nang yesterday / I visited Da Nang yesterday” đều được phân biệt. Chép đúng từ là bằng chứng về khả năng nhận diện; độ rõ âm cuối và trọng âm vẫn cần người nghe chấm.

**Thứ tự xử lý nếu sửa bản tiếp.** Ưu tiên khớp lại ba đoạn phụ đề đã xác nhận lệch. Giữ hình hiện tại, có thể chỉnh nhịp lời bên trong đúng ba mốc này. Nếu cần đổi thời điểm chữ in sẵn, phải xuất lại hình. Sau đó thử A/B tám câu theo kế hoạch bằng chính giọng Ngọc Huyền 2.0, chốt cách đọc năm từ khóa rồi mới áp dụng luật S và T cho phần còn lại.

Lượt này chỉ kiểm và lập báo cáo, chưa tạo bản lồng mới. [Bảng chi tiết 50 câu](D:/AI/VoiceStudio/outputs/htht-zine-ngoc-huyen-2-0/QA.md) · [Manifest bản lồng](D:/AI/VoiceStudio/outputs/htht-zine-ngoc-huyen-2-0/manifest.json) · [Mẫu gốc Ngọc Huyền 2.0](D:/AI/VoiceStudio/sources/vbee/hn_female_ngochuyen_full_24k-st.mp3)

