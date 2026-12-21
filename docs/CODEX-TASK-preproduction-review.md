# Tiền kỳ & duyệt bản nháp trong Studio Hub

Bàn giao cho AI triển khai · 18/11/2026

## Mục tiêu

Từ một ý tưởng, kịch bản hoặc `project.json` có sẵn, người dùng có thể xem một **bản nháp có hình và lời đọc**, góp ý đúng cảnh và đúng giây, rồi đưa phiên bản đã chốt vào `vidgen` để dựng. Storyboard là danh sách cảnh có hình và lời. **Animatic** là bản storyboard phát liên tục theo nhịp thật với lời đọc tạm, đủ để quyết định chỗ nào cần sửa trước khi làm motion, thu giọng hoàn chỉnh hoặc chi tiền cho AI video.

Đây là việc ưu tiên vì `gen-video` đã có ba khâu sản xuất và các công cụ chạy lẻ cho preview, giọng, phân tích reference và review. Luồng mới giúp người dùng trả lời ngay trong một lần xem **người xem có hiểu ý không, hình có minh họa đúng lời không, đoạn nào chậm và cảnh nào đáng đầu tư thêm**. Vị trí đề xuất là một mục **Tiền kỳ** trong Studio Hub. Pilot lấy video dọc tiếng Việt 30–60 giây làm trường hợp kiểm thử. Luồng chung mặc định theo hướng `bespoke`. Chỉ áp kit Empire khi dự án được chỉ định làm cho Empire.

## Reference để xem trước khi thiết kế

