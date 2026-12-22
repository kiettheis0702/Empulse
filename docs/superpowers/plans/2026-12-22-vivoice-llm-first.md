# ViVoice cho AI dùng, chung cho mọi loại video — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Với video chủ đề nào và giọng nào, AI cũng chỉ cần viết lời như chữ sẽ hiện trên phụ đề (`V-ACT`, `S = πr²`, `WILL`, `OpenAI`). ViVoice tự đọc đúng, chặn lỗi đã biết trước khi chạy GPU, tự đọc lại chỗ nghi sai, rồi trả về báo cáo ngắn nêu đúng câu cần sửa.

**Architecture:** Bốn lớp chạy theo luật, không gọi mô hình ngôn ngữ, và **mặc định bật cho mọi video, không cần cấu hình**: (1) chuẩn hoá và chia câu; (2) bộ soát lời trả JSON, dùng chung cho CLI, API và `vidgen`; (3) bảng cách đọc khai báo ngay trong `project.json`, kèm gói theo chủ đề nếu muốn dùng lại; (4) kiểm tiếng Anh nằm trong vòng tự thử lại. Phụ đề luôn lấy từ chữ gốc của kịch bản.

**Tech Stack:** Python 3.12 (`D:\AI\VoiceStudio\.venv`, không cài thêm gì), Python 3.13 (`.venv` của repo), Pydantic, FastAPI, Whisper large-v3-turbo và MMS_FA có sẵn, pytest.

**Spec:** Người dùng chốt ngày 2026-12-22: (a) người dùng chính của ViVoice là AI, "những gì có thể làm tốt ở vivoice này thì nên làm tốt để đỡ cực cho llm gen sau này, độ chính xác lớn hơn"; (b) "tool này tôi build để dùng chung cho bất kì video gen nào", không riêng kênh Mai Tiếng Anh.

## Hiện trạng (đo ngày 2026-12-22 tại 5572fbd, chỉ phần chữ, chưa tạo tiếng)

**Bằng chứng việc làm tay đang lặp ở mọi loại video.** Chạy lời của 51 project (870 khối): chỉ còn 2 từ viết hoa kiểu viết tắt (`TV`, `AI`). AI đã đổi hết sang phiên âm từ trước: "vi ây xi ti", "hai ca chín", "Xim-xơn" (Empire toán), "Vi-ác", "hát ét a" (ULAW), "Guyl" (tiếng Anh). Vì vậy mỗi project lại phải tự viết bảng đổi ngược cho phụ đề: `DISPLAY` + `make_srt.py` (ULAW), `MAP` trong `kit.js` (Mai).

**Khi viết chữ bình thường, ViVoice đọc sai những chỗ sau:**

| # | Chủ đề | Lời đưa vào | Kết quả hiện nay | Task |
|---|---|---|---|---|
| G1 | Toán | `S = πr²` | "phê i rờ bình phương" | 2 |
| G2 | Vật lý | `Góc α = 30°` | "an phê hát a" | 2 |
| G3 | Vật lý | `a = -ω²x, với ω = 2πf` | mất dấu trừ; `ω` thành "ô mê gờ a" | 2 |
| G4 | Vật lý | `Định luật II Newton` | "định luật i i" | 2 |
| G5 | Vật lý | `lực F = 5 N` | "năm nờ" | 2 |
| G6 | Toán | `V = 1/3 S.h` | "ét chấm hát" | 2 |
| G7 | Tuyển sinh | `HSA, TSA` | coi là từ tiếng Anh | 2 |
| G8 | Lịch sử | `69 TCN` | coi `TCN` là tiếng Anh | 2 |
| G9 | Giải trí | `Sơn Tùng M-TP đạt 100M view` | "mờ thành phố", "một trăm mờ view" | 2 |
| G10 | Tuyển sinh | `V-ACT` | "vê a xê tê", không cảnh báo; hai video đã chọn hai cách đọc khác nhau | 5, 6 |
| G11 | Chung | `thời gian 2:45` | "hai giờ bốn mươi lăm phút" (có thể là phút:giây), không cảnh báo | 5 |
| E1 | Tiếng Anh | `WON'T` | "vê kép ô nờ't" | 3 |
| E2 | Tiếng Anh | `did not`, `The phone is ringing.` | `not`, `The`, `is` bị tính là tiếng Việt | 3 |
| E3 | Chung | `Ví dụ: <en>I will visit … tomorrow.</en> Có nghĩa là …` | "Ví dụ" bị tách riêng với câu Anh; bản thật từng đọc thành "Vizu" | 4 |
| E4 | Tiếng Anh | `đưa <en>did</en> lên đầu câu`, `<en>Someday.</en>` | dễ đọc sai, không cảnh báo | 5 |
| C1 | Chung | `54 km/h` | đọc đúng nhưng `lint-script` cảnh báo nhầm | 5 |
| C2 | Chung | Sửa từ điển trên trang web (`state/lexicon.json`) | `_studio_fingerprint` không tính file này nên `vidgen` có thể dùng lại giọng cũ | 7 |
| C3 | Chung | ViVoice lỗi khi project ghi rõ `provider: studio` | `vidgen` tự chuyển sang giọng Edge | 7 |
| C4 | Chung | Cụm tiếng Anh 1–2 từ (`OpenAI`, `Ever Given`) | không được nghe lại; cụm dài hơn chỉ được nghe lại sau khi ghép nên không kích hoạt tạo lại | 8 |
| C5 | Chung | Biết câu nào cần sửa | phải tự viết script đọc `manifest.json` | 9 |

