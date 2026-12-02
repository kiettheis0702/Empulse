---
name: edit-video
description: Hậu kỳ & biên tập video chuyên nghiệp chuẩn TikTok/Reels/Shorts bằng `edit_studio` — tải nguồn trực tiếp (`fetch`), bóc phụ đề từng chữ chống ảo giác + đọc soát từ mượn (`sub --script`), tái cấu trúc câu chuyện phi tuyến, tự bám tâm mặt `16:9 -> 9:16` (`auto_focus`), chữ 3D sau lưng người nói (`--hook-behind`), B-roll `split_top` giữ trọn mặt người nói, thẻ đồ hoạ `callouts`, `zoompan` động, phủ màu 3D LUT `.cube` + 73 SFX Stereo 48kHz, xuất video đối chiếu song song (`compare`) và xuất timeline đa lớp sang CapCut v9 / DaVinci / Premiere.
---

# edit-video — Hậu kỳ, SFX, Color Grading & Xuất Timeline Đa Lớp

Skill này điều khiển hệ thống **`edit_studio/`** cùng kho tài nguyên cục bộ đã chuẩn hoá tại `assets/sfx/` (73 âm thanh WAV 48kHz Stereo CC0/MIT), `assets/luts/` (6 preset màu `.cube` 33×33×33), `assets/models/u2netp.onnx` (tách nền người AI & tự căn tâm mặt `16:9 -> 9:16`) và `assets/overlays/` (Film Grain 35mm, Light Leak Flash, Vignette, TikTok Safe-Zone Guide).

## 0. Chế Độ Đạo Diễn Tự Động (Autopilot — Khi người dùng CHỈ đưa video/link và bảo "Edit giúp tôi")

Người dùng **không cần nhớ tên hiệu ứng hay tham số kỹ thuật**. Khi họ chỉ đưa file video hoặc link TikTok/Shorts/YouTube (kèm yêu cầu ngắn gọn kiểu *"edit video này"*, *"/edit-video <file|url>"*), **BẠN phải chủ động đóng vai Đạo diễn Hậu kỳ và tự quyết định trọn gói** theo 6 bước thực chiến sau:

1. **Bước 1A — Tải nguồn (nếu là URL), xem hình `mosaic` & bóc lời thoại từng chữ**:
   - Nếu đầu vào là link TikTok / YouTube Shorts / tập Podcast dài: chạy `.\.venv\Scripts\python -m edit_studio fetch "<URL>" --out work/<slug>/raw.mp4` (kèm `--start` / `--duration` nếu cắt từ tập dài).
   - Chạy `mosaic <video>` mở ảnh lưới `1fps` ra nhìn thực tế từng góc máy và cảnh B-roll có sẵn trong nguồn; chạy `sub <video>` (Whisper GPU Offline 0đ — đã tích hợp chuẩn hoá `-16 LUFS`, chia cửa sổ tại đáy khoảng lặng chống nuốt lời, chặn chuỗi ảo giác `"Hãy subscribe..." / "Ghiền Mì Gõ"` và lưu sidecar `.words.json` chuẩn mili-giây).
2. **Bước 1B (Bắt buộc) — AI Đọc Soát Chính Tả & Từ Mượn (`--script`)**:
   - Đọc toàn bộ file `.srt` vừa bóc: sửa ngay các từ mượn tiếng Anh, tên riêng hoặc từ đồng âm Whisper dễ nghe trại (ví dụ `"wedding final"` / `"với đêm phê nở"` → `"wedding planner"`, `"cô dâu chú lệ"` → `"cô dâu chú rể"`), lưu ra `script-clean.txt` rồi chạy `edit_studio sub <video> --script script-clean.txt --out clean.srt` để khoá chính tả chuẩn 100% lên đúng mốc mili-giây từng chữ.
