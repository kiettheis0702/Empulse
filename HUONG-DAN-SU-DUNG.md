# Cẩm Nang Sử Dụng Toàn Dự Án `gen-video` (Từ Ý Tưởng → Giọng Đọc → Video → Hậu Kỳ CapCut/TikTok)

## Tìm lại video đã dựng

Nháy đúp **[Kho video.cmd](Kho%20video.cmd)** để cập nhật danh sách và mở kho trong trình duyệt. Có thể mở thẳng [trang tìm video](output/00%20-%20Kho%20video/00%20-%20Tìm%20video.html) khi đã cập nhật. Kho chạy trên máy và không cần bật Studio Hub.

- **Mới nhất** hiển thị một bản mỗi dự án, xếp theo thời gian sửa tệp video, bỏ qua bản thử, so sánh và bản cũ có đánh dấu. Chọn một video để xem các phiên bản, chép đường dẫn hoặc lấy phụ đề nếu có. Đây là thứ tự xuất tệp, chưa xác nhận duyệt đăng.
- Gõ tên bài có dấu hoặc không dấu, tên tệp hoặc tên giọng trong tên tệp. Ví dụ `qua khu hoan thanh` hoặc `ngoc huyen`. Khi tìm kiếm, mỗi dự án hiện bản khớp gần nhất. Chọn **Tất cả** để thấy từng tệp.
- Trong [thư mục kho](output/00%20-%20Kho%20video/), **01 - Mới nhất** chỉ chứa video. **02 - Theo dự án** nhóm theo kênh và bài, kèm các phiên bản, bản thử và phụ đề. Các tệp là liên kết cứng trên cùng ổ đĩa. Hãy sao chép ra nơi khác trước khi chỉnh sửa vì ghi đè nội dung qua liên kết có thể thay đổi tệp gốc.

Các lệnh dựng, hậu kỳ và lồng tiếng của dự án cập nhật kho khi xuất video vào `output/` hoặc `exports/`. Với tệp chép tay hay script riêng, mở lại **Kho video.cmd**. Để giữ nhiều lần xuất, dùng tên như `bai-hoc.v1.mp4`, `bai-hoc.v2.mp4` và `bai-hoc.preview.mp4`. Kho không lưu lịch sử khi ghi đè cùng tên.

Tài liệu này gom trọn cách dùng **cả 3 phân hệ** đang có trong dự án để bạn tra cứu tại một nơi duy nhất:

| Phân hệ | Nhiệm vụ chính | Môi trường chạy | Khi nào dùng? |
|---|---|---|---|
| **🌐 Unified Studio Hub (`studio_hub`)** | **Giao diện Web tổng hợp cả 3 phân hệ** tại 1 cổng duy nhất (`http://127.0.0.1:8888`): xem video mẫu, duyệt 57 template + Bespoke 3D, nghe 11 giọng clone 48kHz, thử 73 SFX, 6 LUT màu, đọc thử giọng, chạy kiểm định & đẩy sang CapCut. | Nháy đúp **`run_studio_hub.bat`** *(hoặc `.venv\Scripts\python -m studio_hub --port 8888` / `python -m vidgen ui`)* | **Mở đầu tiên khi muốn nhìn toàn cảnh dự án có gì & bấm thao tác trực quan trên trình duyệt.** |
| **1. Tạo Video (`vidgen`)** | Biến ý tưởng / kịch bản / link bài báo thành video motion graphics dọc `9:16` (Bespoke 3D + 57 mẫu + chuẩn giáo dục **Empire**), giải phẫu video mẫu, test nhiều Hook mở đầu. | `.venv\Scripts\python -m vidgen ...` | Khi cần **dựng mới phần hình** (sơ đồ động, thẻ thông tin, bản đồ, so sánh, bài giảng Toán/Lý/Anh). |
| **2. Phòng Thu Giọng (`voice_studio`)** | Clone giọng tiếng Việt 48 kHz / 24-bit từ bất kỳ file video/ghi âm, tự đọc chuẩn công thức Toán–Lý & từ tiếng Anh xen kẽ, lọc câu đọc ngọng tự động. | Nháy đúp `voice_studio\run_studio_ui.bat` *(hoặc `D:\AI\VoiceStudio\.venv\Scripts\python.exe -m voice_studio ...`)* | Khi cần **giọng đọc chất lượng cao / giọng clone riêng** thay cho giọng TTS miễn phí mặc định. |
| **3. Hậu Kỳ & SFX (`edit_studio`)** | Cắt khoảng lặng video thô, chuyển cảnh `xfade`, chèn thẻ nổi B-roll PiP, phủ màu 3D LUT `.cube` + hạt phim 35mm, tự phối **73 tiếng SFX phòng thu**, bắt beat nhạc, và **xuất thẳng nháp đa lớp vào CapCut Desktop v9.6**. | `.venv\Scripts\python -m edit_studio ...` | Khi cần **edit clip quay điện thoại / quay màn hình**, hoặc **đánh bóng hậu kỳ & đẩy sang CapCut** sửa tay 30 giây cuối. |

