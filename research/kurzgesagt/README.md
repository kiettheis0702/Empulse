# Dựng phim giải thích theo cách kể của Kurzgesagt

*Tài liệu đạo diễn cho gen-video · 19/12/2026 · [Kênh gốc](https://www.youtube.com/@kurzgesagt)*

Khi nhận đề bài, viết trước ba dòng **người xem dự đoán gì, họ nhìn thấy điều gì bác bỏ hoặc củng cố dự đoán đó, chi tiết nào ở cảnh cuối khiến họ hiểu khác cảnh đầu**. Một cách thử nhanh là cất hết nhãn và mô tả hành động bằng động từ. Nếu vẫn chỉ còn “chữ hiện, máy zoom, chữ khác hiện”, phải vẽ lại phân cảnh.

| Cần mở ngay | Nội dung |
|---|---|
| [Repo và thử nghiệm](GITHUB.md) | 14 repo. Đã thử demo, thử cảnh báo va chạm và đo chéo trên phim gốc lẫn phim Mai. |
| [Bảng phân cảnh 14 giây](mai-had.json) | Ví dụ mới về xe buýt và hai mốc quá khứ. Đủ lời, lớp, thời điểm, hành động, âm thanh và phép thử. Thời gian tạm. |
| [Danh sách mẫu](samples.csv) | 13 video, ngày đăng, URL, fps, âm lượng, khoảng dò và từng mốc biến đổi mạnh. |
| [Quỹ đạo](motion.csv) | 295 phép đo theo từng khung hình của 3 động tác. Giá trị đo trên bản phát hành, không phải keyframe gốc. |
| [Đo chéo](diagnostic.csv) | 5 đoạn, mỗi đoạn 601 ảnh lấy cách nhau 0,1 s. Dùng tìm chỗ khác biệt. |

## 1. Chọn phim đối chiếu theo bài toán

Đừng trộn đặc điểm của các tập rồi dùng trung bình cho mọi video. Chọn một ví dụ chính cùng khổ và một ví dụ phụ có cùng cơ chế. Các mốc dưới đây tính theo bản đã khảo sát, có thể lệch nếu chủ kênh cắt lại phần quảng bá.

| Nhu cầu | Mở đúng đoạn | Việc phải quan sát |
|---|---|---|
| Làm lộ nguyên nhân bị giấu | [Tủ lạnh 0:06](https://www.youtube.com/watch?v=NKeZ_HRk_O8&t=6s) | Rút bối cảnh, giữ nguyên vật, bóc lớp vỏ rồi bám đường ống. |
| Thay đổi đại lượng | [Trái Đất 0:04](https://www.youtube.com/watch?v=hCkyIuXEGGk&t=4s) | Cắt cỡ nhìn, đặt chuẩn, tăng tốc mặt đất, thay số. Cùng một biến được thấy theo hai cách. |
| Giải thích bằng diễn xuất | [Hai tim 0:02](https://www.youtube.com/watch?v=_ak28Nr7JAU&t=2s) | Chớp mắt, đổi hướng đầu, đưa dụng cụ vào, lùi để lộ cộng sự. Đến 7,55 s mới sang sơ đồ. |
| Đặt hai khả năng cạnh nhau | [Giấc ngủ 0:38](https://www.youtube.com/watch?v=hiIIGMeMEuE&t=38s) | Đổi trạng thái hai nửa bên trong đầu. Trở về cảnh ăn với thước năng lượng, rồi đưa đối chiếu sang nhân vật khác. |
| Giải phẫu nhiều tỉ lệ | [Xương 0:00](https://www.youtube.com/watch?v=RQprZZJIb6Y) | Tư thế nâng tạ giữ nguyên khi thấy bộ xương. Từ xương vào bó sợi rồi phân tử. |
| Mạng lưới, dòng vật chất | [Dưới chân 0:02](https://www.youtube.com/watch?v=Lz9FwIaCNIE&t=2s) | Đường đất chia khung là biên giữa hai thế giới. Đi theo rễ để lộ trao đổi. Quay lại cây trước khi mở rộng ra cánh đồng. |
| Một ẩn dụ phải gánh cả phim | [Ký ức 0:00](https://www.youtube.com/watch?v=PqtggjVAi8M) · [10:52](https://www.youtube.com/watch?v=PqtggjVAi8M&t=652s) | Trải nghiệm biến thành vật có thể nhìn, làm mềm, thay đổi. Cơ chế ấy quay lại sau hơn mười phút. |
| Quy mô lớn, hồi hộp | [Sao Hải Vương 0:12](https://www.youtube.com/watch?v=or7HNFrK3Lg&t=12s) · [3:49](https://www.youtube.com/watch?v=or7HNFrK3Lg&t=229s) | Từ xa, đến vành đá, theo con tàu, vào buồng lái. Ở giữa tập, âm thanh tự đảm nhận một phần lời giải. |
| Kể chuyện cùng số liệu | [Virus 0:05](https://www.youtube.com/watch?v=h_eoe--f5Jk&t=5s) | Đổi từ một ngôi mộ thành cả nghĩa trang. Nhân vật di chuyển khi hai nhóm số liệu lần lượt hiện hai bên. |
| Thử một mô hình sai | [Cây 0:19](https://www.youtube.com/watch?v=pHJIhxZEoxg&t=19s) | Cho hậu quả giả định hiện ra. Đổi cảnh bằng một đường quét chéo, giữ cây ở giữa và cho vật chất đi từ không khí vào. |
| Mẫu đồ họa đời đầu | [GMO 0:10](https://www.youtube.com/watch?v=7TmcXYp8xu4&t=10s) | Chất liệu nhẹ, hai nửa đối lập, chia ba màn. Đến 0:28 có đoạn nhận diện, 0:37 có bảng chương. |
| Truyện giàu khoảng lặng | [The Egg 0:00](https://www.youtube.com/watch?v=h6fcK_fRYaI) | Tiếng môi trường đi trước lời. Chớp sáng rồi mới thấy hậu quả. Phim 25 fps này là đối chứng cho nhịp 60 fps phổ biến trong mẫu. |

## 2. Họ thực sự sản xuất thế nào

Theo [quy trình hãng](https://kurzgesagt.org/what-we-do?visit=videos), nghiên cứu dựa trên nguồn sơ cấp và trao đổi với chuyên gia, chuẩn bị bảng nguồn, viết lại nhiều vòng, thử ẩn dụ bằng phác thảo. Họ kết hợp hình vector, hình điểm ảnh, đồ họa thông tin, hoạt hình 2D và thành phần 3D. Lời đọc cung cấp nhịp cho diễn hoạt. [Epic Mountain](https://www.epic-mountain.com/our-work/) phụ trách nhạc, thiết kế âm và phối trộn.

[Hậu trường năm 2020](https://www.youtube.com/watch?v=uFk0mgljtns) cho biết quy mô lúc đó. Khoảng 200 bảng hình cho một phim, 2–3 họa sĩ trong 8–12 tuần, 2–3 người diễn hoạt trong 8–10 tuần. Các công đoạn có thể chạy song song trên nhiều tập. 1.200 giờ là con số họ đưa ra trong lần kể ấy, không dùng làm dự toán ở đây.

- [01:42](https://www.youtube.com/watch?v=uFk0mgljtns&t=102s) · Quyết định phép ẩn dụ và điểm chuyển ý khi còn phác thảo. Có thư viện, vẫn vẽ nhiều hình mới theo từng đề.
- [02:28](https://www.youtube.com/watch?v=uFk0mgljtns&t=148s) · Thu một lượt để giữ mạch rồi lấy lại câu, đoạn. Khi làm tại đây, dùng đọc thử để ráp bản thô, chốt lời rồi mới chốt khung.
- [02:51](https://www.youtube.com/watch?v=uFk0mgljtns&t=171s) · Tách tài sản, tổ chức các lớp, đặt khớp, làm chuyển động trong After Effects. Cinema 4D khi ấy được mô tả ở mức thử nghiệm.
- [03:33](https://www.youtube.com/watch?v=uFk0mgljtns&t=213s) · Nhạc theo hình đã dựng. Tiếng động làm rõ chất liệu và khoảng cách.

Nguồn kỹ thuật hữu ích nhất là lớp [cơ bản](https://www.skillshare.com/en/classes/motion-graphics-with-kurzgesagt-part-1/631970755) và [nhân vật](https://www.skillshare.com/en/classes/motion-graphics-with-kurzgesagt-part-3/140140401) của chính kênh, cùng [danh mục của giảng viên](https://sonjageracsek.me/online-classes/). Những con số trong lớp là ví dụ thực hành. Không suy thành cấu hình của mọi tập.

## 3. Ba đoạn cần hiểu đến từng hành động

### Tủ lạnh · Giữ vật khi thay cách nhìn

| Giây | Điều quan sát được | Ý nghĩa cho người dựng |
|---|---|---|
| 0–3,2 | Câu hỏi có mặt từ đầu. Nhân vật đi tới tủ, nảy lên nắm tay cầm. Mặt trời nhìn từ cửa sổ. | Đặt ngay nguồn nóng, vật muốn thử và người muốn mát. Cửa sổ đã được gieo cho cảnh cuối. |
| 3,2–3,8 | Cửa mở khi chữ còn đó. Làn khí làm nhân vật đổi nét mặt. | Vật chuyển nhờ lực ở tay. Tiêu đề nhường chỗ cho kết quả. |
| 3,8–6,43 | Phòng vẫn sáng, luồng khí và khuôn mặt kể cảm giác. | Cho người xem đủ thời gian tin vào dự đoán hợp lý. |
| 6,43–6,9 | Nền cùng nhân vật chìm vào tím, tủ mở vẫn sắc nét, dịch lên và phải. | Chỉ bỏ thứ đang gây nhiễu. Đây là chuyển lớp có chọn lọc, hòa tan toàn khung sẽ làm tủ mờ hai lần. |
| 8,8–9,4 | Thực phẩm mờ đi, đường nóng/lạnh lộ ngay ở vị trí cũ, nhãn lần lượt định vị. | Cho thấy phần bên trong bằng đúng biên vỏ. Nhãn bám đầu ống. |
| 11,6–13,6 | Nhãn đầu biến mất, điểm trên ống lớn thành kính tròn. Phân tử và nhãn mới hiện trước khi kính đầy màn. | Một vị trí trên thiết bị là nơi đổi tỉ lệ. Phóng mặt nạ tách khỏi độ phóng của hình trong kính. |
| 18–31 | Trở về thức ăn, so với da, cận bộ nén, rồi lùi ra mặt sau tủ. | Mỗi lần đổi cỡ nhằm trả lời một câu riêng. Cần vẽ cả mặt sau. |
| 38,67–51 | Mũi tên, lượng nhiệt ở lưng tủ, nhân vật phản ứng rồi hóa đơn tràn qua. | Vật gây cười cũng che điểm chuyển về phòng. |
| 52–57,8 | Phòng cũ trở lại, nước đọng trên sàn. | Hậu quả nhìn thấy được trên cùng bối cảnh. |
| 58–72 | Xoay tủ, đưa phần nóng ra ngoài cửa sổ. Tư thế nghỉ thay tư thế nóng bức. | Thay một điều kiện biên và kiểm lại dự đoán. Không kết bằng bảng tóm tắt. |

### Ký ức · Một vật đổi vai qua nhiều chương

0–3,6 s, các đốm tối tụ ở giữa trán, viền sáng thành một hạt rồi máy tiến vào. 3,6–6,6 s, mặt nước và mắt nhân vật cùng tồn tại, đàn cá lướt qua trước khi toàn thân hiện ra. 7,6–9 s, cảnh dưới nước co vào một hình tròn. 9–10 s, kích thước gần như đứng lại trong khi cá và người vẫn cử động. 10,2–14,4 s, đầu người vào từ đáy, nhiều ký ức khác xuất hiện. 15,7 s, chuyển sang mô hình trưng bày. Đến 17,4–23 s, mắt và ánh sáng làm thay đổi mô hình. **Cùng một đoạn lặn lần lượt là trải nghiệm, vật lưu trữ và vật có thể bị sửa.**

[07:33](https://www.youtube.com/watch?v=PqtggjVAi8M&t=453s) giới thiệu sự kiện quạ và sóc. [10:52–11:20](https://www.youtube.com/watch?v=PqtggjVAi8M&t=652s) chuyển từ bạn bè nghe kể, vào ký ức, đến kết nối bên trong, rồi trở về cuộc đối đầu đã bị phóng đại. Góc nhìn, phục trang và cách đánh thay đổi nhưng vẫn nhận ra hai bên. Nếu bỏ cảnh lặn, phần cuối phải dạy lại quy tắc. Khi viết bài mới, chọn một ẩn dụ tồn tại được cả trước và sau khi hiểu sâu hơn.

### Sao Hải Vương · Tỉ lệ và âm thanh

[0:12–0:35](https://www.youtube.com/watch?v=or7HNFrK3Lg&t=12s). Bỏ phần quảng bá trước 12 s. Mảng tối chiếm phần lớn hành tinh. 16,817 s cắt tới vành đá, dải sáng dẫn mắt sang rìa hành tinh. Khoảng 23 s tàu vào từ trái và nhỏ dần theo đường bay. Lúc 29,983 s đổi sang trong buồng lái. Cửa sổ vẫn chỉ về đích. Không mô phỏng bằng phóng to một tấm hình. Chuẩn bị riêng toàn cảnh, đám đá ở nhiều độ sâu, tàu, vùng sáng và nội thất. Hạt gần cần dịch tương đối nhanh hơn vật xa. Hình chiếu trên kính và mặt nhân vật cùng đổi khi bay vào vùng sáng.

[03:49–04:14](https://www.youtube.com/watch?v=or7HNFrK3Lg&t=229s). Chất giọng thay đổi khi tới thiết bị đo. Câu mời nghe kết thúc ở 238,83 s theo phụ đề tiếng Anh, câu kế bắt đầu 242,888 s. Khoảng 4,06 s giữa hai mốc có tiếng giòn, kéo dài đi cùng chớp. Sau đó hai đồ thị sóng giúp đối chiếu. Đó là khoảng thiếu lời trong phụ đề, không phải 4,06 s im lặng hay độ dài chính xác đo từ âm vị. Khi âm thanh chính là bằng chứng, chừa chỗ cho người xem nghe. Đừng để công đoạn tự cắt khoảng lặng nuốt mất nó.

## 4. Mỹ thuật có thể triển khai

1. **Vẽ ba trạng thái của cùng vật.** Ví dụ xe dừng, cửa đóng, rời bến. Phác đen trắng ở kích thước 160 px, nhận ra hướng mặt, tay và đạo cụ trước khi tô màu. Chuẩn bị hình thay thế khi xoay tới góc khuất. Nắn một hình phẳng qua mọi góc dễ làm vật méo.
2. **Tạo khối bằng mảng.** Chốt hướng sáng. Chia vật thành mặt chính, mảng khuất, phần nhận sáng có biên rõ. Dùng dải chuyển màu rộng cho trời, nước, thể tích và quầng cục bộ. Cảnh phòng tủ lạnh sắc cạnh và ít bề mặt hơn cảnh rừng. Cảnh rừng có cụm lá, vệt sáng, bụi, lớp màu lạnh ở xa và tiền cảnh bị cắt mép. Tránh dán cùng phản quang, bóng và viền lên tất cả vật.
3. **Màu có nhiệm vụ.** Trong tủ lạnh, tường tại (8,14) của ảnh 180 × 320 khoảng #4DE1FD ở 6,05 s, đổi #25005E khi soi ống ở 9,33 s, rồi #D7FAFD lúc sang phân tử ở 14 s. Sàn dưới cùng ở (91,290) lần lượt #E5FEFC, #4C0084, #82E9FC. Tên biến màu nên là vai trò, chẳng hạn phòng, khu vực giải thích, dòng nóng, dòng lạnh. Màu lấy mẫu có sai số nén.
4. **Phân bổ chi tiết.** Tạo một vùng có tương phản nội bộ mạnh tại điểm hành động. Làm nhạt cụm xa, giảm chi tiết ngay sau mắt và chữ, cho vật tiền cảnh cắt biên khi cần độ sâu. Nếu vẽ biểu đồ, ưu tiên vạch, hướng, đơn vị và gốc so sánh. Cảnh hai nhóm số liệu trong [Virus 0:10–0:17](https://www.youtube.com/watch?v=h_eoe--f5Jk&t=10s) trả tiền cảnh cho dữ liệu theo thứ tự đọc, vẫn giữ nhân vật ở giữa.
5. **Chữ theo khổ.** Cả sáu Shorts có câu hỏi hoặc khẳng định ngay trên hình đầu. Câu đó rời sân khấu xấp xỉ 2,1–4,3 s tùy tập. Phụ đề ngắn, có lúc giữ tới sau điểm cắt. Ở Trái Đất, quan sát thấy tâm phụ đề quanh 76% chiều cao ở các giây đầu. Đó là vị trí đo ở mẫu, cần kiểm UI thực tế. Với phim ngang, thường cho hành động mở lời, tiêu đề chương đến sau. Nhãn có thể là vệt nghiêng, bong bóng hội thoại, hộp cố định hoặc chữ cạnh trục. Không xác nhận được font gốc bằng hình. Có thể thử Be Vietnam Pro đậm và vừa cho tiếng Việt, kiểm lại dấu, chiều ngang và khoảng thở.
6. **Nhân vật có ý định.** Dùng vai, hướng nhìn, mí và thế đứng để thể hiện chờ đợi, nhận ra, hụt hẫng. Lấy [hai tim 3,1–5,2 s](https://www.youtube.com/watch?v=_ak28Nr7JAU&t=3s) làm bài tập quan sát. Ở 4,90–5,18 s, tác nhân bên phải lộ từ dưới khi khung mở rộng. Cần vẽ phần chân và vật dụng ngoài vùng nhìn ban đầu. Nhân vật riêng của dự án phải tác động vào vật, không cần linh vật của kênh.

## 5. Diễn hoạt và đo chuyển động

**Cách rig từ bài học.** Đặt gốc thân ở hông, cổ theo thân, đầu theo cổ, mặt trong đầu có dịch riêng để giả chiều sâu. Khuỷu và bàn tay có điểm điều khiển, bàn chân trụ không trôi. Tách mắt, mí, tóc, vạt áo, điểm sáng. Đặt pivot theo khớp thật. Họa tiết chạy theo thân rồi cắt bằng biên áo. Vẽ tư thế chính trước, thử đường đi và giữ tư thế, sau đó mới so le mắt, tay, tóc và đạo cụ. Khóa điểm chạm ở tay cầm cho tới lúc buông. Nếu vật quay, tính điểm cầm trong hệ tọa độ của vật rồi chuyển sang hệ của nhân vật.

Ở lớp cơ bản với 60 fps, giảng viên nêu ví dụ 50 khung cho một động tác vừa, 10–30 cho động tác gọn, 5–10 cho bật nhãn, dùng Easy Ease cho một số vòng lặp, thử ảnh hưởng tay nắm 75% cho động tác khác. Lớp nhân vật có ví dụ để tay trễ 3 khung và giữ tư thế 20 khung. Quy đổi theo giây khi đổi fps. 75% trong trình sửa vận tốc không có nghĩa mọi vật đều dùng cùng đường cong CSS.

**Ba phép đo thực nghiệm.** Khung đầu là 0. Tệp [motion.csv](motion.csv) chứa mọi mẫu trong ba cửa sổ. Kiểm lại bằng chuỗi hình gốc trước khi áp quy luật vào vật khác.

| Chuyển động | Tọa độ theo thời gian | Điều cần tái tạo |
|---|---|---|
| [Nâng tạ](https://www.youtube.com/watch?v=RQprZZJIb6Y&t=1s), trung vị y của đĩa trái / H | 1,20 s 59,1% · 1,50 55,9% · 1,60 51,6% · 1,70 42,2% · 1,80 36,3% · 2,10 32,2% | Gần 35% hành trình rơi vào 0,1 s giữa 1,60 và 1,70. Nhân vật hạ thấp người đỡ tạ. Trước đó đĩa đứng yên khi thân đã chuẩn bị. |
| [Nhãn vận tốc](https://www.youtube.com/watch?v=hCkyIuXEGGk&t=4s), rộng / W | Cắt 4,283 s · 4,70 1,1% · 4,80 10,6% · 4,90 29,4% · 5,00 57,2% · 5,10 70,0% · 5,20 71,1% | Cho mắt đặt lại trên cảnh mới, nhãn vừa nở vừa đi lên, trục y hơi vượt rồi hạ. Số tiếp tục đổi khi vỏ đã đứng. |
| [Ký ức](https://www.youtube.com/watch?v=PqtggjVAi8M&t=7s), dây cung sáng ở y=90 / W | 7,8 s 91,6% · 8,0 81,2% · 8,4 62,5% · 8,8 50,9% · 9,0 49,1% · 9,6 49,1% | Biên tròn co chậm dần. Chủ thể bên trong tiếp tục diễn. Sau nhịp giữ, cả nhóm mới di chuyển nhường chỗ cho nhân vật. |

**Cách đo lại.** Mẫu dọc 180 × 320 và ngang 320 × 180 thu nhỏ bằng FFmpeg scale area, RGB24. Đĩa tạ trong dải x từ 10 tới 40, lọc 37<R<135, 80<B<204, G<62, B>1,3R. Nhãn đo độ rộng từ pixel trắng đầu đến cuối trong 103 dòng trên, min(R,G,B)>226 và chênh kênh dưới 20. Dây cung đo từ trái tới phải của vùng G>84, B>130 trên dòng 90. Đây là đại lượng đại diện, không phải đường kính chính xác hoặc thông số máy quay.

**Mốc dựng khác mốc cắt.** `scdet` ngưỡng 12 trên bản thu nhỏ báo 5 lần với tủ lạnh. Riêng Trái Đất có 6 tín hiệu từ 23,817 đến 24,1 s do một chuỗi chớp khi va chạm. Ngược lại, Virus đổi cả không gian từ nghĩa trang lên hành tinh qua cú lia khoảng 9,45–10 s mà không vượt ngưỡng này trong 48 giây đầu. Không dùng số tín hiệu để ấn định tần suất cắt. Không cần tái dùng chớp tương phản mạnh.

## 6. Đạo diễn tiếng Việt và âm thanh

- Dựng câu quanh một quan hệ có thể thấy. Đọc bình tĩnh và rõ. Hạ tốc ở ngoại lệ, đặt khoảng nghỉ cho người xem tự thử. Giọng Anh trong mẫu không là căn cứ chọn số từ mỗi phút tiếng Việt. Canh trên bản đọc thật, không giả giọng người dẫn.
- Đánh dấu ba thời điểm khi rà lời. Ví dụ vật đã nhận diện được trước danh từ, lực phát sinh quanh động từ, kết quả tồn tại đủ lâu qua cuối câu. Nếu hình cung cấp cú bất ngờ, giữ vật ngoài khung đến đúng lúc.
- Viết riêng một dòng cho nhạc, một cho môi trường và một cho va chạm. Đổi bè khi góc nhìn chuyển từ đời thường sang phân tích. Dành âm sắc riêng cho vật lặp lại. Ở The Egg khoảng 0–6 s, tiếng môi trường vào trước, nhịp hình và câu đầu dẫn tới chớp sáng. Ở Tủ lạnh khoảng 48–52 s, nhịp đùa trên lời đi cùng hóa đơn và chuyển về phòng.
- Trung vị âm lượng tích hợp của sáu Shorts khoảng −13,7 LUFS, sáu phim ngang khoảng −15,85 LUFS. Dải LRA tương ứng có trung vị 1,75 và 3,05 LU. Đo toàn bộ bản phát, kể cả quảng bá. Không suy được tỉ lệ nhạc so với giọng hoặc thông số phòng thu. Dùng chuẩn mix của dự án, kiểm nghe qua loa nhỏ và tai nghe, không chạy đua theo mẫu tủ lạnh có đỉnh giải mã dương.

## 7. Đưa vào dự án gen-video

**Không lấy dự án cũ làm chuẩn.** `projects/mai-qkht-kurz/STYLE.md` có nguồn hướng dẫn của Founder Stack By Naz, còn `projects/mai-tld-kurz/STYLE.md` có phân tích Shorts lẫn lựa chọn riêng của Mai. Khi mở MP4, phần WILL 0–10 s thay từ sticker sang cổng, giấy, tiêu đề rồi cổng mới. Phần HAD 0–11 s phải chia chú ý cho công thức, đồng hồ, nhân vật và tờ kiểm tra. Bản v2 test biểu diễn quá trình đổi từ dễ đọc hơn, vẫn cần một tình huống phân biệt hai thời điểm nếu mục tiêu là giải thích cách dùng thì. Nếu đề chỉ dạy cấu trúc, tách riêng bài đó và kiểm động từ bất quy tắc.

**Bài thử 14 s** trong [mai-had.json](mai-had.json) cho thấy xe đã rời lúc 07:00 trước khi Mai tới lúc 07:02. Điểm kể là lúc Mai đến. Vé, đồng hồ, khoảng trống xe đỗ giữ vai trò xuyên cảnh. Khi trở về khung đầu, người xem đã hiểu khoảng trống. Chỉ khi ấy mới gắn hai mệnh đề. Đây là mẫu áp dụng nguyên lý, chưa thu hoặc render.

### Các bước cho lần có yêu cầu dựng

1. Chọn đoạn chính chủ cùng màn hình và mục tiêu. Mở lại từ 3 s trước đến 3 s sau hành động. Nếu có tệp, chạy `.venv\Scripts\python -m vidgen dissect <video.mp4>` và xem ảnh liên tiếp ở fps gốc quanh các chuyển động. Ghi điểm nhìn trước/sau, vùng chữ, hình nào bị che, âm gì vào trước.
2. Lập bảng dữ kiện, giả định, nguồn và chỗ phải giản lược. Mỗi đoạn chỉ một câu hỏi chính. Phác sáu hình bằng nét đen gồm thiết lập, dự đoán, tác động, bên trong, hệ quả, kiểm lại. Có thể bỏ hoặc thêm hình theo nội dung. Ráp thô để phát hiện thiếu mắt xích.
3. Chốt ba khung màu gồm toàn, cận, giải thích. Vẽ vật theo lớp và tư thế. Tách lớp trợ giúp đo khỏi lớp vẽ. Tạo tên nhất quán cho tâm mắt, điểm bám tay, chân, vệt sáng và vùng nhãn. Phác cả phần sẽ lộ sau khi lia.
4. Dùng `template: "bespoke"` và `projects/<slug>/film.js`. Xây một lần, tính trạng thái mỗi khung từ T tuyệt đối. Động tác trong cảnh dùng `t = T - start`. Vật qua cảnh giữ ID và trạng thái. Với SVG dùng nhóm lồng, clipPath và mask. Với Canvas lưu dữ liệu hình học riêng để QA. Mô phỏng phức tạp có thể tính sẵn với bước cố định. Mọi hạt có seed. Không dùng đồng hồ hệ thống hay tích lũy vị trí theo số lần gọi render.
5. Tua qua lại một thời điểm sau khi đi qua cảnh khác. Nếu hình khác, kiểm thứ tự khởi tạo, font, noise và các tween còn chạy. Đừng dùng scale toàn sân khấu để thay chuyển phối cảnh. Nếu dùng GSAP cần timeline dừng, gán thời gian trực tiếp, khóa cả CSS và video con.
6. Thử đoạn khó nhất có đủ tương tác, đổi cỡ và âm thanh trước khi nhân rộng. Ưu tiên xuất thử đúng fps, vì bản 12 fps có thể bỏ nhiều bước của chuyển động 5–10 khung tại 60 fps. Dùng nhân vật, minh họa và âm thanh mới hoặc tài sản có quyền. Giữ nguyên yêu cầu duyệt chi phí của dự án.
7. Kiểm `vidgen qa projects/<slug>/project.json --widths 320,360,736` và giải mã MP4 bằng `tools/mp4_sheet.py`. Xem cạnh đoạn tham chiếu cùng khổ ở tốc độ thật, tốc độ chậm và khi tắt tiếng. Thêm mẫu đúng các điểm va, cực trị, nhãn vào, đổi hướng và giữa chuyển cảnh.

### Phiếu quyết định sửa

| Thử | Nếu chưa đạt |
|---|---|
| Che phụ đề. Kể lại được nguyên nhân và hệ quả bằng những vật đã thấy? | Dựng lại hành động, tạm bỏ nhãn. |
| Hình đầu và cuối có cùng điều kiện so sánh? | Giữ thước đo, hướng máy hoặc mốc thời gian, chỉ đổi biến cần giải thích. |
| Dừng ở lúc tay chạm, bàn chân hãm, vật chui ra sau lớp khác. Có trượt hay xuyên hình? | Dời pivot, khóa tiếp xúc, tách vật trước/sau. |
| Che nhân vật. Lời giải có mất một hành động quan trọng không? | Nếu không, cho nhân vật làm việc hoặc bỏ bớt. |
| Xem 5 khung quanh chỗ đổi cảnh. Mắt tìm đúng chủ thể tiếp theo không? | Giảm biến động cạnh tranh, nối bằng vị trí, hướng hay nhịp âm. |
| Nghe riêng lời, rồi nghe cùng nhạc. Từ khóa và khoảng chờ còn rõ? | Giảm nhạc và bớt âm báo, giữ khoảng ngừng mang nội dung. |
| Khung tĩnh đẹp nhưng xem liền vẫn như slide? | Kiểm lại phần giữa hai tư thế. Động tác phải có chuẩn bị, lực, biến đổi và phản ứng. |

## Phạm vi bằng chứng

Tổng 86 phút 36,5 giây. Đã giải mã toàn bộ ở lưới 5 Hz, 25.989 mẫu 160 × 90 hoặc 90 × 160, xem các bảng tổng quan rải theo thời lượng, soi dày đoạn chọn và nghe các cửa sổ điển hình. Đã dò theo fps gốc trên toàn bộ sáu Shorts và 48 s đầu của sáu phim ngang. FFmpeg ebur128 đo bản phối đầy đủ. Không xem thủ công từng khung toàn bộ phim. Không có file Illustrator, After Effects, đường cong gốc, lớp âm thanh rời hay dữ liệu giữ chân người xem của kênh. Số đo dùng để kiểm giả thuyết. Quy trình trên còn phải chứng minh bằng đoạn phim cụ thể.