3. **Bước 2 — Tái cấu trúc câu chuyện (Non-Linear Hook), cắt từ vấp & Tự động phân loại Kiểu Edit hợp nội dung**:
   - Không chỉ cắt khoảng lặng máy móc: nếu câu chuyện gay cấn nằm ở giữa clip thô, hãy chủ động đảo thứ tự `segments` trong `edit-project.json` (ví dụ: *Mở bài gãy gọn → Cao trào sự cố/con số đắt nhất → Bài học đúc kết*), cắt bỏ các từ lặp/ậm ừ giữa câu, khai báo `"source_srt": "clean.srt"` để `remap_captions_to_edited_timeline` tự ánh xạ phụ đề khớp từng vết cắt.
   - **Tự nhận diện thể loại từ ảnh `mosaic` + lời thoại để chọn đúng Kiểu Edit (không cần người dùng nhắc)**:
     - **Xe cộ / Thể thao / Gym / Hành động tốc độ cao (ít thoại hoặc không thoại)** → `--profile katana-velocity` + bật `speed_ramp: "fast_in_slow"` ở các pha chuyển động gắt + khoá `hud_track` lên chủ thể + dậm `impact_shake` / `rgb_glitch` / `freeze_cutout` ở đỉnh cao trào.
     - **Review công nghệ / Tài chính / Kinh doanh / Săn sale có nhắc con số tiền, %, thông số** → `--profile claude-hud-tech` + tự gắn thẻ kính mờ đếm số `counter_card` ngay lúc người nói đọc con số + `hud_track` khi giơ sản phẩm trên tay + chuyển đoạn bằng `rgb_glitch`.
     - **Nhảy (Dance) / Thời trang / Lookbook / Streetwear / Lifestyle cá tính** → `--profile scrapbook-paparazzi` (`reframe: "scrapbook"` khung Polaroid dán băng keo Washi) + `freeze_cutout` nháy flash tách sticker nhân vật ngay nhịp dừng/pose đẹp.
     - **Người dùng gửi kèm 1 video mẫu bảo "làm giống nhịp video này"** → chạy `edit_studio katana <video_mau.mp4> <video_nguon.mp4>` để sao chép nhịp cắt & đỉnh trống 1:1.
     - **Kể chuyện nghề / Phỏng vấn Podcast có chiều sâu** → `--profile vox-explainer` + LUT `cinema-teal-orange` hoặc `kodak-warm-film` + khai thác B-roll thật `split_top` + thẻ `callouts`.
     - **Người nói trực diện năng lượng cao / Bán hàng / Mẹo nhanh** → `--profile hormozi-fast` + `--caption-style neon-glow` hoặc `hormozi` + có thể chêm 1 cú `freeze_cutout` ở câu chốt gắt nhất.
     - **Chia sẻ tư duy sâu lắng / Tối giản nền tối** → `--profile dan-koe-minimal` (giữ nhịp trầm tĩnh, **không** lạm dụng glitch/shake).
     - **Giảng bài / Kiến thức phổ thông / Học thuật** → `--profile empire-edu` (`clean-crisp-edu`, sub `empire-clean` hoặc `tiktok-pop`, ưu tiên rõ chữ – sạch hình).
4. **Bước 3 — Hiệu ứng Hook 2.4s đầu (`--hook-behind` vs Thẻ mở màn), Tự căn mặt `16:9 -> 9:16` & Nhịp Zoom động**:
   - Nhìn ảnh `mosaic`: Nếu 2.4 giây đầu là **người thật nói trước ống kính và phía trên đỉnh tóc có khoảng tường/nền thoáng (`>= 18%` chiều cao)**, rút **cụm 2–3 từ đắt nhất (`<= 13` ký tự)** bật `--hook-behind "<TIÊU ĐỀ>"` để chữ nổi 3D sau chóp tóc mà không bị che chữ. Nếu đầu người nói cao sát mép trên hoặc không có người thật: **tắt** `--hook-behind` và dùng thẻ `callouts` / `hud_track` thay thế.
   - Nếu nguồn ngang `16:9` cắt sang dọc `9:16`: bật `"auto_focus": true` (AI `u2netp.onnx` tự quy đổi tâm người sang toạ độ crop `focus_x`; nếu nguồn có dải đen điện ảnh `2.35:1` thì đặt `zoom >= 1.32` để xoá sạch viền đen), kết hợp xen kẽ `zoom` (`1.0` / `1.08`) và `motion: "push_in"`.