### 🚀 Mở Nhanh Giao Diện Tổng Hợp Cả 3 Phân Hệ (1 Cổng Duy Nhất)
Nháy đúp **`run_studio_hub.bat`** ở thư mục gốc dự án, hoặc chạy trên PowerShell:
```powershell
.\.venv\Scripts\python -m studio_hub --port 8888
# (Hoặc gõ tắt: .\.venv\Scripts\python -m vidgen ui --port 8888)
```
Trình duyệt sẽ mở `http://127.0.0.1:8888` gom đủ **Tổng quan năng lực**, **Bàn Gen Video**, **Phòng Thu Giọng 48kHz**, **Bàn Hậu Kỳ + 73 SFX + CapCut**, kèm nút bật nhanh cổng phụ `:7865` (Gradio) và `:8765` (Live Timeline 2 chiều).

---

## Cách 1: Dùng Nhanh Nhất Qua AI Agent — KHÔNG Cần Nhớ Lệnh Hay Hiệu Ứng!

Bạn **không cần thuộc bất kỳ tên hiệu ứng hay câu lệnh code nào**. Cứ mở dự án bằng AI (Claude Code / Codex / Antigravity) — hệ thống đã ghi cứng quy trình **Đạo diễn Tự động (Autopilot)** vào `AGENTS.md`, `CLAUDE.md` và `skills/edit-video/SKILL.md`:

### A. Mặc định nhàn nhất: Chỉ đưa file và bảo "Edit"
> *"Edit cho tôi video `D:\clip.mp4`"* (hoặc gõ `/edit-video D:\clip.mp4`)

→ AI sẽ **tự động làm hết từ A–Z** mà không hỏi vặn vẹo:
1. Tự trích ảnh xem mặt khung hình (`mosaic`) + tự nghe tiếng Việt tạo phụ đề từng chữ bằng GPU (`Whisper-v3-Turbo`).
2. Tự đoán thể loại nội dung để chọn bộ màu LUT `.cube` + kiểu chữ nhảy phù hợp nhất.
3. Tự kiểm tra 2.4 giây đầu: nếu thấy người thật ngồi nói, tự rút tiêu đề đắt nhất nhét **SAU LƯNG người nói** (`--hook-behind`); nếu quay ngang thì tự bám khung vào mặt người nói.
4. Tự cắt bỏ khoảng lặng, phối kho **73 SFX phòng thu 48kHz**, tự mở ảnh `.safezone.jpg` kiểm vùng an toàn TikTok rồi giao cho bạn file `.mp4` + trang `.review.html`.

### B. Khi bạn muốn "gọi món thêm" bằng lời nói bình thường (Thực đơn 5 câu ngắn)
Nếu xem xong muốn đổi theo ý thích riêng, bạn chỉ cần nhắn tự nhiên bằng tiếng Việt:
- *"Đổi sang kiểu **chữ phát sáng** giúp tôi"* → AI bật `neon-glow`.
- *"Đặt chữ **[TIÊU ĐỀ]** nằm **sau lưng người nói** ở đầu video"* → AI chạy tách nền `--hook-behind`.
- *"Mở **bàn dựng trên web** để tôi tự kéo nghe thử SFX"* → AI bật `edit_studio studio` (`http://127.0.0.1:8765`).
- *"Đẩy bản này **vào CapCut** để tôi chỉnh tay thêm"* → AI chạy `export --format capcut --install-capcut`.
- *"Làm video mới từ bài báo / chủ đề ..."* → AI tự chuyển sang bộ `gen-video` + `voice_studio`.

