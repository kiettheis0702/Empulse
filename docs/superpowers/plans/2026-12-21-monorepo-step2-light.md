# Monorepo bước 2 (bản nhẹ) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mỗi gói Python trong repo tự đứng được: có thư mục test riêng, khai báo thư viện riêng trong `pyproject.toml`, và một lệnh chạy test từng gói bằng đúng môi trường Python. Mọi lệnh `python -m <gói>` giữ nguyên.

**Architecture:** Sáu gói (`voicecard`, `media_common`, `vidgen`, `voice_studio`, `edit_studio`, `studio_hub`) vẫn nằm ở thư mục gốc, nên không đổi đường import, không đổi lệnh chạy, không đổi các đường dẫn kiểu `ROOT / "templates"`. Bước này chỉ chuyển test vào từng gói, thêm nhóm thư viện theo gói (kèm test tự kiểm), và thêm công cụ chạy test theo gói. Ranh giới import của bước 1 (`tests/test_import_boundaries.py`) áp dụng luôn cho thư mục test của từng gói.

**Tech Stack:** Python 3.13 (`.venv` của repo), Python 3.12 (`D:\AI\VoiceStudio\.venv`, không có pip), pytest ≥ 8, `tomllib`, `ast`.

**Spec:** quyết định của người dùng 2026-12-21: chọn "bản nhẹ" — giữ 6 gói ở gốc, mỗi gói có thư mục test riêng và khai báo thư viện riêng trong `pyproject.toml`, test chặn import giữ ranh giới. Kiến trúc hiện tại: `docs/KIEN-TRUC-GOI.md`.

## Global Constraints

- Base: commit `ed7b6e0` trên `feat/ai-video-autoedit-empire-edu`. Mỗi worker kiểm `git rev-parse --short HEAD` = `ed7b6e0` trước khi làm.
- Không đổi vị trí của 6 gói, không đổi tên module, không đổi lệnh `python -m vidgen|edit_studio|studio_hub|voice_studio`.
- Không cài đặt gì, không `pip install -e`, không sửa venv, không thêm `.pth`. `D:\AI\VoiceStudio` chỉ đọc (pytest của voice_studio được phép ghi thư mục tạm của nó như trước).
- Không GPU, không mạng. Cổng chỉ dùng 7890–7899. Không đụng tiến trình trên 7865, 7866, 7867, 8010.
- Chỉ đọc: thư mục gốc `C:\Users\ADMIN\Documents\ChatGPT\gen-video`, `gen-video-vivoice`, `gen-video-kho-giong`, `gen-video-mono2`.
- Kiểm RAM trống ≥ 8 GB trước mỗi lần chạy cả bộ test. Chạy pytest lần lượt, không chạy song song hai bộ trong cùng worktree.
- `git mv` để giữ lịch sử khi chuyển file. Stage theo đường dẫn, không `git add -A`. Commit kiểu Conventional Commits tiếng Anh, không thêm dòng đồng tác giả. Không push.
- Không sửa `work/`, `output/`, `skills/`, `.claude/`, `.codex/`, `.agents/`.
- Mỗi task chỉ sửa các file ghi trong mục **Files** của task đó. Cần sửa file ngoài danh sách thì ghi vào báo cáo, không tự sửa.
- Lệnh test (chạy từ thư mục gốc của worktree):
  - Repo venv: `C:/Users/ADMIN/Documents/ChatGPT/gen-video/.venv/Scripts/python.exe -m pytest -q -p no:cacheprovider -m "not integration" <đường dẫn>`
  - Voice venv: `VOICE_STUDIO_ROOT='D:\AI\VoiceStudio' PYTHONIOENCODING=utf-8 D:/AI/VoiceStudio/.venv/Scripts/python.exe -m pytest -q -p no:cacheprovider -m "not integration" voice_studio/tests`
- Số test gốc tại `ed7b6e0` (worktree sạch): repo venv thu được 290 test (267 khi bỏ `integration`); voice_studio thu được 586 test. Sau bước 2, tổng số test thu được của các bộ repo-venv phải là 290 cộng số test mới thêm. Trong worktree, voice_studio có sẵn 1 lỗi do thiếu file chưa track (`test_collector.py::test_empire_inventory_and_hardened_colab_notebook`), và repo venv có sẵn 1 lỗi (`tests/test_studio_hub.py::test_handler_routes_byte_range_and_jobs_offline`, do worktree không có `.venv`). Task 3 sửa cả hai.

