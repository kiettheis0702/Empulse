# Giao Codex: train thử Speaker LoRA giọng Adam trên Colab và mang kết quả về

Ngày: 18/11/2026 · Dự án `gen-video` (`voice_studio`) · Model `openbmb/VoxCPM2` · Người giao: chủ repo

## 0. Mục tiêu và giới hạn

Chạy **2 lượt train LoRA** cho giọng Adam bằng notebook `colab/VoxCPM2_VN_LoRA_Studio.ipynb` trên Google Colab, rồi mang các gói kết quả về máy:

| Lượt | Gói dữ liệu (trên máy local) | Nội dung |
|---|---|---|
| **A** (bắt buộc) | `D:\AI\VoiceStudio\loras\lora_dataset_adam-lora-test.zip` (172 MB) | 20 phút Adam (136 câu) + 24 câu tiếng Anh pha kèm. Train 144 / val 16. Lịch: 180 step = 10 epoch, lưu checkpoint mỗi 18 step |
| **B** (chạy sau A) | `D:\AI\VoiceStudio\loras\lora_dataset_adam-lora-60m.zip` (454 MB) | 60 phút Adam (404 câu) + 71 câu tiếng Anh. Train 457 / val 18. Lịch: 580 step = 10 epoch, lưu checkpoint mỗi 58 step. Xem thêm dữ liệu có giúp không |

Nguồn dữ liệu: `Phitran21/Vietnamese-Adam-TTS-50h` (CC-BY-4.0). Đây là **giọng tổng hợp** từ preset "Adam", và lời đi kèm chính là văn bản đầu vào lúc sinh. Câu đã được Whisper kiểm lại (lệch ≤ 12% ký tự).

