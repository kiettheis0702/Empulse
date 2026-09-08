---
name: gen-video
description: Biến ý tưởng, kịch bản hoặc link bài báo thành video MP4 hoàn chỉnh (giọng đọc tiếng Việt, phụ đề karaoke, motion graphics HTML theo kho template đa lĩnh vực, ảnh/video nền tự động, nhạc nền, SFX) render ngay trên máy. Dùng khi người dùng gõ /gen-video hoặc yêu cầu "tạo video", "làm video từ bài viết", "video TikTok/Shorts từ kịch bản", "video có giọng đọc", "tạo template video".
---

# gen-video — từ ý tưởng đến MP4

Bạn làm phần sáng tạo: kịch bản, chia cảnh, chọn template và loại cảnh, từ khóa ảnh.
Code Python `vidgen` làm phần kỹ thuật một cách xác định: giọng đọc + mốc thời gian từ engine hoặc mốc ước lượng,
phụ đề, dựng HTML, render bằng Chrome, trộn âm, xuất MP4. Bản cơ bản dùng Edge và nền đồ hoạ không cần API trả phí.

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
- `--aspect 9:16|16:9|1:1`, `--voice auto` (mặc định: Gemini Aoede khi có GEMINI_API_KEY, không thì Edge HoaiMy),
  `--voice gemini:Charon` (nam), `--voice namminh|hoaimy` (Edge), `--voice fpt:banmai`, `--voice openai:nova`.
  `rate`/`pitch` dùng với Edge; OpenAI đổi `rate` thành `speed`, FPT đổi `rate` thành mức tốc độ −3…3;
  Gemini bỏ qua cả hai, OpenAI/FPT bỏ qua `pitch`. Với Gemini, dùng `style` và cách viết câu để đổi nhịp.
  Mặc định đọc liền mạch cả kịch bản rồi cắt theo cảnh (`voice.continuous`), nén khoảng nghỉ dài về `voice.pause` = 0,7 s;
  đừng tắt trừ khi người dùng yêu cầu. Nội dung chậm: thử `pause` 0.9 và `style` kể chậm cho Gemini, hoặc `rate` "-3%" cho Edge.
- `--music none|auto|<file>`, `--no-sfx`, `--images` (tự thêm ảnh AI/Pexels cho các cảnh phù hợp).
- `--quality max` (hoặc "làm kỹ", "chế độ xịn"): chế độ đạo diễn theo `references/director-mode.md`: treatment,
  storyboard, ảnh AI cho mọi cảnh bằng provider có key (gpt-image-1 / Gemini), giọng OpenAI/Gemini; căn từ bằng Whisper
  khi có OPENAI_API_KEY, nếu không thì ước lượng theo khoảng lặng. `theme` chỉnh màu/font, xem lại khung hình và sửa 1–2 vòng.
  Kiểm tra giá/hạn mức hiện hành và nói rõ chi phí trước khi dùng dịch vụ trả phí; không hứa số video miễn phí mỗi ngày.
- Phần còn lại là đầu vào: ý tưởng ngắn, kịch bản đầy đủ, hoặc URL bài báo.

Chọn template theo nội dung nếu người dùng không chỉ định (đọc mô tả trong `vidgen templates`):
thời sự → `news/*`; nhà đất → `realestate/*`; công nghệ/AI → `tech/*`; tài chính/chứng khoán/crypto → `finance/*`;
thể thao → `sports/*`; sức khỏe/làm đẹp → `health/*`, `beauty/*`; du lịch → `travel/*`; xe → `auto/*`;
giáo dục/toán → `education/*`; giải trí/sao → `entertainment/*`; triết lý/chữa lành/kể chuyện → `cinematic/*`, `mindful/*`,
`podcast/*`; giải thích khái niệm → `whiteboard/*`; so sánh A/B → `compare/*`; địa chính trị/lịch sử → `geo/*`.
`compare/*` là sân khấu VS kiểu Trạm AI: khai báo `stage.left/right` (tên phải xuất hiện trong lời đọc) và tuỳ chọn `mascot`
(PNG có alpha, hoặc `prompt` khi có `OPENAI_API_KEY`); kind riêng `compare`, `cards`, `stat`, `table`, `steps`, `points`, `quote`, `outro` — xem `references/project-schema.md`.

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
- Không có key: có thể thử `image.prompt` qua provider `free`/Pollinations, với prompt tiếng Anh và `style` phù hợp.
  Endpoint có thể không phục vụ hoặc giới hạn lượt gọi; kiểm tra warning và ảnh thực tế sau build. Nếu không lấy được ảnh,
  dùng ảnh local/công cụ sinh ảnh được cấp quyền hoặc nền đồ hoạ và báo rõ fallback. Thời gian phụ thuộc provider.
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
Thời gian phụ thuộc máy, encoder, FPS, độ phức tạp cảnh, provider và cache; không hứa số phút cố định cho video 60 giây.
Lần chạy lại tái dùng cảnh khi HTML, tham số render và nội dung file local được tham chiếu đều giữ nguyên.

