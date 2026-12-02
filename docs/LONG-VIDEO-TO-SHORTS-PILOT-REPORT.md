# Báo Cáo Kiểm Chứng Pilot: Video Dài → Shorts Trong Edit Studio & Studio Hub

- **Ngày thực hiện**: 18/11/2026
- **Tài liệu đặc tả đối chiếu**: `docs/CODEX-TASK-long-video-to-shorts.md`
- **Phiên Pilot lưu trên ổ đĩa**: `work/shorts/pilot-do-thi-vat-ly-10/` (`work/shorts-pilot/pilot_metrics.json`)
- **Chi phí API trả phí phát sinh**: **`0đ`** (100% xử lý cục bộ bằng `Whisper-large-v3-turbo` GPU, `u2netp.onnx` và `FFmpeg h264_nvenc`, đã kiểm thử khóa toàn bộ biến môi trường API & socket mạng ngoài).

---

## 1. Tư Liệu Bài Giảng Pilot & Điều Kiện Kiểm Thử

- **File nguồn**: `work/shorts-pilot/bai-giang-doc-do-thi-chuyen-dong-13p.mp4`
- **Thông số kỹ thuật**: `1280×720` (`16:9`), `25 fps`, H.264 + AAC Stereo `48.000 Hz`, tổng thời lượng **`767.54 giây` (`12.79 phút`)**, gồm **18 phân đoạn lớp học thực tế** (mở đầu điểm danh/kiểm mic, lý thuyết hệ trục, lỗi sai đọc trục, đoạn giảng lặp ý retake để thử khử trùng, chứng minh công thức dài, bài toán 2 xe gặp nhau có đổi góc đứng giữa đoạn, đối chiếu 2 hình A–B trên bảng, mẹo mở đầu bằng câu phụ thuộc *"Còn cái thứ hai thì sao?"*, chữa câu hỏi học sinh và dặn dò cuối buổi).
- **Quyền sử dụng**: Tạo mới nội bộ trên máy bằng hồ sơ giọng giảng bài `empire-nam` (`48 kHz`), sạch bản quyền 100%, không lấy kèm bất kỳ file `.srt` hay `.words.json` dựng sẵn nào để kiểm chứng năng lực nghe bóc thực tế của `Whisper-large-v3-turbo` GPU.

---

## 2. Đo Lường Chỉ Mục 1 Lần & So Sánh Thời Gian Chọn Đoạn (Thủ Công vs Studio Hub)

### 2.1. Hiệu năng lập chỉ mục & tái sử dụng cache trên máy trạm
| Hạng mục đo thực tế trên bài giảng `12.79 phút` (`767.54s`) | Kết quả đo | Ghi chú kỹ thuật |
|---|---|---|
| Bóc lời từng chữ lần đầu (`Whisper-large-v3-turbo` GPU Offline + phân câu + chấm ứng viên) | **`137.43 giây`** (`2p 17s`) | Nhanh gấp **`5.6×`** thời lượng phát thực tế; tách **`100` câu** và **`2.312` từ** có mốc mili-giây lưu vào `transcript_index.json`. |
| Tìm & xếp hạng lại theo chủ đề mới trên transcript đã cache (`"lỗi học sinh thường mắc khi đọc đồ thị"`) | **`119.0 ms`** (`0.12s`) | `transcript_reused_from_cache = true`, **0 lần** gọi lại Whisper; đẩy đúng đoạn bẫy đọc trục `01:27.7 → 02:21.1` lên **Hạng #1**. |
| Soát chính tả từ chuyên ngành (`sub --script` / `apply_script_correction` cho 3 clip) | **`< 80 ms`** | Khớp thẳng văn bản chuẩn lên mốc từng từ đã lưu mà không chạy lại ASR. |
| Kết xuất Full HD `1080×1920` (màu LUT + phụ đề động + 73 SFX `-15 LUFS` + `.srt` + `.safezone.jpg`) | **`17.8s – 29.3s / clip`** | Độc lập từng clip theo `(slug, clip_id, revision_id)`; khóa cứng `spec_version` ngay lúc bấm xuất. |

