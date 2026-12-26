# Lượt 2 cho phim đợt 2 (bản gốc tiếng Anh)

Lượt 1 đã duyệt: giữ phong cách và mức chi tiết đó đến cảnh cuối. Đọc lại `DOT-2.md` (luật chính) và `LO-2.md` (lỗi hay gặp, cách nộp). Khác LO-2: độ dài theo cột "Dài" trong `DE-BAI-30.md`.

1. Vẽ mọi cảnh còn lại, sửa cảnh yếu bạn tự nêu và góp ý riêng trong tin nhắn.
2. Lời sửa thì sửa đồng bộ `narration`, `display`, `vi`, `vi_display`, `KICH-BAN.md`, `NGUON.md`, `chu.vi.json`. Không gọi `loi` để thay việc này; `loi` chạy sau cùng.
3. Đổi cỡ cảnh và góc máy liên tục: cận, rất rộng, từ trên xuống, từ dưới lên, trong lòng vật. Không quá 2 cảnh liền nhau có chủ thể đứng giữa, cùng cỡ, cùng góc. Cảnh trên 6 giây có 2–3 pha thật sự khác nhau.
4. QA cả phim: `stats` 0 lỗi; `qa` và `khung` ĐẠT ở 0.85, 1.0, 1.2; `qa --chu vi` ĐẠT; `trung` sạch. Rồi chạy `loi <slug>` để xuất bộ kịch bản giọng. Sửa bất cứ gì sau QA thì chạy lại QA cho cảnh đó.
5. Nộp `work/<slug>/lo2-1.jpg`, `lo2-2.jpg`… (12–14 cảnh mỗi tấm, 3 khung mỗi cảnh, đủ cảnh, đúng thứ tự). Tự xem hết, sửa cảnh dưới 4/5 rồi chụp lại.
6. Chạy lệnh ở nền trước, chờ xong. Không render MP4, không commit, không API trả phí, không agent con. Làm trọn rồi mới báo; đừng dừng giữa chừng để hỏi.
7. Báo cáo tối đa 25 dòng: thời lượng, số cảnh, kết quả từng lệnh QA (chép dòng kết quả thật), chỗ khoa học đã sửa hoặc còn ngờ, 3 cảnh yếu nhất còn lại, và MỘT dòng "Đã dùng gì" (câu mở · cú lật · câu kết · bối cảnh · vật dẫn).
