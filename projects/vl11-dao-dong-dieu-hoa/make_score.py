"""Write score.json for `vidgen lemo score`, timed from the composed scenes (run after `vidgen compose`).

Palette (small, wooden, plucked; D major pentatonic so the đàn tranh sits in it):
  page   : marimba ostinato + pizzicato-like harp bass, glockenspiel sparks on each written symbol
  scope  : vibraphone pulses + shaker, a near-silence and one woodblock tick on the STOP
  sheet  : marimba again + soft frame drum, a bell chord on the answer, harp run + held chord on the pull-back
"""
import json
import unicodedata
from pathlib import Path

HERE = Path(__file__).parent
ROOT = HERE.parents[1]
WORK = ROOT / "work" / HERE.name / "scenes"


def timing(scene):
    h = (WORK / f"{scene}.html").read_text(encoding="utf-8")
    i = h.index("__TIMING")
    return json.JSONDecoder().raw_decode(h[h.index("{", i):])[0]


def norm(s):
    return "".join(c for c in unicodedata.normalize("NFC", s).lower() if c.isalnum())


def at(tm, phrase, fb):
    ph = [norm(x) for x in phrase.split()]
    ws = [norm(w["text"]) for w in tm["words"]]
    for i in range(len(ws) - len(ph) + 1):
        if ws[i:i + len(ph)] == ph:
            return tm["words"][i]["t0"]
    return fb


tl = {s: timing(s) for s in ("trang", "vecto", "baimau")}
start, t0 = {}, 0.0
for s in ("trang", "vecto", "baimau"):
    start[s] = t0
    t0 += tl[s]["duration"]
TOTAL = round(t0, 3)
ev, loops = [], []


def n(t, inst, pitch, vel=0.5, dur=0.6, pan=0.0, **kw):
    ev.append(dict(t=round(t, 3), inst=inst, pitch=pitch, vel=vel, dur=dur, pan=pan, **kw))


BAR = 2.4  # 100 bpm, 4 beats

# ---- page ----
S, T = start["trang"], tl["trang"]
n(S + 0.05, "dan_tranh", "D4", 0.62, 1.6, -0.25)
n(S + 0.35, "dan_tranh", "A4", 0.55, 1.4, -0.2)
n(S + 0.65, "dan_tranh", "D5", 0.6, 2.0, -0.15)
n(S + 0.75, "glockenspiel", "F#6", 0.3, 1.2, 0.3)
loops.append({"t0": S + 1.2, "t1": S + T["duration"] - 1.0, "bar": BAR, "events": [
    {"t": 0.0, "inst": "marimba", "pitch": "D4", "vel": 0.42, "dur": 0.4, "pan": -0.15},
    {"t": 0.6, "inst": "marimba", "pitch": "A4", "vel": 0.34, "dur": 0.4, "pan": 0.1},
    {"t": 1.2, "inst": "marimba", "pitch": "B4", "vel": 0.36, "dur": 0.4, "pan": -0.1},
    {"t": 1.8, "inst": "marimba", "pitch": "A4", "vel": 0.32, "dur": 0.4, "pan": 0.15},
    {"t": 0.0, "inst": "harp", "pitch": "D3", "vel": 0.36, "dur": 1.2},
    {"t": 1.2, "inst": "harp", "pitch": "A3", "vel": 0.28, "dur": 1.0},
]})
for phrase, pitch in (("ích bằng", "A5"), ("a cô", "B5"), ("ô mê ga tê", "D6"), ("cộng phi", "E6"),
                      ("a là biên", "F#5"), ("ô mê ga là", "A5"), ("phi là pha", "B5")):
    n(S + at(T, phrase, 99), "glockenspiel", pitch, 0.32, 1.0, 0.25)
dive = S + at(T, "giờ nhìn", T["duration"] - 1.4)
for i, p in enumerate(("D4", "E4", "F#4", "A4", "B4", "D5", "E5", "F#5", "A5", "B5", "D6")):
    n(dive + 0.15 + i * 0.07, "harp", p, 0.3 + i * 0.02, 0.8, -0.3 + i * 0.06)

