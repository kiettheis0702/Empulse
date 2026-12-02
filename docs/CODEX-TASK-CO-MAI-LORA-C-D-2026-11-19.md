# Giao Codex: train LoRA cô Mai lượt C và lượt D (thêm nguồn), chấm theo độ tự nhiên

Ngày: 19/11/2026 · Dự án `gen-video` (`voice_studio`) · Thay cho [`CODEX-TASK-CO-MAI-LUOT-C-2026-11-19.md`](CODEX-TASK-CO-MAI-LUOT-C-2026-11-19.md). File đó không còn dùng.

## 0. Vì sao có lượt này

Người dùng đã nghe giọng `co-mai` bản 3 (clone ngắn, chưa train). Nhận xét: giống giọng, nhưng **chưa tự nhiên và chưa liền mạch** như bản gốc.

Claude đã đo 7 đoạn giọng thật (mỗi đoạn 30 s) và so với bản 3:

| Chỉ số | Cô thật | Bản 3 | Đã xử lý chưa |
|---|---|---|---|
| Khoảng nghỉ giữa các cụm | 0,31–0,46 s | 0,65 s, gần như đều nhau | **Rồi.** `speak --pause-scale 0.45` cho 0,42 s |
| Chênh độ to giữa các câu | 1,1–2,5 dB | 0,34 dB | **Một phần.** `speak --no-level` cho 0,69 dB |
| Đuôi câu hạ giọng | −0,5 đến +1 nửa cung | 2,5 nửa cung | **Chưa.** Gộp câu cũng chỉ còn 2,3. Đây là thói quen nói của cô, chỉ học được bằng LoRA |

Lượt này trả lời hai câu hỏi:
1. LoRA có làm giọng tự nhiên hơn clone ngắn không? → **lượt C** (23 phút, gói đã có sẵn).
2. Thêm nguồn có giúp không? → **lượt D** (khoảng 60–80 phút, Codex gom thêm 8 buổi).

| Pha | Việc | Ở đâu |
|---|---|---|
| 1 | Train lượt C | Colab |
| 2 | Lấy 8 buổi mới, làm gói D. **Làm song song với pha 1** | Máy local (RTX 5070) |
| 3 | Train lượt D | Colab |
| 4 | Sinh giọng bằng LoRA trên máy, chấm số | Máy local |
| 5 | (Tuỳ chọn) Adam A, B | Colab |
| 6 | Báo cáo | — |

## 1. Đánh giá nguồn voice (Claude đo ngày 19/11, Codex không cần đo lại)

Số đo đầy đủ: `D:\AI\VoiceStudio\temp\co-mai\source_eval.json`. Script đo: `source_eval.py` cùng thư mục.

### 1.1. Bảy buổi đã tải (mỗi buổi 12 phút, từ 02:00)

| File | Bitrate | SNR | Nền ồn | Năng lượng trên 6 kHz | Mẫu chạm đỉnh | Tỷ lệ có tiếng |
|---|---|---|---|---|---|---|
| 01_unit4_b1 | 160 kbps | 47,1 dB | −60,4 dBFS | −31,9 dB | 0,007% | 81% |
| 02_unit6_b1 | 160 kbps | 47,4 dB | −62,2 dBFS | −29,9 dB | 0,002% | 82% |
| 03_unit8_b1 | 160 kbps | 46,2 dB | −60,5 dBFS | −31,6 dB | 0,002% | 81% |
| 04_chude4_phoithi | 160 kbps | 42,4 dB | −55,2 dBFS | −29,9 dB | 0,010% | 83% |
| 05_chude14_tuongthuat | 160 kbps | 39,4 dB | −54,1 dBFS | −30,1 dB | 0,004% | 82% |
| 06_ontap_b2 | 160 kbps | 41,1 dB | −55,8 dBFS | −28,6 dB | 0,002% | 82% |
| 07_chude19_phatam | **33 kbps** | 39,4 dB | −55,3 dBFS | **−69,4 dB** | 0,001% | 78% |

- Sáu buổi đầu **rất sạch**: SNR 39–47 dB, không nhạc nền, gần như không vỡ tiếng, đủ dải cao.
- Buổi 07 bị nén 33 kbps nên mất hết dải trên 6 kHz (thấp hơn khoảng 40 dB). Đã loại khỏi mẫu mồi và gói train. **Mọi buổi mới phải kiểm bitrate** (pha 2).

