# Làm video trọn vẹn trên web — Implementation Plan

> **For agentic workers:** Làm đúng Task được giao, theo từng bước (`- [ ]`). Không tự làm Task khác.

**Goal:** Người không rành kỹ thuật làm được cả quy trình trên một giao diện: viết kịch bản, xem nháp, dựng, chỉnh video, cắt Shorts, so hai bản, tra kho mẫu.

**Architecture:** Giao diện ở `web/`, API ở `studio_app` (chạy bằng Python của ViVoice). `vidgen` và `edit_studio` chỉ chạy bằng `.venv` của repo, nên `studio_app` gọi chúng qua gói mới `studio_worker` chạy ở tiến trình riêng. Việc lâu đi qua một hàng việc chung.

**Nền:** nhánh `refactor/studio-web-app`. Kế hoạch trước: [Studio một giao diện](2026-12-22-studio-mot-giao-dien.md). Các ràng buộc chung của kế hoạch đó vẫn áp dụng.

## Bản mẫu là chuẩn

**Claude đã thiết kế xong. Codex đưa bản mẫu vào mã thật, không thiết kế lại.** Claude QA và trả lỗi lại cho Codex.

- [Bản mẫu bấm được](../../mockups/studio/index.html). Danh sách đủ màn, trạng thái và cỡ: `docs/mockups/studio/shots.mjs`. Mở một màn bằng `?theme=dark&state=<state>&<ui>=<giá trị>#/<route>`.
- `work.css` là nguồn chuẩn cho CSS mới. Dòng đầu tệp ghi mục nào chép vào đâu. Chép nguyên giá trị; không thêm màu, bóng, bo góc, cỡ chữ. Mục 11 (màn hẹp) chia theo đúng tệp của từng lớp.
- `work.js` là chuẩn cho cấu trúc HTML, tên class, câu chữ, thứ tự, `aria-*`, biểu tượng. Mã vẽ trang của nó thì không dùng lại. `mock.js` đã đổi ở: tab nhóm Video, các nút trong khung xem, nút So sánh, hai khối cuối trang Cài đặt.
- Dữ liệu trong bản mẫu là ví dụ. Số liệu trên màn thật phải là số đo thật; chưa có thì ẩn dòng đó, không ghi số giả.
- Bản mẫu không nói tới, hoặc làm đúng thì hỏng chức năng: **dừng phần đó, ghi câu hỏi kèm ảnh trong báo cáo.**

## Đường dẫn

| Tab nhóm Video | id | Màn con |
|---|---|---|
| Kho video | `video` | `?key=`; so hai bản: `?key=<k>&so=1&trai=<id>&phai=<id>` |
| Dựng mới | `dung-moi` | `?mau=1` (theo nhịp video mẫu); `?du-an=<slug>&buoc=kich-ban\|nhap\|dung&canh=<id>` |
| Biên tập | `bien-tap` | `?loai=chinh\|shorts\|ghep`; `?ban=<id>` (Bàn dựng); `?shorts=<id>&doan=<clip>`; `?tep=<ref>` chọn sẵn nguồn |
| Kho mẫu | `kho-mau` | `?loai=am-thanh\|nhac\|phu-de\|mau\|clip\|mau-video&nhom=&tim=` |

Màn so hai bản, một dự án, Bàn dựng và Shorts thay hàng tab bằng thanh riêng (`.work-bar`). Thanh bên vẫn sáng mục Video. Nút quay lại về đúng nơi đã mở.

## Ràng buộc thêm

