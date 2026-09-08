# Chế độ đạo diễn (director mode) — khi dùng model mạnh và có key

Mặc định pipeline chạy hoàn toàn miễn phí (giọng Edge, ảnh Pollinations, template có sẵn). Chế độ đạo diễn
để AI can thiệp sâu hơn vào phần sáng tạo và dùng dịch vụ tốt hơn khi có. Bật khi người dùng nói
`--quality max`, "làm kỹ", "chế độ xịn", hoặc khi có `OPENAI_API_KEY`/`GEMINI_API_KEY` và người dùng muốn ảnh AI đẹp.

Chi phí cần nói rõ với người dùng trước khi dùng dịch vụ trả phí: ảnh gpt-image-1 khoảng 0,01–0,2 USD/ảnh tuỳ `quality`,
giọng OpenAI khoảng 0,015 USD/phút, căn từ bằng whisper-1 0,006 USD/phút. Gemini có bậc miễn phí nhưng giọng chỉ 15 lượt/ngày.

## Năng lực theo key có sẵn (`PY -m vidgen doctor`)

| Có gì | Ảnh | Giọng | Căn phụ đề từng từ |
|---|---|---|---|
| Không key | Pollinations (`images.provider = "free"`) | Edge | có (Edge trả mốc từ) |
| `GEMINI_API_KEY` | Gemini image (`"gemini"`) | Gemini TTS (15 lượt/ngày) | ước lượng (hoặc whisper nếu có OpenAI key) |
| `OPENAI_API_KEY` | gpt-image-1 (`"openai"`, `quality` low/medium/high) | OpenAI TTS (`voice.provider = "openai"`, `style` = chỉ dẫn giọng) | whisper-1 tự động (`voice.align`, mặc định bật) |

`images.provider = "auto"` chọn tốt nhất có sẵn (openai → gemini → pollinations). Muốn ép miễn phí: `"free"`.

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

## Ví dụ khối cấp project

```json
"images": { "provider": "auto", "style": "cinematic editorial photo, warm golden light, shallow depth of field, no text", "quality": "high" },
"voice": { "provider": "openai", "name": "nova", "style": "Giọng nữ kể chuyện ấm, rõ ràng, nhấn nhá tự nhiên, tiếng Việt", "rate": "+0%" },
"theme": { "vars": { "--red": "#b45309", "--navy": "#1c1917" }, "css": ".headline{letter-spacing:-.02em}" }
```

## Ảnh do agent tự tạo bằng công cụ của mình

Nếu agent đang chạy có công cụ tạo ảnh riêng (ví dụ Codex có sinh ảnh), lưu file vào `projects/<slug>/media/` và trỏ
`image.path` tới đó; pipeline không cần key. Tương tự với ảnh người dùng gửi.
