# Toàn bộ cách xử lý voice hiện tại của gen-video

Ngày đối chiếu: **18/09/2026**. Mã nguồn tại commit **`f1d146a`**, cây làm việc sạch trước khi thêm tài liệu này.

Tài liệu mô tả hành vi đang có trong mã nguồn, từ lời đọc trong `project.json` đến tiếng trong MP4, gồm cấu hình, dịch vụ TTS, căn lời, cắt cảnh, cache, hậu kỳ, lệnh sử dụng và giới hạn. Các tên model là giá trị được cấu hình trong repo; tài liệu không xác nhận tình trạng cung cấp, giá hay quota hiện hành của dịch vụ bên ngoài. Không gọi dịch vụ tạo giọng trong lần rà soát này.

## 1. Tổng quan

**Voice được tạo bằng dịch vụ TTS qua mạng; Python và FFmpeg xử lý audio tại máy.** Chrome dùng để render phần hình, không phải bộ máy đọc văn bản của pipeline.

Hệ thống có bốn adapter TTS: **Edge, Gemini, OpenAI và FPT.AI**. Khi build với cấu hình mặc định:

1. Lấy `narration` của tất cả cảnh.
2. Chọn Gemini nếu tìm thấy `GEMINI_API_KEY`; nếu không thì chọn Edge.
3. Dùng giọng mặc định tương ứng: Gemini **Aoede**, Edge **HoaiMy**.
4. Nếu có từ hai cảnh và `continuous=true`, ghép lời thành một bài rồi tổng hợp cả bài.
5. Lấy hoặc ước lượng thời điểm bắt đầu/kết thúc từng token.
6. Rút ngắn những khoảng im lặng quá dài.
7. Cắt audio thành các phần ứng với cảnh.
8. Tạo timeline, cue phụ đề và dữ liệu chuyển động theo lời.
9. Đặt các đoạn voice vào timeline, xử lý EQ, compressor và loudness.
10. Trộn với nhạc có tự hạ âm lượng theo voice và SFX, giới hạn biên độ, ghép vào MP4.

```mermaid
flowchart TD
    A[project.json: scenes[].narration và voice] --> B[Chọn provider và tên giọng]
    B --> C{Continuous và ít nhất 2 cảnh?}
    C -->|Có| D[Ghép toàn bộ lời đọc]
    C -->|Không| E[Tổng hợp từng cảnh]
    D --> F[Cache raw hoặc gọi TTS]
    E --> F
    F --> G[Mốc từ: engine / Whisper / ước lượng]
    G --> H{Nhánh continuous?}
    H -->|Có| I[Nén khoảng lặng nếu bật, rồi cắt cảnh]
    H -->|Không| J[Audio từng cảnh]
    I --> K[Timeline + cue + envelope]
    J --> K
    K --> L[HTML karaoke và chuyển động]
    K --> M[Ghép voice và mastering]
    M --> N[Nhạc ducking + SFX + limiter]
    L --> O[Video hình không tiếng]
    N --> P[master.wav]
    O --> Q[MP4 có AAC + SRT riêng]
    P --> Q
```

Nguồn điều phối: `vidgen/build.py`, hàm `prepare()` và `build()`.

## 2. Đầu vào lời đọc

### 2.1. Văn bản nào được đọc?

Mỗi cảnh bắt buộc có `scenes[].narration` là chuỗi không rỗng. Parser loại khoảng trắng đầu/cuối. Ví dụ:

```json
{
  "id": "s1",
  "kind": "hook",
  "title": "Vì sao tàu thép nổi?",
  "narration": "Thép nặng hơn nước. Vậy vì sao một con tàu thép khổng lồ vẫn có thể nổi?"
}
```

Chỉ `narration` được đưa vào TTS. `title`, `points`, `caption`, `emphasis` là dữ liệu hình/chữ; pipeline không tự đọc các trường đó. `emphasis` không tự biến thành chỉ dẫn nhấn giọng cho TTS.

Chưa có bước tự động chuẩn hóa cách đọc số, đơn vị, tên riêng hoặc từ tiếng Anh trước TTS. Hướng dẫn viết kịch bản của dự án yêu cầu người viết xử lý ngay trong `narration`, ví dụ dùng “hai mươi phần trăm” khi muốn kiểm soát cách đọc. Đây là quy trình biên soạn, không phải chức năng chuyển đổi số thành chữ trong Python.

### 2.2. “Từ” trong code nghĩa là gì?

Code dùng `text.split()`: một token là một cụm ký tự ngăn bằng khoảng trắng. Với tiếng Việt, “khoa học” được tính thành hai token. Không có bộ phân đoạn từ theo nghĩa ngôn ngữ học hay phân tích âm vị.

Phụ đề giữ văn bản kịch bản, rồi ánh xạ thời gian vào văn bản đó. Vì vậy SRT có đủ chữ chưa chứng minh audio đã phát âm đủ từng chữ.

## 3. Cấu hình voice đầy đủ

Cấu hình mặc định khi **build project** nằm trong `vidgen/spec.py`:

```json
{
  "voice": {
    "provider": "auto",
    "name": "auto",
    "rate": "+4%",
    "pitch": "-5Hz",
    "continuous": true,
    "pause": 0.7,
    "master": "auto"
  }
}
```

Các trường người dùng khai báo được trộn đè lên mặc định, không cần ghi lại toàn bộ object.

| Trường | Mặc định hiệu dụng khi build | Cách sử dụng hiện tại |
|---|---|---|
| `provider` | `"auto"` | `auto`, `edge`, `gemini`, `openai`, `fpt`, `studio`, `voxcpm2`, `vieneu`. |
| `name` | `"auto"` | Chọn tên giọng mặc định của provider; có thể đặt tên cụ thể. |
| `rate` | `"+4%"` | Edge nhận nguyên chuỗi; OpenAI đổi sang hệ số speed; FPT đổi sang mức tốc độ; Gemini bỏ qua. |
| `pitch` | `"-5Hz"` | Chỉ Edge sử dụng. |
| `continuous` | `true` | Đọc cả bài rồi cắt cảnh nếu có ít nhất hai cảnh. |
| `pause` | `0.7` giây | Mục tiêu độ dài khoảng lặng sau nén; chỉ áp dụng trong nhánh continuous. `0`, `null` hoặc `false` tắt bước nén. |
| `master` | `"auto"` | `"auto"` tự tắt EQ/compressor/loudnorm lần 2 khi mọi cảnh đến từ `voice_studio:*` (đã master 48 kHz sẵn) và bật cho các provider còn lại; có thể ghi đè `true` hoặc `false`. |
| `align` | `true` nếu không khai báo | Với provider ngoài Edge, thử Whisper rồi căn theo khoảng lặng; `false` dùng nội suy toàn bài. |
| `style` | Không có | Chỉ dẫn cách đọc cho Gemini/OpenAI. `GEMINI_DEFAULT_STYLE` hiện là `None`. |
| `model` | Không khai báo | Gemini dùng chuỗi model mặc định/dự phòng; OpenAI dùng model mặc định. Edge/FPT không dùng trường này để gọi dịch vụ. |

`align`, `style`, `model` được đọc ở tầng build/TTS dù không nằm trong dictionary `DEFAULT_VOICE`.

### 3.1. Bảng mặc định riêng khi `voice.provider` là `studio` / `voxcpm2` / `vieneu`

Các mặc định chỉnh cho giọng Edge (`rate: "+4%"`, `pitch: "-5Hz"`, `pause: 0.7`) **không** áp đè lên `ViVoice Studio`, để giữ nguyên nhịp preset và khoảng nghỉ đạo diễn `[nghỉ Xs]`:

| Trường | Mặc định khi `provider` là `studio` / `voxcpm2` / `vieneu` | Hành vi khi người dùng khai báo tường minh trong `project.json` |
|---|---|---|
| `name` | `"empire-nam"` | Dùng `voice_id` trong kho `D:\AI\VoiceStudio\voices\` (hoặc đường dẫn file audio/video mẫu). |
| `rate` | `"+0%"` (`tempo = 1.0`, để `style_preset` tự quyết định tốc độ) | Đổi sang `tempo = 1.0 + phần_trăm / 100` (ví dụ `"+10%"` -> `tempo = 1.10`). |
| `pitch` | `"+0Hz"` (bỏ qua) | Bỏ qua (giọng studio giữ cao độ tự nhiên của người nói). |
| `pause` | `null` (tắt `compress_pauses` để bảo toàn `[nghỉ 1.0s]` & hơi thở phòng thu) | Nếu khai báo số dương (ví dụ `0.8`), bật nén khoảng lặng > `pause`. |
| `style` | `"studio"` | Chọn preset hậu kỳ & nhịp cắt: `"studio"`, `"tiktok-viral"`, `"edu-clear"`, `"story-podcast"`. |
| `master` | `"auto"` (tự tắt nén kép lần 2 ở `vidgen` vì `voice_studio` đã master 48 kHz) | Ghi đè `true` hoặc `false`. |
| Thẻ đạo diễn & hội thoại | Giữ nguyên gửi sang `voice_studio`, tự động **gỡ sạch** khỏi phụ đề/HTML/SRT của `vidgen` | Với provider khác studio (`edge`, `gemini`, `openai`, `fpt`), thẻ `[hào hứng]`, `[nghỉ 1.0s]`, `[Nam:id]:` được gỡ trước khi gửi TTS và ghi cảnh báo một lần. |

**Khác biệt giữa build và gọi hàm/lệnh thử giọng:** `synthesize()` mặc định provider Edge, rate `+0%`, pitch `+0Hz`; `synthesize_script()` mặc định pause `0.42`. Build truyền cấu hình project vào nên mặc định thực tế của video vẫn là `+4%`, `-5Hz`, pause `0.7`.

Parser chưa kiểm tra chặt kiểu và miền giá trị của toàn bộ object `voice`. Nên dùng boolean JSON thật, số cho `pause`, chuỗi đúng dạng cho `rate`/`pitch`; chẳng hạn chuỗi `"false"` vẫn có thể được Python xem là đúng khi ép `bool()`.

## 4. Chọn provider, giọng và API key

### 4.1. Quy tắc `auto`

```text
provider cụ thể -> giữ provider đó
provider auto / bỏ trống:
    có GEMINI_API_KEY -> gemini
    không có         -> edge
```

`auto` chỉ kiểm tra sự tồn tại của key Gemini, không gọi thử để kiểm tra key còn dùng được hay không. Chỉ có `OPENAI_API_KEY` hoặc `FPT_API_KEY` cũng không làm `auto` chọn hai provider này.

| Provider | Giọng mặc định khi name=auto | Lựa chọn nam ghi trong code |
|---|---|---|
| Edge | `vi-VN-HoaiMyNeural` | `vi-VN-NamMinhNeural` |
| Gemini | `Aoede` | `Charon` |
| OpenAI | `nova` | `onyx` |
| FPT | `banmai` | `minhquang` |

Dictionary `DEFAULT_MALE` chỉ lưu các lựa chọn nam; build không tự đoán giới tính giọng từ nội dung. Muốn giọng nam phải chọn tên phù hợp.

Edge có alias `hoaimy` và `namminh`. Ở tầng build có một số quy tắc sửa tên để tương thích khi chuyển provider: tên `vi-VN-*` chuyển sang provider khác sẽ dùng tên mặc định của provider đó; một số tên mặc định của provider khác chuyển sang Edge cũng được đổi về HoaiMy. Đây không phải bộ chuyển đổi mọi tên giọng giữa mọi dịch vụ.

### 4.2. Key được lấy ở đâu?

`vidgen/env.py:get()` tìm theo thứ tự:

1. Biến môi trường của tiến trình Python.
2. Trên Windows, nếu chưa có và không bật `VIDGEN_NO_REGISTRY`, đọc `HKEY_CURRENT_USER\Environment` — hỗ trợ key đã lưu bằng `setx`.
3. Nếu tìm được từ Registry, chép giá trị vào môi trường tiến trình để dùng tiếp.

Các key liên quan: `GEMINI_API_KEY`, `OPENAI_API_KEY`, `FPT_API_KEY`. Pipeline không có bước tự đọc file `.env` trong luồng này. Key được lấy từ môi trường, không phải từ trường `voice.api_key`.

## 5. Từng adapter TTS làm gì?

### 5.1. Edge

- Dùng thư viện Python `edge-tts`; dependency khai báo `edge-tts>=7.0`.
- Gọi `edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary")`.
- Thu các chunk `audio` thành một file **MP3**.
- Thu các chunk `WordBoundary` thành mốc bắt đầu/kết thúc từ; offset/duration chia `10^7` để đổi sang giây, làm tròn ba chữ số thập phân.
- Không có audio thì ném `TTSError`.
- Không cần API key do người dùng cung cấp, nhưng vẫn cần mạng/dịch vụ bên ngoài.
- Không dùng `style` hoặc `model` trong request.

Hai giọng tiếng Việt được repo giới thiệu là HoaiMy và NamMinh. Danh sách trong repo không phải truy vấn đầy đủ danh mục giọng trực tiếp từ dịch vụ.

### 5.2. Gemini

- Key: `GEMINI_API_KEY`.
- Model mặc định: `gemini-3.1-flash-tts-preview`.
- Model dự phòng: `gemini-2.5-flash-preview-tts`.
- Endpoint: `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`.
- Header xác thực: `x-goog-api-key`.
- Request đặt `responseModalities=["AUDIO"]` và `speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName`.
- Không có `style`: gửi nguyên lời đọc. Có `style`: ghép `style.strip() + ": " + text` vào prompt.
- Lấy phần `inlineData` đầu tiên có audio trong candidate đầu tiên, giải mã base64, đóng gói thành **WAV PCM 16-bit mono**.
- Sample rate lấy từ MIME `rate=...`, mặc định **24.000 Hz** nếu không thấy.
- Không nhận word timestamp từ response của adapter này.
- **Không truyền `rate` hoặc `pitch`**; hai trường đó không đổi tốc độ/cao độ của audio Gemini.

Các tên giọng được liệt kê trong code: `Kore`, `Puck`, `Zephyr`, `Charon`, `Fenrir`, `Aoede`, `Leda`, `Orus`. Mặc định qua `synthesize()` là Aoede. Giá trị `Kore` trong hàm adapter chỉ là dự phòng nội bộ nếu adapter bị gọi trực tiếp với tên rỗng.

Nếu đặt `voice.model`, chỉ thử model được chỉ định; không tự thêm model Gemini dự phòng. Hậu quả của lỗi sau đó được xử lý ở tầng build như mục 6.

### 5.3. OpenAI

- Key: `OPENAI_API_KEY`.
- Endpoint: `https://api.openai.com/v1/audio/speech`.
- Model mặc định: `gpt-4o-mini-tts`.
- Header `Authorization: Bearer ...`.
- Gửi `model`, `voice`, `input`, `response_format="mp3"`, `speed`; nếu có `style` thì gửi vào `instructions`.
- Trả về **MP3**, không có word timestamp trong luồng tổng hợp này.
- Công thức tốc độ: `speed = round(1 + phần_trăm / 100, 2)`; `+4%` thành `1.04`, `-10%` thành `0.90`. Chuỗi không khớp mẫu phần trăm thì dùng `1.0`.
- Bỏ qua `pitch`; code không clamp hệ số speed theo miền hợp lệ của dịch vụ trước khi gửi.

