---
name: gen-video
description: Biến ý tưởng, kịch bản, link bài báo hoặc video quay thô thành video MP4 hoàn chỉnh (giọng đọc tiếng Việt, phụ đề karaoke/kinetic, motion graphics HTML tốc độ cao, tích hợp AI video Higgsfield/fal.ai, tự động cắt khoảng lặng/punch-in và giải phẫu nhịp dựng TikTok) render ngay trên máy. Dùng khi người dùng gõ /gen-video, /edit-video, /dissect-video hoặc yêu cầu "tạo video", "edit video", "làm video theo mẫu", "video TikTok/Shorts", "Higgsfield".
---

# gen-video — từ nội dung bất kỳ đến MP4 hoàn chỉnh

Bạn là **Creative Director & Motion Designer**: người dùng đưa nội dung (ý tưởng, kịch bản, bài viết, câu chuyện, sản phẩm ở bất kỳ chủ đề nào), bạn **tự do thiết kế ngôn ngữ hình ảnh, phối chất liệu và nhịp chuyển động tối ưu nhất cho nội dung đó** — **không gò bó vào bất kỳ template cố định hay dạng đồ thị hẹp nào trừ khi người dùng yêu cầu rõ**.
Code Python `vidgen` xử lý phần kỹ thuật xác định: giọng đọc + mốc từ, phụ đề karaoke, dựng HTML/3D/Canvas/SVG, kiểm lỗi đè chữ (`vidgen qa`), render bằng Chrome, trộn âm + SFX foley và xuất MP4. Bản cơ bản chạy hoàn toàn miễn phí bằng Edge TTS.

## Chế độ Mặc định: Bespoke AI Film Studio (`template: "bespoke"` — Visual-First, Cấm Tràn Chữ)

Khi người dùng đưa nội dung cần tạo video mà **không chỉ định `--template <tên>`** (và không yêu cầu riêng bộ nhận diện cố định Empire `empire/vi-sao`), **mặc định dùng `template: "bespoke"` + viết `projects/<slug>/film.js`** theo [`references/bespoke-director-guide.md`](references/bespoke-director-guide.md):
1. **Quy luật Sống còn ("Show, Never Write Paragraphs")**:
   - **≥ 75% sân khấu phải là vật thể có khối 3D-shaded, cảnh vật minh họa động, bản đồ/mô phỏng hoặc ảnh/video thực tế** trên sân khấu tối có chiều sâu (`theme: 'midnight-stage'` + đèn `BF.fx.spotlight` + hạt vật lý `BF.fx.particles`).
   - **Khóa trần chữ nghiêm ngặt**: Mỗi khung hình chỉ gồm **1 tiêu đề ngắn (≤ 7 từ)** + **nhãn gắn lên vật thể (1–3 từ)** + **1 `punchPill` chốt ý (≤ 6 từ)**. **CẤM viết đoạn văn, thẻ báo nhiều câu hay tường tin nhắn dài lặp lại lời đọc** (`vidgen qa` sẽ tự động đánh trượt `long_text_block` > 11 từ hoặc `text_density_high` > 24 từ!).
   - **Nhịp Micro-Beat 2.0–2.5 giây**: Một cảnh 8–12 giây phải có **2–3 lần biến đổi thị giác rõ rệt** (vật thể tác động đổi trạng thái vật lý, hạt bắn/tắt, đèn spotlight chuyển tiêu điểm, camera 3D zoom cận cảnh) — không bao giờ để 1 khung hình đứng yên quá 3 giây.
2. **Viết `project.json` (`"template": "bespoke"`)**: Trường `kind` đặt tự do theo hành động thị giác của từng cảnh; gắn `sfx_cues` (`impact`, `click`, `pop`, `ding`, `swish`, `shutter`, `key`, `paper`, `riser`) khớp mốc từ `at` hoặc `t`. Khởi tạo nhanh bằng `PY -m vidgen scaffold <slug> --title "..."`.
3. **Viết `projects/<slug>/film.js` (`BF.film({ theme, build, frame })`)**: Phối hợp `BF.svgStage` (vật liệu 3D-shaded `#bf-sh-gold/crimson/cyan/emerald/metal`), `BF.actors.*` (`heroMedia`, `mindHead`, `clock3D`, `ringGauge`, `pillarPair`, `orb3D`, `penPad`) hoặc tự dựng vật thể SVG/Canvas riêng cho chủ đề + `VG.map` / `MK.*`, điều khiển theo thời gian toàn cục `T` và `BF.cueT(sceneId, 'cụm từ')`.
4. **Kiểm định tự động & xuất bản**:
   `PY -m vidgen compose projects/<slug>/project.json` → `PY -m vidgen qa projects/<slug>/project.json --widths 320,360,736` (phải `QA OK` cả va chạm lẫn mật độ chữ, mở `work/<slug>/qa/qa-sheet.jpg` kiểm bằng mắt) → `PY -m vidgen build projects/<slug>/project.json` → `PY tools/mp4_sheet.py output/<slug>.mp4`.

