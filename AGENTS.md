# gen-video

Dự án này là công cụ tạo video có giọng đọc tiếng Việt từ ý tưởng / kịch bản / link bài báo (motion graphics HTML render bằng Chrome, không cần API trả phí).

Khi người dùng muốn tạo video (gõ "tạo video ...", "làm video từ bài này", "/gen-video ...", hoặc nhắc skill gen-video): dùng skill `gen-video` tại `.codex/skills/gen-video/SKILL.md` và làm đúng quy trình 0→7 trong đó.

Tóm tắt kỹ thuật:
- Python chạy bằng `.venv\Scripts\python` (Windows) hoặc `.venv/bin/python`. Lệnh chính: `python -m vidgen build projects/<slug>/project.json`.
- Schema project.json: `.codex/skills/gen-video/references/project-schema.md`. Cách viết kịch bản: `references/writing-script.md`. Viết template mới: `references/template-authoring.md`.
- Danh sách template: `python -m vidgen templates`. Kiểm tra môi trường: `python -m vidgen doctor`.
- Khi cần đọc link bài báo, dùng công cụ web của bạn; chỉ dùng số liệu có trong bài.
- `work/` và `output/` là file sinh ra, không sửa tay, không commit.
- Test: `python -m pytest -q -m "not integration"`.
- Bản gốc của skill nằm ở `skills/gen-video/`; `.codex/skills/` và `.claude/skills/` là bản sao, sửa bản gốc rồi copy.

## Kho content tham khảo: để người đọc lấy ý tưởng

- Phản hồi 23/10/2026: “sheet này mục tiêu là để cho người đọc lấy content”; bảng cũ quá nhiều cột và thông tin phân tích. Khi làm hoặc cập nhật kho này, ưu tiên lướt nhanh, biết content nói gì và mở được nguồn.
- Mặc định mỗi tab kênh chỉ cần `Content | Link | Nội dung chính | Lượt xem | Tim`; Link ở cột B, hiển thị nhãn ngắn. Tóm tắt 1–2 câu cụ thể; không bịa lời giải hoặc diễn biến khi chỉ có caption/phụ đề. Caption không đủ thì nói rõ.
- Ý tưởng đề xuất chỉ cần tên, link tham khảo và mô tả ngắn. Không đưa công làm, vai trò, ưu tiên, mã dạng, phương pháp nghiên cứu hay nhiều chỉ số tương tác vào bảng cho người lấy content, trừ khi người dùng yêu cầu.
- Phản hồi 23/10/2026: “liên thông được với kiến thức phổ thông thì để mấy hàng đầu”, “nếu là toán thì càng tốt”. Khi mở rộng kho Empire, xếp các nguồn có hướng chuyển thể thành kiến thức/bài toán phổ thông cụ thể lên đầu, ưu tiên Toán; ghi ngay môn và kiến thức cần nối trong `Nội dung chính`. Phân biệt hướng chuyển thể với nội dung nguồn đã có; bài chỉ tham khảo cách kể hoặc vượt chương trình cơ bản để phía dưới và ghi rõ, không gắn nhãn Toán chỉ vì có số liệu.
- Trước khi giao, đọc lại đủ số dòng và link, giữ số xem/tim đúng nguồn, xem ở zoom 100% để các cột cần đọc nằm trong một màn hình. Lưu dữ liệu nghiên cứu chi tiết riêng nếu cần, không làm bảng đọc bị rối.

## Empire video: chuyển động là phần chính

- Phản hồi 18/11/2026: “chọn thì kèm link nghe thử giọng”. Khi đề xuất giọng cho video, kèm link nghe thử đúng giọng/phiên bản; ưu tiên file audio mẫu chính thức mở trực tiếp. Nếu chỉ có thư viện giọng, ghi rõ tên cần tìm và cách bấm nghe; không dùng link bài giới thiệu thay cho mẫu nghe và không gán mẫu bản cũ cho bản 2.0.

- Phản hồi 25/10/2026, preview sinh nhật: người dùng làm rõ “không bắt buộc phải empire team”, “điều chỉnh sao cho đẹp là chính”, “chỉ cần logo hoặc empire là đủ biết”. Giữ dấu hiệu nhận diện nhưng linh hoạt dùng riêng vương miện, chữ EMPIRE hoặc logo đầy đủ tùy bố cục; không bắt buộc cả vương miện và EMPIRE TEAM. Ưu tiên nhận diện nhỏ gọn, không chạm tiêu đề/hình ở khung hẹp. Khi dùng vương miện, lấy đúng hình gốc/vector trong kit; có thể dùng viewBox để chỉ hiển thị biểu tượng.