### 1.2. Gói lượt C (`lora_dataset_co-mai-lora.zip`)

| Bước lọc | Còn lại |
|---|---|
| 6 buổi × 12 phút = 72 phút thô | 532 đoạn |
| Lọc đúng người nói (ECAPA ≥ 0,65 với mẫu neo, trung bình 0,74) | 433 đoạn, khoảng 57 phút |
| Bỏ đoạn có từ tiếng Anh | còn 207 (bỏ 226, tức 52%) |
| Bỏ đoạn Whisper bịa lời (13) và đoạn có số không đọc được (14) | **180 đoạn, 23,14 phút** |

- Độ dài đoạn: 10% ngắn nhất dưới 5,9 s, trung vị 7,7 s, 10% dài nhất trên 9,8 s. Hợp với VoxCPM2.
- Tốc độ nói: trung vị 4,4 âm tiết/s (10% chậm nhất 3,6; 10% nhanh nhất 5,2). Đúng nhịp giảng bài.
- **Lời có khớp tiếng không:** Claude chấm bằng MMS_FA, một mô hình khác Whisper.
  - Lời đúng: trung vị 0,76.
  - Đối chứng, cố ý ghép lời của câu khác: trung vị 0,29, 10% cao nhất 0,45.
  - Chỉ 2/184 đoạn tiếng Việt thấp ngang mức lời sai. Như vậy lời nhìn chung khớp.
- **Ba điểm yếu của lời** (để biết, lượt này không sửa):
  1. Whisper nghe sai vài từ, ví dụ "lút lại tiên nhận cũ". MMS_FA không nhận ra lỗi thanh điệu ("thí" thay cho "thì").
  2. Vài từ tiếng Anh lọt qua bộ lọc: "Run", "mic".
  3. **Thiếu dấu câu:** 178/184 đoạn có chỗ sang câu chỉ bằng chữ hoa, không có dấu chấm (cả gói chỉ có 118 dấu . ? !). LoRA học ngắt nghỉ từ lời không dấu, trong khi kịch bản khi dùng thì có dấu. Nếu C và D vẫn hạ đuôi câu hoặc ngắt lạ, đây là nghi phạm tiếp theo.
- 32 đoạn tiếng Anh pha kèm là sách đọc LibriTTS-R của người khác. Công thức dùng chúng để giữ khả năng đọc tiếng Anh, không phải giọng cô.

### 1.3. Kết luận về nguồn

- **Chất lượng âm thanh không phải vấn đề.**
- **Giới hạn là số phút:** mới dùng 72 phút trong khoảng 60 giờ bài giảng trên LMS (64 buổi, mỗi buổi 56–67 phút).
- Vì là cô dạy tiếng Anh, hơn nửa số đoạn sạch bị bỏ do có từ tiếng Anh. Mỗi 12 phút thô chỉ ra khoảng 4 phút dùng được.
- Cần khoảng 3 giờ thô để có 60 phút train. Đó là lý do có lượt D.

## 2. Điều kiện trước: đăng nhập Colab

Lần trước Colab CLI 0.8.0 trên WSL đòi xác thực OAuth nên chưa chạy được. Chọn một trong hai cách:
- **Cách 1:** chạy lệnh xác thực của Colab CLI, đưa đường link cho người dùng tự đăng nhập và cấp quyền, rồi chờ. Codex không tự nhập mật khẩu hay mã.
- **Cách 2:** dùng giao diện web Colab trong phiên trình duyệt đã đăng nhập sẵn (phiên đã đọc số dư 462,71 CU). Upload notebook và zip, chọn GPU, chạy từng ô.

Gặp màn đăng nhập Google, CAPTCHA hoặc xác minh 2 bước thì dừng và báo người dùng.

## 3. Pha 1: Colab lượt C

Làm đúng mục 1–4 của [`CODEX-TASK-LORA-ADAM-TEST-2026-11-18.md`](CODEX-TASK-LORA-ADAM-TEST-2026-11-18.md): runtime L4/A100 (không dùng T4), các ô cần chạy, cách cất kết quả, cách xử lý lỗi. Chỉ thay những điểm sau:

- **Zip:** `D:\AI\VoiceStudio\loras\lora_dataset_co-mai-lora.zip` (236 MB). Gồm 180 đoạn giọng cô và 32 đoạn tiếng Anh, chia train 194 / val 18. Upload chậm thì đặt lên Google Drive rồi bật `MOUNT_GOOGLE_DRIVE = True`.
- **Log ô 3 phải có:** `📅 Lịch train: 250 steps = 10 epoch, lưu checkpoint mỗi 25 steps` và `⚙️ lr=0.0001 dropout=0.0 r=32`. Sai thì dừng và báo.
- **Cất trên Colab:** `/content/results/C` (lệnh ở mục 3.3 file Adam).
- **Mang về:** `D:\AI\VoiceStudio\outputs\lora-co-mai\C\`, cùng danh sách file như lượt A (mục 4 file Adam).

Bản 11 phút cũ của Codex ở `D:\AI\VoiceStudio\loras\co-mai-codex-11min\`. **Không dùng.**

## 4. Pha 2: làm gói D (máy local, song song với pha 1)

Trước khi chạy bước nặng: kiểm RAM trống ≥ 8 GB. Thiếu thì chờ, không tắt việc khác.

### 4.1. Lấy 8 buổi mới

Cách lấy giống hệt pha 1 của [`CODEX-TASK-CLONE-CO-MAI-2026-11-19.md`](CODEX-TASK-CLONE-CO-MAI-2026-11-19.md) (Cách A qua LMS, chỉ đọc), với hai điểm khác:
- Mỗi buổi cắt **30 phút, từ 02:00 đến 32:00** (`-ss 120 -t 1800`), chỉ âm thanh, không mã hoá lại.
- Lưu vào thư mục mới `D:\AI\VoiceStudio\sources\co-mai-d\`.

**Không tải lại** 6 buổi 01–06, vì đã có ở `D:\AI\VoiceStudio\sources\co-mai\`.

| # | ID LMS | Bài | Lưu thành |
|---|---|---|---|
| 8 | `01a121c55f79772e97ec79833e88b420` | (9.10) Unit 5 our experiences, buổi 1 | `08_unit5_b1.m4a` |
| 9 | `01a14782b42c725993ec6d8066324032` | (16.10) Unit 6 Vietnamese lifestyle, buổi 2 | `09_unit6_b2.m4a` |
| 10 | `01a1589ac519743e8eb75e4f794ac607` | (19.10) Unit 7 natural wonders, buổi 1 | `10_unit7_b1.m4a` |
| 11 | `01a18db5d9ce76579e766fc9d5bfae77` | (30.10) Unit 8 tourism, buổi 2 | `11_unit8_b2.m4a` |
| 12 | `019f710249e974b78ddadcf106e5afd1` | (17.7) Chủ đề 3. Quá khứ hoàn thành, tương lai | `12_chude3.m4a` |
| 13 | `019f8e92032a742397fad5c42dcbbf5a` | (23.7) Chủ đề 5. Mệnh đề quan hệ | `13_chude5.m4a` |
| 14 | `01a00355c1ae7a99a2e8166ceee18a61` | (14.8) Chủ đề 15. Câu bị động | `14_chude15.m4a` |
| 15 | `01a0eab71b71733196f0f4f6c2807b5e` | (28.9) Ôn thi giữa học kì I, buổi 1 | `15_onthi_gk1_b1.m4a` |

**Dự phòng**, dùng theo thứ tự khi một buổi trên hỏng hoặc bị loại:
1. `01a17161b82d7b0d9fae245f3ad226c9`: (24.10) Ôn tập ngữ pháp lần 1, buổi 1
2. `01a0127b0f77705998387d5890a00070`: (18.8) Chủ đề 16. To V, V-ing
3. `01a16bf3061c7ac0bcf7f6ea4ae97c75`: (23.10) Unit 7, buổi 2

**Kiểm từng file ngay sau khi tải:**

```powershell
ffprobe -v error -select_streams a:0 -show_entries stream=bit_rate,sample_rate,channels,duration -of csv=p=0 "D:\AI\VoiceStudio\sources\co-mai-d\08_unit5_b1.m4a"
```

- `bit_rate` dưới 128000 thì **loại buổi đó** (như buổi 07 chỉ 33 kbps) và lấy buổi dự phòng.
- `sample_rate` phải là 48000. Thời lượng phải khoảng 1800 s.

**Không chọn:**
- Unit 2: đang dùng làm giọng thật giữ riêng để chấm. Train trên đó thì phép chấm mất giá trị.
- Buổi phát âm, trọng âm (nhiều tiếng Anh).
- File `.mov`.
- Dãy "BUỔI 1 … BUỔI 8" không ghi ngày: chưa chắc cùng khoá, cùng cô.

Ghi `D:\AI\VoiceStudio\sources\co-mai-d\SOURCES.json` theo đúng mẫu `sources\co-mai\SOURCES.json`, mỗi buổi gồm `id`, `title`, `file`, `start_sec`, `duration_sec`, `codec`, `sample_rate`, `channels`, `bit_rate`, `sha256`. Ghi thêm tổng byte đã tải.

### 4.2. Gom dữ liệu

```powershell
$S = "D:\AI\VoiceStudio\sources\co-mai"
.\voice_studio\vs.ps1 collect-lora `
  "$S\01_unit4_b1.m4a" "$S\02_unit6_b1.m4a" "$S\03_unit8_b1.m4a" `
  "$S\04_chude4_phoithi.m4a" "$S\05_chude14_tuongthuat.m4a" "$S\06_ontap_b2.m4a" `
  D:\AI\VoiceStudio\sources\co-mai-d `
  --name co-mai-lora-d --anchor-voice co-mai --min-speaker-sim 0.65 --separate never --target-minutes 150