Danh sách tên giọng trong repo: `alloy`, `ash`, `coral`, `echo`, `fable`, `nova`, `onyx`, `sage`, `shimmer`. Mặc định qua pipeline là **nova**; `alloy` chỉ là dự phòng nội bộ của adapter khi nhận tên rỗng.

### 5.4. FPT.AI

- Key: `FPT_API_KEY`.
- Endpoint: `https://api.fpt.ai/hmi/tts/v5`.
- POST lời đọc dạng UTF-8 `text/plain`; header gồm `api-key`, `voice`, `speed`, `format="mp3"`.
- Speed: `clamp(round(phần_trăm / 10), -3, 3)`. Ví dụ mặc định `+4%` thành **0**, `+10%` thành **1**, `-20%` thành **-2**.
- Dùng `round()` của Python; ở đúng mức `.5` áp dụng quy tắc làm tròn về số chẵn gần nhất.
- Response chứa URL `async`; code chờ hai giây rồi tải thử, tối đa 30 lượt.
- Chỉ nhận khi dữ liệu có dấu hiệu header MP3 `ID3` hoặc một trong các sync header được kiểm tra trong code.
- Trả về **MP3**, không có word timestamp; bỏ qua `pitch`, `style`, `model`.

Tên giọng và mô tả vùng miền **theo dictionary của repo**:

| Nhóm | Tên giọng |
|---|---|
| Nữ Bắc | `banmai`, `thuminh` |
| Nữ Trung | `myan` |
| Nữ Nam | `lannhi`, `linhsan` |
| Nam Bắc | `leminh` |
| Nam Trung | `giahuy` |
| Nam Nam | `minhquang` |

Request tạo lời có timeout 60 giây; mỗi lượt tải cũng có timeout 60 giây. Do đó thông báo lỗi “sau 60 giây” trong code chỉ phản ánh tổng thời gian sleep danh nghĩa, không phải giới hạn wall-clock tuyệt đối. Không nên coi thông tin gói miễn phí trong comment cũ là quota đã được kiểm tra hiện tại.

### 5.5. Bảng tham số có tác dụng thật

| Tính năng | Edge | Gemini | OpenAI | FPT |
|---|---|---|---|---|
| `name` | Có | Có | Có | Có |
| `rate` | Trực tiếp | Không | Đổi thành speed | Đổi thành mức −3…3 |
| `pitch` | Có | Không | Không | Không |
| `style` | Không | Ghép vào prompt | Gửi instructions | Không |
| `model` | Không | Có | Có | Không |
| Mốc từ từ request TTS | Có | Không | Không | Không |
| Định dạng raw | MP3 | WAV | MP3 | MP3 |

## 6. Retry và chuyển sang giọng dự phòng

### 6.1. Edge

`synthesize()` đặt `retries=8`. `_edge()` thử tối đa **8 lần tổng cộng**, bắt exception từ việc gọi/đọc stream. Khoảng chờ sau lỗi là `min(6, 1.5 + 1.5 × attempt)` giây: 1,5 → 3 → 4,5 → 6 giây, rồi giữ 6 giây. Hiện vòng lặp còn sleep sau lần thất bại cuối trước khi ném `TTSError`.

### 6.2. Gemini và OpenAI

Cả hai dùng `_post_json()`:

- Tối đa **4 lần request tổng cộng**, timeout mặc định **120 giây mỗi request**.
- Thử lại HTTP `408`, `429`, `500`, `502`, `503`, `504` và một số lỗi mạng/timeout/kết nối.
- Mức chờ thông thường giữa các lần là **1 / 2 / 4 giây**.
- Đọc `Retry-After` dạng số giây hoặc ngày HTTP và `retryDelay` trong JSON của Google; dùng mức chờ lớn hơn backoff thông thường.
- Nếu cần chờ hơn 30 giây, không sleep/retry trong vòng này mà trả lỗi cho tầng gọi.
- Không retry HTTP `400/401/403/404` trong helper. Với 429 có dấu hiệu quota ngày, quota bằng 0 hoặc hết hạn mức thanh toán, cũng không retry trong vòng chờ ngắn.
- Lỗi HTTP được giới hạn phần nội dung đưa vào thông báo; helper che các giá trị xác thực có trong header và loại query string khỏi endpoint hiển thị.

Gemini thử **model tiếp theo chỉ khi nhận `TTSError` với status 404 hoặc 429**. Lỗi 503/timeout đã hết lượt retry không tự chuyển từ Gemini 3.1 sang 2.5; tầng build có thể chuyển sang Edge.

### 6.3. Fallback ở tầng build

`prepare()` bọc toàn bộ `run_provider()` bằng `except TTSError`:

1. Provider hiện tại là Edge mà lỗi: dừng, ném lỗi tiếp.
2. Provider khác Edge mà lỗi: ghi warning, chuyển sang **Edge HoaiMy**, chạy lại lời đọc cho toàn bộ tập cảnh.
3. Edge dự phòng tiếp tục lỗi: build dừng.

Việc chuyển này áp dụng cả khi người dùng đã chọn provider cụ thể. Chưa có tùy chọn cấu hình “bắt buộc giữ provider, cấm fallback”. Giọng nam ở provider ban đầu cũng có thể thành HoaiMy nữ sau fallback. `rate`/`pitch` vẫn lấy từ project, nên lúc chuyển sang Edge chúng có thể bắt đầu có tác dụng dù Gemini trước đó bỏ qua.

Không phải mọi lỗi đều nằm trong cơ chế dự phòng: build chỉ bắt `TTSError` tại đây. Ví dụ lỗi FFmpeg, metadata cache hỏng, hoặc một số exception mạng/parse chưa được adapter FPT bọc lại có thể thoát ra ngoài. `vidgen tts` gọi `synthesize()` trực tiếp, nên không có fallback provider ở tầng build.

## 7. Đọc liền mạch và đọc từng cảnh

### 7.1. Nhánh continuous

Điều kiện: `voice.continuous=true` **và có ít nhất hai cảnh**.

`synthesize_script()` strip lời từng cảnh, thêm dấu chấm nếu lời chưa kết thúc bằng `.`, `!`, `?`, `…`, rồi nối các cảnh bằng **một dấu cách**. Không chèn đoạn xuống dòng giữa cảnh.

```text
s1: "Xin chào"
s2: "Hôm nay chúng ta tìm hiểu lực đẩy."

Văn bản TTS:
"Xin chào. Hôm nay chúng ta tìm hiểu lực đẩy."
```

Hàm gọi `synthesize()` một lần cho toàn bài, lấy danh sách mốc từ, kiểm số token khớp tổng token các cảnh, nén khoảng lặng nếu bật, rồi chia audio lại.

Đây là **một lượt tổng hợp logic** khi không có cache. Số HTTP request thực tế có thể nhiều hơn vì retry, fallback model/provider, hoạt động nội bộ của thư viện Edge hoặc request Whisper để căn lời.

Code chưa tự chia một bài quá dài thành nhiều request theo giới hạn của provider. `continuous` cũng không có nghĩa MP4 cuối phát nguyên file raw không ngắt: audio vẫn bị cắt theo cảnh, có thể bị nén khoảng lặng và được thêm khoảng đệm theo timeline.

### 7.2. Nhánh từng cảnh

Khi `continuous=false` hoặc project chỉ có một cảnh, build gọi `synthesize(scene.narration)` theo từng cảnh, tuần tự. Mỗi cảnh có cache riêng theo nội dung; đổi một cảnh có thể chỉ cần tạo lại audio của cảnh đó.

Trong nhánh này **không gọi `compress_pauses()`**, dù vẫn khai báo `pause`. Các cảnh được tổng hợp độc lập nên cách nối ngữ điệu có thể khác nhánh đọc toàn bài.

