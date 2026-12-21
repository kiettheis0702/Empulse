---
name: casio-video
description: Dựng video dọc hướng dẫn bấm máy tính Casio fx-580VN X, minh họa từng phím, màn hình LCD phóng to và lời giảng tiếng Việt. Dùng cho video mẹo máy tính, dạy bấm Casio, giải nhanh có thao tác phím hoặc video theo mẫu LXO. Bài toán chỉ cần lời giải không cần kỹ năng này.
---

# Dựng bài bấm máy Casio

Chạy từ gốc repo `gen-video`. Đây là nhánh `bespoke` dành cho bài giảng có thao tác máy. Đọc [phân tích Reel](references/reel-lxo.md) khi người dùng muốn theo mẫu LXO. Giữ yêu cầu riêng về phong cách hoặc giọng nếu có.

## Chọn cách kể

Khi người dùng yêu cầu kiểu TikTok AI, đọc [đối chiếu TikTok](references/tiktok-casio.md). Làm đồ họa và giọng đọc tổng hợp, không đưa người dẫn hoặc tay quay thật vào khung hình trừ khi người dùng yêu cầu. Khi nghiên cứu, tách nhãn AI do nền tảng hoặc tác giả xác nhận khỏi nhận định về phong cách.

- Bài ngắn, sửa lỗi hoặc luyện bấm dùng `"casio_layout": "guided"` trong `stage`. Đưa tình huống vào ngay khung đầu, giữ chuỗi phím theo cụm bên cạnh máy. Với lỗi độ và radian, dùng mẫu `projects/casio-fx580/kiem-tra-goc.json` có hình chiếu trên đường tròn và câu tự thử. Dựng trực tiếp bằng cách truyền đường dẫn này thay `project.json` cho các lệnh dưới, slug là `casio-goc`.
- Bài tổng hợp theo LXO dùng `"casio_layout": "classic"` hoặc bỏ trường này. Phím được phóng riêng bên hông máy. Khi yêu cầu kiểu khác, thay bố cục trong `film.js` và cập nhật phép đo theo bố cục mới.

## Chọn nội dung

- Xác định đúng đời máy. Khi chỉ ghi Casio, nêu giả định dùng fx-580VN X. Khi người dùng chỉ định đời khác, đối chiếu bàn phím và hướng dẫn của đời đó trước khi thêm hỗ trợ.
- Chọn ví dụ, tính độc lập kết quả, ghi vào `expect`. Đọc [các phép tính và cách đồng bộ](references/operations.md) để chọn `op`, `args` và `sync`. Chỉ những phép trong bảng đã có hoạt ảnh. Đừng vẽ phím giả hoặc cho đáp án xuất hiện khi còn đang nhập.
- Mỗi mục có câu hỏi, cụm phím, kết quả và một điều dễ nhầm. Nếu chỉ có một phép thì vào thẳng ví dụ. Nhiều mục có thể thêm cảnh `hook` ở đầu. Kiểm số mục ghi trong tiêu đề và lời đọc khớp danh sách thật.
- Tái hiện mới hình, số liệu, nhạc và lời đọc. Không lấy khung máy, logo kênh, video hay giọng người dẫn từ Reel làm nguyên liệu xuất bản.

## Dựng

```powershell
$py = ".\.venv\Scripts\python.exe"
& $py -m vidgen scaffold casio-uoc-boi --mode casio --title "Ước và bội"
```

Thay slug cho từng bài. Lệnh tạo ba ví dụ và `film.js` riêng. Sửa `projects/<slug>/project.json`, bỏ cảnh thừa. Mẫu dài ở `projects/casio-fx580/`. Giữ `stage.calculator` là `fx-580VN X`, `kind` là `casio` ở từng bước minh họa. Tắt ô phóng phím bên cạnh bằng `stage.magnifier: false` nếu cần giống mẫu gốc hơn.

```powershell
$p = "projects/casio-uoc-boi/project.json"
& $py -m vidgen plan $p
& $py -m vidgen compose $p
& $py -m vidgen qa $p --widths 320,360,736
& $py -m vidgen build $p
& $py -m vidgen.casio_qa $p
& $py tools/mp4_sheet.py output/casio-uoc-boi.mp4 --every 2
```

Đổi tên đường dẫn theo slug. Dừng khi một lệnh lỗi, sửa rồi chạy tiếp. Mặc định Edge Nam Minh đọc từng cảnh, cần mạng và có cache. Giữ `continuous: false` khi đọc theo từng bài. Khi thay giọng, kiểm lại các mốc từ. Không gọi dịch vụ có phí nếu chưa được duyệt cho lần chạy đó.

## Kiểm MP4

Build chính thức đã giữ đủ khung hình và nhúng phụ đề tiếng Việt bật tắt, đồng thời xuất SRT rời. Dùng `vidgen.casio_qa` với bản đầy đủ sau khi compose và build cùng cấu hình. Có thể thêm `--mp4 <đường-dẫn>` khi MP4 và SRT cùng tên ở thư mục khác. Không dùng bản preview hoặc một cảnh cắt rời để kết luận toàn bài.

Đọc `work/<slug>/casio-qa.json`. Công cụ giải mã ở từng mốc phím, đo màu phím, so hai LCD, số khung hình, thời lượng tiếng và phụ đề. Phép so hai màn hình không tự xác nhận con số đúng. Vẫn cần tính đáp án độc lập, xem khung thực và nghe tiếng.

## Kiểm bản giao

1. Xem `work/<slug>/qa/qa-sheet.jpg`. Kiểm thêm Canvas trên MP4 vì kiểm hình học DOM không đọc được pixel bên trong máy. Xem trước, đúng lúc và sau các lần bấm ALPHA, SHIFT, phím chức năng và dấu bằng. Hai LCD phải khớp, còn đủ chỗ cho cận, số mũ, dấu âm và phân số.
2. Nghe tiếng bấm, số, tên phím và đáp án. Chỉnh mốc `sync` hoặc cụm lời nói nếu lệch. Không coi điểm QA hay tệp SRT là bằng chứng phát âm. Khi chưa nghe được, nêu rõ giới hạn.
3. Giao MP4, SRT rời, dự án và nêu máy được minh họa. Phân biệt mô phỏng theo kịch bản với việc chạy trên máy thật. Khi dùng ViVoice Studio, tuân thủ quy định quyền giọng và trạng thái duyệt của dự án.
