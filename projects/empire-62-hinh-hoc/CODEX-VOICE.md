# Giọng thật cho video "62 công thức hình học" — hướng dẫn cho Codex (thử nhiều giọng)

**Bản nhịp nhanh sau QA ngày 20/12/2026** dùng [project.giong-1-nhanh.json](project.giong-1-nhanh.json). [Báo cáo](BAO-CAO-TIEN-DO-VOICE.md) · [Hướng dẫn xuất](PLAN.md). Bộ nhớ đệm đã có đúng 11 cảnh thay lời và 60 cảnh dùng lại bản thu cũ. [Lưu các đoạn giọng](file:///D:/AI/VoiceStudio/outputs/empire-62-hinh-hoc-20261220/nhip-nhanh/chinh-qa/quoc-huy-pro/manifest.json). Các bước bên dưới mô tả phiên bản thử giọng ban đầu.


**Đã chọn giọng 1, Quốc Huy Pro, ngày 20/12/2026.** Giữ tốc độ của mẫu số 1. Cả ba lần V-ACT trong lời phải đọc “vi ây xi ti”. Khi thay đổi lời, tạo lại biến thể bằng lệnh dưới đây sau bước xuất kịch bản.

```powershell
.venv\Scripts\python projects/empire-62-hinh-hoc/tools/voice_kit.py variant 1 --voice "studio:Quốc Huy Pro" --style studio --rate "+8%" --lexicon phat-am-1.json
```

[Báo cáo và bản nghe](BAO-CAO-TIEN-DO-VOICE.md) · [Bản giọng đã chọn từng câu](file:///D:/AI/VoiceStudio/outputs/empire-62-hinh-hoc-20261220/quoc-huy-pro/review.html). Tệp MP4 gốc giữ giọng Edge tạm. Tạo lại giọng từ đầu có thể chọn lượt đọc khác. Kiểm kỹ chu vi hình tròn ở p12 và ba lần V-ACT.

## Quy trình thử giọng
Mỗi giọng có file project và MP4 riêng nên không đè lên nhau. Tên giọng dưới đây là chỗ trống: `<GIONG_1>`, `<GIONG_2>`, `<GIONG_3>`.

## Kịch bản
- Đọc / nghe thử: `VOICE-SCRIPT.md` (71 cảnh theo chặng) hoặc `voice-script.txt` (chữ thuần, dán vào Voice Studio để nghe màu giọng).
- Nguồn sự thật là `tools/gen_scenes.py`. Sửa lời ở đó → `python projects/empire-62-hinh-hoc/tools/gen_scenes.py`
  → `python projects/empire-62-hinh-hoc/tools/voice_kit.py script` để xuất lại hai file trên. Không sửa tay `project.json`.
- Hình chạy theo mốc từ của giọng (`VG.timeOf`), nên giọng nào thì hình tự khớp giọng đó.

## Bước 1 — mẫu 45 giây cho mỗi giọng (7 cảnh: hook, twist, m1, p01, m4, p36, cta)
```
.venv\Scripts\python projects/empire-62-hinh-hoc/tools/voice_kit.py variant 1 --voice studio:<GIONG_1> --sample
.venv\Scripts\python projects/empire-62-hinh-hoc/tools/voice_kit.py variant 2 --voice studio:<GIONG_2> --sample
.venv\Scripts\python projects/empire-62-hinh-hoc/tools/voice_kit.py variant 3 --voice studio:<GIONG_3> --sample
.venv\Scripts\python -m vidgen build projects/empire-62-hinh-hoc/project.giong-1-mau.json
.venv\Scripts\python -m vidgen build projects/empire-62-hinh-hoc/project.giong-2-mau.json
.venv\Scripts\python -m vidgen build projects/empire-62-hinh-hoc/project.giong-3-mau.json
```
Ra `output/empire-62-hinh-hoc-giong-{1,2,3}-mau.mp4`. Gửi 3 file cho người dùng chọn.

Tùy chọn của `variant`:
- `--voice provider:tên`: `studio:...` (ViVoice), `edge:vi-VN-NamMinhNeural`, `gemini:Charon`…
- `--rate` mặc định `+15%` (với studio là tempo giữ cao độ), `--style` mặc định `tiktok-viral` (`edu-clear` nếu muốn chậm rõ).
- `--per-scene`: đọc từng cảnh thay vì liền mạch. Chỉ dùng khi provider hay lỗi giữa chừng (Edge).

## Bước 2 — bản full cho giọng được chọn (ví dụ giọng 2)
```
.venv\Scripts\python projects/empire-62-hinh-hoc/tools/voice_kit.py variant 2 --voice studio:<GIONG_2>
.venv\Scripts\python -m vidgen build projects/empire-62-hinh-hoc/project.giong-2.json
.venv\Scripts\python tools/mp4_sheet.py output/empire-62-hinh-hoc-giong-2.mp4
```
Ra `output/empire-62-hinh-hoc-giong-2.mp4` + `.srt`. Dựng hình mất khoảng 10 phút. Câu đã đọc ở bước 1 được dùng lại từ cache.

## Kiểm sau mỗi lần build
1. `work/empire-62-hinh-hoc-giong-N[-mau]/build.json`: `scenes[].tts.provider` phải đúng provider đã chọn ở **mọi** cảnh
   (vidgen âm thầm quay về Edge nếu studio lỗi).
2. Nghe các chỗ ở mục Phát âm. Đọc sai thì sửa cách viết trong `gen_scenes.py` (không sửa file variant), chạy lại từ đầu.
3. Giọng phát hành phải có `rights_confirmed` (AGENTS.md mục Voice). `ngoc-huyen-*`, `vbee-*`, `vieneu-*`, `hf-*` chưa có quyền → chỉ để thử, ghi rõ là bản nháp.

## Cấm
- Không cắt, kéo giãn (time-stretch) hay ghép giọng mới lên bất kỳ MP4 nào có sẵn (`empire-62-hinh-hoc.mp4`, `.edge-tam.mp4`…).
  Các file đó chỉ để duyệt hình, **không phải** khung thời gian. MP4 cuối chỉ được tạo bằng `vidgen build`.
- Không dùng `scenes[].target_duration`. Trang công thức đã được giữ lâu bằng `min_duration`.

## Phát âm (đã viết sẵn theo cách đọc trong lời)
vi ây xi ti (V-ACT, đọc từng chữ cái) · hai ca chín (2K9) · Xim-xơn (Simpson) · Ác-si-mét · Hê-rông · Pi-ta-go · Vi-vi-a-ni · xi-clô-ít · an-pha · rô (ρ).
Chữ cái đơn trong công thức (a b sin C, B nhân h, O x…) đọc kiểu Việt quen thuộc. Mẫu 45 giây đã có V-ACT, hai ca chín, Hê-rông, Xim-xơn.