**Đang đúng, không được làm hỏng:** `2K9`, `25%`, `1.299.000đ`, `999K`, `Q3/2026`, `22/12/2026`, `19h30`, `200 g`, `1.5 kW`, `H2O`, `ĐH`, `TP.HCM`, `A00`, `30°`, `Tập 1-3`.

Số test nền tại 5572fbd: voice_studio 580 đạt (9 phút 3 giây), vidgen 226 đạt.

## Global Constraints

- **Không gắn với kênh, môn học hay giọng nào.** Luật mặc định phải đúng cho mọi video. Thứ chỉ đúng cho một chủ đề thì nằm trong gói tuỳ chọn hoặc `voice.terms`. Không tên kênh trong code, tên hàm, tên trường.
- Base: `master` tại `5572fbd`. Nhánh tích hợp `feat/vivoice-llm-first`. PR vào `master`.
- Không cài gói, không `.pth`, không sửa venv. Không gọi API trả phí hay mô hình ngôn ngữ.
- Worker chỉ đọc `D:\AI\VoiceStudio` (pytest được ghi thư mục tạm như cũ). Dữ liệu kho giọng thật không đổi.
- Cổng: chỉ dùng 7890–7899. Không đụng tiến trình trên 7865, 7866, 7867, 8010, 8765.
- **GPU chỉ dùng ở Task 8 Step 5 và Task 10**, một lượt một lúc, kiểm RAM trống ≥ 8 GB và `GET 8010/v1/status` không bận trước khi chạy.
- `vidgen` không import `voice_studio` (`tests/test_import_boundaries.py`). Phần dùng chung đặt ở `voicecard`.
- Project cũ không đổi `voice` phải giữ nguyên khoá cache `vidgen`. Không tăng `STUDIO_FP_VERSION`.
- Không đổi chữ phụ đề: `words[].text` luôn là token của kịch bản gốc.
- Thông báo cho người dùng bằng tiếng Việt, theo giọng văn đang có. Mã lỗi bằng tiếng Anh viết hoa.
- Sửa `skills/` thì chạy `python tools/sync_skills.py`. Không sửa tay `work/`, `output/`.
- Stage theo đường dẫn, không `git add -A`. Commit Conventional Commits tiếng Anh. Worker không push.
- Chạy test: `python tools/run_tests.py --package voice_studio` và `--package vidgen`; một file thì gọi pytest bằng đúng venv với `-p no:cacheprovider`.

## Review Focus

1. Luật mới sửa chủ đề này nhưng làm hỏng chủ đề khác (`100M view` và `100m`, `5 N` và `lớp 5N`, `S.h` và `TP.HCM`) → ca đối chứng ở Task 2, và phép so 51 project trước/sau.
2. Tiếng Việt không dấu đứng cạnh từ Anh (`Google to nhất thế giới`, `ChatGPT do OpenAI làm`) bị hút sang tiếng Anh → Task 3.
3. Bộ soát chặn oan tên riêng hay từ viết tắt, làm video đang chạy tốt không build được → Task 5 và Task 7: 51 project cũ không có lỗi mức `error` ngoài các ca ngữ pháp đã biết.
4. `voice.terms` che mất lỗi thật, ví dụ nghe `will` ở chỗ `WON'T` → Task 6.
5. Whisper nghe nhầm một tên riêng đọc đúng, khiến câu tốt bị tạo lại mãi → Task 8: giữ trần `max_takes`, chỉ bật sau khi hiệu chuẩn đạt trên nhiều giọng.

## Thứ tự và phân công

| Đợt | Task | Người làm | Điều kiện |
|---|---|---|---|
| 1 | 1 → 2 → 3 → 4 | Codex A | – |
| 2 | 5 | Codex B | xong đợt 1 |
| 2 | 6 | Codex C | xong đợt 1, song song với 5 |
| 3 | 7 | Codex B | xong 5, 6 |
| 3 | 8 (Step 1–4), 9 | Codex C | xong 6, song song với 7 |
| 4 | 8 (Step 5), 10 | Claude chạy GPU, người dùng nghe | xong 7–9 |
| 5 | QA độc lập, sửa, PR | Codex khác, Claude quản lý | xong 10 |

Task 5 và 6 không trùng file. Task 7 giữ `vidgen/spec.py`, `vidgen/build.py`, `server.py`, `cli.py`; Task 8–9 giữ `qa.py`, `pipeline.py`, `review_report.py`. Riêng `vidgen/tts.py`: Task 9 chỉ sửa khối 636–722, sau khi Task 7 đã gộp.

---

### Task 1: Bộ câu thử cố định và hàm đoán chế độ đọc

**Files:**
- Create: `voice_studio/reading_mode.py`, `voice_studio/tests/fixtures/script_cases.json`, `voice_studio/tests/test_script_cases.py`
- Modify: `voice_studio/engines/voxcpm_engine.py:379-426, 510-552`

