# Studio một giao diện — Implementation Plan

> **For agentic workers:** Làm đúng Task được giao, theo từng bước (`- [ ]`). Không tự làm Task khác.

**Goal:** Còn một giao diện chính, dễ nhìn, dễ quản lý: 5 mục có chữ, một trang Video quản lý mọi bản dựng. Mã giao diện nằm ở `web/`, tách khỏi phần giọng.

**Architecture:** `studio_app` là máy chủ chính ở cổng 8010, phục vụ `web/dist` và gắn API giọng của `voice_studio`. `voice_studio` chỉ còn engine, CLI và API. `preprod.py`, `animatic.py` về `vidgen`. `studio_hub` (8888) vẫn chạy nhưng ngừng nhận tính năng mới.

**Tech Stack:** Python 3.12, FastAPI, SQLite, React 18, TypeScript, Tailwind 4, Vite, Vitest, Playwright.

**Spec:** Phần "Thiết kế" bên dưới. Nền có sẵn: [kế hoạch Studio chat](2026-12-22-studio-chat-lam-video.md). Kế hoạch này thay **Task 7** của nó (điều hướng, trang Video), trừ mục Bộ não trong Cài đặt.

## Thiết kế

Hiện thanh bên có 10 biểu tượng ngang hàng, không có chữ, và không có chỗ xem lại video đã dựng.

Giao diện do Claude thiết kế, nằm ở [bản mẫu bấm được](../../mockups/studio/index.html). **Khi sơ đồ dưới đây khác bản mẫu thì theo bản mẫu.**

```text
┌────────┬────────────────────────────────────────────────────────────┐
│   ▣    │ Video                         [Tìm video…]  [Mới nhất ▾]   │
│        │ Tất cả 48 · Đã xong 31 · Bản nháp 9 · Chưa dựng 8   Kênh ▾ │
│  💬    │ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐             │
│Trò     │ │ 9:16 │ │ 9:16 │ │ 9:16 │ │ 9:16 │ │ 9:16 │             │
│chuyện  │ │ ảnh  │ │      │ │      │ │      │ │      │             │
│  ▷     │ └──────┘ └──────┘ └──────┘ └──────┘ └──────┘             │
│Video   │ Tên video                                                  │
│  🎙    │ 22/12 · 4 bản                                              │
│Giọng   ├────────────────────────────────────────────────────────────┤
│đọc     │ Giọng đọc:  Tạo giọng │ Kho giọng │ Phát âm │ Hiệu ứng │ …  │
│  🔧    │ (mục con là hàng tab ở đầu trang, luôn thấy đủ)            │
│Công cụ │                                                            │
│  ⚙     │                                                            │
│Cài đặt │                                                            │
└────────┴────────────────────────────────────────────────────────────┘
```

| Mục chính (id nhóm) | Biểu tượng lucide | Trang con, theo thứ tự (id trang) |
|---|---|---|
| Trò chuyện (`tro-chuyen`) | `MessageSquare` | `tro-chuyen` |
| Video (`video`) | `Clapperboard` | `video` (mới) |
| Giọng đọc (`giong-doc`) | `Mic` | Tạo giọng `tao-giong`, Kho giọng `kho-giong`, Phát âm `phat-am`, Hiệu ứng `hieu-ung`, Lồng tiếng `long-tieng`, Dự án giọng `du-an` |
| Công cụ (`cong-cu-nhom`) | `Wrench` | Công cụ `cong-cu`, Mô hình `mo-hinh` |
| Cài đặt (`cai-dat`) | `Settings` | `cai-dat` |

- `so-ab` vẫn ẩn khỏi thanh bên. Khi mở, nó sáng mục Giọng đọc.
- Từ 1024 px: thanh bên trái rộng 88 px, biểu tượng 20 px, chữ 12 px ngay dưới. Dưới 1024 px: thanh dưới đáy màn hình, đủ 5 mục có chữ, không xuống dòng ở 320 px.
- Nhóm có từ hai trang trở lên thì hiện hàng tab. Màn hẹp thì hàng tab cuộn ngang và tự đưa tab đang mở vào vùng thấy.
- `/studio/` không kèm trang thì mở **Trò chuyện**.
- Giữ nguyên bảng màu, font, mức dùng màu vàng, tên ViVoice Studio và logo theo `DESIGN.md` của web.

## Global Constraints

