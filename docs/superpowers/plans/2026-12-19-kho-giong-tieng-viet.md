# Kho giọng tiếng Việt chuẩn phòng thu: kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mỗi giọng trong `D:\AI\VoiceStudio\voices` có cấu hình tối ưu đã đo và đã nghe duyệt. Gọi "dùng giọng X cho video Y" là ra bản đọc tiếng Việt tốt nhất của giọng đó, không phải dò lại tay.

**Architecture:** Thêm "thẻ giọng" `card.json` đặt cạnh `profile.json`. Thẻ giữ trạng thái, quyền dùng, cấu hình đã chốt, lỗi đã biết, điểm đo và phán quyết nghe. Bộ đo `bench` dùng 60 câu cố định, nặng về tiếng Việt, chấm bằng Whisper, ECAPA so đoạn giữ riêng, điểm tự nhiên và số đo ngữ điệu. Lệnh `certify` dò lưới cấu hình trên bộ đo, ghi cấu hình thắng vào thẻ và xuất gói nghe mù. Hàng đợi `certify --queue` chạy qua đêm.

**Tech Stack:** Python 3.12 trong `D:\AI\VoiceStudio\.venv` (torch 2.10 cu128, transformers 5.23, librosa 1.0, onnxruntime 1.32, vieneu 3.8.4, VoxCPM2), Whisper large-v3-turbo, ECAPA port trong `voice_studio/speaker.py`, FastAPI trong `voice_studio/server.py`, pytest.

**Spec:** [docs/KE-HOACH-KHO-GIONG-2027.md](../../KE-HOACH-KHO-GIONG-2027.md) (audit và kế hoạch giai đoạn). Bổ sung của người dùng ngày 19/12/2026: "những cái nào cần thiết mà làm giọng tốt hơn thì cứ làm nhưng nhớ phải tối ưu tốt nhất là cho tiếng Việt, song ngữ là phụ".

## Tiến độ ngày 19/12/2026

