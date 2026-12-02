"""Hard Regression Gate & Provenance Approval Guard for VoxCPM2 Speaker LoRAs.

Prevents degraded, tone-corrupted, or English-forgetting LoRA checkpoints from being exported on
Colab or silently auto-loaded on the local workstation (`loras/<voice_id>` / `loras/vn-bilingual-base`).
"""
from __future__ import annotations

import hashlib
import json
import re
import unicodedata
from pathlib import Path
from typing import Any

from rapidfuzz.distance import Levenshtein

from .qa import normalize_for_compare, syllable_errors

_BILINGUAL_REQUIRED_PHRASES = (
    ("empire team", re.compile(r"\bempire\s+team\b", re.IGNORECASE)),
    ("phrasal verbs", re.compile(r"\bphrasal\s+verbs?\b", re.IGNORECASE)),
    ("look forward to", re.compile(r"\blook\s+forward\s+to\b", re.IGNORECASE)),
)

_BILINGUAL_BANNED_CORRUPTIONS = re.compile(
    r"\b("
    r"fraser|freser|phraser|frezer|frazer|"
    r"forward\s+tool|forward\s+two|forward\s+too|forward\s+tu|"
    r"ampere\s+team|umpire\s+team"
    r")\b",
    re.IGNORECASE,
)


def check_bilingual_keywords(asr_text: str) -> tuple[bool, list[str]]:
    """Strictly verify target English code-switched phrases and reject phonetic corruptions."""
    clean = unicodedata.normalize("NFC", str(asr_text or ""))
    clean = re.sub(r"[^\w\sÀ-ỹ]", " ", clean)
    clean = re.sub(r"\s+", " ", clean).strip()

    reasons: list[str] = []
    bad_m = _BILINGUAL_BANNED_CORRUPTIONS.findall(clean)
    if bad_m:
        reasons.append(f"corrupted_english:{','.join(sorted({m.lower() for m in bad_m}))}")

    for label, pat in _BILINGUAL_REQUIRED_PHRASES:
        if not pat.search(clean):
            reasons.append(f"missing_phrase:{label}")

    return len(reasons) == 0, reasons


_LINH_LE_CANON_RE = re.compile(
    r"\btrăm\s+lẻ\s+(?=(?:một|hai|ba|bốn|năm|sáu|bảy|tám|chín)\b)",
    re.IGNORECASE,
)


def _canonicalize_hundreds_connector(text: str) -> str:
    """Unify Northern 'trăm linh <1..9>' and sea-g2p 'trăm lẻ <1..9>' so Whisper '103' scores 0.0 error."""
    return _LINH_LE_CANON_RE.sub("trăm linh ", text or "")


def normalized_cer_and_syllable_errors(expected_text: str, asr_text: str) -> tuple[float, float, list[str]]:
    """Compute symmetric number/unit-normalized CER and tone-sensitive Vietnamese syllable errors."""
    exp_norm = _canonicalize_hundreds_connector(normalize_for_compare(expected_text, expand_asr=False))
    asr_norm = _canonicalize_hundreds_connector(normalize_for_compare(asr_text, expand_asr=True))
    cer = float(Levenshtein.normalized_distance(exp_norm, asr_norm)) if exp_norm else 0.0
    # Pass pre-expanded & canonicalized strings with expand_asr=False so syllable_errors sees identical 'linh'
    syl_errs, notes = syllable_errors(exp_norm, asr_norm, expand_asr=False)
    return round(cer, 5), round(float(syl_errs), 3), notes