## Review Focus

1. Root `conftest.py` mới làm bộ voice_studio đổi chỗ thư mục tạm từ `D:\AI\VoiceStudio\temp\pytest-runs` sang ổ C: → Task 1, Step 6 kiểm bằng phép thử thật.
2. Hai file trùng tên `test_bench.py` và `test_runtime.py` ở `vidgen/tests` và `voice_studio/tests` bị pytest nạp nhầm khi thu cùng phiên → Task 1, Step 7.
3. Một test đặt nhầm gói nhập gói bị cấm (ví dụ `vidgen/tests` nhập `edit_studio`) mà không bị bắt → Task 1, Step 8 (đối chứng âm).
4. Một import thư viện ở đầu module không khai báo trong nhóm của gói, hoặc import có bảo vệ bị tính nhầm là bắt buộc → Task 2, Step 6 (đối chứng âm).
5. Hub hoặc công cụ chạy test chạy trong worktree không có `.venv`, hoặc máy không có venv của ViVoice → Task 3 (test `repo_python` và `test_missing_voice_python_is_skip`).

---

### Task 1 (W1): Chuyển test vào từng gói

**Files:**
- Move (`git mv`): 42 file trong `tests/` theo bảng dưới; `tests/fixtures/` → `vidgen/tests/fixtures/`
- Create: `vidgen/tests/__init__.py`, `edit_studio/tests/__init__.py`, `studio_hub/tests/__init__.py`, `media_common/tests/__init__.py` (file rỗng)
- Create: `conftest.py` (thư mục gốc repo); Delete: `tests/conftest.py`
- Modify: `pyproject.toml` — chỉ bảng `[tool.pytest.ini_options]`
- Modify: `tests/test_import_boundaries.py:90-93`
- Modify: `vidgen/tests/test_compare_stage.py:9`, `media_common/tests/test_proc.py:11`, `vidgen/tests/test_templates_smoke.py:23`
- Modify: `docs/REMOTION.md:140`, `docs/PREPRODUCTION-PILOT-REPORT.md:17`
- Không sửa: `voice_studio/tests/` (không thêm `__init__.py`), `AGENTS.md`, `CLAUDE.md`, `docs/KIEN-TRUC-GOI.md` (thuộc Task 3), báo cáo cũ có ngày (`docs/BAO-CAO-*`, `docs/VOICE-ALIGNMENT-AUDIT.md`, `docs/superpowers/plans/*`, `projects/*/QA.txt`, `projects/production-qa/*`).

**Bảng chuyển** (xếp theo import của chính file test; test đặt trong gói nào thì phải theo ranh giới của gói đó):

| Đích | File |
|---|---|
| `vidgen/tests/` | test_align_dp, test_align_pauses, test_assets, test_audio, test_bench, test_bespoke_engine, test_casio, test_compare_stage, test_compose, test_continuous, test_edit_and_dissect, test_empire_kit, test_extras, test_hooks, test_judge, test_lemo_and_readtime, test_mascot, test_pauses, test_pixabay, test_plan, test_premium, test_providers, test_qa_and_scaffold, test_remotion, test_remotion_render, test_render, test_render_cache, test_runtime, test_sfx, test_spec, test_templates_smoke, test_timing, test_tts, test_tts_reliability (34 file) |
| `edit_studio/tests/` | test_edit_studio |
| `studio_hub/tests/` | test_long_to_shorts, test_preprod, test_studio_hub, test_studio_hub_vivoice (`edit_studio` không được nhập `studio_hub`, nên các test này về `studio_hub`) |
| `media_common/tests/` | test_proc |
| `tests/` (giữ lại, test xuyên gói) | test_import_boundaries, test_voice_compat |

Nếu test ranh giới báo một file vi phạm ở đích đã chọn, chuyển file đó lên gói gần nhất được phép (cuối cùng là `studio_hub/tests/`) và ghi lý do vào báo cáo. Không nới `ALLOWED`.

