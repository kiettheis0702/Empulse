"""Long-Video-to-Shorts Discovery, Context Review & Isolated Vertical Clip Pipeline (`edit_studio.shorts`).

Implements the end-to-end MVP workflow from `docs/CODEX-TASK-long-video-to-shorts.md`:
1. Ingest a local MP4 (or user-requested `fetch` slice) + index transcript ONCE (`.words.json`, local Whisper GPU,
   or `.srt` fallback with explicit `estimated_from_srt` precision; supports `sub --script` spelling alignment).
2. Segment transcript into Vietnamese sentence units (punctuation + pause gaps) and propose 3–5 diverse,
   self-contained 30–60s candidates (or fewer when fewer worthy segments exist), with topic-query re-ranking,
   dangling-opener expansion, condition-clause preservation, board/visual warnings, and Jaccard deduplication.
3. Inspect surrounding transcript context (`context_before` / `context_after`), adjust in/out timestamps,
   check multi-point 9:16 subject framing (`auto_focus`, `manual_focus`, `keep_board_blur`, `split_board`,
   plus optional mid-clip angle split), and approve/reject/add clips.
4. Build per-clip `EditProject` with provenance (`shorts_origin`), exact millisecond caption remapping
   (`clip_t = source_t - clip_start` even below 0.35s), version-locked isolated rendering (`MP4` + `.srt` +
   `.safezone.jpg` + `.review.html`), per-clip error retry, and editable NLE export (`capcut` / `fcpxml` / `xml`).
"""
from __future__ import annotations

import copy
import hashlib
import json
import os
import re
import shutil
import subprocess
import threading
import time
import unicodedata
from pathlib import Path
from typing import Any

from media_common.video import STRIPPED_API_ENV_KEYS as _STRIPPED_API_ENV_KEYS

from . import exporters, fetcher, renderer, subtitles_asr, timeline
from .catalog import ROOT, AssetCatalog
from .timeline import (
    ASPECT_SIZES,
    BrollOverlay,
    CaptionCue,
    ClipSegment,
    EditProject,
    WordSpan,
    choreograph_sfx,
    detect_subject_focus_x,
    ffmpeg_bin,
    ffprobe_bin,
    load_captions_from_file,
    parse_srt_to_captions,
    probe_media,
)

SHORTS_SCHEMA_VERSION = 1

ROLE_LABELS_VI: dict[str, str] = {
    "misconception": "Lỗi hay gặp / Hiểu lầm",
    "example_qa": "Ví dụ Câu hỏi – Đáp án",
    "board_walkthrough": "Giải thích Bảng / Đồ thị",
    "tip_rule": "Mẹo / Quy tắc cốt lõi",
    "story_takeaway": "Tình huống & Kết luận",
    "manual": "Đoạn chọn thủ công",
}

FRAMING_MODES = ("auto_focus", "manual_focus", "keep_board_blur", "split_board")

_CLEAN_TOK_RE = re.compile(r"[^\wÀ-ỹ0-9]+", re.UNICODE)
_SENT_END_RE = re.compile(r"[.!?…]+[\"'”’)]*$")
_CLAUSE_END_RE = re.compile(r"[,;:]+$")

_HOOK_QUESTION_RE = re.compile(
    r"(\?|\b(?:vì sao|tại sao|làm sao|như thế nào|khi nào|bao nhiêu|bằng mấy|cách nào|điều gì xảy ra|bạn có biết|đố các em|đố bạn|câu hỏi)\b)",
    re.IGNORECASE,
)
_MISCONCEPTION_RE = re.compile(
    r"\b(sai lầm|nhầm lẫn|hay nhầm|dễ nhầm|lỗi thường gặp|lỗi kinh điển|nhiều bạn tưởng|nhiều em tưởng|đừng nhầm|cẩn thận|ngộ nhận|không phải là|bẫy)\b",
    re.IGNORECASE,
)
_EXAMPLE_RE = re.compile(
    r"\b(ví dụ|bài toán|giả sử|xét trường hợp|thử tính|áp dụng|tình huống cụ thể|cho đồ thị|cho hai xe)\b",
    re.IGNORECASE,
)
_TIP_RULE_RE = re.compile(
    r"\b(mẹo|bí quyết|quy tắc|công thức|nguyên tắc|cách nhớ|chỉ cần nhớ|bước một|ba bước|hai bước|dấu hiệu nhận biết)\b",
    re.IGNORECASE,
)
_PAYOFF_RE = re.compile(
    r"\b(vậy nên|tóm lại|kết luận|đáp án là|đáp số|kết quả là|suy ra|như vậy|do đó|nhớ nhé|nhớ rằng|chốt lại|nghĩa là|tức là|chính là|thì\s+\w+\s+mới)\b",
    re.IGNORECASE,
)
_CONDITION_RE = re.compile(
    r"\b(nếu|chỉ khi|trừ khi|trong trường hợp|với điều kiện|miễn là|nhưng chỉ|lưu ý là|lưu ý rằng)\b",
    re.IGNORECASE,
)
_LEADING_QUALIFIER_RE = re.compile(
    r"^\s*(chỉ khi|trừ khi|nếu không|với điều kiện|trong trường hợp đó|nhưng lưu ý|lưu ý là|tuy nhiên nếu)\b",
    re.IGNORECASE,
)
_DANGLING_OPEN_RE = re.compile(
    r"^\s*(còn\s+(?:cái|trường hợp|phần|câu|ý|hình)|vậy\s+còn|thế\s+còn|cái\s+thứ\s+hai|ý\s+thứ\s+hai|tiếp\s+theo\s+thì|"
    r"ngoài\s+ra\s+thì|như\s+vừa\s+nói|như\s+ở\s+trên|tương\s+tự\s+như\s+vậy|nó\s+sẽ|điều\s+đó\s+có\s+nghĩa)\b",
    re.IGNORECASE,
)
_BOARD_VISUAL_RE = re.compile(
    r"\b(trên bảng|nhìn lên bảng|trên đồ thị|đọc đồ thị|trục tung|trục hoành|gốc tọa độ|hình vẽ|hình bên|"
    r"nhìn vào hình|sơ đồ này|bảng số liệu|đường màu|đường thẳng trên|hình a|hình b|cột bên phải|cột bên trái)\b",
    re.IGNORECASE,
)
_HOUSEKEEPING_RE = re.compile(
    r"\b(chào mừng các em|chào các bạn quay trở lại|điểm danh|nghe rõ thầy nói không|mic có ổn không|"
    r"mở vở ghi bài|giải lao ít phút|hẹn gặp lại ở buổi học sau|nhớ bấm đăng ký kênh)\b",
    re.IGNORECASE,
)
_NUMBER_UNIT_RE = re.compile(r"\b\d+(?:[.,]\d+)?\s*(?:%|km/h|m/s|km|m|giây|phút|giờ|lần|độ|điểm)?\b", re.IGNORECASE)

_STOPWORDS_VI = {
    "va", "la", "cua", "cho", "trong", "khi", "thi", "ma", "de", "voi", "cac", "nhung", "mot",
    "nay", "do", "day", "o", "tai", "tu", "den", "len", "xuong", "ra", "vao", "co", "khong",
    "duoc", "se", "da", "dang", "rat", "nhe", "nha", "thay", "em", "ban", "chung", "ta",
}


def _now_iso() -> str:
    return time.strftime("%Y-%m-%d %H:%M:%S")


def _slugify(text: str, max_len: int = 44) -> str:
    norm = unicodedata.normalize("NFKD", str(text or ""))
    ascii_s = "".join(ch for ch in norm if not unicodedata.combining(ch))
    ascii_s = ascii_s.replace("đ", "d").replace("Đ", "d").lower()
    out = re.sub(r"[^a-z0-9]+", "-", ascii_s).strip("-")
    return (out[:max_len].strip("-")) or "shorts"


