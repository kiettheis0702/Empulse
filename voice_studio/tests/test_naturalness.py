import os
import numpy as np
import pytest
import soundfile as sf

from voice_studio.naturalness import NaturalnessScorer, get_scorer


def test_none_backend_returns_none():
    assert NaturalnessScorer("none").score(np.zeros(48000, np.float32), 48000) is None


@pytest.mark.integration
def test_real_backend_orders_clean_above_noisy():
    if not os.getenv("VS_TEST_REFERENCE"):
        pytest.skip("Pass a copied WAV through VS_TEST_REFERENCE")
    clean, sr = sf.read(os.environ["VS_TEST_REFERENCE"], dtype="float32")
    scorer = get_scorer()
    noisy = clean + np.random.default_rng(0).normal(0, 0.05, clean.shape)
    a, b = scorer.score(clean, sr), scorer.score(noisy, sr)
    print(scorer.backend, a, b)
    assert a > b + 0.3
    assert scorer.score(clean, sr) == pytest.approx(a, abs=1e-5)


def test_mos_crops_are_repeatable_and_leave_generator_alone(monkeypatch):
    import sys
    from types import SimpleNamespace
    monkeypatch.setitem(sys.modules, "utmosv2", SimpleNamespace())
    scorer = NaturalnessScorer("utmosv2")
    scorer.model = SimpleNamespace(predict=lambda **kw: 2.+np.random.random())
    np.random.seed(42)
    before = np.random.get_state()
    a = scorer.score(np.ones(128), 16000)
    assert np.random.get_state()[2] == before[2]
    np.random.random()
    b = scorer.score(np.ones(128), 16000)
    assert a == b