**Interfaces:**
- Produces: `Mode = Literal["continuation", "bilingual_ref", "bilingual_splice", "reference_en", "controllable_ref"]`; `planned_mode(spans: list[TextSpan], config: SynthesisConfig) -> Mode`; `can_splice(spans) -> bool`; `needs_bilingual_ref(spans, config) -> bool`.
- Mỗi ca trong `script_cases.json`: `{"id", "text", "expect": {"spoken_contains": [], "spoken_excludes": [], "en_spans": [[…mỗi khối…]], "modes": [], "issues": []}, "topic", "source"}`. Trường vắng mặt nghĩa là không kiểm.

- [ ] **Step 1:** Ghi các ca G1–G11, E1–E4, C1, mọi ca trong mục "Đang đúng, không được làm hỏng", cùng ba ca chia chế độ: `Công thức chung là: <en>subject plus had.</en>` → `["bilingual_splice"]`; `Quay trở lại cùng Empire Team!` → `["continuation"]`; `Tăng 25% trong năm 2026, đạt 54 km/h lúc 7h30.` → chứa "ki lô mét trên giờ". `source` ghi file và ngày của bằng chứng.
- [ ] **Step 2:** `test_script_case(case)` chạy `ProsodicChunker().chunk_text(text)`, so `expect`. Ca chưa sửa đánh dấu `xfail(strict=True)` qua trường `"pending_task": 2|3|4|5`; task tương ứng xoá trường này.
- [ ] **Step 3:** `test_engine_uses_planned_mode`: thay `_gen_raw` bằng hàm giả trả 0,5 giây im lặng, chạy từng ca, kiểm `mode_used` bắt đầu bằng `"voxcpm2:" + planned_mode(...)`.
- [ ] **Step 4:** Chuyển hai classmethod sang `reading_mode.py`, engine gọi lại. Hành vi không đổi.
- [ ] **Step 5:** Chạy `test_script_cases.py` và `test_voice_studio.py`: đạt, các ca chờ là `xfailed`. Commit `test(voice): pin real script failures and expose the planned reading mode`.

### Task 2: Đọc đúng ký hiệu, đơn vị và chữ viết tắt ở mọi chủ đề

**Files:**
- Modify: `voice_studio/normalizer.py:81-300, 515-594, 723-790`
- Test: `voice_studio/tests/test_script_cases.py`, `voice_studio/tests/fixtures/script_cases.json`

**Interfaces:**
- Produces: `normalize(text)` giữ chữ ký cũ. Từ viết tắt mới thêm vào `DEFAULT_VI_ABBREVIATIONS`, lớp thấp nhất, nên từ điển của người dùng luôn thắng.

- [ ] **Step 1:** Bỏ `pending_task: 2`, thêm ca đối chứng và chạy cho thấy đỏ:

| Lời | Đọc phải có | Ca đối chứng |
|---|---|---|
| `S = πr²` | `pi rờ bình phương` | `2πr` vẫn `hai pi rờ` |
| `Góc α = 30°`; `β`, `γ`, `Δ`, `λ`, `ρ`, `θ`, `ω` đứng riêng hoặc dính chữ | `an pha`, `bê ta`, `gam ma`, `đen ta`, `lam đa`, `rô`, `tê ta`, `ô mê ga` | tên Hy Lạp không bao giờ bị đọc tách thành chữ cái |
| `a = -ω²x` | `bằng trừ ô mê ga bình phương ích` | `Tỷ số 3-1` không có "trừ" |
| `Định luật II Newton` | `định luật hai` | `Chương IV` vẫn đúng |
| `lực F = 5 N` | `năm niu tơn` | `lớp 5N` không thành "niu tơn" |
| `V = 1/3 S.h` | `ét nhân hát` | `TP.HCM`, `v2.6` không đổi |
| `100M view`, `2M người` | `triệu` | `100m`, `M5` không thành "triệu" |
| `HSA`, `TSA`, `V-SAT` | `hát ét a`, `tê ét a`, `vi sát` | từ điển người dùng ghi cách khác thì cách đó thắng |
| `69 TCN` | `trước công nguyên` | – |
| `M-TP`, `MV` | `em ti pi`, `em vi` | `TP.HCM` vẫn là "thành phố Hồ Chí Minh" |

- [ ] **Step 2:** Cài. `N` là niu tơn khi đi sau số và cùng vế có `F`, `lực`, `trọng lượng` hoặc `phản lực`. `M` là triệu khi đi sau số và trước một danh từ đếm (view, lượt, người, đồng, USD, sub, follow). Dấu `.` là "nhân" chỉ khi nằm giữa hai ký hiệu một chữ cái trong biểu thức có dấu `=`.
- [ ] **Step 3:** Thêm `voice_studio/tests/test_project_readings.py`: chụp `voxcpm_text` và `spans` của mọi `narration` trong `projects/*/project.json` tại 5572fbd thành fixture. Chạy lại sau khi sửa, câu nào đổi thì ghi vào báo cáo kèm lý do, rồi mới cập nhật fixture.
- [ ] **Step 4:** Chạy `test_voice_studio.py`, `test_lexicon_b4.py`, `test_lexicon_layers.py`: đạt. Commit `fix(voice): read Greek letters, units and common abbreviations correctly`.

