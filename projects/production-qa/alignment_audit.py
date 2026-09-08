r"""Reproducible offline timing audit against existing Edge word-boundary caches.

Run from the repository root:
  .venv\Scripts\python -X utf8 projects/production-qa/alignment_audit.py

No API calls, transcription, installs, or writes to the provider cache. The exact
historical 49-clip manifest was not found, so the report pins every current input.
"""
from __future__ import annotations

import hashlib
import inspect
import json
import math
import re
import statistics
import sys
from datetime import datetime, timezone
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

from vidgen import tts  # noqa: E402
from vidgen.timing import Word, fallback_words  # noqa: E402


def percentile(values, q):
    ordered = sorted(values)
    if not ordered:
        return None
    position = (len(ordered) - 1) * q
    left = math.floor(position)
    right = min(left + 1, len(ordered) - 1)
    return ordered[left] + (ordered[right] - ordered[left]) * (position - left)


def sentence_only(tokens, duration, silences):
    """Reconstruction of the old longest-pause/sentence algorithm, not an archived version.

    Assign the N longest pauses in time order to N sentence endings, then spread
    words by length within each interval. Insufficient gaps use proportional timing.
    """
    endings = [i + 1 for i, token in enumerate(tokens[:-1]) if re.search(r"[.!?…]$", token)]
    candidates = [(s, e) for s, e in silences if s > .1 and e < duration - .1]
    if not endings or len(candidates) < len(endings):
        return fallback_words(" ".join(tokens), duration)
    selected = sorted(sorted(candidates, key=lambda gap: gap[1] - gap[0], reverse=True)[:len(endings)])
    anchors = list(zip(endings, selected)) + [(len(tokens), (duration, duration))]
    words = []
    token_cursor, time_cursor = 0, 0.0
    for token_end, (start, end) in anchors:
        group = tokens[token_cursor:token_end]
        weights = [len(token) + 1 for token in group]
        weight_sum = sum(weights)
        t = time_cursor
        for token, weight in zip(group, weights):
            dt = max(0, start - time_cursor) * weight / weight_sum
            words.append(Word(token, round(t, 3), round(t + dt, 3)))
            t += dt
        token_cursor, time_cursor = token_end, end
    return words


def error_arrays(reference, predicted):
    if [w.text for w in reference] != [w.text for w in predicted]:
        raise ValueError("Alignment changed the script tokens")
    starts = [abs(a.t0 - b.t0) for a, b in zip(reference, predicted)]
    ends = [abs(a.t1 - b.t1) for a, b in zip(reference, predicted)]
    return starts, ends


def summarize(starts, ends):
    endpoints = starts + ends
    return {
        "word_count": len(starts),
        "start_mae_s": round(statistics.mean(starts), 6),
        "end_mae_s": round(statistics.mean(ends), 6),
        "endpoint_mae_s": round(statistics.mean(endpoints), 6),
        "endpoint_p95_s": round(percentile(endpoints, .95), 6),
        "endpoint_max_error_s": round(max(endpoints), 6),
        "endpoints_within_250ms_pct": round(100 * sum(v <= .25 for v in endpoints) / len(endpoints), 3),
        "endpoints_over_1s_count": sum(v > 1 for v in endpoints),
    }


