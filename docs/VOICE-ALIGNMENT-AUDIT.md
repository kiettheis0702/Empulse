# Voice và căn phụ đề: bằng chứng QA ngày 08/09/2026

## Phạm vi phép đo

Đã đo ngoại tuyến trên **66 clip Edge đang có trong cache, tổng cộng 3.892 từ**. Mẫu gồm 60 file ghi rõ `provider=edge` và 6 file cache cũ nhận diện bằng tên giọng `vi-VN-*`. Tất cả có audio gốc, mốc Edge và token khớp kịch bản. Không gọi API, không cài ASR và không sửa cache gốc.

Không tìm được manifest hoặc script của phép đo **49 clip, 0,29 → 0,24 giây** được nhắc trong phiên trước. Vì vậy báo cáo này không xác nhận lại con số đó và không so trực tiếp với nó.

Script tái lập: [`projects/production-qa/alignment_audit.py`](../projects/production-qa/alignment_audit.py).
Kết quả chi tiết: `work/production-qa/alignment.json`, gồm danh sách từng clip, SHA-256 audio/metadata/source, số từ, cách tính và sai số từng phương pháp.

```powershell
.venv/Scripts/python -X utf8 projects/production-qa/alignment_audit.py
```

Script chọn toàn bộ raw cache Edge phù hợp tại thời điểm chạy; nếu thêm clip mới, tập mẫu và kết quả sẽ thay đổi. Dùng manifest và fingerprint trong JSON để đối chiếu lần đo.

## Kết quả

Sai số là khoảng cách tuyệt đối giữa mốc dự đoán và mốc Edge đã lưu. “MAE theo mốc” cho mỗi thời điểm bắt đầu/kết thúc từ trọng số như nhau; “MAE theo clip” cho mỗi clip trọng số như nhau.

| Phương pháp | MAE theo mốc | MAE theo clip | Mốc sai không quá 0,25 giây | Mốc sai hơn 1 giây |
|---|---:|---:|---:|---:|
| Nội suy toàn bài theo độ dài từ | 0,485 giây | 0,422 giây | 32,5% | 700 |
| Chỉ căn câu vào các khoảng lặng dài nhất¹ | 0,209 giây | 0,323 giây | 73,4% | 6 |
| DP hiện tại: câu + dấu phẩy, giữ thứ tự | **0,175 giây** | **0,289 giây** | **82,3%** | **5** |

¹ Đây là bản tái dựng phương pháp cũ, không phải source lưu trữ của phép đo 49 clip.

DP hiện tại không có mốc âm, chồng nhau hoặc vượt thời lượng trong tập này. Sai số phân vị 95 là **0,700 giây**, sai số lớn nhất **1,043 giây**. Vì vẫn có ngoại lệ, không dùng lời mô tả “không còn lệch hàng giây” hoặc “phụ đề khớp tuyệt đối”.

Chỉ lấy 60 clip có `provider=edge` rõ ràng cho kết quả MAE theo mốc **0,170 giây**; số liệu đầy đủ có trong JSON.

Đây là mẫu tiện dụng lấy từ cache phát triển, không phải tập kiểm thử độc lập. Mốc Edge cũng đã qua ánh xạ token; số/viết tắt mà engine đọc lại có thể có từ được nội suy. **Phép đo trên Edge không chứng minh cùng sai số trên audio Gemini**, và không đánh giá chất lượng nghe hoặc độ giống giọng Trạm AI.

## Sửa lỗi đã kiểm chứng

- Gemini/OpenAI thử tối đa 4 lần với lỗi dịch vụ/mạng tạm thời, chờ 1/2/4 giây hoặc Retry-After/RetryInfo; dừng vòng chờ ngắn nếu dịch vụ yêu cầu đợi hơn 30 giây. Không thử lại lỗi xác thực và quota ngày/không được cấp quota. Edge giữ tối đa 8 lần.
- Model Gemini mặc định vẫn có đường dự phòng khi 404/429. Timeout hết số lần thử được chuyển thành `TTSError`, để build xử lý dự phòng nhất quán. Các test HTTP hoàn toàn giả lập, không chứng minh tài khoản người dùng đang bị 503 hoặc hết quota.
- Cache audio nén bao gồm pause, phiên bản aligner và mốc từ đầu vào; cache đoạn cảnh bao gồm điểm cắt. Đổi pause, chia lại cùng kịch bản hoặc cập nhật mốc căn lời không tái dùng đoạn audio cũ. Raw provider cache vẫn được giữ.
- DP chỉ gán dấu phẩy trong đoạn giữa hai mốc câu lân cận. Bỏ việc ép tối thiểu 50 ms/từ gây chồng mốc ở đoạn quá ngắn. Hai fixture từng tái hiện lỗi đã được giữ trong `tests/test_align_dp.py`.

