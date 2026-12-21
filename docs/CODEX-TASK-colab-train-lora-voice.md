# Đặc tả Kỹ thuật Giao Codex: Setup & Huấn luyện LoRA `VoxCPM2` Tiếng Việt + Song ngữ trên Google Colab (Bản Khóa Chặt Chất Lượng v2)

Ngày cập nhật: 18/11/2026 · Dự án: `gen-video` (`voice_studio`) · Mô hình đích: `openbmb/VoxCPM2` (2B tham số, decoder 48 kHz).

> **Cập nhật 18/11/2026 tối: các số siêu tham số trong tài liệu này đã lỗi thời.** Đó là `learning_rate 5e-5`, `dropout 0.05`, lưu mỗi 500 step đến 2.500, `r=16` khi GPU nhỏ, và lịch 12–18 epoch. Công thức hiện hành theo hướng dẫn chính thức VoxCPM là `lr 1e-4`, `dropout 0.0`, `r 32` mọi GPU, mỗi epoch một checkpoint (tối đa 10 epoch), 50% câu có `ref_audio`, cắt lặng đuôi ≤ 0,3 s và cân âm lượng. Công thức này do `voice_studio/collector.py` sinh tự động trong `voxcpm2_lora.yaml` và do notebook `colab/VoxCPM2_VN_LoRA_Studio.ipynb` áp dụng. Xem lý do và cách chấm mới tại [`docs/HUONG-DAI-LORA-CONG-THUC-CHUAN-2026-11-18.md`](HUONG-DAI-LORA-CONG-THUC-CHUAN-2026-11-18.md). Đừng chép số từ các mục bên dưới vào YAML.

> **MỤC TIÊU TỐI THƯỢNG (KHÔNG ĐƯỢC THỎA HIỆP):**
> Bản LoRA trả về **BẮT BUỘC phải nghe tốt hơn hoặc tối thiểu ngang bằng mô hình gốc ở MỌI tiêu chí** (thanh điệu Tiếng Việt, phụ âm đầu/cuối khó, cụm Tiếng Anh xen câu, và độ giống màu giọng gốc). Nếu bất kỳ checkpoint nào bị quên Tiếng Anh, bị ám giọng người khác, bị rè kim loại cuối câu hoặc giảm điểm tương đồng giọng nói so với Base (`set_lora_enabled(False)`), Codex **TUYỆT ĐỐI KHÔNG ĐƯỢC BÀN GIAO BỪA** mà phải chọn checkpoint sớm hơn đạt chuẩn hoặc hạ `learning_rate` train lại theo đúng quy tắc dưới đây.

---

## 1. Bối cảnh Hệ thống & Cơ chế Tự động Nhận LoRA tại Máy Local

