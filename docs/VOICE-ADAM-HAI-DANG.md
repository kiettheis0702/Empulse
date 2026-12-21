# Adam bựa và Hải Đăng

Khi nhận yêu cầu “dùng Adam bựa” hoặc “dùng Hải Đăng”, chọn đúng preset gốc của VieNeu v3 Turbo trong ViVoice Studio. Có thể bỏ dấu hoặc đổi chữ hoa, chữ thường. Giữ lời đọc và mức tốc độ người dùng chỉ định. Hai giọng này dùng để thử nội bộ trong dự án.

| Tên gọi | Mã hồ sơ | Đề xuất nghe thử | Mẫu đã lưu trên máy |
|---|---|---|---|
| Adam bựa · Adam bua | `vieneu-adam-bua` | Câu đố, mở bài có cú bất ngờ. Bắt đầu với `studio` ở 1,00× | [WAV Adam bựa](file:///D:/AI/VoiceStudio/sources/vieneu_v3_presets/vieneu-adam-bua.wav) |
| Hải Đăng · Hai Dang | `vieneu-hai-dang` | Giải bài theo từng bước. Bắt đầu với `studio` ở 1,00× | [WAV Hải Đăng](file:///D:/AI/VoiceStudio/sources/vieneu_v3_presets/vieneu-hai-dang.wav) |

## Bản nghe sau khi kiểm tra lại

[So sánh cùng lời với mẫu V3 trên máy, VieNeu V4 và Vbee](file:///D:/AI/VoiceStudio/outputs/adam-hai-dang-20261218/doi-chieu/Doi-chieu.md) · [Nghe V4 và bản dự án](file:///D:/AI/VoiceStudio/outputs/adam-hai-dang-20261218/doi-chieu/01-v4.mp3) · [Nghe ba giọng đọc cùng câu tiếng Việt](file:///D:/AI/VoiceStudio/outputs/adam-hai-dang-20261218/doi-chieu/02-vbee.mp3). Đây là đối chiếu với demo công khai. Adam Tốp Tốp V4 là giọng tham khảo gần nhất trong ba mẫu Adam đã thử, chưa xác nhận là cùng preset với Adam bựa.

Các bản này là **bản nháp nội bộ chờ nghe duyệt**. Đã nghe đối chiếu các đoạn cũ và mới trên âm thanh giải mã, kiểm file WAV, MP3 và đọc kết quả Whisper. Bản cũ vẫn còn trong thư mục cha để so sánh.

- [Trước và sau, 23 giây](file:///D:/AI/VoiceStudio/outputs/adam-hai-dang-20261218/qa-v2/truoc-sau.mp3) phát Hải Đăng cũ ở 0 giây, Hải Đăng mới ở 5,94 giây, Adam bựa cũ ở 11,37 giây và Adam bựa mới ở 17,78 giây. Nghe sau “vội” và “đeo kính” để kiểm tiếng bật và tiếng lẫn vào chỗ nghỉ.
- [Bài bốc thăm, 25 giây](file:///D:/AI/VoiceStudio/outputs/adam-hai-dang-20261218/qa-v2/boc-tham.mp3) phát Adam bựa trước, Hải Đăng từ 13,35 giây.
- [Bài giảm giá, giữ nguyên “It's still”](file:///D:/AI/VoiceStudio/outputs/adam-hai-dang-20261218/qa-v2/giam-gia.mp3) phát Adam bựa trước, Hải Đăng từ 21,29 giây. [Bản mở rộng “It is still”](file:///D:/AI/VoiceStudio/outputs/adam-hai-dang-20261218/qa-v2/giam-gia-it-is.mp3) dễ phân biệt hơn ở đầu câu tiếng Anh. Khi dạy dạng rút gọn, giữ nguyên dạng đề bài và nghe kỹ các phụ âm cuối.

| Giọng và bài đọc | MP3 riêng | Nghe từng câu | Thời lượng | ECAPA trung bình / thấp nhất theo câu |
|---|---|---|---:|---:|
| Adam bựa · bốc thăm | [Nghe](file:///D:/AI/VoiceStudio/outputs/adam-hai-dang-20261218/qa-v2/adam/voice_48k.mp3) | [Review](file:///D:/AI/VoiceStudio/outputs/adam-hai-dang-20261218/qa-v2/adam/review.html) | 12,95 giây | 0,726 / 0,660 |
| Hải Đăng · bốc thăm | [Nghe](file:///D:/AI/VoiceStudio/outputs/adam-hai-dang-20261218/qa-v2/dang/voice_48k.mp3) | [Review](file:///D:/AI/VoiceStudio/outputs/adam-hai-dang-20261218/qa-v2/dang/review.html) | 11,28 giây | 0,726 / 0,654 |
| Adam bựa · giảm giá | [Nghe](file:///D:/AI/VoiceStudio/outputs/adam-hai-dang-20261218/qa-v2/adam-song-ngu/voice_48k.mp3) | [Review](file:///D:/AI/VoiceStudio/outputs/adam-hai-dang-20261218/qa-v2/adam-song-ngu/review.html) | 20,89 giây | 0,735 / 0,633 |
| Hải Đăng · giảm giá | [Nghe](file:///D:/AI/VoiceStudio/outputs/adam-hai-dang-20261218/qa-v2/dang-song-ngu/voice_48k.mp3) | [Review](file:///D:/AI/VoiceStudio/outputs/adam-hai-dang-20261218/qa-v2/dang-song-ngu/review.html) | 18,77 giây | 0,779 / 0,707 |

### Những gì đã thay đổi

- **Tạp âm trong khoảng nghỉ.** Hai tệp `room_tone_48k.wav` có tiếng bật và phần đuôi âm tiết. ViVoice từng lấy các đoạn này chèn ngẫu nhiên giữa câu. Dự án nay bỏ phần âm nền đó khi dùng hai hồ sơ này, kể cả khi lồng tiếng theo mốc. Hơi thở tự nhiên trong bản đọc được giữ nguyên.
- **Nhịp.** Đã so bốn mức 100%, 65%, 45% và 30% của khoảng nghỉ do bộ ghép chèn thêm. Chọn 45% cho `speak`, `project` và đường gọi của `vidgen` với VieNeu, preset `studio`. Tốc độ phát âm vẫn là 1×. Mức 30% có một lần Whisper chép “chọn” thành “tròn”. Mức 65% cũng khớp lời, phù hợp để thử khi bài cần nhiều thời gian suy nghĩ. Để so nhịp, truyền `--pause-scale 0.65` hoặc `--pause-scale 1`. Các mốc nghỉ chỉ định bằng thẻ được giữ nguyên. Nhịp `dub` theo video nguồn.
- **Đo sau khi xuất.** Cùng 20 tệp đọc từng câu, đã so mã SHA-256 để kiểm các lượt đọc trùng nhau. Khoảng nghỉ trung vị ở 16 chỗ nối giảm từ 680 ms xuống 430 ms, tính cả phần lặng trong mỗi lượt đọc, đo bằng cửa sổ 10 ms ở ngưỡng −40 dBFS. Whisper chép khớp cả bốn cặp WAV và MP3 sau chuẩn hóa. ECAPA chỉ đo độ gần màu giọng với mẫu. Nghe cả file để đánh giá ngắt nghỉ, độ rõ dấu và giọng tiếng Anh.
- **Câu mới.** Với bài gấp giấy, Whisper chép “phần” thành “phân” ở giây 7,55 của bản Adam bựa dù kiểm từng câu khớp. Đọc lại riêng câu này với lời dẫn dài hơn cho kết quả khớp. [Adam bựa đã sửa](file:///D:/AI/VoiceStudio/outputs/adam-hai-dang-20261218/qa-v2/adam-giay-2/review.html) và [Hải Đăng](file:///D:/AI/VoiceStudio/outputs/adam-hai-dang-20261218/qa-v2/dang-giay/review.html) có cách diễn đạt câu thứ ba khác nhau.
- **Khi chạy đồng thời.** Đã tách tên tệp WAV tạm cho từng lượt để hai tác vụ cùng xuất `voice_48k.wav` trong các thư mục riêng có thể chạy song song. Vẫn cần chọn thư mục kết quả riêng cho mỗi tác vụ.

Xem [báo cáo kiểm tra](file:///D:/AI/VoiceStudio/outputs/adam-hai-dang-20261218/qa-v2/qa-final.json) và [kết quả thử bốn mức ngắt](file:///D:/AI/VoiceStudio/outputs/adam-hai-dang-20261218/qa-v2/kiem-nhip.json). Bài bốc thăm dùng các lượt đã lưu từ CPU, riêng Hải Đăng dùng `--candidates 1` kèm tự thử lại khi phát hiện lỗi. Lần tạo mới có thể chọn lượt đọc khác. Dùng WAV đã lưu nếu cần khớp tuyệt đối.

## Cách gọi lại

Với lời mới, lệnh dưới đây dùng tên ngắn để chọn trực tiếp preset. Dự án mặc định dùng `studio` ở 1,00×.

```powershell
.\voice_studio\vs.ps1 speak --voice "Adam bựa" --text "Thử thách nhỏ nhé, đừng mở máy tính vội!"
.\voice_studio\vs.ps1 speak --voice "Hải Đăng" --text "Lấy mười tám chia cho bốn mươi, mình được bốn mươi lăm phần trăm."
```

- Mã hồ sơ và biệt danh đều đọc cấu hình từ `card.json`. Với hai giọng trên, CLI, API, Gradio, hàng việc, vidgen và dub cùng dùng VieNeu, hệ số nghỉ 0,45, preset `studio` và tốc độ 1,00×. Khi không có thẻ, mặc định là VoxCPM2, hệ số nghỉ 1,0, `studio` và 1,00×.
- Với `vidgen`, dùng `"voice": {"provider":"studio","name":"vieneu-hai-dang"}`. Có thể thay mã bằng `"Hải Đăng"`, `"Adam bựa"` hoặc `"vieneu-adam-bua"`.
- Muốn giữ VoxCPM2, thêm `--engine voxcpm2` cho `speak`, `project` hoặc `dub`. Dự án dùng `voice.engine` hoặc khóa cũ `voice.model`. Đổi sang engine khác sẽ bỏ các thông số riêng của engine trên thẻ. Thẻ thoại nhiều người như `[voice:vieneu-adam-bua]:` dùng chung engine của lần dựng.
- Với video đã dựng, kiểm `dub --audit-only` trước khi lồng tiếng. Các trường `engine`, `style_preset`, `base_tempo` và `pause_scale` trong tệp mốc ghi đè mặc định. Muốn giữ nhịp dub cũ khi gọi bằng mã, đặt `"style_preset":"tiktok-viral","base_tempo":1.15,"pause_scale":1.0`. Hệ số nghỉ chỉ áp dụng giữa các đoạn trong cùng mốc.
- Bộ tên rút gọn ưu tiên tệp và hồ sơ riêng đã tồn tại. Nếu máy có hồ sơ cá nhân trùng `adam-bua` hoặc `hai-dang`, dùng mã đầy đủ như trên. Không rút gọn thành “Adam”.
- Khi GPU đang bận và máy đã lưu bộ trọng số PyTorch, có thể chạy cục bộ bằng CPU. Đặt `CUDA_VISIBLE_DEVICES=-1`, `VOICE_STUDIO_VIENEU_CPU_BACKEND=pytorch` và `HF_HUB_OFFLINE=1` trong riêng tiến trình gọi `vs.ps1`. Cách này chậm hơn và tránh phải tải thêm bộ ONNX. Để chạy lại đúng các bài trên, trong thư mục cha của `qa-v2` có `boc-tham.txt` và `anh-viet.txt` dùng với `--script-file`.

## Dự án có thể đổi engine khi gọi bằng mã

Ngày 21/12/2026, đối chiếu 55 thẻ trên máy với 36 tệp `projects/*/project.json`, 78 tệp Python và 2 tệp PowerShell trong `projects/` ở mốc `ca00f8e`. Có 13 thẻ dùng VieNeu. Không tìm thấy mã nào trong số đó được ghi trực tiếp trong các tệp đã quét.

| Dự án | Mã giọng | Engine cũ → mới |
|---|---|---|
| Không có dự án khớp | — | — |

Nếu script nhận mã từ tham số lúc chạy hoặc từ tệp ngoài phạm vi quét, kiểm tra cấu hình trước khi dựng lại.

## Cách kiểm trước khi giao

1. Nghe thử cùng một đoạn thuần Việt, có câu hỏi và phép tính. Tách câu ở điểm dừng ý. Viết số phức tạp thành lời. Khi xen tiếng Anh, để riêng một vế Việt đủ dài rồi bọc cả cụm Anh trong `<en>…</en>`.
2. Đọc `manifest.json`. Kiểm `voice_profile.voice_id`, `engine`, `qa_summary`, từng câu và tốc độ thực. Chạy Whisper trên WAV sau ghép và đối chiếu từ bị báo lỗi với bản nghe. Ưu tiên sửa chữ hoặc nhịp của riêng câu vướng, giữ các câu ổn bằng bộ nhớ đệm. Kiểm kỹ khi ECAPA dưới 0,58 hoặc tốc độ vượt 1,12×.
3. Kèm file đọc, mẫu đối chiếu và `review.html`. Đánh dấu **bản nháp chờ nghe duyệt** khi chưa có người nghe hoặc còn cảnh báo quyền sử dụng.

## Nguồn và phạm vi sử dụng

[VieNeu-TTS của Phạm Nguyễn Ngọc Bảo](https://github.com/pnnbao97/VieNeu-TTS/blob/main/README.vi.md) liệt kê riêng hai giọng trong nhóm tuyển chọn. Máy dùng [vieneu 3.8.4](https://pypi.org/project/vieneu/3.8.4/), tệp `vieneu/assets/voices_v3_turbo.json`. Cả hai đều có nhãn nam, Bắc, tự nhiên. Hải Đăng có tên cũ Minh Quân Pro. Adam là một preset nam miền Nam khác. Tên `hf-adam-tiktok-vn` thuộc nguồn dữ liệu khác.

Tài liệu [VieNeu v3 Turbo trên Hugging Face](https://huggingface.co/pnnbao-ump/VieNeu-TTS-v3-Turbo#-usage-rights--licensing-faq) nêu Apache 2.0 cho bộ đi kèm, nhưng bảng giọng trên trang này mô tả phiên bản 3.7.1. Hai hồ sơ cục bộ ghi CC BY-NC 4.0, chưa có `extra.rights_confirmed: true`. Giữ cảnh báo theo quy định dự án và giới hạn bản thử ở máy cá nhân cho đến khi xác nhận quyền của đúng bộ giọng.
