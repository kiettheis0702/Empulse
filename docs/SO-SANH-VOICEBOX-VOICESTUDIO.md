# Voicebox và VoiceStudio khác nhau ở đâu?

**Khảo sát ngày 20/12/2026 cho gen-video · [Kế hoạch triển khai UI Voicebox trước](KE-HOACH-VIVOICE-UI-VOICEBOX.md)**

**Chốt hướng.** Đưa màn hình Voicebox vào ViVoice để thao tác hằng ngày. Khi mở một dự án video, giữ nguyên giao diện đó và bổ sung cách quản lý lời, mốc hình, phiên bản xuất cùng công cụ soát lỗi của VoiceStudio. Người dựng chỉ cần mở một ứng dụng.

| | [Voicebox v0.7.3](https://github.com/jamiepine/voicebox/releases/tag/v0.7.3) | [VoiceStudio v0.6.1](https://github.com/debpalash/VoiceStudio/releases/tag/v0.6.1) |
|---|---|---|
| Thế mạnh nổi bật | Chọn giọng, tạo thử, quản lý các đoạn âm thanh và biên tập clip | Tạo nhiều lời thoại, làm việc theo kịch bản và lồng tiếng khớp video |
| Khi mở ứng dụng | Kho giọng và lịch sử trên cùng màn hình. Chọn giọng, nhập lời, phát lại ngay | Nhiều khu vực chuyên dụng cho clone, thiết kế, so giọng, nội dung dài, lồng tiếng, chạy hàng loạt |
| Đơn vị chỉnh sửa chính | Đoạn âm thanh đã tạo, phiên bản và vị trí trong bản dựng | Dòng kịch bản, nhân vật, thời gian nói, đoạn video và ngôn ngữ đích |
| Nếu phải chọn một phần của mỗi bên | Giao diện, trình nghe, phiên bản, timeline âm thanh | Điều khiển theo câu, căn lời vào hình, kiểm âm thanh sau xuất, xử lý nhiều video |

Phạm vi là **hai bản phát hành** trên. Đã đọc mã UI, backend, tài liệu và một số ca kiểm của hai bản, xem ảnh chính thức của Voicebox và đối chiếu mã cùng dữ liệu ViVoice. Chưa cài hay chạy hai ứng dụng. Nhận xét về độ thuận tiện là đánh giá theo luồng thao tác. Không xếp hạng giọng hay tốc độ bằng số lượng chức năng.

## 1. Sáu khác biệt có ảnh hưởng trực tiếp tới cách làm video

### Chọn giọng và tạo nhanh

[Ảnh UI gốc của Voicebox](https://github.com/jamiepine/voicebox/blob/v0.7.3/.github/assets/app-screenshot-1.webp) cho thấy thanh biểu tượng trái, lưới giọng, lịch sử phải, ô nhập lời nổi và thanh sóng âm dưới cùng. [MainEditor](https://github.com/jamiepine/voicebox/blob/v0.7.3/app/src/components/MainEditor/MainEditor.tsx#L80) và [AppFrame](https://github.com/jamiepine/voicebox/blob/v0.7.3/app/src/components/AppFrame/AppFrame.tsx) xác nhận bố cục. Ảnh minh họa không thể hiện hết các mục mới. Dùng [Sidebar của đúng bản phát hành](https://github.com/jamiepine/voicebox/blob/v0.7.3/app/src/components/Sidebar.tsx#L24) để xác định các mục thật.

VoiceStudio tách các công việc thành [nhiều trang](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/electron/src/renderer/src/routes/index.ts), có [công cụ so hai giọng trên cùng một câu](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/electron/src/renderer/src/features/tools/compare-voices.tsx). Cách kết hợp tốt cho ViVoice là chọn A, B ngay từ lưới giọng, dùng chung ô nhập và trình phát, giữ được lịch sử.

### Timeline âm thanh và timeline kịch bản

Cả hai có timeline. [Voicebox](https://github.com/jamiepine/voicebox/blob/v0.7.3/backend/services/stories.py#L431) cho cắt biên, tách, nhân đôi, dời và chỉnh âm lượng clip. [VoiceStudio Stories](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/docs/electron-longform.md#editing-suite-layout) chỉnh dòng kịch bản, vai, tốc độ, điểm nghe và dấu chờ duyệt. Trong Stories của bản này, biên clip do âm sinh ra quyết định. Muốn đổi độ dài thì chỉnh tốc độ hoặc khoảng nghỉ. Công cụ Dubbing có cách quản lý mốc riêng.

**Quyết định cho ViVoice** — dùng timeline Voicebox để xếp âm thanh tự do. Ở dự án có hình, khóa mốc cảnh và chỉnh nội dung bên trong. Không để một thao tác kéo clip làm lệch cả phần còn lại.

### Chọn phiên bản và khôi phục công việc

[Voicebox](https://github.com/jamiepine/voicebox/blob/v0.7.3/backend/services/versions.py#L85) lưu bản mặc định, quan hệ với bản nguồn và chuỗi hiệu ứng. Một [vị trí trong Stories](https://github.com/jamiepine/voicebox/blob/v0.7.3/backend/services/stories.py#L778) có thể ghim phiên bản riêng. [VoiceStudio](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/backend/services/dub_clip_takes.py) cũng có lựa chọn bản đọc, đặc biệt ở luồng xuất ZIP từng câu. [Bộ lập kế hoạch của họ](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/docs/dub-audio-generation.md) biết đoạn nào dùng lại được, đoạn nào cần sinh và cách phục hồi khi bị ngắt.

**Quyết định** — bản ghim có hiệu lực nhất quán ở màn nghe, xuất lời riêng, phụ đề và MP4 của chính dự án đó. Đổi bản mặc định trong kho không làm thay tiếng ở phim cũ.

### Lồng tiếng video có sẵn

[Voicebox Stories](https://docs.voicebox.sh/overview/stories-editor) phù hợp dựng hội thoại nhiều giọng. Chưa thấy luồng nhập video → nhận diện người nói → dịch → dự báo thời lượng → kiểm lại bản lồng tiếng tương đương trong [các trang và chức năng v0.7.3](https://github.com/jamiepine/voicebox/blob/v0.7.3/app/src/router.tsx).

[VoiceStudio Dubbing](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/docs/electron-dubbing.md) nhận video và phụ đề, có phân vai, tách nền, biên tập lời theo câu, chọn cách khớp mốc và sửa riêng đoạn. Có thể giữ khung hình, chỉnh lời hoặc cho phép co giãn video theo chế độ. Căn lời vào thời gian không bảo đảm đồng bộ khẩu hình từng âm.

**Quyết định** — dùng bộ lồng tiếng hiện có của ViVoice, mượn cách lập kế hoạch và quy trình kiểm của VoiceStudio. Mặc định giữ nguyên hình và lời gốc với bài giảng đã dựng.

### Tiếng Việt

Voicebox có [giao diện tiếng Việt](https://github.com/jamiepine/voicebox/blob/v0.7.3/app/src/i18n/index.ts), nhưng danh sách [ngôn ngữ phát giọng](https://github.com/jamiepine/voicebox/blob/v0.7.3/app/src/lib/constants/languages.ts) và [đầu vào của API](https://github.com/jamiepine/voicebox/blob/v0.7.3/backend/models.py#L86) không có `vi`. Chép nguyên form sang sẽ khiến lựa chọn tiếng Việt bị mất hoặc bị từ chối.

VoiceStudio có tiếng Việt trong [danh mục ngôn ngữ](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/docs/languages.md) và [một số engine cụ thể](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/docs/engines/voxcpm2.md). Con số 646 là độ phủ của mô hình mặc định, không áp dụng đồng đều cho mọi engine và mọi thao tác. Chưa có phép thử cùng giọng, cùng cấu hình trực tiếp giữa hai ứng dụng để kết luận bản nào phát âm hay hơn.

**Quyết định** — dùng bản dịch và cách trình bày của Voicebox. Khả năng đọc, lệnh ngắt, thẻ tiếng Anh, quy tắc Toán và cấu hình từng giọng lấy từ ViVoice.

### Hàng đợi và khả năng tiếp tục

[Voicebox](https://github.com/jamiepine/voicebox/blob/v0.7.3/backend/services/task_queue.py) có hàng chờ trong bộ nhớ, hiển thị vị trí, hủy việc chờ hoặc đang làm. Lịch sử trên đĩa không bảo đảm hàng đang chạy sẽ sống qua lần tắt máy. [VoiceStudio Batch](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/docs/electron-batch.md) lưu việc chưa xong, xếp lại theo thứ tự sau khi khởi động. Một việc batch dở có thể bắt đầu lại. [Phục hồi từng đoạn lời](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/backend/services/dub_speech_checkpoints.py) là cơ chế riêng.

**Quyết định** — kết hợp hàng đợi dễ quan sát với nhật ký bền vững. Đặt mục tiêu khôi phục đến từng câu đã kiểm đủ dữ liệu. Không hứa tiếp tục giữa một lần suy luận dở.

## 2. So sánh thêm theo chức năng

| Chức năng | Voicebox | VoiceStudio | Quyết định cho ViVoice |
|---|---|---|---|
| Nền tảng | [UI React dùng chung cho web và Tauri](https://github.com/jamiepine/voicebox/blob/v0.7.3/web/src/main.tsx), backend Python | [Ứng dụng Electron và giao diện web](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/LICENSE-NOTICE.md), backend Python | Dùng đường web Voicebox. Giữ cách mở hiện tại |
| Hồ sơ giọng | [Preset, clone nhiều mẫu, mô tả giọng](https://github.com/jamiepine/voicebox/blob/v0.7.3/backend/services/profiles.py#L582) | [Hồ sơ giọng thiết kế và thông số tạo](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/backend/services/voice_design_profiles.py) | Giữ mã hồ sơ ViVoice. Bổ sung mẫu nghe và cấu hình đã dùng |
| Lịch sử | [Phát, yêu thích, tạo lại, chọn phiên bản, xuất](https://github.com/jamiepine/voicebox/blob/v0.7.3/app/src/components/History/HistoryTable.tsx) | [Khôi phục dự án, câu và bản dựng](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/docs/electron-projects.md) | Lịch sử nhanh trên màn chính. Có liên kết ngược về cảnh |
| Hậu kỳ | [Bộ hiệu ứng lưu được](https://github.com/jamiepine/voicebox/blob/v0.7.3/app/src/components/Effects/EffectsChainEditor.tsx), tạo biến thể | [Kiểm âm thanh](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/docs/audio-quality.md), [tách nền](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/docs/dub-background-separation.md) | Bật tắt và so bản gốc. Đánh dấu lỗi đúng vị trí |
| Điều khiển cách đọc | [Thẻ biểu cảm tùy mô hình](https://github.com/jamiepine/voicebox/blob/v0.7.3/app/src/components/Generation/ParalinguisticInput.tsx) | [Ngắt, nhấn, đánh vần](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/docs/expressive-speech.md), [mô phỏng sắc thái](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/backend/services/prosody_mirror.py) | Hiện đúng điều khiển mà giọng đang chọn hỗ trợ. Chỉ gợi ý khi có mẫu nguồn |
| Từ điển | Chưa thấy bộ luật từ đứng trước và sau tương đương trong luồng tạo chính | [Quy tắc có ngữ cảnh, không thay dây chuyền](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/tests/test_pronunciation_context.py) | Bổ sung vào từ điển đang có, tách cách đọc với cách đối chiếu lời |
| Kiểm sau xuất | Nghe, xem dạng sóng và chuyển phiên bản | [Chấm lại đúng mốc của bản đã xuất](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/tests/test_dub_qc_fitted_timeline.py) | Nghe lời riêng, lời đã căn và MP4 trong cùng cảnh |
| Tài nguyên | [Kiểm tình trạng, tải và nạp mô hình](https://github.com/jamiepine/voicebox/blob/v0.7.3/backend/services/readiness.py) | [Danh mục công cụ](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/docs/feature-catalog.md) và [ghi nhận môi trường](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/backend/services/engine_evidence.py) | Mở kho và nghe tệp cũ ngay khi GPU đang bận |
| Tự động hóa | [API tương thích OpenAI và MCP](https://github.com/jamiepine/voicebox/blob/v0.7.3/README.md) | [Quy trình nhiều bước, điều kiện, chạy lại](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/docs/electron-workflows.md) | Giữ API ViVoice. Làm trước quy trình cố định cho dự án video |
| Phạm vi khác | Nhập liệu bằng giọng nói, lưu bản thu, trợ lý | Dịch, sách nói, công cụ truyền thông và nhiều kết nối | Để sau. Chưa cần cho hai luồng tạo giọng và sửa video |
| Mã nguồn | [MIT](https://github.com/jamiepine/voicebox/blob/v0.7.3/LICENSE), còn [điều khoản phụ thuộc](https://github.com/jamiepine/voicebox/blob/v0.7.3/THIRD_PARTY_NOTICES.md) | [AGPL-3.0-only cho phần ứng dụng](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/LICENSE-NOTICE.md) | Tái sử dụng chọn lọc UI Voicebox kèm thông báo bản quyền. Tự triển khai hành vi tham khảo từ VoiceStudio. Rà riêng mã, nhãn hiệu, tài sản và trọng số |

## 3. Chọn bên nào khi hai bên đều có chức năng đó?

- **Thử một câu và chọn giọng** — hình thức thao tác theo Voicebox, thêm so hai giọng từ VoiceStudio.
- **Biên tập podcast tự do** — timeline clip của Voicebox.
- **Bài giảng theo kịch bản hoặc phim có sẵn** — công cụ theo dòng và mốc của VoiceStudio, đặt trong giao diện Voicebox.
- **Sửa giọng sau khi xem phim** — ghim bản đọc của Voicebox kết hợp tự nhận diện phần cần làm lại của VoiceStudio.
- **Làm nhiều video** — hàng đợi hiển thị như Voicebox, lưu việc và khôi phục theo cách phân tầng của VoiceStudio.

[Xem thứ tự làm, hợp đồng dữ liệu, tiêu chí nghiệm thu và dự trù công sức](KE-HOACH-VIVOICE-UI-VOICEBOX.md).
