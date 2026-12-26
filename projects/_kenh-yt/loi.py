"""Lời đọc cho video kênh YouTube: xuất gói giao cho Codex làm giọng, và nhận giọng đã làm về."""
from __future__ import annotations
import json, re, unicodedata
from pathlib import Path

VOW = "aeiouy"
RIME = re.compile(r"^(ngh|ng|nh|ch|gh|gi|kh|ph|qu|th|tr|[bcdđghklmnpqrstvx])?([aăâeêioôơuưy]{1,3})(ch|ng|nh|[cmnpt])?$")
def viet(tok):
    """Có phải một âm tiết tiếng Việt viết đúng chính tả không."""
    t = unicodedata.normalize("NFD", tok.lower()); t = "".join(c for c in t if c not in "\u0300\u0301\u0303\u0309\u0323")
    return bool(RIME.match(unicodedata.normalize("NFC", t)))

def toks(text): return [w for w in re.sub(r"<[^>]+>", "", text).split() if re.sub(r"\W", "", w)]

def foreign(raw):
    out = {}
    for s in raw["scenes"]:
        for w in toks(s["narration"]):
            for p in re.findall(r"[^\W\d_]+", w):
                if not viet(p): out.setdefault(p, s["id"])
    return out

VOICE_MD = """# Giọng đọc cho “{title}” (dành cho Codex)

Hình đã dựng xong và tự co giãn theo giọng thật, nên cứ đọc tự nhiên. **Không** kéo giãn hay cắt giọng cho khớp MP4 cũ.

## Đầu vào
- [voice/lines.json](voice/lines.json): {n} dòng, `say` là chữ để đọc (không có chữ số), `show` là phụ đề, `mood` là không khí của cảnh.
- [LOI-DOC.md](LOI-DOC.md): cùng nội dung, bản dễ đọc cho người.

## Cách đọc
- Video ngang YouTube, khoảng {mins} phút. Dạng kể: {form}.
- Giọng kể chuyện khoa học: ấm, rõ, tò mò, có chút hóm hỉnh. Không đọc như bản tin, không hô hào.
- Tốc độ khoảng 4,2–4,6 tiếng mỗi giây. Nghỉ 0,4–0,5 giây giữa hai câu, 0,2 giây ở dấu phẩy. Trước cú lật và trước câu kết nghỉ dài hơn một chút.
- `funny` đọc nhẹ và nhanh hơn, `tension` chậm và hạ giọng, `sad` chậm và mềm, `triumph` mở giọng.
- Đọc liền mạch cả bài rồi mới tách dòng, để ngữ điệu nối nhau.

## Phát âm phải nghe lại
{foreign}
Được đổi cách viết phiên âm trong bản gửi cho máy đọc, nhưng `w` trong tệp mốc từ vẫn phải theo `say`.

## Cần giao, đặt trong `projects/{slug}/voice/`
- `final.wav`: 48 kHz, mono, liền một tệp.
- `final.timing.json`: `{{"voice": "...", "duration": giây, "lines": [{{"id": "...", "start": .., "end": .., "words": [{{"w": "..", "start": .., "end": ..}}]}}]}}`. Đủ {n} dòng, đúng thứ tự, đúng `id`, từ lấy theo `say.split()`, đo trên chính `final.wav`.
- `BAO-CAO.md`: tên giọng, tốc độ, kết quả nghe máy từng dòng, chỗ còn ngờ, quyền dùng giọng.

## Ghép và dựng lại
```
.venv/Scripts/python -X utf8 projects/_kenh-yt/kz.py qa {slug} --voice
.venv/Scripts/python -X utf8 projects/_kenh-yt/kz.py khung {slug} --voice
.venv/Scripts/python -X utf8 projects/_kenh-yt/kz.py render {slug} --voice
```
Lệnh tự kiểm số dòng và số từ, sai thì dừng. Kết quả: `output/kenh-yt/{slug}.mp4` kèm `.srt`. `qa` và `khung` phải ĐẠT trước khi dựng.

## Lưu ý
- Quyền giọng: đăng kênh chỉ dùng giọng có `rights_confirmed: true` (xem mục Voice trong `AGENTS.md`). Giọng demo chỉ để nháp nội bộ.
- Không tự quay về giọng Edge khi studio lỗi. Lỗi thì ghi rõ.
- `KICH-BAN.md` còn một chỗ trống dành cho câu của chủ kênh. Nếu chủ kênh điền, phải thêm cảnh trước khi thu giọng; chưa điền thì bỏ qua.
"""

