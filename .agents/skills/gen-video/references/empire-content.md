# Empire — nội dung TikTok: chọn đề tài, viết kịch bản, đăng

Mục tiêu: kênh TikTok Empire nhìn vào là nhận ra, nội dung **hay và đúng**, dẫn từ điều thú vị sang kiến thức
học sinh học. Viral phụ thuộc nhiều yếu tố; việc của mình là làm nội dung hay trước. Bằng chứng ở
`research/tiktok-2026-10-23/` (518 video của 5 kênh, transcript 50 video, nghe 5 giọng) và
`research/tiktok-2026-10-21/`, `research/international-2026-10-21/`.

## 1. Điều rút ra từ các kênh tham khảo (đo ngày 23/10/2026)

Kênh: BaiLearn Toán Học, Aiducation Official, Trạm Dừng Toán Học, VẬT LÝ với AIducation, 29edu.

| Dạng | Lượt xem trung vị | Lưu/xem | Chia sẻ/xem | Vai trò |
|---|---|---|---|---|
| Trend / game đời sống → toán (xì dách 16 điểm 1,1M; thùng phá sảnh 817K) | 261K | 0,5% | 2,0% | kéo người mới |
| "Lưu lại" tổng hợp công thức (dây giày 2,2M; ôn giữa kỳ 487K, 10% lưu) | 39K | 3,6% | 1,8% | lượt lưu, follow; bám lịch thi |
| Series hiện tượng mỗi ngày (nồi áp suất ngày 1: 218K, kênh 15 ngày tuổi) | 30K | 1,2% | 3,3% | thói quen, comment |
| Đề thi / câu chặn / dạng bài (29edu: không video nào dưới vài chục nghìn) | 42K | 2,3% | 1,6% | học sinh ôn thi |
| Bản chất / "tại sao" (0⁰ = 1: 489K) | 47K | 0,8% | 1,5% | uy tín chuyên môn |

- Độ dài video thắng: 50 giây – 4 phút 30. Không bắt buộc < 60 giây; độ dài theo số bước cần giải thích.
- Lời đọc kín 97–100% thời lượng, 200–310 âm tiết/phút, giọng Bắc, năng lượng cao; nhạc nền vừa; 2/5 kênh có tiếng "pop" khi chữ hiện.
- 4/5 kênh nền tối; kênh nào cũng có 2–3 dấu hiệu lặp lại trên **mọi ảnh bìa** (logo mờ giữa khung, khung tiêu đề, mascot, "Ngày X/100").
- Phần lớn video tự gắn nhãn nội dung AI.
- Cuối video thường có câu hỏi để comment hoặc hai lựa chọn ("dằn hay rút?", "comment đáp án").

Nguồn ý tưởng của họ (dấu hiệu, chưa chứng minh): đề thi Việt Nam (câu chặn, đề giữa kỳ từng trường);
chủ đề kinh điển nước ngoài làm lại (công thức dây giày, định lý Pick, 0⁰, hiệu ứng Mpemba);
kiểu Trung Quốc/Douyin (thái cực bát quái → tam giác Pascal/Dương Huy, lời dẫn kiếm hiệp, "mỗi ngày một hiện tượng");
trend Việt (xì dách, 20/10, trung thu, aura farming); kênh làm lại chủ đề của nhau (hashtag `#glassbox`).

## 2. Lộ trình dạng nội dung của Empire

| Thứ tự | Dạng | Template | Nhiệm vụ |
|---|---|---|---|
| 1 | **Vì sao?** hiện tượng quanh nhà → cơ chế → kiến thức | `empire/vi-sao` (có) | series đều đặn, comment |
| 2 | **Toán trong trend**: game/đời sống Việt → mô hình → lời giải bất ngờ | cần tạo | kéo view |
| 3 | **Lưu lại**: một khung tổng hợp công thức theo lịch thi | cần tạo | lượt lưu |
| 4 | **Câu chặn**: giải câu khó đề thật bằng một hình | cần tạo | học sinh ôn thi |
| 5 | **Bản chất**: vì sao công thức đúng | cần tạo | uy tín |

Mỗi dạng mới dùng chung kit (poster, vương miện, nền, con dấu) và có bố cục riêng. Làm và duyệt từng dạng một.

## 3. Chọn đề tài

