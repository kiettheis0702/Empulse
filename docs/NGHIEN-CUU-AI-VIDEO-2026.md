# Báo Cáo Nghiên Cứu Sâu: Hệ Sinh Thái Edit & Gen Video AI (TikTok · Claude Skills · Higgsfield · Programmatic Motion — 11/2026)

> **Ngày cập nhật**: 18/11/2026  
> **Phạm vi nghiên cứu**: TikTok (Quốc tế & Việt Nam), GitHub (~200+ repo Claude Video Skills), Higgsfield AI (`higgsfield.ai`, MCP, CLI, API, Katana, Cinema Studio v4, Shorts Studio, Soul V2), fal.ai, Google Gemini Video, HeyGen Hyperframes, Remotion, Reddit (`r/ClaudeAI`, `r/ClaudeWorkflows`), X/Twitter và YouTube.

---

## 1. Vì sao `gen-video` bản cũ bị "chậm" so với mặt bằng cuối năm 2026?

Qua đối chiếu mã nguồn cũ của `gen-video` với thực tế sản xuất video ngắn trên TikTok/Reels/Shorts hiện nay, chữ **"chậm"** nằm ở **cả hai tầng**:

### 1.1. Chậm về tốc độ render thực tế (Bottleneck kỹ thuật)
1. **Nghẽn cổ chai `frameTick()` trong `templates/_shared/runtime.js`**:
   - Bản cũ gọi `requestAnimationFrame` kèm `setTimeout(..., 40)` ở **mỗi frame** trong `VG.seek(t)`. Khi chạy Chrome headless, nhịp VSync phần mềm giữ mỗi lần `seek` mất ~16,7–40 ms thời gian chờ chết, dù lệnh chụp frame của Chromium (`Page.captureScreenshot`) vốn đã tự ép cập nhật toàn bộ Blink Layout + Paint đồng bộ trước khi xuất ảnh.
   - Hệ quả đo thực tế: 90 frame (3 giây @ 30fps) tốn `5,1 giây` (~17,6 fps); video 60 giây mất hơn 2 phút chỉ tính riêng vòng chụp frame.
2. **Khởi tạo lại `BrowserContext` ở mỗi cảnh (`vidgen/render.py`)**:
   - Mở và đóng mới toàn bộ `browser.new_context()` cho từng cảnh khiến trình duyệt phải nạp và giải mã lại 6 file font TTF, `icons.js`, `world.js` lặp đi lặp lại qua 6–8 cảnh.
3. **Truy vấn DOM lặp ở mọi frame**:
   - `updateSubtitles(t)` gọi `querySelectorAll('.vg-w')` ở từng frame thay vì cache danh sách node từ từ lúc khởi tạo.
4. **Thiếu chế độ render từng cảnh (`--scene`) và kiểm tra chi phí trước khi chạy (`plan` / `--dry-run`)**:
   - Sửa 1 dòng tiêu đề ở cảnh `hook` vẫn phải đi qua toàn bộ luồng kiểm tra hoặc khó xuất nhanh riêng 1 cảnh có tiếng để duyệt.

### 1.2. Chậm về năng lực sản xuất so với làn sóng "Claude Skills + Higgsfield" trên TikTok
Bản `gen-video` vài tháng trước được thiết kế theo tư duy **"Kịch bản văn bản → Ghép ảnh tĩnh + giọng đọc → Render template HTML"**. Trong khi đó, cộng đồng làm TikTok năm 2026 đã dịch chuyển sang **4 luồng sản xuất mới**:

