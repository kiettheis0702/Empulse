# Báo Cáo Nghiệm Thu Kỹ Thuật: Lồng Tiếng `mai-motion` (`ngoc-huyen-2-0`) & Chuẩn Hóa Quy Trình `voice_studio dub`

- **Ngày lập báo cáo:** 18/11/2026 (18:13 GMT+7)
- **Phạm vi công việc:**
  1. Viết lại kịch bản nhịp TikTok 36 mốc khóa khung hình và tổng hợp giọng `ngoc-huyen-2-0` (`1.15x` WSOLA, `-14.3 LUFS` Stereo + ducking SFX) cho video Remotion `output/mai-motion.mp4` (`169.0s`, Tiếng Anh 9 Unit 1–3).
  2. Đóng gói các chốt chặn chống lỗi phát âm song ngữ / đọc thẻ XML / lệch LUFS / trôi nhịp thành module tái sử dụng `voice_studio/dubbing.py` (`.\voice_studio\vs.ps1 dub`) kèm unit test.
  3. Cập nhật hệ thống tài liệu `.md` và đồng bộ bộ skill sang `.claude/`, `.codex/`, `.agents/` để bất kỳ AI nào chạy sau đều tái lập cùng quy trình.
- **Trạng thái kiểm chứng:** Code & tài liệu hoàn tất; `voice_studio/tests/test_voice_studio.py` đạt **`11/11 passed`**.
- **Giới hạn minh bạch (theo `AGENTS.md`):** Phiên làm việc này **không có công cụ nghe âm thanh trực tiếp bằng tai**. Toàn bộ chỉ số dưới đây là số đo máy thực tế từ `manifest.json`, `ffprobe`, `ffmpeg -af ebur128`, `whisper-large-v3-turbo` và `ECAPA-TDNN`. Quyết định duyệt thính giác cuối cùng thuộc về người nghe trên file MP4 / `review.html`.

---

## 1. Bàn Giao Sản Phẩm `mai-motion` & Số Đo Máy Thực Tế

### 1.1. Danh sách file đầu ra & đối chiếu toàn vẹn
- **Video chính thức (đã ghép voice + ducked SFX, `-c:v copy` giữ nguyên bit hình Remotion):**
  - `c:\Users\ADMIN\Documents\ChatGPT\gen-video\output\mai-motion.mp4` (`69,255,080` bytes, `169.00s`, `1080x1920`, `30 fps`, AAC `48 kHz` Stereo)
  - Bản đặt tên rõ giọng: `c:\Users\ADMIN\Documents\ChatGPT\gen-video\output\mai-motion-ngoc-huyen-2-0.mp4`
  - Bản giao Google Drive nhánh Empire: `H:\My Drive\VIDEO GEN EMPIRE\Mai-Motion-NgocHuyen2.0-2026-11-18\Mai-Motion-TiengAnh9-NgocHuyen2.0-TikTok.mp4`
  - **SHA-256 đối chiếu khớp cả 3 bản:** `553c4332c31b0ddcc0801d22d116791a0f185cfee8e2b400c15841b62034cb3d`
  - **Giải mã khung hình thật (`tools/mp4_sheet.py`):** `0` lỗi decode trên toàn bộ `169.0s` (`output/mai-motion-review/sheet.jpg`).
- **Bản sao lưu video gốc chỉ có SFX (chưa lồng voice):**
  - `c:\Users\ADMIN\Documents\ChatGPT\gen-video\work\english9-motion\mai-motion-sfx-only.bak.mp4`
- **Kịch bản & bảng 36 mốc khóa khung hình:**
  - `c:\Users\ADMIN\Documents\ChatGPT\gen-video\projects\english9-motion\VOICE.md`
  - `c:\Users\ADMIN\Documents\ChatGPT\gen-video\projects\english9-motion\mai_motion_cues.json`
  - `c:\Users\ADMIN\Documents\ChatGPT\gen-video\projects\english9-motion\build_mai_voice.py`