> **Nguyên tắc an toàn chi phí**: Mặc định toàn bộ lệnh đều chạy miễn phí trên máy. Mọi tính năng gọi API trả phí (Higgsfield, fal.ai, OpenAI, Gemini trả phí) đều phải dừng ở bước báo cáo kế hoạch (`plan` / `broll-plan` = `0đ`) chờ bạn duyệt rõ rồi mới chạy.

---

## Cách 2: Tự Chạy Trực Tiếp Từng Phân Hệ (Copy–Paste Trên PowerShell)

Mở PowerShell tại thư mục gốc `c:\Users\ADMIN\Documents\ChatGPT\gen-video` và gán biến tắt một lần:

```powershell
$PY = ".\.venv\Scripts\python"
```

---

### PHẦN A — Phòng Thu Giọng Đọc & Clone Giọng (`voice_studio`)

#### 1. Dùng giao diện Web trực quan (Dễ nhất)
Nháy đúp trực tiếp vào file **`voice_studio\run_studio_ui.bat`** trong thư mục dự án (hoặc chạy lệnh dưới đây), sau đó mở trình duyệt vào `http://127.0.0.1:7865`:

```powershell
D:\AI\VoiceStudio\.venv\Scripts\python.exe -m voice_studio ui
```
- **Tab 1 (Clone 1 Chạm)**: Kéo thả bất kỳ file `.mp4` / `.mp3` / `.wav` (có nhạc nền cũng được, máy tự tách nhạc) → Dán lời thoại → Bấm **Tạo Voice 48 kHz Ngay**.
- **Tab 2 (Kho Giọng)**: Lưu lại giọng của giáo viên / MC để dùng lâu dài.
- **Tab 3 (Project `gen-video`)**: Chọn thẳng file `projects/<ten-bai>/project.json` để lồng toàn bộ giọng đọc + căn sẵn từng chữ cho video.

#### 2. Hoặc chạy bằng lệnh nhanh
```powershell
# Xem danh sách giọng đang có trong kho
D:\AI\VoiceStudio\.venv\Scripts\python.exe -m voice_studio voices

# Đọc thử 1 câu (hỗ trợ cả công thức <math>...</math> và từ tiếng Anh <en>...</en>)
D:\AI\VoiceStudio\.venv\Scripts\python.exe -m voice_studio speak --voice empire-nam --engine voxcpm2 --text "Áp suất khí quyển quanh ta lớn đáng kinh ngạc!"

# Sinh trọn bộ giọng đọc + chia cảnh + phụ đề SRT cho 1 project video
D:\AI\VoiceStudio\.venv\Scripts\python.exe -m voice_studio project projects/empire-visao-01-kim-loai-go/project.json --voice empire-nam

# Lồng tiếng khóa cứng từng mốc khung hình + tăng tốc TikTok (1.15x) + ducking SFX (-14.3 LUFS) cho video đã dựng sẵn
.\voice_studio\vs.ps1 dub projects\english9-motion\mai_motion_cues.json --voice ngoc-huyen-2-0 --tempo 1.15
```

---

### PHẦN B — Tạo Video Motion Graphics & Giáo Dục Empire (`vidgen`)