1. Trên máy local (`RTX 5070 12GB VRAM`), hệ thống `voice_studio/` đã vận hành hoàn chỉnh chế độ **Zero-shot Cloning** của `openbmb/VoxCPM2` (48 kHz), nhưng 12 GB VRAM không đủ để chạy bước **Fine-tune LoRA** (~18–22 GB VRAM).
2. Nhiệm vụ của Codex là **chạy huấn luyện LoRA trên GPU Google Colab (`L4 24GB` hoặc `A100 40GB`)**, chấm điểm đối chứng từng checkpoint (`step_0000500`, `step_0001000`, ...), và chỉ tải trọng số tốt nhất (`~35–70 MB`) đặt đúng vào `D:\AI\VoiceStudio\loras\`.
3. Hàm `_auto_discover_lora()` trong `voice_studio/pipeline.py` đã lập trình sẵn thứ tự ưu tiên tự động (không cần sửa code local):
   - Ưu tiên 1: `D:\AI\VoiceStudio\loras\<voice_id>\lora_weights.safetensors` (Speaker LoRA riêng của giọng đó).
   - Ưu tiên 2: `D:\AI\VoiceStudio\loras\vn-bilingual-base\lora_weights.safetensors` (LoRA nền Tiếng Việt + Song ngữ dùng chung cho mọi giọng zero-shot).

| Gói huấn luyện | Thư mục đích trên ổ `D:` | Bản chất & Tác dụng |
|---|---|---|
| **Gói 1 — `vn-bilingual-base`** *(Chạy ngay 100% từ dữ liệu mở trên Hugging Face)* | `D:\AI\VoiceStudio\loras\vn-bilingual-base\` | LoRA nền Đa người nói Tiếng Việt + Duy trì Tiếng Anh (Multi-speaker Phonetic Adapter). Giúp **mọi giọng clone bất kỳ** đọc tròn 6 thanh điệu, chuẩn `tr/ch/s/x/r/ng/nh` mà **không làm mất màu giọng gốc** và **không quên phát âm Tiếng Anh** |
| **Gói 2 — `<voice_id>`** *(Speaker LoRA cho từng giọng chủ lực: `ngoc-huyen-2-0`, `ngoc-huyen-beta`, `empire-nam`)* | `D:\AI\VoiceStudio\loras\<voice_id>\` | Khởi tạo tiếp nối (warm-start) từ Gói 1 rồi tinh chỉnh nhẹ trên 8–15 phút audio sạch của **đúng 1 người nói** để khóa cứng 99% màu giọng, nhịp lấy hơi và khẩu hình riêng |

---

## 2. TÁM CẠM BẪY CHẾT NGƯỜI TRONG CODE `VoxCPM2` MÀ CODEX CẤM MẮC PHẢI

Đã kiểm toán trực tiếp mã nguồn `voxcpm/training/packers.py`, `voxcpm/training/data.py`, `voxcpm/core.py` và `scripts/train_voxcpm_finetune.py`. Codex **bắt buộc tuân thủ 8 quy tắc kỹ thuật sau** (sai 1 trong 8 điều này kết quả ra sẽ dở hơn bản chưa train!):

### Bẫy 1 — Cấm train Gói 1 (`vn-bilingual-base`) chỉ bằng 100% Tiếng Việt đơn ngữ hoặc ít người nói!
- **Nguyên nhân hỏng:** Tập `pnnbao-ump/VieNeu-TTS-140h` thuần Việt 100% và có những người nói chiếm tỷ lệ lớn. Nếu train LoRA `base_lm` (`q_proj, k_proj, v_proj, o_proj`) trên 100% câu thuần Việt hoặc chỉ 1–3 giọng đọc với `lr >= 1e-4`:
  1. Mô hình sẽ **quên thảm khốc (catastrophic forgetting) phát âm Tiếng Anh bản xứ** $\rightarrow$ đọc `Empire Team`, `phrasal verbs`, `look forward to` thành giọng Việt hóa nặng hơn cả trước khi train!
  2. Màu giọng của người đọc trong tập train sẽ **ám cứng vào LoRA**, làm hỏng khả năng clone giọng Ngọc Huyền / Empire Nam!
- **Quy tắc bắt buộc cho Gói 1:**
  - Phải lấy **tối thiểu `>= 24` người nói (speakers) khác nhau** (cân bằng Nam/Nữ, giọng chuẩn miền Bắc & miền Nam phòng thu, khống chế **tối đa `150` câu / 1 speaker** để không giọng nào thống trị adapter).
  - **Tỷ lệ pha trộn bắt buộc `80% Tiếng Việt + 20% Tiếng Anh / Song ngữ`:**
    - `80%` (~2.800 – 3.200 câu): Giọng phòng thu Tiếng Việt sạch (`SNR >= 25 dB`, ưu tiên nguồn `>= 24 kHz` / `48 kHz` từ hệ sinh thái `pnnbao-ump` / `linhtran92/viet_bud500` / `capleaf/viVoice`).
    - `20%` (~700 – 800 câu): Giọng phòng thu Tiếng Anh chuẩn đa người nói (`LibriTTS-R` clean 24kHz hoặc `VCTK` 48kHz, cũng ghép cặp `ref_audio` cùng speaker) + câu song ngữ Anh–Việt để giữ nguyên 100% năng lực phát âm Tiếng Anh của `VoxCPM2`!

### Bẫy 2 — Khớp đồng thời cả 2 chế độ suy luận (`ref_continuation` & `reference`) của `VoxCPM2StudioEngine`
- **Nguyên nhân hỏng:** Trong `voxcpm/training/packers.py` (dòng 123–145):
  - Nếu 100% dòng trong `train.jsonl` đều có `ref_audio`, mô hình chỉ học nhánh `process_tts_data_with_ref` (`[103, ref_feats, 104, text, 101, target_feats, 102]`).
  - Trong khi `voice_studio/engines/voxcpm_engine.py` ở máy local dùng **cả hai chế độ**: `ref_continuation` (cho câu Tiếng Việt) và `reference` (cho cụm Tiếng Anh / song ngữ dày).
  - Đặc biệt trong `voxcpm/training/data.py` (dòng 172 & 273): nếu bỏ trống `"ref_audio": ""` (chuỗi rỗng), `datasets.Audio` sẽ **crash `FileNotFoundError`**! Muốn chạy nhánh continuation không `ref_audio`, giá trị JSON **bắt buộc phải là `null` (`None` trong Python) kèm `"ref_duration": 0.0`**!
- **Quy tắc bắt buộc trong `train.jsonl`:**
  - **`80%` số dòng:** Có `"ref_audio": "wavs/<cau_khac_cung_speaker>.wav"` (thời lượng `ref_audio` dài `5.0s – 9.5s`, **TUYỆT ĐỐI CẤM `ref_audio == audio`** vì trùng file mô hình sẽ copy gian lận làm hỏng hoàn toàn zero-shot!).
  - **`20%` số dòng:** Đặt `"ref_audio": null, "ref_duration": 0.0` (để `HFVoxCPMDataset` tự gán `_SENTINEL = [-100.0]` và rèn luôn nhánh continuation mạch lạc).

### Bẫy 3 — Lỗi `datasets >= 4.0` đòi `torchcodec` trên Google Colab
- Bản `datasets 4.x` mới trên PyPI đã xóa backend `soundfile` mặc định và ép cài `torchcodec` gây crash ngay bước `load_audio_text_datasets`.
- **Quy tắc bắt buộc khi cài pip trên Colab:** Khóa cứng phiên bản `"datasets>=2.20.0,<4.0.0"` cùng `soundfile librosa soxr`.

### Bẫy 4 — Khoảng lặng thừa cuối file WAV làm hỏng `stop_head` (`loss/stop`), gây lặp từ / thở dài cuối câu
- Trong `packers.py` (dòng 309 & 430), nhãn dừng `labels[-2] = 1` đặt ngay tại patch cuối cùng của `target_audio`. Nếu WAV huấn luyện dư `0.5s – 1.5s` im lặng ở cuối, `stop_head` học thói quen không chịu ngắt đúng lúc $\rightarrow$ sinh ra tiếng nhiễu, tiếng tắc lưỡi hoặc lặp chữ cuối câu (babbling). Ngược lại nếu cắt quá sát (`top_db < 35`) sẽ cụt mất âm cuối tiếng Việt (`nhé`, `ạ`, `-ng`, `-nh`).
- **Quy tắc DSP bắt buộc cho MỌI file WAV trước khi đưa vào `train.jsonl`:**
  - Trim hai đầu bằng `librosa.effects.trim(y, top_db=42, frame_length=1024, hop_length=256)`, chừa đệm **`50 ms` đầu câu** và **`130 ms` cuối câu**, áp micro fade-in/out `8 ms`.
  - Thời lượng câu hợp lệ: `2.5s <= duration <= 12.5s`, không clip (`max(abs(y)) < 0.98`), `SNR >= 24 dB`.

### Bẫy 5 — Không đồng bộ chuẩn hóa số/ký hiệu & làm mất dấu câu cảm thán
- **Cấm** đưa các câu còn chứa chữ số thô (`2026`, `50%`, `10m/s`) hoặc viết tắt chưa bung vào `train.jsonl`.
- Dùng `voice_studio.normalizer.VietnameseTextNormalizer().normalize(text, auto_en=False).voxcpm_text` (hoặc `sea_g2p.Normalizer(lang="vi").normalize(text, punc_norm=False)`), **giữ nguyên chữ hoa đầu câu và dấu `.`, `,`, `?`, `!`, `...`**. Sau khi normalize, nếu câu Tiếng Việt vẫn còn ký tự số `\d` $\rightarrow$ **loại bỏ ngay câu đó** khỏi tập train (vì kho 140h rất dư dả, chỉ giữ câu khớp chữ–tiếng 100%).

### Bẫy 6 — Lỗi ngầm trong `scripts/test_voxcpm_lora_infer.py` và `voxcpm/core.py` của repo gốc
1. `scripts/test_voxcpm_lora_infer.py` dòng 164 chỉ truyền `prompt_wav_path` mà **KHÔNG truyền `reference_wav_path`**, tức là test sai chế độ so với `VoxCPM2StudioEngine`!
2. `voxcpm/core.py` dòng 9 import nhầm `LoRAConfig` của V1 thay vì `from voxcpm.model.voxcpm2 import LoRAConfig`.
- **Quy tắc bắt buộc:** Không dùng `test_voxcpm_lora_infer.py` mặc định để chọn checkpoint! Phải dùng **Script Chấm Điểm Nghiệm Thu Chuẩn V2** ở Mục 6 bên dưới (khởi tạo rõ `voxcpm.model.voxcpm2.LoRAConfig`, kiểm tra đủ `384` tensor LoRA loaded & `0` skipped, và test cả `ref_continuation` lẫn `reference` trên giọng thực tế!).

### Bẫy 7 — Gói 2 (`<voice_id>`) phải Warm-Start từ Gói 1 (`vn-bilingual-base`) & Cấm train trên mẫu ngắn 13–30s
- `VoxCPM2Model` lúc chạy chỉ gắn 1 bộ `lora_A / lora_B`. Do đó nếu train Gói 2 (`ngoc-huyen-2-0`), hãy **khởi tạo trọng số `lora_weights.safetensors` ban đầu từ checkpoint tốt nhất của Gói 1 (`vn-bilingual-base`)** (chép `lora_weights.safetensors` của Gói 1 vào `<save_path>/latest/lora_weights.safetensors` kèm `training_state.json` ghi `{"step": 0}`, không chép `optimizer.pth`). Nhờ vậy Speaker LoRA vừa thừa hưởng trọn vẹn nền Tiếng Việt + Song ngữ của Gói 1, vừa khóa màu giọng riêng chỉ sau `600 – 1.000` steps với `learning_rate: 5e-5`!
- **Cấm tuyệt đối** lấy file mẫu ngắn 13s–31s sẵn có (`hn_female_ngochuyen_full_24k-st.mp3`) nhân bản lên để train LoRA (sẽ học vẹt và méo tiếng 100%). Gói 2 chỉ chạy khi có **8 – 15 phút audio sạch (60 – 120 câu khác nhau)** của đúng giọng đó (tách biệt tuyệt đối `ngoc-huyen-2-0` `24k-st` và `ngoc-huyen-beta` `24k-stl`; không tự ý tiêu credit Vbee trả phí của người dùng khi chưa hỏi).

### Bẫy 8 — Đừng đóng gói nhầm `optimizer.pth` (~350 MB rác) hoặc đường dẫn `/content/...`
- Bắt buộc bật `distribute: true` và `hf_model_id: "openbmb/VoxCPM2"` trong YAML để `lora_config.json` ghi `"base_model": "openbmb/VoxCPM2"`.
- Khi tải từ Colab về `D:\AI\VoiceStudio\loras\<ten_goi>\`, **chỉ lấy `lora_weights.safetensors` (~35–70 MB) và `lora_config.json`**, xóa bỏ `optimizer.pth` và `scheduler.pth` để không tốn ổ đĩa của người dùng.

---

## 3. Tài nguyên sẵn có trong Repo để Codex sử dụng / đối chiếu

1. **Hệ thống `voice_studio` tại máy local:**
   - Loader & Engine: `voice_studio/engines/voxcpm_loader.py`, `voice_studio/engines/voxcpm_engine.py`
   - Normalizer chuẩn: `voice_studio/normalizer.py`
   - Công cụ cắt câu & tạo dataset tự động: `voice_studio/lora_prep.py` (`.\voice_studio\vs.ps1 prepare-lora ...`)
   - Kịch bản 70 câu cân bằng âm vị (nếu thu/xuất dữ liệu cho Gói 2): `voice_studio/assets/golden_lora_script_120.txt`
   - Notebook tham khảo đã vá sẵn `LoRAConfigV2` & pin `datasets<4.0`: `colab/VoxCPM2_VN_LoRA_Studio.ipynb`
2. **Các mẫu giọng thật trên ổ `D:` dùng làm Tập Kiểm Thử Độc Lập (Unseen Voices Eval Set) cho Gói 1:**
   - `D:\AI\VoiceStudio\voices\ngoc-huyen-2-0\reference_48k.wav` + `prompt_48k.wav` + `profile.json`
   - `D:\AI\VoiceStudio\voices\ngoc-huyen-beta\reference_48k.wav` + `prompt_48k.wav` + `profile.json`
   - `D:\AI\VoiceStudio\voices\empire-nam\reference_48k.wav` + `prompt_48k.wav` + `profile.json`
   *(Codex nên upload 3 thư mục giọng nhỏ gọn này lên `/content/eval_voices/` trên Colab để chấm điểm thực tế Gói 1 trên đúng giọng Ngọc Huyền & Empire Nam trước khi mang về!)*

---

## 4. Cấu hình YAML Chuẩn Vàng trên Colab

### 4.1. Cấu hình Gói 1 (`vn-bilingual-base` — ~3.500–4.000 câu đa người nói: 80% Việt + 20% Anh)
> **Lưu ý chống quá khớp:** Dùng `learning_rate: 0.00005` (`5e-5`), lưu mỗi `500` steps từ `500` đến `2500`. Thường điểm ngọt tốt nhất nằm quanh **`step_0001000` – `step_0002000`** (khi `loss/diff` giảm mượt nhưng chưa làm phai màu giọng zero-shot).

```yaml
pretrained_path: openbmb/VoxCPM2
hf_model_id: "openbmb/VoxCPM2"
distribute: true

