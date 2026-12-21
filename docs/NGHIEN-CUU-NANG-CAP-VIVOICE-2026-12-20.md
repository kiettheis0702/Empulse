# Nâng cấp ViVoice Studio cho video tiếng Việt

**20/12/2026 · Nghiên cứu trên mã nguồn và dữ liệu của gen-video.** Ưu tiên giọng Việt tự nhiên, đúng nghĩa, giữ được giọng qua nhiều cảnh và dễ sửa sau khi dựng. Tiếng Anh xen câu là bài kiểm riêng.

**Đề xuất giữ ViVoice làm lõi.** Đưa về trước khả năng chọn và ghim một bản đọc cho từng câu của Voicebox, dự báo câu quá dài và kiểm lại bản đã ghép của VoiceStudio, cùng cách so màu giọng trước và sau lọc của VieNeu-TTS-Rust. Thử mô hình mới bằng âm thanh xuất rời. Chưa có bằng chứng để thay toàn bộ hệ thống hoặc tự động đổi giọng khi đang dựng.

| Khi gặp tình huống này | Cải tiến có giá trị nhất | Dấu hiệu thành công |
|---|---|---|
| “Câu trước hay hơn, lấy lại cho tôi” | Ghim bản đã nghe theo câu, hoàn tác, nghe trong cảnh | Mở lại dự án vẫn đúng bản. Không tốn thêm lượt sinh |
| “Cuối câu bị nuốt, đến cảnh sau đã lệch” | So thời lượng thật với mốc, báo tràn trước lúc ghép, nghe lại trên MP4 | Không cắt mất từ để ép khớp và không dời cảnh sau |
| “Đọc được nhưng giống người nước ngoài nói” | Chọn mẫu tham chiếu theo sắc thái, kiểm thanh điệu, nghe mù theo đoạn | Người Việt chọn bản mới nhiều hơn trên lời chưa dùng để chỉnh |
| “Chữ này sửa mãi mà vẫn đọc sai” | Tách cách viết, cách đọc và cách máy nhận dạng. Lưu ngoại lệ theo ngữ cảnh | Sửa đúng chỗ đó, không ảnh hưởng từ đồng dạng trong câu khác |
| “Tôi muốn lấy giọng X đọc bài Y ngay” | Dùng thẻ giọng đã kiểm, lịch sử nghe, mẫu đối chứng, báo quyền và khả năng chạy | CLI, API, giao diện, project và dub cùng chọn một cấu hình |

## 1. Đã có gì trên máy

Đối chiếu mã nguồn của nhánh đang mở tại `a5ddf8c` kèm các sửa đổi trong thư mục làm việc và nhánh [kho giọng](../../gen-video-kho-giong/docs/KE-HOACH-KHO-GIONG-2027.md) tại `27593ad`. Ghi nhận trong lần khảo sát này, không bảo đảm cho lần cập nhật sau.

- ViVoice đã có [đạo diễn giọng và nhiều người nói](../voice_studio/chunker.py), [lưu bản đọc, chấm lại, nghe lựa chọn](../voice_studio/pipeline.py), [kiểm từng âm tiết](../voice_studio/qa.py), căn từ, trộn nhạc, [lồng tiếng theo mốc và sinh lại riêng câu](../voice_studio/dubbing.py). [Studio Hub](../studio_hub/preprod.py) đã kiểm môi trường cục bộ. [Máy chủ](../voice_studio/server.py) đã có API tương thích OpenAI và khóa GPU trong tiến trình.
- Nhánh kho giọng đã có [thẻ và quyết định nghe](../../gen-video-kho-giong/voice_studio/bank.py), [60 câu](../../gen-video-kho-giong/voice_studio/assets/bench/bench-vi-v1.json) gồm 54 câu Việt và 6 song ngữ, [đo WAV ngoài](../../gen-video-kho-giong/voice_studio/bench.py), [tối ưu và nghe mù](../../gen-video-kho-giong/voice_studio/certify.py), từ điển ba lớp, UTMOSv2 và mẫu đối chứng. Việc có công cụ chưa chứng minh đã duyệt bộ câu hay kiểm xong từng giọng. Đối chiếu 13 tệp đã sửa trong `voice_studio/` và `vidgen/tts.py` với mốc `a2921ab` cho thấy cả 13 trùng nội dung Git. Khi hợp nhất cần giữ các sửa đổi mới hơn ở các phần khác của gen-video.
- Kiểm kê trực tiếp **55 thẻ, 45 nháp, 4 đã thử, 6 ngừng dùng**. Chưa có thẻ ghi quyết định trong `human`. 24 thẻ có `commercial_ok`, chỉ một hồ sơ có `extra.rights_confirmed=true`. Hai cờ trả lời hai câu hỏi khác nhau. Giữ riêng giấy phép mô hình, nguồn mẫu giọng, quyền người nói và quyết định nghe. Còn thiếu một trong các điều kiện xuất bản của dự án thì chỉ cho xuất nháp nội bộ.
- Trong [video 62 công thức](../projects/empire-62-hinh-hoc/BAO-CAO-TIEN-DO-VOICE.md), lần sửa gần nhất đổi 11/71 cảnh và giữ lại 60 cảnh. Đây là ca thử thực tế cho bản mới. Không cần bắt đầu lại toàn bộ dự án.

