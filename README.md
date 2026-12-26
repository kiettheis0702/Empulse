<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/empulse-dark.svg">
    <img src="docs/readme/empulse-light.svg" width="257" alt="Empulse">
  </picture>
</h1>

<p align="center">
  <strong>Dựng phim theo nhịp lời kể tiếng&nbsp;Việt.</strong><br>
  Từ kịch bản đến MP4 kèm phụ đề&nbsp;SRT.
</p>

<p align="center">
  <a href="https://github.com/kiettheis0702/Empulse/actions/workflows/ci.yml"><img alt="Trạng thái kiểm thử" src="https://github.com/kiettheis0702/Empulse/actions/workflows/ci.yml/badge.svg?branch=master"></a>
  <a href="#dựng-thử-tia-nắng-cuối-cùng">Dựng&nbsp;thử</a> ·
  <a href="#studio-và-hậu-kỳ">Studio</a> ·
  <a href="README.en.md" lang="en">English</a>
</p>

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/demo.jpg">
  <img width="100%" src="docs/readme/demo.webp" alt="Ba trích đoạn không tiếng. Chú mèo trên bãi biển, hai người bạn bên bánh sinh nhật và ánh sáng tán xạ trong không khí.">
</picture>

<p align="center">
  <a href="projects/tia-nang-cuoi-v2/film.js#L158">Tia nắng cuối cùng</a> ·
  <a href="projects/nam-sau-gap-lai/README.md">Năm sau, vẫn quán này nhé?</a> ·
  <a href="projects/thu-bau-troi-xanh/film.js#L187">Vì sao bầu trời màu xanh?</a>
</p>

