# QA thành phẩm MP4 · Tổng ôn thì hiện tại hoàn thành

**Kết luận: file phát ổn, nhưng nên sửa trước khi đăng.** Điểm quan trọng nhất là một nhãn ngữ pháp dễ khiến học sinh suy ra sai cách viết *has*. Ngoài ra có ba đoạn phụ đề in vào hình chuyển sớm, chuyển muộn hoặc biến mất trong lúc người xem còn cần đọc.

[Mở đúng bản MP4 đã kiểm](../../output/htht-zine.ngoc-huyen-2-0.draft.mp4) · 1080 × 1920 · 2 phút 48,365 giây · 48.964.622 byte.

## Những điểm nên sửa trước khi đăng

| Ưu tiên và vị trí | Người xem thấy gì | Cách sửa trên bản dựng |
|---|---|---|
| **1 · 1:05,45** · bảng *have/has* | Hai cột chia đúng đại từ. Nhãn vàng phía dưới lại viết **“He / She / It → thêm s → has”**. Học sinh có thể áp dụng thao tác thêm *s* vào *have* và viết thành *haves*. | Đổi nhãn thành **“He / She / It dùng has”**. Hai cột và các ví dụ vẫn dùng được. [Xem nhãn trong khung hình](../../output/htht-zine.ngoc-huyen-2-0.draft-review/product-final-have-has.jpg) |
| **2 · 0:07–0:09** · mở đầu | Ở 7,65 s, chữ đã chuyển sang “và since với for.” trong khi tiếng vẫn ở cụm *have với has*. Từ “và” bắt đầu khoảng 8,22 s. | Giữ dòng *have với has* lâu hơn, chuyển sang dòng *since/for* gần **8,2 s**. |
| **2 · 1:29–1:31** · ví dụ với *for* | Lời “for three days” bắt đầu khoảng 89,86 s. Đến 90,40 s hình vẫn hiện “for two years”, đúng lúc tiếng đang đọc *days*. Hai con số khác nhau nên người học dễ đối chiếu nhầm. | Cho dòng **“for three days”** xuất hiện gần **1:29,86**. Giữ trọn từng ví dụ *for two years / for three days / for a long time* khi chia dòng. |
| **2 · 2:43** · cuối phần tổng kết | Khung 163,26 s có riêng chữ “nhé!”. Ở 163,46 s ô phụ đề đã biến mất, đúng lúc tiếng “nhé” bắt đầu. Từ này kết thúc khoảng 163,62 s. | Gộp “nhé!” vào cụm **“làm bài thật tốt nhé!”** và giữ dòng qua **2:43,62**. |

Các mốc tiếng ở trên là ước lượng sau khi căn từ trên **âm thanh AAC giải mã trực tiếp từ MP4**. Ảnh minh chứng lấy từ chính luồng hình của file, có thời gian ở đầu từng ô. [Đối chiếu chín khung phụ đề](../../output/htht-zine.ngoc-huyen-2-0.draft-review/product-final-captions.jpg)

## Những điểm có thể làm dễ đọc hơn

- **Chia phụ đề theo cụm nghĩa.** Ở 17,90 s hiện “hoàn thành. Thì này được sử”, ở 43,90 s hiện “years. Tôi đã học tiếng Anh”, và ở 92,00 s hiện “time. Các em chỉ cần nhớ:”. Đặt ranh giới phụ đề ở cuối câu hoặc cuối ví dụ tiếng Anh giúp học sinh đọc lại cả cụm. [Khung 17,90 và 43,90 s](../../output/htht-zine.ngoc-huyen-2-0.draft-review/mobile-product-1.jpg) · [Khung 92,00 s](../../output/htht-zine.ngoc-huyen-2-0.draft-review/mobile-product-3.jpg)
- **Chữ phụ nhỏ hơn chữ dạy chính.** Ở khung rộng 360 px, vẫn đọc được công thức, câu ví dụ và các nhãn lớn. Các chú thích mảnh như “= động từ cột 3” ở 57,80 s và chú giải dưới cặp *She have / She has* ở 125,50 s khó đọc lướt hơn. Nếu muốn học sinh ghi nhớ các chú thích này, tăng cỡ hoặc độ đậm. [Khung công thức](../../output/htht-zine.ngoc-huyen-2-0.draft-review/mobile-product-2.jpg) · [Khung sửa lỗi](../../output/htht-zine.ngoc-huyen-2-0.draft-review/mobile-product-3.jpg)

## Phần đã kiểm đạt

| Hạng mục | Kết quả trên thành phẩm |
|---|---|
| Phát và tua | FFmpeg giải mã hết **5.051 khung** cùng âm thanh. Chrome phát thử tại đầu video, 1:05,80, 2:11,60 và 2:46,80. Bốn lượt ghi nhận tổng cộng 204 khung, 0 khung rớt, không phát sinh sự kiện lỗi hoặc đình trệ. Lượt cuối chạy tới trạng thái kết thúc. |
| Đầu và cuối hai luồng | Hình H.264 và âm thanh AAC stereo 48 kHz cùng bắt đầu ở 0. Thời lượng hai luồng chênh khoảng **3 ms**. Đoạn cuối hiện rõ tên kênh, “Lưu video” và “Follow”. [Khung kết video](../../output/htht-zine.ngoc-huyen-2-0.draft-review/mobile-product-4.jpg) |
| Bản trộn âm thanh | Đo trên AAC của MP4 được **−14,8 LUFS-I**, đỉnh thực **−2,7 dBTP**, dải âm lượng **2,1 LU**. Phép quét không phát hiện quãng dưới −50 dB kéo dài từ 0,45 giây. Đây là số đo bản trộn; độ dễ nghe trên loa điện thoại thật chưa được thử. |
| Hình và nhịp dựng | Không phát hiện đoạn đen từ 0,15 giây theo phép quét. Khoảng ít chuyển động dài nhất được bộ dò ghi nhận là **2,30 giây**, khoảng 2:07,63–2:09,93, lúc giữ thẻ *I have went* trước khi sửa. Việc giữ hình ở đây cho người học thời gian đọc. |
| Trình bày bài học | Ở các khung đã xem, biểu đồ thời gian, ba dạng câu và cặp thẻ SAI/ĐÚNG phân biệt được khi thu về **360 × 640**. Các ví dụ cố ý sai *She have finished* và *I have went* đều có thẻ sửa tương ứng. |

Đây là QA file phát cục bộ. Phần nhìn được kiểm trong Chrome ở khung 360 × 640 và bằng khung hình giải mã; chưa thử trên điện thoại vật lý hoặc trong giao diện TikTok sau khi nền tảng mã hóa lại. Lượt kiểm giữ nguyên MP4.