Một đề tài tốt có đủ 4 điều:
1. **Móc**: điều ai cũng gặp hoặc đang hot (nồi cơm, ngăn đá, xì dách, trend đang chạy) hoặc một nghịch lý.
2. **Một ý học được** mà người xem kể lại được sau video; gọi tên kiến thức trên lớp (sự sôi, khối lượng riêng…). Chưa đối chiếu SGK thì không ghi lớp cụ thể.
3. **Minh hoạ được bằng chuyển động** (thứ gì thay đổi, đi đâu, nhiều lên/ít đi).
4. **Nguồn kiểm được**: OpenStax, Khan Academy, NASA, USGS, NOAA, Exploratorium, bằng sáng chế, SGK; Wikipedia chỉ là nguồn phụ kèm số liệu. Ghi `sources` (url + câu nào dựa vào nguồn) trong project.json.

Tìm ý: kênh khoa học nước ngoài (Veritasium, Steve Mould, MinutePhysics, 3Blue1Brown, TED-Ed, Kurzgesagt),
Douyin/Bilibili (từ khoá 每天一个物理现象, 数学之美, 生活中的化学), đề thi Việt Nam, trend TikTok Việt (kiểm ngày lan truyền
và ghi nguồn, không gọi trend cũ là đang hot). Lấy **ý**, không lấy video/hình/lời của người khác; dựng lại bằng hình và lời của Empire.

## 4. Công thức kịch bản "Vì sao?" (55–70 giây, 6–7 cảnh)