Đã triển khai ở nhánh `codex/kho-giong-tieng-viet`. Các bước có chung tệp được gom commit. Dữ liệu thật ở ổ D, test dùng bản sao. Trang duyệt bản mới ở [cổng 8011](http://127.0.0.1:8011/bank). [Kiểm kê 55 giọng và bản nháp](D:/AI/VoiceStudio/outputs/bank-20261219/KHO-GIONG.md).

- Chờ người dùng xác nhận [60 câu](D:/AI/VoiceStudio/outputs/bank-20261219/60-cau.txt) trước các lượt GPU ở Task 9–11, 14 và 15. Chưa đo thời gian certify thật, chưa có kết quả so sánh giữa engine và chưa xác nhận giọng đạt.
- Task 8 có 33 mẫu đối chiếu. Chỉ dùng mẫu nguồn khi đủ bằng chứng tách biệt. Task 15 đã kiểm giấy phép HF và nạp hai engine. Task 16 thiếu bản thu và giấy đồng ý mới.
- Các ghi chú lịch sử về 13 file và nhánh gốc giữ ở dưới. Thực tế có 12 file Voice Studio được kế thừa, ngoài ra còn có thay đổi vidgen, test và tài liệu.

## Global Constraints

- **Tiếng Việt trước.** Điểm tổng hợp và lựa chọn cấu hình chỉ tính các nhóm câu tiếng Việt. Nhóm song ngữ chỉ báo riêng và chỉ dùng để phân xử khi hai cấu hình hoà. Không đổi bất kỳ ngưỡng nào làm giảm độ chặt kiểm tiếng Việt để cứu câu tiếng Anh.
- **Không đổi hành vi giọng chưa có thẻ.** Giọng không có `card.json` phải chạy y như hôm nay: engine `voxcpm2`, `pause_scale` 1.0, có room tone, 2 ứng viên mỗi câu.
- **Không làm mất cache câu.** `card.json` là file riêng; sửa thẻ không được đổi `profile_cache_fingerprint` trong `voice_studio/pipeline.py`. Riêng khối `tuning` phải vào fingerprint cache audio cuối của `vidgen` (`_studio_fingerprint` trong `vidgen/tts.py`).
- **Module dùng chung không nạp thư viện ML.** `vidgen/voice_card.py` chỉ dùng thư viện chuẩn, giống `vidgen/studio_voices.py`.
- **Ghi file UTF-8**, `ensure_ascii=False`. Tên giọng, bí danh và ghi chú có dấu tiếng Việt.
- **Tài nguyên máy:** kiểm RAM trống ≥ 8 GB trước mỗi job GPU nặng (mỗi giọng trong `certify`). Chỉ một job GPU sinh giọng tại một thời điểm, vì chỉ có một RTX 5070 12 GB. Không tắt hay ngắt job người khác đang chạy.
- **Cài gói:** venv `D:\AI\VoiceStudio\.venv` không có pip; cài bằng `uv pip install --python D:\AI\VoiceStudio\.venv\Scripts\python.exe …`. Người dùng đã cho phép làm những gì cần để giọng tốt hơn (19/12/2026). Nếu `uv pip install --dry-run` cho thấy gói sẽ đổi phiên bản `torch`, `transformers`, `numpy` hoặc `vieneu`, **không cài vào venv chính**: tạo venv riêng `D:\AI\VoiceStudio\.venv-score` (hoặc `.venv-<engine>`) và gọi qua tiến trình con.
- **Quyền dùng:** không gắn `commercial_ok: true` cho giọng clone từ demo Vbee, ElevenLabs, TikTok hay bất kỳ người thật nào chưa có giấy đồng ý. Preset VieNeu "Ngọc Huyền" và "Phạm Tuyên" luôn `internal_only: true`.
- **Tai người dùng quyết định cuối.** Không tự chuyển giọng sang `certified`; chỉ phán quyết nghe của người dùng làm việc đó.
- **Lệnh test `voice_studio`** (dùng ở mọi task, gọi tắt là `VS_TEST <file>`):
  `$env:VOICE_STUDIO_ROOT='D:\AI\VoiceStudio'; & D:\AI\VoiceStudio\.venv\Scripts\python.exe -m pytest -q <file> -m "not integration" -p no:cacheprovider`
- **Lệnh test `vidgen`:** `.venv\Scripts\python -m pytest -q tests/test_tts.py -m "not integration"`.
- Test không được đọc hay ghi `D:\AI\VoiceStudio\voices` thật; dùng `tmp_path` và truyền `voices_dir` tường minh.
- Sau khi sửa tài liệu trong `skills/`, chạy `python tools/sync_skills.py`.

## Review Focus

1. **Giọng chưa có thẻ hoặc thẻ hỏng** (JSON lỗi, thiếu khóa, khóa lạ): phải chạy như hôm nay và in một cảnh báo, không dừng job. Kiểm ở Task 1 (`test_load_card_missing_or_corrupt_returns_default`).
2. **Trùng tên khi gọi giọng:** "Adam" và "Adam bựa" là hai giọng khác nhau; `hf-adam-tiktok-vn` là giọng thứ ba. Đường dẫn file có thật và thư mục giọng trùng tên luôn thắng bí danh. Kiểm ở Task 2 (`test_alias_resolution_precedence`).
3. **Sửa thẻ (điểm đo, phán quyết) không được xoá cache câu**, nhưng đổi `tuning` phải làm `vidgen` sinh lại audio. Kiểm ở Task 2 (`test_card_bench_update_keeps_take_cache`, `test_tuning_change_busts_vidgen_fingerprint`).
4. **Ba lớp từ điển khi đặt `VOICE_STUDIO_LEXICON`:** hôm nay biến này thay hẳn từ điển kênh; sau thay đổi, từ điển kênh vẫn áp dụng và lớp dự án đè lên. Cùng một khóa ở ba lớp thì lớp dự án thắng. Kiểm ở Task 4 (`test_lexicon_layer_order`, `test_project_env_no_longer_drops_channel_lexicon`).
5. **`certify` bị ngắt giữa chừng** (mất điện, hết VRAM): chạy lại phải bỏ qua các cấu hình đã xong và không ghi kết quả dở vào thẻ. Kiểm ở Task 11 (`test_certify_resume_skips_finished_configs`, `test_certify_partial_run_does_not_touch_card`).

---

## File Structure

| File | Trách nhiệm |
|---|---|
| `vidgen/voice_card.py` (mới) | Dataclass `VoiceCard`, `Rights`, `Tuning`; đọc/ghi `card.json`; phân giải bí danh; fingerprint `tuning`. Chỉ thư viện chuẩn |
| `vidgen/studio_voices.py` (sửa) | Giữ nguyên tên hàm công khai, nhưng đọc từ thẻ thay vì `NATIVE_PRESETS` / `VBEE_PROFILES` |
| `voice_studio/bank.py` (mới) | `migrate_cards`, `audit_bank`, `import_vieneu_presets`, ghi phán quyết |
| `voice_studio/rights.py` (sửa) | Ưu tiên `card.rights`; sửa ghi chú VieNeu v3 sang Apache-2.0 |
| `voice_studio/normalizer.py` (sửa) | Từ điển ba lớp: kênh → giọng → dự án |
| `voice_studio/naturalness.py` (mới) | Điểm tự nhiên dự đoán (UTMOSv2, dự phòng DNSMOS) |
| `voice_studio/prosody.py` (mới) | Số đo ngữ điệu tiếng Việt: biên độ cao độ, độ rơi cuối câu, nhịp, khoảng nghỉ |
| `voice_studio/assets/bench/bench-vi-v1.json` (mới) | 60 câu chuẩn, có nhóm và trọng số |
| `voice_studio/assets/bench/bench-vi-v1-long.txt` (mới) | Đoạn liền khoảng 90 giây |
| `voice_studio/bench.py` (mới) | Chạy bộ đo, tính điểm, xuất `report.json` và `index.html` |
| `voice_studio/certify.py` (mới) | Dò lưới, tiếp tục khi bị ngắt, chọn cấu hình, gói nghe mù, hàng đợi |
| `voice_studio/cli.py` (sửa) | Lệnh `bank`, `bench`, `certify`, `lint-script` |
| `voice_studio/server.py` (sửa) | Trang kho `/bank` và `POST /bank/{voice_id}/verdict` |
| `voice_studio/qa.py` (sửa) | Thêm khóa xếp hạng theo điểm tự nhiên (sau cổng đo); thăm dò đoạn `<en>` (ưu tiên thấp) |
| `voice_studio/tests/test_voice_card.py`, `test_bank.py`, `test_lexicon_layers.py`, `test_naturalness.py`, `test_prosody.py`, `test_bench.py`, `test_certify.py` (mới) | Test theo task |
| `docs/VOICE-STUDIO-HUONG-DAN.md`, `skills/gen-video/…` (sửa) | Hướng dẫn dùng thẻ, bench, certify |

---

## Giai đoạn A · Thẻ giọng và dọn kho

### Task 0: Chốt nền trước khi sửa code

**Files:** không sửa code.

- [x] **Step 1:** Báo người dùng rằng nhánh `feat/ai-video-autoedit-empire-edu` có 13 file `voice_studio/` sửa chưa commit. Xin phép commit riêng các thay đổi đó (dùng skill `ship-pr`) hoặc tạo worktree mới từ trạng thái hiện tại. Không bắt đầu Task 1 khi chưa có câu trả lời.
- [x] **Step 2:** Chạy `VS_TEST voice_studio/tests`. Kỳ vọng: `125 passed`. Ghi số này làm mốc.
- [x] **Step 3:** Sao lưu `D:\AI\VoiceStudio\voices\*\profile.json` vào `D:\AI\VoiceStudio\backups\profiles-20261219\` (chỉ file JSON, giữ cấu trúc thư mục).

### Task 1: Module thẻ giọng `vidgen/voice_card.py`

**Files:**
- Create: `vidgen/voice_card.py`
- Test: `voice_studio/tests/test_voice_card.py`

**Interfaces:**
- Produces:
  - `@dataclass class Rights: license: str = "unknown"; commercial_ok: bool = False; internal_only: bool = False; source_url: str = ""; consent_file: str | None = None; note: str = ""`
  - `@dataclass class Tuning: engine: Literal["voxcpm2","vieneu"] = "voxcpm2"; steps: int = 24; cfg_scale: float | None = None; temperature: float = 0.78; top_k: int = 25; pause_scale_studio: float | None = None; candidates: int = 2; prompt_style: str | None = None; room_tone: bool = True`
  - `@dataclass class VoiceCard: voice_id: str; status: Literal["draft","tested","certified","retired"] = "draft"; aliases: list[str]; rights: Rights; tags: dict[str, object]; tuning: Tuning; known_issues: list[str]; bench: dict; human: list[dict]; updated_at: str = ""`
  - `CARD_FILE = "card.json"`
  - `load_card(voices_dir: Path, voice_id: str) -> VoiceCard` — không có file hoặc file hỏng thì trả thẻ mặc định (`warnings.warn` khi hỏng). Bỏ qua khóa lạ.
  - `save_card(voices_dir: Path, card: VoiceCard) -> Path` — ghi nguyên tử (file tạm rồi `os.replace`), cập nhật `updated_at` (ISO, giờ máy).
  - `has_card(voices_dir: Path, voice_id: str) -> bool`
  - `tuning_fingerprint(card: VoiceCard) -> str` — sha1 12 ký tự của `json.dumps(asdict(card.tuning), sort_keys=True)`.
  - `normalize_alias(name: str) -> str` — chuyển thường, `đ→d`, bỏ dấu (NFD), gộp khoảng trắng/gạch thành `-`; giống khóa của `studio_shortcut` hiện tại.
  - `alias_index(voices_dir: Path) -> dict[str, str]` — `normalize_alias(alias) → voice_id` cho mọi thẻ không ở trạng thái `retired`.

- [x] **Step 1: Viết test hỏng**

```python
def test_load_card_missing_or_corrupt_returns_default(tmp_path):
    assert load_card(tmp_path, "x").status == "draft"
    (tmp_path / "y").mkdir(); (tmp_path / "y" / "card.json").write_text("{bad", encoding="utf-8")
    with pytest.warns(UserWarning):
        c = load_card(tmp_path, "y")
    assert c.tuning.engine == "voxcpm2" and c.tuning.pause_scale_studio is None and c.tuning.room_tone is True

def test_card_roundtrip_utf8_and_unknown_keys(tmp_path):
    c = VoiceCard(voice_id="vbee-quoc-huy-pro", aliases=["Quốc Huy Pro"])
    c.tuning.pause_scale_studio = 0.35
    p = save_card(tmp_path, c)
    raw = json.loads(p.read_text(encoding="utf-8")); raw["future_key"] = 1
    p.write_text(json.dumps(raw, ensure_ascii=False), encoding="utf-8")
    assert "Quốc Huy Pro" in p.read_text(encoding="utf-8")
    assert load_card(tmp_path, "vbee-quoc-huy-pro").tuning.pause_scale_studio == 0.35

def test_tuning_fingerprint_changes_only_with_tuning():
    a = VoiceCard(voice_id="v"); b = VoiceCard(voice_id="v", known_issues=["thủng → thùng"])
    assert tuning_fingerprint(a) == tuning_fingerprint(b)
    b.tuning.steps = 28
    assert tuning_fingerprint(a) != tuning_fingerprint(b)

def test_alias_index_skips_retired(tmp_path):
    save_card(tmp_path, VoiceCard(voice_id="a", aliases=["Hải Đăng"]))
    save_card(tmp_path, VoiceCard(voice_id="b", aliases=["Bình"], status="retired"))
    assert alias_index(tmp_path) == {"hai-dang": "a"}
```

- [x] **Step 2:** `VS_TEST voice_studio/tests/test_voice_card.py` → FAIL (`ModuleNotFoundError: vidgen.voice_card`).
- [x] **Step 3:** Viết `vidgen/voice_card.py` theo Interfaces. Lồng dataclass khi đọc: dựng `Rights(**known_keys)`, `Tuning(**known_keys)` sau khi lọc khóa theo `dataclasses.fields`.
- [x] **Step 4:** `VS_TEST voice_studio/tests/test_voice_card.py` → PASS.
- [x] **Step 5:** Commit `feat(voice): thẻ giọng card.json`.

### Task 2: Đưa cấu hình cứng ra khỏi code

**Files:**
- Modify: `vidgen/studio_voices.py` (toàn file), `voice_studio/mastering.py:47-58`, `vidgen/tts.py:118-145`, `vidgen/tts.py:688-694`, `voice_studio/engines/vieneu_engine.py:155-166`
- Test: `voice_studio/tests/test_voice_card.py`, `tests/test_tts.py`

**Interfaces:**
- Consumes: Task 1.
- Produces (giữ nguyên chữ ký cũ để `cli.py`, `server.py`, `dubbing.py`, `enroll.py` không phải sửa):
  - `studio_voices_dir() -> Path` — `Path(os.environ.get("VOICE_STUDIO_ROOT", r"D:\AI\VoiceStudio")) / "voices"`.
  - `studio_shortcut(name: str | Path, voices_dir: Path) -> str | None` — tra `alias_index(voices_dir)`; giữ quy tắc cũ: đường dẫn có thật hoặc thư mục `voices_dir/<key>/profile.json` có thật thì trả `None`.
  - `shortcut_engine(shortcut: str | None, voices_dir: Path | None = None) -> Literal["vieneu","voxcpm2"]` — `load_card(...).tuning.engine` khi có shortcut, ngược lại `"voxcpm2"`.
  - `default_pause_scale(voice_id: str, engine: str, preset: str, voices_dir: Path | None = None) -> float` — trả `tuning.pause_scale_studio` khi `preset == "studio"`, thẻ có giá trị và `engine == tuning.engine`; ngược lại `1.0`.
  - `native_vieneu_preset(voice_id: str, voices_dir: Path | None = None) -> str | None` — tên preset VieNeu gốc lấy từ `profile.json` → `extra.vieneu_preset` khi `tuning.engine == "vieneu"`; thay cho tra `NATIVE_PRESETS` trong `vieneu_engine.py`.
  - Xoá hằng `NATIVE_PRESETS`, `VBEE_PROFILES`.
- `mastering._room_template`: bỏ room tone khi `not load_card(...).tuning.room_tone` hoặc không có `room_tone_wav`.
- `vidgen/tts._studio_fingerprint`: thay hai nhánh `"vieneu-clean-pauses-v2"` / `"vbee-clean-pauses-v2"` bằng `f"tuning:{tuning_fingerprint(card)}"` cho mỗi id; thêm mtime của `voices/<id>/lexicon.json` (Task 4 dùng). Tăng `STUDIO_FP_VERSION`.

- [x] **Step 1: Viết test hỏng** trong `voice_studio/tests/test_voice_card.py`:

```python
def test_alias_resolution_precedence(tmp_path):
    for vid, alias in [("vieneu-adam-bua", "Adam bựa"), ("vieneu-adam", "Adam")]:
        save_card(tmp_path, VoiceCard(voice_id=vid, aliases=[alias]))
    assert studio_shortcut("Adam bựa", tmp_path) == "vieneu-adam-bua"
    assert studio_shortcut("adam", tmp_path) == "vieneu-adam"
    (tmp_path / "adam").mkdir(); (tmp_path / "adam" / "profile.json").write_text("{}", encoding="utf-8")
    assert studio_shortcut("Adam", tmp_path) is None          # local profile dir wins

def test_no_card_keeps_todays_defaults(tmp_path):
    assert shortcut_engine(None, tmp_path) == "voxcpm2"
    assert default_pause_scale("ngoc-huyen-2-0", "voxcpm2", "studio", tmp_path) == 1.0

def test_pause_scale_only_for_studio_and_matching_engine(tmp_path):
    c = VoiceCard(voice_id="vbee-quoc-huy-pro"); c.tuning.pause_scale_studio = 0.35
    save_card(tmp_path, c)
    assert default_pause_scale("vbee-quoc-huy-pro", "voxcpm2", "studio", tmp_path) == 0.35
    assert default_pause_scale("vbee-quoc-huy-pro", "voxcpm2", "tiktok-viral", tmp_path) == 1.0
    assert default_pause_scale("vbee-quoc-huy-pro", "vieneu", "studio", tmp_path) == 1.0

def test_card_bench_update_keeps_take_cache(tmp_path, monkeypatch):
    # profile_cache_fingerprint must not change when card.json changes
    ...  # build a minimal VoiceProfile in tmp voices dir, compute fp, save_card(... bench={"x":1}), recompute, assert equal
```

  Trong `tests/test_tts.py`:

```python
def test_tuning_change_busts_vidgen_fingerprint(tmp_path, monkeypatch):
    # set VOICE_STUDIO_ROOT=tmp_path, create voices/v/profile.json + card; fp1 = _studio_fingerprint("x", "v")
    # change card.tuning.steps -> fp2 != fp1 ; change card.bench only -> fp3 == fp2
```

- [x] **Step 2:** Chạy hai bộ test → FAIL.
- [x] **Step 3:** Sửa các file theo Interfaces.
- [x] **Step 4:** `VS_TEST voice_studio/tests` và lệnh test `vidgen` → PASS, số test `voice_studio` ≥ 125 + test mới.
- [x] **Step 5:** `grep -rn "NATIVE_PRESETS\|VBEE_PROFILES" voice_studio vidgen` → không còn kết quả.
- [x] **Step 6:** Commit `refactor(voice): đọc cấu hình giọng từ card.json`.

### Task 3: Di trú kho, audit kho và sửa ghi chú quyền

**Files:**
- Create: `voice_studio/bank.py`
- Modify: `voice_studio/rights.py:23-50`, `voice_studio/cli.py` (lệnh `bank`)
- Test: `voice_studio/tests/test_bank.py`

**Interfaces:**
- Consumes: Task 1–2.
- Produces:
  - `migrate_cards(voices_dir: Path, *, overwrite: bool = False) -> list[str]` — tạo thẻ cho mọi thư mục có `profile.json` mà chưa có thẻ; trả danh sách id đã tạo.
  - `audit_bank(voices_dir: Path) -> list[dict]` — mỗi giọng một dòng: `voice_id, status, gender, accent, reference_sec, has_held_out, styles, license, commercial_ok, internal_only, problems: list[str]`.
  - `record_verdict(voices_dir: Path, voice_id: str, verdict: Literal["dat","can-sua","loai"], note: str = "") -> VoiceCard` — thêm vào `card.human`; `dat` → `certified`, `loai` → `retired`, `can-sua` → `tested`.
  - CLI: `vs.ps1 bank migrate [--overwrite]`, `vs.ps1 bank audit [--json]`, `vs.ps1 bank verdict <voice> <dat|can-sua|loai> [--note "..."]`.

Giá trị di trú cố định (lấy từ code và báo cáo hiện tại):

| voice_id | aliases | status | tuning |
|---|---|---|---|
| `vbee-quoc-huy-pro` | `Quốc Huy Pro`, `quoc-huy-pro` | `tested` | `voxcpm2`, steps 24, `pause_scale_studio` 0.35, `room_tone` false |
| `vbee-thanh-long-beta` | `Thanh Long Beta`, `thanh-long-beta` | `tested` | `voxcpm2`, steps 24, 0.45, `room_tone` false |
| `vieneu-hai-dang` | `Hải Đăng`, `hai-dang` | `tested` | `vieneu`, temperature 0.78, 0.45, `room_tone` false |
| `vieneu-adam-bua` | `Adam bựa`, `adam-bua` | `tested` | `vieneu`, 0.45, `room_tone` false |
| `extra.source_type == "vieneu_v1_sample"` và `reference_duration_sec < 8` | — | `retired` | mặc định |
| Preset VieNeu v3 khác (12 giọng) | `extra.vieneu_preset` (ví dụ `Mai Anh`) | `draft` | mặc định (engine chọn sau ở `certify`), `room_tone` false |
| Còn lại | — | `draft` | mặc định; `room_tone` false nếu `source_type` là `vbee_official_demo` |

Quyền khi di trú:

| Nguồn | `license` | `commercial_ok` | `internal_only` |
|---|---|---|---|
| `vieneu_v3_preset` | `Apache-2.0 (VieNeu v3 Turbo, theo trang model 19/12/2026)` | true | false |
| Preset VieNeu "Ngọc Huyền", "Phạm Tuyên" | như trên | false | true |
| `vbee_official_demo`, mọi `ngoc-huyen-*`, `auto-*`, nguồn trong `elevenlabs_vi`, `gemini_azure_vi`, `tiktok_viral` | `demo` / `third-party` | false | true |
| `vieneu_v1_sample`, `hf-*` (dataset chưa kiểm) | `unknown` | false | false |
| `empire-nam` (`rights_confirmed: true`) | `consent` | true | false |
| Thiếu `source_type` (15 hồ sơ) | suy từ `source_file` như `rights.py` đang làm; không suy được → `unknown` | false | false |

`rights.license_warning(profile)`: nếu có thẻ thì dựa vào `card.rights` (`commercial_ok` → không cảnh báo; `internal_only` → cảnh báo "chỉ thử nội bộ"; `unknown` → cảnh báo "chưa rõ quyền"). Không có thẻ thì giữ logic cũ, nhưng câu cho `vieneu_v3_preset` đổi thành Apache-2.0.

- [x] **Step 1: Viết test hỏng** `test_migrate_cards_seeds_tuned_voices`, `test_migrate_keeps_existing_card_without_overwrite`, `test_short_v1_sample_is_retired`, `test_rights_vieneu_v3_commercial_except_named_presets`, `test_vbee_demo_internal_only`, `test_record_verdict_status_transitions`, `test_audit_flags_short_reference_and_missing_held_out` (ngưỡng mẫu ngắn: `reference_duration_sec < 8`).
- [x] **Step 2:** `VS_TEST voice_studio/tests/test_bank.py` → FAIL.
- [x] **Step 3:** Viết `bank.py`, sửa `rights.py`, thêm lệnh CLI.
- [x] **Step 4:** `VS_TEST voice_studio/tests` → PASS.
- [x] **Step 5:** Chạy thật `.\voice_studio\vs.ps1 bank migrate` rồi `.\voice_studio\vs.ps1 bank audit`. Kỳ vọng: 44 thẻ; 4 `tested`, 6 `retired`, 34 `draft`. Gửi bảng audit cho người dùng.
- [x] **Step 6:** Chạy `.\voice_studio\vs.ps1 speak --voice "Quốc Huy Pro" --text "Giữa âm hai và âm năm, số nào lớn hơn?"` và `--voice "Hải Đăng"`. Kỳ vọng: `manifest.json` ghi đúng engine và `pause_scale` như trước di trú (0.35 / 0.45).
- [x] **Step 7:** Commit `feat(voice): di trú thẻ giọng, audit kho, sửa ghi chú quyền VieNeu`.

### Task 4: Từ điển phát âm ba lớp

**Files:**
- Modify: `voice_studio/normalizer.py:355-475`, `voice_studio/pipeline.py:522-560` (sau bước 1/5), `voice_studio/dubbing.py:189`
- Test: `voice_studio/tests/test_lexicon_layers.py`

**Interfaces:**
- Produces:
  - `VietnameseTextNormalizer.set_voice_lexicon(path: Path | None) -> None` — đặt lớp giọng; hot-reload theo mtime như lớp kênh.
  - Thứ tự hợp nhất: kênh `STUDIO_DATA_ROOT/custom_lexicon.json` → giọng `voices/<id>/lexicon.json` → dự án `$env:VOICE_STUDIO_LEXICON` (bỏ qua nếu trùng đường dẫn kênh). Khóa trùng: lớp sau thắng.
  - `VoiceStudioPipeline.synthesize`: gọi `self.chunker.normalizer.set_voice_lexicon(profile.dir / "lexicon.json")` ngay sau khi phân giải hồ sơ, trước khi chia câu. Hội thoại nhiều giọng: chỉ dùng từ điển của giọng chính (ghi chú trong docstring).
  - `dubbing.py`: normalizer dòng 189 cũng nhận lớp giọng của `voice_id` trong bảng cue.

- [x] **Step 1: Viết test hỏng**

```python
def test_lexicon_layer_order(tmp_path, monkeypatch):
    (tmp_path / "custom_lexicon.json").write_text('{"Simpson": "xim xơn", "R": "e"}', encoding="utf-8")
    voice, proj = tmp_path / "v.json", tmp_path / "p.json"
    voice.write_text('{"R": "e rờ", "pi": "pi"}', encoding="utf-8")
    proj.write_text('{"pi": "bi"}', encoding="utf-8")
    monkeypatch.setattr(normalizer_mod, "STUDIO_DATA_ROOT", tmp_path)
    monkeypatch.setenv("VOICE_STUDIO_LEXICON", str(proj))
    n = VietnameseTextNormalizer(); n.set_voice_lexicon(voice)
    out = n.normalize("Simpson R pi", auto_en=False).vieneu_text
    assert "xim xơn" in out and "e rờ" in out and "bi" in out

def test_project_env_no_longer_drops_channel_lexicon(...): ...
def test_voice_lexicon_hot_reload_on_mtime(...): ...
def test_missing_voice_lexicon_is_noop(...): ...
```

  (Thuộc tính đầu ra cụ thể — `vieneu_text` hay `voxcpm_text` — lấy theo kết quả `normalize` hiện có; giữ cùng một thuộc tính trong cả bốn test.)

- [x] **Step 2:** `VS_TEST voice_studio/tests/test_lexicon_layers.py` → FAIL.
- [x] **Step 3:** Sửa `normalizer.py`, `pipeline.py`, `dubbing.py`.
- [x] **Step 4:** `VS_TEST voice_studio/tests` → PASS.
- [x] **Step 5:** Chép các mục chung của `projects/empire-62-hinh-hoc/phat-am-1.json`, `-2`, `-3` (ví dụ `"R": "e rờ"`, `"parabol": "pa ra bôn"`) vào `voices/<id>/lexicon.json` của giọng tương ứng (1 → `vbee-quoc-huy-pro`, 2 → `vieneu-hai-dang`, 3 → `vbee-thanh-long-beta`). Giữ nguyên file dự án.
- [x] **Step 6:** Ghi thay đổi hành vi `VOICE_STUDIO_LEXICON` vào `docs/VOICE-STUDIO-HUONG-DAN.md` mục 5.2.
- [x] **Step 7:** Commit `feat(voice): từ điển phát âm theo giọng`.

---

## Giai đoạn B · Bộ đo tiếng Việt

### Task 5: Bộ câu chuẩn `bench-vi-v1`

**Files:**
- Create: `voice_studio/assets/bench/bench-vi-v1.json`, `voice_studio/assets/bench/bench-vi-v1-long.txt`
- Create: `voice_studio/bench_set.py`
- Test: `voice_studio/tests/test_bench.py`

**Interfaces:**
- Produces:
  - `@dataclass class BenchItem: id: str; group: str; text: str; weight: float; vi: bool`
  - `load_bench_set(name: str = "bench-vi-v1") -> list[BenchItem]`
  - `quick_subset(items: list[BenchItem], n: int = 20) -> list[BenchItem]` — lấy đều theo nhóm, cố định thứ tự (không ngẫu nhiên), luôn giữ ít nhất 2 câu nhóm `thanh_dieu`.

Định dạng JSON: `{"version": "bench-vi-v1", "items": [{"id": "kc01", "group": "ke_chuyen", "text": "...", "weight": 1.0}]}`. `vi` = `group != "song_ngu"`.

Nhóm và số câu (tổng 60; 54 tiếng Việt):

| group | Số câu | Phải có |
|---|---|---|
| `ke_chuyen` | 6 | Kể chuyện, tài liệu; câu nối dài có dấu phẩy |
| `giang_bai` | 8 | Phân số, số thập phân "9,8", đơn vị "m/s²", "km/h", `<math>b² - 4ac</math>`, "pi R bình phương" |
| `tin_tuc` | 6 | Ngày tháng "19/12/2026", tỉ lệ "25%", tiền "180.000 đồng" |
| `hook` | 6 | Câu mở đầu TikTok năng lượng cao, có cảm thán và câu hỏi tu từ |
| `hoi_cam_than` | 6 | Câu hỏi có/không, câu hỏi có từ để hỏi, câu cảm thán; kết bằng thanh ngang và thanh huyền để đo độ rơi cuối câu |
| `cau_dai` | 6 | Câu trên 35 âm tiết, không có dấu phẩy ở 1–2 câu (thử chia nhịp) |
| `thanh_dieu` | 8 | Cặp dễ nhầm đã gặp: thủng/thùng, nghìn/ngân, nắm/năm, tường/tưởng, lùi/lui, đề/để; đủ 6 thanh trong mỗi câu; vần khó ươ, uyê, oai; âm cuối -t, -c, -ch, -p; cặp âm đầu tr/ch, s/x, r/d/gi, n/l |
| `ten_rieng_so` | 8 | Năm "2027", số "44" và "144", "1.234.567", tên nước ngoài đã phiên âm có trong từ điển kênh ("Simpson"), địa danh Việt có dấu |
| `song_ngu` | 6 (weight 0.5) | Mỗi câu theo mẫu "[vế Việt ≥ 3 từ] + `<en>` câu Anh đầy đủ `</en>`"; không có từ Anh đơn lẻ |

`bench-vi-v1-long.txt`: một bài liền 220–260 âm tiết (khoảng 90 giây ở 1×), giọng giảng giải, trộn các hiện tượng trên.

- [x] **Step 1: Viết test hỏng**

```python
def test_bench_set_shape():
    items = load_bench_set()
    assert len(items) == 60 and len({i.id for i in items}) == 60
    assert sum(i.vi for i in items) == 54
    counts = Counter(i.group for i in items)
    assert counts == {"ke_chuyen": 6, "giang_bai": 8, "tin_tuc": 6, "hook": 6, "hoi_cam_than": 6,
                      "cau_dai": 6, "thanh_dieu": 8, "ten_rieng_so": 8, "song_ngu": 6}

def test_bench_texts_normalize_without_warnings():
    chunker = ProsodicChunker()
    for it in load_bench_set():
        chunker.chunk_text(it.text, auto_en=True)
        assert not getattr(chunker, "last_warnings", []), it.id

def test_thanh_dieu_covers_six_tones(): ...   # mỗi câu nhóm thanh_dieu có đủ ngang, huyền, sắc, hỏi, ngã, nặng
def test_song_ngu_has_no_lone_english_word(): ...  # mỗi <en>…</en> có ≥ 3 từ
def test_quick_subset_is_stable_and_keeps_tone_items(): ...
```

- [x] **Step 2:** `VS_TEST voice_studio/tests/test_bench.py` → FAIL.
- [x] **Step 3:** Viết câu và `bench_set.py`. Câu do người thực hiện soạn theo bảng trên; tự nhiên như lời đọc video, không phải câu luyện phát âm vô nghĩa.
- [x] **Step 4:** Test → PASS.
- [x] **Step 5:** Gửi danh sách 60 câu cho người dùng duyệt (một lần, trước khi chạy GPU ở Task 9).
- [x] **Step 6:** Commit `feat(voice): bộ câu đo bench-vi-v1`.

### Task 6: Điểm tự nhiên `voice_studio/naturalness.py`

**Files:**
- Create: `voice_studio/naturalness.py`, `voice_studio/tools/score_worker.py` (chỉ khi phải dùng venv riêng)
- Test: `voice_studio/tests/test_naturalness.py`

**Interfaces:**
- Produces:
  - `class NaturalnessScorer: backend: Literal["utmosv2","dnsmos","none"]; def score(self, samples: np.ndarray, sr: int) -> float | None; def score_files(self, paths: list[Path]) -> list[float | None]; def unload(self) -> None`
  - `get_scorer() -> NaturalnessScorer` — chọn backend theo thứ tự: UTMOSv2 trong venv chính → UTMOSv2 qua tiến trình con `.venv-score` (`score_files` gọi một lần cho cả lô) → DNSMOS ONNX (`OVRL`, file mô hình tại `D:\AI\VoiceStudio\models\dnsmos\sig_bak_ovr.onnx`) → `none`.
  - Thang điểm trả về: 1–5. `none` trả `None` và bench ghi "không đo".

- [x] **Step 1: Thử cài.** `uv pip install --dry-run --python D:\AI\VoiceStudio\.venv\Scripts\python.exe "utmosv2 @ git+https://github.com/sarulab-speech/UTMOSv2.git"`. Nếu kết quả có dòng đổi `torch`, `transformers`, `numpy` hoặc `vieneu` → tạo `D:\AI\VoiceStudio\.venv-score` bằng `uv venv` và cài vào đó. Ngược lại cài vào venv chính. Ghi lựa chọn và phiên bản vào `voice_studio/requirements-lock.txt` (mục riêng "scoring").
- [x] **Step 2:** Tải trọng số UTMOSv2 về `D:\AI\VoiceStudio\models\utmosv2\`; nếu UTMOSv2 không cài được, tải DNSMOS P.835 ONNX từ repo `microsoft/DNS-Challenge` (`DNSMOS/DNSMOS/sig_bak_ovr.onnx`), kiểm giấy phép repo và ghi vào `requirements-lock.txt`.
- [x] **Step 3: Viết test hỏng**

```python
def test_none_backend_returns_none(monkeypatch):
    s = NaturalnessScorer(backend="none"); assert s.score(np.zeros(48000, np.float32), 48000) is None

@pytest.mark.integration
def test_real_backend_orders_clean_above_noisy():
    s = get_scorer(); clean = sf.read(REF_WAV)[0]   # D:\AI\VoiceStudio\voices\vbee-quoc-huy-pro\reference_48k.wav
    noisy = clean + np.random.default_rng(0).normal(0, 0.05, clean.shape)
    assert s.score(clean, 48000) > s.score(noisy, 48000) + 0.3
```

- [x] **Step 4:** Chạy test → FAIL, viết module → PASS (`VS_TEST voice_studio/tests/test_naturalness.py`, rồi chạy riêng test integration bằng `-m integration`).
- [x] **Step 5:** Ghi chú trong docstring và tài liệu: các mô hình MOS này học chủ yếu trên tiếng Anh/Nhật; chỉ dùng để **so tương đối trong cùng một giọng** (giữa các cấu hình), không xếp hạng giữa các giọng. Sau khi người dùng có ≥ 20 phán quyết, tính tương quan Spearman giữa điểm này và phán quyết (Task 12).
- [x] **Step 6:** Commit `feat(voice): điểm tự nhiên dự đoán`.

### Task 7: Số đo ngữ điệu tiếng Việt `voice_studio/prosody.py`

**Files:**
- Create: `voice_studio/prosody.py`
- Test: `voice_studio/tests/test_prosody.py`

**Interfaces:**
- Produces:
  - `@dataclass class ProsodyStats: f0_median_hz: float; f0_range_st: float; final_fall_st: float; syl_per_sec: float; pause_ratio: float; lead_silence_s: float; tail_silence_s: float`
  - `prosody_stats(samples: np.ndarray, sr: int, *, syllables: int) -> ProsodyStats`
  - `inter_sentence_pauses(wav: np.ndarray, sr: int, spans: list[tuple[float, float]]) -> list[float]` — từ mốc câu trong `manifest.json`, tính khoảng lặng thật giữa biên có tiếng của hai câu liền nhau.

Định nghĩa cố định:
- F0 bằng `librosa.pyin`, `fmin=60`, `fmax=500`, hop 10 ms, chỉ khung có tiếng.
- `f0_range_st` = 12·log2(p95/p5) của F0 khung có tiếng.
- `final_fall_st` = 12·log2(median F0 300 ms có tiếng đầu tiên của 30% cuối câu / median F0 300 ms có tiếng cuối cùng). Dương nghĩa là rơi giọng cuối câu. Lần cô Mai: giọng thật −0,5 đến +1; bản LoRA D 1,86; zero-shot 2,85.
- `pause_ratio` = tổng khung lặng (dưới −40 dBFS so với đỉnh) bên trong câu / độ dài câu, không tính đầu và cuối.

- [x] **Step 1: Viết test hỏng** với tín hiệu tổng hợp: `test_falling_glide_has_positive_final_fall` (sin 200→150 Hz trong 2 giây → `final_fall_st` ≈ 4,98 ± 0,5), `test_flat_tone_has_zero_final_fall` (|giá trị| < 0,3), `test_syl_per_sec`, `test_inter_sentence_pauses_from_spans` (hai đoạn sin cách 0,45 giây lặng → `[0.45 ± 0.02]`).
- [x] **Step 2:** FAIL → viết module → `VS_TEST voice_studio/tests/test_prosody.py` PASS.
- [x] **Step 3:** Commit `feat(voice): số đo ngữ điệu`.

### Task 8: ECAPA so đoạn giữ riêng

**Files:**
- Modify: `voice_studio/bank.py` (thêm hàm), `voice_studio/cli.py` (lệnh `bank hold-out`)
- Test: `voice_studio/tests/test_bank.py`

**Interfaces:**
- Produces:
  - `held_out_paths(profile: VoiceProfile) -> list[Path]` — từ `extra.held_out` (chuỗi hoặc danh sách) cộng mọi `voices/<id>/held_out/*.wav`.
  - `make_held_out(voice_id: str, source: Path, start: float, end: float) -> Path` — cắt đoạn 6–15 giây từ nguồn gốc vào `voices/<id>/held_out/`, từ chối nếu đoạn giao với khoảng đã dùng làm prompt/reference (đọc từ `notes` hoặc `extra.prompt_bank`; không xác định được thì cảnh báo và yêu cầu `--force`).

- [x] **Step 1:** Test hỏng `test_held_out_paths_reads_extra_and_folder`, `test_make_held_out_rejects_overlap_with_prompt`.
- [x] **Step 2:** FAIL → viết → PASS.
- [x] **Step 3:** Với giọng có nguồn dài (Vbee demo, `co-mai`, `empire-nam`, `hf-*`), tạo một đoạn giữ riêng mỗi giọng nếu nguồn còn đoạn không dùng. Giọng preset VieNeu: tạo đoạn giữ riêng bằng cách cho chính engine VieNeu đọc một câu khác (ghi `held_out_kind: "native_render"` trong thẻ).
- [x] **Step 4:** Commit `feat(voice): đoạn giữ riêng để đo độ giống`.

### Task 9: Bộ chạy đo `voice_studio/bench.py` và lệnh `bench`

**Files:**
- Create: `voice_studio/bench.py`
- Modify: `voice_studio/cli.py`
- Test: `voice_studio/tests/test_bench.py`

**Interfaces:**
- Consumes: `load_bench_set`, `quick_subset` (Task 5); `get_scorer` (Task 6); `prosody_stats`, `inter_sentence_pauses` (Task 7); `held_out_paths` (Task 8); `VoiceStudioPipeline.synthesize` (có sẵn, `scenes=[(item.id, item.text), ...]`); `load_card`, `Tuning` (Task 1).
- Produces:
  - `@dataclass class BenchConfig: engine: str; steps: int; cfg_scale: float | None; temperature: float; pause_scale: float; prompt_style: str | None; candidates: int` và `config_id(cfg: BenchConfig) -> str` (sha1 8 ký tự của JSON sắp khóa).
  - `@dataclass class BenchResult: voice_id: str; config: BenchConfig; seeds: list[int]; per_item: list[dict]; vi_err_per_1k: float; nat_mean: float | None; sim_mean: float | None; sim_kind: Literal["held_out","reference","none"]; final_fall_mae: float | None; pause_median_s: float; en_err_per_1k: float; composite: float; seed_std: dict[str, float]; out_dir: Path`
  - `run_bench(voice_id: str, config: BenchConfig, items: list[BenchItem], *, seeds: tuple[int, ...] = (42, 1337), out_dir: Path) -> BenchResult` — chạy `synthesize` một lần cho mỗi seed (`SynthesisConfig.base_seed = seed`), `use_take_cache=True`; đọc `manifest.json` để lấy `syllable_errors` theo câu.
  - `composite_score(r: BenchResult) -> float` — công thức cố định bên dưới.
  - `write_bench_report(results: list[BenchResult], out_dir: Path) -> Path` — `report.json` và `index.html` (mỗi câu một dòng: nhóm, lời, nút phát từng seed, lỗi âm tiết, điểm tự nhiên, độ rơi cuối câu).
  - CLI: `vs.ps1 bench <voice> [--quick] [--engine] [--steps] [--cfg] [--pause-scale] [--seeds 42,1337] [--out-dir]`. Không có tham số cấu hình thì dùng `card.tuning`. Khi chạy đủ (không `--quick`) bằng đúng `card.tuning`, ghi tóm tắt vào `card.bench` (phiên bản bộ đo, ngày, các chỉ số, đường dẫn báo cáo).

Công thức (chỉ tính câu `vi == True`, trọng số theo `item.weight`):
- `vi_err_per_1k` = 1000 × Σ `syllable_errors` / Σ số âm tiết dự kiến.
- `E` = `max(0, 1 − vi_err_per_1k / 20)`.
- `N` = `(nat_mean − 1) / 4` (không đo được thì bỏ thành phần này và chia lại trọng số).
- `S` = `clip((sim_mean − 0.5) / 0.4, 0, 1)` (ECAPA so đoạn giữ riêng; không có thì so reference và ghi `sim_kind="reference"`).
- `P` = `max(0, 1 − final_fall_mae / 3)`, với `final_fall_mae` = trung bình |`final_fall_st` câu sinh − `final_fall_st` trung vị của đoạn giữ riêng|; không có đoạn giữ riêng thì dùng mốc 0,5 st.
- `composite = 100 × (0.40·E + 0.30·N + 0.20·S + 0.10·P)`.
- Nhóm `song_ngu` chỉ cho `en_err_per_1k`; không vào `composite`.
- `seed_std`: độ lệch chuẩn giữa các seed của `vi_err_per_1k`, `nat_mean`, `sim_mean`, `composite`.

- [x] **Step 1: Viết test hỏng** (không dùng GPU; giả `synthesize` bằng fixture ghi `manifest.json` và WAV giả):

```python
def test_composite_ignores_song_ngu_items(fake_pipeline): ...
def test_composite_formula_exact():
    r = make_result(vi_err_per_1k=4.0, nat_mean=3.8, sim_mean=0.78, final_fall_mae=0.9)
    assert composite_score(r) == pytest.approx(100 * (0.40*0.8 + 0.30*0.7 + 0.20*0.7 + 0.10*0.7))
def test_missing_naturalness_reweights(): ...
def test_bench_writes_card_only_for_full_run_with_card_tuning(tmp_path, fake_pipeline): ...
def test_seed_std_reported(fake_pipeline): ...
```

- [x] **Step 2:** `VS_TEST voice_studio/tests/test_bench.py` → FAIL.
- [x] **Step 3:** Viết `bench.py` và lệnh CLI.
- [x] **Step 4:** Test → PASS.
- [ ] **Step 5: Kiểm độ ổn định (A5).** Kiểm RAM ≥ 8 GB, rồi chạy thật `.\voice_studio\vs.ps1 bench "Quốc Huy Pro"` hai lần với seed khác nhau (`--seeds 42,1337` rồi `--seeds 7,99`). Ghi vào báo cáo: chênh `composite` giữa hai lần. Nếu chênh > 3 điểm, tăng mặc định lên 3 seed và ghi lý do.
- [x] **Step 6:** Commit `feat(voice): bộ chạy đo bench`.

---

## Giai đoạn C · Tự tối ưu và chứng nhận

### Task 10: Chọn bản tốt hơn theo độ tự nhiên khi sinh câu

**Files:**
- Modify: `voice_studio/engines/base.py` (thêm `naturalness: float | None = None` vào `CandidateTake`; `naturalness_rerank: bool = False` vào `SynthesisConfig`), `voice_studio/qa.py:287-297` (`rank_key`), `voice_studio/qa.py:379-477` (`score_candidates`)
- Test: `voice_studio/tests/test_clone_quality.py`

**Interfaces:**
- `rank_key` mới: `(total_score_bucket, -en_near_miss, naturalness_or_0, timbre, -syllable_errors, -cer, -duration)` trong đó `total_score_bucket = round(total_score / 5)` **chỉ khi** `naturalness_rerank` bật; tắt thì giữ đúng tuple cũ.
- Chỉ bật được khi scorer chạy trong venv chính (backend `utmosv2` hoặc `dnsmos` cùng tiến trình). Backend qua tiến trình con thì không bật, để không làm chậm từng câu.

- [x] **Step 1:** Test hỏng: `test_rank_key_unchanged_when_flag_off` (so tuple với bản cũ trên 3 take giả), `test_naturalness_breaks_tie_within_bucket`, `test_naturalness_never_beats_fewer_syllable_errors` (take có 1 lỗi âm tiết + tự nhiên 4,5 vẫn thua take 0 lỗi + tự nhiên 3,0).
- [x] **Step 2:** FAIL → sửa → `VS_TEST voice_studio/tests` PASS.
- [ ] **Step 3: Cổng quyết định.** Chạy `bench` đủ trên `vbee-quoc-huy-pro`, `vieneu-hai-dang`, `vbee-thanh-long-beta` với cờ tắt rồi bật (cùng seed). Chỉ đổi mặc định của `certify` sang bật nếu `nat_mean` tăng ≥ 0,1 ở ít nhất 2/3 giọng và `vi_err_per_1k` không tăng ở giọng nào. Ghi kết quả vào báo cáo cuối giai đoạn.
- [x] **Step 4:** Commit `feat(voice): chọn bản theo độ tự nhiên (tuỳ chọn)`.

### Task 11: Lệnh `certify` và hàng đợi

**Files:**
- Create: `voice_studio/certify.py`
- Modify: `voice_studio/cli.py`
- Test: `voice_studio/tests/test_certify.py`

**Interfaces:**
- Consumes: Task 1, 5, 9, 10.
- Produces:
  - `grid_for(voice_id: str, voices_dir: Path) -> list[BenchConfig]`:
    - VoxCPM2: `steps ∈ {16, 24, 28}` × `cfg_scale ∈ {None, 1.6, 2.0}` × `prompt_style ∈ {None} ∪ các sắc thái trong prompt bank` (tối đa 2) → 9–18 cấu hình; `candidates = 2`.
    - VieNeu (chỉ khi hồ sơ có `extra.vieneu_preset`): `temperature ∈ {0.67, 0.78, 0.86}`; thêm 9 cấu hình VoxCPM2 ở trên để so chéo engine.
    - `pause_scale` **không** nằm trong lưới sinh: chọn sau bằng `choose_pause_scale`.
  - `choose_pause_scale(result: BenchResult, voice_id: str) -> float` — dựng lại từ cache câu (không sinh lại) với `pause_scale ∈ {0.35, 0.45, 0.6, 0.8, 1.0}`, chọn giá trị đưa trung vị khoảng nghỉ giữa hai câu gần 0,45 giây nhất (khoảng chấp nhận 0,40–0,55; chuẩn lấy từ ba giọng nam đã duyệt: 0,43–0,46).
  - `pick_winner(results: list[BenchResult]) -> tuple[BenchResult, BenchResult | None]` — bỏ cấu hình có `vi_err_per_1k` lớn hơn mức tốt nhất + 2; trong số còn lại xếp theo `composite`; hai cấu hình chênh nhỏ hơn 2 × `seed_std["composite"]` gộp thì coi là hoà, ưu tiên ít `steps` hơn (nhanh hơn), rồi `en_err_per_1k` thấp hơn.
  - `certify_voice(voice_id: str, *, out_root: Path, seeds=(42, 1337), resume: bool = True) -> CertifyResult` — vòng dò trên `quick_subset(…, 20)`; lưu từng cấu hình ở `out_root/<voice_id>/grid/<config_id>.json` ngay khi xong; vòng đủ 60 câu cho 2 cấu hình đầu; chọn mức nghỉ; **chỉ khi mọi bước xong** mới ghi `card.tuning` (ánh xạ `BenchConfig` → `Tuning`: cùng tên trường, riêng `pause_scale` → `pause_scale_studio`), `card.bench`, `card.known_issues` (các từ bị lỗi ≥ 2 lần trên các seed) và `status = "tested"`.
  - `write_blind_pack(voice_id, winner, runner_up, out_dir) -> Path` — 8 câu (6 tiếng Việt từ nhóm `ke_chuyen`, `giang_bai`, `thanh_dieu`, `hoi_cam_than` + 2 câu đoạn dài), mỗi câu 2 phiên bản (thắng, nhì) cùng một mốc ngoài nếu có (`D:\AI\VoiceStudio\sources\…` cùng giọng, hoặc bản Edge/Gemini cùng lời), cân âm lượng −16 LUFS, thứ tự xáo bằng `random.Random(voice_id)`, đáp án ở `key.json` tách riêng.
  - `certify_queue(status: str = "draft", *, limit: int | None = None, order: list[str] | None = None) -> list[CertifyResult]` — trước mỗi giọng kiểm RAM trống ≥ 8 GB (`check_hardware`), không đủ thì chờ 5 phút rồi kiểm lại, tối đa 6 lần, sau đó dừng hàng đợi và báo. Lỗi một giọng không dừng cả hàng; ghi `out_root/queue-log.jsonl`.
  - CLI: `vs.ps1 certify <voice>`, `vs.ps1 certify --queue draft [--limit N]`.

- [x] **Step 1: Viết test hỏng** (pipeline giả):

```python
def test_certify_resume_skips_finished_configs(tmp_path, fake_bench):
    first = fake_bench.fail_after(3)      # raises after 3 configs
    with pytest.raises(RuntimeError): certify_voice("v", out_root=tmp_path)
    fake_bench.reset()
    certify_voice("v", out_root=tmp_path)
    assert fake_bench.calls_for_quick == len(grid_for("v", VOICES)) - 3

def test_certify_partial_run_does_not_touch_card(tmp_path, fake_bench): ...
def test_pick_winner_rejects_more_vietnamese_errors(): ...
def test_pick_winner_tie_prefers_fewer_steps(): ...
def test_choose_pause_scale_targets_045(): ...
def test_blind_pack_key_separate_and_deterministic(tmp_path): ...
def test_queue_waits_then_stops_on_low_ram(monkeypatch): ...
def test_queue_continues_after_one_voice_fails(monkeypatch): ...
```

- [x] **Step 2:** `VS_TEST voice_studio/tests/test_certify.py` → FAIL.
- [x] **Step 3:** Viết `certify.py` và CLI.
- [x] **Step 4:** `VS_TEST voice_studio/tests` → PASS.
- [ ] **Step 5: Chạy thật trên ba giọng nam.** `.\voice_studio\vs.ps1 certify "Quốc Huy Pro"`, rồi Hải Đăng, Thanh Long Beta. Ghi thời gian thực mỗi giọng. **Tiêu chí đạt:** cấu hình chọn được có `vi_err_per_1k` không cao hơn và `composite` không thấp hơn cấu hình làm tay hôm 19/12 (chạy `bench` với cấu hình cũ để so).
- [x] **Step 6:** Commit `feat(voice): certify và hàng đợi`.

### Task 12: Trang kho và nút duyệt

**Files:**
- Modify: `voice_studio/server.py`, `voice_studio/bank.py`
- Create: `voice_studio/assets/bank.html` (mẫu trang)
- Test: `voice_studio/tests/test_bank.py`

**Interfaces:**
- `GET /bank` → trang liệt kê thẻ theo trạng thái (lọc giới tính, miền, kiểu đọc, `commercial_ok`), mỗi giọng có gói nghe mù và nút đạt / cần sửa / loại.
- `GET /bank/{voice_id}/pack/{file}` → phục vụ file trong gói nghe (chỉ trong `outputs/certify/<voice_id>/pack/`, chặn `..`).
- `POST /bank/{voice_id}/verdict` body `{"verdict": "dat|can-sua|loai", "note": "...", "picked": "A|B|C"}` → gọi `record_verdict`; nếu có `picked`, đối chiếu `key.json` và ghi người dùng chọn cấu hình nào.
- `bank_calibration(voices_dir) -> dict` — khi có ≥ 20 phán quyết có `picked`: tỉ lệ người dùng chọn bản "thắng" và tương quan Spearman giữa `nat_mean` và lựa chọn.
- Trang theo `skills/impeccable/SKILL.md` và `skills/web-design-guidelines/SKILL.md` (quy định của dự án cho trang HTML duyệt).

- [x] **Step 1:** Test hỏng `test_verdict_endpoint_updates_card`, `test_pack_route_blocks_path_traversal`, `test_bank_page_lists_only_non_retired_by_default` (dùng `fastapi.testclient`).
- [x] **Step 2:** FAIL → viết → PASS.
- [x] **Step 3:** Mở `.\voice_studio\vs.ps1 serve`, vào `http://127.0.0.1:8010/bank`, duyệt thử một phán quyết rồi kiểm `card.json`.
- [x] **Step 4:** Commit `feat(voice): trang kho giọng và phán quyết nghe`.

---

## Giai đoạn D · Thêm giọng

### Task 13: Nhập 9 preset VieNeu còn thiếu

**Files:**
- Modify: `voice_studio/bank.py`
- Test: `voice_studio/tests/test_bank.py`

**Interfaces:**
- `import_vieneu_presets(names: list[str], *, passage: str, internal_only: set[str]) -> list[str]` — với mỗi tên: sinh đoạn `passage` 12–16 giây bằng engine VieNeu native preset, lưu `sources/vieneu_v3_presets/vieneu-<slug>.wav`, gọi `enroll_voice(..., transcript=passage, extra={"vieneu_preset": name, "source_type": "vieneu_v3_preset", "license": "Apache-2.0 …", "repo_url": "https://huggingface.co/pnnbao-ump/VieNeu-TTS-v3-Turbo"})`, tạo thẻ `draft` với `tuning.engine = "vieneu"`, `aliases = [name]`, `room_tone = False`.
- Danh sách cố định: Xuân Vĩnh, Thanh Bình, Ngọc Linh, Đoan Trang, Thục Đoan, Minh Triết, Đức Trí, Kim Thanh, Adam. Thêm Ngọc Huyền, Phạm Tuyên với `internal_only`. Bí danh "Adam" là giọng Nam, khác `vieneu-adam-bua` và `hf-adam-tiktok-vn` (Review Focus #2).
- `passage`: dùng chung một đoạn giới thiệu 12–16 giây trong `voice_studio/assets/bench/preset-passage.txt` (không trùng câu nào của `bench-vi-v1`).

- [x] **Step 1:** Test hỏng `test_import_sets_native_engine_and_rights` (engine VieNeu giả), `test_import_named_presets_internal_only`, `test_import_skips_existing_voice`.
- [x] **Step 2:** FAIL → viết → PASS.
- [x] **Step 3:** Chạy thật cho 11 tên; `bank audit` → 55 thẻ.
- [x] **Step 4:** Commit `feat(voice): nhập preset VieNeu còn thiếu`.

### Task 14: Chạy hàng đợi chứng nhận

**Files:** không sửa code; kết quả ở `D:\AI\VoiceStudio\outputs\certify\`.

- [ ] **Step 1:** Thứ tự ưu tiên (tiếng Việt, dùng được cho kênh trước):
  1. 9 preset VieNeu mới và 12 preset VieNeu cũ còn `draft` (đều `commercial_ok`).
  2. `empire-nam`.
  3. `hf-*` (chờ kiểm giấy phép dataset, Task 15 Step 3).
  4. Giọng `internal_only` (Vbee demo, `ngoc-huyen-*`, cô Mai) để làm mốc và thử nội bộ.
- [ ] **Step 2:** Mỗi đêm: `.\voice_studio\vs.ps1 certify --queue draft --limit 12`. Sáng hôm sau đọc `queue-log.jsonl`, gửi người dùng danh sách giọng `tested` cùng đường dẫn trang `/bank`.
- [ ] **Step 3:** Giọng có `vi_err_per_1k` > 10 sau certify: chuyển `retired` kèm lý do trong `known_issues`, trừ khi người dùng muốn giữ.

### Task 15: Thử engine mới (spike, có cổng quyết định)

**Files:**
- Create: `voice_studio/tools/engine_spike.py` (chạy trong venv riêng của từng engine, đọc `bench-vi-v1.json`, ghi WAV theo `id`)
- Modify: `voice_studio/bench.py` (thêm `score_external_wavs(voice_id, wav_dir, items) -> BenchResult` để chấm WAV sinh bên ngoài bằng cùng công thức)
- Test: `voice_studio/tests/test_bench.py` (`test_score_external_wavs_matches_internal_scoring`)

- [x] **Step 1:** Tạo `D:\AI\VoiceStudio\.venv-moss` và `D:\AI\VoiceStudio\.venv-zipvoice` bằng `uv venv`; cài MOSS-TTS v1.5 (bản 4B trước; 8B qua llama.cpp nếu 4B không vừa 12 GB) và ViZipvoice theo README của từng dự án. Ghi phiên bản vào `requirements-lock.txt` mục "spike".
- [ ] **Step 2:** Với 3 giọng đại diện có đoạn giữ riêng (`vbee-quoc-huy-pro`, `empire-nam`, một preset VieNeu nữ Bắc), clone bằng cùng `reference_48k.wav` + transcript, sinh 60 câu.
- [ ] **Step 3:** Chấm bằng `score_external_wavs`; kiểm giấy phép dataset của `hf-*` song song (`Phitran21/Vietnamese-Adam-TTS-50h`, `dolly-vn/dolly-audio-1000h-vietnamese`) và ghi vào thẻ.
- [ ] **Step 4: Cổng.** Engine mới chỉ được viết adapter chính thức (kế hoạch riêng) nếu `composite` cao hơn VoxCPM2 ở ≥ 2/3 giọng **và** `vi_err_per_1k` không cao hơn ở giọng nào. Ghi kết quả vào `docs/KE-HOACH-KHO-GIONG-2027.md` mục 4.2.
- [x] **Step 5:** Commit `chore(voice): spike engine MOSS-TTS, ViZipvoice`.

### Task 16: Giọng chủ lực có đồng ý (khi người dùng có người đọc)

**Files:** không sửa code trừ khi phát sinh lỗi; dùng lệnh có sẵn.

- [ ] **Step 1:** Người đọc thu `voice_studio/assets/golden_lora_script_120.txt` (15–20 phút), phòng yên, micro cố định, 48 kHz. Lưu giấy đồng ý ở `voices/<id>/consent.pdf`, ghi `card.rights.consent_file`.
- [ ] **Step 2:** `.\voice_studio\vs.ps1 enroll <3 file 45 giây–2 phút> --name "<tên>"` → `certify` → nghe duyệt (đây là bản zero-shot làm mốc).
- [ ] **Step 3:** `.\voice_studio\vs.ps1 prepare-lora <thư mục> --name <id>_v1 --script voice_studio/assets/golden_lora_script_120.txt`. Rút kinh nghiệm cô Mai: sửa lời và dấu câu transcript trước khi train; không tăng số phút khi transcript chưa sạch.
- [ ] **Step 4:** Train theo `docs/CODEX-TASK-colab-train-lora-voice.md`; **giữ trọng số gần đạt nhất kể cả khi cổng báo trượt**.
- [ ] **Step 5:** `bench` LoRA và zero-shot cùng seed; chỉ đổi `card.tuning` sang LoRA khi `composite` cao hơn và `vi_err_per_1k` không cao hơn; người dùng nghe gói mù trước khi chốt.

---

## Giai đoạn E · Dùng giọng trong video

### Task 17: Soát kịch bản theo giọng trước khi chạy GPU

**Files:**
- Modify: `voice_studio/cli.py` (lệnh `lint-script`), `voice_studio/bank.py`
- Test: `voice_studio/tests/test_bank.py`

**Interfaces:**
- `lint_script(voice_id: str, text: str) -> list[str]` — cảnh báo: từ nằm trong `card.known_issues` mà chưa có trong từ điển giọng; số liệu viết tắt chưa có quy tắc (ví dụ ký hiệu toán ngoài `<math>`); từ tiếng Anh đơn lẻ không bọc `<en>`; giọng `internal_only` hoặc `status` khác `certified`.
- CLI: `vs.ps1 lint-script <voice> <file.txt | project.json>`.

- [x] **Step 1:** Test hỏng `test_lint_flags_known_issue_word`, `test_lint_passes_when_lexicon_covers_word`, `test_lint_warns_internal_only_voice`.
- [x] **Step 2:** FAIL → viết → PASS.
- [x] **Step 3:** Thêm bước "chạy `lint-script` trước khi sinh voice" vào `skills/gen-video/SKILL.md` (mục Voice) và `docs/VOICE-STUDIO-HUONG-DAN.md`; chạy `python tools/sync_skills.py`.
- [x] **Step 4:** Commit `feat(voice): soát kịch bản theo giọng`.

### Task 18: Thăm dò đoạn tiếng Anh (ưu tiên thấp)

Chỉ làm sau khi Task 1–17 xong, vì song ngữ là phụ.

**Files:**
- Modify: `voice_studio/qa.py` (hàm mới `probe_english_spans`)
- Test: `voice_studio/tests/test_clone_quality.py`

**Interfaces:**
- `probe_english_spans(take: CandidateTake, chunk: SpeechChunk, asr) -> list[str]` — cắt từng đoạn `<en>` có ≥ 3 từ theo mốc từ, nghe lại bằng Whisper `language="en"`, trả danh sách từ sai. Chỉ thêm ghi chú và cờ `needs_review`; **không** đổi `total_score` của phần tiếng Việt và không đổi `EN_PHONETIC_WEIGHT`.

- [x] **Step 1:** Test hỏng với ASR giả: `test_probe_flags_wrong_english_word`, `test_probe_ignores_short_spans`, `test_probe_does_not_change_vietnamese_score`.
- [x] **Step 2:** FAIL → viết → PASS.
- [x] **Step 3:** Commit `feat(voice): kiểm riêng đoạn tiếng Anh`.

### Task 19: Tài liệu và bàn giao

**Files:**
- Modify: `docs/VOICE-STUDIO-HUONG-DAN.md` (mục 2.2 kho giọng: số giọng thật, trạng thái; mục 4: lệnh `bank`, `bench`, `certify`, `lint-script`; mục 4.6: quyền theo thẻ), `docs/KE-HOACH-KHO-GIONG-2027.md` (đánh dấu việc đã xong), `voice_studio/README.md`, `skills/gen-video/SKILL.md`
- Không sửa `docs/VOICE-BA-GIONG-NAM.md` (báo cáo lịch sử).

- [x] **Step 1:** Cập nhật tài liệu; `python tools/sync_skills.py`.
- [x] **Step 2:** `VS_TEST voice_studio/tests` và lệnh test `vidgen` → PASS; ghi số test.
- [ ] **Step 3:** Dùng skill `self-qa-handoff` trước khi báo xong; gửi người dùng: bảng `bank audit`, danh sách giọng `tested` chờ nghe, thời gian `certify` thực tế mỗi giọng, kết quả cổng Task 10 và Task 15.
- [x] **Step 4:** Commit `docs(voice): hướng dẫn thẻ giọng, bench, certify`.

---

## Thứ tự và phụ thuộc

```
Task 0 → 1 → 2 → 3 → 4
                 ↘
Task 5 ─┐         Task 8
Task 6 ─┼→ Task 9 → Task 10 → Task 11 → Task 12 → Task 13 → Task 14
Task 7 ─┘                                   ↘ Task 15, Task 16 (khi có người đọc)
Task 17 sau Task 11 · Task 18 sau cùng · Task 19 kết thúc
```

Task 5, 6, 7 độc lập với nhau và với Task 2–4; làm song song được (không dùng GPU, trừ bước integration của Task 6).