def format_tc(sec: float | None) -> str:
    if sec is None or sec < 0:
        return "00:00.0"
    s = float(sec)
    hh = int(s // 3600)
    rem = s - hh * 3600
    mm = int(rem // 60)
    ss = rem - mm * 60
    if hh > 0:
        return f"{hh:02d}:{mm:02d}:{ss:04.1f}"
    return f"{mm:02d}:{ss:04.1f}"


def _offline_env() -> dict[str, str]:
    """Subprocess environment stripped of all paid/external API keys and proxy-locked."""
    env = {k: v for k, v in os.environ.items() if k not in _STRIPPED_API_ENV_KEYS}
    env["PYTHONIOENCODING"] = "utf-8"
    env["HF_HUB_OFFLINE"] = "1"
    env["TRANSFORMERS_OFFLINE"] = "1"
    env["HTTP_PROXY"] = "http://127.0.0.1:9"
    env["HTTPS_PROXY"] = "http://127.0.0.1:9"
    env["NO_PROXY"] = ""
    return env


def _strip_accents(text: str) -> str:
    norm = unicodedata.normalize("NFKD", text.replace("đ", "d").replace("Đ", "D"))
    return "".join(ch for ch in norm if not unicodedata.combining(ch)).lower()


def _content_tokens(text: str) -> list[str]:
    cleaned = _CLEAN_TOK_RE.sub(" ", _strip_accents(text))
    return [t for t in cleaned.split() if len(t) >= 2 and t not in _STOPWORDS_VI]


def _compute_source_fingerprint(path: Path, meta: dict[str, Any] | None = None) -> dict[str, Any]:
    st = path.stat()
    dur = float(meta["duration"]) if meta else 0.0
    w = int(meta["width"]) if meta else 0
    h = int(meta["height"]) if meta else 0
    sig = hashlib.sha1(f"{path.resolve()}|{st.st_size}|{st.st_mtime_ns}|{dur:.3f}".encode("utf-8")).hexdigest()[:16]
    return {
        "sha1_16": sig,
        "size_bytes": st.st_size,
        "mtime_ns": st.st_mtime_ns,
        "duration": round(dur, 4),
        "width": w,
        "height": h,
    }


def validate_source_video(path: Path) -> dict[str, Any]:
    """Validate a local video file offline (`ffprobe` + 1-frame decode) and inspect `.meta.json` provenance."""
    if path is None:
        return {"ok": False, "code": "missing_file", "error": "Chưa chọn đường dẫn video nguồn."}
    p = Path(path)
    if not p.exists() or not p.is_file():
        return {"ok": False, "code": "missing_file", "error": f"Không tìm thấy file video nguồn: {p}"}
    if p.stat().st_size == 0:
        return {"ok": False, "code": "corrupted_media", "error": f"File video rỗng (0 byte): {p.name}"}

    try:
        proc = subprocess.run(
            [ffprobe_bin(), "-v", "error", "-show_streams", "-show_format", "-of", "json", str(p)],
            capture_output=True, text=True, encoding="utf-8", errors="replace", env=_offline_env(),
        )
        if proc.returncode != 0:
            return {"ok": False, "code": "corrupted_media", "error": f"Không đọc được container video ({p.name}): {proc.stderr.strip()[:160]}"}
        info = json.loads(proc.stdout or "{}")
        v = next((s for s in (info.get("streams") or []) if s.get("codec_type") == "video"), None)
        a = next((s for s in (info.get("streams") or []) if s.get("codec_type") == "audio"), None)
        if v is None:
            return {"ok": False, "code": "corrupted_media", "error": f"File không có luồng hình ảnh video hợp lệ: {p.name}"}
        dur = float((info.get("format") or {}).get("duration") or v.get("duration") or 0.0)
        w = int(v.get("width") or 0)
        h = int(v.get("height") or 0)
        if dur <= 0.1 or w < 16 or h < 16:
            return {"ok": False, "code": "corrupted_media", "error": f"Thông số video không hợp lệ ({w}×{h}, {dur:.2f}s)"}
        fps_raw = v.get("avg_frame_rate") or v.get("r_frame_rate") or "30/1"
        num, _, den = str(fps_raw).partition("/")
        fps = min(60.0, max(12.0, round(float(num) / max(1.0, float(den or 1)), 3))) if num else 30.0

        dec = subprocess.run(
            [ffmpeg_bin(), "-hide_banner", "-loglevel", "error", "-i", str(p), "-frames:v", "1", "-f", "null", "-"],
            capture_output=True, text=True, encoding="utf-8", errors="replace", env=_offline_env(),
        )
        if dec.returncode != 0:
            return {"ok": False, "code": "corrupted_media", "error": f"Không giải mã được khung hình video ({p.name})"}
    except Exception as exc:  # noqa: BLE001
        return {"ok": False, "code": "corrupted_media", "error": f"File video bị hỏng ({p.name}): {exc}"}

    meta_sidecar = p.with_suffix(".meta.json")
    fetch_meta: dict[str, Any] = {}
    if meta_sidecar.is_file():
        try:
            fetch_meta = json.loads(meta_sidecar.read_text(encoding="utf-8"))
        except Exception:  # noqa: BLE001
            fetch_meta = {}

    slice_start = float(fetch_meta.get("slice_start") or 0.0) if fetch_meta.get("slice_start") is not None else 0.0
    return {
        "ok": True,
        "path": str(p.resolve()),
        "width": w,
        "height": h,
        "fps": fps,
        "duration": round(dur, 4),
        "has_audio": a is not None,
        "source_url": str(fetch_meta.get("url") or ""),
        "source_title": str(fetch_meta.get("title") or p.stem),
        "episode_duration": fetch_meta.get("source_duration"),
        "timecode_basis": "downloaded_slice" if slice_start > 0 else "full_source",
        "episode_offset_sec": round(slice_start, 3),
    }


# ======================================================================
# Sentence Segmentation & Candidate Discovery
# ======================================================================
def build_transcript_sentences(words: list[WordSpan], source_duration: float = 0.0) -> list[dict[str, Any]]:
    """Group word-level spans into natural Vietnamese sentence units using punctuation and pause gaps."""
    clean = [w for w in words if str(w.text).strip()]
    if not clean:
        return []

    sentences: list[dict[str, Any]] = []
    buf: list[WordSpan] = []

    def flush(next_w_t0: float | None) -> None:
        if not buf:
            return
        idx = len(sentences)
        prev_end = sentences[-1]["t1"] if sentences else 0.0
        t0 = round(max(0.0, buf[0].t0), 3)
        t1 = round(max(t0 + 0.05, buf[-1].t1), 3)
        if source_duration > 0:
            t1 = round(min(source_duration, t1), 3)
        pause_before = round(max(0.0, t0 - prev_end), 3)
        pause_after = round(max(0.0, (next_w_t0 - t1) if next_w_t0 is not None else max(0.0, source_duration - t1)), 3)
        sentences.append({
            "index": idx,
            "t0": t0,
            "t1": t1,
            "duration": round(max(0.05, t1 - t0), 3),
            "text": " ".join(w.text.strip() for w in buf),
            "pause_before": pause_before,
            "pause_after": pause_after,
            "words": [{"text": w.text.strip(), "t0": round(w.t0, 3), "t1": round(w.t1, 3)} for w in buf],
        })
        buf.clear()

    for idx_w, w in enumerate(clean):
        if buf:
            gap = w.t0 - buf[-1].t1
            span_dur = buf[-1].t1 - buf[0].t0
            prev_txt = buf[-1].text.strip()
            hard_punct = bool(_SENT_END_RE.search(prev_txt)) and len(buf) >= 3
            long_pause = gap >= 0.58 and len(buf) >= 4
            clause_overflow = (span_dur >= 12.5 or len(buf) >= 34) and (bool(_CLAUSE_END_RE.search(prev_txt)) or gap >= 0.28)
            hard_overflow = span_dur >= 18.0 or len(buf) >= 48
            if hard_punct or long_pause or clause_overflow or hard_overflow:
                flush(w.t0)
        buf.append(w)

    flush(None)
    return sentences


def _classify_role_and_title(sentences_slice: list[dict[str, Any]], full_text: str) -> tuple[str, str]:
    open_txt = " ".join(s["text"] for s in sentences_slice[:2])
    if _BOARD_VISUAL_RE.search(full_text) and (_EXAMPLE_RE.search(full_text) or _MISCONCEPTION_RE.search(full_text) or "bảng" in full_text.lower() or "đồ thị" in full_text.lower()):
        # Distinguish pure misconception vs explicit board walkthrough
        if re.search(r"\b(nhìn lên bảng|trên bảng|hình a|hình b|cột bên|đối chiếu hai hình)\b", full_text, re.IGNORECASE):
            role = "board_walkthrough"
        elif _MISCONCEPTION_RE.search(open_txt):
            role = "misconception"
        elif _EXAMPLE_RE.search(open_txt):
            role = "example_qa"
        else:
            role = "board_walkthrough"
    elif _MISCONCEPTION_RE.search(open_txt) or _MISCONCEPTION_RE.search(full_text):
        role = "misconception"
    elif _EXAMPLE_RE.search(open_txt) or (_HOOK_QUESTION_RE.search(open_txt) and _NUMBER_UNIT_RE.search(full_text)):
        role = "example_qa"
    elif _TIP_RULE_RE.search(full_text):
        role = "tip_rule"
    else:
        role = "story_takeaway"

    first_clean = sentences_slice[0]["text"].strip().rstrip(".,;:")
    words_f = first_clean.split()
    short_head = " ".join(words_f[:11]) + ("…" if len(words_f) > 11 else "")
    prefix_map = {
        "misconception": "Lỗi hay nhầm",
        "example_qa": "Ví dụ & Giải nhanh",
        "board_walkthrough": "Đọc hình / Bảng",
        "tip_rule": "Quy tắc nhớ nhanh",
        "story_takeaway": "Điểm chốt",
    }
    return role, f"{prefix_map.get(role, 'Đoạn gợi ý')}: {short_head}"


def propose_short_candidates(
    sentences: list[dict[str, Any]],
    *,
    source_duration: float,
    topic_query: str = "",
    min_duration: float = 30.0,
    max_duration: float = 60.0,
    max_candidates: int = 5,
    word_timing_precision: str = "exact_words",
) -> list[dict[str, Any]]:
    """Propose up to `max_candidates` non-redundant, self-contained short segments from `sentences`."""
    if not sentences:
        return []

    n = len(sentences)
    eff_min = max(3.0, min(float(min_duration), max(4.0, source_duration * 0.80)))
    eff_max = max(eff_min + 4.0, float(max_duration))

    q_raw = topic_query.strip()
    q_norm_phrase = _strip_accents(q_raw) if q_raw else ""
    q_tokens = set(_content_tokens(q_raw)) if q_raw else set()

    raw_pool: list[dict[str, Any]] = []

    for i in range(n):
        # Skip pure housekeeping openers
        if _HOUSEKEEPING_RE.search(sentences[i]["text"]):
            continue

        for j in range(i, n):
            s_i = i
            s_j = j
            dur_raw = sentences[s_j]["t1"] - sentences[s_i]["t0"]
            if dur_raw < eff_min:
                continue
            if dur_raw > eff_max:
                break

            # 1. Dangling opener check: pull preceding context sentence if needed & fits within eff_max + 6s
            dangling_fixed = False
            is_open_dep = bool(_DANGLING_OPEN_RE.search(sentences[s_i]["text"]) or _LEADING_QUALIFIER_RE.search(sentences[s_i]["text"]))
            if is_open_dep:
                if s_i > 0 and sentences[s_i]["pause_before"] <= 1.8 and not _HOUSEKEEPING_RE.search(sentences[s_i - 1]["text"]):
                    cand_dur = sentences[s_j]["t1"] - sentences[s_i - 1]["t0"]
                    if cand_dur <= eff_max + 6.0:
                        s_i = s_i - 1
                        dangling_fixed = True

            # 2. Trailing condition/qualifier check: include immediately following `chỉ khi / trừ khi / nếu` sentence
            condition_preserved = False
            cut_before_condition = False
            if s_j + 1 < n and sentences[s_j]["pause_after"] <= 1.1:
                nxt_txt = sentences[s_j + 1]["text"]
                if _LEADING_QUALIFIER_RE.search(nxt_txt):
                    cand_dur2 = sentences[s_j + 1]["t1"] - sentences[s_i]["t0"]
                    if cand_dur2 <= eff_max + 6.5:
                        s_j = s_j + 1
                        condition_preserved = True
                    else:
                        cut_before_condition = True

            sub_sents = sentences[s_i : s_j + 1]
            start_t = round(sub_sents[0]["t0"], 3)
            end_t = round(sub_sents[-1]["t1"], 3)
            dur = round(end_t - start_t, 2)
            if dur < eff_min * 0.85 or dur > eff_max + 7.0:
                continue

            full_txt = " ".join(s["text"] for s in sub_sents)
            if _HOUSEKEEPING_RE.search(full_txt) and len(sub_sents) <= 3:
                continue

            open_txt = " ".join(s["text"] for s in sub_sents[: min(2, len(sub_sents))])
            close_txt = " ".join(s["text"] for s in sub_sents[max(0, len(sub_sents) - 2) :])

            score = 0.0
            reasons_parts: list[str] = []
            warnings: list[str] = []

            # Opening Hook scoring
            still_dangling = bool(_DANGLING_OPEN_RE.search(sub_sents[0]["text"]) or _LEADING_QUALIFIER_RE.search(sub_sents[0]["text"]))
            if still_dangling:
                score -= 28.0
                warnings.append("Câu mở đầu có từ nối/điều kiện thiếu chủ thể độc lập — nên mở rộng lấy câu dẫn phía trước.")
            else:
                score += 10.0

            # Penalize stitching the tail of an earlier section across a big topic-change pause (>= 2.2s)
            if len(sub_sents) >= 2 and sub_sents[0]["pause_after"] >= 2.2:
                if _EXAMPLE_RE.search(sub_sents[1]["text"]) or _MISCONCEPTION_RE.search(sub_sents[1]["text"]) or _HOOK_QUESTION_RE.search(sub_sents[1]["text"]):
                    score -= 22.0

            if _MISCONCEPTION_RE.search(open_txt):
                score += 20.0
                reasons_parts.append("mở ngay bằng lỗi sai/hiểu lầm thực tế")
            elif _HOOK_QUESTION_RE.search(open_txt):
                score += 17.0
                reasons_parts.append("mở bằng câu hỏi rõ chủ đề")
            elif _EXAMPLE_RE.search(open_txt):
                score += 16.0
                reasons_parts.append("vào thẳng bài toán/ví dụ cụ thể")
            elif _TIP_RULE_RE.search(open_txt):
                score += 15.0
                reasons_parts.append("mở bằng quy tắc/mẹo áp dụng ngay")

            if sub_sents[0]["pause_before"] >= 0.65 or s_i == 0:
                score += 5.0

            # Destination / Payoff scoring
            has_payoff = bool(_PAYOFF_RE.search(close_txt))
            if has_payoff:
                score += 20.0
                reasons_parts.append("có câu kết luận/đáp án chốt ý ở cuối đoạn")
            elif _SENT_END_RE.search(sub_sents[-1]["text"]):
                score += 7.0

            if sub_sents[-1]["pause_after"] >= 0.60 or s_j == n - 1:
                score += 4.0

            # Substance: numbers, conditions, examples
            num_hits = len(_NUMBER_UNIT_RE.findall(full_txt))
            if num_hits >= 1:
                score += min(12.0, 4.0 * num_hits)
                reasons_parts.append("kèm số liệu/ví dụ kiểm chứng được")
            if _CONDITION_RE.search(full_txt):
                score += 10.0 + (6.0 if condition_preserved else 0.0)
                reasons_parts.append("giữ đủ mệnh đề điều kiện ('nếu/chỉ khi')")
            if cut_before_condition:
                score -= 18.0
                warnings.append("Ngay sau mốc ra có mệnh đề điều kiện bổ sung — nên nới mốc ra để tránh đổi nghĩa.")
            if dangling_fixed:
                score += 3.0

            # Ideal duration curve (sweet spot 32s - 52s when default 30-60s)
            mid_target = 0.5 * (eff_min + eff_max)
            dist_norm = abs(dur - mid_target) / max(8.0, 0.5 * (eff_max - eff_min))
            score += max(0.0, 10.0 * (1.0 - 0.55 * dist_norm))

            # Penalize housekeeping noise inside middle
            if _HOUSEKEEPING_RE.search(full_txt):
                score -= 18.0

            # Optional Topic Query Re-ranking
            tok_set = set(_content_tokens(full_txt))
            query_matched: list[str] = []
            if q_tokens:
                overlap_q = sorted(q_tokens & tok_set)
                q_ratio = len(overlap_q) / max(1, len(q_tokens))
                norm_full = _strip_accents(full_txt)
                phrase_hit = len(q_norm_phrase) >= 5 and q_norm_phrase in norm_full
                if phrase_hit:
                    score += 42.0
                score += 36.0 * q_ratio
                if q_ratio == 0 and not phrase_hit:
                    score -= 16.0
                else:
                    query_matched = overlap_q[:5]
                    reasons_parts.insert(0, f"khớp chủ đề tìm kiếm ({', '.join(query_matched)})")

            # Visual / Board dependency check
            board_match = _BOARD_VISUAL_RE.search(full_txt)
            rec_framing = "auto_focus"
            if board_match:
                matched_kw = board_match.group(0)
                warnings.append(
                    f"Lời giảng nhắc trực tiếp hình ảnh/bảng ('{matched_kw}') — cần chọn bố cục giữ bảng (`keep_board_blur` hoặc `split_board`) để người xem hiểu đúng."
                )
                rec_framing = "keep_board_blur"
                score += 5.0

            if word_timing_precision == "estimated_from_srt":
                warnings.append("Mốc từng từ đang ước lượng nội suy từ file .srt (không qua Whisper word-level) — nên nghe kiểm đầu/cuối đoạn trước khi xuất.")

            role_tag, sug_title = _classify_role_and_title(sub_sents, full_txt)
            if not reasons_parts:
                reasons_parts.append("đoạn nói liền mạch theo ranh giới câu hoàn chỉnh")
            reason_vi = (
                f"{reasons_parts[0].capitalize()}"
                + (f", {', '.join(reasons_parts[1:])}" if len(reasons_parts) > 1 else "")
                + f" trong {dur:.1f}s (câu #{s_i + 1}–#{s_j + 1})."
            )

            quote_sents = [sub_sents[0]["text"]]
            if len(sub_sents) >= 3:
                quote_sents.append("…")
            if len(sub_sents) >= 2:
                quote_sents.append(sub_sents[-1]["text"])

            raw_pool.append({
                "start": start_t,
                "end": end_t,
                "duration": dur,
                "sentence_start_idx": s_i,
                "sentence_end_idx": s_j,
                "title": sug_title,
                "role_tag": role_tag,
                "role_label_vi": ROLE_LABELS_VI.get(role_tag, "Đoạn gợi ý"),
                "quote": " ".join(quote_sents),
                "full_transcript": full_txt,
                "reason": reason_vi,
                "warnings": warnings,
                "recommended_framing": rec_framing,
                "query_matched_tokens": query_matched,
                "score": round(score, 2),
                "_tok_set": tok_set,
            })

    # Minimum viability filter so weak/filler clips are not padded just to reach 5
    min_viable = 28.0 if not q_tokens else 24.0
    viable = [c for c in raw_pool if c["score"] >= min_viable]
    if not viable and raw_pool:
        # Fallback to best non-dangling window if short clip has neutral wording
        viable = [c for c in sorted(raw_pool, key=lambda x: x["score"], reverse=True)[:2] if c["score"] >= 14.0]

    selected: list[dict[str, Any]] = []
    seen_roles: set[str] = set()
    remaining = list(viable)

    while remaining and len(selected) < max_candidates:
        # Encourage role diversity (+6.5 bonus when role_tag not yet represented)
        remaining.sort(
            key=lambda c: c["score"] + (6.5 if c["role_tag"] not in seen_roles else 0.0),
            reverse=True,
        )
        best = remaining.pop(0)

        # Check temporal overlap & lexical Jaccard duplicate against already selected clips
        is_dup = False
        for prev in selected:
            inter = max(0.0, min(best["end"], prev["end"]) - max(best["start"], prev["start"]))
            min_len = max(1.0, min(best["duration"], prev["duration"]))
            if inter / min_len > 0.22:
                is_dup = True
                break
            u_set = best["_tok_set"] | prev["_tok_set"]
            if u_set:
                jaccard = len(best["_tok_set"] & prev["_tok_set"]) / len(u_set)
                if jaccard >= 0.48:
                    is_dup = True
                    break
        if is_dup:
            continue

        seen_roles.add(best["role_tag"])
        selected.append(best)

    # Order chronologically or by score? Keep rank score order when searching by topic, else score order with clear rank
    out: list[dict[str, Any]] = []
    for idx, item in enumerate(selected, 1):
        item.pop("_tok_set", None)
        item["rank"] = idx
        out.append(item)
    return out


# ======================================================================
# Exact Source -> Clip Caption Mapping & Context Inspection
# ======================================================================
def extract_clip_captions(
    words: list[WordSpan],
    clip_start: float,
    clip_end: float,
    *,
    caption_style: str = "tiktok-pop",
) -> list[CaptionCue]:
    """Map source-timeline words inside `[clip_start, clip_end]` into exact `[0, clip_dur]` `CaptionCue`s.

    Guarantees:
    - Exact `clip_t = source_t - clip_start` even when `clip_start < 0.35s` (bypasses auto-trim heuristic threshold).
    - Splits straddling cues cleanly at `clip_start` and `clip_end` so trimmed-out words never appear in the clip.
    - Enforces strictly monotonic, non-overlapping cue timestamps inside `[0.0, clip_dur]`.
    """
    clip_dur = round(max(0.05, clip_end - clip_start), 4)
    clipped_words: list[WordSpan] = []

    for w in words:
        txt = str(w.text).strip()
        if not txt:
            continue
        w_dur = max(0.02, w.t1 - w.t0)
        ov0 = max(clip_start, w.t0)
        ov1 = min(clip_end, w.t1)
        ov = ov1 - ov0
        mid = 0.5 * (w.t0 + w.t1)
        # Include word iff its midpoint lies in [clip_start, clip_end] OR >= 50% of its spoken duration is inside
        if (clip_start - 0.015 <= mid <= clip_end + 0.015) or (ov >= max(0.03, 0.50 * w_dur)):
            nt0 = round(max(0.0, w.t0 - clip_start), 3)
            nt1 = round(min(clip_dur, max(nt0 + 0.04, w.t1 - clip_start)), 3)
            if nt1 <= clip_dur + 1e-6 and nt1 > nt0 + 0.015:
                clipped_words.append(WordSpan(text=txt, t0=nt0, t1=nt1))

    if not clipped_words:
        return []

    max_ch = 20 if caption_style == "hormozi" else 28
    cues = subtitles_asr.group_words_into_cues(clipped_words, max_chars=max_ch)

    # Clamp strictly to `[0.0, clip_dur]` and enforce monotonic `0 <= t0 < t1 <= next.t0 <= clip_dur`
    valid_cues: list[CaptionCue] = []
    cursor = 0.0
    for idx, c in enumerate(cues):
        t0 = round(max(cursor, min(clip_dur - 0.05, c.t0)), 3)
        nxt_limit = cues[idx + 1].t0 - 0.015 if idx + 1 < len(cues) else clip_dur
        t1 = round(min(clip_dur, max(t0 + 0.05, min(c.t1, max(t0 + 0.05, nxt_limit)))), 3)
        if t1 > t0 + 0.02 and t0 < clip_dur - 0.02:
            clamped_w = [
                WordSpan(
                    text=w.text,
                    t0=round(max(t0, min(t1 - 0.02, w.t0)), 3),
                    t1=round(max(max(t0, min(t1 - 0.02, w.t0)) + 0.02, min(t1, w.t1)), 3),
                )
                for w in c.words
            ]
            valid_cues.append(CaptionCue(t0=t0, t1=t1, words=clamped_w))
            cursor = t1
    return valid_cues


def compute_clip_context(
    sentences: list[dict[str, Any]],
    clip_start: float,
    clip_end: float,
    *,
    context_count: int = 2,
) -> dict[str, Any]:
    """Return surrounding sentences (`before`, `inside`, `after`) and mid-sentence cut warnings."""
    if not sentences:
        return {
            "before": [],
            "inside": [],
            "after": [],
            "boundary_warnings": [],
        }

    before_all: list[dict[str, Any]] = []
    inside: list[dict[str, Any]] = []
    after_all: list[dict[str, Any]] = []
    b_warns: list[str] = []

    for s in sentences:
        if s["t1"] <= clip_start + 0.08:
            before_all.append(s)
        elif s["t0"] >= clip_end - 0.08:
            after_all.append(s)
        else:
            inside.append(s)

    if inside:
        first_s = inside[0]
        if clip_start > first_s["t0"] + 0.35 and clip_start < first_s["t1"] - 0.15:
            b_warns.append(
                f"Mốc vào ({format_tc(clip_start)}) đang cắt giữa câu #{first_s['index'] + 1} — cân nhắc lùi về {format_tc(first_s['t0'])} để không mất chủ ngữ/câu dẫn."
            )
        last_s = inside[-1]
        if clip_end < last_s["t1"] - 0.35 and clip_end > last_s["t0"] + 0.15:
            b_warns.append(
                f"Mốc ra ({format_tc(clip_end)}) đang cắt dở câu #{last_s['index'] + 1} — cân nhắc nới tới {format_tc(last_s['t1'])} để trọn câu."
            )
        if _DANGLING_OPEN_RE.search(first_s["text"]) and clip_start <= first_s["t0"] + 0.4:
            b_warns.append("Câu mở đầu có đại từ/từ nối phụ thuộc câu trước — kiểm tra dòng lời phía trước xem có cần mở rộng mốc vào không.")

    if after_all and (after_all[0]["t0"] - clip_end) <= 0.8 and _LEADING_QUALIFIER_RE.search(after_all[0]["text"]):
        b_warns.append(
            f"Ngay sau mốc ra có mệnh đề điều kiện ('{after_all[0]['text'][:48]}…') — kiểm tra để không làm sai nghĩa bài giảng."
        )

    def _lite(s: dict[str, Any]) -> dict[str, Any]:
        return {
            "index": s["index"],
            "t0": s["t0"],
            "t1": s["t1"],
            "tc": format_tc(s["t0"]),
            "text": s["text"],
        }

    return {
        "before": [_lite(x) for x in before_all[-context_count:]],
        "inside": [_lite(x) for x in inside],
        "after": [_lite(x) for x in after_all[:context_count]],
        "boundary_warnings": b_warns,
    }


def sample_clip_subject_framing(source_path: Path, start: float, end: float) -> dict[str, Any]:
    """Sample `detect_subject_focus_x` across 3 points in `[start, end]` to detect subject movement / camera switch."""
    dur = max(0.4, end - start)
    probes = [round(start + dur * frac, 3) for frac in (0.15, 0.50, 0.85)]
    vals = [detect_subject_focus_x(source_path, t, default=0.5) for t in probes]
    vals_sorted = sorted(vals)
    median_fx = vals_sorted[len(vals_sorted) // 2]
    drift = round(max(vals) - min(vals), 3)
    warning = ""
    if drift >= 0.22:
        warning = (
            f"Vị trí chủ thể/góc máy thay đổi ngang khá lớn trong đoạn (focus_x dao động {min(vals):.2f} → {max(vals):.2f}). "
            "Nên bấm 'Xem nháp khung dọc' để kiểm tra trước/sau chỗ đổi góc hoặc dùng chế độ Giữ bảng / Tách 2 góc."
        )
    return {
        "sample_times": probes,
        "sample_focus_x": vals,
        "recommended_focus_x": round(median_fx, 3),
        "focus_drift": drift,
        "movement_warning": warning,
    }


def render_clip_framing_strip(
    source_path: Path,
    out_jpg: Path,
    *,
    start: float,
    end: float,
    framing_mode: str = "auto_focus",
    focus_x: float = 0.5,
    board_focus_x: float = 0.76,
    board_media_path: Path | None = None,
    angle_split_sec: float | None = None,
    focus_x_after: float | None = None,
) -> Path:
    """Render a fast 3-tile visual preview (`Đầu đoạn`, `Giữa đoạn`, `Cuối đoạn`) showing exact 9:16 crop window."""
    from PIL import Image, ImageDraw, ImageFont

    dur = max(0.3, end - start)
    if angle_split_sec and start + 0.2 < angle_split_sec < end - 0.2:
        sample_ts = [
            ("Trước đổi góc", round(0.5 * (start + angle_split_sec), 2)),
            ("Ngay mốc đổi", round(min(end - 0.05, angle_split_sec + 0.15), 2)),
            ("Sau đổi góc", round(0.5 * (angle_split_sec + end), 2)),
        ]
    else:
        sample_ts = [
            ("Đầu đoạn (15%)", round(start + dur * 0.15, 2)),
            ("Giữa đoạn (50%)", round(start + dur * 0.50, 2)),
            ("Cuối đoạn (85%)", round(start + dur * 0.85, 2)),
        ]

    out_jpg.parent.mkdir(parents=True, exist_ok=True)
    tmp_dir = out_jpg.parent / "_crop_probes"
    tmp_dir.mkdir(parents=True, exist_ok=True)

    tw, th = 270, 480
    font_p = ROOT / "templates" / "_shared" / "fonts" / "BeVietnamPro-Bold.ttf"
    font = ImageFont.truetype(str(font_p), 14) if font_p.is_file() else ImageFont.load_default()

    tiles: list[tuple[str, Image.Image]] = []
    for idx, (lbl, ts) in enumerate(sample_ts):
        raw_png = tmp_dir / f"raw_{idx}.png"
        subprocess.run(
            [ffmpeg_bin(), "-hide_banner", "-loglevel", "error", "-y", "-ss", f"{ts:.3f}", "-i", str(source_path), "-frames:v", "1", str(raw_png)],
            env=_offline_env(), check=False,
        )
        if not raw_png.is_file():
            continue
        src_im = Image.open(raw_png).convert("RGB")
        sw, sh = src_im.size
        eff_fx = focus_x
        if angle_split_sec and focus_x_after is not None and ts >= angle_split_sec:
            eff_fx = focus_x_after
        eff_fx = max(0.0, min(1.0, float(eff_fx)))

        if framing_mode == "keep_board_blur":
            bg = src_im.resize((tw, th), Image.Resampling.BILINEAR)
            from PIL import ImageFilter
            bg = bg.filter(ImageFilter.GaussianBlur(12))
            fg_h = max(40, int(round(tw * sh / max(1, sw))))
            fg = src_im.resize((tw, min(th, fg_h)), Image.Resampling.LANCZOS)
            bg.paste(fg, (0, (th - fg.height) // 2))
            tile = bg
        elif framing_mode == "split_board":
            tile = Image.new("RGB", (tw, th), (12, 16, 24))
            half_h = th // 2
            if board_media_path and board_media_path.is_file() and board_media_path.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp"):
                b_im = Image.open(board_media_path).convert("RGB")
                top_im = b_im.resize((tw, half_h - 2), Image.Resampling.LANCZOS)
            else:
                # Top half: preserve full whiteboard span without clipping right/left board margins
                bfx = max(0.0, min(1.0, float(board_focus_x)))
                crop_w_top = min(sw, max(64, int(round(sw * 0.65))))
                x0_top = int(round((sw - crop_w_top) * min(1.0, max(0.0, (bfx - 0.25) / 0.55))))
                raw_board = src_im.crop((x0_top, 0, x0_top + crop_w_top, sh))
                scale_f = min(tw / max(1, raw_board.width), (half_h - 2) / max(1, raw_board.height))
                rw = max(16, int(round(raw_board.width * scale_f)))
                rh = max(16, int(round(raw_board.height * scale_f)))
                top_im = Image.new("RGB", (tw, half_h - 2), (22, 27, 36))
                top_im.paste(raw_board.resize((rw, rh), Image.Resampling.LANCZOS), ((tw - rw) // 2, (half_h - 2 - rh) // 2))
            # Bottom half: speaker region (`eff_fx`)
            crop_w_bot = min(sw, int(round(sh * (tw / max(1, half_h)))))
            x0_bot = int(round((sw - crop_w_bot) * eff_fx))
            bot_im = src_im.crop((x0_bot, 0, x0_bot + crop_w_bot, sh)).resize((tw, half_h - 2), Image.Resampling.LANCZOS)
            tile.paste(top_im, (0, 0))
            tile.paste(bot_im, (0, half_h + 2))
        else:
            # Standard 9:16 cover crop at `eff_fx`
            target_ar = tw / float(th)
            if sw / float(max(1, sh)) > target_ar:
                cw = max(16, int(round(sh * target_ar)))
                x0 = int(round((sw - cw) * eff_fx))
                cropped = src_im.crop((x0, 0, x0 + cw, sh))
            else:
                ch = max(16, int(round(sw / target_ar)))
                y0 = (sh - ch) // 2
                cropped = src_im.crop((0, y0, sw, y0 + ch))
            tile = cropped.resize((tw, th), Image.Resampling.LANCZOS)

        tiles.append((f"{lbl} ({format_tc(ts)} · fx={eff_fx:.2f})", tile))

    shutil.rmtree(tmp_dir, ignore_errors=True)
    if not tiles:
        raise RuntimeError("Không trích xuất được khung hình xem nháp crop từ video nguồn.")

    sheet = Image.new("RGB", (tw * len(tiles), th + 32), (18, 22, 29))
    dr = ImageDraw.Draw(sheet)
    for i, (caption, im) in enumerate(tiles):
        x = i * tw
        sheet.paste(im, (x, 32))
        dr.text((x + 8, 8), caption, font=font, fill=(244, 242, 236))
    sheet.save(out_jpg, quality=88)
    return out_jpg


# ======================================================================
# Session & Clip Coordinator (`ShortsManager`)
# ======================================================================
class ShortsManager:
    """Thread-safe coordinator for Long-Video-to-Shorts sessions, transcript cache, clip review, and isolated renders."""

    def __init__(self, *, work_root: Path | None = None, output_root: Path | None = None,
                 auto_style: bool = True) -> None:
        self.auto_style = auto_style
        self.work_root = (work_root or (ROOT / "work")).resolve()
        self.output_root = (output_root or (ROOT / "output")).resolve()
        self.sessions_root = self.work_root / "shorts"
        self._global_lock = threading.Lock()
        self._locks: dict[str, threading.RLock] = {}

    def _lock_for(self, slug: str) -> threading.RLock:
        with self._global_lock:
            if slug not in self._locks:
                self._locks[slug] = threading.RLock()
            return self._locks[slug]

    def session_dir(self, slug: str) -> Path:
        clean = _slugify(slug, max_len=64)
        p = (self.sessions_root / clean).resolve()
        p.relative_to(self.sessions_root.resolve())
        return p

    def _session_json_path(self, slug: str) -> Path:
        return self.session_dir(slug) / "session.json"

    def _transcript_json_path(self, slug: str) -> Path:
        return self.session_dir(slug) / "transcript_index.json"

    def _rel_or_abs(self, path: Path) -> str:
        ws_base = self.work_root.parent.resolve()
        try:
            return path.resolve().relative_to(ws_base).as_posix()
        except ValueError:
            return str(path.resolve()).replace("\\", "/")

    def _resolve_local_input(self, raw_path: str | Path | None) -> Path | None:
        if not raw_path:
            return None
        s = str(raw_path).strip()
        if not s or s.startswith(("http://", "https://")):
            return None
        p = Path(s)
        if p.is_absolute():
            return p.resolve()
        if ".." in p.parts:
            return None
        ws_base = self.work_root.parent.resolve()
        for base in (ws_base, ROOT.resolve()):
            cand = (base / p).resolve()
            if cand.is_relative_to(base) and cand.exists():
                return cand
        return (ws_base / p).resolve()

    def _write_json_atomic(self, path: Path, obj: Any) -> None:
        path.parent.mkdir(parents=True, exist_ok=True)
        tmp = path.with_suffix(".json.tmp")
        tmp.write_text(json.dumps(obj, ensure_ascii=False, indent=2), encoding="utf-8")
        tmp.replace(path)

    def _read_session_raw(self, slug: str) -> dict[str, Any]:
        sp = self._session_json_path(slug)
        if not sp.is_file():
            raise FileNotFoundError(f"Không tìm thấy phiên Shorts '{slug}'")
        return json.loads(sp.read_text(encoding="utf-8"))

    def _read_transcript_raw(self, slug: str) -> dict[str, Any]:
        tp = self._transcript_json_path(slug)
        if not tp.is_file():
            return {"words": [], "sentences": [], "index_key": "", "method": "none", "word_timing_precision": "none"}
        return json.loads(tp.read_text(encoding="utf-8"))

    def list_sessions(self) -> list[dict[str, Any]]:
        if not self.sessions_root.is_dir():
            return []
        items: list[dict[str, Any]] = []
        for d in sorted(self.sessions_root.iterdir()):
            sjson = d / "session.json"
            if not d.is_dir() or not sjson.is_file():
                continue
            try:
                s = json.loads(sjson.read_text(encoding="utf-8"))
                clips = s.get("clips") or []
                items.append({
                    "slug": s["slug"],
                    "title": s.get("title") or s["slug"],
                    "source_duration": s.get("source_duration", 0.0),
                    "transcript_method": s.get("transcript_method", "none"),
                    "sentence_count": s.get("sentence_count", 0),
                    "clip_count": len(clips),
                    "approved_count": sum(1 for c in clips if c.get("review_status") == "approved"),
                    "rendered_count": sum(1 for c in clips if c.get("latest_ready_revision_id")),
                    "updated_at": s.get("updated_at") or s.get("created_at") or "",
                    "mtime": round(sjson.stat().st_mtime, 1),
                })
            except Exception:  # noqa: BLE001
                continue
        items.sort(key=lambda x: (-x["mtime"], x["slug"]))
        return items

    # ------------------------------------------------------------------
    # Step 1: Source Ingest + Single-Pass Transcript Indexing
    # ------------------------------------------------------------------
    def ingest_source(
        self,
        *,
        video_path: str | Path | None = None,
        url: str | None = None,
        fetch_start: float | None = None,
        fetch_duration: float | None = None,
        srt_path: str | Path | None = None,
        words_json_path: str | Path | None = None,
        script_text: str | None = None,
        language: str = "vi",
        topic_query: str = "",
        min_duration: float = 30.0,
        max_duration: float = 60.0,
        max_candidates: int = 5,
        profile: str = "empire-edu",
        session_slug: str | None = None,
        force_reindex: bool = False,
        progress=None,
    ) -> dict[str, Any]:
        """Ingest a long video, index its transcript ONCE (reusing cache when unchanged), and generate initial candidates."""
        if url and str(url).strip():
            url_clean = str(url).strip()
            url_hash = hashlib.sha1(f"{url_clean}|{fetch_start}|{fetch_duration}".encode("utf-8")).hexdigest()[:8]
            dl_dest = self.work_root / "fetched" / f"shorts-src-{url_hash}.mp4"
            src_p, _ = fetcher.fetch_video(url_clean, dl_dest, start=fetch_start, duration=fetch_duration)
        else:
            src_p = self._resolve_local_input(video_path)
            if src_p is None:
                raise ValueError("Đường dẫn video nguồn không hợp lệ hoặc vượt ra ngoài thư mục cho phép.")

        vchk = validate_source_video(src_p)
        if not vchk.get("ok"):
            raise ValueError(str(vchk.get("error") or "Video nguồn không hợp lệ."))

        src_abs = Path(vchk["path"])
        src_fp = _compute_source_fingerprint(src_abs, vchk)
        src_hash6 = hashlib.sha1(str(src_abs).lower().encode("utf-8")).hexdigest()[:6]
        slug = _slugify(session_slug or f"{src_abs.stem}-{src_hash6}", max_len=60)

        with self._lock_for(slug):
            sdir = self.session_dir(slug)
            sdir.mkdir(parents=True, exist_ok=True)
            existing_sess = self._read_session_raw(slug) if self._session_json_path(slug).is_file() else None
            existing_tr = self._read_transcript_raw(slug)

            # Resolve optional sidecar / SRT inputs
            res_words_json = self._resolve_local_input(words_json_path) if words_json_path else None
            res_srt = self._resolve_local_input(srt_path) if srt_path else None
            if res_words_json is None and src_abs.with_suffix(".words.json").is_file():
                res_words_json = src_abs.with_suffix(".words.json")
            if res_srt is None and src_abs.with_suffix(".srt").is_file():
                res_srt = src_abs.with_suffix(".srt")

            srt_sig = ""
            if res_words_json and res_words_json.is_file():
                srt_sig = f"wj:{res_words_json.resolve()}:{res_words_json.stat().st_size}:{res_words_json.stat().st_mtime_ns}"
            elif res_srt and res_srt.is_file():
                srt_sig = f"srt:{res_srt.resolve()}:{res_srt.stat().st_size}:{res_srt.stat().st_mtime_ns}"

            script_clean = (script_text or "").strip()
            script_sig = hashlib.sha1(script_clean.encode("utf-8")).hexdigest()[:12] if script_clean else ""
            index_key = hashlib.sha1(f"{src_fp['sha1_16']}|{language}|{srt_sig}|{script_sig}".encode("utf-8")).hexdigest()[:16]

            diagnostics: list[dict[str, str]] = []
            reuse_cached_index = (
                not force_reindex
                and existing_tr.get("index_key") == index_key
                and bool(existing_tr.get("sentences"))
            )

            if reuse_cached_index:
                words_objs = [WordSpan(text=w["text"], t0=float(w["t0"]), t1=float(w["t1"])) for w in existing_tr.get("words", [])]
                sentences = existing_tr["sentences"]
                tr_method = existing_tr.get("method", "cached")
                tr_precision = existing_tr.get("word_timing_precision", "exact_words")
                diagnostics.extend(existing_tr.get("diagnostics") or [])
            else:
                words_objs, tr_method, tr_precision, diagnostics = self._extract_source_words(
                    src_abs=src_abs,
                    has_audio=bool(vchk["has_audio"]),
                    duration=float(vchk["duration"]),
                    res_words_json=res_words_json,
                    res_srt=res_srt,
                    script_clean=script_clean,
                    progress=progress,
                    language=language,
                )
                sentences = build_transcript_sentences(words_objs, float(vchk["duration"]))
                tr_payload = {
                    "index_key": index_key,
                    "indexed_at": _now_iso(),
                    "method": tr_method,
                    "word_timing_precision": tr_precision,
                    "diagnostics": diagnostics,
                    "words": [{"text": w.text, "t0": round(w.t0, 3), "t1": round(w.t1, 3)} for w in words_objs],
                    "sentences": sentences,
                }
                self._write_json_atomic(self._transcript_json_path(slug), tr_payload)

            candidates = propose_short_candidates(
                sentences,
                source_duration=float(vchk["duration"]),
                topic_query=topic_query,
                min_duration=min_duration,
                max_duration=max_duration,
                max_candidates=max_candidates,
                word_timing_precision=tr_precision,
            )

            # Preserve already-approved or rendered clips if re-ingesting/searching on an existing session
            preserved_clips: list[dict[str, Any]] = []
            if existing_sess:
                for old_c in existing_sess.get("clips") or []:
                    if old_c.get("review_status") == "approved" or old_c.get("latest_ready_revision_id") or old_c.get("origin") == "manual":
                        preserved_clips.append(old_c)

            next_num = 1 + max(
                (int(str(c.get("clip_id", "0")).split("-")[-1]) for c in preserved_clips if str(c.get("clip_id", "")).startswith("clip-")),
                default=0,
            )
            new_clips = list(preserved_clips)
            for cand in candidates:
                # Skip if substantially overlapping an already-preserved clip
                if any(
                    max(0.0, min(cand["end"], pc["end"]) - max(cand["start"], pc["start"]))
                    / max(1.0, min(cand["duration"], pc["end"] - pc["start"]))
                    > 0.35
                    for pc in preserved_clips
                ):
                    continue
                cid = f"clip-{next_num:02d}"
                next_num += 1
                new_clips.append(self._suggestion(cid, cand, profile, sentences))

            session = {
                "schema_version": SHORTS_SCHEMA_VERSION,
                "slug": slug,
                "title": str(vchk.get("source_title") or src_abs.stem),
                "source_path": str(src_abs),
                "source_rel": self._rel_or_abs(src_abs),
                "source_url": vchk.get("source_url") or "",
                "source_width": vchk["width"],
                "source_height": vchk["height"],
                "source_fps": vchk["fps"],
                "source_duration": vchk["duration"],
                "source_has_audio": vchk["has_audio"],
                "timecode_basis": vchk["timecode_basis"],
                "episode_offset_sec": vchk["episode_offset_sec"],
                "episode_duration": vchk.get("episode_duration"),
                "source_fingerprint": src_fp,
                "transcript_index_key": index_key,
                "transcript_reused_from_cache": reuse_cached_index,
                "transcript_method": tr_method,
                "word_timing_precision": tr_precision,
                "sentence_count": len(sentences),
                "word_count": len(words_objs),
                "search_config": {
                    "topic_query": topic_query,
                    "min_duration": min_duration,
                    "max_duration": max_duration,
                    "max_candidates": max_candidates,
                    "default_profile": profile,
                },
                "clips": new_clips,
                "created_at": existing_sess.get("created_at") if existing_sess else _now_iso(),
                "updated_at": _now_iso(),
            }
            self._write_json_atomic(self._session_json_path(slug), session)
            return self.get_session(slug)

    def _extract_source_words(
        self,
        *,
        src_abs: Path,
        has_audio: bool,
        duration: float,
        res_words_json: Path | None,
        res_srt: Path | None,
        script_clean: str,
        language: str,
        progress=None,
    ) -> tuple[list[WordSpan], str, str, list[dict[str, str]]]:
        diags: list[dict[str, str]] = []
        words: list[WordSpan] = []
        method = "none"
        precision = "none"

        if res_words_json and res_words_json.is_file():
            raw = json.loads(res_words_json.read_text(encoding="utf-8"))
            if isinstance(raw, dict) and isinstance(raw.get("words"), list):
                words = subtitles_asr.clean_asr_words(
                    [WordSpan(text=str(w["text"]), t0=float(w["t0"]), t1=float(w["t1"])) for w in raw["words"] if str(w.get("text", "")).strip()]
                )
            elif isinstance(raw, list):
                flat: list[WordSpan] = []
                for cue in raw:
                    for w in cue.get("words") or []:
                        if str(w.get("text", "")).strip():
                            flat.append(WordSpan(text=str(w["text"]), t0=float(w["t0"]), t1=float(w["t1"])))
                words = subtitles_asr.clean_asr_words(flat)
            if words:
                method = "words_json"
                precision = "exact_words"
            else:
                diags.append({"level": "warn", "code": "empty_words_json", "message": f"File {res_words_json.name} không chứa mốc từ hợp lệ."})

        if not words and res_srt and res_srt.is_file():
            srt_sidecar = res_srt.with_suffix(".words.json")
            srt_txt = res_srt.read_text(encoding="utf-8", errors="replace").strip()
            if not srt_txt:
                diags.append({
                    "level": "warn",
                    "code": "empty_srt",
                    "message": f"File phụ đề '{res_srt.name}' trống (0 câu thoại) — bạn có thể nạp file .srt khác hoặc nhập mốc cắt thủ công.",
                })
            else:
                cues = load_captions_from_file(res_srt)
                flat_s = [w for c in cues for w in c.words if str(w.text).strip()]
                if flat_s:
                    words = flat_s
                    has_exact_sidecar = srt_sidecar.is_file()
                    method = "words_json" if has_exact_sidecar else "imported_srt"
                    precision = "exact_words" if has_exact_sidecar else "estimated_from_srt"
                    if not has_exact_sidecar:
                        diags.append({
                            "level": "info",
                            "code": "estimated_srt_words",
                            "message": f"Đang dùng phụ đề nhập sẵn '{res_srt.name}' (mốc từng từ được ước lượng nội suy từ mốc câu).",
                        })
                else:
                    diags.append({
                        "level": "warn",
                        "code": "empty_srt",
                        "message": f"File phụ đề '{res_srt.name}' không có mốc thời gian SRT hợp lệ — chuyển sang chế độ cắt mốc thủ công.",
                    })

        if not words:
            if not has_audio:
                diags.append({
                    "level": "warn",
                    "code": "no_audio_stream",
                    "message": "Video nguồn không có luồng âm thanh (no audio stream) — không thể tự bóc lời thoại, bạn vẫn có thể nhập mốc cắt thủ công.",
                })
                return [], "manual_no_audio", "none", diags

            if not subtitles_asr.have_local_whisper():
                diags.append({
                    "level": "warn",
                    "code": "missing_local_asr",
                    "message": "Máy chưa có runtime/model Whisper GPU cục bộ và chưa truyền kèm file .srt — hãy tải kèm file .srt hoặc chọn mốc cắt thủ công.",
                })
                return [], "manual_missing_asr", "none", diags

            words = subtitles_asr.transcribe_media_words(src_abs, language=language, force=False, env=_offline_env(),
                                                          progress=progress)
            method = "whisper_local"
            precision = "exact_words"
            if not words:
                diags.append({
                    "level": "warn",
                    "code": "no_speech_detected",
                    "message": "Không phát hiện lời thoại rõ trong video nguồn — hãy kiểm tra âm lượng hoặc thêm đoạn cắt thủ công.",
                })

        if words and script_clean:
            words = subtitles_asr.align_script_to_asr_words(script_clean, words, duration)
            method = f"{method}+script"

        return words, method, precision, diags

    @staticmethod
    def _sentence_title(first: str) -> str:
        title = " ".join(first.split())
        if len(title) > 60:
            title = title[:61].rsplit(" ", 1)[0][:60]
        return title.rstrip(" .…,:;")

    def _suggestion(self, cid, cand, profile, sentences):
        record = self._candidate_to_clip_record(cid, cand, profile=profile)
        if not self.auto_style:
            record["title"] = self._sentence_title(sentences[cand["sentence_start_idx"]]["text"])
        return record

    def _candidate_to_clip_record(self, clip_id: str, cand: dict[str, Any], *, profile: str = "empire-edu") -> dict[str, Any]:
        cat = AssetCatalog(ROOT)
        prof = cat.get_profile(profile)
        return {
            "clip_id": clip_id,
            "origin": "auto_suggested",
            "title": cand["title"],
            "role_tag": cand["role_tag"],
            "role_label_vi": cand["role_label_vi"],
            "start": round(float(cand["start"]), 3),
            "end": round(float(cand["end"]), 3),
            "quote": cand.get("quote") or "",
            "reason": cand.get("reason") or "",
            "warnings": list(cand.get("warnings") or []),
            "score": cand.get("score", 0.0),
            "review_status": "suggested",  # suggested | approved | rejected
            "framing_mode": cand.get("recommended_framing") or "auto_focus",
            "focus_x": 0.5,
            "board_focus_x": 0.76,
            "board_media_path": "",
            "zoom": 1.0,
            "angle_split_sec": None,
            "focus_x_after": None,
            "profile": profile,
            "caption_style": str(prof.get("caption_style") or "empire-clean"),
            "lut": str(prof.get("lut") or "clean-crisp-edu") if self.auto_style else "none",
            "hook_behind_text": "",
            "spec_version": 1,
            "revisions": [],
            "latest_ready_revision_id": None,
            "last_error": None,
        }

    # ------------------------------------------------------------------
    # Step 2: Re-Query Candidates & Spelling Alignment (`sub --script`) Without Re-Running ASR
    # ------------------------------------------------------------------
    def requery_candidates(
        self,
        slug: str,
        *,
        topic_query: str = "",
        min_duration: float = 30.0,
        max_duration: float = 60.0,
        max_candidates: int = 5,
        preserve_edits: bool = False,
    ) -> dict[str, Any]:
        """Re-rank & propose new candidates instantaneously from cached `transcript_index.json` (0 ASR runs!)."""
        clean = _slugify(slug, max_len=64)
        with self._lock_for(clean):
            session = self._read_session_raw(clean)
            tr = self._read_transcript_raw(clean)
            sentences = tr.get("sentences") or []
            session["search_config"] = {
                **session.get("search_config", {}),
                "topic_query": topic_query,
                "min_duration": min_duration,
                "max_duration": max_duration,
                "max_candidates": max_candidates,
            }
            profile = str((session.get("search_config") or {}).get("default_profile") or "empire-edu")
            cands = propose_short_candidates(
                sentences,
                source_duration=float(session["source_duration"]),
                topic_query=topic_query,
                min_duration=min_duration,
                max_duration=max_duration,
                max_candidates=max_candidates,
                word_timing_precision=str(session.get("word_timing_precision") or "exact_words"),
            )

            # Keep approved, rendered, or manual clips; replace unreviewed `suggested` clips with fresh search hits
            kept = [
                c for c in (session.get("clips") or [])
                if (preserve_edits and c.get("web_edited"))
                or c.get("review_status") in ("approved",) or c.get("latest_ready_revision_id") or c.get("origin") == "manual"
            ]
            next_num = 1 + max(
                (int(str(c.get("clip_id", "0")).split("-")[-1]) for c in kept if str(c.get("clip_id", "")).startswith("clip-")),
                default=0,
            )
            for cand in cands:
                if any(
                    max(0.0, min(cand["end"], kc["end"]) - max(cand["start"], kc["start"]))
                    / max(1.0, min(cand["duration"], kc["end"] - kc["start"]))
                    > 0.35
                    for kc in kept
                ):
                    continue
                cid = f"clip-{next_num:02d}"
                next_num += 1
                kept.append(self._suggestion(cid, cand, profile, sentences))

            session["clips"] = kept
            session["transcript_reused_from_cache"] = True
            session["updated_at"] = _now_iso()
            self._write_json_atomic(self._session_json_path(clean), session)
            return self.get_session(clean)

    def apply_script_correction(self, slug: str, script_text: str, *, clip_id: str | None = None) -> dict[str, Any]:
        """Align corrected spelling/loanwords (`sub --script` style) onto cached word timestamps without re-running Whisper."""
        txt = str(script_text or "").strip()
        if not txt:
            raise ValueError("Nội dung văn bản soát lỗi không được để trống.")
        clean = _slugify(slug, max_len=64)
        with self._lock_for(clean):
            session = self._read_session_raw(clean)
            tr = self._read_transcript_raw(clean)
            words = [WordSpan(text=w["text"], t0=float(w["t0"]), t1=float(w["t1"])) for w in (tr.get("words") or [])]

            if clip_id:
                clip = next((c for c in (session.get("clips") or []) if c["clip_id"] == clip_id), None)
                if not clip:
                    raise KeyError(f"Không tìm thấy clip '{clip_id}'")
                c_start, c_end = float(clip["start"]), float(clip["end"])
                before_w = [w for w in words if 0.5 * (w.t0 + w.t1) < c_start]
                inside_w = [w for w in words if c_start <= 0.5 * (w.t0 + w.t1) <= c_end]
                after_w = [w for w in words if 0.5 * (w.t0 + w.t1) > c_end]
                # Shift inside_w to [0..dur], align, then shift back to source timeline!
                local_in = [WordSpan(text=w.text, t0=max(0.0, w.t0 - c_start), t1=max(0.04, w.t1 - c_start)) for w in inside_w]
                aligned_local = subtitles_asr.align_script_to_asr_words(txt, local_in, max(0.2, c_end - c_start))
                aligned_src = [WordSpan(text=w.text, t0=round(w.t0 + c_start, 3), t1=round(min(c_end, w.t1 + c_start), 3)) for w in aligned_local]
                new_words = before_w + aligned_src + after_w
                clip["spec_version"] = int(clip.get("spec_version") or 1) + 1
            else:
                new_words = subtitles_asr.align_script_to_asr_words(txt, words, float(session["source_duration"]))
                for c in session.get("clips") or []:
                    c["spec_version"] = int(c.get("spec_version") or 1) + 1

            sentences = build_transcript_sentences(new_words, float(session["source_duration"]))
            tr["words"] = [{"text": w.text, "t0": round(w.t0, 3), "t1": round(w.t1, 3)} for w in new_words]
            tr["sentences"] = sentences
            tr["method"] = "script_aligned"
            self._write_json_atomic(self._transcript_json_path(clean), tr)

            session["transcript_method"] = "script_aligned"
            session["sentence_count"] = len(sentences)
            session["word_count"] = len(new_words)
            session["updated_at"] = _now_iso()
            self._write_json_atomic(self._session_json_path(clean), session)
            return self.get_session(clean)

    def export_transcript_for_external_ai(self, slug: str, topic_hint: str = "") -> str:
        """Export timestamped sentence transcript so an external AI agent can propose verified cut ranges."""
        clean = _slugify(slug, max_len=64)
        with self._lock_for(clean):
            session = self._read_session_raw(clean)
            tr = self._read_transcript_raw(clean)
            sents = tr.get("sentences") or []
            lines = [
                f"# TRANSCRIPT CÓ TIMECODE — {session.get('title')} (Thời lượng: {session.get('source_duration')}s)",
                f"# Hệ quy chiếu timecode: {session.get('timecode_basis')} (offset tập gốc: +{session.get('episode_offset_sec', 0)}s)",
                f"# Chủ đề ưu tiên: {topic_hint or (session.get('search_config') or {}).get('topic_query') or 'Chọn 3–5 đoạn 30–60s trọn ý độc lập'}",
                "# Hãy trả về JSON mảng: [{\"title\":\"...\",\"role_tag\":\"misconception|example_qa|board_walkthrough|tip_rule\",\"start\":12.4,\"end\":54.2,\"reason\":\"...\"}]",
                "",
            ]
            for s in sents:
                lines.append(f"[{format_tc(s['t0'])} -> {format_tc(s['t1'])}] ({s['t0']:.2f}s..{s['t1']:.2f}s) #{s['index'] + 1}: {s['text']}")
            return "\n".join(lines)

    def import_external_candidates(self, slug: str, raw_json_text: str) -> dict[str, Any]:
        """Validate & import external AI or editor candidate ranges `[start, end]` against real source bounds & transcript."""
        data = json.loads(raw_json_text)
        items = data.get("candidates") if isinstance(data, dict) else data
        if not isinstance(items, list) or not items:
            raise ValueError("JSON nhập vào phải là mảng các đoạn đề xuất `[{\"title\":..., \"start\":..., \"end\":...}]`.")

        clean = _slugify(slug, max_len=64)
        with self._lock_for(clean):
            session = self._read_session_raw(clean)
            tr = self._read_transcript_raw(clean)
            sents = tr.get("sentences") or []
            dur = float(session["source_duration"])
            profile = str((session.get("search_config") or {}).get("default_profile") or "empire-edu")
            clips = session.setdefault("clips", [])
            next_num = 1 + max(
                (int(str(c.get("clip_id", "0")).split("-")[-1]) for c in clips if str(c.get("clip_id", "")).startswith("clip-")),
                default=0,
            )

            added = 0
            for raw_c in items:
                if not isinstance(raw_c, dict) or raw_c.get("start") is None or raw_c.get("end") is None:
                    continue
                st = max(0.0, min(dur - 0.5, float(raw_c["start"])))
                en = max(st + 1.0, min(dur, float(raw_c["end"])))
                ctx = compute_clip_context(sents, st, en)
                quote = " ".join(x["text"] for x in ctx["inside"][:2]) if ctx["inside"] else ""
                role_tag = str(raw_c.get("role_tag") or "story_takeaway")
                cid = f"clip-{next_num:02d}"
                next_num += 1
                cand = {
                    "title": str(raw_c.get("title") or f"Đoạn nhập #{added + 1}"),
                    "role_tag": role_tag,
                    "role_label_vi": ROLE_LABELS_VI.get(role_tag, "Đoạn nhập ngoài"),
                    "start": st,
                    "end": en,
                    "quote": quote,
                    "reason": str(raw_c.get("reason") or f"Nhập từ gợi ý kiểm chứng ({en - st:.1f}s)."),
                    "warnings": [],
                    "recommended_framing": "keep_board_blur" if _BOARD_VISUAL_RE.search(quote) else "auto_focus",
                    "score": 80.0,
                }
                rec = self._candidate_to_clip_record(cid, cand, profile=profile)
                rec["origin"] = "imported_ai"
                clips.append(rec)
                added += 1

            if added == 0:
                raise ValueError("Không có đoạn nào hợp lệ trong JSON vừa dán.")
            session["updated_at"] = _now_iso()
            self._write_json_atomic(self._session_json_path(clean), session)
            return self.get_session(clean)

    # ------------------------------------------------------------------
    # Step 3: Manual Clip Creation, Trim / Crop Editing & Framing Strip
    # ------------------------------------------------------------------
    def add_manual_clip(
        self,
        slug: str,
        *,
        start: float,
        end: float,
        title: str = "",
        framing_mode: str = "auto_focus",
        profile: str | None = None,
    ) -> dict[str, Any]:
        clean = _slugify(slug, max_len=64)
        with self._lock_for(clean):
            session = self._read_session_raw(clean)
            tr = self._read_transcript_raw(clean)
            dur = float(session["source_duration"])
            st = round(max(0.0, min(dur - 0.5, float(start))), 3)
            en = round(max(st + 1.0, min(dur, float(end))), 3)
            clips = session.setdefault("clips", [])
            next_num = 1 + max(
                (int(str(c.get("clip_id", "0")).split("-")[-1]) for c in clips if str(c.get("clip_id", "")).startswith("clip-")),
                default=0,
            )
            cid = f"clip-{next_num:02d}"
            inside = compute_clip_context(tr.get("sentences") or [], st, en)["inside"]
            quote = " ".join(x["text"] for x in inside[:2])
            title = title.strip()
            if self.auto_style:
                title = title or f"Đoạn cắt thủ công #{next_num} ({format_tc(st)}–{format_tc(en)})"
                if not inside:
                    quote = "(Đoạn cắt theo mốc thủ công)"
            elif not title and inside:
                title = self._sentence_title(inside[0]["text"])
            if not title:
                used = {c["title"].strip() for c in clips}
                number = 1
                while f"Đoạn {number}" in used:
                    number += 1
                title = f"Đoạn {number}"
            eff_prof = profile or str((session.get("search_config") or {}).get("default_profile") or "empire-edu")
            cand = {
                "title": title,
                "role_tag": "manual",
                "role_label_vi": ROLE_LABELS_VI["manual"],
                "start": st,
                "end": en,
                "quote": quote,
                "reason": f"Người dựng chọn mốc trực tiếp {format_tc(st)} – {format_tc(en)} ({en - st:.1f}s).",
                "warnings": [],
                "recommended_framing": framing_mode if framing_mode in FRAMING_MODES else "auto_focus",
                "score": 100.0,
            }
            rec = self._candidate_to_clip_record(cid, cand, profile=eff_prof)
            rec["origin"] = "manual"
            rec["review_status"] = "approved"
            clips.append(rec)
            session["updated_at"] = _now_iso()
            self._write_json_atomic(self._session_json_path(clean), session)
            return self.get_session(clean)

    def update_clip(self, slug: str, clip_id: str, patch: dict[str, Any]) -> dict[str, Any]:
        """Update clip boundaries, review status (`suggested|approved|rejected`), or 9:16 framing; increments `spec_version` on renderable edits."""
        clean = _slugify(slug, max_len=64)
        with self._lock_for(clean):
            session = self._read_session_raw(clean)
            clip = next((c for c in (session.get("clips") or []) if c["clip_id"] == clip_id), None)
            if not clip:
                raise KeyError(f"Không tìm thấy clip '{clip_id}'")

            dur = float(session["source_duration"])
            render_keys = (
                "start", "end", "framing_mode", "focus_x", "board_focus_x", "board_media_path",
                "zoom", "angle_split_sec", "focus_x_after", "profile", "caption_style", "lut", "hook_behind_text",
            )
            before_render_sig = json.dumps({k: clip.get(k) for k in render_keys}, sort_keys=True)

            if "title" in patch and str(patch["title"]).strip():
                clip["title"] = str(patch["title"]).strip()
            if "review_status" in patch and patch["review_status"] in ("suggested", "approved", "rejected"):
                clip["review_status"] = patch["review_status"]
            if "start" in patch and patch["start"] is not None:
                clip["start"] = round(max(0.0, min(dur - 0.5, float(patch["start"]))), 3)
            if "end" in patch and patch["end"] is not None:
                clip["end"] = round(max(float(clip["start"]) + 0.8, min(dur, float(patch["end"]))), 3)
            if float(clip["end"]) <= float(clip["start"]) + 0.5:
                clip["end"] = round(min(dur, float(clip["start"]) + 1.0), 3)

            if "framing_mode" in patch and patch["framing_mode"] in FRAMING_MODES:
                clip["framing_mode"] = patch["framing_mode"]
            if "focus_x" in patch and patch["focus_x"] is not None:
                clip["focus_x"] = round(max(0.0, min(1.0, float(patch["focus_x"]))), 3)
            if "board_focus_x" in patch and patch["board_focus_x"] is not None:
                clip["board_focus_x"] = round(max(0.0, min(1.0, float(patch["board_focus_x"]))), 3)
            if "board_media_path" in patch:
                clip["board_media_path"] = str(patch["board_media_path"] or "").strip()
            if "zoom" in patch and patch["zoom"] is not None:
                clip["zoom"] = round(max(1.0, min(1.6, float(patch["zoom"]))), 3)
            if "angle_split_sec" in patch:
                val = patch["angle_split_sec"]
                clip["angle_split_sec"] = round(float(val), 3) if (val is not None and str(val).strip() != "") else None
            if "focus_x_after" in patch:
                val2 = patch["focus_x_after"]
                clip["focus_x_after"] = round(max(0.0, min(1.0, float(val2))), 3) if (val2 is not None and str(val2).strip() != "") else None
            if "profile" in patch and str(patch["profile"]).strip():
                clip["profile"] = str(patch["profile"]).strip()
            if "caption_style" in patch and str(patch["caption_style"]).strip():
                clip["caption_style"] = str(patch["caption_style"]).strip()
            if "lut" in patch and str(patch["lut"]).strip():
                clip["lut"] = str(patch["lut"]).strip()
            if "hook_behind_text" in patch:
                clip["hook_behind_text"] = str(patch["hook_behind_text"] or "").strip()

            after_render_sig = json.dumps({k: clip.get(k) for k in render_keys}, sort_keys=True)
            if after_render_sig != before_render_sig:
                clip["spec_version"] = int(clip.get("spec_version") or 1) + 1
                tr = self._read_transcript_raw(clean)
                sents = tr.get("sentences") or []
                if sents and ("start" in patch or "end" in patch):
                    ctx = compute_clip_context(sents, float(clip["start"]), float(clip["end"]))
                    if ctx["inside"]:
                        ins = ctx["inside"]
                        q_parts = [ins[0]["text"]]
                        if len(ins) >= 3:
                            q_parts.append("…")
                        if len(ins) >= 2:
                            q_parts.append(ins[-1]["text"])
                        clip["quote"] = " ".join(q_parts)

            session["updated_at"] = _now_iso()
            self._write_json_atomic(self._session_json_path(clean), session)
            return self.get_session(clean)

    def preview_clip_framing(self, slug: str, clip_id: str) -> dict[str, Any]:
        """Sample multi-point subject `focus_x` and render a 3-frame 9:16 crop preview strip before full rendering."""
        clean = _slugify(slug, max_len=64)
        with self._lock_for(clean):
            session = self._read_session_raw(clean)
            clip = next((c for c in (session.get("clips") or []) if c["clip_id"] == clip_id), None)
            if not clip:
                raise KeyError(f"Không tìm thấy clip '{clip_id}'")
            src_p = Path(session["source_path"])
            if not src_p.is_file():
                raise FileNotFoundError(f"Không tìm thấy video nguồn: {src_p}")

            st, en = float(clip["start"]), float(clip["end"])
            sampled = sample_clip_subject_framing(src_p, st, en)
            eff_fx = sampled["recommended_focus_x"] if clip["framing_mode"] == "auto_focus" else float(clip.get("focus_x", 0.5))
            if clip["framing_mode"] == "auto_focus":
                clip["focus_x"] = eff_fx

            board_raw = str(clip.get("board_media_path") or "").strip()
            resolved_board = self._resolve_local_input(board_raw) if board_raw else None
            strip_jpg = self.session_dir(clean) / "clips" / clip_id / f"framing-v{clip.get('spec_version', 1)}.jpg"
            render_clip_framing_strip(
                src_p,
                strip_jpg,
                start=st,
                end=en,
                framing_mode=str(clip.get("framing_mode") or "auto_focus"),
                focus_x=eff_fx,
                board_focus_x=float(clip.get("board_focus_x", 0.76)),
                board_media_path=resolved_board,
                angle_split_sec=clip.get("angle_split_sec"),
                focus_x_after=clip.get("focus_x_after"),
            )
            clip["framing_preview_rel"] = self._rel_or_abs(strip_jpg)
            clip["framing_probe"] = sampled
            self._write_json_atomic(self._session_json_path(clean), session)
            return self.get_session(clean)

    # ------------------------------------------------------------------
    # Step 4: EditProject Builder, Version-Locked Render & NLE Export
    # ------------------------------------------------------------------
    def _build_edit_project_from_snapshot(
        self,
        session: dict[str, Any],
        snap: dict[str, Any],
        words: list[WordSpan],
        rev_dir: Path,
        *,
        catalog: AssetCatalog | None = None,
    ) -> tuple[EditProject, dict[str, Any]]:
        cat = catalog or AssetCatalog(ROOT)
        src_p = Path(session["source_path"]).resolve()
        if not src_p.is_file():
            raise FileNotFoundError(f"Không tìm thấy video nguồn: {src_p}")

        profile = str(snap.get("profile") or "empire-edu")
        prof = cat.get_profile(profile)
        st = round(float(snap["start"]), 4)
        en = round(float(snap["end"]), 4)
        clip_dur = round(max(0.2, en - st), 4)
        framing_mode = str(snap.get("framing_mode") or "auto_focus")
        zoom = float(snap.get("zoom") or 1.0)

        is_landscape = int(session.get("source_width", 1920)) > int(session.get("source_height", 1080)) * 1.05
        if framing_mode == "auto_focus" and is_landscape:
            sampled = sample_clip_subject_framing(src_p, st, en)
            fx_main = sampled["recommended_focus_x"]
        else:
            fx_main = float(snap.get("focus_x") if snap.get("focus_x") is not None else 0.5)

        reframe = "blur" if framing_mode == "keep_board_blur" else "cover"
        tw, th = ASPECT_SIZES["9:16"]

        # Optional 2-segment split when speaker/camera switches angle mid-clip (`angle_split_sec`)
        split_sec = snap.get("angle_split_sec")
        fx_after = snap.get("focus_x_after")
        segments: list[ClipSegment] = []
        if (
            split_sec is not None
            and fx_after is not None
            and st + 0.4 <= float(split_sec) <= en - 0.4
            and reframe == "cover"
        ):
            sp_t = round(float(split_sec), 4)
            segments.append(ClipSegment(
                index=1, start=st, end=sp_t, zoom=zoom, motion="static",
                transition="cut", transition_duration=0.0, focus_x=fx_main, role="hook",
                note="Trước đổi góc",
            ))
            segments.append(ClipSegment(
                index=2, start=sp_t, end=en, zoom=zoom, motion="static",
                transition="cut", transition_duration=0.0, focus_x=float(fx_after), role="reveal",
                note="Sau đổi góc",
            ))
        else:
            segments.append(ClipSegment(
                index=1, start=st, end=en, zoom=zoom, motion="static",
                transition="cut", transition_duration=0.0, focus_x=fx_main, role="hook",
                note=f"{snap['clip_id']} ({format_tc(st)}-{format_tc(en)})",
            ))

        brolls: list[BrollOverlay] = []
        if framing_mode == "split_board":
            # Use user-supplied board image/clip if provided; otherwise auto-crop the whiteboard side of the 16:9 lecture!
            board_media_raw = str(snap.get("board_media_path") or "").strip()
            resolved_board = self._resolve_local_input(board_media_raw) if board_media_raw else None
            if resolved_board and resolved_board.is_file():
                brolls.append(BrollOverlay(
                    index=1,
                    timeline_start=0.0,
                    duration=clip_dur,
                    path=str(resolved_board),
                    mode="split_top",
                    in_point=0.0,
                    label="Bảng / Sơ đồ đính kèm",
                ))
            else:
                board_mp4 = rev_dir / "board_top_source.mp4"
                rev_dir.mkdir(parents=True, exist_ok=True)
                bfx = max(0.0, min(1.0, float(snap.get("board_focus_x", 0.76))))
                bfx_norm = min(1.0, max(0.0, (bfx - 0.25) / 0.55))
                sh_top = th // 2
                vf_board = (
                    f"fps={min(30.0, float(session.get('source_fps', 30.0))):.3f},"
                    f"crop=iw*0.65:ih:(iw*0.35)*{bfx_norm:.3f}:0,"
                    f"scale={tw}:{sh_top}:force_original_aspect_ratio=decrease,"
                    f"pad={tw}:{sh_top}:(ow-iw)/2:(oh-ih)/2:color=0x161B24,setsar=1,format=yuv420p"
                )
                subprocess.run([
                    ffmpeg_bin(), "-hide_banner", "-loglevel", "error", "-y",
                    "-ss", f"{st:.4f}", "-t", f"{clip_dur:.4f}", "-i", str(src_p),
                    "-vf", vf_board, "-c:v", "libx264", "-preset", "ultrafast", "-crf", "20", "-an",
                    str(board_mp4),
                ], env=_offline_env(), check=True)
                brolls.append(BrollOverlay(
                    index=1,
                    timeline_start=0.0,
                    duration=clip_dur,
                    path=str(board_mp4),
                    mode="split_top",
                    in_point=0.0,
                    label="Vùng bảng trích từ video nguồn",
                ))

        caption_style = str(snap.get("caption_style") or prof.get("caption_style") or "empire-clean")
        clip_captions = extract_clip_captions(words, st, en, caption_style=caption_style)

        proj = EditProject(
            title=str(snap.get("title") or snap["clip_id"]),
            source=str(src_p),
            profile=profile,
            aspect="9:16",
            reframe=reframe,
            width=tw,
            height=th,
            fps=float(session.get("source_fps") or 30.0),
            has_audio=bool(session.get("source_has_audio", True)),
            original_duration=float(session.get("source_duration") or clip_dur),
            lut=str(snap.get("lut") or prof.get("lut") or "clean-crisp-edu"),
            vignette=self.auto_style and bool(prof.get("vignette", False)),
            film_grain=float(prof.get("film_grain", 0.0)) if self.auto_style else 0.0,
            progress_bar=self.auto_style,
            hook_behind_text=str(snap.get("hook_behind_text") or "") if self.auto_style else "",
            caption_style=caption_style,
            target_lufs=float(prof.get("target_lufs", -15.0)),
            segments=segments,
            brolls=brolls,
            captions=clip_captions,
        )
        if self.auto_style:
            proj.sfx_cues = choreograph_sfx(proj, catalog=cat)

        ep_offset = float(session.get("episode_offset_sec") or 0.0)
        provenance = {
            "session_slug": session["slug"],
            "clip_id": snap["clip_id"],
            "revision_id": snap["revision_id"],
            "spec_version": snap["spec_version"],
            "source_path": str(src_p),
            "source_url": session.get("source_url") or "",
            "source_start": st,
            "source_end": en,
            "timecode_basis": session.get("timecode_basis") or "full_source",
            "episode_start": round(st + ep_offset, 3),
            "episode_end": round(en + ep_offset, 3),
            "framing_mode": framing_mode,
        }
        return proj, provenance

    def allocate_clip_render(self, slug: str, clip_id: str, *, preview: bool = False) -> tuple[str, dict[str, Any]]:
        """Freeze the current clip spec into an isolated `rN` render revision before launching async FFmpeg work."""
        clean = _slugify(slug, max_len=64)
        with self._lock_for(clean):
            session = self._read_session_raw(clean)
            clip = next((c for c in (session.get("clips") or []) if c["clip_id"] == clip_id), None)
            if not clip:
                raise KeyError(f"Không tìm thấy clip '{clip_id}'")
            revs = clip.setdefault("revisions", [])
            rev_num = len(revs) + 1
            rev_id = f"r{rev_num}"
            snap = {
                "clip_id": clip["clip_id"],
                "revision_id": rev_id,
                "spec_version": int(clip.get("spec_version") or 1),
                "title": clip.get("title") or clip_id,
                "start": float(clip["start"]),
                "end": float(clip["end"]),
                "framing_mode": clip.get("framing_mode") or "auto_focus",
                "focus_x": clip.get("focus_x", 0.5),
                "board_focus_x": clip.get("board_focus_x", 0.76),
                "board_media_path": clip.get("board_media_path") or "",
                "zoom": float(clip.get("zoom") or 1.0),
                "angle_split_sec": clip.get("angle_split_sec"),
                "focus_x_after": clip.get("focus_x_after"),
                "profile": clip.get("profile") or "empire-edu",
                "caption_style": clip.get("caption_style") or "empire-clean",
                "lut": clip.get("lut") or "clean-crisp-edu",
                "hook_behind_text": clip.get("hook_behind_text") or "",
                "preview": bool(preview),
            }
            rev_rec = {
                "revision_id": rev_id,
                "revision_number": rev_num,
                "spec_version": snap["spec_version"],
                "preview": bool(preview),
                "status": "rendering",
                "created_at": _now_iso(),
                "finished_at": None,
                "error": None,
                "spec_snapshot": snap,
                "edit_project_rel": None,
                "mp4_rel": None,
                "srt_rel": None,
                "safezone_rel": None,
                "review_html_rel": None,
                "duration_sec": round(snap["end"] - snap["start"], 3),
                "caption_count": 0,
                "exports": {},
            }
            revs.append(rev_rec)
            clip["last_error"] = None
            if clip.get("review_status") == "suggested":
                clip["review_status"] = "approved"
            session["updated_at"] = _now_iso()
            self._write_json_atomic(self._session_json_path(clean), session)
            return rev_id, copy.deepcopy(rev_rec)

    def execute_clip_render(self, slug: str, clip_id: str, revision_id: str, *, log=print) -> dict[str, Any]:
        """Execute an allocated clip render completely offline, isolated from mid-render edits or sibling clip failures."""
        clean = _slugify(slug, max_len=64)
        with self._lock_for(clean):
            session_snap = copy.deepcopy(self._read_session_raw(clean))
            tr = self._read_transcript_raw(clean)
            words = [WordSpan(text=w["text"], t0=float(w["t0"]), t1=float(w["t1"])) for w in (tr.get("words") or [])]
            clip_in = next((c for c in (session_snap.get("clips") or []) if c["clip_id"] == clip_id), None)
            if not clip_in:
                raise KeyError(f"Không tìm thấy clip '{clip_id}'")
            rev_in = next((r for r in (clip_in.get("revisions") or []) if r["revision_id"] == revision_id), None)
            if not rev_in:
                raise KeyError(f"Không tìm thấy revision '{revision_id}' của '{clip_id}'")
            snap = copy.deepcopy(rev_in["spec_snapshot"])

        rev_dir = self.session_dir(clean) / "clips" / clip_id / revision_id
        rev_dir.mkdir(parents=True, exist_ok=True)
        # Artifact naming keyed by `(session_slug, clip_id, revision_id)` -> two clips with identical titles NEVER collide!
        stem = f"{clean}-{clip_id}-{revision_id}{'.preview' if snap.get('preview') else ''}"
        out_mp4 = rev_dir / f"{stem}.mp4"
        out_srt = rev_dir / f"{stem}.srt"
        proj_json = rev_dir / "edit-project.json"

        try:
            cat = AssetCatalog(ROOT)
            proj, provenance = self._build_edit_project_from_snapshot(session_snap, snap, words, rev_dir, catalog=cat)
            pdict = proj.to_dict()
            pdict["shorts_origin"] = provenance
            self._write_json_atomic(proj_json, pdict)

            # Write clip-time `.srt` ONCE (already mapped to `[0 .. clip_dur]`)
            subtitles_asr.write_srt_from_cues(proj.captions, out_srt)

            mp4_done, qa_jpg = renderer.render_project(
                proj,
                out_mp4,
                rev_dir / "render_work",
                preview=bool(snap.get("preview")),
                qa_sheet=True,
                catalog=cat,
                log=log,
            )
            review_html = mp4_done.with_suffix(".review.html")
            actual_dur = round(renderer.probe_duration(mp4_done), 3)

            with self._lock_for(clean):
                session = self._read_session_raw(clean)
                clip = next((c for c in (session.get("clips") or []) if c["clip_id"] == clip_id), None)
                if clip:
                    rev = next((r for r in (clip.get("revisions") or []) if r["revision_id"] == revision_id), None)
                    if rev:
                        rev["status"] = "ready"
                        rev["finished_at"] = _now_iso()
                        rev["error"] = None
                        rev["edit_project_rel"] = self._rel_or_abs(proj_json)
                        rev["mp4_rel"] = self._rel_or_abs(mp4_done)
                        rev["srt_rel"] = self._rel_or_abs(out_srt)
                        rev["safezone_rel"] = self._rel_or_abs(qa_jpg) if (qa_jpg and qa_jpg.is_file()) else None
                        rev["review_html_rel"] = self._rel_or_abs(review_html) if review_html.is_file() else None
                        rev["duration_sec"] = actual_dur
                        rev["caption_count"] = len(proj.captions)

                    ready_revs = [r for r in (clip.get("revisions") or []) if r.get("status") == "ready"]
                    if ready_revs:
                        highest = max(ready_revs, key=lambda r: int(r.get("revision_number") or 0))
                        clip["latest_ready_revision_id"] = highest["revision_id"]
                session["updated_at"] = _now_iso()
                self._write_json_atomic(self._session_json_path(clean), session)
            return self.get_session(clean)
        except Exception as exc:  # noqa: BLE001
            with self._lock_for(clean):
                session = self._read_session_raw(clean)
                clip = next((c for c in (session.get("clips") or []) if c["clip_id"] == clip_id), None)
                if clip:
                    rev = next((r for r in (clip.get("revisions") or []) if r["revision_id"] == revision_id), None)
                    if rev:
                        rev["status"] = "failed"
                        rev["finished_at"] = _now_iso()
                        rev["error"] = str(exc)
                    clip["last_error"] = str(exc)
                session["updated_at"] = _now_iso()
                self._write_json_atomic(self._session_json_path(clean), session)
            raise

    def render_clip_sync(self, slug: str, clip_id: str, *, preview: bool = False, log=print) -> dict[str, Any]:
        rev_id, _ = self.allocate_clip_render(slug, clip_id, preview=preview)
        return self.execute_clip_render(slug, clip_id, rev_id, log=log)

    def export_clip_timeline(
        self,
        slug: str,
        clip_id: str,
        *,
        fmt: str = "fcpxml",
        revision_id: str | None = None,
        install_capcut: bool = False,
    ) -> dict[str, Any]:
        """Export an editable NLE timeline (`capcut`, `fcpxml`, or `xml`) from the clip's exact `edit-project.json`."""
        if fmt not in ("capcut", "fcpxml", "xml"):
            raise ValueError(f"Định dạng timeline không hỗ trợ: {fmt}")
        clean = _slugify(slug, max_len=64)
        with self._lock_for(clean):
            session = self._read_session_raw(clean)
            tr = self._read_transcript_raw(clean)
            words = [WordSpan(text=w["text"], t0=float(w["t0"]), t1=float(w["t1"])) for w in (tr.get("words") or [])]
            clip = next((c for c in (session.get("clips") or []) if c["clip_id"] == clip_id), None)
            if not clip:
                raise KeyError(f"Không tìm thấy clip '{clip_id}'")

            target_rev_id = revision_id or clip.get("latest_ready_revision_id")
            rev = next((r for r in (clip.get("revisions") or []) if r["revision_id"] == target_rev_id), None) if target_rev_id else None

            cat = AssetCatalog(ROOT)
            if rev and rev.get("edit_project_rel"):
                pjson = self._resolve_local_input(rev["edit_project_rel"])
                if pjson and pjson.is_file():
                    proj = EditProject.from_dict(json.loads(pjson.read_text(encoding="utf-8")))
                    exp_dir = pjson.parent / "exports"
                else:
                    raise FileNotFoundError("Không tìm thấy edit-project.json của bản đã render.")
            else:
                # Allow exporting timeline directly from approved clip even before MP4 render!
                exp_dir = self.session_dir(clean) / "clips" / clip_id / f"spec-v{clip.get('spec_version', 1)}" / "exports"
                snap = {
                    "clip_id": clip["clip_id"],
                    "revision_id": f"spec-v{clip.get('spec_version', 1)}",
                    "spec_version": int(clip.get("spec_version") or 1),
                    "title": clip.get("title") or clip_id,
                    "start": float(clip["start"]),
                    "end": float(clip["end"]),
                    "framing_mode": clip.get("framing_mode") or "auto_focus",
                    "focus_x": clip.get("focus_x", 0.5),
                    "board_focus_x": clip.get("board_focus_x", 0.76),
                    "board_media_path": clip.get("board_media_path") or "",
                    "zoom": float(clip.get("zoom") or 1.0),
                    "angle_split_sec": clip.get("angle_split_sec"),
                    "focus_x_after": clip.get("focus_x_after"),
                    "profile": clip.get("profile") or "empire-edu",
                    "caption_style": clip.get("caption_style") or "empire-clean",
                    "lut": clip.get("lut") or "clean-crisp-edu",
                    "hook_behind_text": clip.get("hook_behind_text") or "",
                }
                proj, prov = self._build_edit_project_from_snapshot(session, snap, words, exp_dir.parent, catalog=cat)
                pdict = proj.to_dict()
                pdict["shorts_origin"] = prov
                self._write_json_atomic(exp_dir.parent / "edit-project.json", pdict)

            exp_dir.mkdir(parents=True, exist_ok=True)
            export_stem = f"{clean}-{clip_id}"
            if fmt == "capcut":
                dest = exporters.export_capcut_draft(
                    proj,
                    exp_dir / f"{export_stem}-capcut",
                    draft_name=f"short-{export_stem}",
                    install_to_capcut=install_capcut,
                    catalog=cat,
                )
            elif fmt == "fcpxml":
                dest = exporters.export_fcpxml(proj, exp_dir / f"{export_stem}.fcpxml", catalog=cat)
            else:
                dest = exporters.export_premiere_xml(proj, exp_dir / f"{export_stem}.xml", catalog=cat)

            dest_rel = self._rel_or_abs(dest)
            if rev is not None:
                rev.setdefault("exports", {})[fmt] = dest_rel
            clip.setdefault("exports", {})[fmt] = dest_rel
            session["updated_at"] = _now_iso()
            self._write_json_atomic(self._session_json_path(clean), session)
            return {
                "ok": True,
                "format": fmt,
                "path": str(dest),
                "path_rel": dest_rel,
                "session": self.get_session(clean),
            }

    # ------------------------------------------------------------------
    # Enriched Session View & Live Source Integrity Diagnostics
    # ------------------------------------------------------------------
    def get_session(self, slug: str) -> dict[str, Any]:
        clean = _slugify(slug, max_len=64)
        with self._lock_for(clean):
            session = copy.deepcopy(self._read_session_raw(clean))
            tr = self._read_transcript_raw(clean)
            sentences = tr.get("sentences") or []

            src_p = Path(session["source_path"])
            live_warnings: list[dict[str, str]] = list(tr.get("diagnostics") or [])
            source_changed = False
            source_exists = src_p.is_file()

            if not source_exists:
                live_warnings.insert(0, {
                    "level": "err",
                    "code": "source_missing",
                    "message": f"Không tìm thấy file video nguồn tại {src_p} — hãy kiểm tra lại đường dẫn file.",
                })
            else:
                st = src_p.stat()
                orig_fp = session.get("source_fingerprint") or {}
                if orig_fp and (
                    st.st_size != orig_fp.get("size_bytes")
                    or st.st_mtime_ns != orig_fp.get("mtime_ns")
                ):
                    source_changed = True
                    live_warnings.insert(0, {
                        "level": "warn",
                        "code": "source_changed",
                        "message": "File video nguồn đã bị thay đổi trên ổ đĩa sau thời điểm phân tích transcript — hãy bấm 'Quét lại nguồn' để cập nhật mốc chính xác.",
                    })

            if session.get("timecode_basis") == "downloaded_slice":
                off = float(session.get("episode_offset_sec") or 0.0)
                live_warnings.append({
                    "level": "info",
                    "code": "slice_timecode_basis",
                    "message": f"Timecode đang tính trên file đoạn tải về (00:00.0 tương ứng +{format_tc(off)} trên tập gốc).",
                })

            ep_offset = float(session.get("episode_offset_sec") or 0.0)
            for clip in session.get("clips") or []:
                c_st, c_en = float(clip["start"]), float(clip["end"])
                clip["duration"] = round(c_en - c_st, 2)
                clip["start_tc"] = format_tc(c_st)
                clip["end_tc"] = format_tc(c_en)
                clip["episode_start_tc"] = format_tc(c_st + ep_offset) if ep_offset > 0 else None
                clip["episode_end_tc"] = format_tc(c_en + ep_offset) if ep_offset > 0 else None
                clip["context"] = compute_clip_context(sentences, c_st, c_en)

                latest_rev_id = clip.get("latest_ready_revision_id")
                latest_rev = next(
                    (r for r in (clip.get("revisions") or []) if r["revision_id"] == latest_rev_id),
                    None,
                ) if latest_rev_id else None

                for r in clip.get("revisions") or []:
                    mp4_f = self._resolve_local_input(r.get("mp4_rel")) if r.get("mp4_rel") else None
                    r["artifact_exists"] = bool(mp4_f and mp4_f.is_file())
                    r.pop("spec_snapshot", None)

                clip["has_unrendered_spec_edits"] = bool(
                    latest_rev is not None
                    and int(latest_rev.get("spec_version") or 0) != int(clip.get("spec_version") or 1)
                )

            session["source_exists"] = source_exists
            session["source_changed_since_index"] = source_changed
            session["diagnostics"] = live_warnings
            session["sentences"] = [
                {"index": s["index"], "t0": s["t0"], "t1": s["t1"], "tc": format_tc(s["t0"]), "text": s["text"]}
                for s in sentences
            ]
            return session