### Task 3: Nhận đúng cụm tiếng Anh viết thường trong câu Việt

**Files:**
- Modify: `voice_studio/normalizer.py:144-219, 596-648`
- Test: `voice_studio/tests/test_script_cases.py`, `voice_studio/tests/fixtures/script_cases.json`

**Interfaces:**
- Produces: `auto_tag_english(text)` giữ chữ ký cũ; hằng `EN_CONTRACTION: re.Pattern`, `EN_GLUE: frozenset[str]`, `EN_AMBIGUOUS: frozenset[str]`.

- [ ] **Step 1:** Bỏ `pending_task: 3`, thêm ca và chạy cho thấy đỏ:

| Lời | Khối Anh mong đợi |
|---|---|
| `Khi nào dùng WILL và khi nào dùng WON'T?` | `WILL`, `WON'T` (cả dấu `'` và `’`) |
| `ta dùng did not cộng động từ` | `did not` |
| `Ví dụ: The phone is ringing. I will answer it.` | `The phone is ringing.`, `I will answer it.` |
| `I will go to school every day.` | cả câu |
| `Google to nhất thế giới.` | `Google` |
| `ChatGPT do OpenAI làm.` | `ChatGPT`, `OpenAI` |
| `trong khi WILL đứng đầu câu` | `WILL` |

- [ ] **Step 2:** Cài luật. Dạng rút gọn (`…n't`, `'ll 're 've 'd 'm 's` sau chữ cái ASCII) luôn là tiếng Anh. Sau đó nối trong từng **chuỗi token ASCII liền nhau** không có dấu câu xen giữa:
  - `EN_GLUE` = the, is, are, was, were, it, not, of, and, you, she, we, they, my, your, his, her, will, would, did, does, have, has, had: được nối khi kề một khối Anh.
  - `EN_AMBIGUOUS` = a, an, am, be, can, do, he, i, in, may, me, on, or, to, up, at, go, so, no: chỉ được nối khi chuỗi đã có ít nhất một từ thuộc `EN_GLUE`.
  - Từ ASCII khác không chắc là tiếng Anh thì ngắt chuỗi.
- [ ] **Step 3:** Chạy toàn bộ `test_voice_studio.py`, `test_lexicon_b4.py`, `test_lexicon_layers.py`: đạt. Chạy `test_project_readings.py`, giải thích từng câu thay đổi trong báo cáo rồi mới cập nhật fixture.
- [ ] **Step 4:** Commit `fix(voice): keep English contractions and whole phrases in one span`.

### Task 4: Không để câu dẫn cụt đứng một mình với câu Anh

**Files:**
- Modify: `voice_studio/chunker.py:478-520`
- Test: `voice_studio/tests/test_script_cases.py`

**Interfaces:**
- Produces: `_join_short_lead(clauses: list[tuple[str, bool]], max_words: int) -> list[tuple[str, bool]]`.

- [ ] **Step 1:** Bỏ `pending_task: 4`, thêm ca và chạy cho thấy đỏ:
  - E3 → đúng 1 khối, chế độ `bilingual_ref`, `raw_text` giữ nguyên dấu chấm và chữ `Có`.
  - Câu nối dài hơn 28 từ → giữ 2 khối như cũ.
  - Có `[nghỉ 0.6s]` hoặc thẻ đạo diễn ở đầu câu sau → không nối, khoảng nghỉ vẫn đúng 0,6 giây.
  - Câu dẫn đủ 3 từ (`Ví dụ như sau: <en>Had she left?</en> Cô ấy đã rời đi chưa?`) → không nối, vẫn `bilingual_splice`.
- [ ] **Step 2:** Luật: khối gồm 1–2 từ Việt rồi kết thúc bằng `</en>` được nối với câu Việt ngay sau, nếu cùng đoạn, cùng người nói, không có thẻ nghỉ/đạo diễn/chồng lời ở ranh giới và tổng ≤ `self.max_words`.
- [ ] **Step 3:** Chạy `test_voice_studio.py`, `test_dub_*.py`, `test_projects.py`: đạt. Commit `fix(voice): keep a short Vietnamese lead with its translation`.

### Task 5: Bộ soát lời dùng chung

**Files:**
- Create: `voice_studio/script_check.py`, `voice_studio/tests/test_script_check.py`
- Modify: `voice_studio/bank.py:285-324`, `voice_studio/bank_cli.py`, `voice_studio/api_voice_config.py`, `voice_studio/dubbing.py:530-560`, `voice_studio/tests/test_bank.py:165-168`

**Interfaces:**
- Consumes: `planned_mode` (Task 1).
- Produces:

```python
@dataclass(frozen=True)
class Issue:
    code: str                     # LONE_ENGLISH, …
    severity: Literal["error", "warning", "info"]
    scene_id: str | None
    excerpt: str                  # đoạn gây lỗi, lấy nguyên từ kịch bản
    message: str                  # vì sao
    suggestion: str               # sửa thành gì, viết được ngay vào kịch bản

@dataclass(frozen=True)
class ScriptReport:
    ok: bool                      # không có issue mức error
    issues: list[Issue]
    chunks: list[dict]            # index, scene_id, raw_text, normalized_text, mode

def check_script(scenes: list[tuple[str | None, str]], *, voice_id: str, voices_dir: Path,
                 normalizer: VietnameseTextNormalizer | None = None,
                 config: SynthesisConfig | None = None) -> ScriptReport
```

