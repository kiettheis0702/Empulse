# Phân tích clone giọng cô Mai (Tiếng Anh 9, khoá XPS 2K12)

Ngày: 18/11/2026 · Nguồn yêu cầu: Google Sheet `11oTGEr5bvGnM-xEPSze_fbpypt3G6nJ_2LIhkimGdfM` (tab "Lớp 9", "Lớp 10") · Bỏ qua phần quyền/đồng ý theo yêu cầu (ghi chú cũ: người dùng đã xác nhận giảng viên đồng ý).

## 1. Kết luận ngắn

- **Clone ngắn đã dùng được để thử ngay.** Hồ sơ `co-mai-thu` chỉ tạo từ 3 đoạn 30 s của một buổi học. Đo trên giọng thật giữ riêng (buổi Unit 2), độ giống giọng của clone (ECAPA 0,644 theo cửa sổ 4 s; 0,817 cả đoạn) **nằm trong khoảng dao động của chính giọng cô giữa các buổi** (0,611–0,771 và 0,820–0,947). Giọng người khác chỉ đạt 0,26–0,37. Cao độ khớp (335 Hz so với 322–349 Hz). Whisper nghe đúng 7/8 câu.
- **Chưa ai nghe bằng tai.** Lần trước (03/11) giọng bị loại vì phát âm tiếng Việt "lơ lớ", nhưng lần đó là giọng OpenAI thiết kế từ mô tả, không phải clone. Lần này clone từ giọng thật nên rủi ro khác hẳn, nhưng vẫn phải nghe để kết luận. Trang nghe: `D:\AI\VoiceStudio\outputs\co-mai-clone-ngan-thu\index.html`.
- **Chưa cần hướng dài.** Chỉ chuyển sang hướng dài khi nghe thấy clone ngắn thiếu một điều cụ thể (mục 5), **và** lượt test Adam chứng minh LoRA hơn clone ngắn. Nếu làm hướng dài, giọng cô Mai có đủ dữ liệu (khoảng 60 giờ bài giảng sạch), nhưng có một khó khăn riêng: lời giảng tự do xen tiếng Anh làm Whisper chép sai (mục 4.3).

## 2. Nguồn đã kiểm

| Nguồn | Nội dung | Ghi chú |
|---|---|---|
| Google Sheet (link trên) | Lịch dạy XPS 2K12: Ngữ pháp (20 chủ đề), Ôn kiểm tra, Từ vựng (Unit 1–10), Ôn tập ngữ pháp; các cột HANDOUT, VIDEO, ĐÁP ÁN là link | Link dạng rich-text nên bản xuất CSV/XLSX không giữ. Repo đã trích 22 link Drive trước đó: `research/english9-2026-11-03/voice-references/sheet-video-links.json` (cột E, L, R) |
| LMS Empire (khoá 2K12) | 64 buổi, mỗi buổi 56–67 phút, AAC 48 kHz stereo, không nhạc nền, có xen tiếng Anh | Danh mục: `research/english9-2026-11-03/voice-references/video-inventory.json`. Đọc qua client đã xác thực của dự án `link-empire-sheet` |
| Mẫu đã cắt (03/11) | 8 đoạn 30 s từ Unit 1 (7/9), Unit 2 (14/9), Unit 3 (18/9), các mốc 02:00, 10:00, 20:00 | 1 đoạn 48 kHz gốc, 7 đoạn đã hạ xuống 16 kHz; đoạn `unit3-0600` rỗng |

## 3. Đặc điểm giọng (đo trên 8 đoạn thật)

| Chỉ số | Kết quả | Ý nghĩa |
|---|---|---|
| Độ sạch | SNR 29–35 dB, không nhạc nền, một đoạn chạm đỉnh 0,985 (sát vỡ tiếng) | Đủ sạch cho cả hai hướng; cần loại các đoạn chạm đỉnh |
| Giới tính / cao độ | Nữ, f0 trung vị 312–349 Hz, dao động 55–78 Hz | Giọng cao, nhiều lên xuống, biểu cảm mạnh |
| Tốc độ | 3,8–5,2 từ/giây khi có tiếng | Nhanh, kiểu giảng bài nói chuyện |
| Phong cách | Giọng Bắc; nhiều từ đệm "được chưa", "nhá", "đúng không", "ạ"; tự xưng "chị Mai" | Lời tự do, không đọc kịch bản |
| Đồng nhất người nói | ECAPA giữa các buổi 0,74–0,92 | Đúng một người. Trong một đoạn có lúc cô hát ("ông trả húi"), ECAPA cửa sổ tụt còn 0,555; một đoạn khác tụt còn 0,672 |
| Tiếng Anh xen kẽ | Ở các đoạn đã đo, chủ yếu là từ lẻ: collect, pet, comment, Facebook, Zalo | Đoạn đọc bài tập tiếng Anh dài chưa nằm trong mẫu đã đo |
| Whisper | Lời tiếng Việt chép tốt; từ tiếng Anh cô đọc bị chép theo âm Việt: "old … young" thành "Âu … Dăng". Ép tiếng Việt hay để tự nhận ra kết quả giống hệt nhau | Quan trọng cho hướng dài (mục 4.3) |