## 2. Đo trên dữ liệu thật

Không cài hai ứng dụng bên ngoài. Đọc mã và ca kiểm của [VoiceStudio v0.6.1](https://github.com/debpalash/VoiceStudio/releases/tag/v0.6.1) và [Voicebox v0.7.3](https://github.com/jamiepine/voicebox/releases/tag/v0.7.3). Các phép đo dưới đây chạy trên máy bằng tệp có sẵn. Các cách làm lấy ý tưởng từ repo khác được thử độc lập. Chưa chạy bộ kiểm của các repo ấy.

### 2.1. Dự báo thời lượng trước khi sinh giọng

[ViVoice](../voice_studio/dubbing.py#L182) ước tính bằng 4,25 âm tiết/giây nhân với tốc độ. [VoiceStudio](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/backend/services/duration_planner.py) dùng tốc độ ký tự trung vị đã đo trong chính bài. Thử cả ký tự và âm tiết để biết cách nào phù hợp với tiếng Việt.

Đọc số mẫu của **302 WAV** từ 3 giọng × 70 câu [bài dã ngoại](VOICE-BA-GIONG-NAM.md) và 92 đoạn hình học. Dùng lời đã chuẩn hóa và thời lượng từng bản gốc trước tăng tốc, không tính khoảng nghỉ ghép thêm. Dùng 10 câu đầu mỗi giọng để ước lượng, so trên 60 câu còn lại. Cùng 60 nội dung cho 3 giọng, tức 180 lượt kiểm. Mốc 250 ms là tiêu chí thăm dò. Dự báo thiếu nghĩa là giọng thật kéo dài hơn ước tính, chưa chắc đã tràn khung hình.

| Phương pháp | Sai số tuyệt đối trung bình | Dự báo thiếu trên 250 ms | Dự báo dư trên 250 ms |
|---|---:|---:|---:|
| Cố định 4,25 âm tiết/giây | 580 ms | 5/180 | 151/180 |
| Ký tự hiệu chỉnh theo bài | 280 ms | 38/180 | 45/180 |
| Âm tiết hiệu chỉnh theo bài | **262 ms** | 62/180 | **17/180** |
| Âm tiết cộng khoảng dự phòng | 289 ms | 15/180 | 81/180 |

Khoảng dự phòng trong phép thử bằng phân vị 90 của thời lượng thực trừ dự báo trên 10 mẫu hiệu chỉnh, lấy tối thiểu 0. Đây là phép thử bổ sung sau khi thấy rủi ro dự báo thiếu. Cần kiểm trên bài khác trước khi dùng mặc định.

| Giọng | Âm tiết/giây ở 10 câu đầu | Sai số cách cũ → theo âm tiết |
|---|---:|---:|
| Quốc Huy Pro | 5,017 | 717 → 267 ms |
| Hải Đăng | 4,927 | 516 → 274 ms |
| Thanh Long Beta | 4,675 | 508 → 244 ms |

**Phép kiểm chéo làm thay đổi khuyến nghị.** Áp nhịp Quốc Huy Pro của bài dã ngoại sang 92 đoạn hình học làm sai số tăng từ 244 lên 495 ms. Hiệu chỉnh lại từ 10 câu hình học đầu thì trên 82 câu còn lại, cách cũ đạt 233 ms và cách mới 234 ms. Cộng biên ở đây làm sai số tăng lên 425 ms. Không nên lưu một tốc độ cố định cho cả đời giọng.

**Cách áp dụng** — hiện cả thời gian dự kiến và khoảng cần dự phòng theo bài, giọng, loại câu, cấu hình. Có WAV thì đo trực tiếp. Với hình cố định, không tự dùng dự báo để nén, cắt hay sửa lời. Cần đối chiếu tỷ lệ báo thiếu và số câu phải sửa thực trên video mới. [Dữ liệu từng câu](file:///D:/AI/VoiceStudio/outputs/nghien-cuu-voice-studio-20261220/du-bao-tung-cau.csv) · [Kết quả và cách tính](file:///D:/AI/VoiceStudio/outputs/nghien-cuu-voice-studio-20261220/ket-qua.json).

### 2.2. Có nên tin bản chép tự động để quyết định tạo lại?

[Nhật ký gốc](file:///D:/AI/VoiceStudio/outputs/empire-62-hinh-hoc-20261220/nhip-nhanh/chinh-qa/quoc-huy-pro/manifest.json) có 40/92 đoạn cần xem. **21 trong 40** có “pi” hoặc “rờ” ở vế lời mong đợi của cảnh báo, đã tách trường hợp Pi-ta-go. Một đoạn có thể kèm lỗi khác. Chỉ số này đo sự tập trung của cảnh báo, không đếm lỗi thật.

Mình đối chiếu đúng tệp phim theo mã kiểm tra trong báo cáo dựng, dùng 71 mốc của bản dựng 313,37 giây. Không lấy mốc của giọng liền 277,07 giây áp lên phim. Cắt theo cảnh và chạy Whisper large-v3-turbo cục bộ hai lần trên từng cảnh, một lần với giọng riêng đã đặt lên timeline, một lần với âm thanh giải mã từ MP4. Cả hai cố định tiếng Việt và dùng 3 nhánh tìm kiếm. 142 lượt nhận dạng. Nếu đặt ngưỡng rất nhạy là có bất kỳ chênh lệch nào theo bộ so chữ hiện tại, 48 cảnh bị đánh dấu ở cả hai bản, 20 cảnh khớp ở cả hai, 3 cảnh chỉ lệch ở MP4. Tiêu chí này khác cờ của 92 đoạn nguồn. Không so hai tỷ lệ như tỷ lệ lỗi trước và sau.

| Cảnh và thời gian | Nghe kiểm có chủ đích | Điều nên làm |
|---|---|---|
| m1 · 9,60 s và p36 · 187,33 s | Whisper trên giọng riêng tự thêm lời kêu gọi đăng ký kênh. Mình nghe cả giọng riêng và MP4, cả hai đang đọc công thức | Đánh dấu kết quả nhận dạng không tin cậy. Kiểm bằng đoạn rộng hơn và âm thanh đối chứng |
| p06 · 34,47 s | Nghe “hai cạnh bằng nhau”. Bản chép nguồn ra lời kêu gọi đăng ký, khi kiểm lại theo cảnh ra “bắn nhau” | Giữ bản đọc, chuyển trường hợp này vào bộ kiểm sai báo động |
| p07 · 37,77 s | “sin” thành “xin” ở bản chép MP4 | Chỉ xét tương đương trong cụm công thức đã biết |
| p09 · 44,80 s | Máy ghi “thứ rắc” ở cụm “tứ giác”. Nghe trên phim vẫn nhận ra “tứ giác lồi” | Cất cả bản chép thô và quyết định của người nghe |
| p20 · 108,00 s | Âm “trừ” nghe gần “chừ”. Cần đặc biệt chú ý vì là phép toán | Giữ cảnh báo, nghe thêm một bản đối chiếu. Không tự coi khác biệt vùng miền là lỗi |
| p24 · 138,23 s và p31 · 164,33 s | Nghe rõ “nhân” ở phim. Whisper viết “B x H” và “6 x 2A”. Bước so chữ đổi “x” thành “ích” | Không tự thay phép nhân bằng biến x. Đối chiếu chuỗi thô, lời chuẩn và âm thanh |

Đã nghe chọn lọc 8 cảnh MP4 kể trên cùng một số đoạn nguồn. Chưa nghe liên tục cả phim. Cần giữ riêng ba loại thông tin gồm **lời hiển thị**, **lời phải đọc** và **bản chép máy**. Kiểm lại bản cuối cho cảnh sửa, điểm nối, câu bị nén, số liệu và công thức. Đề nghị chỉ sinh lại khi có bằng chứng âm thanh hoặc người nghe yêu cầu. [40 cảnh báo đầu vào](file:///D:/AI/VoiceStudio/outputs/nghien-cuu-voice-studio-20261220/40-canh-bao.csv) · [Đối chiếu đủ 71 cảnh](file:///D:/AI/VoiceStudio/outputs/nghien-cuu-voice-studio-20261220/kiem-tra-71-canh.csv).

### 2.3. Vì sao một mô hình được điểm cao vẫn cần nghe đầu câu?

Đo lại [64 bản nghe lần trước](file:///D:/AI/VoiceStudio/outputs/voicebox-vi-20261220/review.html). Cùng mẫu empire-nam, 8 nội dung, 2 lượt cho 4 cấu hình. OmniVoice chạy trực tiếp, ViVoice lấy bản lưu cùng số khởi tạo. Không đại diện cho ứng dụng VoiceStudio hay Voicebox đã tích hợp xử lý riêng.

| Cấu hình | Lời chép khớp theo bộ kiểm | ECAPA trung bình | Có cụm âm nhỏ tách rời đầu câu |
|---|---:|---:|---:|
| VoxCPM2 | 10/16 | 0,779 | 0/16 |
| VieNeu v3 Turbo clone | 6/16 | 0,704 | 0/16 |
| OmniVoice, mã vi | 11/16 | 0,786 | 10/16 |
| OmniVoice, mã en | 13/16 | 0,791 | 8/16 |

Cờ thử nghiệm dùng cửa sổ 10 ms. Tìm cụm âm đầu kết thúc trong 200 ms, thấp hơn đỉnh RMS khung lớn nhất ít nhất 10 dB, sau đó ngắt ít nhất 100 ms dưới ngưỡng tương đối −36 dB trước phần âm chính. Ngưỡng đặt sau khi nghe thấy tiếng ngắn ở đầu một số bản. Có thể bắt cả hơi lấy đà. 18/32 là số cần nghe, chưa phải 18 lỗi. Chưa biết nguyên nhân do mẫu, mô hình hay xử lý biên. **Không cắt tự động**. [Chi tiết tín hiệu](file:///D:/AI/VoiceStudio/outputs/nghien-cuu-voice-studio-20261220/dau-cau.csv).

Không lấy kết quả mã en trên một giọng làm mặc định tiếng Việt. Cần so cả preset bản địa của VieNeu và bản clone với mục tiêu khác nhau. ECAPA đo sự gần với giọng tham chiếu, không chấm độ tự nhiên. Các mẫu chỉ để nghiên cứu nội bộ.

## 3. Những phần đáng đưa về

Các đường dẫn bên dưới trỏ tới phiên bản đã khảo sát. Phần “đưa về” là thiết kế đề xuất cho ViVoice. Không giả định repo gốc đã giải quyết mọi tình huống tiếng Việt.

### Từ VoiceStudio của debpalash

Đây là ứng dụng có tính năng sát nhất với sản xuất video. [Danh mục ngôn ngữ](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/docs/languages.md) có tiếng Việt cho OmniVoice, [VoxCPM2](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/docs/engines/voxcpm2.md) cũng hỗ trợ tiếng Việt. Số 646 áp dụng cho danh mục OmniVoice, không phải từng engine. [Danh mục engine](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/docs/feature-catalog.md) không liệt kê VieNeu.

| Ưu tiên | Bằng chứng từ repo | Đưa về ViVoice như thế nào |
|---|---|---|
| Ngay | [Lập kế hoạch trước khi chạy](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/docs/dub-audio-generation.md) | Nâng `dub --audit-only` để hiện số câu tận dụng được, phải chấm lại, chỉ cần trộn, cần sinh mới, cần rút lời. Cho biết lý do từng câu mà không chạy TTS hay đổi cache |
| Ngay | [Dự báo độ dài](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/backend/services/duration_planner.py) và [lập lịch khớp mốc](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/backend/services/fit_planner.py) | Học nhịp từ bài hiện tại, dự báo theo âm tiết và ký tự. Mốc hình cố định giữ nguyên. Khi quá dài, ưu tiên bản tự nhiên ngắn hơn, giảm khoảng lặng rồi báo cần rút lời. Video dựng mới có thể tăng thời lượng cảnh |
| Ngay | [Nhận dạng lại bản ghép](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/backend/services/dub_qc.py) và [kiểm đúng mốc đã xuất](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/tests/test_dub_qc_fitted_timeline.py) | Đặt ba nút nghe câu nguồn, lời đã khớp hình và MP4 tại cùng điểm. Đối chiếu đúng kịch bản của lần xuất đó, tránh chấm phim cũ bằng lời mới |
| Ngay | [Phát âm theo từ đứng trước và sau](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/backend/services/pronunciation.py#L465) và [ca kiểm](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/tests/test_pronunciation_context.py) | Mở rộng ba lớp từ điển bằng ngôn ngữ, ngữ cảnh, phạm vi môn và ưu tiên rõ. Không thay tiếp trên kết quả đã thay. Không lan qua dấu câu hay phá thẻ tiếng Anh |
| Ngay | [Bảng từ nhận dạng](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/backend/services/asr_vocabulary.py) | Tách từ điển phục vụ máy đọc và bảng đối chiếu kết quả ASR. Luôn giữ bản chép nguyên gốc. Không nhồi đáp án mong muốn vào lần kiểm độc lập |
| Ngay | [Lưu bản tự nhiên](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/backend/services/dub_speech_checkpoints.py), [chỉ làm lại phần thay đổi](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/backend/services/incremental.py) | Tách đầu vào của sinh giọng, chấm, căn mốc và trộn. Đổi phụ đề hiển thị hay nhạc không buộc sinh lại giọng. Dùng phiên bản model và nội dung tham chiếu để phát hiện tệp đổi ngay tại đường dẫn cũ |
| Ngay | [Kiểm tín hiệu theo thời điểm](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/backend/services/audio_quality.py) và [xác định đầu lời](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/backend/services/onset_align.py) | Đánh dấu im lặng ngoài ý muốn, âm lượng vọt, chạm đỉnh, số mẫu không hợp lệ và tiếng đầu hoặc đuôi rời. Nghe được ngay quanh mốc. Phân biệt hơi thở, hiệu ứng chủ đích và âm thừa |
| Kế tiếp | [Bắt sắc thái theo người nói](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/backend/services/prosody_mirror.py) | Học mức nói điển hình của từng người từ âm lượng, tốc độ, cao độ và độ dao động. Chỉ gợi ý mẫu “giải thích”, “hỏi”, “nhấn”, “kết”. Ưu tiên chỉ dẫn đã nhập. Không ép đường cao độ của từng âm tiết Việt theo mẫu ngoại ngữ |
| Kế tiếp | [Ngắt, nhấn, đánh vần](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/docs/expressive-speech.md) | Dùng lại thẻ đạo diễn hiện có. Thêm thử đọc từng cụm, hiển thị chỗ ngắt thực, kiểm tổng tốc độ khi đồng thời có preset, nhấn và ép mốc. Giữ ngắt có chủ đích khi ráp |
| Kế tiếp | [Tạo giọng từ mô tả](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/docs/electron-voice-design.md), [lưu công thức giọng](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/backend/services/voice_design_profiles.py) | Thử ngay VoxCPM2 đã có trước khi thêm model. Cùng một đoạn thử, mô tả và seed được lưu. Sau khi chọn, kiểm lại bằng lời khác và giữ mẫu làm chuẩn để giọng ổn định giữa các tập |
| Kế tiếp | [Tách nền khi lồng tiếng](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/docs/dub-background-separation.md), [phân người nói và biên tập thoại](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/docs/electron-dubbing.md) | Cho video nguồn có nhiều người, phân vai, nghe xác nhận từng người, gán giọng đã có quyền và giữ nền riêng. Tách lời với phụ đề. Nếu tách nền hỏng, giữ nguyên nguồn và cảnh báo |
| Kế tiếp | [Chạy theo lô](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/docs/electron-batch.md), [quy trình tái sử dụng](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/docs/electron-workflows.md), [tiếp tục bài dài](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/backend/services/longform_resume.py) | Ba cấu hình lưu sẵn cho thuyết minh mới, dub theo mốc và thử kho giọng. Tạm dừng, tiếp tục sau lỗi ở câu dở dang và xuất riêng từng cảnh. Chưa cần giao diện kéo thả toàn bộ quy trình |
| Nền tảng | [Kiểm điều kiện thêm engine](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/docs/engine-acceptance.md), [bằng chứng thực thi](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/backend/services/engine_evidence.py), [điều khoản mô hình](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/backend/services/model_licenses.py) | Mỗi model có công dụng, giới hạn, ngôn ngữ, phiên bản, phần cứng, điều khoản và ca nghe cụ thể. Không tự dùng model trả phí khi máy thiếu bộ nhớ |

### Từ Voicebox của jamiepine

Điểm đáng lấy nhất là cách người dựng kiểm soát bản đọc. [Danh sách ngôn ngữ TTS v0.7.3](https://github.com/jamiepine/voicebox/blob/v0.7.3/app/src/lib/constants/languages.ts) chưa có `vi`. Không nên chuyển bộ chọn ngôn ngữ này sang dự án.

| Ưu tiên | Bằng chứng từ repo | Đưa về ViVoice như thế nào |
|---|---|---|
| Ngay | [Phiên bản âm thanh](https://github.com/jamiepine/voicebox/blob/v0.7.3/backend/services/versions.py#L85) và [ghim vào một vị trí trên timeline](https://github.com/jamiepine/voicebox/blob/v0.7.3/backend/services/stories.py#L778) | Mỗi câu giữ bản gốc, bản đã xử lý và bản được chọn. Ghim ở cấp câu của video, không đổi mọi video sử dụng cùng giọng. Tạo thử 3 lần nữa vẫn phát đúng bản ghim |
| Ngay | [Lịch sử](https://github.com/jamiepine/voicebox/blob/v0.7.3/backend/services/history.py) và [mô hình dữ liệu](https://github.com/jamiepine/voicebox/blob/v0.7.3/backend/database/models.py) | Tìm theo từ, giọng, cảnh, lỗi, thời gian, lý do chọn. Từ kết quả mở thẳng vào câu có cả bản trước và sau. Không dùng vị trí câu làm định danh duy nhất |
| Ngay | [Tình trạng engine](https://github.com/jamiepine/voicebox/blob/v0.7.3/backend/services/readiness.py) và [kiểm chọn model](https://github.com/jamiepine/voicebox/blob/v0.7.3/backend/tests/test_generation_engine_resolution.py) | Tách thiếu model, đang tải, đã có tệp, nạp được, chạy được và đủ quyền xuất. Nói rõ engine cuối cùng theo lựa chọn trực tiếp, thẻ giọng hoặc mặc định. Không tự đổi ngầm |
| Kế tiếp | [Hồ sơ preset, clone và thiết kế](https://github.com/jamiepine/voicebox/blob/v0.7.3/backend/services/profiles.py#L582) | Mở một giọng thấy mẫu chuẩn, mẫu đối chứng, vùng giọng, sắc thái, phiên bản, quyền và giọng hợp bài nào. Với tiếng Việt, so chọn đúng mẫu cảm xúc với ghép nhiều mẫu. Tránh ghép lẫn địa phương |
| Kế tiếp | [Hàng đợi và hủy](https://github.com/jamiepine/voicebox/blob/v0.7.3/backend/services/task_queue.py), [ca kiểm](https://github.com/jamiepine/voicebox/blob/v0.7.3/backend/tests/test_task_queue_cancellation.py) | Hiện vị trí trong hàng đợi, hủy riêng job, lưu trạng thái sau khởi động lại. Voicebox dùng hàng trong RAM. ViVoice cần thêm nhật ký bền vững và dùng chung trạng thái giữa CLI, Hub, API |
| Kế tiếp | [Cắt, tách, đổi âm lượng](https://github.com/jamiepine/voicebox/blob/v0.7.3/backend/services/stories.py#L431), [bộ hiệu ứng](https://github.com/jamiepine/voicebox/blob/v0.7.3/backend/utils/effects.py) | Timeline thu gọn theo vai, giọng, nhạc và hiệu ứng. Bật tắt hậu kỳ, so cùng độ lớn. Từ bản gốc khôi phục được mọi lúc. Hạn chế hiệu ứng làm đổi thanh điệu hoặc che phụ âm |
| Khi cần | [Nhập xuất gói](https://github.com/jamiepine/voicebox/blob/v0.7.3/backend/services/export_import.py) và [chia đoạn theo engine](https://github.com/jamiepine/voicebox/blob/v0.7.3/backend/utils/chunked_tts.py) | Xuất gói dựng có cấu hình, lựa chọn, phụ đề và âm thanh được phép. Mẫu riêng tư mặc định ở lại máy. Chia văn bản theo giới hạn token hoặc byte thực, không cắt giữa thẻ hay dấu tiếng Việt. Chỉ hòa biên ở chỗ phù hợp |
| Khi cần | [MCP](https://github.com/jamiepine/voicebox/blob/v0.7.3/backend/mcp_server/tools.py) | Đầu tiên cho công cụ đọc kho, kiểm kịch bản, xem dự báo, phát lại bản có sẵn và yêu cầu sửa riêng câu. Mỗi tác vụ phát sinh phí vẫn cần duyệt đúng lần chạy |

**Để sau** — nhập liệu toàn hệ thống, nhân cách trợ lý, gọi điện, đồng bộ cloud, marketplace, tạo nhạc, ứng dụng di động và thay toàn bộ giao diện bằng Electron. Có giá trị ở sản phẩm khác, chưa có bằng chứng cải thiện phát âm hay thời gian sửa video này.

## 4. Cải thiện chất giọng Việt

### Chọn mô hình theo việc cần làm

| Hướng | Việc đáng thử | Quyết định |
|---|---|---|
| [OpenBMB VoxCPM2](https://huggingface.co/openbmb/VoxCPM2) | Cùng một giọng có phép, so mẫu kèm lời với chế độ dùng giọng tham chiếu và chỉ dẫn sắc thái. Chấm độ rõ thanh hỏi, ngã, phụ âm cuối, nhịp nhấn và độ ổn định sau 2 phút | Giữ làm lựa chọn chính cho clone. Thử tạo giọng bằng mô tả khi cần giọng mới |
| [VieNeu v3 Turbo](https://huggingface.co/pnnbao-ump/VieNeu-TTS-v3-Turbo) | Đánh giá preset gốc riêng với clone. Không dùng điểm clone của empire-nam để xếp hạng các preset. So giọng miền Bắc, Trung, Nam với người nghe quen vùng đó | Giữ. Các preset nguồn chính thức có công bố Apache-2.0. Quyền mẫu ngoài, xác nhận hồ sơ và duyệt kênh là các bước riêng |
| [VieNeu-TTS-Rust](https://github.com/vuisme/VieNeu-TTS-Rust/releases/tag/v0.2.1) | Tận dụng [34 cặp thử có sẵn](file:///D:/AI/VoiceStudio/outputs/vieneu-rust-ab-20261220/Danh-gia.md), kiểm 8 preset bổ sung và [cách lọc có đối chiếu màu giọng](https://github.com/vuisme/VieNeu-TTS-Rust/blob/c7959267883b938448a5071052a0b2181db32d2d/crates/vieneu-tts/src/engine.rs#L4324-L4382) | Lấy ý tưởng. Chưa đổi bộ chạy chỉ vì Rust. Chưa suy quyền của 8 tài sản bổ sung từ giấy phép bản khác |
| [OmniVoice](https://huggingface.co/k2-fsa/OmniVoice#license) | Đối chứng nội bộ về độ giống giọng, câu hỏi và chuyển ngôn ngữ. Kiểm đầu câu với nhiều mẫu gốc. Chạy tách môi trường đã có ở ổ D, đọc kết quả WAV ngoài | Trọng số CC BY-NC. Không làm mặc định cho sản xuất thương mại. Chưa tích hợp vào luồng xuất kênh |
| [VieNeu Enhanced d3](https://huggingface.co/blaze-voice-ai/vienue-v3-turbo-enhanced) | Kiểm tiếng rít và âm đầu với mẫu sạch, mẫu có nhạc và hơi thở. Đánh giá có làm giọng tối, mất âm xát hoặc đổi màu không | Số liệu do tác giả công bố. Chưa tải, chưa nhận điều khoản, chưa đo trên máy. Chỉ đáng thử khi bài kiểm nhiễu đã có chuẩn nghe |

**Thử lọc giọng mẫu.** Chọn cùng đoạn có quyền dùng, giữ bản nguyên, bản chỉ tách nhạc và bản lọc. Ghi lại vị trí cắt và lời đúng với đoạn sau cắt. Kiểm khoảng lặng, chạm đỉnh, sót giọng khác, SNR và ECAPA so với một đoạn độc lập. Sinh cùng câu ngắn rồi nghe mù. Tránh so với chính mẫu đã lọc và không chọn tự động chỉ vì nền im hơn.

**Thử ngữ điệu.** Dùng cùng một giọng ở 4 vai trò trong lời giảng gồm mở câu hỏi, giải thích, đọc biểu thức, kết luận. Mỗi vai trò chọn một mẫu thay vì tăng đồng loạt cao độ và tốc độ. So một đoạn liền có câu trước và sau để phát hiện giọng đổi người, câu nào cũng lên tông hoặc nghỉ sau từng từ. Các nhãn cảm xúc chỉ nên bật khi engine thực sự hiểu, có bản nghe thử và có đường trở về bản gốc.

**Thử song ngữ.** Trước tiên đọc trọn tiếng Việt, sau đó dùng chính giọng ấy đọc các cụm trùng mặt chữ như “can”, “may” và các cặp “board/boat”, “fourteen/forty”. So bản đọc liền và tách cụm có ngữ cảnh. Dùng mốc từ để nghe riêng phần Anh và cả hai chỗ nối. Không chấp nhận bản mất nghĩa vì âm cuối chỉ dựa vào điểm trọn câu. Mỗi loại video cần lưu lựa chọn đọc Anh chuẩn hay phiên âm Việt.

### Giấy phép và chi phí

[Ứng dụng VoiceStudio](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/LICENSE-NOTICE.md) công bố AGPL-3.0-only, phân biệt mã ứng dụng với gói OmniVoice, trọng số và bộ mã hóa âm thanh. Mua Pro không tự cấp quyền cho mọi model. Nên triển khai chức năng trong mã của ViVoice dựa trên hành vi và phép thử đã mô tả, rà điều khoản trước khi dùng mã bên ngoài. [Voicebox](https://github.com/jamiepine/voicebox/blob/v0.7.3/LICENSE) dùng MIT cho mã chính, cần giữ thông báo tương ứng nếu tái dùng và kiểm từng phụ thuộc. Nhãn kỹ thuật trong kho không thay thế tài liệu quyền hay đồng ý của người đọc.

Các phép thử trong báo cáo không phát sinh phí API. Đo thời lượng, đọc thẻ, ghim bản cũ và đổi nhạc không cần lượt TTS. Chấm thêm 71 cảnh trên hai nguồn tốn 142 lượt nhận dạng cục bộ. Với ứng dụng, chỉ kiểm lại cảnh đổi và điểm nối liên quan trong lúc sửa, chạy đủ phim ở bước xuất. Không tự tải model, gửi mẫu, chuyển dịch vụ hay dùng Colab.

## 5. Lộ trình tích hợp

### Đợt 1 · Giảm sai lời và tránh mất bản đã chọn

1. **Hợp nhất phần kho giọng có chọn lọc.** Lấy phần thay đổi sau `a2921ab` đến `27593ad`. So lại tệp đang sửa trước khi gộp. Kiểm thẻ, lệnh, từ điển, chấm WAV ngoài và báo quyền. Giữ nguyên profile và cache. Không chạy di trú ghi đè cho 55 thẻ đã có.
2. **Chặn mất lời khi dub.** [Đoạn xử lý hiện tại](../voice_studio/dubbing.py#L645) có thể cắt phần vượt giới hạn, ghi `clipped_ms`, sau đó [trả trạng thái ok](../voice_studio/dubbing.py#L823). [CLI](../voice_studio/cli.py#L408) đọc khóa `ok` với mặc định đúng. Đây là phát hiện từ code, chưa chứng minh phim đã giao bị cắt. Tách kết quả chạy, mức nghe duyệt và khả năng xuất. Còn nghi cắt âm có tiếng thì giữ WAV đầy đủ, nêu mã câu và số ms thiếu, không đè bản đã duyệt. Cảnh nén quá khoảng 1,12× chuyển nghe bắt buộc theo quy ước dự án. Mức trần cũ 1,35× không phải bằng chứng an toàn.
3. **Chọn bản cho từng câu.** Tận dụng `takes/`, [bộ nhớ tạm](../voice_studio/pipeline.py#L326) và [kiểm thử tái tạo](../voice_studio/tests/test_dubbing_cache.py). Lưu mã dự án, cảnh, câu ổn định, lần sinh, dấu vết lời đọc, giọng, model, seed, tệp gốc, người chọn và lý do. Ghim độc lập với điểm QA. Bản ghim hết khớp khi đổi lời hay giọng, vẫn giữ trong lịch sử. Cho nghe trước, sau và liền mạch cùng hai câu lân cận.
4. **Bộ so chữ có ngữ cảnh.** Dùng các ca p06, p07, p24, p31, p36. Nếu Whisper ghi `B x H` và biểu thức nguồn xác định phép nhân, so “nhân”. Vẫn phải đọc biến x trong phương trình, không quy mọi `x` thành “nhân”. Trường hợp không chắc chuyển nghe. Ghi kết luận cho đúng bản ghi, không cộng điểm hàng loạt.

### Đợt 2 · Nâng chất giọng và tốc độ dựng

- Đặt thử nghiệm dự báo ở chế độ chỉ báo. Hiện số câu cần sinh và lý do. Chạy lại một video mới chưa dùng để điều chỉnh, đo cả số báo thiếu và số lần người dựng phải sửa.
- Bổ sung mẫu tham chiếu theo sắc thái, kiểm tiếng đầu câu, đối chứng lọc, mức nghỉ và kiểm bản sau ghép. Nối việc người dùng đánh giá từng câu với danh sách lỗi hay gặp của đúng giọng.
- Thiết kế màn hình nghe trên giao diện hiện có, không mở thêm ứng dụng. Chọn cùng câu giữa các giọng, ẩn tên khi so, nghe mẫu gốc, dạng sóng có mốc lỗi, nút ghim, hoàn tác, chỉ tạo lại phần đã đổi. Cờ “đã nghe câu này” tách khỏi “duyệt giọng cho kho”.
- Mỗi công việc có thể tiếp tục sau lỗi. Trên RTX 5070 12 GB, lập lịch theo RAM và VRAM thực, ưu tiên câu đang nghe. Kiểm trống tối thiểu 8 GiB RAM trước việc nặng. Không tự chiếm GPU bằng nhiều model lớn cùng lúc.

### Đợt 3 · Mở rộng khi có kết quả

Dùng [hàm chấm WAV ngoài](../../gen-video-kho-giong/voice_studio/bench.py#L218) trước khi viết tích hợp model mới. Tách tiến trình nếu có xung đột thư viện. Trả WAV ở tần số gốc kèm cấu hình đã dùng, thời gian, bộ nhớ, quyền và cảnh báo. Có ích trên tiếng Việt rồi mới thêm vào trình chọn. Mở rộng lồng nhiều vai, giữ nhạc nền, nhập SRT và gói dự án khi cần bản dịch hoặc podcast.

### Tiêu chí kiểm thử đề xuất

| Ca kiểm | Điều kiện đạt |
|---|---|
| Sửa 1 câu trong 71 cảnh | Chỉ các đoạn có đầu vào tổng hợp thay đổi được sinh lại. Các bản gốc ghim ở cảnh khác còn nguyên. Căn và trộn lại khi cần |
| Đổi nhạc, đổi phụ đề hiển thị, đổi bộ chấm | Không tạo thêm lời. Chấm hoặc xuất lại đúng tầng bị đổi. Đổi model ngay tại cùng đường dẫn phải phát hiện được |
| Câu không vừa khung | Giữ đủ WAV tự nhiên, chỉ rõ ID, khoảng thiếu và phương án. Không phát hành bản mất từ hoặc làm trôi mốc sau |
| Đổi “nhân” thành “chia”, “trừ” thành “cộng”, đổi 14 thành 40 | Cờ nghiêm trọng vẫn hiện. Quy tắc giảm báo nhầm không được che lỗi số, đơn vị và toán tử |
| Nhấn hủy, tắt mở, mất 1 WAV | Đọc lại lựa chọn, chỉ phục hồi phần thiếu. Không tự chọn bản khác nếu thiếu tệp đã ghim |
| Đo giọng | Dùng 20 câu sàng lọc rồi 60 câu của nhánh kho giọng, thêm lời chưa dùng khi chỉnh. Cùng điều kiện, số lượt, âm lượng, không chọn thủ công bên thắng |
| Nghe mù | Ưu tiên tiếng Việt. So trên ít nhất 3 giọng có quyền thử, 2 loại bài, có lựa chọn hòa. Lưu số lần thắng, thua, hòa theo từng giọng. Kiểm lại theo bài dài và người nghe thứ hai khi có. Nếu chỉ thắng một nhóm thì chỉ bật cho nhóm ấy |
| Phát hành | Không còn lỗi nghiêm trọng chưa xử lý, đủ quyền, người nghe đã duyệt và kiểm đúng tệp xuất. Chưa đạt vẫn được giữ nháp nội bộ |

**Quy mô để dự trù máy.** Hai cấu hình × 3 giọng × 20 câu × 2 seed = 240 kết quả cấp câu trước các lượt ứng viên và sửa lỗi. Với 60 câu là 720. Tái dùng 20 câu đầu nếu trùng toàn bộ đầu vào. Không nhầm con số này với số lần gọi model thực của `certify`, vì lưới dò có nhiều cấu hình và một câu có thể bị tách hoặc sinh nhiều lần. Đo thời gian nóng, lúc nạp model, dung lượng, tỷ lệ phải đọc lại và số phút chỉnh trên mỗi phút phim.

[Bộ bằng chứng và mã đo trên máy](file:///D:/AI/VoiceStudio/outputs/nghien-cuu-voice-studio-20261220/) · [Dữ liệu thử đọc Việt – Anh](file:///D:/AI/VoiceStudio/outputs/voicebox-vi-20261220/listening.json). Các ngưỡng thăm dò và lộ trình trên là đề xuất. Chưa sửa bộ sinh giọng, cài thêm phần mềm, gộp nhánh hoặc thay đổi quyền hồ sơ.
