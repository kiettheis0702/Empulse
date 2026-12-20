"""Duration estimates use natural speech and a fresh calibration for each dub."""
import csv
from collections import defaultdict
from pathlib import Path
from statistics import mean

import pytest

from voice_studio.duration_planner import calibrate, count_units, forecast


def test_calibration_uses_valid_samples_and_optional_margin():
    assert count_units("Bài này <en>tomorrow</en>!") == (5, 14)
    assert count_units("Hello world") == (3, 10)
    samples = [("một hai ba", t) for t in (1, 1, 1, 2, 3)]
    default = calibrate(samples[:4] + [("", 2), ("lỗi", 0), ("lỗi", float("nan"))])
    assert not default.calibrated and default.sample_count == 4
    est = forecast("một hai ba", default, 1.1)
    assert est["forecast_sec"] == pytest.approx(3 / 4.25 / 1.1)
    assert est["rate_source"] == "default_4.25" and est["margin_sec"] == 0

    cal = calibrate(samples)
    assert cal.calibrated and cal.syllables_per_sec == 3 and cal.characters_per_sec == 8
    est = forecast("một hai ba", cal, 2)
    assert est["forecast_sec"] == est["character_forecast_sec"] == 0.5
    assert est["margin_sec"] == 0
    guarded = forecast("một hai ba", cal, 2, margin="p90")
    assert guarded["margin_sec"] == pytest.approx(0.8)
    assert guarded["forecast_sec"] == pytest.approx(1.3)
    assert not calibrate([]).calibrated


def test_forecast_beats_fixed_rate_on_local_field_trip_data():
    path = Path(r"D:\AI\VoiceStudio\outputs\nghien-cuu-voice-studio-20261220\du-bao-tung-cau.csv")
    if not path.is_file():
        pytest.skip("Không có dữ liệu nghiên cứu cục bộ")
    groups = defaultdict(list)
    with path.open(encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            if row["bai"] in ("huy-day-hoc", "dang-checked", "long-day-hoc"):
                groups[row["bai"]].append((row["loi_da_chuan_hoa"], float(row["WAV_giay"])))
    assert len(groups) == 3
    # The CSV excludes the original calibration rows. Split each group again,
    # without using any precomputed rates or predictions from the study.
    errors = []
    fixed = []
    for samples in groups.values():
        cal = calibrate(samples[:10])
        for text, sec in samples[10:]:
            errors.append(abs(forecast(text, cal, 1)["forecast_sec"] - sec))
            fixed.append(abs(forecast(text, calibrate([]), 1)["forecast_sec"] - sec))
    assert mean(errors) < mean(fixed)