**Interfaces:**
- Produces: `testpaths = ["tests", "vidgen/tests", "edit_studio/tests", "studio_hub/tests", "media_common/tests"]` (không có `voice_studio/tests`: bộ đó chạy bằng venv D:). Task 3 dựa vào đúng 5 đường dẫn này cộng `voice_studio/tests`.
- Produces: root `conftest.py` giữ fixture tự dùng `_no_registry_keys` (đặt `VIDGEN_NO_REGISTRY=1`) và đặt `PYTEST_DEBUG_TEMPROOT` mặc định là `<repo>/work/pytest-tmp`.

- [ ] **Step 1: Ghi danh sách test gốc**

Run: `<repo-venv python> -m pytest --collect-only -q -p no:cacheprovider tests > %TEMP%\mono2-w1-before.txt`
Expected: dòng cuối `290 tests collected`. Lưu file này ngoài repo.

- [ ] **Step 2: Chuyển file theo bảng, thêm 4 file `__init__.py` rỗng, chuyển `tests/fixtures` sang `vidgen/tests/fixtures`**

`vidgen/tests/test_runtime.py:11` (`Path(__file__).parent / "fixtures"`) giữ nguyên vì fixtures đi cùng.

- [ ] **Step 3: Sửa đường dẫn tính từ `__file__` trong file đã chuyển**

Các file sâu thêm một cấp: `parents[1]` → `parents[2]` ở `test_compare_stage.py:9` và `test_proc.py:11`; `parent.parent` → `parents[2]` ở `test_templates_smoke.py:23`. Rồi chạy `git grep -n "__file__" -- vidgen/tests edit_studio/tests studio_hub/tests media_common/tests` và kiểm lại từng dòng còn lại trỏ đúng gốc repo.

- [ ] **Step 4: Root `conftest.py` thay cho `tests/conftest.py`**

Giữ nguyên fixture `_no_registry_keys`. Phần thư mục tạm chuyển vào hook `pytest_configure(config)` dùng `os.environ.setdefault("PYTEST_DEBUG_TEMPROOT", ...)` (tạo thư mục `work/pytest-tmp` trước). Không đặt ở cấp module: `voice_studio/tests/conftest.py` đặt thư mục tạm D: ngay khi được nạp, và conftest của bộ được chạy luôn nạp trước khi pytest gọi `pytest_configure`, nên giá trị D: phải thắng. Ghi lý do này thành comment ngắn trong file. Sửa comment trong `pyproject.toml` (dòng `# tests/conftest.py points ...`) thành `conftest.py`.

- [ ] **Step 5: `testpaths` và test ranh giới**

`pyproject.toml`: `testpaths` như mục Interfaces. `tests/test_import_boundaries.py:90-93`: đổi `ROOT / "tests/test_tts.py"` thành `ROOT / "vidgen/tests/test_tts.py"`, chuỗi báo lỗi thành `vidgen/tests/test_tts.py:{line}  vidgen.tests.test_tts -> {module}`.

Run: `<repo-venv python> -m pytest --collect-only -q -p no:cacheprovider > %TEMP%\mono2-w1-after.txt` (không truyền đường dẫn, để dùng `testpaths`)
Expected: `290 tests collected`. So sánh hai danh sách sau khi bỏ phần thư mục trước tên file: hai tập `<file>::<test>` phải bằng nhau. Một lệnh Python ngắn chạy so sánh, in `SAME` hoặc phần khác.

Run: `<repo-venv python> -m pytest -q -p no:cacheprovider -m "not integration"`
Expected: 267 chọn chạy; chỉ còn lỗi có sẵn `studio_hub/tests/test_studio_hub.py::test_handler_routes_byte_range_and_jobs_offline` (thiếu `.venv` trong worktree), ngoài ra pass hết.

- [ ] **Step 6: Kiểm thư mục tạm của hai bộ (Review Focus 1)**