## 8. Căn thời gian từng từ

### 8.1. Thứ tự chọn nguồn mốc

| `alignment` | Nguồn thời gian | Ý nghĩa |
|---|---|---|
| `engine` | Mốc từ Edge | Có nguồn mốc từ dịch vụ; một số token vẫn có thể được nội suy khi ánh xạ. |
| `whisper` | OpenAI Whisper nhận dạng audio | Có mốc từ recognizer; vẫn phải ghép kết quả nhận dạng về kịch bản. |
| `pause_estimate` | Dấu câu + khoảng im lặng trong audio | Ước lượng; nếu không tìm được mốc phù hợp còn có thể rơi về chia tỷ lệ. |
| `proportional_estimate` | Độ dài token và thời lượng audio | Không có mốc từ nhận dạng, chỉ chia tỷ lệ. |

`TTSResult.boundaries=true` chỉ dành cho `engine` hoặc `whisper`. Cờ này không cam kết mọi token đều có timestamp đo trực tiếp hoặc đúng tuyệt đối.

Edge sử dụng mốc nó trả về kể cả khi `align=false`. Với provider ngoài Edge, audio mới và `align=true` sẽ thử Whisper; không được thì căn theo khoảng lặng. `align=false` dùng chia tỷ lệ, không có nghĩa tắt phụ đề.

### 8.2. Whisper là một request riêng

`whisper_words()` thực hiện khi có `OPENAI_API_KEY`, kể cả audio ban đầu do Gemini hoặc FPT tạo:

- Upload audio vào `https://api.openai.com/v1/audio/transcriptions`.
- Model `whisper-1`, `response_format=verbose_json`, `language=vi`, `timestamp_granularities[]=word`.
- Timeout 120 giây. Không đi qua helper retry `_post_json()`.
- Không có key hoặc có lỗi trong khối request/đọc JSON: trả danh sách rỗng để thử phương án khoảng lặng.

Whisper ở đây chạy qua API, không phải model local. Tính năng này có thể phát sinh request dịch vụ riêng ngoài request TTS. Đây là nhận dạng âm thanh rồi ánh xạ token, không phải một hệ thống forced alignment chuyên dụng có bảo đảm cho kịch bản gốc.

### 8.3. Ánh xạ mốc về kịch bản: `align_words()`

1. Chuẩn hóa token về Unicode NFC, chữ thường, bỏ dấu câu/ký tự ngoài `\w` để so khớp; vẫn giữ dấu tiếng Việt.
2. Với mỗi word boundary, tìm token khớp trong tối đa sáu vị trí từ con trỏ hiện tại.
3. Token khớp giữ timestamp của boundary, nhưng chữ hiển thị lấy từ kịch bản để bảo toàn dấu câu.
4. Token không khớp, ví dụ số/viết tắt được engine đọc thành dạng khác, được nội suy giữa các mốc lân cận.
5. Không có boundary hoặc không ghép được token nào: chia tỷ lệ trên toàn thời lượng.

Trọng số nội suy của token là `len(token) + 1`. Thời gian thường làm tròn tới millisecond. Chỉ dẫn `style` bị dịch vụ đọc nhầm hoặc từ bị bỏ sót không được sửa audio bởi bước này.

### 8.4. Căn theo khoảng lặng: `align_by_pauses()`

Đây là thuật toán không dùng model nhận dạng:

1. Dùng FFmpeg `silencedetect` với ngưỡng **−38 dB**, thời lượng im lặng tối thiểu **0,28 giây**.
2. Chỉ giữ khoảng lặng bắt đầu sau 0,1 giây và kết thúc trước `duration - 0.1`.
3. Xác định mốc mạnh ở cuối token có `. ! ? …`; mốc yếu ở `, ; : — –`. Không lấy token cuối bài làm mốc nội bộ.
4. Ước lượng vị trí dấu câu theo tổng trọng số `len(token)+1`.
5. Với mốc câu, lấy các khoảng lặng dài nhất làm gợi ý, trộn 50/50 với vị trí tỷ lệ.
6. Dùng dynamic programming (DP) để ghép các mốc câu vào khoảng lặng theo đúng thứ tự; cho phép bỏ qua mốc hoặc khoảng lặng không phù hợp.
7. Nếu đã tìm được mốc, chạy lượt ghép thứ hai với vị trí kỳ vọng được nội suy từ các mốc đã có.
8. Ghép dấu phẩy/mốc yếu riêng bên trong từng đoạn giữa hai mốc câu, để không lấy nhầm khoảng lặng ở câu khác.
9. Chia các token trong mỗi đoạn theo độ dài, chừa khoảng im lặng tại mốc.

Tham số DP hiện tại:

| Loại ghép | Cửa sổ khoảng cách tối đa | Phạt bỏ qua mốc |
|---|---:|---:|
| Mốc câu, lượt 1 | 1,5 giây | 1,5 |
| Mốc câu, lượt 2 | 1,2 giây | 1,5 |
| Mốc yếu trong câu | 0,8 giây | 0,35 |

Chi phí ghép dựa vào bình phương khoảng cách đã chuẩn hóa, giảm chi phí cho khoảng lặng dài. Chi phí bỏ qua khoảng lặng cũng phụ thuộc độ dài khoảng lặng. Bản thân thuật toán không nghe hiểu từ nào đang được đọc.

Không có dấu câu thích hợp, không tìm được khoảng lặng hoặc không ghép được mốc thì quay về `fallback_words()`. Nhãn kết quả vẫn có thể là `pause_estimate` vì đó là nhánh xử lý đã dùng.

### 8.5. Chia tỷ lệ: `fallback_words()`

```text
weight_i = len(token_i) + 1
duration_i = audio_duration × weight_i / tổng weight
```

Các token được đặt nối tiếp từ 0 tới cuối audio. Không nhận biết khoảng nghỉ hay tốc độ phát âm thật của từng từ. Mốc kết thúc token cuối được đặt bằng thời lượng audio.

## 9. Nén khoảng lặng

`compress_pauses()` thay đổi **độ dài im lặng**, không tăng tốc phần đang nói và không đổi cao độ.

Trong build mặc định `keep=0.7`:

- FFmpeg tìm silence bằng ngưỡng **−40 dB** và độ dài tối thiểu `keep + 0.1` = **0,8 giây**.
- Code lọc tiếp các khoảng dài hơn `keep + 0.05`.
- Với khoảng lặng từ `s` đến `e`, bỏ phần giữa từ `s + keep/2` đến `e - keep/2`.
- Giữ 0,35 giây ở đầu và 0,35 giây ở cuối khoảng lặng, tổng 0,7 giây.
- Nối các phần còn lại bằng FFmpeg `atrim` + `asetpts` + `concat`, xuất WAV PCM 16-bit.
- Dịch mốc từ theo tổng thời gian đã bỏ; mốc nằm trong đoạn bị bỏ được kéo về đầu đoạn cắt.
- Đo lại thời lượng audio sau xử lý bằng ffprobe.

Ví dụ: khoảng im lặng 1,5 giây sẽ còn khoảng 0,7 giây; khoảng 0,5 giây vẫn giữ nguyên. Đặt `pause=0.9` không ép mọi khoảng nghỉ thành 0,9 giây và không tự thêm silence.

Nếu không có khoảng lặng cần nén, trả lại audio gốc. Không có crossfade ở các điểm nối trong hàm này. Việc nhận biết silence chỉ dựa trên tín hiệu/ngưỡng; phần lời rất nhỏ có thể bị phân loại sai. `detect_silences()` ghép các cặp start/end mà FFmpeg báo, không tự bù một silence cuối file nếu thiếu mốc end.