- **Phụ đề, Audio lẻ 48 kHz & Trang duyệt từng câu (`review.html`):**
  - Phụ đề `.srt`: `c:\Users\ADMIN\Documents\ChatGPT\gen-video\output\mai-motion.srt`
  - Trang nghe đối chiếu từng câu + take dự phòng: `D:\AI\VoiceStudio\outputs\mai-motion-ngoc-huyen-2-0\review.html`
  - Manifest số đo máy đầy đủ: `D:\AI\VoiceStudio\outputs\mai-motion-ngoc-huyen-2-0\manifest.json`
  - File voice thuần (chưa trộn SFX): `D:\AI\VoiceStudio\outputs\mai-motion-ngoc-huyen-2-0\voice_48k.wav` (24-bit) & `voice_48k.mp3` (192 kbps)
  - File master mix (voice + ducked SFX): `D:\AI\VoiceStudio\outputs\mai-motion-ngoc-huyen-2-0\mai_motion_master_mix_48k.wav`
- **Nguồn giọng & Cảnh báo bản quyền:**
  - Hồ sơ giọng: `D:\AI\VoiceStudio\voices\ngoc-huyen-2-0\profile.json` (`prompt_48k.wav`)
  - Link mẫu nghe chính thức đúng phiên bản Vbee Ngọc Huyền 2.0: `https://vbee.s3.ap-southeast-1.amazonaws.com/audios/demo/vbee/hn_female_ngochuyen_full_24k-st.mp3`
  - **Lưu ý bản quyền (`license_warning` trong `manifest.json`):** Giọng được clone từ mẫu demo Vbee; nếu xuất bản thương mại cần xác nhận quyền API Vbee hoặc thay bằng giọng thu có sự đồng ý.

### 1.2. Bảng số đo máy tổng hợp (`manifest.json`)

| Chỉ số đo tự động | Giá trị thực đo | Ghi chú kỹ thuật |
|---|---|---|
| Số mốc cảnh (`cues`) / Số câu (`chunks`) | `36` mốc / `39` câu | Khóa cứng mốc bắt đầu `actual[0] == window[0]` ở cả `36/36` mốc (sai số tích lũy `0.0 ms`). |
| Tốc độ cơ sở (`base_tempo`) | `1.15x` (WSOLA giữ cao độ) | `31/36` mốc chạy đúng `1.15x`; `5/36` mốc dày chữ tự nén nhẹ cục bộ (`03_wh_f1`: `1.204x`, `06_wh_u2`: `1.165x`, `07_wh_t1`: `1.154x`, `10_dbl_f1`: `1.269x`, `12_dbl_i1`: `1.243x`, `28_cond_n3`: `1.275x`, `33_swap_2`: `1.273x` — toàn bộ `<= 1.28x`, không mốc nào chạm trần `1.35x`). |
| Độ lớn âm thanh Stereo (`integrated_lufs`) | **`-14.3 LUFS`** | Áp luật pan trung tâm `-3.0 dB` (`* 0.708`) cho voice + envelope ducking `45%` trên track SFX (`remotion/public/english9-motion-sfx.wav`). |
| Đỉnh biên độ (`peak_linear`) | `0.862` (`-1.29 dBFS`) | Không chạm ngưỡng clipping `0 dBFS`. |
| Điểm trung bình (`mean_score`) / `mean_cer` | `95.09 / 100` · CER `0.0155` | `27/39` câu đạt `98.0 – 100.0` điểm (`cer = 0.0` ở `25/39` câu). |
| Độ tương đồng màu giọng (`ECAPA-TDNN`) | Trung bình **`0.7033`** (min `0.4951`) | `38/39` câu đạt `>= 0.578`; duy nhất câu `#15` (`15_pv1`) đạt `0.4951` (xem bảng chi tiết mục 1.3). |

### 1.3. Giải trình minh bạch toàn bộ 12 câu nằm trong `needs_review_chunks_1based`

Trong `manifest.json`, danh sách `needs_review_chunks_1based` ghi nhận 12 câu (`[1, 2, 3, 7, 8, 10, 15, 16, 18, 28, 31, 32]`). Đối chiếu từng câu theo `asr_text` thực tế của Whisper:

#### Nhóm A — 4 câu bị phạt giả do bộ chuẩn hóa ASR cũ (không phải lỗi đọc tiếng Việt)
1. **Câu `#1` (`01_hook`, điểm `48.0`, ECAPA `0.83`):** Whisper nghe `"Sắp thi giữa kỳ tiếng Anh 9 rồi, cùng mình lấy chọn điểm 10 với 5 chủ điểm từ Unit 1 đến 3 nha."` — khớp nghĩa hoàn toàn, nhưng `qa.py` cũ tách nhầm `"3 nha"` thành `"ba nờ hát a"` (`+3` lỗi giả) và đổi số `"1"`, `"3"` thành `"một"`, `"ba"` lệch với chữ `"one"`, `"three"` trong `<en>` (`+2` lỗi giả), cộng `0.2` đồng âm Bắc `'trọn'→'chọn'`. *(Lỗi `"3 nha" → "ba nờ hát a"` đã được vá triệt để trong `voice_studio/qa.py` ở Phần 2).*
2. **Câu `#16` (`16_pv2`, điểm `80.0`, ECAPA `0.5933`):** Whisper nghe `"Thức dậy là get up. I get up at 6 a.m."` (chứng minh TTS đọc chuẩn `"six a.m."`), nhưng `qa.py` bung `"6"` → `"sáu"` và `"m"` → `"mờ"` khi so chuỗi.
3. **Câu `#7` (`07_wh_t1`, điểm `90.0`, ECAPA `0.6659`):** Từ đồng âm tiếng Anh `'know'` được Whisper chép thành `'no'`.
4. **Câu `#18` (`18_pv4`, điểm `80.0`, ECAPA `0.6006`):** Khác khoảng trắng chính tả `'break down'` vs `'breakdown'`.

#### Nhóm B — 8 câu có ghi chú phát âm từ đơn tiếng Anh hoặc ECAPA thấp cần người nghe kiểm tra khi nghiệm thu
5. **Câu `#15` (`15_pv1`, `seed=833`, điểm `96.51`):** Whisper nghe khớp 100% (`"Nghĩa nhìn vào dùng. Look at. Look at the board, please."`, `cer = 0.0`), nhưng câu ngắn `2.4s` ở chế độ `bilingual_splice` có `timbre_similarity = 0.4951 < 0.55` và `1` mẫu chạm ngưỡng `0.992` trước khi qua mastering.
6. **Câu `#2` (`02_card1`), `#3` (`03_wh_f1`), `#8` (`08_wh_t2`):** Chạy `bilingual_ref`, âm cuối của từ đơn `<en>verb</en>` được Whisper phiên âm thành `'vớp'` (riêng câu `#8` có thêm `'why' → 'oai'` và `'sa' → 'xa'`).
7. **Câu `#10` (`10_dbl_f1`):** Cụm `"...bắt đầu bằng từ <en>The</en> đi với..."` được Whisper nghe thành `"từ từ đi với"` (`'the' → 'từ'`).
8. **Câu `#28` (`27_cond_n2`), `#31` (`30_mod_1`), `#32` (`31_mod_2`):** Các từ ngữ pháp đơn lẻ nằm rải rác trong câu dài (`bilingual_ref`): `'if' → 'íp'` (`#28`), `'might' → 'mike'` (`#31`), `'should' → 'shoot'` (`#32`). Nếu người nghe thấy câu nào chưa ưng tai, có thể chạy lại riêng câu đó bằng `.\voice_studio\vs.ps1 dub projects\english9-motion\mai_motion_cues.json --resynth <cue_id>`.

---

## 2. Chi Tiết 4 Hạng Mục Chốt Chặn Đã Đưa Vào Code (`voice_studio/`)