def main():
    cache = ROOT / "work/_tts-cache"
    output = ROOT / "work/production-qa/alignment.json"
    report = {
        "created_utc": datetime.now(timezone.utc).isoformat(),
        "alignment_version": tts.ALIGNMENT_VERSION,
        "tts_source_sha256": hashlib.sha256(Path(tts.__file__).read_bytes()).hexdigest(),
        "audit_source_sha256": hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
        "historical_49_clip_claim": {
            "status": "Exact original manifest and scoring script not found; historical 0.29 to 0.24 s is not independently reproduced.",
            "reported_before_s": .29,
            "reported_after_s": .24,
        },
        "protocol": {
            "selection": "All 16-hex raw JSON caches with provider=edge (or legacy vi-VN Edge voice), boundaries=true, matching script tokens and existing audio.",
            "reference": "Stored Edge word timestamps mapped to whitespace tokens; some number/acronym tokens may have been interpolated by align_words. No human-verified transcript alignment.",
            "input_audio": "Original provider audio, no pause compression, no trimming of initial/final silence.",
            "silence_detection": {"minimum_gap_s": .28, "noise_threshold_db": -38},
            "methods": {
                "proportional": "Production fallback_words, spread by token length over the whole audio duration.",
                "sentence_only_reconstructed": inspect.getdoc(sentence_only),
                "current_dp": "Production align_by_pauses with sentence DP plus clause matches constrained by sentence anchors.",
            },
            "endpoint_mae_s": "Mean absolute error across all word starts and ends; word-weighted unless explicitly labeled clip-weighted.",
            "limits": [
                "This local convenience sample is neither a held-out dataset nor an evaluation of Gemini audio.",
                "Low mean error does not rule out individual word/scene errors above one second.",
                "Voice provider/model identity or similarity to a third-party voice cannot be inferred from this timing audit.",
            ],
        },
        "recommended_documentation_wording": [
            "Mốc từ Gemini/FPT không có dữ liệu thời gian từ engine được ước lượng bằng khoảng lặng và dấu câu; không phải forced alignment.",
            "Phép đo này dùng cache Edge làm tham chiếu, không chứng minh độ chính xác tương tự trên giọng Gemini và không loại trừ từ lệch hơn một giây.",
            "Mặc định dùng Gemini Aoede (nữ) hoặc Charon (nam), chọn theo phong cách tham chiếu; chưa xác minh nhà cung cấp hay mức độ trùng giọng của video Trạm AI.",
            "Xem voice_requested và scenes[].tts trong build.json để phân biệt giọng yêu cầu với giọng thực tế. model=null ở cache cũ nghĩa là chưa biết, không xác nhận model mặc định.",
        ],
        "build_metadata_source_audit": {
            "file": "vidgen/build.py",
            "fields_requested": ["voice_requested"],
            "fields_actual_per_scene": ["tts.provider", "tts.voice", "tts.model", "tts.alignment", "tts.cached"],
            "status": "Verified serialization reads each returned TTSResult, including results from provider fallback.",
        },
        "clips": [],
        "skipped": [],
    }
    arrays = {}
    for metadata_path in sorted(cache.glob("*.json")):
        if not re.fullmatch(r"[a-f0-9]{16}", metadata_path.stem):
            continue
        metadata = json.loads(metadata_path.read_text(encoding="utf-8"))
        explicit = metadata.get("provider") == "edge"
        legacy = "provider" not in metadata and metadata.get("voice", "").startswith("vi-VN-")
        if not (explicit or legacy) or not metadata.get("boundaries"):
            continue
        audio = cache / metadata.get("file", metadata_path.with_suffix(".mp3").name)
        reference = [Word(**w) for w in metadata.get("words", [])]
        tokens = metadata.get("text", "").split()
        duration = metadata.get("duration", 0)
        if not audio.exists() or not reference or [w.text for w in reference] != tokens or duration <= 0:
            report["skipped"].append({"cache": metadata_path.name, "reason": "Missing audio or inconsistent token/duration metadata"})
            continue
        gaps = tts.detect_silences(audio, .28, -38)
        methods = {
            "proportional": fallback_words(metadata["text"], duration),
            "sentence_only_reconstructed": sentence_only(tokens, duration, gaps),
        }
        # Reuse only the decoded silence list; the production alignment algorithm is unchanged.
        with patch.object(tts, "detect_silences", return_value=gaps):
            methods["current_dp"] = tts.align_by_pauses(tokens, audio, duration)
        row = {
            "cache": str(metadata_path.relative_to(ROOT)),
            "audio": str(audio.relative_to(ROOT)),
            "metadata_sha256": hashlib.sha256(metadata_path.read_bytes()).hexdigest(),
            "audio_sha256": hashlib.sha256(audio.read_bytes()).hexdigest(),
            "explicit_provider": explicit,
            "voice": metadata.get("voice"),
            "duration_s": duration,
            "word_count": len(reference),
            "methods": {},
        }
        arrays[metadata_path.name] = {}
        for name, predicted in methods.items():
            starts, ends = error_arrays(reference, predicted)
            arrays[metadata_path.name][name] = starts, ends
            row["methods"][name] = summarize(starts, ends)
            row["methods"][name]["invalid_time_count"] = sum(
                not (0 <= w.t0 <= w.t1 <= duration + .0005) for w in predicted)
            row["methods"][name]["overlapping_word_count"] = sum(a.t1 > b.t0 for a, b in zip(predicted, predicted[1:]))
        report["clips"].append(row)

    groups = {"all_available_edge": report["clips"],
              "explicit_provider_edge": [r for r in report["clips"] if r["explicit_provider"]]}
    report["summary"] = {}
    for group_name, clips in groups.items():
        group = {"clip_count": len(clips), "methods": {}}
        for method in ("proportional", "sentence_only_reconstructed", "current_dp"):
            starts, ends = [], []
            for row in clips:
                a, b = arrays[Path(row["cache"]).name][method]
                starts.extend(a)
                ends.extend(b)
            group["methods"][method] = summarize(starts, ends)
            group["methods"][method]["clip_weighted_endpoint_mae_s"] = round(
                statistics.mean(r["methods"][method]["endpoint_mae_s"] for r in clips), 6)
            group["methods"][method]["invalid_time_count"] = sum(r["methods"][method]["invalid_time_count"] for r in clips)
            group["methods"][method]["overlapping_word_count"] = sum(r["methods"][method]["overlapping_word_count"] for r in clips)
        report["summary"][group_name] = group
    rendered_metadata = []
    for build_path in sorted((ROOT / "work").glob("*/build.json")):
        build = json.loads(build_path.read_text(encoding="utf-8"))
        actual = [scene["tts"] for scene in build.get("scenes", []) if "tts" in scene]
        if actual:
            rendered_metadata.append({"file": str(build_path.relative_to(ROOT)), "scenes": actual})
    report["build_metadata_source_audit"]["rendered_builds_with_actual_metadata"] = rendered_metadata
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"report": str(output), "summary": report["summary"]}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
