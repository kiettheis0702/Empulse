# Phản biện kỹ thuật: Clone giọng & Train Voice 2 hướng

- **Ngày kiểm toán:** 18/11/2026, khoảng 17:10–17:30
- **Đối tượng phản biện:** [`docs/BAO-CAO-CLONE-VA-TRAIN-VOICE-2-HUONG.md`](BAO-CAO-CLONE-VA-TRAIN-VOICE-2-HUONG.md)
- **Phạm vi code đã đọc:** `voice_studio/enroll.py`, `collector.py`, `lora_prep.py`, `engines/voxcpm_engine.py`, `engines/vieneu_engine.py`, `cli.py`, `tests/test_collector.py`, `colab/VoxCPM2_VN_LoRA_Studio.ipynb`. Đối chiếu thêm mã nguồn VoxCPM bản local (`voxcpm 0.0.post1+g300e4260b`).
- **Cách làm:** chỉ đọc và đo, không sửa file nào. Lúc kiểm toán có một phiên khác đang sửa `voice_studio/`, nên số dòng dẫn chứng là theo trạng thái file lúc khoảng 17:24 và có thể đã lệch.
- **Giới hạn:** người kiểm toán không nghe được audio. Mọi nhận định về chất lượng âm thanh vẫn phải nghe A/B mới chốt được.

## Kết luận

Hướng đi đúng (prompt bank cho clone tức thì, Speaker LoRA đơn người nói kèm English replay), nhưng **chưa nên đưa LoRA lên Colab train hoặc đem dùng**:

1. Cổng kiểm của notebook là cổng mềm và **không bắt được chính lỗi đã làm `vn-bilingual-base` trượt**. Khi trượt, notebook vẫn xuất gói LoRA.
2. Công thức chọn số bước train cho ra khoảng **160 vòng dữ liệu** bất kể dữ liệu nhiều hay ít.
3. Có ba chỗ **âm thầm tắt bộ lọc người nói**, và `--out-dir` **xoá cả thư mục không hỏi lại**.
4. Một số lập luận trong báo cáo sai so với mã nguồn VoxCPM: model xử lý mọi audio ở 16 kHz; lý do "tốn VRAM" cho trần reference 18 s là sai bậc độ lớn.

## 1. Kết quả pytest

| Lần chạy | Kết quả | Ghi chú |
|---|---|---|
| `voice_studio/tests`, lần 1 | **41 pass, 1 fail** | `ui.py:9` lỗi cú pháp (`from .config import X if False else Y`) do phiên khác đang sửa dở; đã được sửa lúc 17:16:35 |
| `voice_studio/tests`, lần 2 | **46/46 pass** | Phiên kia đã thêm 4 test giữa hai lần chạy |
| Bộ test chính của repo (`-m "not integration"`) | **185/185 pass** | |

Test xanh **chưa chứng minh chất lượng giọng**:
- `test_collector.py` chỉ dùng sóng sin và `_FreqSpeakerEncoder` (ánh xạ tần số thành vector 2 chiều), với ngưỡng 0,80 thay vì 0,58 như code thật.
- `test_direction1_multi_style_prompt_bank_and_chunk_routing` kiểm vòng tròn: `fake_transcribe` gán văn bản có `!`/`?` dựa trên chính đặc trưng F0 mà `_build_multi_style_prompt_bank` dùng để chọn ngăn. Điểm cộng theo dấu câu (+3,2/+5,0) quyết định kết quả, nên test không kiểm được bộ phân tích ngữ điệu trên giọng người.
- `test_empire_inventory_and_colab_notebook_validity` chỉ kiểm chuỗi `"gate_passed"` có mặt trong notebook, không kiểm logic của cổng.

## 2. Lỗi nghiêm trọng (sửa trước khi train/dùng)

### 2.1. Cổng kiểm của notebook không chặn được lỗi đã biết, và vẫn xuất LoRA khi trượt