| STT | Vấn đề thực tế phát sinh khi làm `mai-motion` | Cơ chế khóa cứng đã cài trong code | Vị trí mã nguồn |
|---:|---|---|---|
| **1** | Dấu chấm câu nằm bên trong `<en>look at. Look at the board, please.</en>` bị `RE_SENT_BOUNDARY.split()` cắt làm 2 câu, để lại thẻ mồ côi `</en>` khiến TTS đọc thành tiếng *"Nhỏ hơn slash EN lớn hơn"*. | Che chắn toàn bộ khối `<en>...</en>` và `<math>...</math>` bằng placeholder `__SENTTAG{i}__` trước khi tách câu theo dấu chấm, rồi khôi phục nguyên vẹn sau khi tách. | `voice_studio/chunker.py` (`L383–L397`) |
| **2** | Chữ số bên trong `<en>I get up at 6 a.m.</en>` đi qua bộ chuẩn hóa tiếng Việt `sea-g2p` bị bung thành tiếng Việt *"sáu a mờ"*; nếu còn sót thẻ lẻ `<en>`/`</en>` sẽ bị đọc thành chữ. | Tự động đổi số nguyên độc lập `0..100` bên trong `<en>...</en>` sang chữ Tiếng Anh (`six`), bọc `<en>` bằng token thuần chữ cái hệ 26 (`qxzblockaqxz`, không chứa chữ số để `sea-g2p` không bung nhầm), và lọc bỏ mọi thẻ mồ côi `</?(?:en\|math)>`. | `voice_studio/normalizer.py` (`L516–L637`) |
| **3** | Cụm tiếng Việt thường đi sau chữ số (`"từ 1 đến 3 nha"`, `"5 em"`) bị `_expand_asr_spoken_equivalents()` hiểu nhầm là ký hiệu đại số/đơn vị và đánh vần thành `"ba nờ hát a"`, gây phạt sai `syllable_errors` và ép GPU sinh lại vô ích. | Trong `_expand_num_suffix()`, giữ nguyên từ viết thường cách dấu khoảng trắng sau số nếu là âm tiết tiếng Việt hợp lệ (`is_plausible_vietnamese_ascii_syllable`), trong khi vẫn bung đầy đủ các đơn vị đo (`343m`, `54 km`, `20s`, `5g`) và biến đại số viết hoa (`4AC`). | `voice_studio/qa.py` (`L138–L150`) |
| **4** | Lồng tiếng cho video dựng sẵn nếu chạy `speak` nối liền 1 file sẽ trôi lệch hình; nhân đôi mono `-14 LUFS` sang stereo không hạ `-3 dB` làm vọt lên `-11.3 LUFS`; câu mở đầu bằng `<en>...</en>` kẹp 1–3 từ Việt ngắn trước `<en>` dài dễ bị kéo giọng *"là bị ốm" → "Labi Om"*; chạy `--resynth` không đổi seed sẽ lặp lại đúng waveform cũ. | Xây dựng module `voice_studio/dubbing.py` + lệnh CLI `.\voice_studio\vs.ps1 dub <cues.json>`:<br>• **`audit_cues()` (`--audit-only`):** Kiểm chồng lấp mốc thời gian, dự báo tỷ lệ lấp đầy cửa sổ ở `base_tempo`, cảnh báo ký hiệu `S + V`, cảnh báo quên bọc `<en>to verb</en>`, và cảnh báo cấu trúc 3 vế `<en>... + 1..3 từ Việt + <en> dài` khuyên đổi sang 2 vế `bilingual_splice`.<br>• **`dub_video_from_spec()`:** Khóa từng mốc `[t0, t1]` trên nền `room_tone`, tự nén WSOLA cục bộ nếu câu hơi dài, ghi nhận `clipped_ms` + cảnh báo rõ nếu chạm biên mốc kế tiếp, lưu `chunk_cache` theo SHA-1 (`voice_id\|engine\|style_preset\|lora\|text`), tự cộng bước nhảy seed (`prev_seed + 613`) khi gọi `--resynth <cue_id>`, xuất đủ `cue_timings` + `chunk_details` vào `manifest.json`.<br>• **`mix_voice_and_sfx()`:** Áp chuẩn `-3.0 dB` pan law (`* 0.708` → `-14.3 LUFS` Stereo) + envelope ducking `10 ms` mượt trên track SFX. | `voice_studio/dubbing.py` (`L1–L737`), `voice_studio/cli.py` (`L142–L165`, `L320–L335`) |

