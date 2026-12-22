"""Compact listening cues for selected takes, timed against the assembled WAV."""
from __future__ import annotations

from .qa import GOOD_SCORE, TIMBRE_WARN

TEMPO_WARN = 1.12
_SUGGESTIONS = {
    "WORD_MISMATCH": "Đối chiếu từ được đánh dấu với kịch bản.",
    "ENGLISH_SUSPECT": "Nghe lại cụm tiếng Anh và âm cuối trước khi quyết định.",
    "TIMBRE_DRIFT": "So màu giọng với mẫu gốc và câu bên cạnh.",
    "AUDIO_FLAG": "Nghe lại tiếng rè, ngắt quãng hoặc tốc độ bất thường.",
    "ASR_UNRELIABLE": "Nghe trực tiếp vì bản chép tự động chưa đủ tin cậy.",
    "TEMPO_HIGH": "Nghe dấu hỏi, ngã và âm cuối trên bản đã ghép.",
}


def build_review(manifest: dict) -> dict:
    chunks = manifest["chunks"]
    spans = {s["chunk_index"]: s for s in manifest["chunk_spans"]}
    summary = manifest.get("qa_summary", {})
    flagged = set(summary.get("needs_review_chunks", []))
    items = []
    for chunk in chunks:
        i = chunk["index"]
        span, take = spans[i], chunk["selected"]
        details = {}

        def note(code, message):
            details.setdefault(code, []).append(message)

        for pair in take.get("mismatches", []):
            note("WORD_MISMATCH", f"{pair['expected'] or '∅'} → {pair['heard'] or '∅'}")
        for en in take.get("english_spans", []):
            if en["verdict"] == "suspect":
                note("ENGLISH_SUSPECT", f"Máy nghi ngờ {en['text']} → {en['heard']}")
            elif en["verdict"] == "unmeasured":
                note("ASR_UNRELIABLE", f"Chưa đo được “{en['text']}”")
        similarity = take.get("timbre_similarity")
        if similarity is not None and similarity < summary.get("timbre_warn_below", TIMBRE_WARN):
            note("TIMBRE_DRIFT", f"Độ tương đồng giọng {similarity:.2f}")
        for flag in take.get("audio_flags", []):
            note("AUDIO_FLAG", flag.get("detail") or flag["code"])
        if take.get("asr_unreliable"):
            note("ASR_UNRELIABLE", "Bản chép có thể thêm lời ngoài kịch bản")
        if not details and take.get("total_score", 100) < GOOD_SCORE:
            note("AUDIO_FLAG", " · ".join(take.get("qa_notes", [])) or "Điểm âm học thấp")
        tempo = span.get("tempo_applied", 1.)
        if tempo > TEMPO_WARN:
            note("TEMPO_HIGH", f"Tốc độ {tempo:g}×")
        if not details and i in flagged:
            # Previously pinned takes may have only a review bit and no transcript.
            note("ASR_UNRELIABLE", "Thiếu thông tin chấm chi tiết của bản đọc")
        if details:
            items.append({
                "chunk": i + 1, "scene_id": chunk.get("scene_id"),
                "time": [span["start_sec"], span["end_sec"]], "text": chunk["raw_text"],
                "heard": take.get("asr_text", ""), "problems": list(details),
                "detail": " · ".join(dict.fromkeys(msg for group in details.values() for msg in group)),
                "suggestion": " ".join(_SUGGESTIONS[code] for code in details),
                "other_takes": chunk.get("other_takes", 0), "audio": take["file"],
            })
    return {"version": 1, "ok": not items, "checked": len(chunks), "to_review": items}