**Empulse** cho phép bạn viết kịch bản trong Studio, [gắn chuyển động vào từng từ](#từ-kịch-bản-đến-chuyển-động) hoặc [cắt một video đã quay](HUONG-DAN-SU-DUNG.md#cắt-và-dựng-clip). Chrome hoặc Edge vẽ từng khung hình. FFmpeg ghép âm thanh trên máy.

## Dựng thử Tia nắng cuối cùng

Nếu Mặt Trời vừa tắt, sao chú mèo vẫn còn bóng trên cát? Sau khi cài đặt, bạn có thể **dựng phim bên trái ngoại tuyến** với nhạc và chữ trên hình. Giọng đọc là bước tùy chọn.

**Trên Windows**, cài Git, Python 3.10+, Chrome hoặc Edge và thêm `ffmpeg` cùng `ffprobe` vào `PATH`. Mở PowerShell ở thư mục muốn lưu dự án.

**1. Tải bản gọn.** Nếu đã có repo, mở thư mục gốc và chuyển sang bước 2.

```powershell
git clone --depth 1 --filter=blob:none --sparse https://github.com/kiettheis0702/Empulse.git
cd Empulse
git sparse-checkout set vidgen media_common voicecard templates assets/music docs/readme `
  projects/tia-nang-cuoi-v2 projects/thu-bau-troi-xanh projects/nam-sau-gap-lai
```

**2. Cài bộ dựng và chạy phim mẫu.**

```powershell
python -m venv .venv
$py = ".\.venv\Scripts\python.exe"
& $py -m pip install -r requirements.txt
& $py -X utf8 -m vidgen doctor
& $py -X utf8 projects/tia-nang-cuoi-v2/demo.py
```

Mở **`output/tia-nang-cuoi-v2.music.preview.mp4`**. Bản thử dài khoảng 46 giây, 540 × 960, 12 fps. Ở giây thứ 12, máy quay rời bãi biển để đi theo tia sáng cuối cùng. Xem [cách chuyển cảnh](projects/tia-nang-cuoi-v2/film.js#L617-L631) và [cách tạo nhạc](projects/tia-nang-cuoi-v2/score.py).

<details>
<summary>Thêm giọng đọc và xuất phụ đề</summary>

Trong cùng cửa sổ PowerShell, xem kế hoạch cho [9 cảnh](projects/tia-nang-cuoi-v2/project.json). Lệnh `plan` chạy ngoại tuyến.

```powershell
$film = "projects/tia-nang-cuoi-v2/project.json"
& $py -X utf8 -m vidgen plan $film
```

Mẫu này dùng Edge TTS. Khi chưa có bản thu trong bộ nhớ đệm, `build` gửi lời kể tới dịch vụ qua mạng. Kiểm tra nhà cung cấp và chi phí của từng dự án trước khi dựng, kể cả khi dùng `--preview`.

```powershell
& $py -X utf8 -m vidgen build $film --preview
& $py -X utf8 -m vidgen qa $film --widths 320,360,736
```

Mở `output/tia-nang-cuoi-v2.preview.mp4`. Phim này [đặt chữ theo giây](projects/tia-nang-cuoi-v2/film.js#L606), nên hãy kiểm tra lại mốc nếu đổi giọng. Bỏ `--preview` để dựng bản 1080 × 1920, 60 fps. Hai lần dựng có giọng dùng chung `output/tia-nang-cuoi-v2.srt`. Sao chép phụ đề trước khi dựng lại nếu bạn đã sửa tay.

</details>

<details>
<summary>Nếu chưa xuất được video</summary>

- `doctor` báo `[!!]` bên cạnh FFmpeg hoặc trình duyệt thì cài thành phần còn thiếu và mở lại PowerShell. Các khóa dịch vụ có dấu `[--]` là tùy chọn.
- Nếu mở PowerShell mới, đặt lại `$py = ".\.venv\Scripts\python.exe"` ở thư mục gốc.
- Chạy `demo.py` trước khi thêm giọng. Lệnh này tạo tệp nhạc `tide.wav` nếu chưa có.

</details>

## Từ kịch bản đến chuyển động

Bạn chia lời đọc thành cảnh trong `project.json` và viết chuyển động trong `film.js`. Ở [phim về bầu trời](projects/thu-bau-troi-xanh/project.json), dòng chữ “Xanh: toả khắp” hiện trước từ “tán” nửa giây. [Mã của cảnh này](projects/thu-bau-troi-xanh/film.js#L187) tính thời điểm hiện chữ bằng biểu thức sau.

```js
F.cueT('tanxa', 'tán', 4) - 0.5
```

Nếu đổi tốc độ đọc, chữ sẽ theo mốc từ mới. Khi thiếu mốc, [`cueT`](templates/_shared/bespoke-engine.js#L60-L77) dùng giây thứ 4 của cảnh. Giọng trong phim bầu trời nằm ngoài bộ cài. Hãy chọn giọng có sẵn trên máy nếu dựng lại.

[Tạo phim mới](HUONG-DAN-SU-DUNG.md#thiết-kế-một-phim-mới) · [Cấu trúc kịch bản](skills/gen-video/references/project-schema.md) · [Điều khiển chuyển động](skills/gen-video/references/bespoke-director-guide.md) · [Danh mục mẫu](docs/TEMPLATES.md)

## Studio và hậu kỳ

Nếu đã tải bản gọn ở trên, chạy `git sparse-checkout disable` trước để lấy các công cụ còn lại.

| Bạn muốn | Bắt đầu ở đâu |
| --- | --- |
| Viết và sửa kịch bản qua trò chuyện | [Cài ViVoice](setup/README.md), chạy [run_studio.bat](run_studio.bat) rồi mở [Studio](http://127.0.0.1:8010/studio/). Chọn Codex, Claude Code hoặc Antigravity đã đăng nhập. |
| Nghe và sửa từng câu | [ViVoice Studio](docs/VOICE-STUDIO-HUONG-DAN.md) hỗ trợ kiểm tra thuật ngữ và [lồng tiếng theo mốc](HUONG-DAN-SU-DUNG.md#lồng-tiếng-theo-mốc). |
| Dựng từ clip thô | [Edit Studio](HUONG-DAN-SU-DUNG.md#cắt-và-dựng-clip) cắt khoảng lặng, tạo phụ đề và [xuất sang CapCut, Premiere hoặc DaVinci Resolve](HUONG-DAN-SU-DUNG.md#chuyển-sang-phần-mềm-dựng). |
| Tìm lại một bản xuất | Chạy [Kho video.cmd](Kho%20video.cmd) trên máy để [tìm phim và các phiên bản](HUONG-DAN-SU-DUNG.md#tìm-lại-video-đã-dựng). |

Kiểm tra quyền sử dụng giọng, nhạc và hình ảnh trước khi đăng. Một số dự án cần [tư liệu riêng ngoài Git](.gitignore).

[Tất cả tài liệu](docs/README.md) · [Cẩm nang](HUONG-DAN-SU-DUNG.md) · [Kiến trúc](docs/KIEN-TRUC-GOI.md) · [Giao diện](web/README.md) · [Đóng góp](CONTRIBUTING.md)
