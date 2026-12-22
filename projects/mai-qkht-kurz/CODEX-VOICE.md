# Codex: giọng đọc cho video `mai-qkht-kurz` (Video 4 – Thì quá khứ hoàn thành, phong cách Kurzgesagt)

> **Cập nhật 2026-12-20 (Claude, theo yêu cầu người dùng): HAD đọc bằng tiếng Anh, bỏ phiên âm `hét`/`hát`.** Thử trên ViVoice: `<en>had</en>` đứng giữa câu Việt vẫn bị đọc như "hat/hot/head" (chế độ continuation vì < 3 từ Anh). Cách đạt: đặt HAD trong cụm tiếng Anh ≥ 2 từ ở **cuối vế câu, sau dấu hai chấm**, phần Việt trước đó ≥ 3 từ (engine dùng `bilingual_splice`): `…công thức chung là: <en>subject plus had.</en>`, `…tạo thành: <en>had not, or hadn't.</en>`, `Ví dụ như sau: <en>Had she left?</en>`, `…ta đều dùng: <en>had, not has or have.</en>`. Không đổi lại thành `hét`/`hát` hay `<en>had</en>` đứng một mình. Các quy tắc về `hét`/`hát` bên dưới đã hết hiệu lực; lời đọc chuẩn là `project.json`.

Việc của bạn: tạo **giọng đọc**, rồi **dựng bản cuối**.
- Hình đã xong cả 15 cảnh.
- Mọi chuyển động bám mốc từng chữ của giọng (hàm `KIT.at` trong `kit.js`). Vì vậy giọng thật sẽ tự khớp hình.
- Đọc mục Voice trong `AGENTS.md` trước khi bắt đầu.

**Không sửa các file hình:** `kit.js`, `scenes.js`, `scenes-form.js`, `scenes-use.js`, `scenes-signs.js`, `custom/*.html`.

## Đầu vào

- **Lời đọc chuẩn:** `projects/mai-qkht-kurz/project.json`, trường `scenes[].narration`.
  - 15 cảnh, khoảng 2.230 ký tự. File này sinh từ `make_scenes.py`.
  - Bản dễ đọc, kèm bảng câu dễ đọc sai: `projects/mai-qkht-kurz/VOICE-SCRIPT.md`.
- **Giọng:** `studio` / `ngoc-huyen-2-0` / `voxcpm2`, preset `tiktok-viral`, `rate +15%` (tempo 1.15, WSOLA).
  - Đã khai báo trong `project.json`, giống Video 2, 3 và 5. Không đổi.
- **Phiên âm Việt cố ý trong lời đọc.** Phụ đề trên hình tự đổi lại thành chữ viết.
  - `hét` = HAD, `nót` = NOT, `vê ba` = V3, `vê e đê` = V-ed, `vê hai` = V2.
  - Không thay bằng `<en>had</en>`.
- **Các file không dùng:**
  - `nhap-giong-tam.json` → `output/mai-qkht-kurz-nhap-giong-tam.mp4`: bản nháp đầy đủ của Claude, dùng **giọng Edge tạm**, chỉ để người dùng duyệt hình.
  - `test15.json` → `output/mai-qkht-kurz-test15.mp4`: bản thử 15 giây cũ.

## Các bước

1. **Kiểm trước khi chạy.**
   - RAM trống phải ≥ 8 GB trước khi chạy GPU.
   - Sinh lại file từ nguồn: `.venv\Scripts\python projects/mai-qkht-kurz/make_scenes.py`
   - Kiểm kế hoạch (không gọi mạng): `.venv\Scripts\python -m vidgen plan projects/mai-qkht-kurz/project.json`