## 6. Kiểm tra và sửa

- Lỗi `LỖI: scenes[2]: ...` → sửa đúng trường được nêu. Kind sai → xem bảng kind.
- Cảnh quá dài (> 15 giây voice) → tách; quá ngắn (< 2 giây) → gộp. Tiêu đề tràn → rút ngắn.
- Warning thiếu `PEXELS_API_KEY`: chuyển sang `prompt` hoặc bỏ ảnh; nói cho người dùng biết cách thêm key (miễn phí, pexels.com/api).
- Warning không có nhạc: `PY -m vidgen music` hoặc `music add <mp3> --mood x`, hoặc `music.file = "none"`.
- Voice lỗi mạng: Edge thử tối đa 8 lần; Gemini/OpenAI tối đa 4 lần cho lỗi tạm thời, chờ 1/2/4 giây hoặc chỉ dẫn Retry-After/RetryInfo (tối đa 30 giây mỗi lần).
  Không thử lại lỗi xác thực/quota ngày; Gemini có thể chuyển model mặc định khi 404/429, sau đó build có thể chuyển sang Edge.
- Đổi `pause` hoặc chia lại cảnh sẽ tạo lại audio hậu xử lý từ raw cache. Không xoá raw voice chỉ để cập nhật căn lời.
- Kiểm tra `work/<slug>/build.json`: `voice_requested` là cấu hình yêu cầu; `scenes[].tts` ghi giọng thực tế và cách căn lời.
  `alignment=engine|whisper` có nguồn mốc từ; `pause_estimate|proportional_estimate` là ước lượng, vẫn có thể lệch hơn một giây.
  `model=null` ở cache cũ nghĩa là chưa biết model; không tự nhận bản render đã dùng Gemini 3.1 từ cấu hình yêu cầu.
- Muốn nhìn trước: `snap` vài cảnh và mở PNG; chỉnh `title`/`points` nếu chữ tràn.
- Có `GEMINI_API_KEY`: `PY -m vidgen judge output/<slug>.preview.mp4` để Gemini nghe/xem và chấm (giọng, phát âm, nhạc, chữ tràn, phụ đề);
  sửa theo 3 việc nó nêu rồi build lại. So với mẫu chuẩn: `judge <file> --ref <file chuẩn>`. Video > 19 MB thì dùng bản preview.
- Với `--quality max`, kiểm tra audio xuất thực tế: giải mã, mức âm lượng và nghe lời đọc riêng; xem/nghe chỗ chuyển cảnh, tên riêng và số.
  Judge video có thể bị chữ trên màn hình ảnh hưởng. Gemini `pause_estimate` không phải word-time ground truth; văn bản SRT khớp kịch bản
  không chứng minh voice đọc đủ mọi từ hoặc mốc karaoke chính xác. Ghi rõ giới hạn nếu chưa nghe kiểm tra được.
- Chấm PHẦN HÌNH của template so với video Trạm AI cùng nhóm: `PY -m vidgen bench --templates news/light,tech/dark [--preview]`
  → `output/bench/<template>.md` (dòng đầu `SCORE: x/10`, 3 điểm tốt, 5 khác biệt kèm số đo). Mục tiêu ≥ 8/10; chuẩn thiết kế ở `references/design-quality.md`.

## 7. Báo cáo

Đường dẫn `output/<slug>.mp4`, `.srt`, thời lượng, số cảnh, template, giọng, các warning và gợi ý chỉnh
(đổi giọng, đổi template, thêm ảnh/nhạc). Không mô tả lại từng bước kỹ thuật.
Lấy giọng đã dùng từ `build.json`; không khẳng định Aoede/Charon là cùng giọng hoặc đã xác minh giống 99% với video Trạm AI.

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
