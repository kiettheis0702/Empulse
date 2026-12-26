---
name: gen-video
description: Biến ý tưởng, kịch bản, link bài báo hoặc video quay thô thành video MP4 hoàn chỉnh (giọng đọc tiếng Việt, phụ đề karaoke/kinetic, motion graphics HTML tốc độ cao, tích hợp AI video Higgsfield/fal.ai, tự động cắt khoảng lặng/punch-in và giải phẫu nhịp dựng TikTok) render ngay trên máy. Dùng khi người dùng gõ /gen-video, /edit-video, /dissect-video hoặc yêu cầu "tạo video", "edit video", "làm video theo mẫu", "video TikTok/Shorts", "Higgsfield".
---

# gen-video — từ nội dung bất kỳ đến MP4 hoàn chỉnh

Bạn là **Creative Director & Motion Designer**: người dùng đưa nội dung (ý tưởng, kịch bản, bài viết, câu chuyện, sản phẩm ở bất kỳ chủ đề nào), bạn **tự do thiết kế ngôn ngữ hình ảnh, phối chất liệu và nhịp chuyển động tối ưu nhất cho nội dung đó** — **không gò bó vào bất kỳ template cố định hay dạng đồ thị hẹp nào trừ khi người dùng yêu cầu rõ**.
Code Python `vidgen` xử lý phần kỹ thuật xác định: giọng đọc + mốc từ, phụ đề karaoke, dựng HTML/3D/Canvas/SVG, kiểm lỗi đè chữ (`vidgen qa`), render bằng Chrome, trộn âm + SFX foley và xuất MP4. Bản cơ bản chạy hoàn toàn miễn phí bằng Edge TTS.

Khi làm video dạy bấm máy Casio, dùng thêm [casio-video](../casio-video/SKILL.md). Lệnh `vidgen scaffold <slug> --mode casio` tạo bài fx-580VN X có phím sáng và hai màn hình đồng bộ theo lời giảng.

## Chế độ Mặc định: Bộ Lõi Đạo diễn Mở (`template: "bespoke"` — Mọi Thể loại & Mọi Phong cách)

Khi người dùng đưa nội dung cần tạo video mà **không chỉ định `--template <tên>`**, **mặc định luôn dùng bộ lõi `template: "bespoke"` + viết `projects/<slug>/film.js`** theo [`references/bespoke-director-guide.md`](references/bespoke-director-guide.md). **Tuyệt đối không dùng lặp một style duy nhất cho mọi video và không lấy các bản duyệt dự án cũ làm khuôn mẫu mặc định:**

1. **Cách quyết định Phong cách Mỹ thuật (`Style Direction`)**:
   - **Khi người dùng chỉ đưa nội dung (không nói gì về style)**: Tự phân tích thể loại, cảm xúc và đối tượng xem để thiết kế phong cách riêng cho video đó — ví dụ: sáng tối giản (`apple-clean` / `swiss-grid`) cho sản phẩm, công nghệ, sức khỏe; điện ảnh ấm (`warm-cinema` + ảnh/B-roll thực tế `backdropMedia` + `bokeh`) cho kể chuyện, du lịch, ẩm thực, chữa lành; giấy báo tư liệu (`editorial-paper` + bản đồ `VG.map` / biểu đồ) cho lịch sử, kinh tế, thời sự; tươi sáng gần gũi (`pastel-play` / `zine-collage`) cho mẹo đời sống, văn hóa; sân khấu tối tương phản cao (`midnight-stage` / `dark-glass`) cho khoa học, tâm lý, xác suất; hoặc truyền object bảng màu + CSS tùy biến `theme: { bg, ink, accent, fontHead, customCss }` + `BF.shader(...)` riêng hoàn toàn!
   - **Khi người dùng đưa style mong muốn (mô tả bằng lời, gửi ảnh mẫu hoặc video mẫu)**:
     - Khi người dùng chỉ định **Kurzgesagt / In a Nutshell**, đọc [hướng dẫn diễn hoạt và kiểm từng khung](references/kurzgesagt-motion.md) và `research/kurzgesagt/README.md` từ gốc repo. Chọn đoạn chính chủ cùng khổ và cơ chế. Thử cảnh khó có tương tác, kiểm `vidgen qa … --every-frame --widths 320,360,736` và xem MP4 trước khi nhân rộng. Không mặc định dùng mẫu Mai hoặc một bảng màu chung.
     - Có **video mẫu**: chạy `PY -m vidgen dissect <video.mp4>` để rút bảng màu hex, nhịp cắt cảnh và xem `beat-sheet.jpg` bằng Vision, rồi tái hiện đúng bảng màu, tỷ lệ hình–chữ và kiểu chuyển cảnh vào `film.js`.
     - Có **ảnh mẫu / link / mô tả lời**: phân tích màu chủ đạo, độ sáng nền, kiểu chữ (`sans` / `serif` / `hand` / `mono`), chất liệu và nhịp chuyển động để cấu hình trực tiếp vào `BF.film({ theme: { ... } })`.
