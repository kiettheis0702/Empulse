# gen-video — thiết kế (2026-09-07)

## Mục tiêu
Plugin/skill cho Claude Code: nhận ý tưởng, kịch bản hoặc link bài báo → trả về MP4 hoàn chỉnh
(voice tiếng Việt, phụ đề karaoke, motion graphics HTML, nhạc nền, SFX). Mô hình giống tramai.net:
Claude làm phần sáng tạo (kịch bản, chia cảnh, chọn layout, từ khóa ảnh), code Python làm phần
kỹ thuật một cách xác định (TTS, timing, render, mix). Chạy hoàn toàn local, miễn phí.

## Cách dùng
```
/gen-video --template news/light "ý tưởng hoặc kịch bản"
/gen-video --template tech/dark https://vnexpress.net/...
```
Claude viết `projects/<slug>/project.json` rồi chạy `python -m vidgen build projects/<slug>/project.json`.
Kết quả: `output/<slug>.mp4` + `output/<slug>.srt`.

## Kiến trúc
```
project.json ──> tts ──> timing ──> assets ──> compose ──> render ──> mix ──> output.mp4
                (edge-tts)          (pexels)   (HTML/cảnh)  (Playwright  (ffmpeg)
                                                              + ffmpeg)
```
Gói Python `vidgen/` (stdlib + edge-tts + playwright; ffmpeg là lệnh ngoài):
- `spec.py`      — nạp/validate project.json, điền mặc định, tạo slug.
- `tts.py`       — provider `edge` (vi-VN-HoaiMyNeural/NamMinhNeural), trả mp3 + timestamp từng từ.
                   Cache theo hash(text, voice, rate). Fallback chia từ theo độ dài ký tự nếu không có WordBoundary.
- `timing.py`    — độ dài cảnh = lead_in + voice + tail; cue phụ đề (chunk ≤ N ký tự theo timestamp từ).
- `assets.py`    — tải ảnh từ URL trong spec hoặc tìm Pexels (PEXELS_API_KEY); không có → template dùng nền fallback.
- `compose.py`   — ghép template + runtime + dữ liệu cảnh thành `work/<slug>/scenes/<id>.html`.
- `render.py`    — Playwright mở Chrome sẵn có (channel chrome → msedge → chromium), tua từng frame bằng
                   `window.__seek(t)`, chụp JPEG, pipe vào ffmpeg → `<id>.mp4` (video only). `--preview` render nhanh.
- `audio.py`     — nối voice theo timeline, nhạc nền loop + ducking (sidechaincompress), SFX whoosh sinh bằng ffmpeg.
- `subtitles.py` — xuất .srt từ cue.
- `cli.py`       — `build | tts | compose | render | mix | templates | setup | doctor`.

## Hợp đồng template (templates/<cat>/<name>/)
- `template.json`: name, description, kinds hỗ trợ, lead_in/tail, music mood mặc định, subtitle style.
- `template.html`: tài liệu HTML đầy đủ, CSS+JS tự dựng DOM từ `window.__PROJECT`, `window.__SCENE`,
  `window.__TIMING`. Mọi chuyển động dùng CSS animation (delay tính từ timing) hoặc GSAP → runtime tua được.
- Runtime dùng chung `templates/_shared/runtime.js`: `__seek(t)` (pause + set currentTime mọi animation,
  gsap, `<video>`), lớp phụ đề karaoke, helper `reveal(el, t0)`, `window.__ready` promise (fonts + ảnh).
- Chế độ `creative`: Claude tự viết `custom/<id>.html` theo hợp đồng trên, compose chỉ tiêm runtime + dữ liệu.

## Định dạng project.json
```json
{ "title": "...", "template": "news/light", "aspect": "9:16",
  "voice": {"provider": "edge", "name": "vi-VN-HoaiMyNeural", "rate": "+5%"},
  "music": {"file": "auto", "volume": 0.18}, "sfx": true,
  "brand": {"name": "Tên kênh", "handle": "@kenh"},
  "scenes": [
    {"id": "s1", "kind": "hook",   "narration": "...", "kicker": "BẢN TIN", "title": "...", "subtitle": "...",
     "image": {"query": "Da Nang skyline", "url": null, "credit": "VnExpress"}},
    {"id": "s2", "kind": "points", "narration": "...", "title": "...", "points": ["...", "..."]},
    {"id": "s3", "kind": "stat",   "narration": "...", "value": "300 m", "label": "...", "desc": "..."},
    {"id": "s4", "kind": "quote",  "narration": "...", "quote": "...", "author": "..."},
    {"id": "s5", "kind": "outro",  "narration": "...", "title": "...", "cta": "..."} ] }
```
Kinds v1: hook, points, stat, quote, image, outro. Mỗi cảnh có thể thêm `emphasis: ["từ khóa"]` để tô màu trong phụ đề.

## Template v1
`news/light`, `news/dark`, `tech/dark`, `cinematic/quote`, `creative`. Fonts vendored (Be Vietnam Pro,
Playfair Display, Inter) tải khi `vidgen setup`; fallback Segoe UI.

## Xử lý lỗi
- Không có ffmpeg/Chrome → `vidgen doctor` báo rõ. TTS lỗi mạng → retry 3 lần rồi báo cảnh nào lỗi.
- Pexels không có key/không kết quả → cảnh dùng nền fallback, ghi warning, không dừng build.
- Render từng cảnh độc lập, cache theo hash HTML để chạy lại chỉ render cảnh thay đổi.

## Kiểm thử
- Unit (pytest): spec validate/mặc định, timing/cue chunking, fallback chia từ, lệnh ffmpeg, srt.
- Integration (cần Chrome+ffmpeg): render cảnh 2 giây → mp4 đúng độ dài; build sample project end-to-end.

## Ngoài phạm vi v1
Whiteboard vẽ tay, nhân vật so sánh, bản đồ, video nền Pexels (chỉ ảnh), STT/Whisper, TTS trả phí (để hook provider).