Vị trí: ô `4. Chấm Điểm Đối Chứng Mọi Checkpoint` trong `colab/VoxCPM2_VN_LoRA_Studio.ipynb`.

- **Điều kiện tiếng Anh quá lỏng:** `en_ok = ('empire' in bi_asr) and ('look forward' in bi_asr or 'verbs' in bi_asr)`.
  Bằng chứng: áp đúng điều kiện này vào lời Whisper trong `D:\AI\VoiceStudio\loras\vn-bilingual-base\all_checkpoints.json` (các checkpoint đã trượt), mọi câu sau đều **đạt**:
  - "…trọn bộ **Freser Verbs** và cấu trúc Look Forward To nhé!"
  - "…chọn bộ **Fraser Verbs** và cấu trúc **Look Forward Tool** nhé."
- **CER không nằm trong cổng:** lỗi dấu như "mẹo" → "mèo" (cũng có trong file trên) không làm checkpoint trượt. CER còn được tính trên văn bản thô chưa chuẩn hoá, nên câu `vi_stem` (Whisper viết "103", "98%") bị phạt oan đều cho cả base lẫn LoRA.
- **Mỗi câu chỉ sinh 1 lần** (`seed=42`), trong khi README của VoxCPM nói kết quả dao động giữa các lần chạy. Biên dung sai `spk_cosine >= base - 0.01` nhỏ hơn độ dao động này.
- **Trượt vẫn xuất:** `pool_names = passing_ckpts if passing_ckpts else [c.name for c in ckpts]`. Khi không checkpoint nào đạt, notebook chỉ in cảnh báo, rồi vẫn đóng gói `voxcpm2_vn_lora_ready.zip` và hướng dẫn giải nén vào `loras\<voice_id>`, là đường dẫn engine tự nạp.

**Đề xuất:**
- So từ khoá theo cụm chính xác (`phrasal verbs`, `look forward to`), có danh sách cụm cấm (`fraser`, `freser`, `forward tool`).
- Thêm CER đã chuẩn hoá (dùng `voice_studio.qa.syllable_errors`) vào cổng, không được kém base.
- Sinh 3–5 seed × nhiều câu; so trung bình kèm khoảng tin cậy.
- Không đạt cổng thì **không xuất weights**; chỉ xuất báo cáo và mẫu nghe.

### 2.2. Số bước train cố định khoảng 160 vòng dữ liệu

