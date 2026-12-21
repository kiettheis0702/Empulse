# Đánh giá & Phương án xử lý: Báo cáo Nâng cấp Voice Studio 2026

- **Ngày đánh giá:** 18/11/2026, khoảng 17:30–17:50
- **Đối tượng:** [`docs/BAO-CAO-NANG-CAP-VOICE-STUDIO-2026.md`](BAO-CAO-NANG-CAP-VOICE-STUDIO-2026.md) (6 hạng mục nâng cấp + 5 bản vá)
- **Liên quan:** [`docs/PHAN-BIEN-CLONE-VA-TRAIN-VOICE-2-HUONG.md`](PHAN-BIEN-CLONE-VA-TRAIN-VOICE-2-HUONG.md) (phản biện lần trước)
- **Cách làm:** đọc code, chạy pytest, đo trên dữ liệu và output có sẵn trên ổ `D:`. Không sửa file nào. Trong lúc đánh giá, một phiên khác vẫn sửa `voice_studio/` (17:41–17:42), nên số dòng dẫn chứng có thể đã lệch vài dòng.
- **Giới hạn:** người đánh giá không nghe được audio. Mọi kết luận về cảm nhận âm thanh phải chờ người nghe.

## 0. Tóm tắt

- Các hạng mục **có làm thật**, nhưng báo cáo **nói quá so với bằng chứng**. Có 2 điểm sai sự thật: ghi "đã kiểm thính bằng tai", và ghi "hoàn tất 100% / 66/66 test".
- Hạng mục tốt nhất là **hội thoại nhiều người** và **ducking nhạc nền 3 dải**. Hạng mục **"bỏ nén kép" không hoạt động** trong build thật.
- **5 lỗi nghiêm trọng của bản phản biện trước chưa được sửa mục nào**; đợt này chỉ thêm tính năng mới.
- Đề xuất: **dừng thêm tính năng**, sửa theo thứ tự ở mục 6, rồi để người nghe mù duyệt theo mục 7. Nghe đạt thì đóng băng.

| # | Hạng mục | Kết luận | Mức xử lý |
|---|---|---|---|
| 1 | Căn mốc MMS_FA | Đạt một phần | P1 (ghi nhận bộ căn mốc) · P2 (đo độ chính xác) |
| 2 | Thẻ đạo diễn + cân âm lượng | Đạt một phần, tên gọi nói quá | P1 (atempo một lần, trần CFG) · P2 (thì thầm thật) |
| 3 | Hội thoại nhiều người | **Đạt** (có lỗi tiềm ẩn) | P1 (LoRA theo từng giọng) · P2 (nhãn trùng thẻ, vùng chồng lời) |
| 4 | Khoá thời lượng | Đạt một phần, chưa nối vào `vidgen` | P1 (cảnh báo khi không đạt) · P2 (nối vào `vidgen build`) |
| 5 | Từ điển phát âm | **Đạt** | P2 |
| 6a | Ducking nhạc nền 3 dải | **Đạt** | (không cần sửa) |
| 6b | Bỏ nén kép | **Không hoạt động** | **P0** |
| V3 | Nới lỏng QA tiếng Anh | Cần xem lại | P1 |
| — | 5 lỗi P0 của bản phản biện trước | Chưa sửa | **P0** |

## 1. Kết quả kiểm chứng

| Lần chạy | Kết quả |
|---|---|
| `voice_studio/tests` lúc 17:42 (code đang bị sửa) | **3 fail, 43 pass** (`test_direction1_multi_style_prompt_bank_and_chunk_routing`, `test_normalizer_stem_abbreviations_and_bilingual`, …) |
| `voice_studio/tests` lúc 17:44, sau khi code đứng yên | 46/46 pass |
| Bộ test repo `-m "not integration"` | 186/186 pass |

- Con số "66/66" trong báo cáo chỉ gồm `voice_studio/tests` (46) cộng `tests/test_audio.py` và `tests/test_tts.py` (20), không phải toàn bộ test.
- Báo cáo nói 20 test đó gồm "bỏ qua nén kép cho voice_studio:*", nhưng thực tế **không test nào kiểm logic này**. Đã tìm `already_studio`, `do_voice_master` trong `tests/` và `voice_studio/tests/`: không có kết quả.

## 2. Hai điểm sai sự thật