- Luật dựa trên chế độ đọc (`LONE_ENGLISH`, `SHORT_LEAD`) chỉ chạy với `voxcpm2`; `vieneu` bỏ qua các luật này.
- CLI: `vs.ps1 lint-script <giọng> <file.txt|project.json>` in `ScriptReport` dạng JSON; mã thoát 0 khi `ok`, 2 khi có lỗi.
- API: `POST /v1/text/check` nhận `{voice, project?, text | scenes: [{id, text}]}`, trả `ScriptReport`; lỗi tham số trả 422 như `/v1/text/preview`.

- [ ] **Step 1:** Viết test cho từng mã lỗi. Mỗi mã một ca dính và một ca không dính:

| Mã | Mức | Dính khi | Không dính |
|---|---|---|---|
| `LONE_ENGLISH` | error | khối Anh ≤ 2 từ, chế độ `continuation`, và mọi từ thuộc `GRAMMAR_WORDS` (did, do, does, was, were, is, are, had, has, have, will, not cùng dạng rút gọn) | `…ta dùng: <en>did not, or didn't.</en>`; `Empire Team`; `IELTS` |
| `LONE_ENGLISH` | warning | như trên nhưng từ khác, và được bọc `<en>` rõ ràng (`<en>Someday.</en>`) | từ do máy tự nhận (`Google`) |
| `SHORT_LEAD` | warning | sau Task 4 vẫn còn khối có 1–2 từ Việt đi với câu Anh ở `bilingual_ref` | `Ví dụ như sau: …` |
| `UNREAD_ACRONYM` | warning | chữ viết hoa ≥ 2 ký tự (`V-ACT`, `NVMe`) không có cách đọc trong từ điển, gói hay `voice.terms`; gợi ý thêm vào `voice.terms` | `THPT`, `HSA`, từ trong `<en>` |
| `AMBIGUOUS_NUMBER` | warning | `2:45` không có từ chỉ giờ hay phút trong vế; `100M` không có danh từ đếm | `lúc 19:30`, `100M view` |
| `FOREIGN_NAME` | info | tên nước ngoài máy tự nhận, chưa có cách đọc riêng (`Zeigarnik`) | tên đã có cách đọc |
| `EN_SANDWICH` | warning | chuyển nguyên luật từ `dubbing.py` | – |
| `SYMBOL_DROPPED` | warning | `normalized.warnings` báo ký tự bị lọc bỏ, hoặc dấu trừ, `±`, `√` trong lời không còn trong bản đọc | – |
| `KNOWN_ISSUE` | warning | từ có trong `card.known_issues`, chưa có trong từ điển | từ đã có trong từ điển |
| `RIGHTS`, `NOT_CERTIFIED` | info | thẻ giọng chưa duyệt hoặc chưa rõ quyền | – |

  `54 km/h` và `7h30` không sinh issue nào.
- [ ] **Step 2:** Chạy: đỏ. Cài `check_script`. `lint_script` gọi sang hàm mới; `audit_cues` dùng chung `EN_SANDWICH` và giữ nguyên văn cảnh báo cũ của dub.
- [ ] **Step 3:** Thêm CLI và API; test mã thoát 0/2, JSON đọc được, `scene_id` đúng khi đầu vào là `project.json`, đầu vào rỗng trả 422.
- [ ] **Step 4:** Bỏ `pending_task: 5` (E4, G10, G11, C1), chạy cả gói voice_studio. Chạy bộ soát trên 51 project cũ: không có `error` nào ngoài nhóm từ ngữ pháp; ghi bảng tổng hợp vào báo cáo. Commit `feat(voice): add a shared script check with machine-readable issues`.

### Task 6: Bảng cách đọc theo video và gói theo chủ đề

**Files:**
- Create: `voicecard/terms.py`, `voicecard/term_packs/english-grammar.json`, `voice_studio/tests/test_terms.py`
- Modify: `voice_studio/lexicon.py:76-120`, `voice_studio/normalizer.py:466-515, 693-722`, `voice_studio/qa.py:243-360, 504-600`, `voice_studio/align.py:36-125, 326-400`, `voice_studio/pipeline.py:48, 527-575, 880`, `pyproject.toml` (đóng gói file JSON)

**Interfaces:**
- Produces:

```python
# voicecard/terms.py — không import pydantic hay engine
@dataclass(frozen=True)
class Term:
    write: str                    # chữ trong kịch bản và phụ đề, phân biệt hoa thường
    say: str                      # chữ đưa cho máy đọc
    heard: tuple[str, ...] = ()   # các cách Whisper chép lại được coi là đúng

@dataclass(frozen=True)
class TermSet:
    video: tuple[Term, ...]       # voice.terms
    packs: tuple[Term, ...]       # voice.packs, theo thứ tự khai báo
    fingerprint: str              # sha1 nội dung; "" khi rỗng

def load_terms(terms: Mapping[str, str | Mapping] | None, packs: Sequence[str] = (), *,
               root: Path = PACKS_DIR) -> TermSet      # TermError khi sai kiểu, thiếu gói, trùng chữ
```