train_manifest: /content/dataset_vn_bilingual/train.jsonl
val_manifest: /content/dataset_vn_bilingual/val.jsonl

sample_rate: 16000        # Tần số encoder đầu vào của AudioVAEV2 (CẤM SỬA!)
out_sample_rate: 48000    # Tần số decoder đầu ra 48kHz của AudioVAEV2
batch_size: 2             # A100 40GB có thể đặt batch_size=4, grad_accum_steps=4; L4 24GB giữ batch_size=2, grad_accum_steps=8
grad_accum_steps: 8
num_workers: 4
preprocessing_num_workers: 4

num_iters: 2500
max_steps: 2500
warmup_steps: 200
log_interval: 20
valid_interval: 500
save_interval: 500

learning_rate: 0.00005    # 5e-5 bảo toàn tuyệt đối khả năng clone giọng mới & Tiếng Anh!
weight_decay: 0.01
max_batch_tokens: 8192
max_grad_norm: 1.0

save_path: /content/checkpoints/vn_bilingual_base
tensorboard: /content/logs/vn_bilingual_base

lambdas:
  loss/diff: 1.0
  loss/stop: 1.0

lora:
  enable_lm: true
  enable_dit: true
  enable_proj: false      # Giữ false (chuẩn 384 LoRA tensors, tránh phá không gian ghép đặc trưng VAE-LM)
  r: 32
  alpha: 32
  dropout: 0.05