- **Không mất công sức của người dùng.** Tự lưu 600 ms sau lần gõ cuối và khi rời ô, rời trang. Mỗi lần ghi gửi kèm `base` (mã phiên bản đọc lần trước); lệch thì 409 và màn hiện `.work-note` "AI vừa sửa…", không ghi đè. Lưu lỗi thì giữ nguyên chữ trên màn, ghi "Chưa lưu được" cạnh tên kèm nút thử lại.
- **Không đụng tệp gốc.** Video nguồn chỉ đọc. `projects/<slug>` được `Projects.snapshot()` trước mọi lần ghi `project.json`.
- **Không gọi dịch vụ tính phí khi chưa đồng ý** ở đúng lần dựng đó. Môi trường của `studio_worker` bỏ các khóa API trả phí, theo `_STRIPPED_API_ENV_KEYS` của `edit_studio/shorts.py`.
- **An toàn:** mọi tiền tố API mới nằm sau `ChatGuard` (thêm `/v1/work`, `/v1/create`, `/v1/edit`, `/v1/shelf`; test sai `Origin`, thiếu cookie). Trình duyệt chỉ gửi và nhận mã tệp (`ref`), không nhận đường dẫn tuyệt đối. Ngoại lệ: người dùng tự dán đường dẫn tệp trên máy vào ô link, và chọn thư mục clip. Tải link chỉ nhận `http(s)`, chặn địa chỉ nội bộ (kể cả sau khi phân giải tên miền). Mọi tiến trình con chạy bằng danh sách tham số, không qua shell.
- **Việc nặng** chờ đủ 8 GB RAM trống. Rời trang, tải lại trang hay đóng trình duyệt thì việc vẫn chạy; tắt Studio thì việc thành "bị ngắt" và chạy lại được. Việc của người dùng đang chạy không bị dừng khi có việc mới.
- `studio_app` không import `vidgen`, `edit_studio`. `studio_worker` được import `vidgen`, `edit_studio`, `media_common`; không ai import `studio_worker`. Cập nhật `tests/test_import_boundaries.py` và `docs/KIEN-TRUC-GOI.md`.
- `studio_hub` ngừng nhận tính năng. Được đọc để biết cách gọi; không import, không sửa hành vi. Dữ liệu tĩnh cần cả hai bên (màu, kiểu phụ đề) thì dời về `edit_studio` và cho Hub lấy từ đó.
- Không thêm gói npm hay Python. Không gọi AI thật, không tải model, không dùng GPU trong test. Không ghi vào checkout chính.

## Review Focus

1. **Sửa kịch bản của video đã dựng rồi bấm Dựng** → `project.json` mới giữ mọi trường mà Studio không hiểu (`film.js`, mốc hình, nhạc…); bản cũ phục hồi được.
2. **AI sửa bản dựng trong khi người dùng đang gõ** → không bên nào mất dữ liệu, màn báo rõ.
3. **Tắt trình duyệt giữa lúc dựng, xuất hoặc tải link** → mở lại thấy đúng tiến độ; dừng được; tiến trình con chết hẳn.
4. **Nguồn dài 90 phút, tên có dấu và khoảng trắng, HEVC/MOV, không có tiếng, xoay dọc bằng metadata** → mở được Bàn dựng và Shorts, giao diện không đơ.
5. **Tệp nguồn bị xóa hoặc dời** → màn báo "Không còn tệp gốc", chỉnh sửa còn nguyên, chọn lại tệp là làm tiếp được.

---

## Đợt 1

### Task 1: Nền chung

Nhánh `feat/studio-work-base`. Bốn Task sau đều dựa vào đây, nên hợp đồng phải đúng tên.

**A. `studio_worker/`** (gói mới ở gốc repo, chạy bằng `.venv` của repo)

- `python -m studio_worker serve --repo <dữ liệu>`: tiến trình sống lâu, đọc và ghi JSON từng dòng qua stdin/stdout. Gọi: `{"id", "method", "params"}`. Trả: `{"id", "result"}` hoặc `{"id", "error": {"kind": "not_found|conflict|invalid|failed", "message"}}`. Mọi `print` của thư viện đi ra stderr, không lẫn vào stdout. Nhiều lệnh chạy song song bằng nhóm luồng; lệnh trên cùng một phiên thì tuần tự.
- `python -m studio_worker job <kind> <params.json> --repo <dữ liệu>`: một việc lâu, một tiến trình. Báo tiến độ trên stdout: `{"stage": str, "step": int, "total": int, "progress": float|null}`; dòng cuối `{"result": {...}}`. Log ra stderr.
- Phương thức và việc khai trong `studio_worker/{create,edit,shorts,shelf}.py`, mỗi tệp có `METHODS: dict[str, Callable]` và `JOBS: dict[str, Callable]`. Task 1 tạo đủ bốn tệp (rỗng nếu chưa cần) và nối vào bảng chung, để bốn Task sau không sửa cùng một tệp.
- `--repo` là gốc dữ liệu (`projects/`, `work/`, `output/`, `input/`, `exports/`). Mã và `assets/` lấy từ nơi gói đang nằm.

