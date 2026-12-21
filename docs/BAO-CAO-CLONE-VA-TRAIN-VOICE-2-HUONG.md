# Báo Cáo Kỹ Thuật & Hồ Sơ Khắc Phục Sau Phản Biện (v2): Chiến Lược Kép Nhân Bản Giọng Đọc Tiếng Việt

- **Ngày cập nhật:** 18/11/2026 (Bản v2 — Đã khắc phục toàn bộ phát hiện từ [`docs/PHAN-BIEN-CLONE-VA-TRAIN-VOICE-2-HUONG.md`](./PHAN-BIEN-CLONE-VA-TRAIN-VOICE-2-HUONG.md))
- **Dự án:** `gen-video` (`voice_studio/` + `colab/`)
- **Mục đích tài liệu:** Hồ sơ kỹ thuật đối chiếu đầy đủ **Hướng 1 (Multi-Style Instant Clone `45s–2p`)** và **Hướng 2 (Single-Speaker LoRA `10–20p`)**, kèm số liệu thực đo trên giọng người thật (`v2-pool`), ma trận xử lý từng điểm phản biện P0/P1/P2 của Claude, và kết quả kiểm thử tự động trên dữ liệu thực.

---

## 1. Tóm tắt Kiến trúc Kép Sau Hiệu Chỉnh

| Tiêu chí | **Hướng 1: Multi-Style Instant Clone (IVC Local)** | **Hướng 2: Single-Speaker LoRA (PVC Colab → Local)** |
|---|---|---|
| **Thời lượng đầu vào** | **45 giây – 2 phút** *(4–8 câu đa sắc thái của 1 người)* | **10 – 20 phút** *(80–180 câu rời `2,5–12,8s`, cộng dồn từ nhiều video/bài giảng)* |
| **Cơ chế hoạt động** | **Inference-time ICL (0 bước train):** Chặn cứng `reference_48k.wav <= 18,0s` (`~112` patch ẩn `VoxCPM2`) tại thung lũng lặng + chuẩn hóa độ lớn âm lượng Voiced RMS giữa **4 ngăn câu mồi (`prompt_bank`: `calm`, `energetic`, `question`, `bilingual`)** theo Voiced Semitone MAD (`st_mad`). | **Fine-tune LoRA (`r=32, alpha=32`, 384 tensors trên `base_lm` + `dit`):** Tách `train`/`val` **0% rò rỉ `ref_audio`**, lịch bước theo epoch (`12–18 epochs` tại `effective_batch=8`), `15%` English Replay khác speaker giữa `train`/`val`, và khóa cổng xuất bản đa seed (`3 seeds`). |
| **Bảo vệ thuần khiết người nói** | `ECAPA-TDNN >= 0.65` (**Fail-closed** mặc định nếu thiếu encoder hoặc `0` đoạn đạt ngưỡng; sao lưu `backup_prev/` và bảo toàn transcript gốc khi `upgrade-voice`). | `ECAPA-TDNN >= 0.65` (**Fail-closed** + cảnh báo bắt buộc `--anchor-voice` cho kênh pha TTS) + lọc ảo giác Whisper (`language="vietnamese"`, blacklist YouTube/Amara, `zlib <= 2.30`). |
| **Chi phí & Thời gian** | **`0đ` · ~15 giây** xử lý local | **`~15–25 phút`** trên Google Colab (`L4 24GB` / `A100`), sau đó chạy local `0đ` |

---

## 2. Ma Trận Xử Lý Triệt Để 10 Phát Hiện Phản Biện (`P0` / `P1` / `P2`)

### 2.1. Nhóm `P0` — Chặn Hồi Quy Sản Xuất, Mất Dữ Liệu & Overfitting Nặng

