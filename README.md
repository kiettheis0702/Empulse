# gen-video — từ ý tưởng đến video MP4 có giọng đọc, ngay trên máy bạn

Plugin/skill cho Claude Code (chạy được cả với Cursor, Codex, Gemini CLI): bạn đưa **ý tưởng, kịch bản
hoặc link bài báo ở bất kỳ chủ đề nào**, AI đóng vai trò **Creative Director** tự do thiết kế ngôn ngữ hình ảnh
(**Bespoke AI Film Studio** — không bị gò bó vào khuôn template trừ khi yêu cầu), phối hợp camera 3D, giao diện UI,
collage báo chí/giấy xé, chữ động kinetic, bản đồ, đồ thị/mô phỏng, giọng đọc tiếng Việt, nhạc nền và SFX foley để xuất **video dọc 9:16** hoàn chỉnh. Không cần API trả phí, không cần biết dựng video.

```
/gen-video "Vì sao chúng ta nhớ việc làm dở hơn việc đã xong? Hiệu ứng Zeigarnik"   # Mặc định Bespoke: AI tự đạo diễn từ A-Z
/gen-video --template news/light "5 thói quen buổi sáng giúp bạn tỉnh táo cả ngày"  # Hoặc chỉ định rõ 1 trong 55+ template
/gen-video --template kinetic/dan-koe "3 quy luật tư duy hệ thống cho người làm AI"
/gen-video --template explainer/vox-grid https://vnexpress.net/bai-viet-chung-khoan...
/gen-video --template cinema/higgsfield-reel "Vì sao đế giày sợi carbon giúp phá kỷ lục?"
/edit-video input/raw-talk.mp4 --caption-style tiktok-pop     # tự cắt khoảng lặng, punch-in, 9:16, burn phụ đề
/dissect-video output/reference.mp4                           # giải phẫu nhịp dựng video mẫu -> Beat Sheet
```

## Bản nâng cấp Bespoke AI Film Core & Auto-Edit 2026 (v0.4)

Xem [báo cáo nghiên cứu sâu xu hướng TikTok · HyperFrames · Jitter · Claude Skills · Higgsfield](docs/NGHIEN-CUU-AI-VIDEO-2026.md) và [danh mục skills làm video](docs/VIDEO-SKILLS.md):
- **Bespoke AI Film Studio (`template: "bespoke"` + `window.BF` — Không gò bó Template, Mở cho Mọi Chủ đề)**:
  - Đưa toàn bộ cảnh vào một không gian phim liên tục `window.__ALL_SCENES` (`T = 0 .. total`), cho phép AI viết `projects/<slug>/film.js` với `kind` beat tự do, camera phối cảnh 3D (`BF.world3D` + độ sâu trường ảnh DoF) và chuyển cảnh xuyên ranh giới (`whip`, `flash`, `shutter`, `zoom-in`, `iris`) mượt mà mà vẫn giữ render cache từng đoạn.
  - Thư viện đạo diễn đa chất liệu `templates/_shared/bespoke-engine.js` (`window.BF`): 6 theme mỹ thuật thủ tục (`dark-glass`, `editorial-paper`, `zine-collage`, `cinema-noir`, `swiss-grid`, `cyber-terminal`), bộ UI số (`browser`, `phone`, `searchBar` gõ trực tiếp, `chat` nảy spring, `codeWindow`, `newsCard` quét bút dạ quang, `metricCard`, con trỏ `cursor` click tạo sóng), bộ cắt dán (`polaroid`, `tornNote`, `sticker`), chữ động (`slam`, `maskLines`, `formatCounter`), `<canvas>` thủ tục và nối liền với `VG.map`, `VG.lineChart`, `MK.*`.
  - Kiểm định va chạm tự động (`vidgen qa --widths 320,360,736`) kiểm đè chữ–chữ, chữ–hình (kể cả độ dày nét vẽ stroke và góc xoay) và vùng an toàn TikTok trước khi render.