- Cách AI khai báo trong `project.json`, dùng được cho mọi video:

```json
"voice": {
  "provider": "studio", "name": "Quốc Huy Pro",
  "terms": {"V-ACT": "vi ây xi ti", "Simpson": {"say": "Xim-xơn", "heard": ["simpson"]}},
  "packs": ["english-grammar"]
}
```

- `VietnameseTextNormalizer(..., terms: TermSet | None = None)`, thuộc tính `terms` đặt lại được mỗi lượt. `VoiceStudioPipeline.synthesize(..., terms: TermSet | None = None)`. `align_assembled(..., normalizer: VietnameseTextNormalizer | None = None)`.
- `accept_heard(expected: list[str], actual: list[str], accepts: Mapping[str, Sequence[str]]) -> list[str]` trong `qa.py`.
- Ưu tiên khi trùng chữ, từ thấp đến cao: viết tắt mặc định, từ điển cũ của kho, gói chủ đề, từ điển trên web, `voice.terms`. Không đụng nội dung trong `<en>`.

- [ ] **Step 1:** Test với lời của bốn chủ đề:
  - Tuyển sinh: `Kỳ thi V-ACT năm 2027` + `{"V-ACT": "vi ây xi ti"}` → đọc `vi ây xi ti`; video khác khai `"Vi-ác"` thì đọc `Vi-ác`, hai lượt liền nhau không lẫn.
  - Toán: `Công thức Simpson` + `Xim-xơn`. Công nghệ: `Chip M5 Pro` + `{"M5": "em năm"}`.
  - Tiếng Anh, gói `english-grammar`: `Khi nào dùng WILL và khi nào dùng WON'T?` → `Khi nào dùng Guyl và khi nào dùng Guôn?`; `<en>I will help you.</en>` không đổi; `WILL NOT` thắng `WILL`.
  - Mọi trường hợp: `raw_text` và token căn mốc giữ chữ gốc (`V-ACT`, `WON'T?`). Không khai báo gì → kết quả y hệt trước.
- [ ] **Step 2:** Test chấm: nghe "simpson" cho `Simpson` → 0 lỗi; nghe "will" hoặc "wheel" cho `WILL` → 0 lỗi; nghe "will" cho `WON'T` → vẫn có lỗi; `heard` không nuốt lỗi ở chỗ khác trong câu.
- [ ] **Step 3:** Test khai báo sai: giá trị rỗng, kiểu sai, gói không tồn tại, tên gói có `/`, trùng `write` → `TermError` tiếng Việt, không để lộ đường dẫn, không lặng lẽ bỏ qua.
- [ ] **Step 4:** Gói `english-grammar` chỉ chứa từ khoá ngữ pháp viết HOA, đã có bằng chứng dùng: `WILL NOT`→`Guyl nót`, `WILL`→`Guyl`, `WON'T`/`WON’T`→`Guôn`, `NOT`→`nót`, `TO BE`→`tu bi`, `V2`→`vê hai`, `ES`→`e ét`, `ED`→`e đê` (Video 2 và 5), `to verb`→`tu vớp`, `Unit`→`U nít` (người dùng chọn 2026-11-18). Không có `HAD`: người dùng muốn đọc tiếng Anh thật. Gói tắt theo mặc định.
- [ ] **Step 5:** Cài. `applied` chỉ có thêm khoá `heard` khi mục đó khai báo, để giữ hợp đồng test cũ. Tăng `TAKE_QA_VERSION` lên `"6"`; giữ nguyên `TAKE_SYNTH_VERSION`.
- [ ] **Step 6:** Chạy cả gói voice_studio và `tests/`. Commit `feat(voice): add per-video spoken terms and optional topic packs`.

### Task 7: Nối vào CLI, API và vidgen cho mọi video

**Files:**
- Modify: `voice_studio/server.py:75-90, 195-235`, `voice_studio/cli.py`, `voice_studio/bank_cli.py`, `voice_studio/api_voice_config.py`, `voice_studio/runtime/kind_speak.py`, `voice_studio/runtime/kind_project.py`, `vidgen/spec.py:160-175`, `vidgen/tts.py:122-158, 185-198, 723-912, 1100-1112`, `vidgen/build.py:85-131`
- Test: `voice_studio/tests/test_terms.py`, `vidgen/tests/test_studio_terms.py` (tạo mới)

**Interfaces:**
- Consumes: `check_script`, `load_terms`.
- Produces: `project.json` nhận `voice.terms`, `voice.packs`, `voice.check: "strict" | "warn" | "off"` (mặc định `strict`), `voice.fallback: "edge"`.
- CLI `speak`, `project`, `lint-script` nhận `--terms <file.json>` và `--pack <tên>` (lặp được); `project` và `lint-script` tự đọc từ `project.json`. API `/v1/studio/synthesize`, `/v1/text/preview`, `/v1/text/check` và job `speak` nhận `terms`, `packs`.

