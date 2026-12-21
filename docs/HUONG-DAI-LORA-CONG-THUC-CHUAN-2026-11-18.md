# Hướng dài (Speaker LoRA): công thức chuẩn và cách chấm mới

Ngày: 18/11/2026 · Phạm vi: `voice_studio/collector.py`, `voice_studio/lora_prep.py`, `voice_studio/cli.py`, `colab/VoxCPM2_VN_LoRA_Studio.ipynb` · Bỏ qua phần quyền/đồng ý theo yêu cầu.

## 1. Kết luận ngắn

Đã sửa theo hướng dẫn chính thức của VoxCPM các phần dưới đây. Lý do và nguồn ở mục 3.

- **Công thức train:** `lr 1e-4`, `dropout 0`, 50% câu có `ref_audio`, train ngắn và mỗi epoch lưu một checkpoint.
- **Dữ liệu:** cắt lặng đầu/đuôi, cân âm lượng, và thêm chế độ **đọc theo kịch bản** để lời train khớp tuyệt đối với tiếng.
- **Cách chấm:** so giọng với câu thật giữ riêng thay vì câu mồi, thêm câu dài, báo LoRA hơn hay kém clone ngắn, và xuất trang nghe so sánh.
- **Cổng chặn:** câu song ngữ chỉ chặn lỗi tiếng Anh mới so với clone ngắn. Máy không tự nạp LoRA không hơn clone ngắn, trừ khi người nghe đặt file `APPROVED`.

Chưa có kết quả train thật trên dữ liệu thật với công thức mới. Bước này phải chạy trên Colab (mục 4). Hướng dài chỉ đáng dùng khi checkpoint tốt nhất **hơn clone ngắn** cả về số đo lẫn tai nghe. Nếu không hơn thì dùng hướng ngắn.

## 2. Bên lớn và tài liệu chính thức làm thế nào

| Nguồn | Điểm chính áp dụng được |
|---|---|
| Hướng dẫn fine-tune VoxCPM (voxcpm.readthedocs.io/en/latest/finetuning/finetune.html) | "For single-speaker cloning, 1–3 epochs are usually sufficient … overfitting can emerge very early." "Save multiple checkpoints … evaluate them with actual inference." "Validation loss does not always correlate perfectly with perceptual quality." LoRA `lr 1e-4`, `weight_decay 0.01`, `dropout 0.0` trừ khi quá khớp, `r 32` cho clone giọng. "30–50% of your training samples include `ref_audio`." "Trim trailing silence to < 0.5 seconds." "Ensure the text matches the audio exactly." "Normalize volume." Câu 3–30 s. |
| FAQ fine-tune VoxCPM (…/finetuning/faq.html) | Lặng đuôi > 0,5 s là "nguyên nhân phổ biến nhất" khiến model đọc không dừng. Quá khớp "có thể xuất hiện trong vài trăm bước với dữ liệu nhỏ". Giữ `training_cfg_rate 0.1`. Khi hết VRAM: giảm `batch_size`/`max_batch_tokens`, tăng `grad_accum_steps`. Cấu hình LoRA lúc chạy phải trùng lúc train, `skipped_keys` phải rỗng. |
| ElevenLabs Professional Voice Clone | Tối thiểu 30 phút, tốt nhất 2–3 giờ. Một người nói, sạch, **nhất quán** về giọng, cách đọc và chất lượng thu. |
| Nghiên cứu clone giọng ít dữ liệu (2026, giọng Singapore) | Đo độ giống giọng so với **giọng thật giữ riêng**, không chỉ so với câu mồi. Đo lỗi đọc trên **câu dài**. |

## 3. Trước và sau