1. **[P0-1] Khóa cổng xuất bản Colab & kiểm chứng chữ ký SHA-256 khi tự nạp LoRA (`voice_studio/lora_gate.py`, `voice_studio/pipeline.py`, `colab/VoxCPM2_VN_LoRA_Studio.ipynb`):**
   - **Nguyên nhân cũ:** Notebook Colab vẫn đóng gói `voxcpm2_vn_lora_ready.zip` kể cả khi `passing_ckpts` rỗng; biểu thức kiểm tra từ khóa Tiếng Anh lỏng lẻo (`'empire' in bi_asr and ('look forward' in bi_asr or 'verbs' in bi_asr)`) để lọt các lỗi phát âm thật như `"Freser/Fraser Verbs"` và `"Look Forward Tool"`; phía local tự nạp bất kỳ thư mục nào có `lora_weights.safetensors`.
   - **Đã khắc phục:**
     - Tạo module mới [`voice_studio/lora_gate.py`](../voice_studio/lora_gate.py):
       - `check_bilingual_keywords()`: Kiểm tra khớp nguyên cụm bằng regex ranh giới từ (`\bempire\s+team\b`, `\bphrasal\s+verbs?\b`, `\blook\s+forward\s+to\b`) và chặn trực diện biến âm sai (`fraser|freser|phraser|frezer|frazer`, `forward tool|two|too|tu`, `ampere team|umpire team`).
       - `evaluate_checkpoint_against_base()`: Chuẩn hóa số liệu đối xứng (`103°C` $\leftrightarrow$ `một trăm linh ba độ xê`, `98%` $\leftrightarrow$ `chín mươi tám phần trăm`) qua `voice_studio.qa`, chấm lỗi âm tiết có dấu tiếng Việt, độ lệch thời lượng và độ tụt `ECAPA cosine` so với Base.
       - `is_lora_dir_approved()`: Chặn cứng mọi thư mục có `README-QA-FAILED.txt`, thiếu `training_report.json`, `gate_passed != True` hoặc lệch mã băm `weights_sha256` của `lora_weights.safetensors`.
     - Trong [`voice_studio/pipeline.py`](../voice_studio/pipeline.py) (`_auto_discover_lora`) và [`voice_studio/collector.py`](../voice_studio/collector.py) (`_resolve_approved_warm_start`): Chỉ tự gắn LoRA hoặc Warm-Start khi `is_lora_dir_approved()` trả về `(True, ...)`; nếu truyền `--lora` trỏ tới thư mục có `README-QA-FAILED.txt` sẽ raise `RuntimeError` ngay lập tức.
     - Trong Cell 4 [`colab/VoxCPM2_VN_LoRA_Studio.ipynb`](../colab/VoxCPM2_VN_LoRA_Studio.ipynb): Chấm trên **tập kiểm định độc lập `val.jsonl`** qua **3 seeds (`[42, 107, 211]`)** kèm đúng chuỗi điều khiển sản xuất `(Clear natural Vietnamese speech with accurate American English pronunciation on English words, steady pace) ...`. Nếu `not passing_ckpts`, **xóa/không tạo `voxcpm2_vn_lora_ready.zip`**, chỉ xuất gói chẩn đoán `voxcpm2_lora_QA_FAILED_diagnostics.zip` **không chứa weights**.

2. **[P0-2] Chấm dứt Overfitting `160–240 epochs` bằng công thức bước theo Epoch (`voice_studio/collector.py`, `colab/VoxCPM2_VN_LoRA_Studio.ipynb`):**
   - **Nguyên nhân cũ:** `train_voxcpm_finetune.py` tiêu thụ `batch_size * grad_accum_steps = 16` mẫu mỗi step, nên `steps = max(600, 10 * N)` đẩy tập dữ liệu 10–15 phút (`~100–130` mẫu) lên tới **90–160+ epochs**, gây học thuộc lòng và suy thoái khả năng khái quát hóa câu mới.
   - **Đã khắc phục:** Đặt cố định `effective_batch = 8` (`batch_size: 2, grad_accum_steps: 4` trên GPU `>= 18 GB`; tự chuyển thành `batch_size: 1, grad_accum_steps: 8` trên GPU `< 18 GB` ở Cell 3 để giữ nguyên số mẫu/step), tính `rec_steps` theo mục tiêu **`18 epochs`** từ đầu (`12 epochs` khi có Warm-Start chuẩn), kẹp trong khoảng `[80, 600]` steps (`~250–360 steps` cho 15 phút dữ liệu sạch, lưu 4 mốc checkpoint ở `25% / 50% / 75% / 100%`).