**Không được làm:**
- Không sửa số trong `voxcpm2_lora.yaml` (lr, epoch, r, dropout, save_interval) và không sửa logic chấm/cổng trong notebook. Ngoại lệ duy nhất là mục 3.4.
- Không mở `answer_key.json` và không tự nghe để chấm. Người dùng sẽ tự nghe mù.
- Không cài LoRA vào `D:\AI\VoiceStudio\loras\<voice_id>\`. Chỉ mang về thư mục `outputs` ở mục 4.
- Gặp CAPTCHA hoặc màn hình đăng nhập Google cần người thật: dừng và báo người dùng, không tự giải.

## 1. Runtime Colab

- GPU **L4 (24 GB)** hoặc **A100**. **Không dùng T4**: code train chạy bfloat16 mà T4 không hỗ trợ sẵn, chưa ai kiểm.
- Không cần High-RAM. Ổ đĩa: model khoảng 5 GB, mỗi checkpoint khoảng 217 MB × khoảng 11 cái mỗi lượt.
- Dùng Colab CLI hoặc kết nối Colab mà Codex đang có. Notebook có dòng `!lệnh` và `%cd`, nên phải chạy trong kernel IPython/Jupyter, không chạy như file `.py`.

## 2. Chuẩn bị (một lần)

1. Upload `colab/VoxCPM2_VN_LoRA_Studio.ipynb` lên runtime.
2. Notebook có 7 ô:

| Ô | Tiêu đề | Chạy? |
|---|---|---|
| 0 | Giới thiệu (markdown) | — |
| 1 | `1. Kiểm tra GPU & Cài đặt …` | Có, một lần mỗi runtime |
| 2 | `2A. Nhập gói lora_dataset_*.zip` | Có |
| 3 | `2B. (Tuỳ chọn) Tự tạo Dataset trực tiếp trên Colab` | **Không**. Để trống `RAW_MEDIA_PATH` thì ô này không làm gì |
| 4 | `3. … Bắt đầu Train LoRA` | Có |
| 5 | `4. Chấm Điểm Đối Chứng …` | Có |
| 6 | `5. Nghe mù: giọng thật vs clone ngắn vs LoRA …` | Có |

## 3. Quy trình cho mỗi lượt (A rồi B)

### 3.1. Đưa gói lên

Upload zip của lượt đó lên `/content/lora_dataset.zip`, ghi đè file cũ nếu có. Nếu upload trực tiếp không được thì đặt zip lên Google Drive, đặt `MOUNT_GOOGLE_DRIVE = True` và `ZIP_PATH` trỏ tới file trên Drive.

### 3.2. Chạy theo thứ tự

1. Ô 1 (chỉ lần đầu của runtime).
2. Ô 2A, với `ZIP_PATH = "/content/lora_dataset.zip"`. Kiểm log có dòng `✅ Đã giải nén dataset`.
3. Ô 3 (train). Log phải có dòng `📅 Lịch train: 180 steps = 10 epoch, lưu checkpoint mỗi 18 steps` (lượt A) và `⚙️ lr=0.0001 dropout=0.0 r=32`. Lượt B phải là `580 steps = 10 epoch, lưu checkpoint mỗi 58 steps`.
4. Ô 4 (chấm từng checkpoint). Ô này in một dòng `📊 …` cho từng checkpoint, rồi in **một** trong hai: `🏆 ĐẠT HARD GATE …` hoặc `❌ TỪ CHỐI XUẤT BẢN LORA …`.
5. Ô 5 (nghe mù). Ô này in hai dòng `clone_ngan | …` và `lora | …`, rồi dòng `🎧 Gói nghe mù …`.

### 3.3. Cất kết quả của lượt trước khi chạy lượt sau

Các ô ghi đè cùng đường dẫn, nên phải chép ra `/content/results/<A|B>/` trước khi chạy lượt sau:

```bash
R=/content/results/A   # lượt B: /content/results/B
mkdir -p $R
cp /content/voxcpm2_vn_lora_ready.zip $R/ 2>/dev/null || true
cp /content/voxcpm2_lora_QA_FAILED_diagnostics.zip $R/ 2>/dev/null || true
cp /content/voxcpm2_lora_listening_pack.zip /content/voxcpm2_lora_blind_test.zip $R/
cp /content/eval_ab/training_report.json $R/
cp /content/lora_output/train.log $R/ 2>/dev/null || find /content/lora_output -name 'train.log' -exec cp {} $R/ \;
cp /content/dataset/dataset_info.json $R/
```

Lưu thêm toàn bộ output chữ của ô 3, 4, 5 vào `$R/cell_logs.txt`. Cần cả các dòng `[train] step …`, `📊`, `🏆/❌`, `⚠️` và `clone_ngan/lora`.

Không mang về thư mục `step_*` và `optimizer.pth` (mỗi checkpoint khoảng 217 MB). Trọng số tốt nhất đã nằm trong `voxcpm2_vn_lora_ready.zip`.

### 3.4. Khi có lỗi

| Lỗi | Cách xử lý |
|---|---|
| CUDA OOM ở ô 3 trên L4 | Sửa trong `/content/run_lora.yaml`: `batch_size: 1`, `grad_accum_steps: 8`, `max_batch_tokens: 4096`. Giữ nguyên lr, epoch, r và save_interval. Chạy lại ô 3 và ghi rõ đã đổi gì |
| Lỗi cài gói ở ô 1 (`datasets`, `torchcodec` …) | Được phép ghim phiên bản cho chạy được. Ghi lại lệnh `pip` đã dùng |
| `torchaudio.load` / torchcodec | Notebook đã chuyển sang `soundfile`. Nếu vẫn gặp thì báo nguyên traceback |
| Lỗi khác ở ô 4 hoặc 5 | Không tự sửa logic. Chép nguyên traceback vào báo cáo; vẫn mang về những gì đã có |
| Runtime bị ngắt giữa lúc train | Chạy lại từ ô 2A. Ô 3 sẽ xoá `/content/lora_output` và train lại từ đầu |

## 4. Mang về máy local

Đặt đúng chỗ sau. Không đặt vào `loras\`.

```text
D:\AI\VoiceStudio\outputs\lora-adam-test\
├── A\
│   ├── voxcpm2_vn_lora_ready.zip            (nếu đạt cổng)
│   ├── voxcpm2_lora_QA_FAILED_diagnostics.zip (nếu trượt cổng)
│   ├── voxcpm2_lora_listening_pack.zip
│   ├── voxcpm2_lora_blind_test.zip
│   ├── training_report.json
│   ├── dataset_info.json
│   ├── train.log
│   └── cell_logs.txt
└── B\  (cùng cấu trúc)
```

## 5. Báo cáo trả về

Ghi file `D:\AI\VoiceStudio\outputs\lora-adam-test\BAO-CAO-CODEX.md` theo mẫu dưới. Chép số **nguyên văn từ log**, không làm tròn lại và không diễn giải chất lượng.

```markdown
# Kết quả train thử LoRA Adam

## Môi trường
- GPU: … · Colab runtime: … · Ngày giờ: …
- Lệnh pip đã đổi (nếu có): …
- Thay đổi YAML vì OOM (nếu có): …

## Lượt A (20 phút)
- Thời gian: train … phút · ô 4 … phút · ô 5 … phút
- Dòng lịch train: `📅 …`
- Val loss theo checkpoint (từ train.log, các dòng `[val]`): …
- Các dòng `📊` của ô 4 (chép nguyên):
  …
- Kết luận ô 4 (chép nguyên dòng 🏆 hoặc ❌ và các dòng ⚠️): …
- Hai dòng của ô 5 (clone_ngan / lora): …
- Lỗi gặp phải (traceback nếu có): …

## Lượt B (60 phút)
(cùng mục như lượt A)
```

## 6. Sau khi Codex xong

Người dùng mở `voxcpm2_lora_blind_test.zip` (giải nén rồi mở `index.html`) để nghe mù. Sau đó Claude đọc `BAO-CAO-CODEX.md`, `training_report.json` và `metrics.json` để kết luận hướng dài đạt hay chưa và có ngang bản gốc hay không.
