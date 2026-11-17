# Hướng Dẫn Toàn Tập ViVoice Studio — Clone Giọng & TTS Tiếng Việt 48 kHz

Tài liệu hướng dẫn đầy đủ cách sử dụng hệ thống **ViVoice Studio** (`voice_studio/` + `colab/`), danh sách đường dẫn các bản nghe thử thực tế, nguồn gốc các giọng mẫu, mẹo viết kịch bản để đọc hay nhất và quy trình huấn luyện giọng độc quyền (LoRA) trên Google Colab.

---

## 1. Tổng Quan Hệ Thống & Vị Trí Lưu Trữ

Hệ thống kết hợp các công nghệ mã nguồn mở mạnh nhất hiện nay cho tiếng Việt thành một dây chuyền tự động hoàn chỉnh:
- **Tiền xử lý ngôn ngữ Tiếng Việt & KHTN:** Nhân Rust `sea-g2p` kết hợp bộ quy tắc đọc số, đơn vị đo lường, công thức Toán/Lý, từ viết tắt Việt Nam và tự động nhận diện từ Tiếng Anh xen câu.
- **Tự động làm sạch giọng mẫu Clone:** Hỗ trợ mọi định dạng audio/video (`.wav`, `.mp3`, `.m4a`, `.flac`, `.mp4`, `.mkv`, `.mov`), tự dò và tách nhạc nền bằng **GPU `HDemucs`**, lọc ù trầm `< 65 Hz`, cắt đoạn giọng đẹp nhất và tự chép lời bằng **`whisper-large-v3-turbo`**.
- **2 Engine tổng hợp chuẩn phòng thu 48 kHz:**
  1. **`voxcpm2`** (*OpenBMB VoxCPM2 — 2B tham số*): Đã nâng cấp bộ nạp tiết kiệm RAM + hỗ trợ **LoRA** + tự động chuyển chế độ song ngữ Việt–Anh mượt mà không nhảy tông.
  2. **`vieneu`** (*VieNeu-TTS v3 Turbo — 10.000h Việt–Anh*): Thuần Việt tốc độ cao, hỗ trợ thẻ cảm xúc `[cười]`, `[thở dài]`, `[hắng giọng]`.
- **Chốt chặn chống ngọng tự động (Closed-Loop Self-Healing):** Dùng `whisper-large-v3-turbo` nghe kiểm lại ngay từng câu vừa sinh; nếu trệch dấu hoặc nuốt chữ sẽ tự động đổi `seed`/`CFG` sinh lại trước khi qua câu mới.
- **Hậu kỳ & Căn mốc từ cho Video:** Mastering chuẩn phát sóng (`-16 LUFS`, `48 kHz / 24-bit`), xuất `.wav`, `.mp3`, phụ đề `.srt`, cắt file từng cảnh và mảng `words: [{text, t0, t1}]` khớp với `gen-video`.

### Sơ đồ thư mục (Không chiếm ổ `C:`)

