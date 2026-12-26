# Lô 2: vẽ trọn phim, sửa cảnh yếu, QA cả phim

Lô 1 đã duyệt: phong cách và mức chi tiết đạt, giữ nguyên hướng. Lô 2 phải giữ mức đó đến cảnh cuối, không đuối ở nửa sau.

## Việc phải xong
1. Vẽ hết cảnh còn lại. Không còn cảnh trống, cảnh "vẽ tạm", hay cảnh chép lại cảnh cũ chỉ đổi chữ.
2. Sửa các cảnh yếu bạn tự nêu ở lô 1 và góp ý riêng trong tin nhắn.
3. Sửa lời ở những chỗ khoa học bạn đã đánh dấu chưa chắc: tìm nguồn gốc tốt hơn, hoặc nói giảm cho đúng, hoặc bỏ. Không để câu nào trong lời đọc mà NGUON.md không chống đỡ được. Sửa lời thì sửa cả project.json, KICH-BAN.md, NGUON.md.
4. Cả phim 8,0–9,5 phút theo `stats`.

## Lỗi hay gặp ở lô 1, soát lại cả phim
- Khung trống hoặc một màu trơn trong 0,5 giây đầu cảnh (trừ chớp nháy có chủ đích dưới 0,15 giây). Lúc cảnh vào, chủ thể đã phải thấy.
- Cảnh trên 6 giây mà hình đứng gần như y nguyên. Cần 2–3 pha: đổi góc máy, có hành động mới, có vật mới, hoặc có hậu quả.
- Nền trống quanh chủ thể ở cảnh cận. Cần ít nhất 3 lớp sâu (nền, giữa, tiền cảnh).
- Nhiều nhân vật chồng mặt lên nhau; tay rời thân; vật bị cắt cụt không chủ đích; vật bay lơ lửng không chân đế.
- Ba cảnh liền nhau cùng bố cục (chủ thể giữa, nhãn góc) hoặc cùng tông màu.
- Đom không cần có mặt mọi nơi. Chỉ để Đom khi nó làm một việc có ích cho ý đang nói.
- Đoạn cuối phim: cảnh kết phải là hình nhớ được, gọi lại hình mở đầu, không phải bảng chữ.

## Kit đã sửa (không cần tự vá nữa)
- Chuyển cảnh `zoom`: hết bóng đôi, cảnh mới chỉ hiện dần từ 30% đến 75% thời gian chuyển.
- `s.on` tự kẹp 0–1; `outBack(0)`=0; tay `folk` không rời khi với quá tầm; `eyes` nhận thêm `seed` và không chớp đồng loạt; `path()` tự dọn đệm.
- Không sửa kit. Cần gì thêm thì viết trong `src/` của mình, và báo lại.

## Cách làm
- Tệp nháp, script tạm: chỉ đặt trong `work/<slug>/`. Không dùng scratchpad chung (lô 1 đã có hai agent ghi đè nhau).
- Chỉ sửa trong `projects/<slug>/` và `work/<slug>/`. Không commit. Không gọi API trả phí. Không tắt tiến trình của người khác.
- Dựng theo cụm 8–12 cảnh: vẽ, `shot`, tự nhìn ảnh, sửa, rồi mới sang cụm sau.
- Chuyển động: chạy `strip` cho ít nhất 8 chỗ khó (chuyển cảnh, biến hình, va chạm) và nhìn từng khung.
- Cuối cùng chạy `qa` cả phim ở `--tempo 0.85`, `1.0`, `1.2`. Cả ba phải ĐẠT. Không né bằng cách miễn kiểm, trừ khi chữ bị che có chủ đích và ghi rõ lý do.
- KHÔNG render MP4. Người điều phối xem duyệt rồi render tập trung.

## Nộp
- Bảng khung cả phim: `work/<slug>/lo2-1.jpg`, `lo2-2.jpg`… mỗi tấm khoảng 12–14 cảnh, mỗi cảnh 3 khung (đầu +0,3 giây, giữa, gần cuối), đủ mọi cảnh theo thứ tự.
- Tự xem hết các tấm đó như người khó tính, sửa cảnh nào dưới 4/5, rồi chụp lại.
- Báo cáo ngắn: thời lượng, số cảnh, kết quả QA 3 tempo, câu mở, cú lật, câu kết, chỗ khoa học đã sửa hoặc còn ngờ, 3 cảnh yếu nhất còn lại.