| Reference | Xem hành vi nào | Đưa vào dự án thế nào |
| --- | --- | --- |
| [Adobe Firefly tại MAX, 10/11/2026](https://blog.adobe.com/en/publish/2026/11/10/adobe-firefly-premiere-mobile-ways-create-videos-edit-content-perfect-soundtrack-stories) · [Firefly Boards → Timeline](https://helpx.adobe.com/firefly/web/create-mood-boards/firefly-boards/add-videos.html) | Người dùng khám phá hướng hình ảnh trên board rồi chuyển media đã chọn sang timeline theo thứ tự chọn. | Lưu reference và lựa chọn hình ngay cạnh cảnh. Mang thứ tự, lời và tài sản đã chọn sang bản dựng, để lúc duyệt xong có thể tiếp tục từ chính nội dung đó. |
| [Toon Boom Storyboard Pro – Panel Timer](https://www.toonboom.com/products/storyboard-pro) | Mỗi panel có thời lượng. Công cụ Panel Timer cho canh các panel theo lời thoại và có thể đưa audio thu thử thẳng vào timeline. | Một hình tĩnh, sơ đồ hoặc clip có sẵn cho mỗi cảnh đã đủ để tạo bản phát thử. Thanh tiến trình phản ánh thời lượng audio thực tế khi có lời đọc. |
| [Frame.io V4 – Commenting on your media](https://help.frame.io/en/articles/9105251-commenting-on-your-media) · [Comparison Viewer, 09/09/2026](https://help.frame.io/en/articles/9952618-comparison-viewer) | Ghi chú gắn vào timecode của bản đang phát. Bấm ghi chú đưa playhead về đúng khung hình. Các bản sửa có thể mở lại để đối chiếu. | Ghi chú nên giữ `revision_id`, `scene_id` và mốc trong cảnh. MVP cần mở lại bản cũ và nhảy về ghi chú. So hai video cạnh nhau có thể để sau. |
| [Higgsfield Cinema Studio – nhân vật và bối cảnh nhất quán](https://higgsfield.ai/blog/consistent-characters-locations) · [Google Flow – Character Arc, 12/11/2026](https://blog.google/innovation-and-ai/models-and-research/google-labs/new-google-flow-tools/) | Hình tham chiếu và các đặc điểm cần giữ giúp tái sử dụng cùng một nhân vật hoặc bối cảnh qua nhiều cảnh. | Cho nhiều cảnh trỏ về cùng một asset local và ghi một dòng về điểm phải giữ, ví dụ màu đạo cụ hoặc hướng sáng. Cân nhắc thư viện nhân vật theo series sau khi pilot cho thấy nhu cầu. |

Video **“16 nên dằn hay rút?”** của BaiLearn là mẫu đặt câu hỏi xác suất từ một tình huống quen thuộc. Cách chuyển thể đề xuất là **mở bằng một lựa chọn, cho người xem thử đoán rồi dùng hình minh họa lập luận**. Với mỗi reference, ghi điều quan sát được và cảnh sẽ áp dụng. Nếu chỉ có caption hoặc phụ đề, ghi rõ dữ liệu đang có. Ví dụ này lấy từ ghi chú nghiên cứu đã lưu trong repo ngày 23/10/2026. [Video BaiLearn](https://www.tiktok.com/@bailearn.toan/video/7689428490503884033) · [Ghi chú giải phẫu các mẫu](NGHIEN-CUU-AI-VIDEO-2026.md)

## Luồng sử dụng cần bàn giao

1. **Mở hoặc tạo bản tiền kỳ.** Chọn project có sẵn để lấy các cảnh, hoặc nhập brief gồm chủ đề, người xem, thông điệp và thời lượng mục tiêu. Có thể thêm 1–2 link với vai trò `nguồn nội dung` hoặc `mẫu dựng`, ghi chú phần muốn học và đính kèm ảnh, clip hoặc audio local. Link là tùy chọn. Khi người dùng có video mẫu local, có thể lấy beat sheet từ `vidgen dissect`. Nếu link thiếu dữ liệu, vẫn tiếp tục từ mô tả và tài sản người dùng cung cấp.
2. **Tạo và chỉnh storyboard.** Từ project cũ, nạp `scenes` theo thứ tự hiện có. Từ brief, có đường cho người dùng thêm/sửa cảnh bằng tay hoặc chép brief cho AI đang làm việc với repo, rồi nhập `project.json` hoặc dữ liệu cảnh AI trả về. Bản đầu có thể dùng import thay cho việc gọi thêm LLM từ Hub. Mỗi cảnh cần lời đọc, hình/clip đại diện hoặc mô tả hình cần làm, và thời lượng dự kiến. Nên cho sửa lời, thay hình và đổi thứ tự. Ưu tiên minh họa điều lời đọc đang giải thích. Gắn nguồn vào các phát biểu cần dẫn và đánh dấu tài sản tham chiếu dùng để học phong cách.
3. **Tạo bản nháp có tiếng.** Chọn lời đọc tạm từ Voice Studio local đã chuẩn bị model hoặc nhập audio có sẵn theo cảnh. Nếu dùng nguyên một track kèm mốc cảnh, cần hiện đúng mốc trên player. Chỗ thiếu hình dùng ảnh phác hoặc sơ đồ đơn giản và hiển thị rõ cảnh cần bổ sung. Chỗ thiếu audio phải báo rõ, người dùng vẫn xem được storyboard và có thể bổ sung file thu. Cảnh có audio dùng thời lượng đo thực tế. Bản nháp chạy được xuyên cảnh, tua tới đầu cảnh được và có thể mở lại sau khi reload Hub.
4. **Ghi chú và chốt.** Bấm một cảnh để nhảy vào cảnh đó. Khi đang dừng ở một khung, thêm ghi chú và bấm lại để tua đúng điểm. Cần có trạng thái cảnh **Chờ duyệt**, **Cần sửa** và **Đã chốt**. Khi sửa lời, hình hoặc nhịp của cảnh, bản nháp cũ vẫn xem được và trạng thái duyệt của phần thay đổi quay về chờ duyệt. Nếu vẫn cần so lại nhịp nối sau khi đổi thứ tự, đánh dấu phần timeline cần duyệt lại. Cảnh khác giữ trạng thái nếu nội dung và nhịp tại cảnh đó còn phù hợp.
5. **Bàn giao bản đã chốt.** Từ đúng phiên bản được duyệt, xuất gói gồm `project.json` hợp lệ cho `vidgen`, storyboard Markdown và ghi chú còn mở cho AI/người dựng. Giữ thứ tự, `scene.id`, lời đọc và tài sản được phép dùng. Nếu còn placeholder hoặc cảnh chờ quay, thể hiện rõ trong bàn giao. Với project hiện có, cho xem thay đổi trước khi cập nhật file nguồn. Chạy `vidgen plan --json` trên bản dùng để sản xuất. Bước này có thể kết thúc ở gói bàn giao và báo cáo chi phí. Dựng đầy đủ là hành động riêng của luồng hiện có.

### Người dùng có thể làm gì ngay sau MVP

- Thử hai cách mở cùng một chủ đề, xem có tiếng rồi chọn một cách mà chưa phải làm motion chi tiết.
- Gửi AI hoặc người dựng yêu cầu có vị trí cụ thể, ví dụ **cảnh `compare-shadows`, v1, 00:17.2, tăng tương phản của nét đo và giữ lời đọc**. Mở lại đúng v1 để nhìn chỗ được nói tới.
- Đưa cùng storyboard vào sản xuất theo tài sản đã chốt, ví dụ cảnh mở đầu quay thật, phần giải thích dùng đồ họa Bespoke, cảnh cuối chỉ dùng ảnh local. Các cảnh còn chờ AI video xuất thành danh sách để xem chi phí trước.

Ưu tiên luồng dọc hoàn chỉnh trong Hub. So sánh hai player, ghi chú theo vùng hình, nhiều người cùng duyệt, tự thu thập TikTok, sinh video hàng loạt và xuất bản tự động có thể đánh giá sau pilot.

## Mã nguồn cần đọc và điểm cần tái sử dụng

| Đọc trong repo | Đã có gì và nên dùng vào đâu |
| --- | --- |
| [Studio Hub UI](../studio_hub/static/index.html) · [app.js](../studio_hub/static/app.js) · [server.py](../studio_hub/server.py) · [jobs.py](../studio_hub/jobs.py) | Hub đã đọc project, hiện các cảnh, chạy job, nhận file upload và phát media. Dùng những điểm vào này cho trang Tiền kỳ. Kiểm tra phần `studio_hub/` và test Hub trong working tree hiện hành vì lúc khảo sát chúng có thay đổi đang làm. |
| [Schema](../skills/gen-video/references/project-schema.md) · [spec.py](../vidgen/spec.py) · [scaffold.py](../vidgen/scaffold.py) | `project.json` đã có `scenes`, `voice`, media, `hook_variants` và thông số dựng. `scaffold` có `STORYBOARD.txt` starter. Giữ `project.json` làm đầu vào dựng duy nhất. Dữ liệu duyệt chỉ bổ sung brief, reference, phiên bản và ghi chú. |
| [vidgen/dissect.py](../vidgen/dissect.py) · [edit_studio/broll_library.py](../edit_studio/broll_library.py) | Dùng beat sheet/contact sheet nếu có file mẫu local. Kho B-roll local có ảnh lưới để tìm footage. Reference dùng làm mẫu nhịp hoặc phong cách được ghi vào review, chỉ đưa tài sản được phép sử dụng vào đầu vào sản xuất. |
| [Voice Studio](VOICE-STUDIO-HUONG-DAN.md) · [pipeline.py](../voice_studio/pipeline.py) · [timing.py](../vidgen/timing.py) | Voice Studio đọc theo `scenes[].narration` và có thể xuất audio từng cảnh. Tận dụng audio và mốc hiện có. Cho nhập file thu làm đường chạy ổn định trên máy thiếu model, hoặc để nghe và đánh giá một giọng khác bằng tai. |
| [edit_studio/review_ui.py](../edit_studio/review_ui.py) | Trang review hậu kỳ đã có thao tác ghim ghi chú tại playhead, bấm để tua và copy yêu cầu sửa cho AI. Có thể tái sử dụng hành vi. Tiền kỳ cần lưu ghi chú qua reload và gắn với revision/cảnh. Render nội dung ghi chú ở dạng văn bản. |
| [vidgen/build.py](../vidgen/build.py) · [vidgen/plan.py](../vidgen/plan.py) · [Bespoke Director Guide](../skills/gen-video/references/bespoke-director-guide.md) | Giữ lõi Chrome/FFmpeg và schema dựng hiện tại. `plan` kiểm tác vụ và cache offline. `build` và `compose` đi qua chuẩn bị TTS/media. `--preview` giảm chất lượng render, còn `--scene` lọc cảnh ở khâu render HTML sau bước chuẩn bị. Cần dùng đường chạy nháp với input local tường minh. |

### Quyết định kỹ thuật đề xuất

- **Cách phát nháp.** Thử đầu tiên với một MP4 nhẹ ghép ảnh/clip và audio local, dùng lại FFmpeg và các tiện ích timing sẵn có. MP4 có timeline chung cho player, ghi chú và kiểm bằng `ffprobe`. Có thể làm bản phát HTML trực tiếp nếu nó giảm đáng kể thời gian chờ và vẫn giữ được bản phát theo phiên bản. Với một cảnh có lời dài hơn ước tính, tăng thời lượng hoặc yêu cầu rút lời, để người dùng nghe đủ câu.
- **Phiên bản và lưu dữ liệu.** Có thể lưu một file metadata tiền kỳ cạnh `project.json`. Mỗi bản render ghi lại bộ đầu vào, thứ tự cảnh, thời điểm bắt đầu và thời lượng từng cảnh, đường dẫn artifact và revision. Lưu asset/phác thảo thuộc nội dung dự án theo quy ước repo. Giữ file render, audio tạm, log và cache trong `work/`. Tải lại hoặc đổi tab vẫn mở được ghi chú. Khi file trong `work/` bị dọn, hiện trạng thái cần tạo lại. Nếu render lỗi, giữ bản nháp thành công trước đó. Khi một lượt dựng bản cũ hoàn thành muộn, gắn kết quả vào đúng revision và giữ bản đang chỉnh là bản mới nhất.
- **Mốc ghi chú.** Dùng `scene_id` ổn định, `revision_id` và thời gian tính từ đầu cảnh. Timecode toàn video được đọc từ bản render tương ứng. Có thể hiển thị ghi chú cũ cạnh bản mới để đối chiếu, cùng nhãn phiên bản gốc. Khi một cảnh bị xóa hoặc cắt ngắn, vẫn mở được ghi chú ở bản cũ nếu artifact còn. Chỉ chốt phiên bản đã phát thử hoặc được mở lại đúng đầu vào đã render.
- **Tài nguyên và phí.** Luồng từ bước xem nháp đến bàn giao phải chạy được với asset và audio đã có tại máy, kể cả khi môi trường có API key. Khi chọn giọng local, kiểm runtime/model sẵn sàng trước. Nếu thiếu, cho nhập audio sẵn và báo đúng nguyên nhân. Kiểm cả đường audio/alignment, media, ảnh mascot và fallback trước khi tái dùng bất kỳ hàm chuẩn bị nào của `vidgen`. `vidgen plan` lập báo cáo, còn nút chạy preview phải tự giới hạn nguồn local. Duyệt storyboard xác nhận nội dung. Bất kỳ lượt gọi có thể tính phí nào cần phê duyệt riêng theo [AGENTS.md](../AGENTS.md), gồm cấu hình, số request, phí dự kiến và phạm vi đã duyệt.

## Pilot để triển khai và demo

**Đo chiều cao cột đèn bằng bóng** là ví dụ pilot cho Empire. Người xem là học sinh đã học tam giác đồng dạng. Dùng hai sơ đồ local, một ảnh tự chụp nếu có và lời đọc thu sẵn. Mục tiêu khoảng 40 giây. Các mốc dưới đây là ước tính trước khi thu.

| Cảnh | Lời đọc mẫu và hình cần thấy | Nhịp dự kiến |
| --- | --- | --- |
| `hook` | “Bạn có thể đo chiều cao cột đèn từ dưới đất, chỉ cần một que cao một mét và hai cái bóng.” Cho thấy vật thể và bóng ngay từ đầu. | 0–6 giây |
| `measure` | “Đặt một que cao một mét cạnh cột. Đo cùng lúc, bóng que dài nửa mét, bóng cột dài ba mét.” Vẽ que và cột trên cùng mặt đất phẳng, mỗi đoạn đo hiện đúng lúc đọc. | 6–16 giây |
| `compare-shadows` | “Tia nắng chiếu gần như song song. Hai tam giác vuông tạo bởi que, cột và hai cái bóng có cùng góc nghiêng, nên chúng đồng dạng.” Chồng hai tam giác lên sơ đồ rồi làm nổi cặp góc tương ứng. | 16–29 giây |
| `answer` | “Bóng cột dài gấp sáu lần bóng que. Vậy cột cũng cao gấp sáu lần que, tức sáu mét.” Cho người xem thấy tỉ lệ bằng cách nối hai đoạn tương ứng. | 29–40 giây |

**Kịch bản duyệt mẫu.** Tạo v1 và thêm ghi chú ở `compare-shadows` khi nét tam giác xuất hiện, yêu cầu đổi màu nét để thấy góc rõ hơn. Sau đó kéo dài cảnh `measure` để đọc đủ ví dụ. Tạo v2, kiểm mốc toàn video của cảnh sau đã dịch đi và ghi chú v1 vẫn mở đúng khung cũ. Chốt v2 và xuất gói cho `vidgen`. Có thể thêm một ca với project Bespoke sẵn có để kiểm hành vi chung ngoài Empire.

## Tiêu chí nghiệm thu

- **Có đường dùng thật trong Hub.** Từ brief với dữ liệu mẫu hoặc từ project có sẵn, người dùng tạo được storyboard có thứ tự, tạo một animatic có hình và lời, phát và tua theo cảnh. File MP4 nháp mở được trong trình duyệt. Kiểm hình thực và nghe một lượt, đặc biệt đoạn hình thay đổi theo lời đọc.
- **Ghi chú bám đúng bản.** Tạo ghi chú ở giữa cảnh, reload Hub, bấm vào và tua lại đúng mốc của revision cũ. Sửa lời hoặc đổi hình tạo bản cần duyệt. Một lần render lỗi vẫn mở được bản thành công gần nhất. Thử hai bản liên tiếp để xác minh job cũ kết thúc muộn vẫn gắn đúng kết quả.
- **Xuất hợp lệ.** Dùng parser của repo đọc `project.json` bàn giao và đối chiếu cảnh, thứ tự, lời đọc, tỉ lệ khung hình và đường dẫn media. Dùng fixture local kiểm đường chuyển qua renderer hiện hành. Khi có scene HTML, chạy `vidgen qa ... --widths 320,360,736` và kiểm trực quan chữ với hình. Kiểm MP4 thật bằng `tools/mp4_sheet.py` hoặc `ffprobe`. Giữ source project nguyên vẹn khi người dùng chỉ mở, xem, ghi chú hoặc render nháp.
- **Kiểm đường chạy local.** Thử với API key giả và chặn outbound ở đường preview. Tạo bản có tiếng với audio local, kiểm không gọi provider ngoài. Hai ca cần nhìn thấy trên UI là thiếu model và file media bị hỏng. Các thay đổi mới nên có test hồi quy cho lỗi dễ lọt như review hết hiệu lực, ghi chú nhầm revision và preview vô tình gọi API.
- **Đo pilot.** Ghi lại phút từ brief đến bản phát thử, số lần phải quay lại sửa lời/hình sau duyệt, và bao nhiêu cảnh dùng hình/voice có sẵn. Dùng kết quả demo để so với cách làm hiện tại trên cùng nội dung, rồi quyết định có cần thêm so sánh A/B hoặc thư viện asset dùng chung.

Thứ tự triển khai đề xuất là **mở project và chỉnh cảnh → animatic offline có tiếng → ghi chú và chốt revision → bàn giao sang `vidgen` → thử brief mới và đo pilot**. Bắt đầu bằng một luồng chạy qua Hub đủ các bước trước khi mở rộng tích hợp.
