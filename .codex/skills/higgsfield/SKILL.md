---
name: higgsfield
description: Quy trình tích hợp Higgsfield AI (Cinema Studio v4, Katana VFX, Shorts Studio, Soul V2/Soul ID, DoP, Seedance, Kling) với Claude Code / Codex và pipeline vidgen (MCP, CLI, REST API, Image-First sang Image-to-Video, kiểm soát chi phí). Dùng khi người dùng nhắc "Higgsfield", "Katana", "Cinema Studio", "Soul ID", "tạo video AI điện ảnh", "B-roll AI", hoặc "Image-to-Video".
---

# Higgsfield AI + `vidgen` — Cinema Studio, Katana & Shorts Workflow

Skill này giúp agent điều phối **Higgsfield AI** (cùng cổng dự phòng `fal.ai`) để sinh cảnh video điện ảnh, B-roll dọc 9:16 và Motion Poster, rồi ghép vào pipeline `vidgen` để phủ chữ tiếng Việt (`Be Vietnam Pro`), giọng đọc, nhạc ducking và phụ đề karaoke sắc nét.

## Quy tắc Chi phí & An toàn Bắt buộc

1. **Mọi lượt gọi Higgsfield API (`api.higgsfield.ai`), Higgsfield MCP hoặc `fal.ai` đều tiêu tốn credits/USD trả trước** (tách biệt với thuê bao web `higgsfield.ai`).
2. **TUYỆT ĐỐI KHÔNG tự ý gọi API trả phí** để thử kết nối, sinh nháp hay chạy lại nhiều biến thể khi chưa được người dùng duyệt.
3. Trước khi chạy `vidgen build` cho bất kỳ `project.json` nào có `"video_prompt"` hoặc provider trả phí:
   ```powershell
   .venv\Scripts\python -m vidgen plan projects/<slug>/project.json
   ```
   Báo rõ cho người dùng số lượt gọi chưa cache, model, thời lượng và chờ người dùng xác nhận rồi mới build.

---

## 3 Cách Kết Nối Higgsfield

| Phương thức | Cấu hình | Khi nào dùng |
|---|---|---|
| **1. Tích hợp sẵn trong `vidgen`** *(Khuyên dùng cho dự án này)* | Đặt biến môi trường `HF_KEY="KEY_ID:KEY_SECRET"` (hoặc `HF_API_KEY` + `HF_API_SECRET`) | Tự động gửi job bất đồng bộ, gắn `Idempotency-Key` chống trừ tiền đúp, tải MP4 và cache theo hash trong `work/<slug>/assets/`. |
| **2. Higgsfield MCP Server** | Kết nối MCP endpoint `https://mcp.higgsfield.ai/mcp` trong Claude / Cursor | Khi muốn duyệt catalog model, kiểm tra số dư tài khoản hoặc thử nghiệm tương tác trực tiếp trong khung chat, rồi lưu file về `projects/<slug>/media/`. |
| **3. Higgsfield CLI chính thức** | `npm install -g @higgsfield/cli` → `higgsfield auth login` | Khi muốn chạy lệnh lẻ trên terminal và trỏ `image.path` vào file MP4/PNG xuất ra. |

Kiểm tra nhanh trạng thái môi trường: `.venv\Scripts\python -m vidgen doctor`.

---

## Quy trình Chuẩn "Image-First → Cinema Video → Code Typography"

Tránh gọi thẳng Text-to-Video cho cảnh phức tạp (tốn credits mà dễ lệch bố cục hoặc sai chữ tiếng Việt). Làm đúng 3 bước:

### Bước 1: Khóa ảnh gốc (Keyframe / Poster Still)
- Sinh hoặc chọn 1 ảnh dọc `9:16` không chứa chữ nhỏ (`soul-cinema`, `nano-banana`, `gpt-image-1`, hoặc ảnh sản phẩm thật) lưu tại `projects/<slug>/media/shot1.png`.
- Nếu nhân vật xuất hiện xuyên suốt nhiều cảnh, dùng định danh **Soul ID** (`@ten_nhan_vat` đã train trên Higgsfield).

### Bước 2: Biến ảnh thành chuyển động bằng `video_prompt` (Image-to-Video)
Khai báo trong `project.json` (ưu tiên dùng kèm template `cinema/higgsfield-reel` hoặc `cinematic/video-bg`):