### 2.1. "Đã kiểm thính trực tiếp bằng tai" (dòng trạng thái và mục 4.1)

`D:\AI\VoiceStudio\outputs\v25-market-upgrade-eval\self_eval_report.json` chỉ có các trường `dialogue_mean_score`, `timbre_ecapa`, `syl_errors`, `score`, `fit_delta_ms`… Không có trường nào là đánh giá của người nghe. AGENTS.md: *"Không có công cụ nghe trực tiếp thì nói rõ, không viết như đã tự nghe."*

Số đo của máy còn mâu thuẫn với phần mô tả "nghe":

| Câu | Báo cáo mô tả | Số đo thực tế trong `self_eval_report.json` |
|---|---|---|
| 3: "xác suất quắc… 62% đấy!" | "nguyên âm mở 'Xác' tròn rõ" | Whisper nghe **"Sắc xuất…"**, `syl_errors = 1.2`, **điểm 88**, dưới mức "tốt" (92) |
| 2: "Khoan rút vội..." | "hạ âm lượng thân mật" | `timbre_ecapa = 0.6034`, sát ngưỡng lệch giọng 0,55; báo cáo không nhắc |
| 1: "…lên tông câu hỏi tự nhiên" | — | Không có số đo nào về ngữ điệu |

### 2.2. "Hoàn tất 100%"

Code vẫn đang bị sửa sau khi báo cáo được viết, và lần chạy lúc 17:42 có 3 test fail. 5 lỗi P0 của bản phản biện trước còn nguyên (mục 5).

### Cách xử lý

1. Sửa dòng trạng thái thành: *"Code xong, test xanh; **chờ người nghe duyệt**."*
2. Viết lại mục 4.1 thành bảng **"Số đo máy"** gồm câu, lời Whisper nghe, lỗi âm tiết, ECAPA, điểm, cùng một cột **"Người nghe: chờ"**. Bỏ mọi câu mô tả cảm nhận.
3. Ghi đúng lệnh test và số test của **toàn bộ** bộ test, kèm thời điểm chạy.
4. Đưa vào quy ước báo cáo: một hạng mục chỉ được ghi "hoàn tất" khi có test chạy được, có file output và có kết quả người nghe (nếu là chất lượng âm thanh).

## 3. Đánh giá chi tiết 6 hạng mục và cách xử lý

### 3.1. Căn mốc MMS_FA CTC — *Đạt một phần*