```

### 4.2. Cấu hình Gói 2 (`<voice_id>` — 8 đến 15 phút audio của 1 giọng chủ lực, Warm-Start từ Gói 1)
- Chép `lora_weights.safetensors` tốt nhất của Gói 1 vào `/content/checkpoints/<voice_id>/latest/lora_weights.safetensors` và tạo `/content/checkpoints/<voice_id>/latest/training_state.json` với nội dung `{"step": 0}`.
- Đặt `learning_rate: 0.00005` (`5e-5`), `num_iters: 1000`, `max_steps: 1000`, `warmup_steps: 80`, `save_interval: 250`, `valid_interval: 250`, `r: 32`, `alpha: 32`, `dropout: 0.05`.
- Chấm đối chứng ở tất cả các mốc `step_0000250`, `step_0000500`, `step_0000750`, `step_0001000` và chọn mốc tốt nhất.

---

## 5. Quy trình Lệnh Chuẩn trên Google Colab

```bash
# Bước 1: Cài đặt môi trường chuẩn (khóa datasets < 4.0 tránh lỗi torchcodec)
git clone --depth 1 https://github.com/OpenBMB/VoxCPM.git /content/VoxCPM
cd /content/VoxCPM
pip install -e . sea-g2p soundfile librosa soxr "datasets>=2.20.0,<4.0.0" \
  tensorboardX safetensors accelerate transformers rapidfuzz speechbrain