Tạo tạm `vidgen/tests/test_zz_tmp_probe.py` và `voice_studio/tests/test_zz_tmp_probe.py`, mỗi file một test `def test_probe(tmp_path): print(tmp_path)`. Chạy file vidgen bằng repo venv và file voice bằng venv D: (lệnh voice trong Global Constraints), có `-s`.
Expected: đường dẫn in ra của vidgen nằm dưới `<worktree>\work\pytest-tmp`; của voice nằm dưới `D:\AI\VoiceStudio\temp\pytest-runs`. Xoá hai file thăm dò, `git status` không còn chúng. Ghi hai đường dẫn vào báo cáo.

- [ ] **Step 7: Kiểm trùng tên module (Review Focus 2)**

Run (repo venv): `-m pytest --collect-only -q -p no:cacheprovider vidgen/tests/test_bench.py vidgen/tests/test_runtime.py voice_studio/tests/test_bench.py voice_studio/tests/test_runtime.py`
Expected: không có `import file mismatch`. Nếu file voice báo thiếu thư viện (torch…) trong repo venv thì chạy lại lệnh đó bằng venv D:. Lỗi thiếu thư viện không phải lỗi trùng tên; ghi rõ kết quả cả hai lần.

- [ ] **Step 8: Đối chứng âm cho ranh giới (Review Focus 3)**

Thêm tạm `import edit_studio` vào đầu `vidgen/tests/test_spec.py`, chạy `tests/test_import_boundaries.py`: phải FAIL với dòng `vidgen/tests/test_spec.py:1  vidgen -> edit_studio`. Thêm tạm `from vidgen.voice_card import VoiceCard` vào `vidgen/tests/test_tts.py`: phải FAIL với dòng `vidgen/tests/test_tts.py:...`. Hoàn tác cả hai, chạy lại: PASS. `git diff` của hai file đó rỗng.

- [ ] **Step 9: Tài liệu trỏ tới đường dẫn test**

`docs/REMOTION.md:140` → `vidgen/tests/test_remotion_render.py`. `docs/PREPRODUCTION-PILOT-REPORT.md:17` → link `../studio_hub/tests/test_preprod.py`. Chạy `git grep -n -E "tests/(test_[a-z0-9_]+\.py|fixtures)" -- ':!voice_studio' ':!output' ':!work'` và liệt kê trong báo cáo các chỗ còn trỏ đường cũ mà cố ý không sửa (báo cáo có ngày, kế hoạch cũ).

- [ ] **Step 10: Commit**

Hai commit: `refactor(tests): colocate package tests with their packages` (các file chuyển, `__init__.py`, đường dẫn, conftest, pyproject, test ranh giới) và `docs: point test paths at package test folders` (hai file docs).

---

### Task 2 (W2): Khai báo thư viện theo gói

**Files:**
- Modify: `pyproject.toml` — chỉ bảng `[project]` và bảng mới `[project.optional-dependencies]`; không đụng `[tool.pytest.ini_options]`
- Modify: `requirements.txt`
- Create: `tests/test_package_deps.py`
- Không sửa file mã nguồn của gói nào. Thấy import có vấn đề thì ghi vào báo cáo.

**Interfaces:**
- Produces (Task 3 ghi vào tài liệu đúng các tên này): nhóm `vidgen`, `media`, `edit`, `hub`, `vivoice`, `dev`, và khi cần `vidgen-extra`, `media-extra`, `edit-extra`, `hub-extra`, `vivoice-extra`. Gói ↔ nhóm: `vidgen`→`vidgen`, `media_common`→`media`, `edit_studio`→`edit`, `studio_hub`→`hub`, `voice_studio`→`vivoice`; `voicecard` không có nhóm (chỉ thư viện chuẩn).
- `[project]`: `name = "gen-video"`, `dependencies = []`, giữ `version`, `description`, `requires-python`.
- Nhóm của gói ghép nhóm của gói mà nó được phép nhập bằng tham chiếu chính dự án, đúng theo sơ đồ ranh giới: `vidgen` và `vivoice` có `"gen-video[media]"`; `edit` có `"gen-video[vidgen]"`; `hub` có `"gen-video[edit]"`. `media` không ghép gì (`voicecard` không có thư viện).

- [ ] **Step 1: Thu import thật và tên distribution**