| Nhu cầu thực chiến trên TikTok 2026 | Mặt bằng công cụ mới (Claude + Higgsfield + Skills) | Trạng thái `gen-video` cũ | Trạng thái sau nâng cấp (v0.3) |
|---|---|---|---|
| **1. Tự động Edit Video thô (thay thế cắt tay CapCut)** | Cắt khoảng lặng (`silencedetect`), tự zoom nhẹ che jump-cut (`punch-in`), đóng khung 9:16, chèn B-roll đè lên lời nói, burn phụ đề động trong TikTok safe zone | **Chưa có** (chỉ tạo video mới từ JSON, không nhận file `.mp4` thô để dựng) | **Đã có**: `python -m vidgen edit <video.mp4>` |
| **2. Bắt chước nhịp dựng viral (Reverse-Engineer / Beat Sheet)** | Đưa 1 video TikTok mẫu → mổ xẻ điểm cắt, nhịp độ (cuts/phút), bảng màu, khung hình từng beat → xuất Beat Sheet để dựng video mới cùng nhịp | **Chưa có** công cụ tự động trong CLI | **Đã có**: `python -m vidgen dissect <video.mp4>` |
| **3. Sinh Video AI điện ảnh & Motion Poster (Higgsfield / Kling / Seedance)** | Quy trình **Image-First**: khóa ảnh gốc (Soul Cinema / Poster) → biến thành chuyển động sống (Image-to-Video với preset camera `dolly_in`, `anamorphic`, Katana VFX) → chồng chữ code sắc nét lên trên | **Chưa có** `video_prompt` (chỉ sinh ảnh tĩnh hoặc tìm video stock Pexels/Pixabay) | **Đã có**: `vidgen/providers.py` (`higgsfield` & `fal` T2V + I2V + bộ biên dịch Cinema Prompt) |
| **4. Test nhanh nhiều Hook mở đầu (Shorts Studio A/B)** | Tạo 3 phiên bản 3 giây đầu khác nhau trên cùng một phần thân video để test giữ chân trên TikTok mà không phải render lại từ đầu | **Chưa có** (phải nhân bản 3 project và render lại toàn bộ cảnh thân) | **Đã có**: `python -m vidgen hooks` (`hook_variants`) |
| **5. Chuyển động "Every Frame is Code" & Sound Design đa lớp** | Lò xo vật lý (`spring`), spotlight làm mờ ý phụ, đường cong snap kiểu Dan Koe / Vox, micro-SFX đa âm (`pop`, `click`, `ding`, `riser`, `impact`) ăn khớp từng cụm lời | Chỉ có 1 tiếng `whoosh` duy nhất lúc chuyển cảnh; nhiều template cũ dễ cảm giác "lật slide" | **Đã nâng cấp**: 7 loại SFX tổng hợp tự động, `VG.spring`/`VG.camera`/`VG.spotlight`, +3 template chuẩn 2026 |

---

## 2. Nghiên cứu sâu trên các nền tảng: Cộng đồng đang làm gì?

### 2.1. Xu hướng trên TikTok (Việt Nam & Quốc tế)
Trên TikTok quốc tế lẫn cộng đồng AI Creator tại Việt Nam (nhiều nhà sáng tạo chia sẻ workflow về *Claude Code edit video*, *Claude Skill bắt chước phong cách TikTok*, *Claude + Higgsfield làm kênh Faceless / Affiliate / Giáo dục*), có **4 công thức nội dung & kỹ thuật nổi bật nhất**:

1. **"No-CapCut" Automated Talking-Head & Screen Edit bằng Claude Code**:
   - Người dùng bỏ video quay điện thoại hoặc quay màn hình thô vào thư mục, gọi Claude Code kèm skill edit video.
   - Pipeline tự động: đo ngưỡng âm thanh để cắt bỏ dead-air (khoảng nghỉ ngập ngừng > 0,45s, chừa 0,12s hơi thở tự nhiên ở hai đầu), tự động **punch-in luân phiên (`1.0x ↔ 1.10x`)** để xóa cảm giác giật hình ở vết cắt jump-cut, chèn B-roll minh họa đè lên hình khi đang giảng giải mà vẫn giữ tiếng gốc, chuẩn hóa giọng `-16 LUFS` và đóng phụ đề nhảy chữ (`tiktok-pop`, `hormozi`, `dan-koe`) nằm gọn trong vùng an toàn của TikTok.
2. **Style Replication — Giải phẫu nhịp dựng video triệu view (Beat Sheet)**:
   - Một video viral trên TikTok thường thắng ở **ngữ pháp dựng (editing grammar)** chứ không chỉ ở nội dung: tốc độ cắt (cuts-per-minute), cú cắt đầu tiên trong 2 giây đầu, vị trí đặt tiêu đề neo, nhịp nháy phụ đề và tiếng hiệu ứng.
   - Quy trình chuẩn của cộng đồng: trích khung hình ngay tại các điểm đổi cảnh (`scdet`) → lập bảng **Beat Sheet** + rút ra **3–5 Signature Moves** → áp ngữ pháp đó vào kịch bản mới của chính mình (sao chép kỹ thuật dựng, tuyệt đối không sao chép nội dung hay tài nguyên bản quyền).