```

- **Không đưa buổi 07 vào.** Vì vậy phải liệt kê từng file 01–06, không truyền cả thư mục `sources\co-mai`.
- **Vì sao `--target-minutes 150`:** công cụ ngừng đọc buổi mới khi đã gom được 1,25 × số phút mục tiêu, tính trước khi bỏ đoạn có tiếng Anh. Bước bỏ tiếng Anh lại loại khoảng 60%. Đặt 60 thì công cụ dừng sớm và chỉ ra khoảng 30 phút. Đặt 150 thì quét hết, kết quả dự kiến 60–80 phút.
- Không thêm `--keep-english-clips`. Không hạ ngưỡng ECAPA.
- Kết quả tự ghi ra `D:\AI\VoiceStudio\loras\dataset_co-mai-lora-d\` và `D:\AI\VoiceStudio\loras\lora_dataset_co-mai-lora-d.zip`.
- Chép vào báo cáo từ `dataset_info.json`: `target_minutes`, `train_clips`, `val_clips`, `schedule`, `speaker_filter`, `transcripts`, và mảng `sources` (phút giữ lại của từng buổi).
- **Dừng và báo, không train D, nếu:**
  - được dưới 45 phút; hoặc
  - một buổi mới có `speaker_kept_segments` dưới 50% `raw_segments`. Có thể không phải giọng cô, hoặc có người khác dạy.

## 5. Pha 3: Colab lượt D

- Giống lượt C, với zip `D:\AI\VoiceStudio\loras\lora_dataset_co-mai-lora-d.zip`, cất ở `/content/results/D`, mang về `D:\AI\VoiceStudio\outputs\lora-co-mai\D\`.
- **Lịch train tự tính theo số đoạn**, nên dòng `📅` sẽ khác lượt C. Phải khớp `schedule.max_steps` và `schedule.save_interval` trong `dataset_info.json` của gói D. `⚙️` vẫn là `lr=0.0001 dropout=0.0 r=32`. Không khớp thì dừng và báo.
- **Nếu chung runtime với lượt C:** cất kết quả C xong mới upload D (các ô ghi đè cùng đường dẫn).

## 6. Pha 4: sinh giọng bằng LoRA và chấm trên máy local

Chỉ làm cho lượt có `voxcpm2_vn_lora_ready.zip` (ô 4 in `🏆 ĐẠT HARD GATE`). Lượt trượt cổng thì **bỏ qua pha này**, người dùng nghe gói nghe mù. **Không** chép trọng số của lượt trượt ra chỗ khác để chạy.

Claude đã dựng sẵn bản mốc **không LoRA** với cùng cấu hình. **Không chạy lại:**
- Kịch bản giảng bài liền mạch (`test_script_giang.txt`, 13 câu, 39 s): `D:\AI\VoiceStudio\temp\co-mai\speak-giang-zeroshot\`. Trang so giọng: `D:\AI\VoiceStudio\outputs\co-mai-giang-zeroshot\index.html`
- Kịch bản 8 câu cũ: `D:\AI\VoiceStudio\temp\co-mai\speak-v3a\`

**Số của bản mốc** (để đặt cạnh số LoRA trong báo cáo):

| Đo | Giọng thật (7 đoạn) | Không LoRA, giảng bài |
|---|---|---|
| ECAPA so với Unit 2 giữ riêng: TB cửa sổ 4 s / thấp nhất / cả đoạn | Unit 1: 0,772 / 0,631 / 0,947 · Unit 3: 0,611 / 0,420 / 0,820 | 0,707 / 0,627 / 0,856 |
| `mean_score` / `mean_cer` của speak | — | 96,8 / 0,0334. Ba câu cần nghe lại: "trạng" bị nghe thành "chạm", "here/there", "nhá" |
| `gap_median` (s) | 0,31–0,46 | 0,38 |
| `phrase_db_std` (dB) | 1,11–2,45 | 0,93 |
| `declination_st` (đuôi câu hạ, nửa cung) | −0,51 đến +0,98 | **2,85** |
| `boundary_jump_st` | 1,72–4,54 | 4,11 |
| `pitch_std_st` | 3,48–3,95 | 3,44 |

Với mỗi lượt X ∈ {C, D} đạt cổng:

```powershell
$X = "C"   # rồi "D"
$O = "D:\AI\VoiceStudio\outputs\lora-co-mai\$X"
$T = "D:\AI\VoiceStudio\temp\co-mai"
Expand-Archive "$O\voxcpm2_vn_lora_ready.zip" -DestinationPath "$O\lora" -Force

