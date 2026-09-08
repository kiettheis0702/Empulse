# project.json — schema

```jsonc
{
  "title": "Loop Engineering là gì?",          // bắt buộc. Dùng làm tiêu đề mặc định và slug
  "slug": "loop-engineering",                  // tuỳ chọn, mặc định slug hoá từ title
  "template": "news/light",                    // xem `python -m vidgen templates`; "creative" = tự viết HTML
  "aspect": "9:16",                            // 9:16 (1080x1920) | 16:9 (1920x1080) | 1:1
  "fps": 30,
  "voice": { "provider": "auto", "name": "auto", "rate": "+4%", "pitch": "-5Hz", "continuous": true, "pause": 0.7, "master": true },
                                               // auto = Gemini TTS giọng Aoede (chính là giọng video Trạm AI, xác minh 99%) khi có GEMINI_API_KEY, hết hạn mức thì tự về Edge HoaiMy
                                               // mặc định hiệu chỉnh theo video Trạm AI (Gemini nghe và so): HoaiMy, đọc liền cả bài, nén nghỉ dài hơn 0,8 s về 0,7 s (video Trạm AI đọc ~215 từ/phút),
                                               // master = chuẩn hoá âm lượng -16 LUFS + EQ ấm (bass +2 dB, cắt 5 kHz). Giọng nam: "vi-VN-NamMinhNeural"
                                               // continuous: đọc cả kịch bản một lượt rồi cắt theo cảnh (ngữ điệu liền mạch, 1 request/video)
  "music": { "file": "auto", "volume": 0.32, "mood": null },
  "sfx": true,                                 // tiếng "whoosh" khi chuyển cảnh
  "images": { "provider": "auto", "style": "editorial photo, warm light", "quality": "medium", "seed": null },
                                               // mặc định cho mọi image.prompt: provider auto (openai > gemini > pollinations) | free | openai | gemini
  "theme": { "vars": { "--red": "#b45309" }, "css": ".headline{font-size:9rem}" },   // ghi đè biến CSS/CSS của template, áp dụng sau cùng
  "brand": { "name": "Trạm Công Nghệ", "handle": "@tramcongnghe", "kicker": "GÓC AI", "date": "07/09/2026", "source": "VnExpress" },
  "scenes": [ /* xem bên dưới */ ]
}
```

## Giọng đọc (`voice`)

| provider | name | ghi chú |
|---|---|---|
| `edge` (dự phòng miễn phí, không key) | `vi-VN-HoaiMyNeural` (nữ, mặc định) · `vi-VN-NamMinhNeural` (nam) · alias `hoaimy` / `namminh` | có mốc thời gian từng từ → phụ đề khớp tuyệt đối. `rate` "+0%" đến "+6%" (mặc định +4% ≈ nhịp video Trạm AI) |
| `gemini` (mặc định khi có key) | `Aoede` (nữ, **đúng giọng Trạm AI**), `Charon` (nam trầm), `Puck`, `Orus`, `Kore`, `Leda`, `Sulafat`, `Zephyr`… | cần `GEMINI_API_KEY` (miễn phí); model `gemini-3.1-flash-tts-preview`, hết hạn mức tự thử `gemini-2.5-flash-preview-tts` rồi Edge. Hạn mức miễn phí ~20 lượt/ngày/model; đọc liền cả bài = 1 lượt/video. Không cần `style` (để trống mới giống Trạm AI nhất); phụ đề căn theo khoảng lặng câu (hoặc từng từ nếu có `OPENAI_API_KEY`) |
| `fpt` | `banmai`, `thuminh`, `myan`, `lannhi`, `linhsan` (nữ), `leminh`, `giahuy`, `minhquang` (nam) | FPT.AI, cần `FPT_API_KEY` (miễn phí 100.000 ký tự/tháng tại fpt.ai); `rate` -30%…+30% → speed -3…3. Chưa test thật |
| `openai` | `alloy`, `ash`, `coral`, `echo`, `fable`, `nova`, `onyx`, `sage`, `shimmer` | cần `OPENAI_API_KEY`; `style` = instructions; `rate` → speed |

Provider ngoài `edge` không trả mốc từ; nếu có `OPENAI_API_KEY` pipeline tự căn từng từ bằng whisper-1 (`voice.align`, mặc định bật, ~0,006 USD/phút), nếu không thì ước lượng theo độ dài chữ (phụ đề vẫn đúng câu, có thể lệch ±0,3 giây).

## Nhạc (`music`)

`file`: `"auto"` (chọn trong `assets/music` theo `mood` hoặc mood của template) · `"none"` · tên file trong `assets/music` · đường dẫn.
`volume` 0–1 (0.32 = nhẹ dưới lời đọc như video Trạm AI, nhạc đã chuẩn hoá −18 LUFS và tự ducking khi có lời). `python -m vidgen music` tạo nhạc mẫu; `music add <file> --mood calm`.

## Media (`image`, `images[]`)

Một khối media có đúng một nguồn và tuỳ chọn `credit`, `caption`:

| nguồn | ví dụ | ghi chú |
|---|---|---|
| `url` | `"https://…/anh.jpg"` (hoặc .mp4) | tải về, cache |
| `path` | `"media/anh.jpg"` | tương đối với thư mục project; mp4/webm → video |
| `query` | `"Da Nang skyline"` | ảnh stock: Pexels (`PEXELS_API_KEY`) rồi Pixabay (`PIXABAY_API_KEY`) dự phòng, đều miễn phí; tự ghi credit |
| `video_query` | `"ocean waves slow"` | video stock dọc/ngang theo aspect: Pexels rồi Pixabay (cần một trong hai key) |
| `video_url` | `"https://…/clip.mp4"` | video trực tiếp |
| `prompt` | `"watercolor of Hanoi old quarter"` + `style`, `provider`, `quality`, `seed` (tuỳ chọn, mặc định lấy từ `images` cấp project) | ảnh AI: `openai` (gpt-image-1, trả phí, đẹp nhất), `gemini` (có bậc miễn phí), `pollinations`/`free` (miễn phí, không key). `auto` = tốt nhất có key. Viết prompt tiếng Anh, mô tả phong cách |
| `website` | `"https://vnexpress.net"` | chụp toàn trang bằng Chrome; template `website` cuộn trong khung điện thoại |