2. **Thử cách viết HAD trước khi chạy cả bài.**
   - Dùng `.\voice_studio\vs.ps1 speak` với giọng và preset như trên.
   - Câu thử: `Với câu phủ định, ta thêm nót sau hét, tạo thành hét nót.`
   - Lặp lại câu đó với `hẹt`, `hed` và `hát`.
   - Chép lại từng bản bằng `whisper-large-v3-turbo` với `language="en"`. Chọn cách viết mà Whisper nghe ra `had` / `had not` gần nhất.
   - Nếu chọn cách khác `hét`: thay **đồng loạt** trong `SCENES` của `make_scenes.py`, rồi chạy lại script.
     - Không cần sửa hình. Bảng `MAP` (phụ đề) và `ALIAS` (mốc chuyển động) trong `kit.js` đã nhận sẵn cả bốn cách viết.
   - Ghi kết quả thử vào báo cáo.

3. **Tạo giọng.** Đọc liền cả kịch bản rồi cắt theo cảnh; cache nằm ở `work/_tts-cache`.
   - Lệnh: `.venv\Scripts\python -m vidgen compose projects/mai-qkht-kurz/project.json`
   - Log bước `[1/6]` phải ghi `studio: ngoc-huyen-2-0`.
   - **Nếu thấy cảnh báo "giọng studio lỗi … dùng giọng Edge":** vidgen đã tự chuyển sang Edge. Dừng lại, sửa lỗi ViVoice, rồi chạy lại. Không giao bản Edge.

4. **Kiểm hình với giọng thật.**
   - Chạy: `.venv\Scripts\python -m vidgen qa projects/mai-qkht-kurz/project.json --widths 320,360,736`. Kết quả phải là `QA OK`.
   - Chạy `zone_check.py` cho từng cảnh: `.venv\Scripts\python projects/mai-qkht-kurz/zone_check.py work/mai-qkht-kurz/scenes/<id>.html --fps 15`. Kết quả phải là `ZONE OK`.
   - Nếu có FAIL: không sửa hình. Ghi cảnh, mốc giây và dòng lỗi vào báo cáo để Claude chỉnh.

5. **Dựng bản nghe thử.**
   - Lệnh: `.venv\Scripts\python -m vidgen build projects/mai-qkht-kurz/project.json --preview`
   - Kiểm `work/mai-qkht-kurz/build.json`:
     - Mọi `scenes[].tts.provider` phải là `studio`.
     - Không cảnh nào dài quá 18 giây.
     - Tổng thời lượng trong khoảng 1 phút 45 giây đến 2 phút 20 giây.

6. **Kiểm phát âm tiếng Việt.**
   - Đọc `manifest.json` và `review.html` trong `work/_tts-cache/*.studio/`.
   - Các chỉ số: `syllable_errors`; `timbre_similarity >= 0.55`; `qa_notes`; `tempo_used <= 1.28`.
   - Chú ý riêng các phiên âm `hét`, `nót`, `vê ba`, `vê e đê`, `vê hai`.

7. **Kiểm riêng phần tiếng Anh.** Whisper ở chế độ tiếng Việt chấm quá dễ với tiếng Anh; Video 2 đã lọt lỗi theo cách này.
   - Lấy mốc từ trong `window.__TIMING.words` của `work/mai-qkht-kurz/scenes/<id>.html`. Mốc này tính từ đầu cảnh.
   - Cộng thêm `start` của cảnh trong `build.json`, rồi cắt đoạn tương ứng từ `work/mai-qkht-kurz/audio/voice.wav`.
   - Chép lại từng đoạn `<en>` bằng `whisper-large-v3-turbo` với `language="en"`, rồi so với kịch bản.
   - Các câu bắt buộc kiểm:
     - use-1b: `When I arrived, she had left.`
     - use-2b: `By 2020, he had graduated from university.`
     - use-3: `She was tired because she had worked all day.`
     - signs-1: đủ 7 mốc `before / after / by the time / until then / already / just / never`
     - signs-2: `by the time`
   - Kiểm kỹ chữ **had** trong ba câu ví dụ. Đây chính là điểm ngữ pháp của bài, nên mất chữ này là lỗi nặng.
   - Cách sửa từng câu có trong bảng cuối `VOICE-SCRIPT.md`.