## 10. Cắt audio theo cảnh và tạo timeline

### 10.1. Điểm cắt

Sau khi căn lời và nén khoảng lặng, mỗi cảnh nhận số token tương ứng với `narration` ban đầu:

```text
cut_start = 0                                        với cảnh đầu
cut_start = (t1 của từ cuối cảnh trước + t0 từ đầu cảnh này) / 2

cut_end   = thời lượng toàn bài                      với cảnh cuối
cut_end   = (t1 của từ cuối cảnh này + t0 từ đầu cảnh sau) / 2
```

Các điểm cắt nội bộ làm tròn tới 0,001 giây. FFmpeg xuất từng phần thành WAV `pcm_s16le`. Timestamp của token được trừ `cut_start` để trở về hệ thời gian của đoạn audio.

Điểm cắt là **trung điểm tính từ timestamp**, không có một lần nhận dạng âm thanh mới để xác minh tại đó thật sự im lặng. Nếu mốc từ bị lệch, điểm cắt cũng có thể bị lệch. Không có crossfade giữa các file cảnh ở bước này.

### 10.2. Khoảng đệm trong timeline

Build đọc `lead_in` và `tail` từ metadata template. Nếu thiếu, dùng 0,5 và 0,7 giây. Với continuous nhiều cảnh:

```text
lead_in = max(0.1, lead_in_template × 0.2)
tail    = max(0.1, tail_template × 0.2)
```

Ví dụ template mặc định `news/light` đặt `lead_in=0.3`, `tail=0.4`; khi continuous, cả hai thành **0,1 giây**.

Mỗi cảnh có:

```text
voice_offset   = lead_in
scene_duration = max(2.0, lead_in + voice_duration + tail)
```

Word timestamp trong `SceneTiming` đã cộng lead-in. Build làm tròn thời lượng từng cảnh lên số frame nguyên theo FPS project rồi tính lại các thời điểm bắt đầu. Audio được đặt tại `scene.start + scene.voice_offset`.

Vì còn lead-in/tail, độ dài tối thiểu hai giây và làm tròn theo frame, thời lượng video thường lớn hơn tổng các đoạn voice. Kéo `pause` xuống thấp không loại bỏ toàn bộ khoảng nghỉ giữa cảnh.

## 11. Karaoke, SRT và chuyển động theo giọng

### 11.1. Chia cue phụ đề

`timing.build_cues()` gom các token thành cụm hiển thị. Ngắt cụm khi:

- Thêm token tiếp theo vượt `max_chars`.
- Khoảng trống trước token tiếp theo lớn hơn **0,8 giây**.
- Token trước kết thúc bằng `. ! ? … : ;` và cụm hiện có ít nhất ba token.

Mỗi cue giữ thêm **0,15 giây**, nhưng không kéo qua thời điểm bắt đầu cue tiếp theo. Một token riêng quá dài vẫn có thể vượt `max_chars`.

Build lấy `subtitle_max_chars` từ template, mặc định khi thiếu là **30**; template `news/light` hiện là **36**. Giá trị mặc định khi gọi trực tiếp `build_cues()` là 32.

### 11.2. Karaoke trong HTML

`compose.timing_dict()` nhúng `words`, `cues`, `voice_offset`, `voice_duration`, `envelope` vào `window.__TIMING`. Runtime dùng thời điểm của cảnh để:

- Hiện cue khi `cue.t0 <= t < cue.t1`.
- Gắn class `said` khi đã tới đầu từ.
- Gắn class `now` khi `word.t0 <= t < word.t1`.

Karaoke được render thành hình trong video. File **SRT riêng chỉ chứa thời gian từng cue và văn bản**, không chứa hiệu ứng highlight từng từ. Template có thể tắt phần phụ đề HTML bằng `VG.subtitles=false`; bước xuất SRT của build vẫn tồn tại.

Các helper `VG.timeOf()`, `VG.sentenceTimes()`, `VG.blockTime()`, `VG.stagger()` dùng cùng timestamp để hiện khối nội dung theo lời. Do đó sai số căn lời có thể ảnh hưởng cả motion, không chỉ phụ đề.

### 11.3. Envelope cho waveform/nhân vật đang nói

`tts.envelope()` đọc audio bằng FFmpeg về PCM mono **8 kHz**, chia cửa sổ để có **20 mẫu/giây** (mỗi mẫu khoảng 50 ms), tính RMS, rồi chuẩn hóa theo peak của chính clip về **0…1**, làm tròn hai số thập phân.

Với continuous, envelope được tính lại từ từng audio cảnh sau cắt. `VG.amp(t)` nội suy giữa các mẫu để điều khiển waveform hoặc dấu hiệu nhân vật đang nói.

Envelope không phải phoneme, không phải lip-sync theo khẩu hình và không phải mức LUFS đo của master cuối. Nó được lấy trước mastering/trộn nhạc; mỗi clip tự chuẩn hóa nên không dùng để so sánh độ lớn tuyệt đối giữa các cảnh.

## 12. Ghép voice và xử lý chất âm

`audio.build_voice_track()` tạo nền im lặng stereo theo tổng thời lượng video. Mỗi file voice được resample đầu vào về **48 kHz**, chuyển stereo, delay theo timeline rồi cộng vào nền bằng `amix normalize=0`.

Khi `voice.master=true`, chuỗi filter là:

```text
lowshelf=f=200:g=1.5,
highshelf=f=9000:g=-2,
acompressor=threshold=-20dB:ratio=1.8:attack=10:release=150,
loudnorm=I=-16:TP=-1.5:LRA=11
```

| Công đoạn | Giá trị | Tác động dự kiến |
|---|---|---|
| Low shelf | 200 Hz, +1,5 dB | Tăng phần trầm/thân tiếng. |
| High shelf | 9 kHz, −2 dB | Giảm phần cao chói. |
| Compressor | Threshold −20 dB, ratio 1,8:1 | Giảm chênh lệch độ lớn. |
| Attack / release | 10 / 150 ms | Điều khiển tốc độ phản ứng của compressor. |
| Loudness normalization | Mục tiêu −16 LUFS, true peak −1,5 dBTP, LRA 11 | Chuẩn hóa loudness của voice. |

Đây là filter cố định cho track voice đã ghép, không phải mô hình biến đổi danh tính giọng, voice cloning, denoiser hay tự sửa phát âm. `loudnorm` dùng một lượt; chưa có quy trình đo lượt một rồi chuẩn hóa lượt hai.

Kết quả lưu ở `work/<slug>/audio/voice.wav`, PCM 16-bit. Hàm này resample **trước** `loudnorm` nhưng không ép `-ar` ở đầu ra, nên không nên suy ra sample rate cuối của riêng `voice.wav` chỉ từ hằng số 48 kHz. File `master.wav` ở bước tiếp theo được ép rõ về 48 kHz.

Đặt `master=false` bỏ chuỗi EQ/compressor/loudnorm trên. Voice vẫn được đặt theo timeline, trộn với nhạc/SFX nếu có và đi qua limiter ở bước master cuối.

## 13. Trộn nhạc, SFX và xuất MP4

### 13.1. Nhạc nền

Cấu hình mặc định: `music.file="auto"`, `music.volume=0.32`, `music.mood=null`.

- `auto` chọn file trong `assets/music`, ưu tiên tên chứa mood của project hoặc template; chọn ổn định theo hash của slug.
- Không có file nhạc thì build cảnh báo và tiếp tục với voice. Build không tự gọi hàm tạo nhạc mẫu trong tình huống này.
- Nhạc được loop nếu ngắn hơn video, cắt theo tổng thời lượng, chuyển stereo/48 kHz, chuẩn hóa mục tiêu **−18 LUFS**, true peak **−2 dBTP**, LRA 11.
- Nhân gain `music.volume`; 0,32 là hệ số biên độ, tương đương khoảng −9,9 dB trước ducking, không phải cam kết nhạc luôn bằng 32% độ lớn cảm nhận của giọng.
- Fade-in một giây, fade-out 1,5 giây.