- Nhánh tích hợp `refactor/studio-web-app`, gốc `master` 060754a. Mỗi worker mở nhánh riêng từ nhánh tích hợp. **Không push, không mở PR, không gộp.**
- Không đụng checkout chính `C:\Users\ADMIN\Documents\ChatGPT\gen-video`: phiên khác đang làm ở đó. Được đọc `output/` và `work/` của nó để thử, không ghi.
- Địa chỉ `http://127.0.0.1:8010/studio/`, mọi đường dẫn `#/…` và mọi API `/v1/*`, `/bank*`, `/health` giữ nguyên.
- Ranh giới import theo `docs/KIEN-TRUC-GOI.md`: `voice_studio` không import `studio_app`; `studio_app` không import `vidgen`, `edit_studio`; `vidgen` chỉ import `media_common`, `voicecard`.
- Không cài gói Python vào `D:\AI\VoiceStudio\.venv`. Không thêm gói npm.
- Không để lại lớp nối tương thích ở đường dẫn cũ. Sửa hết nơi gọi. Tài liệu kế hoạch cũ trong `docs/superpowers/` và `docs/KE-HOACH-*` là lịch sử, để nguyên.
- Dời tệp bằng `git mv`, commit dời riêng với commit sửa nội dung để giữ lịch sử.
- Cổng cho worker: 7891–7899 và 41973. Không đụng tiến trình ở 7865, 7866, 7867, 7890, 8010, 8765, 8888. Khi chạy máy chủ thử, đặt `VOICE_STUDIO_ROOT` vào thư mục tạm.
- Không gọi AI thật, không dùng GPU, không gọi dịch vụ mạng trả phí.
- RAM trống dưới 8 GB thì chờ. Vitest `--maxWorkers=1 --no-file-parallelism`, Playwright `--workers=1`.
- Chữ trên màn hình bằng tiếng Việt. Commit Conventional Commits tiếng Anh. Stage theo đường dẫn. Không commit `work/`, `output/`, `input/`.

## Review Focus

1. **Mở Studio lần hai khi bản đầu đang chạy** (Hub, bấm đúp tệp `.bat`): `Store.interrupt_pending` sẽ đánh dấu "bị ngắt" mọi lượt chat của bản đầu → bản thứ hai không được khởi động, chỉ mở trang đang chạy (Task 1).
2. **Người dùng chạy `vs.ps1 serve` rồi mở `/studio/`** → thấy câu chỉ cách mở Studio, không phải lỗi 404 trống (Task 1).
3. **Tên video có dấu, khoảng trắng, đường dẫn dài** → vẫn xem, tải và mở thư mục được (Task 3).
4. **Tệp video bị xóa hoặc đang ghi dở khi trang đang mở** → thẻ báo "Không còn tệp", cả trang không lỗi (Task 3, 4).
5. **Đường dẫn cũ đã lưu** (`#/kho-giong?voice=…`, `#/so-ab?session=…`, `#/du-an?slug=…`) → mở đúng trang, sáng đúng nhóm (Task 4).

---

## Đợt 1: ba Task chạy song song

### Task 1: `web/` ở gốc, `studio_app` là máy chủ chính

Nhánh `refactor/studio-web-t1-server`.

**Files:**
- Move: `voice_studio/web/` → `web/`; lớp `StudioFiles` từ `voice_studio/library/api.py` → `studio_app/web.py`
- Create: `run_studio.bat`, `studio_app/tests/test_web.py`, `studio_app/tests/test_launch.py`
- Delete: `voice_studio/run_studio_next.bat`
- Modify: `voice_studio/server.py`, `voice_studio/cli.py`, `studio_app/{app,__main__}.py`, `studio_hub/{jobs,inventory}.py`, `tools/run_tests.py`, `.gitattributes`, `.gitignore`, `pyproject.toml`, test liên quan, `docs/KIEN-TRUC-GOI.md`, `docs/VOICE-STUDIO-HUONG-DAN.md`, `README.md`, `AGENTS.md`, `CLAUDE.md`, `voice_studio/README.md`, `web/README.md`

**Interfaces — Produces:**
- `voice_studio.server.create_app() -> FastAPI`: ứng dụng API đầy đủ, mỗi lần gọi trả một đối tượng mới. `voice_studio.server.app = create_app()` vẫn còn cho `serve` và test. `server._pipeline` vẫn là biến module để test thay được.
- `studio_app.app.app`: tạo từ `create_app()`, thêm chat, video, MCP, `ChatGuard`, `/studio` và chuyển hướng `/` → `/studio/`. Import `studio_app` không làm đổi `voice_studio.server.app`.
- `studio_app.web.StudioFiles(directory: Path)`.
- `python -m studio_app [--port 8010] [--no-browser] [--repo PATH]`.