Đọc import bên thứ ba của từng gói (bỏ thư mục `tests/` của gói). Tra tên distribution bằng `importlib.metadata.packages_distributions()` (chỉ đọc) trong repo venv cho `vidgen`, `edit_studio`, `studio_hub`, `media_common`, và trong venv D: cho `voice_studio`. Ghi bảng import → distribution vào báo cáo. Theo khảo sát ở `ed7b6e0` (kiểm lại, không tin mù): vidgen dùng PIL, edge_tts, numpy, playwright, soundfile; edit_studio dùng PIL, numpy, onnxruntime; studio_hub dùng PIL, psutil; media_common dùng torch, yt_dlp; voice_studio dùng khoảng 28 thư viện (accelerate, fastapi, gradio, torch, transformers, voxcpm, vieneu, zipvoice, utmosv2…).

- [ ] **Step 2: Viết test thất bại `tests/test_package_deps.py`**

Test chỉ dùng `ast`, `tomllib`, `re`, `sys`; không import gói nào của repo. Quy ước:
- Import bên thứ ba = tên cấp đầu không thuộc `sys.stdlib_module_names`, không phải import tương đối, không thuộc `{"vidgen","edit_studio","studio_hub","media_common","voicecard","voice_studio","tools","projects","__future__"}`, không nằm trong khối `if TYPE_CHECKING:`. Quét cả mã Python trong hằng `_WORKER_CODE` như test ranh giới.
- Import **có bảo vệ** = nằm trong thân hàm/method, hoặc trong khối `try` có `except` bắt `ImportError`, `ModuleNotFoundError`, `Exception` hoặc `except:` trần. Còn lại là import **bắt buộc**.
- Tên distribution chuẩn hoá PEP 503: chữ thường, `[-_.]+` → `-`, bỏ phần phiên bản/marker/extra.
- `IMPORT_TO_DIST` là bảng bí danh (ví dụ `"PIL": "pillow"`, `"yt_dlp": "yt-dlp"`, `"edge_tts": "edge-tts"`); tên không có trong bảng thì lấy tên import đổi `_` thành `-`. Mọi mục trong bảng phải khớp kết quả Step 1.
- Giải nhóm: `resolve(group) -> set[str]` gộp đệ quy các mục `gen-video[...]`.

Các test:
- `test_required_imports_are_declared[<gói>]`: mọi import bắt buộc của gói ⊆ `resolve(<nhóm>)`.
- `test_guarded_imports_are_declared[<gói>]`: mọi import có bảo vệ ⊆ `resolve(<nhóm>) ∪ resolve(<nhóm>-extra)` (nhóm extra có thể không tồn tại).
- `test_groups_follow_import_boundaries`: các mục `gen-video[x]` trong mỗi nhóm khớp đúng sơ đồ ở mục Interfaces.
- `test_voicecard_has_no_third_party_imports`.
- `test_vivoice_groups_are_pinned_in_lock`: mọi tên trong `vivoice` và `vivoice-extra` (bỏ mục `gen-video[...]` nhưng tính các tên mà `gen-video[media]` kéo vào) có trong `voice_studio/requirements-lock.txt`. Thư viện nào cài từ đường dẫn hay git nên không có trong lock thì ghi vào `NOT_IN_LOCK = {tên: lý do}`; để trống nếu Step 1 không thấy trường hợp nào.
- `test_repo_requirements_cover_repo_venv_groups`: mọi tên trong `vidgen`, `media`, `edit`, `hub`, `dev` (bản giải đệ quy, không tính `-extra`) có trong `requirements.txt`.

Run: `<repo-venv python> -m pytest -q -p no:cacheprovider tests/test_package_deps.py`
Expected: FAIL (chưa có `[project.optional-dependencies]`).

- [ ] **Step 3: Điền `pyproject.toml`**

Điền nhóm theo kết quả Step 1: import bắt buộc vào nhóm chính, import chỉ có bảo vệ và nặng (torch, onnxruntime…) vào `-extra`. Giữ ràng buộc phiên bản đang có (`edge-tts>=7.3.1`, `playwright>=1.50`, `pytest>=8`); tên khác để trống phiên bản. `dev = ["pytest>=8"]`. Mỗi nhóm một dòng comment ngắn nói nó thuộc gói nào và chạy bằng venv nào.