11 regression test đã thất bại trên code trước sửa và đạt sau sửa. Lượt chạy toàn suite tại thời điểm hoàn tất nhánh voice: **96 passed, 4 integration deselected**. Kiểm tra thêm 10.000 fixture khoảng nghỉ không đều với seed 45 đều giữ token, thứ tự và giới hạn thời lượng (dung sai làm tròn 0,5 ms).

```powershell
.venv/Scripts/python -m pytest -q tests/test_tts_reliability.py tests/test_continuous.py tests/test_align_dp.py tests/test_tts.py tests/test_pauses.py tests/test_align_pauses.py tests/test_premium.py -m "not integration"
```

## Giọng thực tế và cách báo kết quả

`work/<slug>/build.json` ghi yêu cầu trong `voice_requested`; mỗi `scenes[].tts` ghi `provider`, `voice`, `model`, `alignment`, `cached` từ kết quả thực tế, kể cả khi đã dự phòng sang Edge. **`model=null` ở cache cũ nghĩa là chưa biết model đã tạo audio**; không suy ra Gemini 3.1 chỉ từ cấu hình yêu cầu.

| `alignment` | Ý nghĩa |
|---|---|
| `engine` | Có mốc từ từ engine, có thể nội suy token engine đọc khác |
| `whisper` | Dùng mốc từ từ nhận dạng Whisper, có thể nội suy khi ánh xạ về kịch bản |
| `pause_estimate` | Ước lượng theo dấu câu/khoảng lặng, có thể rơi về nội suy nếu không tìm được mốc |
| `proportional_estimate` | Nội suy theo độ dài từ trên thời lượng audio |

Aoede/Charon là lựa chọn của pipeline theo phong cách tham chiếu. Chưa xác minh giọng, model hoặc nhà cung cấp mà Trạm AI dùng; không báo “giống 99%” từ nhận xét của model chấm video.

Gemini không dùng `rate`/`pitch`; chỉnh bằng `style` hoặc kịch bản. Edge dùng cả hai. OpenAI đổi `rate` thành `speed = 1 + phần trăm / 100`; FPT chia phần trăm cho 10, làm tròn và giới hạn thành mức −3…3. OpenAI/FPT không dùng `pitch`.

Giá và hạn mức phải kiểm tra theo tài khoản/model khi sử dụng; không hứa cố định số video miễn phí mỗi ngày. Nhận xét của judge cần đối chiếu với audio riêng vì chữ trên màn hình có thể làm model nhận nhầm lời đọc.

## Giọng trong bốn bản production-v2

Đã đối chiếu bốn `projects/*/production-v2.json`, các `work/release-*/build.json` và `work/production-qa/release/verification.json`. SHA-256 của cả bốn MP4 đang xuất khớp manifest. Bảng dưới ghi metadata thực tế, không suy ra từ model yêu cầu:

| Slug | Giọng thực tế | Model thực tế | Thời lượng |
|---|---|---|---:|
| `release-khoa-hoc-tau-thep` | Gemini Aoede | `null` — cache cũ chưa ghi model | 55,433 giây |
| `release-cong-nghe-ssd-hdd` | Gemini Charon | `gemini-2.5-flash-preview-tts` | 53,067 giây |
| `release-dia-ly-suez` | Gemini Charon | `gemini-3.1-flash-tts-preview` | 52,133 giây |
| `release-cinematic-song-cham` | Gemini Aoede | `gemini-3.1-flash-tts-preview` | 72,900 giây |

Tất cả 24 cảnh ghi **`alignment=pause_estimate`**. Video tàu thép tái dùng raw cache (`cached=true`); ba video còn lại ghi `cached=false` ở lần build được manifest lưu. Cấu hình tàu thép yêu cầu model 3.1, nhưng metadata cũ không đủ chứng minh model đã tạo audio nên vẫn báo `null`.