.\voice_studio\vs.ps1 speak --voice co-mai --lora "$O\lora" --script-file "$T\test_script_giang.txt" `
  --pause-scale 0.45 --no-level --out-dir "$T\speak-giang-lora-$X"
.\voice_studio\vs.ps1 speak --voice co-mai --lora "$O\lora" --script-file "$T\test_script.txt" `
  --pause-scale 0.45 --no-level --out-dir "$T\speak-v3-lora-$X"

$R = "research\english9-2026-11-03\voice-references"
.\voice_studio\vs.ps1 clone-check --speak-dir "$T\speak-giang-lora-$X" `
  --heldout "$R\teacher-unit2-0120-30s.wav" "$R\teacher-unit2-0600-30s.wav" "$R\teacher-unit2-1200-30s.wav" `
  --real "$R\teacher-unit1-0600-30s.wav" "$R\teacher-unit3-0120-30s.wav" `
  --others D:\AI\VoiceStudio\voices\ngoc-huyen-2-0\reference_48k.wav D:\AI\VoiceStudio\voices\vieneu-mai-anh\reference_48k.wav `
  --out "D:\AI\VoiceStudio\outputs\co-mai-giang-lora-$X" --title "Cô Mai — LoRA lượt $X, kịch bản giảng bài"
```

Sau khi xong các lượt, đo độ liền mạch **một lần cho tất cả**: 7 file giọng thật, bản mốc, rồi từng lượt LoRA.

```powershell
$R = "research\english9-2026-11-03\voice-references"; $T = "D:\AI\VoiceStudio\temp\co-mai"
D:\AI\VoiceStudio\.venv\Scripts\python.exe "$T\flow_metrics.py" `
  "$R\teacher-unit1-0120-30s.wav" "$R\teacher-unit1-0600-30s.wav" "$R\teacher-unit1-1200-30s.wav" `
  "$R\teacher-unit2-0120-30s.wav" "$R\teacher-unit2-0600-30s.wav" "$R\teacher-unit2-1200-30s.wav" `
  "$R\teacher-unit3-0120-30s.wav" `
  "$T\speak-giang-zeroshot\voice_48k.wav" "$T\speak-giang-lora-C\voice_48k.wav" "$T\speak-giang-lora-D\voice_48k.wav" `
  "$T\speak-v3a\voice_48k.wav" "$T\speak-v3-lora-C\voice_48k.wav" "$T\speak-v3-lora-D\voice_48k.wav" `
  | Out-File -Encoding utf8 "$T\flow-lora.jsonl"