- [ ] **Step 1:** Commit dời: `git mv voice_studio/web web`, sửa `.gitattributes`, `.gitignore`, `pyproject.toml`, đường dẫn mount. `npm ci`, `npm run build`: `git status` không được báo đổi trong `web/dist`.
- [ ] **Step 2:** Test trước: `voice_studio.server.app` không có route `/studio`, `GET /` trả 200 kèm chữ `python -m studio_app`, và `GET /studio/` cũng trả trang chỉ dẫn này với mã 404. `studio_app.app.app` trả giao diện ở `/studio/`, chuyển hướng `/`, và `studio_app.app.app is not voice_studio.server.app`. Chạy đủ test cookie, `Host`, `Origin` cũ.
- [ ] **Step 3:** Cài `create_app()`. Route trong `server.py` chuyển sang `APIRouter`, `server_status` lấy kho việc qua `request.app.state`. Vòng đời của hàng việc giọng và của chat đều phải chạy khi khởi động `studio_app`.
- [ ] **Step 4:** Khóa một bản chạy: `python -m studio_app` giữ khóa tệp ở `state_dir()/studio/app.lock` **trước khi** mở `Store`, ghi cổng đang chạy vào tệp cạnh nó. Khi khóa đã có người giữ, in địa chỉ đang chạy, mở trình duyệt (trừ `--no-browser`) và thoát mã 0. Khóa phải tự nhả khi tiến trình chết đột ngột. Test bằng hai tiến trình thật: lượt chat `running` của bản đầu vẫn `running` sau khi mở bản hai; giết bản đầu thì bản hai mở được. Cổng bận bởi chương trình khác thì báo rõ cổng và cách đổi.
- [ ] **Step 5:** `voice_studio studio` và `voice_studio ui` (khi lựa chọn là `next`) chạy `python -m studio_app` bằng tiến trình con, theo cách `vidgen ui` gọi `studio_hub` (`media_common.proc`). Cổng mặc định của hai lệnh này ở chế độ `next` là 8010; Gradio giữ 7865. `--host` ngoài `127.0.0.1`/`localhost` thì từ chối bằng một câu tiếng Việt. `voice_studio serve` giữ nguyên, chỉ có API.
- [ ] **Step 6:** Hub: nút mở ViVoice ở chế độ `next` và nút khởi động API cùng dùng `studio_app` ở 8010, không mở tiến trình thứ hai. Chế độ Gradio không đổi. `run_studio.bat` ở gốc dùng lại các biến môi trường của `run_studio_next.bat`.
- [ ] **Step 7:** `tools/run_tests.py` thêm bộ `web`. Mặc định chạy `tsc --noEmit` rồi `npm test`; `--integration` chạy `npm run build` vào thư mục tạm, hoặc bản build có sẵn, rồi `npm run e2e`. Tham số pytest sau `--` không truyền cho bộ này. Thiếu Node hoặc `web/node_modules` thì `SKIP` kèm lệnh cần chạy. Có test trong `tests/`.
- [ ] **Step 8:** Cập nhật tài liệu. Trong `docs/KIEN-TRUC-GOI.md`, thêm `web/` và ghi: tính năng giao diện mới chỉ vào `web/` + `studio_app`, `studio_hub` chỉ sửa lỗi. `git grep -n "voice_studio/web\|run_studio_next"` chỉ còn kết quả trong tài liệu lịch sử.
- [ ] **Step 9:** Chạy các bộ `contracts`, `studio_hub`, `voice_studio`, `studio_app`, `web` và e2e. Commit.

### Task 2: Tiền kỳ và animatic về `vidgen`

Nhánh `refactor/studio-web-t2-preprod`.

**Files:**
- Move: `studio_hub/{preprod,animatic}.py` → `vidgen/{preprod,animatic}.py`; `studio_hub/tests/test_preprod.py` → `vidgen/tests/test_preprod.py`
- Modify: `studio_hub/{server,inventory}.py`, `studio_hub/tests/test_long_to_shorts.py`, `docs/KIEN-TRUC-GOI.md`

