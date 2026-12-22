# Codex: tạo giọng đọc cho video `mai-tld-kurz` (Video 5 – Thì tương lai đơn, phong cách Kurzgesagt)

## Cập nhật 2026-12-20: câu mở đầu đổi theo sheet, cần tạo lại giọng
Sheet đã đổi lời cảnh `hook`, các cảnh khác giữ nguyên. Claude đã sửa `make_scenes.py` (chỉ mục hook) và làm lại hình mở đầu.
Lời mới: "Làm sao để ghi nhớ nhanh công thức và cách sử dụng thì tương lai đơn? Những dấu hiệu nào giúp em nhận biết chính xác thì này trong bài tập? Cùng chị Mai dành hai phút hệ thống lại toàn bộ kiến thức trọng tâm về thì tương lai đơn để ôn thi hiệu quả hơn nhé!"
- Câu này không có WILL/WON'T, không có tiếng Anh. Kiểm phát âm tiếng Việt như thường (bước 5).
- Hình bám các cụm: `công thức`, `cách sử dụng`, `những dấu hiệu`, `nhận biết`, `chính xác`, `trong bài tập`, `cùng chị mai`, `hai phút`, `hệ thống`, `kiến thức`, `trọng tâm`. Không đổi các cụm này.
- Chạy lại bước 3, 4, 5 và 8 (cache sẽ giữ các câu không đổi). Bản `output/mai-tld-kurz.mp4` hiện có là bản cũ, cần dựng lại. Ghi phần cập nhật vào cuối `VOICE-REPORT.md`.

### Đã làm 2026-12-20 (Claude, người dùng cho phép chạy Ngọc Huyền lần này)
- Claude đã chạy giọng và dựng bản cuối. Bản mở đầu cũ lưu ở `output/mai-tld-kurz.mo-dau-cu.mp4`.
- `voice_studio/chunker.py` sửa ngày 19/12 nên giờ tách câu sau `</en>` có dấu chấm + chữ hoa. Hệ quả:
  - "Ví dụ:" bị tách thành khối riêng với câu Anh, và ViVoice đọc thành "Vizu".
  - "Someday" bị tách vào khối tiếng Việt, đọc thành "sô mê đây".
- Cách sửa: chỉ đổi dấu câu trong `make_scenes.py` (use-1b, use-2, signs-2), chữ đọc giữ nguyên.
  - Mẫu: `<en>... tomorrow</en>, có nghĩa là ...`; `<en>Someday</en>, một ngày nào đó.`
  - Mỗi ví dụ lại thành một khối song ngữ `bilingual_ref` như bản 18/12.
- Kiểm trước bằng `ProsodicChunker().chunk_text(...)` (không cần GPU) khi đổi câu có `<en>`.

Việc của bạn là **giọng đọc**, rồi **dựng bản cuối**. Hình đã xong cả 14 cảnh. Mọi chuyển động bám mốc từng chữ của giọng (hàm `KIT.at` trong `kit.js`), nên giọng thật sẽ tự khớp hình.

Đọc mục Voice trong `AGENTS.md` trước khi làm.

**Không sửa các file hình:**
- `kit.js`
- `scenes.js`
- `custom/*.html`
- `hook.html`

## Đầu vào
- **Lời đọc chuẩn:** `projects/mai-tld-kurz/project.json`, trường `scenes[].narration`.
  - 14 cảnh, khoảng 1.970 ký tự. Bản nháp giọng Edge dài 2 phút 8 giây.
  - File này sinh từ `make_scenes.py`.
  - Bản dễ đọc, kèm bảng câu dễ đọc sai: `projects/mai-tld-kurz/VOICE-SCRIPT.md`.
- **Giọng:** `studio` / `ngoc-huyen-2-0` / `voxcpm2`, preset `tiktok-viral`, `rate +15%` (tempo 1.15, WSOLA).
  - Đã khai báo trong `project.json`. Không đổi.
  - Giống Video 2, 3 và 4.