- **Render HTML tốc độ cao**: tua đồng bộ không trễ VSync + giao thức CDP `optimizeForSpeed` + giữ `BrowserContext` ấm xuyên các cảnh, kèm cờ `--scene <id>` để dựng thử riêng từng cảnh.
- **Tự động Edit Video Thô kiểu TikTok (`vidgen edit`)**: cắt khoảng lặng có đệm hơi thở (`silencedetect`), xuất/nhận `edit-plan.json`, tự động punch-in che jump-cut, đóng khung dọc `9:16` (`cover`/`blur`), chèn B-roll đè hình giữ tiếng gốc, chuẩn hoá `-16 LUFS` và burn 5 kiểu phụ đề động (`tiktok-pop`, `karaoke`, `dan-koe`, `hormozi`, `box-pill`).
- **Giải phẫu Nhịp dựng Video Mẫu (`vidgen dissect`)**: dò điểm cắt cảnh (`scdet`), đo cuts/phút, trích bảng màu + `beat-sheet.jpg` + `EDIT-ANATOMY.md` + khung `project.json`.
- **Tích hợp AI Video (Higgsfield AI & fal.ai) + Kiểm soát Chi phí (`vidgen plan`)**: hỗ trợ `image.video_prompt` (Image-First `keyframe` → Image-to-Video với preset Cinema Studio v4, DoP, Soul Cinema, Seedance 2.0, Kling v3, Katana VFX) và lệnh `vidgen plan` kiểm tra trước mọi lượt gọi API trả phí mà không gọi mạng.
- **Hook Variant Studio (`vidgen hooks`)**: dựng hàng loạt biến thể 3 giây mở đầu (`hook_variants`) tái sử dụng phần thân đã cache.
- **Sound Design đa lớp & Motion Primitives mới**: 7 loại micro-SFX tổng hợp (`whoosh`, `pop`, `click`, `tick`, `ding`, `riser`, `impact`), `VG.spring`, `VG.camera`, `VG.spotlight` và 3 template mới (`kinetic/dan-koe`, `explainer/vox-grid`, `cinema/higgsfield-reel`).

## Bộ video production v2

Bốn video hoàn chỉnh: khoa học với bàn tay vẽ, sân khấu so sánh SSD/HDD có mascot, bản đồ lịch sử Suez và cinematic sống chậm.
Mở [trang xem có tiếng](output/final/production-v2/index.html), hoặc tải MP4/SRT/MP3 trong [thư mục bàn giao](output/final/production-v2/README.md).
Nguồn nội dung và tài sản nằm cạnh sản phẩm; [báo cáo kiểm định](docs/PRODUCTION-STATUS.md) ghi phạm vi test và benchmark thực tế.

## Cách hoạt động

**Backend Remotion tùy chọn:** đặt `"renderer": "remotion"` và
`"template": "empire/remotion"` trong project.json. Ba project mẫu Empire có quiz
phần trăm, giải thích tàu thép nổi và so sánh khối lượng/trọng lượng.
Xem [cài đặt, chạy mẫu và giới hạn](docs/REMOTION.md).

```
ý tưởng ──> Claude viết project.json (kịch bản chia cảnh: hook, points, stat, chart, compare, map, …)
              │
              ▼
        python -m vidgen build
   1 giọng đọc  (Gemini Aoede khi có key; dự phòng Edge không key; OpenAI/FPT.AI tuỳ chọn)
   2 timeline   (độ dài cảnh, phụ đề theo mốc từ của engine hoặc mốc ước lượng, sóng âm)
   3 media      (ảnh trong bài / Pexels ảnh+video / ảnh AI miễn phí / chụp website / file local)
   4 HTML       (template + runtime: icon vẽ nét, biểu đồ, bản đồ, nhân vật, đếm số)
   5 render     (Playwright điều khiển Chrome sẵn có, tua từng frame -> ffmpeg, tự dùng GPU NVENC nếu có -> mp4)
   6 âm thanh   (voice + nhạc nền chuẩn hoá & ducking + SFX) -> output/<slug>.mp4 + .srt
```

Claude làm phần sáng tạo; code Python dựng hình và tiếng theo cùng timeline. Mốc phụ đề ước lượng vẫn cần kiểm tra khi nghe bản xuất.

## Cài đặt (Windows, macOS, Linux)