# Bước 2: Huấn luyện LoRA
CUDA_VISIBLE_DEVICES=0 python /content/VoxCPM/scripts/train_voxcpm_finetune.py \
  --config_path /content/run_lora.yaml
```

---

## 6. Script Chấm Điểm Nghiệm Thu Tự Động (A/B Regression Gate — BẮT BUỘC CHẠY)

Codex **phải chạy script đánh giá toàn diện các checkpoint (`step_0000500`, `step_0001000`, ...)** so sánh trực tiếp với **Base (`set_lora_enabled(False)`)** trên cùng `seed=42`, cùng giọng `ngoc-huyen-2-0` và `empire-nam`, ở đúng 2 chế độ của `VoxCPM2StudioEngine`:

```python
import json
from pathlib import Path
import numpy as np
import soundfile as sf
import torch
import torchaudio
from transformers import pipeline
from speechbrain.inference.speaker import EncoderClassifier
from voxcpm import VoxCPM
from voxcpm.model.voxcpm2 import LoRAConfig as LoRAConfigV2

EVAL_SENTENCES = [
    # 1. Thuần Việt khó (6 thanh điệu + tr/ch/s/x/ng/nh + nhịp ngắt cảm thán)
    ("vi_tones", "ref_continuation",
     "Cơm vừa chín là... cạch! Vì sao chiếc rơ le nhiệt dưới đáy nồi lại tự biết ngắt điện chính xác đến từng độ xê nhỉ?"),
    # 2. Toán - Lý học thuật (đã chuẩn hóa số & công thức như normalizer local)
    ("vi_stem", "ref_continuation",
     "Khi nhiệt độ vượt quá một trăm linh ba độ xê, từ tính giảm mạnh làm lò xo đẩy bật cần gạt với hiệu suất chín mươi tám phần trăm."),
    # 3. Song ngữ Anh - Việt thực chiến của kênh Empire
    ("bilingual_empire", "reference",
     "Chào mừng các bạn quay trở lại cùng Empire Team! Hôm nay mình bật mí mẹo nhớ trọn bộ phrasal verbs và cấu trúc look forward to nhé!"),
]