- **Phiên âm Việt cố ý trong lời đọc.** Phụ đề trên hình tự đổi lại thành chữ viết.
  - `uiu` = WILL, `uôn` = WON'T, `nót` = NOT, `ét / e ét / e đê` = S/ES/ED, `vê` = V.
  - Không thay bằng `<en>will</en>`.
- **File không dùng:**
  - `nhap-giong-tam.json` → `output/mai-tld-kurz-nhap-giong-tam.mp4` là bản nháp đầy đủ của Claude với **giọng Edge tạm**, chỉ để người dùng duyệt hình.
  - `test10.html` và `render_test.py` là bản thử cũ.

## Các bước
1. **Kiểm trước khi chạy.**
   - RAM trống phải ≥ 8 GB trước khi chạy GPU.
   - Chạy sinh lại file từ nguồn: `.venv\Scripts\python projects/mai-tld-kurz/make_scenes.py`.
   - Kiểm kế hoạch (lệnh này không gọi mạng): `.venv\Scripts\python -m vidgen plan projects/mai-tld-kurz/project.json`.
2. **Thử 3 cách viết WILL trước khi chạy cả bài.**
   - Dùng `.\voice_studio\vs.ps1 speak` với giọng và preset như trên. Đọc câu: `Khi nào dùng uiu và khi nào dùng uôn?`.
   - Lặp lại với `uyl / guôn` và `guyl / guôn`.
   - Chép lại từng bản bằng `whisper-large-v3-turbo` với `language="en"`. Chọn cách viết mà Whisper nghe ra `will` / `won't` gần nhất.
   - Nếu chọn `uyl` hoặc `guyl`:
     - Thay **đồng loạt** trong danh sách `SCENES` của `make_scenes.py`, rồi chạy lại script.
     - Bảng `MAP` của phụ đề đã nhận sẵn `uyl`, `guyl`, `guôn`. Không cần sửa hình.
   - Ghi kết quả thử vào báo cáo.
3. **Tạo giọng.** Đọc liền cả kịch bản rồi cắt theo cảnh; cache tại `work/_tts-cache`.
   - Lệnh: `.venv\Scripts\python -m vidgen compose projects/mai-tld-kurz/project.json`
   - Log bước `[1/6]` phải ghi `studio: ngoc-huyen-2-0`.
   - **Nếu thấy cảnh báo "giọng studio lỗi … dùng giọng Edge":** vidgen đã tự chuyển sang Edge. Dừng lại, sửa lỗi ViVoice rồi chạy lại. Không giao bản Edge.
4. **Dựng bản nghe thử.**
   - Lệnh: `.venv\Scripts\python -m vidgen build projects/mai-tld-kurz/project.json --preview`
   - Kiểm `work/mai-tld-kurz/build.json`:
     - mọi `scenes[].tts.provider` phải là `studio`;
     - không cảnh nào dài quá 18 s;
     - tổng thời lượng trong khoảng 1 phút 45 giây đến 2 phút 15 giây.
5. **Kiểm phát âm tiếng Việt.**
   - Đọc `manifest.json` và `review.html` trong `work/_tts-cache/*.studio/`.
   - Các chỉ số: `syllable_errors`; `timbre_similarity >= 0.55`; `qa_notes`; `tempo_used <= 1.28`.
   - Chú ý riêng các phiên âm `uiu`, `uôn`, `nót`, `ét`, `e ét`, `e đê`, `vê`.
6. **Kiểm riêng phần tiếng Anh.** Whisper chế độ tiếng Việt chấm quá dễ với tiếng Anh; Video 2 đã lọt lỗi theo cách này.
   - Lấy mốc từ trong `window.__TIMING.words` của `work/mai-tld-kurz/scenes/<id>.html` (mốc tính trong cảnh).
   - Cộng `start` của cảnh trong `build.json`, rồi cắt đoạn tương ứng từ `work/mai-tld-kurz/audio/voice.wav`.
   - Chép lại từng đoạn `<en>` bằng `whisper-large-v3-turbo` với `language="en"` và so với chữ trong kịch bản.
   - Bắt buộc kiểm:
     - use-1b: `I will visit my grandmother tomorrow.`
     - use-2: `The phone is ringing. I will answer it.`
     - use-3: `I will help you with your homework.`
     - signs-1: `Tomorrow.`
     - signs-2: đủ 6 mốc `next week / next month / next year / soon / in the future / someday`
     - signs-3: đủ 5 cụm `I think / I hope / I believe / probably / perhaps`
   - Cách sửa từng câu có trong bảng cuối `VOICE-SCRIPT.md`.
