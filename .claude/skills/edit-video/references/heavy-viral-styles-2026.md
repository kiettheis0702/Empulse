# Bản Đồ 6 Trường Phái Heavy-Edit Viral TikTok 2026 (Claude Code + Higgsfield Katana + Programmatic VFX)

Tài liệu tham chiếu cho `edit_studio` khi người dùng yêu cầu dựng **Heavy Edit** (giữ chân cực mạnh 3 giây đầu, không có khung hình chết, kết hợp AI tách chủ thể `u2netp.onnx`, đồ hoạ HUD bám chuyển động, bộ đếm kính mờ và biến tốc Velocity).

---

## 1. Bảng Phân Loại 6 Trường Phái Heavy-Edit Đang Dẫn Đầu TikTok / Reels / Shorts

| Trường phái viral | Đại diện tiêu biểu | Đặc trưng thị giác & âm thanh cốt lõi | Cấu hình tương ứng trong `edit_studio` |
|---|---|---|---|
| **1. Katana Velocity / Aura Action Edit** | Xe hơi, Drift, Gym, Thể thao mạo hiểm, Highlight sự kiện | Vút nhanh `2.4x` có nhòe chuyển động (`shutter blur`) đập thẳng vào Slow-Mo `0.55x` ngay nhịp Bass Drop + Rung chấn máy quay (`impact_shake`) + Tách kênh màu RGB (`rgb_glitch`) | `--profile katana-velocity` + `segments[].speed_ramp = "fast_in_slow"` + `vfx_cues: ["impact_shake", "rgb_glitch"]` |
| **2. Y2K Paparazzi / Comic Sticker Freeze-Cutout** | Dance (Popping/Hip-hop), Thời trang, Streetwear, Câu chốt Hot-Take | Đứng hình nhân vật giữa chuyển động → AI tách chủ thể bao viền giấy trắng dày + 2 bóng nhân bản Neon (Cyan/Crimson) + Đèn flash máy ảnh (`camera-burst-paparazzi`) + Nền sau chuyển sang lưới chấm Halftone tạp chí vẫn chuyển động | `vfx_cues`: `{"effect": "freeze_cutout", "time": 1.4, "duration": 1.0, "title": "...", "subtitle": "..."}` |
| **3. Sci-Fi / Vision-Pro HUD Motion Tracking** | Review công nghệ, Xe cộ, Thể thao, Vlog kỹ năng / đời thường game hoá | Khung ngắm 4 góc L-bracket tự bám theo tâm `(cx, cy)` thực của người/xe đang di chuyển + tia quét ngang + đường dẫn nối lên bảng thông số nhảy số trực tiếp (`418 KM/H`, `14 NGÀY TEST`) | `vfx_cues`: `{"effect": "hud_track", "time": 0.3, "duration": 2.5, "title": "TARGET", "subtitle": "418 KM/H"}` |
| **4. Devin Jatho / Iman Gadzhi Frosted Counter & Glitch Whip** | Tài chính, Kinh doanh, Săn sale công nghệ, Case-study tăng trưởng | Cắt bỏ hoàn toàn câu dẫn rườm rà bằng cú chuyển `rgb_glitch` + Thẻ kính mờ thật (`GaussianBlur` lấy trực tiếp từ khung video dưới) đếm số tăng dần có dấu phẩy (`$0 -> $1,250,000` / `20,000,000 Đ`) kèm đường biểu đồ Sparkline vọt lên | `--profile claude-hud-tech` + `vfx_cues`: `{"effect": "counter_card", "title": "...", "subtitle": "20,000,000 Đ"}` |
| **5. Mixed-Media Scrapbook / Polaroid Zine Collage** | Lifestyle, Lookbook, Du lịch, Văn hoá, Lưu trữ khoảnh khắc | Thu khung hình vào cửa sổ ảnh Polaroid đặt trên bàn giấy nhám lưới chấm, dán băng keo vàng Washi ở cạnh trên, đóng dấu `● ZINE CUT` đỏ, kết hợp tiếng lật giấy & màn trập | `--profile scrapbook-paparazzi` (hoặc `--reframe scrapbook`) |
| **6. Katana Reference Pacing-Clone (Sao chép nhịp cắt từ video viral mẫu)** | Mọi chủ đề cần bắt đúng nhịp nhạc/nhịp cắt của 1 video triệu view có sẵn | Tự động dò mọi vết cắt cảnh (`scdet`) & đỉnh trống (`BeatPeak`) của video TikTok mẫu, áp khung thời lượng shot `1:1` sang kho clip thô của bạn kèm tự chèn Speed-Ramp + Shake + Freeze Cutout | `python -m edit_studio katana <video_mau.mp4> <clip_cua_ban.mp4> [--music ...]` |

---

## 2. Schema `vfx_cues` & `speed_ramp` trong `edit-project.json`

```json
{
  "profile": "katana-velocity",
  "reframe": "cover",
  "segments": [
    {
      "start": 6.2,
      "end": 9.6,
      "zoom": 1.12,
      "speed": 1.0,
      "speed_ramp": "fast_in_slow",
      "focus_x": 0.5,
      "role": "reveal"
    }
  ],
  "vfx_cues": [
    {
      "effect": "freeze_cutout",
      "time": 1.35,
      "duration": 1.05,
      "title": "APEX DRIFT",
      "subtitle": "1,500 HP",
      "accent": "amber"
    },
    {
      "effect": "hud_track",
      "time": 3.20,
      "duration": 2.80,
      "title": "TELEMETRY",
      "subtitle": "418 KM/H",
      "accent": "cyan"
    },
    {
      "effect": "counter_card",
      "time": 7.10,
      "duration": 3.40,
      "title": "GIÁ SĂN SALE",
      "subtitle": "20,000,000 Đ",
      "accent": "emerald"
    },
    {
      "effect": "impact_shake",
      "time": 6.00,
      "duration": 0.45,
      "intensity": 1.25
    },
    {
      "effect": "rgb_glitch",
      "time": 10.60,
      "duration": 0.40,
      "intensity": 1.15
    }
  ]
}
```

### Nguyên tắc phối Heavy-Edit không bị rối mắt
1. **Mỗi thời điểm chỉ bật 1 lớp chữ đồ hoạ chính**: Không đặt `counter_card`, `hud_track`, `callouts` và `--hook-behind` đè cùng một mốc giây ở nửa trên màn hình (`y = 11%..32%`).
2. **Giữ đồng bộ tuyệt đối lời thoại & phụ đề**: `freeze_cutout`, `hud_track`, `counter_card`, `impact_shake`, `rgb_glitch` đều xử lý in-place trên đúng cửa sổ `[time, time + duration]` nên không bao giờ làm trôi lệch giọng nói hay phụ đề phía sau.
3. **Nguồn có viền đen điện ảnh `2.35:1`**: Khi cắt từ MV/TVC ngang có dải đen trên-dưới sang `9:16`, đặt `zoom >= 1.32` để lấp kín khung dọc, tránh lọt viền đen ngang.