| Đường dẫn | Vai trò |
|---|---|
| `c:\Users\ADMIN\Documents\ChatGPT\gen-video\voice_studio\` | Mã nguồn chính, giao diện Web UI, CLI, API Server và file chạy nhanh `run_studio_ui.bat` / `vs.ps1` |
| `c:\Users\ADMIN\Documents\ChatGPT\gen-video\colab\VoxCPM2_VN_LoRA_Studio.ipynb` | Notebook Google Colab để train LoRA giọng riêng (10–30 phút audio) |
| `D:\AI\VoiceStudio\.venv\` | Môi trường Python 3.12 + PyTorch CUDA 12.8 độc lập |
| `D:\AI\VoiceStudio\voices\` | **Kho Giọng** — nơi lưu các hồ sơ giọng clone (`profile.json`, `prompt_48k.wav`, `reference_48k.wav`, `room_tone_48k.wav`) |
| `D:\AI\VoiceStudio\outputs\` | Toàn bộ file kết quả sinh ra (`.wav`, `.mp3`, `.srt`, `review.html`, `manifest.json`) |
| `D:\AI\VoiceStudio\loras\` | Nơi chứa gói dữ liệu ZIP mang lên Colab và các thư mục trọng số LoRA tải về |
| `D:\AI\VoiceStudio\custom_lexicon.json` | *(Tuỳ chọn)* File từ điển riêng do bạn tự thêm để dạy máy cách đọc tên riêng/viết tắt mới |

---

## 2. Đường Dẫn Nghe Thử Có Sẵn & Nguồn Gốc Các Giọng Chuẩn

### 2.1. Các bản Demo đã gen sẵn trên máy (Mở nghe đối chiếu ngay)

1. **Bảng đấu A/B 3 bài test khó (`VoxCPM2 Studio` vs `VieNeu v3 Turbo` trên giọng `empire-nam`):**
   - Mở trang nghe tổng hợp trên trình duyệt: `D:\AI\VoiceStudio\outputs\ab-empire-nam-v2\index.html`
   - File lẻ từng bài:
     - **Thuần Việt khoa học:**
       - VoxCPM2: `D:\AI\VoiceStudio\outputs\ab-empire-nam-v2\01_thuan_viet_khoa_hoc_voxcpm2\voice_48k.mp3`
       - VieNeu: `D:\AI\VoiceStudio\outputs\ab-empire-nam-v2\01_thuan_viet_khoa_hoc_vieneu\voice_48k.mp3`
     - **Toán & Vật lý (`b² - 4ac`, `54 km/h`, `120m²`, `25°C`):**
       - VoxCPM2: `D:\AI\VoiceStudio\outputs\ab-empire-nam-v2\02_toan_ly_cong_thuc_voxcpm2\voice_48k.mp3`
       - VieNeu: `D:\AI\VoiceStudio\outputs\ab-empire-nam-v2\02_toan_ly_cong_thuc_vieneu\voice_48k.mp3`
     - **Song ngữ Anh–Việt (`Empire Team`, `phrasal verbs`, `modal verbs`, `look forward to`):**
       - VoxCPM2: `D:\AI\VoiceStudio\outputs\ab-empire-nam-v2\03_song_ngu_anh_viet_voxcpm2\voice_48k.mp3`
       - VieNeu: `D:\AI\VoiceStudio\outputs\ab-empire-nam-v2\03_song_ngu_anh_viet_vieneu\voice_48k.mp3`

2. **Bản đọc trọn vẹn kịch bản 7 cảnh Video Nồi Cơm Điện (`86.8 giây`):**
   - Audio hoàn chỉnh: `D:\AI\VoiceStudio\outputs\project-visao-02-noi-com\voice_48k.mp3`
   - Trang nghe từng câu & xem take dự phòng: `D:\AI\VoiceStudio\outputs\project-visao-02-noi-com\review.html`
   - Phụ đề căn sẵn: `D:\AI\VoiceStudio\outputs\project-visao-02-noi-com\subtitles.srt`

3. **Bản Clone 1 chạm tự tách nhạc nền từ file TikTok thô:**
   - File gốc có nhạc nền: `c:\Users\ADMIN\Documents\ChatGPT\gen-video\research\tiktok-2026-10-23\audio\7501238654557275154-7689428490503884033.mp3`
   - Giọng sạch máy tự tách ra: `D:\AI\VoiceStudio\voices\auto-7501238654557275154--a63a7889\prompt_48k.wav`
   - Kết quả đọc câu mới: `D:\AI\VoiceStudio\outputs\test-raw-bgm-clone\voice_48k.mp3`

---

### 2.2. Nguồn gốc 10 Giọng Nạp Sẵn trong Kho Giọng (`D:\AI\VoiceStudio\voices\`)

| Mã giọng (`--voice`) | Mô tả & Vùng miền | Độ dài mẫu | Nguồn gốc file mẫu | File nghe thử mẫu gốc |
|---|---|---:|---|---|
| `ngoc-huyen-2-0` | Nữ · Bắc · **Ngọc Huyền 2.0** (Êm, sâu, kể chuyện/podcast) | `12.8s` | Mẫu chính thức Vbee VIP (`hn_female_ngochuyen_full_24k-st`) | `D:\AI\VoiceStudio\voices\ngoc-huyen-2-0\prompt_48k.wav` |
| `ngoc-huyen-beta` | Nữ · Bắc · **Ngọc Huyền Beta** (Trẻ trung, review TikTok, song ngữ tốt) | `7.8s` | Mẫu chính thức Vbee Đặc biệt (`hn_female_ngochuyen_full_24k-stl`) | `D:\AI\VoiceStudio\voices\ngoc-huyen-beta\prompt_48k.wav` |
| `ngoc-huyen-1-0` | Nữ · Bắc · **HN - Ngọc Huyền 1.0** (Tin tức, rõ chữ, nhịp nhanh) | `10.0s` | Mẫu chính thức Vbee Chuẩn (`hn_female_ngochuyen_full_48k-fhg`) | `D:\AI\VoiceStudio\voices\ngoc-huyen-1-0\prompt_48k.wav` |
| `empire-nam` | Nam · Chuẩn / Trầm ấm, dày giọng | `12.9s` | Bản mẫu Empire đã tách nền hôm 16/11 trên máy bạn | `D:\AI\VoiceStudio\voices\empire-nam\prompt_48k.wav` |
| `tuyen-nam-bac` | Nam · Miền Bắc · Trầm ấm | `4.2s` | Bộ sample gốc đi kèm gói mã nguồn mở `vieneu` (Apache 2.0) | `D:\AI\VoiceStudio\voices\tuyen-nam-bac\prompt_48k.wav` |
| `binh-nam-bac` | Nam · Miền Bắc · Trẻ, tự nhiên | `2.4s` | Bộ sample gốc đi kèm gói `vieneu` | `D:\AI\VoiceStudio\voices\binh-nam-bac\prompt_48k.wav` |
| `ly-nu-bac` | Nữ · Miền Bắc · Sáng, rõ chữ | `3.0s` | Bộ sample gốc đi kèm gói `vieneu` | `D:\AI\VoiceStudio\voices\ly-nu-bac\prompt_48k.wav` |
| `ngoc-nu-bac` | Nữ · Miền Bắc · Kể chuyện | `3.6s` | Bộ sample gốc đi kèm gói `vieneu` | `D:\AI\VoiceStudio\voices\ngoc-nu-bac\prompt_48k.wav` |
| `vinh-nam-nam` | Nam · Miền Nam · Tự nhiên | `3.2s` | Bộ sample gốc đi kèm gói `vieneu` | `D:\AI\VoiceStudio\voices\vinh-nam-nam\prompt_48k.wav` |
| `doan-nu-nam` | Nữ · Miền Nam · Ấm áp | `5.9s` | Bộ sample gốc đi kèm gói `vieneu` | `D:\AI\VoiceStudio\voices\doan-nu-nam\prompt_48k.wav` |

> **Mẹo chất lượng:** Các mẫu demo đi kèm `vieneu` khá ngắn (`2.4s – 5.9s`). Khi làm video chính thức, dùng mẫu giọng dài khoảng **7–13 giây ở chuẩn 48 kHz** (như `empire-nam` hoặc video/ghi âm thật bạn tự đưa vào) sẽ cho âm sắc dày và nhịp điệu giàu cảm xúc nhất trên `VoxCPM2`.

---

## 3. Cách 1: Dùng Giao Diện Web Kéo–Thả (Dễ Nhất)

1. Mở thư mục `c:\Users\ADMIN\Documents\ChatGPT\gen-video\voice_studio\` và **nháy đúp vào file `run_studio_ui.bat`** (hoặc mở PowerShell tại thư mục `gen-video` gõ `.\voice_studio\vs.ps1 ui`).
2. Trình duyệt sẽ tự động mở địa chỉ `http://127.0.0.1:7865` với **4 Tab**:

### Tab 1 — ⚡ Tạo Voice Ngay (Clone 1 Chạm)
- **Nếu dùng giọng đã lưu:** Chọn tên giọng ở ô *Chọn giọng đã lưu trong Kho Giọng* (mặc định là `empire-nam`).
- **Nếu muốn clone nhanh một giọng mới bất kỳ:** Kéo-thả thẳng file `.mp4`, `.mp3`, `.m4a` hoặc `.wav` vào ô *HOẶC thả trực tiếp file Audio/Video giọng mới vào đây* (không bắt buộc nhập transcript — để trống máy tự dùng Whisper chép lời).
- Nhập kịch bản cần đọc vào ô bên phải $\rightarrow$ Chọn Engine (`VoxCPM2 Studio 48kHz` hoặc `VieNeu-TTS v3 Turbo 48kHz`) $\rightarrow$ Bấm **🎙️ Tạo Voice 48 kHz Ngay**.
- Nghe thử ngay trên trình duyệt và tải trọn bộ `.wav` (24-bit), `.mp3` (192k), `.srt` và `review.html`.

### Tab 2 — 👤 Lưu Giọng Clone Mới Vào Kho
- Khi bạn có một giọng ưng ý muốn dùng đi dùng lại nhiều lần: thả file audio/video vào đây, đặt *Tên hiển thị* (ví dụ: `Thầy Sang Tiếng Anh`), chọn vùng miền và bấm **💾 Phân Tích & Lưu Vào Kho Giọng**.
- Hệ thống sẽ tách nhạc nền (nếu có), cắt đoạn chuẩn nhất, hiện sẵn file `prompt_48k.wav` để bạn nghe kiểm tra và tự thêm giọng đó vào menu ở Tab 1 & Tab 3.