---

## 3. Danh Sách Tài Liệu `.md` & Bộ Skill Đã Cập Nhật + Đồng Bộ

1. `AGENTS.md` (`L25–L36`): Bổ sung mục **`## Quy chuẩn Xử lý Voice 48 kHz (ViVoice Studio) & Lồng Tiếng Video TikTok`** (phân nhánh rõ video dựng mới `vidgen build` vs video cố định mốc thời gian `vs.ps1 dub`, quy tắc 2 vế `bilingual_splice`, bọc từ tiếng Anh ngắn trùng mặt chữ Việt `<en>to verb</en>`, `<en>can</en>`, `<en>may</en>`, viết rõ `S + V`, đọc kiểm `manifest.json` và dùng `--resynth`).
2. `CLAUDE.md` (`L16`): Bổ sung hướng dẫn gọi `.\voice_studio\vs.ps1 dub <cues.json>` (`--audit-only` trước khi chạy GPU).
3. `skills/gen-video/SKILL.md` (`L57–L60`, `L194–L195`): Bổ sung tùy chọn `--voice studio:<id>` và mục **`Lồng tiếng khóa mốc thời gian cho video đã dựng sẵn (ViVoice Studio Dubbing)`**.
4. Đồng bộ qua `.\.venv\Scripts\python.exe tools\sync_skills.py` (`504` file khớp SHA-256) sang:
   - `.claude/skills/gen-video/SKILL.md`
   - `.codex/skills/gen-video/SKILL.md`
   - `.agents/skills/gen-video/SKILL.md`
5. `docs/VOICE-STUDIO-HUONG-DAN.md`: Bổ sung mục **`4.4b`** (`L226–L241`, hướng dẫn CLI `vs.ps1 dub`) và mục **`5.1.7`** (`L305–L309`, quy tắc 2 vế `bilingual_splice` & từ đồng hình Việt–Anh).
6. `voice_studio/README.md` (`L53–L56`), `HUONG-DAN-SU-DUNG.md` (`L80–L82`), `README.md` (`L90–L91`): Cập nhật ví dụ lệnh `vs.ps1 dub`.

---

## 4. Kết Quả Chạy Kiểm Thử Tự Động & Các Giới Hạn Còn Tồn Tại (Để Claude Đối Chiếu)

### 4.1. Lệnh kiểm thử đã chạy và kết quả thực tế (lúc 18:06 – 18:12 ngày 18/11/2026)

1. **Bộ test trực tiếp của `voice_studio` có chứa test mới cho phần này (`test_voice_studio.py`):**
   ```powershell
   D:\AI\VoiceStudio\.venv\Scripts\python.exe -m pytest voice_studio/tests/test_voice_studio.py -q --basetemp="D:\AI\VoiceStudio\temp\pytest"
   ```
   - **Kết quả:** **`11 passed` trong `35.64s`** (gồm 2 bài test mới: `test_bilingual_tag_shielding_and_dub_linter` kiểm tách câu `<en>`, bung số `6 a.m.` → `six a.m.`, không đánh vần `3 nha`, linter `audit_cues`; và `test_dub_video_from_spec_cache_resynth_and_stereo_pan_lufs` kiểm luồng end-to-end tạo MP4, `chunk_cache`, bước nhảy seed khi `--resynth`, LUFS stereo và `manifest.json`).
2. **Kiểm tra linter thực tế trên cấu hình 36 mốc của `mai-motion`:**
   ```powershell
   .\voice_studio\vs.ps1 dub projects\english9-motion\mai_motion_cues.json --audit-only
   ```
   - **Kết quả:** `ok: true`, `cues_count: 36`, `errors: []`, phát hiện đúng `4` cảnh báo cấu trúc 3 vế (`[18_pv4]`, `[19_pv5]`, `[21_pv7]`, `[22_pv8]`).
3. **Đồng bộ skill đa agent:**
   ```powershell
   .\.venv\Scripts\python.exe tools\sync_skills.py
   ```
   - **Kết quả:** `Synced 12 skills + commands (504 verified files) -> .claude/, .codex/ & .agents/ OK`.
