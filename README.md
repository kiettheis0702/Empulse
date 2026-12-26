<h1 align="center">gen-video</h1>

<p align="center">
  <strong>Dựng phim theo nhịp lời kể tiếng&nbsp;Việt.</strong><br>
  <a href="#dựng-thử-tia-nắng-cuối-cùng">Dựng thử</a> ·
  <a href="#studio-chat">Studio</a> ·
  <a href="#hậu-kỳ">Hậu kỳ</a> ·
  <a href="docs/README.md">Tài liệu</a>
</p>

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/demo.jpg">
  <img width="100%" src="docs/readme/demo.webp" alt="Ba trích đoạn không tiếng. Mèo trên bãi biển, hai người bạn bên bánh sinh nhật và đường đi của ánh sáng trong không khí.">
</picture>

<p align="center">
  <a href="projects/tia-nang-cuoi-v2/film.js">Tia nắng cuối cùng</a> ·
  <a href="projects/nam-sau-gap-lai/README.md">Năm sau, vẫn quán này nhé?</a> ·
  <a href="projects/thu-bau-troi-xanh/film.js">Vì sao bầu trời màu xanh?</a>
</p>

Trong phim bên phải, [dòng chữ “Xanh: toả khắp”](projects/thu-bau-troi-xanh/film.js#L187) hiện lên nửa giây trước khi người kể nói [“tán xạ”](projects/thu-bau-troi-xanh/project.json).

```js
F.cueT('tanxa', 'tán', 4) - 0.5
```

Khi bạn đổi tốc độ đọc và dựng lại, dòng chữ sẽ theo mốc từ mới. Nếu thiếu mốc, [`cueT`](templates/_shared/bespoke-engine.js#L60-L77) dùng giây thứ 4 của cảnh làm điểm dự phòng.

Bạn viết lời trong `project.json` và điều khiển hình ảnh, chuyển động, góc máy trong `film.js`. Chrome vẽ từng khung hình trên máy. FFmpeg ghép âm thanh và xuất **MP4** kèm tệp phụ đề **SRT**.

## Dựng thử Tia nắng cuối cùng

Giả sử Mặt Trời vừa tắt. Vì sao chú mèo trên bãi biển vẫn còn bóng? Mở [kịch bản 9 cảnh](projects/tia-nang-cuoi-v2/project.json), [mã vẽ chú mèo](projects/tia-nang-cuoi-v2/film.js#L158) hoặc [bản nhạc viết bằng Python](projects/tia-nang-cuoi-v2/score.py).

Trên Windows, cài Git, Python 3.10+, Chrome hoặc Edge và thêm FFmpeg cùng `ffprobe` vào `PATH`. Mở PowerShell để tải bản gọn gồm bộ dựng và phim mẫu. Bỏ qua khối lệnh đầu nếu bạn đã có repo.

```powershell
git clone --depth 1 --filter=blob:none --sparse https://github.com/kiettheis0702/gen-video.git
cd gen-video
git sparse-checkout set vidgen media_common voicecard templates assets/music projects/tia-nang-cuoi-v2
```

```powershell
python -m venv .venv
$py = ".\.venv\Scripts\python.exe"
& $py -m pip install -r requirements.txt
& $py -X utf8 -m vidgen doctor
& $py -X utf8 -m vidgen plan projects/tia-nang-cuoi-v2/project.json
```

`plan` chạy ngoại tuyến. Với mẫu này, bạn sẽ thấy `bespoke`, `9:16`, `60fps` và 9 cảnh. Các khóa API tùy chọn có dấu `[--]` trong `doctor` có thể để trống.

> **Phim mẫu dùng Edge TTS.** Khi chưa có bản thu trong bộ nhớ đệm, lệnh `build` gửi lời kể đến dịch vụ này qua mạng. Với dự án khác, hãy xem `plan` và duyệt chi phí trước khi dùng dịch vụ trả phí, kể cả khi dựng nháp.

Trong cùng cửa sổ PowerShell, tạo nhạc nền rồi dựng bản xem trước và kiểm tra bố cục.

```powershell
& $py projects/tia-nang-cuoi-v2/score.py
& $py -X utf8 -m vidgen build projects/tia-nang-cuoi-v2/project.json --preview
& $py -X utf8 -m vidgen qa projects/tia-nang-cuoi-v2/project.json --widths 320,360,736
```

Mở `output/tia-nang-cuoi-v2.preview.mp4` và xem đoạn chuyển từ bãi biển ra không gian. Phim này đặt [phụ đề theo giây](projects/tia-nang-cuoi-v2/film.js#L606) nên cần so lại mốc nếu đổi giọng. Bỏ `--preview` để xuất `tia-nang-cuoi-v2.mp4` và `tia-nang-cuoi-v2.srt` trong `output/`.

Nếu đã tải bản gọn, chạy `git sparse-checkout disable` để lấy phần còn lại của repo trước khi dùng các công cụ bên dưới.

## Studio Chat

Sau khi [cài môi trường riêng của ViVoice](setup/README.md), nháy đúp [run_studio.bat](run_studio.bat) trên máy và mở [Studio](http://127.0.0.1:8010/studio/). Trong **Trò chuyện**, chọn Codex, Claude Code hoặc Antigravity đã cài và đăng nhập.

> Làm video dọc giải thích vì sao ta thấy chớp trước khi nghe sấm. Mở đầu bằng một thủ môn đang đếm giây trên sân. Cho tôi xem lời kể và phác thảo chuyển động từng cảnh trước khi dựng.

Công cụ chat dùng hạn mức của tài khoản bạn chọn. Kiểm tra lệnh và đường dẫn khi Studio hỏi quyền sửa tệp.

## Dựng phim riêng

```powershell
.\.venv\Scripts\python.exe -X utf8 -m vidgen scaffold dem-mua --mode bespoke --title "Đêm mưa"
```

Mở `projects/dem-mua/` để sửa [lời và danh sách cảnh](skills/gen-video/references/project-schema.md) cùng [mã chuyển động](skills/gen-video/references/bespoke-director-guide.md). Xem [cách dựng riêng cảnh mở đầu](HUONG-DAN-SU-DUNG.md#dựng-từ-kịch-bản) hoặc chọn một bố cục trong [danh mục mẫu](docs/TEMPLATES.md).

## Hậu kỳ

- **Có video thô** → [Xem khung hình, cắt khoảng lặng và thêm phụ đề](HUONG-DAN-SU-DUNG.md#cắt-và-dựng-clip). Bạn có thể sửa phương án cắt trước khi xuất.
- **Đã chốt hình** → [Lồng tiếng theo mốc](HUONG-DAN-SU-DUNG.md#lồng-tiếng-theo-mốc) để từng câu khớp với thời điểm hiện chữ.
- **Muốn chỉnh tay** → [Chuyển các lớp hình và tiếng sang CapCut, Premiere hoặc DaVinci Resolve](HUONG-DAN-SU-DUNG.md#chuyển-sang-phần-mềm-dựng).

## Kho video

Mở [Kho video.cmd](Kho%20video.cmd) trên Windows để [tìm theo tên phim hoặc giọng đọc](HUONG-DAN-SU-DUNG.md#tìm-lại-video-đã-dựng) trong `output/` và `exports/`. Tệp trong kho có thể là liên kết cứng. Hãy sao chép ra ngoài trước khi sửa.

## Tài liệu

[Cẩm nang sử dụng](HUONG-DAN-SU-DUNG.md) · [Cài Studio trên máy mới](setup/README.md) · [Đóng góp](CONTRIBUTING.md) · [Kiểm thử tự động](https://github.com/kiettheis0702/gen-video/actions/workflows/ci.yml)

| Bạn muốn làm gì? | Mở tài liệu |
| --- | --- |
| Chọn giọng và kiểm phát âm | [ViVoice](docs/VOICE-STUDIO-HUONG-DAN.md) · [Căn mốc phụ đề](docs/VOICE-ALIGNMENT-AUDIT.md) |
| Làm việc với trợ lý | [Dựng mới](skills/gen-video/SKILL.md) · [Hậu kỳ](skills/edit-video/SKILL.md) |
| Thay đổi cách dựng | [Viết mẫu](skills/gen-video/references/template-authoring.md) · [Remotion](docs/REMOTION.md) · [Edit Studio](docs/EDIT-VIDEO-ARCHITECTURE-2026.md) |
| Phát triển Studio | [Kiến trúc Python](docs/KIEN-TRUC-GOI.md) · [Giao diện web](web/README.md) · [Quy ước](AGENTS.md) |

<details>
<summary>Chạy kiểm thử và đồng bộ skill</summary>

```powershell
.\.venv\Scripts\python.exe -X utf8 tools/run_tests.py
.\.venv\Scripts\python.exe -X utf8 -m pytest -q tests/test_import_boundaries.py
```

Bộ chạy chọn môi trường theo gói và báo `SKIP` nếu thiếu môi trường. Mặc định bỏ qua kiểm thử tích hợp. Sau khi sửa `skills/` hoặc `commands/`, chạy `.\.venv\Scripts\python.exe tools/sync_skills.py` để cập nhật các bản sao.

</details>

Các tệp nguồn, giọng và bản xuất của từng dự án có thể chỉ có trên máy tác giả. Xem [quy tắc loại trừ](.gitignore) và kiểm tra quyền sử dụng giọng, hình ảnh, nhạc trước khi đăng.