```json
{
  "title": "Vì sao giày chạy carbon giúp phá kỷ lục?",
  "template": "cinema/higgsfield-reel",
  "sfx": "rich",
  "videos": {
    "provider": "higgsfield",
    "model": "dop",
    "optics": "35mm_anamorphic",
    "aperture": "f/1.4",
    "style_preset": "soul_cinema",
    "duration": 5
  },
  "scenes": [
    {
      "id": "hook",
      "kind": "hook",
      "title": "Tấm sợi carbon\nẩn dưới đế giày",
      "subtitle": "Cơ chế lò xo đẩy bàn chân về phía trước.",
      "narration": "Bên dưới lớp bọt siêu nhẹ này là một tấm sợi carbon uốn cong hoạt động như lò xo.",
      "image": {
        "video_prompt": "Raindrops splashing in slow motion as a runner's foot strikes wet asphalt at night, neon reflections",
        "keyframe": "media/shoe-keyframe.png",
        "camera": "dolly_in"
      }
    }
  ]
}
```

### Bước 3: Phủ chữ & Âm thanh bằng `vidgen`
- Không bao giờ yêu cầu model video AI tự viết chữ tiếng Việt lên video. Để `vidgen` render lớp tiêu đề, số liệu và phụ đề karaoke bằng font `Be Vietnam Pro` sắc nét ở vùng an toàn TikTok (`y < 1540`, `x < 940`).

---

## Bảng Tham Số Cinema Studio v4, Soul & Katana trong `vidgen`

 Bộ biên dịch `vidgen/providers.py:compile_cinema_prompt()` tự động dịch các khóa ngắn gọn sau sang cú pháp chuẩn của Higgsfield:

- **`model` (Higgsfield Video)**:
  - `dop` (`higgsfield-ai/dop/standard` — điều khiển chuyển động máy quay chuẩn đạo diễn hình ảnh)
  - `soul-video` (`higgsfield-ai/soul-cinema/video` — chất liệu da, vải và ánh sáng điện ảnh thực)
  - `seedance` (`bytedance/seedance-2.0` — chuyển động mượt, chi phí tối ưu cho TikTok)
  - `kling` (`kling-ai/kling-v3` — cảnh dài, vật lý ổn định)
  - `wan` (`wan-ai/wan-2.2`), `veo` (`google/veo-3.1`), `minimax` (`minimax/hailuo-02`), hoặc ghi trực tiếp `owner/model-id`.
- **`camera` (Chuyển động máy quay — chọn đúng 1 chuyển động chủ đạo mỗi cảnh)**:
  `static`, `dolly_in`, `dolly_out`, `slow_push`, `pan_left`, `pan_right`, `tilt_up`, `tilt_down`, `orbit`, `tracking`, `crane_up`, `helicopter`, `handheld`, `pov`, `robot_arm`, `crash_zoom`, `bullet_time`.
- **`optics` & `aperture` (Thân máy & Ống kính Cinema Studio v4)**:
  `35mm_anamorphic`, `vintage_anamorphic`, `35mm_film`, `vintage_8mm`, `dv_camcorder`, `modern_digital`, `clean_sharp`, `halation_vintage` · Khẩu độ: `"f/1.4"` (xóa phông sâu), `"f/4"`, `"f/11"`.
- **`style_preset` (Màu sắc Soul)**:
  `soul_cinema`, `quiet_luxury`, `hallway_noir`, `cctv`, `fisheye`, `halation_glow`, `afterparty_cam`, `indie_sleaze`.
- **`katana_preset` (Hiệu ứng VFX Katana)**:
  `"@World morphing"`, `"@Act natural"`, `"@Smash and grab"`, `"@Street colossus"`, `"@Wild ride"`.

## Những Lỗi Phổ Biến Cần Tránh
1. **Nhồi 2–3 chuyển động máy quay trong 1 clip 5 giây** → khung hình bị méo ("AI slop"). Chỉ chọn **1 `camera`** duy nhất.
2. **Viết phủ định kiểu `"no hands"` trong Image-to-Video** → model chú ý tới từ "hands" và tự vẽ thêm bàn tay người thò vào khung. `compile_cinema_prompt` đã tự thêm câu neo bố cục dương tính (*"Motion belongs strictly to existing elements in frame; the composition stays anchored"*).
3. **Không kiểm tra 1–2 giây cuối clip AI** → các model I2V hay bị trôi phong cách ở cuối clip; nên giữ cảnh ngắn vừa đủ hoặc cắt bằng `vidgen edit`.
