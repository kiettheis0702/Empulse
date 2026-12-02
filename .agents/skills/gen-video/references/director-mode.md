# Chế độ đạo diễn (director mode) — khi dùng model mạnh và có key

Bản cơ bản chạy không cần key (giọng Edge, ảnh Pollinations hoặc nền đồ hoạ, template có sẵn). Khi có key,
provider auto có thể chọn dịch vụ có tính phí. Chế độ đạo diễn để AI can thiệp sâu hơn vào phần sáng tạo. Bật khi người dùng nói
`--quality max`, "làm kỹ", "chế độ xịn", hoặc khi có `OPENAI_API_KEY`/`GEMINI_API_KEY` và người dùng muốn ảnh AI đẹp.

Kiểm tra giá và hạn mức hiện hành của tài khoản/model, rồi nói rõ chi phí ước tính trước khi dùng dịch vụ trả phí.
Ảnh, giọng, căn từ bằng Whisper và chấm video là các lượt gọi riêng; retry/fallback cũng có thể tạo thêm request.
Không hứa số lượt/video miễn phí mỗi ngày hoặc dùng bảng giá cố định trong tài liệu này.

## Năng lực theo key có sẵn (`PY -m vidgen doctor`)

| Có gì | Ảnh | Giọng | Căn phụ đề từng từ |
|---|---|---|---|
| Không key | Thử Pollinations (`images.provider = "free"`); nếu lỗi dùng ảnh local/nền đồ hoạ và kiểm tra warning | Edge | có (Edge trả mốc từ) |
| `GEMINI_API_KEY` | Gemini image (`"gemini"`, kiểm tra model/billing) | Gemini TTS Aoede/Charon | ước lượng từ dấu câu và khoảng lặng, hoặc Whisper khi có OpenAI key |
| `OPENAI_API_KEY` | gpt-image-1 (`"openai"`, `quality` low/medium/high) | OpenAI TTS (`voice.provider = "openai"`, `style` = chỉ dẫn giọng) | whisper-1 tự động (`voice.align`, mặc định bật) |

`images.provider = "auto"` chọn theo thứ tự key có sẵn (openai → gemini → pollinations); thứ tự này không phải điểm chất lượng.
`"free"` chọn endpoint Pollinations hiện được tích hợp, không bảo đảm endpoint luôn phục vụ hoặc ảnh luôn đạt yêu cầu.
Thời gian tạo ảnh/render phụ thuộc provider, máy và cache; kiểm tra media thực tế, không lấy việc build hoàn tất làm bằng chứng mọi ảnh đã tải thành công.

Aoede/Charon được chọn theo phong cách tham chiếu; chưa xác minh giọng hay nhà cung cấp mà Trạm AI dùng.
Giọng Gemini bỏ qua `rate` và `pitch`: chỉnh bằng `style` hoặc cách viết. Edge dùng cả hai; OpenAI đổi `rate`
thành `speed`; FPT đổi `rate` thành mức −3…3. OpenAI/FPT bỏ qua `pitch`.

## Quy trình đạo diễn (thay cho bước 3–5 thông thường)

1. **Treatment (2–4 câu, ghi vào đầu câu trả lời)**: đối tượng xem, cảm xúc chủ đạo, nhịp (nhanh/chậm), palette,
   phong cách ảnh nhất quán (ví dụ "editorial photo, warm light, 35mm" hoặc "flat vector, pastel"), giọng và tốc độ.
2. **Storyboard**: bảng cảnh gồm kind, ý chính, câu thoại, chữ trên hình, hình ảnh (prompt tiếng Anh cụ thể theo phong cách
   đã chọn), từ nhấn. Mỗi cảnh một ý; cảnh mở đầu phải có hình mạnh nhất. Ưu tiên kind giàu hình: `image`, `gallery`,
   `profile`, `specs`, `compare` có ảnh qua `images[]`.