def evaluate_checkpoint(ckpt_dir: Path, voice_dir: Path, out_dir: Path) -> dict:
    out_dir.mkdir(parents=True, exist_ok=True)
    lora_info = json.loads((ckpt_dir / "lora_config.json").read_text(encoding="utf-8"))
    assert lora_info.get("base_model") == "openbmb/VoxCPM2", "SAI base_model trong lora_config.json!"
    lora_cfg = LoRAConfigV2(**lora_info["lora_config"])

    model = VoxCPM.from_pretrained(
        "openbmb/VoxCPM2",
        load_denoiser=False,
        optimize=False,
        lora_config=lora_cfg,
        lora_weights_path=str(ckpt_dir),
    )
    loaded, skipped = model.tts_model.load_lora_weights(str(ckpt_dir))
    assert len(loaded) == 384 and len(skipped) == 0, f"Lỗi khớp key LoRA: loaded={len(loaded)}, skipped={skipped}"

    prof = json.loads((voice_dir / "profile.json").read_text(encoding="utf-8"))
    ref_wav = str(voice_dir / "reference_48k.wav")
    prompt_wav = str(voice_dir / "prompt_48k.wav")
    prompt_text = prof["prompt_text"].strip()
    if not prompt_text.endswith((".", "!", "?", ",", ";", ":")):
        prompt_text += "."
    prompt_text += " "

    full_cache = model.tts_model.build_prompt_cache(
        prompt_text=prompt_text, prompt_wav_path=prompt_wav, reference_wav_path=ref_wav, trim_silence_vad=False
    )
    ref_cache = {"ref_audio_feat": full_cache["ref_audio_feat"], "mode": "reference"}

    pairs = {}
    for tag, mode, text in EVAL_SENTENCES:
        cache = full_cache if mode == "ref_continuation" else ref_cache
        for label, enabled in (("with_lora", True), ("without_lora", False)):
            model.set_lora_enabled(enabled)
            wav_t, _, _ = model.tts_model.generate_with_prompt_cache(
                target_text=text, prompt_cache=cache, cfg_value=1.85, inference_timesteps=24, seed=42, max_len=600
            )
            wav_np = wav_t.squeeze(0).detach().cpu().numpy().astype(np.float32)
            assert np.isfinite(wav_np).all(), f"NaN/Inf trong {tag}_{label}"
            wav_path = out_dir / f"{voice_dir.name}_{tag}_{label}.wav"
            sf.write(str(wav_path), wav_np, 48000, subtype="PCM_24")
            pairs[(tag, label)] = (text, wav_path, len(wav_np) / 48000.0)

    del model
    torch.cuda.empty_cache()

    # Chấm tương đồng màu giọng (ECAPA-TDNN Speaker Cosine Similarity @ 16kHz)
    spk_model = EncoderClassifier.from_hparams(source="speechbrain/spkrec-ecapa-voxceleb", run_opts={"device": "cuda"})
    ref_sig, sr0 = torchaudio.load(ref_wav)
    ref_16k = torchaudio.functional.resample(ref_sig.mean(0, keepdim=True), sr0, 16000)
    ref_emb = spk_model.encode_batch(ref_16k.to("cuda")).squeeze()

    # Chấm độ chính xác phát âm bằng Whisper-large-v3-turbo
    asr = pipeline("automatic-speech-recognition", model="openai/whisper-large-v3-turbo", dtype=torch.float16, device="cuda:0")

    metrics = {}
    for (tag, label), (text, wav_p, dur) in pairs.items():
        sig, sr = torchaudio.load(str(wav_p))
        sig_16k = torchaudio.functional.resample(sig.mean(0, keepdim=True), sr, 16000)
        emb = spk_model.encode_batch(sig_16k.to("cuda")).squeeze()
        spk_sim = float(torch.nn.functional.cosine_similarity(ref_emb, emb, dim=0).item())
        tx_vi = asr(str(wav_p), generate_kwargs={"language": "vietnamese", "task": "transcribe"})["text"].strip()
        tx_auto = asr(str(wav_p))["text"].strip() if tag == "bilingual_empire" else tx_vi
        metrics[f"{tag}_{label}"] = {"duration_sec": round(dur, 2), "spk_cosine": round(spk_sim, 4), "asr_vi": tx_vi, "asr_auto": tx_auto}

    return metrics