5. **Bước 4 — Đắp B-Roll thực tế (`split_top` giữ mặt), Thẻ `callouts` & Heavy-VFX `vfx_cues` đúng chỗ**:
   - Xoá mọi đoạn hình tĩnh `> 4s` bằng B-roll `mode: "split_top"` (tự giữ mặt người nói ở nửa dưới `50%`) hoặc `fullscreen` + `flash_in: true`, phối hợp `callouts` hoặc `vfx_cues` (`counter_card`, `hud_track`, `freeze_cutout`, `impact_shake`, `rgb_glitch`) đúng theo thể loại đã chọn ở Bước 2 — tuyệt đối **không bật 2 thẻ đồ hoạ trùng cùng một mốc giây**.
6. **Bước 5 — Tự kiểm mắt `.safezone.jpg` + `mosaic` & Xuất video đối chiếu A/B (nếu có bản gốc)**:
   - Luôn chạy `render ... --qa-sheet` + `mosaic <output.mp4>`, **tự mở ảnh `.safezone.jpg` và `mosaic` kiểm tra mắt**: phụ đề nằm gọn trong hộp xanh an toàn (`MarginV = 470`, không rơi xuống vùng đỏ dưới `y > 1480`, không nhân đôi dòng), thẻ `callouts` không chạm mặt, `--hook-behind` không bị che mất chữ.
   - Khi nâng cấp một video đã edit sẵn hoặc cần cho người dùng thấy rõ khác biệt Trước/Sau: chạy `edit_studio compare <ban_goc.mp4> <ban_ai_pro.mp4> --out output/<slug>-compare-ab.mp4` để xuất video đối chiếu song song `1920x1080`.
   - Giao cho người dùng: link file `.mp4`, ảnh `.safezone.jpg`, link `.compare-ab.mp4` (nếu có), file `.review.html`, và nhắc họ có thể đẩy thẳng qua CapCut / bàn dựng web bất cứ lúc nào.

## Khi nào dùng `edit_studio` so với `vidgen`?

| Nhu cầu | Công cụ chuẩn trong repo |
|---|---|
| Tạo video motion graphics từ kịch bản / bài báo / Empire `visual.js` | `python -m vidgen build projects/<slug>/project.json` (skill `gen-video`) |
| Giải phẫu video TikTok mẫu ra nhịp cắt & Beat Sheet | `python -m vidgen dissect <video.mp4>` |
| **Hậu kỳ clip quay thô / talking-head / screen-record / hậu kỳ thêm cho MP4 xuất ra** (chuyển cảnh `xfade`, thẻ PiP B-roll, LUT màu điện ảnh, 73 SFX đa lớp, bắt beat nhạc) | `python -m edit_studio render ...` |
| **Xuất dự án đa track mở trực tiếp trên CapCut Desktop v9, DaVinci Resolve hoặc Premiere Pro** để người dùng tinh chỉnh tay 30 giây cuối | `python -m edit_studio export --format capcut|fcpxml|xml ...` |
| **Lên danh sách khe B-roll & prompt VFX Higgsfield / Seedance / Kling (0đ dry-run)** cho những đoạn hình tĩnh > 4 giây | `python -m edit_studio broll-plan ...` |

## Quy trình chuẩn 5 bước

```powershell
# Môi trường Windows của dự án:
$PY = ".\.venv\Scripts\python"
```

