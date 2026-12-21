# Rà soát bổ sung phần Voice: lỗi & cách xử lý

- **Ngày rà soát:** 18/11/2026, khoảng 17:55–18:05
- **Phạm vi:** những phần **chưa** nằm trong [`PHAN-BIEN-CLONE-VA-TRAIN-VOICE-2-HUONG.md`](PHAN-BIEN-CLONE-VA-TRAIN-VOICE-2-HUONG.md) và [`DANH-GIA-NANG-CAP-VOICE-STUDIO-2026.md`](DANH-GIA-NANG-CAP-VOICE-STUDIO-2026.md) (hai file đó đang được xử lý): chỗ nối giọng `voice_studio` vào `vidgen`, bộ chuẩn hoá chữ, chia câu, môi trường chạy, server, khả năng chạy lại.
- **Cách làm:** đọc code và chạy thử (mô phỏng, thử normalizer/chunker, đo LUFS). Không sửa file nào. Lúc rà soát, một phiên khác vẫn đang sửa `voice_studio/` (17:55: `ui.py`, `cli.py`, `lora_prep.py`; file mới `lora_gate.py`, `dubbing.py`), nên số dòng dẫn chứng có thể lệch.
- **Giới hạn:** người rà soát không nghe được audio.

## 0. Tóm tắt