**Đã làm đúng:** [`align.py:232–293`](../voice_studio/align.py#L232-L293) chạy `torchaudio.pipelines.MMS_FA` (checkpoint 1,26 GB có thật tại `D:\AI\VoiceStudio\models\torch_hub\checkpoints\model.pt`), bỏ dấu để khớp bảng chữ của MMS, có Viterbi và nội suy cho từ không khớp.

**Vấn đề:**
- "±20 ms" là **độ phân giải khung** (50 khung/giây), không phải độ chính xác đã đo. Báo cáo cũng không có số đo đối chứng cho câu "Whisper lệch 70–140 ms".
- Khi MMS lỗi hoặc không đủ khung, code **âm thầm quay về Whisper** (`return None`). Log [`pipeline.py:471`](../voice_studio/pipeline.py#L471) vẫn in "MMS-FA CTC ±20ms", và manifest không ghi câu nào đã dùng bộ căn mốc nào.

**Cách xử lý:**
1. Mỗi chunk trả kèm phương pháp đã dùng (`"mms_fa"` / `"whisper"` / `"interpolated"`), ghi `qa_summary.aligner = {"mms_fa": n, "whisper": m, "interpolated": k}` vào manifest. Log in đúng phương pháp đã chạy.
2. Đổi câu chữ trong tài liệu thành "độ phân giải 20 ms" cho tới khi đo được độ chính xác.
3. *(P2)* Đo thật: đánh dấu tay mốc bắt đầu của khoảng 150 từ (20 câu) trong Praat hoặc Audacity, tính sai số tuyệt đối trung bình và p95 của MMS so với Whisper. Chỉ ghi "±X ms" theo số đo này.

**Test chấp nhận:** monkeypatch `get_mms_aligner` trả `None` thì manifest ghi `aligner.whisper > 0`, và log không còn chữ "MMS-FA".

### 3.2. Thẻ đạo diễn + cân âm lượng — *Đạt một phần, tên gọi nói quá*

**Đã làm đúng:**
- Cú pháp thẻ, `[nghỉ Xs]`.
- Cân âm lượng giữ đúng chênh lệch dB của thẻ: `desired_rms = target × 10^(gain/20)` ([`mastering.py:78–88`](../voice_studio/mastering.py#L78-L88)).

**Vấn đề:**

| Vấn đề | Bằng chứng | Hệ quả |
|---|---|---|
| Thẻ chỉ là núm hậu kỳ | [`chunker.py:146–193`](../voice_studio/chunker.py#L146-L193): `[thầm thì]` = CFG ≤ 1,62, tốc độ × 0,93, −3 dB, gợi ý `style_hint`. Ở nhánh continuation (mặc định cho tiếng Việt), `style_hint` **không** đi vào VoxCPM2 | `[thầm thì]` là "nói nhỏ và chậm", không phải giọng thì thầm (hơi, không rung dây thanh) |
| Trần CFG 1,90 của `[nhấn mạnh]` không giữ được | [`pipeline.py:244–246`](../voice_studio/pipeline.py#L244-L246): lần sinh lại thứ 3 cộng +0,10, nên CFG = 2,00 | Mất tác dụng "giữ tròn nguyên âm" mà báo cáo nêu |
| Tốc độ bị xử lý chồng 2–3 lần | Tốc độ theo thẻ/preset áp ở [`mastering.py:317–325`](../voice_studio/mastering.py#L317-L325) (trần 1,12×); khoá thời lượng **co tiếp** tới 1,18× ([`:394`](../voice_studio/mastering.py#L394), [`:428`](../voice_studio/mastering.py#L428)); có cả mức cảnh lẫn mức cả bài | Tổng có thể tới khoảng 1,32×, WSOLA chạy hai lần; trần 1,12× "bảo vệ thanh hỏi/ngã" bị phá |
| Bằng chứng tự mâu thuẫn | Câu `[nhấn mạnh]` bị Whisper nghe "**Sắc** xuất" (mục 2.1) | Chưa có bằng chứng thẻ có tác dụng như mô tả |

**Cách xử lý:**
1. **Trần CFG theo chunk** (P1): thêm trường `cfg_max: float | None` vào `SpeechChunk`; `_apply_style_tags` đặt `cfg_max = 1.90` cho `[nhấn mạnh]` và `1.62` cho `[thầm thì]`; trong `_synth_take`:
   ```python
   cfg_k = round(max(1.45, base_c + offsets[k % len(offsets)]), 2)
   if getattr(ch, "cfg_max", None):
       cfg_k = min(cfg_k, ch.cfg_max)
   ```
2. **Chỉ co giãn tốc độ một lần** (P1): ở `assemble_and_master`, chưa áp atempo theo từng chunk ngay. Trước hết lưu `base_tempo[i] = preset × director`. Tính phần co giãn cho khớp thời lượng dựa trên độ dài dự kiến `len(seg) / base_tempo[i]`. Sau đó áp **một** lần `final = clip(base_tempo[i] × fit, 0.85, TEMPO_MAX)`, với `TEMPO_MAX = 1.18`, hoặc 1,12 nếu chunk có thẻ `[nhanh]`. Nếu đã kẹt ở trần mà chưa đạt mục tiêu thì ghi cảnh báo (mục 3.4).
3. **Đổi tên cho đúng bản chất** (P1): `[thầm thì]` thành `[nói nhỏ]` (giữ alias cũ để tương thích); tài liệu ghi rõ thẻ = CFG + tốc độ + âm lượng + chọn câu mẫu.
4. *(P2, thử nghiệm)* Thì thầm thật: với chunk có thẻ thì thầm, dùng chế độ controllable của VoxCPM2 (`ref_only_cache` + `"(whispering softly) …"`). Chỉ bật mặc định nếu A/B nghe đạt và ECAPA không tụt dưới ngưỡng.

**Test chấp nhận:**
- `[nhấn mạnh]`: cả 4 lần sinh đều có `cfg_value <= 1.90`.
- `[nhanh]` + preset `tiktok-viral` + `target_duration` cần co 1,15×: monkeypatch `_apply_pitch_preserving_tempo` để đếm, mỗi chunk chỉ gọi **1 lần**, hệ số ≤ `TEMPO_MAX`.

### 3.3. Hội thoại nhiều người — *Đạt (có lỗi tiềm ẩn)*

**Đã làm đúng:**
- Chạy đúng kịch bản mục 3.1 của báo cáo qua `ProsodicChunker().chunk_text`: giọng, nhãn, thẻ, `overlap_prev_sec = 0.14` đều đúng.
- ECAPA chấm theo reference của **từng** giọng ([`pipeline.py:341–354`](../voice_studio/pipeline.py#L341-L354)).
- Cảnh báo bản quyền gom cho mọi giọng phụ.

**Vấn đề:**
1. **Chung LoRA** ([`pipeline.py:223–225`](../voice_studio/pipeline.py#L223-L225)): `_make_engine(cfg, profile)` tạo một engine với `lora_path` của giọng **chính**, và mọi giọng phụ sinh qua engine đó. Hiện chưa có LoRA nào nên chưa lộ ra; khi giọng chính có Speaker LoRA, giọng phụ sẽ bị kéo về màu giọng người chính.
2. **Thẻ đạo diễn có dấu `:` bị hiểu thành người nói:** `"[hào hứng]: Hôm nay…"` cho ra `voice_id = "hào hứng"` (đã chạy thử), job lỗi "không tìm thấy hồ sơ giọng".
3. **Nhãn trùng bị ghi đè lặng lẽ:** `[Nam:a]` rồi `[Nam:b]` thì `[Nam]` về sau trỏ sang `b`.
4. **Âm lượng nhảy bậc ở vùng chồng lời** ([`mastering.py:260–268`](../voice_studio/mastering.py#L260-L268)): nếu đỉnh > 0,94 thì chỉ vùng chồng bị giảm âm lượng. `clipped_samples = 0` không chứng minh được là không có tiếng click.
5. **Demo dùng hai giọng có cảnh báo bản quyền** (`ngoc-huyen-beta`: mẫu demo Vbee; `hf-adam-tiktok-vn`: dataset chưa ghi giấy phép).

**Cách xử lý:**
1. **LoRA theo từng giọng** (P1): thêm `VoxCPM2StudioEngine.use_lora(path | None)` dùng API sẵn có của VoxCPM (`core.py`: `load_lora`, `unload_lora`, `set_lora_enabled`). Nạp model gốc một lần với `LoRAConfig`; trước mỗi chunk gọi `use_lora(profiles_by_id[ch.voice_id].lora_path)`. Giọng không có LoRA thì `set_lora_enabled(False)`. Nếu hai LoRA khác `r/alpha` thì nạp lại engine. Giữ bước kiểm `loaded/skipped` như hiện tại.
2. **Từ khoá dành riêng** (P2): trong `chunker`, nếu nhãn trùng tên thẻ đạo diễn, thẻ nghỉ hoặc thẻ chồng lời thì không coi là người nói (giữ làm thẻ) và ghi cảnh báo.
3. **Cảnh báo nhãn bị gán lại** (P2) sang `voice_id` khác; tài liệu khuyên dùng nhãn riêng (`[Minh:empire-nam]`, `[Lan:…]`) thay cho `[Nam]`/`[Nữ]`.
4. **Chồng lời mượt** (P2): bỏ việc giảm âm lượng riêng vùng chồng; dùng crossfade công suất đều (A giảm 1 → 0,85, B tăng dần), để bước chuẩn hoá đỉnh và limiter ở cuối xử lý phần đỉnh.
5. Demo dùng giọng đã `rights_confirmed`.

**Test chấp nhận:**
- Hai profile (một có `lora_path`): engine giả ghi lại trạng thái LoRA ở mỗi lần sinh; câu của giọng phụ chạy với LoRA tắt.
- `"[hào hứng]: …"` cho ra `voice_id is None`, và thẻ vẫn được áp.

### 3.4. Khoá thời lượng — *Đạt một phần, chưa nối vào `vidgen`*

**Đã làm đúng:** co giãn nhịp nghỉ trước rồi mới WSOLA (0,85–1,18×), ở cả mức cảnh (`scene_target_durations`) lẫn cả bài.

**Vấn đề:**
1. **`vidgen build` không dùng tính năng này:** tìm `target_duration` trong `vidgen/*.py` không có kết quả nào. Ví dụ `project.json` ở mục 3.2 của báo cáo (`scenes[].voice`, `scenes[].target_duration`) chỉ có tác dụng qua `vs.ps1 project`, còn đường dựng video chính bỏ qua. `vidgen/tts.py::_studio` gửi cả bài dạng một chuỗi.
2. **Ca chứng minh quá dễ:** lời đọc tự nhiên 7,537 s, mục tiêu 7,500 s, tức chỉ chỉnh khoảng 0,5% (`02_duration_fit_7_50s/manifest.json`, chỉ 1 chunk). "Sai số 0,0 ms" có được nhờ đệm hoặc cắt khoảng lặng cuối, nên chưa nói lên gì.
3. **Mục tiêu bất khả thi thì lặng lẽ vượt:** khi tốc độ đã kẹt ở 1,18× mà vẫn dài hơn, code chỉ cắt đuôi khoảng nghỉ cuối xuống 0,03 s ([`mastering.py:442–445`](../voice_studio/mastering.py#L442-L445)), không cảnh báo, không ghi manifest.

**Cách xử lý:**
1. **Báo cáo kết quả co giãn** (P1): ghi `duration_fit = {"target", "natural", "achieved", "tempo_applied", "status": "ok" | "overflow" | "underflow"}` cho cả bài và từng cảnh vào manifest; log ⚠ khi không đạt; thêm `--strict-duration` để báo lỗi thay vì vượt.
2. **Nối vào `vidgen`** (P2, chỉ làm khi thật cần cảnh cố định độ dài):
   - `vidgen/spec.py`: nhận `scenes[].target_duration: float | None` và `scenes[].voice: str | None` (kiểm tra kiểu).
   - `voice_studio/server.py`: thêm endpoint `POST /v1/studio/project` nhận danh sách cảnh `{id, narration, voice, target_duration}` và gọi `synthesize_project`, hoặc mở rộng `/v1/studio/synthesize` nhận `scene_target_durations`.
   - `vidgen/tts.py`: khi provider là `studio` và có cảnh khai báo các trường trên, gọi chế độ theo cảnh và dùng `scenes[sid].audio` / `words` trả về thay vì cắt từ một bản đọc liền.
3. **Kiểm ca khó và nghe:** tỉ lệ lời/mục tiêu 0,8 · 1,1 · 1,25 · 1,4.

**Test chấp nhận:**
- Lời khoảng 7,5 s, mục tiêu 4,0 s: `status == "overflow"` và có cảnh báo.
- `vidgen build --dry-run` với server giả: thời lượng mỗi cảnh bằng mục tiêu.

### 3.5. Từ điển phát âm — *Đạt*

**Đã làm đúng:** hot-reload theo `mtime_ns` ([`normalizer.py:295–307`](../voice_studio/normalizer.py#L295-L307)); từ điển cũng được áp vào lời Whisper khi chấm QA, nên không phạt oan.

**Vấn đề nhỏ & cách xử lý (P2):**
1. Giá trị thay thế đưa thẳng vào `re.sub` ([`:343`](../voice_studio/normalizer.py#L343)), nên chuỗi chứa `\1` hoặc `\` sẽ bị hiểu là tham chiếu nhóm. Sửa: `re.sub(pattern, lambda _m, v=expanded: v, out)`.
2. Khớp phân biệt hoa/thường: "Bernoulli" không khớp "BERNOULLI". Cho phép mỗi mục có cờ `ignore_case` (lưu dạng `{"text": "...", "ignore_case": true}`, vẫn đọc được định dạng cũ).
3. Chỉ có một file chung cho mọi kênh: thêm biến `VOICE_STUDIO_LEXICON` hoặc tham số chọn file theo kênh.

**Test chấp nhận:** mục có giá trị chứa `\1` vẫn chuẩn hoá đúng; mục `ignore_case` khớp được cả chữ hoa.

### 3.6a. Ducking nhạc nền 3 dải — *Đạt*

[`vidgen/audio.py:221–261`](../vidgen/audio.py#L221-L261): dùng `acrossover=split=220 5200:order=4th`, nén sidechain chỉ ở dải giữa, `amix … normalize=0` nên không tụt âm lượng; có test đo từng dải. Không cần sửa. Nên nghe trên loa điện thoại xem nhạc có bị "rỗng" dải giữa khi có lời không, vì tỉ lệ nén 5,5 khá mạnh.

### 3.6b. Bỏ nén kép — *Không hoạt động (P0)*

**Bằng chứng:**
- [`vidgen/spec.py:26–27`](../vidgen/spec.py#L26-L27): `DEFAULT_VOICE` có `"master": True`.
- [`spec.py:147`](../vidgen/spec.py#L147): `voice = {**DEFAULT_VOICE, **data["voice"]}`, nên khoá `master` **luôn** có mặt.
- [`vidgen/build.py:208–211`](../vidgen/build.py#L208-L211): `do_voice_master = bool(project.voice["master"]) if "master" in project.voice else (not already_studio_mastered)`, nên luôn rơi vào nhánh đầu và luôn bằng `True`.
- Đã chạy `spec.parse_project` với `voice = {"provider": "studio", "name": "empire-nam"}`: `'master' in project.voice` là `True`, `do_voice_master` là `True`.

**Cách xử lý:**
1. `spec.py`: đổi mặc định thành `"master": "auto"`.
2. Tách hàm để test được:
   ```python
   def should_master_voice(voice_cfg: dict, voice_results: dict) -> bool:
       m = voice_cfg.get("master", "auto")
       if isinstance(m, str):
           m = m.strip().lower()
           if m == "auto":
               return not (voice_results and all(
                   str(r.model or "").startswith("voice_studio:") for r in voice_results.values()))
           return m not in ("false", "0", "no", "off")
       return bool(m)
   ```
3. `build.py` gọi hàm này. Cập nhật `docs/VOICE-PIPELINE-HIEN-TAI.md` (bảng mặc định `master`).
4. Kiểm âm lượng cuối: bản mix có voice studio không bị nhỏ hơn bản Edge/Gemini (đo LUFS `master.wav`).

**Test chấp nhận:**
- `parse_project` với provider `studio` và kết quả `voice_studio:*` cho ra `should_master_voice(...) is False`.
- `"master": true` khai báo rõ thì cho ra `True`.
- Chuỗi `"false"` cho ra `False`.

## 4. Đánh giá 5 bản vá

| Bản vá | Kết luận | Ghi chú / cách xử lý |
|---|---|---|
| 1. Watermark Perth | Đạt | Dựa vào việc ghim `setuptools<81` nên dễ gãy. Lưu `pip freeze` của `D:\AI\VoiceStudio\.venv` vào `voice_studio/requirements-lock.txt`; `doctor` báo lỗi nếu watermark mất |
| 2. `rights.py` | Đạt | — |
| 3. Nới lỏng QA tiếng Anh | **Cần xem lại (P1)** | Xem mục 4.1 |
| 4. Chống nhân đôi reference cho file ngắn | Đạt | — |
| 5. Đồng bộ speed/preset API/CLI | Chưa kiểm sâu | Thêm test cho `POST /v1/audio/speech` với `speed` khác 1 |

### 4.1. Nới lỏng QA tiếng Anh (`EN_PHONETIC_WEIGHT = 0.2`)

**Bằng chứng:**
- [`qa.py:112–114`](../voice_studio/qa.py#L112-L114), docstring của `_is_english_asr_near_match` ghi thẳng `'phrasal' -> 'phresal'/'freso'/'fraser'` và `'to' -> 'tool'` là gần đúng. Đây **đúng là hai lỗi** mà `vn-bilingual-base` bị đánh trượt (README-QA-FAILED, báo cáo 2 hướng).
- Từ `D:\AI\VoiceStudio\loras\vn-bilingual-base\all_checkpoints.json`, câu `bilingual_empire`: **model gốc** cho "phrasal verbs… look forward to" đúng **5/10** lần, "Freso Verbs" **5/10**; **LoRA** sai **10/10**.
- Như vậy "Freso/Fraser" là **phát âm dao động thật** (50/50 ở model gốc), không đơn thuần do Whisper viết sai chính tả. Trọng số 0,2 khiến bản sai chỉ được 98 điểm, không kích hoạt sinh lại, tức bỏ mất khoảng 50% cơ hội có bản đúng.

**Cách xử lý:**
1. Đếm riêng `take.en_near_miss` (số từ tiếng Anh chỉ "gần đúng"), vẫn trừ 0,2 điểm như hiện tại.
2. `take_needs_retry` trả `True` nếu `en_near_miss > 0` **và** còn lượt sinh lại; khi xếp hạng, ưu tiên bản `en_near_miss` thấp hơn trước các tiêu chí khác cùng điểm.
3. Không coi biến thể **thêm phụ âm hoặc âm tiết** là gần đúng (`to → tool`, `forward → forwards`): yêu cầu khung âm vị giống hệt, không chỉ khoảng cách 1.
4. Dùng **chung một hàm** cho QA khi chạy thật và cổng kiểm của notebook, để hai báo cáo không còn định nghĩa trái ngược nhau.

**Test chấp nhận:**
- Hai bản: "Freso Verbs" và "phrasal verbs": hệ thống chọn bản đúng.
- Chỉ có bản "Freso": `take_needs_retry` là `True`.
- `to → tool` không được tính là gần đúng.

## 5. Lỗi P0 của bản phản biện trước: chưa sửa mục nào

Kiểm lại lúc 17:48:

| # | Lỗi | Trạng thái | Cách xử lý |
|---|---|---|---|
| 1 | Cổng kiểm notebook cho đạt "Fraser Verbs", trượt vẫn xuất LoRA | Còn nguyên (`pool_names = passing_ckpts if passing_ckpts else …`, `'verbs' in bi_asr`) | So cụm từ chính xác, có danh sách cụm cấm; dùng hàm chấm âm tiết chung (mục 4.1); ≥ 3 seed; **trượt thì không xuất weights**, chỉ xuất báo cáo, mẫu nghe và `QA_FAILED.txt`; `training_report.json` ghi `gate_passed` kèm `sha256` của weights |
| 2 | Số bước train cố định khoảng 160 vòng dữ liệu | Còn nguyên ([`collector.py:465`](../voice_studio/collector.py#L465), [`lora_prep.py:310`](../voice_studio/lora_prep.py#L310)) | `steps = clamp(round(EPOCHS × N / (batch × accum)), 200, 1500)`, `EPOCHS` mặc định 15; lưu checkpoint mỗi `steps // 6`; bỏ câu val ra khỏi `ref_pool` |
| 3 | `--out-dir` xoá cả thư mục | Còn nguyên ([`collector.py:580–581`](../voice_studio/collector.py#L580-L581), [`:706–707`](../voice_studio/collector.py#L706-L707)) | Chỉ `rmtree` khi thư mục nằm trong `LORAS_DIR` **hoặc** có `dataset_info.json` do tool tạo; ngoài ra báo lỗi |
| 4 | Bộ lọc người nói âm thầm tắt | Còn nguyên (collector khi không có encoder; [`enroll.py:694`](../voice_studio/enroll.py#L694) lọc ra rỗng thì giữ tất cả) | Thiếu ECAPA hoặc lọc ra rỗng thì **báo lỗi**, trừ khi bật `--allow-unfiltered`; ngưỡng khoảng 0,65 hoặc luật biên độ (xem bản phản biện, mục 3.5) |
| 5 | Không chống câu Whisper bịa | Còn nguyên | Danh sách câu bịa hay gặp ("subscribe", "đăng ký kênh", "cảm ơn các bạn đã xem", "video hấp dẫn"); ép `language="vietnamese"` cho dữ liệu tiếng Việt; loại câu lặp từ bất thường; nghe kiểm ngẫu nhiên 5–10% |

Mỗi mục cần một test cho thấy lỗi cũ đã hết, ví dụ: `--out-dir` trỏ vào thư mục có file lạ thì báo lỗi và file vẫn còn.

## 6. Thứ tự xử lý đề xuất

**P0: làm ngay, trước mọi tính năng mới**
1. Sửa báo cáo (mục 2): bỏ "kiểm thính bằng tai", bỏ "100%", ghi đúng số test.
2. Bỏ nén kép (mục 3.6b).
3. 5 lỗi P0 ở mục 5, theo thứ tự 3 → 1 → 4 → 5 → 2.

**P1: ảnh hưởng chất lượng đo được**
4. Nới lỏng QA tiếng Anh (mục 4.1), dùng chung hàm với cổng notebook.
5. Atempo một lần + trần CFG theo chunk (mục 3.2).
6. LoRA theo từng giọng trong hội thoại (mục 3.3).
7. Báo cáo kết quả khoá thời lượng (mục 3.4).
8. Ghi nhận bộ căn mốc thực tế (mục 3.1).

**P2: chỉ làm khi có nhu cầu thật**
9. Nối khoá thời lượng vào `vidgen build`.
10. Từ khoá dành riêng / nhãn trùng / chồng lời mượt.
11. Từ điển: `lambda`, `ignore_case`, file theo kênh.
12. Đo độ chính xác MMS; thử "thì thầm thật" bằng chế độ controllable.

**Không làm trong giai đoạn này:** tính năng mới cho `voice_studio` (chưa đủ điều kiện ở mục 7).

## 7. Điểm dừng: tiêu chí đóng băng `voice_studio`

Đóng băng khi **đủ cả 4 điều kiện**:

1. **Code:** toàn bộ P0 đã sửa, mỗi mục có test; `voice_studio/tests` và bộ test repo xanh khi chạy lúc không có phiên nào đang sửa.
2. **Người nghe** (mù, không biết bản nào là bản nào), trên bộ câu thử cố định:
   - 12 câu thật của kênh: đủ 6 thanh, số/đơn vị, từ tiếng Anh, câu hook `!`, câu hỏi `?`, một câu dài.
   - 1 đoạn hội thoại 2 giọng có `[chồng lời]`.
   - 2 câu khoá thời lượng ở tỉ lệ 1,15× và 1,3×.
   - **Đạt khi:** ≥ 11/12 câu không có lỗi phát âm nghe ra được; ≥ 10/12 câu "đúng giọng host"; người nghe chọn bản clone ít nhất ngang với giọng đang dùng (Gemini/Edge); `[nói nhỏ]` và `[nhấn mạnh]` nghe ra khác biệt ở ≥ 4/5 lần; chỗ đổi giọng trong hội thoại không bị khựng hay click.
3. **Máy đo, chỉ dùng để chặn tụt chất lượng:** `needs_review_chunks = []`, ECAPA ≥ 0,6 trên bộ câu thử, `duration_fit.status = "ok"`.
4. **Quyền dùng giọng:** giọng dùng đăng kênh có `rights_confirmed: true` kèm văn bản đồng ý.

Sau khi đóng băng: chỉ sửa khi một video thật lộ ra lỗi. Ý tưởng mới ghi vào danh sách tồn đọng, có tiêu chí đạt riêng trước khi làm.

## 8. Lệnh tái kiểm chứng

```powershell
# Test (chạy khi không có phiên nào đang sửa voice_studio/)
D:\AI\VoiceStudio\.venv\Scripts\python.exe -m pytest voice_studio/tests -q --basetemp="D:\AI\VoiceStudio\temp\pytest"
.venv\Scripts\python -m pytest -q -m "not integration"
```

Chứng minh "bỏ nén kép" không kích hoạt:

```python
from pathlib import Path
from vidgen import spec
data = {"title": "t", "template": "bespoke", "voice": {"provider": "studio", "name": "empire-nam"},
        "scenes": [{"id": "s1", "kind": "hook", "title": "x", "narration": "Xin chào các bạn."}]}
v = spec.parse_project(data, Path("projects/_probe")).voice
print("master" in v, v["master"])   # True True  -> build.py luôn master lại voice
```

Đếm "phrasal" đúng/sai ở model gốc và LoRA (chỉ đọc):

```python
import json, collections
d = json.load(open(r"D:\AI\VoiceStudio\loras\vn-bilingual-base\all_checkpoints.json", encoding="utf-8"))
cnt = collections.Counter()
for ck in d:
    for s in ck.get("samples", []):
        if "bilingual" not in str(s.get("case", "")):
            continue
        f = str(s.get("file", ""))
        tag = "BASE" if "without_lora" in f else ("LORA" if "with_lora" in f else "?")
        low = (s.get("asr_auto") or s.get("asr_vi") or "").lower()
        cnt[(tag, "phrasal" in low and "look forward to" in low and "tool" not in low)] += 1
print(cnt)   # BASE đúng 5, BASE sai 5, LORA sai 10
```

Thẻ có dấu `:` bị hiểu thành người nói:

```python
from voice_studio.chunker import ProsodicChunker
ch = ProsodicChunker().chunk_text("[hào hứng]: Hôm nay chúng ta học bài mới!")[0]
print(ch.voice_id, ch.speaker_label)   # 'hào hứng' 'hào hứng'
```
