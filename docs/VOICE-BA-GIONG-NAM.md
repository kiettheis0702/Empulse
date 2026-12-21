# Quốc Huy Pro, Hải Đăng và Thanh Long Beta

**Bản nháp nội bộ chờ nghe duyệt · 19/12/2026.** Nghe [trích bài dài](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/toi-uu/NGHE-THU/01-ABC.mp3) và [thử âm cuối](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/toi-uu/NGHE-THU/03-ABC-tieng-anh.mp3) trước khi mở [đáp án](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/toi-uu/NGHE-THU/02-dap-an.txt). Hai bài dùng cùng thứ tự ngẫu nhiên. Bản so sánh đã cân âm lượng và giữ nguyên tốc độ phát âm.

## Gọi giọng

Tên đầy đủ có dấu hoặc không dấu đều dùng được với `speak`, `project`, `dub`, API cục bộ và `vidgen`. Giữ nguyên mã hồ sơ nếu cần chỉ định engine riêng. Tệp và mã giọng riêng đã tồn tại được ưu tiên.

| Tên | Mã hồ sơ | Engine khi gọi bằng tên | Hệ số nghỉ ở chế độ studio | Mẫu đối chiếu |
|---|---|---|---|---|
| Quốc Huy Pro | `vbee-quoc-huy-pro` | `voxcpm2` | 0,35 | [Vbee, từ giây 44](https://www.youtube.com/watch?v=QlisW0Ep-YM&t=44s) |
| Hải Đăng | `vieneu-hai-dang` | `vieneu` | 0,45 | [VieNeu V3 trên máy](file:///D:/AI/VoiceStudio/sources/vieneu_v3_presets/vieneu-hai-dang.wav) |
| Thanh Long Beta | `vbee-thanh-long-beta` | `voxcpm2` | 0,45 | [Vbee 24k-stl](https://vbee.s3.ap-southeast-1.amazonaws.com/audios/demo/vbee/hn_male_thanhlong_talk_24k-stl.mp3) |

Chạy từ thư mục gốc dự án. Ví dụ dưới đây dùng tốc độ 1×. Có thể thay tên trong dấu ngoặc kép.

```powershell
.\voice_studio\vs.ps1 speak --voice "Quốc Huy Pro" --text "Giữa âm hai và âm năm, số nào lớn hơn?"
.\voice_studio\vs.ps1 speak --voice "Hải Đăng" --script-file "D:\AI\VoiceStudio\outputs\ba-giong-nam-20261219\truc-so.txt"
.\voice_studio\vs.ps1 speak --voice "Thanh Long Beta" --script-file "D:\AI\VoiceStudio\outputs\ba-giong-nam-20261219\chung.txt"
```

Trong `project.json`, dùng `"voice": {"provider":"studio","name":"Hải Đăng","style":"studio","rate":"+0%"}`. Nếu đặt `model` thì giá trị đó được ưu tiên. Với mã `vieneu-hai-dang` phải ghi `"model":"vieneu"` để chọn preset gốc. Với API sử dụng `engine` trên `/v1/studio/synthesize` hoặc `model` trên `/v1/audio/speech`. Video đã có hình và mốc thời gian vẫn dùng `dub` cùng bảng cue, kiểm `--audit-only` trước. Cấu hình engine, tốc độ và preset ghi rõ trong bảng cue được giữ nguyên.

## Thử bài dài và tiếng Anh

Ba giọng đọc cùng [70 câu về chuyến dã ngoại](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/toi-uu/day-hoc.txt) và [6 câu thử âm cuối](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/toi-uu/tieng-anh.txt). Mỗi bản có WAV 48 kHz PCM 24-bit, MP3, SRT và trang chọn từng câu. Mở [số đo bài dài](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/toi-uu/NGHE-THU/kiem-tra.json) và [số đo bài tiếng Anh](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/toi-uu/NGHE-THU/kiem-tra-anh.json).

| Giọng | Bài dài | Kiểm âm cuối | Khoảng nghỉ trung vị | ECAPA trung bình 10 câu đầu → 10 câu cuối |
|---|---|---|---|---|
| Quốc Huy Pro | [Nghe](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/toi-uu/huy-day-hoc/voice_48k.mp3) · [Duyệt](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/toi-uu/huy-day-hoc/review.html) | [Nghe](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/toi-uu/huy-tieng-anh/voice_48k.mp3) · [Duyệt](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/toi-uu/huy-tieng-anh/review.html) | 0,43 giây | 0,826 → 0,834 |
| Hải Đăng | [Nghe](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/toi-uu/dang-checked/voice_48k.mp3) · [Duyệt](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/toi-uu/dang-checked/review.html) | [Nghe](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/toi-uu/dang-tieng-anh/voice_48k.mp3) · [Duyệt](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/toi-uu/dang-tieng-anh/review.html) | 0,45 giây | 0,824 → 0,815 |
| Thanh Long Beta | [Nghe](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/toi-uu/long-day-hoc/voice_48k.mp3) · [Duyệt](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/toi-uu/long-day-hoc/review.html) | [Nghe](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/toi-uu/long-tieng-anh/voice_48k.mp3) · [Duyệt](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/toi-uu/long-tieng-anh/review.html) | 0,46 giây | 0,844 → 0,883 |

Đã thử 16, 24 và 28 bước với VoxCPM2, nhiệt độ nền 0,67, 0,78 và 0,86 với VieNeu, nhiều seed và năm mức nghỉ. [Kết quả so cấu hình](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/toi-uu/cau-hinh.json) gồm các lượt cũ và mới. Số lượt mỗi phương án khác nhau. Giữ 24 bước với CFG theo ý câu và nhiệt độ nền 0,78. Bài dài bắt đầu từ một lượt đọc mỗi câu và thử lại khi bộ kiểm báo lỗi. Khi sử dụng thông thường, ViVoice vẫn mặc định hai lượt mỗi câu. Khoảng nghỉ tính từ biên có tiếng của các tệp câu và phần lặng ghép thêm. Các mốc nghỉ người dùng ghi rõ vẫn được ưu tiên.

Với Quốc Huy Pro, mẫu câu hỏi dài ba giây có nhạc còn sót và chưa giải quyết lỗi đọc “thủng” thành “thùng”. Hai mẫu song ngữ bổ sung chưa cho kết quả ổn định. Giữ hồ sơ hiện tại, không ép đủ bốn kiểu khi nguồn chưa đạt. Hải Đăng vẫn dùng preset gốc, nên kiểm kỹ “board”, “boat” và phụ âm cuối của “minutes” trước khi dùng cho bài dạy phát âm.

VoxCPM2 có thể dùng CUDA Graphs cho phần khử nhiễu của hai giọng Vbee trên GPU, bỏ qua khi có LoRA. So trực tiếp bốn cặp cùng seed trên RTX 5070, thời gian sinh từng câu giảm từ 6,44–7,93 giây xuống 2,18–3,14 giây. Ba cặp trùng mẫu, một cặp Thanh Long lệch đỉnh 0,000284 trên thang ±1. Đây là phép thử ngắn, không bao gồm tải mô hình, kiểm lời và ghép âm. Để đối chiếu bằng cách chạy cũ, đặt `$env:VOICE_STUDIO_CUDA_GRAPH='0'` trước khi mở tiến trình mới. Âm thanh đã có trong bộ nhớ đệm vẫn được dùng lại.

Bộ kiểm đã chấm lại số viết bằng chữ số trong câu song ngữ, giữ nguyên giá trị Whisper trả về để phân biệt “fourteen” và “forty”. Một đoạn tiếng ngắn tách khỏi cuối câu tiếng Anh sẽ kích hoạt nghe kiểm và thử lại khi phù hợp. Bản cuối dùng chung lời, có sửa vài cách diễn đạt sau khi nghe bản đầu. Riêng Hải Đăng đã thử thêm lượt cho câu 4 để loại bản có mẫu chạm ngưỡng. Cả 228 lượt câu được chọn đều khớp theo bộ kiểm, không còn cờ cảnh báo từng câu. Đã nghe các trích đoạn đầu, giữa, cuối, các chỗ nghi ngờ và bài tiếng Anh. Chưa nghe liền mạch cả ba bài dài.

[Hải Đăng thử bằng VoxCPM2](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/toi-uu/dang-anh-vox/voice_48k.mp3) tách “board” và “boat” dễ hơn trong bài thử, nhưng nghe khoảng dừng dài ở câu 4, sau “chuyến đi”. Giữ VieNeu gốc làm mặc định. [Duyệt từng câu của bản thử](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/toi-uu/dang-anh-vox/review.html).

## Bản nghe trước tối ưu

Nghe [trục số](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/nghe-mu-ABC.mp3) và [giảm giá kèm tiếng Anh](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/giam-gia-ABC.mp3) với [đáp án riêng](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/dap-an.txt).

| Giọng | Bài trục số | Bài giảm giá | ECAPA trung bình theo câu, trục số / giảm giá |
|---|---|---|---|
| Quốc Huy Pro | [MP3](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/huy-toan/voice_48k.mp3) · [Từng câu](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/huy-toan/review.html) | [MP3](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/huy-vox/voice_48k.mp3) · [Từng câu](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/huy-vox/review.html) | 0,755 / 0,786 |
| Hải Đăng | [MP3](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/dang-toan/voice_48k.mp3) · [Từng câu](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/dang-toan/review.html) | [MP3](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/dang-final/voice_48k.mp3) · [Từng câu](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/dang-final/review.html) | 0,771 / 0,757 |
| Thanh Long Beta | [MP3](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/long-toan/voice_48k.mp3) · [Từng câu](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/long-toan/review.html) | [MP3](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/long-final/voice_48k.mp3) · [Từng câu](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/long-final/review.html) | 0,820 / 0,844 |

Đã nghe và kiểm [sáu bản](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/kiem-tra.json). Mỗi thư mục có WAV 48 kHz PCM 24-bit, MP3, SRT, manifest và trang nghe từng câu. Không có mẫu bị cắt đỉnh hoặc câu bị đánh dấu trong 27 câu đã chọn. ECAPA đo độ gần với mẫu tham chiếu từng giọng. Không dùng điểm này để xếp hạng độ tự nhiên giữa các giọng. Các bài thử dài khoảng 8–20 giây. Video dài và thuật ngữ mới cần kiểm riêng.

### Cách chọn cấu hình

- **Quốc Huy Pro.** Đã tách nhạc bằng HDemucs từ đoạn Vbee giới thiệu đích danh giọng này. Mẫu giải thích lấy ở 44,22–53,29 giây, mẫu nhấn ở 53,29–59,30 giây. Đã kiểm lời từng đoạn, ghép tham chiếu 15,26 giây, không dùng đoạn có người dẫn. So với [đoạn giữ riêng](file:///D:/AI/VoiceStudio/sources/vbee/quoc-huy-pro/hold-1.wav) ở 9,58–19,25 giây, ECAPA toàn bài đạt 0,733 và 0,820. Đoạn giữ riêng cùng nguồn thu. Với bài giảm giá, VoxCPM2 giữ màu giọng ở câu hỏi tốt hơn [bản thử VieNeu](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/huy-vieneu/review.html).
- **Hải Đăng.** Dùng preset VieNeu v3 Turbo gốc đã có trên máy, giữ cả khả năng clone qua VoxCPM2. Trong [bản thử VoxCPM2](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/dang-vox-2/review.html), câu 5 còn cảnh báo “nghìn” thành “ngân” ở cụm “một trăm tám mươi nghìn”. Bản VieNeu đọc rõ cụm này.
- **Thanh Long Beta.** Giữ hồ sơ 24k-stl với mẫu mồi 7,39 giây và tham chiếu 16,169 giây. Đã loại việc phát lại đuôi âm tiết trong khoảng nghỉ. Trên bài giảm giá, chọn VoxCPM2 vì giữ chất giọng tốt và âm đầu của “shirt” rõ hơn [bản thử VieNeu](file:///D:/AI/VoiceStudio/outputs/ba-giong-nam-20261219/long-vieneu/review.html).
- **Câu số tiền.** Ở lượt đầu, hai giọng đọc “bốn mươi tư” đúng lời nhưng Whisper ghi 144.000 và bộ so chữ đổi thành “bốn mươi bốn”. Bản dùng chung viết “bốn mươi bốn” để kiểm thống nhất. Không thay ngưỡng hoặc bỏ qua lỗi trong bộ chấm.

## Phạm vi sử dụng

Các hồ sơ nằm trong `D:\AI\VoiceStudio\voices`. Không huấn luyện LoRA. Hai giọng Vbee dùng bản demo để thử nội bộ. Hải Đăng dùng preset của Phạm Nguyễn Ngọc Bảo (pnnbao-ump), hồ sơ cục bộ ghi CC BY-NC 4.0. Cả ba chưa có xác nhận quyền xuất bản trong dự án. Giữ cảnh báo, không đăng kênh hoặc chép lên Drive dùng chung khi chưa có quyền phù hợp.