- Từ 23/10/2026 video Empire dùng kit nhận diện `templates/empire/_kit/` + template theo dạng (`empire/vi-sao`) + `projects/<slug>/visual.js` riêng từng video. Quy trình 6 bước trong skill `gen-video` (mục Video giáo dục Empire); tài liệu `references/empire-brand.md`, `empire-visual.md`, `empire-content.md`. Kiểm bằng `tools/empire_review.py` (khung HTML, vùng an toàn TikTok, lỗi JS/cue) và `tools/mp4_sheet.py` (giải mã MP4 thật). Bộ này chờ người dùng duyệt; giọng chọn qua `output/final/empire-voice-ab/index.html`.
- Phản hồi 03/11/2026, mẫu Tiếng Anh 9: “voice khá tệ”, sau bốn giọng custom: “ngọng giống kiểu tây nói lớ tiếng việt”. Người dùng đã loại mẫu `gpt-realtime-2.1-mini` + `marin` và bốn giọng prompt-to-voice/GPT-Live ngày 03/11; không dùng các mẫu này cho bản đầy đủ. Phải kiểm chất lượng phát âm tiếng Việt trước độ vui/nhịp đọc: thanh điệu đúng, nguyên âm/âm cuối rõ, không có cảm giác người nước ngoài nói tiếng Việt; giọng vùng miền hợp lệ không mặc nhiên là lỗi. Thử đoạn thuần Việt trước, rồi cùng giọng đọc đoạn xen tiếng Anh để kiểm giữ phát âm khi chuyển ngôn ngữ. Không lấy tên vùng ghi trong prompt, model mới, transcript, điểm chấm AI chung chung hay MP4/test đạt làm bằng chứng chất lượng giọng. Mọi nhận xét lỗi phát âm tự động phải có đoạn/từ đối chiếu cụ thể; phản hồi nghe của người dùng phủ quyết điểm tự động. Không có công cụ nghe trực tiếp thì nói rõ, không viết như đã tự nghe. Khi truy nguồn giọng TikTok, kiểm credit/caption/bình luận; nhãn original sound hoặc nghe tương tự không chứng minh preset, nhà cung cấp hay người nói. Mọi mẫu trả phí vẫn cần duyệt trong đúng phạm vi. Clone phải xác minh quyền API và chuẩn bị bản thu/sự đồng ý phù hợp; không hứa đổi prompt, tăng biểu cảm hoặc clone tự động sẽ chữa được phát âm.

- Mặc định dòng video mới của dự án là giáo dục Empire: lấy điều thú vị dẫn sang kiến thức học sinh học. Đọc `skills/gen-video/references/empire-edu.md`; người dùng đã duyệt Suez motion v2 ngày 21/10/2026. Giữ chuẩn motion/nhận diện, đổi cách minh họa theo chủ đề; không dùng lại bản đồ Suez cho vật lý/toán. Giao các video tiếp theo vào `H:/My Drive/VIDEO GEN EMPIRE`, đặt tên riêng và kiểm bản chép.

- Phản hồi 21/10/2026, bản Suez Empire: “video bạn làm giống slide qua từng ảnh hơn”. Logo lớn và bố cục thẻ cố định làm mất chuyển động của bản cũ. Khi chuyển nhận diện, dùng vương miện hoặc chữ EMPIRE nhỏ; giữ nền sáng nhưng để hình ảnh, bản đồ và chuyển động kể chuyện chiếm sân khấu.
- Khi sửa video đã có, xem chuỗi khung hình theo thời gian từ MP4 gốc và bản sửa; kiểm chuyển động giữa cảnh, camera, đường dẫn và vật thể theo lời đọc. Font đúng và ảnh cuối cảnh đẹp chưa đủ để bàn giao. Không thay motion bằng việc các thẻ xuất hiện một lần rồi đứng yên.
- Phản hồi 25/10/2026, bản xem trước sinh nhật màu vàng: “nhiều chỗ chữ đang bị đè lên”; sau bản sửa vẫn còn “scale chữ đè lên các hình”. Lượt kiểm chỉ so chữ–chữ đã bỏ sót nhãn che nhân vật và số vượt lòng vòng tròn. Khi làm preview video dọc, dành vùng riêng cho chữ và minh họa; kiểm sau khi font tải xong ở chiều rộng 320, 360 và 736 px, gồm toàn bộ timeline và các thời điểm scale/overshoot/crossfade. Đo cả chữ–chữ lẫn chữ–hình, kể cả độ dày stroke và biên từng vật thể sau transform; nhóm xoay cần kiểm biên vật thể thực, không chỉ bounding box của cả nhóm. Giữ khoảng trống có chủ đích quanh chữ; không giao khi chữ che nhân vật, chạm nét biểu đồ hoặc tràn khung. Chỉ loại trừ nền và highlight chữ có chủ đích, không loại trừ hình minh họa. Xem ảnh thực tế và chạy motion để xác nhận. Với yêu cầu duyệt visual trước, chỉ cập nhật preview rồi chờ phản hồi trước khi triển khai video đầy đủ.
- Phản hồi 21/10/2026 về ba mẫu Remotion: “tôi chưa thấy được remotion làm được gì hơn hiện tại”. Khi đề xuất đổi renderer để nâng chất lượng, làm so sánh A/B cùng chủ đề, kịch bản, giọng đọc và thời lượng; chỉ rõ khác biệt nhìn thấy về minh họa kiến thức, nhịp dựng, camera và chuyển động liên tục giữa cảnh. Tách lợi ích tổ chức code khỏi chất lượng video; render thành công, test đạt hoặc đổi nhận diện không chứng minh hình ảnh tốt hơn. Giữ renderer hiện có làm mặc định khi chưa chứng minh được lợi ích của việc chuyển đổi.