```powershell
# 1. Kiểm tra máy đã đủ FFmpeg, Chrome, Font chữ chưa
& $PY -m vidgen doctor

# 2. Xem danh sách 45+ mẫu giao diện (news, education, tech, finance, whiteboard, compare, cinema...)
& $PY -m vidgen templates

# 3. Kiểm tra trước kế hoạch tạo video (xem có tốn API trả phí nào không — cam kết 0đ, không gọi mạng)
& $PY -m vidgen plan projects/showcase-kinds/project.json

# 4. Dựng bản xem trước siêu nhanh (nửa độ phân giải, 12fps) để duyệt bố cục & lời đọc
& $PY -m vidgen build projects/<ten-project>/project.json --preview

# 5. Chỉ dựng lại đúng 1 cảnh đang sửa (ví dụ cảnh mở đầu `hook`) cho đỡ chờ lâu
& $PY -m vidgen build projects/<ten-project>/project.json --scene hook --preview

# 6. Dựng bản chính thức Full HD dọc (1080x1920, 30fps) -> xuất ra thư mục `output/`
& $PY -m vidgen build projects/<ten-project>/project.json

# 7. (Riêng dòng Empire) Chạy bộ kiểm duyệt chữ đè hình + giải mã khung MP4 thật trước khi bàn giao
& $PY tools/empire_review.py projects/<ten-project>/project.json
& $PY tools/mp4_sheet.py output/<ten-project>.mp4
```

**Hai lệnh mở rộng rất mạnh của `vidgen`:**
```powershell
# Dựng cùng lúc 3 phiên bản câu mở đầu (Hook A/B/C) trên cùng 1 thân video để test xem câu nào hút view hơn
& $PY -m vidgen hooks projects/<ten-project>/project.json

# Giải phẫu 1 video TikTok mẫu bất kỳ -> xuất ảnh bảng nhịp cắt `beat-sheet.jpg` + `EDIT-ANATOMY.md`
& $PY -m vidgen dissect duong_dan_video_mau.mp4
```

---

### PHẦN C — Hậu Kỳ Chuyên Nghiệp, Kho 73 SFX, Màu LUT & Xuất CapCut (`edit_studio`)

#### 1. Mở kho tài nguyên đã lưu sẵn trên máy
- **Nghe thử 73 tiếng SFX trên trình duyệt**: Mở trực tiếp file `assets\sfx\audition.html` bằng Chrome (bấm nghe thử từng tiếng `whoosh`, `bass-impact`, `suckback-vacuum`, `shimmer-aha`, `page-turn`, `clock-countdown`... và bấm 1 nút copy mã).
- **Xem danh sách 5 Phong cách dựng (Profiles) & 6 Bộ màu 3D LUT (`.cube`)**:
  ```powershell
  & $PY -m edit_studio doctor
  & $PY -m edit_studio presets
  & $PY -m edit_studio sfx hook
  ```
  *5 Profile có sẵn*:
  - `empire-edu`: Sáng rõ, chuyển cảnh mượt `smoothleft`, tiếng lật sách & chuông sáng `shimmer-aha` cho giáo dục.
  - `hormozi-fast`: Nhịp dồn dập, zoom `1.12x`, chữ in hoa nổi bật, hút chân không ngắt nhạc trước câu chốt.
  - `dan-koe-minimal`: Nền tối điện ảnh trầm, hạt phim nhẹ, chữ tối giản sang trọng.
  - `vox-explainer`: Màu phim ấm `kodak-warm-film`, phụ đề hộp mờ kiểu phóng sự giải thích.
  - `higgsfield-cinema-hook`: Màu điện ảnh `cinema-teal-orange`, hạt phim 35mm, chuyển cảnh phóng sâu `zoomin` + trầm `sub-boom`.

