# project.json — schema

```jsonc
{
  "title": "Loop Engineering là gì?",          // bắt buộc. Dùng làm tiêu đề mặc định và slug
  "slug": "loop-engineering",                  // tuỳ chọn, mặc định slug hoá từ title
  "renderer": "html",                         // mặc định html; remotion dùng template empire/remotion (xem docs/REMOTION.md)
  "template": "bespoke",                       // "bespoke" (mặc định mở: AI tự đạo diễn qua projects/<slug>/film.js, kind tự do); "creative" = tự viết HTML; hoặc xem `python -m vidgen templates`
  "aspect": "9:16",                            // 9:16 (1080x1920) | 16:9 (1920x1080) | 1:1
  "fps": 30,
  "voice": { "provider": "auto", "name": "auto", "rate": "+4%", "pitch": "-5Hz", "continuous": true, "pause": 0.7, "master": true },
                                               // auto = Gemini Aoede khi có GEMINI_API_KEY; dự phòng Edge HoaiMy. Chưa xác minh giọng của video Trạm AI.
                                               // continuous = đọc cả bài rồi chia cảnh; pause = nén khoảng lặng dài hơn 0,8 s về 0,7 s, không phải tốc độ đọc
                                               // master = chuẩn hoá -16 LUFS, EQ bass 200 Hz +1,5 dB / treble 9 kHz -2 dB, compressor
                                               // một lượt tổng hợp khi thành công ngay; retry/fallback có thể tạo thêm request. Xem voice thực tế trong build.json.
  "music": { "file": "auto", "volume": 0.32, "mood": null },
  "sfx": "rich",                               // true (whoosh chuyển cảnh) | "rich" | "studio" | false; từng cảnh hỗ trợ sfx_cues: [{"type": "whoosh|pop|click|tick|ding|riser|impact|key|shutter|paper|swish", "at": "cụm từ"}]
  "images": { "provider": "auto", "style": "editorial photo, warm light", "quality": "medium", "seed": null },
                                               // mặc định cho mọi image.prompt: provider auto (openai > gemini > pollinations) | free | openai | gemini | higgsfield | fal
  "videos": { "provider": null, "model": "dop", "camera": "dolly_in", "optics": "35mm_anamorphic", "duration": 5 },
                                               // mặc định cho image.video_prompt (Higgsfield AI / fal.ai, xem higgsfield-and-ai-video.md)
  "hook_variants": [ { "id": "alt1", "title": "Tiêu đề mở đầu 2", "narration": "Lời mở đầu thử nghiệm A/B." } ],
                                               // tuỳ chọn: chạy `python -m vidgen hooks` để xuất nhiều bản mở đầu trên cùng phần thân
  "theme": { "vars": { "--red": "#b45309" }, "css": ".headline{font-size:9rem}" },   // ghi đè biến CSS/CSS của template, áp dụng sau cùng
  "brand": { "name": "Trạm Công Nghệ", "handle": "@tramcongnghe", "kicker": "GÓC AI", "date": "07/09/2026", "source": "VnExpress" },
  "stage": { "left": { "name": "iPhone", "label": "iOS · Apple", "icon": "smartphone", "color": "#38bdf8", "tagline": "Đơn giản & đồng nhất", "chips": ["Mượt", "Bảo mật"] },
             "right": { "name": "Android", "label": "Google", "icon": "settings-2", "color": "#f97316", "tagline": "Tự do & đa dạng", "chips": ["Tuỳ biến", "Nhiều giá"] } },
                                               // chỉ template compare/*: hai thẻ cố định suốt video (sân khấu VS), thẻ mờ đi khi lời đọc nói về bên kia
  "mascot": { "poses": { "neutral": "mascot/neutral.png", "point": "mascot/point.png", "think": "mascot/think.png", "idea": "mascot/idea.png", "happy": "mascot/happy.png" } },
                                               // tuỳ chọn: nhân vật chibi kiểu sticker (PNG có alpha) đổi tư thế theo ý câu; hoặc {"prompt": "chibi boy in black jacket"} để gpt-image-1 vẽ nền trong suốt (cần OPENAI_API_KEY)
  "scenes": [ /* xem bên dưới */ ]
}
```

Backend Remotion hiện chỉ hỗ trợ 9:16. Ba bộ minh họa riêng dùng `visual` =
`percent|buoyancy|mass-weight`, `step` = 0..5; bộ chung dùng `visual = "generic"`
với một ảnh/video hoặc `points`. Không dùng `theme`, `stage`, `mascot`, `images[]`
của HTML cho backend này. Logo riêng: `brand.logo` tương đối với thư mục project;
`brand.logo_box` tùy chọn là `[x,y,width,height,imageWidth,imageHeight]`.

Nhánh `visual = "buoyancy-film"` dựng một câu chuyện tàu thép liên tục: phải có
đúng sáu cảnh với `step` 0..5 theo thứ tự, không trộn visual khác. `motionCues`
là object ánh xạ hành động sang cụm từ trong narration, ví dụ
`{"cargo": "khi chất thêm hàng", "balance": "cân bằng trọng lực"}` ở step 3.
Xem project `empire-buoyancy-continuous` và `docs/REMOTION.md` để biết đầy đủ các
cue bắt buộc. Bộ hình này dựng riêng cho tàu thép; không tự sinh hình theo chủ đề.