7. **Sửa câu sai.**
   - Sửa trong `make_scenes.py`, chạy lại script đó, rồi chạy lại bước 3–6.
   - Xem log để biết câu nào được tạo lại và câu nào lấy từ cache.
   - **Giữ nguyên các cụm tiếng Việt quanh từ khoá.** Hình bám vào chúng, ví dụ `khi nào dùng`, `phủ định`, `tạo thành`, `viết tắt`, `đầu câu`, `lời hứa`, `ngay tại`. Danh sách đầy đủ: các `at('…')` trong `scenes.js`.
   - Nếu buộc phải đổi các cụm này hoặc chữ tiếng Anh (vd. `Soon.` thành `Soon, very soon.`), ghi rõ trong báo cáo để Claude chỉnh hình.
8. **Dựng bản cuối** khi bước 5–6 đạt. Lần dựng này dùng lại giọng trong cache, không tạo lại. Chạy lần lượt:
   - `.venv\Scripts\python -m vidgen build projects/mai-tld-kurz/project.json`
   - `.venv\Scripts\python projects/mai-tld-kurz/subs_srt.py projects/mai-tld-kurz/project.json`: ghi `output/mai-tld-kurz.srt` theo đúng phụ đề trên hình (WILL/WON'T, không còn `uiu`).
   - Kiểm lại `build.json`: provider phải là `studio`.

## Không làm
- **Không sửa hình.** Không sửa `kit.js`, `scenes.js`, `custom/*.html`, `hook.html`. Không đổi giọng, preset hay tempo.
- **Bản cuối chỉ dựng bằng `vidgen build projects/mai-tld-kurz/project.json`**, dùng lại giọng trong cache. Cache theo chữ, nên đừng sửa lời đọc sau khi đã chốt.
- **Không dùng `vs.ps1 dub` cho video này.** Hình được canh theo giọng, không phải giọng canh theo hình.
- **Không kéo giãn, cắt ghép hay căn giọng theo mốc của bất kỳ video có sẵn nào.** Kể cả `output/mai-tld-kurz-nhap-giong-tam.mp4` và `output/mai-tld-kurz-hook.mp4`. Không ghép giọng vào video nháp.
  - Ở Video 3, làm vậy khiến giọng bị giãn hai lần, nhịp lệch, nghe tệ.
- **Không viết như đã tự nghe nếu không có công cụ nghe.** Lỗi phát âm phải chỉ rõ đoạn và từ.

## Bàn giao: tạo `projects/mai-tld-kurz/VOICE-REPORT.md`
- **Giọng thực tế** lấy từ `build.json` (provider, voice, model, alignment), tổng thời lượng và thời lượng từng cảnh.
- **Kết quả thử cách viết WILL** (bước 2): cách nào được chọn và vì sao.
- **Kết quả kiểm tiếng Việt** (bước 5) và **bảng kiểm tiếng Anh** (bước 6): câu, Whisper nghe được, đạt hay không.
- **Những câu đã sửa** (cũ → mới), và chỗ cần Claude chỉnh hình.
- **Đường dẫn:**
  - `review.html`
  - `output/mai-tld-kurz.preview.mp4`
  - `output/mai-tld-kurz.mp4`
  - `output/mai-tld-kurz.srt`
- **Cảnh báo quyền dùng giọng:** `ngoc-huyen-*` là giọng demo Vbee, chưa có `rights_confirmed` (xem `AGENTS.md`). Ghi lại để người dùng quyết định trước khi đăng.