#### 2. Tự động Nghe Video Tạo Phụ Đề (0đ bằng GPU) & Edit Hoàn Chỉnh
```powershell
# A. Nếu bạn CHỈ muốn tự động bóc lời từ video/ghi âm ra file phụ đề `.srt` chuẩn từng chữ (chạy bằng Whisper-v3-Turbo GPU trên ổ D:, miễn phí 100%):
& $PY -m edit_studio sub video_tho.mp4

# (Mẹo cực mạnh: Nếu có sẵn kịch bản chữ chuẩn tên riêng/công thức, truyền thêm --script để giữ đúng 100% chính tả mà vẫn khớp mili-giây giọng đọc!)
& $PY -m edit_studio sub video_tho.mp4 --script kich_ban_chuan.txt

# B. Tự nghe tạo sub (`--auto-sub`) + Chữ lớn nằm SAU LƯNG người nói 2.4s đầu (`--hook-behind`) + Phụ đề phát sáng (`neon-glow`) + phối SFX:
& $PY -m edit_studio render video_tho.mp4 --auto-sub --caption-style neon-glow --hook-behind "SỰ THẬT BẤT NGỜ" --profile empire-edu --qa-sheet

# C. Mở Bàn Dựng Live Timeline 2 Chiều ngay trên trình duyệt (`http://127.0.0.1:8765`):
# (Nghe thử trộn SFX 0 giây không chờ render + hiện Sóng Âm + tô đỏ vùng trống >4s + kéo thả chuột + tự nhảy live khi AI sửa!)
& $PY -m edit_studio studio video_tho.mp4 --auto-sub
```
*(Mở file `output\...-pro.safezone.jpg` để kiểm vùng an toàn TikTok, và mở **`output\...-pro.review.html`** trên trình duyệt để tua xem timeline đa lớp, bấm **Ghim nhận xét đúng giây cần sửa** rồi bấm 1 nút copy gửi lại cho AI!).*

**Thêm 2 tiện ích quản lý kho B-Roll cá nhân & soi nhanh video:**
```powershell
# Quét 1 lần thư mục chứa clip quay điện thoại / ảnh của bạn -> tạo bảng ảnh 3x2 (`BROLL-LIBRARY.md`) để AI tự tìm cảnh khớp lời thoại
& $PY -m edit_studio broll-index "D:\Kho-Clip-Quay-San"

# Trích lưới ảnh 1 giây/khung (24 giây trên 1 tấm ảnh 4x6) để soi toàn bộ diễn biến của bất kỳ video nào
& $PY -m edit_studio mosaic video_bat_ky.mp4
```

#### 3. Đẩy thẳng Timeline Đa Lớp vào CapCut Desktop v9.6 (hoặc Premiere / DaVinci)
Khi bạn muốn AI cắt sẵn khoảng lặng, đặt sẵn phụ đề, xếp sẵn B-roll và rải sẵn 15–20 tiếng SFX đúng nhịp, nhưng muốn **tự tay mở CapCut tinh chỉnh lần cuối**:

```powershell
# Đẩy thẳng bản nháp mới vào trong ứng dụng CapCut Desktop trên máy (mở CapCut lên là thấy ngay!)
& $PY -m edit_studio export video_tho.mp4 --profile hormozi-fast --srt video_tho.srt --format capcut --name "Du-An-TikTok-01" --install-capcut