- Code: [`collector.py:465`](../voice_studio/collector.py#L465) và [`lora_prep.py:310`](../voice_studio/lora_prep.py#L310), `rec_steps ≈ round(10 × N, -2)`, sàn 600, trần 1800/2200.
- Mỗi step của `train_voxcpm_finetune.py` (dòng 301–358) gồm `grad_accum_steps × batch_size` = 8 × 2 = 16 mẫu (Colab GPU < 18 GB: 16 × 1, vẫn 16).
- Suy ra số vòng ≈ 10·N·16 / N = **160 vòng, bất kể N**. Với N = 40 câu, sàn 600 step thành **240 vòng**. Điều này ngược với comment "avoid overfitting on 5–15 min audio".
- **Rò rỉ tập kiểm định (val):** val là 10% câu cuối, nhưng `ref_pool` lấy từ toàn bộ `target_items`, nên audio của val vẫn xuất hiện trong train dưới dạng `ref_audio`. Val cũng chỉ gồm câu của nguồn cuối cùng, nên lệch phân phối.

**Đề xuất:** tính số bước theo số vòng mục tiêu (ví dụ 10–30 vòng, lưu checkpoint dày ở đoạn đầu); chọn checkpoint bằng val thật sự tách biệt kết hợp cổng ở mục 2.1; loại câu val khỏi `ref_pool`.

### 2.3. `--out-dir` xoá cả thư mục không hỏi lại

[`collector.py:580–581`](../voice_studio/collector.py#L580-L581) (`package_pool_speaker_lora`) và [`collector.py:706–707`](../voice_studio/collector.py#L706-L707) (`harvest_media_sources`) gọi `shutil.rmtree(ds_dir)` nếu thư mục tồn tại. CLI cho phép `collect-lora --out-dir <bất kỳ>`, nên lệnh `--out-dir D:\Data` sẽ xoá toàn bộ `D:\Data`.

**Đề xuất:** chỉ xoá khi thư mục có dấu hiệu là dataset do chính tool tạo (ví dụ có `dataset_info.json`), hoặc chỉ xoá các file con đúng mẫu; ngoài ra thì báo lỗi.

### 2.4. Bộ lọc người nói có thể âm thầm tắt

| Vị trí | Hành vi hiện tại | Hệ quả |
|---|---|---|
| [`collector.py:151–155`](../voice_studio/collector.py#L151-L155) `filter_clips_by_speaker` | Không có ECAPA: `mode="disabled"`, giữ mọi câu | Dataset LoRA có thể lẫn nhiều người nói mà không có lỗi nào |
| [`collector.py:715`](../voice_studio/collector.py#L715) `harvest_media_sources` | Có `anchor_voice` nhưng không có encoder: bỏ qua anchor, rồi lọc cũng tắt nốt | Người dùng nghĩ đã lọc theo anchor |
| [`enroll.py:693–697`](../voice_studio/enroll.py#L693-L697) `enroll_voice` | Mọi đoạn bị loại (ví dụ anchor sai người): **giữ lại tất cả** | Tạo hồ sơ của người khác mà không báo lỗi |

**Đề xuất:** với dataset LoRA và khi có `anchor_voice`, thiếu ECAPA phải báo lỗi; lọc ra rỗng phải báo lỗi; chỉ cho bỏ qua khi người dùng bật cờ rõ ràng (ví dụ `--allow-unfiltered`).

## 3. Lỗi quan trọng (làm sai lập luận hoặc kết quả)

### 3.1. VoxCPM2 xử lý mọi audio ở 16 kHz

- Huấn luyện: `src/voxcpm/training/data.py:162`, `ds.cast_column(audio_column, Audio(sampling_rate=16000))`.
- Suy luận: `VoxCPM2Model._encode_wav` gọi `librosa.load(wav_path, sr=self._encode_sample_rate)` với 16000. `AudioVAEV2`: `sample_rate=16000`, `out_sample_rate=48000`.

Hệ quả:
- Mọi công sức giữ 48 kHz/PCM_24 cho dataset và câu mẫu **không ảnh hưởng gì tới việc train**; test kiểm `samplerate == 48000` không bảo vệ chất lượng.
- Lý do loại `SEACrowd/bud500` và `NhutP/VietSpeech` (Apache-2.0, sạch bản quyền) vì "16 kHz kém dải tần" là **sai về kỹ thuật**. Thứ cần xét là độ sạch (nhiễu, vang), độ đúng của nhãn và độ nhất quán của người nói. Nguồn sạch bản quyền đáng được xem xét lại.

### 3.2. Trần reference 18 s: lý do sai và trần không được giữ

- **Về VRAM:** encoder 2·5·8·8 = 640 mẫu/khung, nên 25 Hz; `patch_size = 4`, nên **6,25 token/giây**. Reference 18 s khoảng 112 token, 30 s khoảng 188 token. Chênh lệch KV-cache không đáng kể với card 12 GB.
- **Về "phân phối pre-train 5–16 s":** không tìm thấy giới hạn nào như vậy trong mã training của VoxCPM. Đây là giả định chưa kiểm chứng.
- **Trần thực tế:** [`enroll.py:768–778`](../voice_studio/enroll.py#L768-L778) kiểm `acc_len >= MAX_REF` *trước* khi thêm đoạn, mà một đoạn dài tới khoảng 11,8 s, nên reference có thể dài tới **khoảng 30 s**.
- **Số liệu không thống nhất:** test chấp nhận 18–26 s; help CLI (`cli.py:44`, `:55`), docstring `enroll.py:764`, `:889` ghi 28 s; báo cáo ghi "~18–22 s".

**Đề xuất:** chọn một con số và cắt cứng (cắt đoạn cuối tại chỗ ngắt nghỉ). Quyết định bằng A/B 10 / 18 / 28 s (ECAPA + nghe), không dựa vào lý do VRAM.

### 3.3. Bộ phân loại sắc thái được chỉnh trên sóng sin, không khớp giọng người

Đo trên 480 câu thật của 6 người nói trong `v2-pool` (văn bản có dấu câu làm nhãn đúng), dùng chính `_analyze_prompt_prosody`:

| Phép đo | Kết quả | Hệ quả |
|---|---|---|
| `f0_cv` của giọng thật | phân vị 10% = 0,233 · trung vị = 0,294 · phân vị 90% = 0,368 | Điều kiện energetic `f0_cv >= 0.16` ([`enroll.py:537`](../voice_studio/enroll.py#L537)) **luôn đúng**; mục tiêu calm 0,14 ([`:512`](../voice_studio/enroll.py#L512)) thấp hơn mọi câu thật |
| `yin` (không phân biệt hữu thanh) so với `pyin` (chỉ khung hữu thanh), 12 câu | `yin` cho `f0_cv` cao hơn 0,02–0,09 (ví dụ 0,249 so với 0,157) | Trả lời câu hỏi mở 2: vấn đề chính là **thiếu bước phân biệt hữu thanh/vô thanh**, không phải nhảy quãng tám |
| `tail_rise >= 1.035` | đúng với **16,8% câu kể** và chỉ **27,3% câu hỏi** (n = 11) | Tiếng Việt có thanh điệu: cao độ cuối câu bị thanh của âm tiết cuối chi phối, nên tiêu chí này gần như không phân biệt được câu hỏi |
| Regex `_QUESTION_END_RE` ([`enroll.py:440`](../voice_studio/enroll.py#L440)) | khớp nhầm 11/469 câu kể (2,3%), ví dụ "…như thế nào.", "…hay không.", "…như vậy." | Ngăn `question` có thể bị điền bằng câu kể |

**Đề xuất:**
- Dùng `pyin` hoặc lọc khung theo năng lượng, đo độ dao động bằng MAD trên thang bán cung (semitone) thay vì `std/median` trên Hz.
- Ngăn `question` chỉ dựa vào dấu `?` cuối câu trong transcript.
- Chỉnh lại ngưỡng calm/energetic theo phân phối giọng thật.
- Viết test bằng câu thật (ví dụ vài câu trong `v2-pool`) thay cho sóng sin.

### 3.4. Ngăn `bilingual` gần như không được dùng; câu hỏi mở 3 đặt sai tiền đề

[`voxcpm_engine.py:336–360`](../voice_studio/engines/voxcpm_engine.py#L336-L360): câu có tiếng Anh nhưng không tách được đi nhánh `voxcpm2:bilingual_ref`, tức chế độ chỉ dùng reference, **không dùng câu mẫu nào**. Ngăn `bilingual` chỉ được dùng cho nửa tiếng Việt ở nhánh splice.

- Câu kiểu "…cùng Empire Team!" **không đi nhánh continuation** với cấu hình mặc định, nên câu hỏi mở 3 ("15% replay ở nhánh reference có đủ cho nhánh continuation không") đặt sai tiền đề. English replay kèm `ref_audio` thật ra khớp đúng nhánh suy luận đang dùng.
- Thứ thật sự thiếu là **câu Việt–Anh xen kẽ do chính người nói mục tiêu đọc** (Phần 4 của `golden_lora_script_120.txt`, hoặc bài giảng English 9 khi có sự đồng ý), và bài đánh giá phải chạy đúng nhánh `bilingual_ref` kèm prefix chỉ dẫn như lúc chạy thật.

### 3.5. Ngưỡng ECAPA 0,58 (câu hỏi mở 4)

Đo trên 6 người nói thật của `v2-pool`, mỗi người 60 câu:

| Phép đo | Kết quả |
|---|---|
| Câu đúng người so với tâm của người đó | thấp nhất 0,655–0,784, phân vị 5% là 0,74–0,86: **0% bị loại** ở 0,58 |
| Câu đúng người so với nhau từng cặp | 0,3–5,9% cặp dưới 0,58 |
| Tâm của hai người khác nhau | thường 0,21–0,50, nhưng hai người cùng giới đạt **0,58–0,62** (`capybara1812_0036`–`jellyfish1010_0041`, `jellyfish1010_1023`–`_1026`) |
| Câu người khác so với tâm (trừ cặp nghi trùng bên dưới) | tối đa 0,666; tới 2,7% câu vượt 0,58 |

Kết luận:
- Ở giọng nói bình thường, 0,58 **không quá chặt**; giọng thì thầm hay giả giọng chưa được kiểm.
- Nhưng 0,58 **quá lỏng** để tách hai người cùng giới. Nên dùng khoảng 0,65 cho phép so câu với tâm, hoặc luật biên độ: điểm với người mục tiêu trừ điểm với người gần nhất phải ≥ 0,1.
- Lọc từng đoạn 2,5–12,8 s không bắt được khi người nói đổi **giữa** đoạn (học sinh hỏi xen trong bài giảng). Nguồn bài giảng cần tách người nói (diarization) trước.
- **Kho `v2-pool` có thể đếm trùng người:** `jellyfish1010_0065` và `jellyfish1010_0094` có tâm giống nhau **0,84**, nhiều khả năng là một người. Con số "9 người nói đơn 8–14 phút" cần nghe kiểm lại; giới hạn "tối đa 150 câu/speaker" của gói đa người nói trước đây cũng có thể đã bị vượt theo người thật.

### 3.6. Nhãn Whisper không có lớp chống bịa

- `lora_prep.py:185` đã bỏ `language="vietnamese"` (nay tự nhận ngôn ngữ); `collector.py:897` và ô 2B của notebook cũng vậy.
- Bộ lọc hiện có (≥ 4 từ, 1,8–7,8 âm tiết/giây, không có chữ số) **không bắt được câu Whisper bịa**. Thực tế, trên sóng sin Whisper đã sinh ra "Hãy subscribe… video hấp dẫn", và câu đó vượt qua các bộ lọc này.
- Nhãn chính là đích học của LoRA: nhãn sai thì LoRA học ghép chữ với âm sai.

**Đề xuất:** danh sách câu bịa hay gặp ("subscribe", "đăng ký kênh", "cảm ơn các bạn đã xem"…), ngưỡng độ tin cậy (compression ratio / no-speech), hoặc đối chiếu với một ASR thứ hai; nghe kiểm ngẫu nhiên 5–10% số câu.

### 3.7. `upgrade_voice_profile` làm mất transcript đã được người kiểm

[`enroll.py:881–929`](../voice_studio/enroll.py#L881-L929): hàm gọi lại `enroll_voice` với nhiều nguồn, nên transcript tay của câu mẫu gốc bị bỏ và thay bằng bản Whisper (ví dụ `empire-nam` có transcript do người cung cấp). Hàm cũng ghi đè `prompt_48k.wav` và `reference_48k.wav` tại chỗ, không sao lưu. Test `test_upgrade_voice_profile_preserves_rights_and_rejects_intruder` có transcript tay nhưng không kiểm việc giữ lại nó.

**Đề xuất:** giữ câu mẫu gốc kèm transcript gốc làm một ứng viên có nhãn tin cậy; sao lưu thư mục hồ sơ trước khi nâng cấp.

### 3.8. LoRA được tự nạp chỉ dựa vào việc file có tồn tại

- Hiện an toàn: `D:\AI\VoiceStudio\loras\vn-bilingual-base\` chỉ có `README-QA-FAILED.txt`, không có weights ở thư mục gốc.
- Nhưng chỉ cần chép một checkpoint trượt (ví dụ để nghe thử) vào đó là: `pipeline._auto_discover_lora` áp nó cho **mọi** giọng chưa có LoRA riêng, và `lora_prep.py:297` tự lấy nó làm warm-start cho mọi lần `prepare-lora`.

**Đề xuất:** chỉ nạp khi `training_report.json` ghi đã qua cổng (ví dụ `gate_passed: true` kèm hash weights), hoặc có file duyệt do người tạo.

## 4. Cần tối ưu thêm

- **Ba đường tạo dataset đang lệch nhau** (`prepare-lora`, `collect-lora`, ô 2B của notebook): mặc định English replay 0,0 so với 0,15; trần số bước 2200 so với 1800; ô 2B không lọc người nói, không tách nhạc, và dùng normalizer `sea_g2p` khác với normalizer lúc suy luận, nên cách viết chữ lúc train và lúc chạy không khớp. Nên gộp về một hàm.
- **Notebook không khoá phiên bản VoxCPM** (`git clone --depth 1` bản mới nhất), trong khi local là commit `300e4260b`. Nên khoá commit.
- **Đánh giá trên dữ liệu train:** câu mẫu và reference để đánh giá lấy từ `train.jsonl`; nên dùng `val.jsonl` hoặc giọng chưa từng thấy.
- **Đổi ngăn câu mẫu giữa các câu (câu hỏi mở 1):** continuation kế thừa không gian phòng thu, độ lớn và tầm cao giọng của từng câu mẫu; `level_chunks` chỉ cân RMS. Phải nghe A/B tại chỗ nối giữa ngăn `energetic` và `calm`.
- **Hai lỗi nhỏ:** `_get_caches` gọi `p_path.stat()` sẽ lỗi nếu `prompt_wav` mặc định bị xoá; chế độ `auto_medoid` chọn người nói **nhiều thời lượng nhất**, nên với kênh xen giọng người thật và giọng TTS phải dùng `--anchor-voice`. Nên ghi rõ điều này trong help và log.
- **Báo cáo gốc lệch với code:** gọi là "Hard Regression Gate" nhưng thực tế là cổng mềm; "18 s (~18–22 s)" nhưng thực tế có thể tới khoảng 30 s; số test đã thay đổi.

## 5. Trả lời 5 câu hỏi mở của báo cáo

| # | Câu hỏi | Trả lời |
|---|---|---|
| 1 | Đổi ngăn câu mẫu có gây chênh ở chỗ nối? | Có khả năng chênh về không gian phòng thu và tầm cao giọng, không chỉ âm lượng; `level_chunks` chỉ xử lý RMS. Phải nghe A/B; nên chuẩn hoá loudness và EQ các câu mẫu ngay lúc enroll. |
| 2 | `yin` nhảy quãng tám làm sai `f0_cv`? | Nguyên nhân lớn hơn là `yin` không phân biệt khung hữu thanh/vô thanh (sai lệch 0,02–0,09). Dùng `pyin` hoặc lọc theo năng lượng, đo MAD trên thang semitone. Riêng `tail_rise` không dùng được cho tiếng Việt. |
| 3 | 15% replay có đủ cho continuation? | Tiền đề sai: câu chèn tiếng Anh đi nhánh `bilingual_ref`, không phải continuation. Cần thêm câu Việt–Anh xen kẽ của chính người nói và đánh giá đúng nhánh chạy thật. |
| 4 | 0,58 có loại nhầm khi đổi tông? | Giọng bình thường: không loại nhầm (thấp nhất 0,655). Giọng thì thầm/giả giọng: chưa kiểm. Vấn đề thật là ngưỡng **quá lỏng** với người cùng giới; nâng lên khoảng 0,65 hoặc dùng luật biên độ, và tách người nói (diarization) cho bài giảng. |
| 5 | Chạy full pytest ngoài sandbox? | Đã chạy: 46/46 (`voice_studio/tests`) và 185/185 (repo). Lần đầu có 1 fail do phiên khác đang sửa `ui.py`. |

## 6. Điểm làm tốt

- ECAPA được đưa vào cả khâu enroll lẫn khâu tạo dataset; có báo cáo `SpeakerFilterReport`.
- Bất biến `ref_audio != audio`; 20% câu `ref_audio: null` để rèn nhánh continuation.
- English replay ghép cặp cùng người nói tiếng Anh, khớp với nhánh suy luận thật (`bilingual_ref`).
- Engine kiểm số tensor LoRA khi nạp; có cảnh báo bản quyền; mục giới hạn của báo cáo viết trung thực.

## 7. Thứ tự sửa đề xuất

1. Cổng kiểm notebook: so cụm từ chính xác, thêm CER chuẩn hoá, nhiều seed, **không xuất weights khi trượt** (mục 2.1).
2. Số bước train tính theo số vòng mục tiêu; tách val khỏi `ref_pool` (mục 2.2).
3. An toàn `--out-dir` (mục 2.3).
4. Bộ lọc người nói báo lỗi thay vì tự tắt; nâng ngưỡng hoặc dùng luật biên độ (mục 2.4, 3.5).
5. Lớp chống câu bịa của Whisper; ép ngôn ngữ hoặc đối chiếu ASR thứ hai (mục 3.6).
6. Chỉ tự nạp LoRA khi có đánh dấu đã qua QA (mục 3.8); giữ transcript gốc khi nâng cấp hồ sơ (mục 3.7).
7. Chỉnh lại bộ phân loại sắc thái trên giọng thật; quyết định trần reference bằng A/B (mục 3.2, 3.3).
8. Gộp ba đường tạo dataset; khoá commit VoxCPM trên Colab (mục 4).

## 8. Cách tái kiểm chứng

```powershell
# Test (chạy khi không có phiên nào đang sửa voice_studio/)
D:\AI\VoiceStudio\.venv\Scripts\python.exe -m pytest voice_studio/tests -q --basetemp="D:\AI\VoiceStudio\temp\pytest"
.venv\Scripts\python -m pytest -q -m "not integration"
```

Kiểm cổng tiếng Anh của notebook trên checkpoint đã trượt (chỉ đọc):

```python
import json, re
d = json.load(open(r"D:\AI\VoiceStudio\loras\vn-bilingual-base\all_checkpoints.json", encoding="utf-8"))
def walk(o):
    if isinstance(o, dict):
        for v in o.values(): yield from walk(v)
    elif isinstance(o, list):
        for v in o: yield from walk(v)
    elif isinstance(o, str) and re.search(r"fraser|freser|forward tool", o, re.I):
        yield o
for s in walk(d):
    low = s.lower()
    print(("empire" in low) and ("look forward" in low or "verbs" in low), "|", s[:120])
# In ra True cho các câu "Fraser/Freser Verbs", "Look Forward Tool": cổng hiện tại cho đạt.
```

Các phép đo ở mục 3.3 và 3.5 dùng `voice_studio.speaker.get_speaker_encoder()` và `voice_studio.enroll._analyze_prompt_prosody` trên `D:\AI\VoiceStudio\loras\_colab-research-staging\v2-pool\candidates.json` (6 người nói nhiều câu nhất; 60 câu/người cho ECAPA, 80 câu/người cho ngữ điệu; so sánh `librosa.yin` với `librosa.pyin` trên 12 câu của `vi:capybara1812_0036`).