## Video giáo dục Empire (khi làm riêng cho kênh Empire)

Khi làm video cho Empire hoặc tiếp tục dòng video giáo dục của dự án này, đọc
[`references/empire-edu.md`](references/empire-edu.md), rồi [`empire-brand.md`](references/empire-brand.md),
[`empire-visual.md`](references/empire-visual.md), [`empire-content.md`](references/empire-content.md).
Quy trình một video Empire:
1. Chọn đề tài + nguồn theo `empire-content.md`; viết `projects/<slug>/STORYBOARD.txt` (lời đọc → vật thể → thay đổi → kiến thức).
2. `project.json` với `template: "empire/<dạng>"` (hiện có `empire/vi-sao`), `brand.series/episode`, trường cảnh theo `empire-brand.md`, `sources`.
3. Viết `projects/<slug>/visual.js` (EK.visual) theo `empire-visual.md` và [`motion-simulation-kit.md`](references/motion-simulation-kit.md) (`K.cameraRig`, `K.axes`, `K.scaleBalance`, `K.lens`, `K.brace`, `K.gauge`, `K.flowGraph`): một vật thể xuyên suốt, trạng thái là hàm của thời gian toàn video. Có thể khởi tạo nhanh bằng `PY -m vidgen scaffold <slug> --mode empire --title "..."`.
4. `PY -m vidgen compose …` → `PY -m vidgen qa projects/<slug>/project.json --widths 320,360,736` (kiểm tự động đè chữ–chữ, chữ–hình kể cả stroke/xoay và tràn vòng tròn/nhãn) + `PY tools/empire_review.py projects/<slug>/project.json` (phải `OK`) → xem `work/<slug>/qa/qa-sheet.jpg`, sửa.
5. `PY -m vidgen build …` (từng video, RAM ≥ 8 GB) → `PY tools/mp4_sheet.py output/<slug>.mp4` → xem chuỗi khung MP4 thật.
6. Ghi `projects/<slug>/QA.txt` (nguồn, giọng thực tế, kết quả kiểm); giao bản chép vào thư mục Drive của người dùng và so hash.
Không sửa nhận diện trong từng video; thành phần dùng chung thêm vào `templates/empire/_kit/`.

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
(có `<!--VIDGEN_HEAD-->`, animation bằng CSS keyframes, kích thước `rem`; dùng được mọi helper `VG.*`: `spring`, `camera`, `spotlight`, `icon`, `draw`, `chart`, `map`, `amp`).

## Tự động Edit Video Thô & Giải phẫu Video Mẫu TikTok (Không cần CapCut)

Xem chi tiết tại [`references/auto-edit-and-dissect.md`](references/auto-edit-and-dissect.md):
- **Edit video quay sẵn / talking-head / clip AI thô**:
  `PY -m vidgen edit <video.mp4> [--plan-only | --from-plan <json>] [--srt <sub.srt> | --script <loi.txt>] [--caption-style tiktok-pop|karaoke|dan-koe|hormozi|box-pill] [--reframe cover|blur|keep]`
  Tự động cắt khoảng lặng có đệm hơi thở, punch-in che vết cắt jump-cut, chèn B-roll giữ tiếng gốc, chuẩn hóa `-16 LUFS` và đóng phụ đề động trong vùng an toàn TikTok.
- **Giải phẫu nhịp dựng video mẫu thành Beat Sheet**:
  `PY -m vidgen dissect <video.mp4>` → xuất `work/dissect-<slug>/beat-sheet.jpg`, `EDIT-ANATOMY.md` và khung `project.json` (sao chép ngữ pháp nhịp cắt/bố cục, không sao chép nội dung bản quyền).