```

Bỏ khỏi lệnh những file của lượt không chạy. Mỗi dòng ra là một file; cột `file` ghi `thư-mục-cha/tên-file`. Các cột chính: `gap_median`, `phrase_db_std`, `declination_st`, `boundary_jump_st`, `pitch_std_st`.

## 7. Pha 5 (tuỳ chọn): Adam A, B

Chỉ chạy khi C (và D nếu có) đã xong và còn thời gian. Làm đúng file Adam, cất ở `/content/results/A` và `/content/results/B`.

## 8. Không được làm

- Không sửa YAML, trừ cách xử lý OOM ở mục 3.4 file Adam. Không sửa logic chấm hay cổng trong notebook.
- Không mở `answer_key.json`. Không tự nghe để chấm.
- Không cài LoRA vào `D:\AI\VoiceStudio\loras\co-mai\` và không tạo file `APPROVED`. Người dùng quyết định sau khi nghe.
- Không enroll lại giọng `co-mai`.
- Không commit, không chép audio vào repo.

## 9. Báo cáo

Ghi `D:\AI\VoiceStudio\outputs\lora-co-mai\BAO-CAO-CODEX.md`. Có chạy Adam thì ghi riêng `D:\AI\VoiceStudio\outputs\lora-adam-test\BAO-CAO-CODEX.md` theo mẫu file Adam. Chép số nguyên văn từ log hoặc JSON, không làm tròn lại, không diễn giải chất lượng.

```markdown
# Kết quả LoRA cô Mai

## Môi trường
- Cách đăng nhập Colab (mục 2): … · GPU: … · Ngày giờ: …
- Lệnh pip đã đổi (nếu có): … · Thay đổi YAML vì OOM (nếu có): …

## Gói D (pha 2)
- Buổi đã tải (ID, file, bit_rate, duration_sec), buổi bị loại và lý do, tổng byte: …
- dataset_info.json: target_minutes, train_clips, val_clips, schedule, speaker_filter, transcripts: …
- Phút giữ lại từng buổi (mảng sources): …

## Lượt C (23 phút) và Lượt D (… phút)
Mỗi lượt:
- Thời gian: train … phút · ô 4 … phút · ô 5 … phút
- Dòng `📅` và `⚙️`: …
- Val loss theo checkpoint (các dòng `[val]` trong train.log): …
- Các dòng `📊` của ô 4 (chép nguyên): …
- Kết luận ô 4 (dòng 🏆 hoặc ❌, cùng các dòng ✅/⚠️): …
- Hai dòng ô 5 (clone_ngan / lora): …
- Pha 4 (nếu đạt cổng):
  - JSON cuối của 2 lệnh speak (mean_score, mean_cer, needs_review_chunks): …
  - report.json của clone-check (window_mean, window_min, full_clip từng dòng): …
- Lỗi gặp phải (traceback nếu có): …

## Độ liền mạch (flow-lora.jsonl, chép nguyên các dòng)
…

## Trang để người dùng nghe
- Nghe mù: outputs\lora-co-mai\<C|D>\voxcpm2_lora_blind_test.zip
- So giọng: outputs\co-mai-giang-lora-<C|D>\index.html
- File giọng: temp\co-mai\speak-giang-zeroshot\voice_48k.wav, temp\co-mai\speak-giang-lora-<C|D>\voice_48k.wav
```

## 10. Sau khi Codex xong

1. Người dùng nghe mù, rồi nghe cùng kịch bản giảng bài ở ba bản: không LoRA, LoRA C, LoRA D.
2. Claude đọc báo cáo, `training_report.json` và `flow-lora.jsonl` để kết luận:
   - LoRA có kéo "đuôi câu hạ giọng" về gần giọng thật (−0,5 đến +1 nửa cung) không;
   - thêm nguồn (D so với C) có giúp không;
   - có cần sửa dấu câu trong lời train (mục 1.2) cho lượt sau không.