3. **Hybrid AI Cinema + Code Overlay (Higgsfield / Kling / Seedance + HTML/Code Typography)**:
   - Các model sinh video AI hiện đại tạo chuyển động vật lý, ánh sáng phim 35mm rất ấn tượng nhưng **vẫn hay viết sai dấu tiếng Việt hoặc làm nhòe chữ nhỏ**.
   - Giải pháp thắng thế trên TikTok: dùng **Higgsfield / fal.ai (Seedance 2.0, Kling 3.0, DoP, Soul Cinema)** để tạo **clip nền không chữ (clean B-roll / animated poster)** với chuyển động camera điện ảnh, sau đó dùng engine code (`vidgen` HTML hoặc Remotion/Hyperframes) phủ tiêu đề `Be Vietnam Pro`, thẻ số liệu kính mờ và phụ đề karaoke sắc nét 100% lên trên.
4. **"Every Frame is Code" — Motion Explainer tối giản & sắc sảo (Dan Koe / Vox / Empire)**:
   - Kênh giáo dục, tư duy, tài chính, khoa học trên TikTok đạt tỷ lệ xem hết (completion rate) rất cao với 3 phong cách đồ họa code:
     - **Phong cách Dan Koe / Kinetic Minimalist**: nền đen tuyền `#09090B`, lưới điểm mờ, hình kỷ hà vector trắng–xanh quay/vẽ nét liên tục, chữ bật nhanh bằng đường cong `cubic-bezier(.7,0,.2,1)`, dòng đang đọc sáng rực trong khi các dòng cũ tự hạ độ mờ (`spotlight`).
     - **Phong cách Vox / Johnny Harris Documentary Grid**: nền giấy kẻ ô ấm `#F6F3EB`, viền đen đổ bóng cứng (neo-brutalist editorial), bút dạ quang vàng quét ngang cụm từ nhấn, bản đồ/biểu đồ thu phóng trực quan.
     - **Phong cách Mô phỏng Vật thể Liên tục (như chuẩn Empire Suez & Vì Sao)**: một vật thể hoặc sơ đồ biến đổi xuyên suốt dòng thời gian toàn video `T`, hành động kích hoạt khớp chính xác cụm từ trong lời đọc (`cue`), không làm kiểu "thẻ tĩnh hiện ra rồi đứng im".

---

### 2.2. Hệ sinh thái Higgsfield AI (`higgsfield.ai`) cho Developer & Agent

Higgsfield hiện đã phát triển từ một web tool tạo hiệu ứng camera thành hệ sinh thái tích hợp sâu với **Claude Code / Codex / Cursor**:

1. **Higgsfield MCP (`https://mcp.higgsfield.ai/mcp`) & Official Skills (`higgsfield-ai/skills`, `@higgsfield/cli`)**:
   - Có thể gắn trực tiếp MCP server vào Claude/Cursor hoặc cài CLI (`npm install -g @higgsfield/cli`, repo `github.com/higgsfield-ai/skills`).
   - Cho phép agent kiểm tra model, dựng prompt chuẩn điện ảnh và gửi job tạo ảnh/video ngay từ khung chat hoặc terminal.
2. **Higgsfield API (`https://api.higgsfield.ai`)**:
   - Cổng API hợp nhất hơn 50 mô hình: nhóm độc quyền của Higgsfield (**Soul V2**, **Soul Cinema**, **DoP**, **Katana**) cùng các mô hình hàng đầu bên thứ ba (**Seedance 2.0/2.5**, **Kling v3**, **Wan 2.2**, **Veo**, **MiniMax/Hailuo**, **Flux.2**, **Nano Banana Pro**).
   - Cơ chế bất đồng bộ (Async Queue): `POST /{owner}/{model}` kèm header `Authorization: Key KEY_ID:KEY_SECRET` và `Idempotency-Key` (chống trừ tiền đúp khi retry) → nhận `request_id` → poll `GET /requests/{request_id}/status` tới khi `completed`.
   - Lưu ý quan trọng: **Billing của API tách biệt với gói thuê bao web `higgsfield.ai`** (tính theo USD trả trước cho các lượt sinh thành công).