3. **[P0-3] Chặn xóa nhầm thư mục người dùng ở `--out-dir` (`voice_studio/collector.py`):**
   - **Nguyên nhân cũ:** `shutil.rmtree(ds_dir)` xóa trắng toàn bộ thư mục nếu người dùng truyền nhầm `--out-dir` vào thư mục đang chứa dữ liệu khác.
   - **Đã khắc phục:** Thay bằng `_prepare_safe_dataset_dir(ds_dir)` — chỉ cho phép tạo mới, ghi vào thư mục rỗng, hoặc dọn các file chuẩn của gói LoRA cũ khi thư mục có `dataset_info.json` và **không chứa bất kỳ file/thư mục lạ nào** (ngược lại raise `ValueError` giữ nguyên toàn bộ file của người dùng).

---

### 2.2. Nhóm `P1` — Chuẩn Hóa Tín Hiệu Thực Tế, Chống Rò Rỉ `Train/Val` & Bảo Vệ Hồ Sơ Giọng

4. **[P1-1] Chặn cứng `reference_48k.wav <= 18,0s` & cân bằng độ lớn âm lượng Voiced RMS giữa 4 ngăn `prompt_bank` (`voice_studio/enroll.py`):**
   - **Nguyên nhân cũ:** Vòng lặp nối `reference_48k.wav` kiểm tra `total_ref_len >= 18.0s` *sau* khi cộng thêm đoạn mới nên thực tế vọt lên `21–28s`; các câu mồi trong `prompt_bank` chưa cân bằng RMS và khi gặp âm bật mạnh (`/p/, /t/, /k/`) bị kéo tụt `2,5 dB` giữa các ngăn.
   - **Đã khắc phục:**
     - Hàm `_truncate_at_quiet_valley()` cắt đúng thung lũng năng lượng thấp nhất để đảm bảo **`reference_duration_sec <= 18.0s` tuyệt đối**.
     - Hàm `_match_prompt_loudness(..., target_voiced_rms=0.145)` kết hợp trần mềm `tanh` trên `0.82` giữ độ lệch Voiced RMS giữa cả 4 file WAV trong `prompt_bank` nằm gọn trong **`<= 0,8 dB`** trên giọng người thật mà không méo đỉnh sóng.

5. **[P1-2] Thay `f0_cv` / `tail_rise` nhiễu bằng Voiced Semitone MAD (`st_mad`) hiệu chuẩn trên 60 câu giọng người thật (`voice_studio/enroll.py`):**
   - **Số liệu thực đo trên 60 câu người thật trong `v2-pool`:** Sau khi lọc mặt nạ hữu thanh (`rms >= 0.5 * median_active_rms` & `spectral_flatness < 0.085`), độ lệch tuyệt đối trung vị theo bán âm `st_mad` có phân phối thực tế **`p10 = 1,49 st` · `p50 = 2,38 st` · `p90 = 3,66 st`**; tốc độ âm tiết đạt **`p10 = 2,82` · `p50 = 3,64` · `p90 = 4,18` âm tiết/giây**.
   - **Đã khắc phục:** `_analyze_prompt_prosody()` đo trực tiếp `st_mad` trên khung hữu thanh sạch; bỏ hoàn toàn `tail_rise` và từ khóa `"không"` cuối câu (tránh nhầm dấu sắc/hỏi tiếng Việt thành câu nghi vấn), chỉ đưa câu vào ngăn `question` khi transcript thực sự kết thúc bằng dấu `?`.

6. **[P1-3] Nâng ngưỡng `ECAPA >= 0.65`, Fail-Closed mặc định & Bảo vệ `upgrade_voice_profile` (`voice_studio/enroll.py`, `voice_studio/collector.py`):**
   - **Số liệu thực đo trên 360 câu của 6 người nói thật trong `v2-pool`:** Cùng một người nói có phân vị thứ 5 đạt `0,74 – 0,86` (thấp nhất `0,655`), trong khi hai người khác nhau cùng giới tính có thể chạm `0,58 – 0,62`.
   - **Đã khắc phục:**
     - Nâng mặc định `min_speaker_sim = 0.65` trên toàn bộ `enroll`, `upgrade-voice`, `prepare-lora`, `collect-lora` và Colab Cell 2B.
     - **Fail-closed:** Nếu thiếu bộ mã hóa `ECAPA-TDNN` (mà không truyền `--allow-unfiltered`) sẽ raise `RuntimeError`; nếu `0` đoạn đạt ngưỡng `0.65` sẽ raise `ValueError` (tuyệt đối không giữ lại toàn bộ câu giọng lạ như cũ).
     - `upgrade_voice_profile()` tự động sao lưu nguyên trạng hồ sơ cũ vào `voices/<id>/backup_prev/` và truyền `trusted_seed_prompt` để **giữ nguyên 100% transcript đã kiểm duyệt tay** (như `empire-nam`), không cho Whisper ghi đè.

