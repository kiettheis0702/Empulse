# Codex: tạo giọng đọc cho video `mai-qkht` (Video 4 – Thì quá khứ hoàn thành)

> **Cập nhật 2026-12-20 (Claude, theo yêu cầu người dùng): HAD đọc bằng tiếng Anh, bỏ phiên âm `hét`/`hát`.** Thử trên ViVoice: `<en>had</en>` đứng giữa câu Việt vẫn bị đọc như "hat/hot/head" (chế độ continuation vì < 3 từ Anh). Cách đạt: đặt HAD trong cụm tiếng Anh ≥ 2 từ ở **cuối vế câu, sau dấu hai chấm**, phần Việt trước đó ≥ 3 từ (engine dùng `bilingual_splice`): `…công thức chung là: <en>subject plus had.</en>`, `…tạo thành: <en>had not, or hadn't.</en>`, `Ví dụ như sau: <en>Had she left?</en>`, `…ta đều dùng: <en>had, not has or have.</en>`. Không đổi lại thành `hét`/`hát` hay `<en>had</en>` đứng một mình. Các quy tắc về `hét`/`hát` bên dưới đã hết hiệu lực; lời đọc chuẩn là `project.json`.

Việc của bạn là **giọng đọc** rồi **dựng bản cuối**. Hình đã xong cả 12 cảnh (style "Tua băng VHS", sinh từ `projects/mai-qkht/make_vhs.py`, cập nhật 2026-12-17) và tự canh theo mốc từng chữ của giọng, nên giọng thật sẽ tự khớp hình. Không sửa hình (`custom/*.html`, `make_vhs.py`, `styles/*`). `make_scenes.py` là style cũ đã bỏ, không chạy. Đọc `AGENTS.md`, mục Voice, trước khi làm.

## Đầu vào
- Lời đọc chuẩn: `projects/mai-qkht/project.json` → `scenes[].narration` (12 cảnh, khoảng 2.270 ký tự, ước tính 1 phút 50 giây). Bản dễ đọc kèm danh sách câu rủi ro: `projects/mai-qkht/VOICE-SCRIPT.md`.
- Giọng: `studio` / `ngoc-huyen-2-0` / `voxcpm2` / preset `tiktok-viral` / `rate +15%` (tempo 1.15, WSOLA). Đã khai báo trong `project.json`, không đổi. Giống Video 2 và 3.
- Quy ước trong lời đọc: `<en>…</en>` là câu tiếng Anh. `hét` (had), `hét nót` (had not), `nót` (not), `vê ba` (V3), `vê e đê` (V-ed) là phiên âm Việt có chủ ý; phụ đề tự đổi lại thành chữ viết. Không thay chúng bằng `<en>had</en>`.
- `nhap-giong-tam.json` → `output/mai-qkht-nhap-giong-tam.mp4` là bản nháp đầy đủ của Claude với **giọng Edge tạm**, chỉ để người dùng xem hình. `preview10.json`, `styles.json` là bản thử style cũ. Không dùng các file này cho việc gì.

## Các bước
1. Kiểm RAM trống ≥ 8 GB trước khi chạy GPU. Kiểm kế hoạch, lệnh này không gọi mạng:
   `.venv\Scripts\python -m vidgen plan projects/mai-qkht/project.json`
2. Tạo giọng (đọc liền cả kịch bản rồi cắt theo cảnh, cache tại `work/_tts-cache`):
   `.venv\Scripts\python -m vidgen compose projects/mai-qkht/project.json`
   - Log bước `[1/6]` phải ghi `studio: ngoc-huyen-2-0`. **Nếu thấy cảnh báo "giọng studio lỗi … dùng giọng Edge"**, nghĩa là vidgen đã tự chuyển sang Edge. Khi đó dừng lại, sửa lỗi ViVoice rồi chạy lại. Không giao bản Edge.
3. Dựng bản nghe thử nhanh:
   `.venv\Scripts\python -m vidgen build projects/mai-qkht/project.json --preview`
   - Kiểm `work/mai-qkht/build.json`: mọi `scenes[].tts.provider` phải là `studio`, thời lượng từng cảnh hợp lý (không cảnh nào > 25 s), tổng khoảng 1 phút 40 giây đến 2 phút 5 giây.
