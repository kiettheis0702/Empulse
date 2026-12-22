---
name: mai-tieng-anh-video
description: Dùng khi cần làm video TikTok/Reels/Shorts dạy ngữ pháp tiếng Anh theo kiểu kênh Mai Tiếng Anh (@mai.ting.anh, Empire Team, 2K12), ví dụ "làm video kiểu Mai Tiếng Anh", "hệ thống toàn bộ kiến thức thì ...", "tổng ôn 3 phút thì ...", "video có chị Mai", hoặc khi người dùng đưa kịch bản lời đọc một bài ngữ pháp do chị Mai dẫn và cần ra MP4 dọc 9:16 giọng Việt.
---

# Video kiểu Mai Tiếng Anh

Một video là chị Mai (nhân vật chibi) hệ thống trọn một chủ điểm ngữ pháp trong khoảng 3 phút. Bài chia 5 phần đánh số, đặt trên nền xanh lá đậm với thẻ giấy, băng dính, polaroid và con dấu. Chữ trên hình hiện đúng lúc giọng đọc nói tới, phụ đề nằm gọn trong vùng an toàn TikTok. Video dựng bằng `vidgen` template `creative` cùng bộ kit trong skill này (`scripts/mai_kit.py`).

**Giả định:** repo `gen-video` đã chạy được: `python -m vidgen`, Voice Studio có giọng `ngoc-huyen-2-0`, font, thư viện SFX và nhạc `calm-synth.mp3`. Skill này chỉ dạy cách làm video kiểu này. `<skill>` dưới đây là thư mục chứa file SKILL.md này.

## Giữ cố định và đổi theo từng video

Người xem phải nhận ra ngay là kênh Mai, nhưng mỗi bài cần một ý tưởng hình mới. Lặp y nguyên bài trước bị xem là rập khuôn.

| Giữ y nguyên cả series | Làm mới cho từng bài |
|---|---|
| Nền xanh `#216151 → #124036 → #0C3730`, giấy `#F6F1E3`, vàng `#FFD84D`, đỏ dấu `#E5533D`, xanh bạc hà `#BFE8CF` | **Concept đạo cụ** khớp chủ điểm. Quá khứ đơn: album polaroid và con dấu ngày (YESTERDAY, LAST NIGHT). Hiện tại hoàn thành: dòng thời gian kéo tới "bây giờ". Tự nghĩ cho chủ điểm mới. |
| Font: `Be Vietnam Pro` 800–900 cho tiêu đề và nhãn, `Patrick Hand` cho chữ viết tay, câu ví dụ, nghĩa | Hình minh hoạ SVG phẳng cho từng ví dụ, tô bằng bảng màu series |
| Chị Mai cắt nền, mỗi cảnh một pose, đứng góc dưới bên phải vùng an toàn | Cách diễn hoạt từng ý: "ed" bay vào chữ did, lật thẻ, đóng dấu, ghép mảnh |
| Cảnh mở có vương miện EMPIRE TEAM và tem đỏ 2K12, cảnh kết có LƯU VIDEO và FOLLOW Mai Tiếng Anh | Tên và số ý của 5 phần (theo chủ điểm) |
| Khung lời 5 phần, chị Mai xưng "chị", gọi "các em" | Ví dụ tiếng Anh (gần gũi học sinh THCS) |
| Giọng `ngoc-huyen-2-0`, tốc độ +15%, nhạc `calm-synth` 0.12, SFX thật 48 kHz | Mùa lễ (biến thể Giáng sinh có sẵn: `--xmas`) |
| Phụ đề chữ kem, nhấn vàng, ngắt theo câu, trong vùng an toàn | |

## Quy trình

1. **Kịch bản lời.** Đọc [references/script-format.md](references/script-format.md).
   - Người dùng đã đưa kịch bản (thường từ Google Sheet): giữ nguyên ý và thứ tự, chỉ sửa những chỗ giọng đọc sẽ đọc sai theo [references/voice-and-subtitles.md](references/voice-and-subtitles.md). Báo lại cho người dùng từng chỗ đã sửa.
   - Chưa có kịch bản: viết theo khung 5 phần.
   - Một link video mẫu trong kịch bản là bài cũ của kênh, không phải đề bài về hình. Đừng dựng lại bài đó.
2. **Tạo project.**
   ```powershell
   New-Item -ItemType Directory -Force projects\<slug>\media
   Copy-Item <skill>\scripts\mai_kit.py projects\<slug>\
   Copy-Item <skill>\assets\*.png projects\<slug>\media\
   ```
   Viết `projects/<slug>/make_scenes.py`. Xem [examples/qua_khu_don.py](examples/qua_khu_don.py) để biết cấu trúc và cách gọi kit (21 cảnh hoàn chỉnh). Lấy cấu trúc, không lấy concept. Thành phần hình, toạ độ và hiệu ứng có trong [references/visual-kit.md](references/visual-kit.md).
