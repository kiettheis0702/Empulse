# Hướng Dẫn Toàn Tập ViVoice Studio — Clone Giọng & TTS Tiếng Việt 48 kHz

Tài liệu hướng dẫn đầy đủ cách sử dụng hệ thống **ViVoice Studio** (`voice_studio/` + `colab/`), danh sách đường dẫn các bản nghe thử thực tế, nguồn gốc các giọng mẫu, mẹo viết kịch bản để đọc hay nhất và quy trình huấn luyện giọng độc quyền (LoRA) trên Google Colab.

## Mở ViVoice Studio mới

Nháy đúp [run_studio.bat](../run_studio.bat) ở gốc repo hoặc chạy `.\voice_studio\vs.ps1 studio`. Cả hai mở [Studio](http://127.0.0.1:8010/studio/) với API giọng, trò chuyện và video. Có thể chạy thẳng `python -m studio_app` trong môi trường ViVoice. Dùng `--port` để đổi cổng hoặc `--no-browser` để bỏ qua bước mở trình duyệt. Thêm `--repo ĐƯỜNG_DẪN` vào lệnh `python -m studio_app` để làm việc với bản sao khác của repo.

Mỗi thư mục dữ liệu chỉ chạy một Studio. Mở lần nữa sẽ dùng lại địa chỉ đang chạy và giữ nguyên lượt trò chuyện. Muốn đổi cổng, hãy dừng phiên cũ trước. Lệnh `.\voice_studio\vs.ps1 serve` chỉ mở API giọng. Nếu API đã chiếm cổng 8010, dừng API hoặc mở Studio ở cổng khác.

### Chọn giao diện khi mở ViVoice

Nút ViVoice của Studio Hub, `run_studio_ui.bat` và `.\voice_studio\vs.ps1 ui` cùng dùng lựa chọn trong **Cài đặt** cho lần mở kế tiếp. Gradio dùng cổng 7865, Studio mới dùng cổng 8010. Hub chuyển tới dự án đang chọn ở `/studio/#/du-an?slug=<slug>` khi dùng bản mới.

- Đặt `$env:VIVOICE_UI='next'` hoặc `$env:VIVOICE_UI='gradio'` trước khi chạy lệnh hoặc khởi động Hub để ưu tiên lựa chọn trong phiên. Dùng `Remove-Item Env:VIVOICE_UI` để quay về lựa chọn đã lưu. Mở riêng giao diện cũ bằng `.\voice_studio\vs.ps1 ui --gradio --port 7867`.
- Khi chưa chọn, mặc định vẫn là Gradio. Còn thiếu đối chiếu thực tế mẫu, SRT, mốc và điều kiện xuất trên cùng cấu hình, cùng kiểm hồi quy đủ năm chức năng Gradio và bản ghi cũ (điều 2–3, mục 5 kế hoạch UI).
- Trang Cài đặt hiển thị tên thư mục dữ liệu, cổng máy chủ, hàng chờ và tiến trình giữ GPU. Đường dẫn đầy đủ do `VOICE_STUDIO_ROOT` xác định trên máy. Đổi giao diện chỉ ghi `state/settings.json`, giữ nguyên giọng, quyền và dữ liệu. Sao lưu bằng cách chép tệp đó và `state/jobs.sqlite3` khi đã dừng các máy chủ, hoặc dùng chức năng backup của SQLite nếu hàng việc đang mở.

Studio đọc lịch sử từ các tệp `manifest.json` trong `outputs` và cập nhật chỉ mục khi mở lịch sử. Gọi `POST /v1/library/reindex` để quét lại. Có thể dừng máy chủ rồi xóa riêng `<VOICE_STUDIO_ROOT>/state/library.sqlite3` để dựng lại chỉ mục. Thao tác này giữ nguyên bản thu và manifest gốc.

## Bản Đồ Toàn Bộ Tài Liệu `.md` Trong Dự Án (`gen-video` + `ViVoice Studio`)

| Nhóm | File `.md` | Nội dung chính |
|---|---|---|
| **Voice mới (48 kHz Local + Clone)** | `docs/VOICE-STUDIO-HUONG-DAN.md` *(File này)* | Hướng dẫn toàn tập sử dụng **ViVoice Studio** (Web UI 5 Tab, CLI `vs.ps1`, Kho Giọng, API `8010`, mẹo viết kịch bản) |
| **Voice — Báo cáo nâng cấp thị trường 2026** | `docs/BAO-CAO-NANG-CAP-VOICE-STUDIO-2026.md` | Báo cáo tổng hợp 6 nâng cấp `Studio v2.6` + 5 bản vá nền tảng, tác dụng thực tế từng phần, bằng chứng GPU & `66/66` bài test |
| **Voice — Chiến lược kép Clone 45s & LoRA 15p** | `docs/BAO-CAO-CLONE-VA-TRAIN-VOICE-2-HUONG.md` | Hồ sơ kỹ thuật đối chiếu *Multi-Style Instant Clone* (`45s–2p`) và *Single-Speaker LoRA* (`10–20p`) |
| **Voice — Giao việc Colab LoRA cho Codex** | `docs/CODEX-TASK-colab-train-lora-voice.md` | Đặc tả tự hành từ A–Z để **Codex** tự setup Google Colab, train LoRA `VoxCPM2` Tiếng Việt & trả kết quả về `D:\AI\VoiceStudio\loras\` |
| **Voice — Tóm tắt nhanh trong thư mục code** | `voice_studio/README.md` | Quick-start các lệnh chạy nhanh ngay trong thư mục `voice_studio/` |
| **Voice — Kịch bản thu/xuất mẫu chuẩn LoRA** | `voice_studio/assets/golden_lora_script_120.txt` | Bộ câu cân bằng âm vị phủ kín 6 thanh điệu, Toán/Lý SGK & Song ngữ Anh–Việt để tạo dữ liệu train Speaker LoRA |
| **Voice cũ (Adapter API của `vidgen`)** | `docs/VOICE-PIPELINE-HIEN-TAI.md` & `docs/VOICE-ALIGNMENT-AUDIT.md` | Tài liệu mô tả luồng TTS qua mạng cũ (`edge`, `gemini`, `openai`, `fpt`) và cơ chế căn từ trong `vidgen/tts.py` |
| **Tổng quan & Dựng Video (`gen-video`)** | `README.md`, `AGENTS.md`, `skills/gen-video/SKILL.md` | Hướng dẫn tổng thể dự án tạo video MP4, quy tắc kiểm duyệt Empire, Bespoke AI Film Studio & Auto-Edit |
| **Video nâng cao & Remotion** | `docs/EDIT-VIDEO-ARCHITECTURE-2026.md`, `docs/NGHIEN-CUU-AI-VIDEO-2026.md`, `docs/VIDEO-SKILLS.md`, `docs/REMOTION.md` | Kiến trúc dựng phim AI, giải phẫu nhịp dựng TikTok, danh mục skills và renderer Remotion |

---

## 1. Tổng Quan Hệ Thống & Vị Trí Lưu Trữ

Hệ thống kết hợp các công nghệ mã nguồn mở mạnh nhất hiện nay cho tiếng Việt thành một dây chuyền tự động hoàn chỉnh:
- **Tiền xử lý ngôn ngữ Tiếng Việt & KHTN:** Nhân Rust `sea-g2p` kết hợp bộ quy tắc đọc số, đơn vị đo lường, công thức Toán/Lý, từ viết tắt Việt Nam và tự động nhận diện từ Tiếng Anh xen câu.
- **Tự động làm sạch giọng mẫu Clone:** Hỗ trợ mọi định dạng audio/video (`.wav`, `.mp3`, `.m4a`, `.flac`, `.mp4`, `.mkv`, `.mov`), tự dò và tách nhạc nền bằng **GPU `HDemucs`**, lọc ù trầm `< 65 Hz`, cắt đoạn giọng đẹp nhất và tự chép lời bằng **`whisper-large-v3-turbo`**.
- **2 Engine tổng hợp chuẩn phòng thu 48 kHz:**
  1. **`voxcpm2`** (*OpenBMB VoxCPM2 — 2B tham số*): Đã nâng cấp bộ nạp tiết kiệm RAM + hỗ trợ **LoRA** + tự động chuyển chế độ song ngữ Việt–Anh mượt mà không nhảy tông.
  2. **`vieneu`** (*VieNeu-TTS v3 Turbo — 10.000h Việt–Anh*): Thuần Việt tốc độ cao, hỗ trợ thẻ cảm xúc `[cười]`, `[thở dài]`, `[hắng giọng]`.
- **Chốt chặn chống ngọng tự động (Closed-Loop Self-Healing):** Dùng `whisper-large-v3-turbo` nghe kiểm lại ngay từng câu vừa sinh; nếu trệch dấu hoặc nuốt chữ sẽ tự động đổi `seed`/`CFG` sinh lại trước khi qua câu mới.
- **Hậu kỳ, Spectral Ducking & Căn mốc từ `MMS_FA` CTC (độ phân giải khung `20 ms`) cho Video:** Cân bằng âm lượng từng câu (`±0.35 dB` Voiced RMS), mastering chuẩn phát sóng (`-16 / -14 LUFS`, `48 kHz / 24-bit`), căn mốc từng từ bằng mạng CTC Viterbi **`MMS_FA` độ phân giải khung `20 ms`** (tự bung số liệu `343 m/s`, `20°C`, `THPT`, ghi nhận rõ bộ căn mốc thực chạy trong `manifest.json`), xuất `.wav`, `.mp3`, phụ đề `.srt`, cắt file từng cảnh và trộn nhạc nền **3-Band Linkwitz-Riley Spectral Ducking** trong `vidgen/audio.py` giữ nguyên bass/treble nhạc nền khi giọng đọc vang lên.

### Cách chọn cấu hình giọng

CLI, API, Gradio, hàng việc, vidgen và dub tra cùng thẻ `voices/<id>/card.json` cho cả mã lẫn biệt danh. Các giá trị bạn ghi rõ được ưu tiên trước thông số trên thẻ cùng engine, sau đó mới đến mặc định chung. Khi không có thẻ, Studio dùng VoxCPM2, hệ số nghỉ 1,0, preset `studio` và tốc độ 1,00×. “Hải Đăng” và `vieneu-hai-dang` đều chọn VieNeu, nghỉ 0,45, `studio` và 1,00×. Riêng `dub` mặc định preset `tiktok-viral` và tốc độ 1,15× cho mọi giọng, gọi bằng mã hay biệt danh như nhau; engine và hệ số nghỉ vẫn theo thẻ. Xem [kết quả rà các dự án gọi bằng mã](VOICE-ADAM-HAI-DANG.md#dự-án-có-thể-đổi-engine-khi-gọi-bằng-mã).

- Để giữ VoxCPM2, dùng `--engine voxcpm2` với `speak`, `project` hoặc `dub`. Dự án Studio đọc `voice.engine` trước khóa cũ `voice.model`. Lệnh `project` cũng đọc `voice.style` và `voice.rate` (phần trăm). Cờ CLI được ưu tiên hơn giá trị trong tệp.
- Với API, dùng `engine` trong `/v1/studio/synthesize`, `model` trong `/v1/audio/speech` hoặc `overrides.engine` trong `/v1/jobs`. Trong Gradio, chọn lại engine trước khi tạo.
- `GET /v1/voices/{voice_id}/config` chấp nhận cả `selection=auto` và `selection=card` với cùng kết quả. Khóa tương thích `legacy_id_engine` trả engine hiện tại khi gọi bằng mã. Mỗi giá trị trong `source` thuộc một trong ba nhóm `override`, `card`, `default`.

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

**Gọi giọng nam bằng tên** — [Adam bựa và Hải Đăng](VOICE-ADAM-HAI-DANG.md). Có thể viết không dấu. Dùng đúng tên đầy đủ để tránh nhầm với Adam miền Nam hoặc `hf-adam-tiktok-vn`.

**Bộ ba giọng giảng bài** — [Quốc Huy Pro, Hải Đăng và Thanh Long Beta](VOICE-BA-GIONG-NAM.md). Có bản nghe mù hai bài, mẫu gốc, cấu hình từng giọng và kết quả kiểm tra.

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

4. **Bảng đánh giá Clone 3 phiên bản Ngọc Huyền Vbee (`2.0`, `1.0`, `Beta`):**
   - Mở trang nghe đối chiếu trực tiếp (Gốc Vbee vs `VoxCPM2` vs `VieNeu`): `D:\AI\VoiceStudio\outputs\ngoc-huyen-clone-eval\index.html`

5. **Trung Tâm Nghe Thử Đa Nguồn Tiếng Việt (6 Hệ Sinh Thái · 110+ Mẫu Nghe Trực Tiếp + 8 Bản Demo Clone GPU):**
   - Mở trực tiếp trên trình duyệt: `D:\AI\VoiceStudio\outputs\voice-library-hub\index.html`
   - Bao gồm 6 Tab đầy đủ:
     1. **12 Video Viral TikTok & Shorts đa ngách** (`@tiemtoantuduy` 2.2M, `@bailearn.toan` 1.1M & 489K, `@29education` 512K, `@aiducation.official0` 202K, TikTok Song Ngữ, `KIẾN THỨC THÚ VỊ Official` 5.7M & 1.22M, `Davo's Lingo` 1.25M, `Spiderum` 245K, `Dòng Máu Việt` 134K, `Vật Vờ Studio` 168K) — mỗi thẻ phát đối chiếu cả **Bản Mix gốc** lẫn **Stem giọng sạch 48 kHz tách bằng GPU `HDemucs`**.
     2. **24 Giọng ElevenLabs Tiếng Việt bản địa** (đủ Bắc – Trung – Nam: `DangTungDuy 2`, `Thắm`, `MC Anh Đức`, `Hung Tran`, `An Nhiên`, `MinhTrung`, `Hai Ly`, `Ninh Đôn`, `Thảo`, `Ngan`, `Jade Đà Nẵng`...) kèm Voice ID & link MP3 Google Storage trực tiếp.
     3. **Kho 55 hồ sơ giọng** · [Mở trang nghe và duyệt](http://127.0.0.1:8010/bank) sau khi chạy `serve`.
     4. **8 Bản Demo Clone Kiểm Chứng GPU** (trên cả kho mở HuggingFace, Vbee 2.0 & VieNeu v3).
     5. **13 Mẫu Google Gemini 3.8 Flash (`vi-VN`), Multi-Emotion & Microsoft Azure Neural** kèm hướng dẫn mở thư viện FPT.AI / Viettel AI.
     6. **28 Mẫu S3 Chính Thức Vbee (`2.0 / Beta / 1.0`)**.

---

### 2.2. Kho 55 Giọng 48 kHz Nạp Sẵn (`D:\AI\VoiceStudio\voices\`) & Các Nguồn Ngoài Vbee/VieNeu

Ngày 19/12/2026 kho có 55 hồ sơ. 45 giọng đang nháp, 4 giọng đã thử bằng thiết lập trước đây, 6 mẫu VieNeu v1 dưới 8 giây đã ngừng dùng. Chưa có giọng nào được duyệt theo bộ 60 câu. Bốn giọng chờ nghe là Quốc Huy Pro, Hải Đăng, Thanh Long Beta và Adam bựa. Trạng thái này không đồng nghĩa được đăng kênh.

Thẻ `voices/<id>/card.json` lưu bí danh, trạng thái, cấu hình, nguồn, quyền, điểm đo và ý kiến nghe. Hồ sơ `profile.json` giữ nguyên. Ưu tiên tệp và thư mục hồ sơ có thật, sau đó mới tra bí danh đủ tên. Adam, Adam bựa và `hf-adam-tiktok-vn` là ba giọng riêng. Khi không có thẻ, mặc định là VoxCPM2, hai ứng viên, mức nghỉ 1,0 và nền phòng thu nếu có. Thẻ hỏng sinh cảnh báo. Đổi điểm hoặc nhận xét giữ cache, đổi cấu hình hoặc từ điển làm mới âm thanh cuối.

Các nhóm chính gồm

1. **Hugging Face, 8 giọng chỉ thử nội bộ.** [Dolly](https://huggingface.co/datasets/dolly-vn/dolly-audio-1000h-vietnamese) giới hạn nghiên cứu phi thương mại. [Adam](https://huggingface.co/datasets/Phitran21/Vietnamese-Adam-TTS-50h) ghi CC BY 4.0, còn phải xác minh quyền của nguồn tổng hợp.
   - `hf-adam-tiktok-vn`: **Adam Viral TikTok VN** (từ tập dữ liệu mở `Phitran21/Vietnamese-Adam-TTS-50h`, giọng nam Bắc thuyết minh/review phim/giải mã kinh điển trên TikTok).
   - 7 giọng đơn chuẩn trích lọc từ `dolly-vn/dolly-audio-1000h-vietnamese` (đã lọc 1 câu đơn nguyên vẹn 1 người nói, không ghép lẫn nhiều người): `hf-nam-thuyet-minh` *(Nam Bắc trầm)*, `hf-nam-tin-cay` *(Nam Nam đĩnh đạc)*, `hf-hoc-gia-tram-am` *(Trầm tĩnh kể chuyện)*, `hf-nam-tre-nang-dong`, `hf-nam-than-thien`, `hf-nu-tu-tin` *(Nữ Bắc sắc sảo)*, `hf-nu-em-diu` *(Nữ podcast nhẹ nhàng)*.

2. **VieNeu v3 Turbo, 25 preset 48 kHz.**
   - **Nam Bắc:** `vieneu-adam-bua` *(Trẻ, review TikTok tự nhiên)*, `vieneu-hai-dang` *(Minh Quân Pro · Sáng, giảng bài)*, `vieneu-thien-minh` *(Trầm ấm, kể chuyện)*, `vieneu-thien-tam-duc` *(Sâu lắng, triết lý/chữa lành)*, `vieneu-minh-duc` *(Đĩnh đạc, tin tức/khoa học)*, `vieneu-quoc-tuan` *(Thuyết minh)*.
   - **Nữ Bắc:** `vieneu-truc-ly` *(Trong trẻo, tự nhiên)*, `vieneu-mai-anh` *(Sắc nét, điểm tin/kiến thức)*, `vieneu-quynh-anh` *(Truyền cảm, kể chuyện)*.
   - **Miền Trung:** `vieneu-quang-son` *(Nam Trung)*, `vieneu-ngoc-tran` *(Nữ Trung)*.
   - **Miền Nam:** `vieneu-thuy-dung` *(Nữ Nam rõ chữ)*, `vieneu-thai-son` *(Nam Nam ấm áp)*, `vieneu-my-duyen` *(Nữ Nam đọc truyện/podcast)*.
   - Mới nhập Xuân Vĩnh, Thanh Bình, Ngọc Linh, Đoan Trang, Thục Đoan, Minh Triết, Đức Trí, Kim Thanh, Adam, Ngọc Huyền và Phạm Tuyên. Hai giọng cuối chỉ thử nội bộ.
   - [Trang model VieNeu v3 Turbo](https://huggingface.co/pnnbao-ump/VieNeu-TTS-v3-Turbo) ghi Apache-2.0. Giữ ghi công pnnbao-ump và kiểm tra quyền người đọc trước khi xuất bản. Các mẫu cũ v1 không kế thừa giấy phép v3.

3. **Nhóm Mẫu Audition Thế Hệ Mới Vbee `2.0 / Beta` (`24k-st` / `24k-stl` — kèm 28 file gốc + link S3 mở trực tiếp tại `D:\AI\VoiceStudio\sources\vbee\vbee_official_catalog.json`):**
   - **Nữ Bắc:** `ngoc-huyen-2-0` *(VIP Kể chuyện/Podcast)*, `ngoc-huyen-beta` *(Review TikTok/Song ngữ)*, `ngoc-huyen-1-0` *(Tin tức nhanh)*.
   - **Nam Bắc:** `vbee-manh-dung-2-0` *(VIP Mạnh Dũng 2.0 · Khoa học/Tài liệu cực ấm)*, `vbee-anh-khoi-beta` *(Trầm sâu 116 Hz · Kể chuyện/Song ngữ)*, `vbee-thanh-long-beta` *(Hội thoại trẻ · Podcast/Song ngữ)*.
   - **Miền Nam & Miền Trung 2.0:** `vbee-tuong-vy-beta` *(Nữ Nam)*, `vbee-trung-kien-beta` *(Nam Nam)*, `vbee-huong-giang-beta` *(Nữ Huế)*, `vbee-duy-phuong-beta` *(Nam Trung)*.
   - *(Lưu ý bản quyền: Mẫu demo công khai của Vbee dùng để nghe chọn âm sắc & thử nghiệm nội bộ; khi xuất bản thương mại giọng Vbee cần qua Vbee API chính thức, không nhân bản mẫu ngắn 13–35s để train LoRA).*

4. **Nhóm ElevenLabs Tiếng Việt, Viral TikTok/Shorts & Empire:**
   - **24 Giọng ElevenLabs Tiếng Việt (`D:\AI\VoiceStudio\sources\elevenlabs_vi\`):** Lưu sẵn MP3 gốc kèm Voice ID (`3VnrjnYrskPMDsapTr8X` *DangTungDuy 2*, `0ggMuQ1r9f9jqBu50nJn` *Thắm*, `XBDAUT8ybuJTTCoOLSUj` *MC Anh Đức*, `DXiwi9uoxet6zAiZXynP` *Hung Tran*, `8PEPqUGgvwN1Fk9KR8jV` *An Nhiên*, `1l0C0QA9c9jN22EmWiB0` *Jade Đà Nẵng*...).
   - **12 Mẫu Viral TikTok & Shorts đa ngách (`D:\AI\VoiceStudio\sources\tiktok_viral\`):** Kèm cả file gốc lẫn stem giọng 48 kHz đã tách nhạc bằng `HDemucs` để đối chiếu nhịp đọc thực tế.
   - **Nhóm Giọng Riêng Kênh Empire & Bộ Sample Mở:** `empire-nam` (`12.9s` chuẩn 48 kHz) và 6 sample ngắn v1 (`tuyen-nam-bac`, `binh-nam-bac`, `ly-nu-bac`, `ngoc-nu-bac`, `vinh-nam-nam`, `doan-nu-nam`).
   - **Lưu ý Pháp lý & Kỹ thuật với Giọng Người Thật trên TikTok:** Không tự ý clone thương mại giọng cá nhân người thật khi chưa có sự đồng ý của chủ giọng. `vieneu-*` là CC BY-NC 4.0 (cấm thương mại), `vbee-*`/`ngoc-huyen-*` là mẫu demo Vbee, `hf-*` phải kiểm giấy phép từng dataset. Video đăng kênh nên dùng giọng host đã đồng ý bằng văn bản (ví dụ `empire-nam`). Hệ thống tự cảnh báo các nguồn này, xem mục 4.6.

---

## 3. Dùng giao diện Gradio

1. Mở PowerShell tại thư mục `gen-video` và chạy `.\voice_studio\vs.ps1 ui --gradio`.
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

### Tab 5 — 📖 Từ Điển Phát Âm Kênh (Hot-Reload Tức Thì)
- Bảng chỉnh sửa trực quan `Từ gốc / Tên riêng` $\leftrightarrow$ `Cách đọc Tiếng Việt` (ví dụ `Bernoulli -> Béc nu li`, `Zeigarnik -> Dai ga níc`), có nút nạp bộ gợi ý Toán–Lý–Tâm lý mẫu và ô thử nghiệm chuẩn hóa câu `0.01s`. Bấm **Lưu Từ Điển** là áp dụng ngay lập tức cho Tab 1, Tab 3 và API `8010` mà không cần khởi động lại!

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

#### Thao tác với kho và đo giọng

Từ thư mục gốc của nhánh có kho giọng, chạy bằng PowerShell.

```powershell
.\voice_studio\vs.ps1 bank audit
.\voice_studio\vs.ps1 bank audit --json
.\voice_studio\vs.ps1 serve
.\voice_studio\vs.ps1 lint-script "Hải Đăng" projects\hieu-ung-zeigarnik-2026\project.json
```

Mở [trang kho mặc định](http://127.0.0.1:8010/bank). Trong lần bàn giao này dùng [cổng 8011](http://127.0.0.1:8011/bank) với lệnh `serve --port 8011`. Nếu dùng máy chủ này từ vidgen, đặt `$env:VOICE_STUDIO_URL='http://127.0.0.1:8011'` trong phiên làm việc. Chọn giọng để nghe mẫu gốc. Khi gói nghe mù đã có, nghe cả tám cặp. Nhãn A/B cố định trong một gói. Chọn mẫu yêu thích để lưu nhận xét. Nút **Đạt** xác nhận cấu hình đang lưu trên thẻ. Nếu thích bản khác, chọn **Cần sửa** và ghi lý do để so lại trước khi chốt. **Loại** ẩn giọng khỏi danh sách mặc định và tra cứu bí danh, vẫn giữ hồ sơ. Chỉ người đã nghe mới ghi phán quyết. Có thể dùng `bank verdict <id> dat|can-sua|loai --note "..."`. Quyền sử dụng là điều kiện độc lập.

`bank migrate` chỉ bổ sung thẻ thiếu. `--overwrite` đặt lại cả thẻ kể cả phán quyết, chỉ dùng sau khi sao lưu. `bank import-presets` bỏ qua giọng đã có. `bank hold-out <id> <file.wav> --start 20 --end 30` cắt đoạn đối chiếu 6–15 giây. Chỉ dùng `--force` sau khi kiểm tra nguồn thiếu mốc, không dùng một đoạn đã làm mẫu. Mốc do VieNeu tự đọc mang nhãn `native_render`.

Sau khi duyệt [60 câu](../voice_studio/assets/bench/bench-vi-v1.json), chạy lần lượt trên GPU cục bộ.

```powershell
.\voice_studio\vs.ps1 bench "Quốc Huy Pro" --quick
.\voice_studio\vs.ps1 bench "Quốc Huy Pro" --seeds 42,1337
.\voice_studio\vs.ps1 bench "Quốc Huy Pro" --seeds 7,99
.\voice_studio\vs.ps1 certify "Quốc Huy Pro"
.\voice_studio\vs.ps1 certify --queue draft --limit 12
```

- `bench` ghi `report.json` và `index.html` dưới `outputs/bench`. Chỉ lượt đủ đúng cấu hình mới cập nhật thẻ. 54 câu Việt quyết định điểm. Sáu câu song ngữ báo riêng. MOS dự đoán chỉ để so cấu hình trong cùng giọng. Chưa bật mặc định `--naturalness-rerank`. Dùng `--engine`, `--steps`, `--cfg`, `--pause-scale` nếu muốn đo biến thể.
- `certify` dò 20 câu rồi đo đủ hai cấu hình. Lệnh lưu sau từng cấu hình và tự tiếp tục khi chạy lại. `--no-resume` bỏ qua điểm cũ. Đặt mẫu ngoài cùng lời tại `outputs/certify/<id>/baseline/<mã-câu>.wav` nếu có. Mỗi gói nằm tại `pack/<pack_id>`. Đáp án lưu riêng, không phục vụ trên web. Lệnh chỉ đặt trạng thái đã thử, không tự duyệt.
- `--queue` ghi `outputs/certify/queue-log.jsonl`, chờ tối đa 6 lần × 5 phút khi RAM trống dưới 8 GiB. Giọng vượt 10 lỗi trên 1.000 âm tiết Việt bị chuyển sang ngừng dùng trong hàng đợi. Chạy vào giờ máy rảnh, theo dõi dung lượng ổ D. Lệnh không đặt lịch tự động.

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
- `--engine voxcpm2` hoặc `--engine vieneu` để ghi đè thẻ giọng.
- `--preset studio|tiktok-viral|edu-clear|story-podcast`:
  - `studio`: Chuẩn phát sóng cân bằng (`-16 LUFS`, tốc độ `1.0x`).
  - `tiktok-viral`: Tối ưu theo công thức âm học kênh triệu view (`-14 LUFS`, nén nghỉ ngắn `0.62x`, đẩy nhẹ nhịp `1.07x` giữ nguyên cao độ, tăng độ nét thoại `3.6 kHz` nổi bật trên loa điện thoại).
  - `edu-clear`: Rõ chữ cho Toán/Lý/Anh (`-15 LUFS`, `1.02x`, nghỉ `0.80x`).
  - `story-podcast`: Trầm ấm, thư thái (`-16 LUFS`, `0.98x`, nghỉ `1.15x`).
- `--tempo 1.0`: Ghi đè tốc độ nói giữ nguyên cao độ (`0.85` đến `1.25`)
- `--pause-scale 0.45`: Nhân khoảng nghỉ giữa các câu (theo thẻ với preset `studio`, nếu thiếu dùng `1.0`). Đo ngày 19/11 trên giọng giảng bài cô Mai: giọng thật nghỉ 0,31–0,46 s, mặc định cho 0,65 s, còn `0.45` cho 0,42 s.
- `--no-level`: Không san độ to các câu về bằng nhau. Giọng thật chênh 1,1–2,5 dB giữa các câu, còn mặc định chỉ chênh 0,34 dB, nghe đều như máy.
- `--candidates 2`: Số bản sinh thử mỗi câu (mặc định `2`). Câu nào còn âm tiết sai (kể cả chỉ sai dấu) hoặc lệch màu giọng (ECAPA < 0,55) được tự sinh thêm tới tổng 4 bản, kể cả khi VRAM không đủ chạy song song (khi đó máy luân phiên engine ↔ Whisper). Xem mục 4.6.
- `--steps 24`: Số bước giải hội tụ âm thanh của VoxCPM2 (`16` = nhanh hơn, `24–30` = chi tiết phòng thu tối đa)
- `--cfg 1.9`: Ép hệ số bám mẫu cố định (bỏ trống để máy tự điều chỉnh thông minh: câu hỏi `1.6`, câu mở đầu `2.0`, giải thích `1.9`)
- `--lora "D:\AI\VoiceStudio\loras\ten_lora"`: Gắn thêm bộ trọng số LoRA đã train từ Colab
- `--no-master`: Giữ âm thanh mộc từ model, tắt bộ lọc EQ / Compressor / LUFS

### 4.2b. Gọi trực tiếp từ `project.json` của `gen-video` (`vidgen build`)
Đã tích hợp thẳng adapter `studio` / `voxcpm2` / `vieneu` vào `vidgen/tts.py`! Trong bất kỳ file `projects/<slug>/project.json` nào, chỉ cần khai báo:
```json
"voice": {
  "provider": "studio",
  "name": "ngoc-huyen-beta",
  "model": "voxcpm2",
  "style": "tiktok-viral"
}
```
Khi chạy `.venv\Scripts\python -m vidgen build projects/<slug>/project.json`, hệ thống tự động gọi 48 kHz Voice Studio kèm mốc thời gian từng từ chuẩn Whisper:
- Server `8010` đang chạy (trả lời `/health`): gửi job cho server và chờ tối đa `VOICE_STUDIO_TIMEOUT` giây (mặc định 3600). Server báo lỗi hoặc quá giờ thì build dừng với thông báo rõ ràng, **không** chạy thêm CLI song song (tránh nạp model lần hai vào cùng GPU 12 GB).
- Server không chạy: gọi thẳng CLI `python -m voice_studio speak`.
- Bỏ trống `name` thì dùng `empire-nam` cho cả `voxcpm2` lẫn `vieneu`. Cảnh báo quyền dùng giọng (nếu có) in ra stderr.

### 4.3. Lưu giọng mới & Nâng cấp Multi-Style Instant Clone (`enroll` & `upgrade-voice`)
```powershell
# A. Lưu từ 1 file ngắn hoặc nhiều file (khuyên dùng 45 giây – 2 phút của cùng 1 người để tự tạo Prompt Bank 4 sắc thái + Reference <= 18s giống ElevenLabs IVC!)
.\voice_studio\vs.ps1 enroll "D:\clip1_hook.mp4" "D:\clip2_hoi_dap.mp4" "D:\clip3_giang_bai.mp4" `
  --name "Host Khoa Học Nữ" `
  --id "host-nu-01" `
  --accent "Bắc" `
  --min-speaker-sim 0.65 `
  --separate auto

# B. Hoặc nâng cấp một giọng đã có sẵn (như empire-nam) bằng 45s–2 phút câu đọc mới (tự sao lưu backup_prev/ + giữ nguyên transcript đã duyệt + lọc ECAPA >= 0.65!)
.\voice_studio\vs.ps1 upgrade-voice empire-nam "D:\thu_them_90s.wav" --separate never
```
*(Nếu tự thu mới, chỉ cần đọc đúng 6 câu trong kịch bản 90 giây [`voice_studio/assets/instant_clone_script_90s.txt`](../voice_studio/assets/instant_clone_script_90s.txt) là hệ thống tự động tách đủ 4 ngăn ngữ điệu `energetic` / `question` / `calm` / `bilingual` (chuẩn hóa độ lớn âm lượng Voiced RMS đồng nhất giữa các ngăn) + khóa `reference_48k.wav` `<= 18,0s` mà không cần train Colab! Nếu kênh video nguồn có pha trộn TTS hoặc nhiều MC, bắt buộc truyền `--anchor-voice <mau_nguoi_that.wav>`).*

**Quy tắc transcript & Multi-Style Prompt Bank** (VoxCPM2 continuation cần `prompt_text` khớp từng chữ với câu mẫu):
- `--transcript` chỉ được dùng khi cả file là câu mẫu: một file, dài ≤ 15,5 giây. File dài hơn hoặc nhiều file thì Whisper tự chép lời tối đa **6 đoạn ứng viên sạch nhất**, ưu tiên câu không chứa chữ số/ký hiệu (`46,2%`, `2022`…) rồi câu tiếng Việt thuần (không có từ tiếng Anh hay chữ cái lẻ kiểu "nhóm là UWJ", vì Whisper chép những chỗ này kém ổn định); số nguyên 0–20 đứng riêng được đọc thành chữ kiểu Bắc ("có 2 phương án" → "có hai phương án"). Khi có nhiều nguồn, nguồn mất dải trên 6 kHz (bài giảng mã hoá 32 kbps) không được chọn làm mẫu mồi nếu còn nguồn đủ dải; tên nguồn bị loại ghi ở `extra.acoustics.band_limited_sources`. Sau đó ghép `reference_48k.wav` cắt tại thung lũng lặng và **chặn cứng `<= 18,0 giây`** (`~112` patch ẩn `VoxCPM2`, nằm gọn trong vùng tối ưu chuỗi tham chiếu) rồi phân vào 4 ngăn `extra.prompt_bank` (`calm`, `energetic`, `question`, `bilingual`) dựa trên độ biến thiên cao độ Voiced Semitone MAD (`st_mad`), tốc độ âm tiết và dấu câu (`?` / `!`). Khi đọc kịch bản, từng câu sẽ tự lấy đúng câu mồi khớp sắc thái (`voxcpm2:continuation[energetic]`, `[question]`, `[calm]`, `[bilingual]`).

### 4.4. Xuất toàn bộ Voice cho Project `gen-video` (`project`)
```powershell
.\voice_studio\vs.ps1 project "projects\empire-visao-02-noi-com\project.json" `
  --voice empire-nam `
  --engine voxcpm2 `
  --preset tiktok-viral
```

### 4.4b. Lồng Tiếng Khóa Cứng Mốc Khung Hình + Tăng Tốc TikTok + Ducking SFX Cho Video Dựng Sẵn (`dub`)
Khi đã có một video render sẵn (Remotion, Bespoke, After Effects, CapCut — có hoặc không có track SFX sẵn) và muốn lồng giọng khớp **từng mili-giây** với cảnh chuyển động trên màn hình mà không bao giờ trôi nhịp tích lũy:

```powershell
# 1. Chạy kiểm tự động cấu trúc song ngữ + ngân sách từ/giây trước khi tốn GPU
.\voice_studio\vs.ps1 dub projects\english9-motion\mai_motion_cues.json --audit-only

# 2. Tổng hợp 48 kHz + tăng tốc giữ nguyên cao độ (WSOLA 1.15x) + tự co giãn từng cue vừa khít [t0, t1]
#    + chuẩn hóa Stereo Pan-Law (-3 dB = -14.3 LUFS) + tự ducking SFX nền + đóng gói MP4/SRT/review.html
.\voice_studio\vs.ps1 dub projects\english9-motion\mai_motion_cues.json --voice ngoc-huyen-2-0 --tempo 1.15

# 3. Khi cần sửa lẻ hoặc quay lại seed cho 1–2 câu cụ thể (các câu còn lại lấy thẳng từ chunk_cache SHA-1 trong < 2s)
.\voice_studio\vs.ps1 dub projects\english9-motion\mai_motion_cues.json --resynth 15_pv1,20_pv6
```
- Xem mẫu cấu hình chuẩn 36 mốc khóa thời gian tại [`projects/english9-motion/mai_motion_cues.json`](../projects/english9-motion/mai_motion_cues.json).
- Tệp mốc cho phép ghi đè `engine`, `style_preset`, `base_tempo` và `pause_scale`. Hệ số nghỉ nhân với khoảng nghỉ giữa các đoạn trong cùng mốc (160 ms, rút còn 100 ms khi cần). Thời điểm bắt đầu từng mốc được giữ nguyên. Khi không ghi, `dub` dùng `tiktok-viral` và 1,15× như trước.
- Khi câu quá dài, `dub` tăng tốc riêng câu đó đến `max_tempo` (mặc định 1,35×). Trong kết quả CLI và `manifest.json`, `run_status: "completed"` cho biết lệnh đã chạy xong. Kiểm tra thêm `status`, `export_ok` (cùng giá trị với `ok`) và `review_reasons` trước khi dùng bản xuất.

| `status` | `export_ok` | Mã thoát | Cách xử lý |
|---|---|---|---|
| `ok` | `true` | 0 | Không có cờ cắt lời, tốc độ hay lỗi đoạn đọc. Vẫn cần người nghe duyệt trước khi đăng. |
| `needs_review` | `true` | 0 | Đọc cảnh báo ở stderr. Nghe các đoạn bị QA đánh dấu và các mốc trong `listen_required_cues` có tốc độ vượt `listen_tempo_threshold` (mặc định 1,12× trong cấu hình dub). |
| `clipped` | `false` | 3 | Bản nháp bị cắt lời. Xem số mili giây thiếu và đường dẫn trong `clipped_details`. Nghe cả câu sau tăng tốc, trước khi cắt ở `natural/<cue_id>.wav` (48 kHz), rút 2–4 từ rồi dựng lại. |

Nếu manifest cũ có `human_listening_approved: true` hoặc `approved: true`, lần dựng bị cắt lời sẽ giữ bộ tệp cũ và lưu bản mới trong `job_dir/draft-YYYYmmdd-HHMMSS/` (`kept_approved_output: true`).

#### Đọc kế hoạch `dub --audit-only`

Chạy với cùng tệp cấu hình và các tùy chọn `--voice`, `--tempo`, `--resynth` dự định dùng khi dựng. Lệnh chỉ đọc hồ sơ, cache và mốc hình trên CPU. Lệnh không chạy TTS, Whisper, tạo hồ sơ hay di chuyển cache cũ.

`plan_summary` đếm theo mốc. Mỗi dòng `plan` có `cue_id`, `action` và lý do `reason`.

| `action` | Ý nghĩa |
|---|---|
| `reuse` | Dùng lại WAV và điểm QA. |
| `rescore` | Giữ WAV, chấm lại do phiên bản QA thay đổi. |
| `remix` | Giữ WAV, ghép lại vì đổi mốc, tốc độ hoặc cấu hình trộn. Manifest cũ chỉ đối chiếu được mốc và tốc độ đã lưu. |
| `resynth` | Cần đọc lại ít nhất một đoạn do thiếu WAV phù hợp, đổi lời, giọng, model hoặc chọn `--resynth`. |
| `shorten` | Đề nghị rút lời khi tốc độ cần thiết vượt `listen_tempo_threshold` (mặc định 1,12×). Xem `cache_action` để biết nếu giữ nguyên lời thì cache dùng được đến đâu. |

`measured_sec` là số giây đo trực tiếp trên WAV gốc (`measured=true`). Nếu thiếu WAV, `forecast_sec` cộng thời lượng các đoạn đã đo với dự báo phần thiếu. Cả hai đều ở tốc độ tự nhiên, chưa tính nghỉ giữa đoạn. Từ 5 WAV khác nhau khớp bài hiện tại, chương trình lấy trung vị tốc độ âm tiết và ký tự, dùng âm tiết để dự báo. Dưới 5 mẫu, `calibrated=false` và `rate_source=default_4.25` cho biết mức mặc định 4,25 âm tiết/giây. Tốc độ này không lưu vào hồ sơ giọng. Biên dự phòng p90 chỉ bật khi gọi hàm Python `forecast(..., margin="p90")`.

So `est_sec_at_base_tempo` với `window_sec`. `fits_at_tempo` kiểm tra ở tốc độ đã chọn, còn `needed_tempo` là tốc độ tối thiểu ước tính khi chừa 30 ms cuối mốc và 100 ms nhân với `pause_scale` giữa hai đoạn. Nếu đặt tốc độ cao hơn ngưỡng nghe, một câu có thể vừa khung và vẫn được khuyên rút lời. Audit giữ nguyên mốc, chữ, số và phép toán. Khi sửa kịch bản, hãy chạy lại audit trước khi tạo giọng.

### 4.5. Chạy bảng đấu A/B giữa 2 Engine trên bất kỳ giọng nào (`ab`)
```powershell
.\voice_studio\vs.ps1 ab --voice empire-nam
```

### 4.6. Đọc điểm tự động & cảnh báo quyền dùng giọng
Điểm tự động chỉ để lọc bớt bản lỗi; tai người nghe là quyết định cuối cùng.

| Chỉ số (`manifest.json` → `chunks[].selected`) | Ý nghĩa |
|---|---|
| `syllable_errors` | Số âm tiết Whisper nghe khác kịch bản. Sai dấu (`nồi` → `nội`) tính đủ 1; khác chính tả vùng miền (`trọn`/`chọn`) hoặc chính tả gần âm của Whisper trên từ Tiếng Anh `<en>` (`phrasal`/`phresal`) tính 0,2. Mỗi lỗi trừ 10 điểm, nên 1 lỗi dấu tiếng Việt đã rơi khỏi mức "tốt" (≥ 92). |
| `timbre_similarity` | Độ giống người nói so với `reference_48k.wav`, đo bằng ECAPA-TDNN (VoxCeleb) chạy CPU. Câu đúng giọng thường đạt 0,6–0,9; hai người khác nhau trung bình khoảng 0,26. Dưới **0,55** bị đánh dấu lệch giọng và tự sinh lại. `null` nghĩa là chưa đo (thiếu checkpoint `speechbrain/spkrec-ecapa-voxceleb`). |
| `cer_score` | Tỉ lệ lỗi ký tự, chỉ để tham khảo; không còn dùng để chấm. |
| `asr_text_raw` / `asr_text_compared` | Bản chép gốc và lời dùng để so sau chuẩn hóa. Ví dụ, khi lời nguồn là “bê nhân hát”, `B x H` được so là “bê nhân hát”. Biến `x` trong `x + 2` vẫn đọc “ích”. |
| `mismatches` | Mỗi chênh lệch có lời nguồn (`expected`), lời máy nghe (`heard`), quy tắc (`rule`) và mức (`severity`). `critical` ưu tiên nghe vì lệch số, phép toán hoặc đơn vị. `soft` cần đối chiếu, kể cả “trừ”/“chừ”. `info` ghi nhận cách ghi gần âm tiếng Anh. |
| `asr_unreliable` | Nếu `true`, máy có thể đã tự thêm lời kêu gọi đăng ký kênh. Nghe bản gốc và đoạn liền kề. Hệ thống không tự thử thêm seed dựa trên bản chép này. |
| `audio_flags` | Mốc `start_sec`–`end_sec` tính từ đầu WAV của từng bản đọc. `detached_onset` là cụm âm đầu tách rời, có thể là hơi thở. `clipping` báo từ hai mẫu liên tiếp đạt −0,1 dBFS, `long_internal_silence` báo nghỉ giữa lời quá 900 ms, `invalid_samples` báo NaN/vô cực. Cờ chỉ hướng dẫn nghe, không cắt âm hay thay đổi điểm. |
| `qa_summary.needs_review_chunks` | Các câu cần nghe trước khi dùng, kể cả khi điểm cao. Với dub, xem `needs_review_chunks_1based` và các trường trên trong `chunk_details[]`. |
| `voice_profile.license_warning` | Xem `card.rights`, kiểm tra nguồn và xác nhận đồng ý trước khi đăng kênh. |

Chỉ dùng công khai khi có bằng chứng và `extra.rights_confirmed: true`. Với thẻ hiện có, kiểm tra thêm `commercial_ok`, `internal_only`, `consent_file` và điều khoản nguồn. Không sửa cờ để vượt cảnh báo. Giữ bản nháp cho tới khi đã nghe duyệt.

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
4. **Dấu câu & `[Thẻ Đạo Diễn Inline]` điều khiển tham số diễn xuất từng câu (Cả `voxcpm2` lẫn `vieneu`):**
   - Dùng dấu `...` ở chỗ muốn giọng ngắt lửng tạo kịch tính, hoặc chèn `[nghỉ 0.8s]` / `[pause 0.6s]` để khóa chính xác khoảng lặng kịch tính mà không bị preset nén mất: `Khoan rút vội... [nghỉ 0.6s] xác suất quắc tới 62% đấy!`
   - Gắn thẻ diễn xuất ngay trước câu hoặc mệnh đề: `[hào hứng]`, `[nhấn mạnh]` (giữ trần `CFG <= 1.90` bảo toàn nguyên âm mở), `[nói nhỏ]` *(alias tương thích: `[thầm thì]`, hạ `-3 dB` & tốc độ `0.93x`)*, `[trầm lắng]`, `[nhanh]` (trần `<= 1.12x` bảo toàn thanh hỏi/ngã), `[chậm rãi]` — các thẻ này điều khiển tổ hợp `CFG + tốc độ (1 lượt WSOLA) + mức âm lượng cục bộ + chọn ngăn câu mẫu` mà không đọc nhầm tên thẻ thành tiếng.
   - Trên riêng engine **`vieneu`**, bạn vẫn chèn được thêm `[cười]`, `[thở dài]`, `[hắng giọng]`.
5. **Kịch bản Hội Thoại Đa Nhân Vật (`Multi-Speaker Podcast / TikTok 2-Host`):**
   - Khuyên đặt tên riêng rõ ràng cho từng nhân vật (như `Minh`, `Lan`) kèm mã giọng ở đầu dòng; từ lượt thứ 2 chỉ cần gõ lại tên nhân vật:
     ```text
     [Minh:empire-nam]: [hào hứng] Đố cậu nhé, đang cầm 16 điểm trong xì dách thì có nên rút thêm không?
     [Lan:ngoc-huyen-beta]: [nói nhỏ] Khoan rút vội... [nghỉ 0.5s] [nhấn mạnh] xác suất quắc vọt lên tới 62% đấy!
     [Minh]: [nhanh] Thảo nào cao thủ toàn dừng đúng lúc!
     [Lan]: [chồng lời 0.14s] Chuẩn luôn đấy!
     ```
   - Hệ thống nạp model GPU **1 lần duy nhất**, tự bật/tắt Speaker LoRA riêng cho đúng người nói (`use_lora`), chấm `ECAPA` riêng từng vai, căn nhịp tung hứng `160–240 ms` (hoặc gối lời mượt `[chồng lời]` / `[chồng lời 0.14s]`) và xuất phụ đề `.srt` gắn nhãn nhân vật.
6. **Khóa cứng thời lượng khớp cảnh (`--target-duration <giây>` & `scenes[].target_duration` trong `project.json`):**
   - Khi cần lời đọc vừa khít một cảnh video AI đã dựng sẵn (ví dụ `--target-duration 7.5` ở lệnh `speak`, hoặc khai báo `"target_duration": 4.2` ngay trong từng cảnh của `projects/<slug>/project.json` cho cả `vs.ps1 project` lẫn `vidgen build`), hệ thống ưu tiên co giãn đàn hồi nhịp nghỉ trước rồi mới tinh chỉnh `WSOLA` **1 lượt duy nhất** giữ nguyên cao độ (`0.85x – 1.18x`), ghi nhận `duration_fit.status` (`ok` / `overflow` / `underflow`) vào `manifest.json` và hỗ trợ `--strict-duration` để báo lỗi dừng ngay nếu vượt ngưỡng.
7. **Quy tắc Song Ngữ Việt–Anh chống "Tây nói lơ lớ" (`bilingual_splice` & từ đồng hình):**
   - **Gom thành cấu trúc 2 vế `[Mệnh đề Việt ≥ 3 từ] + <en>[Cụm/Câu Anh]</en>`** (ví dụ: `Bị ốm dùng <en>come down with: He came down with the flu.</en>`) thay vì kẹp 1–3 từ Việt ngắn giữa hai cụm `<en>...</en>` (`<en>Come down with</en> là bị ốm: <en>He came down with...</en>`). Khi kẹp giữa 2 thẻ `<en>`, model chuyển sang `bilingual_ref` zero-shot khiến cụm Việt ngắn dễ bị kéo âm gió sang tiếng Anh; còn cấu trúc 2 vế kích hoạt **`voxcpm2:bilingual_splice`**, đọc phần Việt bằng `continuation` giữ nguyên 100% 6 thanh điệu và phần Anh bằng `reference` chuẩn Anh–Mỹ cùng màu giọng.
   - **Bọc rõ các từ Tiếng Anh ngắn trùng âm tiết ASCII tiếng Việt** (`to`, `can`, `may`, `up`, `on`, `in`, `do`): bộ `auto_tag_english` cố ý không tự bọc từ có độ dài ≤ 2 hoặc khớp âm tiết Việt hợp lệ để tránh phá chữ Việt không dấu, nên khi dạy ngữ pháp phải chọn rõ một trong hai cách: bọc `<en>to verb</en>`, `<en>can</en>`, `<en>may</en>` để đọc giọng Anh, hoặc viết thẳng phiên âm Việt không bọc thẻ (`tu vớp`, `U nít một đến ba`; người dùng chọn cách này cho `mai-motion` ngày 18/11/2026).
   - **Không viết tắt ký hiệu ngữ pháp `S + V`:** Viết rõ thành lời nói tự nhiên `chủ ngữ, động từ` để tránh đọc đánh vần chữ cái.
   - **Số nguyên và dấu chấm câu bên trong `<en>...</en>` đã được bảo vệ cứng:** Bộ `chunker.py` và `normalizer.py` tự giữ nguyên khối `<en>...</en>` không bị chẻ đôi ở dấu chấm và tự đổi số `0..100` bên trong `<en>` sang chữ Tiếng Anh (`<en>at 6 a.m.</en>` $\rightarrow$ `<en>at six a.m.</en>`). Chạy `.\voice_studio\vs.ps1 dub <cues.json> --audit-only` sẽ tự phát hiện trước mọi câu vi phạm các quy tắc trên.

### 5.2. Tự thêm từ viết tắt / tên riêng vào từ điển (Không cần sửa code)
Thứ tự từ điển là `custom_lexicon.json` của kênh, `voices/<id>/lexicon.json` của giọng chính, rồi tệp dự án từ `VOICE_STUDIO_LEXICON`. Khóa trùng lấy giá trị lớp sau. Khi có biến dự án, `vidgen` dùng CLI cục bộ để đúng từ điển cho từng video. Chạy `lint-script` trước khi sinh giọng. Với tệp JSON, lệnh kiểm tra `scenes[].narration`.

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
| **Clone giọng thật của Host / Giáo viên / Trailer sự kiện / Video chính của kênh** | **`voxcpm2`** *(mặc định khi thiếu thẻ)* | Kiến trúc *tokenizer-free* 2B giữ được gần như nguyên vẹn độ ấm, độ dày thanh quản, nhịp lấy hơi và nhấn nhá tinh tế của người thật; nối Tiếng Anh cùng màu giọng rất tự nhiên |
| **Cần tốc độ gen siêu nhanh số lượng lớn hoặc cần hiệu ứng `[cười]`, `[thở dài]`** | **`vieneu`** | Tốc độ sinh nhanh gấp ~3–4 lần nhờ mạng gọn nhẹ chuyên biệt 10.000h Việt–Anh, hỗ trợ sẵn tag phi ngôn ngữ |
| **Phân vân với một giọng mẫu mới** | Chạy lệnh **`ab`** | Mất ~3 phút để xuất trang `index.html` nghe đối chiếu cả hai bằng tai thật rồi chốt |

---

## 7. Quy Trình Train Giọng Độc Quyền Bằng Google Colab (LoRA)

Clone tức thì (Zero-shot) chỉ cần 6–12 giây mẫu là đã rất giống, **nhưng** nếu bạn có **10–30 phút** giọng đọc của một giáo viên/host chủ lực và muốn khóa cứng 100% cách nhả chữ, thanh điệu và khẩu âm riêng của người đó:

### 7.0. Làm sao gom đủ 10–20 phút khi chưa có file nói liền một mạch? (`collect-lora` & `pool-speakers`)
Mô hình `VoxCPM2` LoRA **không cần** người thật ngồi đọc liền 1 hơi 20 phút — nó học trên **80–180 câu rời dài `3–12s`** của cùng 1 người nói. Bộ thu thập [`voice_studio/collector.py`](../voice_studio/collector.py) giải quyết tự động bằng 3 cách:
```powershell
# Cách A: Cắt lát từ 2–3 video bài giảng dài 60 phút của Giáo viên Empire (bỏ 120s đầu, lấy 600s/bài, tự lọc ECAPA loại tiếng học sinh & pha 15% Tiếng Anh chống quên phát âm song ngữ)
.\voice_studio\vs.ps1 collect-lora "D:\BaiGiang\Unit1.mp4" "D:\BaiGiang\Unit2.mp4" `
  --name co_mai_english9 --target-minutes 15 --slice-start 120 --slice-duration 600 --separate never

# Cách B: Gom cộng dồn từ 15–25 link/video ngắn cùng 1 host (truyền --anchor-voice để ECAPA >= 0.65 tự loại sạch clip dùng giọng khác/TTS trên cùng kênh, đủ 15 phút tự dừng tải)
.\voice_studio\vs.ps1 collect-lora danh_sach_url_host.txt `
  --name host_kenh_v1 --anchor-voice empire-nam --min-speaker-sim 0.65 --target-minutes 15 --english-replay 0.15

# Cách C: Liệt kê & đóng gói tức thì các giọng đơn 8–14+ phút đã lọc sẵn trên ổ D: (chỉ dùng thử nghiệm nội bộ nếu nguồn CC-BY-NC-4.0)
.\voice_studio\vs.ps1 pool-speakers --min-minutes 8
.\voice_studio\vs.ps1 collect-lora --from-pool "vi:capybara1812_0036" --name studio_nam_01 --target-minutes 14
```
**Cách D (chất lượng cao nhất khi tự thu giọng host nội bộ như `empire-nam`): đọc theo kịch bản.** Đọc lần lượt 70 câu cân bằng âm vị trong [`voice_studio/assets/golden_lora_script_120.txt`](../voice_studio/assets/golden_lora_script_120.txt), khoảng 11 phút. Nghỉ khoảng 1 giây giữa các câu, không cần đọc liền mạch, đọc sai thì đọc lại cả câu. Sau đó truyền đúng file kịch bản đó:
```powershell
.\voice_studio\vs.ps1 prepare-lora "D:\ThuAm\empire_nam_kichban.wav" --name empire_nam_lora --script voice_studio\assets\golden_lora_script_120.txt
```
Lời train lấy **đúng từ kịch bản**, Whisper chỉ dùng để kiểm câu đó có khớp kịch bản không (chênh tối đa 15% ký tự). Câu đọc lệch hoặc nói ngoài kịch bản bị bỏ. Hai câu đọc dính nhau vẫn được ghép đúng. Lý do: hướng dẫn chính thức của VoxCPM yêu cầu lời phải khớp âm thanh tuyệt đối, và lời lấy từ Whisper luôn có một phần sai. Số câu khớp và số câu bị bỏ được ghi trong `dataset_info.json` (`transcripts`).

**Công thức train (tự áp cho mọi cách A–D, theo hướng dẫn chính thức VoxCPM):**
- Mỗi câu được cắt lặng đầu ≤ 0,2 s và lặng đuôi ≤ 0,3 s. Lặng đuôi dài là nguyên nhân phổ biến nhất khiến model sau khi train đọc mãi không dừng.
- Mỗi câu được cân âm lượng về cùng một mức (giọng nói khoảng −22 dBFS, đỉnh ≤ −1 dBFS).
- 50% câu train có `ref_audio` (khuyến nghị chính thức 30–50%).
- `learning_rate 1e-4`, `dropout 0.0`, `r = alpha = 32`.
- Train ngắn, **mỗi epoch lưu một checkpoint**: tối đa 10 epoch, hoặc 6 epoch nếu có warm-start. Không train một mạch 12–18 epoch, vì hướng dẫn chính thức ghi "1–3 epoch thường là đủ, quá khớp xuất hiện rất sớm". Checkpoint tốt nhất được chọn ở Bước 3.
- Không train trên máy này: đã đo trên RTX 5070 12 GB (18/11/2026), VRAM chạm 11,9 GB và mất khoảng 20 giây cho mỗi câu, tức khoảng 4 giờ cho một lượt train 15 phút giọng. Hãy dùng Colab L4/A100.

1. **Bước 1 (Trên máy bạn — khi đã có sẵn thư mục ghi âm sạch):** Gom các file video `.mp4` hoặc thu âm `.mp3`/`.wav` của người đó vào một thư mục (ví dụ `D:\GhiAmThaySang\`), rồi chạy:
   ```powershell
   .\voice_studio\vs.ps1 prepare-lora "D:\GhiAmThaySang" --name thay_sang_v1
   ```
   Máy sẽ tự tách nhạc nền, cắt thành hàng trăm câu sạch 3–12s, chép lời bằng Whisper và xuất ra 1 file nén duy nhất tại:
   `D:\AI\VoiceStudio\loras\lora_dataset_thay-sang-v1.zip`
2. **Bước 2 (Trên Google Colab):**
   - Mở Google Colab, chọn `File -> Upload notebook` và tải lên file `c:\Users\ADMIN\Documents\ChatGPT\gen-video\colab\VoxCPM2_VN_LoRA_Studio.ipynb`.
   - Chọn `Runtime -> Change runtime type -> L4 GPU` (hoặc `A100 GPU`).
   - Upload file `lora_dataset_thay-sang-v1.zip` lên `/content/lora_dataset.zip` trên Colab và bấm **Run All** (chạy hết 4 ô). Thời gian chưa đo lại với công thức mới: phần train ngắn hơn trước, nhưng phần chấm lâu hơn vì chấm mỗi epoch một checkpoint.
3. **Bước 3 (Nghe thử, Khóa cổng QA Đa Seed & Đem về máy):**
   - Ô 4 trên Colab chấm **từng checkpoint theo epoch**. Ô này bỏ checkpoint sau 1 bước (gần như chưa học gì) và bỏ bản lưu cuối trùng trọng số. Mỗi checkpoint chạy **3 seed (`[42, 107, 211]`)** với các câu `vi_tones`, `vi_stem`, `vi_long` (đoạn dài khoảng 17 s để bắt lỗi đọc không dừng hoặc trôi giọng) và `bilingual_empire`.
   - **Mốc so giọng là câu thật giữ riêng:** độ giống giọng (ECAPA) đo so với tâm của các câu thật trong `val.jsonl` (không dùng câu mồi, vì clone ngắn vốn chép câu mồi). Mỗi checkpoint có thêm số **"so với clone ngắn"** (`gain_vs_zero_shot`): LoRA chỉ đáng dùng khi số này dương rõ (≥ +0,01) **và** tai nghe thấy hơn.
   - **Câu song ngữ:** checkpoint chỉ bị chặn khi mắc lỗi tiếng Anh **mà clone ngắn không mắc**. Lỗi clone ngắn vốn đã có với giọng đó (ví dụ "phrasal verbs" bị nghe thành "Friends of Verbs") vẫn được in ra cảnh báo nhưng không chặn. Lý do: quy tắc cũ đòi tuyệt đối nên chặn cả LoRA đã tốt hơn clone ngắn.
   - **Nghe mù (ô 5):** `voxcpm2_lora_blind_test.zip`. Với mỗi câu thật giữ riêng trong `val.jsonl`, ô này sinh lại đúng câu đó bằng clone ngắn và bằng LoRA, cân âm lượng, rồi xáo A/B/C. Người nghe đoán bản nào là thật và chấm 1–5; bấm nút thì mới hiện đáp án. Đoán đúng gần 33% nghĩa là khó phân biệt clone với giọng thật. `metrics.json` có ECAPA của từng bản so với câu thật cùng lời, CER và tỉ lệ độ dài.
   - **Trang nghe so sánh:** `voxcpm2_lora_listening_pack.zip`. Giải nén rồi mở `index.html` để nghe clone ngắn và từng checkpoint trên cùng câu, kèm số đo. Hãy chọn bằng tai: hướng dẫn chính thức ghi rõ val loss không phản ánh đúng chất lượng nghe.
   - **Khóa xuất bản (Fail-Closed):** Chỉ khi vượt qua toàn bộ Hard Regression Gate (`ECAPA`, `CER` chuẩn hóa số liệu, giữ nguyên 100% cụm `Empire Team`, `phrasal verbs`, `look forward to`), notebook mới sinh file `voxcpm2_vn_lora_ready.zip` kèm chữ ký `weights_sha256` trong `training_report.json` (nếu rớt gate sẽ chỉ xuất gói chẩn đoán `voxcpm2_lora_QA_FAILED_diagnostics.zip` không kèm trọng số).
   - Giải nén `voxcpm2_vn_lora_ready.zip` vào `D:\AI\VoiceStudio\loras\thay_sang_v1\`.
   - **Tự động nhận diện có kiểm chứng (`is_lora_dir_approved`):** Nếu đặt tên thư mục trùng với `voice_id` (ví dụ `D:\AI\VoiceStudio\loras\empire-nam\`) hoặc đặt gói nền tại `D:\AI\VoiceStudio\loras\vn-bilingual-base\`, mọi lệnh `speak` / `project` / Web UI chỉ tự động nạp khi `training_report.json` xác nhận `gate_passed: true`, khớp `weights_sha256` và **không ghi `beats_zero_shot: false`** (hoặc khi có file `APPROVED` thủ công; trong mọi trường hợp không được có `README-QA-FAILED.txt`). LoRA qua cổng nhưng không hơn clone ngắn sẽ không tự nạp, và log in lý do `no_gain_vs_zero_shot`. Nếu đã nghe và vẫn muốn dùng, tạo file rỗng `APPROVED` trong thư mục LoRA đó. Đặt `VOICE_STUDIO_BASE_LORA=0` để tắt LoRA nền.
   - **Kiểm tra khi nạp:** Engine tự nạp trọng số LoRA và dừng với lỗi rõ ràng nếu không nạp được tensor nào, có tensor bị bỏ qua, hoặc `lora_config.json` ghi `base_model` khác `openbmb/VoxCPM2`. Số tensor đã nạp được in ra log và ghi vào `manifest.json` (`voice_profile.lora_report`).
   - **Giao việc tự động cho Codex chạy Colab:** Xem đặc tả chi tiết từ A–Z tại `docs/CODEX-TASK-colab-train-lora-voice.md`.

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

### Hàng việc và khóa GPU

CLI, Gradio và API dùng chung khóa `%LOCALAPPDATA%\ViVoice\gpu.lock`, độc lập với thư mục dữ liệu. Có thể đặt `VIVOICE_GPU_LOCK` thành cùng một đường dẫn tuyệt đối cho mọi tiến trình (cần thiết khi chạy bằng các tài khoản khác nhau). Mỗi tiến trình còn lấy khóa cũ `<VOICE_STUDIO_ROOT>/temp/synthesis.lock`. Xem `GET /v1/status` để biết tiến trình giữ GPU (`gpu_holder`) và số việc chờ (`queue_length`). Hai API tạo giọng đồng bộ ở trên vẫn trả kết quả trực tiếp.

Với script Python ngoài Studio, bọc phần dùng GPU trong một phiên. Dùng nhãn ngắn, tránh ghi đường dẫn hay nội dung riêng tư vì nhãn hiện trong trạng thái dịch vụ.

```python
from voice_studio import gpu_session

with gpu_session("Lồng tiếng Mai"):
    result = pipeline.synthesize(voice=voice, text=text, config=config)
```

`studio` và `ui` bản mới đã có API giọng. Nếu chạy thêm `serve`, chọn cổng khác. Dùng cùng `VOICE_STUDIO_ROOT` để chia sẻ hàng việc. Tiến trình API đầu tiên nhận việc GPU giữ quyền nạp mô hình đến khi thoát. Máy chủ phụ vẫn nhận việc qua hàng đợi. Hai endpoint tổng hợp đồng bộ ở máy chủ phụ trả HTTP 409 để tránh nhân đôi mô hình hoặc vô tình chuyển văn bản và đường dẫn riêng sang máy chủ khác. Nếu dùng hai kho dữ liệu, hàng chờ của kho thứ hai phải đợi tiến trình giữ quyền thoát.

Gửi `POST /v1/jobs` để xếp việc. Trường tùy chọn `priority` là số nguyên từ -100 đến 100, mặc định 0. Số lớn hơn chạy trước, cùng mức xử lý theo thứ tự nhận. Máy chủ trả HTTP 202 cùng `job_id`. Dùng lại cùng `client_request_id` nếu mất kết nối để lấy đúng việc cũ. Đổi mã khi muốn tạo bản mới.

```json
{"client_request_id":"bai-01-lan-1","kind":"speak","voice":"empire-nam","text":"Xin chào các bạn!","overrides":{}}
```

- Xem `GET /v1/jobs?active=true` hoặc `GET /v1/jobs/{job_id}`. Khi xong, tra bản đọc bằng `result.history_id`.
- Gửi `POST /v1/jobs/{job_id}/cancel`. Việc đang chờ bị hủy ngay. Việc đang chạy dừng ở biên câu hoặc trước khi ghép. Nếu đã qua điểm kiểm cuối, việc có thể hoàn thành.
- Gửi `POST /v1/jobs/{job_id}/pause` để tạm dừng. Khi đang xử lý, `pause_requested` chuyển thành đúng cho đến biên câu, mốc hoặc tệp kế tiếp. Dùng `/resume` cho việc `paused`, `/retry` cho việc `interrupted`. Cả hai dùng lại mã việc và cache còn hợp lệ. Việc chưa có cache phải tính lại. Việc đã xong không tự chạy lại.
- Hàng việc lưu tại `state/jobs.sqlite3`. Lược đồ v2 tự nâng từ v1. Khởi động lại giữ nguyên việc đang chờ và tạm dừng. Khi tiến trình mất khóa hoặc thoát ngang, việc mất chủ chuyển sang `interrupted`. Dùng `GET /v1/jobs?active=true&recoverable=true` để xem cả các việc có thể chạy lại.
- Khi RAM trống dưới 8 GiB, VRAM trống không đủ hoặc không đo được bằng `nvidia-smi`, việc nặng tiếp tục xếp hàng với `stage=waiting_resources` và lý do ở `wait_reason`. Mốc ước lượng VRAM là 6 GiB cho VoxCPM2, 2 GiB cho VieNeu và 1 GiB dự phòng khi đã nạp đúng mô hình.

---

## 9. Mẹo Xử Lý Nhanh Khi Cần Đổi Nhấn Nhá 1 Câu Lẻ

- Mỗi lần chạy, hệ thống đều lưu rời từng câu đã chọn và các bản dự phòng (`alt1`, `alt2`...) trong thư mục con `takes/` của job đó, kèm trang `review.html`.
- Mở `review.html` lên, bạn sẽ thấy từng câu một kèm cả bản chính lẫn bản dự phòng để nghe kiểm tra ngay câu nào thích nhấn mạnh hơn hoặc nhẹ hơn!