**Interfaces — Produces:** `vidgen.preprod.PreprodManager(projects_root=None, work_root=None, vs_root=None, vs_python=None, *, file_url=None, vtt_url=None)`; `check_local_voice_readiness(..., file_url=None)`. Hai hàm `Callable[[Path | str | None], str | None]`; mặc định trả đường dẫn tệp dạng chuỗi, hoặc `None` khi đầu vào là `None`. Hub truyền `inventory.file_url`, `inventory.vtt_url`.

- [ ] **Step 1:** Trước khi dời, ghi lại JSON của `/api/bootstrap`, `/api/preprod/list`, `/api/preprod/session` và một lần dựng animatic trên project mẫu trong thư mục tạm.
- [ ] **Step 2:** `git mv`, commit riêng. Bỏ import `studio_hub` khỏi hai module. Gốc repo và gốc ViVoice lấy từ nơi `vidgen`/`media_common` đang có, không chép hằng số mới nếu đã tồn tại.
- [ ] **Step 3:** Test cần `create_server` hoặc `JobManager` thì ở lại `studio_hub/tests/test_preprod_api.py`. Phần còn lại sang `vidgen/tests`. Tổng số test không giảm.
- [ ] **Step 4:** So JSON với Step 1: giống nhau, trừ mã thời gian và mã ngẫu nhiên.
- [ ] **Step 5:** Chạy `contracts`, `vidgen`, `studio_hub`. Commit `refactor(vidgen): own preproduction and animatic`.

### Task 3: API kho video

Nhánh `feat/studio-web-t3-library-api`.

**Files:**
- Create: `studio_app/library.py`, `studio_app/routers/library.py`, `studio_app/tests/test_library_api.py`
- Modify: `media_common/video_library.py`, `media_common/tests/test_video_library.py`, `studio_app/app.py` (chỉ thêm `include_router`), `studio_app/store.py` nếu cần

**Interfaces — Produces:**
- `media_common.video_library.scan(root: Path, log=print) -> list[dict]`: trả cùng danh sách `refresh` đang dùng, dùng chung khóa và `cache.json`, **không** tạo hay sửa liên kết trong `output/00 - Kho video`.
- `GET /v1/videos-library` →

```json
{"items": [{"key": "empire-suez", "title": "Kênh đào Suez", "channel": "Empire", "slug": "empire-suez",
  "status": "done", "aspect": "9:16", "updated": 1766412345.0, "building": false,
  "versions": [{"id": "<hex>", "name": "empire-suez.mp4", "kind": "Video", "duration": 62, "width": 1080,
    "height": 1920, "size_mb": 18.4, "updated": 1766412345.0, "url": "/v1/videos-library/media/<hex>",
    "poster": "/v1/videos-library/media/<hex>/poster", "srt": "/v1/videos-library/media/<hex>/srt"}]}],
 "refreshing": false, "error": null}
```

- `POST /v1/videos-library/refresh` → 202. `GET …/media/{id}` (hỗ trợ `Range`, `?download=1`), `…/poster`, `…/srt`. `POST …/media/{id}/reveal` mở File Explorer và chọn tệp.
- `status`: `done` khi có bản `Video`; `draft` khi chỉ có loại khác; `todo` khi có `projects/<slug>/project.json` mà chưa có bản nào. `slug` là `null` khi không có project tương ứng. `building` lấy từ hàng dựng đang chạy.

- [ ] **Step 1:** Test với tệp giả: gộp nhiều bản vào một video; đủ ba trạng thái; tên có dấu, khoảng trắng, `&`, `#`; project hỏng JSON không làm hỏng danh sách; `scan` không ghi vào `output/`.
- [ ] **Step 2:** Danh sách trả ngay từ kết quả lưu gần nhất, quét chạy nền, mỗi lúc chỉ một lượt. Lần đầu chưa có gì thì `items: []`, `refreshing: true`. Lỗi quét vào `error`, không làm mất danh sách cũ. Dừng máy chủ thì lượt quét dừng gọn.
- [ ] **Step 3:** Test an toàn: `id` là mã băm của đường dẫn tương đối, chỉ nhận mã có trong chỉ mục. Kiểm lại tệp vẫn nằm trong `output/` hoặc `exports/`, không phải symlink hay junction. Tệp đã mất trả 404 với "Không còn tệp". `reveal` dùng danh sách tham số, không qua shell, và phải qua `ChatGuard` (tiền tố `/v1/videos` đã được chặn; thêm test sai `Origin` và thiếu cookie).
- [ ] **Step 4:** Đo trên `output/` thật của checkout chính ở chế độ chỉ đọc, `cache.json` đặt ở thư mục tạm: ghi thời gian lần đầu, lần sau và cỡ JSON. JSON không chứa ảnh base64.
- [ ] **Step 5:** Chạy `contracts`, `media_common`, `studio_app`. Commit `feat(studio): add video library API`.