3. **4 Trụ cột Sáng tạo của Higgsfield đã được mã hóa vào `vidgen/providers.py`**:
   - **Quy tắc Vàng "Image-First" (Soul Cinema → Image-to-Video)**: Tạo và duyệt ảnh tĩnh khung đầu (`keyframe`) trước để khóa bố cục, ánh sáng và nhân vật, sau đó mới đưa `keyframe` vào model Image-to-Video. Tiết kiệm đáng kể chi phí thử sai so với Text-to-Video thuần.
   - **Cinema Studio v4.0 Optics & Camera Blocking**: Khai báo rõ thân máy & ống kính (`35mm_anamorphic`, `35mm_film`, `modern_digital`, `vintage_8mm`), khẩu độ (`f/1.4`, `f/11`) và chuyển động máy (`dolly_in`, `orbit`, `crash_zoom`, `robot_arm`, `pov`, `handheld`, `crane_up`, `bullet_time`).
   - **Katana Motion/VFX Presets**: Các thẻ hiệu ứng `@World morphing`, `@Act natural`, `@Smash and grab`, `@Street colossus`, `@Wild ride`.
   - **Soul ID**: Khóa nhận diện nhân vật xuyên suốt nhiều cảnh qua định danh `@persona`.

---

### 2.3. Kho ~200+ Claude Video Skills Mã Nguồn Mở trên GitHub

Qua rà soát danh mục `zhuyansen/awesome-claude-video-skills`, `heygen-com/hyperframes`, `remotion-dev/skills`, `Bomx/super-video-maker-skill` và `charlie947/motion-graphics-skills`, các bài học kiến trúc đắt giá nhất gồm:

1. **Hyperframes (HeyGen) vs. Remotion vs. `vidgen` HTML Engine**:
   - **Hyperframes** chứng minh kiến trúc **HTML/CSS/SVG/GSAP thuần + trình duyệt Headless tua theo thời gian `t`** là ngôn ngữ tự nhiên nhất cho AI coding agent (Claude, Codex, Gemini) vì LLM viết HTML/CSS/SVG trực tiếp nhanh, ít lỗi biên dịch TypeScript/bundler hơn React, và nhẹ RAM hơn.
   - Điều này củng cố hoàn toàn quy tắc trong `AGENTS.md` của dự án: **giữ HTML renderer làm mặc định**, đồng thời học tập kỹ thuật tua đồng bộ không trễ VSync, tái sử dụng `BrowserContext` và bổ sung hàm vật lý `VG.spring` / `VG.camera` / `VG.spotlight` ngay trong `runtime.js`.
2. **Motion-Poster Pipeline (`super-video-maker-skill` / `motion-video-ads.md`)**:
   - Khi dùng Image-to-Video cho đồ họa/poster: luôn giữ nguyên tắc *"chuyển động thuộc về vật thể sẵn có trong khung, bố cục đứng yên, chỉ 1 chuyển động chủ đạo mỗi nhịp"* và **không dùng negative prompt nhắc tới bàn tay ("no hands")** vì dễ gây hiệu ứng ngược làm model vẽ thêm tay người. `compile_cinema_prompt()` trong `vidgen/providers.py` đã tích hợp sẵn guardrail này khi có `keyframe`.
3. **Lưu ý cập nhật về Google Gemini Video API (10/2026)**:
   - Các endpoint preview cũ `veo-3.1-generate-preview` trên `generativelanguage.googleapis.com` đã ngừng hoạt động từ **22/10/2026** (chuyển sang `gemini-omni-1.2-flash` / Vertex AI, hoặc gọi Veo/Kling/Seedance thông qua cổng hợp nhất Higgsfield API / fal.ai Queue).

---

## 3. Tổng hợp các nâng cấp đã triển khai vào dự án `gen-video`

1. **Tăng tốc Render HTML (`templates/_shared/runtime.js` + `vidgen/render.py`)**:
   - Loại bỏ độ trễ chờ `frameTick()` 16,7–40 ms mỗi frame bằng cơ chế ép đồng bộ layout (`offsetHeight`) trước `Page.captureScreenshot(optimizeForSpeed=True)` qua giao thức CDP — giữ nguyên **sai khác pixel bằng `0` tuyệt đối** so với cơ chế cũ, đồng thời giữ chung một `BrowserContext` ấm xuyên suốt các cảnh để không nạp lại font.
   - Bổ sung cờ `--scene <id>` cho `vidgen build` để dựng thử riêng một cảnh bất kỳ chỉ trong vài giây.
