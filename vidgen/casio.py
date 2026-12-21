"""Compile teaching examples into physical fx-580VN X presses and LCD snapshots.

This is a bounded, scriptable illustration, not calculator firmware. Each scene
starts in Calculate / MathI-MathO, with the previous x value if one was assigned.
"""
from __future__ import annotations

import math
import re
from dataclasses import replace
from decimal import Decimal, ROUND_HALF_UP
from fractions import Fraction

from .audio import _norm_tok
from .spec import Project, SpecError
from .timing import SceneTiming, Word, build_cues, fallback_words


# op: title, shortcut, argument count(s)
OPS = {
    "degree": ("Kiểm tra đơn vị góc", "SHIFT  MENU  2  1", (2,)),
    "remainder": ("Chia có dư", "ALPHA   ▤   (÷R)", (2,)),
    "gcd": ("Ước chung lớn nhất", "ALPHA   ×   (GCD)", (2,)),
    "lcm": ("Bội chung nhỏ nhất", "ALPHA   ÷   (LCM)", (2,)),
    "factor": ("Thừa số nguyên tố", "SHIFT   ° ′ ″   (FACT)", (1,)),
    "int": ("Lấy phần nguyên", "ALPHA   +   (Int)", (1,)),
    "intg": ("Làm tròn xuống", "ALPHA   −   (Intg)", (1,)),
    "round_ln": ("Làm tròn", "SETUP   Fix   •   SHIFT   0   (Rnd)", (2,)),
    "factorial": ("Giai thừa", "SHIFT   x⁻¹   (x!)", (1,)),
    "npr": ("Chỉnh hợp", "SHIFT   ×   (nPr)", (2,)),
    "ncr": ("Tổ hợp", "SHIFT   ÷   (nCr)", (2,)),
    "sum": ("Tổng Sigma", "SHIFT   x   (Σ)", (3,)),
    "product": ("Tích Pi", "ALPHA   x   (Π)", (3,)),
    "calc": ("Thay giá trị", "CALC", (2,)),
    "solve": ("Giải phương trình", "SHIFT   CALC   (SOLVE)", (2, 3)),
}
ALGEBRA = {"npr", "ncr", "factorial", "sum", "product", "calc", "solve"}


def _check(ok, message):
    if not ok:
        raise SpecError(message)


def _integer(n, lo=1, hi=99999):
    _check(type(n) is int and lo <= n <= hi, f"Cần số nguyên từ {lo} đến {hi}, nhận {n!r}")
    return n


def _factors(n: int) -> str:
    parts = []
    for p in range(2, math.isqrt(n) + 1):
        power = 0
        while n % p == 0:
            n //= p
            power += 1
        if power:
            exp = str(power).translate(str.maketrans("0123456789", "⁰¹²³⁴⁵⁶⁷⁸⁹"))
            parts.append(str(p) + (exp if power > 1 else ""))
    if n > 1:
        parts.append(str(n))
    return "×".join(parts)


# Exact MathI/MathO outputs for the supported teaching cases.
DEGREES = {
    "cos": {0: "1", 60: "1/2", 90: "0", 120: "-1/2", 180: "-1"},
    "sin": {0: "0", 30: "1/2", 90: "1", 150: "1/2", 180: "0"},
    "tan": {0: "0", 45: "1", 135: "-1", 180: "0"},
}
SETUP = ["1:Input/Output", "2:Angle Unit", "3:Number Format", "4:Engineer Symbol"]


def _radians(fn, n):
    return {"cos": math.cos, "sin": math.sin, "tan": math.tan}[fn](n)


def _anchor(words, value, context):
    """A phrase must identify exactly one place, or explicitly specify occurrence."""
    occurrence = None
    if isinstance(value, dict):
        occurrence = _integer(value.get("occurrence"))
        value = value.get("phrase")
    if type(value) in (int, float) and occurrence is None:
        _check(0 <= value < float("inf"), f"{context}: giây âm hoặc không hữu hạn")
        return value
    _check(isinstance(value, str), f"{context}: cần cụm từ hoặc giây")
    tokens = [_norm_tok(w.text) for w in words]
    match = [_norm_tok(s) for s in value.split() if _norm_tok(s)]
    hits = [i for i in range(len(tokens)) if match and tokens[i:i+len(match)] == match]
    _check(len(hits) >= (occurrence or 1), f"{context}: không tìm được {value!r}")
    _check(occurrence or len(hits) == 1, f"{context}: {value!r} lặp, ghi rõ occurrence hoặc cụm dài hơn")
    return words[hits[(occurrence or 1)-1]].t0


