# ViVoice Studio v2 · Kế hoạch triển khai song song

**21/12/2026 · Nhánh tích hợp `feat/vivoice-studio-v2`** (gốc: `codex/kho-giong-tieng-viet` @ `27593ad`, đã gồm mọi sửa đổi voice chưa commit của nhánh chính tại mốc `a2921ab`).

Tài liệu gốc: [kế hoạch UI](KE-HOACH-VIVOICE-UI-VOICEBOX.md) · [so sánh hai repo](SO-SANH-VOICEBOX-VOICESTUDIO.md) · [nghiên cứu nâng cấp](NGHIEN-CUU-NANG-CAP-VIVOICE-2026-12-20.md). Tài liệu này **thay thế phần thứ tự làm** của kế hoạch UI theo kết quả audit 20/12. Nội dung khác của ba tài liệu gốc vẫn có hiệu lực.

## 1. Điều chỉnh so với kế hoạch UI gốc (kết quả audit)

1. **Sửa lỗi dub cắt chữ trước tiên.** `dubbing.py` luôn trả `"status": "ok"` kể cả khi `clipped_cues` khác rỗng, và `cli.py` đọc `res.get("ok", True)` nên luôn thoát mã 0. Kế hoạch gốc để tới đợt 4.
2. **Một nguồn cấu hình giọng.** Gọi bằng biệt danh ("Hải Đăng") ra VieNeu + nghỉ 0,45, gọi bằng mã (`vieneu-hai-dang`) ra VoxCPM2 + nghỉ 1,0. Gradio cố định VoxCPM2/1,0. Thẻ `card.json` (55 thẻ trên D:) đã có `tuning` đúng, phải là nguồn chung cho CLI, API, Gradio, dub và UI mới.
3. **Gộp nhánh kho giọng làm nền** (đã làm: nhánh này dựng trên nó). UI mới dùng lại endpoint `/bank` và `voice_card`, không làm trang kho thứ hai.
4. **Hàng việc, hủy và khóa GPU giữa các tiến trình** phải có trước nút Tạo của UI. Pipeline chưa có điểm hủy, khóa GPU chỉ trong một tiến trình, Gradio tự nạp pipeline riêng.
5. **Không mất bản cũ** (đợt 2): chạy lại project xóa `takes/chunk_*.wav`, dub ghi đè `manifest.json`, `prune_takes_cache` xóa theo tuổi. Ghim bản cần lớp lưu riêng — xếp đợt 2.
6. **Mảng chất giọng chạy song song với UI**, không chờ UI: dự báo thời lượng + kế hoạch dub, bộ so chữ có ngữ cảnh, cờ âm lạ đầu câu.
7. Ước lượng 1A+1B thực tế 9–14 ngày công thay vì 4–7. Tiêu chí "giống ảnh Voicebox" đổi thành danh sách kiểm cụ thể (mục 5).
8. Thanh điều hướng phải có thêm **Phát âm** và **Công cụ**; lưu giọng mới, từ điển, đóng gói LoRA chuyển sang UI mới ở đợt 1C. Gradio giữ nguyên làm lối dự phòng tới khi đủ.

## 2. Luật chung cho mọi luồng việc

- Làm trong checkout riêng của luồng. Bắt đầu bằng `git merge --ff-only feat/vivoice-studio-v2`. Commit trên nhánh của luồng, **không push**, không sửa thư mục `C:\Users\ADMIN\Documents\ChatGPT\gen-video` (checkout chính của người dùng) hay nhánh khác.
- **Không chạy GPU, TTS, Whisper, tải model hay gọi dịch vụ trả phí.** Test dùng giả lập (monkeypatch engine/pipeline). Dữ liệu thật trên `D:\AI\VoiceStudio` chỉ được **đọc**; test ghi vào `tmp_path`.
- Test: `D:\AI\VoiceStudio\.venv\Scripts\python.exe -m pytest -q -m "not integration" voice_studio/tests -p no:cacheprovider --deselect voice_studio/tests/test_collector.py::test_empire_inventory_and_hardened_colab_notebook` (test bị bỏ cần thư mục `research/` không có trong git). Test vidgen: `C:\Users\ADMIN\Documents\ChatGPT\gen-video\.venv\Scripts\python.exe -m pytest -q -m "not integration" tests/test_tts.py`. Đặt `VOICE_STUDIO_ROOT=D:\AI\VoiceStudio`.
- Giới hạn tài nguyên: Vitest `--maxWorkers=1 --no-file-parallelism`, Playwright `--workers=1`. Không bắt đầu việc nặng khi RAM trống dưới 8 GB.
- Giữ tương thích: các endpoint, lệnh CLI và khóa JSON đang có vẫn chạy như cũ (chỉ thêm khóa). Gradio `ui` không đổi hành vi mặc định trừ phần cấu hình giọng (luồng W2).
- Chỉ sửa tệp thuộc luồng mình (bảng mục 3). Cần đổi tệp của luồng khác thì sửa tối thiểu, ghi rõ trong báo cáo.
- ID trả ra trình duyệt dùng `voice_studio/ids.py` (`history_id`, `asset_id`). Không bao giờ đưa đường dẫn Windows vào JSON gửi UI (trừ trường `debug_path` khi `?debug=1`).
- Lời giao diện, thông báo lỗi bằng tiếng Việt có dấu. Không báo thành công giả, không số liệu giả trong sản phẩm.