**B. `studio_app/worker.py`**: `Worker.call(method, **params)`: tự khởi động khi cần, khởi động lại khi tiến trình chết, hết giờ 60 giây, đổi lỗi thành 404/409/422/500 với câu tiếng Việt. Tắt Studio thì tắt theo bằng `ProcessTree`. Thiếu `.venv` thì trả 503 "Chưa cài phần dựng video trên máy này."

**C. `studio_app/work_lane.py`** và `studio_app/routers/work.py`

- `WorkLane.submit(kind, params, *, owner, title, cost="light"|"heavy"|"gpu", key=None) -> Job`. `owner` là chuỗi như `create:<slug>`, `edit:<id>`, `shorts:<id>`. Trùng `key` khi việc cũ còn chạy thì trả lại việc cũ, không chạy lần hai.
- Tối đa hai việc `light`, một `heavy`, một `gpu` cùng lúc. `heavy` và `gpu` chờ đủ 8 GB RAM, khi chờ thì `reason` nói rõ. Lưu trong `chat.sqlite3`, bảng `work_jobs`; dùng lại cách của `RenderLane`, không chép nguyên khối.
- `Job = {id, kind, owner, title, state: queued|running|done|failed|cancelled|interrupted, stage, step, total, progress, reason, log, result, created_at, started_at, finished_at}`. `log` là tối đa 8000 ký tự cuối, đã bỏ khóa và đường dẫn thư mục người dùng.
- `GET /v1/work/jobs?owner=&active=1`, `GET /v1/work/jobs/{id}`, `POST /v1/work/jobs/{id}/cancel`, `POST /v1/work/jobs/{id}/retry`.

**D. Tệp và nguồn** (`studio_app/sources.py`, `/v1/work/sources`)

- `Source = {ref, name, kind: video|image|audio, duration, width, height, size, poster, url, missing}`.
- `POST /v1/work/sources` nhận luồng tệp, ghi thẳng ra `input/studio/<mã>/<tên>`, không đọc hết vào RAM; ổ còn dưới 5 GB trống sau khi ghi thì từ chối trước. `POST /v1/work/sources/link {"url"}`: `http(s)` thì tạo việc `fetch`; đường dẫn tuyệt đối tới tệp có thật trên máy thì dùng ngay tại chỗ, không chép.
- `ref` có tiền tố: `video:<id kho>`, `tep:<mã>`, `clip:<id>`. `resolve(ref) -> Path` là nơi duy nhất đổi mã thành đường dẫn. `GET /v1/work/sources/{ref}`, `…/media` (hỗ trợ `Range`), `…/poster`.

**E. Giao diện chung**

- `nav.tsx`: bốn tab như bảng trên; `PageDef.focused?(params)` cho biết khi nào thay hàng tab. Ba trang mới có trang vỏ đúng tiêu đề, để bốn Task sau thay ruột.
- `src/shared/work/`: `WorkBar`, `Segments`, `Tick`, `Dial`, `Still`, `Transport`, `TaskCard` (đang chạy, lỗi, "Chi tiết lỗi"), `Recent`, `useJobs(owner)` (hỏi mỗi giây khi có việc chạy, dừng khi cửa sổ ẩn), `useAutosave`, `Wave`, `clock` và `secs` (số kiểu Việt: `13,5 giây`, `0:16,4`).
- `src/shared/work/Chooser.tsx`, `SourcePicker.tsx` theo `chooser()`, `drop()`, `source()`: thả tệp, chọn tệp, chọn trong kho, dán link; có thanh tiến độ và nút dừng khi tải lên. Tab "Clip minh họa" gọi `GET /v1/shelf/clips`, chưa có thì hiện trạng thái trống.
- `startChat({title, slug, text})` ở một chỗ, dùng lại cách của **Chat để sửa**: mở hội thoại mới, điền sẵn, không tự gửi, giữ nháp đang có. Mọi nút "Nhờ AI" dùng hàm này.
- Nhóm trong `features/` vẫn không import nhau: `features/create/`, `features/edit/`, `features/assets/`; phần chung vào `shared/`.
- `web/DESIGN.md`: thêm mục cho bốn tab, thanh riêng, thẻ việc đang chạy, hộp chọn tệp, đúng theo bản mẫu.