EN_MD = """# Giọng đọc cho “{title}” (dành cho Codex)

Phim gốc **tiếng Anh**. Giọng tiếng Anh quyết định nhịp hình. Các tiếng khác lồng vào đúng bản hình đó, vì YouTube chỉ giữ một hình cho mọi tiếng.

## Bước 1. Giọng tiếng Anh (bản gốc)
- Lời: [voice/lines.json](voice/lines.json), {n} dòng. `say` để đọc, `show` là phụ đề, `mood` là không khí. Bản dễ đọc: [LOI-DOC.md](LOI-DOC.md).
- Video ngang YouTube, khoảng {mins} phút. Dạng kể: {form}.
- Giọng kể chuyện khoa học: ấm, rõ, tò mò, hơi hóm. Khoảng 150–160 từ mỗi phút. Nghỉ 0,4–0,5 giây giữa hai câu, dài hơn trước cú lật và câu kết. `funny` nhẹ và nhanh hơn, `tension` chậm và hạ giọng, `sad` chậm và mềm, `triumph` mở giọng. Đọc liền cả bài rồi mới tách dòng.
- Giao trong `projects/{slug}/voice/`: `final.wav` (48 kHz, mono, một tệp) và `final.timing.json`: `{{"voice": "...", "duration": giây, "lines": [{{"id": "...", "start": .., "end": .., "words": [{{"w": "..", "start": .., "end": ..}}]}}]}}`. Đủ {n} dòng, đúng thứ tự và `id`, từ lấy theo `say.split()`, đo trên chính `final.wav`.
```
.venv/Scripts/python -X utf8 projects/_kenh-yt/kz.py qa {slug} --voice
.venv/Scripts/python -X utf8 projects/_kenh-yt/kz.py khung {slug} --voice
.venv/Scripts/python -X utf8 projects/_kenh-yt/kz.py render {slug} --voice
.venv/Scripts/python -X utf8 projects/_kenh-yt/kz.py loi {slug} --voice
```
`qa` và `khung` phải ĐẠT trước khi dựng. Lệnh cuối cập nhật mốc trong `lines.vi.json` theo giọng thật.

## Bước 2. Lồng tiếng Việt (sau khi có bản tiếng Anh)
- Lời: [voice/lines.vi.json](voice/lines.vi.json). Mỗi dòng có `start` và `end`: câu tiếng Việt phải nằm gọn trong khoảng đó, không được lấn sang cảnh sau. Dài quá thì rút lời, đừng ép tốc độ quá 1,15 lần.
- Giao `voice/dub.vi.wav`: 48 kHz, **dài đúng bằng video**. Tệp tải lên YouTube phải trộn sẵn nhạc và tiếng động của phim (lấy từ `output/kenh-yt/{slug}.chua-giong.mp4` nếu hai bản cùng độ dài, hoặc dựng lại), vì tiếng lồng thay toàn bộ âm thanh gốc.
- Các tiếng khác: YouTube tự lồng được từ tiếng Anh, hoặc dịch từ `lines.json` rồi làm y như bước 2.

## Lưu ý
- Quyền giọng: đăng kênh chỉ dùng giọng có `rights_confirmed: true` (xem mục Voice trong `AGENTS.md`). Giọng demo chỉ để nháp nội bộ.
- Dịch vụ giọng có phí phải được chủ kênh duyệt đúng lần chạy đó. Giao kèm `voice/BAO-CAO.md`: tên giọng, tốc độ, kết quả nghe lại, chỗ còn ngờ.
- `KICH-BAN.md` còn một chỗ trống dành cho câu của chủ kênh. Nếu chủ kênh điền, thêm cảnh trước khi thu giọng.
"""