### Bước 1: Kiểm tra môi trường & chọn Profile dựng
```powershell
& $PY -m edit_studio doctor
& $PY -m edit_studio presets
```
8 Profile dựng sẵn (`assets/presets/editing-profiles.json`):
- `empire-edu` *(mặc định giáo dục)*: màu `clean-crisp-edu`, chuyển cảnh `smoothleft`, phụ đề `tiktok-pop`, bộ SFX `double-hit-hook` + `swipe-organic` + `shimmer-aha`, chuẩn `-15 LUFS`.
- `hormozi-fast`: cắt nhanh giữ chân cao, punch-in `1.12x`, phụ đề `hormozi` vàng/trắng, `suckback-vacuum` ngắt nhạc trước câu chốt, chuẩn `-14 LUFS`.
- `dan-koe-minimal`: màu tối `moody-dan-koe` + hạt phim nhẹ, phụ đề `dan-koe`, chuông `reveal-zen`.
- `vox-explainer`: màu phim ấm `kodak-warm-film`, phụ đề hộp mờ `box-pill`, tiếng lật giấy `page-turn-crisp` + `card-place`.
- `higgsfield-cinema-hook`: màu `cinema-teal-orange`, hạt phim 35mm, chuyển cảnh `zoomin`, `sub-boom-cinema` + `whoosh-swish-large`.
- `katana-velocity` *(Heavy-Edit hành động / xe cộ / thể thao / highlight)*: biến tốc `fast_in_slow` (`2.4x` nhòe chuyển động → `0.55x` slow-mo), `sub-boom-cinema` + `whip-snap` + `glitch-digital`, `-14 LUFS`.
- `claude-hud-tech` *(Heavy-Edit công nghệ / tài chính kiểu Devin Jatho & Iman Gadzhi)*: màu tương phản sạch, phụ đề `neon-glow`, bộ đếm kính mờ `counter_card` + khung ngắm `hud_track` + `snap-glass` + `sci-fi-powerup`.
- `scrapbook-paparazzi` *(Heavy-Edit nhảy / thời trang / lifestyle kiểu Y2K Zine)*: khung ảnh Polaroid `reframe: "scrapbook"` dán băng keo Washi trên giấy nhám lưới chấm + đứng hình tách người `freeze_cutout` + `camera-burst-paparazzi`.
Xem bản đồ chi tiết 6 trường phái Heavy-Edit viral 2026 tại [`references/heavy-viral-styles-2026.md`](references/heavy-viral-styles-2026.md).

### Bước 2: Tải nguồn trực tiếp (`fetch`), tạo Phụ đề chống ảo giác (`sub --script`) & lập `edit-project.json`
```powershell
# Tải trực tiếp TikTok / YouTube Shorts / cắt đoạn từ tập gốc 16:9 (tốc độ đa luồng SSD + xuất .meta.json):
& $PY -m edit_studio fetch "<URL>" --start 87 --duration 62 --max-height 1080 --out work/raw-master.mp4

# Tự nghe video bằng Whisper-large-v3-turbo GPU Offline (0đ) -> đọc soát rồi khoá chính tả từng chữ bằng --script:
& $PY -m edit_studio sub work/raw-master.mp4 --out work/raw.srt
& $PY -m edit_studio sub work/raw-master.mp4 --script work/script-clean.txt --out work/clean.srt

# Hoặc chạy gộp --auto-sub ngay trong plan / render / export:
& $PY -m edit_studio plan work/raw-master.mp4 --auto-sub --profile empire-edu
```
- Trong `edit-project.json`, có thể:
  - Đảo thứ tự `segments` phi tuyến (`start`/`end` bất kỳ) kèm `"source_srt": "clean.srt"` và `"auto_focus": true` — hệ thống tự động căn tâm người nói `16:9 -> 9:16`, ánh xạ lại mốc phụ đề theo từng vết cắt và tự dàn dựng SFX.
  - Thêm `brolls` (`path` hoặc `source`, `in_point` hoặc `start`, `mode`: `"split_top"` giữ nguyên mặt người nói ở nửa dưới, `"pip_card"` hoặc `"fullscreen"`, `flash_in`: `true/false`).
  - Thêm `callouts` (`title`, `subtitle`, `timeline_start`, `duration`, `style`: `"glass-gold" | "alert-red" | "emerald-win" | "clean-pill"`, `position`: `"top-center" | "upper-left"`).
  - Bật biến tốc trên từng đoạn `segments[]`: `"speed"` (`0.25..4.0`) hoặc `"speed_ramp": "fast_in_slow" | "slow_in_fast"`, và thêm mảng Heavy-VFX **`vfx_cues`**:
    - `"freeze_cutout"`: Đứng hình tách chủ thể AI bao viền giấy trắng + bóng nhân bản Neon + flash máy ảnh trên nền lưới chấm Halftone chuyển động.
    - `"hud_track"`: Khung ngắm 4 góc tự động bám chuyển động thực `(cx, cy)` của người/xe + tia quét + bảng thông số nhảy số trực tiếp.
    - `"counter_card"`: Thẻ kính mờ thật (`GaussianBlur` nền video dưới) đếm số tăng dần (`$0 -> $1,250,000` / `20,000,000 Đ`) kèm đường biểu đồ Sparkline.
    - `"impact_shake"` / `"rgb_glitch"`: Rung chấn máy quay dậm nhịp trống và tách kênh màu RGB chuyển cảnh.
  - Sao chép 1:1 nhịp cắt, speed-ramp & cú dậm VFX từ một video TikTok viral mẫu sang kho clip thô của bạn (Local Katana 0đ):
    ```powershell
    & $PY -m edit_studio katana viral_ref.mp4 my_clip1.mp4 my_clip2.mp4 --music tech-synth.mp3 --out output/katana-clone.mp4
    ```