### 2.2. Đối chiếu thời gian làm việc: Thủ công vs Qua Studio Hub (`Video dài → Shorts`)
| Bước công việc để ra 3 video Shorts dọc hoàn chỉnh từ bài giảng `12.8 phút` | Làm thủ công (VLC / CapCut / CLI rời) | Làm qua Studio Hub (`#edit-shorts`) |
|---|---|---|
| 1. Nghe rà nội dung bài giảng dài, ghi chép các đoạn tiềm năng | ~9–11 phút (nghe lướt `1.25×–1.5×` + tua đi tua lại) | **`2p 17s` máy tự chạy nền** (`0s` công ngồi canh; lần tìm chủ đề thứ 2 trở đi chỉ mất **`0.12s`**) |
| 2. Dò ranh giới đầu/cuối câu để không cắt cụt mệnh đề điều kiện *"nếu / chỉ khi"* | ~5–6 phút | **~45 giây** (xem ngay ô *Ngữ cảnh Trước/Sau*, bấm 1 nút lùi/nới câu hoặc gán mốc từ transcript) |
| 3. Căn lại khung dọc `9:16` cho bảng/đồ thị & xử lý chỗ người nói đổi vị trí | ~6–8 phút (cắt tay từng mảnh, căn lại vị trí chữ tránh đè mặt/bảng) | **~45 giây** (chọn `keep_board_blur` / `split_board` / `angle_split_sec`, bấm xem trước dải 3 khung nháp 9:16 trong `<1s`) |
| 4. Bóc phụ đề, sửa từ đồng âm Vật lý & xuất 3 file MP4 + `.srt` + nháp NLE | ~6–8 phút | **`~68 giây` máy render 3 clip Full HD** + tải trực tiếp `.srt` / `.fcpxml` / CapCut |
| **Tổng thời gian toàn quy trình** | **~26–33 phút** (toàn bộ là thao tác tay) | **~4.8 phút tổng cộng** (trong đó **thao tác tay của người dựng chỉ ~1.5 phút**) |

---

## 3. Đánh Giá Thực Tế Danh Sách Ứng Viên Tự Động Đề Xuất

Khi nạp bài giảng `12.79 phút` ở chế độ mặc định (`30–60s`, tối đa `5` đoạn, không nhập từ khóa mớm trước), hệ thống đề xuất 5 ứng viên:

| Mã | Mốc nguồn | Độ dài | Vai trò nhận diện | Điểm | Đánh giá chất lượng thực tế |
|---|---|---|---|---|---|
| `clip-01` | `01:27.7 → 02:21.1` | `53.4s` | Lỗi hay gặp / Hiểu lầm | `90.34` | **Rất tốt (Trúng Case 1)**: Bắt đúng câu mở *"Sai lầm kinh điển nhất mà học sinh thường mắc..."*, giữ trọn điều kiện *"Chỉ khi đường đồ thị cắt xuống dưới trục hoành..."* và tự gắn cảnh báo cần giữ bảng (`keep_board_blur`). *Điểm cần gọt nhẹ*: cuối đoạn dính ~11s câu mở của chương lặp lại `ch04` do khoảng nghỉ chuyển ý ngắn — gọt mốc Ra về `02:09.3` (`41.2s`) trên Hub trong 1 cú nhấp. |
| `clip-04` | `00:38.6 → 01:26.2` | `47.6s` | Lỗi hay gặp / Hiểu lầm | `77.03` | **Khá**: Bắt được mẹo khoanh tròn ký hiệu trục tung + bẫy lệch hệ số `3.6` khi quên đổi đơn vị phút/giây. Mở đầu hơi dính nửa câu chuyển ý cuối phần chào lớp (`00:38.6` thay vì `00:44.5`). |
| `clip-02` | `03:37.8 → 04:36.6` | `58.8s` | Ví dụ Câu hỏi – Đáp án | `72.28` | **Rất tốt (Trúng Case 2)**: Mở đúng câu hỏi bài toán 2 xe A & B gặp nhau lúc `2h` tại mốc `60 km` và khép trọn câu kết luận `30 km/h` vs `20 km/h`. Gọt nhẹ 1.8s đuôi sang câu dẫn chương 7 (`274.3s`). |
| `clip-03` | `05:20.9 → 06:26.7` | `65.8s` | Giải thích Bảng / Đồ thị | `71.89` | **Rất tốt (Trúng Case 3)**: Nhận diện chính xác cụm *"nhìn lên bảng đối chiếu hai hình A và hình B"*, gắn cờ cảnh báo phụ thuộc hình ảnh. Phần đuôi nới nhẹ sang câu mở chương 9 (`386.7s`) — gọt về `372.2s` (`50.1s`) là trọn vẹn 100%. |
| `clip-05` | `11:43.9 → 12:34.4` | `50.5s` | Giải thích Bảng / Đồ thị | `68.97` | **Tốt**: Bắt đúng câu hỏi thực tế của học sinh về đường thẳng đứng vuông góc trục thời gian trên đồ thị `d-t` và lời giải thích vật lý rõ gọn. |