Yêu cầu: Python 3.10+, [ffmpeg](https://ffmpeg.org) trong PATH, Google Chrome hoặc Microsoft Edge.

```powershell
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt     # macOS/Linux: .venv/bin/python
.venv\Scripts\python -m vidgen setup                         # tải font (Be Vietnam Pro, Playfair, Patrick Hand, Pangolin)
.venv\Scripts\python -m vidgen music                         # (tuỳ chọn) tạo 3 nhạc nền mẫu
.venv\Scripts\python -m vidgen doctor                        # kiểm tra ffmpeg, Chrome, edge-tts, key
```

Tuỳ chọn (đặt biến môi trường):
- `PEXELS_API_KEY` (miễn phí, pexels.com/api) và/hoặc `PIXABAY_API_KEY` (miễn phí, pixabay.com/api/docs): ảnh và **video nền** tự động theo cảnh, Pixabay làm dự phòng khi Pexels không có kết quả.
- `GEMINI_API_KEY` (aistudio.google.com): giọng Gemini Aoede/Charon và chấm video (`vidgen judge`). Hạn mức, bậc miễn phí và chi phí phụ thuộc tài khoản/model; kiểm tra trước khi dùng. Pipeline có thể chuyển sang Edge khi Gemini vẫn lỗi sau thử lại.
- `FPT_API_KEY`: giọng Việt FPT.AI (Ban Mai, Lan Nhi, Minh Quang…); kiểm tra gói và hạn mức của tài khoản FPT.
- Không có key vẫn có thể dùng giọng Edge và nền đồ hoạ; ảnh từ dịch vụ ngoài phụ thuộc khả năng truy cập và hạn mức của provider.
- `OPENAI_API_KEY` (trả phí): ảnh gpt-image-1, giọng OpenAI, và tự căn phụ đề từng từ bằng whisper-1 cho giọng ngoài Edge.

**Chế độ đạo diễn** (`--quality max`, dành cho model mạnh + key): AI viết treatment, storyboard, tạo ảnh AI cho mọi cảnh theo
một phong cách nhất quán (`images.style`), chọn giọng tốt nhất có key, chỉnh màu/font template qua `theme`, tự xem lại khung hình
và sửa. Xem `skills/gen-video/references/director-mode.md`.

Giọng Aoede/Charon được chọn theo phong cách tham chiếu; chưa xác minh nhà cung cấp hoặc mức độ trùng giọng của video Trạm AI.
Sau build, `work/<slug>/build.json` ghi `voice_requested` và giọng thực tế trong `scenes[].tts`
(`provider`, `voice`, `model`, `alignment`, `cached`). `model: null` ở cache cũ nghĩa là chưa biết model đã tạo audio.
Edge trả mốc từ; các provider khác dùng Whisper khi có cấu hình, hoặc ước lượng từ khoảng lặng và dấu câu.
Xem [phép đo căn từ ngoại tuyến](docs/VOICE-ALIGNMENT-AUDIT.md) để biết cách đo và giới hạn.

**Hệ thống Clone Giọng & TTS Tiếng Việt 48 kHz Offline (`ViVoice Studio`):**
- Hỗ trợ clone 1 chạm từ bất kỳ file audio/video nào (tự tách nhạc nền bằng GPU `HDemucs`, chuẩn hóa công thức Toán/Lý `sea-g2p`, bảo vệ thẻ song ngữ `<en>...</en>` & `<math>...</math>`, chạy song song `VoxCPM2` 2B + `VieNeu-TTS v3 Turbo` kèm tự chữa lỗi phát âm bằng `Whisper-large-v3-turbo`), lưu trữ trên `D:\AI\VoiceStudio`.
- Tích hợp lệnh `.\voice_studio\vs.ps1 dub <cues.json>` để lồng tiếng khóa cứng từng mốc khung hình cho video dựng sẵn (kiểm lỗi song ngữ `--audit-only`, tăng tốc WSOLA giữ nguyên cao độ giọng, cache từng câu theo SHA-1, cân bằng Stereo Pan-Law `-14.3 LUFS` và tự động ducking SFX nền).
- Xem [Hướng dẫn toàn tập ViVoice Studio](docs/VOICE-STUDIO-HUONG-DAN.md), [Quick-start `voice_studio`](voice_studio/README.md) và [Đặc tả giao Codex train LoRA trên Google Colab](docs/CODEX-TASK-colab-train-lora-voice.md).

### Dùng với Claude Code

- Mở thư mục này trong Claude Code và gõ `/gen-video ...` (command và skill nằm trong `.claude/` và `skills/`).
- Hoặc cài như plugin: `claude --plugin-dir <đường dẫn thư mục này>`.

### Dùng với Codex CLI

- Mở thư mục này rồi chạy `codex`. Codex tự nạp skill từ `.codex/skills/gen-video/` và hướng dẫn trong `AGENTS.md`.
- Gõ `/skills` để thấy skill `gen-video`, rồi ra lệnh bình thường, ví dụ:
  `tạo video --template news/light "5 thói quen buổi sáng giúp tỉnh táo cả ngày"` hoặc nhắc rõ `dùng skill gen-video, làm video từ link ...`.
- Codex cần được phép chạy lệnh (chọn chế độ cho phép chạy shell trong thư mục dự án) vì pipeline gọi Python, Chrome và ffmpeg.

### Dùng với Cursor / Gemini CLI

Mở cùng thư mục và bảo agent: "đọc `skills/gen-video/SKILL.md` rồi làm theo để tạo video về ...". Các công cụ đọc `AGENTS.md`/`CLAUDE.md` sẽ tự thấy hướng dẫn.

### Dùng tay (không cần AI)

Viết `projects/<slug>/project.json` theo `skills/gen-video/references/project-schema.md` rồi:

```
.venv\Scripts\python -m vidgen build projects/<slug>/project.json            # bản đầy đủ
.venv\Scripts\python -m vidgen build projects/<slug>/project.json --preview  # xem nhanh
.venv\Scripts\python -m vidgen compose projects/<slug>/project.json          # chỉ tạo HTML cảnh
.venv\Scripts\python -m vidgen snap work/<slug>/scenes/hook.html --t 2.5     # chụp 1 khung hình
.venv\Scripts\python -m vidgen batch                                         # dựng tất cả projects/*
```

## Kho template (45 mẫu)

`python -m vidgen templates` liệt kê theo nhóm kèm các loại cảnh hỗ trợ. Mỗi template có 6 loại cảnh cơ bản (`hook`, `points`, `stat`, `quote`, `image`, `outro`) và các loại đặc thù trong 22 loại: `compare`, `timeline`, `chart`, `table`, `checklist`, `score`, `ranking`, `gallery`, `map`, `formula`, `website`, `alert`, `profile`, `specs`, `steps`, `cards`.

| Template | Tên | Phong cách / hợp với |
|---|---|---|
| `auto/grand-touring` | Auto Grand Touring | Tạp chí xe sang: nền đen ấm, champagne, serif Playfair thanh lịch, ảnh lớn trong khung mảnh, thông số trình bày như catalogue vật liệu nội thất; hợp xe sang, xe cổ, du lịch bằng xe, thương hiệu cao cấp. |
| `auto/market-light` | Thị trường xe sáng | Bản tin thị trường xe nền xám trắng, xanh dương, thẻ bo tròn, nhãn giá nổi bật, biểu đồ doanh số, bảng xếp hạng xe bán chạy; hợp giá xe, ra mắt, doanh số, so sánh phiên bản, ưu đãi. |
| `auto/showroom-dark` | Showroom xe tối | Showroom đen với đèn rọi, chữ crôm bạc, ảnh xe cỡ lớn tràn khung, thông số dạng đồng hồ, so sánh hai xe cạnh nhau; hợp ra mắt xe, đánh giá xe, siêu xe, xe điện cao cấp. |
| `beauty/editorial-light` | Beauty Editorial Light | Tạp chí làm đẹp nền kem phấn, tiêu đề serif Playfair, accent hồng đất, ảnh khung polaroid có ghi nguồn và khối lưu ý an toàn; hợp skincare, trang điểm, tóc, xu hướng làm đẹp, review mỹ phẩm. |
| `beauty/luxury-noir` | Beauty Luxury Noir | Nền espresso-mận tối, chữ serif vàng champagne, đường lụa vẽ dần, khung ảnh vòm và thẻ kính sang trọng; hợp mỹ phẩm cao cấp, nước hoa, skincare, review sản phẩm làm đẹp. |
| `cinematic/light` | Cinematic Light | Tone sáng ấm màu ngà, vàng nhạt, chữ serif than chì, hạt sáng bay chậm, ảnh nền phủ lớp trắng mờ. Hợp triết lý, tâm lý, tiềm thức, phát triển bản thân, chữa lành. |
| `cinematic/quote` | Cinematic Dark | Tone tối trầm, ấm, serif nghiêng, ánh sáng vàng, hạt film, ảnh/video nền toàn khung mờ. Hợp triết lý, nhân sinh, chữa lành, trích dẫn, kể chuyện. |
| `cinematic/video-bg` | Cinematic nền video tối | Video/ảnh nền toàn khung phủ tối 55%, chữ serif hai màu neo ở phần trên khung, letterbox chỉ ở cảnh image/video, phụ đề trần. Hợp du lịch, phong cảnh, kể chuyện có footage, quảng bá địa điểm, lifestyle. |
| `compare/duo-dark` | Sân khấu so sánh tối | Hai thẻ A/B cố định, focus theo lời đọc, phụ đề ở dải giữa; mascot PNG nhiều tư thế khi được cấp. Không có mascot thì vùng dưới để thoáng. Dữ liệu chung và bảng xếp hạng không bị gán tùy ý cho bên A/B. |
| `compare/duo-light` | Sân khấu so sánh sáng | Hai thẻ A/B cố định, focus theo lời đọc, phụ đề ở dải giữa; mascot PNG nhiều tư thế khi được cấp. Không có mascot thì vùng dưới để thoáng. Dữ liệu chung và bảng xếp hạng không bị gán tùy ý cho bên A/B. |
| `education/briefing-light` | Giáo dục briefing | Bản tin tuyển sinh nền sáng, dải navy trên đầu, accent xanh da trời, timeline hạn chót, checklist hồ sơ và bảng chi phí; hợp tuyển sinh, du học, học bổng, lịch thi, chính sách giáo dục. |
| `education/campus` | Campus bulletin | Bảng tin sân trường: nền trời xanh mây trôi, thẻ giấy vở kẻ dòng dán băng keo, sticker hạn chót và chữ viết tay; hợp mẹo học tập, lịch thi, đời sống sinh viên, tuyển sinh, kỹ năng. |
| `education/math-dark` | Math Lesson Dark | Bảng đen phấn trắng khung gỗ, tiêu đề chữ viết tay, công thức MathML hiện từng bước có khung nhấn và hình vẽ hình học phác bằng phấn; không nhạc nền, hợp bài giảng toán, vật lý, công thức, mẹo giải nhanh. |
| `education/math-light` | Math Lesson Light | Bảng trắng khung nhôm, chữ bút lông xanh, nhấn bút đỏ và highlight vàng, công thức MathML hiện từng bước có khung nhấn và hình vẽ hình học bằng bút; hợp bài giảng toán, ôn thi, giải bài mẫu, mẹo tính nhanh. |
| `entertainment/magazine` | Tạp chí giải trí | Tạp chí sáng: giấy kem, chữ in hoa cực đậm, accent hồng nóng và đen, nhãn dán xoay nhẹ, bóng đổ cứng, trích dẫn serif nghiêng, xếp hạng số lớn. Hợp phim ảnh, âm nhạc, sao Việt, thời trang, xu hướng. |
| `entertainment/premiere` | Premiere giải trí | Sân khấu thảm đỏ tối: nền đen rượu vang, đèn rọi quét, chữ serif vàng kim, khung poster viền vàng, huy chương xếp hạng, gallery kiểu phim nhựa. Hợp phim chiếu rạp, lễ trao giải, concert, sao hạng A, bảng xếp hạng. |
| `finance/crypto-lab` | Crypto Signal Lab | Phòng lab tín hiệu số: nền gần đen, lưới, lime neon và tím, số tabular, vạch quét, huy hiệu cảnh báo; hợp crypto, blockchain, tài sản số, an ninh mạng, phân tích on-chain. |
| `finance/ledger-light` | Sổ cái tài chính | Báo tài chính nền giấy kem, xanh lục đậm và đen, dòng kẻ sổ cái, số serif, dải ticker; hợp tin tài chính, ngân hàng, chi phí, ngân sách, giá cả. |
| `finance/stock-dark` | Stock Story | Sàn chứng khoán nền tối, xanh tăng đỏ giảm, cột kiểu nến, dải ticker chạy, con số kèm huy hiệu % thay đổi; hợp chứng khoán, cổ phiếu, vàng, tỷ giá, kết quả kinh doanh. |
| `geo/map-dark` | Geopolitical Map | Atlas tối navy: bản đồ thế giới mờ phía sau mọi cảnh, bản đồ hero zoom vào quốc gia tô vàng hổ phách, callout dữ liệu, so sánh hai nước (có mini-map nếu cho mã ISO3), xếp hạng thanh, dòng sự kiện. Hợp địa chính trị, quan hệ quốc tế, kinh tế thế giới, quân sự, thương mại. |
| `geo/map-fullscreen` | Fullscreen Geopolitical Map | Bản đồ phủ kín khung hình, tự zoom vào quốc gia liên quan (highlight/focus/mã ISO3), tô teal, nước thứ hai tô san hô; tiêu đề và số liệu nằm trên tấm kính tối, so sánh hai nước bằng thanh tỉ lệ, radar quét. Hợp địa chính trị, xung đột, thương mại, so sánh quốc gia, tin quốc tế. |
| `health/alert` | Cảnh báo sức khỏe | Bản tin cảnh báo nền kem, sọc báo động, huy hiệu mức rủi ro đổi màu theo cấp (cao đỏ, trung bình cam, thấp xanh), chip nhóm đối tượng và checklist tick vẽ tay; hợp cảnh báo dịch bệnh, thực phẩm, thời tiết, thuốc. |
| `health/briefing-light` | Sức khỏe briefing | Bản tin y tế nền trắng sạch, accent xanh teal, nhịp điện tim, thẻ khuyến nghị và lộ trình chăm sóc; hợp tin sức khỏe, dinh dưỡng, dịch bệnh, mẹo phòng bệnh. |
| `mindful/calm` | Human Mindful Calm | Xanh lục sâu, nét vẽ tay hoa sen, lá và vòng enso, quầng sáng thở chậm, serif nhẹ. Hợp an nhiên, thiền, Phật pháp, thiên nhiên, sống chậm, chữa lành nội tâm. |
| `mindful/healing-editorial` | Human Healing Editorial | Tạp chí nhẹ nhàng: nền xanh sage nhạt và cát ấm, ảnh thiên nhiên trong khung bo tròn, chữ serif mảnh, vòng tròn thở chậm cho trích dẫn và con số. Hợp chữa lành, thư giãn, sức khỏe tinh thần, thói quen tốt, self-care. |
| `news/dark` | Thời sự tone tối | Bản tin nghiêm túc kiểu briefing room: nền navy đen, kicker đỏ, accent vàng, tiêu đề serif. Hợp tin chính sách, xã hội, kinh tế vĩ mô, tài chính. |
| `news/light` | Thời sự tone sáng | Bản tin nền giấy sáng, accent đỏ son và navy, tiêu đề serif, thẻ ảnh có ghi nguồn. Hợp tin chính trị, dân sinh, kinh tế, giáo dục. |
| `news/modern-canvas` | Modern News Canvas | Editorial sáng hiện đại: khung ảnh bo lớn chiếm chủ đạo, hàng metadata gọn, accent cam, tiêu đề grotesk siêu đậm; hợp tin công nghệ, kinh doanh, đô thị, lifestyle. |
| `news/photo-slide` | Thời sự ảnh slide | Nền trắng viền đỏ mảnh, khung ảnh lớn chuyển cảnh mờ dần, khối ngày đăng + tiêu đề đậm, thanh chú thích đỏ; hợp tin ảnh, phóng sự, sự kiện, thời sự xã hội. |
| `podcast/waveform` | Podcast kể chuyện | Podcast tối giản: ảnh bìa tròn + tiêu đề ở phần ba trên, dải sóng âm mảnh một màu ở giữa khung nhảy theo giọng đọc, đồng hồ nhỏ, nền ảnh mờ tím cam. Hợp kể chuyện, phỏng vấn, tâm sự, tóm tắt sách, chia sẻ kinh nghiệm. |
| `realestate/architecture` | Kiến trúc, nhà ở | Sang trọng tối giản: nền trắng ngà, serif mảnh Playfair neo trên hiện dần theo câu, ảnh 4:3 có viền mảnh bên trong, lề rộng, bảng thông số kiểu catalogue với đường kẻ chỉ, phụ đề chữ than không hộp; hợp biệt thự, kiến trúc, nội thất, dự án cao cấp. |
| `realestate/civic-light` | BĐS dân sinh sáng | Nền giấy hồng phấn, chữ navy, accent đỏ mận, thẻ ảnh có badge diện tích/giá, gallery kiểu ảnh dán; hợp tin nhà đất dân sinh, quy hoạch, giá đất, nhà ở xã hội. |
| `realestate/urban-dark` | BĐS đô thị tối | Nền navy đêm với skyline thành phố, accent vàng kim + cyan, góc vuông sắc nét, ảnh mở kiểu màn trập; hợp dự án cao cấp, căn hộ, thị trường BĐS đô thị, đầu tư. |
| `sports/briefing-light` | Thể thao briefing sáng | Bản tin thể thao nền giấy sáng, xanh đậm và cam, chữ in hoa đậm, bảng tỉ số trắng sạch, ảnh/video nguồn, bảng thống kê và chùm ảnh; hợp tổng hợp kết quả, lịch thi đấu, chân dung vận động viên, chuyển nhượng. |
| `sports/scoreboard-dark` | Thể thao tone tối | Sân vận động về đêm: nền tối, đèn pha, xanh điện, chữ nghiêng đậm, bảng tỉ số lớn với thanh thống kê mọc dần; hợp bóng đá, bóng rổ, esports, tường thuật và tổng kết trận đấu. |
| `story/pixel` | Phong cách pixel | Arcade retro: nền navy lưới pixel, viền khối răng cưa, bảng màu 8-bit vàng - đỏ - cyan, chữ Be Vietnam Pro Black đổ bóng cứng, hiện khối theo nhịp steps(), số đếm kiểu điểm số, kết bằng PRESS START. Hợp game, công nghệ, giải trí, thử thách, xếp hạng, tỉ số. |
| `story/spatial-flow` | Không gian spatial flow | Bay xuyên không gian 3D: mỗi bước/thẻ là một trạm ở độ sâu khác nhau, camera lướt từ trạm này sang trạm kia, sao trời, vòng sáng cyan, số to. Hợp hướng dẫn từng bước, lộ trình, xếp hạng, công nghệ, tương lai, kể chuyện có cấu trúc. |
| `story/website-demo` | Hiển thị website trong video | Khung điện thoại giữa màn hình, ảnh chụp toàn trang web cuộn chậm từ trên xuống trong suốt cảnh; nền tối gradient có quầng sáng mềm; các cảnh khác hiện giao diện app mô phỏng (danh sách, số liệu, khung chat) bên trong điện thoại. Hợp giới thiệu website, app, landing page, hướng dẫn thao tác, review sản phẩm số. |
| `tech/dark` | Công nghệ nền tối | Nền tối sâu, gradient cyan-tím, particle network, chữ sans đậm, thẻ kính mờ. Hợp công nghệ, AI, startup, sản phẩm số, hướng dẫn kỹ năng. |
| `tech/light` | Công nghệ sáng sạch | Nền trắng sạch, tiêu đề grotesk cực lớn màu đen, accent đỏ hồng, ảnh nguồn gọn, thẻ viền mảnh, khung điện thoại cuộn ảnh web; hợp công nghệ, sản phẩm, ứng dụng, hướng dẫn, startup. |
| `travel/guide` | Cẩm nang du lịch | Sổ tay hướng dẫn thực dụng: nền giấy cát kẻ dòng, thanh mục lục teal bên trái, số trang, bảng chi phí kiểu sổ cái, checklist tick, lịch trình theo ngày, các bước, bản đồ có la bàn. Hợp kinh nghiệm du lịch, chi phí, lịch trình, mẹo, danh sách đồ mang theo. |
| `travel/postcard` | Postcard du lịch | Bưu thiếp sáng: nền trời-cát, thẻ trắng xoay nhẹ có tem góc và dấu mộc địa danh, chữ viết tay, ảnh polaroid, dải lộ trình chấm với ghim và máy bay, bản đồ có ghim. Hợp review điểm đến, vlog du lịch, ẩm thực địa phương, lịch trình. |
| `whiteboard/hand` | Bảng trắng có bàn tay vẽ | Bảng trắng kiểu explainer: một bàn tay cầm bút lông di chuyển theo từng nét vẽ và từng từ viết, icon và khung hiện dần như tay người. Hợp video giải thích, hướng dẫn, so sánh, giáo dục, bán hàng. |
| `whiteboard/paper` | Giấy nháp vẽ tay | Giấy trắng nhàu có nếp gấp, mực xanh đen và mực đỏ, từ nhấn được tô highlighter vàng, chữ Pangolin viết dần từng từ, icon và khung vẽ nét tay. Hợp ghi chú học tập, tóm tắt sách, mẹo vặt, kể chuyện nhẹ nhàng. |
| `whiteboard/sketch` | Bảng trắng vẽ tay | Bảng trắng có vết bút lông mờ, chữ viết tay Patrick Hand hiện dần từng từ, icon và khung được vẽ nét như tay người. Hợp giải thích khái niệm, hướng dẫn từng bước, so sánh, giáo dục, marketing. |
| `creative` | AI tự sáng tạo | Claude tự viết HTML từng cảnh theo `references/creative-contract.md` |

**Tự tạo template theo phong cách riêng:** `python -m vidgen new-template brand/my-style --from news/light` rồi sửa CSS/JS theo `skills/gen-video/references/template-authoring.md` (hoặc nhờ Claude làm). Kiểm tra bằng `projects/showcase-kinds/project.json` (đủ mọi loại cảnh, giọng đã cache).

## Lệnh khác

| Lệnh | Ý nghĩa |
|---|---|
| `vidgen ui [--port 8888]` *(hoặc `python -m studio_hub` / `run_studio_hub.bat`)* | mở **Unified Studio Hub** trên trình duyệt (`http://127.0.0.1:8888`) cho cả 3 mảng: Gen Video, Phòng Thu Giọng 48kHz & Hậu Kỳ Edit Studio |
| `vidgen scaffold <slug> --mode empire\|simulation\|...` | khởi tạo bộ khung project tự làm gen-video mới (kèm `STORYBOARD.txt` và `visual.js` / `stage.js`) |
| `vidgen qa <project.json> [--widths 320,360,736]` | kiểm tự động đè chữ–chữ, chữ–hình (tính cả độ dày stroke & xoay) và vùng an toàn TikTok |
| `vidgen plan <project.json>` | kiểm tra trước cache và mọi lượt gọi TTS / ảnh AI / video AI trả phí (không gọi mạng) |
| `vidgen edit <video.mp4>` | tự động cắt khoảng lặng, punch-in, đóng khung 9:16, chèn B-roll và burn phụ đề động TikTok |
| `vidgen dissect <video.mp4>` | phân tích nhịp dựng video mẫu thành `beat-sheet.jpg` + `EDIT-ANATOMY.md` + khung `project.json` |
| `vidgen hooks <project.json>` | dựng nhiều phương án mở đầu A/B (`hook_variants`) tái dùng các cảnh thân |
| `vidgen voices` | giọng đọc và provider (edge / gemini / openai / fpt) |
| `vidgen music [gen|add <file> --mood x|list]` | nhạc nền |
| `vidgen shot <url>` | chụp toàn trang website (dùng cho cảnh `website`) |
| `vidgen judge <mp4/mp3> [--ref <chuẩn>]` | Gemini nghe/xem và chấm video, hoặc so A/B với mẫu chuẩn (cần `GEMINI_API_KEY`) |
| `vidgen bench --templates a/b,c/d [--voice gemini:Aoede] [--preview]` | dựng một kịch bản mẫu bằng từng template rồi để Gemini chấm phần hình so với video Trạm AI cùng nhóm (`output/bench/*.md`, mục tiêu ≥ 8/10) |
| `vidgen tts "câu" --voice namminh` | thử giọng |
| `vidgen doctor` | kiểm tra môi trường |

## Cấu trúc

```
vidgen/        pipeline Python (spec, tts, timing, assets, compose, render, audio, build, cli)
templates/     _shared/ (runtime.js, base.css, fonts, icons.js, world.js) + kho template
skills/        skill cho Claude Code + tài liệu tham chiếu (schema, viết kịch bản, viết template, creative)
commands/      /gen-video
projects/      project.json của từng video (+ custom/ cho creative, media/ cho file local)
work/          file trung gian (cache voice, HTML cảnh, mp4 từng cảnh) — có thể xoá
output/        MP4 + SRT thành phẩm
assets/music/  nhạc nền (mp3/wav), chọn theo mood trong tên file
```

## Kiểm thử

```
.venv\Scripts\python -m pytest -q -m "not integration"     # nhanh
.venv\Scripts\python -m pytest -q                          # + edge-tts thật, render Chrome, runtime helpers
```

## Giới hạn

- Edge thử tối đa 8 lần. Gemini/OpenAI thử tối đa 4 lần với lỗi tạm thời (chờ 1/2/4 giây, hoặc theo chỉ dẫn Retry-After/RetryInfo tối đa 30 giây mỗi lần); lỗi xác thực và quota ngày không được thử lại trong vòng ngắn này.
- Gemini không dùng `rate`/`pitch`; chỉnh nhịp bằng lời viết hoặc `style`. Edge dùng cả hai; OpenAI đổi `rate` thành `speed`; FPT đổi `rate` thành mức tốc độ −3…3. OpenAI/FPT không dùng `pitch`.
- Cache raw voice được giữ khi đổi khoảng nghỉ; audio đã nén và cắt cảnh được tạo lại theo pause, phiên bản căn lời và ranh giới cảnh mới. Căn theo khoảng lặng vẫn có thể sai hơn một giây ở một số từ.
- Ảnh AI miễn phí (Pollinations) giới hạn tần suất, mỗi ảnh 5–15 giây.
- Không kèm nhạc có bản quyền; `vidgen music` tạo nhạc tổng hợp đơn giản, nên thay bằng nhạc CC0.