- Nếu video dài có đoạn nói liên tục > 4s dễ gây mỏi mắt, tạo kịch bản chèn B-roll (0đ, không gọi API):
  ```powershell
  & $PY -m edit_studio broll-plan work/edit-studio-<slug>/edit-project.json --topic "Lực đẩy Ác-si-mét"
  ```

### Bước 3: Tra cứu & phối thêm SFX từ kho 73 âm thanh (nếu cần)
```powershell
& $PY -m edit_studio sfx hook
& $PY -m edit_studio sfx --category foley_editorial
```
Xem bảng phân vai âm thanh chi tiết tại [`references/sfx-and-color-guide.md`](references/sfx-and-color-guide.md), hoặc mở trực tiếp `assets/sfx/audition.html` trên trình duyệt để nghe thử.

### Bước 4A: Mở Bàn Dựng Live Timeline 2 Chiều (`studio`) hoặc Render MP4 + Kiểm Vùng An Toàn
```powershell
# Mở giao diện Live Timeline trên trình duyệt (nghe trộn SFX 0s bằng WebAudio, vẽ Sóng Âm, cảnh báo đỏ vùng trống >4s, kéo thả 2 chiều AI <-> Người):
& $PY -m edit_studio studio work/edit-studio-<slug>/edit-project.json

# Render MP4 hoàn chỉnh (hỗ trợ cả --caption-style neon-glow và --hook-behind "CHỮ SAU LƯNG NGƯỜI NÓI" bằng AI Cutout u2netp.onnx):
& $PY -m edit_studio render work/edit-studio-<slug>/edit-project.json --caption-style neon-glow --hook-behind "SỰ THẬT GÂY SỐC" --qa-sheet
```
- Bắt buộc mở file `.safezone.jpg` để xác nhận phụ đề và thẻ PiP nằm gọn trong khung xanh lá / xanh dương, không chạm dải nút Like/Share bên phải (`x > 900`) hay thanh caption dưới (`y > 1480`).

### Bước 4B: Hoặc xuất Timeline sang CapCut Desktop / DaVinci / Premiere
```powershell
# Xuất thư mục nháp CapCut v9 (hoặc thêm --install-capcut để chép thẳng vào CapCut trên máy):
& $PY -m edit_studio export work/edit-studio-<slug>/edit-project.json --format capcut --name "Empire-Edit-01"

# Xuất sang DaVinci Resolve / Final Cut Pro (.fcpxml) hoặc Premiere Pro (.xml):
& $PY -m edit_studio export work/edit-studio-<slug>/edit-project.json --format fcpxml
& $PY -m edit_studio export work/edit-studio-<slug>/edit-project.json --format xml
```

### Dựng Montage bắt đúng nhịp trống (`montage`) & Xuất Video Đối Chiếu A/B (`compare`)
```powershell
& $PY -m edit_studio montage clip1.mp4 clip2.mp4 anh3.png --music assets/music/tech-synth.mp3 --duration 12

# Đặt song song Bản Gốc (Trái) vs Bản Edit Studio AI (Phải) trên khung 1920x1080 để so sánh trực quan:
& $PY -m edit_studio compare ban_goc.mp4 ban_edit_ai.mp4 --left-label "BẢN GỐC" --right-label "BẢN EDIT STUDIO AI" --out output/compare-ab.mp4
```