4. Kiểm phát âm tiếng Việt: đọc `manifest.json` và `review.html` của ViVoice trong `work/_tts-cache/*.studio/` (`syllable_errors`, `timbre_similarity >= 0.55`, `qa_notes`, `tempo_used <= 1.28`). Chú ý riêng các phiên âm `hét`, `hét nót`, `vê ba`, `vê e đê`, `hai nghìn không trăm hai mươi`.
5. **Kiểm riêng phần tiếng Anh.** Whisper chế độ tiếng Việt chấm quá dễ với tiếng Anh, Video 2 đã lọt lỗi "were" theo cách này.
   - Lấy mốc từ trong `window.__TIMING.words` của `work/mai-qkht/scenes/<id>.html` (mốc tính trong cảnh), cộng `start` của cảnh trong `build.json`, rồi cắt đoạn tương ứng từ `work/mai-qkht/audio/voice.wav`.
   - Chép lại từng đoạn `<en>` bằng `whisper-large-v3-turbo` với `language="en"` và so với chữ trong kịch bản.
   - Bắt buộc kiểm: use-1 `When I arrived, she had left.`, use-2 `By twenty twenty, he had graduated from university.`, use-3 `She was tired because she had worked all day.`, signs-1 danh sách 7 từ khoá (đủ cả `just`, `until then`, `never`), signs-2 `by the time`. Chữ **had** phải nghe ra, không thành "has" hay mất hẳn. Cách sửa từng câu có trong bảng cuối `VOICE-SCRIPT.md`.
6. Câu sai: sửa chữ trong `project.json`, **và cả** `VOICE-SCRIPT.md`, rồi chạy lại bước 2–5. Xem log để biết câu nào được tạo lại và câu nào lấy từ cache. Nếu phải đổi chữ hiện trên màn hình hoặc thêm phiên âm mới, ghi rõ trong báo cáo để Claude sửa hình và bảng phụ đề.

7. Khi bước 4–5 đạt: dựng bản cuối (dùng lại giọng trong cache, không tạo lại), rồi ghi lại phụ đề sidecar theo đúng phụ đề trên hình:
   `.venv\Scripts\python -m vidgen build projects/mai-qkht/project.json`
   `.venv\Scripts\python projects/mai-qkht/subs_srt.py projects/mai-qkht/project.json`
   Kiểm lại `build.json` (provider `studio`), rồi chạy `.venv\Scripts\python -m vidgen qa projects/mai-qkht/project.json --widths 320,360,736` (phải `QA OK`). Nếu đã sửa lời đọc ở bước 6, báo trong VOICE-REPORT.md để Claude soát lại chữ trên hình.

## Không làm
- Không sửa `custom/*.html`, `make_vhs.py`, `styles/*`. Không chạy `make_scenes.py`. Không đổi giọng, preset hay tempo.
- Bản cuối chỉ dựng bằng `vidgen build projects/mai-qkht/project.json`, dùng lại giọng trong cache (cache theo chữ, nên đừng sửa lời đọc sau khi đã chốt).
- Không dùng `vs.ps1 dub` cho video này. Hình sẽ được canh theo giọng, không phải giọng canh theo hình.
- **Không kéo giãn, cắt ghép hay căn giọng theo mốc của bất kỳ video có sẵn nào** (kể cả `output/mai-qkht-nhap-giong-tam.mp4`, `output/mai-qkht-test10.mp4`, `output/mai-qkht-styles.mp4`, `output/mai-qkht-xmas-*.mp4` giọng Edge), không ghép giọng vào video nháp. Ở Video 3, làm vậy khiến giọng bị giãn 2 lần (1.15× rồi 0.77–1.25× từng đoạn), nhịp lệch, nghe tệ. Video cuối chỉ được tạo bằng `vidgen build projects/mai-qkht/project.json`.
- Không viết như đã tự nghe nếu không có công cụ nghe. Lỗi phát âm phải chỉ rõ đoạn và từ.

## Bàn giao: tạo `projects/mai-qkht/VOICE-REPORT.md`
- Giọng thực tế lấy từ `build.json` (provider, voice, model, alignment), tổng thời lượng, thời lượng từng cảnh.
- Kết quả kiểm tiếng Việt (bước 4) và bảng kiểm tiếng Anh (bước 5): câu, Whisper nghe được, đạt/không.
- Những câu đã sửa (cũ → mới) và chỗ cần Claude sửa chữ trên hình hoặc bảng phụ đề.
- Đường dẫn `review.html`, `output/mai-qkht.preview.mp4`, `output/mai-qkht.mp4` và `output/mai-qkht.srt`.
- Cảnh báo quyền dùng giọng: `ngoc-huyen-*` là giọng demo Vbee, chưa có `rights_confirmed` (xem AGENTS.md). Ghi lại để người dùng quyết định trước khi đăng.