def export(slug, p, raw, tl, form):
    en = raw.get("lang") == "en"
    lines = [{"id": s["id"], "mood": s.get("mood", "calm"), "say": s["narration"], "show": s.get("display") or s["narration"]} for s in raw["scenes"]]
    (p/"voice").mkdir(exist_ok=True); (p/"voice/lines.json").write_text(json.dumps(lines, ensure_ascii=False, indent=1), "utf-8", newline="\n")
    if en: (p/"voice/lines.vi.json").write_text(json.dumps([{"id": s["id"], "mood": s.get("mood", "calm"), "start": round(t.start, 2), "end": round(t.start+t.duration, 2), "say": s["vi"], "show": s.get("vi_display") or s["vi"]} for s, t in zip(raw["scenes"], tl)], ensure_ascii=False, indent=1), "utf-8", newline="\n")
    total = tl[-1].start+tl[-1].duration; m = [f"# Lời đọc: {raw['title']}", "", f"{len(lines)} cảnh, khoảng {total/60:.1f} phút theo nhịp ước tính. Mốc giờ chỉ để tham khảo, sẽ đổi theo giọng thật.",
        "Tệp này sinh tự động từ `project.json` bằng `kz.py loi`. Sửa lời thì sửa trong `project.json` rồi chạy lại lệnh.", ""]
    for l, t in zip(lines, tl):
        m += [f"**{int(t.start//60)}:{int(t.start%60):02} · {l['id']}** ({l['mood']})", "", l["say"], ""]
        if l["show"] != l["say"]: m += [f"> Phụ đề: {l['show']}", ""]
        if en: m += [f"*Tiếng Việt:* {next(s['vi'] for s in raw['scenes'] if s['id'] == l['id'])}", ""]
    (p/"LOI-DOC.md").write_text("\n".join(m), "utf-8", newline="\n")
    if en:
        (p/"CODEX-VOICE.md").write_text(EN_MD.format(title=raw["title"], slug=slug, n=len(lines), mins=f"{total/60:.1f}".replace(".", ","), form=form), "utf-8", newline="\n"); print(f"{slug}: {len(lines)} dòng tiếng Anh + tiếng Việt → {p/'LOI-DOC.md'}"); return
    fo = foreign(raw); ft = "\n".join(f"- {w} (cảnh `{i}`)" for w, i in fo.items()) or "- Không có từ nước ngoài. Vẫn kiểm các thuật ngữ khoa học."
    (p/"CODEX-VOICE.md").write_text(VOICE_MD.format(title=raw["title"], slug=slug, n=len(lines), mins=f"{total/60:.1f}".replace(".", ","), form=form, foreign=ft), "utf-8", newline="\n")
    print(f"{slug}: {len(lines)} dòng, {len(fo)} từ cần nghe lại → {p/'LOI-DOC.md'}")

def external(p, raw, work):
    """Đọc voice/final.wav + final.timing.json rồi cắt theo cảnh. Trả None nếu chưa có."""
    wav, tj = p/"voice/final.wav", p/"voice/final.timing.json"
    if not (wav.exists() and tj.exists()): return None
    import soundfile as sf
    from vidgen.timing import Word
    from vidgen.tts import TTSResult
    d = json.loads(tj.read_text("utf-8")); L = d["lines"]; ids = [s["id"] for s in raw["scenes"]]; err = []
    if [l["id"] for l in L] != ids: raise SystemExit(f"Giọng có {len(L)} dòng, kịch bản có {len(ids)}. Khác: {sorted(set(ids) ^ {l['id'] for l in L})[:8]} (hoặc sai thứ tự)")
    a, sr = sf.read(str(wav), dtype="float32"); dur = len(a)/sr; out = {}; work.mkdir(parents=True, exist_ok=True); last = 0.0
    for i, (s, l) in enumerate(zip(raw["scenes"], L)):
        ws = [w for w in l["words"] if re.sub(r"\W", "", w["w"])]; want = toks(s["narration"])
        if len(ws) != len(want): err.append(f"{s['id']}: {len(ws)} từ, cần {len(want)}"); continue
        if l["start"] < last-.02 or l["end"] <= l["start"] or l["end"] > dur+.05 or any(y["start"] < x["start"] for x, y in zip(ws, ws[1:])): err.append(f"{s['id']}: mốc thời gian sai"); continue
        nxt = L[i+1]["start"] if i+1 < len(L) else dur
        t0, t1 = max(0, last, l["start"]-.06), min(dur, l["end"]+min(.30, max(0, nxt-l["end"])*.6)); last = l["end"]
        c = a[int(t0*sr):int(t1*sr)].copy(); n = min(len(c)//4, int(.012*sr))
        if n:
            import numpy as np
            r = np.linspace(0, 1, n, dtype="float32"); r = r if c.ndim == 1 else r[:, None]; c[:n] *= r; c[-n:] *= r[::-1]
        f = work/f"{i:03}-{s['id']}.wav"; sf.write(str(f), c, sr, subtype="PCM_24")
        out[s["id"]] = TTSResult(f, round(t1-t0, 3), [Word(k, round(max(0, w["start"]-t0), 3), round(max(0, w["end"]-t0), 3)) for k, w in zip(want, ws)], True, True, [], "file", d.get("voice", "?"), None, "engine")
    if err: raise SystemExit("Giọng chưa khớp kịch bản:\n  "+"\n  ".join(err[:20]))
    return out
