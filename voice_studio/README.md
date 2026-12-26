# 🎙️ ViVoice Studio — Hệ Thống Clone Giọng & TTS Tiếng Việt 48 kHz

## Kho giọng tiếng Việt

Chạy `.\voice_studio\vs.ps1 bank audit` để xem kho hoặc `.\voice_studio\vs.ps1 serve` rồi mở [trang nghe duyệt](http://127.0.0.1:8010/bank). Trước mỗi video hãy dùng `lint-script`. Chỉ đo bằng `bench` và `certify` sau khi duyệt bộ câu. [Hướng dẫn thẻ giọng, quyền và phục hồi](../docs/VOICE-STUDIO-HUONG-DAN.md) ở mục 2.2 và 4.

> 📖 **Tài liệu hướng dẫn toàn tập (đầy đủ đường dẫn nghe thử, nguồn giọng, Web UI, CLI, mẹo viết kịch bản & Colab LoRA):** Xem tại [`../docs/VOICE-STUDIO-HUONG-DAN.md`](../docs/VOICE-STUDIO-HUONG-DAN.md).

Hệ thống tổng hợp giọng đọc tiếng Việt chuẩn phòng thu **48 kHz / 24-bit** được thiết kế chuyên biệt cho dự án `Vidempire`, kết hợp:
1. **Tầng Tiền xử lý Ngôn ngữ Tiếng Việt & Học thuật (Vbee-inspired + Rust `sea-g2p`)**: Tự động bung số liệu, ngày tháng, đơn vị Vật lý/Hóa học (`km/h`, `m/s²`, `°C`, `m²`), công thức Toán học (`<math>b² - 4ac</math>`, `√`, `Δ`, `π`), từ viết tắt (`THPT`, `SGK`, `TP.HCM`), chia mệnh đề hơi thở tự nhiên và nhận diện cụm Tiếng Anh (`<en>...</en>`).
2. **Song kiếm hợp bích 2 Engine 48 kHz mạnh nhất**:
   - **`voxcpm2` (`openbmb/VoxCPM2` 2B Enhanced)**: Kiến trúc *tokenizer-free* giữ trọn độ dày màu giọng và hơi thở; tích hợp **Auto-Bilingual Mode Switch** (câu Tiếng Việt chạy *Continuation* giữ chuẩn 6 thanh điệu, cụm Tiếng Anh tự chuyển sang *Controllable Reference* đọc chuẩn Anh–Mỹ với cùng âm sắc người nói rồi nối pha mượt mà) + hỗ trợ nạp **Speaker LoRA**.
   - **`vieneu` (`pnnbao-ump/VieNeu-TTS-v3-Turbo`)**: Train từ gốc trên 10.000 giờ dữ liệu Việt–Anh, hỗ trợ thẻ cảm xúc `[cười]`, `[thở dài]`, tốc độ sinh cực nhanh.
3. **Chốt chặn Chống Ngọng Tự Động (Best-of-N Reranker)**: Sinh nhiều ứng viên mỗi câu, đối chiếu từng âm tiết bằng `whisper-large-v3-turbo` local (sai một dấu cũng trừ đủ một âm tiết) và đo độ giống người nói bằng ECAPA-TDNN (`voice_studio/speaker.py`). Câu nào còn lỗi hoặc lệch giọng được tự sinh lại tới 4 bản. Chi tiết ngưỡng và cảnh báo quyền dùng giọng: mục 4.6 của [hướng dẫn](../docs/VOICE-STUDIO-HUONG-DAN.md).
4. **Forced Alignment cấp độ từ & Mastering -16 LUFS**: Xuất sẵn `.wav` (48kHz/24-bit), `.mp3` (192kbps), `.srt`, các file cắt cảnh và mảng `words: [{text, t0, t1}]` tương thích `Vidempire`.

> **Lưu trữ an toàn:** Toàn bộ môi trường `.venv`, model cache, hồ sơ giọng và file xuất đều nằm tại **`D:\AI\VoiceStudio`**, giữ trống ổ `C:` và tách biệt hoàn toàn với luồng render video.

---

## 🚀 Cách Dùng Nhanh Nhất (Chỉ Cần Đưa File Giọng Vào Là Chạy)

### Cách 1: Mở Giao Diện Web Trực Quan (Khuyên dùng)
Mở [run_studio.bat](../run_studio.bat) từ gốc repo hoặc chạy `.\voice_studio\vs.ps1 studio` để dùng [Studio](http://127.0.0.1:8010/studio/) và API giọng. Nếu chỉ cần API, dùng `.\voice_studio\vs.ps1 serve`. Hai lệnh dùng chung cổng mặc định 8010.

Để dùng bốn tab Gradio cũ trên cổng 7865, chạy `.\voice_studio\vs.ps1 ui --gradio`. Khi bỏ `--gradio`, lệnh `ui` chọn giao diện theo biến `VIVOICE_UI` hoặc cài đặt đã lưu.

- **Tab 1 (Clone 1 Chạm):** Kéo-thả bất kỳ file `.wav`, `.mp3`, `.m4a`, `.mp4` (kể cả video có nhạc nền — hệ thống tự tách nhạc bằng `HDemucs` GPU!) hoặc chọn giọng đã lưu $\rightarrow$ Dán kịch bản $\rightarrow$ Bấm **Tạo Voice 48 kHz Ngay**.
- **Tab 2 (Kho Giọng):** Lưu vĩnh viễn các giọng clone thường dùng.
- **Tab 3 (Project `Vidempire`):** Chọn thẳng `projects/<slug>/project.json` để xuất toàn bộ audio cảnh + word timestamps.
- **Tab 4 (Colab LoRA):** Kéo-thả 5–30 phút audio/video để tự đóng gói file `lora_dataset_*.zip` mang lên Google Colab train giọng độc quyền.

---

### Cách 2: Chạy Qua Dòng Lệnh (CLI)

```powershell
# 1. Xem các giọng có sẵn (đã nạp sẵn giọng `empire-nam` + 6 giọng Bắc/Nam phòng thu)
D:\AI\VoiceStudio\.venv\Scripts\python.exe -m voice_studio voices

# 2. Tạo voice ngay lập tức bằng giọng `empire-nam` (hoặc truyền thẳng đường dẫn file .mp4/.mp3/.wav vào --voice!)
D:\AI\VoiceStudio\.venv\Scripts\python.exe -m voice_studio speak `
  --voice empire-nam `
  --engine voxcpm2 `
  --text "Tháng 12 này tại Empire Team, công thức <math>b² - 4ac</math> sẽ trở nên cực kỳ dễ hiểu!"

# 3. Lưu một giọng mới từ video TikTok / file ghi âm bất kỳ vào Kho Giọng
D:\AI\VoiceStudio\.venv\Scripts\python.exe -m voice_studio enroll "D:\path\to\sample_video.mp4" --name "Thầy Giáo Lý" --accent "Bắc"

# 4. Xuất trọn bộ voice + cắt cảnh + phụ đề SRT cho một project Vidempire
D:\AI\VoiceStudio\.venv\Scripts\python.exe -m voice_studio project projects/empire-visao-02-noi-com/project.json --voice empire-nam

# 5. Chạy bảng đấu A/B trực tiếp giữa VoxCPM2 Studio và VieNeu-TTS v3 Turbo trên 3 bài test khó
D:\AI\VoiceStudio\.venv\Scripts\python.exe -m voice_studio ab --voice empire-nam

# 6. Lồng tiếng khóa cứng từng mốc hình + tăng tốc TikTok (WSOLA 1.15x) + ducking SFX (-14.3 LUFS) cho video dựng sẵn
.\voice_studio\vs.ps1 dub projects\english9-motion\mai_motion_cues.json --audit-only
.\voice_studio\vs.ps1 dub projects\english9-motion\mai_motion_cues.json --voice ngoc-huyen-2-0 --tempo 1.15
```

---

## ☁️ Train Giọng Độc Quyền Cực Chuẩn Bằng Google Colab (VoxCPM2 LoRA)

Khi có **10–30 phút** giọng đọc thật của host/giáo viên và muốn khóa cứng 100% âm sắc + cách nhả chữ đặc trưng mà không cần dò seed:

1. Gom các file ghi âm / video của người nói đó và chạy:
   ```powershell
   D:\AI\VoiceStudio\.venv\Scripts\python.exe -m voice_studio prepare-lora "D:\thu_muc_ghi_am" --name empire_host_v1
   ```
   Lệnh này tự tách nhạc nền, cắt câu 3–12s, chép lời bằng Whisper và xuất ra `D:\AI\VoiceStudio\loras\lora_dataset_empire-host-v1.zip`.
2. Mở notebook **`colab/VoxCPM2_VN_LoRA_Studio.ipynb`** trên Google Colab (chọn GPU **L4** hoặc **A100**), tải file `.zip` lên và bấm **Run All**.
3. Tải file `voxcpm2_vn_lora_ready.zip` từ Colab về, giải nén vào `D:\AI\VoiceStudio\loras\empire_host_v1` rồi truyền `--lora D:\AI\VoiceStudio\loras\empire_host_v1` (hoặc điền vào ô LoRA trên giao diện Web).
