# Hướng dẫn chung: loạt video giải thích kiểu Kurzgesagt (kênh YouTube, 16:9, tiếng Việt)

Mỗi agent làm TRỌN một video trong `projects/<slug>/`. Chạy lệnh từ gốc repo `C:\Users\ADMIN\Documents\ChatGPT\gen-video`.
Không commit, không gọi API trả phí, không chạy giọng đọc (Codex làm sau), không sửa thư mục của agent khác.
`projects/_kenh-yt/` dùng chung: chỉ đọc. Thấy bộ vẽ có lỗi thì ghi vào báo cáo và tự vẽ hàm thay thế trong `src/` của bạn.

## 1. Nội dung
- **Giữ chủ đề của video tham khảo, viết kịch bản MỚI.** Không mở phụ đề, transcript hay bài tóm tắt của video đó, không dịch hay diễn đạt lại lời của họ. Tự nghiên cứu từ nguồn gốc (bài báo khoa học, NASA, ESA, NOAA, bảo tàng, đại học, bách khoa có dẫn nguồn), tự chọn mạch kể, ví von, cú lật, câu kết.
- Hai chỗ lấy từ video tham khảo: **chủ đề** và **dạng video** (hình vector phẳng, màu rực, kể bằng vật thể, giọng dí dỏm). Bảng khung hình của video tham khảo ở `work/_kenh-yt/mau/<id>.jpg` để học nhịp và mật độ hình. Không dựng lại đúng cảnh, bố cục, nhân vật của họ. Không chim, vịt, logo, tên kênh của họ.
- Đi theo **dạng kể** được giao. Mười video cùng kênh phải khác nhau về câu mở, dạng kể, cú lật, câu kết, tiêu đề. Không mở bằng "Bạn có bao giờ tự hỏi", không kết bằng "vậy lần tới khi bạn…", không xin đăng ký kênh giữa phim.
- Mọi số liệu và khẳng định phải **mở trang nguồn thật** rồi ghi vào `NGUON.md`: ý trong kịch bản (kèm id cảnh) · link · trang nói gì (tóm ngắn) · đã mở. Không mở được nguồn thì bỏ ý đó. Chỗ khoa học còn tranh cãi thì nói là còn tranh cãi. Chỗ hình giản lược hay sai tỉ lệ thì ghi vào NGUON.md. Không khuyên chữa bệnh.
- Giọng kể: bạn thân thông minh. Câu ngắn, cụ thể, có hài. Ví von bằng thứ người Việt quen (xe máy, bát phở, sân bóng…) khi hợp, đừng nhồi. Đọc to lên phải trôi. Tránh giọng dịch.
- **Độ dài 8:00 đến 9:30** theo `kz.py stats` (khoảng 1.750–2.100 tiếng), **55–75 cảnh**, mỗi cảnh 5–12 giây, một ý, một hành động nhìn thấy được. 15 giây đầu phải có câu hỏi hoặc tình huống gây tò mò; mỗi 60–90 giây có một bước ngoặt.

## 2. Tệp phải có trong `projects/<slug>/`
- `project.json` theo mẫu `projects/yt-fermi/project.json`. Mỗi cảnh: `id` (chữ thường, gạch nối), `kind` ("shot"), `mood` (calm wonder curious funny tension action sad triumph; đổi theo chương, nhạc tự theo), `narration`, `display`, tuỳ chọn `hold` (giây im lặng thêm sau câu, dùng để hình tự nói, 0.5–2), tuỳ chọn `sfx_cues` `[{"type":"pop-organic","at":"cụm từ trong narration","volume":0.25}]`. `score`: `key`, `bpm` (80–112), `lead` ("pluck"/"bell"), `seed`, chọn khác mẫu.
  - `narration` = lời cho máy đọc: số, đơn vị, ký hiệu viết hết thành chữ ("ba nghìn bốn trăm ki lô mét"), tên nước ngoài viết theo cách đọc Việt ("Féc-mi"), từ viết tắt viết cách đọc ("đê en a"). Không có chữ số.
  - `display` = câu thật cho phụ đề ("3.400 km", "Fermi", "DNA"). **Cùng số câu** với narration.
  - `sfx_cues` khoảng 25–45 tiếng cho cả phim, volume 0.12–0.35. Loại có: card-slide-1 cloth-swoosh swipe-organic swipe-cinematic whip-snap whoosh-deep whoosh-fast whoosh-swish-large bass-drop bass-impact bell-hit-heavy explosion-cinematic punch-heavy soft-hit-heavy sub-boom-cinema thud-dull wood-hit-medium reverse-shimmer-swell riser-cinema-2s riser-short-1s sci-fi-powerup suckback-vacuum click-mechanical drop-bubble pluck-soft pop-hand pop-message pop-organic pop-rubber snap-glass switch-toggle coins-drop confirm-bright reveal-cinematic reveal-glass reveal-zen shimmer-aha page-turn-crisp camera-shutter clock-countdown-3s error-buzzer-clean heartbeat-suspense question-curious tick-single warning-alert gasp-surprise glitch-digital record-scratch.
- `src/00-vat.js` (vật và nhân vật riêng của video), `src/10-….js`, `src/20-….js`… (hàm vẽ từng cảnh). `film.js` do kz.py ghép ra, đừng sửa. Mọi tệp chung một phạm vi, tên hàm không được trùng tên trong `kit/*.js`.
- `KICH-BAN.md`: câu hỏi chính, điều người xem ít nghe ở kênh khác, dạng kể, cú lật, 3 tiêu đề gợi ý, ý tưởng ảnh bìa, mô tả YouTube kèm nguồn, và **`[CHỦ KÊNH ĐIỀN: …]`** một câu hỏi cụ thể trả lời được trong 5 phút, chỉ rõ chèn sau cảnh nào (lời trong project.json vẫn phải trọn vẹn khi chưa điền). Kèm bảng cảnh: id · lời · hình làm gì.
- `NGUON.md`.