def trace(op: str, args: list, previous_x=0) -> list[dict]:
    """Return the screen immediately after each key. No free-form expression eval."""
    _check(isinstance(op, str) and op in OPS, f"Phép tính chưa hỗ trợ: {op!r}")
    _check(isinstance(args, list) and len(args) in OPS[op][2], f"Sai số đối số của {op}")
    steps = []
    lcd = {"expr": ""}

    def press(key, append="", **changes):
        lcd["expr"] += append
        lcd.update(changes)
        steps.append({"key": key, **lcd})

    def number(n, field="expr"):
        for ch in str(n):
            press("(-)" if ch == "-" else ch, **{field: lcd[field] + ch})

    def result(value, key="="):
        _check(not isinstance(value, int) or abs(value) < 10**10, "Kết quả quá 10 chữ số")
        press(key, answer=str(value))

    if op == "degree":
        fn, n = args
        _check(isinstance(fn, str) and fn in DEGREES and type(n) is int and n in DEGREES[fn] and n > 0,
               "Góc chưa hỗ trợ. Xem DEGREES trong vidgen/casio.py")
        # Start with the previous radian calculation. Re-enter after changing units.
        lcd.update(expr=f"{fn}({n})", answer=format(_radians(fn, n), ".10g"), unit="R")
        press("SHIFT")
        press("MENU", menu=SETUP)
        press("2", menu=["1:Degree", "2:Radian", "3:Gradian"])
        press("1", menu=None, unit="D")
        press("AC", expr="", answer=None)
        press(fn, fn + "(")
        number(n)
        press(")", ")")
        result(DEGREES[fn][n])
    elif op == "remainder":
        a, b = map(_integer, args)
        _check(a >= b, "Ví dụ ÷R cần thương dương")
        number(a)
        press("ALPHA")
        press("frac", "÷R")
        number(b)
        q, r = divmod(a, b)
        result(f"{q}, R={r}")
    elif op in ("gcd", "lcm"):
        a, b = map(_integer, args)
        press("ALPHA")
        press("×" if op == "gcd" else "÷", op.upper() + "(")
        number(a)
        press("SHIFT")
        press(")", ",")
        number(b)
        press(")", ")")
        result(math.gcd(a, b) if op == "gcd" else math.lcm(a, b))
    elif op == "factor":
        a = _integer(args[0], 2)
        number(a)
        result(a)
        press("SHIFT")
        result(_factors(a), "°′″")
    elif op in ("int", "intg"):
        a = args[0]
        _check(type(a) in (float, int) and math.isfinite(a) and "e" not in str(a)
               and len(str(a)) <= 10, "Cần số thập phân ngắn")
        press("ALPHA")
        press("+" if op == "int" else "−", "Int(" if op == "int" else "Intg(")
        number(a)
        press(")", ")")
        result(math.trunc(a) if op == "int" else math.floor(a))
    elif op == "round_ln":
        a = _integer(args[0], 2, 99)
        places = _integer(args[1], 1, 3)
        press("SHIFT")
        press("MENU", menu=SETUP)
        press("3", menu=["1:Fix", "2:Sci", "3:Norm"])
        press("1", menu=["Fix 0~9?"])
        press(str(places), menu=None, fix=places)
        press("ln", "ln(")
        number(a)
        press(")", ")")
        rounded = Decimal(a).ln().quantize(Decimal(1).scaleb(-places), rounding=ROUND_HALF_UP)
        result(rounded)
        press("SHIFT")
        press("0", expr="Rnd(", answer=None)
        press("Ans", "Ans")
        press(")", ")")
        result(Fraction(rounded))
    elif op == "factorial":
        a = _integer(args[0], 0, 13)
        number(a)
        press("SHIFT")
        press("x⁻¹", "!")
        result(math.factorial(a))
    elif op in ("npr", "ncr"):
        n = _integer(args[0], 1, 99)
        k = _integer(args[1], 0, n)
        number(n)
        press("SHIFT")
        if op == "npr":
            press("×", "P")
            value = math.perm(n, k)
        else:
            press("÷", "C")
            value = math.comb(n, k)
        number(k)
        result(value)
    elif op in ("sum", "product"):
        expr, lo, hi = args
        _check(expr in ("x", "x²"), "Σ và Π hỗ trợ x hoặc x²")
        lo = _integer(lo, 0, 999)
        hi = _integer(hi, lo, 999)
        press("SHIFT" if op == "sum" else "ALPHA")
        press("x", symbol="Σ" if op == "sum" else "Π", lo="", hi="", focus="expr")
        press("x", "x")
        if expr == "x²":
            press("x²", "²")
        press("▶", focus="lo")
        number(lo, "lo")
        press("▶", focus="hi")
        number(hi, "hi")
        value = 0 if op == "sum" else 1
        for x in range(lo, hi + 1):
            term = x * x if expr == "x²" else x
            value = value + term if op == "sum" else value * term
            _check(value < 10**10, "Kết quả quá 10 chữ số")
        result(value)
    elif op == "calc":
        b = _integer(args[0], 2, 99)
        x = _integer(args[1], -999, 999)
        press("x", "x")
        press("x²", "²")
        press("+", "+")
        number(b)
        press("x", "x")
        press("CALC", prompt=str(previous_x), selected=True)
        lcd.update(prompt="", selected=False)
        number(x, "prompt")
        press("=", prompt=None, answer=str(x*x + b*x), stored=x)
    elif op == "solve":
        a = _integer(args[0])
        root = math.isqrt(a)
        _check(root * root == a, "SOLVE minh họa x² = a với a chính phương dương")
        press("x", "x")
        press("x²", "²")
        press("ALPHA")
        press("CALC", "=")
        number(a)
        for seed in args[1:]:
            _integer(seed, -999, 999)
            _check(seed != 0, "Mốc SOLVE cho x² = a phải khác 0")
            press("SHIFT")
            press("CALC", prompt=str(previous_x), answer=None, selected=True, solved=False)
            lcd.update(prompt="", selected=False)
            number(seed, "prompt")
            previous_x = root if seed > 0 else -root
            press("=", prompt=None, answer=str(previous_x), stored=previous_x, solved=True)
    return steps