### Tab 3 — 🎬 Tạo Voice Cho Project `gen-video`
- Chọn một file `projects/<ten-project>/project.json` từ danh sách xổ xuống, chọn Giọng & Engine rồi bấm xuất $\rightarrow$ Hệ thống đọc toàn bộ `scenes[].narration`, xuất file ghép tổng, phụ đề `.srt` và cắt sẵn từng file `scenes/<scene_id>.wav` kèm mốc thời gian từng từ trong `manifest.json`.

### Tab 4 — 📦 Đóng Gói Train LoRA (Google Colab)
- Thả 1 hoặc nhiều file thu âm / video (tổng 5–30 phút của cùng 1 người nói), đặt tên định danh rồi bấm đóng gói $\rightarrow$ Nhận ngay 1 file `.zip` chuẩn hóa sẵn để mang lên Google Colab train LoRA.

---

## 4. Cách 2: Dùng Dòng Lệnh (CLI) Qua `vs.ps1`

Mở PowerShell tại thư mục gốc `c:\Users\ADMIN\Documents\ChatGPT\gen-video`:

### 4.1. Kiểm tra máy & xem danh sách giọng
```powershell
# Kiểm tra GPU, VRAM, RAM trống và dung lượng ổ đĩa
.\voice_studio\vs.ps1 doctor

# Liệt kê mọi giọng đang có trong Kho Giọng
.\voice_studio\vs.ps1 voices
```

### 4.2. Đọc văn bản ra file âm thanh (`speak`)
```powershell
# Đọc một câu/đoạn văn bản bằng giọng có sẵn trong kho
.\voice_studio\vs.ps1 speak `
  --voice empire-nam `
  --engine voxcpm2 `
  --text "Xin chào các bạn! Hôm nay chúng ta tìm hiểu lực đẩy Ác-si-mét nhé!"

# Đọc từ file kịch bản .txt VÀ truyền thẳng một file video/audio bất kỳ để clone ngay lập tức
.\voice_studio\vs.ps1 speak `
  --voice "D:\ thu_muc_mau\giong_thay_co.mp4" `
  --script-file "D:\kich_ban_bai_giang.txt" `
  --engine voxcpm2 `
  --out-dir "D:\AI\VoiceStudio\outputs\bai-giang-01"
```

**Các tuỳ chọn nâng cao của lệnh `speak`:**
- `--engine voxcpm2` *(mặc định)* hoặc `--engine vieneu`
- `--candidates 2`: Số bản sinh thử mỗi câu (mặc định `2`; nếu lệch chữ vẫn tự sinh thêm tới 4 lần nhờ Self-Healing)
- `--steps 24`: Số bước giải hội tụ âm thanh của VoxCPM2 (`16` = nhanh hơn, `24–30` = chi tiết phòng thu tối đa)
- `--cfg 1.9`: Ép hệ số bám mẫu cố định (bỏ trống để máy tự điều chỉnh thông minh: câu hỏi `1.6`, câu mở đầu `2.0`, giải thích `1.9`)
- `--lora "D:\AI\VoiceStudio\loras\ten_lora"`: Gắn thêm bộ trọng số LoRA đã train từ Colab
- `--no-master`: Giữ âm thanh mộc từ model, tắt bộ lọc EQ / Compressor / `-16 LUFS`

### 4.3. Lưu giọng mới vĩnh viễn vào Kho Giọng (`enroll`)
```powershell
.\voice_studio\vs.ps1 enroll "D:\video_tiktok_mau.mp4" `
  --name "Host Khoa Học Nữ" `
  --id "host-nu-01" `
  --accent "Bắc" `
  --separate auto
