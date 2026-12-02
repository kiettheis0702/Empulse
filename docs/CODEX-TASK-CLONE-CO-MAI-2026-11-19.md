# Giao Codex: lấy audio bài giảng cô Mai, làm clone ngắn bản 2, chuẩn bị và train LoRA

Ngày: 19/11/2026 · Dự án `gen-video` (`voice_studio`) · Phân tích gốc: [`docs/PHAN-TICH-CLONE-GIONG-CO-MAI-2026-11-18.md`](PHAN-TICH-CLONE-GIONG-CO-MAI-2026-11-18.md)

> **Cập nhật 19/11 tối:** pha 1–3 đã xong (pha 3 do Claude chạy lại sau khi sửa bộ lọc, được 23,14 phút). Việc còn lại nằm ở [`CODEX-TASK-CO-MAI-LUOT-C-2026-11-19.md`](CODEX-TASK-CO-MAI-LUOT-C-2026-11-19.md).

## 0. Mục tiêu, thứ tự, giới hạn

| Pha | Việc | Chạy ở đâu | Kết quả |
|---|---|---|---|
| 1 | Lấy audio gốc của 7 buổi giảng (chỉ đọc) | Máy local | `D:\AI\VoiceStudio\sources\co-mai\*.m4a` + `SOURCES.json` |
| 2 | Làm lại clone ngắn từ audio gốc, chấm bằng `clone-check` | Máy local (RTX 5070) | Giọng `co-mai` + trang `D:\AI\VoiceStudio\outputs\co-mai-clone-ngan-v2\index.html` |
| 3 | Đóng gói dữ liệu hướng dài (khoảng 25 phút sạch) | Máy local | `D:\AI\VoiceStudio\loras\lora_dataset_co-mai-lora.zip` |
| 4 | Train và chấm LoRA trên Colab (lượt C) | Colab L4/A100 | Các gói kết quả trong `D:\AI\VoiceStudio\outputs\lora-co-mai\` |
| 5 | Viết báo cáo | Máy local | `D:\AI\VoiceStudio\outputs\co-mai-clone-ngan-v2\BAO-CAO-CODEX.md` |

**Giới hạn bắt buộc:**
- **Chỉ đọc** trên LMS, Google Sheet và Drive: không sửa, không đổi quyền chia sẻ, không tải lên lại. Không ghi token hay mật khẩu vào file, log hoặc báo cáo.
- Audio chỉ để ở ổ `D:\`. Không chép vào repo và không commit.
- Trước mỗi việc nặng (enroll, speak, collect-lora) phải có ≥ 8 GB RAM trống. GPU local chỉ chạy **một việc một lúc**. Không dừng tiến trình của người khác.
- Không xoá giọng `co-mai-thu` (bản 1, dùng để so sánh).
- **Không dùng buổi Unit 1 và Unit 2.** Unit 1 đã dùng tạo bản 1; các đoạn Unit 2 là giọng thật **giữ riêng** để chấm. Dùng chúng làm dữ liệu thì phép chấm mất giá trị.
- Gặp CAPTCHA hoặc màn đăng nhập cần người thật: dừng và báo người dùng.

## 1. Pha 1: lấy audio 7 buổi

Danh mục gốc: `research/english9-2026-11-03/voice-references/video-inventory.json`.

| # | ID LMS | Bài | Lưu thành |
|---|---|---|---|
| 1 | `01a0cf32df5c77439977a4f6ddc88658` | (23.9) Unit 4 remembering the past, buổi 1 | `01_unit4_b1.m4a` |
| 2 | `01a13f8d51c67c1b9d6dd7255b8667b6` | (15.10) Unit 6 Vietnamese lifestyle, buổi 1 | `02_unit6_b1.m4a` |
| 3 | `01a18ac73ba97db59396c6f529d1dd96` | (28.10) Unit 8 tourism, buổi 1 | `03_unit8_b1.m4a` |
| 4 | `019f83a81d46765e8381abee645754dd` | (20.7) Chủ đề 4. Phối thì | `04_chude4_phoithi.m4a` |
| 5 | `019ffe8e533e7c0bb8cea17a989b5cfa` | (13.8) Chủ đề 14. Câu tường thuật | `05_chude14_tuongthuat.m4a` |
| 6 | `01a1825b2c3072d8a6b33759be447f30` | (26.10) Ôn tập ngữ pháp lần 1, buổi 2 | `06_ontap_b2.m4a` |
| 7 | `01a042f94dd37d2ba27afb53fb6b72bb` | (26.8) Chủ đề 19. Trọng âm, phát âm (nhiều tiếng Anh) | `07_chude19_phatam.m4a` |

**Cách lấy** (chọn một, đều chỉ đọc):
- **Cách A, LMS:** dùng lại đúng cách của `research/english9-2026-11-03/voice-references/sample_teacher_media.cjs` và `read_teacher_media.cjs`:
  - client đã đăng nhập sẵn của dự án `C:\Users\ADMIN\Documents\link-empire-sheet`;
  - `GET /api/media/v2/resources/<id>` để lấy `fileUrl`;
  - proxy local có hỗ trợ `Range` để ffmpeg tua.
  - Nâng giới hạn byte của proxy (bản cũ dừng ở 300 MB) lên khoảng 4 GB cho cả lượt, và ghi lại tổng byte đã tải.
- **Cách B, Google Drive:** nếu Codex có quyền Drive bằng tài khoản của người dùng, có thể lấy file gốc của đúng các buổi trên. Link Drive trong sheet không công khai (thử ngày 19/11 ra 404).

**Cắt audio:** mỗi buổi lấy từ 02:00 tới 14:00 (bỏ phần chào đầu buổi), chỉ âm thanh, **không mã hoá lại**:

```powershell
ffmpeg -hide_banner -loglevel error -ss 120 -i "<url hoặc file>" -t 720 -vn -c:a copy "D:\AI\VoiceStudio\sources\co-mai\01_unit4_b1.m4a"
# Nếu -c:a copy lỗi (container .mov…): -vn -ac 1 -ar 48000 -c:a flac "...\01_unit4_b1.flac"
```

Sau đó ghi `D:\AI\VoiceStudio\sources\co-mai\SOURCES.json`, mỗi buổi gồm: `id`, `title`, `start_sec` (120), `duration_sec` (đo bằng ffprobe), `codec`, `sample_rate`, `channels`, `sha256`.

## 2. Pha 2: clone ngắn bản 2

Chạy trong PowerShell, đứng ở thư mục repo `c:\Users\ADMIN\Documents\ChatGPT\gen-video`.

**2.1. Cắt đoạn để tạo giọng:** lấy 2 phút đầu của mỗi file, tức phút 02:00–04:00 của buổi giảng. Lưu vào thư mục tạm, **không** để trong `sources\co-mai` (tránh trùng lặp ở pha 3):

```powershell
New-Item -ItemType Directory -Force D:\AI\VoiceStudio\temp\co-mai\enroll | Out-Null
Get-ChildItem D:\AI\VoiceStudio\sources\co-mai\* -Include *.m4a,*.flac | ForEach-Object {
  ffmpeg -hide_banner -loglevel error -y -i $_.FullName -t 120 -ac 1 -ar 48000 "D:\AI\VoiceStudio\temp\co-mai\enroll\$($_.BaseName).wav"
}
```

**2.2. Tạo giọng `co-mai`** (tự lọc ECAPA khi có nhiều nguồn; tự dựng bộ mẫu theo sắc thái):

```powershell
.\voice_studio\vs.ps1 enroll D:\AI\VoiceStudio\temp\co-mai\enroll --id co-mai --name "Cô Mai (Tiếng Anh 9)" --accent Bắc --separate never
```

Chép nguyên JSON kết quả vào báo cáo (`prompt_bank_styles`, `prompt_duration_sec`, `reference_duration_sec`, `snr_db`, `prompt_text_review`).

**2.3. Sinh câu thử:** dùng đúng file câu đã dùng cho bản 1:

```powershell
.\voice_studio\vs.ps1 speak --voice co-mai --script-file research\english9-2026-11-03\voice-references\co-mai-test-script.txt --candidates 2 --out-dir D:\AI\VoiceStudio\temp\co-mai\speak-v2
```

**2.4. Chấm so với giọng thật giữ riêng:**

```powershell
$R = "research\english9-2026-11-03\voice-references"
.\voice_studio\vs.ps1 clone-check --speak-dir D:\AI\VoiceStudio\temp\co-mai\speak-v2 `
  --heldout "$R\teacher-unit2-0120-30s.wav" "$R\teacher-unit2-0600-30s.wav" "$R\teacher-unit2-1200-30s.wav" `
  --real "$R\teacher-unit1-0600-30s.wav" "$R\teacher-unit3-0120-30s.wav" `
  --others D:\AI\VoiceStudio\voices\ngoc-huyen-2-0\reference_48k.wav D:\AI\VoiceStudio\voices\vieneu-mai-anh\reference_48k.wav `
  --out D:\AI\VoiceStudio\outputs\co-mai-clone-ngan-v2 --title "Clone ngắn cô Mai — bản 2 (7 buổi, audio gốc)"
