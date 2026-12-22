# Chọn cách dựng video

[Quay lại README](../README.md) · [Cấu trúc project.json](../skills/gen-video/references/project-schema.md) · [Tạo mẫu mới](../skills/gen-video/references/template-authoring.md)

## Thiết kế riêng

| Cách dựng | Tệp cần chuẩn bị |
| --- | --- |
| [Bespoke](../skills/gen-video/references/bespoke-director-guide.md) | Đặt `"template": "bespoke"` và viết `film.js` để điều khiển cả bộ phim. Đây là cách mặc định khi chỉ có ý tưởng hoặc kịch bản. |
| [Creative](../skills/gen-video/references/creative-contract.md) | Đặt `"template": "creative"` và tạo HTML riêng cho từng cảnh trong `custom/`. |
| [Remotion](REMOTION.md) | Chọn `"renderer": "remotion"` cho dự án dùng React và cài các phụ thuộc trong `remotion/`. |

## Dùng mẫu có sẵn

Chọn một mã ở bảng dưới để điền vào trường `template`. Ví dụ [sample-tech-dark](../projects/sample-tech-dark/project.json) dùng `"template": "tech/dark"`. Mỗi liên kết mở thư mục chứa thông tin về mẫu và phần dựng HTML.

Chạy `.\.venv\Scripts\python.exe -m vidgen templates` từ gốc repo để xem mô tả và các loại cảnh mỗi mẫu hỗ trợ. Nếu dùng nguồn ảnh, video hoặc giọng trực tuyến, kiểm tra kế hoạch với `vidgen plan` trước khi dựng.

### Giáo dục và giải thích

| Mục đích | Mã mẫu |
| --- | --- |
| Bài học, công thức, trường học | [`education/briefing-light`](../templates/education/briefing-light/) · [`education/campus`](../templates/education/campus/) · [`education/math-dark`](../templates/education/math-dark/) · [`education/math-light`](../templates/education/math-light/) |
| Vẽ tay và phác thảo | [`whiteboard/hand`](../templates/whiteboard/hand/) · [`whiteboard/paper`](../templates/whiteboard/paper/) · [`whiteboard/sketch`](../templates/whiteboard/sketch/) |
| Giải thích bằng hình | [`explainer/vox-grid`](../templates/explainer/vox-grid/) |
| Bản đồ | [`geo/map-dark`](../templates/geo/map-dark/) · [`geo/map-fullscreen`](../templates/geo/map-fullscreen/) |
| Thông tin sức khỏe | [`health/alert`](../templates/health/alert/) · [`health/briefing-light`](../templates/health/briefing-light/) |
| Mẫu cũ của kênh Empire | [`empire/discovery-light`](../templates/empire/discovery-light/) · [`empire/discovery-motion`](../templates/empire/discovery-motion/) · [`empire/english-review`](../templates/empire/english-review/) · [`empire/on-thi`](../templates/empire/on-thi/) · [`empire/science-lab`](../templates/empire/science-lab/) · [`empire/thermal-touch`](../templates/empire/thermal-touch/) · [`empire/vi-sao`](../templates/empire/vi-sao/) |

### Tin tức và so sánh

| Mục đích | Mã mẫu |
| --- | --- |
| Bản tin và phóng sự ảnh | [`news/dark`](../templates/news/dark/) · [`news/light`](../templates/news/light/) · [`news/modern-canvas`](../templates/news/modern-canvas/) · [`news/photo-slide`](../templates/news/photo-slide/) |
| Đặt hai đối tượng cạnh nhau | [`compare/duo-dark`](../templates/compare/duo-dark/) · [`compare/duo-light`](../templates/compare/duo-light/) |
| Thị trường và tài chính | [`finance/crypto-lab`](../templates/finance/crypto-lab/) · [`finance/ledger-light`](../templates/finance/ledger-light/) · [`finance/stock-dark`](../templates/finance/stock-dark/) |
| Thể thao và tỉ số | [`sports/briefing-light`](../templates/sports/briefing-light/) · [`sports/scoreboard-dark`](../templates/sports/scoreboard-dark/) |
| Công nghệ | [`tech/dark`](../templates/tech/dark/) · [`tech/light`](../templates/tech/light/) |
| Kiến trúc và đô thị | [`realestate/architecture`](../templates/realestate/architecture/) · [`realestate/civic-light`](../templates/realestate/civic-light/) · [`realestate/urban-dark`](../templates/realestate/urban-dark/) |

### Chuyển động và kể chuyện

| Mục đích | Mã mẫu |
| --- | --- |
| Kể chuyện và minh họa website | [`story/pixel`](../templates/story/pixel/) · [`story/spatial-flow`](../templates/story/spatial-flow/) · [`story/website-demo`](../templates/story/website-demo/) |
| Cảnh quay nền và trích dẫn | [`cinematic/light`](../templates/cinematic/light/) · [`cinematic/quote`](../templates/cinematic/quote/) · [`cinematic/video-bg`](../templates/cinematic/video-bg/) |
| Video dùng Higgsfield | [`cinema/higgsfield-reel`](../templates/cinema/higgsfield-reel/) |
| Chữ chuyển động | [`kinetic/dan-koe`](../templates/kinetic/dan-koe/) |
| Suy ngẫm và thư giãn | [`mindful/calm`](../templates/mindful/calm/) · [`mindful/healing-editorial`](../templates/mindful/healing-editorial/) |
| Giọng nói và sóng âm | [`podcast/waveform`](../templates/podcast/waveform/) |

### Sản phẩm và trải nghiệm

| Mục đích | Mã mẫu |
| --- | --- |
| Ô tô | [`auto/grand-touring`](../templates/auto/grand-touring/) · [`auto/market-light`](../templates/auto/market-light/) · [`auto/showroom-dark`](../templates/auto/showroom-dark/) |
| Làm đẹp | [`beauty/editorial-light`](../templates/beauty/editorial-light/) · [`beauty/luxury-noir`](../templates/beauty/luxury-noir/) |
| Giải trí và điện ảnh | [`entertainment/magazine`](../templates/entertainment/magazine/) · [`entertainment/premiere`](../templates/entertainment/premiere/) |
| Du lịch | [`travel/guide`](../templates/travel/guide/) · [`travel/postcard`](../templates/travel/postcard/) |

Với video Empire mới, chỉ dùng các mẫu Empire cũ khi được yêu cầu đích danh. Xem [nhật ký phong cách](EMPIRE-STYLE-LOG.md) trước khi thiết kế.
