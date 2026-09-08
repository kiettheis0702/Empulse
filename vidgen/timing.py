"""Word timestamps -> subtitle cues and the global scene timeline."""
from __future__ import annotations

import re
from dataclasses import dataclass, field

SENTENCE_END = re.compile(r"[.!?…:;]$")


@dataclass
class Word:
    text: str
    t0: float
    t1: float


@dataclass
class Cue:
    t0: float
    t1: float
    words: list[Word]

    @property
    def text(self) -> str:
        return " ".join(w.text for w in self.words)


@dataclass
class SceneTiming:
    id: str
    start: float           # global start (seconds)
    duration: float        # total scene length incl. lead_in and tail
    voice_offset: float    # when the voice starts inside the scene (= lead_in)
    voice_duration: float
    words: list[Word] = field(default_factory=list)   # scene-local times (already offset by lead_in)
    cues: list[Cue] = field(default_factory=list)
    envelope: list[float] = field(default_factory=list)   # voice loudness 0..1, 20 samples/s from voice start

    @property
    def end(self) -> float:
        return self.start + self.duration


def fallback_words(text: str, duration: float) -> list[Word]:
    """Spread words over `duration` proportionally to their length (used when TTS gives no boundaries)."""
    tokens = text.split()
    if not tokens or duration <= 0:
        return []
    weights = [len(tok) + 1 for tok in tokens]
    total = float(sum(weights))
    words: list[Word] = []
    t = 0.0
    for tok, w in zip(tokens, weights):
        dt = duration * w / total
        words.append(Word(tok, round(t, 3), round(t + dt, 3)))
        t += dt
    words[-1].t1 = round(duration, 3)
    return words


def build_cues(words: list[Word], max_chars: int = 32, max_gap: float = 0.8, hold: float = 0.15) -> list[Cue]:
    """Group words into on-screen subtitle chunks.

    A chunk breaks when adding the next word would exceed `max_chars`, after sentence
    punctuation (if the chunk already has 3+ words), or when the pause before the next
    word is longer than `max_gap`. Each cue lingers `hold` seconds but never past the next cue.
    """
    cues: list[Cue] = []
    current: list[Word] = []

    def flush() -> None:
        if current:
            cues.append(Cue(current[0].t0, current[-1].t1, list(current)))
            current.clear()

    for word in words:
        if current:
            chars = len(" ".join(w.text for w in current)) + 1 + len(word.text)
            prev = current[-1]
            if chars > max_chars or (word.t0 - prev.t1) > max_gap or \
               (SENTENCE_END.search(prev.text) and len(current) >= 3):
                flush()
        current.append(word)
    flush()

    for i, cue in enumerate(cues):
        limit = cues[i + 1].t0 if i + 1 < len(cues) else cue.t1 + hold
        cue.t1 = round(min(cue.t1 + hold, limit), 3)
    return cues


def scene_timeline(items: list[tuple[str, list[Word], float]], lead_in: float = 0.4,
                   tail: float = 0.6, min_duration: float = 2.0, max_chars: int = 32) -> list[SceneTiming]:
    """items: (scene_id, words in voice-local time, voice_duration). Returns global timeline."""
    timeline: list[SceneTiming] = []
    start = 0.0
    for item in items:
        scene_id, words, voice_duration = item[0], item[1], item[2]
        env = list(item[3]) if len(item) > 3 else []
        shifted = [Word(w.text, round(w.t0 + lead_in, 3), round(w.t1 + lead_in, 3)) for w in words]
        duration = max(min_duration, lead_in + voice_duration + tail)
        timeline.append(SceneTiming(
            id=scene_id, start=round(start, 3), duration=round(duration, 3),
            voice_offset=lead_in, voice_duration=round(voice_duration, 3),
            words=shifted, cues=build_cues(shifted, max_chars=max_chars), envelope=env,
        ))
        start += duration
    return timeline


def total_duration(timeline: list[SceneTiming]) -> float:
    return round(sum(t.duration for t in timeline), 3)