- [ ] **Step 1:** Test `vidgen` (server giả, không GPU): payload mang `terms` và `packs`; khoá cache đổi khi hai mục này hoặc `state/lexicon.json` đổi; khi không khai báo và không có `state/lexicon.json`, khoá bằng đúng giá trị tính tại 5572fbd (ghi cứng trong test). Chạy cho cả chế độ đọc liền mạch và chế độ theo cảnh.
- [ ] **Step 2:** Test bước soát trước khi tạo giọng: `strict` có `error` → dừng **trước** khi gọi tạo giọng, in mã, id cảnh, đoạn và cách sửa; `warning` chỉ in ra. Lời đã có trong cache thì không chặn. Server tắt → gọi CLI `lint-script`. Nhà cung cấp khác ViVoice → không chạy.
- [ ] **Step 3:** Test không còn chuyển ngầm sang Edge: `provider` là `studio`/`voxcpm2`/`vieneu` mà lỗi → build dừng, giữ nguyên nguyên nhân. Có `"fallback": "edge"` → chuyển và cảnh báo như cũ. `provider: "auto"` giữ hành vi cũ.
- [ ] **Step 4:** Cài, chạy cả hai gói voice_studio và vidgen. Commit `feat(vidgen): pass spoken terms and stop on script errors before synthesis`.

### Task 8: Kiểm tiếng Anh nằm trong vòng tự thử lại

**Files:**
- Modify: `voice_studio/qa.py:360-424, 625-662`, `voice_studio/pipeline.py:662-700, 880-900`
- Create: `voice_studio/tools/en_probe_calibrate.py`, `voice_studio/tests/test_english_probe.py`

**Interfaces:**
- Produces:

```python
@dataclass(frozen=True)
class EnglishSpan:
    text: str
    heard: str                    # bản chép gần đúng nhất
    start: float; end: float      # giây trong bản đọc
    verdict: Literal["ok", "suspect", "unmeasured"]

def check_english_spans(take: CandidateTake, chunk: SpeechChunk, asr, *, align=ctc_align_tokens_in_window) -> list[EnglishSpan]
```

- `take.english_spans`; cờ `EN_SPAN_RETRY: bool` trong `qa.py`, mặc định `False` cho tới Step 5.

- [ ] **Step 1:** Test với `asr` và `align` giả: cụm ≥ 3 từ sai → `suspect`; cụm 1–2 từ sai ở đoạn cắt nhưng đúng khi nghe cả câu → `ok`; sai ở cả hai → `suspect`; không căn được mốc → `unmeasured`, không kích hoạt tạo lại.
- [ ] **Step 2:** Test vòng lặp: bản đầu `suspect`, bản hai `ok` → chọn bản hai; mọi bản đều `suspect` → dừng ở `max_takes`, `needs_review` bật; `EN_SPAN_RETRY=False` → chỉ ghi nhận, không tạo thêm bản.
- [ ] **Step 3:** Cài. Gọi trong `_score` cho từng bản đọc, căn mốc trên `take.samples`. Cụm 1–2 từ được nghe hai lần bằng `language="en"`: đoạn cắt nới 0,25 giây mỗi bên, và cả câu. `rank_key` xếp số cụm `suspect` ngay sau `total_score`. Lưu kết quả vào cache chấm. Bỏ lượt gọi `probe_english_spans` sau khi ghép.
- [ ] **Step 4:** Chạy cả gói. Commit `feat(voice): check English spans per take before choosing one`.
- [ ] **Step 5 (GPU, Claude chạy):** `en_probe_calibrate.py` tạo 30 đoạn bằng 3 giọng khác nhau (`ngoc-huyen-2-0`, `vbee-quoc-huy-pro`, một giọng chạy `vieneu`), mỗi giọng 10 đoạn: tên riêng và thuật ngữ (`OpenAI`, `Ever Given`, `YouTube Shorts`, `Zeigarnik`), câu Anh đầy đủ, và từ ngữ pháp đứng riêng (`did`, `was`, `had`). Script ra một trang HTML; người dùng đánh dấu đoạn nào nghe sai. Bật `EN_SPAN_RETRY=True` chỉ khi máy bắt được ≥ 80% đoạn người dùng cho là sai **và** báo nhầm ≤ 15% đoạn đúng. Không đạt thì để `False` (vẫn đánh dấu cần nghe) và ghi số đo vào báo cáo.

### Task 9: Báo cáo ngắn cho AI

**Files:**
- Create: `voice_studio/review_report.py`, `voice_studio/tests/test_review_report.py`
- Modify: `voice_studio/pipeline.py:910-1100`, `voice_studio/server.py:205-245`, `vidgen/tts.py:636-722`

**Interfaces:**
- Consumes: `take.english_spans`, `take.mismatches`, `take.audio_flags`.
- Produces: `build_review(manifest: dict) -> dict`, ghi thành `review.json` cạnh `manifest.json` và trả trong API ở khoá `review`:

```json
{"version": 1, "ok": false, "checked": 21, "to_review": [
  {"chunk": 7, "scene_id": "use-1b", "time": [44.98, 46.70], "text": "…", "heard": "…",
   "problems": ["ENGLISH_SUSPECT"], "detail": "will → wheel",
   "suggestion": "…", "other_takes": 1, "audio": "takes/chunk_006_best_seed42.wav"}]}
```

