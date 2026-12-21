# Giao diện Video dài → Shorts trong Studio Hub

Bàn giao cho AI triển khai · 18/11/2026

## Kết quả cần giao

Làm một workspace riêng cho **Video dài → Shorts** trong mục **Hậu kỳ & SFX**. Người dùng nạp một bài giảng hoặc podcast, xem các đoạn được đề xuất, đọc lời thoại trước và sau mốc cắt, chỉnh đoạn cần lấy, xem khung dọc rồi xuất từng clip hoặc đưa draft sang CapCut. Dùng backend local hiện có. Bố cục workspace lấy từ các reference bên dưới và dùng nhận diện Studio Hub. Đọc [brief chức năng Video dài → Shorts](CODEX-TASK-long-video-to-shorts.md) để nắm tiêu chí chọn đoạn và pilot nội dung.

- Repo đã có [`ShortsManager`](../edit_studio/shorts.py) và [CLI `edit_studio shorts`](../edit_studio/cli.py) để phân tích nguồn, tìm đoạn, chỉnh mốc, xem crop, render và xuất timeline. Một lượt kiểm trước với video tổng hợp và SRT đã tạo được ứng viên, MP4 dọc 4,5 giây, SRT, ảnh safe zone và `draft_content.json`. Đây là kiểm đường chạy backend. Chất lượng gợi ý trên bài giảng thật và khả năng mở draft trong CapCut cần kiểm khi tích hợp UI.
- Hub có **Pro Edit**, API đọc/lưu dự án, timeline, render và nút **Đẩy vào CapCut**. Tại thời điểm bàn giao, màn và API Shorts trong Hub chưa được nối. Có thể tái hiện lỗi đồng bộ ở Pro Edit bằng cách xem một video ở Tổng quan, rồi vào Pro Edit. Project được tự chọn nhưng player vẫn có thể giữ video trước đó đến khi bấm **Phát trên màn 9:16**. Dùng ca này để kiểm đồng bộ player khi làm Shorts. [UI Hub](../studio_hub/static/index.html) · [Logic player và Pro Edit](../studio_hub/static/app.js) · [API Hub](../studio_hub/server.py)

## Reference và hành vi cần lấy