| # | Vấn đề | Mức | Trạng thái bằng chứng |
|---|---|---|---|
| 1 | Thẻ đạo diễn / tiền tố hội thoại lọt lên phụ đề karaoke của `vidgen` | **P0** | Đã chạy mô phỏng, xác nhận |
| 2 | Build lại (trúng cache) bỏ mốc từ chính xác, lệch khoảng 300 ms | **P0** | Đã chạy mô phỏng, xác nhận |
| 3 | Cache TTS của `vidgen` không tính hồ sơ giọng/LoRA/từ điển, nên sửa xong không có tác dụng | **P0** | Đọc code, xác nhận |
| 4 | Mặc định chỉnh cho Edge (`rate +4%`, nén khoảng lặng 0,7 s) đè lên giọng studio | **P0** | Đọc code, xác nhận |
| 5 | Thẻ đạo diễn bị **đọc thành tiếng** khi provider không phải studio | **P0** | Suy ra từ code (cùng gốc với #1) |
| 6 | Model và gói `voxcpm` nằm trong thư mục của công cụ khác | **P1** | Đã kiểm `direct_url.json` |
| 7 | Server không chạy tuần tự; endpoint `enroll` chặn cả server | **P1** | Đọc code |
| 8 | Lỗi giữa chừng mất trắng; không có cache theo câu | **P1** | Đọc code |
| 9 | Bộ chuẩn hoá đọc sai một số dạng chữ | **P1/P2** | Đã thử 38 câu |
| 10 | Câu có một tên tiếng Anh bị đổi cả chế độ đọc | **P1** (cần nghe) | Đã chạy thử |
| 11 | Chia câu: câu dài không tách; loại câu gán theo vị trí | **P2** | Đã chạy thử |
| 12 | Thư mục tạm phình 1,3 GB | **P2** | Đã đo |

**Phát hiện chung:** trên máy **chưa có lần `vidgen build` nào dùng giọng studio** (không có `work/*/build.json` nào chứa `voice_studio:`). Lỗi 1–5 sẽ lộ ngay ở lần dựng video thật đầu tiên. Điều kiện để coi nhóm này là xong nằm ở mục 5.

**Phần đang ổn:**
- Độ to đầu ra bám sát mục tiêu preset: −14,5 / −15,2 / −15,8 LUFS so với mục tiêu −14 / −15 / −16.
- Bộ chuẩn hoá đọc đúng phần lớn ca số, ngày giờ, đơn vị, công thức.
- Tách kịch bản hội thoại đúng.

## 1. Nhóm P0: chỗ nối giọng studio vào `vidgen`

### 1.1. Thẻ đạo diễn / tiền tố hội thoại lọt lên phụ đề

**Hiện trạng:**
- [`vidgen/tts.py:845–846`](../vidgen/tts.py#L845-L846): `tokens = text.split()` rồi `align_words(tokens, boundaries, …)`. Narration còn nguyên `[hào hứng]`, `[nghỉ 1.0s]`, `[Nam:empire-nam]:`, nên mỗi mảnh thẻ thành một "từ" của phụ đề.
- `synthesize_script` ([`tts.py:720–757`](../vidgen/tts.py#L720-L757)) cũng đếm `len(t.split())` trên narration thô.

**Bằng chứng (mô phỏng, server studio thay bằng hàm giả trả đúng các từ không có thẻ như `voice_studio`):**
```
caption words: ['[hào', 'hứng]', 'Vì', 'sao', 'âm', 'thanh', 'truyền', 'nhanh?', '[nghỉ', '1.0s]', 'Cùng', 'xem', 'nhé!']
```

**Cách xử lý:**
1. Thêm `vidgen/voice_markup.py`, dùng chung các mẫu nhận diện với `voice_studio` (nếu không import được thì sao chép regex):
   ```python
   import re
   SPEAKER_PREFIX = re.compile(
       r"^\s*(?:\[\s*voice\s*:\s*[\w-]+\s*\]\s*:?\s*|\[\s*[^:\]\n]{1,28}\s*:\s*[\w-]+\s*\]\s*:?\s*|\[\s*[^:\]\n]{1,28}\s*\]\s*:\s*)",
       re.IGNORECASE | re.MULTILINE)
   INLINE_TAG = re.compile(r"\[[^\]\n]{1,40}\]")

   def strip_voice_markup(text: str) -> str:
       """Text shown on screen / read by non-studio providers: no director tags, no speaker prefixes."""
       out = SPEAKER_PREFIX.sub("", text)
       out = INLINE_TAG.sub(" ", out)
       return re.sub(r"\s{2,}", " ", out).strip()
   ```
2. Trong `synthesize()`, token phụ đề lấy từ **`strip_voice_markup(text).split()`**. Văn bản gửi cho `_studio` vẫn là bản gốc (còn thẻ).
3. Trong `synthesize_script()`, `counts` cũng đếm trên bản đã bỏ thẻ để khớp với số từ trả về.
4. Phụ đề cảnh (`captions`, cue) và mọi chỗ hiển thị narration trong template cũng dùng bản đã bỏ thẻ. Tìm các chỗ đọc `scene.narration` trong `vidgen/` và `templates/`.

**Test chấp nhận:**
- `synthesize("[hào hứng] Vì sao…? [nghỉ 1.0s] Cùng xem nhé!", provider="studio")` cho `[w.text for w in words]` **không** chứa ký tự `[` hoặc `]`.
- `synthesize_script` với 2 cảnh có thẻ: không ném `TTSError("continuous mode: … words for … tokens")`.

### 1.2. Build lần hai mất mốc từ chính xác

**Hiện trạng:** [`tts.py:796–813`](../vidgen/tts.py#L796-L813), nhánh trúng cache: `edge` thì dùng mốc engine; `whisper` thì dùng mốc Whisper; **các trường hợp còn lại thì `align_by_pauses`**. Giọng studio trả mốc từ engine (MMS/Whisper phía `voice_studio`), nhưng meta lưu `whisper: False`, nên lần build sau rơi vào ước lượng theo khoảng lặng.

**Bằng chứng (mô phỏng):**
```
BUILD 1 alignment: engine          'Vì' timing: (0.10, 0.30)
BUILD 2 (cache hit): pause_estimate 'Vì' timing: (0.402, 0.512)  'Cùng': (2.923, 3.308)  # gốc 2.70
```

**Cách xử lý:** trong nhánh cache, trước `else`:
```python
elif data.get("alignment") == "engine":
    alignment = "engine"          # giữ nguyên words đã lưu (mốc từ engine/voice_studio)
```

**Test chấp nhận:** gọi `synthesize(..., provider="studio")` hai lần với `_studio` giả: lần 2 `alignment == "engine"`, `cached is True`, và `words` giống hệt lần 1.

### 1.3. Cache không tính hồ sơ giọng / LoRA / từ điển

**Hiện trạng:** [`tts.py:104–110`](../vidgen/tts.py#L104-L110), khoá cache = `provider | voice | rate | pitch | style | model | text`. Sau khi sửa từ điển phát âm (Tab 5), nâng cấp giọng (`upgrade-voice`), thêm LoRA hoặc nâng cấp `voice_studio`, `vidgen build` **vẫn dùng audio cũ**, nên người dùng tưởng bản sửa không có tác dụng.

**Cách xử lý:**
1. Thêm hàm dấu vân tay cho provider studio (đọc thẳng file, không cần gọi server):
   ```python
   STUDIO_ROOT = Path(env.get("VOICE_STUDIO_ROOT") or r"D:\AI\VoiceStudio")
   STUDIO_FP_VERSION = "1"   # tăng khi đổi logic tổng hợp phía voice_studio

   def _mtime(p: Path) -> int:
       try:
           return p.stat().st_mtime_ns
       except OSError:
           return 0

   def _studio_fingerprint(text: str, voice: str) -> str:
       ids = {voice} | set(re.findall(r"\[\s*[^:\]\n]{1,28}\s*:\s*([\w-]+)\s*\]", text))
       parts = [STUDIO_FP_VERSION, str(_mtime(STUDIO_ROOT / "custom_lexicon.json"))]
       for vid in sorted(i for i in ids if i):
           d = STUDIO_ROOT / "voices" / vid
           parts += [vid, str(_mtime(d / "profile.json")), str(_mtime(d / "prompt_48k.wav")), str(_mtime(d / "reference_48k.wav"))]
           for lora in (STUDIO_ROOT / "loras" / vid / "lora_weights.safetensors",
                        STUDIO_ROOT / "loras" / "vn-bilingual-base" / "lora_weights.safetensors"):
               parts.append(str(_mtime(lora)))
       return hashlib.sha1("|".join(parts).encode()).hexdigest()[:12]
   ```
2. Trong `synthesize()`: nếu provider là `studio`, `voxcpm2` hoặc `vieneu` thì `extra += "|" + _studio_fingerprint(text, voice)`.
3. Server có thể trả thêm `voice_fingerprint` trong response để đối chiếu (không bắt buộc).

**Test chấp nhận:** sửa `mtime` của `custom_lexicon.json` (hoặc `profile.json`) thì `cache_key` đổi, và `synthesize` gọi lại `_studio` (giả). Không sửa gì thì trúng cache.

### 1.4. Mặc định chỉnh cho Edge đè lên giọng studio

**Hiện trạng:**
- [`vidgen/spec.py:26–27`](../vidgen/spec.py#L26-L27), [`:147`](../vidgen/spec.py#L147): `DEFAULT_VOICE` (`rate "+4%"`, `pause 0.7`) luôn được trộn vào `project.voice`.
- [`tts.py:561`](../vidgen/tts.py#L561) `_studio`: `tempo = _rate_to_speed(rate)` cho 1,04. Phía `voice_studio`, `eff_tempo = tempo if |tempo−1| ≥ 0,01`, nên **preset bị đè** (`tiktok-viral` 1,07, `edu-clear` 1,02…).
- [`build.py:87–88`](../vidgen/build.py#L87-L88): `synthesize_script(..., pause=0.7)` gọi `compress_pauses`, nén mọi khoảng lặng > 0,7 s. Vì vậy `[nghỉ 1.0s]`, khoảng lặng kịch tính và khoảng nghỉ có chủ đích bị cắt.

**Cách xử lý:**
1. `spec.py` giữ thêm bản khai báo gốc của người dùng: `voice_user = dict(data.get("voice") or {})`, lưu vào `Project` (ví dụ `project.voice_user`).
2. Khi provider là studio:
   - chỉ gửi `tempo` nếu `"rate" in voice_user`; không thì gửi `tempo = 1.0` để preset quyết định;
   - `pause` mặc định `None` (không nén), trừ khi `"pause" in voice_user`;
   - `pitch` bỏ qua (giọng studio không dùng).
3. Ghi rõ trong `docs/VOICE-PIPELINE-HIEN-TAI.md` bảng mặc định riêng cho provider studio.

**Test chấp nhận:**
- `parse_project` với `voice = {"provider": "studio"}`: payload gửi `_studio` có `tempo == 1.0`, `synthesize_script` được gọi với `pause=None`.
- `voice = {"provider": "studio", "rate": "+10%"}`: `tempo == 1.10`.

### 1.5. Thẻ bị đọc thành tiếng với provider khác studio

**Hiện trạng:** cùng gốc với 1.1. Nếu `project.json` có `[hào hứng]` mà provider là `edge`, `gemini`, `openai` hoặc `fpt`, văn bản gửi đi còn nguyên thẻ, nên giọng sẽ đọc to "hào hứng", "nghỉ một chấm không ét".

**Cách xử lý:** với provider khác studio, gửi `strip_voice_markup(text)` (mục 1.1); ghi cảnh báo một lần "thẻ đạo diễn chỉ có tác dụng với provider studio".

**Test chấp nhận:** `_edge`/`_gemini` giả nhận văn bản không có `[`.

## 2. Nhóm P1: vận hành & độ bền

### 2.1. Môi trường phụ thuộc thư mục của công cụ khác

**Hiện trạng:**

| Thành phần | Vị trí hiện tại | Rủi ro |
|---|---|---|
| Gói `voxcpm` (editable, `direct_url.json`) | `C:\Users\ADMIN\Documents\Codex\2026-11-16\https-github-com-openbmb-voxcpm-git\outputs\VoxCPM\src` | Thư mục output của một phiên Codex; xoá là `import voxcpm` lỗi |
| Model VoxCPM2 (4,7 GB) | cùng thư mục trên, ổ **C** | Ổ C ít chỗ trống; cùng rủi ro bị dọn |
| Giọng mẫu `empire-reference.wav` + transcript | cùng thư mục trên ([`config.py:40–43`](../voice_studio/config.py#L40-L43)) | `ensure_default_profiles` dựa vào nó |
| Whisper large-v3-turbo (1,6 GB) | `D:\AI\OmniVoice\models\...` ([`config.py:35`](../voice_studio/config.py#L35)) | Thuộc dự án khác |
| Cache HDemucs | `D:\AI\VoxCPM\cache\torch` ([`config.py:38`](../voice_studio/config.py#L38)) | Thuộc dự án khác |

Ngoài ra [`pipeline.py:31`](../voice_studio/pipeline.py#L31) import `voxcpm_engine` ngay từ đầu file, nên khi thiếu `voxcpm`, **cả đường VieNeu cũng hỏng**.

**Cách xử lý** (các bước cài đặt cần người dùng cho phép):
1. Chép model vào `D:\AI\VoiceStudio\models\VoxCPM2`, Whisper vào `D:\AI\VoiceStudio\models\whisper-large-v3-turbo`, HDemucs vào `D:\AI\VoiceStudio\cache\torch`, giọng mẫu Empire vào `D:\AI\VoiceStudio\sources\empire\`.
2. Cài `voxcpm` **không editable** từ commit đã khoá (`300e4260b`): đóng wheel từ mã nguồn hiện tại, lưu vào `D:\AI\VoiceStudio\wheels\`, rồi cài từ đó.
3. `config.py`: các đường `EXISTING_*` mặc định nằm dưới `STUDIO_DATA_ROOT`; giữ biến môi trường để ghi đè.
4. `pipeline.py`: import engine bên trong `_make_engine` (lazy import), để thiếu `voxcpm` vẫn chạy được VieNeu.
5. `doctor`: liệt kê mọi model/gói nằm **ngoài** `STUDIO_DATA_ROOT` thành cảnh báo.
6. Lưu `pip freeze` của venv vào `voice_studio/requirements-lock.txt`.

**Test chấp nhận:** `doctor` không còn cảnh báo đường dẫn ngoài; đổi tên tạm thư mục Codex thì `speak` vẫn chạy; giả lập `ImportError` cho `voxcpm` thì `engine="vieneu"` vẫn chạy.

### 2.2. Server không chạy tuần tự; `enroll` chặn cả server

**Hiện trạng:**
- [`server.py:24`](../voice_studio/server.py#L24): một `_pipeline` dùng chung, **không có khoá**. FastAPI chạy endpoint đồng bộ trong threadpool, nên hai request `/v1/studio/synthesize` cùng lúc sẽ nạp hai bộ VoxCPM2 + Whisper lên GPU 12 GB.
- [`server.py:73–74`](../voice_studio/server.py#L73-L74): `api_enroll_voice` là `async def` gọi thẳng `enroll_voice` (HDemucs/Whisper, mất hàng chục giây) ngay trong event loop. Trong lúc đó **mọi endpoint, kể cả `/health`, đều treo**. `vidgen` hỏi `/health` (timeout 3 s), tưởng server tắt, rồi chạy CLI song song, tức lại nạp model lần hai.

**Cách xử lý:**
1. Khoá GPU dùng chung:
   ```python
   import threading
   _GPU_LOCK = threading.Lock()

   @app.post("/v1/studio/synthesize")
   def studio_synthesize(req: StudioSynthesizeRequest) -> dict:
       with _GPU_LOCK:
           res = _pipeline.synthesize(...)
   ```
   Áp tương tự cho `/v1/audio/speech` và enroll.
2. Đổi `api_enroll_voice` thành `def` thường (FastAPI tự đưa vào threadpool), hoặc bọc bằng `await run_in_threadpool(...)`.
3. Thêm `GET /v1/status` trả `{"busy": bool, "job": "...", "started_at": ...}`; `vidgen` đọc `busy` để báo "đang bận" thay vì đoán.

**Test chấp nhận:** `TestClient` gửi 2 request song song tới pipeline giả (ghi số lượt đang chạy đồng thời), số lượt đồng thời tối đa = 1. Trong lúc enroll giả đang chạy (sleep), `/health` vẫn trả 200.

### 2.3. Lỗi giữa chừng mất trắng; không có cache theo câu

**Hiện trạng:**
- Vòng sinh câu trong `VoiceStudioPipeline.synthesize` chỉ có `try/finally` (không `except`); file take chỉ được ghi ra đĩa **sau khi** sinh xong mọi câu. Lỗi ở câu 18/20 (ví dụ tràn VRAM) là mất toàn bộ thời gian GPU đã chạy (RTF đo được khoảng 2,6–2,9 cho mỗi bản).
- Không có cache theo câu: ở chế độ đọc liền của `vidgen`, sửa một cảnh làm đổi cả văn bản, nên phải sinh lại **cả bài**.

**Cách xử lý:**
1. Cache theo bản sinh tại `D:\AI\VoiceStudio\cache\takes\<key>.wav` + `.json` (điểm QA, `mode_used`, seed, cfg), với
   `key = sha1(engine | phiên bản model | dấu vân tay giọng (mục 1.3) | lora_report | normalized_text | thẻ đạo diễn | seed | cfg | steps | phiên bản logic)`.
2. `_synth_take` tra cache trước khi gọi engine; sinh xong ghi ngay ra đĩa.
3. Cho phép chấm lại QA từ cache mà không sinh lại (khi đổi logic chấm).
4. Lệnh `vs.ps1 cache --prune --older-than 30d`.

**Test chấp nhận:**
- Engine giả ném lỗi ở câu 3: chạy lại thì engine chỉ được gọi cho câu ≥ 3.
- Sửa 1 câu trong 10 câu: engine chỉ được gọi cho đúng câu đó (tính cả số lần sinh lại).

### 2.4. Câu có một tên tiếng Anh bị đổi cả chế độ đọc (cần nghe A/B)

**Hiện trạng (đã chạy):**

| Câu | Chế độ |
|---|---|
| Mình vừa thử ChatGPT để giải bài này. | `bilingual_ref` |
| Đăng ký kênh Empire Team để học tốt hơn nhé. | `bilingual_ref` |
| Bài thi IELTS gồm bốn kỹ năng. | `bilingual_ref` |
| Mở Google Maps lên để xem đường đi. | `bilingual_ref` |
| Chiếc iPhone này chụp ảnh rất đẹp. | `bilingual_ref` |
| Video trên TikTok này rất hay. | continuation |
| Hôm nay học về khúc xạ ánh sáng. | continuation |

Ở `bilingual_ref` ([`voxcpm_engine.py:351–360`](../voice_studio/engines/voxcpm_engine.py#L351-L360)), cả câu chỉ dùng reference, kèm prefix *"(Clear natural Vietnamese speech with accurate American English pronunciation…)"*, không dùng câu mẫu. Các câu thuần Việt bên cạnh đi continuation. Trong một video, giọng có thể đổi chất đúng ở câu có tên riêng; "Empire Team" có mặt ở hầu hết lời kêu gọi cuối video. Số liệu cũ: ECAPA của các câu `bilingual_ref`/splice 0,817 so với continuation 0,846–0,873 (A/B `empire-nam`).

**Cách xử lý:**
1. **Nghe A/B trước khi sửa:** 10 câu có tên riêng × 2 chế độ (`bilingual_ref` và continuation ép bằng `bilingual_mode="continuation_only"`), đặt giữa hai câu thuần Việt; nghe xem có "đổi giọng" không, kèm ECAPA.
2. Theo kết quả, thêm ngưỡng `bilingual_min_en_words` (ví dụ chỉ dùng `bilingual_ref` khi ≥ 3 từ tiếng Anh hoặc ≥ 30% số từ). Tên riêng ngắn đi continuation; cách đọc tên riêng cố định đưa vào từ điển phát âm (`Empire Team`, `IELTS`…).
3. Ghi `mode_used` thống kê theo video vào manifest, ví dụ `modes: {"continuation": 18, "bilingual_ref": 3}`.

**Test chấp nhận:** với ngưỡng = 3, câu "Đăng ký kênh Empire Team…" đi continuation, còn câu `<en>She is looking forward to hearing from you.</en>` vẫn đi splice hoặc ref.

## 3. Bộ chuẩn hoá chữ (P1 với 3 ca đầu, P2 với phần còn lại)

**Bằng chứng:** chạy `VietnameseTextNormalizer().normalize(text, auto_en=True).voxcpm_text` trên 38 câu. Các ca sai:

| Đầu vào | Kết quả hiện tại | Đề xuất (kênh chốt cách đọc) | Mức |
|---|---|---|---|
| `Phiên bản v2.6 ra mắt.` | "vê hai**.** **S**áu ra mắt" (tự chèn dấu chấm câu, nên có ngắt câu) | "vê hai chấm sáu" | **P1** |
| `admin@empire.edu.vn` | "admin a còng **qui ích dét block a qui ích dét** chấm edu chấm vê nờ" | "admin a còng empire chấm e đu chấm vê en", không bao giờ phá chữ "empire" | **P1** |
| `Thế kỷ XXI` | "Thế kỷ XXI" (để nguyên) | "thế kỷ hai mươi mốt" | **P1** |
| `Giá $5 hoặc 100 USD` | "năm u s d hoặc một trăm USD" | "năm đô la hoặc một trăm đô la" | P2 |
| `Lúc 9:00 sáng.` | "chín giờ **không phút**" | "chín giờ" (bỏ phút khi = 00) | P2 |
| `Covid-19` | "Covid- mười chín" | "Covid mười chín" | P2 |
| `45k` | "bốn mươi lăm **ca**" | "bốn mươi lăm nghìn" | P2 |
| `AI`, `CEO`, `IQ` | "A i", "c e o", "i q" (trong khi `OpenAI` để nguyên) | đưa vào từ điển mẫu, chốt "a i" / "xi i âu"… | P2 |
| `Q&A` | "Q and a" | "hỏi đáp" hoặc "kiu en ây" | P2 |
| `Hà Nội`, `Chu Văn An` | viết thường ("hà nội", "chu văn an") | giữ nguyên hoa/thường của chữ gốc, chỉ phần được bung mới viết thường | P2 |

**Cách xử lý:**
1. **Số thập phân có chữ cái đứng trước** (`v2.6`, `IELTS 7.0`): đọc "chấm", **không** tách câu. Tìm chỗ normalizer coi `.` giữa hai chữ số là hết câu hoặc viết hoa chữ sau dấu chấm.
2. **Email/URL:** nhận diện trước mọi quy tắc khác (`\S+@\S+\.\S+`, `\b[\w-]+(\.[\w-]+)+\b` có đuôi tên miền), đọc từng phần như chữ (`@` thành "a còng", `.` thành "chấm"), và **bỏ qua** các quy tắc biến số/chữ cái cho phần này.
3. **Số La Mã** sau `thế kỷ`, `chương`, `phần`, `khoá`, `tập`, `bài`: đổi sang số rồi đọc. Hiện "Chương IV" đã đúng, còn "Thế kỷ XXI" chưa, nên kiểm lại danh sách từ đứng trước.
4. **Tiền tệ:** `$N` thành "N đô la"; `N USD` thành "N đô la"; `Nđ` / `N đồng` đã đúng.
5. **Giờ:** `H:00` thành "H giờ".
6. **Gạch nối giữa chữ và số** (`Covid-19`, `F-16`): thay bằng khoảng trắng trước khi bung số.
7. **`Nk` sau số** thành "N nghìn" (kiểm `k` không phải đơn vị khác).
8. **Viết hoa:** giữ nguyên dạng hoa/thường của token gốc, chỉ phần được bung mới viết thường.
9. Thêm **toàn bộ bảng trên** vào `voice_studio/tests/test_voice_studio.py` (hoặc file test riêng) làm test hồi quy, kết quả mong đợi theo cột "Đề xuất" sau khi kênh chốt.

## 4. Nhóm P2

### 4.1. Chia câu

**Hiện trạng (đã chạy):**
- Câu 61 âm tiết không có dấu phẩy ("Khi ánh sáng truyền từ… cắm vào cốc nước") vẫn để nguyên **1 khối** (khoảng 13–15 s). Khối dài dễ làm model nói lan man, và chỉ một lỗi là phải sinh lại cả 15 s.
- Loại câu gán theo **vị trí**: khối đầu là `hook`, khối cuối là `closing`. Ví dụ câu kể "Năm 2024 có … lượt truy cập," (bị tách giữa câu ở dấu phẩy) bị gán `hook`, nhận khoảng nghỉ **0,52 s ngay giữa câu** và được gán câu mẫu `energetic`.

**Cách xử lý:**
1. Khi khối > khoảng 35 âm tiết và không có dấu câu: tách tại liên từ (`thì`, `và`, `mà`, `nhưng`, `để`, `khi`, `nên`, `vì`, `nếu`), không tách trong cụm danh từ ghép đã có trong `_VI_COMPOUND` hoặc tương đương. Khoảng nghỉ ở chỗ tách là khoảng nghỉ dấu phẩy (khoảng 0,2 s).
2. Loại câu: `hook` chỉ khi khối kết thúc bằng `!`/`?` hoặc có thẻ `[hào hứng]`; khối kết thúc bằng `,` (tách giữa câu) luôn dùng khoảng nghỉ dấu phẩy, bất kể vị trí.

**Test chấp nhận:** câu 61 âm tiết cho ≥ 2 khối, mỗi khối ≤ 35 âm tiết; khối kết thúc bằng `,` có `pause_after ≤ 0.3`.

### 4.2. Thư mục tạm

`D:\AI\VoiceStudio\temp` đang 1,3 GB, chủ yếu là các thư mục `pytest_*` (thư mục tạm của pytest qua nhiều phiên) và `vidgen_tts_*`.

**Cách xử lý:** `doctor --clean-temp` xoá `pytest_*` cũ hơn 1 ngày; CLI fallback của `vidgen` xoá `vidgen_tts_<hash>` sau khi đã chép audio vào cache của `vidgen`.

## 5. Điều kiện coi nhóm P0 là xong

Chạy **một lần `vidgen build` thật** bằng giọng studio, trên project có thẻ đạo diễn, `[nghỉ 1.0s]` và một câu hội thoại 2 giọng:

| Kiểm | Cách đo | Đạt khi |
|---|---|---|
| Phụ đề sạch | Mở `work/<slug>/` (cue/SRT) | Không có `[` hoặc `]` |
| Build lần 2 giống lần 1 | So `words` hai lần build | Mốc từ trùng khớp, `alignment = engine` |
| Sửa từ điển có tác dụng | Thêm một mục từ điển rồi build lại | Audio câu đó được sinh lại |
| Giữ khoảng nghỉ đạo diễn | `ffmpeg silencedetect` quanh vị trí `[nghỉ 1.0s]` | Khoảng lặng ≥ 0,95 s |
| Giữ tốc độ preset | Manifest `voice_studio` | `config.tempo == 1.0` khi `project.json` không khai `rate` |
| Người nghe | Nghe bản cuối | Không đổi giọng bất thường ở câu có tên riêng; không đọc to tên thẻ |

## 6. Thứ tự xử lý đề xuất

1. **P0:** 1.1 + 1.5 (bỏ thẻ: phụ đề và provider khác studio), 1.2 (giữ mốc khi trúng cache), 1.4 (bỏ mặc định Edge), 1.3 (dấu vân tay cache). Chạy kiểm mục 5.
2. **P1:** 2.2 (khoá server), 2.1 (dời model ra khỏi thư mục Codex, cần người dùng cho phép cài đặt), 2.3 (cache theo câu + chạy tiếp được), 3 (ba lỗi đầu của normalizer), 2.4 (nghe A/B rồi chọn ngưỡng).
3. **P2:** phần còn lại của normalizer, chia câu, dọn thư mục tạm.

**Phạm vi:** phiên đang sửa đã bắt đầu thêm tính năng mới (`voice_studio/dubbing.py`). Nên **dừng tính năng mới** cho tới khi xong P0 của file này và của hai file phản biện/đánh giá trước, và qua được bài nghe mù (mục 7 của `DANH-GIA-NANG-CAP-VOICE-STUDIO-2026.md`).

## 7. Script tái hiện

**Thẻ lọt phụ đề + mất mốc khi trúng cache** (repo venv; `_studio` được thay bằng hàm giả):

```python
import sys, wave, math, struct, tempfile
from pathlib import Path
from vidgen import tts
from vidgen.timing import Word

tmp = Path(tempfile.mkdtemp(prefix="probe_vidgen_"))
src = tmp / "src.wav"
with wave.open(str(src), "wb") as w:
    sr = 24000
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes(b"".join(struct.pack("<h", int(8000 * math.sin(2 * math.pi * 200 * i / sr)) if (i // (sr // 2)) % 2 == 0 else 0)
                           for i in range(4 * sr)))

text = "[hào hứng] Vì sao âm thanh truyền nhanh? [nghỉ 1.0s] Cùng xem nhé!"
studio_words = [Word("Vì", .10, .30), Word("sao", .30, .50), Word("âm", .55, .75), Word("thanh", .75, .95),
                Word("truyền", 1.0, 1.25), Word("nhanh?", 1.25, 1.6), Word("Cùng", 2.7, 2.9), Word("xem", 2.9, 3.1), Word("nhé!", 3.1, 3.4)]
tts._studio = lambda *a, **k: (src.read_bytes(), ".wav", studio_words, "voice_studio:voxcpm2")
tts.ffmpeg.probe_duration = lambda p: 4.0

r1 = tts.synthesize(text, "empire-nam", tmp, provider="studio")
r2 = tts.synthesize(text, "empire-nam", tmp, provider="studio")
print([w.text for w in r1.words])            # có '[hào', 'hứng]', '[nghỉ', '1.0s]'
print(r1.alignment, r2.alignment)            # engine  pause_estimate
print([(w.t0, w.t1) for w in r2.words if w.text == "Vì"])   # (0.402, 0.512) thay vì (0.10, 0.30)
```
Chạy với `VIDGEN_NO_REGISTRY=1 .venv\Scripts\python <script>.py`.

**Normalizer:**

```python
from voice_studio.normalizer import VietnameseTextNormalizer
n = VietnameseTextNormalizer()
for t in ["Phiên bản v2.6 ra mắt.", "Liên hệ admin@empire.edu.vn", "Thế kỷ XXI.", "Giá $5 hoặc 100 USD.",
          "Lúc 9:00 sáng.", "Covid-19 bùng phát.", "Giảm còn 45k."]:
    print(t, "->", n.normalize(t, auto_en=True).voxcpm_text)
```
Chạy bằng `D:\AI\VoiceStudio\.venv\Scripts\python.exe`.

**Chế độ đọc của câu có tên riêng:**

```python
from voice_studio.chunker import ProsodicChunker
from voice_studio.engines.voxcpm_engine import VoxCPM2StudioEngine
ch = ProsodicChunker().chunk_text("Đăng ký kênh Empire Team để học tốt hơn nhé.")[0]
print(ch.normalized.has_english, VoxCPM2StudioEngine._can_cleanly_split_bilingual(ch.normalized.spans))
# True False  -> bilingual_ref cho cả câu
```

**Môi trường:**

```powershell
Get-Content D:\AI\VoiceStudio\.venv\Lib\site-packages\voxcpm-*.dist-info\direct_url.json
# {"url":"file:///C:/Users/ADMIN/Documents/Codex/2026-11-16/...","dir_info":{"editable":true}}
```


---

## 8. Trạng thái xử lý (cập nhật 18/11/2026, khoảng 19:15)

Phần lớn các mục được một phiên khác triển khai trong khoảng 18:10–18:47. Phiên Claude này kiểm lại từng mục theo test chấp nhận ở trên, làm nốt 2 chỗ dở, và chạy bài kiểm thật ở mục 5.

| # | Mục | Trạng thái | Bằng chứng |
|---|---|---|---|
| 1.1 | Thẻ lọt lên phụ đề | **Xong** | `vidgen/voice_markup.py`; test `test_p0_studio_markup_stripped_…`; build thật: SRT có 0 thẻ |
| 1.2 | Trúng cache mất mốc từ | **Xong** | Build thật lần 2: cả 3 cảnh `cached`, `alignment = engine`, cue giống hệt lần 1 |
| 1.3 | Dấu vân tay cache | **Xong** | `_studio_fingerprint`; test đổi mtime từ điển thì sinh lại |
| 1.4 | Mặc định Edge đè giọng studio | **Xong** | `project.voice_user`; build thật: `rate +0%` (tempo 1,0); `[nghỉ 1.0s]` giữ được khoảng lặng thật khoảng 1,65 s |
| 1.5 | Provider khác đọc to thẻ | **Xong** | Test `test_p0_synthesize_script_with_tags_and_non_studio_strips_tags` |
| 1.6 | **(Mới) Giọng người nói cuối lan sang cảnh sau** | **Xong (phiên này)** | Ở chế độ đọc liền, cảnh không có tiền tố sau một cảnh hội thoại bị đọc bằng giọng người nói cuối. Sửa: `join_script_texts(..., default_voice=...)` chèn `[voice:<giọng chính>]:`; `plan.py` dùng cùng cách ghép. 3 test mới. Build thật: đoạn kêu gọi đăng ký kênh có ECAPA `empire-nam` 0,805 so với `ngoc-huyen-beta` 0,209 |
| 1.7 | **(Mới) Mất báo cáo QA sau khi dọn thư mục tạm** | **Xong (phiên này)** | Việc dọn `vidgen_tts_*` / `vidgen_sc_*` (mục 4.2) xoá luôn `manifest.json` và `review.html`. Sửa: giữ `manifest.json`, `review.html`, `takes/`, `subtitles.srt`, `voice_48k.mp3` ở `work/_tts-cache/<key>.studio/`; ghi `studio_report` vào metadata cache; log "N câu cần nghe lại … xem review.html", kể cả khi trúng cache. Có 1 test mới; build thật đã kiểm |
| 2.1 | Môi trường | **Xong** | Model ở `D:\AI\VoiceStudio\models` (danh sách file trùng bản gốc); `voxcpm` cài từ `D:\AI\VoiceStudio\wheels`; import engine kiểu lazy; `doctor` kiểm đường dẫn ngoài. HDemucs nằm ở `cache\torch\hub\torchaudio\models\hdemucs_high_trained.pt` (mục 2.1 ở trên ghi nhầm thư mục `checkpoints`) |
| 2.2 | Server tuần tự / `enroll` | **Xong** | `_GPU_LOCK`, `/v1/status`, `enroll` không còn `async`; test `test_server_gpu_lock_…` |
| 2.3 | Lỗi giữa chừng / cache theo câu | **Xong** | Test `test_take_cache_crash_recovery_…` |
| 2.4 | Câu có tên riêng tiếng Anh | **Xong phần code, còn chờ nghe A/B** | `bilingual_min_en_words = 3`, thống kê `modes` trong manifest. Build thật: "Đăng ký kênh Empire Team…" giờ đi `continuation`. Chưa có bài nghe A/B để chốt ngưỡng (bước 1 của mục 2.4) |
| 3 | Bộ chuẩn hoá | **Xong** | Test `test_normalizer_supplementary_audit_cases` (v2.6, email, XXI, $, 9:00, Covid-19, 45k, viết tắt, giữ hoa/thường) |
| 4.1 | Chia câu | **Xong** | Test `test_chunker_long_unpunctuated_conjunctions_and_comma_intent` |
| 4.2 | Thư mục tạm | **Xong** | `doctor --clean-temp`; dọn job tạm nhưng giữ báo cáo QA (xem 1.7) |

### Bài kiểm thật (mục 5)

Project thử `work/_probe-studio-e2e/project.json` (thẻ `[hào hứng]`, `[nghỉ 1.0s]`, hội thoại 2 giọng `empire-nam` / `ngoc-huyen-beta`, cảnh "Empire Team"). Lệnh: `vidgen build --preview`. Kết quả: `output/probe-studio-e2e.preview.mp4`, `output/probe-studio-e2e.srt`.

| Kiểm | Kết quả |
|---|---|
| Phụ đề sạch | **Đạt**: 0 thẻ `[`, `]`, `<en>` trong SRT |
| Build lần 2 giống lần 1 | **Đạt**: cache, `engine`, cue giống hệt |
| Giữ khoảng nghỉ đạo diễn | **Đạt**: khoảng lặng 3,708 → 5,354 s (khoảng 1,65 s) |
| Giữ tốc độ preset | **Đạt**: `rate +0%` khi project không khai báo `rate` |
| Đúng giọng từng đoạn (ECAPA) | **Đạt**: mở đầu `empire-nam` 0,708; Minh `empire-nam` 0,828; Lan `ngoc-huyen-beta` 0,714; kêu gọi đăng ký kênh `empire-nam` 0,805 |
| Sửa từ điển có tác dụng | Kiểm bằng test (đổi mtime từ điển thì sinh lại). Không chạy trên build thật để tránh làm mất cache của các project thật |
| Báo cáo QA được giữ | **Đạt**: `work/_tts-cache/85f5bc2e99d93390.studio/review.html` |
| Người nghe | **Chờ người dùng**: nghe `output/probe-studio-e2e.preview.mp4` và `review.html` ở trên |

Bộ test lúc 19:1x: bộ test repo `-m "not integration"` **201/201 pass**; `voice_studio/tests` **63/63 pass**.

### Còn mở

1. **Nghe A/B** ngưỡng `bilingual_min_en_words` (mục 2.4) và nghe bản thử ở trên.
2. **ECAPA báo nhầm ở câu rất ngắn:** "Cùng xem nhé!" (3 âm tiết, dưới 1 s) bị đánh dấu với ECAPA 0,48. Ngưỡng 0,55 được hiệu chỉnh trên câu dài 1,4–15 s. Nên bỏ qua hoặc nới ngưỡng màu giọng cho câu dưới khoảng 1,2 s, để tránh sinh lại vô ích và báo cần nghe lại khi không cần. Cần đo thêm trên câu ngắn trước khi đặt ngưỡng.