- Mã `problems`: `WORD_MISMATCH`, `ENGLISH_SUSPECT`, `TIMBRE_DRIFT`, `AUDIO_FLAG`, `ASR_UNRELIABLE`, `TEMPO_HIGH` (> 1,12×). `chunk` đếm từ 1. `time` tính theo file đã ghép.

- [ ] **Step 1:** Test từng mã, trường hợp sạch (`ok: true`, danh sách rỗng), và khớp số câu với `needs_review_chunks`.
- [ ] **Step 2:** Cài; `vidgen` chép thành `work/<slug>/voice-review.json` và in tối đa 5 dòng tóm tắt kèm đường dẫn.
- [ ] **Step 3:** Chạy cả hai gói. Commit `feat(voice): write a compact review report for agents`.

### Task 10: Nghiệm thu bằng giọng thật trên nhiều loại video

**Files:**
- Create: `projects/production-qa/voice-llm-first/` gồm 5 file `project.json` thử, mỗi file 20–40 giây
- Modify: `docs/VOICE-STUDIO-HUONG-DAN.md` (mục 4.4b, 5, 9), `AGENTS.md` (mục Voice), `skills/gen-video/SKILL.md`, `skills/gen-video/references/project-schema.md`

| Bài thử | Lấy lời từ | Giọng | Kiểm điều gì |
|---|---|---|---|
| Toán | `empire-62-hinh-hoc`, đoạn đầu | `vbee-quoc-huy-pro` | `V-ACT`, `2K9`, `Simpson`, công thức |
| Tuyển sinh | `ulaw-2027-dgnl` | giọng nam khác | `HSA`, `V-SAT`, ngày tháng, số liệu |
| Vật lý | lời mới từ các ca G2–G6 | `empire-nam` | ký hiệu, đơn vị, định luật |
| Công nghệ và tin tức | lời mới: `OpenAI`, `YouTube Shorts`, giá, phần trăm | một giọng `vieneu` | tên riêng nước ngoài, tiền |
| Tiếng Anh | `mai-tld-kurz`, 5 cảnh | `ngoc-huyen-2-0` | gói `english-grammar`, câu song ngữ |

- [ ] **Step 1:** Viết lời bằng chữ thường, đúng như chữ sẽ hiện trên phụ đề. Chỉ dùng `voice.terms` cho chữ mà bộ soát yêu cầu. Ghi số mục phải khai báo ở mỗi bài.
- [ ] **Step 2 (GPU):** Tạo giọng một lượt mỗi bài, không sửa tay. Ghi: số câu máy tự đọc lại, số mục trong `review.json`, thời gian chạy.
- [ ] **Step 3:** Kiểm SRT và phụ đề trên hình hiện chữ gốc (`V-ACT`, `HSA`, `WILL`), không có chữ phiên âm, không cần bảng đổi riêng trong project. Mốc của các chữ này lệch không quá 0,15 giây so với chỗ phát ra tiếng.
- [ ] **Step 4:** Trang nghe mù A/B cho ba bài đã có bản viết phiên âm tay (toán, tuyển sinh, tiếng Anh); hai bài mới nghe riêng. **Người dùng nghe và quyết định.** Đạt khi bản viết chữ thường không kém bản viết tay ở cả ba bài. Bài nào kém thì ghi rõ từ nào, đưa vào `script_cases.json` và sửa tiếp.
- [ ] **Step 5:** Viết lại mục Voice trong tài liệu theo quy trình chung: viết chữ thường → soát → khai báo `voice.terms` cho chữ được nêu → tạo giọng → đọc `review.json` → sửa đúng câu. Xoá các mẹo mà máy đã tự lo. Chạy `python tools/sync_skills.py`. Commit `docs(voice): describe the shared voice workflow`.

## Nghiệm thu chung

- [ ] Mọi ca trong `script_cases.json` đạt, không còn `xfail`; có ca của ít nhất 6 chủ đề.
- [ ] Hai gói voice_studio và vidgen đạt, không ít hơn 580 và 226 test cũ.
- [ ] `grep` không thấy tên kênh nào trong code mới của `voicecard/`, `voice_studio/`, `vidgen/` (trừ `tests/` và trường nguồn bằng chứng).
- [ ] QA độc lập chạy lại trên commit cuối, gồm 5 mục Review Focus, và tự viết 20 câu mới thuộc các chủ đề chưa có trong bộ câu thử.
- [ ] Người dùng đã nghe trang hiệu chuẩn và trang A/B.
- [ ] PR vào `master`; khởi động lại 8010 chỉ khi server rảnh và người dùng đồng ý, vì đợt này đổi code Python.

## Ngoài phạm vi đợt này

- Nút chèn thẻ và ô khai báo cách đọc trên giao diện web: làm sau, khi API đã ổn.
- `terms`/`packs` cho lệnh `dub`: chờ kết quả trên `speak`/`project`. Phần sửa ở Task 2–4 thì `dub` được hưởng luôn.
- Sửa lại các video cũ đã xuất.
- Giọng truyền cảm hơn (LoRA, đổi mô hình, giọng mẫu khác).