4. **Tình trạng các file test khác trong workspace (ngoài phạm vi sửa đổi của phần này):**
   - Toàn bộ thư mục `voice_studio/tests/` (`48` test trên 3 file): `47 passed, 1 failed` — bài fail duy nhất là `test_clone_quality.py::test_english_whisper_spelling_quirks_do_not_trigger_false_retry_while_vi_tones_still_do` do một phiên làm việc song song khác trong workspace vừa siết hàm `_en_phonetic_skeleton` cho cặp `'to' → 'tool'` (theo mục `V3` của `DANH-GIA-NANG-CAP-VOICE-STUDIO-2026.md`) nhưng chưa cập nhật kỳ vọng trong `test_clone_quality.py`.
   - Bộ test tổng `.\.venv\Scripts\python.exe -m pytest -q -m "not integration"`: `191 passed, 2 failed` (`tests/test_preprod.py` và `tests/test_spec.py` thuộc nhánh `studio_hub` / `vidgen/spec`, không liên quan tới `voice_studio`).

### 4.2. Ba giới hạn kỹ thuật còn tồn tại (chưa giải quyết triệt để ở cấp engine)

1. **Số lớn `> 100` hoặc số thập phân/năm bên trong `<en>...</en>`:** Bộ chuyển số sang chữ Tiếng Anh trong `normalizer.py` hiện mới bao phủ số nguyên độc lập `0..100` (đủ cho giờ giấc, số thứ tự bài học `Unit 1..12`, điểm số); với năm (`<en>in 2026</en>`) hoặc số thập phân trong câu tiếng Anh vẫn nên viết chữ Tiếng Anh tường minh.
2. **Đối chiếu số giữa kịch bản `<en>` và chữ số Whisper trả về trong `qa.py`:** Khi kịch bản viết `<en>six a.m.</en>` hoặc `<en>Unit one</en>`, TTS đọc đúng tiếng Anh nên Whisper chép thành `"6 a.m."` / `"Unit 1"`, nhưng hàm `_expand_asr_spoken_equivalents()` hiện chạy `sea-g2p` tiếng Việt lên chuỗi ASR khiến `"6"` biến thành `"sáu"` và báo lỗi giả trong `qa_notes`.
3. **Câu liệt kê nhiều từ đơn tiếng Anh xen kẽ tiếng Việt (`> 2` vế):** Các câu dạng `<en>will</en> là..., <en>may</en> là..., <en>might</en> là...` có từ 5–7 span ngôn ngữ nên không ghép theo `bilingual_splice` 2 vế được mà phải chạy qua `voxcpm2:bilingual_ref`; ở chế độ này đôi lúc phụ âm cuối tiếng Anh (`verb`, `might`, `should`) vẫn cần quay lại seed bằng `--resynth` và kiểm tra bằng tai người nghe.


---

## 5. Kết Quả Nghiệm Thu (Claude, 18/11/2026 khoảng 18:55)

**Trạng thái: BẢN NHÁP CHỜ NGHE DUYỆT — chưa nghiệm thu.** Lý do: còn câu bị máy đánh dấu ở phần audio mới, giọng `ngoc-huyen-2-0` có `license_warning` (clone từ mẫu demo Vbee), và chưa có kết quả người nghe cho bản mới.

### 5.1. Bản đang chờ duyệt