3. **Sinh file và kiểm lời–hình.** Chạy `.venv\Scripts\python projects\<slug>\make_scenes.py`. Lệnh này dừng nếu một mốc `data-at` hay SFX `at` không có trong lời đọc, và in `WARN` cho những câu giọng dễ đọc sai. Sửa hết lỗi, xem từng dòng WARN.
4. **Test 1–4 cảnh (dưới 30 giây) trước khi dựng cả bài.** Chọn cảnh mở và một cảnh khó nhất (công thức hoặc lỗi sai). Chạy `make_scenes.py --only s01-hook,s06-p2` (lấy id cảnh của bài bạn) để tạo `projects/<slug>-test`. Sau đó `.venv\Scripts\python -m vidgen build projects\<slug>-test\project.json`. Gửi MP4 cho người dùng duyệt màu, bố cục và giọng.
5. **Dựng cả bài.** Chạy `.venv\Scripts\python -m vidgen build projects\<slug>\project.json`. Để dựng lại một cảnh, thêm `--scene <id>`.
6. **Kiểm thành phẩm.** Theo [references/qa-checklist.md](references/qa-checklist.md): soi tiếng Anh, xem sheet vùng an toàn, cắt khung phụ đề, rồi `make_scenes.py --srt`.
7. **Giao.** Gửi MP4, `.srt`, caption và danh sách mốc cần nghe lại bằng tai (những dòng CHECK của bước soi tiếng Anh).

## Luật lời đọc (chi tiết trong references/voice-and-subtitles.md)

- Tiếng Anh bọc `<en>…</en>` và viết thành **câu trọn vẹn**. Từ chức năng đứng một mình (did, was, were, did or didn't) bị đọc thành "zit", "where", "and then". Áp dụng cùng luật cho am/is/are, have/has, do/does: nói quy tắc bằng tiếng Việt, đưa từ đó vào câu ví dụ (`<en>I am reading. She is reading.</en>`).
- Nhãn ngữ pháp viết theo cách đọc Việt: `vê hai` (V2), `vê e đê` (V-ed), `e đê` (ED), `tu bi` (to be). Ký hiệu đọc thành lời: S + V2 → "chủ ngữ cộng vê hai". Phụ đề tự đổi về dạng viết.
- Nhãn chưa có trong danh sách trên (ví dụ V-ing, -s/-es): tự đề xuất một cách đọc Việt (như `vê inh`) và thêm vào `extra_subs`. Đặt nhãn đó vào đoạn test, rồi báo người dùng nghe và chốt cách đọc trước khi dựng cả bài.
- Năm viết bằng chữ tiếng Anh trong `<en>`, ví dụ `in nineteen ninety-four`. Thêm cặp `("nineteen ninety-four", "1994")` vào `extra_subs`.
- Câu sai cố ý (`Did you watched TV?`) thường bị giọng tự sửa thành câu đúng. Giữ câu sai trên màn hình và thêm một câu tiếng Việt nói rõ chỗ sai.

## Luật hình (chi tiết trong references/visual-kit.md)

- **Vùng an toàn** trên khung 1080×1920: x 120–960, y 160–1440. Cột phải x > 780 bị nút like/comment che từ y 840 trở xuống. Đổi ra rem (1rem = 10px):
  - vùng trên: x 15–93, y 16–84;
  - vùng dưới: x 15–75, y 86–131;
  - phụ đề: x 14–76, mép dưới y 143.
- Mỗi cảnh một ý. Phần tử hiện theo lời: `data-at="cụm từ có trong lời"`. Chữ không được hiện trước khi giọng nói tới.
- Vùng nội dung (y 37–84rem) không được trống quá khoảng 2 giây. Cảnh mở phần hiện ngay các thẻ con của phần, như thẻ TH1/TH2 ở `s03-p1` của ví dụ. Không để hình chờ tới câu cuối của cảnh.
- Thanh tiến độ 01–05 ở mọi cảnh trong phần (`strip(n)`). Cảnh mở mỗi phần dùng `bighead`, các cảnh sau dùng `head`. Nếu cảnh mở phải dùng chỗ ngay từ y 37rem (như 6 thẻ dấu hiệu ở cảnh `s13-signs` của ví dụ), dùng `head`.
- Lỗi sai luôn diễn bằng thẻ lật: SAI (gạch sóng đỏ) lật sang ĐÚNG (nền vàng) đúng lúc giọng đọc "Phải sửa thành".

## Lỗi hay gặp

| Lỗi | Hậu quả | Tránh |
|---|---|---|
| Dựng theo template có sẵn (`empire/*`, `bespoke`) hoặc chép bài cũ | Người dùng chê rập khuôn, xấu | `template: "creative"`, dùng kit này, concept mới |
| Chỉ chạy `vidgen qa` rồi giao | `vidgen qa` dùng vùng an toàn khác vùng của series | Xem `safezone_sheet.py` cắt từ MP4 thật |
| Tin bước ASR của Voice Studio về tiếng Anh | ASR đó chạy chế độ tiếng Việt, cho qua "were" bị đọc thành "where" | Chạy `en_probe.py` (Whisper chế độ tiếng Anh) |
| Phụ đề ngắt theo số ký tự | Một chữ rơi xuống dòng dưới, tách "quá \| khứ"; người dùng thấy ngay và khó chịu | Kit đã ngắt theo câu. Thêm từ ghép của bài vào `extra_pairs`, xem khung cắt phụ đề |
| Ghi "S + V2" trong lời | Giọng đọc "ét cộng vê hai" hoặc đọc sai | Viết lời: "chủ ngữ cộng vê hai" |
| Dựng cả bài 3 phút ngay | Sai màu hoặc bố cục phải dựng lại toàn bộ | Test 10–20 giây trước (bước 4) |
| Đặt chữ hoặc chị Mai sát mép phải phía dưới | Bị nút TikTok che | Vùng dưới chỉ tới x 75rem |
