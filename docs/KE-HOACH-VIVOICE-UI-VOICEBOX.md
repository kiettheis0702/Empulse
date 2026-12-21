# Kế hoạch ViVoice Studio · Lấy UI Voicebox trước

**Phạm vi ngày 20/12/2026** · [Bảng so sánh hai repo](SO-SANH-VOICEBOX-VOICESTUDIO.md) · [Ảnh tham chiếu màn tạo giọng](https://github.com/jamiepine/voicebox/blob/v0.7.3/.github/assets/app-screenshot-1.webp)

Đây là kế hoạch triển khai, chưa thay đổi ứng dụng. Chỉ lấy tính năng từ Voicebox và VoiceStudio của debpalash. Giữ bộ tổng hợp, kho giọng, các dự án và cách mở của gen-video. Các tên đường dẫn mới, chỉ số và lịch bên dưới là đề xuất.

## Đích đầu tiên

Mở ViVoice, thấy ngay các giọng đang có, gõ tìm “hai dang”, nghe mẫu, nhập một câu, tạo và nghe kết quả trong cùng cửa sổ. Đổi giọng vẫn giữ lời. Quay lại sau khi đóng ứng dụng vẫn tìm được bản đã tạo. Bấm một bản cũ để nghe không được gọi sinh giọng.

**Lấy UI thật từ [bản web Voicebox](https://github.com/jamiepine/voicebox/blob/v0.7.3/web/src/main.tsx)**, cùng hệ thành phần React với desktop. Dùng lại bố cục, kiểu chữ, màu, các thành phần phù hợp và cách tương tác của phiên bản 0.7.3. Dùng tên và tài sản nhận diện ViVoice. Chưa cần đóng gói Tauri hoặc Electron. Không chạy thêm backend Voicebox hay đưa một ứng dụng khác vào iframe.

## 1. Màn hình đầu tiên trông và hoạt động ra sao?

| Vị trí | Giữ từ Voicebox | Đổi cho ViVoice |
|---|---|---|
| Trái, hẹp | Thanh điều hướng biểu tượng, trạng thái đang chọn, chú thích khi rê chuột hoặc dùng bàn phím | Thứ tự khi đủ chức năng là Tạo giọng, Dự án, Lồng tiếng, Kho giọng, Hiệu ứng, Mô hình, Cài đặt. Chỉ hiện tính năng đã dùng được |
| Nửa trái màn tạo | Lưới thẻ, trạng thái giọng đã chọn, thao tác thêm giọng ở đầu | Tên, vùng giọng, nút nghe mẫu, giọng đã thử hay chưa và điều kiện sử dụng. Tìm không dấu, lọc theo vùng, quyền, mục yêu thích. Ẩn giọng ngừng dùng mặc định nhưng tìm lại được |
| Nửa phải | Lịch sử dọc cuộn độc lập, mỗi dòng có giọng, lời, thời lượng, thao tác nhanh | Lọc theo giọng hoặc dự án. Bấm phát, lấy lại lời, xem cảnh, mở kết quả cũ. Hiện việc đang chạy đầu danh sách |
| Ô nhập nổi dưới lưới | Khung nhập mở rộng theo lời, bộ chọn và nút tạo | Tiếng Việt mặc định. Nút chọn phong cách và tốc độ. Mở thêm khi cần xem cách đọc thực, thẻ câu, chế độ song ngữ, số phiên bản, thông số chi tiết |
| Sát đáy | Trình phát có sóng âm, phát/dừng, tua, lặp, âm lượng và thời gian | Biết đang nghe mẫu gốc hay bản tạo. Dự án có thể đổi giữa giọng riêng và bản đã ghép. Phát bản mới dừng bản trước |
| Trang Kho giọng | Danh sách và khung chi tiết của giọng đang chọn | Mẫu gốc, mẫu đối chứng, các sắc thái, quyết định nghe, từ hay sai, giọng đang dùng trong dự án nào |
| Dự án đang mở | Danh sách dự án, vùng biên tập và timeline dưới | Thêm chọn cảnh, vai, bản ghim, trạng thái thiếu lời, điểm cần nghe và phát video đúng mốc. Không thêm thanh nhận diện thứ hai của Studio Hub |

**Giao diện** — mặc định tối, nền than, nhấn vàng ấm và thanh sóng theo Voicebox, giữ tùy chọn sáng. Ưu tiên đúng bố cục bản gốc trên desktop. Ở 1366 × 768, kiểm ô nhập và trình phát cùng mở vẫn tới được hàng giọng cuối. Màn hẹp chuyển lưới và lịch sử thành hai chế độ xem, vẫn giữ lời, giọng và vị trí đang nghe. Đối chiếu ở 1920, 1366, 1024, 768 và 390 px, mức phóng 100% và 125%, có tên tiếng Việt dài, chữ có dấu và cỡ chữ lớn.

### Bản đồ tái sử dụng giao diện

| Mã nguồn Voicebox | Cách đưa vào dự án |
|---|---|
| [web/src/main.tsx](https://github.com/jamiepine/voicebox/blob/v0.7.3/web/src/main.tsx), [Vite](https://github.com/jamiepine/voicebox/blob/v0.7.3/web/vite.config.ts), [giao tiếp với nền tảng](https://github.com/jamiepine/voicebox/blob/v0.7.3/app/src/platform/PlatformContext.tsx) | Tạo phần frontend tại `voice_studio/web/` bằng React, TypeScript, Vite, Tailwind và các phụ thuộc thực sự cần. Dùng bản web, thay quản lý tiến trình và cập nhật desktop bằng kết nối ViVoice |
| [AppFrame](https://github.com/jamiepine/voicebox/blob/v0.7.3/app/src/components/AppFrame/AppFrame.tsx), [Sidebar](https://github.com/jamiepine/voicebox/blob/v0.7.3/app/src/components/Sidebar.tsx), [CSS](https://github.com/jamiepine/voicebox/blob/v0.7.3/app/src/index.css) | Giữ vị trí điều hướng, khung, khoảng cách và trạng thái trình phát. Thay logo và đường dẫn. Điều chỉnh độ tương phản chữ trên nút vàng |
| [MainEditor](https://github.com/jamiepine/voicebox/blob/v0.7.3/app/src/components/MainEditor/MainEditor.tsx), [ProfileList](https://github.com/jamiepine/voicebox/blob/v0.7.3/app/src/components/VoiceProfiles/ProfileList.tsx), [VoiceInspector](https://github.com/jamiepine/voicebox/blob/v0.7.3/app/src/components/VoicesTab/VoiceInspector.tsx) | Tách giao diện khỏi kiểu hồ sơ và lệnh nhập ZIP riêng của Voicebox. Phân biệt thêm giọng mới, dùng mẫu tạm và nghe lại mẫu đã lưu |
| [FloatingGenerateBox](https://github.com/jamiepine/voicebox/blob/v0.7.3/app/src/components/Generation/FloatingGenerateBox.tsx), [logic biểu mẫu](https://github.com/jamiepine/voicebox/blob/v0.7.3/app/src/lib/hooks/useGenerationForm.ts) | Giữ khung, thay danh sách mô hình, luật hợp lệ, ngôn ngữ và giá trị mặc định. Không đẩy mặc định tiếng Anh hoặc Qwen vào bộ đọc của ViVoice |
| [HistoryTable](https://github.com/jamiepine/voicebox/blob/v0.7.3/app/src/components/History/HistoryTable.tsx), [AudioPlayer](https://github.com/jamiepine/voicebox/blob/v0.7.3/app/src/components/AudioPlayer/AudioPlayer.tsx) | Tái dùng trình bày, thao tác và sóng âm. Nạp tệp khi người dùng chọn. Lấy URL từ mã tài sản. Phân biệt đang tạo, đã có, bị lỗi, đã hủy và thiếu tệp |
| [StoryTrackEditor](https://github.com/jamiepine/voicebox/blob/v0.7.3/app/src/components/StoriesTab/StoryTrackEditor.tsx), [bộ hiệu ứng](https://github.com/jamiepine/voicebox/blob/v0.7.3/app/src/components/Effects/EffectsChainEditor.tsx) | Đưa sau khi có ID phiên bản và xử lý hoàn tác. Tái dùng phần hiển thị và thao tác chuột, nối dữ liệu vào dự án hiện có |
| [App](https://github.com/jamiepine/voicebox/blob/v0.7.3/app/src/App.tsx), [API client](https://github.com/jamiepine/voicebox/blob/v0.7.3/app/src/lib/api/client.ts) | Viết lớp gọi API ViVoice theo các tính năng được bật. Loại luồng khởi động máy chủ Voicebox, tải model, tài khoản, cập nhật riêng và phím tắt hệ điều hành |

**Nguyên tắc tái sử dụng** — lập danh sách tệp lấy từ tag gốc, giữ MIT và thông báo phụ thuộc cần thiết, kiểm giấy phép hình và font. Đối với VoiceStudio, tham khảo hành vi và các ca kiểm, triển khai bằng mã dự án. Không đưa mã AGPL vào ứng dụng một cách mặc định. [Căn cứ giấy phép hai bên](SO-SANH-VOICEBOX-VOICESTUDIO.md).

## 2. Chỗ nối với dự án hiện tại

- [Giao diện Gradio](../voice_studio/ui.py) có 5 nhóm công việc. Chuyển tạo nhanh vào Tạo giọng, lưu giọng vào Kho giọng, tạo cho video vào Dự án, đóng gói dữ liệu huấn luyện vào Công cụ và từ điển vào Phát âm. Trong lúc chuyển, còn chức năng nào thiếu thì vẫn có lối mở bản cũ.
- [Lối mở hiện tại](../voice_studio/run_studio_ui.bat) dùng lệnh `ui` ở cổng 7865. [Studio Hub](../studio_hub/jobs.py#L759) cũng kiểm cổng đó. Lúc thử dùng đường mở riêng cho bản mới. Sau khi đủ chức năng, giữ nguyên nút, lệnh và cổng cũ, cho phép quay về Gradio. Không đòi người dùng chạy npm mỗi lần mở.
- [Máy chủ ViVoice](../voice_studio/server.py) đã có `/health`, `/v1/status`, `/v1/voices`, `/v1/voices/enroll`, `/v1/audio/speech`, `/v1/studio/synthesize`. Đề xuất phục vụ UI đã build và API cùng nguồn ở 7865, nối đến dịch vụ tổng hợp dùng chung ở 8010 nếu đã chạy, nếu chưa thì bật theo yêu cầu. Một nơi điều phối việc dùng GPU. Tránh hai tiến trình cùng nạp mô hình. Giữ API đồng bộ cũ cho công cụ đang tích hợp.
- [Studio Hub](../studio_hub/server.py) có việc nền, phục vụ tệp và đọc dự án. [JobManager](../studio_hub/jobs.py) cũng có đường gọi CLI. Dùng lại nơi phù hợp, định tuyến thao tác tạo từ Hub và UI mới về cùng một mã việc. Không giữ hai hàng đợi độc lập cho cùng yêu cầu.
- **Dữ liệu thật** tại thời điểm khảo sát có 55/55 hồ sơ với tệp mẫu và tham chiếu hợp lệ theo đường dẫn ghi trong hồ sơ. Chỉ 54 có `prompt_48k.wav` ngay trong thư mục riêng. `co-mai-lora-d` dùng đường dẫn mẫu của `co-mai`. Nút nghe phải tra hồ sơ theo mã, không suy tên tệp từ tên giọng. Không đồng nhất giọng chỉ vì chung mẫu.
- Quét riêng `outputs/*/manifest.json` được **62 tệp**. 56 có thông tin giọng và kết quả kiểm, 4 có mốc lồng tiếng, 2 thuộc dạng khác. Thư mục lồng sâu cần quét riêng và tránh trùng. Hiển thị phần dữ liệu đọc được, nêu rõ tệp thiếu, không tự biến bản cũ thành bản đã duyệt. Không di chuyển tệp gốc hay ghi đè manifest cũ.
- Nhánh [kho giọng](../../gen-video-kho-giong/voice_studio/bank.py) đã có thẻ, phán quyết nghe và công cụ đo. Đọc được hồ sơ đời cũ ngay ở đợt UI, tích hợp phần thẻ khi phù hợp. Không chờ gộp toàn bộ nhánh mới bắt đầu giao diện.

## 3. Thứ tự triển khai và điểm dừng có thể dùng được

Ước lượng sơ bộ theo ngày công của một người đã quen dự án. Mỗi khoảng gồm phát triển và kiểm thử của đợt đó. Chưa gồm thời gian chờ người nghe, xử lý dữ liệu hỏng bất thường hoặc đóng gói ứng dụng desktop. Sau khi chạy được UI đầu tiên cần ước lượng lại phần phụ thuộc còn lại. Có thể dừng ở mỗi mốc mà vẫn dùng bản đã đạt.

| Đợt | Phần giao được | Phụ thuộc | Ngày công |
|---|---|---|---:|
| 1A | Giao diện Voicebox, kho và lịch sử nghe được bằng dữ liệu thật | Bắt đầu ngay | 2–3 |
| 1B | Nhập lời, tạo, nghe, tải và mở lại lịch sử. Đây là bản dùng thử đầu tiên | 1A | 2–4 |
| 2 | So A/B, ghim bản theo câu, hoàn tác và khôi phục sau khi mở lại | 1B | 3–5 |
| 3 | Dự án gen-video, timeline và chỉnh từng câu theo cảnh | 2 | 4–7 |
| 4 | Lồng tiếng có kiểm tra mốc, từ điển theo ngữ cảnh và kiểm sau ghép | 3 | 5–8 |
| 5 | Sắc thái theo mẫu, hiệu ứng lưu riêng và hàng đợi nhiều dự án có phục hồi | 2–4, có thể tách từng phần | 4–7 |

**Mốc 1A + 1B khoảng 4–7 ngày công.** Tới hết đợt 2 khoảng 7–12 ngày công. Toàn bộ phần trên khoảng 20–34 ngày công nếu làm tuần tự. Đây là ước lượng để chia việc, chưa phải lịch cam kết.

### 1A. Mở UI Voicebox bằng kho giọng hiện tại

1. Cố định nguồn giao diện ở tag 0.7.3. Tách khung trang, thẻ giọng, bảng lịch sử, ô nhập, trình phát và chế độ sáng tối. Chưa nhập toàn bộ các trang của Voicebox.
2. Kết nối danh sách hồ sơ, đường dẫn phát, chỉ mục lịch sử chỉ đọc. Dữ liệu có thể thiếu thẻ, avatar hoặc bản MP3. Khi thiếu MP3 nhưng còn WAV thì nghe WAV.
3. Việt hóa thao tác của ViVoice. Nút Tạo chỉ hoạt động khi kết nối được bước 1B, hiển thị lý do khi chưa sẵn sàng. Không giả lập số liệu hay báo thành công giả.
4. **Qua mốc khi** tìm được cả giọng có dấu và không dấu, 55 hồ sơ đều truy cập được khi bỏ lọc, mẫu dùng chung phát đúng, tìm lại được bản cũ, tua và đổi giọng không chồng âm. Mở lịch sử không nạp mô hình. So ảnh màn hình với Voicebox ở cả hai giao diện sáng tối.

### 1B. Tạo và nghe khép kín

1. Khi chọn giọng, đọc cấu hình lưu sẵn. Chỉ ghi đè model khi người dùng chủ động đổi. Cho xem trước cách đọc số, công thức và tiếng Anh. Không bỏ thẻ đạo diễn của ViVoice.
2. Thêm việc nền có mã riêng, hàng đợi cơ bản và tiến độ theo câu. Trạng thái chờ, đang sinh, kiểm tra, ghép, xong, lỗi, hủy. Khóa nút khi đã gửi, dùng cùng mã khi kết nối lại. Chỉ tạo bản mới khi người dùng yêu cầu.
3. Lưu dự thảo, trả về WAV, MP3 và SRT khi có. Nút nghe lại, tải, lấy lại lời và tạo lại có hành vi tách biệt. Có mẫu tải lên phải hiển thị rõ nguồn giọng đang dùng, tránh vô tình thay giọng đã chọn.
4. **Qua mốc khi** một câu và một đoạn nhiều câu đều chạy từ đầu đến cuối. Tải lại trang khi đang sinh không tạo việc thứ hai. Hủy một việc không ảnh hưởng việc khác. Kết quả dùng đúng giọng và cấu hình như CLI. Dữ liệu cũ còn nguyên.

### 2. Chọn đúng bản đọc và giữ được lựa chọn

1. Mở “So A/B” ngay từ ô soạn. Có thể so hai giọng cùng lời hoặc hai bản của cùng giọng. Ưu tiên phát tệp đã có, tùy chọn ẩn tên, cân độ lớn khi nghe, không đổi tốc độ. Bật tên lại giữ nguyên ánh xạ A/B.
2. Tách **yêu thích** khỏi **ghim cho câu này** và **duyệt giọng trong kho**. Lưu quan hệ bản gốc, bản đã xử lý, lý do chọn và phiên bản dự án. Có thể nghe riêng hoặc nghe nối với câu trước và sau.
3. Khi đổi lời, hiển thị bản ghim cũ thuộc lời trước. Không âm thầm ghép lại nó vào câu mới. Khi đổi hiệu ứng, giữ bản gốc. Không xóa tài sản vẫn đang được dự án khác tham chiếu.
4. **Qua mốc khi** ghim bản B, tạo thêm C và D, mở lại ứng dụng rồi xuất vẫn lấy đúng B. Đổi lựa chọn ở một cảnh không đổi cảnh khác. Lùi về bản trước không phát sinh TTS.

### 3. Dự án và timeline trong khung Voicebox

1. Mở từ danh sách dự án hoặc từ Studio Hub. Đọc `project.json`, bảng lời, các bản thu đã có và phiên bản đang xuất. Cột trái là cảnh, giữa là lời cùng video, phải là thông tin câu được chọn, dưới là timeline.
2. **Dựng tự do.** Dời, tách, nhân đôi, chỉnh âm lượng và biên clip. Lưu thao tác để hoàn tác. Khi thay lời, tính lại mốc từ và phụ đề của phần bị ảnh hưởng.
3. **Khóa theo hình.** Lời nằm trong mốc đã giao. Có phím đánh dấu cần nghe, nhảy tới lỗi tiếp theo, nghe vòng một đoạn. Không cho đổi mốc của cảnh kế tiếp khi chỉ sửa lời. Hiển thị cả thời lượng tự nhiên và thời lượng đã khớp.
4. Phân biệt văn bản hiển thị, lời đọc và lời máy chép. Khi sửa lời, hiện số đoạn cần sinh, đoạn chỉ cần căn lại hoặc trộn lại và lý do. Kết quả mới chỉ thay bản đang dùng sau khi kiểm đủ tệp.
5. **Qua mốc khi** với [dự án 71 cảnh](../projects/empire-62-hinh-hoc/BAO-CAO-TIEN-DO-VOICE.md), sửa một câu chỉ sinh lại phần có lời thay đổi, các bản ghim khác không đổi. Đổi nhạc hoặc chính tả phụ đề hiển thị không gọi TTS. Khi khóa hình, các mốc còn nguyên trong giới hạn một khung hình.

### 4. Lồng tiếng và kiểm bản cuối theo VoiceStudio

1. Nâng [kiểm trước khi lồng tiếng](../voice_studio/dubbing.py#L182). Nhận video, SRT hoặc bảng mốc. Báo trùng, chồng, vượt cuối phim, câu không vừa và câu có thể dùng lại. Dùng WAV thật khi có. Thời lượng dự báo học theo bài chỉ để cảnh báo.
2. Xử lý câu dài theo thứ tự chọn bản ngắn phù hợp, giảm khoảng lặng dư, đề xuất rút lời rồi yêu cầu người dựng chọn. Không tự sửa con số hay phép toán. Hạn chế tăng tốc, báo riêng khi vượt mức nghe duyệt của dự án. Nếu vẫn tràn thì lưu đủ bản tự nhiên và chặn xuất bản đạt.
3. Sửa đường [cắt đuôi](../voice_studio/dubbing.py#L645), [trạng thái kết quả](../voice_studio/dubbing.py#L823) và [mã trả về CLI](../voice_studio/cli.py#L408) trong cùng đợt. Trước khi sửa xong, UI phải tự đọc `clipped_cues` để báo nguy cơ, không cho nhãn đạt chỉ dựa vào `ok`.
4. Lưu ngoại lệ phát âm theo phạm vi dự án, giọng, ngôn ngữ và ngữ cảnh. Bảng chuẩn hóa lời máy chép tách riêng. Ví dụ `B x H` có thể là “bê nhân hát” trong công thức, còn `x + 2` phải giữ nghĩa biến x.
5. Kiểm bản ghép theo đúng mốc đã xuất. Dùng [đối chiếu 71 cảnh có sẵn](file:///D:/AI/VoiceStudio/outputs/nghien-cuu-voice-studio-20261220/kiem-tra-71-canh.csv). Khi bấm cảnh báo sẽ phát đúng vị trí trên giọng riêng và phim. Người dựng chọn “đọc đúng”, “máy chép sai”, “cần tạo lại” hoặc “sửa lời”. Không thay kịch bản bằng bản chép.
6. **Qua mốc khi** không sót lỗi cố ý đổi nhân thành chia, trừ thành cộng hay 14 thành 40 trong bộ thử. Kết quả bất đồng được đưa ra nghe. Câu quá dài không bị cắt rồi báo xong. Không phát sinh chi phí khi mở báo cáo.

### 5. Bổ sung sau khi các thao tác chính ổn định

- **Sắc thái theo mẫu.** Theo [cách VoiceStudio đo giọng nguồn](https://github.com/debpalash/VoiceStudio/blob/v0.6.1/backend/services/prosody_mirror.py), gợi ý câu nào cần nhấn, nói chậm hay dịu lại so với giọng bình thường của người ấy. Hiện đề xuất ở từng dòng, nghe A/B và hoàn tác. Có mẫu mới bật. Không ép đường cao độ làm sai dấu Việt.
- **Hậu kỳ.** Dùng cách Voicebox lưu chuỗi hiệu ứng. Mỗi preset tạo biến thể từ bản gốc. Tắt mở để so cùng độ lớn. Kiểm âm thừa, khoảng lặng, chạm đỉnh, mức nhạc dưới giọng. Đổi preset không sinh lại lời.
- **Hàng đợi bền vững.** Theo dõi nhiều dự án, ưu tiên việc đang nghe, tạm dừng ở biên câu, khôi phục sau lỗi. Bản ghi phải tồn tại khi đóng cửa sổ. Dùng lại bản đủ đầu vào và đúng phiên bản. Kiểm RAM trống ít nhất 8 GiB trước việc nặng và điều phối theo VRAM thực.
- **Qua mốc khi** ngắt giữa ba việc thử, mở lại và đối chiếu được từng trạng thái. Việc đã xong không chạy lại. Tệp hỏng chỉ làm lại phần phụ thuộc. Không tự gửi mẫu ra ngoài.

**Ngoài ước lượng** — tự nhận diện nhiều người nói, dịch đa ngôn ngữ, thư mục theo dõi tự động, điều khiển qua MCP và trình tạo quy trình kéo thả. Xếp sau nếu có nhu cầu lồng tiếng hàng loạt. Đợt đầu không thêm model, ứng dụng desktop, cloud hay dịch vụ trả phí.

## 4. Hợp đồng dữ liệu để giao việc

Các đường API ở cột cuối là **đề xuất**. Ưu tiên dùng lại dịch vụ đã có. Chỉ thêm phần còn thiếu.

| Màn hình | Hiện có | Cần thêm |
|---|---|---|
| Tạo giọng và Kho giọng | `GET /v1/voices`, `POST /v1/voices/enroll` | Danh sách có `voice_id`, tên, vùng, mẫu, trạng thái, quyền, lựa chọn tương thích. `GET /v1/voices/{id}/samples` trả mã tệp nghe |
| Lịch sử | Manifest và thư mục kết quả | `GET /v1/history` có phân trang và lọc. `GET /v1/assets/{id}` phục vụ đúng tệp được phép, hỗ trợ tua theo byte. Không đưa đường dẫn Windows làm URL |
| Tạo và theo dõi | `POST /v1/studio/synthesize`, `GET /v1/status` | `POST /v1/jobs`, `GET /v1/jobs/{id}`, `POST /v1/jobs/{id}/cancel`. Dùng mã yêu cầu chống gửi lặp. Giữ tương thích API cũ |
| Phiên bản | Danh sách bản được chọn và dự phòng | Ghi lựa chọn theo bộ `project_id / scene_id / line_id / take_id` và phiên bản lời. Tách ghim, yêu thích và đánh giá. Không gắn vào số thứ tự của dòng |
| Dự án và lồng tiếng | Lệnh `project`, `dub --audit-only`, `dub --resynth` | Xem kế hoạch, xác nhận danh sách phần thay đổi, liên kết tới kết quả xuất và báo cáo theo từng mốc |
| Mô hình | `/health` và kiểm tra trong Studio Hub | Phân biệt có cấu hình, thấy tệp, nạp được, ngôn ngữ, hỗ trợ chỉ dẫn, đủ tài nguyên và điều kiện dùng giọng |

**Lưu trữ đề xuất.** Tạo chỉ mục cục bộ cho lịch sử, bản ghim, việc đang chạy và các lần xuất. Hồ sơ và manifest gốc giữ nguyên. Chỉ mục tìm kiếm có thể dựng lại, quyết định nghe và lựa chọn do người dùng tạo phải sao lưu riêng. Không sao chép WAV chỉ để lập chỉ mục. Dùng mã ổn định, lưu phiên bản và nguồn của từng lựa chọn. Rà lại mốc của mọi bản xuất khi thay audio.

| Người dựng thay gì | Việc cần chạy lại |
|---|---|
| Chỉ đổi chữ hiển thị | Phụ đề hoặc phần hình tương ứng |
| Đổi nhạc, mức âm hoặc hiệu ứng | Trộn lại từ bản gốc và kiểm bản trộn |
| Đổi mốc hoặc khoảng nghỉ | Kiểm vừa khung, căn và trộn lại nếu còn dùng được WAV |
| Đổi từ điển | So lời đã chuẩn hóa trước và sau. Chỉ sinh lại câu bị ảnh hưởng |
| Đổi giọng, cách đọc, nội dung hoặc bản model | Sinh lại phần liên quan. Giữ phiên bản cũ để quay về |
| Đổi cách chấm lỗi | Chấm lại từ WAV đã có. Không tự bỏ bản ghim |

## 5. Điều kiện chuyển giao diện mặc định

1. Từ nút Studio Hub, tệp khởi động và CLI, mở được cùng giao diện ở địa chỉ quen thuộc. Không khởi chạy hai dịch vụ cùng nạp giọng. Người dùng không cần công cụ phát triển để mở.
2. Đối chiếu bản cũ và mới trên cùng giọng, lời, cấu hình, phiên bản và tệp đã lưu. Đúng nguồn mẫu, ngôn ngữ, SRT, mốc cảnh và điều kiện xuất. Có kiểm khi mất kết nối, thiếu model, hết tài nguyên, khởi động lại và bấm tạo hai lần.
3. Cả 5 chức năng Gradio có đường dùng được. Các bản ghi chưa đọc hết vẫn mở được ở bản cũ. Chưa tắt giao diện cũ khi chưa qua kiểm hồi quy.
4. Dùng cờ lựa chọn giao diện để quay về bản cũ ngay khi cần. Đổi giao diện không xóa dữ liệu mới, không đổi giọng mặc định, không cấp quyền và không tự gọi dịch vụ có phí.

**Lô đầu nên giao cho người triển khai** — chỉ 1A và 1B. Bằng chứng cuối lô gồm ảnh đối chiếu màn chính, một lần tạo bằng giọng có sẵn, nghe lại sau khi tải lại trang, kiểm trường hợp thiếu tệp, số bản ghi nhận diện được và đường quay về giao diện cũ. Mọi thay đổi thuật toán đọc phải được đánh giá riêng để biết chính xác UI đã cải thiện điều gì.