Chuỗi đơn giản cũng được: `"image": "https://…/a.jpg"` hoặc `"image": "media/a.jpg"`.
`images: [ … ]` cho cảnh `gallery` (2–6 khối). Template không có media thì dùng nền đồ hoạ fallback, không lỗi.

## Cảnh (scene)

Trường chung: `id` (chữ thường, không dấu, duy nhất), `kind`, `narration` (văn nói, 2–3 câu, 20–45 từ; mỗi câu ứng với một khối hiện dần), `emphasis` (1–3 cụm từ để tô màu), `kicker`, `tag` (nhãn nhỏ góc phải, ví dụ "SA PA · 1992"), `image`, `images`.

Sáu kind cơ bản mọi template đều có:

| kind | trường | gợi ý |
|---|---|---|
| `hook` | `title` (≤ 8 từ), `subtitle`, `image` | mở đầu gây tò mò |
| `points` | `title` (≤ 6 từ), `points` (2–4 mục ≤ 9 từ) | xuất hiện theo nhịp lời đọc |
| `stat` | `value` ("20 lần", "1,5 tỷ", "45%"), `label`, `desc` | số đếm tăng dần |
| `quote` | `quote` (≤ 20 từ), `author` | trích dẫn |
| `image` | `title`, `caption`, `image` | ảnh/video lớn có ghi nguồn |
| `outro` | `title`, `line`, `cta` | kết + kêu gọi |

Kind mở rộng (template khai báo hỗ trợ trong `kinds`; xem `python -m vidgen templates`; template không hỗ trợ vẫn hiển thị bố cục mặc định):

| kind | trường |
|---|---|
| `compare` | `title, left{name, points[], image?}, right{name, points[], image?}, verdict` |
| `timeline` | `title, items[{label, text}]` |
| `chart` | `title, chart{type: "line"|"bar", labels[], series[{name, values[]}], unit}, note` |
| `table` | `title, rows[[k, v]], note` |
| `checklist` | `title, items[], note` |
| `score` | `home{name, score, sub}, away{name, score, sub}, status, stats[[label, h, a]]` |
| `ranking` | `title, items[{name, note, value}]` |
| `gallery` | `title, images[]` |
| `map` | `title, highlight[ISO3], focus, labels[{code, text}], note` (VNM, USA, CHN, JPN, KOR, THA, SGP, RUS, UKR, DEU, FRA, GBR, IND…) |
| `formula` | `title, steps[{formula, note}]` — `formula` là MathML `<math>…</math>` hoặc HTML |
| `website` | `title, caption, image{website}` |
| `alert` | `title, level ("cao"/"trung bình"/"thấp"), groups[], actions[], note` |
| `profile` | `name, role, facts[[k, v]], quote, image` |
| `specs` | `title, specs[[label, value]], price, image` |
| `steps` | `title, steps[{title, text, icon}]` (icon = tên Lucide: rocket, brain, home, car, plane, heart-pulse, coins…) |
| `cards` | `title, cards[{title, text, icon, value}]` |

Ví dụ đầy đủ mọi kind: `projects/showcase-kinds/project.json`. Ví dụ ngắn:

```json
{
  "title": "Vì sao ngủ đủ 7 tiếng lại quan trọng?",
  "template": "health/briefing-light",
  "brand": { "name": "Sống Khỏe", "handle": "@songkhoe", "kicker": "SỨC KHỎE" },
  "scenes": [
    { "id": "hook", "kind": "hook", "narration": "Bạn có biết chỉ thiếu ngủ một giờ mỗi đêm cũng đủ làm trí nhớ giảm rõ rệt?",
      "title": "Thiếu ngủ một giờ, mất gì?", "subtitle": "Điều ít người để ý về giấc ngủ.", "emphasis": ["một giờ"],
      "image": { "prompt": "person sleeping peacefully, soft morning light, editorial photo" } },
    { "id": "why", "kind": "points", "narration": "Giấc ngủ giúp não dọn dẹp, củng cố trí nhớ và cân bằng hormone.",
      "title": "Ngủ để làm gì?", "points": ["Não dọn dẹp chất thải", "Củng cố trí nhớ", "Cân bằng hormone"] },
    { "id": "stat", "kind": "stat", "narration": "Người lớn cần từ bảy đến chín tiếng mỗi đêm.",
      "value": "7–9 tiếng", "label": "Mỗi đêm cho người lớn", "desc": "Theo khuyến nghị chung của các tổ chức y tế." },
    { "id": "check", "kind": "checklist", "narration": "Ba việc nên làm tối nay: tắt màn hình sớm, giữ phòng mát và đi ngủ đúng giờ.",
      "title": "Tối nay hãy thử", "items": ["Tắt màn hình trước 30 phút", "Giữ phòng mát 24 độ", "Đi ngủ đúng một giờ cố định"] },
    { "id": "outro", "kind": "outro", "narration": "Theo dõi Sống Khỏe để nhận thêm mẹo mỗi ngày.",
      "title": "Sống Khỏe", "line": "Mẹo sức khỏe mỗi ngày", "cta": "Theo dõi ngay" }
  ]
}
```