7. **[P1-4] Chống ảo giác Whisper (`is_whisper_hallucination`) & ép `language="vietnamese"` (`voice_studio/collector.py`, `colab/VoxCPM2_VN_LoRA_Studio.ipynb`):**
   - Bổ sung `generate_kwargs={"task": "transcribe", "language": "vietnamese", "num_beams": 4}` và hàm `is_whisper_hallucination()` chặn cụm rác phụ đề/outro (`subscribe`, `đăng ký kênh`, `nhấn chuông`, `bấm like`, `cảm ơn các bạn đã xem`, `amara.org`, `phụ đề bởi`, `subtitles by`, `ghiền mì gõ`...), chặn lặp từ/3-gram (`zlib compression_ratio > 2.30`), và loại bỏ đoạn câm/nhiễu nền phẳng (`active_ratio < 0.30` hoặc `spectral_flatness > 0.35`).

8. **[P1-5] Tách `train.jsonl` / `val.jsonl` TRƯỚC khi tạo `ref_pool` (`0%` rò rỉ tham chiếu) & Hợp nhất `lora_prep.py` (`voice_studio/collector.py`, `voice_studio/lora_prep.py`):**
   - **Đã khắc phục:** Chia đều theo bước nhảy (`uniform stride`) trên toàn bộ danh sách câu Tiếng Việt thành `train_vi_items` và `val_vi_items` **trước tiên**, sau đó ghép `ref_audio` hoàn toàn khép kín trong từng tập con; đồng thời chia `en_records` theo **speaker Tiếng Anh tách biệt** (`_split_en_records_by_speaker`). Kết quả: tập file WAV (`audio` $\cup$ `ref_audio`) của `train.jsonl` và `val.jsonl` **rời nhau 100% (`disjoint`)**.
   - Tái cấu trúc [`voice_studio/lora_prep.py`](../voice_studio/lora_prep.py) gọi thẳng `harvest_media_sources()` của `collector.py` (với `english_replay_ratio = 0.15` mặc định), xóa bỏ hoàn toàn sự lệch pha giữa hai lệnh CLI `prepare-lora` và `collect-lora`.

---

### 2.3. Nhóm `P2` — Đính Chính Kiến Trúc `16 kHz` Của `VoxCPM2` & Hồ Sơ Nguồn Mở `Apache-2.0`

9. **[P2-1] Đính chính quan trọng về băng thông đầu vào `16 kHz` của `VoxCPM2`:**
   - Trong kiến trúc `openbmb/VoxCPM2`, bộ `AudioVAEV2` mã hóa mọi âm thanh đầu vào (`audio` khi train và `prompt_wav`/`reference_wav` khi suy luận) ở **`sample_rate = 16.000 Hz`** (`6,25 patch/giây`), chỉ nhánh giải mã (*Decoder*) mới tổng hợp đầu ra ở **`out_sample_rate = 48.000 Hz`**.
   - **Hệ quả thực tiễn rất lớn:** Các kho dữ liệu Tiếng Việt mở có giấy phép thương mại sạch **`Apache-2.0`** lưu ở `16 kHz` như **`SEACrowd/bud500`** và **`NhutP/VietSpeech`** **không hề bị thiệt băng thông đầu vào** đối với `VoxCPM2`! Chỉ cần lọc SNR (`>= 24 dB`), độ vang và gom cụm đơn người nói bằng `ECAPA >= 0.65`, đây là nguồn dữ liệu hợp pháp thương mại hoàn hảo thay thế cho `VieNeu-TTS-140h` (vốn vướng xung đột metadata `CC-BY-NC-4.0` và có hiện tượng nhiều mã chương sách như `jellyfish1010_0065` / `0094` cùng một người đọc).

