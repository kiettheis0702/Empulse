"""review.html must stay readable when cue ids are long unbroken strings (BUG-VV2-039)."""
from __future__ import annotations

import re
from types import SimpleNamespace

import numpy as np

from voice_studio.engines.base import CandidateTake, ChunkSynthResult
from voice_studio.pipeline import _write_review_html

LONG_IDS = ["Đ" * 255 + "ơ", "Đ" * 255 + "ớ"]


def _take() -> CandidateTake:
    return CandidateTake(seed=1, cfg_value=2.0, samples=np.zeros(10, np.float32), sample_rate=48000,
                         duration_sec=1, generation_sec=1, mode_used="ultimate")


def _render(tmp_path):
    rows = [ChunkSynthResult(chunk_index=i, scene_id=cue, raw_text="Sao sáng.", normalized_text="sao sáng.",
                             intent="statement", pause_after=0.2, selected=_take())
            for i, cue in enumerate(LONG_IDS)]
    out = tmp_path / "review.html"
    _write_review_html(
        out, title="ViVoice Dub · Bản nháp bị cắt lời ở mốc " + ", ".join(LONG_IDS), engine="voxcpm2",
        profile=SimpleNamespace(display_name="Ngọc Huyền", voice_id="ngoc-huyen-2-0"),
        wav_rel="a.wav", mp3_rel=None, duration_sec=4.0, chunk_results=rows,
        take_files={(0, 0): "t0.wav", (1, 0): "t1.wav"},
    )
    return out.read_text(encoding="utf-8")


def _rules(doc: str) -> dict[str, str]:
    css = re.sub(r"/\*.*?\*/", "", re.search(r"<style>(.*?)</style>", doc, re.S).group(1), flags=re.S)
    return {sel.strip(): body for sels, body in re.findall(r"([^{}]+)\{([^{}]*)\}", css) for sel in sels.split(",")}


def test_long_cue_ids_wrap_inside_title_and_cards(tmp_path):
    doc = _render(tmp_path)
    rules = _rules(doc)
    # Long ids sit in the title, the card meta row and <code>; all of them inherit from these boxes.
    for box in (".hero", ".card"):
        assert re.search(r"overflow-wrap:\s*anywhere", rules.get(box, "")), box
    # A flex item may otherwise refuse to shrink below its longest word.
    assert re.search(r"min-width:\s*0", rules.get(".meta > span", ""))


def test_long_cue_ids_are_kept_whole_for_copying(tmp_path):
    doc = _render(tmp_path)
    for cue in LONG_IDS:
        assert doc.count(cue) >= 2  # title and card label, never truncated
    assert "&shy;" not in doc and "\u200b" not in doc  # no inserted break characters
