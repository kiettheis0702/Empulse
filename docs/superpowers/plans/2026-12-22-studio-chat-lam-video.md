# Studio chat làm video — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mở một trang web trên máy, chat để làm hoặc sửa bất kỳ video nào, xem kết quả và chỉ vào chỗ cần sửa ngay tại đó, không cần mở Claude Code.

**Architecture:** Gói mới `studio_app` gắn thêm phần chat, dựng video và MCP vào ứng dụng ViVoice ở cổng 8010. `studio_app` điều khiển Claude Code, Codex hoặc Antigravity đã cài sẵn trên máy qua một lớp nối chung. AI làm việc ngay trong repo như khi chat ở terminal. Giao diện React hiện có (`voice_studio/web`) thêm trang Trò chuyện, khung xem video và trang Video.

**Tech Stack:** Python 3.12 (venv ViVoice, FastAPI, SQLite, SSE), React 18 + TypeScript + Tailwind 4, `claude -p` stream-json, `codex app-server`, `agy acp`, MCP qua HTTP.

**Spec:** Phần "Thiết kế" ngay dưới. **Kế hoạch đi kèm:** [Đọc đúng chữ cho mọi video](2026-12-22-vivoice-llm-first.md) (gọi tắt là *kế hoạch Giọng*).

---

## Thiết kế

### Người dùng thấy gì

```text
┌────┬──────────────┬───────────────────────────────┬──────────────────────────┐
│ ▣  │ + Video mới  │ Tuyển sinh Luật 2027   Claude▾ │ Xem · Kịch bản · Phiên bản│
│Chat│ Tuyển sinh…  │                               │  ┌──────────┐            │
│ ▷  │ ● đang dựng  │ Bạn: làm video 60s từ bài này │  │          │  Cảnh 1    │
│Vid │ Suez         │ AI: Có 3 hướng hình…          │  │  9:16    │  Cảnh 2 ◀  │
│ ♪  │ Mai Unit 3   │   (A) (B) (C)  ← bấm chọn     │  │  video   │  Cảnh 3    │
│Gg  │              │ AI: ▸ Viết kịch bản      xong │  │          │            │
│ ⚙  │              │     ▸ Dựng nháp  ███░ cảnh 4/9│  └──────────┘            │
│    │              │ [ảnh khung hình] [video nháp] │  0:23 ──●─────── 1:02    │
│    │              │ ┌───────────────────────────┐ │  [Sửa chỗ này]           │
│    │              │ │ Nhắn… 📎            Gửi/Dừng│ │  [Dựng bản đẹp] [Tải về]│
└────┴──────────────┴───────────────────────────────┴──────────────────────────┘
```

Một vòng làm việc:
1. Gõ ý tưởng, dán link, hoặc thả tệp (video, ảnh, ghi âm, SRT).
2. AI hỏi khi cần chọn, câu trả lời là nút bấm. AI viết kịch bản, dựng nháp. Tiến độ hiện từng bước.
3. Nháp hiện ở khung xem. Dừng ở giây 23, bấm **Sửa chỗ này**, gõ "chữ to quá". Tin nhắn tự kèm tên cảnh, mốc giây và ảnh khung hình.
4. Hài lòng thì bấm **Dựng bản đẹp**. Bản cũ còn trong **Phiên bản**, quay lại được.
5. Đóng trình duyệt, mai mở lại: hội thoại, video và việc đang chạy vẫn còn.

### Quyết định

| Việc | Chọn | Vì sao |
|---|---|---|
| Đặt ở đâu | Mở rộng giao diện ViVoice, một cổng 8010 | Người dùng muốn 1 cổng. Phần này đã có React, hàng đợi, trình phát, đã chỉnh đẹp. Studio Hub (8888) là một tệp JS 6.096 dòng, khó mở rộng |
| Bộ não | Claude Code mặc định. Đổi được sang Codex hoặc Antigravity theo từng hội thoại | Người dùng yêu cầu linh hoạt, bản thân dùng Claude |
| Cách gọi AI | Chạy CLI đã đăng nhập sẵn trên máy | Dùng luôn skill, `CLAUDE.md`, trí nhớ của dự án. Không cần khoá API |
| Dựng video | AI gọi công cụ MCP `video_build`, máy chủ chạy | Có tiến độ, xếp hàng, chặn dịch vụ trả phí, không phụ thuộc thời gian chờ lệnh của từng CLI |
| Studio Hub 8888 | Giữ nguyên trong kế hoạch này | Chỉ bỏ khi trang mới làm được hết phần người dùng đang dùng |

**Đã cân nhắc và loại:** viết lại từ Studio Hub (phải làm lại giao diện từ đầu); gọi thẳng API của hãng (tốn tiền theo lượt, mất skill và công cụ có sẵn); nhúng giao diện chat có sẵn (không có khung xem video theo cảnh).

### Đã thử thật ngày 22/12/2026

| | Claude 2.1.354 | Codex 0.179.0 | Antigravity `agy` 1.6.1 |
|---|---|---|---|
| Lệnh | `claude -p` stream-json hai chiều | `codex app-server` (JSONL) | `agy acp` (JSON-RPC) |
| Nhiều lượt trong một tiến trình | đạt | đạt | đạt |
| Trả chữ dần | đạt | đạt | đạt, đoạn dài |
| Dừng giữa chừng rồi chat tiếp | đạt | đạt | dừng đạt; chat tiếp sau khi dừng chưa thử |
| Hỏi quyền | đạt | đạt | **tự ghi tệp, không hỏi** |
| AI hỏi có nút chọn | đạt | có trong giao thức, chưa thử | chưa thử |
| Gửi ảnh | đạt | chưa thử | có khai báo, chưa thử |
| Mở lại hội thoại cũ | đạt | có trong giao thức, chưa thử | có khai báo, chưa thử |