```

**Mốc của bản 1** (`co-mai-thu`, đã chạy cùng lệnh, kết quả ở `D:\AI\VoiceStudio\outputs\co-mai-clone-ngan-thu\report.json`):

| Bản | Giống TB (cửa sổ 4 s) | Cả đoạn |
|---|---|---|
| Clone bản 1 | 0,644 | 0,817 |
| Thật Unit 1 / Unit 3 | 0,772 / 0,611 | 0,947 / 0,820 |
| Giọng khác | 0,263–0,339 | 0,296–0,369 |

Ghi vào báo cáo số của bản 2 cạnh các mốc này. **Không tự kết luận "tốt hơn" hay "đạt"**; người dùng sẽ nghe trang `index.html`.

## 3. Pha 3: dữ liệu hướng dài

```powershell
.\voice_studio\vs.ps1 collect-lora D:\AI\VoiceStudio\sources\co-mai --name co-mai-lora `
  --anchor-voice co-mai --min-speaker-sim 0.65 --separate never --target-minutes 25
```

- Không cần `--slice-start`, vì file đã được cắt từ 02:00.
- Mặc định đã bỏ các câu có từ tiếng Anh hoặc chữ cái đáp án; ước tính khoảng 24% số câu. **Không** thêm `--keep-english-clips`.
- Ghi vào báo cáo từ `D:\AI\VoiceStudio\loras\dataset_co-mai-lora\dataset_info.json`:
  - `target_minutes`, `train_clips`, `val_clips`, `schedule`;
  - `speaker_filter` (đã giữ / đã loại, mean và min similarity);
  - `transcripts` (`english_rejected`, `hallucination_rejected`).
