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

## 6. Đợt B (chạy song song, 21/12/2026)

Gốc: đầu nhánh `feat/vivoice-studio-v2` sau commit "khung đợt B". Luật mục 2 vẫn áp dụng, thêm:

- **Khung dùng chung đã có, chỉ thêm vào, không viết lại:**
  - Loại việc: `voice_studio/runtime/kinds.py`. Mỗi loại việc mới là một tệp `runtime/kind_<tên>.py` gọi `register(JobKind(...))`, cộng một dòng trong `KIND_MODULES`. Mẫu: `kind_speak.py`. Việc chỉ dùng CPU đặt `needs_gpu=False`. Hủy ở biên tự nhiên (câu, mốc, tệp) bằng `check_cancelled(ctx.cancelled)`.
  - Router: mỗi luồng tạo `voice_studio/routers/<tên>.py` có `router = APIRouter(...)`, cộng một dòng trong `ROUTER_MODULES`.
  - Trang: mỗi luồng sở hữu tệp `voice_studio/web/src/pages/<Trang>.tsx` của mình. Khi trang chạy trọn vẹn, luồng tự đổi `enabled: true` của dòng mình trong `web/src/nav.tsx`. Trạng thái chung lấy qua `useApp()` (`jobs`, `light`); điều hướng dùng `go(page, params)` và `useRoute()` trong `web/src/app.tsx`. Danh sách giọng lấy từ cache react-query khóa `['voices']`. Hàm gọi API riêng của luồng để trong `web/src/api/<tên>.ts`.
  - Trình phát chung: `usePlayback`/`Listen` trong `Player.tsx`. Được thêm giá trị `source` mới (ví dụ `'Bản ghép'`, `'Video'`), không dựng trình phát thứ hai.
- **Không commit `voice_studio/web/dist`.** Trước khi commit chạy `git checkout -- voice_studio/web/dist`. Người tích hợp build lại sau khi gộp.
- Test e2e Playwright: đặt `PW_EXECUTABLE=C:/Users/ADMIN/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe`, chạy `--workers=1`. Mỗi luồng có trang phải thêm ít nhất một ca e2e cho trang của mình, dùng fixture giả lập API.
- Khi ghi dữ liệu người dùng (ghim, quyết định nghe, từ điển, trạng thái giọng): ghi vào `<VOICE_STUDIO_ROOT>/state/` hoặc thư mục hồ sơ, theo kiểu ghi nguyên tử (tệp tạm rồi `os.replace`, hoặc giao dịch SQLite), kèm cách xuất/sao lưu. Chỉ mục dựng lại được (`library.sqlite3`) phải tách khỏi dữ liệu người dùng tạo.

### Luồng việc