- `output/mai-motion.mp4` (SHA-256 bắt đầu `7a083255d408d734`, ghi lúc 18:48) và `output/mai-motion.srt`: bản **"cuối kỳ (Phần 1)"**, do phiên `gen-video-fc` **ghép audio**. Chỉ lấy bản sinh mới ở các đoạn [0–13,55 s], [35,30–39,65 s], [151,57–159,475 s], [163,45–169 s]; phần còn lại giữ audio cũ mà theo `gen-video-fc` là người dùng đã duyệt. Crossfade 30 ms; script: `projects/english9-motion/splice_cuoiky.py`.
- Số đo bản ghép: −14,3 LUFS, đỉnh −1,3 dBFS.
- Bản dub toàn bộ: `work/english9-motion/mai-motion.fulldub-cuoiky.*`. Bản trước khi đổi: `work/english9-motion/mai-motion.before-cuoiky.*`.
- **Lưu ý:** `D:\AI\VoiceStudio\outputs\mai-motion-ngoc-huyen-2-0\manifest.json` và `review.html` hiện phản ánh **bản dub toàn bộ**, không phải bản ghép.
- **Bản trên Drive** (`H:\My Drive\VIDEO GEN EMPIRE\...\Mai-Motion-TiengAnh9-NgocHuyen2.0-TikTok.mp4`, SHA `553c4332…`) vẫn là **bản "giữa kỳ" cũ**, chưa được thay. Thay hay gắn nhãn nháp là quyết định của người dùng.

### 5.2. Đối chiếu các khẳng định ở mục 1–4 (bản 16:32)

| Khẳng định | Kết quả kiểm |
|---|---|
| SHA-256 trùng nhau ở 3 bản | **Đúng** với bản 16:32 (`553c4332…`) |
| −14,3 LUFS, đỉnh −1,29 dBFS | **Đúng** (ebur128: −14,3 LUFS, −1,3 dBFS) |
| Không mốc nào tràn cửa sổ | **Đúng** (0/36 tràn) |
| Phụ đề không lọt thẻ | **Đúng** (0 thẻ `<en>`/`[...]`) |
| "`5/36` mốc nén cục bộ" | **Sai số đếm:** báo cáo liệt kê 7 mốc và manifest cũng cho **7/36** mốc có `tempo_used > 1.15` (cao nhất 1,275×) |
| Nhóm A là phạt oan | Đúng với #7, #16, #18 (bộ chấm bắt sai); #1 là do Whisper ghi chữ số nên không phân biệt được "three"/"ba" |
| Bộ test | Thay đổi theo thời điểm vì nhiều phiên sửa song song. Lúc 18:52: `voice_studio/tests` **63/63 pass**, bộ test repo **197/197 pass** |

### 5.3. Số đo máy của 6 câu đã đổi (bản dub toàn bộ, theo `gen-video-fc`)

| Cue | Điểm / lỗi âm tiết | ECAPA | Ghi chú |
|---|---|---|---|
| `01_hook` | 78 / 2,2 | — | Whisper nghe "trọn" → "chọn" (chính tả vùng miền) và "u nít" → "unit" (đúng ý người dùng). **Cần nghe** |
| `02_card1` | 100 / 0 | 0,599 | |
| `03_wh_f1` | 100 / 0 | 0,745 | |
| `08_wh_t2` | 88 / 1,2 | 0,783 | `why` → "oai", `sa` → "xa". **Cần nghe** |
| `34_recap_1` | 98 / 0,2 và 100 / 0 | 0,754 / 0,728 | "tu vớp" được Whisper nghe đúng |
| `36_outro` | 100 / 0 và 100 / 0 | 0,692 / 0,603 | |

