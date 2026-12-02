# Video dài → Shorts trong Edit Studio

Bàn giao cho AI triển khai · 18/11/2026

## Mục tiêu và vị trí trong roadmap

Từ một video dài tiếng Việt, giúp người dùng tìm ra vài đoạn **có ý trọn vẹn khi xem riêng**, kiểm lại nội dung ở video nguồn, chỉnh mốc cắt rồi xuất thành clip dọc có phụ đề và timeline chỉnh được. Trường hợp đầu tiên là bài giảng, webinar hoặc phỏng vấn có lời thoại rõ. Clip có thể dùng cho TikTok, Reels hoặc YouTube Shorts.

Đây là hướng thứ hai trong roadmap. [Tiền kỳ & duyệt bản nháp](CODEX-TASK-preproduction-review.md) hỗ trợ làm video mới từ brief và đã có [báo cáo pilot](PREPRODUCTION-PILOT-REPORT.md). Tính năng mới bắt đầu từ footage đã quay và nên nằm trong mục **Hậu kỳ** của Studio Hub. Khoảng trống hiện tại nằm ở bước **chọn đoạn có giá trị**, xem ngữ cảnh và duyệt trước khi chuyển cho renderer.

## Reference để xem trước khi thiết kế

| Reference | Hành vi đáng học | Áp dụng vào dự án |
| --- | --- | --- |
| [OpusClip 4.0, 02/11/2026](https://www.opus.pro/blog/opusclip-4-0) · [Demo ClipAnything](https://www.opus.pro/clipanything) | Tìm khoảnh khắc theo nội dung hoặc chỉ dẫn. Cùng một tập có thể tạo nhiều clip cho mục đích khác nhau. | Cho nhập chủ đề ưu tiên như “lỗi học sinh thường mắc khi đọc đồ thị”. Mỗi đề xuất có đoạn lời thoại gốc, mốc cắt và lý do chọn. Bản đầu ưu tiên video có lời rõ. Các clip ít lời cần thêm tín hiệu hình ảnh trước khi tự đề xuất tốt. |
| [Descript – hướng dẫn làm clip từ podcast](https://www.descript.com/blog/article/how-to-optimize-your-podcast-for-video-clips) · [Adobe – Text-Based Editing](https://helpx.adobe.com/premiere/desktop/edit-projects/edit-video-using-text-based-editing/overview-of-text-based-editing.html) | Chọn số clip, độ dài và chủ đề. Có thể điều hướng transcript bằng timecode để tìm và chỉnh đoạn. | Hiện lời thoại trước và sau mốc cắt để biết có đang cắt mất câu hỏi, chủ ngữ hoặc điều kiện. Bấm câu để tua video nguồn. Thời lượng 30–60 giây và tối đa 3–5 đề xuất là mặc định pilot, có thể chỉnh. |
| [Adobe – Auto Reframe](https://helpx.adobe.com/premiere/desktop/add-video-effects/commonly-used-effects/auto-reframe-overview.html) · [OpusClip – Adjust Layout](https://help.opus.pro/docs/article/apply-the-layouts) | Có thể đổi cách lấy khung sau khi xem bản crop. Khi B-roll và lời thoại cùng quan trọng, có lựa chọn chia khung hoặc PiP. | Talking head dùng `focus_x` có thể chỉnh. Với bài giảng có bảng, ưu tiên giữ vùng chứa hình hoặc dùng `split_top` với ảnh/clip bảng có sẵn. Xem nháp ở đoạn người nói di chuyển hoặc đổi góc trước khi xuất. |
| [YouTube – Auto generated Shorts](https://blog.youtube/news-and-events/colin-samir-favorites-made-on-youtube/) | Video dài được đề xuất thành đoạn dọc. Người dùng có thể chỉnh tiếp trước khi đăng. | Duyệt và xuất từng clip độc lập. Giữ link hoặc tên tập gốc và mốc nguồn để kiểm nội dung và truy lại sau này. |

## Luồng MVP cần bàn giao

1. **Nạp nguồn.** Chọn một MP4 local có quyền sử dụng. Có thể nhận `.srt` hoặc `.words.json` theo thời gian nguồn. Khi người dùng chủ động nhập URL được phép dùng, tái sử dụng `fetch` hiện có. Lưu tên nguồn, thời lượng và cách lấy transcript. Lập chỉ mục transcript một lần cho mỗi nguồn và cấu hình ASR, rồi dùng lại khi đổi chủ đề tìm hoặc chỉnh mốc cắt.
2. **Gợi ý đoạn.** Hiện danh sách khoảng 3–5 đoạn khác chủ đề hoặc vai trò, ví dụ một hiểu lầm, một mẹo, một câu chuyện có kết luận. Mỗi đoạn có tên gợi ý, mốc vào/ra trên video nguồn, thời lượng, vài câu trích dẫn theo transcript và lý do chọn. Nếu chỉ có hai đoạn tốt, trả hai. Cho nhập mốc bằng tay nếu nguồn thiếu transcript hoặc người dùng đã biết đoạn cần cắt.
3. **Duyệt ngay trên video nguồn.** Bấm đề xuất để tua về mốc vào. Xem phần lời xung quanh, kéo/chỉnh mốc, đổi lựa chọn crop và xem đoạn kết thúc. Người dùng có thể duyệt, bỏ hoặc thêm đề xuất. Sửa chính tả phụ đề qua luồng `sub --script`/nhập transcript đã soát. Nếu lời nguồn mơ hồ hoặc cần một câu giải thích trước đó, mở rộng mốc hoặc bỏ đoạn.
4. **Xem bản dọc và xuất đoạn đã chọn.** Tạo một `edit-project.json` cho mỗi clip đã duyệt, trỏ về video nguồn và giữ mốc truy ngược. Dùng `edit_studio` hiện tại để xem nháp, sửa tay và render MP4 dọc, xuất phụ đề `.srt` theo mốc clip và bảng kiểm safe zone. Cho mở timeline đang có hoặc xuất một định dạng timeline đang được hỗ trợ. Hiện kết quả và lỗi theo clip để có thể chạy lại đúng clip lỗi.

**Phạm vi kỹ thuật đề xuất** là một đoạn liên tục trên một video nguồn cho mỗi clip ở MVP. Điều này đủ để test khả năng phát hiện nội dung và giữ mốc chính xác. Nối nhiều đoạn cách xa nhau, tự nhận diện người đang nói, kho preset theo kênh và đăng tự động là các bước có thể đánh giá sau pilot.

## Một đoạn đáng cắt có gì

- **Vào nhanh và rõ chủ đề.** Ưu tiên một câu hỏi, tình huống hoặc nhận định cụ thể. “Còn cái thứ hai thì sao?” chỉ dùng được khi đoạn đã chứa chủ thể và điều kiện cần hiểu.
- **Có điểm đến.** Ưu tiên câu trả lời, ví dụ, kết luận hoặc biến chuyển nghe thấy được trong đoạn. Với bài giảng, giữ các từ làm thay đổi nghĩa như “nếu”, “chỉ khi”, “trong trường hợp”. Nếu đáp án hiện trên bảng, crop phải giữ bảng hoặc dẫn sang layout phù hợp.
- **Có thể kiểm chứng.** Thời gian và trích dẫn lấy từ nguồn đã nhập. Nhãn, tiêu đề và lý do chọn là phần gợi ý biên tập. Gắn cảnh báo nếu cần xem hình để hiểu hoặc transcript có nghi vấn. Dùng lý do dễ kiểm như “có cả câu hỏi, ví dụ và đáp án trong 42 giây”.
- **Ít lặp ý.** Nếu hai ứng viên lấy gần như cùng một câu chuyện, chọn đoạn có điểm mở và kết tốt hơn, giữ ứng viên còn lại như biến thể nếu có giá trị rõ. Chất lượng cắt do người xem duyệt từ audio và hình thật.

Với bản local đầu tiên, ghép từ/cue thành đơn vị câu bằng dấu câu và khoảng lặng. Tạo ứng viên quanh câu hỏi, ví dụ hoặc đoạn chuyển chủ đề, mở rộng đến ranh giới câu để đủ ngữ cảnh và dùng từ khóa ưu tiên để xếp lại. Có thể hỗ trợ AI đang chạy bên ngoài Hub bằng cách xuất transcript có timecode và nhập lại mốc đề xuất đã kiểm tra. Đường chạy cơ bản nên có đề xuất từ quy tắc local và chỉnh tay, kể cả khi thiếu model phân tích ngữ nghĩa. Phần xếp hạng cần được đánh giá bằng người duyệt và số đoạn dùng được.

## Mã nguồn và điểm cần chú ý

| Đọc trong repo | Cách tái sử dụng |
| --- | --- |
| [Quy trình Edit](../skills/edit-video/SKILL.md) · [Style hậu kỳ](../skills/edit-video/references/heavy-viral-styles-2026.md) | Đọc trước khi chỉnh pipeline render. Chọn preset hợp nội dung. Khi làm UI Studio Hub, đọc các skill frontend được liệt kê trong [AGENTS.md](../AGENTS.md). |
| [subtitles_asr.py](../edit_studio/subtitles_asr.py) · [fetcher.py](../edit_studio/fetcher.py) | Dùng `transcribe_media_words` và cơ chế đọc sidecar/cache. Nhập SRT là đường dùng thay thế khi máy thiếu Whisper local. Mốc từng từ suy ra từ SRT chỉ là ước lượng. Khi tải URL hoặc cắt nguồn bằng `fetch`, ghi rõ timecode đang tính theo file đã tải hay bản gốc. |
| [timeline.py](../edit_studio/timeline.py) · [cli.py](../edit_studio/cli.py) | `ClipSegment.start/end` là mốc nguồn. Lấy đoạn đã duyệt làm `segments` trực tiếp để `plan` tự cắt lặng không làm thay đổi quyết định đã duyệt. Với phụ đề nguồn, dùng ánh xạ tường minh sang clip, chẳng hạn `force_remap=True` cho `source_srt`. Phụ đề đã ở thời gian clip chỉ ghi ra một lần. |
| [renderer.py](../edit_studio/renderer.py) · [exporters.py](../edit_studio/exporters.py) · [review_ui.py](../edit_studio/review_ui.py) | Dùng crop, layout, phụ đề, `.safezone.jpg` và timeline editor/export hiện có. `auto_focus` hiện lấy mẫu tại một mốc đại diện của segment, cần xem nháp và có nút chỉnh tay khi nhiều người hoặc mất bảng. Kiểm cả MP4 và timeline xuất ra vì mốc nguồn và mốc clip có vai trò khác nhau. |
| [Studio Hub UI](../studio_hub/static/app.js) · [jobs.py](../studio_hub/jobs.py) · [server.py](../studio_hub/server.py) | Tận dụng upload, player, theo dõi job và lưu/đọc artifact. Mỗi clip cần mã ổn định, mốc đã duyệt và trạng thái riêng. Nếu người dùng sửa mốc trong lúc đang render, kết quả phải gắn với phiên bản mốc đã gửi lúc bắt đầu. |

Ở tốc độ `1×` với một đoạn liên tục, một cue ở `source_t = 144.2` và mốc vào `132.5` sẽ phát ở `clip_t = 11.7`. Cần kiểm cả cue chạm ranh giới và mốc nhỏ hơn ngưỡng tự nhận trim của pipeline. Cắt hoặc chia cue tại biên nếu cần. Giữ clip, phụ đề và timeline xuất ra từ cùng một phương án cắt. Đặt artifact theo nguồn và clip để hai bản trùng tiêu đề vẫn mở đúng tệp. Chế độ xử lý file local và transcript local cần hoạt động khi máy có API key mà không gọi provider ngoài. Các lần dùng dịch vụ có thể phát sinh phí phải theo [AGENTS.md](../AGENTS.md).

## Pilot và tiêu chí nghiệm thu

**Pilot đề xuất** dùng một bài giảng tiếng Việt 12–20 phút có footage được phép dùng, ví dụ bài giải thích đọc đồ thị nếu có sẵn nguồn. Chọn ba dạng để đối chiếu gồm một lỗi đọc trục, một ví dụ đủ câu hỏi–đáp án và một đoạn bắt buộc thấy bảng. Đây là mô tả fixture cần chuẩn bị. Ghi lại timestamp thật sau khi chọn video. Làm thêm một fixture kỹ thuật ngắn có lời ở sát mốc cắt để kiểm phụ đề và tránh phải chạy Whisper cho mọi lượt test.

- **Ứng viên hữu dụng.** Trên video pilot, người duyệt xem các đề xuất và xác nhận tối thiểu hai đoạn có thể xem riêng, hiểu đúng đáp án/quy tắc và chỉ cần chỉnh nhẹ. Nếu chưa đạt, ghi cụ thể đoạn nào thiếu câu dẫn, payoff hoặc phần hình. So thời gian chọn đoạn với thao tác thủ công trên cùng tập.
- **Mốc cắt và phụ đề khớp.** Xem/nghe đầu, giữa, cuối của MP4. Lời ở hai đầu không bị cắt ngang. Cue đã bỏ khỏi đoạn không còn trong clip. Mốc SRT tăng hợp lệ và nằm trong thời lượng clip. Kiểm cả nguồn có đoạn nghỉ dài, mốc vào từ giữa nguồn và trường hợp nhập sẵn SRT khi không có Whisper.
- **Khung dọc có nội dung.** Kiểm 9:16 bằng ảnh `.safezone.jpg` và khung hình giải mã trước/sau một lần đổi góc, nhất là khi bảng hoặc người nói nằm ngoài trung tâm. Dùng crop khác hoặc layout giữ bảng nếu cần. Phụ đề nhìn rõ và tránh che vùng kiến thức chính.
- **Luồng thật và lỗi từng clip.** Chạy trong Hub từ nạp nguồn tới duyệt ít nhất hai clip, render, tải phụ đề và mở một timeline xuất. Xác nhận timeline trỏ đúng media và mốc. Khi một clip lỗi, xem được clip đã thành công và retry riêng clip lỗi. Khi sửa mốc của một clip, tái sử dụng transcript nguồn.
- **Chạy local và kiểm hồi quy.** Kiểm đường local với provider ngoài bị chặn, bao gồm render. Kiểm file hỏng, thiếu audio/ASR, SRT trống, hai ứng viên trùng nhau và nguồn bị đổi sau lúc phân tích. Giữ lệnh Edit hiện tại hoạt động. Trước khi chạy test suite hoặc render nặng, kiểm RAM trống theo [AGENTS.md](../AGENTS.md).

Triển khai theo thứ tự **transcript nguồn + ứng viên → duyệt và sửa mốc → chuyển sang `EditProject` → preview dọc và xuất → đo pilot**. Kết quả tối thiểu của lượt đầu là một clip có thể lần theo mốc từ video nguồn đến MP4, SRT và timeline chỉnh được.