| Luồng | Nội dung (theo kế hoạch gốc) | Tệp sở hữu chính |
|---|---|---|
| **B1 · Phiên bản & ghim** (đợt 2 gốc) | Lưu theo lần chạy: chạy lại `project`/`dub` không xóa `takes/`, không ghi đè manifest cũ. `manifest.json` cấp trên vẫn là bản đang dùng, để công cụ cũ đọc được. Kho lựa chọn bền tách riêng yêu thích, ghim cho câu và duyệt giọng. Mỗi lựa chọn lưu bản gốc, bản đã xử lý, lý do, phiên bản lời. Hoàn tác và khôi phục không gọi TTS. `prune_takes_cache` và mọi đường dọn dẹp bỏ qua bản đang được ghim hoặc được tham chiếu. Cache từng bản ngay khi sinh xong, để hủy giữa chừng không mất phần GPU đã làm. Hàm `line_id` ổn định trong `ids.py`: không đổi khi chèn câu phía trước | `voice_studio/selections/*` (mới), `routers/pins.py`, phần lưu takes/manifest trong `pipeline.py` + `dubbing.py`, `ids.py` (thêm hàm) |
| **B2 · So A/B** (đợt 2.1) | Mở từ ô soạn và từ lịch sử (chọn 2 bản). So hai giọng cùng lời, hoặc hai bản của cùng giọng. Ưu tiên phát tệp đã có; thiếu bản nào thì tạo qua `/v1/jobs` sau khi người dùng xác nhận. Tùy chọn ẩn tên, ánh xạ A/B giữ nguyên khi bật tên lại. Cân độ lớn khi nghe bằng LUFS đo ở server, không đổi tốc độ. Lưu kết quả chọn (bản thắng, lý do). Khi có phạm vi câu thì "chọn bản này" gọi ghim của B1 | `routers/compare.py`, `voice_studio/loudness.py`, `web/src/pages/Compare.tsx`, nút mở trong `Composer.tsx`/`History.tsx` (sửa tối thiểu) |
| **B3 · Kho giọng** (1C) | Trang danh sách + khung chi tiết giọng: mẫu gốc, mẫu đối chứng, các sắc thái, quyết định nghe (dùng lại `bank.py`/`/bank/{id}/verdict`), từ hay sai (từ QA các lần chạy), dự án đang dùng giọng. Đổi trạng thái giọng và quyền sử dụng, chỉ khi người dùng bấm và có xác nhận. Lưu giọng mới: tải mẫu + lời, xem trước, chạy enroll bằng loại việc `enroll` (GPU, có tiến độ, hủy được). Phân biệt thêm giọng mới với dùng mẫu tạm | `routers/voices.py`, `runtime/kind_enroll.py`, `web/src/pages/VoiceBank.tsx`; `enroll.py` chỉ thêm điểm hủy/tiến độ |
| **B4 · Phát âm & chuẩn hóa** (1C + đợt 4.4) | Từ điển theo phạm vi (chung / dự án / giọng), ngôn ngữ và ngữ cảnh (biểu thức hoặc cờ "trong công thức"). Sửa ngay trên UI, xem trước qua `/v1/text/preview` kèm quy tắc đã áp. Bảng chuẩn hóa lời máy chép tách riêng. Sửa chuẩn hóa: `S = a x b` → "a nhân bê" trong công thức, `x + 2` vẫn đọc "ích". Khi đổi từ điển: so lời chuẩn hóa trước/sau, liệt kê câu bị ảnh hưởng trong một dự án (không chạy TTS) | `voice_studio/lexicon.py` (mới), `normalizer.py`, `routers/lexicon.py`, `web/src/pages/Lexicon.tsx` |
| **B5 · Công cụ & Mô hình** (1C + mục 4 "Mô hình") | Trang Công cụ: đóng gói dữ liệu LoRA (`prepare-lora`, `collect-lora`, `pool-speakers`), `clone-check`, chạy thành loại việc có tiến độ và hủy. Trang Mô hình: phân biệt có cấu hình, thấy tệp, nạp được (kiểm nhẹ, không nạp model khi chỉ mở trang), ngôn ngữ, hỗ trợ chỉ dẫn, đủ VRAM/RAM, điều kiện dùng giọng | `routers/tools.py`, `routers/models.py`, `runtime/kind_lora.py`, `web/src/pages/Tools.tsx`, `web/src/pages/Models.tsx` |
| **B6 · Dự án & timeline** (đợt 3) | Mở dự án gen-video (`projects/<slug>/project.json`) từ danh sách và từ Studio Hub. Cột trái là cảnh, giữa là lời (cùng video nếu có), phải là thông tin câu, dưới là timeline. Phân biệt văn bản hiển thị, lời đọc và lời máy chép. Sửa lời thì hiện kế hoạch: câu cần sinh, câu chỉ căn lại hoặc trộn lại, kèm lý do. Chỉ sinh lại câu có lời đổi (loại việc `project`); bản ghim khác giữ nguyên. Chế độ khóa theo hình: không đổi mốc cảnh sau, sai lệch ≤ 1 khung hình. Kết quả mới chỉ thay bản đang dùng sau khi kiểm đủ tệp | `routers/projects.py`, `runtime/kind_project.py`, `voice_studio/project_plan.py`, `web/src/pages/Projects.tsx` |
| **B7 · Lồng tiếng trong UI** (đợt 4) | Nhận video, SRT hoặc bảng mốc. Báo trùng, chồng, vượt cuối phim, câu không vừa, câu dùng lại được (dùng `audit_cues` của W4). Xác nhận danh sách thay đổi rồi chạy loại việc `dub`. Báo cáo từng mốc; bấm cảnh báo thì phát đúng vị trí trên giọng riêng và phim. Người dựng chọn "đọc đúng / máy chép sai / cần tạo lại / sửa lời", lưu bền. Kiểm bản ghép theo đúng mốc đã xuất; đối chiếu được tệp `kiem-tra-71-canh.csv`. Câu tràn không bao giờ hiện là đạt | `routers/dub.py`, `runtime/kind_dub.py`, phần báo cáo trong `dubbing.py`, `web/src/pages/Dub.tsx` |
| **B8 · Mặc định UI, Hub, điều phối GPU, hàng đợi bền** (mục 5 gốc + đợt 5) | Một dịch vụ: `serve` (8010) và `studio` dùng chung app/hàng việc/khóa. Script ngoài (ví dụ `projects/english9-motion/build_mai_voice.py`) có helper lấy khóa, có tài liệu. Khóa GPU theo máy, không phụ thuộc `VOICE_STUDIO_ROOT`. Cờ `VIVOICE_UI=next\|gradio` quyết định 7865 mở UI nào; nút Studio Hub, `run_studio_ui.bat`, `vs.ps1` mở UI mới; quay về Gradio ngay được. Hàng đợi bền: ưu tiên, tạm dừng/tiếp tục ở biên câu, khôi phục sau lỗi, kiểm RAM trống ≥ 8 GiB và VRAM thực trước việc nặng. Trang Cài đặt | `runtime/jobs.py`, `runtime/gpu_lock.py`, `cli.py` (serve/studio/ui), `studio_hub/*` (phần mở ViVoice), `run_studio_ui.bat`, `vs.ps1`, `routers/settings.py`, `web/src/pages/Settings.tsx` |
| **B9 · Hậu kỳ & sắc thái** (đợt 5) | Chuỗi hiệu ứng lưu riêng theo kiểu Voicebox: mỗi preset tạo biến thể từ bản gốc, không sửa bản gốc; đổi preset không sinh lại lời; bật/tắt để so cùng độ lớn. Kiểm âm thừa, khoảng lặng, chạm đỉnh, mức nhạc dưới giọng. Sắc thái theo mẫu: đo giọng nguồn của người nói (cao độ, năng lượng, tốc độ); với từng câu đề xuất nhấn, chậm hoặc dịu so với giọng thường của họ; chọn sắc thái từ prompt bank; nghe A/B và hoàn tác; không ép đường cao độ làm sai dấu | `voice_studio/effects/*` (mới), `voice_studio/prosody_mirror.py`, `routers/effects.py`, `runtime/kind_effects.py`, `web/src/pages/Effects.tsx`; `mastering.py` chỉ thêm |