2. **Tích hợp AI Video (Higgsfield AI & fal.ai) + Kiểm soát Chi phí (`vidgen/providers.py`, `vidgen/assets.py`, `vidgen/plan.py`)**:
   - Hỗ trợ trường `"video_prompt"` trong `image` / `images[]` và cấu hình mặc định `"videos"` cấp project (cả Text-to-Video lẫn Image-to-Video có `keyframe`, kèm preset `camera`, `optics`, `aperture`, `style_preset`, `katana_preset`, `soul_id`).
   - Lệnh mới **`python -m vidgen plan <project.json>`** (và `vidgen build --dry-run`): liệt kê minh bạch mọi tác vụ TTS, Whisper, Ảnh AI, Video AI đã có cache hay sẽ phát sinh phí/credits mà **không gọi mạng**, tuân thủ nghiêm ngặt quy tắc duyệt chi phí của dự án.
3. **Bộ Tự động Edit Video Thô kiểu TikTok (`vidgen/edit.py` → `python -m vidgen edit`)**:
   - Tự cắt khoảng lặng có đệm hơi thở (`--cut-silence`), xuất/nhận `edit-plan.json` (`--plan-only` / `--from-plan`), tự động punch-in che jump-cut (`--punch-in`), đóng khung dọc `9:16` (`cover` hoặc `blur`), chèn B-roll theo đoạn, chuẩn hóa âm thanh `-16 LUFS` và burn **5 kiểu phụ đề động TikTok** (`tiktok-pop`, `karaoke`, `dan-koe`, `hormozi`, `box-pill`) bằng font `Be Vietnam Pro` trong vùng an toàn.
4. **Công cụ Giải phẫu Video Mẫu (`vidgen/dissect.py` → `python -m vidgen dissect`)**:
   - Tự động dò điểm cắt cảnh (`scdet`), tính tốc độ cắt (cuts/phút, ASL), tỷ lệ khoảng lặng, trích khung hình đại diện từng beat, rút bảng màu hex, ghép `beat-sheet.jpg` và sinh `EDIT-ANATOMY.md` kèm khung `project.json` sẵn sàng chuyển thể.
5. **Hook Variant Studio (`vidgen/hooks.py` → `python -m vidgen hooks`)**:
   - Cho phép khai báo mảng `"hook_variants"` trong `project.json`: render phần thân 1 lần duy nhất, tự hoán đổi và xuất hàng loạt bản MP4 mở đầu khác nhau để test A/B trên TikTok.
6. **Hệ thống Sound Design đa lớp & 3 Template Viral 2026**:
   - `vidgen/audio.py` tổng hợp 7 loại SFX không bản quyền (`whoosh`, `pop`, `click`, `tick`, `ding`, `riser`, `impact`), hỗ trợ `"sfx": "rich"` và `"sfx_cues": [{"type": "ding", "at": "cụm từ"}]` neo chính xác theo mốc lời đọc.
   - Bổ sung 3 template mới: `kinetic/dan-koe`, `explainer/vox-grid`, `cinema/higgsfield-reel`, cùng các hàm chuyển động mới trong `runtime.js` (`VG.spring`, `VG.camera`, `VG.spotlight`, `VG.smooth`, `VG.expoOut`, `VG.snapEase`).
7. **Cập nhật & Đồng bộ Bộ Skills (`skills/` ↔ `.claude/skills/` ↔ `.codex/skills/`)**:
   - Cập nhật `skills/gen-video/`, `skills/video/`, bổ sung skill chuyên sâu `skills/higgsfield/` và các slash commands `/edit-video`, `/dissect-video`, đồng bộ đầy đủ sang cả `.claude/skills/` và `.codex/skills/`.

---

## 4. Nghiên cứu Sâu Bộ Lõi Gen-Video Tự do Không Gò Bó Template (Open-Ended Bespoke AI Film Core)

### 4.1 Điểm nghẽn của thế hệ tool cũ (Template cứng & Đồ thị Manim hẹp)
- **Template cứng theo ngành**: Ép mọi chủ đề vào 5–6 khung thẻ cố định (`hook`, `points`, `stat`, `outro`), mỗi cảnh reset lại DOM từ đầu nên video giống chuỗi slide đứng yên hơn là một bộ phim liền mạch.
- **Đóng khung kiểu Manim**: Chỉ mạnh khi vẽ hệ trục toán học/vật lý; hoàn toàn thiếu chất liệu thị giác đời thực cho **90% chủ đề còn lại trên TikTok/Reels/Shorts** (công nghệ/AI/SaaS, tâm lý/kể chuyện, báo chí điều tra, lịch sử/địa chính trị, văn hóa đại chúng, thương hiệu/marketing).

