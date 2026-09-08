---
name: gen-video
description: Biến ý tưởng, kịch bản hoặc link bài báo thành video MP4 hoàn chỉnh (giọng đọc tiếng Việt, phụ đề karaoke, motion graphics HTML theo kho template đa lĩnh vực, ảnh/video nền tự động, nhạc nền, SFX) render ngay trên máy. Dùng khi người dùng gõ /gen-video hoặc yêu cầu "tạo video", "làm video từ bài viết", "video TikTok/Shorts từ kịch bản", "video có giọng đọc", "tạo template video".
---

# gen-video — từ ý tưởng đến MP4

Bạn (Claude) làm phần sáng tạo: kịch bản, chia cảnh, chọn template và loại cảnh, từ khóa ảnh.
Code Python `vidgen` làm phần kỹ thuật một cách xác định: giọng đọc + mốc thời gian từng từ,
phụ đề, dựng HTML, render bằng Chrome, trộn âm, xuất MP4. Không cần API trả phí.

## 0. Chuẩn bị (một lần)

```
PY = .venv\Scripts\python        (Windows)   |   .venv/bin/python (macOS/Linux)
```
Nếu chưa có `.venv`: `python -m venv .venv` rồi `PY -m pip install -r requirements.txt`,
sau đó `PY -m vidgen setup` (font), `PY -m vidgen music` (nhạc mẫu) và `PY -m vidgen doctor`.
Mọi lệnh chạy từ thư mục gốc của project này (nơi có `vidgen/` và `templates/`).

## 1. Hiểu yêu cầu

Tham số trong câu lệnh (tất cả tuỳ chọn):
- `--template <nhóm/tên>`: `PY -m vidgen templates` liệt kê theo nhóm (news, realestate, tech, finance, sports,
  health, beauty, travel, auto, education, entertainment, cinematic, podcast, whiteboard, compare, geo, mindful, creative…).
  `creative` = bạn tự viết HTML từng cảnh (`references/creative-contract.md`).
- `--aspect 9:16|16:9|1:1`, `--voice auto` (mặc định: Gemini Aoede = giọng Trạm AI khi có GEMINI_API_KEY, không thì Edge HoaiMy),
  `--voice gemini:Charon` (nam), `--voice namminh|hoaimy` (Edge), `--voice fpt:banmai`, `--voice openai:nova`; `--rate`, `--pitch` chỉ tác dụng với Edge.
  Giọng luôn đọc liền mạch cả kịch bản rồi cắt theo cảnh (`voice.continuous`) và nén khoảng nghỉ dài về `voice.pause` = 0,7 s
  (hiệu chỉnh theo video Trạm AI, ~215 từ/phút); đừng tắt trừ khi người dùng yêu cầu. Nội dung chậm (thiền, triết lý): `rate` "-3%", `pause` 0.9.
- `--music none|auto|<file>`, `--no-sfx`, `--images` (tự thêm ảnh AI/Pexels cho các cảnh phù hợp).
- `--quality max` (hoặc "làm kỹ", "chế độ xịn"): chế độ đạo diễn theo `references/director-mode.md`: treatment,
  storyboard, ảnh AI cho mọi cảnh bằng provider tốt nhất có key (gpt-image-1 / Gemini), giọng OpenAI/Gemini có căn từ
  bằng whisper, `theme` chỉnh màu/font, xem lại khung hình và sửa 1–2 vòng. Nói rõ chi phí trước khi dùng dịch vụ trả phí.
- Phần còn lại là đầu vào: ý tưởng ngắn, kịch bản đầy đủ, hoặc URL bài báo.

Chọn template theo nội dung nếu người dùng không chỉ định (đọc mô tả trong `vidgen templates`):
thời sự → `news/*`; nhà đất → `realestate/*`; công nghệ/AI → `tech/*`; tài chính/chứng khoán/crypto → `finance/*`;
thể thao → `sports/*`; sức khỏe/làm đẹp → `health/*`, `beauty/*`; du lịch → `travel/*`; xe → `auto/*`;
giáo dục/toán → `education/*`; giải trí/sao → `entertainment/*`; triết lý/chữa lành/kể chuyện → `cinematic/*`, `mindful/*`,
`podcast/*`; giải thích khái niệm → `whiteboard/*`; so sánh A/B → `compare/*`; địa chính trị/lịch sử → `geo/*`.

## 2. Lấy nội dung

- **URL**: dùng WebFetch để lấy bài. Chỉ dùng số liệu, tên, ngày có trong bài. Ghi nguồn vào `brand.source`
  và `image.credit` ("Ảnh: VnExpress"). URL ảnh trong bài → `image.url`.
- **Ý tưởng**: tự nghiên cứu ngắn nếu cần; không bịa số liệu cụ thể, hoặc nói rõ là ước lượng.
- **Kịch bản sẵn**: giữ nguyên ý, chỉ chia cảnh và chỉnh cho hợp văn nói.

## 3. Viết kịch bản

