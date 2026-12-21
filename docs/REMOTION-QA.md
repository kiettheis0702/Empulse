# Empire Remotion — bàn giao ngày 21/10/2026

Đã tích hợp backend React/SVG vào lệnh `vidgen build` và xuất ba video dọc có
logo Empire gốc, giọng Nam Minh, nhạc nền và karaoke theo mốc từ Edge.

| Format | Project | Thời lượng | Dung lượng MP4 |
|---|---|---:|---:|
| Thử tài / giải đáp | `empire-remotion-quiz` | 48,77 s | 3,84 MB |
| Giải thích hiện tượng | `empire-remotion-buoyancy` | 48,97 s | 4,62 MB |
| Phân biệt A/B | `empire-remotion-mass-weight` | 51,23 s | 3,93 MB |

Trang xem: [output/final/empire-remotion/index.html](../output/final/empire-remotion/index.html).
Mỗi bản là H.264/AAC, 1080×1920, 30 fps, sáu cảnh; kèm SRT, poster, project.json
và nhận xét kiểm nghe. [Manifest](../output/final/empire-remotion/manifest.json)
ghi SHA-256 MP4, mã nhận dạng renderer, giọng thực tế và nguồn nội dung.
Ba mã nhận dạng renderer đã được đối chiếu với mã nguồn và tài sản hiện tại.

## Kiểm chứng

| Probe | Kết quả thực tế |
|---|---|
| CLI tạo quiz | Build tới MP4/SRT; 100.000 → 80.000 → 96.000; phép tính ngược 25%. |
| CLI tạo video tàu thép | Build tới MP4/SRT; khoang rỗng mở rộng, nước bị chiếm chỗ, thêm hàng và ngập nước. |
| CLI tạo video khối lượng | Build tới MP4/SRT; người chuyển từ Trái Đất sang Mặt Trăng, khối lượng vẫn 60 kg; lực khoảng 590/97 N. |
| Input sai | Visual không hợp lệ trả mã 2, chỉ rõ trường lỗi, chưa gọi TTS. |
| Thiếu trình duyệt | Đường dẫn trình duyệt sai trả mã 2; SHA-256 cả video cuối và hình câm cũ không đổi. |
| Chạy lại | Log `Remotion: cache verified`; mtime/hash hình câm không đổi, MP4 cuối giống từng byte. |
| Backend HTML cũ | Test trình duyệt thật dựng cảnh một giây, đọc kích thước và thời lượng đầu ra: đạt. |
| API Remotion / preview | Test trình duyệt thật xuất PNG 1080×1920 và MP4 preview 540×960: đạt. |
| Trang xem | Chrome mới, 1280×720 và 390×844; 3/3 video phát bằng phím Space, chỉ một video phát tiếng, reload thành công, không tràn ngang, không lỗi JavaScript. |
| Giải mã độc lập | FFmpeg giải mã toàn bộ ba MP4 không lỗi; ffprobe xác nhận hình, tiếng, FPS và thời lượng. |
| Bố cục / chuyển động | Xem 36 khung hình từ chính MP4 cuối, hai thời điểm của mỗi cảnh; kiểm bổ sung sáu ảnh Remotion trước xuất. |
| Kiểm nghe | Gemini 2.5 Flash chỉ nhận MP3 trích từ video, không nhận kịch bản/phụ đề; ba bản đều không bị báo cắt tiếng, sai số hoặc nhạc át lời. |

Các sửa đổi sau khi xem bản thử: chuyển giá giảm sớm hơn để khớp lời “bớt hai mươi”;
phần nước phủ lên thân tàu khi chìm; chi tiết bề mặt hành tinh co giãn theo bán kính.
Lỗi API chụp ảnh (`renderStill` cần `output`) đã sửa và có kiểm tra trình duyệt thật.
Cache cũng chuẩn hóa đường dẫn props tương đối/tuyệt đối; đối chiếu trực tiếp
ba payload hiện tại cho cùng mã nhận dạng đã lưu.

## Gate và bằng chứng

