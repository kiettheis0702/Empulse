# Tự Động Edit Video Thô (`vidgen edit`) & Giải Phẫu Video Mẫu (`vidgen dissect`)

Hai công cụ chạy **100% cục bộ bằng Python + FFmpeg** (không cần mở CapCut, không tốn phí API) theo xu hướng Claude Video Skills trên TikTok 2026.

---

## 1. Tự động Edit Video Thô kiểu TikTok (`vidgen edit`)

Dùng khi người dùng đã có sẵn file quay thô (quay điện thoại talking-head, quay màn hình demo, trích đoạn podcast, hoặc clip AI thô từ Higgsfield/Kling/Seedance) và muốn cắt gọn, đóng khung dọc 9:16, thêm phụ đề động và chuẩn hóa âm thanh.

### Lệnh cơ bản
```powershell
# Tự cắt khoảng lặng > 0.45s, tự zoom nhẹ 1.10x che vết cắt jump-cut, đóng khung 9:16 và chuẩn hóa -16 LUFS:
.venv\Scripts\python -m vidgen edit input/raw-talk.mp4

# Kèm phụ đề động nhảy chữ trong vùng an toàn TikTok (từ file .srt hoặc lời thoại .txt):
.venv\Scripts\python -m vidgen edit input/raw-talk.mp4 --script input/loi-thoai.txt --caption-style tiktok-pop --music auto --mood tech
```

### Quy trình 2 bước có kiểm duyệt (Ghost Editor / Cut-List Workflow)
Khi cần kiểm soát kỹ từng vết cắt hoặc chèn B-roll đè lên các đoạn đang nói:

1. **Bước 1 — Xuất bảng kế hoạch cắt (`--plan-only`)**:
   ```powershell
   .venv\Scripts\python -m vidgen edit input/raw-talk.mp4 --plan-only
   ```
   Sinh ra file `work/edit-raw-talk/edit-plan.json`:
   ```json
   {
     "original_duration": 42.5,
     "edited_duration": 31.2,
     "saved_pct": 26.6,
     "aspect": "9:16",
     "reframe": "cover",
     "segments": [
       { "index": 1, "start": 0.4, "end": 4.2, "zoom": 1.0, "broll": null, "note": "Hook" },
       { "index": 2, "start": 5.1, "end": 9.8, "zoom": 1.1, "broll": "media/demo-screen.mp4", "note": "Chèn B-roll giữ tiếng nói" }
     ]
   }
   ```
2. **Bước 2 — Sửa JSON (bỏ đoạn nói vấp, gán `"broll"` cho đoạn cần minh họa) rồi xuất MP4**:
   ```powershell
   .venv\Scripts\python -m vidgen edit input/raw-talk.mp4 --from-plan work/edit-raw-talk/edit-plan.json --srt input/sub.srt --caption-style hormozi
   ```

### 5 Phong cách Phụ đề Động (`--caption-style`)
Tất cả đều dùng font cục bộ `Be Vietnam Pro` và căn lề an toàn TikTok (`MarginV=360`, `MarginR=140` ở khung `1080x1920` để không chạm nút tim/share hay caption kênh):
- `tiktok-pop` *(mặc định)*: chữ trắng viền đen sắc nét, hiệu ứng nảy nhẹ đầu câu + tô vàng từng từ đang đọc.
- `karaoke`: lấp màu mượt dần theo thời gian phát âm từng từ (`\kf`).
- `dan-koe`: tối giản tương phản cao, chữ trắng kem kết hợp nhấn màu từ cuối cụm.
- `hormozi`: chữ in hoa cỡ lớn `80px`, viền dày, chia cụm ngắn 2–3 từ nhịp nhanh, tô vàng rực từ khóa dài/cuối câu.
- `box-pill`: nền hộp tối bo gọn dễ đọc trên mọi footage sáng/nhiễu.

### Chế độ Đóng khung (`--reframe`)
- `cover` *(mặc định)*: phóng đầy khung dọc `1080x1920`, kết hợp `--punch-in` luân phiên `1.0x ↔ 1.10x`.
- `blur`: giữ trọn khung ngang `16:9` ở giữa màn hình dọc trên nền video gốc làm mờ tối kiểu bản tin/clip podcast.
- `keep`: giữ nguyên kích thước gốc của video nguồn.

---

## 2. Giải phẫu Nhịp dựng Video Mẫu (`vidgen dissect`)

Dùng khi người dùng đưa một file video TikTok/Shorts tham khảo và nói *"làm theo nhịp dựng của video này"*, *"phân tích xem vì sao clip này cuốn"*, hoặc *"tạo Beat Sheet từ video mẫu"*.

```powershell
.venv\Scripts\python -m vidgen dissect output/reference.mp4
```

Kết quả xuất vào `work/dissect-<slug>/`:
1. **`beat-sheet.jpg`**: Bảng contact sheet ghép ảnh từng beat kèm nhãn thời gian (`#1 0.0-2.4s`, `#2 2.4-5.1s`...) để người dùng hoặc AI mở bằng công cụ xem ảnh (`read_file`) kiểm tra trực quan bố cục chữ, góc máy và chuyển động.
2. **`EDIT-ANATOMY.md`**:
   - Thông số kỹ thuật: độ phân giải, FPS, độ lớn âm thanh (`mean_db`, `peak_db`), tỷ lệ khoảng lặng (`silence_ratio`).
   - Phân loại nhịp dựng: `fast-cut` (≥ 22 cuts/phút), `scene-cut`, hoặc `continuous-motion` (chuyển động camera liền mạch kiểu Empire/Vox).
   - **Signature Moves** rút gọn + bảng Beat Sheet chi tiết + **khung `project.json` gợi ý** khớp sẵn thời lượng từng nhịp và màu chủ đạo trích từ video.
3. **`beat-sheet.json`**: Dữ liệu máy đọc phục vụ script tự động hóa.

### Giải phẫu sâu khi video mẫu là motion graphic (không chỉ cắt cảnh)
`scdet` chỉ bắt được cắt cứng. Video motion liền mạch (logo sting, UI launch, showreel) thường ra rất ít beat, nên cần trích frame dày ở từng đoạn rồi tự đọc ảnh:
```powershell
ffmpeg -ss <bắt đầu> -t <độ dài> -i <video> -vf "fps=3,scale=480:-1,tile=3x4" -frames:v 1 work/dissect-<slug>/dense/<đoạn>.jpg
```
Với mỗi đoạn, ghi vào `EDIT-ANATOMY.md` một bảng edit log: `start–end | lớp (nền / chữ / hình / UI) | thứ nhìn thấy (màu hex ước lượng, font, cỡ so với khung) | cách VÀO (kiểu, hướng, thời lượng, easing, blur, scale %) | khi GIỮ (trôi, camera, 3D) | cách RA / chuyển cảnh | SFX`. Cột cuối ghép mỗi hiệu ứng với helper có sẵn (`F.fx.drawPath`, `F.type.drop/scramble/drum/flipstack/mark`, `F.world3D`, `F.ui.*`), hoặc ghi `NEW: <thứ cần xây>`. Không bịa số; giá trị ước lượng thì ghi `(est.)`.

> **Nguyên tắc bản quyền**: Chỉ trích xuất **ngữ pháp dựng** (tốc độ cắt, nhịp độ, vị trí đặt chữ, màu cảm hứng), tuyệt đối dùng kịch bản mới, giọng đọc mới và hình ảnh/âm thanh hợp lệ của dự án.