- [ ] **Step 4: Cập nhật `requirements.txt`**

Thêm comment đầu file: file này cho `.venv` của repo; `voice_studio` dùng `voice_studio/requirements-lock.txt`. Bổ sung tên còn thiếu của các nhóm chính repo-venv. Giữ `scipy`, `soxr` và comment Lemo.

- [ ] **Step 5: Chạy test**

Run: `<repo-venv python> -m pytest -q -p no:cacheprovider tests/test_package_deps.py tests/test_import_boundaries.py`
Expected: PASS. Chạy thêm `tests/test_package_deps.py` bằng venv D: (Python 3.12): PASS, vì `sys.stdlib_module_names` khác phiên bản không được làm đổi kết quả.

- [ ] **Step 6: Đối chứng âm (Review Focus 4)**

(a) Thêm tạm `import requests` ở đầu `media_common/video.py`: `test_required_imports_are_declared[media_common]` FAIL và nêu `requests`. (b) Đưa tạm đúng import đó vào thân một hàm: test bắt buộc PASS, `test_guarded_imports_are_declared[media_common]` FAIL. (c) Xoá tạm `"gen-video[media]"` khỏi nhóm `vidgen`: `test_groups_follow_import_boundaries` FAIL. Hoàn tác cả ba, `git diff` của `media_common/video.py` rỗng, test PASS.

- [ ] **Step 7: Commit**

`build: declare third-party dependencies per package` (pyproject, requirements.txt, test).

---

### Task 3 (W3): Chạy test theo gói, sửa lỗi worktree, tài liệu

**Files:**
- Modify: `studio_hub/inventory.py:22-25`
- Create: `studio_hub/tests/test_hub_python_lookup.py` (không tạo `__init__.py`; Task 1 tạo)
- Modify: `voice_studio/tests/test_collector.py` (chỉ test `test_empire_inventory_and_hardened_colab_notebook`)
- Create: `tools/run_tests.py`, `tests/test_run_tests.py`
- Modify: `docs/KIEN-TRUC-GOI.md`, `CLAUDE.md:21`, `AGENTS.md:25`

**Interfaces:**
- Consumes (từ Task 1, viết theo đúng tên dù nhánh của bạn chưa có): thư mục test `tests`, `vidgen/tests`, `edit_studio/tests`, `studio_hub/tests`, `media_common/tests`, `voice_studio/tests`; `test_tts.py` ở `vidgen/tests/test_tts.py`.
- Consumes (từ Task 2): tên nhóm ở Task 2 › Interfaces.
- Produces: `studio_hub.inventory.repo_python(root: Path = REPO_ROOT) -> Path`; `REPO_PYTHON = repo_python()` giữ tên cũ cho `jobs.py`, `server.py`.
- Produces: `tools/run_tests.py` với `Suite` (dataclass: `name: str`, `path: str`, `python: Literal["repo", "voice"]`), `SUITES: tuple[Suite, ...]`, `resolve_python(kind: str, repo_root: Path, environ: Mapping[str, str]) -> Path | None`, `parse_summary(output: str) -> str`, `main(argv: list[str] | None = None, *, suites=SUITES, repo_root: Path = REPO_ROOT) -> int`.

- [ ] **Step 1: Test thất bại cho `repo_python`**

`studio_hub/tests/test_hub_python_lookup.py`:
- `test_repo_python_prefers_windows_venv(tmp_path)`: tạo `tmp_path/.venv/Scripts/python.exe` → `repo_python(tmp_path)` trả đúng file đó.
- `test_repo_python_uses_posix_venv(tmp_path)`: chỉ có `.venv/bin/python` → trả file đó.
- `test_repo_python_falls_back_to_running_interpreter(tmp_path)`: không có `.venv` → `Path(sys.executable)`.

Run: `<repo-venv python> -m pytest -q -p no:cacheprovider studio_hub/tests/test_hub_python_lookup.py` → FAIL (`repo_python` chưa có).

- [ ] **Step 2: Cài `repo_python` trong `studio_hub/inventory.py`**