- Baseline trước sửa: 110 test Python không tích hợp đạt.
- Gate cuối sau tích hợp và sửa chuẩn hóa cache: 130 test Python không tích hợp đạt.
- `npm run typecheck --prefix remotion`: đạt.
- `tests/test_render.py`: 1 đạt, trình duyệt thật.
- `tests/test_remotion_render.py`: 1 đạt, trình duyệt thật, xuất ảnh và preview.
- Probe CLI: [kết quả](../work/empire-remotion-cli-probes/results.json).
- Probe trang xem: [kết quả](../work/empire-remotion-player/result.json),
  [desktop](../work/empire-remotion-player/desktop.png), [mobile](../work/empire-remotion-player/mobile.png).
- Các bản skill canonical, Codex và Claude có SHA-256 giống nhau.

Lệnh pytest mặc định gặp `WinError 5` ở thư mục Temp dùng chung của Windows.
Gate thành công dùng `--basetemp` là thư mục mới, riêng biệt trong `work/`;
không thay quyền hoặc xóa thư mục Temp của máy.

Âm lượng đỉnh đo từ MP4: quiz −2,7 dBFS; tàu −2,1 dBFS; khối lượng −3,3 dBFS.
Giọng thực tế của cả ba: `edge / vi-VN-NamMinhNeural / alignment=engine`;
model để `null` vì Edge không cung cấp model ID. Build không có warning.
Thư viện Edge cũ gặp HTTP 403; đã nâng mức tối thiểu lên 7.3.1 và chạy thành công.

Kiểm nghe dùng 4.772 token audio đầu vào, 333 token văn bản đầu vào và 780 token
đầu ra, không dùng thinking. Theo [giá Gemini 2.5 Flash](https://ai.google.dev/gemini-api/docs/pricing),
chi phí tương đương khoảng 0,0068 USD nếu tính theo bậc trả phí; không xác nhận hóa
đơn hay bậc tài khoản. Giọng đọc của video dùng Edge.

## Phạm vi và giới hạn

Template mới hiện chỉ nhận 9:16. Ba bộ SVG viết riêng cho ba kịch bản, cần sửa/viết
visual khi đổi chủ đề. Backend HTML vẫn mặc định; các tùy chọn HTML chưa hỗ trợ
như gallery, theme, stage và mascot bị từ chối rõ ràng.

Kiểm nghe bằng model có thể chép sai tên thương hiệu tiếng Anh; các bản chép ghi
“Empai/Empy” cho Empire. Không dùng kết quả này để khẳng định phát âm thương hiệu
chuẩn hoặc độ lệch karaoke bằng 0. Chưa đo mốc từ bằng một bộ căn lời độc lập và
chưa có người nghe kiểm duyệt. Chưa đăng lên TikTok hay thử giao diện TikTok thật.
Minh họa vật lý không theo tỷ lệ thực.

## Khối bàn giao

```text
Trạng thái:     XONG — ba video và hai backend đã chạy thật.
Gate:           130 test Python; TypeScript; hai kiểm tra render có trình duyệt thật đều đạt.
E2E:            project.json → giọng → Remotion → trộn âm → MP4/SRT → trình phát độc lập.
Probe:          12 nhóm chạy, 12 nhóm đạt; có log/hash trong work/ và manifest bàn giao.
Đường hỏng:     Visual sai và thiếu trình duyệt → mã lỗi 2; đầu ra đã hoàn tất được giữ nguyên.
Người thứ hai:  n/a — công cụ tạo file dùng một người.
Lưu trữ:        Đọc lại MP4/SRT; reload trang xem; chạy lại build xác minh cache và hash.
Chưa chạy:      Kiểm nghe người thật, căn từ độc lập,
                upload TikTok và toàn bộ template HTML nằm ngoài đợt kiểm này.
Bug đã biết:    Không còn lỗi chức năng được phát hiện trong ba mẫu và các đường đã kiểm.
Quyết định:     Edge Nam Minh; nền sáng, navy/cam; một worker; 30 fps; logo gốc từ chat được chỉ định.
Tôi sẽ lo:      Đã tích hợp, dựng và kiểm ba mẫu; hướng dẫn tái sử dụng trong docs/REMOTION.md.
Cần bạn:        Không có quyết định bắt buộc để xem hoặc tải ba mẫu.
```