2. **Nguyên lý Giữ chân Thị giác Phổ quát (Áp dụng cho MỌI style)**:
   - **Hình ảnh / Vật thể / Cảnh quay chiếm ≥ 75% sân khấu**: Trình diễn ý tưởng bằng vật thể động (SVG/Canvas tự vẽ cho chủ đề đó, `BF.actors.*`, `MK.*`, bản đồ `VG.map`, hoặc ảnh/video B-roll thực tế `backdropMedia` / `heroMedia`), **cấm nhồi đoạn văn dài cạnh tranh với phụ đề** (`vidgen qa` tự động chặn khối > 11 từ hoặc tổng sân khấu > 24 từ; nếu người dùng chủ đích yêu cầu dạng bảng biểu/văn bản dày mới bật `--allow-dense-text`).
   - **Nhịp Micro-Beat 2.0–2.5 giây & Frame `0.00s` rõ ngay**: Mỗi cảnh 8–12 giây có 2–3 pha biến đổi thị giác / góc máy rõ rệt; khung `0.00s` hiện rõ chủ thể ngay lập tức.
3. **Thực thi & Kiểm định tự động**:
   - Khởi tạo nhanh `PY -m vidgen scaffold <slug> --title "..."` hoặc tạo trực tiếp `projects/<slug>/project.json` (`"template": "bespoke"`, `kind` tự do) + `projects/<slug>/film.js`.
   - `PY -m vidgen compose projects/<slug>/project.json` → `PY -m vidgen qa projects/<slug>/project.json --widths 320,360,736` (phải `QA OK`, xem `work/<slug>/qa/qa-sheet.jpg`) → `PY -m vidgen build projects/<slug>/project.json` → `PY tools/mp4_sheet.py output/<slug>.mp4`.

## Nhánh riêng kênh Empire (CHỈ dùng khi người dùng nêu rõ làm cho Empire)

**Mặc định từ 19/12/2026: mỗi video Empire tự thiết kế mới từ đầu.** Người dùng đã nhiều lần chê video Empire
"giống template", "mở chat nào cũng ra một kiểu này, đặc biệt là thanh nửa phần trên kèm màu". Vì vậy:
- Dùng `template: "creative"` (HTML riêng từng cảnh) hoặc `bespoke`. **Không** dùng `templates/empire/*`, `_kit`,
  `--mode empire`, không chép CSS/JS/bố cục từ `projects/empire-*` cũ, trừ khi người dùng gọi tên template đó.
  Pipeline (giọng, render, qa, mp4_sheet) vẫn dùng bình thường.
- Nhận diện chỉ cần logo/vương miện gốc `assets/brand/empire/logo-original.png` (không vẽ lại), đặt ở **một khoảnh khắc
  có chủ đích** (con dấu, cảnh kết, vật thể trong cảnh) và đủ to để thấy. "Nhớ có logo Empire" **không** có nghĩa là thanh header cố định.
- Các dấu hiệu "template Empire" đã bị chê, **không dùng mặc định**:
  - thanh trên cùng cố định gồm logo + pill/nhãn ("TUYỂN SINH 2027", series) + thanh tiến độ;
  - nền navy / xanh đêm kẻ lưới + một màu nhấn vàng-cam Empire (vàng chỉ cần có trong logo; bảng màu chọn theo chủ đề);
  - mọi cảnh cùng khuôn slide "nhãn nhỏ → tiêu đề 2 dòng to → khối thẻ bên dưới";
  - watermark vương miện nền, badge series góc trái, thanh tiến độ có vương miện chạy.
- Trước khi dựng: đọc [`docs/EMPIRE-STYLE-LOG.md`](../../docs/EMPIRE-STYLE-LOG.md) (đường dẫn từ gốc repo), chọn bảng màu và
  định dạng (một cú máy liền mạch, tin nhắn, bàn học nhìn từ trên, báo giấy, bản đồ, mô phỏng, quiz…) **khác** các video gần nhất.
  Khi người dùng chưa chỉ định, đưa 2–3 hướng hình khác hẳn nhau để chọn. Ghi "thẻ phong cách" (bảng màu, font, định dạng,
  chỗ đặt logo) vào `projects/<slug>/PLAN.md` và thêm một dòng vào log khi giao.