## Giọng đọc (`voice`)

| provider | name | ghi chú |
|---|---|---|
| `studio` · `voxcpm2` · `vieneu` | Mã hoặc tên giọng ViVoice | `studio` dùng engine trên thẻ giọng. Hai lựa chọn còn lại ép engine. |
| `edge` (dự phòng không key) | `vi-VN-HoaiMyNeural` (nữ) · `vi-VN-NamMinhNeural` (nam) · alias `hoaimy` / `namminh` | engine trả mốc từ; từ được đọc thành dạng khác như số/viết tắt có thể cần nội suy. Dùng `rate` và `pitch`; không dùng `style`. |
| `gemini` (mặc định khi có key) | `Aoede` (nữ), `Charon` (nam), `Puck`, `Orus`, `Kore`, `Leda`, `Zephyr`… | cần `GEMINI_API_KEY`; mặc định `gemini-3.1-flash-tts-preview`, thử `gemini-2.5-flash-preview-tts` khi 404/429. Chỉ ép một model nếu khai báo `voice.model`. Dùng `style`; bỏ qua `rate`/`pitch`. |
| `fpt` | `banmai`, `thuminh`, `myan`, `lannhi`, `linhsan` (nữ), `leminh`, `giahuy`, `minhquang` (nam) | cần `FPT_API_KEY`; `rate` được chia 10, làm tròn và giới hạn thành speed −3…3. Không dùng `pitch`/`style`. Chưa test dịch vụ thật trong đợt QA này. |
| `openai` | `alloy`, `ash`, `coral`, `echo`, `fable`, `nova`, `onyx`, `sage`, `shimmer` | cần `OPENAI_API_KEY`; `style` = instructions; `rate` → speed = 1 + phần trăm / 100; bỏ qua `pitch`. |

Các tên giọng trên là lựa chọn của pipeline, không xác nhận nhà cung cấp hoặc độ trùng giọng với Trạm AI. Giá và hạn mức phụ thuộc tài khoản/model; kiểm tra thông tin hiện hành, không quy đổi cố định thành video/ngày.

Với ViVoice, viết lời trong `narration` như phụ đề. Bốn trường sau nằm trong `voice`.

- `terms` đặt cách đọc riêng, phân biệt hoa thường. Ví dụ `{"V-ACT":"vi ây xi ti","Simpson":{"say":"Xim-xơn","heard":["simpson"]}}`. `heard` liệt kê cách chép được chấp nhận khi soát tiếng.
- `packs` bật các gói theo chủ đề, ví dụ `["english-grammar"]`. Mặc định không bật gói nào. `terms` được ưu tiên hơn gói và giữ nguyên chữ trên phụ đề.
- `check` mặc định `"strict"`, dừng trước khi tạo giọng nếu lời chưa có trong cache có lỗi. `"warn"` chỉ cảnh báo, `"off"` bỏ qua bước soát.
- `fallback` chỉ đặt `"edge"` khi cho phép đổi giọng nếu ViVoice gặp lỗi tổng hợp. Mặc định build dừng và báo nguyên nhân. Lỗi soát lời ở chế độ `"strict"` luôn dừng build.

ViVoice và `edge` có thể trả mốc từ. Với `voice.align=true` (mặc định), pipeline thử Whisper khi có `OPENAI_API_KEY`; nếu không có kết quả thì ước lượng bằng dấu câu và khoảng lặng, nội suy các từ trong đoạn. `align=false` dùng nội suy toàn bài cho provider ngoài Edge. Đây không phải bảo đảm phụ đề khớp từng từ: vẫn có ngoại lệ lệch hơn một giây. Xem `docs/VOICE-ALIGNMENT-AUDIT.md` của repo để biết mẫu đo và sai số.

**Retry và fallback:** Edge thử tối đa 8 lần. Gemini/OpenAI thử tối đa 4 lần với lỗi tạm thời (503, timeout, giới hạn ngắn hạn…), chờ 1/2/4 giây hoặc Retry-After/RetryInfo tối đa 30 giây mỗi lần. Không thử lại lỗi xác thực, quota ngày/không còn quyền sử dụng trong vòng chờ ngắn. Với các provider ngoài ViVoice, build có thể dùng Edge nếu lần thử cuối vẫn thất bại; đọc `warnings` và giọng thực tế.

