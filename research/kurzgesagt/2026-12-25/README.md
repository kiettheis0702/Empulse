# Kurzgesagt · Nên nâng cấp phần nào trước?

Đối chiếu ngày 25/12/2026 · [Khảo sát 19/12](../GITHUB.md) · [Sổ tay đạo diễn](../README.md)

**Giữ bộ dựng hiện tại. Ưu tiên diễn xuất và cách dẫn mắt qua từng hành động.** Thử trước đoạn người bạn rời phòng trong bài HAD. Đây là cảnh có cả nhân vật, đạo cụ, hai mốc thời gian và một phản ứng cần truyền đạt. Bài WILL có thể cải thiện ngay bằng cách tách đường đi của chữ. Chưa có bản dựng đối chứng chứng minh cần chuyển sang một bộ công cụ khác.

## Hai chỗ thấy rõ trên điện thoại

Mỗi cột là một khung giải mã từ MP4, thu về 360 × 640. Hàng dưới phóng to chi tiết ở cùng thời điểm. Mốc ghi theo thời gian hiển thị thực của khung.

### HAD · Cô ấy rời đi khi nào?

[Video 4](../../../output/mai-qkht-kurz-video4.mp4) · 56,432 / 57,432 / 58,232 giây, từ trái sang phải

![Trong vòng tròn nhỏ, nhân vật che đồng hồ rồi đi qua cửa. Số 7 giờ nằm ngang áo ở hình đầu.](had-proof.png)