- Nội dung vẫn theo [`empire-content.md`](references/empire-content.md) (đề tài, nguồn, kịch bản); vùng an toàn TikTok vẫn giữ.

**Template cũ (chỉ khi người dùng gọi tên `empire/vi-sao` / kit Empire):** đọc [`empire-edu.md`](references/empire-edu.md),
[`empire-brand.md`](references/empire-brand.md), [`empire-visual.md`](references/empire-visual.md):
1. STORYBOARD.txt → 2. `project.json` với `template: "empire/<dạng>"`, `brand.series/episode` → 3. `projects/<slug>/visual.js`
theo `empire-visual.md` + [`motion-simulation-kit.md`](references/motion-simulation-kit.md) → 4. compose, `vidgen qa`, `tools/empire_review.py`
→ 5. build, `tools/mp4_sheet.py` → 6. `QA.txt`, giao Drive và so hash.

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
  `--voice studio:empire-nam` / `voice.provider = "studio"` (**ViVoice Studio 48 kHz Offline** trên `D:\AI\VoiceStudio` — kho 55 hồ sơ hoặc clone thẳng từ file `.mp4`/`.wav`; đặt `style = "tiktok-viral"`, `rate = "+15%"` để đọc nhanh kiểu TikTok giữ cao độ kèm mốc từ Whisper — xem `docs/VOICE-STUDIO-HUONG-DAN.md`. **Quyền dùng giọng:** video xuất bản chỉ dùng giọng có `rights_confirmed`; `ngoc-huyen-*`/`vbee-*` (demo Vbee), preset VieNeu chưa xác nhận quyền người đọc và `hf-*` chỉ để thử nội bộ. Người dùng chỉ định giọng có `license_warning` thì vẫn làm nhưng nêu cảnh báo và gắn nhãn bản nháp — xem AGENTS.md mục Voice),
  `--voice gemini:Charon` (nam), `--voice namminh|hoaimy` (Edge), `--voice fpt:banmai`, `--voice openai:nova`.
  `rate`/`pitch` dùng với Edge; `studio` đổi `rate` thành `tempo` giữ nguyên cao độ; OpenAI đổi `rate` thành `speed`, FPT đổi `rate` thành mức tốc độ −3…3;
  Gemini bỏ qua cả hai, OpenAI/FPT/`studio` bỏ qua `pitch`. Với Gemini, dùng `style` và cách viết câu để đổi nhịp.
  Mặc định đọc liền mạch cả kịch bản rồi cắt theo cảnh (`voice.continuous`), nén khoảng nghỉ dài về `voice.pause` = 0,7 s;
  đừng tắt trừ khi người dùng yêu cầu. Nội dung chậm: thử `pause` 0.9 và `style` kể chậm cho Gemini, hoặc `rate` "-3%" cho Edge.
- `--music none|auto|<file>`, `--no-sfx`, `--images` (tự thêm ảnh AI/Pexels cho các cảnh phù hợp).
- `--quality max` (hoặc "làm kỹ", "chế độ xịn"): chế độ đạo diễn theo `references/director-mode.md`: treatment,
  storyboard, ảnh AI cho mọi cảnh bằng provider có key (gpt-image-1 / Gemini), giọng OpenAI/Gemini; căn từ bằng Whisper
  khi có OPENAI_API_KEY, nếu không thì ước lượng theo khoảng lặng. `theme` chỉnh màu/font, xem lại khung hình và sửa 1–2 vòng.
  Kiểm tra giá/hạn mức hiện hành và nói rõ chi phí trước khi dùng dịch vụ trả phí; không hứa số video miễn phí mỗi ngày.
- Phần còn lại là đầu vào: ý tưởng ngắn, kịch bản đầy đủ, hoặc URL bài báo.

