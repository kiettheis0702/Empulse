# Báo Cáo Kỹ Thuật & Nhật Ký Hậu Kiểm Toán: Nâng Cấp Hệ Thống Voice 2026 (`ViVoice Studio v2.6` + `vidgen`)

- **Ngày cập nhật:** 18/11/2026 (bản chỉnh lý sau phản biện [`docs/DANH-GIA-NANG-CAP-VOICE-STUDIO-2026.md`](DANH-GIA-NANG-CAP-VOICE-STUDIO-2026.md) và [`docs/PHAN-BIEN-CLONE-VA-TRAIN-VOICE-2-HUONG.md`](PHAN-BIEN-CLONE-VA-TRAIN-VOICE-2-HUONG.md))
- **Dự án:** `gen-video` (`voice_studio/` + `vidgen/`)
- **Trạng thái hiện tại:** **Code xong, test xanh (`53/53` tại `voice_studio/tests` + `194/194` tại bộ test repo `-m "not integration"` lúc `18:20` ngày `18/11/2026`); chờ người nghe duyệt mù theo tiêu chí đóng băng.**
- **Quy ước báo cáo:** Mọi số đo tự động (`Whisper`, `ECAPA-TDNN`, `MMS_FA`, `LUFS`) chỉ dùng để lọc lỗi kỹ thuật; cột **Người nghe** giữ trạng thái **Chờ duyệt** cho tới khi người thật nghe đối chứng và xác nhận.

---

## 1. Bảng Tác Dụng Thực Tế & Trạng Thái Sau Khi Xử Lý Toàn Bộ P0 / P1 / P2