Bốn file đều có AAC stereo 48 kHz và kết quả giải mã toàn bộ `pass`. Phụ đề giữ đúng văn bản nguồn (`subtitle_transcript=exact`); điều này **không xác minh thời điểm từng từ hoặc việc voice thực sự đọc đủ từng từ**. Mức integrated loudness đo trên MP4 lần lượt −15,62 / −15,73 / −16,02 / −15,87 LUFS; true peak lần lượt −2,55 / −3,71 / −2,27 / −1,96 dBTP. Dùng trường `input_i`/`input_tp` của phép đo FFmpeg trong JSON, không nhầm với trường dự báo `output_i`/`output_tp` khi chuẩn hoá.

Các số đo này chứng minh file có tín hiệu âm thanh và định dạng giải mã được, không chứng minh chất lượng nghe chủ quan, phụ đề đúng tuyệt đối hoặc người dùng nghe được trên thiết bị của họ. Cần nghe audio riêng và xem các chỗ chuyển cảnh khi nghiệm thu; không dùng điểm judge video để nhận dạng giọng hay thay cho word-time ground truth.

## Kiểm tra cảnh báo từ “nghe” trong cinematic

Ở bản cinematic đầu tiên (model 2.5, SHA-256 `0af7d1e4d49f39c25fbc42cf98bd556cb735415fb96f854aec067695d7c5094c`), hai lượt chép audio-only ghi từ cuối hook thành “ne”. Kiểm tín hiệu bên dưới áp dụng cho **bản cũ này**, nhằm phân biệt phát âm gốc với lỗi cắt/nén.

- Khoảng **7,700–10,700 giây** của audio hook gồm **72.000 mẫu PCM 24 kHz**, giống từng mẫu với khoảng **7,838–10,838 giây** trong raw TTS continuous. Chênh lệch vị trí do đã nén một khoảng nghỉ trước đó; không mất mẫu âm thanh trong cụm từ nghi vấn.
- Toàn bộ file hook là đúng prefix PCM của audio continuous sau nén. Điểm cắt ở **10,710 giây**; khoảng lặng đo được bắt đầu **10,260 giây**, nên còn khoảng **450 ms im lặng trước điểm cắt**.
- Sau cộng lead-in 0,1 giây và mastering, đoạn voice có hệ số tương quan tín hiệu **0,9905** so với hook. Không có khung 20 ms đang có lời bị biến thành im lặng. Đây là phép so tín hiệu của cùng một bản thu qua xử lý, **không phải điểm giống giọng Trạm AI**.

Kết luận giới hạn: **không thấy lỗi cắt cảnh hoặc nén khoảng nghỉ làm mất âm trong cụm từ này**. Phép so mẫu không quyết định được giọng gốc phát âm chuẩn hay judge nghe/chép nhầm; cần nghe A/B nếu muốn kết luận về phát âm.

Các đoạn 3 giây cùng cụm từ và bằng chứng nằm trong `work/production-qa/audio-review/cinematic-hook-cut/`:

| File | Nội dung |
|---|---|
| `raw-phrase.wav` | Raw TTS trước nén/cắt/mastering |
| `cut-hook-phrase.wav` | Audio cảnh hook sau nén và cắt |
| `final-voice-phrase.wav` | Track lời đọc đã mastering |
| `final-mix-phrase.wav` | Âm thanh trích từ MP4 thành phẩm, gồm nhạc |
| `waveforms.png` | Bốn hàng lần lượt raw trắng, hook xanh dương, voice xanh lá, MP4 vàng |
| `audit.json` | Cửa sổ so, hash MP4, kết quả PCM và điểm cắt |


Bản bàn giao đã **tạo lại toàn bộ giọng** với chỉ dẫn phát âm rõ, giữ nguyên kịch bản. Model thực tế là `gemini-3.1-flash-tts-preview`, thời lượng 72,900 giây; MP4 SHA-256 `d37c6820c9516642fd4cbbfceac357b87db80ed73a89d7ff71ccfcbb74c67644`. Lượt chép độc lập từ âm thanh MP4 mới đã ghi đúng “nghe”, không phát hiện từ bị cắt hoặc chỉ dẫn bị đọc. Phản hồi đầy đủ tại [audio review cinematic](audio-review/release-cinematic-song-cham.md). Bản mới đã kiểm lại decode, mức âm, SRT và 18 trạng thái hình. Nhận xét phát âm vẫn là đánh giá của model; các phép đo không thay thế việc nghe của người dùng.