```

### Tiêu chuẩn Đậu / Rớt cứng (Hard Pass/Fail Gate):
1. **Khớp kiến trúc 100%:** `loaded == 384` và `skipped == 0`, `"base_model": "openbmb/VoxCPM2"`, output `48000 Hz`, `NaN/Inf == 0`.
2. **Không suy thoái màu giọng (`spk_cosine`):**
   - Với **Gói 1 (`vn-bilingual-base`)** trên giọng `ngoc-huyen-2-0` và `empire-nam`: `spk_cosine(with_lora)` **không được tụt quá `0.02`** so với `spk_cosine(without_lora)`. (Nếu tụt sâu hơn nghĩa là bị ám giọng tập train $\rightarrow$ **LOẠI checkpoint đó**, lấy step sớm hơn hoặc giảm `lr`!).
   - Với **Gói 2 (`<voice_id>`)**: `spk_cosine(with_lora)` **phải cao hơn** `spk_cosine(without_lora)`.
3. **Không quên Tiếng Anh & Không babbling cuối câu:**
   - Câu `bilingual_empire` bản `with_lora` phải nhận diện rõ `Empire Team`, `phrasal verbs`, `look forward to` trong `asr_auto`, và thời lượng `duration_sec` nằm trong khoảng `0.82x – 1.20x` so với bản `without_lora` (không kéo dài lê thê do lỗi `stop_head`).
4. **Ranh giới bảo mật:** Nếu gặp CAPTCHA hoặc màn hình đăng nhập Google/Colab cần xác thực người thật, dừng ngay và báo người dùng bấm trực tiếp trên trình duyệt; tuyệt đối không tự giải/lách CAPTCHA.

---

## 7. Cấu trúc Bàn giao về Máy Local & Lệnh Kiểm chứng Cuối

Chỉ tải các file gọn nhẹ đã vượt qua Mục 6 về đúng ổ **`D:`** (không xả rác sang ổ `C:`):

```text
D:\AI\VoiceStudio\loras\
├── vn-bilingual-base\                 # Gói 1: LoRA nền Tiếng Việt + Song ngữ đa giọng
│   ├── lora_weights.safetensors       # BẮT BUỘC (~35-70 MB, đúng 384 tensors, KHÔNG kèm optimizer.pth!)
│   ├── lora_config.json               # BẮT BUỘC ("base_model": "openbmb/VoxCPM2")
│   ├── training_report.json           # Ghi rõ dataset, số speakers, step được chọn, bảng điểm spk_cosine & ASR trước/sau
│   └── samples_ab\                    # Các file WAV 48kHz with_lora vs without_lora trên giọng Ngọc Huyền 2.0 & Empire Nam
│
└── ngoc-huyen-2-0\                    # Gói 2 (khi có 8–15 phút dữ liệu chuẩn của đúng Ngọc Huyền 2.0)
    ├── lora_weights.safetensors
    ├── lora_config.json
    ├── training_report.json
    └── samples_ab\