| Hạng mục | Trước | Giờ | Lý do |
|---|---|---|---|
| Learning rate | `5e-5` | `1e-4` | Giá trị chính thức cho LoRA |
| Dropout LoRA | `0.05` | `0.0` | Chính thức: 0 trừ khi quá khớp. Quá khớp được xử lý bằng cách chọn checkpoint sớm |
| Lịch train | 12–18 epoch (sàn 80 step), 4 checkpoint | Tối đa 10 epoch (6 nếu warm-start), **mỗi epoch 1 checkpoint**, warmup 10% | Chính thức: 1–3 epoch thường đủ, phải chọn checkpoint bằng giọng sinh thật. Lịch mới quét qua vùng đó để tìm điểm tốt nhất |
| Tỉ lệ câu có `ref_audio` | 80% | 50% | Chính thức 30–50%, để giữ cả chế độ clone theo mẫu lẫn chế độ đọc tiếp |
| Lặng đầu/đuôi | Nguồn kho mở không cắt; nguồn video cắt 0,05/0,13 s ở ngưỡng −42 dB | Mọi câu (kể cả câu tiếng Anh pha kèm): đầu ≤ 0,2 s, đuôi ≤ 0,3 s | Lặng đuôi dài khiến model đọc không dừng |
| Âm lượng | Chuẩn hoá đỉnh theo cả file nguồn | Mỗi câu cân về −22 dBFS (phần có tiếng), đỉnh ≤ −1 dBFS | Chính thức: chuẩn hoá khi mức âm không đều |
| Lời train | Whisper nghe | Thêm `--script`: lời lấy đúng từ kịch bản đã đọc, Whisper chỉ kiểm (lệch > 15% ký tự thì bỏ câu) | Chính thức: lời phải khớp âm thanh tuyệt đối |
| GPU < 18 GB trên Colab | Hạ `r` xuống 16 | Giữ `r 32`, chỉ giảm batch | VRAM chủ yếu do activation, không do rank. Hạ rank chỉ làm LoRA yếu đi |
| Mốc so giọng khi chấm | ECAPA so với **câu mồi** | ECAPA so với **tâm các câu thật giữ riêng** (không gồm câu mồi) | Clone ngắn vốn chép câu mồi, nên so với câu mồi luôn có lợi cho clone ngắn |
| Câu chấm | 3 câu ngắn | Thêm `vi_long` (khoảng 17 s) | Bắt lỗi không dừng và trôi giọng ở câu dài |
| Checkpoint chấm | Mọi `step_*` | Bỏ `step_0000000` (sau 1 bước), bỏ bản lưu cuối trùng trọng số | Bỏ phần chấm vô ích |
| Kết luận | Đạt hay trượt cổng | Thêm `gain_vs_zero_shot` và `beats_zero_shot` (≥ +0,01), cùng trang nghe so sánh `voxcpm2_lora_listening_pack.zip` | Biết LoRA có thật sự hơn hướng ngắn không, và chọn bằng tai |
| Cổng câu song ngữ | Đòi tuyệt đối đủ 3 cụm tiếng Anh | Chỉ chặn lỗi tiếng Anh **mới** so với clone ngắn; lỗi sẵn có được in cảnh báo (`bilingual_absolute_ok`). Áp cho cả notebook lẫn `lora_gate.py` | Đo thật: clone ngắn cũng đọc "phrasal verbs" thành "Friends of Verbs". Trong kho `vn-bilingual-base`, clone ngắn `ngoc-huyen-2-0` thiếu cụm này ở cả 5 checkpoint. Quy tắc tuyệt đối chặn cả LoRA đã tốt hơn. Quy tắc mới vẫn chặn mọi checkpoint hỏng của kho đó (test với dữ liệu thật vẫn qua) |
| Tự nạp trên máy | Qua cổng và khớp SHA là nạp | Thêm điều kiện: không nạp nếu `beats_zero_shot: false`. File `APPROVED` (đặt sau khi đã nghe) vẫn cho nạp. Log in lý do khi bỏ qua LoRA của đúng giọng đó | LoRA không hơn clone ngắn chỉ tốn thêm GPU, không đem lại gì |
| Đọc file khi chấm | `torchaudio.load` | `soundfile` | `torchaudio` ≥ 2.9 chuyển `load` sang torchcodec. Trên máy này DLL torchcodec lỗi nên ô chấm dừng ngang |

Không đổi: `weight_decay 0.01`, `r = alpha = 32`, `enable_lm/enable_dit`, `training_cfg_rate` để mặc định 0,1, tách train/val không rò rỉ, 15% tiếng Anh pha kèm, cổng chặn và chữ ký `weights_sha256`.

## 4. Đã đo trên máy này

- **Train ngay trên RTX 5070 12 GB:** chạy được nhưng không thực tế. Bài thử 4 bước × 8 câu (batch 1, tích luỹ 8, `max_batch_tokens 4096`, r 32) cho VRAM đỉnh 11.895 MiB trên 12.227 MiB và 150–190 s mỗi bước, tức khoảng 20 s mỗi câu. Lượt train 15 phút giọng (khoảng 120 câu × 10 epoch) sẽ mất khoảng 4 giờ, và VRAM gần như chắc chắn tràn sang RAM. Kết luận: train trên Colab L4/A100. Mỗi checkpoint nặng khoảng 217 MB (72 MB trọng số LoRA và 145 MB trạng thái optimizer).
- **Chạy thật ô chấm (Bước 4) của notebook trên máy:** dùng checkpoint của bài thử, với đường dẫn Colab đổi sang thư mục local và ECAPA speechbrain thay bằng bản port `voice_studio/speaker.py`. Kết quả ở mục 6. Mục đích chỉ là chứng minh code chấm mới chạy đúng. Checkpoint 4 bước chưa học gì, nên các con số không nói lên chất lượng.

## 5. Cách dùng

```powershell
# Tốt nhất: tự thu giọng host đọc theo kịch bản 70 câu (khoảng 11 phút), rồi:
.\voice_studio\vs.ps1 prepare-lora "D:\ThuAm\empire_nam_kichban.wav" --name empire_nam_lora --script voice_studio\assets\golden_lora_script_120.txt

# Hoặc gom từ video/bài giảng sẵn có (lời do Whisper nghe):
.\voice_studio\vs.ps1 collect-lora "D:\BaiGiang\Unit1.mp4" --name co_mai --target-minutes 15 --slice-start 120 --slice-duration 600
```