| STT | Hạng mục | Giải quyết lỗi thực tế nào khi làm video? | Các bản sửa sau kiểm toán (`DANH-GIA-NANG-CAP-VOICE-STUDIO-2026.md`) | File mã nguồn & Test chấp nhận |
|---:|---|---|---|---|
| **1** | **Căn mốc từ `MMS_FA` CTC Viterbi (độ phân giải khung `20 ms`) + Bung số liệu** | Giảm trôi mốc phụ đề/đồ họa khi gặp số liệu & đơn vị (`343 m/s`, `20°C`, `THPT`) so với cách ước lượng khoảng lặng hoặc khớp chữ thô. | - Ghi nhận trung thực bộ căn mốc thực tế đã chạy trên từng câu vào `manifest.json` (`qa_summary.aligner = {"mms_fa": n, "whisper": m, "interpolated": k}` và `chunks[].aligner`).<br>- Log chỉ in tên bộ căn mốc thực sự đã chạy; tài liệu ghi đúng bản chất **"độ phân giải khung 20 ms"**. | `voice_studio/align.py`, `voice_studio/pipeline.py` · Test: `test_aligner_fallback_records_actual_method_in_manifest_without_fake_mms_log` |
| **2** | **Thẻ Đạo Diễn Inline (`[hào hứng]`, `[nói nhỏ]`, `[nhấn mạnh]`, `[trầm lắng]`, `[nhanh]`, `[chậm]`, `[nghỉ Xs]`) + San đều âm lượng câu (`±0.35 dB`)** | Điều chỉnh tham số diễn xuất từng câu (`CFG + tốc độ + âm lượng cục bộ + chọn ngăn câu mẫu`) và san đều âm lượng Voiced RMS giữa các câu. | - Thêm `SpeechChunk.cfg_max`: khóa cứng trần `CFG <= 1.90` ở `[nhấn mạnh]` và `<= 1.62` ở `[nói nhỏ]` xuyên suốt **cả 4 lượt retry** trong `_synth_take`.<br>- **WSOLA 1 lượt duy nhất:** gộp hệ số `preset × director × duration_fit` rồi mới gọi `_apply_pitch_preserving_tempo` tối đa **1 lần/câu** (giữ trần `<= 1.12x` cho câu `[nhanh]`, `<= 1.18x` cho câu thường).<br>- Đổi tên chính thành `[nói nhỏ]` (giữ `[thầm thì]` làm alias tương thích). | `voice_studio/chunker.py`, `voice_studio/mastering.py`, `voice_studio/pipeline.py` · Test: `test_cfg_max_enforced_across_retries_and_single_pass_atempo` |
| **3** | **Hội thoại nhiều người (`[Minh:id]:` / `[Lan:id]:`) + Gối lời `[chồng lời]`** | Xuất hội thoại 2–3 nhân vật trong 1 lượt nạp GPU, chấm `ECAPA` riêng từng vai, gom cảnh báo bản quyền mọi giọng phụ và xuất `.srt` phân vai. | - **LoRA động theo từng người nói (`VoxCPM2StudioEngine.use_lora`):** tự bật/đổi Speaker LoRA cho giọng có LoRA và `set_lora_enabled(False)` cho giọng phụ không dùng LoRA.<br>- **Chặn nhầm thẻ đạo diễn có dấu `:`:** viết `[hào hứng]: ...` giữ nguyên làm thẻ đạo diễn (`voice_id = None`) kèm cảnh báo.<br>- **Chồng lời mượt:** crossfade tuyến tính (`1.0 → 0.85` + fade-in), bỏ ép đỉnh cục bộ gây hụt âm lượng vùng chồng. | `voice_studio/engines/voxcpm_engine.py`, `voice_studio/chunker.py`, `voice_studio/mastering.py` · Test: `test_per_speaker_lora_toggling_and_reserved_director_colon_guard` |
| **4** | **Khóa thời lượng khớp cảnh (`--target-duration` & `scenes[].target_duration`)** | Co giãn nhịp nghỉ đàn hồi + WSOLA giữ nguyên tông giọng để khớp độ dài cảnh hình đã dựng sẵn. | - Ghi đầy đủ `duration_fit = {"target", "natural", "achieved", "tempo_applied", "status": "ok" \| "overflow" \| "underflow"}` vào `manifest.json` (cả bài & từng cảnh), không cắt cụt lời khi `overflow`, thêm cờ `--strict-duration`.<br>- **Đã nối thẳng vào `vidgen build`:** `vidgen/spec.py` nhận `scenes[].voice` & `scenes[].target_duration`, `vidgen/tts.py` (`synthesize_studio_scenes`) và `vidgen/build.py` khóa đúng thời lượng từng cảnh trên timeline. | `voice_studio/mastering.py`, `voice_studio/pipeline.py`, `vidgen/spec.py`, `vidgen/tts.py`, `vidgen/build.py` · Test: `test_duration_fit_reports_overflow_and_strict_duration_raises`, `test_vidgen_prepare_respects_per_scene_target_duration_with_studio_server` |
| **5** | **Tab 5 — Từ Điển Phát Âm Kênh (`custom_lexicon.json` Hot-Reload)** | Quản lý cách đọc tên riêng/thuật ngữ trên Web UI, áp dụng tức thì theo `mtime_ns` mà không cần khởi động lại. | - Thay bằng `lambda _m, v=expanded: v` trong `re.sub` để giá trị chứa `\` hoặc `\1` không gây lỗi regex.<br>- Hỗ trợ cờ `ignore_case: true` trên từng mục từ điển và biến môi trường `VOICE_STUDIO_LEXICON` chọn từ điển riêng theo kênh. | `voice_studio/normalizer.py`, `voice_studio/ui.py` · Test: `test_custom_lexicon_backslash_safety_and_ignore_case` |
| **6a** | **Trộn nhạc nền `3-Band Linkwitz-Riley Spectral Ducking`** | Chỉ nén sidechain dải thoại `220–5200 Hz` của nhạc nền, giữ nguyên bass `< 220 Hz` và treble `> 5200 Hz`. | Giữ nguyên theo đánh giá đạt; chờ người nghe kiểm thêm trên loa điện thoại thực tế. | `vidgen/audio.py` · Test: `test_spectral_ducking_attenuates_vocal_midband_without_bass_pumping` |
| **6b** | **Bỏ nén kép cho `voice_studio:*` (`P0` đã sửa)** | Tránh chạy lặp chuỗi EQ + compressor + `loudnorm` lần 2 trong `vidgen` trên file voice đã master 48 kHz sẵn từ `VoiceStudio`. | - Đổi `DEFAULT_VOICE["master"]` trong `vidgen/spec.py` từ `True` sang `"auto"`.<br>- Tách hàm `audio.should_master_voice(voice_cfg, voice_results)` gọi từ `vidgen/build.py` và cập nhật `docs/VOICE-PIPELINE-HIEN-TAI.md`. | `vidgen/spec.py`, `vidgen/audio.py`, `vidgen/build.py` · Test: `test_should_master_voice_skips_double_mastering_for_voice_studio` |

---

## 2. Trạng Thái 5 Bản Vá & 5 Hạng Mục P0 Nhánh LoRA / Collector

### 2.1. Nhóm 5 Bản Vá Nền Tảng
1. **Watermark 48 kHz `resemble-perth` (`vieneu_engine.py`, `cli.py`):** Đã xuất khóa phiên bản toàn bộ `160` gói trong `D:\AI\VoiceStudio\.venv` ra [`voice_studio/requirements-lock.txt`](../voice_studio/requirements-lock.txt); lệnh `doctor` trả mã lỗi `1` và `"status": "degraded"` nếu mất `resemble-perth`.
2. **Cảnh báo bản quyền nguồn giọng (`rights.py`):** Đạt — bao phủ sample đi kèm VieNeu (`CC BY-NC 4.0`), Vbee demo, kho HF và gom cảnh báo của mọi giọng phụ trong hội thoại.
3. **Chấm QA từ Tiếng Anh nghiêm ngặt (`qa.py`, Mục `4.1`):**
   - Đã bỏ khớp khoảng cách lỏng làm lọt phụ âm thừa (`to → tool`, `forward → forwards` nay bị phạt đủ `1.0` lỗi âm tiết).
   - Đếm riêng `CandidateTake.en_near_miss` cho biến thể nguyên âm cùng khung phụ âm (`phrasal` ↔ `freso`/`fraser`/`phresal`): `take_needs_retry` trả `True` khi `en_near_miss > 0` để kích hoạt sinh lại tìm bản đọc chuẩn, và `rank_key` ưu tiên bản có `en_near_miss == 0` lên trên hết (`test_english_near_miss_triggers_retry_prefers_exact_and_rejects_added_consonants`).
4. **Chống nhân đôi `reference_48k.wav` cho file ngắn (`enroll.py`):** Đạt (`empire-nam` = `12.928s / 12.928s`).
5. **Đồng bộ `speed`/`tempo` & `preset` trên API/CLI (`server.py`, `cli.py`):** Đạt (`test_openai_speech_endpoint_forwards_speed_and_preset_and_cli_project_forwards_preset`).

### 2.2. Nhóm 5 Lỗi `P0` Của Bản Phản Biện Trước (`PHAN-BIEN-CLONE-VA-TRAIN-VOICE-2-HUONG.md`)
Toàn bộ 5 mục đã được xử lý và phủ test trong `voice_studio/lora_gate.py`, `collector.py`, `lora_prep.py`, `enroll.py`, `colab/VoxCPM2_VN_LoRA_Studio.ipynb` và `voice_studio/tests/test_collector.py`:
1. **Cổng kiểm cứng LoRA (`lora_gate.py` + `VoxCPM2_VN_LoRA_Studio.ipynb`):** So khớp cụm từ Tiếng Anh chính xác + danh sách cụm biến dạng cấm (`fraser`, `freser`, `forward tool`), chấm `syllable_errors` & CER chuẩn hóa trên nhiều seed; **rớt cổng thì không xuất trọng số LoRA**, và `pipeline._auto_discover_lora` / `_resolve_approved_warm_start` chỉ nạp thư mục có `is_lora_dir_approved() == True` (kèm kiểm khớp `weights_sha256`).
2. **Số bước train theo số vòng mục tiêu (`15 epochs`, tách bạch `val` khỏi `ref_pool`):** Công thức tính steps theo `epochs × N / eff_batch`, không rò rỉ câu `val` vào `ref_pool` của `train.jsonl`.
3. **Bảo vệ an toàn `--out-dir`:** Từ chối `rmtree` các thư mục ngoài `LORAS_DIR` nếu không có dấu hiệu `dataset_info.json` do chính công cụ tạo.
4. **Bộ lọc người nói ECAPA bắt buộc (`min_speaker_sim = 0.65` + luật biên độ):** Thiếu encoder hoặc lọc ra rỗng thì báo lỗi dừng ngay thay vì âm thầm giữ toàn bộ (trừ khi truyền rõ `--allow-unfiltered`).
5. **Chống câu Whisper bịa (`_WHISPER_HALLUCINATION_RE` + khóa `language="vietnamese"` cho nguồn thuần Việt):** Loại bỏ tự động các câu mẫu ảo giác phổ biến (*"subscribe"*, *"đăng ký kênh"*, *"cảm ơn các bạn đã xem"*...) và lặp từ bất thường.

---

## 3. Cú Pháp Sử Dụng Chuẩn

### 3.1. Hội thoại Đa Nhân Vật + Thẻ Đạo Diễn + `[chồng lời]`
*(Khuyến nghị dùng tên riêng cho từng vai như `Minh`, `Lan` và dùng giọng đã xác nhận quyền sử dụng `rights_confirmed: true` khi đăng kênh):*
```text
[Minh:empire-nam]: [hào hứng] Đố cậu nhé, đang cầm 16 điểm trong xì dách thì có nên rút thêm lá nữa không?
[Lan:host-nu-kenh]: [nói nhỏ] Khoan rút vội... [nghỉ 0.50s] [nhấn mạnh] xác suất quắc lúc này vọt lên tới 62% đấy!
[Minh]: [nhanh] Thảo nào cao thủ toàn dừng đúng lúc để nhà cái tự quắc!
[Lan]: [chồng lời 0.14s] Chuẩn bài toán học luôn!
```

### 3.2. Khóa Thời Lượng Từng Cảnh Trong `projects/<slug>/project.json` (Chạy Được Cả `vidgen build` & `vs.ps1 project`)
```json
{
  "title": "Ví dụ khóa thời lượng từng cảnh",
  "template": "bespoke",
  "voice": { "provider": "studio", "name": "empire-nam", "style": "edu-clear" },
  "scenes": [
    {
      "id": "s1",
      "kind": "hook",
      "voice": "empire-nam",
      "target_duration": 4.20,
      "narration": "[hào hứng] Vì sao ở nhiệt độ 20°C âm thanh lại đạt tốc độ 343 m/s?"
    },
    {
      "id": "s2",
      "kind": "explain",
      "target_duration": 5.50,
      "narration": "[trầm lắng] Câu trả lời nằm ngay trong chuyển động nhiệt của phân tử không khí."
    }
  ]
}
```

---

## 4. Số Đo Máy Trên Các File Xuất Thực Tế (Chờ Người Nghe Duyệt)

Thư mục dữ liệu kiểm tra: `D:\AI\VoiceStudio\outputs\v25-market-upgrade-eval\` (`self_eval_report.json`).
*(Lưu ý quyền dùng giọng: Bản demo kỹ thuật bên dưới đang dùng `hf-adam-tiktok-vn` và `ngoc-huyen-beta` có cảnh báo bản quyền tự động trong `manifest.json`; khi sản xuất video đăng kênh cần thay bằng giọng có `rights_confirmed: true` như `empire-nam`).*

### 4.1. Bảng Số Đo Máy — Hội Thoại 2 Host (`01_dialogue_2host_tiktok/voice_48k.mp3`)
- File Master 48 kHz: `D:\AI\VoiceStudio\outputs\v25-market-upgrade-eval\01_dialogue_2host_tiktok\voice_48k.mp3`
- File phối nhạc nền 3 dải: `D:\AI\VoiceStudio\outputs\v25-market-upgrade-eval\01_dialogue_with_spectral_duck_bgm.wav`
- Trang nghe từng câu & take dự phòng: `D:\AI\VoiceStudio\outputs\v25-market-upgrade-eval\01_dialogue_2host_tiktok\review.html`

| Câu | Kịch bản chuẩn hóa | Whisper đọc lại (`asr_text`) | `syllable_errors` | `timbre_ecapa` | Điểm máy | Ghi chú kỹ thuật máy đo | Người nghe |
|---:|---|---|---:|---:|---:|---|---|
| **1** | Đố cậu nhé, đang cầm mười sáu điểm trong xì dách thì có nên rút thêm lá nữa không? | Đố cậu nhé, đang cầm 16 điểm trong xì rách thì có nên rút thêm lá nữa không? | `0.2` | `0.8801` | `98.0` | Khác chính tả đồng âm Bắc `dách`/`rách` | **Chờ duyệt** |
| **2** | Khoan rút vội... | Khoan rút vội. | `0.0` | `0.6034` | `100.0` | Câu ngắn 3 âm tiết + hạ `-3 dB` nên `ECAPA = 0.6034` gần ngưỡng `0.55` | **Chờ duyệt** |
| **3** | Xác suất quắc lúc này vọt lên tới sáu mươi hai phần trăm đấy! | Sắc xuất quắc lúc này vọt lên tới 62% đấy. | `1.2` | `0.8618` | **`88.0`** | **Dưới ngưỡng tốt (`92.0`):** Whisper ghi `"Sắc xuất"`, thuộc diện `needs_review` bắt buộc người thật nghe kiểm | **Chờ duyệt** |
| **4** | Thảo nào cao thủ toàn dừng đúng lúc để nhà cái tự quắc! | Thảo nào cao thủ toàn rừng đúng lúc để nhà cái tự quắc. | `0.2` | `0.7969` | `98.0` | Khác chính tả đồng âm Bắc `dừng`/`rừng` | **Chờ duyệt** |
| **5** | Chuẩn bài toán học luôn! | Chuẩn, bài toán học luôn. | `0.0` | `0.7305` | `100.0` | Áp `[chồng lời 0.14s]`, `clipped_samples = 0` | **Chờ duyệt** |

### 4.2. Số Đo Máy — Căn Mốc `MMS_FA` Trên Câu Có Số & Đơn Vị (`02_duration_fit_7_50s/voice_48k.mp3`)
- File nghe: `D:\AI\VoiceStudio\outputs\v25-market-upgrade-eval\02_duration_fit_7_50s\voice_48k.mp3`
- Thời lượng tự nhiên: `7.537s` → Mục tiêu `7.500s` → Thực đạt `7.500s` *(ca này chỉ chênh `0.5%`, cần nghe kiểm thêm ở các tỉ lệ ép khó `1.15×` và `1.30×` theo Mục 7 của bản đánh giá)*.
- Khung thời gian từng token từ `MMS_FA` CTC (độ phân giải khung `20 ms`): `"20°C,"` `0.782 → 1.444s`, `"343"` `3.752 → 4.654s`, `"m/s"` `4.755 → 5.356s`, `"THPT."` `6.480 → 7.343s` — **Người nghe / đối chiếu phụ đề: Chờ duyệt**.

---

## 5. Kết Quả Chạy Toàn Bộ Bộ Kiểm Thử Tự Động (Ngày `18/11/2026` · `18:20`)

Chạy độc lập khi không có phiên nào đang chỉnh sửa mã nguồn:

```powershell
# 1. Toàn bộ kiểm thử Voice Studio (normalizer, chunker, LoRA gate, collector, watermark Perth 48kHz,
#    rights, strict EN near-miss, single-pass WSOLA + cfg_max, per-speaker use_lora, reserved tag colon guard,
#    duration_fit overflow/strict, aligner fallback tracking, custom lexicon backslash/ignore_case, UI 5 Tab)
D:\AI\VoiceStudio\.venv\Scripts\python.exe -m pytest voice_studio/tests -q --basetemp="D:\AI\VoiceStudio\temp\pytest_audit_vs2"
# -> 53 passed in 37.94s

# 2. Toàn bộ kiểm thử chính của repo gen-video (không gồm integration mạng ngoài)
.venv\Scripts\python.exe -m pytest -q -m "not integration" --basetemp="D:\AI\VoiceStudio\temp\pytest_audit_repo_green"
# -> 194 passed, 20 deselected
```
