import os
import numpy as np
import pytest
import soundfile as sf

from voice_studio.naturalness import NaturalnessScorer, get_scorer


def test_none_backend_returns_none():
    assert NaturalnessScorer("none").score(np.zeros(48000, np.float32), 48000) is None


@pytest.mark.integration
def test_real_backend_orders_clean_above_noisy():
    clean, sr = sf.read(os.environ["VS_TEST_REFERENCE"], dtype="float32")
    scorer = get_scorer()
    noisy = clean + np.random.default_rng(0).normal(0, 0.05, clean.shape)
    a, b = scorer.score(clean, sr), scorer.score(noisy, sr)
    print(scorer.backend, a, b)
    assert a > b + 0.3