### 4.2 Giải phẫu các Engine AI Motion Không Gò Bó hàng đầu 2026
1. **HeyGen HyperFrames (`heygen-com/hyperframes`)**:
   - Coi trình duyệt HTML/CSS/SVG/Canvas là **timeline đa lớp liên tục** thay vì các trang rời rạc; mọi clip/layer định nghĩa vòng đời `[start .. end]` trên cùng một trục thời gian toàn cục `T`, render xác định từng khung hình qua CDP.
2. **Jitter / Hera / Claude Motion Skills**:
   - Không bắt người dùng chọn template trước: AI đóng vai **Art Director**, chọn bảng màu + chất liệu nền (giấy báo editorial, zine halftone, kính tối aurora, swiss grid, terminal) phù hợp linh hồn chủ đề, phối hợp **Kinetic Typography** (slam spring, line-mask reveal, bút dạ quang quét chữ) với **chuyển cảnh năng lượng cao** (whip-pan, camera flash, shutter snap, zoom-through).
3. **Ngôn ngữ Thị giác Đa chất liệu (Mixed-Media & UI Storytelling) thống trị TikTok/Reels 2026**:
   - **UI & Digital Mockups sống động**: Thanh tìm kiếm gõ từng ký tự trực tiếp, con trỏ chuột bay vào bấm tạo vòng sóng ripple, cửa sổ trình duyệt/điện thoại, luồng hội thoại chat đối đáp nảy theo giọng đọc, cửa sổ code/terminal.
   - **Editorial & Zine Collage**: Bài báo cắt dán quét bút dạ quang vàng đúng cụm từ đang đọc, ảnh/video khung Polaroid dán băng keo giấy, mảnh giấy xé răng cưa (`tornNote`), nhãn dán die-cut (`sticker`) bật nảy.
   - **3D CSS Perspective Camera (`perspective` + trục `Z` + Depth-of-Field)**: Đặt các mặt phẳng ở độ sâu `Z` khác nhau và bay camera mượt mà xuyên qua các beat, tự làm mờ hậu cảnh lệch nét (`DoF blur`).

### 4.3 Kiến trúc `Bespoke AI Film Core` đã xây dựng cho `gen-video`
1. **`window.__ALL_SCENES` trong `vidgen/compose.py` + `kind` tự do trong `vidgen/spec.py`**:
   - Khi `"template": "bespoke"`, AI đặt tên `kind` hoàn toàn tự do theo beat kịch bản.
   - Mọi phân đoạn đều nhận đầy đủ dữ liệu, mốc từ (`words`) và `media` của **toàn bộ các cảnh trong phim** qua `window.__ALL_SCENES`. Nhờ `T = VG.timing.start + t` liên tục tuyệt đối qua điểm cắt FFmpeg, một file `projects/<slug>/film.js` duy nhất điều khiển camera 3D và hiệu ứng chuyển cảnh mượt qua mọi ranh giới cảnh mà vẫn giữ nguyên render cache từng đoạn!
2. **Thư viện Đạo diễn Mở `templates/_shared/bespoke-engine.js` (`window.BF`) + `bespoke.css`**:
   - **6 hệ mỹ thuật & chất liệu nền thủ tục offline (`BF.THEMES`)**: `'dark-glass'`, `'editorial-paper'`, `'zine-collage'`, `'cinema-noir'`, `'swiss-grid'`, `'cyber-terminal'`.
   - **Sân khấu 3D & Canvas thủ tục**: `BF.world3D` (bay camera `(x,y,z,rx,ry,rz,dof)`), `BF.canvasLayer` (hạt/sóng âm/tia sáng theo `T`), `BF.beat` & `BF.transitions` (`whip`, `flash`, `shutter`, `zoom-in`, `iris`).
   - **Kinetic Type + UI Mockups + Collage**: `BF.type` (`kicker`, `slam`, `maskLines`, `formatCounter`), `BF.ui` (`browser`, `phone`, `searchBar`, `chat`, `codeWindow`, `newsCard`, `metricCard`, `cursor`), `BF.collage` (`polaroid`, `tornNote`, `sticker`), đồng bộ mốc từ toàn cục bằng `BF.cueT(sceneId, 'cụm từ')` và kết hợp trực tiếp với `VG.map`, `VG.lineChart`, `MK.*`.
   - **11 SFX Foley không bản quyền (`vidgen/audio.py`)**: Bổ sung `key` (gõ phím), `shutter` (chụp màn trập), `paper` (xé/lật giấy), `swish` (lướt whip-pan) bên cạnh `whoosh`, `pop`, `click`, `tick`, `ding`, `riser`, `impact`.
   - **Cổng kiểm định va chạm đa độ phân giải (`vidgen qa --widths 320,360,736`)**: Mọi đơn vị quy đổi qua `BF.r(px)` (`rem` theo `--vg-scale`), đảm bảo chữ–chữ, chữ–hình và vùng an toàn TikTok chuẩn xác trên mọi khung hình.