### Hợp đồng chung đợt B (B1 cung cấp; B2, B6, B7, B9 dùng)

- `Take = {take_id, run_id, history_id|null, scope: {project_id, scene_id, line_id}|null, text, text_hash, voice_id, engine, assets: {wav, mp3}, duration_sec, qa: {needs_review, mismatches, audio_flags}|null, parent_take_id|null, effect_chain_id|null, created_at}`. `take_id` = `"t_" + sha1(<đường WAV tương đối gốc dữ liệu>)[:16]`, sinh bằng `ids.py`.
- `GET /v1/takes?project_id=&scene_id=&line_id=&history_id=` → `{takes: [Take]}`
- `Pin = {scope, take_id, text_hash, stale: bool, reason|null, pinned_at, previous: [take_id]}`. `stale = true` khi lời hiện tại của câu khác `text_hash`; ghép xuất không âm thầm dùng bản ghim cũ.
- `PUT /v1/pins` `{project_id, scene_id, line_id, take_id, reason?}` → Pin · `GET /v1/pins?project_id=` → `{pins: [Pin]}` · `POST /v1/pins/undo` `{project_id, scene_id, line_id}` → Pin|null (không TTS) · `DELETE /v1/pins?project_id=&scene_id=&line_id=`
- `PUT|DELETE /v1/favorites/{history_id}` · `GET /v1/favorites` → `{history_ids: [str]}`. Yêu thích khác ghim; duyệt giọng vẫn là verdict của kho giọng.
- Loại việc mới: `enroll` (B3), `lora_prep` (B5), `project` (B6), `dub` (B7), `effects` (B9). Mỗi loại trả `result` có `history_id` khi tạo ra bản nghe được.

### B1 · Mã câu, lần dựng và sao lưu lựa chọn