Sau đó mở notebook trên Colab (L4), tải `lora_dataset_<ten>.zip` lên rồi chạy hết 4 ô. Đọc dòng "so với clone ngắn" của từng checkpoint, rồi mở `index.html` trong `voxcpm2_lora_listening_pack.zip` để nghe. Chỉ đem `voxcpm2_vn_lora_ready.zip` về `D:\AI\VoiceStudio\loras\<voice_id>\` khi tai nghe thấy hơn clone ngắn.

## 6. Kết quả chạy thử ô chấm trên máy

Dữ liệu: 3,7 phút giọng `vi:capybara1812_0036` trong kho `v2-pool` (chỉ dùng nghiên cứu nội bộ). Checkpoint: bài thử 4 bước. Chạy 1 seed cho nhanh (notebook thật chạy 3 seed). Lệnh chạy là script trong thư mục nháp của phiên; kết quả nằm ở `D:\AI\VoiceStudio\temp\lora-exp\nb-eval\`.

| Kiểm | Kết quả |
|---|---|
| Lọc checkpoint | `step_0000000` bị bỏ. `step_0000004` trùng trọng số với `step_0000003` nên được gộp. Chỉ chấm `step_0000003`: **đúng** |
| Mốc so giọng | Val chỉ có 2 câu tiếng Việt, cả hai dùng làm câu mồi/ref, nên ô chấm tự lấy thêm 12 câu train không dùng làm mồi và ghi rõ "val + train (val quá ít)": **đúng** |
| Câu dài `vi_long` | Clone ngắn 14,2 s, LoRA 14,6 s, CER 0 cả hai, dừng đúng chỗ: **đúng** |
| Số "so với clone ngắn" | Clone ngắn 0,790; LoRA 0,788; chênh **−0,002**, in cảnh báo "LoRA KHÔNG hơn rõ clone ngắn": **đúng** (4 bước train thì chưa học gì là bình thường) |
| Cổng song ngữ tương đối | Clone ngắn thiếu "phrasal verbs" và "look forward to"; LoRA chỉ thiếu "phrasal verbs" → không chặn, nhưng in cảnh báo tiếng Anh chưa hoàn hảo: **đúng** |
| Nhánh đạt cổng | Xuất `voxcpm2_vn_lora_ready.zip` kèm `training_report.json` có `beats_zero_shot: false` (nên máy sẽ không tự nạp): **đúng** |
| Nhánh trượt cổng | Lần chạy trước, khi cổng song ngữ còn tuyệt đối, đã xuất `voxcpm2_lora_QA_FAILED_diagnostics.zip`: **đúng** |
| Trang nghe | `voxcpm2_lora_listening_pack.zip` gồm `index.html`, 8 file MP3 và `training_report.json`: **đúng** |

Số đo trên chỉ để kiểm code chấm. Chúng không nói gì về chất lượng của công thức mới.

## 7. Còn mở

1. **Chưa có lượt train thật với công thức mới.** Đã chuẩn bị lượt thử đầu tiên với giọng Adam (`Phitran21/Vietnamese-Adam-TTS-50h`, giọng tổng hợp, CC-BY-4.0): gói 20 phút và gói 60 phút đã đóng sẵn, giao Codex chạy theo [`docs/CODEX-TASK-LORA-ADAM-TEST-2026-11-18.md`](CODEX-TASK-LORA-ADAM-TEST-2026-11-18.md). Notebook có thêm ô **nghe mù** (bản thu thật, clone ngắn và LoRA, cùng một câu giữ riêng). Mốc đo sơ bộ trên máy, chỉ 3 câu nên chưa đủ để kết luận: clone ngắn đạt ECAPA 0,881 so với chính câu thật cùng lời, CER 0,002, và đọc chậm hơn bản gốc khoảng 10%. Vì Adam là giọng tổng hợp, sạch và đều, nên kết quả sẽ là trường hợp dễ. Với giọng người thật vẫn cần một lượt riêng (thu `empire-nam` theo kịch bản).
2. **Các ngưỡng mới là ước lượng, chưa hiệu chỉnh trên dữ liệu thật:** mức hơn clone ngắn +0,01 ECAPA, độ lệch kịch bản 15% ký tự, mức −22 dBFS. Nên xem lại sau lượt train thật đầu tiên.
3. **Lượng dữ liệu:** công cụ đang nhắm 10–20 phút. ElevenLabs khuyên từ 30 phút và tốt nhất 2–3 giờ, còn VoxCPM nói "nhiều dữ liệu hơn không phải lúc nào cũng tốt hơn, hãy ưu tiên chất lượng". Nếu lượt đầu chưa hơn clone ngắn, hướng nên thử tiếp là thêm dữ liệu sạch và nhất quán (cùng micro, cùng phòng, cùng cách đọc), không phải train lâu hơn.
4. **Chưa lọc tạp âm theo SNR từng câu.** Hiện chỉ có lọc năng lượng/đột biến và tách nhạc HDemucs. Chính thức ghi "model nhạy với tạp âm nền".
