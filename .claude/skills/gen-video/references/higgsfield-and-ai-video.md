# Sinh Video AI (Higgsfield & fal.ai) và Kiểm Soát Chi Phí trong `gen-video`

Tài liệu chi tiết cho trường `videos` (cấp project), `image.video_prompt` (cấp cảnh) và lệnh `vidgen plan`.

## 1. Kiểm tra trước bằng `vidgen plan` (Bắt buộc trước khi gọi API trả phí)

```powershell
.venv\Scripts\python -m vidgen plan projects/<slug>/project.json
# Hoặc gắn cờ --dry-run vào lệnh build / hooks:
.venv\Scripts\python -m vidgen build projects/<slug>/project.json --dry-run
```

Lệnh này **không gọi mạng**, chỉ đọc `project.json` và đối chiếu cache cục bộ (`work/_tts-cache`, `work/<slug>/assets`) để báo rõ:
- Tác vụ nào đã `CACHE` (0 đồng, chạy tức thì).
- Tác vụ nào là `TRẢ PHÍ/CREDITS` chưa có cache (TTS OpenAI/Gemini/FPT, Whisper, ảnh AI, video Higgsfield/fal.ai).

Theo quy tắc dự án, luôn trình bày bảng này và nhận xác nhận của người dùng trước khi thực thi lượt gọi phát sinh phí.

## 2. Khối mặc định cấp Project (`videos`)

```jsonc
"videos": {
  "provider": "higgsfield",          // "higgsfield" (cần HF_KEY) | "fal" (cần FAL_KEY) | null (mặc định an toàn)
  "model": "dop",                    // dop | soul-video | seedance | kling | wan | veo | minimax (hoặc mã model đầy đủ)
  "camera": "slow_push",             // chuyển động máy mặc định
  "optics": "35mm_anamorphic",       // thân máy & ống kính Cinema Studio v4
  "aperture": "f/1.4",               // khẩu độ
  "style_preset": "soul_cinema",     // preset thẩm mỹ Soul
  "style": "warm tungsten lighting", // hậu tố phong cách bổ sung
  "duration": 5,                     // thời lượng clip AI (giây, thường 5 hoặc 8)
  "seed": null
}
```

## 3. Khối `image` cấp Cảnh dùng `video_prompt`

```jsonc
"image": {
  "video_prompt": "Macro shot of golden espresso dripping into a warm ceramic cup, rising steam",
  "keyframe": "media/espresso-still.png", // tuỳ chọn (khuyên dùng): ảnh gốc cho Image-to-Video (đường dẫn tương đối hoặc URL)
  "provider": "higgsfield",               // ghi đè videos.provider nếu cần
  "model": "seedance",                    // ghi đè videos.model nếu cần
  "camera": "dolly_in",                   // static | dolly_in | dolly_out | orbit | crash_zoom | handheld | robot_arm | pov ...
  "optics": "35mm_film",
  "katana_preset": "@Act natural",        // tuỳ chọn: hiệu ứng Higgsfield Katana
  "soul_id": "@barista_linh",             // tuỳ chọn: khóa nhân vật Soul ID
  "duration": 5,
  "credit": "Video minh hoạ: AI"
}
```

- Khi chưa cấu hình `HF_KEY` / `FAL_KEY`, `vidgen` **không làm gãy bản dựng**: pipeline ghi cảnh báo rõ vào `warnings` và chuyển về nền đồ họa mặc định của template.
- Kết quả tải về được lưu theo mã băm SHA-1 của toàn bộ tham số (kể cả nội dung byte của file `keyframe`) tại `work/<slug>/assets/hf-<hash>.mp4` hoặc `fal-<hash>.mp4`. Đổi lời đọc hay sửa chữ HTML **không** làm gọi lại API video.

## 4. Thử nghiệm nhiều Hook mở đầu (`hook_variants` & `vidgen hooks`)

Lấy cảm hứng từ quy trình **Shorts Studio** trên TikTok (thử 2–3 câu mở đầu 3 giây đầu để đo tỷ lệ giữ chân mà không phải render lại phần thân):

```jsonc
{
  "title": "3 sai lầm khi học từ vựng",
  "template": "kinetic/dan-koe",
  "hook_variants": [
    {
      "id": "cau-hoi",
      "title": "Học 50 từ mỗi ngày\nmà vẫn quên sạch?",
      "narration": "Vì sao bạn chép từ vựng kín cả quyển vở nhưng mở miệng nói vẫn không nhớ từ nào?"
    },
    {
      "id": "phan-truc-giac",
      "title": "Đừng học từ đơn lẻ\nthêm một ngày nào nữa",
      "narration": "Học từng từ vựng rời rạc chính là cách nhanh nhất khiến não bộ xóa sạch trí nhớ của bạn."
    }
  ],
  "scenes": [
    { "id": "hook", "kind": "hook", "title": "Bí quyết nhớ từ vựng", "narration": "Đây là ba lỗi khiến bạn học từ vựng mãi không vào." },
    { "id": "body1", "kind": "points", "title": "Ba nguyên nhân", "points": ["Học từ rời ngữ cảnh", "Không lặp lại ngắt quãng", "Thiếu phản xạ nghe"], "narration": "Thứ nhất là học từ rời ngữ cảnh. Thứ hai là thiếu lặp lại ngắt quãng. Thứ ba là không gắn với âm thanh." },
    { "id": "outro", "kind": "outro", "title": "Lưu lại áp dụng ngay", "cta": "Follow kênh", "narration": "Hãy thử ghép mỗi từ mới vào một câu của riêng bạn ngay tối nay nhé." }
  ]
}
```

Chạy lệnh:
```powershell
.venv\Scripts\python -m vidgen hooks projects/<slug>/project.json
```
Pipeline dựng bản gốc trước, giữ nguyên file MP4 và giọng đọc đã cache của `body1` + `outro`, chỉ render cảnh mở đầu mới và ghép âm thành các file `output/<slug>.mp4`, `output/<slug>-hook-cau-hoi.mp4`, `output/<slug>-hook-phan-truc-giac.mp4`.