- `ids.take_id(wav, root)` dùng 16 ký tự hex đầu của SHA-1 trên đường WAV tương đối dạng POSIX, không phân biệt hoa thường, thêm tiền tố `t_`. `ids.text_hash` dùng SHA-256 của nguyên văn UTF-8.
- Khi gặp câu mới, `ids.line_id(project, scene, text, occurrence)` băm mảng JSON gồm dự án, cảnh, lời ban đầu và số lần lời đó đã xuất hiện trong cảnh (từ 0). Mã có tiền tố `l_` và 16 ký tự hex. Khi sửa, `ids.reconcile_lines` đối chiếu trong cùng cảnh, khớp các câu nguyên văn trước, rồi ghép lần lượt những câu thay thế giữa các đoạn khớp. Giữ mã cũ cho câu thay lời để báo `stale`, cấp mã chưa dùng cho câu chèn. Các câu giống hệt nhau phân biệt theo thứ tự xuất hiện. Dùng ID cảnh cố định khi sắp xếp lại cảnh.
- Lần dựng dự án và dub lưu ở `runs/<run_id>/`. Bản dub tràn khi đã có bản duyệt lưu riêng ở `draft-*/`. Thư viện lấy từng manifest của lần dựng, bỏ qua bản sao hiện hành ở cấp trên. MP4 và SRT theo đường dẫn yêu cầu là bản xuất tương thích. Tệp trong thư mục lần dựng giữ nguyên khi xuất lại.
- `python -m voice_studio selections export lua-chon.json` sao lưu lựa chọn, lịch sử hoàn tác, danh mục bản đọc và yêu thích từ `state/selections.sqlite3`. Sao lưu cả thư mục âm thanh riêng, giữ đường dẫn tương đối. `python -m voice_studio selections import lua-chon.json` thay toàn bộ dữ liệu lựa chọn trong một giao dịch. Lệnh này không sao lưu WAV hay quyết định duyệt giọng của kho.
- `python -m voice_studio cache` báo `kept_pinned` cho các bản giữ theo ghim và lịch sử hoàn tác, `kept_referenced` cho các bản đang dùng hoặc yêu thích. Kiểm số liệu trước khi thêm `--prune`.

### Nghiệm thu đợt B

- B1: ghim bản B, tạo thêm C và D, khởi động lại máy chủ rồi xuất: vẫn lấy B. Đổi lựa chọn ở một cảnh không đổi cảnh khác. Undo về bản trước không gọi engine (test có engine ném lỗi nếu bị gọi). Chạy lại `project` giữ nguyên `takes/` cũ. `prune_takes_cache` không xóa bản ghim. Hủy giữa câu thứ 3 thì 2 câu đầu đã nằm trong cache.
- B2: hai bản cùng độ lớn khi nghe (sai khác ≤ 0,5 LU sau cân); chế độ ẩn tên giữ ánh xạ; mở A/B từ hai bản cũ không gọi `/v1/jobs`.
- B3: 55 hồ sơ mở được khung chi tiết; `co-mai-lora-d` hiện mẫu của `co-mai` kèm ghi chú dùng chung; lưu giọng mới chạy qua `/v1/jobs` (giả lập trong test), hủy được; đổi trạng thái có xác nhận và đọc lại sau reload.
- B4: `S = a x b` đọc thành "… a nhân bê" (không còn "ích"); `x + 2` vẫn "ích cộng hai"; từ điển phạm vi dự án không ảnh hưởng dự án khác; đổi từ điển liệt kê đúng câu bị ảnh hưởng mà không chạy TTS.
- B5: mở trang Mô hình không nạp model (test chặn import torch nặng hoặc engine); trạng thái phân biệt đủ 6 mức; đóng gói LoRA chạy như việc, hủy được, báo đúng số phút giữ lại.
- B6: với dự án nhiều cảnh (fixture dựng từ cấu trúc `projects/empire-62-hinh-hoc`), sửa một câu thì kế hoạch chỉ có câu đó cần sinh; đổi chính tả phụ đề hiển thị không gọi TTS; khóa theo hình giữ mốc trong 1 khung hình.
- B7: câu tràn không bao giờ có nhãn đạt; bảng quyết định lưu bền qua reload; mở báo cáo không phát sinh TTS; phát đúng vị trí mốc.
- B8: `serve` và `studio` chạy cùng lúc không nạp model hai lần, việc của hai bên xếp chung một hàng (test giả lập); khóa GPU thấy nhau dù `VOICE_STUDIO_ROOT` khác nhau; `VIVOICE_UI=gradio` trả về Gradio như cũ; tạm dừng/tiếp tục ở biên câu; khởi động lại không chạy lại việc đã xong.
- B9: đổi preset không gọi engine; bản gốc giữ nguyên byte; so bật/tắt cùng độ lớn; đề xuất sắc thái không đổi lời và không đổi dấu thanh (kiểm bằng so chữ W5 trên bản giả lập).

**Thứ tự gộp dự kiến:** B1 → B4 → B3 → B5 → B8 → B9 → B2 → B6 → B7. Người tích hợp build lại `web/dist` sau mỗi lần gộp có frontend.
