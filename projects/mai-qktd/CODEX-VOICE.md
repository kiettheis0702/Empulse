# Codex: tạo giọng đọc cho video `mai-qktd` (Thì quá khứ tiếp diễn)

Việc của bạn chỉ là **giọng đọc**. Hình 17 cảnh đã dựng xong (style "Vở ghi chú", sinh từ `projects/mai-qktd/make_scenes.py`) và tự canh theo mốc từng chữ của giọng. Không sửa hình (`custom/*.html`, `make_scenes.py`). Chỉ chạy trên `project.json`; `draft.json` là bản nháp giọng Edge tạm của Claude, không dùng. Đọc `AGENTS.md`, mục Voice, trước khi làm.

## Đầu vào
- Lời đọc chuẩn: `projects/mai-qktd/project.json` → `scenes[].narration` (17 cảnh, khoảng 3.060 ký tự). Bản dễ đọc kèm danh sách câu rủi ro: `projects/mai-qktd/VOICE-SCRIPT.md`.
- Giọng: `studio` / `ngoc-huyen-2-0` / `voxcpm2` / preset `tiktok-viral` / `rate +15%` (tempo 1.15, WSOLA). Đã khai báo trong `project.json`, không đổi.
- Quy ước trong lời đọc: `<en>…</en>` là câu tiếng Anh; `tu bi`, `nót`, `đuôi inh`, `inh`, `mếch` là phiên âm Việt có chủ ý (phụ đề tự đổi lại thành to be, not, -ing, make). Không thay chúng bằng `<en>to be</en>`.

## Các bước
1. Kiểm RAM trống ≥ 8 GB trước khi chạy GPU. Kiểm kế hoạch, lệnh này không gọi mạng:
   `.venv\Scripts\python -m vidgen plan projects/mai-qktd/project.json`
2. Tạo giọng (đọc liền cả kịch bản rồi cắt theo cảnh, cache tại `work/_tts-cache`):
   `.venv\Scripts\python -m vidgen compose projects/mai-qktd/project.json`
   - Log bước `[1/6]` phải ghi `studio: ngoc-huyen-2-0`. **Nếu thấy cảnh báo "giọng studio lỗi … dùng giọng Edge"**, nghĩa là vidgen đã tự chuyển sang Edge. Khi đó dừng lại, sửa lỗi ViVoice rồi chạy lại. Không giao bản Edge.
3. Dựng bản nghe thử nhanh:
   `.venv\Scripts\python -m vidgen build projects/mai-qktd/project.json --preview`
   - Kiểm `work/mai-qktd/build.json`: mọi `scenes[].tts.provider` phải là `studio`, thời lượng từng cảnh hợp lý (không cảnh nào > 25 s).
4. Kiểm phát âm tiếng Việt: đọc `manifest.json` và `review.html` của ViVoice trong `work/_tts-cache/*.studio/` (`syllable_errors`, `timbre_similarity >= 0.55`, `qa_notes`, `tempo_used <= 1.28`).
5. **Kiểm riêng phần tiếng Anh.** Whisper chế độ tiếng Việt chấm quá dễ với tiếng Anh, Video 2 đã lọt lỗi "were" theo cách này.
   - Lấy mốc từ trong `window.__TIMING.words` của `work/mai-qktd/scenes/<id>.html` (mốc tính trong cảnh), cộng `start` của cảnh trong `build.json`, rồi cắt đoạn tương ứng từ `work/mai-qktd/audio/voice.wav`.
   - Chép lại từng đoạn `<en>` bằng `whisper-large-v3-turbo` với `language="en"` và so với chữ trong kịch bản.
   - Bắt buộc kiểm: err-1 `She reading a book`, err-2 `They was playing football`, err-3 `making`, form-q `Yes, she was. No, she wasn't.`, use-1 và signs-1 `eight p.m.`. Cách sửa từng câu có trong bảng cuối `VOICE-SCRIPT.md`.
6. Câu sai: sửa chữ trong `project.json`, **và cả** `VOICE-SCRIPT.md`, rồi chạy lại bước 2–5. Xem log để biết câu nào được tạo lại và câu nào lấy từ cache. Nếu phải đổi chữ hiện trên màn hình (ví dụ `making` thành `making a cake`), ghi rõ trong báo cáo để Claude sửa hình.

## Không làm
- Không sửa `custom/*.html` hay `make_scenes.py`, không đổi giọng, preset hay tempo.
- Chỉ chạy `vidgen build` bản đầy đủ (không `--preview`) khi bước 4–5 đã đạt hết; sau đó chạy `.venv\Scripts\python projects/mai-qktd/subs_srt.py projects/mai-qktd/project.json` để xuất `.srt` khớp phụ đề trên hình.
- Không dùng `vs.ps1 dub` cho video này. Hình sẽ được canh theo giọng, không phải giọng canh theo hình.
- **Không kéo giãn, cắt ghép hay căn giọng theo mốc của bất kỳ video có sẵn nào** (kể cả `output/mai-qktd-draft.mp4` giọng Edge), không ghép giọng vào video nháp. Lần trước làm vậy: giọng bị giãn 2 lần (1.15× rồi 0.77–1.25× từng đoạn), nhịp lệch, nghe tệ. Video cuối chỉ được tạo bằng `vidgen build projects/mai-qktd/project.json`.
- Không viết như đã tự nghe nếu không có công cụ nghe. Lỗi phát âm phải chỉ rõ đoạn và từ.

## Bàn giao: tạo `projects/mai-qktd/VOICE-REPORT.md`
- Giọng thực tế lấy từ `build.json` (provider, voice, model, alignment), tổng thời lượng, thời lượng từng cảnh.
- Kết quả kiểm tiếng Việt (bước 4) và bảng kiểm tiếng Anh (bước 5): câu, Whisper nghe được, đạt/không.
- Những câu đã sửa (cũ → mới) và chỗ cần Claude sửa chữ trên hình.
- Đường dẫn `review.html`, `output/mai-qktd.preview.mp4` và (nếu đã dựng) `output/mai-qktd.mp4`.
- Cảnh báo quyền dùng giọng: `ngoc-huyen-*` là giọng demo Vbee, chưa có `rights_confirmed` (xem AGENTS.md). Ghi lại để người dùng quyết định trước khi đăng.