Thứ tự thử: `.venv/Scripts/python.exe`, `.venv/bin/python`, rồi `Path(sys.executable)`. Giữ `VOICE_STUDIO_PYTHON` như cũ.

Run: test Step 1 PASS, và `tests/test_studio_hub.py::test_handler_routes_byte_range_and_jobs_offline` PASS trong worktree (trước đó FAIL).

- [ ] **Step 3: Test collector bỏ qua có lý do khi thiếu dữ liệu chưa track**

Đọc `list_empire_internal_sources` (`voice_studio/collector.py:1557`) và các assert của test để xác định đúng các file test cần (tối thiểu `research/english9-2026-11-03/voice-references/video-inventory.json` và `sheet-video-links.json`; kiểm thêm các file khác test đòi). Đầu test: file nào thiếu thì `pytest.skip("untracked Empire research inputs missing: <danh sách đường dẫn tương đối>")`. Không đổi assert nào khác.

Run (venv D:): test này SKIPPED kèm lý do trong worktree. Chạy `ls` các đường dẫn đó trong thư mục gốc `C:\Users\ADMIN\Documents\ChatGPT\gen-video` (chỉ đọc) và ghi vào báo cáo rằng chúng tồn tại, tức là ở đó test vẫn chạy thật.

- [ ] **Step 4: Test thất bại cho `tools/run_tests.py`**

`tests/test_run_tests.py` (dùng `main(..., suites=..., repo_root=tmp_path)`; các bộ giả nằm trong `tmp_path`):
- `test_unknown_package_exits_2`: `main(["--package", "nope"])` trả `2`.
- `test_list_prints_every_suite(capsys)`: `main(["--list"])` trả `0`; output có đủ 6 tên `contracts`, `vidgen`, `edit_studio`, `studio_hub`, `media_common`, `voice_studio`.
- `test_runs_suites_in_order_and_reports_failure(tmp_path, capsys)`: bộ `a` có một test pass, bộ `b` có một test fail → trả `1`; dòng của `a` có `PASS`, của `b` có `FAIL`; `a` được in trước `b`.
- `test_missing_dir_is_skip(tmp_path)`: bộ trỏ tới thư mục không tồn tại → `SKIP`, trả `0`.
- `test_no_tests_collected_is_skip(tmp_path)`: thư mục chỉ có test gắn `integration`, chạy mặc định → pytest trả mã 5 → `SKIP`, trả `0`.
- `test_missing_voice_python_is_skip(tmp_path, monkeypatch)`: `VOICE_STUDIO_PYTHON` trỏ file không tồn tại và `VOICE_STUDIO_ROOT` trỏ `tmp_path` → bộ `voice` là `SKIP` có lý do, không crash.
- `test_parse_summary`: `parse_summary("...\n267 passed, 23 deselected in 12.30s\n") == "267 passed, 23 deselected in 12.30s"`.

Run: FAIL (chưa có module).

- [ ] **Step 5: Cài `tools/run_tests.py`**

- `SUITES` theo thứ tự: `contracts`=`tests` (repo), `vidgen`, `edit_studio`, `studio_hub`, `media_common` (repo, thư mục `<gói>/tests`), `voice_studio`=`voice_studio/tests` (voice).
- `resolve_python("repo")`: `<repo>/.venv/Scripts/python.exe` → `.venv/bin/python` → `sys.executable`. `resolve_python("voice")`: biến `VOICE_STUDIO_PYTHON` nếu file tồn tại → `<VOICE_STUDIO_ROOT hoặc D:\AI\VoiceStudio>/.venv/Scripts/python.exe` → `.venv/bin/python` → `None`.
- Mỗi bộ chạy `[python, "-m", "pytest", "-q", "-p", "no:cacheprovider", "-m", "integration" nếu --integration, ngược lại "not integration", <path>, *pytest_args]`, `cwd=repo_root`, lần lượt từng bộ. Bộ voice thêm `VOICE_STUDIO_ROOT` (mặc định `D:\AI\VoiceStudio`) và `PYTHONIOENCODING=utf-8` vào env. In output pytest ra ngay khi chạy.
- Tuỳ chọn: `--package NAME` (lặp được), `--integration`, `--list`, và mọi thứ sau `--` chuyển nguyên cho pytest.
- Kết quả: mã 0 → `PASS`; mã 5 → `SKIP (no tests)`; thiếu thư mục hoặc thiếu Python → `SKIP (<lý do>)`; mã khác → `FAIL`. Cuối cùng in bảng: bộ, Python, kết quả, `parse_summary`, số giây. Trả `1` nếu có `FAIL`, `2` khi tên bộ sai, ngược lại `0`.
- Chạy được bằng `python tools/run_tests.py` từ gốc repo; chỉ dùng thư viện chuẩn.