Các đoạn giữ audio cũ vẫn chứa những câu máy từng đánh dấu ở bản 16:32: `know` → "no" (#7), `the` → "từ" (#10), ECAPA 0,495 + 1 mẫu chạm ngưỡng (#15), #16, #18, `if` → "íp" (#28), `might` → "Mike" (#31), `should` → "shoot" (#32). Nếu người dùng đã nghe và chấp nhận các câu này thì giữ nguyên (tai người quyết định); nếu chưa, nên nghe lại, nhất là `might`/`should` vì đây là video dạy modal verbs.

### 5.4. Đã sửa trong vòng nghiệm thu này

1. **`voice_studio/dubbing.py` — cache đúng nghĩa** (test mới: `voice_studio/tests/test_dubbing_cache.py`, 5 test):
   - Khoá cache gồm văn bản đã chuẩn hoá (sau từ điển phát âm), thẻ đạo diễn, engine/preset/LoRA và **dấu vân tay giọng** (mtime của prompt/reference/prompt bank/LoRA, `prompt_text`). Sửa từ điển hoặc nâng cấp giọng thì đúng các câu liên quan được sinh lại. Sửa metadata như `rights_confirmed` thì **không** làm sinh lại.
   - Mục cache theo khoá cũ được **nhận lại một lần** (đổi sang khoá mới, xoá bản cũ), nên các câu đã duyệt không bị đọc lại khi nâng cấp code.
   - Bản lấy từ cache được **chấm lại** khi mã `qa.py` thay đổi.
   - `--resynth <cue>` dùng bản mới nhưng **giữ bản cũ làm phương án dự phòng** trong `review.html`, và cảnh báo nếu bản mới điểm thấp hơn.
   - `manifest.json` có thêm mục `cache` (`reused`, `synthesized`, `adopted_legacy`, `rescored`, `voice_fingerprint`, `qa_version`).
2. **Test chập chờn khi nhiều phiên chạy cùng lúc:**
   - Bỏ `--basetemp` cố định ở `pyproject.toml`. `tests/conftest.py` và `voice_studio/tests/conftest.py` mới cho mỗi lần chạy một thư mục tạm đánh số riêng, vẫn trên `work/` và ổ `D:`.
   - Trước khi sửa: 2/3 lượt chạy song song lỗi. Sau khi sửa: 8/8 lượt pass; hai bộ `voice_studio` chạy song song đều pass.
3. **`AGENTS.md` (mục Voice), `skills/gen-video/SKILL.md`, `docs/VOICE-STUDIO-HUONG-DAN.md`** (đã đồng bộ sang `.claude/`, `.codex/`, `.agents/`):
   - Thêm điều kiện quyền dùng giọng: video xuất bản chỉ dùng giọng có `rights_confirmed`; giọng có `license_warning` vẫn làm khi người dùng chỉ định, nhưng phải nêu cảnh báo và gắn nhãn bản nháp.
   - Thêm quy tắc trạng thái bàn giao: còn `needs_review` hoặc `license_warning`, hoặc chưa có người nghe, thì ghi "bản nháp chờ nghe duyệt".
   - Bỏ khẳng định chưa kiểm chứng "1,15× không méo giọng".
   - Đổi ví dụ mẫu sang `empire-nam`.
   - Thêm lựa chọn **viết phiên âm Việt** (`tu vớp`, `U nít một đến ba`) bên cạnh bọc `<en>`, theo lựa chọn của người dùng.

### 5.5. Còn mở

- **Người dùng nghe duyệt** bản ghép, ưu tiên `01_hook`, `08_wh_t2` và các mốc nén trên 1,2× (`03_wh_f1`, `10_dbl_f1`, `12_dbl_i1`, `28_cond_n3`, `33_swap_2`).
- **Quyền dùng giọng `ngoc-huyen-2-0`:** xin license Vbee, hoặc đổi sang giọng đã có đồng ý (ví dụ `empire-nam` hoặc giọng giáo viên).
- **Bản trên Drive:** thay bằng bản mới, hay gắn nhãn nháp.
- **Lần dub "cuối kỳ" không dùng được cache nào** ("0 cache, 39 sinh mới"), nên các câu không đổi bị đọc lại và phát sinh lỗi mới; phiên `gen-video-fc` đã khắc phục bằng cách ghép audio. Từ nay cache v2 sẽ giữ được các câu không đổi, miễn là văn bản đã chuẩn hoá và hồ sơ giọng không đổi. Nếu bộ chuẩn hoá hoặc cách chia câu thay đổi (đang có phiên khác sửa `normalizer.py`/`chunker.py`), văn bản chuẩn hoá có thể khác, và câu đó sẽ bị sinh lại. Khi đó dùng cách ghép audio như lần này để giữ bản đã duyệt.
- **Tốc độ:** 1,15× được áp cho mọi mốc, kể cả mốc còn dư 1,4–1,9 s; 9/36 mốc kết thúc sát mốc sau (< 0,15 s). Có nên đổi sang tốc độ thích ứng theo từng mốc hay không, cần quyết theo kết quả nghe.
