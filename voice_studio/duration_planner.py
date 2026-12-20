"""CPU-only estimates for normalized speech. Rates belong to one dub, never to a voice."""
from __future__ import annotations

import math
import re
from dataclasses import dataclass
from statistics import median, quantiles

_TOKEN = re.compile(r"</?en>|[^\W_]+(?:['’][^\W_]+)*", re.IGNORECASE)
_VOWELS = re.compile("[aeiouy]+")


def count_units(text: str) -> tuple[int, int]:
    """Count syllables and alphanumeric characters, excluding markup and direction tags."""
    syllables = characters = 0
    english = False
    for token in _TOKEN.findall(re.sub(r"\[[^]]*\]", " ", text.lower())):
        if token.startswith("<"):
            english = token == "<en>"
            continue
        characters += sum(c.isalnum() for c in token)
        # Vietnamese syllables have a single contiguous vowel nucleus. Multiple
        # groups in ASCII words also catch English after VoxCPM strips <en>.
        groups = len(_VOWELS.findall(token)) if english or token.isascii() else 1
        syllables += max(1, groups)
    return syllables, characters


@dataclass(frozen=True)
class Calibration:
    sample_count: int = 0
    syllables_per_sec: float = 4.25
    characters_per_sec: float | None = None
    p90_sec: float = 0.0

    @property
    def calibrated(self) -> bool:
        return self.characters_per_sec is not None

    @property
    def rate_source(self) -> str:
        return "spec_cache" if self.calibrated else "default_4.25"


def calibrate(samples: list[tuple[str, float]]) -> Calibration:
    """Use natural (pre-tempo) WAV lengths. Ignore empty or unusable samples."""
    rows = []
    for text, sec in samples:
        syllables, characters = count_units(text)
        if syllables and math.isfinite(sec) and sec > 0:
            rows.append((syllables, characters, sec))
    if len(rows) < 5:
        return Calibration(sample_count=len(rows))
    rate = median(s / t for s, _, t in rows)
    char_rate = median(c / t for _, c, t in rows)
    errors = [t - s / rate for s, _, t in rows]
    p90 = quantiles(errors, n=10, method="inclusive")[8]
    return Calibration(len(rows), rate, char_rate, max(0.0, p90))


def forecast(text: str, calibration: Calibration, tempo: float, *, margin: str | None = None) -> dict:
    """Predict at the requested tempo, optionally including the one-sided p90 residual."""
    if not math.isfinite(tempo) or tempo <= 0:
        raise ValueError("Tốc độ đọc phải là số dương hữu hạn.")
    if margin not in (None, "p90"):
        raise ValueError("Chỉ hỗ trợ biên dự phòng p90.")
    syllables, characters = count_units(text)
    guard = calibration.p90_sec / tempo if margin == "p90" else 0.0
    return {
        "forecast_sec": syllables / calibration.syllables_per_sec / tempo + guard,
        "method": "syllables",
        "calibrated": calibration.calibrated,
        "rate_source": calibration.rate_source,
        "margin_sec": guard,
        "character_forecast_sec": (
            characters / calibration.characters_per_sec / tempo if calibration.calibrated else None
        ),
    }