| Reference | Xem gì | Đưa vào Studio Hub |
| --- | --- | --- |
| **OpusClip Editor** · [Ảnh giao diện và mô tả](https://opusclip.canny.io/changelog/editor-upgrade) · [Ví dụ đổi bố cục](https://help.opus.pro/docs/article/apply-the-layouts) | Editor chia transcript, preview và công cụ, có thể thu timeline và đổi layout theo cảnh. | Dùng hệ phân cấp này cho màn duyệt. Clip đang chọn và lý do chọn đọc được ngay. Mốc cắt và bố cục dọc nằm cạnh player. Timeline nhiều lớp vẫn dùng ở Pro Edit khi cần. |
| **Descript Create Clips** · [Hướng dẫn có ảnh từng bước](https://www.descript.com/blog/article/how-to-optimize-your-podcast-for-video-clips) | Xem bước tạo nhiều đề xuất và mở một đề xuất để chỉnh từng clip, trực tiếp từ lời thoại hoặc timeline. | Bấm câu để tua nguồn. Hiện vài câu trước và sau vùng chọn. Gắn từng đề xuất với timestamp, trích lời và lý do mà người dựng có thể kiểm, như “có câu hỏi và đáp án trong cùng đoạn”. |
| **Frame.io V4** · [Demo ghim ghi chú theo mốc](https://help.frame.io/en/articles/9105251-commenting-on-your-media) | Bấm ghi chú để tới đúng khung hình hoặc phát lại một khoảng thời gian. | Dùng lại hành vi từ Tiền kỳ. Với MVP, cho nhảy và phát thử vùng chọn. Khi thêm ghi chú vào Shorts, gắn ghi chú với nguồn hoặc revision cụ thể để các mốc vẫn đúng sau khi cắt. |
| **OpenChatCut** · [Ảnh workspace](https://openchatcut.com/) · [Quy trình duyệt chỉnh sửa](https://github.com/0xsline/OpenChatCut#workflow) | Agent sửa trên bản nháp, người dùng xem lại rồi áp dụng, bỏ hoặc hoàn tác. | Mẫu cho bước kế tiếp khi cho AI sửa timeline. Gắn lệnh với clip và khoảng đang chọn, hiển thị thay đổi bằng mốc thời gian và đọc được trên player. |

Học bố cục và thao tác từ các mẫu trên. Dùng nền sáng trung tính, vùng phát tối, font Be Vietnam Pro, timecode dạng số đều và nút chính theo hệ sẵn có của dự án. Dùng [DESIGN.md](../DESIGN.md), [PRODUCT.md](../PRODUCT.md) và [brief bề mặt Studio Hub](../.impeccable/surfaces/studio-hub-static-index-html.md). Khi bắt đầu sửa UI, đọc bộ [impeccable](../skills/impeccable/SKILL.md), [ui-ux-pro-max](../skills/ui-ux-pro-max/SKILL.md) và [web-design-guidelines](../skills/web-design-guidelines/SKILL.md) theo [AGENTS.md](../AGENTS.md).

## Bố cục và thao tác MVP

Điểm vào là **Video dài → Shorts** dưới Hậu kỳ. Khi mở phiên, workspace dành phần lớn chiều ngang cho player. Danh sách bên trái dùng thumbnail và mốc nguồn để nhận diện đoạn. Khu kiểm tra bên phải mặc định mở **Lời thoại**, có thể chuyển qua **AI** và **Ghi chú** khi các luồng tương ứng được tích hợp. Timeline ở dưới dùng cùng một playhead với video và lời thoại. Bố cục lấy player trung tâm làm mốc, còn hành vi phát có thể dùng lại từ Hub.

```text
Studio Hub   Video dài → Shorts   [Nguồn / phiên]         [Duyệt bản] [Xuất CapCut]

Đoạn đề xuất             Màn xem                          [Lời thoại] [AI] [Ghi chú]
[Ảnh] 00:52–01:34        [Nguồn | Bản dọc]                00:49  Câu trước đoạn
      Lỗi đọc trục       [Chỉ báo clip + phiên bản]       00:52  Câu mở
      Có ví dụ và đáp án [Phát đoạn] [Safe zone]          01:34  Câu sau đoạn
[Ảnh] 02:17–02:53

Timeline                      [Mốc vào] [Mốc ra] [Khung dọc] [Tạo bản xem trước]
Hình                          [đoạn cắt đang xem]
Lời thoại                     [câu đang phát và các câu lân cận]
```

1. **Nạp nguồn và tìm đoạn.** Có nút chọn MP4 local và tùy chọn nhập `.srt` hoặc `.words.json`. Nếu có transcript sẵn, báo nguồn và giữ mốc. URL và các tham số nâng cao có thể nằm trong phần mở rộng. Sau khi phân tích, cho tìm lại theo chủ đề và khoảng thời lượng ngay trên transcript đã lưu. Khi không có kết quả, cho đổi từ khóa hoặc tạo đoạn thủ công theo mốc. Hiện trạng thái đang nạp, đang phân tích hoặc lỗi đủ rõ để thao tác tiếp.
2. **Duyệt một đoạn.** Danh sách hiện tên, thời lượng, timecode nguồn và trạng thái **Đề xuất**, **Đã duyệt**, **Bỏ qua**. Bấm đoạn cập nhật đồng thời clip đang chọn, player, transcript và các ô mốc vào/ra. Bấm một câu để tua tới câu. Chọn **Đặt mốc vào/ra tại playhead** hoặc sửa số trực tiếp. Khi đang xem vùng chọn, có cách trở về xem toàn nguồn. Sau khi đổi mốc hoặc crop của đoạn đã duyệt, hiện trạng thái cần xem lại để bản mới được chốt tường minh.
3. **Xem dọc.** Cung cấp các chế độ backend đã có gồm tự căn người, chỉnh tâm tay, giữ toàn bảng và chia khung bảng/người. Mặc định chỉ hiện các trường liên quan tới chế độ đã chọn. Hiện ảnh thử crop ở đầu, giữa và cuối để phát hiện mất bảng hoặc cắt mặt. Nút **Tạo bản xem trước** render clip dọc. Có thể bật safe zone khi xem bản dọc. Giữ bản xem trước cũ truy cập được và ghi rõ mốc của nó khi người dùng đã chỉnh bản mới.
4. **Xuất.** Người dùng chọn đúng bản cần xuất. Hiện MP4, SRT và ảnh safe zone đã tạo. Với CapCut, tách **Xuất draft** và **Đẩy vào thư mục draft CapCut** theo khả năng máy, hoặc dùng một nút có dòng trạng thái giải thích kết quả. Nếu bộ xuất chỉ chép draft, báo tên draft để tìm trong CapCut. Chỉ dùng nhãn **Mở trong CapCut** khi thao tác đó thực sự mở được dự án. Trải nghiệm xuất XML/FCPXML có thể nằm trong menu phụ.

Khi thu hẹp màn hình, ưu tiên người dùng vẫn nhìn được player và thao tác tua, chọn đoạn, sửa mốc bằng chuột hoặc bàn phím. Cho danh sách và transcript chuyển sang thẻ hoặc xếp dọc nếu cần. Thanh mốc và khu vực xuất bám clip đang chọn. Kiểm cả chữ tiếng Việt dài và thông báo lỗi. Hạn chế các khối mô tả lặp ngay phía trên player để có thể duyệt mà ít cuộn.

## Nối vào backend hiện có

| Thao tác | Điểm nối |
| --- | --- |
| Mở phiên, nạp nguồn, tìm lại | `list_sessions`, `get_session`, `ingest_source`, `requery_candidates`. Dùng upload của Hub cho media local và `JobManager` cho tác vụ lâu. |
| Duyệt/chỉnh đoạn, xem lời xung quanh | `get_session` trả `sentences` và `clip.context`. `add_manual_clip` và `update_clip` ghi mốc, crop và trạng thái. Nếu mở thêm chức năng sửa chính tả, dùng `apply_script_correction`. |
| Xem crop và render dọc | `preview_clip_framing` tạo ảnh thử. `allocate_clip_render` giữ cấu hình tại lúc bấm render, rồi `execute_clip_render` chạy theo revision đó. Dùng bộ theo dõi job trong [jobs.py](../studio_hub/jobs.py). |
| Tải kết quả và chuyển CapCut | Dùng helper file URL và VTT trong [inventory.py](../studio_hub/inventory.py). Gọi `export_clip_timeline` với `revision_id` rõ ràng nếu xuất theo bản đã render. Tái dùng cơ chế xuất draft trong [exporters.py](../edit_studio/exporters.py). |

- **Nguồn sự thật.** Theo dõi `session.slug`, `clip_id`, `spec_version`, `revision_id` và chế độ player. Timecode trên nguồn tính theo file đã nạp. Với URL tải một phần, hiện offset trên tập gốc nếu backend có. Bản dọc bắt đầu từ `00:00`. Đổi clip hoặc đổi chế độ phải tải đúng media, phụ đề và mốc. Hủy hoặc bỏ kết quả tải cũ nếu người dùng chọn clip khác trong lúc đang đợi.
- **Chốt và xuất đúng bản.** Kiểm lại contract hiện tại lúc triển khai. `allocate_clip_render` hiện có thể đổi `suggested` sang `approved`. Nếu UI cho xem nháp trước duyệt thì giữ trạng thái riêng hoặc chỉnh hành vi có test cho đường nhập mới. `export_clip_timeline` có thể mặc định dùng revision đã render gần nhất. Khi `has_unrendered_spec_edits` là `true`, hiện rõ **Bản đang xem là r1**, rồi yêu cầu dựng lại hoặc chọn tường minh bản cũ để xuất. Kiểm các trường hợp `artifact_exists=false`, nguồn thiếu, nguồn đổi sau khi lập transcript hoặc mốc ra vượt độ dài nguồn.
- **Job theo clip.** Khi render hai clip, một job lỗi vẫn xem được clip thành công. Job cũ hoàn thành muộn chỉ cập nhật hàng và revision của chính nó. Khi reload, phục hồi phiên và hiện chính xác bản nào sẵn sàng, bản nào đang chạy hoặc cần render lại.
- **File và môi trường.** Tái dùng cơ chế route media và kiểm đường dẫn của Hub thay cho đường dẫn tuyệt đối đưa thẳng vào browser. Chỉ trả URL cho nguồn và artifact được phép phục vụ. Giữ đường xử lý từ file local và transcript local chạy được kể cả khi máy có API key. Thao tác có thể phát sinh phí tuân theo [AGENTS.md](../AGENTS.md).

## AI sửa trong giao diện sau khi luồng Shorts chạy được

Bước đầu có thể dùng AI ngoài Hub bằng **Sao chép transcript có mốc** và **Nhập đề xuất**, dựa trên `export_transcript_for_external_ai` và `import_external_candidates`. Lưu ngữ cảnh clip và thời gian nguồn để người dùng mở lại đề xuất đúng chỗ.

Phần tương tác sâu hơn học OpenChatCut. Người dùng chọn clip hoặc vùng rồi nói “giữ bảng từ 00:12 đến 00:18”. Hiện một đề xuất dạng **Đổi khung từ tự căn người sang giữ bảng trong đoạn được chọn**, có bản xem trước và nút **Áp dụng**, **Bỏ** hoặc **Hoàn tác**. Nếu thay đổi cần nhiều vùng crop trong một clip, đó là mở rộng so với MVP hiện tại. Có thể bắt đầu bằng sửa mốc và crop toàn clip. Thiết kế bước sau dựa trên cùng timeline với chỉnh tay và ưu tiên dùng công cụ đã có. Một bộ chat mới hoặc mô hình AI mới không cần thiết để giao màn Shorts đầu tiên.

## Nghiệm thu trước khi bàn giao

1. **Đi qua luồng thật trong trình duyệt.** Nạp một MP4 có SRT local, tìm được các đoạn, đổi qua ít nhất hai đề xuất, tua đúng câu, chỉnh mốc, duyệt, xem dọc, render và xuất draft. UI phải hiện đúng trạng thái trong mỗi bước. Có thể dùng fixture kỹ thuật trước rồi pilot với một bài giảng/podcast tiếng Việt được phép dùng.
2. **Kiểm đồng bộ player.** Xem video ở tab khác rồi đi vào Shorts. Chọn A, chọn B, chuyển giữa **Nguồn** và **Bản dọc**, sau đó reload. So tên media, caption, timecode và bản đang chọn trên UI. Ca `r1` dài 40 giây, sửa mốc thành 35 giây phải hiện rõ bản cũ khi đang xem 40 giây. Với ca Pro Edit đã ghi nhận, nếu dùng chung player, kiểm lại khi chuyển tab.
3. **Kiểm luồng lỗi.** Thử thiếu model Whisper với SRT local, nguồn bị đổi, video chưa có transcript, render lỗi một clip, render hoàn thành sai thứ tự và máy thiếu thư mục draft CapCut. Xem lỗi và đường thao tác tiếp trên UI. Khi có CapCut v9.6, mở draft pilot kiểm media, mốc cắt, audio/sub track và báo rõ kết quả thực tế.
4. **Kiểm giao diện.** Mở trên Chrome thật ở desktop `1440×900`, laptop `1280×720` và khung hẹp theo breakpoint hiện hành. Chụp ảnh màn nạp nguồn, màn đã chọn đoạn, bản dọc và trạng thái lỗi. Kiểm tab bằng bàn phím, focus, tương phản, tràn chữ tiếng Việt, safe zone và clip crop có bảng. Trước test suite hoặc render nặng, kiểm RAM theo [AGENTS.md](../AGENTS.md).

Thứ tự triển khai đề xuất là **API + mở phiên → danh sách đoạn và player đồng bộ → sửa mốc và xem dọc → xuất đúng revision → pilot trong Hub**. Bằng chứng bàn giao gồm ảnh các trạng thái, một MP4 thử, SRT và kết quả mở draft CapCut nếu đã kiểm trên máy.