| Cảnh | Kind | Việc | Ví dụ (#02) |
|---|---|---|---|
| 1 | hook | Kết quả gây tò mò + câu hỏi. Poster (`cover`) là câu hỏi ngắn | "Cơm vừa chín là… cạch! … Vậy làm sao nó biết cơm đã chín?" |
| 2 | predict | Cho người xem đoán A/B (giữ chân + comment) rồi trả lời | "Nó hẹn giờ, hay nó đo nhiệt độ?" |
| 3–5 | explain | Mỗi cảnh một bước cơ chế, có hành động nhìn thấy | sôi ≈100 °C → nam châm + ferit → hết nước, vọt nhiệt, cạch |
| 6 | answer | Gọi tên kiến thức + con dấu vương miện | "Đang sôi, nhiệt độ không đổi" |
| 7 | outro | Câu hỏi vận dụng để comment + tập sau | "Cho ít nước, nồi nhảy Ủ sớm hay muộn?" |

Viết lời:
- Văn nói, câu ngắn, 2–3 câu mỗi cảnh; số đọc bằng chữ khi cần ("một trăm độ C", "chín phần trăm").
- Mở bằng hành động/âm thanh/tình huống, không mở bằng tên bài học.
- Nói rõ điều kiện mô hình ("nồi cơm nút gạt", "ở áp suất thường", "nước ngọt").
- Không bịa số; số nào cũng có nguồn. Không dùng `~` trên hình (trông như dấu trừ), dùng `≈`.
- Câu hỏi cuối phải có đáp án đúng rõ ràng suy ra từ chính video.

## 5. Giọng đọc

Ba video thử dùng Edge Hoài My (miễn phí; #01 tốc độ +4% để so A/B với bản cũ, #02–#03 +10%); người dùng thấy chưa ổn.
Vòng 2 (23/10/2026): **Gemini 3.8 Flash TTS** có 40 giọng tiếng Việt bản địa (ID `vi-vn-…`, xem
`research/voice-2026-10-23/gemini-vi-voices.json`) và cho **thiết kế giọng riêng** (ID `voice_…`, lưu ở
`research/voice-2026-10-23/designed.json`, hết hạn 1 năm sau lần dùng cuối). Trang nghe `output/final/empire-voice-ab/index.html`.
**Người dùng chọn bằng tai**, sau đó cố định một giọng cho cả series (giọng cũng là nhận diện).

Dùng trong project.json:
```json
"voice": {"provider": "gemini", "name": "vi-vn-tutor-1", "style": "Hào hứng, nhịp nhanh, rõ chữ, như người dẫn video khoa học trên TikTok",
          "continuous": true, "pause": 0.6}
```
- `name` là ID thư viện hoặc giọng thiết kế → pipeline tự gọi model `gemini-3.8-flash-tts` (API Interactions).
- `style` ngắn, cố định cho cả series (tài liệu Google: chỉ dẫn dài làm giọng trôi). `rate`/`pitch` không áp dụng; muốn nhanh hơn thì ghi trong `style`.
- Bậc miễn phí: 3 request/phút và 10 request/ngày (đo 23/10/2026); build đọc liền cả kịch bản nên 1 request/video, lỗi/sửa kịch bản tốn thêm request. Bậc trả phí ≈ $0,81 cho 1 giờ audio (giá 2026, kiểm lại trước khi dùng).
- Gemini không trả mốc từng từ: phụ đề karaoke và `K.cue` dùng mốc ước lượng theo khoảng lặng và dấu câu (đầu câu thường khớp; giữa câu có thể lệch, có từ lệch hơn 1 giây). Đặt hành động chính ở đầu câu thay vì giữa câu; xem lại MP4 chỗ đồng bộ quan trọng.
Ghi giọng thực tế từ `work/<slug>/build.json` vào QA.

## 6. Đăng TikTok

- File: `output/<slug>.mp4` (1080×1920, H.264/AAC). Ảnh bìa: khung đầu (poster) — `output/<slug>-review/cover.jpg`.
- Caption: câu hỏi của video + 1 câu gợi tò mò + hashtag. Ví dụ:
  `Vì sao nồi cơm tự nhảy sang Ủ? Bí mật là một cục nam châm dưới đáy nồi 🧲 #vatly #khoahoc #LearnOnTikTok #hoccungtiktok #empire #visao`
- Bật nhãn **nội dung do AI tạo** khi dùng giọng AI.
- Đăng theo series (#01, #02…) đều đặn; ghim video tiêu biểu; playlist theo dạng.
- Sau 48 giờ ghi: lượt xem, thời gian xem trung bình, % xem hết, lưu/xem, chia sẻ/xem, comment; so theo dạng, không kết luận từ 1 video.

## 7. Kho ý tưởng (chưa kiểm nguồn — kiểm trước khi làm)

**Vì sao?** (Vật lý · Hoá · Sinh quanh nhà)
1. Rắc muối lên đá sao lại tan nhanh? → hạ nhiệt độ đông đặc của dung dịch (OpenStax Chemistry: colligative properties).
2. Trà hoa đậu biếc vắt chanh sao đổi màu? → chất chỉ thị axit–bazơ (anthocyanin).
3. Quạt không làm không khí lạnh đi, sao vẫn thấy mát? → bay hơi mồ hôi, đối lưu.
4. Rót nước sôi vào cốc thuỷ tinh dày sao dễ nứt? → giãn nở nhiệt không đều.
5. Cầu có khe hở để làm gì? → giãn nở nhiệt.
6. Ống hút trong cốc nước trông như gãy? → khúc xạ ánh sáng.
7. Táo cắt ra sao bị thâm, vắt chanh lại đỡ? → enzyme oxi hoá, pH.
8. Xà phòng sao rửa được dầu mỡ? → phân tử hai đầu ưa nước/kị nước, mixen.
9. Chim đậu dây điện sao không bị giật? → hiệu điện thế giữa hai chân gần bằng 0 (kèm cảnh báo an toàn).
10. Dầu ăn sao nổi trên nước? → khối lượng riêng + không trộn lẫn.
11. Tủ lạnh lấy cái lạnh từ đâu? → chất làm lạnh bay hơi thu nhiệt.
12. Sạc nhanh sao điện thoại nóng? → toả nhiệt khi có dòng điện.
13. Trời xanh mà hoàng hôn đỏ? → tán xạ ánh sáng.
14. Bánh mì nướng sao vàng giòn và thơm? → phản ứng Maillard.

**Toán trong trend** (kiểm trend còn nóng không): Vietlott 6/45 trúng độc đắc 1/8.145.060 (= C(45,6)); chia tiền nhóm
sao cho công bằng; gấp giấy 42 lần chạm Mặt Trăng (luỹ thừa); Monty Hall với 3 hộp quà; 0,999… = 1; bao lì xì Tết và kỳ vọng.

**Lưu lại** (theo lịch thi): công thức lượng giác, đạo hàm, xác suất, chuyển động thẳng, bảng tính tan — ra trước kỳ giữa/cuối kỳ 1–2 tuần.