Run: `<repo-venv python> -m pytest -q -p no:cacheprovider tests/test_run_tests.py` → PASS. Rồi chạy thật `<repo-venv python> tools/run_tests.py --package contracts --package voice_studio`: `contracts` PASS, `voice_studio` PASS với số test khớp lần chạy tay (collector test là skip trong worktree).

- [ ] **Step 6: Tài liệu**

- `docs/KIEN-TRUC-GOI.md`: thêm bảng "Từng gói" — cột Gói | Venv | Thư mục test | Nhóm trong `pyproject.toml` | Lệnh chạy (`python -m <gói>`; `voicecard`, `media_common` ghi "thư viện"). Thêm các ý: test của gói nằm ở `<gói>/tests/` và theo cùng ranh giới import với gói; `tests/` ở gốc chỉ chứa test xuyên gói (ranh giới, tương thích, thư viện theo gói, công cụ chạy test); chạy tất cả bằng `python tools/run_tests.py`, một gói bằng `--package <tên>`; `tests/test_package_deps.py` kiểm khai báo thư viện. Sửa câu cuối: `tests/test_tts.py` → `vidgen/tests/test_tts.py`.
- `CLAUDE.md:21` và `AGENTS.md:25`: lệnh test thành `python tools/run_tests.py` (chạy lần lượt từng gói bằng đúng venv; `--package <tên>` cho một gói); ghi thêm `python -m pytest -q -m "not integration"` vẫn chạy các gói dùng `.venv` của repo.
- Tiếng Việt, câu ngắn, theo giọng văn sẵn có của file.

- [ ] **Step 7: Commit**

Ba commit: `fix(studio_hub): fall back to the running interpreter when the repo venv is missing`, `test(voice_studio): skip the Empire inventory test when untracked inputs are absent`, `feat(tools): add per-package test runner` (runner, test, tài liệu).

---

## Ghép và QA (Claude)

1. Ghép vào nhánh `refactor/monorepo-step2-package-layout` (worktree `gen-video-mono2`) theo thứ tự W1 → W2 → W3. Dự kiến chỉ xung đột nhỏ trong `pyproject.toml` (bảng khác nhau của W1 và W2).
2. Sau khi ghép: `studio_hub/tests/test_hub_python_lookup.py` của W3 nằm trong `testpaths` của W1. Chạy `python tools/run_tests.py` (đủ 6 bộ), `tests/test_package_deps.py` bằng cả hai venv, test `integration` của voice (`voice_studio/tests/test_library.py`, `test_voice_config.py`, `test_dub_api.py`). Số test repo-venv thu được = 290 + số test mới; voice = 586 + 0.
3. Sau khi ghép vào nhánh chính ở thư mục gốc: test collector chạy thật (không skip) và pass.
4. Một Codex QA độc lập theo `qa-review-task`; dừng khi không còn lỗi S1/S2 mới.
5. QA giao diện trên bản đã ghép (lần cuối kiểm bằng trình duyệt là `eccc666`; bước 1 chỉ kiểm qua HTTP): chạy lại vitest và 27 test Playwright của `voice_studio/web`; mở ViVoice Studio và Studio Hub từ bản ghép trên cổng 7890–7899, đi qua các trang chính bằng trình duyệt thật (thư viện giọng, tạo giọng, dự án, lồng tiếng, lịch sử; trang chủ Hub, danh sách job, chạy một job nhẹ), chụp ảnh ở 1440 px và 390 px, ghi lỗi console và request lỗi. Không GPU, không đụng 7865/7866/8010.