def caption_timeline(timeline, labels, breaks=None):
    """Apply spoken labels before grouping. Don't subtitle an answer during a quiz."""
    breaks = breaks or {}
    if not labels and not breaks:
        return timeline
    phrases = sorted(((name.lower().split(), value) for name, value in labels.items()),
                     key=lambda pair: len(pair[0]), reverse=True)
    result = []
    for scene in timeline:
        words = scene.words
        boundaries = breaks.get(scene.id, ())
        out = []
        i = 0
        while i < len(words):
            for tokens, replacement in phrases:
                end = i+len(tokens)
                if end > len(words):
                    continue
                raw = [w.text.lower() for w in words[i:end]]
                suffix = re.search(r"[.,;:!?…]*$", raw[-1])[0]
                raw[-1] = raw[-1].removesuffix(suffix)
                if raw == tokens and not any(words[i].t0 < t <= words[end-1].t0 for t in boundaries):
                    out.append(Word(replacement+suffix, words[i].t0, words[end-1].t1))
                    i = end
                    break
            else:
                out.append(words[i])
                i += 1
        cues = []
        group = []
        for w in out:
            if group and any(group[-1].t0 < t <= w.t0 for t in boundaries):
                cues.extend(build_cues(group, max_chars=32))
                cues[-1].t1 = min(cues[-1].t1, w.t0)
                group = []
            group.append(w)
        cues.extend(build_cues(group, max_chars=32))
        result.append(replace(scene, words=out, cues=cues))
    return result