- Với `--setting-sources project`, Claude vẫn nhận `CLAUDE.md` của dự án và của người dùng, trí nhớ, skill trong repo; không nạp plugin cá nhân (superpowers).
- `claude -p` đăng nhập bằng gói thì trừ vào hạn mức gói ([Anthropic, 30/10/2026](https://support.claude.com/en/articles/15036540)). Có `ANTHROPIC_API_KEY` trong môi trường thì bị tính tiền API, nên phải gỡ biến này.
- Trang này chỉ phục vụ chủ máy, trên chính máy đó. Không mở cho người khác dùng bằng gói của chủ máy: [Anthropic không cho sản phẩm bên thứ ba cung cấp đăng nhập claude.ai](https://code.claude.com/docs/en/agent-sdk/overview).

### Quyền của AI

Ba chế độ, chọn ở ô nhập, mặc định **Tự làm**.

| Hành động | Tự làm | Hỏi trước |
|---|---|---|
| Đọc tệp trong repo và kho giọng, tra web | chạy | chạy |
| Ghi trong `projects/`, `work/`, `output/`, `exports/`, `input/studio/` | chạy | hỏi |
| Lệnh dựng video, FFmpeg, `git status/diff/log` | chạy | hỏi |
| Sửa mã nguồn, `templates/`, `skills/`, kho giọng | hỏi | hỏi |
| Xoá tệp, cài gói, commit, push, tắt tiến trình, ghi ngoài repo | hỏi | hỏi |
| Dịch vụ trả phí (theo `vidgen plan --json`) | hỏi, kèm danh sách lượt gọi | hỏi |
| Đọc `.env`, tệp khoá, cookie | chặn | chặn |

Chế độ thứ ba, **Chỉ bàn**: AI đọc và đề xuất, không ghi gì.

Antigravity hiện không hỏi quyền khi ghi tệp. Nếu Task 8 không tìm được cách bắt nó hỏi, giao diện ghi rõ "Antigravity tự chạy, không hỏi trước" và chỉ bật sau khi người dùng xác nhận.

## Global Constraints

- **Dùng cho mọi video.** Không tên kênh trong code, gợi ý mặc định hay lời nhắc hệ thống.
- Base `master` 5572fbd. Nhánh tích hợp `feat/studio-chat`. PR vào `master`. Worker không push.
- `studio_app` chỉ import `voice_studio`, `media_common`, `voicecard`. Gọi `vidgen`, `edit_studio` bằng tiến trình con với `.venv\Scripts\python -X utf8`. `voice_studio` không import `studio_app`.
- Không cài gói Python vào `D:\AI\VoiceStudio\.venv`. MCP, SSE và ACP viết bằng thư viện chuẩn và FastAPI. Gói npm mới được phép: `react-markdown`, `remark-gfm`.
- Chỉ nghe trên `127.0.0.1`. Không có cờ mở ra mạng ngoài.
- Dữ liệu chat ở `state_dir()/studio/` (`VOICE_STUDIO_ROOT/state/studio`). Test dùng thư mục tạm.
- Test không gọi AI thật: dùng CLI giả phát lại bản ghi trong `studio_app/tests/fixtures/`. Chỉ Task 11 dùng AI thật.
- Cổng cho worker: 7890–7899. Không đụng tiến trình trên 7865, 7866, 7867, 8010, 8765, 8888. Khởi động 8010 cần người dùng đồng ý.
- Kiểm RAM trống ≥ 8 GB trước việc nặng. Vitest `--maxWorkers=1 --no-file-parallelism`, Playwright `--workers=1`.
- Giao diện theo `voice_studio/web/DESIGN.md` và skill impeccable: giữ màu, font, nét biểu tượng hiện tại. Chữ trên màn hình bằng tiếng Việt.
- `voice_studio/web/dist` chỉ người tích hợp build và commit.
- Stage theo đường dẫn. Commit Conventional Commits tiếng Anh. Không commit `work/`, `output/`, `input/`.

## Review Focus

1. **Trang web lạ gửi lệnh tới cổng 8010** khiến AI chạy lệnh trên máy → từ chối nếu sai `Host`, `Origin` hoặc thiếu cookie (Task 1).
2. **Máy chủ tắt giữa lượt chat hoặc giữa lúc dựng** → mở lại thấy "bị ngắt", có nút tiếp tục, không còn tiến trình mồ côi (Task 1, 4).
3. **Hai hội thoại cùng sửa một project** → hội thoại sau được báo project đang bận, không ghi chồng (Task 4).
4. **Lệnh ghép để lách quyền** (`python -m vidgen ... ; git push`) → bộ quyền đưa ra hỏi (Task 3).
5. **AI trả lời chứa HTML hoặc link lạ** → hiện như chữ, không chạy mã (Task 5).

## File Structure

| Tệp | Nhiệm vụ |
|---|---|
| `studio_app/__main__.py` | `python -m studio_app [--port 8010] [--no-browser]` |
| `studio_app/app.py` | Lấy `voice_studio.server.app`, gắn router chat, video, MCP, lớp chặn |
| `studio_app/guard.py` | Kiểm `Host`, `Origin`, cookie |
| `studio_app/store.py` | SQLite: hội thoại, sự kiện, việc dựng, phiên bản |
| `studio_app/events.py` | Kiểu sự kiện chung cho mọi bộ não |
| `studio_app/runner.py` | Giữ phiên AI, hàng tin nhắn, phát sự kiện |
| `studio_app/engines/{base,claude,codex,antigravity}.py` | Một tệp mỗi bộ não |
| `studio_app/policy.py` | Quyết định cho chạy, hỏi hay chặn |
| `studio_app/render_lane.py` | Hàng dựng video riêng, tiến độ, hủy, chạy lại |
| `studio_app/projects.py` | Đọc project, cảnh, bản dựng, phiên bản |
| `studio_app/mcp.py` | Công cụ cho AI |
| `studio_app/prompts/studio.md` | Lời nhắc hệ thống bổ sung |
| `studio_app/routers/{chat,video}.py` | API cho giao diện |
| `voice_studio/web/src/pages/Chat.tsx`, `pages/chat/*` | Trang Trò chuyện |
| `voice_studio/web/src/pages/Videos.tsx` | Trang Video |
| `voice_studio/web/src/stage/*` | Khung xem: trình phát, cảnh, kịch bản, phiên bản |
| `voice_studio/web/src/api/{chat,video}.ts` | Gọi API |

## Thứ tự và phân công

Hai đường chạy song song: **S** là Studio chat (kế hoạch này), **G** là kế hoạch Giọng.

| Đợt | S | G | Kết thúc đợt |
|---|---|---|---|
| 1 | Codex A: 1 → 2. Codex B: 3 | Đợt 1 (Task 1–4) | Chat được với Claude qua API |
| 2 | Codex A: 4. Codex B: 5 | Đợt 2 (Task 5, 6) | **Mốc dùng thử 1:** chat ra video nháp trên cổng 7890 |
| 3 | Codex A: 6. Codex B: 7. Codex C: 8 | Đợt 3 (Task 7–9) | **Mốc dùng thử 2:** chỉ vào video để sửa, đổi được bộ não |
| 4 | Codex A: 9. Codex B: 10 | Đợt 4 (GPU, người dùng nghe) | Đủ trang Video, nút hàng đợi, tách nhạc nền |
| 5 | 11: Claude thử AI thật, Codex khác QA độc lập | Đợt 5 | PR, bật ở 8010 |

G Task 7 sửa `voice_studio/server.py` và `voice_studio/cli.py`. Đường S không sửa hai tệp này trước khi G Task 7 gộp xong. Hai nhánh gộp vào `master` riêng, G trước.

Người dùng dùng thử ở mốc 1 trước khi làm đợt 3. Góp ý lúc đó được đưa vào Task 6 và 7.

---

### Task 1: Khung `studio_app`, kho hội thoại và lớp chặn

**Files:**
- Create: `studio_app/{__init__,__main__,app,guard,store,events}.py`, `studio_app/routers/chat.py`, `studio_app/tests/{test_guard,test_store,test_chat_api}.py`
- Modify: `tests/test_import_boundaries.py:9-16`, `tools/run_tests.py`, `pyproject.toml`, `docs/KIEN-TRUC-GOI.md`

**Interfaces — Produces:**

```python
# events.py — mọi bộ não đổi về các loại này
EventType = Literal["turn_start", "text", "tool_start", "tool_end", "approval", "question",
                    "answered", "artifact", "job", "notice", "turn_end"]
@dataclass(frozen=True)
class Event:
    type: EventType
    data: dict          # JSON được

# store.py
class Store:
    def __init__(self, path: Path): ...
    def create(self, *, engine: str, model: str | None, mode: str) -> dict
    def update(self, conv_id: str, **fields) -> dict       # title, engine, model, effort, mode, native_id, project_slug, status
    def conversations(self) -> list[dict]
    def append(self, conv_id: str, turn_id: str | None, event: Event) -> int   # trả seq tăng dần
    def events(self, conv_id: str, after: int = 0) -> list[dict]
    def delete(self, conv_id: str) -> None                 # chỉ xoá hội thoại, không xoá project hay video
```

- API (tiền tố `/v1/studio-chat`): `GET/POST /conversations`, `PATCH/DELETE /conversations/{id}`, `POST /conversations/{id}/messages` `{client_id, text, attachments[], context?}`, `POST .../stop`, `POST .../answers/{request_id}`, `GET .../events?after=<seq>` (SSE), `POST /uploads`.
- `data` theo loại: `text {message_id, text, final}`; `tool_start {tool_id, label, detail}`; `tool_end {tool_id, ok, summary}`; `approval {request_id, title, detail, risk}`; `question {request_id, questions[]}`; `artifact {artifact_id, kind, title}`; `turn_end {status: "done"|"stopped"|"failed"|"interrupted", error?}`.

- [ ] **Step 1:** Test `guard`: `Host: evil.com` → 403; `Origin: http://evil.com` → 403; thiếu cookie `studio_session` → 403; `GET /studio/` đặt cookie `HttpOnly; SameSite=Strict`; `GET /health` và `POST /v1/studio/synthesize` không cookie vẫn chạy (`vidgen` đang gọi). `--host` khác loopback không tồn tại.
- [ ] **Step 2:** Test `store`: 200 sự kiện từ 4 luồng có `seq` không trùng; `events(after=n)` chỉ trả sau `n`; mở lại tệp thì lượt đang `running` thành `interrupted` kèm `turn_end`; gửi lại cùng `client_id` không tạo lượt thứ hai.
- [ ] **Step 3:** Test SSE: ngắt rồi nối lại với `after` nhận đủ, không lặp. Chữ đang gõ gửi trực tiếp, chỉ lưu bản ghép mỗi 500 ms và bản cuối.
- [ ] **Step 4:** Test tải tệp: ghi dần xuống `input/studio/<conv_id>/`, tên được làm sạch, tối đa 4 GB, nhận `mp4 mov webm mp3 wav m4a png jpg webp srt txt md pdf docx`, loại khác → 415.
- [ ] **Step 5:** Cài. `app.py` gọi `include_router` trên `voice_studio.server.app`. Thêm `"studio_app": {"voice_studio", "voicecard", "media_common"}` vào `ALLOWED`. Chạy test bằng venv ViVoice.
- [ ] **Step 6:** Commit `feat(studio): add local chat backend shell and request guard`.

### Task 2: Nối Claude Code

**Files:**
- Create: `studio_app/engines/{__init__,base,claude}.py`, `studio_app/runner.py`, `studio_app/prompts/studio.md`, `studio_app/tests/fake_claude.py`, `studio_app/tests/fixtures/claude/*.jsonl`, `studio_app/tests/{test_claude_engine,test_runner}.py`

**Interfaces — Produces:**

```python
@dataclass(frozen=True)
class SessionSpec:
    conv_id: str; cwd: Path; model: str | None; effort: str | None
    mode: Literal["auto", "ask", "plan"]; native_id: str | None
    system_append: str; mcp_url: str | None; mcp_token: str | None

@dataclass(frozen=True)
class UserTurn:
    text: str; images: tuple[Path, ...] = (); files: tuple[Path, ...] = ()

class EngineSession(Protocol):
    native_id: str | None
    def send(self, turn: UserTurn) -> None
    def interrupt(self) -> None
    def answer(self, request_id: str, answer: dict) -> None   # {"allow": bool} hoặc {"answers": {...}}
    def close(self) -> None

class Engine(Protocol):
    id: str; label: str
    def probe(self) -> dict       # {"installed", "version", "signed_in", "models", "asks_permission"}
    def open(self, spec: SessionSpec, emit: Callable[[Event], None], decide: Decide) -> EngineSession
```

`Decide = Callable[[Action], Literal["allow", "ask", "deny"]]`, `Action` ở Task 3. Task 2 dùng bản tạm luôn trả `"ask"`.

- Lệnh Claude, giữ một tiến trình cho cả hội thoại:
  `claude -p --input-format stream-json --output-format stream-json --verbose --include-partial-messages --permission-prompt-tool stdio --permission-mode manual --setting-sources project --strict-mcp-config --mcp-config <json> --append-system-prompt <studio.md> (--session-id <uuid> | --resume <uuid>) [--model] [--effort]`. Chế độ *Chỉ bàn* dùng `--permission-mode plan`.
- Tin gửi vào: `{"type":"user","message":{"role":"user","content":[{type:text|image}]}}`. Dừng: `{"type":"control_request","request_id":…,"request":{"subtype":"interrupt"}}`. Trả lời quyền: `control_response` với `behavior: "allow", updatedInput` hoặc `"deny", message`. Câu hỏi `AskUserQuestion` đến như một yêu cầu quyền, trả lời bằng `updatedInput.answers`.

- [ ] **Step 1:** Ghi 5 bản mẫu bằng `claude --model haiku` trong thư mục tạm: trả lời thường, hỏi quyền, hỏi lựa chọn, bị dừng, lỗi hạn mức (sửa tay từ `rate_limit_event`). Xoá đường dẫn riêng và chữ ký khỏi bản ghi.
- [ ] **Step 2:** Test với `fake_claude.py` phát lại bản ghi: sự kiện ra đúng thứ tự; `result` có `terminal_reason: "aborted_streaming"` → `turn_end.status == "stopped"`; dòng không phải JSON bị bỏ qua và ghi log; tiến trình chết giữa lượt → `failed`, có nút gửi lại.
- [ ] **Step 3:** Test môi trường tiến trình con: không còn `ANTHROPIC_API_KEY`, `ANTHROPIC_AUTH_TOKEN` và mọi biến `CLAUDE*`.
- [ ] **Step 4:** Test `runner`: tin gửi khi đang chạy được xếp hàng và chạy sau; `stop` chỉ dừng lượt hiện tại; phiên nhàn 15 phút thì đóng tiến trình, tin sau mở lại bằng `--resume`; tắt máy chủ thì cả cây tiến trình con kết thúc (dùng Job Object, tách phần dùng chung từ `media_common/proc.py`).
- [ ] **Step 5:** Viết `studio.md`, tối đa 60 dòng: trả lời tiếng Việt; dùng công cụ MCP để dựng, tạo giọng và hiện kết quả; hỏi bằng lựa chọn khi có nhiều hướng; mỗi hội thoại một project; làm nháp trước, dựng bản đẹp khi được đồng ý; xem khung hình trước khi báo xong; không nói đã nghe âm thanh; không commit khi chưa được bảo.
- [ ] **Step 6:** Cài, dùng `subprocess.Popen` với luồng đọc riêng. Commit `feat(studio): drive Claude Code sessions from the local server`.

### Task 3: Bộ quyền

**Files:**
- Create: `studio_app/policy.py`, `studio_app/tests/test_policy.py`

**Interfaces — Produces:**

```python
@dataclass(frozen=True)
class Action:
    kind: Literal["read", "write", "delete", "command", "web", "mcp", "other"]
    paths: tuple[str, ...] = (); command: str = ""; tool: str = ""

@dataclass(frozen=True)
class Verdict:
    decision: Literal["allow", "ask", "deny"]; reason: str; risk: Literal["low", "high"]

def judge(action: Action, *, mode: str, repo: Path, voice_root: Path,
          remembered: frozenset[str] = frozenset()) -> Verdict
```

- [ ] **Step 1:** Test bảng quyền ở phần Thiết kế, mỗi ô một ca, ở cả ba chế độ.
- [ ] **Step 2:** Test đường dẫn: `projects/../vidgen/tts.py` → hỏi; junction từ `projects/x` ra ngoài repo → hỏi; `C:\Users\ADMIN\.claude\settings.json` → hỏi; `.env`, `.ENV`, `config/.env.local`, `*.pem`, `credentials.json` → chặn, kể cả khi đọc bằng lệnh (`type .env`).
- [ ] **Step 3:** Test lệnh. Tự chạy chỉ khi là **một lệnh đơn** trong danh sách: `python -m vidgen` (trừ `build`, `hooks`, `batch`), `python -m edit_studio`, `python -m media_common.video_library`, `python tools/*.py`, `ffmpeg`, `ffprobe`, `voice_studio\vs.ps1 speak|project|dub|lint-script`, `git status|diff|log|show`, `ls`, `dir`, `rg`. Có `;`, `|`, `&`, `>`, `$(`, dấu backtick, xuống dòng → hỏi. FFmpeg có tệp ra ngoài các thư mục được ghi → hỏi.
- [ ] **Step 4:** Test `python -m vidgen build …` → `deny` với lời nhắn cho AI "Dùng công cụ video_build". Lệnh có `higgsfield` hoặc `fal` → hỏi, `risk == "high"`.
- [ ] **Step 5:** Nút "Luôn cho phép trong hội thoại này" ghi nhớ đúng nguyên lệnh, không ghi nhớ theo tiền tố. Không có nút này với `risk == "high"`.
- [ ] **Step 6:** Cài `judge`, nối vào `Decide`. Commit `feat(studio): add permission policy for agent actions`.

### Task 4: Dựng video và công cụ MCP

**Files:**
- Create: `studio_app/{render_lane,projects,mcp}.py`, `studio_app/routers/video.py`, `studio_app/tests/{test_render_lane,test_projects,test_mcp}.py`

**Interfaces — Produces:**
- `RenderLane.submit(slug, *, preview: bool, scenes: list[str], conv_id: str | None, confirmed_paid: bool) -> dict`, `.cancel(job_id)`, `.retry(job_id)`, `.get(job_id)`. Một việc dựng một lúc. Không dùng hàng việc giọng, vì `vidgen` gọi lại ViVoice để tạo giọng.
- MCP `POST /mcp`, xác thực bằng `Authorization: Bearer`. Mỗi hội thoại một mã riêng. Một mã cố định ở `state/studio/mcp-token` cho Claude Code, Codex chạy ngoài.

| Công cụ | Việc |
|---|---|
| `voice_search(query, status?)` | Tìm giọng, trả trạng thái và quyền dùng |
| `voice_check(voice, text? \| project?)` | Soát lời. Dùng `check_script` của G Task 5; trước khi có thì dùng `bank_cli` lint hiện tại |
| `voice_speak(voice, text)` | Tạo giọng, trả mã việc |
| `video_list()`, `video_open(slug)` | Tìm và gắn project vào hội thoại |
| `video_check(slug)` | `vidgen plan --json` + `vidgen qa` |
| `video_build(slug, preview, scenes?)` | Đưa vào hàng dựng |
| `job_status(job_id, wait_sec ≤ 45)` | Xem tiến độ |
| `show(path, title, at_sec?)` | Hiện ảnh, video, âm thanh, kịch bản cho người dùng |
| `ask_user(question, options[])` | Hiện nút chọn rồi trả ngay "đã hỏi, hãy kết thúc lượt". Câu trả lời đến như tin nhắn kế tiếp |

`show` và `ask_user` chỉ có khi gọi từ một hội thoại.

- [ ] **Step 1:** Test hàng dựng với tiến trình giả in các dòng `[1/6]`…`[6/6]`: tiến độ đúng; hủy thì cả cây tiến trình kết thúc và bản video cũ còn nguyên; RAM < 8 GB → chờ kèm lý do; khởi động lại máy chủ → `interrupted`, `retry` chạy được.
- [ ] **Step 2:** Test chi phí: `plan --json` có mục `paid` chưa có trong cache và chưa xác nhận → không chạy, phát sự kiện `approval` kèm danh sách lượt gọi.
- [ ] **Step 3:** Test phiên bản: trước mỗi lượt AI, chép tệp chữ của project (≤ 2 MB mỗi tệp) vào `state/studio/snapshots/<turn_id>/`; dựng xong, chép MP4 và SRT vào `work/<slug>/versions/<job_id>/`, giữ 5 bản gần nhất và các bản được ghim. Khôi phục đưa tệp chữ về đúng nội dung cũ, và chụp trạng thái hiện tại trước khi ghi.
- [ ] **Step 4:** Test khoá project: hội thoại B mở project mà A đang chạy → B nhận thông báo bận, chỉ đọc được.
- [ ] **Step 5:** Test MCP: `initialize`, `tools/list`, `tools/call`; sai mã → 401; `show` với đường dẫn ngoài repo hoặc `.env` → lỗi; tham số sai → lỗi JSON-RPC, máy chủ không dừng.
- [ ] **Step 6:** Test nối việc: dựng xong khi hội thoại đang rảnh → tự gửi một tin hệ thống để AI xem lại khung hình. Mỗi việc chỉ gọi một lần. Người dùng đã bấm Dừng thì không gọi.
- [ ] **Step 7:** Cài. API video: `GET /v1/videos`, `GET /v1/videos/{slug}` (cảnh, mốc từ `work/<slug>/build.json`, bản dựng), `GET /v1/videos/{slug}/media/{id}` hỗ trợ tua (206), `POST .../build`, `POST .../restore/{version_id}`, `POST .../frame` `{at_sec}` trả ảnh khung hình. Commit `feat(studio): add render lane, project versions and MCP tools`.

### Task 5: Trang Trò chuyện

**Files:**
- Create: `voice_studio/web/src/pages/Chat.tsx`, `pages/Chat.css`, `pages/chat/{ConversationList,Thread,MessageInput,ToolStep,ApprovalCard,QuestionCard,ArtifactCard}.tsx`, `src/api/chat.ts`, `src/test/{chat.e2e,chat.test}.ts`
- Modify: `voice_studio/web/src/nav.tsx`, `src/main.tsx`, `package.json`, `THIRD_PARTY.md`

**Interfaces — Consumes:** API Task 1. **Produces:** `useConversation(id)` trả `{events, running, send, stop, answer}`; `attachContext(ctx: {slug, scene_id, at_sec, frame_id})` cho Task 6.

- [ ] **Step 1:** Test thuần cho hàm gộp sự kiện thành luồng tin: chữ đến dần không nhảy chỗ; các bước công cụ liền nhau gộp thành một dòng "Đã làm 6 bước", bấm để mở; nối lại không nhân đôi tin.
- [ ] **Step 2:** e2e với API giả: gửi tin, thấy chữ chạy dần, bấm chọn phương án, bấm Cho phép và Từ chối, bấm Dừng, tải lại trang khi đang chạy vẫn thấy đủ.
- [ ] **Step 3:** e2e an toàn: tin có `<img src=x onerror=…>` và `[x](javascript:…)` hiện như chữ. Link ngoài mở tab mới với `rel="noopener noreferrer"`.
- [ ] **Step 4:** Ô nhập: Enter gửi, Shift+Enter xuống dòng, **không gửi khi bộ gõ tiếng Việt đang ghép chữ** (`isComposing`), dán ảnh, kéo thả tệp, giữ bản nháp khi đổi trang. Chọn bộ não, model, chế độ quyền nằm ngay dưới ô nhập.
- [ ] **Step 5:** Trang trống có 5 lối vào: Làm video từ ý tưởng, Từ bài viết hoặc link, Sửa video có sẵn, Cắt video dài thành Shorts, Tạo giọng đọc. Mỗi lối điền sẵn câu mở đầu vào ô nhập, không tự gửi.
- [ ] **Step 6:** Trạng thái phải có: chưa đăng nhập CLI (kèm lệnh cần chạy), hết hạn mức (kèm giờ mở lại), mất kết nối, đang xếp hàng, bị ngắt.
- [ ] **Step 7:** Bàn phím và trình đọc màn hình: vùng tin dùng `role="log"`, thẻ hỏi nhận tiêu điểm. Màn 390 px: danh sách hội thoại và khung xem thành ngăn kéo. Chụp 1920, 1366, 768, 390, sáng và tối. Commit `feat(web): add chat workspace`.

**Mốc dùng thử 1:** Claude chạy bản này ở cổng 7890, tự làm một video nháp 20 giây qua web, rồi mời người dùng thử.

### Task 6: Khung xem video và "Sửa chỗ này"

**Files:**
- Create: `voice_studio/web/src/stage/{Stage,VideoPlayer,SceneList,ScriptTab,VersionsTab}.tsx`, `src/api/video.ts`, `src/test/stage.e2e.ts`
- Modify: `pages/Chat.tsx`

- [ ] **Step 1:** e2e: `show` hoặc dựng xong thì khung xem tự mở đúng tệp. Nếu người dùng đang xem dở thì chỉ hiện "Có bản mới", không cướp màn hình.
- [ ] **Step 2:** e2e: tua tới 0:23, bấm **Sửa chỗ này** (phím `E`) → ô nhập có nhãn "Cảnh 3 · 0:23" kèm ảnh khung hình; gửi đi thì `context` có `slug`, `scene_id`, `at_sec`. Kéo chọn một đoạn thì gửi `from_sec`, `to_sec`.
- [ ] **Step 3:** Danh sách cảnh cạnh trình phát: bấm để tới cảnh, cảnh đang phát được tô, có nghe lặp một cảnh. Phụ đề bật tắt được. Hiện khung vùng an toàn TikTok khi bật.
- [ ] **Step 4:** Tab Kịch bản: sửa lời đọc và phụ đề từng cảnh, dùng lại `POST /v1/projects/{slug}/plan` và `/save` đang có. Lưu xong hiện "2 cảnh cần đọc lại" cùng nút **Dựng nháp**.
- [ ] **Step 5:** Tab Phiên bản: so hai bản cạnh nhau phát cùng lúc, ghim, quay lại. Quay lại phải xác nhận và nêu rõ tệp nào đổi.
- [ ] **Step 6:** Nút **Dựng bản đẹp**, **Tải MP4**, **Tải SRT**, **Mở thư mục**. Commit `feat(web): add video stage with point-and-ask editing`.

### Task 7: Sắp lại điều hướng và trang Video

> **22/12/2026:** Task này chuyển sang [Studio một giao diện](2026-12-22-studio-mot-giao-dien.md), trừ Step 4 (Bộ não trong Cài đặt). Mã giao diện chuyển từ `voice_studio/web` sang `web/`.

**Files:**
- Create: `voice_studio/web/src/pages/{Videos.tsx,Videos.css}`, `src/test/videos.e2e.ts`
- Modify: `src/nav.tsx`, `src/main.tsx`, `voice_studio/web/DESIGN.md`

**Điều hướng mới** (thay 9 biểu tượng ngang hàng):

| Mục chính | Bên trong |
|---|---|
| **Trò chuyện** (trang mở đầu) | hội thoại + khung xem |
| **Video** | mọi project và bản dựng |
| **Giọng đọc** | Tạo giọng · Kho giọng · Phát âm · Hiệu ứng · Lồng tiếng · Dự án giọng |
| **Công cụ** | Công cụ · Mô hình |
| **Cài đặt** | như cũ + Bộ não |

- [ ] **Step 1:** Test: mọi đường dẫn cũ (`#/tao-giong`, `#/kho-giong?voice=…`, `#/so-ab…`) vẫn mở đúng trang; vào lại một nhóm thì mở mục con dùng gần nhất.
- [ ] **Step 2:** Trang Video: lưới 9:16, tìm không dấu, sắp mới nhất trước, lọc "Đã xong / Bản nháp / Chưa dựng". Rê chuột phát thử không tiếng. Hành động: Xem, **Chat để sửa** (mở hội thoại gắn project), Tải, Mở thư mục.
- [ ] **Step 3:** Nguồn danh sách là `projects/*/project.json` và `output/`, không cần dựng lại chỉ mục. Khi `media_common.video_library` đã có trên `master` thì dùng cách gộp nhóm của nó.
- [ ] **Step 4:** Trang Cài đặt thêm mục Bộ não: từng CLI đã cài chưa, đăng nhập chưa, phiên bản, hạn mức còn lại nếu CLI cho biết, bộ não và model mặc định.
- [ ] **Step 5:** Chạy lại toàn bộ e2e cũ, cập nhật phần điều hướng. Commit `feat(web): group navigation and add video library`.

### Task 8: Codex và Antigravity

**Files:**
- Create: `studio_app/engines/{codex,antigravity}.py`, `studio_app/tests/{fake_codex,fake_agy}.py`, `studio_app/tests/fixtures/{codex,agy}/*.jsonl`, `studio_app/tests/test_engine_contract.py`

**Interfaces — Consumes:** `Engine`, `EngineSession` (Task 2), `judge` (Task 3), MCP (Task 4).

- Codex: `codex app-server`, `initialize` → `initialized` → `thread/start` hoặc `thread/resume` → `turn/start`. Dừng bằng `turn/interrupt`. Quyền qua `item/commandExecution/requestApproval` và `item/fileChange/requestApproval`. `sandbox: "workspace-write"`, `approvalPolicy: "on-request"`. MCP truyền qua `config` của `thread/start`. Kiểu dữ liệu lấy từ `codex app-server generate-json-schema`.
- Antigravity: `agy acp`, `session/new` hoặc `session/resume` với `mcpServers`, `session/prompt`, `session/cancel`, `session/request_permission`.

- [ ] **Step 1:** Viết bộ test hợp đồng chung, chạy cho cả ba bộ não với CLI giả: trả lời, dừng rồi chat tiếp, hỏi quyền, mở lại phiên, gửi ảnh, CLI chết, CLI chưa đăng nhập.
- [ ] **Step 2:** Thử thật các ô còn "chưa thử" trong bảng ở phần Thiết kế, ghi kết quả vào bảng đó. Ô nào không đạt thì giao diện ẩn chức năng tương ứng.
- [ ] **Step 3:** Antigravity: thử `--mode`, `--settings` và thiết lập quyền của `agy` để buộc hỏi trước khi ghi. Không được thì `asks_permission=False` và áp dụng cảnh báo đã nêu.
- [ ] **Step 4:** Đổi bộ não giữa hội thoại: mở phiên mới, tin đầu kèm project đang làm và 20 tin gần nhất (tối đa 24.000 ký tự). Test: không mất tin, giao diện hiện vạch "Từ đây dùng Codex".
- [ ] **Step 5:** Commit `feat(studio): support Codex and Antigravity engines`.

### Task 9: Hậu kỳ qua chat và các nút việc nhanh

**Files:**
- Modify: `studio_app/mcp.py`, `studio_app/render_lane.py`, `studio_app/prompts/studio.md`, `pages/chat/MessageInput.tsx`, `stage/Stage.tsx`
- Test: `studio_app/tests/test_edit_jobs.py`

- [ ] **Step 1:** Mở hàng dựng cho lệnh `edit_studio` chạy lâu: `sub`, `render`, `shorts ingest`, `shorts render`, `fetch`, `export`. Thêm công cụ `edit_run(command, args)`, `command` chỉ nhận đúng 6 tên trên, tham số truyền dạng danh sách, không qua shell.
- [ ] **Step 2:** Test đường dẫn vào phải nằm trong repo hoặc tệp đã tải lên, đường dẫn ra phải nằm trong `work/`, `output/`, `exports/`. `fetch` chỉ nhận `http(s)`.
- [ ] **Step 3:** Khung xem thêm "Xuất CapCut", "Cắt thành Shorts", "Đổi giọng", "Đổi nhạc". Mỗi nút soạn sẵn một tin nhắn để người dùng xem rồi gửi.
- [ ] **Step 4:** Lập bảng đối chiếu chức năng Studio Hub 8888 với trang mới ở `docs/STUDIO-HUB-DOI-CHIEU.md`: đã có, làm qua chat, còn thiếu. Dùng bảng này để quyết định có bỏ 8888 hay không, ngoài phạm vi kế hoạch. Commit `feat(studio): run post-production jobs from chat`.

### Task 10: Bù các phần ViVoice còn thiếu

**Files:**
- Modify: `voice_studio/web/src/{jobs.ts,History.tsx,Player.tsx}`, `voice_studio/enroll.py:172-260`, `voice_studio/dubbing.py:736-800, 1215-1260`, `voice_studio/routers/dub.py`, `voice_studio/runtime/kind_dub.py`, `voice_studio/web/src/pages/Dub.tsx`
- Create: `voice_studio/separation.py`, `voice_studio/tests/test_separation.py`

- [ ] **Step 1:** Nút Tạm dừng, Chạy tiếp, Thử lại cho việc giọng, gọi `POST /v1/jobs/{id}/pause|resume|retry` đã có. e2e cho từng trạng thái, gồm "đang chờ tạm dừng ở cuối câu".
- [ ] **Step 2:** Trình phát âm thanh: kéo chọn một đoạn trên sóng để nghe lặp, `Esc` để bỏ chọn. Dùng plugin Regions của `wavesurfer.js` đang có.
- [ ] **Step 3:** Tách `_separate_vocals_hdemucs` sang `separation.py`, thêm `split_background(video: Path, out: Path) -> Path` trả tiếng nền 48 kHz stereo. `enroll` gọi lại từ đó và giữ nguyên kết quả test cũ. Test bằng mô hình giả, không GPU.
- [ ] **Step 4:** Lồng tiếng thêm lựa chọn "Giữ nhạc nền, bỏ giọng gốc" (`background: "original" | "separated" | "none"`, mặc định như hiện tại). Kết quả tách được lưu theo mã tệp gốc để không tách lại. Khoá cache của câu đọc không đổi.
- [ ] **Step 5:** Commit riêng ba phần: `feat(web): add queue controls`, `feat(web): loop a selected audio range`, `feat(dub): keep background music without the original voice`.

### Task 11: Thử bằng AI thật, QA độc lập, bật ở 8010

**Files:**
- Create: `run_studio.bat`, `docs/STUDIO-CHAT-HUONG-DAN.md`
- Modify: `studio_hub/jobs.py:793-797` (khởi động `studio_app` thay `voice_studio serve`), `AGENTS.md`, `CLAUDE.md`, `README.md`

- [ ] **Step 1 (Claude chạy):** Làm trọn vẹn qua web, mỗi ca một chủ đề khác nhau: (a) ý tưởng một câu → video 30 giây; (b) link bài báo → video; (c) MP4 quay thô → có phụ đề; (d) mở project cũ, "Sửa chỗ này" 3 lần; (e) đổi từ Claude sang Codex giữa chừng. Đạt khi không phải mở terminal lần nào. Ghi: số lần hỏi quyền, số lần phải nhắc lại, chỗ AI không dùng đúng công cụ.
- [ ] **Step 2:** Thử hỏng thật: tắt máy chủ giữa lúc dựng, giữa lúc AI viết; mất mạng; hết RAM giả lập; hai tab cùng một hội thoại.
- [ ] **Step 3:** Codex khác QA độc lập theo Review Focus, gồm một trang web giả ở cổng khác thử gửi lệnh vào máy chủ. Sửa xong thì QA lại.
- [ ] **Step 4:** Ảnh chụp đối chiếu 5 màn hình chính ở 1920, 1366, 390, sáng và tối. Người dùng xem trước khi gộp.
- [ ] **Step 5:** `run_studio.bat` mở 8010 và trình duyệt, báo rõ nếu cổng đang bận. Hướng dẫn gồm cách thêm MCP cho Claude Code và Codex chạy ngoài. Chạy đủ `python tools/run_tests.py` từng gói.
- [ ] **Step 6:** PR vào `master`. Sau khi người dùng đồng ý thì bật ở 8010.

---

## Để sau

- Kéo, tách, nhân đôi, chỉnh âm lượng từng đoạn trên timeline. Làm nếu sau mốc 1 người dùng thấy bảo AI sửa vẫn chưa đủ.
- Bỏ Studio Hub 8888 (quyết định từ bảng ở Task 9).
- Thu âm trong app, nhận nhiều người nói, dịch rồi lồng tiếng.
- Mở từ điện thoại hoặc máy khác. Cần đăng nhập thật, không chỉ cookie trên máy.