Theo `references/writing-script.md`: **4–7 cảnh, mỗi cảnh là một "trang" 2–3 câu (20–45 từ, 8–18 giây)**, 45–90 giây,
hook 3 giây đầu, outro có CTA. Template hiện dần tiêu đề → lede → ảnh/thẻ theo từng câu, nên cảnh 1 câu sẽ nghèo hình.
Chọn **kind** phù hợp cho từng ý: số liệu → `stat`/`chart`/`cards`; liệt kê → `points`/`checklist`/`steps`;
A với B → `compare`; mốc thời gian → `timeline`; thông số → `specs`/`table`; tỉ số → `score`; địa lý → `map`;
công thức → `formula`; xếp hạng → `ranking`; nhiều ảnh → `gallery`; nhân vật → `profile`; cảnh báo → `alert`; trang web → `website`.
Chỉ dùng kind mà template khai báo (xem `kinds` trong `vidgen templates`); kind khác vẫn chạy nhưng bố cục mặc định.

## 4. Media

- Có ảnh trong bài → `image.url` + credit. Có `PEXELS_API_KEY` → `image.query` (tiếng Anh, cụ thể) hoặc `video_query`.
- Không có key → `image.prompt` (ảnh AI miễn phí, prompt tiếng Anh, thêm `style` như "editorial photo", "watercolor", "line art on white").
  Chỉ dùng cho cảnh cần ảnh (hook, image, profile, specs, gallery); mỗi ảnh mất ~5–15 giây.
- Template cinematic/mindful/podcast dùng ảnh/video nền toàn khung.
- `whiteboard/*`: mỗi cảnh nên có `image.prompt` tranh phác chì (đặt `images.style` = "pencil sketch line art, cream paper, soft shading, no text"),
  template hiện tranh bằng hiệu ứng vẽ/wipe như video Trạm AI; không có ảnh thì dùng icon qua `icon`.
- Chuẩn hình ảnh khi tự thiết kế (creative) hoặc viết template: `references/design-quality.md`.

## 5. Ghi project.json và build

`projects/<slug>/project.json` theo `references/project-schema.md` (ví dụ mọi kind: `projects/showcase-kinds/project.json`).
```
PY -m vidgen build projects/<slug>/project.json            # bản đầy đủ 1080x1920 30fps
PY -m vidgen build projects/<slug>/project.json --preview  # nhanh: nửa độ phân giải, 12 fps
PY -m vidgen compose projects/<slug>/project.json          # chỉ tạo HTML cảnh để soi bằng snap
PY -m vidgen snap work/<slug>/scenes/<id>.html --t 2.5     # chụp 1 khung hình, mở PNG bằng Read
PY -m vidgen batch                                         # dựng tất cả projects/*
```
Thời gian: 1–2 phút cho video 60 giây. Lần chạy lại chỉ render cảnh thay đổi.

## 6. Kiểm tra và sửa

- Lỗi `LỖI: scenes[2]: ...` → sửa đúng trường được nêu. Kind sai → xem bảng kind.
- Cảnh quá dài (> 15 giây voice) → tách; quá ngắn (< 2 giây) → gộp. Tiêu đề tràn → rút ngắn.
- Warning thiếu `PEXELS_API_KEY`: chuyển sang `prompt` hoặc bỏ ảnh; nói cho người dùng biết cách thêm key (miễn phí, pexels.com/api).
- Warning không có nhạc: `PY -m vidgen music` hoặc `music add <mp3> --mood x`, hoặc `music.file = "none"`.
- Voice lỗi mạng: tự thử lại 8 lần; nếu vẫn lỗi, chạy lại build (đã cache).
- Muốn nhìn trước: `snap` vài cảnh và mở PNG; chỉnh `title`/`points` nếu chữ tràn.
- Có `GEMINI_API_KEY`: `PY -m vidgen judge output/<slug>.preview.mp4` để Gemini nghe/xem và chấm (giọng, phát âm, nhạc, chữ tràn, phụ đề);
  sửa theo 3 việc nó nêu rồi build lại. So với mẫu chuẩn: `judge <file> --ref <file chuẩn>`. Video > 19 MB thì dùng bản preview.

## 7. Báo cáo

Đường dẫn `output/<slug>.mp4`, `.srt`, thời lượng, số cảnh, template, giọng, các warning và gợi ý chỉnh
(đổi giọng, đổi template, thêm ảnh/nhạc). Không mô tả lại từng bước kỹ thuật.

## Lệnh nâng cao

- `PY -m vidgen voices` — giọng và provider (edge miễn phí; gemini/openai cần key, đặt `voice.provider`, `voice.style`).
- `PY -m vidgen new-template <nhóm/tên> --from <template>` rồi sửa CSS/JS theo `references/template-authoring.md`
  → dùng khi người dùng muốn **template theo phong cách riêng** (màu thương hiệu, font, bố cục). Kiểm tra bằng
  `compose projects/showcase-kinds/project.json` (đổi `template`) + `snap`.
- `PY -m vidgen shot <url>` — thử chụp website; `music list|add`; `doctor`.

## Chế độ đạo diễn (model mạnh + key)

Xem `references/director-mode.md`. Tóm tắt: treatment → storyboard → `images.style` chung + `image.prompt` mọi cảnh →
`voice.provider` theo key → `theme` → build preview → snap kiểm tra → sửa → build cuối.

## Chế độ creative (AI tự sáng tạo)

Khi `template = "creative"`: với mỗi cảnh viết `projects/<slug>/custom/<id>.html` theo `references/creative-contract.md`
(có `<!--VIDGEN_HEAD-->`, animation bằng CSS keyframes, kích thước `rem`; dùng được mọi helper `VG.*`: icon, draw, chart, map, amp).
