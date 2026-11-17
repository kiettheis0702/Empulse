---
name: edit-video
description: Hậu kỳ & biên tập video chuyên nghiệp chuẩn TikTok/Reels/Shorts bằng `edit_studio` — cắt khoảng lặng, chuyển cảnh `xfade`, chèn B-roll toàn khung hoặc thẻ nổi PiP, phủ màu 3D LUT `.cube` + Film Grain 35mm, dàn dựng 73 SFX Stereo 48kHz CC0, burn phụ đề động trong vùng an toàn, bắt beat nhạc tự động, lập kế hoạch B-roll/VFX Higgsfield 0đ và xuất timeline đa lớp sang CapCut Desktop v9 / DaVinci Resolve / Premiere Pro.
---

# edit-video — Hậu kỳ, SFX, Color Grading & Xuất Timeline Đa Lớp

Skill này điều khiển hệ thống **`edit_studio/`** cùng kho tài nguyên cục bộ đã chuẩn hoá tại `assets/sfx/` (73 âm thanh WAV 48kHz Stereo CC0/MIT), `assets/luts/` (6 preset màu `.cube` 33×33×33) và `assets/overlays/` (Film Grain 35mm, Light Leak Flash, Vignette, TikTok Safe-Zone Guide).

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
5 Profile dựng sẵn (`assets/presets/editing-profiles.json`):
- `empire-edu` *(mặc định giáo dục)*: màu `clean-crisp-edu`, chuyển cảnh `smoothleft`, phụ đề `tiktok-pop`, bộ SFX `double-hit-hook` + `swipe-organic` + `shimmer-aha`, chuẩn `-15 LUFS`.
- `hormozi-fast`: cắt nhanh giữ chân cao, punch-in `1.12x`, phụ đề `hormozi` vàng/trắng, `suckback-vacuum` ngắt nhạc trước câu chốt, chuẩn `-14 LUFS`.
- `dan-koe-minimal`: màu tối `moody-dan-koe` + hạt phim nhẹ, phụ đề `dan-koe`, chuông `reveal-zen`.
- `vox-explainer`: màu phim ấm `kodak-warm-film`, phụ đề hộp mờ `box-pill`, tiếng lật giấy `page-turn-crisp` + `card-place`.
- `higgsfield-cinema-hook`: màu `cinema-teal-orange`, hạt phim 35mm, chuyển cảnh `zoomin`, `sub-boom-cinema` + `whoosh-swish-large`.

### Bước 2: Tự động tạo Phụ đề (nếu chưa có `.srt`) & lập `edit-project.json`
```powershell
# Tự nghe video bằng Whisper-large-v3-turbo GPU Offline (0đ) -> xuất .srt từng chữ (thêm --script nếu có văn bản chuẩn):
& $PY -m edit_studio sub raw_clip.mp4

# Hoặc chạy gộp --auto-sub ngay trong plan / render / export:
& $PY -m edit_studio plan raw_clip.mp4 --auto-sub --profile empire-edu
```
- Mở `work/edit-studio-<slug>/edit-project.json` để thêm `brolls` (`mode`: `"pip_card"` hoặc `"fullscreen"`, `flash_in`: `true/false`), đổi `role = "reveal"` cho đoạn cao trào, hoặc tinh chỉnh `sfx_cues`.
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

### Dựng Montage bắt đúng nhịp trống (Beat-Synced B-Roll)
```powershell
& $PY -m edit_studio montage clip1.mp4 clip2.mp4 anh3.png --music assets/music/tech-synth.mp3 --duration 12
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