## 3. Luồng việc đợt A (chạy song song)

| Luồng | Nội dung | Tệp sở hữu chính |
|---|---|---|
| **W1 · Dub an toàn** | Trạng thái kết quả tách `run_status` / `review_required` / `export_ok`; `ok=false` khi cắt chữ; CLI thoát mã khác 0; giữ WAV tự nhiên của câu tràn; cờ nghe bắt buộc khi tempo > 1,12× | `dubbing.py` (đoạn ghép mốc và summary), nhánh `dub` của `cli.py`, test mới |
| **W2 · Một nguồn cấu hình** | `voice_studio/voice_config.py`: `resolve_voice()`; thẻ thắng biệt danh, mã = biệt danh; thay mọi chỗ dựng `SynthesisConfig` (CLI speak/project, server 2 endpoint, Gradio 2 tab, dub); `GET /v1/voices/{id}/config`, `POST /v1/text/preview` | `voice_config.py`, `vidgen/studio_voices.py`, đoạn dựng config ở `cli.py`/`server.py`/`ui.py`/`dubbing.py`/`vidgen/tts.py` |
| **W3 · Việc nền, hủy, khóa GPU** | `voice_studio/runtime/`: khóa GPU liên tiến trình, kho việc bền (SQLite), worker, router `/v1/jobs`; điểm hủy giữa các câu trong pipeline/dub; CLI nặng cũng lấy khóa | `runtime/*`, tham số `cancel_check` trong `pipeline.py`/`dubbing.py`, `_gpu_job` trong `server.py`, bọc khóa trong `cli.py` |
| **W4 · Dự báo & kế hoạch dub** | `duration_planner.py` hiệu chỉnh theo bài (âm tiết + ký tự), `dub --audit-only` trả kế hoạch từng câu: dùng lại / chấm lại / chỉ trộn / sinh mới / cần rút lời, kèm lý do, không chạy TTS | `duration_planner.py`, `audit_cues` và nhánh audit trong `dubbing.py` |
| **W5 · So chữ & cờ âm thanh** | Bộ so chữ có ngữ cảnh (x/nhân, sin/xin, bảo vệ số, toán tử, đơn vị), giữ bản chép thô; `audio_flags.py` cờ cụm âm rời đầu câu, im lặng lạ, chạm đỉnh — chỉ cờ, không cắt | `qa.py` (phần so chữ), `audio_flags.py`, test |
| **W6 · API thư viện** | `voice_studio/library/`: chỉ mục lịch sử dựng lại được từ manifest (chỉ đọc), router `/v1/library/*`, `/v1/history`, `/v1/assets/{id}` có Range; phục vụ UI build tại `/studio`; lệnh `voice_studio studio --port 7866` (một tiến trình: UI + API + pipeline) | `library/*`, dòng `include_router` + static mount trong `server.py`, lệnh mới trong `cli.py` |
| **W7 · Frontend 1A+1B** | `voice_studio/web/` React + TS + Vite + Tailwind theo UI Voicebox v0.7.3 (MIT, giữ NOTICE); lưới giọng, lịch sử, ô nhập nổi, trình phát; gọi đúng hợp đồng mục 4; commit `web/dist` để người dùng không cần npm | `voice_studio/web/**` |

**Đợt B** (sau khi gộp đợt A): ghim bản + lưu theo lần chạy + prune biết bản ghim (đợt 2 gốc), So A/B, 1C (lưu giọng, từ điển, LoRA trong UI mới), Studio Hub mở UI mới, cờ chuyển mặc định.

## 4. Hợp đồng API v1 cho UI mới

Mọi endpoint nằm trong app FastAPI của `voice_studio/server.py`, cùng nguồn với UI (`/studio`). JSON UTF-8. Lỗi: HTTP 4xx/5xx với `{"detail": "<tiếng Việt>"}`.

**Giọng** (W6 + W2)
- `GET /v1/library/voices?include_retired=false` → `{"voices": [Voice]}`
- `Voice = {voice_id, display_name, aliases: [str], accent, gender, status: "draft"|"tested"|"approved"|"retired", engine_default: "voxcpm2"|"vieneu", rights: {commercial_ok: bool, rights_confirmed: bool, license_warning: str|null}, samples: [Sample], search_key: str}` — `search_key` là tên + biệt danh bỏ dấu, chữ thường (đ→d).
- `Sample = {asset_id, kind: "prompt"|"reference"|"held_out", label, duration_sec|null}` — tra theo `profile.json`/thẻ, không suy từ tên tệp (`co-mai-lora-d` dùng mẫu của `co-mai`).
- `GET /v1/voices/{voice_id}/samples` → `{"samples": [Sample]}`
- `GET /v1/voices/{voice_id}/config` (W2) → `{voice_id, engine, pause_scale, style_preset, candidates_per_chunk, enable_asr_rerank, tempo, source: {<field>: "override"|"card"|"default"}}`
- `POST /v1/text/preview` (W2) `{voice, text}` → `{normalized: str, chunks: [{index, raw_text, normalized_text, lang: "vi"|"en"|"mixed"}]}` — chỉ CPU, không nạp model.