```
*(Tham số `--separate`: `auto` tự dò nhạc nền; `always` bắt buộc tách nhạc bằng HDemucs; `never` giữ nguyên nếu bản thu phòng thu đã sạch tuyệt đối).*

### 4.4. Xuất toàn bộ Voice cho Project `gen-video` (`project`)
```powershell
.\voice_studio\vs.ps1 project "projects\empire-visao-02-noi-com\project.json" `
  --voice empire-nam `
  --engine voxcpm2
```

### 4.5. Chạy bảng đấu A/B giữa 2 Engine trên bất kỳ giọng nào (`ab`)
```powershell
.\voice_studio\vs.ps1 ab --voice empire-nam
```

---

## 5. Mẹo Viết Kịch Bản & Tuỳ Biến Từ Điển Để Đọc Hay Nhất

### 5.1. Quy tắc viết kịch bản thông minh
1. **Số liệu & Đơn vị đo:** Cứ viết tự nhiên (`54 km/h`, `120m²`, `25°C`, `9,8 m/s²`, `năm 2026`, `tăng 25%`) — bộ chuẩn hóa sẽ tự bung ra tiếng Việt chuẩn xác.
2. **Công thức Toán học phức tạp:** Bọc trong thẻ `<math>...</math>`, ví dụ:
   - `Ta xét biệt thức <math>b² - 4ac</math> lớn hơn 0.` $\rightarrow$ *"bê bình phương trừ bốn a xê lớn hơn không"*
3. **Từ / Cụm Tiếng Anh:**
   - Các cụm chuyên ngành như `Empire Team`, `phrasal verbs`, `modal verbs` đã được tự động nhận diện.
   - Với câu ví dụ Tiếng Anh bất kỳ (như bài Tiếng Anh 9), bạn nên bọc rõ `<en>...</en>` để máy chắc chắn đọc chuẩn phát âm Anh–Mỹ:
     `Ví dụ ta có câu: <en>She is looking forward to hearing from you.</en>`
4. **Dấu câu điều khiển cảm xúc:**
   - Dùng dấu `...` ở chỗ muốn giọng ngắt lửng tạo kịch tính: `Cơm vừa chín là... cạch!`
   - Dùng dấu `?` ở cuối câu hỏi: máy sẽ tự hạ `CFG` xuống `1.60` để giọng mở cao tự nhiên ở cuối câu thay vì cụp xuống như câu kể.
   - Trên riêng engine **`vieneu`**, bạn có thể chèn thêm `[cười]`, `[thở dài]`, `[hắng giọng]` ngay trong câu.

### 5.2. Tự thêm từ viết tắt / tên riêng vào từ điển (Không cần sửa code)
Nếu kênh có tên riêng nước ngoài muốn phiên âm cố định hoặc từ viết tắt mới, bạn chỉ cần tạo file JSON tại `D:\AI\VoiceStudio\custom_lexicon.json` theo mẫu:

```json
{
  "HSA": "đánh giá năng lực đại học quốc gia Hà Nội",
  "TSA": "đánh giá tư duy Bách Khoa",
  "Bernoulli": "Béc nu li"
}
```
Mọi lần chạy tiếp theo sẽ tự động áp dụng ngay!

---

## 6. Khi Nào Nên Chọn `voxcpm2` vs `vieneu`?

| Tình huống sử dụng | Khuyên chọn Engine | Lý do thực tế |
|---|---|---|
| **Clone giọng thật của Host / Giáo viên / Trailer sự kiện / Video chính của kênh** | **`voxcpm2`** *(Mặc định)* | Kiến trúc *tokenizer-free* 2B giữ được gần như nguyên vẹn độ ấm, độ dày thanh quản, nhịp lấy hơi và nhấn nhá tinh tế của người thật; nối Tiếng Anh cùng màu giọng rất tự nhiên |
| **Cần tốc độ gen siêu nhanh số lượng lớn hoặc cần hiệu ứng `[cười]`, `[thở dài]`** | **`vieneu`** | Tốc độ sinh nhanh gấp ~3–4 lần nhờ mạng gọn nhẹ chuyên biệt 10.000h Việt–Anh, hỗ trợ sẵn tag phi ngôn ngữ |
| **Phân vân với một giọng mẫu mới** | Chạy lệnh **`ab`** | Mất ~3 phút để xuất trang `index.html` nghe đối chiếu cả hai bằng tai thật rồi chốt |

---

## 7. Quy Trình Train Giọng Độc Quyền Bằng Google Colab (LoRA)

Clone tức thì (Zero-shot) chỉ cần 6–12 giây mẫu là đã rất giống, **nhưng** nếu bạn có **10–30 phút** giọng đọc của một giáo viên/host chủ lực và muốn khóa cứng 100% cách nhả chữ, thanh điệu và khẩu âm riêng của người đó:

1. **Bước 1 (Trên máy bạn):** Gom các file video `.mp4` hoặc thu âm `.mp3`/`.wav` của người đó vào một thư mục (ví dụ `D:\GhiAmThaySang\`), rồi chạy:
   ```powershell
   .\voice_studio\vs.ps1 prepare-lora "D:\GhiAmThaySang" --name thay_sang_v1
   ```
   Máy sẽ tự tách nhạc nền, cắt thành hàng trăm câu sạch 3–12s, chép lời bằng Whisper và xuất ra 1 file nén duy nhất tại:
   `D:\AI\VoiceStudio\loras\lora_dataset_thay-sang-v1.zip`
2. **Bước 2 (Trên Google Colab):**
   - Mở Google Colab, chọn `File -> Upload notebook` và tải lên file `c:\Users\ADMIN\Documents\ChatGPT\gen-video\colab\VoxCPM2_VN_LoRA_Studio.ipynb`.
   - Chọn `Runtime -> Change runtime type -> L4 GPU` (hoặc `A100 GPU`).
   - Upload file `lora_dataset_thay-sang-v1.zip` lên `/content/lora_dataset.zip` trên Colab và bấm **Run All** (chạy hết 4 ô, mất khoảng 20–35 phút).
3. **Bước 3 (Nghe thử & Đem về máy):**
   - Ô cuối cùng trên Colab sẽ phát thử giọng **Trước LoRA vs Sau LoRA** và xuất file `voxcpm2_vn_lora_ready.zip`.
   - Tải file này về, giải nén vào `D:\AI\VoiceStudio\loras\thay_sang_v1\`.
   - Khi dùng trên Web UI hoặc CLI, chỉ cần điền đường dẫn `D:\AI\VoiceStudio\loras\thay_sang_v1` vào ô LoRA!

---

## 8. Chạy Thành Local API Server (`127.0.0.1:8010`)

Khi muốn để `gen-video` hoặc script khác gọi tự động qua HTTP nội bộ:

```powershell
.\voice_studio\vs.ps1 serve --port 8010
```

- **Endpoint chuẩn OpenAI (`POST http://127.0.0.1:8010/v1/audio/speech`):**
  ```json
  {
    "model": "voxcpm2",
    "voice": "empire-nam",
    "input": "Xin chào các bạn học sinh!",
    "response_format": "wav"
  }
  ```
- **Endpoint đầy đủ cho Video (`POST http://127.0.0.1:8010/v1/studio/synthesize`):**
  ```json
  {
    "voice": "empire-nam",
    "engine": "voxcpm2",
    "scenes": [
      ["s1", "Cơm vừa chín là... cạch!"],
      ["s2", "Vậy làm sao nồi cơm biết nước đã cạn?"]
    ]
  }
  ```
  Trả về đường dẫn `wav_path`, `srt_path`, mảng mốc từng từ `words` và các file cắt sẵn từng cảnh `scenes`!

---

## 9. Mẹo Xử Lý Nhanh Khi Cần Đổi Nhấn Nhá 1 Câu Lẻ

- Mỗi lần chạy, hệ thống đều lưu rời từng câu đã chọn và các bản dự phòng (`alt1`, `alt2`...) trong thư mục con `takes/` của job đó, kèm trang `review.html`.
- Mở `review.html` lên, bạn sẽ thấy từng câu một kèm cả bản chính lẫn bản dự phòng để nghe kiểm tra ngay câu nào thích nhấn mạnh hơn hoặc nhẹ hơn!