---

## Đợt 2: sau khi người tích hợp gộp đợt 1

### Task 4: Dựng giao diện đúng theo bản mẫu

Nhánh `feat/studio-web-t4-ui`.

**Claude đã thiết kế xong. Việc của Task này là đưa bản mẫu vào mã thật, không thiết kế lại.**

- Bản mẫu: `docs/mockups/studio/index.html` (bấm được). Mở `?theme=light`, `?state=loading|empty|error|missing|building|player`, rồi `#/video?key=<key>`.
- `docs/mockups/studio/studio.css` là nguồn chuẩn cho CSS. Mục 1–2 chép nguyên vào `src/shell/shell.css`, mục 3–6 vào `src/features/video/Videos.css`. `.setting-row`, `.segments button` và `.editor header .search` đặt cạnh trang Cài đặt và Tạo giọng. Không đổi giá trị, không thêm màu, bóng, bo góc hay cỡ chữ.
- `mock.js` là chuẩn cho cấu trúc HTML, tên class, câu chữ, thứ tự, `aria-*` và biểu tượng. Phần mã vẽ trang của nó thì không dùng lại; viết bằng React.
- `base.css` là bản chụp CSS hiện có để bản mẫu tự chạy, không chép vào `web/`. Khi thêm `.rail`, xóa mọi luật `nav …` cũ trong `index.css`, nếu không hàng tab sẽ thành cột dọc.
- Nội dung các trang cũ (Trò chuyện, sáu trang Giọng đọc, Công cụ, Mô hình, phần còn lại của Cài đặt) giữ nguyên. Chỉ đổi khung bao quanh.
- Chỗ nào bản mẫu không nói tới, hoặc làm đúng bản mẫu thì hỏng chức năng: **dừng phần đó, ghi câu hỏi kèm ảnh trong báo cáo.** Không tự chọn phương án.

**Files (cấu trúc đích của `web/src/`):**

| Thư mục | Chứa |
|---|---|
| `shell/` | `AppFrame`, `nav`, `route` (từ `app.tsx`), `PageTabs`, `PageState`, `shell.css` |
| `features/chat/` | `Chat.tsx`, `Chat.css`, `chat/*`, `api/chat.ts` |
| `features/video/` | `Videos.tsx`, `Videos.css`, `VideoCard.tsx`, `VideoViewer.tsx`, `api.ts` |
| `features/voice/` | Tạo giọng, Kho giọng, Phát âm, Hiệu ứng, Lồng tiếng, Dự án giọng, So A/B, cùng thành phần và API của chúng |
| `features/tools/`, `features/settings/` | Công cụ, Mô hình; Cài đặt |
| `shared/` | thứ được từ hai nhóm trở lên dùng: `api.ts`, `jobs.ts`, `Player.tsx`… |
| `test/` | giữ nguyên chỗ |

Một nhóm trong `features/` không import nhóm khác; dùng chung thì đưa vào `shared/`. Thêm một test nhỏ kiểm quy tắc này.

**Interfaces — Consumes:** API Task 3. **Produces:** `NAV: Group[]` với `Group = {id, label, icon, pages: PageDef[]}`; `findPage(id): PageDef`; `groupOf(id): Group`.