- **Kiểm chứng chống trùng lặp (Deduplication)**: Chương `ch04` (`02:09.9 → 02:46.6`) cố tình giảng lặp lại bẫy đường `v-t` đi xuống của `ch03` — bộ lọc Jaccard từ vựng (`>= 0.48`) đã **loại bỏ hoàn toàn bản lặp**, không đẩy 2 clip trùng ý vào danh sách 5 đề xuất.
- **Kiểm chứng loại bỏ rác chào hỏi**: Phần chào lớp & kiểm mic đầu giờ (`00:00 → 00:38`) và câu dặn nộp bài/đăng ký kênh cuối giờ (`12:35 → 12:47`) đều bị loại khỏi top đề xuất.

---

## 4. Kiểm Chứng 3 Bài Toán Khung Dọc `9:16`, Phụ Đề Clip-Time & Đổi Góc Đứng

Toàn bộ 3 clip chốt xuất đều đạt độ phân giải `1080×1920`, âm thanh Stereo `48.000 Hz` (`mean_volume: -17.0 dB`, `max_volume: -0.7..-1.0 dB`), giải mã sạch `0` lỗi qua `tools/mp4_sheet.py`:

1. **Case 1 — Lỗi đọc trục `v-t` đi xuống (`clip-01`, `r3`, `88.10s → 129.30s` = `41.17s`, `keep_board_blur`)**:
   - MP4: `work/shorts/pilot-do-thi-vat-ly-10/clips/clip-01/r3/pilot-do-thi-vat-ly-10-clip-01-r3.mp4`
   - QA Safe-Zone: `work/shorts/pilot-do-thi-vat-ly-10/clips/clip-01/r3/pilot-do-thi-vat-ly-10-clip-01-r3.safezone.jpg`
   - Bảng khung giải mã: `work/shorts-pilot/qa_sheets/case1_keep_board_blur_sheet.jpg`
   - Kết quả: Toàn bộ khung ngang `16:9` (thầy giáo bên trái + đồ thị `v-t` từ `12 m/s` xuống `4 m/s` và nhánh âm `v < 0` bên phải) hiển thị sắc nét giữa khung `9:16`; `24` câu phụ đề (`0.00s → 40.16s`) nằm gọn trong vùng an toàn phía dưới bảng, không che khuất bất kỳ chi tiết đồ thị nào.

2. **Case 2 — Ví dụ 2 xe gặp nhau có đổi vị trí đứng tại `247.4s` (`clip-02`, `r3` vs `r4`, `217.60s → 274.30s` = `56.74s`)**:
   - Ảnh giải mã **TRƯỚC** khi tách góc (`r3`, 1 tọa độ `focus_x` tĩnh): `work/shorts-pilot/qa_sheets/case2_before_angle_fix_sheet.jpg` → ở nửa đầu (`0s–20s`) thấy rõ người giảng, nhưng từ mốc `30s–50s` khi người giảng chuyển sang phải khung `16:9`, khung dọc `9:16` bị **mất hoàn toàn người nói**.
   - Ảnh giải mã **SAU** khi bật `angle_split_sec = 247.4` + `focus_x: 0.19 → 0.80` (`r4`): `work/shorts-pilot/qa_sheets/case2_after_angle_fix_sheet.jpg` & `work/shorts/pilot-do-thi-vat-ly-10/clips/clip-02/r4/pilot-do-thi-vat-ly-10-clip-02-r4.safezone.jpg` → khung dọc bám chính xác người giảng ở cả nửa đầu lẫn nửa sau (`30s, 40s, 50s`), âm thanh và `24` câu phụ đề (`0.20s → 55.50s`) nối liền mạch qua điểm cắt góc.