Nhạc đi qua sidechain compressor được điều khiển bởi voice:

```text
sidechaincompress=threshold=0.05:ratio=4.0:attack=60:release=450
```

Nghĩa là khi voice đủ lớn, nhạc được hạ xuống; attack 60 ms, release 450 ms. Không phải một mức giảm dB cố định cho mọi thời điểm.

### 13.2. SFX

Mặc định `sfx=true`. Pipeline tự tạo whoosh dài **0,6 giây** từ pink noise, lọc high-pass 180 Hz/low-pass 1.800 Hz và fade. Chèn tại đầu mỗi cảnh từ cảnh thứ hai, gain **0,35**. SFX không đi qua nhánh ducking nhạc riêng.

### 13.3. Master và đóng gói

Voice + nhạc đã duck + SFX được cộng bằng `amix normalize=0`, cắt đúng tổng thời lượng rồi qua **`alimiter=limit=0.95`**.

File master cuối: `work/<slug>/audio/master.wav`, **PCM 16-bit, stereo, 48.000 Hz**. Sau đó `render.mux()` giữ nguyên stream video và encode audio thành **AAC 192 kb/s**, dùng `-shortest` để kết thúc theo stream ngắn hơn.

Các mục tiêu loudness/peak ở voice là thông số filter, không phải lời khẳng định MP4 cuối đo đúng tuyệt đối −16 LUFS hoặc −1,5 dBTP. Nhạc, SFX, limiter và encode AAC có thể làm kết quả cuối khác đi; cần đo file cuối nếu muốn số liệu thực tế.

## 14. Cache: lưu gì, khi nào tạo lại?

### 14.1. Cache raw TTS dùng chung

Tất cả project dùng `work/_tts-cache/`. Cache không nằm riêng trong thư mục mỗi project.

Tên file là **16 ký tự đầu của SHA-1**:

```text
Edge, khi không có style/model:
    SHA1(voice | rate | pitch | text)[:16]

Các trường hợp khác:
    SHA1(provider | voice | rate | pitch | extra | text)[:16]
    extra = style + "|" + model, phần trống dùng chuỗi rỗng
```

Đi kèm audio `.mp3` hoặc `.wav` là JSON lưu `text`, `voice`, `provider`, `rate`, `pitch`, `file`, `duration`, `boundaries`, `whisper`, `envelope`, `model` thực tế, `alignment`, `alignment_version`, `words`.

Metadata không ghi riêng `style`, nhưng style nằm trong khóa cache. Cache hit khi metadata tồn tại và file audio được trỏ tới còn tồn tại; không có bước kiểm checksum audio trong luồng đọc cache thông thường.

Một số hệ quả:

- Đổi lời, tên giọng, provider, rate, pitch, style hoặc model chỉ định sẽ đổi khóa.
- `rate`/`pitch` vẫn nằm trong khóa với Gemini dù adapter không dùng chúng: đổi hai trường này có thể gọi lại TTS nhưng không thật sự điều khiển tốc độ/cao độ.
- `style`/`model` cũng có thể làm đổi khóa Edge/FPT dù adapter không dùng.
- Đổi `pause`, `continuous`, `master`, nhạc hoặc template không trực tiếp nằm trong khóa raw; chế độ continuous có thể tạo văn bản đầu vào khác.
- Model mặc định khi bỏ trống được hash dưới dạng chuỗi trống, không phải tên hằng số model đã resolve. Đổi hằng số model mặc định trong code không tự làm mất hiệu lực mọi cache cũ.
- Nếu Gemini đã fallback sang model 2.5, lần dùng lại cùng cache có thể tiếp tục dùng audio đó; `model` thực tế trong metadata mới giúp nhận diện.

### 14.2. Xử lý căn lời khi đọc raw cache

- Edge: dùng mốc đã lưu, gán nhãn theo cờ boundaries.
- Provider ngoài Edge và `align=false`: tính lại mốc chia tỷ lệ.
- Provider ngoài Edge, `align=true`, cache ghi `whisper=true`: dùng lại mốc đã lưu từ Whisper.
- Các cache ngoài Edge còn lại: chạy lại căn theo khoảng lặng trên audio cũ, nên cải tiến thuật toán căn lời có thể áp dụng mà không gọi TTS lại.

**Thêm `OPENAI_API_KEY` sau khi đã có raw cache không tự gọi Whisper để nâng cấp cache đó.** Nhánh cache ngoài Edge không có bước request Whisper mới. Nhánh căn lại cache cũng không ghi đè toàn bộ metadata raw bằng kết quả vừa tính.

Cache cũ thiếu trường model trả về `model=null`; không được coi là bằng chứng audio dùng model mặc định mới. Với Edge/FPT, `model=null` còn phù hợp với việc adapter không có trường model riêng.

### 14.3. Cache audio nén khoảng nghỉ

Phiên bản hiện tại: `ALIGNMENT_VERSION="pause-dp4"`, `PAUSE_CACHE_VERSION=3`.

Tên dự kiến:

```text
<raw-stem>-tight3-<derived-hash>.wav
<raw-stem>-tight3-<derived-hash>.json
```

Derived hash gồm `pause`, phiên bản aligner, thời lượng gốc và toàn bộ mốc từ đầu vào. JSON lưu đường dẫn audio kết quả, thời lượng, mốc từ đã dịch. Nếu không có silence cần nén, JSON có thể trỏ thẳng tới file raw, không bắt buộc sinh WAV tight riêng.

### 14.4. Cache đoạn cảnh

```text
<audio-source-stem>-part3-<cut-hash>.wav
cut-hash = SHA1(alignment_version | cut_start | cut_end)[:16]
```

Nhờ tính cả điểm cắt, chia lại cùng lời đọc sang các cảnh khác có thể tái sử dụng raw nhưng tạo các đoạn cảnh mới. Scene ID hoặc số thứ tự cảnh không phải khóa duy nhất.

`TTSResult.cached` của từng cảnh trong continuous kế thừa cờ raw cache. Vì vậy `cached=true` không có nghĩa mọi file hậu xử lý đã có sẵn; `cached=false` cũng không phải số đếm API request.

### 14.5. `--force` làm gì?

`vidgen build ... --force` bỏ cache **render hình**, không buộc tạo lại giọng. Pipeline chưa có cờ CLI riêng để “regenerate TTS” hay “chỉ căn lại bằng Whisper”. Thay pause/căn lời/chia cảnh nên giữ raw cache; không cần xóa toàn bộ cache để cập nhật các bước này.

## 15. Dữ liệu và file kết quả

### 15.1. `TTSResult`

| Trường | Nội dung |
|---|---|
| `audio` | `Path` tới MP3/WAV hiện dùng. |
| `duration` | Thời lượng giây của audio hoặc đoạn cắt. |
| `words` | Danh sách `Word(text, t0, t1)` theo thời gian của audio. |
| `cached` | Có dùng raw cache hay không. |
| `boundaries` | Có nguồn mốc engine/Whisper hay là ước lượng. |
| `envelope` | Mảng biên độ tương đối cho phần hình. |
| `provider`, `voice`, `model` | Thông tin giọng thực tế, model có thể chưa biết/không áp dụng. |
| `alignment` | `engine`, `whisper`, `pause_estimate`, `proportional_estimate`; giá trị mặc định của dataclass là `unknown`. |

Property `mp3` là tên cũ trả về cùng đường dẫn `audio`; nó có thể trỏ tới WAV.

### 15.2. Các file chính