- Nếu được dưới 20 phút sạch, **dừng ở đây** và báo lại. Không hạ ngưỡng ECAPA, không bật `--keep-english-clips` để bù.

## 4. Pha 4: train trên Colab (lượt C)

Làm đúng như mục 1–4 của [`docs/CODEX-TASK-LORA-ADAM-TEST-2026-11-18.md`](CODEX-TASK-LORA-ADAM-TEST-2026-11-18.md) (runtime, ô cần chạy, cách cất kết quả, cách xử lý lỗi), chỉ thay:
- Zip: `D:\AI\VoiceStudio\loras\lora_dataset_co-mai-lora.zip`.
- Thư mục cất trên Colab: `/content/results/C`.
- Mang về: `D:\AI\VoiceStudio\outputs\lora-co-mai\` (cùng danh sách file như lượt A).
- **Thứ tự nếu chung một runtime:** Adam A, rồi cô Mai C, rồi Adam B. Giữa các lượt phải cất kết quả (mục 3.3 của file Adam).

Không cài LoRA vào `D:\AI\VoiceStudio\loras\co-mai\`. Người dùng quyết định sau khi nghe.

## 5. Pha 5: báo cáo

Ghi `D:\AI\VoiceStudio\outputs\co-mai-clone-ngan-v2\BAO-CAO-CODEX.md`. Chép số **nguyên văn** từ log và JSON.

```markdown
# Kết quả clone cô Mai (Codex)

## Pha 1 — Audio
- Cách lấy: A (LMS) / B (Drive) · tổng byte tải: …
- Bảng 7 buổi: tên file · thời lượng · codec · sample rate · sha256 (rút gọn)
- Buổi nào lỗi / thiếu: …

## Pha 2 — Clone ngắn bản 2
- JSON kết quả enroll: …
- speak: mean_score … · mean_cer … · needs_review_chunks …
- clone-check (các dòng rows trong report.json): …

## Pha 3 — Dữ liệu hướng dài
- dataset_info: target_minutes … · train/val … · schedule … · speaker_filter … · transcripts …

## Pha 4 — Colab lượt C
- GPU · thời gian train/chấm · các dòng 📊 · dòng 🏆/❌ · các dòng ⚠️ · hai dòng clone_ngan/lora của ô nghe mù

## Lỗi và thay đổi so với hướng dẫn
- …
```