- [ ] **Step 1:** Test trước cho giao thức worker (lỗi, chết giữa chừng, in rác ra stdout, hai lệnh song song), hàng việc (trùng `key`, dừng, chết tiến trình con, tắt rồi mở lại, chờ RAM), nguồn (tên có dấu, `Range`, đầy ổ, `..`, symlink, link nội bộ), và `ChatGuard`.
- [ ] **Step 2:** Cài A–D. Việc `fetch` dùng `edit_studio.fetcher`, báo phần trăm thật khi yt-dlp cho biết.
- [ ] **Step 3:** Cài E. Vitest cho hàm thuần, e2e cho `SourcePicker` và điều hướng.
- [ ] **Step 4:** Chạy `contracts`, `studio_app`, `edit_studio`, `vidgen`, `web` và e2e. `tools/run_tests.py` có thêm bộ `studio_worker` (chạy bằng `.venv` của repo). Commit; `web/dist` là commit riêng.

---

## Đợt 2: bốn Task chạy song song, sau khi Claude gộp đợt 1

Mỗi Task chỉ sửa tệp của mình. Cần sửa phần chung thì sửa nhỏ nhất có thể và ghi vào báo cáo. **Không commit `web/dist`**: Claude dựng lại sau khi gộp.

### Task 2: Dựng mới

Nhánh `feat/studio-create`. Tệp: `web/src/features/create/`, `studio_app/routers/create.py`, `studio_worker/create.py`. Dùng `vidgen.preprod.PreprodManager`.

- `GET /v1/create/sessions`: danh sách "Đang làm", mới nhất trước, kèm câu trạng thái như bản mẫu. `POST /v1/create/sessions`: tạo khung rỗng để tự viết (một cảnh trống, không có chữ mẫu của Hub). `GET|PATCH /v1/create/sessions/{slug}` (có `base`). Cảnh: thêm, xóa (hỏi lại, và có **Hoàn tác** ngay tại chỗ), sắp thứ tự bằng kéo và bằng bàn phím (Alt+↑/↓), duyệt.
- **Nhờ AI viết kịch bản:** tạo phiên trước, rồi `startChat` với đề bài gồm nội dung, khung hình, thời lượng, phong cách, giọng, và đường dẫn `projects/<slug>/preprod.json` cùng cách ghi cảnh vào đó. AI ghi xong thì trang Kịch bản tự hiện. "Chọn từ kho mẫu…" mở `#/kho-mau?loai=mau-video`; **Dựng theo mẫu** quay lại với mẫu đã chọn.
- **Theo nhịp video mẫu:** việc `dissect`, hiện số đo thật; **Viết kịch bản theo nhịp này** tạo khung cảnh cùng độ dài rồi `startChat`. Video mẫu chỉ là tham khảo nhịp (`role: style_sample`), không được đưa vào bản dựng.
- **Kịch bản:** đổi cảnh giữ nguyên chỗ đang gõ. "40 từ · khoảng 13,5 giây" tính bằng tốc độ đọc `preprod` đang dùng. **Nghe thử** dùng API giọng có sẵn của Studio, chỉ giọng chạy trên máy. Trang web: việc `shot`, chụp xong thành tệp của cảnh. AI tạo: chỉ lưu mô tả, không gọi dịch vụ.
- **Bản nháp:** việc `animatic`; ghi chú có mốc giờ và cảnh; bấm mốc là tới đúng chỗ; đổi bản nháp cũ và mới; `stale` khi `has_unrendered_changes`. **Chốt bản này** gọi `approve_revision`, rồi chụp `Projects.snapshot`, rồi `export_handoff_package(apply_to_source=True)`. `project.json` đã đổi ngoài Studio kể từ lần đọc thì dừng và hiện `.work-note` "Kịch bản gốc đã đổi ngoài Studio.", không ghi đè.
- **Dựng:** `POST /v1/videos/{slug}/check` chạy `RenderLane.check` ở nền. Hình chuyển động: `film.js`/`visual.js` thiếu hoặc còn là mẫu khởi tạo thì là `undrawn`, khóa nút dựng, **Nhờ AI vẽ hình**. Chi phí: liệt kê lượt tính phí; ô đồng ý gắn với đúng mã kế hoạch đang xem, kế hoạch đổi thì phải tích lại; `RenderLane` nhận sự đồng ý này mà không cần hội thoại. Chữ và vùng an toàn: đọc báo cáo `vidgen qa`, "Xem ảnh lỗi" hiện ảnh thật. Câu mở đầu: ghi `hook_variants`, dựng bằng `vidgen hooks` khi có từ hai câu được tích. Tiến độ ba chặng lấy từ `[n/6]`.
- Mở từ khung xem: **Kịch bản** và **Dựng lại** hoạt động với mọi project có sẵn, kể cả project làm tay. Trường Studio không hiểu phải còn nguyên sau khi chốt; test bằng bản sao vài project thật trong `projects/`.