# ---- scope ----
S, T = start["vecto"], tl["vecto"]
stop = S + at(T, "dừng lại", T["duration"] - 2.2)
n(S + 0.02, "vibraphone_bowed", "D5", 0.42, 2.4, 0.0)
n(S + 0.02, "vibraphone_bowed", "A4", 0.32, 2.4, 0.0)
loops.append({"t0": S + 0.8, "t1": stop - 0.35, "bar": BAR, "events": [
    {"t": 0.0, "inst": "vibraphone", "pitch": "D4", "vel": 0.34, "dur": 0.9, "pan": -0.2},
    {"t": 0.6, "inst": "vibraphone", "pitch": "F#4", "vel": 0.26, "dur": 0.7, "pan": 0.2},
    {"t": 1.2, "inst": "vibraphone", "pitch": "A4", "vel": 0.3, "dur": 0.9, "pan": -0.1},
    {"t": 1.8, "inst": "vibraphone", "pitch": "E5", "vel": 0.24, "dur": 0.7, "pan": 0.25},
    {"t": 0.3, "inst": "shaker", "pitch": "down", "vel": 0.16, "dur": 0.2, "pan": 0.35},
    {"t": 0.9, "inst": "shaker", "pitch": "up", "vel": 0.12, "dur": 0.2, "pan": 0.35},
    {"t": 1.5, "inst": "shaker", "pitch": "down", "vel": 0.16, "dur": 0.2, "pan": 0.35},
    {"t": 2.1, "inst": "shaker", "pitch": "up", "vel": 0.12, "dur": 0.2, "pan": 0.35},
]})
n(S + at(T, "vị trí cân bằng", 7.0), "glockenspiel", "A5", 0.3, 1.0, -0.2)
n(S + at(T, "nhanh nhất", 8.5), "glockenspiel", "D6", 0.34, 1.0, -0.2)
n(stop, "woodblock", "a", 0.42, 0.3, 0.0)
n(S + at(T, "gia tốc", stop - S + 0.6), "hand_chimes", "A5", 0.34, 1.6, 0.2)
n(S + at(T, "gia tốc", stop - S + 0.6) + 0.25, "hand_chimes", "D6", 0.3, 1.6, 0.25)

# ---- sheet ----
S, T = start["baimau"], tl["baimau"]
save = S + at(T, "lưu trang", T["duration"] - 3.0)
loops.append({"t0": S + 0.05, "t1": save - 0.3, "bar": BAR, "events": [
    {"t": 0.0, "inst": "marimba", "pitch": "D4", "vel": 0.4, "dur": 0.4, "pan": -0.15},
    {"t": 0.6, "inst": "marimba", "pitch": "F#4", "vel": 0.32, "dur": 0.4, "pan": 0.1},
    {"t": 1.2, "inst": "marimba", "pitch": "A4", "vel": 0.36, "dur": 0.4, "pan": -0.1},
    {"t": 1.8, "inst": "marimba", "pitch": "E5", "vel": 0.3, "dur": 0.4, "pan": 0.15},
    {"t": 0.0, "inst": "harp", "pitch": "D3", "vel": 0.34, "dur": 1.2},
    {"t": 1.2, "inst": "harp", "pitch": "B2", "vel": 0.24, "dur": 1.0},
    {"t": 0.0, "inst": "frame_drum", "pitch": "small_muted", "vel": 0.22, "dur": 0.4},
]})
for phrase, pitch in (("biên độ năm", "F#5"), ("ô mê ga bằng", "A5"), ("tốc độ cực đại", "B5")):
    n(S + at(T, phrase, 99), "glockenspiel", pitch, 0.28, 0.9, 0.25)
ans = S + at(T, "hai mươi", 8.0)
for p, d in (("D5", 0.0), ("F#5", 0.03), ("A5", 0.06), ("D6", 0.09)):
    n(ans + d, "glockenspiel", p, 0.38, 1.4, 0.15)
n(ans, "tubular_bells", "D5", 0.24, 2.0, -0.1)
for i, p in enumerate(("A3", "D4", "E4", "F#4", "A4", "B4", "D5", "F#5", "A5")):
    n(save + i * 0.08, "harp", p, 0.32 + i * 0.02, 1.2, -0.25 + i * 0.06)
for p in ("D3", "A3", "D4", "F#4", "A4", "D5"):
    n(save + 0.9, "vibraphone", p, 0.3, 3.2, 0.0)
n(save + 0.9, "dan_tranh", "D5", 0.55, 2.4, -0.2)
n(save + 1.25, "dan_tranh", "A5", 0.45, 2.0, -0.2)

ev = [e for e in ev if e["t"] < TOTAL]
score = {"dur": TOTAL, "seed": 11, "room": {"size": 0.32, "mix": 0.15, "damp": 0.5}, "fade_out": 1.2, "peak": 0.89,
         "events": ev, "loops": loops}
(HERE / "score.json").write_text(json.dumps(score, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"score.json: {TOTAL}s, {len(ev)} events, {len(loops)} loops; starts {start}")