| Vị trí tính từ gốc repo | Vai trò |
|---|---|
| `projects/<slug>/project.json` | Kịch bản và cấu hình đầu vào. |
| `work/_tts-cache/<hash>.mp3` hoặc `.wav` | Audio raw từ provider. |
| `work/_tts-cache/<hash>.json` | Metadata raw + word timing. |
| `work/_tts-cache/*-tight3-*.json/.wav` | Metadata/audio nén khoảng nghỉ khi cần. |
| `work/_tts-cache/*-part3-*.wav` | Các phần voice continuous đã chia theo cảnh. |
| `work/<slug>/scenes/<id>.html` | HTML chứa timestamp và cue để render. |
| `work/<slug>/audio/voice.wav` | Chỉ lời đọc trên timeline, đã mastering nếu bật. |
| `work/<slug>/audio/whoosh.wav` | SFX nếu bật. |
| `work/<slug>/audio/master.wav` | Lời + nhạc + SFX để ghép vào MP4. |
| `work/<slug>/build.json` | Yêu cầu ban đầu, thông tin thực tế từng cảnh và warning. |
| `output/<slug>.mp4` | Video cuối. |
| `output/<slug>.preview.mp4` | Video nếu build `--preview`. |
| `output/<slug>.srt` | Cue phụ đề; preview và bản đầy đủ dùng cùng tên SRT. |

Lệnh build chuẩn không tự xuất MP3 voice độc lập ra `output`. Các file MP3 bàn giao/so sánh đang có trong repo được tạo bởi bước hoặc script phụ.

### 15.3. Kiểm tra giọng thực tế

Trong `build.json`:

```json
{
  "voice_requested": {
    "provider": "gemini",
    "name": "Charon"
  },
  "scenes": [
    {
      "id": "s1",
      "tts": {
        "provider": "edge",
        "voice": "vi-VN-HoaiMyNeural",
        "model": null,
        "alignment": "engine",
        "cached": false
      }
    }
  ],
  "warnings": ["Thông báo chuyển sang Edge nếu có lỗi provider"]
}
```

Đây là ví dụ rút gọn minh họa trường hợp fallback, không phải log của một lần build vừa chạy. Khi báo giọng đã dùng, lấy **`scenes[].tts`**, không chỉ đọc `voice_requested`. Build chỉ ghi file này khi đã hoàn tất các bước xuất của lần build.

## 16. Lệnh sử dụng đúng với CLI hiện tại

Các lệnh dưới đây chạy từ thư mục gốc dự án trên Windows.

### Xem danh sách và thử giọng

```powershell
.venv\Scripts\python -m vidgen voices
.venv\Scripts\python -m vidgen tts "Xin chào, đây là giọng đọc thử." --provider edge --voice namminh --rate=+4%
.venv\Scripts\python -m vidgen tts "Xin chào, đây là giọng đọc thử." --provider gemini --voice Aoede --style "Đọc rõ ràng, ấm áp, nhịp vừa phải"
.venv\Scripts\python -m vidgen tts "Xin chào, đây là giọng đọc thử." --provider openai --voice nova --rate=+4%
.venv\Scripts\python -m vidgen tts "Xin chào, đây là giọng đọc thử." --provider fpt --voice banmai --rate=+10%
```

`tts` in đường dẫn audio, thời lượng, số token, cờ boundaries và tối đa 12 mốc đầu; không tự phát audio. Lệnh này không ghép nhiều cảnh, không nén pause và không mastering/trộn nhạc. Audio mới ngoài Edge vẫn có thể gọi Whisper nếu có key, vì `align` mặc định bật.

Mặc định riêng của CLI `tts` là `--provider edge`, `--voice hoaimy`, `--rate +0%`. Khi đổi provider nên ghi rõ tên giọng, như ví dụ trên. CLI này chỉ có `--voice`, `--rate`, `--provider`, `--style`; chưa có `--pitch`, `--model`, `--align`, `--pause`, `--master`.

`vidgen voices` hiện liệt kê Edge/Gemini/OpenAI, **chưa in FPT**, dù adapter FPT đã có. Cú pháp `--voice gemini:Aoede` xuất hiện ở hướng dẫn skill hoặc lệnh `bench`; với `vidgen tts` phải tách `--provider gemini --voice Aoede`.

### Compose và build

```powershell
.venv\Scripts\python -m vidgen compose projects/ten-project/project.json
.venv\Scripts\python -m vidgen build projects/ten-project/project.json --preview
.venv\Scripts\python -m vidgen build projects/ten-project/project.json
```

`compose` vẫn tạo voice, căn lời, timeline, media và HTML; không phải lệnh chỉ đọc cấu hình và có thể gọi dịch vụ nếu chưa có cache. Nó chưa tạo `voice.wav`/`master.wav` theo timeline ở bước hậu kỳ. Preview dùng cùng cơ chế voice với build đầy đủ.

### Ví dụ cấu hình hai cảnh

```json
{
  "title": "Thử giọng đọc",
  "slug": "thu-giong-doc",
  "template": "news/light",
  "voice": {
    "provider": "gemini",
    "name": "Aoede",
    "style": "Đọc tiếng Việt rõ ràng, ấm áp, nhịp vừa phải.",
    "continuous": true,
    "pause": 0.7,
    "align": true,
    "master": true
  },
  "music": {"file": "none"},
  "sfx": false,
  "scenes": [
    {"id": "s1", "kind": "hook", "title": "Thử giọng", "narration": "Đây là cảnh đầu tiên. Chúng ta đang kiểm tra độ rõ của lời đọc."},
    {"id": "s2", "kind": "outro", "title": "Cảnh tiếp theo", "narration": "Đây là cảnh thứ hai. Hãy chú ý khoảng nghỉ và cách nối câu."}
  ]
}
```

Ví dụ bật nhánh continuous và tắt nhạc/SFX để dễ nghe voice. Các trường bị bỏ qua vẫn được trộn với mặc định; rate/pitch mặc định không tác động lên Gemini, nhưng có thể tác động nếu build fallback sang Edge.

## 17. Kiểm tra chất lượng đang có

### 17.1. Kiểm thử mã nguồn trong lần rà soát này

Đã chạy tại repo ngày 18/09/2026:

```powershell
.venv\Scripts\python -m pytest -q -m "not integration"
```

Kết quả: **110 passed, 14 deselected**, 5,18 giây theo pytest. Đây là kết quả chạy mới, không lấy số test trong báo cáo cũ.

Các test liên quan voice bao phủ cache và ánh xạ token, HTTP retry/fallback model giả lập, căn theo khoảng lặng/DP, nén silence, đổi pause/chia lại cảnh/cập nhật mốc, ghép track, mix nhạc/SFX và xuất cue/SRT. Một số test dùng FFmpeg và audio tone tự tạo. Không coi test local là bằng chứng về chất lượng giọng hay tình trạng hoạt động hiện tại của các dịch vụ TTS thật.

### 17.2. Bằng chứng căn lời đã lưu trong repo

`docs/VOICE-ALIGNMENT-AUDIT.md` ghi phép đo ngày **08/09/2026** trên **66 clip Edge, 3.892 token**, dùng mốc Edge làm tham chiếu. Không chạy lại audit đó trong lần viết tài liệu này.

| Phương pháp trong audit đã lưu | MAE theo endpoint |
|---|---:|
| Chia tỷ lệ toàn bài | 0,485 giây |
| Bản tái dựng cách căn vào khoảng lặng dài nhất | 0,209 giây |
| DP câu + dấu phẩy | 0,175 giây |

Với DP, báo cáo ghi 82,3% endpoint sai không quá 0,25 giây, P95 0,700 giây, sai số lớn nhất 1,043 giây. Mẫu lấy từ cache phát triển; các mốc Edge đã qua ánh xạ token. Không suy ra Gemini cũng đạt cùng độ chính xác và không dùng con số này để chứng minh không cắt hụt lời.