10. **[P2-2] Ghim cứng commit `OpenBMB/VoxCPM` trên Colab:**
    - Cell 1 của [`colab/VoxCPM2_VN_LoRA_Studio.ipynb`](../colab/VoxCPM2_VN_LoRA_Studio.ipynb) đã ghim chính xác commit `300e4260b509066151d623dc9c0aa922cf82232b`, đảm bảo cấu trúc `384` tensor LoRA và tham số `train_voxcpm_finetune.py` không bao giờ gãy ngầm khi repo upstream thay đổi.

### 2.4. Bổ sung 5 Chốt Chặn Từ Lượt QA Đối Kháng Nội Bộ (Round-2 Self-QA)

Khi tự kiểm toán chéo toàn bộ dòng chảy dữ liệu thật trên máy (`53/53` bài test toàn kho `voice_studio/tests`), hệ thống đã phát hiện và vá thêm **5 lỗi biên tinh vi**:
1. **Chặn chữ số thô TRƯỚC khi `sea-g2p` bung chữ trong dữ liệu LoRA (`collector.py` & Colab Cell 2B):**
   - Nếu câu bài giảng song ngữ có số trong cụm Tiếng Anh (ví dụ `"I get up at 6 a.m."` hoặc `"Unit 1"`), `sea-g2p(lang='vi')` sẽ tự đổi `"6" -> "sáu"`, làm mất chữ số thô và lọt qua bộ lọc `re.search(r"\d", norm_tx)`, gây lệch âm–chữ (`audio="six"` nhưng `text="sáu"`). Nay đã chặn `r"[\d\[\]{}<>_*#%/°²³]"` ngay trên **`raw_tx` trước khi chuẩn hóa** và bật `auto_en=True` để giữ hoa/thường cụm `Empire Team`.
2. **Chuẩn hóa đối xứng `trăm linh` $\leftrightarrow$ `trăm lẻ` trong cổng QA (`lora_gate.py` & Colab Cell 4):**
   - Thực nghiệm trực tiếp cho thấy khi giọng miền Bắc đọc chuẩn 100% `"một trăm linh ba độ xê"`, Whisper ghi `"103 độ C"` rồi `sea-g2p` bung thành `"một trăm lẻ ba độ xê"` khiến bộ chấm cũ phạt oan `1.0` lỗi âm tiết (`'linh' → 'lẻ'`). Đã chuẩn hóa đối xứng `trăm lẻ <1..9> -> trăm linh <1..9>` giúp câu đọc chuẩn đạt `CER = 0.0, syllable_errors = 0.0` trong khi lỗi thật (`"100 DA độ C"`) vẫn bị phạt `>= 2.0` lỗi.
3. **Báo lỗi tường minh `FileNotFoundError` khi truyền sai đường dẫn `--lora` (`pipeline.py`):**
   - Sửa `_auto_discover_lora()` để nếu người dùng truyền tường minh `--lora <path>` không tồn tại sẽ báo lỗi `FileNotFoundError` ngay, không âm thầm rơi về mô hình Base.
4. **Sao lưu gốc bất biến `backup_initial/` + Rollback giao dịch khi `upgrade-voice` lỗi giữa chừng (`enroll.py`):**
   - Ngoài `backup_prev/`, lần nâng cấp đầu tiên luôn giữ bản gốc nhà máy tại `backup_initial/`; nếu lượt `upgrade-voice` kế tiếp gặp lỗi (ví dụ đưa nhầm file toàn giọng người lạ), khối `except` tự động khôi phục nguyên vẹn trạng thái trước đó.
5. **Chống tự nén đệ quy ZIP khi `--out-dir .` & Nạp đơn lần `VoxCPM2` trong Colab Cell 4:**
   - Luôn `.resolve()` `ds_dir` và loại trừ chính `zip_path` khi đóng gói ZIP; Cell 4 Colab chỉ nạp mô hình `VoxCPM2` `2B` **1 lần duy nhất** rồi hoán đổi trọng số `load_lora_weights()` + kiểm tra hồi quy CER trên **từng bài test riêng lẻ** (không cho phép lỗi câu song ngữ núp bóng điểm trung bình).

