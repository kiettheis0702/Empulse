# ULAW 2027 — V-ACT, HSA, V-SAT đều được xét (video Empire, 9:16)

## Mục đích
Video TikTok của Empire báo tin Trường ĐH Luật TP.HCM (ULAW) chốt phương thức tuyển sinh 2027, dồn trọng tâm vào
phương thức 4 (ĐGNL: V-SAT, V-ACT, HSA) và cái bẫy học lực lớp 12 của ba ngành Luật. Người dùng duyệt hướng
"A · công văn sống" ngày 19/12/2026, yêu cầu có logo Empire và làm đẹp.

## Nguồn sự thật (đã đối chiếu với phụ lục gốc)
Thông báo 1928/TB-ĐHL ngày 19/11/2026 của Hiệu trưởng ĐH Luật TP.HCM (16 trang, gồm 4 phụ lục).
Mọi con số trong video đều nằm trong văn bản này; ghi chú chi tiết và những gì KHÔNG được nói:
`research/tiktok-2026-12-19-tuyensinh/PHAN-TICH.md`.

## Kịch bản (8 cảnh, giọng Edge tạm ≈ 81 s)
| id | ý | hình |
|---|---|---|
| hook | ULAW chốt 2027, V-ACT/HSA/V-SAT đều được dùng | tờ trích thông báo, con dấu "ĐÃ CHỐT", 3 chip kỳ thi |
| pt | 4 phương thức, số 4 là ĐGNL | 4 dòng trên giấy, 1–3 mờ đi, dòng 4 sáng + "TRỌNG TÂM" |
| khoa | 3 kỳ thi chung 1 cửa | 3 thẻ chìa khóa nối dây vào cánh cửa PT4, cửa mở ra ánh vàng |
| quydoi | quy đổi về thang 30 + ưu tiên; mức quy đổi chưa có | đồng hồ 0–30 quét lên rồi "?" + dấu "CHƯA CÔNG BỐ"; số liệu kỳ thi + KQ THPT 2027 → mức quy đổi |
| bay | ba ngành Luật xét bằng ĐGNL/học bạ phải lớp 12 giỏi | nền ửng đỏ, trích dòng "từ giỏi trở lên", ✓ điểm cao ✗ lớp 12 chưa giỏi, dấu "KHÔNG ĐỦ ĐIỀU KIỆN" |
| nguong | ngưỡng Bộ 9/7, ngưỡng trường 10/7; ngành khác chỉ ngưỡng trường | 2 tờ lịch lật, bảng ai cần ngưỡng nào |
| nganh | 11 ngành, Luật Kinh tế mới, ĐGNL áp dụng mọi ngành | lưới 11 ô, nhãn MỚI, dải vàng "ĐGNL xét tất cả các ngành" |
| cta | lưu, gửi bạn, theo dõi Empire | logo Empire lớn, 3 nút, dòng nguồn |

## Thiết kế
- Bàn navy `#0f2236`, giấy ngà `#fbf6ea`, mực navy `#152d46`; một màu nhấn duy nhất là cam Empire `#faa414`;
  đỏ `#d9463b` chỉ dùng ở cảnh "bẫy". Be Vietnam Pro + Playfair Display (số, tiêu đề giấy).
- Logo: ảnh gốc `assets/brand/empire/logo-original.png` cắt bỏ viền trong suốt (`media/empire-logo.png`), không vẽ lại;
  góc trên mọi cảnh (cao 54 px) và cỡ lớn ở cảnh CTA.
- Không dùng logo, con dấu hay mẫu văn bản thật của ULAW; tờ giấy ghi rõ "TRÍCH · THÔNG BÁO SỐ 1928/TB-ĐHL"; cảnh cuối ghi nguồn.
- Phụ đề: tự tách theo câu trong `stage.js` (≤ 40 ký tự, không ngắt giữa từ ghép, cân dòng), đổi cách viết đọc
  (Vi-ác, hát ét a, Vi-sát, hai không hai bảy) thành chữ hiển thị (V-ACT, HSA, V-SAT, 2027).

## File
`project.json` (lời đọc = nguồn sự thật) · `stage.css` / `stage.js` (khung chung) · `scenes.js` (8 cảnh) · `custom/*.html` (gọi `ULS.<id>`)
· `make_srt.py` (SRT đúng chữ hiển thị) · `VOICE-SCRIPT.md` · `CODEX-VOICE.md`.