Đồng hồ 8 giờ, bảng công thức, cây thông và Mai đều rõ hơn người đang rời đi. Ở hình đầu, đầu nhân vật che một phần mặt đồng hồ nhỏ, số 7 giờ nằm trên áo. Ở hình giữa, số đã đứng riêng nhưng nét chữ chỉ cao khoảng **6 px** khi xem ở bề rộng 360 px. [Hình người và đồng hồ](../../../projects/mai-qkht-kurz/scenes.js#L100) cùng nằm trong vòng tròn. [Động tác bước ra](../../../projects/mai-qkht-kurz/scenes-use.js#L74) dịch cả người sang trái và nhún thân, hai chân không đổi tư thế.

**Thử dựng lại ngay trong căn phòng này, giữ nguyên câu “When I arrived, she had left.”**

1. Khi Mai đến, cho thấy 8 giờ và chiếc ghế trống. Giữ sticker Mai để nhận diện. Đặt khoảng trống ngang tầm mắt của Mai.
2. Đến “had left”, tiến vào mặt đồng hồ. Kim lùi về 7 giờ. Cùng cánh cửa ấy hiện ra trong ánh sáng sớm hơn, đủ lớn để thấy bàn tay nắm tay cầm, chân bước qua ngưỡng và cánh cửa khép lại. Tạm hạ sáng bảng công thức và đèn cây thông.
3. Trở lại đúng góc 8 giờ. Tựa ghế và cửa vẫn ở vị trí cũ. Khi lời giải thích nhắc trước và sau, mới đặt hai mệnh đề bên cạnh hai mốc. Dành cho mỗi mốc một vùng chữ riêng.

Phép thử quan trọng nhất là tắt tiếng, che phụ đề rồi xem có nhận ra ai đi trước, ai đến sau. Giữ nguyên giọng, thời lượng và nhân vật khi so với bản cũ. [Kịch bản xe buýt](../mai-had.json) phù hợp cho một bài mới, nhưng đổi câu chuyện lúc này sẽ làm khó việc so sánh.

### WILL · Giữ lại cổng, để người xem thấy chữ biến đổi

[Video 5](../../../output/mai-tld-kurz.mp4) · 13,533 / 13,933 / 14,433 giây

![Các đuôi rời khỏi động từ nhưng bay qua chính từ visit. Hình bên phải còn hai bản visit cùng xuất hiện.](will-proof.png)

Ở hình phải, hai kết quả màu vàng cùng hiện trong khi ba đuôi còn trên đường bay. [Mã cảnh](../../../projects/mai-tld-kurz/scenes.js#L276) cho lượt mới vào sau 0,45–0,75 giây. [Mỗi đuôi](../../../projects/mai-tld-kurz/scenes.js#L311) mất 1,05 giây mới biến mất hoàn toàn. Chúng còn đi lên trước khi rơi, đúng vùng của đáp án.

**Đặt một từ gốc duy nhất bên phải.** Cho phần đuôi mắc ở mép trái cổng rồi rơi thẳng vào khe bên dưới. Giữ nguyên chiều cao và đường cơ sở của `visit`. Khi từ đã đọc được trọn vẹn, đưa chính nó vào câu `She will visit`. Có thể giữ cả ba ví dụ bằng cách thay đuôi ở đầu vào. Kiểm từng khung quanh lúc tách, nhất là khi khung sau còn nhìn thấy đuôi trước.

## Những repo đáng mở

| Nguồn đã kiểm | Chi tiết có thể học | Giới hạn |
|---|---|---|
| [Science Explainer Lite](https://github.com/erikkos-ai/science-explainer-lite/blob/17b1784a074f29833651f10add6ad2db4101d690/docs/demo2.gif) · 16/12 | [Cảnh chim hái quả](https://github.com/erikkos-ai/science-explainer-lite/blob/17b1784a074f29833651f10add6ad2db4101d690/templates/story_acting.html#L77-L115) tính vị trí đầu mỏ theo góc đầu. Quả đổi từ treo trên cành sang bám mỏ rồi được tung lên. Mắt, mí, đầu và mỏ có nhịp riêng. Đây là ví dụ sát nhất với bài toán tay mở cửa. | Có trước đợt khảo sát cũ, mới bổ sung vào danh sách. GIF chỉ trích một phần câu chuyện. |
| [Kurzgesagt Style 1.3](https://github.com/iqbalatvideogen-png/kurzgesagt-style/blob/4fca7e41dead9fd7f7aaad745d367bd0d5a6a673/examples/demo/demo-16x9.mp4) · 22/12 | Đoạn 9,9–12,6 giây bám một hồng cầu trong đám đông. Đoạn 19,9–21 giây đi xuyên vào bên trong. [Mã chuyển cảnh](https://github.com/iqbalatvideogen-png/kurzgesagt-style/blob/4fca7e41dead9fd7f7aaad745d367bd0d5a6a673/examples/demo/demo.html#L459-L478) tách chuyển động máy và mặt nạ. Có thể áp dụng cho đồng hồ hoặc cảnh đi vào viên thuốc. | [Mẫu chung](https://github.com/iqbalatvideogen-png/kurzgesagt-style/blob/4fca7e41dead9fd7f7aaad745d367bd0d5a6a673/templates/scene.html#L72-L80) có bố trí dọc riêng. [Phim demo](https://github.com/iqbalatvideogen-png/kurzgesagt-style/blob/4fca7e41dead9fd7f7aaad745d367bd0d5a6a673/examples/demo/demo.html#L19-L28) thu khung ngang còn khoảng 608 px trong chiều cao 1920 px. [Kiểm tra đi kèm](https://github.com/iqbalatvideogen-png/kurzgesagt-style/blob/4fca7e41dead9fd7f7aaad745d367bd0d5a6a673/examples/demo/readcheck.json) chỉ ghi khổ ngang. |
| [Blood Motion](https://github.com/alexanderop/blood-motion/blob/a90f2b1fd3e6fc9d28f23e65afebfd87943a9333/media/eclipse.mp4) · 23/12 | [Ba góc nhìn](https://github.com/alexanderop/blood-motion/blob/a90f2b1fd3e6fc9d28f23e65afebfd87943a9333/skills/blood-motion/assets/film/story.json) đưa người xem từ kính thiên văn sang sơ đồ đường sáng rồi đứng trên Mặt Trăng. Mỗi góc trả lời một câu hỏi và vẫn giữ hình tròn làm điểm nhìn. | MP4 mẫu dài 16,63 giây, 960 × 540. Học cách chuyển góc. Chưa thử cài Blood hay so tốc độ trên Windows. |
| [Hey-naf / Kodla Çiz](https://github.com/hey-naf/claude-kurzgesagt-animation-kodlaciz/blob/02436e013464a404ca3194a10f50d6e32bac4959/Examples/v1.5-17-rogue-planets.jpg) · 21–24/12 | [Bộ màu](https://github.com/hey-naf/claude-kurzgesagt-animation-kodlaciz/blob/02436e013464a404ca3194a10f50d6e32bac4959/engine/src/world.js#L77-L102) tách nền, bóng và ánh sáng khỏi màu mang nghĩa. Có thể đổi ánh sáng phòng khi hồi tưởng, vẫn dùng xanh bạc hà cho hành động trước và vàng cho hành động sau. | Là repo riêng với repo hey-naf ở bảng cũ. Đã xem bảng 9 hình. Bản 1.5 thêm phần màu, [lần cập nhật 24/12](https://github.com/hey-naf/claude-kurzgesagt-animation-kodlaciz/commit/02436e013464a404ca3194a10f50d6e32bac4959) tập trung vào âm thanh. |
| [Vibe Short Video](https://github.com/Aminark/vibe-short-video/blob/afe702ded071da54a8dc6f272e3aac689812ee18/docs/wheel.gif) · 18/12 | Mẫu bánh xe có bố cục dọc thực. Tách một vành xe ra, đánh dấu nan hoa, đặt hai thời điểm cạnh nhau. [Phân cảnh](https://github.com/Aminark/vibe-short-video/blob/afe702ded071da54a8dc6f272e3aac689812ee18/examples/wheel/film.json) tách ký hiệu hiện trên màn hình và từ dùng để đồng bộ lời. Hữu ích cho bài có đại lượng hoặc hai mốc thời gian. | GIF trích đoạn, chưa kiểm đồng bộ âm thanh. Khác phong cách minh họa của Mai. |

**Đọc thêm khi cần chiều sâu.** [Huashu](https://github.com/alchaincyf/huashu-art-motion/blob/c781d1ab5357ff3e9031151f000c1cf9099262e1/scripts/engine/demos/y1_kurzgesagt/kurzgesagt.js) phân lớp mặt trời, mây, đồi và vật gần với tốc độ khác nhau. [VectorFilm Works](https://github.com/fitoe/vectorfilm-works/blob/2aa20f2630abbe939c741f12e3ba6a3c7907d02b/framework/lighting/color-script-lighting.mjs#L497) thay độ mờ theo lớp và cỡ cảnh, cần thêm bộ dựng bên ngoài để chạy đầy đủ. Chỉ đọc mã hai ví dụ này. Phim [Năm sau gặp lại](../../../exports/nam-sau-gap-lai/nam-sau-gap-lai.mp4) đã có [tay chuyển theo đĩa bánh](../../../projects/nam-sau-gap-lai/film.js#L297-L318). Nên thử tiết chế ánh sáng phụ và đổi hướng nhìn người nhận trước khi thêm hiệu ứng.

## Có cần nâng phiên bản hay thêm bộ chấm điểm?

- So các mốc trong [14 repo cũ](../GITHUB.md) với HEAD nhánh mặc định trên GitHub. 13 trùng khớp. [DoorlessAI có hai commit mới](https://github.com/doorlessai/explainer-video/compare/47369c4ae24036b039a5edf14ee260b03a516355...2bb84a407dbe7786ad60a839d05f4fae7e08519c). Tệp [demo Kurzgesagt Cosmos](https://github.com/doorlessai/explainer-video/blob/2bb84a407dbe7786ad60a839d05f4fae7e08519c/styles/kurzgesagt-cosmos/demo/index.html) ở hai bản có cùng mã Git blob `736b0b9c407eaca2b62bc18c921b40b191d5d85b`. Chưa có lý do nâng phiên bản riêng vì demo này.
- Thử lại phép đo nhịp trong [check.py](https://github.com/erikkos-ai/science-explainer-lite/blob/17b1784a074f29833651f10add6ad2db4101d690/tools/check.py) bằng FFmpeg và NumPy cục bộ. Lấy 10 mẫu/giây ở 18 × 32, bắt đầu nhịp mới khi trung bình chênh lệch tuyệt đối RGB so với đầu nhịp vượt 20. Bài HAD cho khoảng 0,28 nhịp/giây, WILL 0,53. Cả hai dưới mức 0,8 mà tác giả dùng. Riêng đoạn HAD 12–45 giây bị gộp thành một nhịp dù công thức chuyển từ khẳng định qua phủ định sang nghi vấn. Phép đo giúp tìm chỗ lặp bố cục, không đủ để kết luận cảnh đứng hình.
- [Bộ kiểm hiện tại](../../../vidgen/qa.py#L347-L453) mặc định kiểm va chạm ở năm tỷ lệ thời gian, thêm khung đầu cho cảnh đầu. Các chiều rộng bổ sung được kiểm giữa cảnh. Lượt quét cách nhau 0,1 giây phục vụ đo thời gian đọc. Đề xuất kiểm va chạm từng khung ở các đoạn có chữ bay qua vật hoặc đổi lớp, rồi mở lại MP4 ở bề rộng điện thoại.
- Để kiểm lại số 7 giờ, giải mã khung 57,432 giây bằng FFmpeg, thu về 360 × 640 với nội suy diện tích. Trong vùng x từ 211 đến trước 240 và y từ 326 đến trước 344, lấy điểm có G > 150, B > 110, R < 190. Biên điểm màu đo được 19 × 6 px. Đổi ngưỡng G sang 110 hoặc 175 cho chiều cao 7 hoặc 6 px. Đây là độ cao nét nhìn thấy, khác với cỡ chữ khai báo.

**Phạm vi.** Đã đọc mã, xem chuỗi khung trích từ các MP4 và GIF nêu trên cùng ảnh mẫu do tác giả công bố. Chưa chấm âm thanh hay đo phản ứng người xem. Chưa cài skill bên ngoài, sửa bộ dựng, thay bản phim hoặc gọi API tạo nội dung trả phí.