### Cắt Video Dài → Nhiều Shorts Độc Lập Có Duyệt Ngữ Cảnh & Giữ Bảng (`shorts`)
Dành cho bài giảng, podcast hoặc livestream dài 10–60 phút (cũng mở trực quan trên Web Hub `http://127.0.0.1:8888` → tab **3. Hậu Kỳ & SFX** → **Video dài → Shorts**):
```powershell
# 1. Nạp nguồn & lập chỉ mục transcript 1 lần (Whisper GPU 0đ hoặc .srt/.words.json sẵn có) -> gợi ý 3–5 đoạn 30–60s trọn ý:
& $PY -m edit_studio shorts ingest path\to\bai-giang-dai.mp4 --topic "lỗi học sinh thường mắc khi đọc đồ thị" --slug bai-giang-01

# 2. Tìm lại theo chủ đề khác trên transcript đã cache (0s, không chạy lại Whisper) hoặc soát chính tả (--script):
& $PY -m edit_studio shorts search bai-giang-01 --topic "hai xe gặp nhau"
& $PY -m edit_studio shorts script bai-giang-01 --script work/script-clean.txt

# 3. Chỉnh mốc cắt, chọn bố cục dọc (auto_focus | manual_focus | keep_board_blur | split_board) & tạo dải 3 khung nháp 9:16:
& $PY -m edit_studio shorts clip-update bai-giang-01 clip-01 --status approved --framing keep_board_blur
& $PY -m edit_studio shorts framing bai-giang-01 clip-01

# 4. Kết xuất độc lập từng clip đã duyệt (khóa snapshot rN, 1 clip lỗi không chặn clip khác) + xuất CapCut / FCPXML / XML:
& $PY -m edit_studio shorts render bai-giang-01 --approved
& $PY -m edit_studio shorts export bai-giang-01 clip-01 --format fcpxml
```

### Nối thẳng sang bên Gen-Video (`vidgen` <-> `edit_studio`)
1. **Dùng ngay trong `project.json` của `vidgen`**: Đặt `"sfx": "studio"` ở cấp project hoặc gọi bất kỳ ID nào trong 73 SFX tại `scenes[].sfx_cues` (ví dụ `{"type": "shimmer-aha", "at": "kết luận"}`).
2. **Tách riêng các cảnh `vidgen` + giọng sạch + nhạc + SFX đẩy thẳng vào CapCut v9 / Premiere / Resolve, hoặc phủ LUT + `xfade`**:
   ```powershell
   & $PY -m edit_studio from-vidgen projects/<slug>/project.json --export capcut --install-capcut
   & $PY -m edit_studio from-vidgen projects/<slug>/project.json --render --lut cinema-teal-orange --xfade smoothleft --qa-sheet
   ```

## Quy tắc bắt buộc (Hard Rules từ thực chiến)
1. **Không tự động gọi API trả phí** (Higgsfield, fal.ai, OpenAI, Gemini): Luôn chạy `broll-plan` ở chế độ cục bộ 0đ trước, trình bày số lượng clip + cấu hình + ước tính chi phí và chờ người dùng duyệt rõ.
2. **Không bao giờ cắt giữa từ & luôn có micro-fade 25ms**: `edit_studio` đã tự động áp `afade` 25ms hai đầu mỗi đoạn cắt cứng để khử sạch tiếng "tách/pop" khi nối jump-cut, đồng thời tự ánh xạ lại mốc `.srt` gốc sang timeline mới sau khi cắt khoảng lặng (`remap_captions_to_edited_timeline`).
3. **4 Bố cục hiển thị B-Roll (`mode`)**: Chọn linh hoạt giữa `fullscreen` (toàn màn hình), `pip_card` (thẻ nổi viền trắng phần trên), `split_top` (chia đôi 50/50: hình minh hoạ nửa trên, người nói nửa dưới), hoặc giữ A-roll `focus_x` (`0.0..1.0` để bám mặt người nói khi cắt từ ngang `16:9` sang dọc `9:16`).
4. **Duyệt khung hình bằng trang `*.review.html` & `--qa-sheet`**: Mỗi lần `render` đều sinh kèm file `.review.html` để người dùng bấm ghim nhận xét theo đúng mốc giây (`@ t=3.42s`) và copy gửi lại cho agent; luôn bật `--qa-sheet` khi giao bản dọc TikTok/Reels/Shorts.
5. **Quản lý kho B-Roll cá nhân & Mosaic 1fps**:
   - Lập chỉ mục thư mục clip cá nhân một lần để tìm bằng `grep` mà không cần mở từng video: `& $PY -m edit_studio broll-index <thu_muc_clip>`
   - Trích lưới ảnh `4×6` ở `1fps` (24 giây/tấm) để soi nhanh toàn bộ diễn biến video mẫu: `& $PY -m edit_studio mosaic <video.mp4>`