## 3. Hình: tiêu chuẩn
Xem `work/_kenh-yt/mau/nam-sau.jpg` (mức chất lượng trong repo cần đạt hoặc vượt), `work/_kenh-yt/mau/7_e0CA_nhaE.jpg` (mật độ và màu của dạng này), `work/_kenh-yt/mau/kit-mau.jpg` (thử nhanh bộ vẽ, chỉ là mức sàn). Đọc `projects/_kenh-yt/kit/*.js` trước, đó là API. Nguyên tắc diễn hoạt: `skills/gen-video/references/kurzgesagt-motion.md` mục "Diễn hoạt".
- **Kể bằng vật và hành động.** Che hết chữ vẫn hiểu chuyện gì đang xảy ra. Vật chính to, chiếm 35–70% khung, có mắt hoặc có thái độ khi hợp. Vật phải LÀM gì đó trong cảnh (đẩy, vỡ, nuốt, rơi, phình…), không chỉ trôi hay phập phồng.
- **Vẽ kín khung, có chiều sâu**: nền xa, lớp hành động, tiền cảnh cắt mép. Thẻ phẳng một màu với vật và nhãn chỉ dùng cho cảnh so sánh, tối đa 1/5 số cảnh. Không để cảnh nào chỉ có nền chuyển màu với một vật nhỏ ở giữa.
- **Màu rực và đổi theo nơi chốn**: mỗi chương một bảng màu riêng (tím–cam, ngọc–vàng chanh, xanh thẳm–hồng…), khối phẳng, 2–3 tông mỗi vật, viền sáng. Không dùng một nền tím cho cả phim.
- **Đầu tư vẽ riêng 6–10 vật/nhân vật chủ đạo** của video ở `00-vat.js`, nhiều chi tiết, có tư thế/trạng thái. Đừng dựng cả phim bằng hàm có sẵn.
- **Vật dẫn xuyên phim**: một vật hay một ẩn dụ quay lại nhiều lần và mang nghĩa mới ở cảnh cuối.
- `dom()` (đom đóm tên Đom) là nhân vật của kênh: xuất hiện 3–7 cảnh, có việc để làm, không bắt buộc ở mọi cảnh.
- **Chữ rất ít**: tối đa 3 cụm một lúc, mỗi cụm ≤ 6 từ, cỡ ≥ 34 px, chỉ tên, số, nhãn. Không chép lời đọc lên hình. Phụ đề rời đã có tệp .srt. Chữ tiếng Việt đủ dấu.
- **Nhịp**: trong mỗi cảnh, cứ 2–3 giây phải có một thay đổi đáng kể (hành động mới, máy chuyển, vật mới vào). Dùng `KZ.enter` cho khoảng một nửa điểm nối, chọn kiểu theo nghĩa (chui vào vật: zoom; đổi nơi: wipe/push); còn lại cắt thẳng. Hành động rơi đúng từ khoá qua `s.at/s.on/s.hit`.
- **Hình phải bám mốc lời đọc, không bám số giây cứng**, vì giọng thật sẽ dài ngắn khác. Dùng `s.on('cụm từ')`, `s.p`, `s.d`; số giây cứng chỉ dùng cho độ dài một động tác hoặc chuyển động lặp. Thử cả `--tempo 0.85` và `1.2`.
- Hàm cảnh là hàm thuần của thời gian: không `Math.random`, `Date`, biến cộng dồn. Ngẫu nhiên dùng `rand(i)`. Mỗi `at()/camera()/save()` phải có `done()`. Nền tĩnh nhiều chi tiết thì dùng `layer/stamp` cho nhẹ. Không dùng `g.filter` blur toàn khung.
- Tay chạm đồ vật thì dùng `limb()` để điểm chạm không trượt. Chân đi thì nền trôi khớp.

## 4. Lệnh
`PY = .venv/Scripts/python -X utf8 projects/_kenh-yt/kz.py`
- `PY stats <slug>` · `PY shot <slug> --scenes a,b,c --every 1.5` rồi mở `work/<slug>/shot.jpg` bằng Read (dùng `--out` để tách tệp) · `PY shot … --full --t 3` xem to một khung · `PY strip <slug> --scenes a --t 2 --dur 1` soi một động tác · `PY qa <slug> [--scenes …] [--tempo 1.2]` · `PY render <slug> --preview` / `PY render <slug>`.
- 10 agent chạy cùng lúc; kz.py tự xếp hàng trình duyệt theo RAM, có lúc phải chờ. Đừng mở Chrome kiểu khác, đừng render cả phim khi chưa cần.

## 5. Vòng tự QA (bắt buộc, làm thật)
1. Viết xong 5–8 cảnh là chụp `shot` và **nhìn bằng mắt**, sửa ngay: vật méo, chồng nhau vô lý, hở nền, lơ lửng, cảnh nghèo, chữ thừa, sai khoa học, giống cảnh trước.
2. `qa` phải ĐẠT ở tempo 1.0, 0.85 và 1.2. Lỗi báo nhầm thì ghi rõ vì sao, đừng lách bộ kiểm.
3. Tự chấm từng cảnh 1–5 theo câu "đặt cạnh khung của video tham khảo có thua rõ không". Cảnh dưới 4 thì vẽ lại.
4. Đối chiếu từng con số trong display với NGUON.md.
Báo cáo trung thực: việc nào chưa làm, cảnh nào còn yếu thì nói ra.