def evaluate_checkpoint_against_base(
    base_samples: list[dict[str, Any]],
    lora_samples: list[dict[str, Any]],
    *,
    max_cer_delta: float = 0.005,
    max_case_syl_err_delta: float = 0.35,
    max_mean_cosine_drop: float = 0.015,
    max_case_cosine_drop: float = 0.025,
    min_dur_ratio: float = 0.78,
    max_dur_ratio: float = 1.22,
) -> dict[str, Any]:
    """Evaluate a LoRA checkpoint's multi-seed benchmark samples against Base (`without_lora`).

    Each item in `base_samples` / `lora_samples` must provide:
    `{"case": str, "seed": int, "text": str, "asr": str, "spk_cosine": float, "duration_sec": float}`
    """
    if not base_samples or not lora_samples:
        return {
            "gate_passed": False,
            "failures": ["empty_benchmark_samples"],
            "composite_score": -999.0,
        }

    def _enrich(rows: list[dict[str, Any]]) -> dict[str, list[dict[str, Any]]]:
        by_case: dict[str, list[dict[str, Any]]] = {}
        for r in rows:
            case_id = str(r.get("case") or "default")
            txt = str(r.get("text") or "")
            asr_s = str(r.get("asr") or r.get("asr_auto") or r.get("asr_vi") or "")
            cer, syl_e, notes = normalized_cer_and_syllable_errors(txt, asr_s)
            en_ok, en_reasons = (True, [])
            if "bilingual" in case_id:
                en_ok, en_reasons = check_bilingual_keywords(asr_s)
            item = {
                **r,
                "norm_cer": cer,
                "syllable_errors": syl_e,
                "tone_notes": notes,
                "en_ok": en_ok,
                "en_reasons": en_reasons,
            }
            by_case.setdefault(case_id, []).append(item)
        return by_case

    base_by_case = _enrich(base_samples)
    lora_by_case = _enrich(lora_samples)

    failures: list[str] = []
    all_lora_cers: list[float] = []
    all_base_cers: list[float] = []
    all_lora_cos: list[float] = []
    all_base_cos: list[float] = []
    case_summaries: dict[str, dict[str, Any]] = {}
    bilingual_absolute_ok = True

    for case_id, l_items in sorted(lora_by_case.items()):
        b_items = base_by_case.get(case_id) or []
        if not b_items:
            failures.append(f"missing_base_case:{case_id}")
            continue

        l_cer = sum(x["norm_cer"] for x in l_items) / len(l_items)
        b_cer = sum(x["norm_cer"] for x in b_items) / len(b_items)
        l_syl = sum(x["syllable_errors"] for x in l_items) / len(l_items)
        b_syl = sum(x["syllable_errors"] for x in b_items) / len(b_items)
        l_cos = sum(float(x.get("spk_cosine", 0.0)) for x in l_items) / len(l_items)
        b_cos = sum(float(x.get("spk_cosine", 0.0)) for x in b_items) / len(b_items)
        l_dur = sum(float(x.get("duration_sec") or x.get("duration") or 0.0) for x in l_items) / len(l_items)
        b_dur = max(0.05, sum(float(x.get("duration_sec") or x.get("duration") or 0.0) for x in b_items) / len(b_items))
        dur_ratio = l_dur / b_dur

        all_lora_cers.extend(x["norm_cer"] for x in l_items)
        all_base_cers.extend(x["norm_cer"] for x in b_items)
        all_lora_cos.extend(float(x.get("spk_cosine", 0.0)) for x in l_items)
        all_base_cos.extend(float(x.get("spk_cosine", 0.0)) for x in b_items)

        if l_syl > b_syl + max_case_syl_err_delta:
            failures.append(f"syllable_regression:{case_id}({l_syl:.2f}>{b_syl:.2f}+{max_case_syl_err_delta})")
        if l_cer > b_cer + max_cer_delta * 2.0:
            failures.append(f"case_cer_regression:{case_id}({l_cer:.4f}>{b_cer:.4f})")
        if l_cos < b_cos - max_case_cosine_drop:
            failures.append(f"case_speaker_regression:{case_id}({l_cos:.4f}<{b_cos:.4f}-{max_case_cosine_drop})")
        if not (min_dur_ratio <= dur_ratio <= max_dur_ratio):
            failures.append(f"duration_ratio_out_of_bounds:{case_id}({dur_ratio:.2f}x)")

        if "bilingual" in case_id:
            # No NEW English errors vs zero-shot (same rule as every other metric here). Errors the
            # zero-shot clone already makes on this speaker are reported, not blocking.
            base_reasons = {r for x in b_items for r in x["en_reasons"]}
            for x in l_items:
                if not x["en_ok"]:
                    bilingual_absolute_ok = False
                failures.extend(f"bilingual_gate:{case_id}:{r}" for r in x["en_reasons"] if r not in base_reasons)

        case_summaries[case_id] = {
            "lora_mean_cer": round(l_cer, 5),
            "base_mean_cer": round(b_cer, 5),
            "lora_mean_syllable_errors": round(l_syl, 3),
            "base_mean_syllable_errors": round(b_syl, 3),
            "lora_mean_spk_cosine": round(l_cos, 4),
            "base_mean_spk_cosine": round(b_cos, 4),
            "duration_ratio": round(dur_ratio, 3),
        }

    mean_l_cer = sum(all_lora_cers) / max(1, len(all_lora_cers))
    mean_b_cer = sum(all_base_cers) / max(1, len(all_base_cers))
    mean_l_cos = sum(all_lora_cos) / max(1, len(all_lora_cos))
    mean_b_cos = sum(all_base_cos) / max(1, len(all_base_cos))

    if mean_l_cer > mean_b_cer + max_cer_delta:
        failures.append(f"mean_cer_regression({mean_l_cer:.4f}>{mean_b_cer:.4f}+{max_cer_delta})")
    if mean_l_cos < mean_b_cos - max_mean_cosine_drop:
        failures.append(f"mean_speaker_regression({mean_l_cos:.4f}<{mean_b_cos:.4f}-{max_mean_cosine_drop})")

    dedup_failures = list(dict.fromkeys(failures))
    composite = mean_l_cos * 100.0 - mean_l_cer * 100.0
    return {
        "gate_passed": len(dedup_failures) == 0,
        "failures": dedup_failures,
        "composite_score": round(composite, 3),
        "mean_spk_cosine": round(mean_l_cos, 4),
        "base_mean_spk_cosine": round(mean_b_cos, 4),
        "mean_norm_cer": round(mean_l_cer, 5),
        "base_mean_norm_cer": round(mean_b_cer, 5),
        "speaker_gain_vs_base": round(mean_l_cos - mean_b_cos, 4),
        "bilingual_absolute_ok": bilingual_absolute_ok,
        "cases": case_summaries,
    }


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def is_lora_dir_approved(lora_dir: str | Path) -> tuple[bool, str]:
    """Verify a LoRA directory has passed QA before allowing automatic discovery or warm-start."""
    d = Path(lora_dir)
    if not d.is_dir():
        return False, "not_a_directory"

    if (d / "README-QA-FAILED.txt").exists():
        return False, "marked_qa_failed"

    st_file = d / "lora_weights.safetensors"
    ckpt_file = d / "lora_weights.ckpt"
    weights_file = st_file if st_file.is_file() else (ckpt_file if ckpt_file.is_file() else None)
    if weights_file is None:
        return False, "missing_lora_weights"

    if (d / "APPROVED").is_file():
        return True, "manual_approved_marker"

    report_path = d / "training_report.json"
    if not report_path.is_file():
        return False, "missing_training_report"

    try:
        rep = json.loads(report_path.read_text(encoding="utf-8"))
    except Exception:
        return False, "corrupt_training_report"

    if str(rep.get("status") or "").lower() == "qa_failed" or rep.get("diagnostic_only") is True:
        return False, "status_qa_failed"

    if rep.get("gate_passed") is not True and rep.get("metrics_pass") is not True:
        return False, "gate_not_passed"

    expected_sha = str(rep.get("weights_sha256") or rep.get("checkpoint_sha256") or "").strip().lower()
    if not expected_sha:
        return False, "missing_weights_sha256"
    actual_sha = sha256_file(weights_file).lower()
    if actual_sha != expected_sha:
        return False, "weights_sha256_mismatch"

    # Gate passed (not worse) but not better than the zero-shot clone: do not auto-load. A listener who
    # still prefers it adds an APPROVED marker (checked above).
    if rep.get("beats_zero_shot") is False:
        return False, "no_gain_vs_zero_shot"

    return True, "qa_gate_verified"