---

## 5. Thực chiến Video Triệu View & Khắc phục Triệt để Lỗi "Đa phần là Chữ" (Visual-First v2)

### 5.1 Đối chiếu thực nghiệm các video viral trong nước & quốc tế
Qua giải phẫu khung hình thực tế của các video triệu view trên TikTok Việt Nam (`BaiLearn` 1,1 triệu views — *16 nên dằn hay rút?*, `Aurora` — *Thể tích con chó gỗ xà cừ*, các bản `Suez` và `Kim loại vs Gỗ`) cùng các kênh Shorts hàng đầu quốc tế (**Zack D. Films**, **Kurzgesagt**, **Fern**, **MagnatesMedia**, **Cleo Abram**):
1. **Quy tắc Sân khấu Tối + 1 Vật thể Trung tâm Phát sáng (`Dark Stage + Glowing Hero Object`)**:
   - Nền tối sâu có lưới mảnh (`#060913`), đèn `spotlight` hướng mắt vào **1 vật thể/cảnh vật có khối 3D-shaded hoặc ảnh/footage thật** chiếm ≥ 75% diện tích khung hình.
2. **Trần chữ cực thấp (Chống quá tải nhận thức)**:
   - Khi tai người xem đã nghe voice và mắt dưới có phụ đề karaoke, phần sân khấu chỉ dùng **1 tiêu đề ngắn (≤ 7 từ)** + **nhãn vật thể (1–3 từ)** + **1 `punchPill` chốt ý (≤ 6 từ)** (tổng **8–18 từ/khung**, không bao giờ vượt 24 từ). Mọi đoạn văn, thẻ báo nhiều câu hoặc tường chat đều làm người xem lướt bỏ.
3. **Nhịp biến đổi Micro-Beat 2,0–2,5 giây**:
   - Một cảnh 10–13 giây bắt buộc tách thành **2–3 pha biến đổi vật lý** (ví dụ: khay cà phê bốc khói truyền tia hạt vàng → đồng xu rơi đổi hóa đơn sang `✓` tắt tia sáng → vọt lên 2 cột 3D đối chiếu `1.0×` vs `≈ 2.0×`).

### 5.2 Ba chốt chặn kỹ thuật đã nâng cấp thẳng vào Lõi
1. **Cổng Chặn Quá Tải Chữ trong `vidgen/qa.py` (`long_text_block` & `text_density_high`)**:
   - Tự động đánh `FAIL` mọi cảnh `bespoke` có khối chữ `> 11` từ hoặc tổng chữ trên sân khấu `> 24` từ (trừ khi bật `--allow-dense-text`), triệt tiêu tận gốc thói quen nhồi chữ của LLM.
2. **Bộ Vật thể 3D-Shaded, Đèn Spotlight & Hạt Vật lý trong `bespoke-engine.js`**:
   - Bổ sung theme mặc định `'midnight-stage'`, `BF.fx.spotlight`, `BF.fx.particles` (`orbit`, `stream`, `embers`, shockwave `burstT`), `BF.svgStage` (shared `<defs>` cấp `document.body` tránh lỗi mất filter/gradient khi ẩn beat), `BF.actors` (`heroMedia`, `mindHead`, `clock3D`, `ringGauge`, `pillarPair`, `orb3D`, `penPad`) và `BF.hud` (`punchPill`, `callout`).
3. **Mở màn tức thì ở Frame `0.00s` (`enter: 'cut'`)**:
   - Đảm bảo khung hình đầu tiên (`t = 0.00s`) luôn hiện rõ vật thể trung tâm làm thumbnail giữ chân người lướt.