8. **Sửa câu sai.**
   - Sửa trong `make_scenes.py`, chạy lại script đó, rồi làm lại bước 3–7. Xem log để biết câu nào được tạo lại và câu nào lấy từ cache.
   - **Giữ nguyên các cụm tiếng Việt quanh từ khoá**, vì hình bám vào chúng:
     - `câu phủ định`, `thêm nót`, `tạo thành`, `đưa hét`
     - `số ít`, `số nhiều`
     - `thời điểm`, `nguyên nhân`, `kết quả`
     - `một số từ`, `mệnh đề`, `quá khứ đơn`, `được chia`
     - `từ khóa`, `ngữ cảnh`, `thứ tự`
     - `lưu video`, `theo dõi`, `kỳ thi`
     - Danh sách đầy đủ là các `at('…')` trong `scenes*.js`.
   - Nếu buộc phải đổi các cụm này hoặc chữ tiếng Anh, ghi rõ trong báo cáo để Claude chỉnh hình.

9. **Dựng bản cuối** khi bước 4, 6 và 7 đạt. Lần dựng này dùng lại giọng trong cache, không tạo lại.
   - Chạy lần lượt:
     - `.venv\Scripts\python -m vidgen build projects/mai-qkht-kurz/project.json`
     - `.venv\Scripts\python projects/mai-qkht-kurz/subs_srt.py projects/mai-qkht-kurz/project.json`. Lệnh này ghi `output/mai-qkht-kurz.srt` theo đúng phụ đề trên hình: HAD/NOT/V3, không còn `hét`.
     - `.venv\Scripts\python tools/mp4_sheet.py output/mai-qkht-kurz.mp4`, rồi xem các khung MP4 thật.
   - Kiểm lại `build.json`: provider phải là `studio`.

## Không làm

- **Không sửa hình.** Không đổi giọng, preset hay tempo.
- **Bản cuối chỉ dựng bằng `vidgen build projects/mai-qkht-kurz/project.json`**, dùng lại giọng trong cache.
  - Cache theo chữ, nên đừng sửa lời đọc sau khi đã chốt.
- **Không dùng `vs.ps1 dub` cho video này.** Ở video này hình canh theo giọng, không phải giọng canh theo hình.
- **Không kéo giãn, cắt ghép hay căn giọng theo mốc của bất kỳ video có sẵn nào**, kể cả `output/mai-qkht-kurz-nhap-giong-tam.mp4` và `output/mai-qkht-kurz-test15.mp4`.
  - Không ghép giọng vào video nháp. Ở Video 3, làm vậy khiến giọng bị giãn hai lần, nhịp lệch, nghe rất tệ.
- **Không viết như đã tự nghe nếu không có công cụ nghe.** Mỗi lỗi phát âm phải chỉ rõ đoạn và từ.

## Bàn giao: tạo `projects/mai-qkht-kurz/VOICE-REPORT.md`

- **Giọng thực tế** lấy từ `build.json`: provider, voice, model, alignment; tổng thời lượng và thời lượng từng cảnh.
- **Kết quả thử cách viết HAD** (bước 2): cách nào được chọn và vì sao.
- **Kết quả kiểm hình** (bước 4): QA và zone_check.
- **Kết quả kiểm tiếng Việt** (bước 6).
- **Bảng kiểm tiếng Anh** (bước 7): câu, Whisper nghe được, đạt hay không.
- **Những câu đã sửa** (cũ → mới), và chỗ cần Claude chỉnh hình.
- **Đường dẫn:** `review.html`, `output/mai-qkht-kurz.preview.mp4`, `output/mai-qkht-kurz.mp4`, `output/mai-qkht-kurz.srt`.
- **Cảnh báo quyền dùng giọng:** `ngoc-huyen-*` là giọng demo Vbee, chưa có `rights_confirmed` (xem `AGENTS.md`). Ghi lại để người dùng quyết định trước khi đăng.