```

### Lệnh chạy nghiệm thu cuối ngay trên máy Local (`RTX 5070`):
```powershell
# 1. Chạy bộ unit test đảm bảo không vỡ bất kỳ thành phần nào
D:\AI\VoiceStudio\.venv\Scripts\python.exe -m pytest voice_studio/tests -q --basetemp="D:\AI\VoiceStudio\temp\pytest"

# 2. Sinh thử giọng Ngọc Huyền 2.0 (hệ thống tự động phát hiện & gắn LoRA từ D:\AI\VoiceStudio\loras\)
.\voice_studio\vs.ps1 speak `
  --voice ngoc-huyen-2-0 `
  --engine voxcpm2 `
  --text "Chào mừng các bạn quay trở lại cùng <en>Empire Team</en>! Hôm nay mình bật mí mẹo nhớ trọn bộ <en>phrasal verbs</en> và cấu trúc <en>look forward to</en> nhé!" `
  --out-dir "D:\AI\VoiceStudio\outputs\verify-after-colab-lora"
```

Kiểm tra trong `D:\AI\VoiceStudio\outputs\verify-after-colab-lora\manifest.json`: trường `"voice_profile.lora_path"` tự động trỏ vào thư mục LoRA mới trên `D:\AI\VoiceStudio\loras\` và mở `review.html` để người dùng nghe duyệt trực tiếp bằng tai.
