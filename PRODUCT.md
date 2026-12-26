# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Người viết kịch bản, người dựng video và kỹ thuật viên vận hành trên máy Windows. Người viết cần nghe lời đọc trong ngữ cảnh của từng cảnh. Người dựng cần kiểm tra hình và âm thanh, tìm lại bản gần nhất và chuyển sang phần mềm dựng khi cần chỉnh tay. Kỹ thuật viên cần biết tác vụ chạy ở đâu, dùng model nào và có gửi dữ liệu ra ngoài hay không.

## Product Purpose

Từ một câu chuyện tiếng Việt, người dùng có thể sửa từng cảnh, nghe lại từng câu và xuất MP4 kèm phụ đề. Với video đã quay, người dùng có thể lập phương án cắt, thêm lời hoặc chuyển sang CapCut, Premiere và DaVinci Resolve.

| Phần việc | Thành phần | Dữ liệu có thể kiểm tra |
| --- | --- | --- |
| Kịch bản và chuyển động | `vidgen` | `project.json` lưu lời và cấu hình. Với `bespoke`, `film.js` điều khiển toàn phim. |
| Giọng đọc và lồng tiếng | `voice_studio`, `voicecard` | Thẻ giọng, mốc lời, `manifest.json`, bản nghe thử và cảnh báo cần duyệt. |
| Cắt và hậu kỳ | `edit_studio` | Phương án cắt, phụ đề, ảnh kiểm vùng an toàn và các lớp xuất sang phần mềm dựng. |

## Positioning

Điểm khác biệt là khả năng gắn chuyển động vào một từ trong kịch bản. Trong [phim về bầu trời](projects/thu-bau-troi-xanh/film.js#L187), thời điểm xuất hiện nhãn phụ thuộc vào mốc từ “tán”. Với [phim có phụ đề đặt sẵn theo giây](projects/tia-nang-cuoi-v2/film.js#L606), người dựng phải so lại thời điểm khi thay lời.

## Operating Context

- Mở [Studio](http://127.0.0.1:8010/studio/) bằng [run_studio.bat](run_studio.bat). Tính năng giao diện mới nằm ở `web/` và `studio_app/`. Studio chạy bằng môi trường ViVoice và phục vụ bản đóng gói `web/dist/`.
- Python của repo chạy `vidgen`, `edit_studio` và `studio_hub`. [Kiến trúc gói](docs/KIEN-TRUC-GOI.md) mô tả cách Studio gọi các tác vụ trong môi trường này.
- Studio Hub ở cổng 8888 là giao diện cũ, chỉ sửa lỗi. Có thể mở riêng Gradio và bàn dựng Edit Studio. Xem [cẩm nang](HUONG-DAN-SU-DUNG.md) và [hướng dẫn ViVoice](docs/VOICE-STUDIO-HUONG-DAN.md).
- `VOICE_STUDIO_ROOT` chỉ đến kho giọng và model trên máy. Trình dựng dùng Chrome và FFmpeg, có thể tận dụng NVENC khi phần cứng hỗ trợ.

## Capabilities and Constraints

- **Chi phí và dữ liệu.** `vidgen plan` và `edit_studio broll-plan` cho phép xem kế hoạch trước. Lệnh dựng, kể cả dựng nháp, có thể dùng dịch vụ trực tuyến. Hiển thị nhà cung cấp và chi phí dự kiến trước khi người dùng duyệt bất kỳ lượt gọi có phí nào.
- **Hình ảnh.** Khi chỉ có nội dung, thiết kế riêng theo chủ đề bằng `bespoke`. Chọn [mẫu có sẵn](docs/TEMPLATES.md) khi người dùng yêu cầu. Kiểm ở nhiều độ rộng và xem khung hình từ MP4 vì kiểm bố cục HTML không bao quát mọi nét vẽ trong Canvas.
- **Giọng.** Cho nghe đúng phiên bản và kiểm tra quyền sử dụng. Ưu tiên thanh điệu, âm cuối và cách đọc từ mượn. Các mẫu tiếng Việt đã bị loại và quy tắc xử lý giọng có trong [quy ước dự án](AGENTS.md). Bản còn cảnh báo hoặc chưa nghe duyệt phải hiển thị là bản nháp.

## Brand Commitments

Chỉ dùng nhận diện Empire khi làm cho kênh này. Mỗi bài có hướng hình ảnh riêng. Đặt logo hoặc vương miện gốc ở thời điểm có chủ đích. Xem [nhật ký phong cách](docs/EMPIRE-STYLE-LOG.md) trước khi chọn cách dựng.

## Evidence on Hand

- [Tia nắng cuối cùng](projects/tia-nang-cuoi-v2/) có kịch bản dọc, hình vẽ bằng Canvas và nhạc tạo từ Python. [Năm sau, vẫn quán này nhé?](projects/nam-sau-gap-lai/) minh họa phim ngang và cách ghi nguồn.
- [Danh mục mẫu](docs/TEMPLATES.md), [hiệu ứng âm thanh](assets/sfx/manifest.json), [cấu hình dựng](assets/presets/editing-profiles.json) và [bộ màu](assets/luts/) nằm trong repo.
- [Kết quả kiểm tra phim mẫu](docs/PRODUCTION-STATUS.md) và [đo mốc giọng](docs/VOICE-ALIGNMENT-AUDIT.md) áp dụng cho các phiên bản ghi trong từng báo cáo. Số giọng, bản xuất và trạng thái duyệt phụ thuộc vào máy đang chạy.

## Product Principles

1. Đặt bản xem trước và nút nghe thử gần cảnh người dùng đang chỉnh.
2. Giữ đúng dự án và phiên bản khi chuyển từ nghe thử sang dựng nháp hoặc hậu kỳ.
3. Phân biệt thao tác trên máy, thao tác gửi dữ liệu qua mạng và thao tác có phí.
4. Hiển thị riêng trạng thái dựng, lỗi kỹ thuật, kết quả nghe duyệt và quyền sử dụng.