**Cache và kết quả thực tế:** raw audio giữ nguyên khi thay pause/căn lời; cache nén và cắt cảnh gồm pause, phiên bản aligner, mốc từ và ranh giới cảnh. `work/<slug>/build.json` ghi cấu hình trong `voice_requested`, còn `scenes[].tts` ghi `provider`, `voice`, `model`, `alignment`, `cached`. `model=null` trên cache cũ nghĩa là chưa biết, không phải model mặc định. `alignment` có các giá trị `engine`, `whisper`, `pause_estimate`, `proportional_estimate`.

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
| `prompt` | `"watercolor of Hanoi old quarter"` + `style`, `provider`, `quality`, `seed`, `model` (tuỳ chọn, mặc định lấy từ `images` cấp project) | `openai` (gpt-image-1), `gemini`, `pollinations`/`free`, `higgsfield`, `fal`. `auto` chọn theo thứ tự key OpenAI → Gemini → Pollinations; kiểm giá/hạn mức/billing của tài khoản và model bằng `vidgen plan`. Endpoint `free` có thể lỗi hoặc không phục vụ; kiểm tra warning và ảnh thực tế, dùng local/nền đồ hoạ khi cần. Viết prompt tiếng Anh, mô tả phong cách |
| `video_prompt` | `"Raindrops splashing on running shoe"` + `provider` (`higgsfield`\|`fal`), `model` (`dop`\|`seedance`\|`kling`\|`wan`…), `keyframe` (ảnh gốc I2V), `camera`, `optics`, `aperture`, `style_preset`, `katana_preset`, `soul_id`, `duration` | Sinh video AI bất đồng bộ có cache theo hash (cần `HF_KEY` hoặc `FAL_KEY`). Luôn chạy `vidgen plan` và xin phép chi phí trước khi build thật. Xem `references/higgsfield-and-ai-video.md` |
| `website` | `"https://vnexpress.net"` | chụp toàn trang bằng Chrome; template `website` cuộn trong khung điện thoại |

Chuỗi đơn giản cũng được: `"image": "https://…/a.jpg"` hoặc `"image": "media/a.jpg"`.
`images: [ … ]` cho cảnh `gallery` (2–6 khối). Template không có media thì dùng nền đồ hoạ fallback, không lỗi.

## Sân khấu so sánh (`stage`) và mascot (`mascot`)

Template `compare/duo-light` và `compare/duo-dark` dựng theo video so sánh của Trạm AI: **hai thẻ cố định** (viền màu mỗi bên, huy hiệu VS),
nội dung trong thẻ đổi theo cảnh, thẻ của bên không được nhắc mờ đi, phụ đề ở dải giữa, nhân vật ở dưới.

- `stage.left` / `stage.right`: `name` (bắt buộc, phải xuất hiện trong lời đọc để runtime biết đang nói về bên nào), `label` (eyebrow), `icon` (Lucide), `color`, `tagline`, `chips[]`.
  Cảnh có thể ép tiêu điểm bằng `"focus": "left" | "right" | "both"` hoặc `[{"t": 2.5, "side": "right"}]`.
- `mascot.poses`: PNG **có alpha** cho các tư thế `neutral`, `point` (chỉ tay sang phải; runtime tự lật khi chỉ thẻ trái), `think`, `idea`, `happy`. Thiếu tư thế nào thì dùng `neutral`.
- `mascot.prompt` (+ `provider`, `quality`, `pose_list`): pipeline hiện chỉ yêu cầu bộ tư thế nền trong suốt qua gpt-image-1 (cần `OPENAI_API_KEY`); kiểm tra alpha và chất lượng ảnh thực tế. Có thể dùng PNG local qua `mascot.poses`. Không có mascot thì bố cục so sánh giữ phần dưới trống; không suy ra giới hạn của mọi model Pollinations/Gemini từ việc pipeline chưa tích hợp chúng.
- Kind riêng của nhóm compare: `compare` (`left{headline, points[]}`, `right{...}`, `verdict`), `cards` (2 thẻ), `stat` (`left{value,label}`, `right{...}`), `table` (`rows[[nhãn, trái, phải]]`), `steps` (`left{steps[]}`, `right{steps[]}`), `points` (+ `side`), `quote`, `outro` (`left_cta`, `right_cta`, `line`). Xem `templates/compare/duo-dark/template.json`.

## Cảnh (scene)

Trường chung: `id` (chữ thường, không dấu, duy nhất), `kind`, `narration` (văn nói, 2–3 câu, 20–45 từ; mỗi câu ứng với một khối hiện dần), `emphasis` (1–3 cụm từ để tô màu), `sfx_cues` (mảng hiệu ứng âm thanh theo mốc lời đọc, ví dụ `[{"type": "ding", "at": "chính xác"}, {"type": "pop", "t": 0.4, "volume": 0.3}]`; hỗ trợ `whoosh|pop|click|tick|ding|riser|impact`), `kicker`, `tag` (nhãn nhỏ góc phải, ví dụ "SA PA · 1992"), `image`, `images`.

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
| `predict` | `title, chapter, options["A. …","B. …"], options_at, answer, answer_at` — cho người xem đoán (Empire) |
| `explain` | `title, chapter, pill, pill_at, note` — một bước cơ chế (Empire) |
| `answer` | `title, chapter, takeaway, takeaway_at` — chốt kiến thức bằng con dấu vương miện (Empire) |

Template Empire (`empire/vi-sao`) còn dùng `cover` (chữ poster/ảnh bìa ở cảnh đầu), `next` (tập sau ở outro),
`brand.series`, `brand.episode`, `brand.theme` (`navy`|`kem`) và file `projects/<slug>/visual.js`. Xem `empire-brand.md`.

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