def prepare_lesson(project: Project):
    labels = project.raw.get("casio_labels", {})
    _check(isinstance(labels, dict) and all(isinstance(s, str) and s.strip() and len(s.splitlines()) == 1
                                           for pair in labels.items() for s in pair), "casio_labels không hợp lệ")
    _check(project.stage.get("calculator") == "fx-580VN X", "Đặt stage.calculator là fx-580VN X")
    _check(project.template == "bespoke" and project.aspect == "9:16" and project.renderer == "html",
           "Casio cần bespoke, HTML dọc 9:16")
    _check((project.root / "film.js").is_file(), "Thiếu film.js của casio-video")
    layout = project.stage.get("casio_layout", "classic")
    _check(layout in ("classic", "guided"), "casio_layout phải là classic hoặc guided")
    count = 0
    x = 0
    for i, scene in enumerate(project.scenes):
        data = scene.data
        if i == 0 and scene.kind == "hook":
            continue
        try:
            _check(scene.kind == "casio", "Cần kind casio")
            op = data.get("op")
            steps = trace(op, data.get("args"), x)
            if op == "degree":
                data["initial"] = {k: v for k, v in steps[0].items() if k != "key"}
            if "challenge" in data:
                q = data["challenge"]
                _check(op == "degree" and layout == "guided" and isinstance(q, dict)
                       and {"at", "reveal", "degrees"} <= q.keys(), "challenge cần degree, guided, at, reveal, degrees")
                fn, n = data["args"]
                a = q["degrees"]
                _check(type(a) is int and a in DEGREES[fn] and a != n and a != 0,
                       "Chọn góc thử khác, phân biệt được độ và radian")
                data["quiz_answer"] = DEGREES[fn][a]
            x = steps[-1].get("stored", x)
            title, shortcut, _ = OPS[op]
            if op == "round_ln":
                shortcut = f"Fix {data['args'][1]}   •   SHIFT   0   (Rnd)"
            _check("expect" in data, "Thiếu expect để kiểm tra đáp án trước khi tạo giọng")
            _check(str(data["expect"]) == steps[-1]["answer"],
                   f"Kết quả phải là {steps[-1]['answer']}, khác expect")
            sync = data.get("sync", {})
            _check(isinstance(sync, dict) and set(sync) <= {str(n+1) for n in range(len(steps))},
                   f"sync phải đánh số phím từ 1 đến {len(steps)}")
            words = fallback_words(scene.narration, 1)
            for k, marker in sync.items():
                _anchor(words, marker, f"phím {k}")
            if "challenge" in data:
                for field in ("at", "reveal"):
                    _anchor(words, data["challenge"][field], f"{scene.id} {field}")
            count += 1
            data.update(steps=steps, number=count, title=title, shortcut=shortcut,
                        group="algebra" if op in ALGEBRA else "numbers")
        except SpecError as exc:
            raise SpecError(f"{scene.id}: {exc}") from exc
    _check(count > 0, "Cần ít nhất một thao tác Casio")


def schedule_lesson(project: Project, timeline: list[SceneTiming]):
    """Anchor physical keys to voice word boundaries. Fill gaps, then hold result."""
    for scene, timing in zip(project.scenes, timeline):
        if scene.kind != "casio":
            continue
        d = scene.data
        steps = d["steps"]
        anchors = {}
        for index, phrase in d.get("sync", {}).items():
            at = _anchor(timing.words, phrase, f"{scene.id} phím {index}")
            _check(type(at) in (int, float) and 0 <= at < timing.duration,
                   f"{scene.id}: không tìm được mốc phím {index} ({phrase!r})")
            anchors[int(index)-1] = at
        lead = min(1.0, timing.duration / 6)
        if anchors:
            first = min(anchors)
            lead = max(0, min(lead, anchors[first] - .32*first))
        anchors.setdefault(0, lead)
        last = max(anchors)
        anchors.setdefault(len(steps)-1, max(timing.duration - 2, anchors[last] + .32*(len(steps)-1-last)))
        points = sorted(anchors.items())
        for (i, start), (j, end) in zip(points, points[1:]):
            gap = (end - start) / (j - i)
            _check(gap >= .16 - 1e-8, f"{scene.id}: mốc phím {i+1} và {j+1} quá sát hoặc đảo thứ tự")
            for p in range(i, j):
                steps[p]["t"] = round(start + (p-i) * min(gap, .48), 3)
        steps[-1]["t"] = round(points[-1][1], 3)
        # Round up to tenths at 30 fps so every segment lands on an integral frame.
        duration = max(timing.duration, steps[-1]["t"] + 1.6)
        if "challenge" in d:
            start, reveal = [_anchor(timing.words, d["challenge"][k], f"{scene.id} {k}") for k in ("at", "reveal")]
            _check(steps[-1]["t"] + 1.3 <= start and start + 1 <= reveal < timing.duration,
                   f"{scene.id}: cần giữ đáp án rồi chờ người xem tự thử trước khi bật mí")
            d.update(quiz_start=start, quiz_reveal=reveal)
            duration = max(duration, reveal + 1.6)
        timing.duration = math.ceil(duration * 10) / 10 if project.fps % 10 == 0 else duration
        scene.sfx_cues[:] = [e for e in scene.sfx_cues if not e.get("casio_key")]
        scene.sfx_cues.extend({"type": "key", "t": s["t"], "volume": .22, "casio_key": True} for s in steps)
