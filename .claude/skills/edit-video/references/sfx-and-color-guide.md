# Cẩm nang Phối SFX, Chuyển Cảnh & Chỉnh Màu (`edit_studio`)

## 1. Công thức Phối Âm Thanh 5 Lớp (Chuẩn Viral TikTok & Giáo Dục)

Một bản edit cuốn hút không nằm ở việc nhồi thật nhiều hiệu ứng, mà ở **đúng vai trò từng thời điểm**:

1. **Giây `0.00s – 0.15s` (Pattern-Interrupt Hook)**:
   - Dùng 1 cú nhấn trầm để chặn ngón tay lướt: `double-hit-hook` (giáo dục năng lượng), `sub-boom-cinema` (điện ảnh), `bass-impact` (số liệu gây sốc), hoặc `record-scratch` / `tape-stop-brake` (bóc mẽ lầm tưởng *"Khoan đã! Ai cũng nghĩ vậy nhưng sai!"*).
2. **Trước điểm cắt hình `80ms – 100ms` (Anticipated Cut)**:
   - Đặt tiếng `whoosh-fast`, `swipe-organic` hoặc `swipe-cinematic` **sớm hơn điểm cắt hình 0.08s – 0.10s**. Tai nghe tiếng gió lướt ngay trước khi mắt thấy cảnh đổi sẽ tạo cảm giác chuyển cảnh mượt gấp đôi.
3. **Khi hiện số liệu, từ khoá hoặc thẻ PiP**:
   - Thẻ nổi / câu trích dẫn: `pop-hand`, `pop-message`, `card-slide-1`, `card-place`.
   - Công thức / chữ chạy báo chí: `typing-realistic`, `typing-burst`, `page-turn-crisp`, `book-flip-1`.
   - Đóng băng khung hình phân tích: `camera-shutter` hoặc `camera-flash-charge` kèm `flash_in: true`.
4. **Kỹ thuật "Hút Chân Không + Ngắt Nhạc" trước Đáp Án (The Silence Drop)**:
   - Ngay trước câu giải thích quan trọng nhất (`role: "reveal"`):
     - Hạ nhạc nền xuống `-18 dB` trong `0.8s – 1.0s` (`music_drop_window`).
     - Phát `suckback-vacuum` (`0.55s`) hoặc `riser-short-1s` (`1.2s`) dẫn thẳng vào điểm cắt.
5. **Khoảnh khắc "À thì ra là vậy!" (Aha! Payoff)**:
   - Ngay khi đáp án / quy luật hiện ra: điểm `shimmer-aha`, `reveal-cinematic`, `reveal-glass` hoặc `ding-notification`.

## 2. Bảng chọn LUT màu (`.cube`) theo thể loại nội dung

| LUT (`assets/luts/`) | Hợp nhất với | Lưu ý khi dùng |
|---|---|---|
| `clean-crisp-edu.cube` | Video giảng bài, Empire kiến thức phổ thông, talking-head sáng | Giữ chuẩn màu sơ đồ/chữ, làm trong vùng trắng và tươi màu da |
| `cinema-teal-orange.cube` | B-roll AI (Higgsfield/Kling/Seedance), khoa học vũ trụ, kỹ thuật | Tách chủ thể ấm khỏi nền xanh lạnh; hợp `film_grain: 0.10` |
| `kodak-warm-film.cube` | Lịch sử, địa lý, kể chuyện đời sống, giải thích kiểu Vox | Làm dịu độ gắt kỹ thuật số, nâng nhẹ vùng tối mờ (matte) |
| `moody-dan-koe.cube` | Bình luận sâu, tư duy, AI/công nghệ tối giản nền tối | Giảm bão hoà màu, tăng độ sắc nét tương phản vùng sáng |
| `vibrant-tiktok-pop.cube` | Clip quay điện thoại thiếu sáng nhẹ, thí nghiệm đời thường, UGC | Tăng vibrance thông minh trên màn hình OLED mà không cháy da |
| `vintage-halation-soft.cube` | Tư liệu xưa, câu chuyện nhân vật, hồi ức | Dịu mắt, hợp kết hợp `camera-analog-film` |

## 3. Chọn Chuyển Cảnh `xfade` không bị "sến"

- **Nên dùng (gọn, hiện đại, giữ nhịp đọc)**: `cut` (kèm punch-in `1.08x`), `smoothleft`, `slideleft`, `slideup`, `zoomin` (`0.18s – 0.26s`), `fadeblack` (`0.25s` khi chuyển chương lớn), `fadewhite` (`0.18s` kèm `camera-flash-charge`).
- **Hạn chế lạm dụng liên tục**: `pixelize`, `circleopen` — chỉ dùng tối đa 1 lần ở đầu hoặc cuối video làm điểm nhấn.