3. **project.json**:
   - `images: { "provider": "auto", "style": "<phong cách chung>", "quality": "high" }` để mọi prompt nhất quán.
   - `image.prompt` cho mọi cảnh cần hình (không chỉ hook). Prompt: chủ thể + bối cảnh + ánh sáng + ống kính + không chữ.
     Với ảnh có người Việt, ghi "Vietnamese" để đúng bối cảnh. Tránh yêu cầu chữ trong ảnh (model hay sai chính tả).
   - `voice`: chọn provider theo key; `style` cho Gemini/OpenAI ("giọng kể chuyện ấm, chậm rãi, nhấn nhá").
   - `theme`: chỉnh màu/font của template theo thương hiệu hoặc cảm xúc (`vars` là biến CSS của template, đọc trong
     `template.html` phần `:root`; `css` cho chỉnh sâu hơn, ví dụ cỡ tiêu đề).
   - `music.mood` phù hợp; `sfx` tắt với video trầm.
4. **Cảnh mở đầu và kết đặc biệt**: nếu template có sẵn chưa đủ ấn tượng, dùng `template = "creative"` và viết HTML riêng
   theo `creative-contract.md`; hoặc giữ template và chỉ chỉnh `theme`.
5. **Build preview → xem → sửa**: `PY -m vidgen build ... --preview`, rồi `snap` 3–4 cảnh quan trọng ở t≈1 và t≈3 và mở PNG.
   Kiểm tra: chữ tràn, ảnh cắt mất chủ thể (đổi prompt hoặc thêm "centered subject, negative space at top"),
   nhịp cảnh (voice > 12 giây → tách), từ nhấn đúng chỗ. Sửa và build lại (cache giữ ảnh/voice không đổi). Tối đa 2 vòng.
6. **Bản cuối**: `build` không `--preview`. Báo cáo kèm chi phí ước tính nếu đã dùng dịch vụ trả phí.
   Đọc `work/<slug>/build.json`: `voice_requested` là yêu cầu, `scenes[].tts` là provider/giọng/model/cách căn lời thực tế.
   Cache cũ có `model=null` thì báo chưa biết; không suy ra model chỉ từ cấu hình mặc định.

## Kiểm tra voice

- Edge thử tối đa 8 lần; Gemini/OpenAI tối đa 4 lần cho lỗi tạm thời, chờ 1/2/4 giây hoặc Retry-After/RetryInfo (tối đa 30 giây/lần).
  Không thử lại lỗi xác thực/quota ngày trong vòng chờ ngắn; Gemini có thể chuyển model mặc định khi 404/429, build có thể chuyển sang Edge sau thất bại.
- `alignment=engine|whisper` là mốc từ từ dịch vụ; `pause_estimate|proportional_estimate` là ước lượng, không phải forced alignment.
  Xem và nghe các chỗ chuyển cảnh, tên riêng, số và câu dài; mốc ước lượng vẫn có thể sai hơn một giây ở một số từ.
- Đổi khoảng nghỉ hoặc chia lại cảnh sẽ tái tạo audio hậu xử lý theo cache mới, vẫn giữ raw voice đã tổng hợp.
- Judge video là nguồn góp ý, không thay cho kiểm tra audio riêng: nội dung chữ trên màn hình có thể làm model nhận xét nhầm lời đọc.
- Với `--quality max`, giải mã MP4, kiểm mức âm lượng và nghe riêng lời đọc, rồi xem/nghe các điểm chuyển cảnh.
  `pause_estimate` không phải word-time ground truth. SRT giữ nguyên kịch bản chỉ kiểm tra văn bản; không xác nhận voice đọc đủ từ hay đúng mốc.
  Nếu chưa nghe kiểm tra được, nói rõ phần chưa được xác minh.

## Ví dụ khối cấp project

```json
"images": { "provider": "auto", "style": "cinematic editorial photo, warm golden light, shallow depth of field, no text", "quality": "high" },
"voice": { "provider": "openai", "name": "nova", "style": "Giọng nữ kể chuyện ấm, rõ ràng, nhấn nhá tự nhiên, tiếng Việt", "rate": "+0%" },
"theme": { "vars": { "--red": "#b45309", "--navy": "#1c1917" }, "css": ".headline{letter-spacing:-.02em}" }
```

## Ảnh do agent tự tạo bằng công cụ của mình

Nếu agent đang chạy có công cụ tạo ảnh riêng (ví dụ Codex có sinh ảnh), lưu file vào `projects/<slug>/media/` và trỏ
`image.path` tới đó; pipeline không cần key. Tương tự với ảnh người dùng gửi.