3. **Case 3 — Đoạn bắt buộc thấy bảng đối chiếu Hình A & Hình B (`clip-03`, `r3` vs `r4`, `322.10s → 372.20s` = `50.13s`)**:
   - Ảnh giải mã khi **chỉ bám mặt người nói** (`manual_focus`, `fx = 0.19`): `work/shorts-pilot/qa_sheets/case3_naive_speaker_crop_loses_board.jpg` → mất sạch Hình B và 85% Hình A, người xem không thể hiểu câu *"nhìn lên bảng đối chiếu hai hình A và B"*.
   - Ảnh giải mã khi bật **`split_board`** (`r4`, nửa trên `1080×960` trích trọn bảng phải `board_focus_x = 0.80`, nửa dưới `1080×960` giữ mặt người nói `focus_x = 0.19`): `work/shorts-pilot/qa_sheets/case3_split_board_preserves_both.jpg` & `work/shorts/pilot-do-thi-vat-ly-10/clips/clip-03/r4/pilot-do-thi-vat-ly-10-clip-03-r4.safezone.jpg` → cả hai khung **HÌNH A (`d-t`: ĐỨNG YÊN)** và **HÌNH B (`v-t`: THẲNG ĐỀU)** hiển thị trọn vẹn phía trên; phụ đề tự động chuyển lên dải phân cách tối (`MarginV = 835`) nằm hoàn toàn trong khung xanh an toàn TikTok, không đè lên mắt người nói và không chạm chữ trên bảng.

4. **Xuất Timeline Khả Biên Sang Phần Mềm Dựng Ngoài**:
   - DaVinci / Final Cut `.fcpxml`: `work/shorts/pilot-do-thi-vat-ly-10/clips/clip-01/r3/exports/pilot-do-thi-vat-ly-10-clip-01.fcpxml`
   - Bản nháp CapCut v9: `work/shorts/pilot-do-thi-vat-ly-10/clips/clip-02/r4/exports/pilot-do-thi-vat-ly-10-clip-02-capcut/draft_content.json`
   - Premiere `.xml`: `work/shorts/pilot-do-thi-vat-ly-10/clips/clip-03/r4/exports/pilot-do-thi-vat-ly-10-clip-03.xml`

---

## 5. Điểm Phát Hiện Thực Tế & Đề Xuất Cải Tiến Giai Đoạn Tiếp Theo

1. **Tự động phát hiện mốc đổi cảnh/đổi góc máy trong clip (`auto_angle_split`)**: Hiện tại hệ thống đã lấy mẫu đa điểm `u2netp.onnx` để báo `movement_warning` khi `focus_drift >= 0.22` và cho phép nhập `angle_split_sec` + `focus_x_after`. Bước nâng cấp tiếp theo có thể kết hợp `detect_scene_cuts` để tự điền sẵn giây đổi góc gợi ý ngay khi phát hiện cú nhảy góc máy cứng.
2. **Tự động gọt khoảng lặng chuyển chương ở cuối đoạn đề xuất**: Với các bài giảng có khoảng nghỉ chuyển mục ngắn (`1.4s–1.8s`), bộ chấm điểm có thể cộng thêm điểm thưởng khi câu cuối khép bằng từ khóa kết luận (`"nhé"`, `"tóm lại"`, `"đáp án là"`) ngay trước khoảng nghỉ `>= 1.3s` để giảm thao tác gọt 1 câu thừa ở cuối đoạn.
3. **Từ điển thuật ngữ STEM mặc định cho `Whisper` ngành Toán – Lý – Hóa**: Tích hợp sẵn danh mục từ đồng âm học thuật phổ biến (`vận tốc`, `gốc tọa độ`, `trục hoành`, `độ dịch chuyển`) làm gợi ý sửa nhanh 1 chạm ngay trên thanh soát chính tả của từng clip.