- [ ] **Step 1:** Commit dời tệp, chưa đổi hành vi. Vitest và e2e cũ xanh.
- [ ] **Step 2:** Test trước cho điều hướng: đủ 5 mục đúng nhãn, đúng thứ tự; mọi id trang cũ mở đúng trang và sáng đúng nhóm, giữ tham số; bấm một nhóm mở trang con dùng gần nhất, lần đầu mở trang con đầu tiên; `/studio/` và id lạ mở Trò chuyện. Test cũ vào `/studio/` để tạo giọng thì đổi sang `/studio/#/tao-giong`.
- [ ] **Step 3:** Khung chung theo mục 1, 2, 6 của `studio.css`. Từ 1024 px là cột trái 88 px; dưới 1024 px là thanh dưới đáy, trình phát âm thanh nằm ngay trên thanh này. Hàng tab tự đưa tab đang mở vào vùng thấy. Trang có tab giữ `h2` dạng `sr-only`; nút ở đầu trang giữ chỗ bên phải. Dưới 1024 px nút đổi màu nằm trong Cài đặt, mục "Màu giao diện". Nội dung đang nhập dở (lời đọc, tin nhắn) không mất khi đổi mục rồi quay lại.
- [ ] **Step 4:** Trang Video theo `videoPage` và `card`. Tìm không phân biệt dấu và hoa thường, cả tên lẫn `key`. Trạng thái, kênh, sắp xếp, từ khóa nằm trên địa chỉ trang để tải lại vẫn còn. Số đếm tính trên toàn kho. Ngày lấy từ `updated`, theo giờ máy.
- [ ] **Step 5:** Khung xem theo `viewer`: từ 1100 px là cột phải 416 px, lưới bên trái vẫn dùng được; nhỏ hơn là `dialog` toàn màn hình. Esc hoặc nút Đóng trả tiêu điểm về thẻ. `#/video?key=…` mở thẳng khung xem. Bấm phiên bản thì đổi video, thông số và ba nút tải theo phiên bản đó. Tên phiên bản theo `versionName`. Đổi SRT sang WebVTT ngay trong trình duyệt để hiện phụ đề. Mỗi lúc chỉ một thứ phát: mở video thì dừng trình phát giọng và ngược lại.
- [ ] **Step 6:** **Chat để sửa** / **Chat để dựng** mở hội thoại mới, điền sẵn `Sửa video “<tên>” (projects/<slug>): ` hoặc `Dựng video …`, con trỏ ở cuối, không tự gửi. Ô nhập đang có nháp thì giữ nháp và chèn câu này lên đầu. `slug` là `null` thì điền tên tệp thay cho `projects/<slug>`. **Video mới** mở hội thoại mới, giữ nháp đang có.
- [ ] **Step 7:** Trạng thái theo bản mẫu: đọc lần đầu (`items` rỗng và `refreshing`), trống, không khớp bộ lọc, lỗi, mất tệp, đang dựng. Có lỗi nhưng còn danh sách cũ thì vẫn hiện danh sách. Phiên bản tải lỗi 404 thì báo mất tệp ở đúng phiên bản đó. Chấm vàng ở mục Video hiện trên mọi trang khi có video đang dựng. Hỏi lại kho mỗi 3 giây khi `refreshing`, mỗi 10 giây khi có video đang dựng, còn lại chỉ khi mở trang Video hoặc cửa sổ được chọn lại; không hỏi khi cửa sổ bị ẩn. Danh sách 200 video vẫn cuộn mượt, ảnh tải trễ.
- [ ] **Step 8:** So với bản mẫu. Chạy `docs/mockups/studio/shots.mjs` (mỗi màu một tiến trình), rồi chụp ứng dụng thật ở **đúng danh sách màn, trạng thái, cỡ và màu trong tệp đó**, dùng dữ liệu giả lấy từ `data.js` và `posters/`. Ghép từng cặp mẫu | thật vào `%TEMP%\studio-web-t4\`. Tự xem từng cặp. Vị trí và kích thước của thanh bên, tab, đầu trang, bộ lọc, thẻ, khung xem và nút không lệch quá 2 px. Mọi khác biệt còn lại phải được liệt kê kèm lý do.
- [ ] **Step 9:** Cập nhật `web/DESIGN.md` (điều hướng, hàng tab, thẻ video, khung xem) đúng theo bản mẫu. Chạy bộ `web`, toàn bộ e2e và `studio_app`. Commit mã, rồi `build(web): refresh studio bundle` riêng cho `web/dist`.

### Task 5: QA độc lập và bàn giao (người tích hợp điều phối)

- [ ] **Step 0:** Claude so từng cặp ảnh mẫu | thật của Task 4. Lệch thì trả lại Codex sửa.
- [ ] **Step 1:** Codex khác QA trên bản đã gộp: chạy mọi bộ test, thử năm điểm Review Focus bằng tay trên trình duyệt, so từng trang cũ với `master` để tìm chức năng bị mất.
- [ ] **Step 2:** Lỗi thì sửa rồi QA lại, tối đa ba vòng.
- [ ] **Step 3:** Người dùng xem ảnh và bản chạy thử, sau đó mở PR vào `master`.

---

## Việc kế tiếp, có kế hoạch riêng

**Tách `projects/` thành repo riêng.** Làm sau khi PR này vào `master`. Hiện `projects/skyrelay` đang có sửa đổi chưa commit của phiên khác. Phải chốt trước: tên và quyền của repo mới, 39 script đang import mã lõi, và các project mẫu giữ lại cho test.