Khi người dùng **chỉ định rõ `--template <tên>`** hoặc muốn dùng nhanh kho 54+ template dựng sẵn theo ngành (đọc mô tả trong `vidgen templates`):
thời sự → `news/*`; nhà đất → `realestate/*`; công nghệ/AI → `tech/*`; tài chính/chứng khoán/crypto → `finance/*`;
thể thao → `sports/*`; sức khỏe/làm đẹp → `health/*`, `beauty/*`; du lịch → `travel/*`; xe → `auto/*`;
giáo dục/toán → `education/*`; giải trí/sao → `entertainment/*`; triết lý/chữa lành/kể chuyện → `cinematic/*`, `mindful/*`,
`podcast/*`; giải thích khái niệm → `whiteboard/*` hoặc **`explainer/vox-grid`** (lưới phóng sự phân tích kiểu Vox);
tư duy/kinh doanh/hệ thống tối giản → **`kinetic/dan-koe`** (chữ snap + hình học chuyển động + spotlight);
video AI điện ảnh / Motion Poster (Higgsfield, Seedance, Kling, Veo) → **`cinema/higgsfield-reel`**;
so sánh A/B → `compare/*`; địa chính trị/lịch sử → `geo/*`. (Nếu người dùng không yêu cầu template cố định, ưu tiên **`bespoke`** ở trên để tự do thiết kế theo nội dung.)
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
- Template cinematic/mindful/podcast/`cinema/higgsfield-reel` dùng ảnh/video nền toàn khung.
- **Video AI (Higgsfield AI / fal.ai — DoP, Soul Cinema, Seedance 2.0, Kling v3, Wan)**: dùng `image.video_prompt` (ưu tiên quy trình **Image-First**: chốt ảnh gốc `keyframe` rồi đưa vào Image-to-Video kèm `camera`, `optics`, `katana_preset`). Chi tiết tại [`references/higgsfield-and-ai-video.md`](references/higgsfield-and-ai-video.md) và skill `higgsfield`. **Bắt buộc** chạy `PY -m vidgen plan` và được người dùng duyệt chi phí trước khi gọi API trả phí.
- `whiteboard/*`: mỗi cảnh nên có `image.prompt` tranh phác chì (đặt `images.style` = "pencil sketch line art, cream paper, soft shading, no text"),
  template hiện tranh bằng hiệu ứng vẽ/wipe như video Trạm AI; không có ảnh thì dùng icon qua `icon`.
- Chuẩn hình ảnh khi tự thiết kế (creative) hoặc viết template: `references/design-quality.md`.

## 5. Ghi project.json và build

Nếu người dùng yêu cầu Remotion: đọc `docs/REMOTION.md` tại repo root, đặt
`renderer = "remotion"`, `template = "empire/remotion"`. Chạy `npm ci --prefix remotion`
nếu chưa cài. Backend này dùng React/SVG theo frame; giọng, timeline và âm thanh
vẫn do Python tạo. Ba visual dựng riêng nằm trong `remotion/src/Visuals.tsx`;
không đổi chủ đề chỉ bằng lời đọc rồi giữ nguyên hình/số liệu cũ.
`compose` xuất `work/<slug>/remotion/props.json`; chụp bằng `remotion/render.mjs still`.
Preview Remotion giảm nửa độ phân giải nhưng giữ FPS. Chạy từng video một.
Mẫu `projects/empire-buoyancy-continuous/project.json` dùng `visual = "buoyancy-film"`
để giữ một vật thể xuyên suốt sáu đoạn lời đọc; `motionCues` phải khớp cụm từ trong
narration. Đọc giới hạn và cách preview có giọng trong `docs/REMOTION.md`.
Các component dùng chung ở `Brand.tsx`, `motion-kit.ts`; không bê nguyên hình tàu
sang chủ đề khác. So sánh chất lượng hình hoặc thời gian chỉnh sửa có đối chứng,
không mặc định đổi renderer sẽ làm video tốt hơn.