## 4. Hai hướng cho giọng này

### 4.1. Clone ngắn: đã thử

- **Cách tạo:** `vs enroll` từ 3 đoạn Unit 1 (một đoạn 48 kHz, hai đoạn 16 kHz). Kết quả: mẫu mồi 7,3 s, tham chiếu 17,4 s, bộ mẫu 3 sắc thái (bilingual, calm, energetic; chưa có question).
- **Câu thử** (`D:\AI\VoiceStudio\temp\co-mai\test_script.txt`): một câu thuần Việt, một câu song ngữ "I don't know what to do next", một câu kiểu giảng bài có "old/young".

| Đo | Kết quả |
|---|---|
| Whisper nghe đúng chữ | 7/8 câu; câu "old/young" bị nghe thành "O/U". Whisper cũng nghe sai các từ này khi chính cô đọc ("Âu/Dăng"), nên chưa kết luận được là đọc sai |
| CER trung bình | 0,012 |
| ECAPA so với giọng thật giữ riêng (Unit 2), cửa sổ 4 s | Clone 0,644 (thấp nhất 0,523) · Thật Unit 1: 0,674–0,771 · Thật Unit 3: 0,611 · Giọng khác: 0,26–0,34 |
| ECAPA cả đoạn | Clone 0,817 · Thật: 0,820–0,947 · Giọng khác: 0,30–0,37 |
| Cao độ trung vị | Clone 335 Hz · Thật 322–349 Hz |
| Cờ "cần nghe lại" | 4/8 câu. Ba câu ngắn (0,9–2,6 s) có ECAPA 0,48–0,54, tức lỗi đã biết: ECAPA chấm thấp với câu rất ngắn. Câu còn lại là câu "old/young". Cần tai người kiểm |

**Có thể làm tốt hơn mà không cần train:** tạo lại hồ sơ từ **file gốc 48 kHz**, mỗi buổi chọn vài đoạn, tổng 45 s–2 phút, gồm đủ kiểu: giảng chậm, hào hứng, câu hỏi, và đoạn đọc tiếng Anh. Khi đó bộ mẫu có đủ 4 sắc thái và có mẫu đọc tiếng Anh của chính cô.

```powershell
# Bổ sung nguồn cho hồ sơ đang có (tự sao lưu backup_prev/)
.\voice_studio\vs.ps1 upgrade-voice co-mai-thu "D:\AI\VoiceStudio\sources\co-mai\unit4_b1.m4a" "D:\AI\VoiceStudio\sources\co-mai\unit6_b1.m4a" --separate never
```

### 4.2. Hướng dài (LoRA): khi nào đáng làm

Chỉ làm khi nghe thấy clone ngắn thiếu một trong các điểm sau:
1. Đọc đoạn dài (trên 1 phút) thì giọng trôi, không giữ được chất giọng cô.
2. Từ tiếng Anh không giống cách cô đọc.
3. Nhịp giảng bài (nhanh, nhiều lên xuống) không ra.

Và lượt test Adam (`docs/CODEX-TASK-LORA-ADAM-TEST-2026-11-18.md`) phải cho thấy LoRA hơn clone ngắn.

### 4.3. Khó khăn riêng của hướng dài với giọng này

