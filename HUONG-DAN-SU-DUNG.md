# Cẩm nang dựng và hậu kỳ video

[Phim mẫu và cách cài nhanh](README.md) · [Cài ViVoice hoặc chuyển máy](setup/README.md) · [Kho video](#tìm-lại-video-đã-dựng)

Cẩm nang dùng PowerShell ở thư mục gốc của bản đầy đủ. Nếu bạn đã tải riêng phim mẫu bằng `--sparse`, chạy `git sparse-checkout disable` để lấy các phần còn lại. Đặt biến này mỗi khi mở cửa sổ PowerShell mới.

```powershell
$py = ".\.venv\Scripts\python.exe"
```

## Chọn nơi bắt đầu

| Bạn đang có | Dùng công cụ nào? |
| --- | --- |
| Ý tưởng, bài báo hoặc kịch bản | Mở [run_studio.bat](run_studio.bat) để vào [Studio](http://127.0.0.1:8010/studio/) và chọn **Trò chuyện**. Cần môi trường ViVoice và một CLI đã đăng nhập. |
| Danh sách cảnh | Dùng [vidgen](#dựng-từ-kịch-bản) để dựng hình và khớp lời kể. |
| Video đã quay | Dùng [Edit Studio](#cắt-và-dựng-clip) để cắt khoảng lặng, thêm phụ đề hoặc xuất sang phần mềm dựng. |
| Video đã chốt thời điểm chuyển cảnh | [Lồng tiếng theo mốc](#lồng-tiếng-theo-mốc) để giữ thời điểm xuất hiện hình và chữ. |
| Một bản xuất trước đây | Nháy đúp [Kho video.cmd](Kho%20video.cmd) trên máy. |

[Studio Hub](run_studio_hub.bat) ở `http://127.0.0.1:8888` vẫn dùng được để xem tài nguyên và dự án cũ. Lệnh `& $py -m vidgen ui` mở Hub. Để vào Studio có trò chuyện, dùng `run_studio.bat` ở gốc repo.

### Làm việc với trợ lý

Từ Studio, chọn Codex, Claude Code hoặc Antigravity đã cài. Nếu làm việc trực tiếp trong repo, xem quy trình [dựng mới](skills/gen-video/SKILL.md) và [hậu kỳ](skills/edit-video/SKILL.md).

> Cắt khoảng lặng trong `input/bai-giang.mp4`. Giữ nguyên đoạn thầy dừng để học sinh tính nhẩm. Cho tôi xem phương án cắt trước khi xuất.

Bạn có thể yêu cầu chỉnh một điểm cụ thể, chẳng hạn đặt tiêu đề sau lưng người nói ở đầu clip hoặc mở bản nháp trong CapCut. Trước khi dùng dịch vụ ngoài, kiểm tra dữ liệu sẽ gửi, chi phí và quyền sử dụng tư liệu. `--preview` vẫn có thể gọi dịch vụ tạo giọng hoặc hình ảnh.

## Dựng từ kịch bản

Thử [mẫu công nghệ](projects/sample-tech-dark/project.json) với sáu cảnh và giọng Edge. `plan` chỉ lập kế hoạch trên máy. `build` có thể gửi lời đọc đến Edge khi thiếu bản thu.

```powershell
$film = "projects/sample-tech-dark/project.json"
& $py -X utf8 -m vidgen doctor
& $py -X utf8 -m vidgen plan $film
```

Nếu `doctor` báo thiếu phông hoặc tài nguyên chung, chạy `& $py -m vidgen setup`. Sau khi xem kế hoạch, thử cảnh mở đầu rồi xem cả phim.

```powershell
& $py -X utf8 -m vidgen build $film --scene hook --preview
& $py -X utf8 -m vidgen build $film --preview
& $py -X utf8 -m vidgen qa $film --widths 320,360,736
```

`--scene` giới hạn phần hình cần xuất. Nếu dự án đọc liền mạch, quá trình chuẩn bị vẫn có thể tạo giọng cho cả kịch bản. `qa` kiểm HTML đã dựng ở nhiều độ rộng. Hãy xem thêm video thật, nhất là chữ vẽ trong Canvas và các đoạn chuyển cảnh.

```powershell
& $py -X utf8 -m vidgen build $film
& $py tools/mp4_sheet.py output/sample-tech-dark.mp4
```

Kết quả gồm `output/sample-tech-dark.mp4` và `output/sample-tech-dark.srt`. Mở `output/sample-tech-dark-review/sheet-1.jpg` để kiểm các khung đã giải mã. Nghe lại tên riêng và đối chiếu nhịp phụ đề trước khi đăng.

### Thiết kế một phim mới

```powershell
& $py -X utf8 -m vidgen scaffold dem-mua --mode bespoke --title "Đêm mưa"
```

- `projects/dem-mua/project.json` chứa lời đọc, mã cảnh và cấu hình âm thanh. [Tra các trường](skills/gen-video/references/project-schema.md).
- `projects/dem-mua/film.js` điều khiển chuyển động. [Xem cách gọi mốc từ và di chuyển camera](skills/gen-video/references/bespoke-director-guide.md).
- `STORYBOARD.txt` giúp phác thảo các cảnh. Nếu dùng mẫu có sẵn, chạy `& $py -m vidgen templates` hoặc xem [danh mục](docs/TEMPLATES.md).

Muốn so các câu mở đầu, khai báo `hook_variants` rồi dùng `& $py -m vidgen hooks projects/dem-mua/project.json --dry-run`. Bỏ `--dry-run` sau khi duyệt kế hoạch. Với video tham khảo, `& $py -m vidgen dissect input/mau.mp4` tạo bảng nhịp cắt và ảnh theo thời gian.

## Chọn giọng và kiểm lời đọc

[ViVoice Studio](docs/VOICE-STUDIO-HUONG-DAN.md) dùng Python riêng. Mở `run_studio.bat` để nghe mẫu và chọn giọng. Nếu cần giao diện Gradio cũ, chạy `.\voice_studio\vs.ps1 ui --gradio --port 7867`.

```powershell
.\voice_studio\vs.ps1 voices
```

Đặt `$voice` bằng mã giọng bạn có quyền dùng. Kiểm tra các thuật ngữ trước khi tổng hợp. Có thể khai báo cách đọc riêng qua `voice.terms` hoặc chọn gói trong `voice.packs`.

```powershell
$voice = Read-Host "Mã giọng đã cài"
.\voice_studio\vs.ps1 lint-script $voice projects/thu-bau-troi-xanh/project.json
.\voice_studio\vs.ps1 speak --voice $voice --text "Áp suất khí quyển quanh ta lớn đáng kinh ngạc!"
```

Để chỉ xuất phần giọng của dự án, chạy `.\voice_studio\vs.ps1 project projects/thu-bau-troi-xanh/project.json --voice $voice`. Khi dựng phim mới với `vidgen`, đặt `voice.provider` thành `studio` và `voice.name` thành mã đã chọn.

### Lồng tiếng theo mốc

Với phim có sẵn, tạo `cues.json` theo [mẫu Anh–Việt](projects/english9-motion/mai_motion_cues.json). Ghi giờ bắt đầu, giờ kết thúc và câu thoại theo từng đoạn hình. Dùng mã giọng đã chọn ở trên.

```powershell
.\voice_studio\vs.ps1 dub cues.json --voice $voice --audit-only
```

Sửa các câu quá dài trước khi bỏ `--audit-only`. Sau khi lồng tiếng, mở `review.html` và xem `manifest.json` để tìm câu cần nghe lại. Giữ bản nháp nếu chưa nghe duyệt hoặc còn cảnh báo quyền sử dụng.

## Cắt và dựng clip

Chép bản quay vào `input/bai-giang.mp4`. Xem ảnh theo thời gian rồi lưu phương án cắt. Lệnh `render` dùng lại phương án đã sửa.

```powershell
$clip = "input/bai-giang.mp4"
$cut = "work/bai-giang/edit-project.json"
& $py -m edit_studio doctor
& $py -m edit_studio mosaic $clip
& $py -m edit_studio plan $clip --out $cut
& $py -m edit_studio render $cut --preview --qa-sheet --out output/bai-giang.preview.mp4
```

Mở ảnh `.safezone.jpg` để kiểm chữ và hình. Nếu có tệp `.review.html`, mở trong trình duyệt để ghi chú đúng thời điểm cần chỉnh.

### Phụ đề và bàn dựng

Nhận dạng lời nói dùng Whisper trong môi trường giọng. Nếu có bản chép lời, thêm `--script kich_ban_chuan.txt` vào lệnh `sub` để đối chiếu. Kiểm tra lại tên riêng và công thức.

```powershell
& $py -m edit_studio sub $clip
& $py -m edit_studio studio $clip --auto-sub
```

Bàn dựng mặc định ở `http://127.0.0.1:8765`. Ví dụ sau dùng chữ phát sáng và đặt tiêu đề phía sau người nói. Hiệu ứng tách nền cần model và thư viện bổ sung.

```powershell
& $py -m edit_studio render $clip --auto-sub --caption-style neon-glow --hook-behind "BẠN ĐOÁN ĐƯỢC KHÔNG?" --profile empire-edu --preview --qa-sheet
```

### Âm thanh, màu và cảnh chèn

Mở `assets/sfx/audition.html` trên máy để nghe thử hiệu ứng. Lệnh `presets` liệt kê các cấu hình dựng và màu. Ví dụ `vox-explainer` dành cho lời giải thích, `hormozi-fast` có nhịp cắt nhanh.

```powershell
& $py -m edit_studio presets
& $py -m edit_studio sfx hook
& $py -m edit_studio broll-index "D:\Kho-Clip-Quay-San"
& $py -m edit_studio broll-plan $clip --topic "Tàu thép nổi trên mặt nước"
```

Thay đường dẫn kho bằng thư mục tư liệu của bạn. Xem `BROLL-STORYBOARD.md` trước khi quyết định dùng clip sẵn có hay tạo thêm. Với các tệp cùng thư mục, lệnh sau cắt theo nhịp nhạc.

```powershell
& $py -m edit_studio montage canh1.mp4 canh2.mp4 anh3.png --music assets/music/tech-synth.mp3 --duration 12
```

### Chuyển sang phần mềm dựng

```powershell
& $py -m edit_studio export $cut --format capcut --name "Bai-giang-01"
& $py -m edit_studio export $cut --format fcpxml
& $py -m edit_studio export $cut --format xml
```

Chọn một định dạng. `capcut` xuất bản nháp CapCut Desktop, `fcpxml` dành cho DaVinci Resolve và `xml` dành cho Premiere. Thêm `--install-capcut` khi muốn chép bản nháp vào thư mục dự án của CapCut trên máy.

Nếu đã dựng bản đầy đủ bằng `vidgen`, có thể chuyển trực tiếp sang hậu kỳ để giữ các lớp hình và âm thanh.

```powershell
& $py -m edit_studio from-vidgen projects/sample-tech-dark/project.json --export capcut
& $py -m edit_studio from-vidgen projects/sample-tech-dark/project.json --render --lut clean-crisp-edu --xfade smoothleft --qa-sheet
```

## Tìm lại video đã dựng

Nháy đúp [Kho video.cmd](Kho%20video.cmd) hoặc chạy lệnh sau từ gốc repo, kể cả khi bạn vừa xuất bằng FFmpeg hoặc chép tay vào `output/` hay `exports/`.

```powershell
& $py -X utf8 -m media_common.video_library --open
```

- **Mới nhất** hiển thị một bản mỗi dự án theo thời gian sửa tệp. Bản thử và bản cũ có đánh dấu nằm riêng. Trạng thái nghe duyệt và quyền đăng cần kiểm tra riêng.
- Tìm theo tên bài có dấu hoặc không dấu, tên tệp hoặc giọng đọc trong tên tệp. Chọn **Tất cả** để xem từng bản khớp.
- **Theo dự án** nhóm các bản theo kênh và bài, kèm phụ đề nếu có. Giữ các tên khác nhau như `bai-hoc.v1.mp4`, `bai-hoc.v2.mp4` và `bai-hoc.preview.mp4`. Ghi đè cùng tên sẽ mất bản cũ.
- Kho nằm trong `output/00 - Kho video/`. Tệp có thể là liên kết cứng đến bản gốc. Sao chép ra ngoài trước khi sửa.

Mã dự án nằm ở `projects/`. Thư mục `work/` có thể chứa phương án cắt, tệp trung gian và bộ nhớ đệm. Hãy lưu riêng những chỉnh sửa cần giữ trước khi dọn.