`projects/<slug>/project.json` theo `references/project-schema.md` (ví dụ mọi kind: `projects/showcase-kinds/project.json`).
```
PY -m vidgen scaffold <slug> [--mode bespoke|empire|simulation|kinetic|vox|cinema] --title "..."  # tạo khung project (mặc định: bespoke)
PY -m vidgen plan projects/<slug>/project.json             # kiểm tra trước cache & lượt gọi API trả phí (không gọi mạng)
PY -m vidgen compose projects/<slug>/project.json          # chỉ tạo HTML cảnh để soi bằng qa / snap
PY -m vidgen qa projects/<slug>/project.json --widths 320,360,736  # kiểm đè chữ-chữ, chữ-hình (stroke/xoay) & safe zone
PY -m vidgen build projects/<slug>/project.json            # bản đầy đủ 1080x1920 30fps
PY -m vidgen build projects/<slug>/project.json --preview  # nhanh: nửa độ phân giải, 12 fps
PY -m vidgen build projects/<slug>/project.json --scene hook --preview  # dựng thử riêng 1 cảnh đang chỉnh
PY -m vidgen hooks projects/<slug>/project.json            # dựng loạt biến thể mở đầu A/B (hook_variants)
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
- `qa` in `WARN read_too_short` (chữ biến mất trước khi kịp đọc: ký tự ÷ 15 + 0,5 giây): giữ chữ lâu hơn hoặc bớt chữ;
  chữ cố ý lướt qua thì gắn `data-qa-pass`. Chi tiết: `references/lemo-library.md` §3.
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
- `PY -m vidgen lemo styles|instruments|fetch|score` — thư viện ngoài Lemo-Opuscar (`D:\AI\lemo-opuscar`): **nhạc nền gốc bằng nhạc cụ thật**
  soạn theo đúng mốc cảnh (`score.json` → `music.wav`, có đàn tranh, marimba, bộ gõ…) và 99 phong cách để tham khảo khi dựng
  (bài giảng/tổng ôn Vật lý: `sketchnote`, `marker-paper`, `oscilloscope-math`…). Đọc [`references/lemo-library.md`](references/lemo-library.md)
  trước khi dùng — có luật bản quyền: chỉ đọc `STYLE.md` lúc dựng, không chép vào repo.

## Chế độ đạo diễn (model mạnh + key)

Xem `references/director-mode.md`. Tóm tắt: treatment → storyboard → `images.style` chung + `image.prompt` mọi cảnh →
`voice.provider` theo key → `theme` → build preview → snap kiểm tra → sửa → build cuối.

## Chế độ creative (AI tự sáng tạo)

Khi `template = "creative"`: với mỗi cảnh viết `projects/<slug>/custom/<id>.html` theo `references/creative-contract.md`
(có `<!--VIDGEN_HEAD-->`, animation bằng CSS keyframes, kích thước `rem`; dùng được mọi helper `VG.*`: `spring`, `camera`, `spotlight`, `icon`, `draw`, `chart`, `map`, `amp`).

## Tự động Edit Video Thô & Giải phẫu Video Mẫu TikTok (Không cần CapCut)

Xem chi tiết tại [`references/auto-edit-and-dissect.md`](references/auto-edit-and-dissect.md):
- **Edit video quay sẵn / talking-head / clip AI thô**:
  `PY -m vidgen edit <video.mp4> [--plan-only | --from-plan <json>] [--srt <sub.srt> | --script <loi.txt>] [--caption-style tiktok-pop|karaoke|dan-koe|hormozi|box-pill] [--reframe cover|blur|keep]`
  Tự động cắt khoảng lặng có đệm hơi thở, punch-in che vết cắt jump-cut, chèn B-roll giữ tiếng gốc, chuẩn hóa `-16 LUFS` và đóng phụ đề động trong vùng an toàn TikTok.
- **Giải phẫu nhịp dựng video mẫu thành Beat Sheet**:
  `PY -m vidgen dissect <video.mp4>` → xuất `work/dissect-<slug>/beat-sheet.jpg`, `EDIT-ANATOMY.md` và khung `project.json` (sao chép ngữ pháp nhịp cắt/bố cục, không sao chép nội dung bản quyền).
- **Soát trước khi sinh giọng ViVoice.** Chạy `.\voice_studio\vs.ps1 lint-script "<tên giọng>" <project.json hoặc file.txt>`. Kiểm tra `bank audit` và `card.json`, nghe đúng mẫu ở [kho giọng](http://127.0.0.1:8010/bank). Từ điển kênh → giọng chính → dự án. Không tự ghi phán quyết đạt. `bench` và `certify` chỉ đo và đề xuất cấu hình. Xem mục 4 trong `docs/VOICE-STUDIO-HUONG-DAN.md`.
- **Lồng tiếng khóa mốc thời gian cho video đã dựng sẵn (`ViVoice Studio Dubbing`)**:
  Khi video đã có hình cố định thời lượng (như video Remotion `mai-motion.mp4`, `mai-quiz.mp4` hoặc clip xuất sẵn có SFX), **không** ghép 1 file đọc liền mạch (sẽ trôi lệch hình). Lập file `cues.json` (`[{id, start, end, text}]` theo từng mốc hiệu ứng hình, tuân thủ cấu trúc 2 vế `[Cụm Việt >= 3 từ] <en>[Cụm Anh]</en>`; từ Anh ngắn trùng mặt chữ Việt thì bọc `<en>can</en>` nếu muốn đọc giọng Anh, hoặc viết phiên âm Việt như `tu vớp` nếu người dùng muốn — theo `AGENTS.md`), kiểm trước bằng `.\voice_studio\vs.ps1 dub <cues.json> --audit-only`, rồi chạy `.\voice_studio\vs.ps1 dub <cues.json>` (mẫu thực tế: `projects/english9-motion/mai_motion_cues.json`). Hệ thống tự cache từng câu, nén nhịp TikTok `1.15x` WSOLA, trộn ducking SFX `-14 LUFS` Stereo và xuất `.mp4` + `.srt` + `review.html`.