**Lịch sử** (W6)
- `GET /v1/history?voice_id=&project=&kind=&q=&cursor=&limit=50` → `{"items": [HistoryItem], "next_cursor": str|null, "total": int}` (mới nhất trước).
- `HistoryItem = {history_id, kind: "speak"|"project"|"dub"|"ab"|"other", created_at (ISO), voice_id|null, voice_name|null, engine|null, text: str|null, text_preview: str, duration_sec|null, status: "done"|"missing_files"|"partial"|"unreadable", needs_review_count: int|null, clipped_cue_count: int|null, assets: {wav, mp3, srt, review_html, mp4} (mỗi giá trị là asset_id|null), project_slug|null, job_label}`
- `GET /v1/history/{history_id}` → `HistoryItem` kèm `chunks` (nếu manifest có).
- `POST /v1/library/reindex` → `{indexed, skipped, errors: [str]}`. Chỉ mục nằm ở `<VOICE_STUDIO_ROOT>/state/library.sqlite3`, xóa đi dựng lại được.

**Tệp** (W6)
- `GET /v1/assets/{asset_id}` → nội dung tệp, hỗ trợ `Range` (206), `Content-Type` đúng (wav/mp3/srt/html/mp4). Chỉ phục vụ tệp đã có trong chỉ mục hoặc thuộc `voices/*` của hồ sơ; 404 nếu không.

**Việc** (W3)
- `POST /v1/jobs` `{client_request_id: str, kind: "speak", voice: str, text: str, overrides: {engine?, style_preset?, tempo?, pause_scale?, candidates_per_chunk?, enable_asr_rerank?, bilingual_mode?}}` → 202 `Job`. Gửi lại cùng `client_request_id` trả đúng việc cũ (không tạo việc thứ hai).
- `GET /v1/jobs?active=true` → `{"jobs": [Job]}` · `GET /v1/jobs/{job_id}` → `Job` · `POST /v1/jobs/{job_id}/cancel` → `Job`
- `Job = {job_id, client_request_id, kind, state: "queued"|"running"|"done"|"failed"|"cancelled"|"interrupted", stage: "waiting_gpu"|"generating"|"checking"|"assembling"|null, progress: {done: int, total: int|null}, queue_position: int|null, created_at, started_at|null, finished_at|null, error: str|null, request: {...}, resolved_config: {...}|null, result: {history_id, duration_sec, needs_review_count}|null}`
- Hủy có hiệu lực ở biên câu. Việc đang chạy khi tắt máy chủ → `interrupted` sau khi mở lại.
- `GET /v1/status` giữ khóa cũ, thêm `{gpu_holder: {pid, label, since}|null, queue_length}`.

## 5. Nghiệm thu đợt A

- W1: dub có câu tràn → `ok=false`, `export_ok=false`, CLI thoát mã 3; danh sách câu, số ms thiếu, đường WAV tự nhiên; câu tempo > 1,12× vào `listen_required_cues`. Không câu nào bị cắt mà vẫn `ok`.
- W2: `vieneu-hai-dang` và "Hải Đăng" ra cùng engine/nghỉ ở CLI, API, Gradio, dub; ghi đè tường minh vẫn thắng; test bảng cho 4 giọng có biệt danh + một giọng không thẻ.
- W3: hai tiến trình cùng xin GPU thì một chờ (test bằng 2 tiến trình con giả lập); gửi lặp không tạo việc 2; hủy việc A không ảnh hưởng việc B; khởi động lại → `interrupted`.
- W4: `dub --audit-only` không gọi engine (test có engine ném lỗi nếu bị gọi); mỗi câu có `plan` + `reason`; dự báo hiệu chỉnh khi có ≥ 5 WAV của bài, không có thì dùng mặc định và ghi `calibrated=false`.
- W5: bộ thử cố ý đổi nhân→chia, trừ→cộng, 14→40 luôn bị cờ nghiêm trọng; `B x H` trong công thức khớp "bê nhân hát"; `x + 2` vẫn đòi đọc "ích"; cờ đầu câu đúng trên tín hiệu tổng hợp.
- W6: 55 hồ sơ đều trả về, `co-mai-lora-d` có mẫu; 62 manifest cấp đầu được chỉ mục, manifest lỗi thành `unreadable` không làm hỏng danh sách; Range trả 206; đường `..` và asset lạ trả 404; không ghi gì vào `outputs/`.
- W7: `npm run build` sạch, `dist` commit; ở 1366×768 với ô nhập + trình phát mở vẫn tới hàng giọng cuối; tìm "hai dang" ra Hải Đăng; phát mẫu, phát bản cũ không gọi `/v1/jobs`; nút Tạo bị khóa kèm lý do khi API việc chưa sẵn; tải lại trang giữa chừng nối lại đúng việc qua `client_request_id` lưu ở `sessionStorage`.