# Hoặc xuất chuẩn XML cho DaVinci Resolve (.fcpxml) / Adobe Premiere Pro (.xml)
& $PY -m edit_studio export video_tho.mp4 --format fcpxml
& $PY -m edit_studio export video_tho.mp4 --format xml
```

#### 4. Lên kế hoạch chèn B-Roll & Hiệu ứng VFX Higgsfield (0đ — An toàn tuyệt đối)
```powershell
# Tự dò các đoạn nói liên tục > 4 giây dễ gây chán -> trích ảnh gốc + viết sẵn prompt Higgsfield / Seedance + gợi ý Pexels miễn phí
& $PY -m edit_studio broll-plan video_tho.mp4 --topic "Tàu thép nổi trên mặt nước"
```
Kết quả nằm ở `work\edit-studio-...\broll-plan\BROLL-STORYBOARD.md`.

#### 5. Dựng Montage bắt đúng nhịp trống (Beat-Synced B-Roll)
```powershell
# Tự động nghe nhịp trống trong bài nhạc và cắt chuyển chuỗi video/ảnh khớp đúng phách nhạc
& $PY -m edit_studio montage canh1.mp4 canh2.mp4 anh3.png --music assets/music/tech-synth.mp3 --duration 12
```

---

## Quy Trình Phối Hợp "Combo 3 Bước" Ra Video Xịn Nhất

Khi làm một video đầu tư kỹ từ đầu đến cuối, kết hợp cả 3 mảng theo đúng thứ tự này:

1. **Bước 1 — Chốt Giọng Chuẩn (`voice_studio`)**:
   Mở `voice_studio\run_studio_ui.bat` (hoặc CLI `voice_studio project ...`) tạo giọng đọc 48 kHz không ngọng, đúng thuật ngữ Toán/Lý/Anh.
2. **Bước 2 — Dựng Hình & Chuyển Động Kể Chuyện (`vidgen`)**:
   - **Mặc định tự động**: Mọi lệnh `vidgen build` giờ đã **tự động bật sẵn `"sfx": "studio"`** (tự lồng tiếng trống mở màn, tiếng lướt cảnh sớm 80ms, tiếng lật trang/bật số liệu và tiếng `shimmer-aha` chốt đáp án từ kho 73 SFX 48kHz thật mà không cần khai báo gì thêm!). Bạn chỉ cần thêm `scenes[].sfx_cues` nếu muốn chỉ định hiệu ứng riêng tại một chữ cụ thể.
   - Chạy `vidgen build projects/<slug>/project.json` để render đồ hoạ chuyển động sắc nét, kiểm bằng `tools/mp4_sheet.py`.
3. **Bước 3 — Nối Thẳng Project `vidgen` Sang Hậu Kỳ / CapCut (`from-vidgen`)**:
   - **Tách riêng từng cảnh + giọng sạch + nhạc nền + các lane SFX đẩy thẳng vào CapCut Desktop v9.6**:
     ```powershell
     & $PY -m edit_studio from-vidgen projects/<slug>/project.json --export capcut --install-capcut
     ```
   - **Hoặc phủ thêm bộ màu LUT `.cube` + chuyển cảnh `xfade` + xuất ảnh kiểm vùng an toàn TikTok**:
     ```powershell
     & $PY -m edit_studio from-vidgen projects/<slug>/project.json --render --lut clean-crisp-edu --xfade smoothleft --qa-sheet
     ```

---

## Bản Đồ Thư Mục Cần Nhớ

```text
gen-video/
├── HUONG-DAN-SU-DUNG.md          <-- File hướng dẫn tổng bạn đang đọc
├── projects/<slug>/              <-- Nơi đặt kịch bản `project.json` & `visual.js` của từng video
├── output/                       <-- Nơi nhận video `.mp4`, phụ đề `.srt` và ảnh kiểm `.safezone.jpg`
├── exports/                      <-- Nơi nhận bản nháp xuất sang CapCut / Premiere / DaVinci
├── assets/
│   ├── sfx/audition.html         <-- Mở bằng Chrome để nghe thử & chọn từ kho 73 SFX 48kHz
│   ├── luts/                     <-- 6 file màu `.cube` (import được vào CapCut/Premiere)
│   ├── overlays/                 <-- Hạt phim 35mm, chớp sáng Light Leak, khung Safe-Zone TikTok
│   ├── presets/                  <-- 5 cấu hình phong cách edit (`editing-profiles.json`)
│   └── music/                    <-- Nhạc nền `.mp3` / `.wav`
├── vidgen/                       <-- Bộ máy tạo video từ kịch bản (Trụ cột 1)
├── voice_studio/                 <-- Bộ máy clone giọng & TTS 48kHz (Trụ cột 2 — kèm `run_studio_ui.bat`)
├── edit_studio/                  <-- Bộ máy hậu kỳ, phối SFX, màu LUT & xuất NLE (Trụ cột 3)
├── skills/                       <-- Bộ kỹ năng hướng dẫn cho AI (`gen-video`, `edit-video`, `video`...)
└── docs/                         <-- Tài liệu chuyên sâu từng mảng (`EDIT-VIDEO-ARCHITECTURE-2026.md`, `VOICE-PIPELINE-HIEN-TAI.md`, `REMOTION.md`)
```

> **Lưu ý nhỏ**: Hai thư mục `work/` (file nháp trung gian/cache) và `output/` do máy tự sinh ra — không cần sửa tay bên trong `work/`. Nếu muốn giải phóng ổ cứng sau khi đã lấy file `.mp4` cuối, bạn có thể xoá các thư mục con cũ trong `work/` bất cứ lúc nào.