---

## 3. Kiểm Toán Nguồn Dữ Liệu Có Sẵn & Link Nghe Thử Trực Tiếp

*(Lưu ý minh bạch theo quy tắc dự án: Phiên trợ lý xử lý bằng công cụ đo lường tín hiệu/ASR tự động và không trực tiếp nghe bằng tai người; vui lòng bấm mở trực tiếp các file WAV dưới đây để duyệt thính giác trước khi chọn giọng).*

### 3.1. Kho Bài Giảng Nội Bộ Empire (`48 kHz` · Sẵn sàng trích `90s` hoặc `15 phút`)
- **64 buổi bài giảng LMS Tiếng Anh 9** (`56–67 phút/buổi`, AAC 48 kHz không nhạc nền, có sẵn code-switching Anh–Việt): [`video-inventory.json`](file:///C:/Users/ADMIN/Documents/ChatGPT/gen-video/research/english9-2026-11-03/voice-references/video-inventory.json) — nghe thử mẫu 30s 48 kHz tại [`mai-unit1-reference-30s-48k.wav`](file:///C:/Users/ADMIN/Documents/ChatGPT/gen-video/output/final/English9-Voice-4-mau-2026-11-03/mai-unit1-reference-30s-48k.wav).
- **22 link Google Sheet & 29+ video bài giảng gốc Google Drive** của 8 giáo viên Empire: [`drive-public-first-page.json`](file:///C:/Users/ADMIN/Documents/ChatGPT/gen-video/research/english9-2026-11-03/voice-references/drive-public-first-page.json).
- **Giọng Host `empire-nam`** (hiện có `12,9s` tại [`reference_48k.wav`](file:///D:/AI/VoiceStudio/voices/empire-nam/reference_48k.wav)):
  - Kịch bản thu bổ sung **90 giây** (6 câu đủ 4 sắc thái cho Hướng 1): [`instant_clone_script_90s.txt`](file:///C:/Users/ADMIN/Documents/ChatGPT/gen-video/voice_studio/assets/instant_clone_script_90s.txt)
  - Kịch bản thu **10–12 phút** (70 câu cân bằng âm vị cho Hướng 2): [`golden_lora_script_120.txt`](file:///C:/Users/ADMIN/Documents/ChatGPT/gen-video/voice_studio/assets/golden_lora_script_120.txt)

### 3.2. Kho Giọng Đơn `8–14+ phút` Trên Ổ `D:` *(Chỉ dùng kiểm chứng kỹ thuật nội bộ do xung đột `CC-BY-NC-4.0`)*
- `vi:capybara1812_0036` (Nam · `14,08 phút` / 122 câu) — nghe mẫu: [`0a799160e40bc8af30fedfd0.wav`](file:///D:/AI/VoiceStudio/loras/_colab-research-staging/v2-pool/wavs/0a799160e40bc8af30fedfd0.wav)
- `vi:jellyfish1010_0041` (Nam · `13,73 phút` / 119 câu) — nghe mẫu: [`25e5a9ecab480fb8ca33ea60.wav`](file:///D:/AI/VoiceStudio/loras/_colab-research-staging/v2-pool/wavs/25e5a9ecab480fb8ca33ea60.wav)
- `vi:jellyfish1010_1087` (Nữ · `12,91 phút` / 101 câu) — nghe mẫu: [`858aa1780e2e8c670a034142.wav`](file:///D:/AI/VoiceStudio/loras/_colab-research-staging/v2-pool/wavs/858aa1780e2e8c670a034142.wav)

---

## 4. Bằng Chứng Kiểm Thử Tự Động Trên Giọng Người Thật & Checkpoint Lỗi Thật

Bộ kiểm thử [`voice_studio/tests/test_collector.py`](../voice_studio/tests/test_collector.py) và [`voice_studio/tests/test_voice_studio.py`](../voice_studio/tests/test_voice_studio.py) đã được nâng cấp toàn diện không dùng sóng sin giả cho bài kiểm âm học/sinh trắc:

1. **`test_lora_gate_rejects_all_real_failed_checkpoints_on_disk` (`PASSED`):**
   - Nạp trực tiếp file lịch sử thật [`all_checkpoints.json`](file:///D:/AI/VoiceStudio/loras/vn-bilingual-base/all_checkpoints.json) trên ổ `D:` và chứng minh **100% các mốc checkpoint hỏng (`step 500, 1000, 1500, 2000...`) đều bị `evaluate_checkpoint_against_base()` chặn đứng**; đồng thời `is_lora_dir_approved("D:/AI/VoiceStudio/loras/vn-bilingual-base")` trả về `(False, "marked_qa_failed")`.
2. **`test_real_human_speech_enroll_18s_cap_prosody_and_ecapa_purity` (`PASSED`):**
   - Chạy mô hình `ECAPA-TDNN` thật trên **7 file WAV giọng người thật cùng giới tính Nam** từ `v2-pool`: tách sạch `5/5` câu của `vi:capybara1812_0036` và loại bỏ `2/2` câu của người nói Nam khác ở ngưỡng `0.65`.
   - Kiểm chứng `enroll_voice()` trên ~38s giọng người thật: `reference_duration_sec <= 18.0s` tuyệt đối, `st_mad` nằm trong vùng sinh lý tự nhiên, độ lệch Voiced RMS giữa 4 file WAV của `prompt_bank` `<= 1.2 dB`, và định tuyến chính xác cả 5 câu kịch bản (`energetic`, `question`, `calm`, `[trầm lắng] -> calm`, `bilingual`).
3. **`test_zero_train_val_leakage_epoch_steps_and_safe_outdir_guard` (`PASSED`):**
   - Chứng minh tập WAV (`audio` $\cup$ `ref_audio`) giữa `train.jsonl` và `val.jsonl` rời nhau tuyệt đối (`isdisjoint == True`), số bước nằm trong `[80, 600]` với `batch_size: 2, grad_accum_steps: 4`, và `--out-dir` từ chối xóa thư mục chứa tài liệu người dùng.
4. **`test_fail_closed_ecapa_whisper_hallucination_and_unified_lora_prep` (`PASSED`):**
   - Chứng minh `harvest_media_sources()` / `build_lora_dataset()` fail-closed khi thiếu `ECAPA` hoặc sai `anchor_voice`, và loại sạch câu ảo giác YouTube (`"subscribe đăng ký kênh..."`, lặp câu, đoạn im lặng).
5. **`test_upgrade_voice_profile_creates_backup_and_preserves_verified_seed_transcript` (`PASSED`):**
   - Chứng minh `upgrade_voice_profile()` tạo bản sao lưu đầy đủ trong `backup_prev/` và giữ nguyên từng chữ transcript gốc đã duyệt tay.
6. **`test_auto_discover_lora_priority` (`PASSED`):**
   - Chứng minh cơ chế kiểm tra mã băm `weights_sha256` trong `training_report.json` và chặn cứng `README-QA-FAILED.txt`.

---

## 5. Quy Trình Thực Thi Khuyến Nghị Tiếp Theo

```powershell
# 1. Chạy kiểm chứng toàn bộ test suite trên môi trường ổ D:
D:\AI\VoiceStudio\.venv\Scripts\python.exe -m pytest voice_studio/tests/test_collector.py voice_studio/tests/test_voice_studio.py -v --basetemp="D:\AI\VoiceStudio\temp\pytest"

# 2. Triển khai ngay Hướng 1 cho Host Empire (sau khi thu thêm 6 câu ~90s từ instant_clone_script_90s.txt):
.\voice_studio\vs.ps1 upgrade-voice empire-nam "D:\empire_nam_90s_extra.wav" --separate never

# 3. Triển khai Hướng 2 từ bài giảng Giáo viên Empire (luôn kèm --anchor-voice 30s của đúng giáo viên):
.\voice_studio\vs.ps1 collect-lora "D:\BaiGiang\Unit1.mp4" "D:\BaiGiang\Unit2.mp4" `
  --name gv_empire_v1 --anchor-voice "output\final\English9-Voice-4-mau-2026-11-03\mai-unit1-reference-30s-48k.wav" `
  --target-minutes 15 --slice-start 120 --slice-duration 600 --separate never --english-replay 0.15
```