### Task 3: Chỉnh video, Ghép clip và Bàn dựng

Nhánh `feat/studio-bench`. Tệp: `web/src/features/edit/{Edit,Bench,…}`, `studio_app/routers/edit.py`, `studio_worker/edit.py`. Dùng `edit_studio.timeline`, `beats`, `renderer`, `exporters`, `subtitles_asr`.

- Phiên nằm ở `work/edits/<id>/`: `edit-project.json` (định dạng `EditProject`, để AI và lệnh `edit_studio` dùng chung), `session.json`, `history/` (20 bản gần nhất), `proxy/`. Ghi nguyên tử. `GET /v1/edit/sessions` gồm cả phiên Shorts, sắp theo lần sửa.
- `POST /v1/edit/sessions {source|sources, cut_silence, captions, sfx, aspect, profile, mode, music|reference, length}` tạo phiên và việc chuẩn bị: bản xem thử H.264 cao 540 px với khung khóa dày để tua nhanh, sóng âm, cắt lặng, chép lời, âm thanh. Trong lúc chờ, Bàn dựng hiện `TaskCard`. Ghép theo nhịp nhạc dùng `build_beat_montage_project`, theo video mẫu dùng luồng `katana`.
- `GET|PUT /v1/edit/sessions/{id}` (có `base`). Hỏi lại mỗi 3 giây khi cửa sổ đang hiện để biết AI có sửa. `POST …/render`, `POST …/export {"format": "capcut|xml|fcpxml|srt"}`. CapCut đang mở hoặc chưa cài thì nói rõ. Dựng ra `output/<id>/`, kèm SRT, tự hiện trong Kho video.
- **Xem trước** ghép ngay trong trình duyệt từ bản xem thử: cắt, tốc độ, phóng, khung lấy hình, chèn hình ba bố cục, khung chữ, phụ đề đúng kiểu, màu bằng `css_filter`, âm thanh và nhạc đúng âm lượng. Hiệu ứng nặng thì vẽ gần đúng. Vạch phát theo `requestVideoFrameCallback`; lệch tiếng và hình dưới 80 ms.
- **Dòng thời gian:** chọn, kéo để dời, kéo mép để đổi độ dài, bám vào mép và vạch, phóng, cuộn theo vạch khi phát. Phím: Space, ←/→ một khung, Shift+←/→ một giây, S, Delete, Ctrl+Z, Ctrl+Y, Esc. Phím tắt không chạy khi đang gõ chữ. Cắt hoặc xóa đoạn video thì các lớp sau đó dời theo đúng chỗ. Đoạn ngắn nhất 0,2 giây. Hoàn tác được ít nhất 50 bước, mỗi lần kéo là một bước.
- **Đang chọn**, **Phụ đề**, **Phong cách** đủ mọi ô như bản mẫu. Sửa chữ phụ đề giữ mốc thời gian. Cảnh báo "Hình đứng yên" dùng `find_visual_fatigue_windows`, bấm là tới chỗ đó.
- **Biên tập** trong khung xem mở phiên có sẵn của bản đó, chưa có thì tạo mới.

### Task 4: Cắt Shorts và So sánh hai bản

Nhánh `feat/studio-shorts`. Tệp: `web/src/features/edit/{Shorts…}`, `web/src/features/video/Compare.tsx`, `studio_app/routers/shorts.py`, `studio_worker/shorts.py`. Dùng `edit_studio.shorts.ShortsManager`, `edit_studio.fetcher.render_ab_comparison`.

