import numpy as np
import pytest

from voice_studio.prosody import inter_sentence_pauses, prosody_stats

SR = 16000


def stats(freq):
    samples = np.sin(np.cumsum(freq) * 2 * np.pi / SR)
    return prosody_stats(samples, SR, syllables=10)


def test_falling_glide_has_positive_final_fall():
    f = np.interp(np.arange(SR * 2) / SR, [0, 1.65, 1.75, 2], [200, 200, 150, 150])
    assert stats(f).final_fall_st == pytest.approx(4.98, abs=0.5)
    assert 0.4 < stats(np.linspace(200, 150, SR*2)).final_fall_st < 1.5


def test_flat_tone_has_zero_final_fall():
    assert abs(stats(np.full(2 * SR, 200)).final_fall_st) < .3


def test_syl_per_sec():
    assert stats(np.full(2 * SR, 200)).syl_per_sec == 5


def test_inter_sentence_pauses_from_spans():
    x = np.sin(np.arange(SR) * 400 * np.pi / SR)
    y = np.r_[x, np.zeros(int(.45*SR)), x]
    assert inter_sentence_pauses(y, SR, [(0, 1.1), (1.3, 2.45)]) == pytest.approx([.45], abs=.02)