### 17.3. Nghe và đo file cuối

Repo có lệnh `vidgen judge <file>` và script `projects/production-qa/audio_review.py` để gửi audio cho Gemini nhận xét/chép lời. Script review trích MP3 từ MP4, gửi **chỉ âm thanh**, không kèm kịch bản hoặc hình có chữ, nhằm giảm việc nhận xét bị văn bản trên hình chi phối.

`projects/production-qa/verify_release.py` có kiểm decode, thông số stream, loudness và văn bản SRT. Đây là công cụ QA chạy riêng; build thông thường không tự chạy toàn bộ những phép kiểm đó, cũng không tự lặp tạo giọng đến khi judge chấm đạt.

Nghe lại audio vẫn cần để phát hiện tên riêng đọc sai, mất phụ âm, đọc nhầm chỉ dẫn, nhạc lấn hoặc cắt hụt. Nhận xét của model hỗ trợ QA nhưng không xác định chắc chắn danh tính voice/provider hoặc timestamp từng từ.

## 18. Các giới hạn và điều dễ hiểu nhầm

| Điều cần biết | Hành vi hiện tại |
|---|---|
| “Tạo video local” | Phần render/hậu kỳ local; tổng hợp giọng mới vẫn dùng dịch vụ qua mạng. |
| “Có key OpenAI nên auto dùng OpenAI” | Auto chỉ xét key Gemini; không có Gemini thì Edge. |
| “Gemini +4% sẽ nói nhanh hơn” | Rate không được gửi vào request Gemini. |
| “Pause 0,7 là tốc độ nói” | Chỉ rút ngắn silence đủ dài, không thay tốc độ phát âm. |
| “Pause áp dụng mọi project” | Chỉ chạy trong nhánh continuous có ít nhất hai cảnh. |
| “Continuous không có khoảng đệm” | Vẫn cắt cảnh và thêm lead-in/tail, tối thiểu cảnh, làm tròn frame. |
| “Align=false thì không có phụ đề” | Vẫn có cue; ngoài Edge dùng thời gian tỷ lệ. |
| “Whisper được bật lại cho mọi raw cache khi thêm key” | Cache hit không tự gọi Whisper mới. |
| “Boundaries=true là khớp tuyệt đối” | Engine/Whisper còn có token phải nội suy. |
| “SRT đúng chữ thì audio đọc đúng” | SRT bắt nguồn từ kịch bản nên không chứng minh âm thanh. |
| “Master=false là không xử lý audio” | Vẫn đặt vào timeline, mix và limiter cuối. |
| “Force là tạo lại voice” | Force hiện chỉ bỏ cache render. |
| “Chọn giọng nam thì fallback giữ giọng nam” | Fallback build cố định Edge HoaiMy. |
| “Một video luôn một request” | Có cache thì không cần TTS; có retry/fallback/Whisper thì nhiều request. |
| “Build thành công nghĩa là đã qua nghe kiểm tra” | QA nghe/chép/đo đầy đủ là các bước riêng. |

Những khả năng chưa được triển khai trong luồng voice chuẩn: nhập audio thu sẵn thay TTS qua một trường cấu hình voice, nhiều người nói hoặc một giọng riêng cho mỗi cảnh, voice cloning từ mẫu, SSML được quản lý như một tính năng project, từ điển phát âm, lip-sync theo âm vị, ASR/forced alignment local, tự chia bài dài theo giới hạn provider, tự sửa phát âm từ phản hồi QA, điều khiển provider fallback bằng chính sách cấu hình. Thêm trường lạ vào JSON không tự tạo các khả năng này.

## 19. Bản đồ mã nguồn để tra cứu

Các liên kết dưới đây trỏ tới bản repo trên máy đang dùng; tên hàm giúp tìm lại khi chuyển tài liệu sang máy khác.

| Nội dung | File / điểm vào |
|---|---|
| Default voice, parser project, narration | [vidgen/spec.py](C:/Users/Admin/Documents/ChatGPT/gen-video/vidgen/spec.py) — `DEFAULT_VOICE`, `_parse_scene()`, `parse_project()` |
| Chọn provider, fallback, continuous, timeline | [vidgen/build.py](C:/Users/Admin/Documents/ChatGPT/gen-video/vidgen/build.py) — `prepare()` |
| Hậu kỳ, mux, metadata thực tế | [vidgen/build.py](C:/Users/Admin/Documents/ChatGPT/gen-video/vidgen/build.py) — `build()` |
| Toàn bộ adapter, retry, căn lời, pause, cache | [vidgen/tts.py](C:/Users/Admin/Documents/ChatGPT/gen-video/vidgen/tts.py) — `synthesize()`, `synthesize_script()`, `align_words()`, `align_by_pauses()`, `compress_pauses()` |
| Ghép audio, EQ, compression, ducking, limiter | [vidgen/audio.py](C:/Users/Admin/Documents/ChatGPT/gen-video/vidgen/audio.py) — `VOICE_MASTER`, `build_voice_track()`, `mix_master()` |
| Token, cue và timeline | [vidgen/timing.py](C:/Users/Admin/Documents/ChatGPT/gen-video/vidgen/timing.py) — `Word`, `SceneTiming`, `build_cues()`, `scene_timeline()` |
| Xuất SRT | [vidgen/subtitles.py](C:/Users/Admin/Documents/ChatGPT/gen-video/vidgen/subtitles.py) — `to_srt()` |
| Nhúng dữ liệu timing vào HTML | [vidgen/compose.py](C:/Users/Admin/Documents/ChatGPT/gen-video/vidgen/compose.py) — `timing_dict()`, `head_block()` |
| Karaoke và motion theo voice | [templates/_shared/runtime.js](C:/Users/Admin/Documents/ChatGPT/gen-video/templates/_shared/runtime.js) — `VG.amp()`, `VG.timeOf()`, `buildSubtitles()`, `updateSubtitles()` |
| Encode audio cuối vào video | [vidgen/render.py](C:/Users/Admin/Documents/ChatGPT/gen-video/vidgen/render.py) — `mux()` |
| FFmpeg và đo thời lượng | [vidgen/ffmpeg.py](C:/Users/Admin/Documents/ChatGPT/gen-video/vidgen/ffmpeg.py) — `run()`, `probe_duration()` |
| Đọc key môi trường/Registry | [vidgen/env.py](C:/Users/Admin/Documents/ChatGPT/gen-video/vidgen/env.py) — `get()` |
| Lệnh thử TTS, compose, build, voices | [vidgen/cli.py](C:/Users/Admin/Documents/ChatGPT/gen-video/vidgen/cli.py) — `cmd_tts()`, `cmd_voices()`, `main()` |
| Model nghe/chấm audio/video | [vidgen/judge.py](C:/Users/Admin/Documents/ChatGPT/gen-video/vidgen/judge.py) — `describe()`, `compare()`, `ask()` |
| Hướng dẫn cấu hình project | [project-schema.md](C:/Users/Admin/Documents/ChatGPT/gen-video/skills/gen-video/references/project-schema.md) |
| Hướng dẫn viết lời đọc | [writing-script.md](C:/Users/Admin/Documents/ChatGPT/gen-video/skills/gen-video/references/writing-script.md) |
| Audit sai số căn lời đã lưu | [VOICE-ALIGNMENT-AUDIT.md](C:/Users/Admin/Documents/ChatGPT/gen-video/docs/VOICE-ALIGNMENT-AUDIT.md) |
| Review chỉ âm thanh đã lưu | [audio-review/README.md](C:/Users/Admin/Documents/ChatGPT/gen-video/docs/audio-review/README.md) |