- `/v1/edit/shorts…`: nạp nguồn (`gpu`, báo tiến độ chép lời), tìm lại theo chủ đề mà không chép lời lần hai, thêm đoạn tự chọn, sửa đoạn, xuất nhiều đoạn (một đoạn lỗi không làm hỏng đoạn khác), mở một đoạn trong Bàn dựng (tạo phiên `work/edits` theo đúng định dạng của Task 3: ghi `edit-project.json` và `session.json`).
- Khung vàng kéo bằng chuột và phím mũi tên, đúng tỉ lệ 9:16; "Bám mặt người nói" thì khung khóa và đi theo điểm đo được; "Cả bảng" và "Bảng ở trên" vẽ đúng trong ảnh xem trước. Hai đầu khoảng kéo được và bám vào ranh giới câu; bấm một câu để phát từ đó. Cảnh báo ngữ cảnh lấy từ `boundary_warnings`, nút trong đó sửa đúng mốc.
- Danh sách lời nói 90 phút cuộn mượt, chỉ hiện đoạn quanh vùng chọn như bản mẫu.
- **So sánh:** hai video một đồng hồ, lệch dưới 80 ms, tự chỉnh khi trôi; khác độ dài thì bản ngắn dừng ở khung cuối; chọn nghe bên nào; đổi bản ở mỗi bên; mất tệp thì báo ở đúng bên đó. **Lưu thành video** là việc `compare`, ra `output/<key>/`.

### Task 5: Kho mẫu và Cài đặt máy

Nhánh `feat/studio-shelf`. Tệp: `web/src/features/assets/`, `web/src/features/settings/Machine.tsx`, `studio_app/routers/shelf.py`, `studio_worker/shelf.py`.

- `GET /v1/shelf`: âm thanh (`assets/sfx/manifest.json`), nhạc, kiểu phụ đề, màu, mẫu video, số đếm thật. Tên và mô tả tiếng Việt như bản mẫu, đặt cạnh dữ liệu gốc trong `edit_studio`, không chép vào React. Tệp tiếng phát qua `…/media/{id}`; mỗi lúc một tiếng, dừng khi rời trang; dùng chung quy tắc "một thứ phát" của Studio.
- Tìm không phân biệt dấu, hoa thường; áp cho loại đang mở. Tìm không ra thì có trạng thái trống như Kho video. **Thêm nhạc của tôi** chép tệp vào `input/studio/music/`; Bàn dựng và Ghép clip thấy ngay.
- **Clip minh họa:** `POST /v1/shelf/clips {"folder"}` là việc `broll-index`; hộp chọn thư mục mở bằng hộp thoại Windows từ `studio_worker` (`tkinter`), hủy thì không đổi gì. Tệp gốc giữ nguyên chỗ. `GET /v1/shelf/clips` trả `Source` với `ref: clip:<id>` cho hộp chọn tệp.
- **Màu:** hai nửa ảnh dùng `css_filter`; ảnh mẫu lấy khung từ video của người dùng nếu có, không thì ảnh kèm theo.
- **Máy này:** gom `voice_studio doctor`, `edit_studio doctor`, `vidgen doctor` thành các dòng ngắn; không hiện đường dẫn hay khóa. **Bộ nhớ đệm giọng đọc:** số thật từ `prune_takes_cache(dry_run=True)`, nút ghi đúng dung lượng sẽ dọn, hỏi lại trước khi xóa, giữ bản đã ghim.

---

## Đợt 3: Claude QA, Codex sửa

- [ ] Claude gộp, dựng `web/dist`, chạy mọi bộ test.
- [ ] Claude chụp ứng dụng thật ở đúng danh sách màn trong `shots.mjs`, đặt cạnh bản mẫu. Lệch quá 2 px mà không có lý do là lỗi.
- [ ] Claude thử tay năm điểm Review Focus với video thật, bằng dữ liệu tạm.
- [ ] Lỗi ghi vào một danh sách có bước tái hiện và mức độ, gửi Codex sửa, rồi Claude QA lại. Lặp tới khi sạch.
- [ ] Người dùng xem thử. Đồng ý thì đẩy lên, mở PR vào `master`.

## Báo cáo của mỗi Task

Mã commit cuối, việc đã làm, kết quả từng bộ test (số thật), chỗ khác bản mẫu và lý do, câu hỏi, rủi ro còn lại. Không báo "xong" cho phần chưa chạy thử trên trình duyệt.