| Vấn đề | Vì sao | Cách xử lý |
|---|---|---|
| Lời không khớp tuyệt đối | Giảng tự do, không kịch bản; lời chỉ có từ Whisper | Ưu tiên nhất: nhờ cô đọc 70 câu kịch bản (khoảng 11 phút), rồi `prepare-lora … --script`. Nếu không được: lấy từ bài giảng, giữ bộ lọc Whisper và ECAPA |
| **Từ tiếng Anh bị chép theo âm Việt** ("old" thành "Âu") | Whisper ép tiếng Việt, hoặc tự nhận nhưng vẫn ra chữ Việt | **Đã làm (19/11):** mặc định bỏ câu có từ tiếng Anh viết bằng chữ Latin (collect, comment, Facebook, Zalo, ok) và chữ cái đáp án ("thằng C"); giữ lại bằng `--keep-english-clips`. Ước tính trên lời thật của cô: bỏ khoảng 24% số câu. **Bổ sung 19/11 tối:** sau báo cáo Codex (chỉ được 11,3 phút), đo lại thì thấy bộ lọc "độ vọt âm lượng" bỏ 28,2 phút chỗ cô nhấn giọng, và bộ chặn chữ số bỏ 19 phút câu kiểu "câu số 11". Đã sửa: chỉ bỏ tiếng động thật (phổ phẳng hoặc không có cao độ), đọc số 0–20 thành chữ. Chạy lại trên 6 buổi (bỏ buổi 32 kbps) được 23,1 phút. **Còn sót:** từ bị Whisper viết thành âm Việt ("Âu", "Dăng") thì không nhận ra được từ chữ. Chỉ bản đọc kịch bản mới loại hết |
| Đoạn hát, cười, học sinh nói | Có thật trong mẫu (ECAPA cửa sổ tụt còn 0,555) | Lọc ECAPA với mẫu neo `co-mai-thu` (ngưỡng ≥ 0,65), bỏ 2 phút đầu mỗi buổi |
| Phong cách nói chuyện | LoRA sẽ học luôn nhịp giảng bài và từ đệm | Tốt nếu muốn đúng "giọng giảng bài"; nếu muốn giọng đọc kịch bản TikTok thì nên dùng bản cô đọc kịch bản |
| Mẫu 16 kHz | 7/8 mẫu cũ đã bị hạ xuống 16 kHz | Không ảnh hưởng tới VoxCPM (model mã hoá ở 16 kHz). Vẫn nên lấy file gốc 48 kHz để làm mẫu mồi |

Lệnh khi đã có file bài giảng (bộ lọc tiếng Anh tự bật):

```powershell
.\voice_studio\vs.ps1 collect-lora "D:\AI\VoiceStudio\sources\co-mai" --name co-mai-lora `
  --anchor-voice co-mai-thu --min-speaker-sim 0.65 --slice-start 120 --slice-duration 600 `
  --separate never --target-minutes 25
```

Lấy 4–6 buổi khác nhau (khác Unit, khác ngày) để giọng đa dạng. Sau đó train trên Colab theo cùng quy trình với Adam.

## 5. Việc tiếp theo

| # | Việc | Ai làm |
|---|---|---|
| 1 | Nghe `D:\AI\VoiceStudio\outputs\co-mai-clone-ngan-thu\index.html`: giọng có đúng cô không, tiếng Việt có tự nhiên không, "old/young" đọc ra sao | Anh |
| 2 | Đưa file gốc (âm thanh 48 kHz hoặc video) của 4–6 buổi vào `D:\AI\VoiceStudio\sources\co-mai\`. Nếu được, thêm 1–2 buổi có đoạn đọc bài tiếng Anh | Anh |
| 3 | Làm lại hồ sơ clone ngắn từ file gốc (đủ 4 sắc thái, có mẫu đọc tiếng Anh) và đo lại như mục 4.1 | Claude |
| 4 | Nếu sau bước 3 nghe vẫn thiếu một điểm ở mục 4.2: thêm bộ lọc câu có tiếng Anh, đóng gói 20–30 phút, giao Codex train trên Colab | Claude rồi Codex |
| 5 | (Tốt nhất cho hướng dài) Nhờ cô đọc 70 câu `voice_studio/assets/golden_lora_script_120.txt` | Anh liên hệ cô |

## 6. File liên quan

- Số đo chi tiết: `D:\AI\VoiceStudio\temp\co-mai\analysis.json` (8 đoạn: SNR, cao độ, tốc độ, bản Whisper ép tiếng Việt và tự nhận, ma trận ECAPA)
- Lượt sinh thử: `D:\AI\VoiceStudio\temp\co-mai\speak\` (`manifest.json`, `review.html`, `voice_48k.wav`)
- Hồ sơ giọng: `D:\AI\VoiceStudio\voices\co-mai-thu\`
- Phân tích cũ (03/11): `research/english9-2026-11-03/voice-references/ASSESSMENT.md`, `reanalysis/PHAN-TICH-LAI.md`
