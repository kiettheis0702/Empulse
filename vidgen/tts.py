"""Text-to-speech providers: `edge` (free, word timestamps), `gemini` and `openai` (API key, estimated timestamps)."""
from __future__ import annotations

import array
import asyncio
import base64
import hashlib
import json
import math
import os
import re
import subprocess
import time
import unicodedata
import urllib.request
import wave
from dataclasses import dataclass, field
from pathlib import Path

from . import env, ffmpeg
from .timing import Word, fallback_words

VOICES = {
    "hoaimy": "vi-VN-HoaiMyNeural",   # nữ
    "namminh": "vi-VN-NamMinhNeural",  # nam
}
# tramai.net voice identified (Gemini audio A/B, 99%): Google Gemini TTS "Aoede", model gemini-3.1-flash-tts-preview,
# plain text (no style prompt). Male voice in their tech videos: see DEFAULT_MALE.
DEFAULT_NAMES = {"edge": "vi-VN-HoaiMyNeural", "gemini": "Aoede", "openai": "nova", "fpt": "banmai"}
DEFAULT_MALE = {"edge": "vi-VN-NamMinhNeural", "gemini": "Charon", "openai": "onyx", "fpt": "minhquang"}
GEMINI_DEFAULT_STYLE = None
FPT_VOICES = {"banmai": "nữ Bắc", "thuminh": "nữ Bắc", "myan": "nữ Trung", "lannhi": "nữ Nam", "linhsan": "nữ Nam",
              "leminh": "nam Bắc", "giahuy": "nam Trung", "minhquang": "nam Nam"}


def pick_provider(requested: str | None) -> str:
    """'auto' -> gemini when GEMINI_API_KEY is set (closest to tramai.net voices), else edge (always free)."""
    p = (requested or "auto").lower()
    if p != "auto":
        return p
    return "gemini" if env.get("GEMINI_API_KEY") else "edge"
EDGE_VI_VOICES = {"vi-VN-HoaiMyNeural": "nữ, trẻ, rõ ràng (mặc định)", "vi-VN-NamMinhNeural": "nam, trầm ấm"}
GEMINI_TTS_MODEL = "gemini-3.1-flash-tts-preview"   # the generation tramai.net videos match; falls back to 2.5 below
GEMINI_TTS_FALLBACK = "gemini-2.5-flash-preview-tts"
GEMINI_VOICES = ("Kore", "Puck", "Zephyr", "Charon", "Fenrir", "Aoede", "Leda", "Orus")
OPENAI_TTS_MODEL = "gpt-4o-mini-tts"
OPENAI_VOICES = ("alloy", "ash", "coral", "echo", "fable", "nova", "onyx", "sage", "shimmer")
ENVELOPE_RATE = 20   # amplitude samples per second, used by waveform templates


class TTSError(RuntimeError):
    pass


@dataclass
class TTSResult:
    audio: Path
    duration: float
    words: list[Word]
    cached: bool
    boundaries: bool   # True when timestamps came from the engine, False when estimated
    envelope: list[float] = field(default_factory=list)

    @property
    def mp3(self) -> Path:   # historical name
        return self.audio


def resolve_voice(name: str) -> str:
    return VOICES.get(name.lower().strip(), name)


def cache_key(text: str, voice: str, rate: str, pitch: str, provider: str = "edge", extra: str = "") -> str:
    if provider == "edge" and not extra.strip("|"):
        h = hashlib.sha1(f"{voice}|{rate}|{pitch}|{text}".encode("utf-8")).hexdigest()   # v0.1 layout
    else:
        h = hashlib.sha1(f"{provider}|{voice}|{rate}|{pitch}|{extra}|{text}".encode("utf-8")).hexdigest()
    return h[:16]


_PUNCT = re.compile(r"[^\w]+", re.UNICODE)


def _norm(token: str) -> str:
    token = unicodedata.normalize("NFC", token).lower()
    return _PUNCT.sub("", token)


def align_words(tokens: list[str], boundaries: list[Word], duration: float) -> list[Word]:
    """Map engine word boundaries onto the script's whitespace tokens (keeps punctuation in text).

    Boundary texts usually equal the tokens minus punctuation. Tokens the engine skipped or
    re-spelled (numbers, abbreviations) get times interpolated between their neighbours.
    """
    if not tokens:
        return []
    if not boundaries:
        return fallback_words(" ".join(tokens), duration)
    assigned: list[Word | None] = [None] * len(tokens)
    i = 0
    for b in boundaries:
        target = _norm(b.text)
        if not target:
            continue
        found = None
        for j in range(i, min(i + 6, len(tokens))):
            if _norm(tokens[j]) == target:
                found = j
                break
        if found is None:
            continue            # engine re-spelled a token (numbers, acronyms): interpolate later
        assigned[found] = Word(tokens[found], b.t0, b.t1)
        i = found + 1
    if not any(assigned):
        return fallback_words(" ".join(tokens), duration)
    result: list[Word] = []
    n = len(tokens)
    k = 0
    while k < n:
        if assigned[k] is not None:
            result.append(assigned[k])  # type: ignore[arg-type]
            k += 1
            continue
        start_gap = k
        while k < n and assigned[k] is None:
            k += 1
        prev_end = result[-1].t1 if result else 0.0
        next_start = assigned[k].t0 if k < n else duration  # type: ignore[union-attr]
        if next_start < prev_end:
            next_start = prev_end
        gap_tokens = tokens[start_gap:k]
        weights = [len(t) + 1 for t in gap_tokens]
        total_w = float(sum(weights))
        t = prev_end
        for tok, w in zip(gap_tokens, weights):
            dt = (next_start - prev_end) * w / total_w
            result.append(Word(tok, round(t, 3), round(t + dt, 3)))
            t += dt
    return result


_SENT_END = re.compile(r"[.!?…]$")


def align_by_pauses(tokens: list[str], audio: Path, duration: float, min_gap: float = 0.28) -> list[Word]:
    """Sentence-level alignment without any speech model: map each sentence of the script to the n-th
    speech segment between silences, then spread words by length inside the sentence. Used for voices that
    return no word timestamps (Gemini/FPT) when whisper is unavailable. Falls back to proportional spread."""
    if not tokens:
        return []
    sentences: list[list[str]] = [[]]
    for tok in tokens:
        sentences[-1].append(tok)
        if _SENT_END.search(tok):
            sentences.append([])
    sentences = [s for s in sentences if s]
    silences = [(s, e) for s, e in detect_silences(audio, min_gap, -38) if s > 0.1 and e < duration - 0.1]
    if len(sentences) < 2 or len(silences) < len(sentences) - 1:
        return fallback_words(" ".join(tokens), duration)
    # more pauses than sentence boundaries (commas, breaths): keep the N-1 longest as sentence boundaries
    keep = sorted(sorted(silences, key=lambda p: p[1] - p[0], reverse=True)[:len(sentences) - 1])
    segments: list[tuple[float, float]] = []
    cursor = 0.0
    for s, e in keep:
        segments.append((cursor, s))
        cursor = e
    segments.append((cursor, duration))
    out: list[Word] = []
    for sent, (a, b) in zip(sentences, segments):
        weights = [len(t) + 1 for t in sent]
        total = float(sum(weights))
        t = a
        for tok, w in zip(sent, weights):
            dt = (b - a) * w / total
            out.append(Word(tok, round(t, 3), round(t + dt, 3)))
            t += dt
    return out


def envelope(audio: Path, rate: int = ENVELOPE_RATE) -> list[float]:
    """RMS loudness per 1/rate second, normalised to 0..1 (for waveform / talking-head templates)."""
    sr = 8000
    cmd = [ffmpeg.ffmpeg_bin(), "-v", "error", "-i", str(audio), "-ac", "1", "-ar", str(sr), "-f", "s16le", "-"]
    proc = subprocess.run(cmd, capture_output=True)
    if proc.returncode != 0:
        return []
    samples = array.array("h")
    samples.frombytes(proc.stdout[: len(proc.stdout) - len(proc.stdout) % 2])
    win = sr // rate
    out: list[float] = []
    for i in range(0, len(samples), win):
        chunk = samples[i:i + win]
        if not chunk:
            break
        out.append(math.sqrt(sum(s * s for s in chunk) / len(chunk)))
    peak = max(out) if out else 0.0
    return [round(v / peak, 2) if peak else 0.0 for v in out]


# ---------------------------------------------------------------- providers

async def _edge_stream(text: str, voice: str, rate: str, pitch: str) -> tuple[bytes, list[Word]]:
    import edge_tts

    communicate = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary")
    audio = bytearray()
    words: list[Word] = []
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            audio += chunk["data"]
        elif chunk["type"] == "WordBoundary":
            t0 = chunk["offset"] / 1e7
            words.append(Word(chunk["text"], round(t0, 3), round(t0 + chunk["duration"] / 1e7, 3)))
    if not audio:
        raise TTSError("edge-tts returned no audio")
    return bytes(audio), words


def _edge(text: str, voice: str, rate: str, pitch: str, retries: int, log) -> tuple[bytes, str, list[Word]]:
    last_error: Exception | None = None
    for attempt in range(retries):
        try:
            audio, boundaries = asyncio.run(_edge_stream(text, voice, rate, pitch))
            return audio, ".mp3", boundaries
        except Exception as exc:  # noqa: BLE001 - network/service flakiness, retry
            last_error = exc
            if log:
                log(f"  tts retry {attempt + 1}/{retries}: {type(exc).__name__}")
            # the Edge endpoint often refuses the first few connections, then serves everything quickly
            time.sleep(min(6.0, 1.5 + 1.5 * attempt))
    raise TTSError(f"edge-tts failed after {retries} attempts: {last_error}")


def _post_json(url: str, headers: dict[str, str], body: dict, timeout: int = 120) -> bytes:
    req = urllib.request.Request(url, data=json.dumps(body).encode("utf-8"),
                                 headers={"Content-Type": "application/json", **headers})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:  # noqa: S310
            return resp.read()
    except urllib.error.HTTPError as exc:  # type: ignore[attr-defined]
        detail = exc.read().decode("utf-8", "replace")[:400]
        raise TTSError(f"HTTP {exc.code} từ {url.split('?')[0]}: {detail}") from exc


def _gemini(text: str, voice: str, style: str | None, model: str | None) -> tuple[bytes, str, list[Word]]:
    key = env.get("GEMINI_API_KEY")
    if not key:
        raise TTSError("voice.provider = gemini cần biến môi trường GEMINI_API_KEY (miễn phí tại aistudio.google.com)")
    prompt = f"{style.strip()}: {text}" if style else text
    body = {"contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice or "Kore"}}}}}
    models = [model] if model else [GEMINI_TTS_MODEL, GEMINI_TTS_FALLBACK]
    payload = None
    last: Exception | None = None
    for m_name in models:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{m_name}:generateContent"
        try:
            payload = json.loads(_post_json(url, {"x-goog-api-key": key}, body))
            break
        except TTSError as exc:
            last = exc
            if "HTTP 429" in str(exc) or "HTTP 404" in str(exc):
                continue          # quota or model retired: try the next model
            raise
    if payload is None:
        raise TTSError(str(last))
    for part in payload["candidates"][0]["content"]["parts"]:
        inline = part.get("inlineData")
        if inline:
            pcm = base64.b64decode(inline["data"])
            mime = inline.get("mimeType", "audio/L16;codec=pcm;rate=24000")
            m = re.search(r"rate=(\d+)", mime)
            sr = int(m.group(1)) if m else 24000
            import io
            buf = io.BytesIO()
            with wave.open(buf, "wb") as w:
                w.setnchannels(1)
                w.setsampwidth(2)
                w.setframerate(sr)
                w.writeframes(pcm)
            return buf.getvalue(), ".wav", []
    raise TTSError("Gemini không trả về audio")


def _openai(text: str, voice: str, style: str | None, model: str | None, speed: float) -> tuple[bytes, str, list[Word]]:
    key = env.get("OPENAI_API_KEY")
    if not key:
        raise TTSError("voice.provider = openai cần biến môi trường OPENAI_API_KEY")
    body = {"model": model or OPENAI_TTS_MODEL, "voice": voice or "alloy", "input": text,
            "response_format": "mp3", "speed": speed}
    if style:
        body["instructions"] = style
    data = _post_json("https://api.openai.com/v1/audio/speech", {"Authorization": f"Bearer {key}"}, body)
    return data, ".mp3", []


def _multipart(fields: dict[str, str], file_field: str, filename: str, blob: bytes, mime: str) -> tuple[bytes, str]:
    boundary = "----vidgen" + hashlib.sha1(blob[:64]).hexdigest()[:12]
    out = bytearray()
    for k, v in fields.items():
        out += f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
    out += f'--{boundary}\r\nContent-Disposition: form-data; name="{file_field}"; filename="{filename}"\r\nContent-Type: {mime}\r\n\r\n'.encode()
    out += blob + f"\r\n--{boundary}--\r\n".encode()
    return bytes(out), f"multipart/form-data; boundary={boundary}"


def whisper_words(blob: bytes, ext: str, language: str = "vi") -> list[Word]:
    """Word timestamps from OpenAI whisper-1 (aligns subtitles for gemini/openai voices). Best effort."""
    key = env.get("OPENAI_API_KEY")
    if not key:
        return []
    body, ctype = _multipart({"model": "whisper-1", "response_format": "verbose_json", "language": language,
                              "timestamp_granularities[]": "word"}, "file", f"voice{ext}", blob,
                             "audio/mpeg" if ext == ".mp3" else "audio/wav")
    req = urllib.request.Request("https://api.openai.com/v1/audio/transcriptions", data=body,
                                 headers={"Authorization": f"Bearer {key}", "Content-Type": ctype})
    try:
        with urllib.request.urlopen(req, timeout=120) as resp:  # noqa: S310
            payload = json.loads(resp.read().decode("utf-8"))
    except Exception:  # noqa: BLE001 - alignment is optional
        return []
    return [Word(str(w.get("word", "")).strip(), round(float(w["start"]), 3), round(float(w["end"]), 3))
            for w in payload.get("words") or [] if w.get("word")]


def _fpt(text: str, voice: str, rate: str) -> tuple[bytes, str, list[Word]]:
    """FPT.AI TTS (free plan 100k chars/month): https://api.fpt.ai/hmi/tts/v5, returns an async mp3 URL."""
    key = env.get("FPT_API_KEY")
    if not key:
        raise TTSError("voice.provider = fpt cần biến môi trường FPT_API_KEY (đăng ký miễn phí tại fpt.ai, 100.000 ký tự/tháng)")
    m = re.match(r"([+-]?\d+)%", rate.strip())
    speed = max(-3, min(3, int(round(int(m.group(1)) / 10)))) if m else 0
    req = urllib.request.Request("https://api.fpt.ai/hmi/tts/v5", data=text.encode("utf-8"),
                                 headers={"api-key": key, "voice": voice or "banmai", "speed": str(speed), "format": "mp3",
                                          "Content-Type": "text/plain; charset=utf-8"})
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:  # noqa: S310
            payload = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:  # type: ignore[attr-defined]
        raise TTSError(f"FPT.AI HTTP {exc.code}: {exc.read().decode('utf-8', 'replace')[:200]}") from exc
    url = payload.get("async")
    if not url or int(payload.get("error", 0)) not in (0, 200):
        raise TTSError(f"FPT.AI trả lỗi: {payload}")
    for _ in range(30):                      # the mp3 appears at the URL after a few seconds
        time.sleep(2)
        try:
            with urllib.request.urlopen(url, timeout=60) as resp:  # noqa: S310
                data = resp.read()
            if data[:3] == b"ID3" or data[:2] in (b"\xff\xfb", b"\xff\xf3", b"\xff\xf2"):
                return data, ".mp3", []
        except urllib.error.HTTPError:
            continue
    raise TTSError("FPT.AI: không lấy được file mp3 sau 60 giây")


def _rate_to_speed(rate: str) -> float:
    m = re.match(r"([+-]?\d+)%", rate.strip())
    return round(1.0 + int(m.group(1)) / 100.0, 2) if m else 1.0


def detect_silences(audio: Path, min_len: float, noise_db: int = -40) -> list[tuple[float, float]]:
    cmd = [ffmpeg.ffmpeg_bin(), "-v", "info", "-i", str(audio), "-af", f"silencedetect=noise={noise_db}dB:d={min_len}", "-f", "null", "-"]
    out = subprocess.run(cmd, capture_output=True, text=True).stderr
    starts = [float(m) for m in re.findall(r"silence_start: ([0-9.]+)", out)]
    ends = [float(m) for m in re.findall(r"silence_end: ([0-9.]+)", out)]
    return list(zip(starts, ends))


def compress_pauses(audio: Path, words: list[Word], duration: float, out_wav: Path, keep: float = 0.42,
                    noise_db: int = -40) -> tuple[Path, list[Word], float]:
    """Shorten every silence longer than `keep`+0.1 s down to `keep` (broadcast-style pacing) and shift word times.

    Edge voices pause ~1 s after every full stop; tramai.net videos pause ~0.4 s. Returns (wav, words, duration).
    """
    silences = [(s, e) for s, e in detect_silences(audio, keep + 0.1, noise_db) if e - s > keep + 0.05]
    if not silences:
        return audio, words, duration
    removed: list[tuple[float, float]] = [(s + keep / 2, e - keep / 2) for s, e in silences]
    # kept segments
    segments: list[tuple[float, float]] = []
    cursor = 0.0
    for a, b in removed:
        segments.append((cursor, a))
        cursor = b
    segments.append((cursor, duration))
    parts = ";".join(f"[0:a]atrim=start={a:.3f}:end={b:.3f},asetpts=PTS-STARTPTS[s{i}]" for i, (a, b) in enumerate(segments))
    concat = "".join(f"[s{i}]" for i in range(len(segments))) + f"concat=n={len(segments)}:v=0:a=1[out]"
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    ffmpeg.run(["-i", str(audio), "-filter_complex", parts + ";" + concat, "-map", "[out]", "-c:a", "pcm_s16le", str(out_wav)])

    def shift(t: float) -> float:
        cut = 0.0
        for a, b in removed:
            if t >= b:
                cut += b - a
            elif t > a:
                cut += t - a          # inside a removed gap: clamp to its start
                break
            else:
                break
        return round(max(0.0, t - cut), 3)

    new_words = [Word(w.text, shift(w.t0), max(shift(w.t0), shift(w.t1))) for w in words]
    return out_wav, new_words, ffmpeg.probe_duration(out_wav)


def synthesize_script(items: list[tuple[str, str]], voice: str, out_dir: Path, rate: str = "+0%", pitch: str = "+0Hz",
                      log=None, provider: str = "edge", style: str | None = None, model: str | None = None,
                      align: bool = True, pause: float | None = 0.42) -> dict[str, TTSResult]:
    """Read the WHOLE script in one pass (natural flow across scenes, 1 API request), then cut per scene.

    items: [(scene_id, narration)]. Cuts are placed halfway through the pause between the last word of a
    scene and the first word of the next, so nothing is clipped. Returns one TTSResult per scene id.
    """
    texts = [t.strip() for _, t in items]
    # join with a plain space: paragraph breaks make Edge pause ~1 s, sentence punctuation only ~0.4 s
    full = " ".join(t if t.endswith((".", "!", "?", "…")) else t + "." for t in texts)
    whole = synthesize(full, voice, out_dir, rate, pitch, log=log, provider=provider, style=style, model=model, align=align)
    counts = [len(t.split()) for t in texts]
    words = whole.words
    if len(words) != sum(counts):
        raise TTSError(f"continuous mode: {len(words)} words for {sum(counts)} tokens")
    audio_src, total = whole.audio, whole.duration
    if pause:
        tight = out_dir / f"{whole.audio.stem}-tight2.wav"
        meta = out_dir / f"{whole.audio.stem}-tight2.json"
        if tight.exists() and meta.exists():
            data = json.loads(meta.read_text(encoding="utf-8"))
            audio_src, total = tight, data["duration"]
            words = [Word(w["text"], w["t0"], w["t1"]) for w in data["words"]]
        else:
            audio_src, words, total = compress_pauses(whole.audio, words, whole.duration, tight, keep=float(pause))
            meta.write_text(json.dumps({"duration": total, "words": [{"text": w.text, "t0": w.t0, "t1": w.t1} for w in words]},
                                       ensure_ascii=False), encoding="utf-8")
        if log:
            log(f"  nén khoảng lặng > {pause:.2f}s: {whole.duration:.1f}s -> {total:.1f}s")
    whole = TTSResult(audio_src, total, words, whole.cached, whole.boundaries, whole.envelope)
    results: dict[str, TTSResult] = {}
    idx = 0
    for i, (sid, _text) in enumerate(items):
        n = counts[i]
        ws = words[idx:idx + n]
        prev_end = words[idx - 1].t1 if idx > 0 else 0.0
        next_start = words[idx + n].t0 if idx + n < len(words) else whole.duration
        idx += n
        if not ws:
            raise TTSError(f"continuous mode: scene '{sid}' has no words")
        cut0 = 0.0 if i == 0 else round((prev_end + ws[0].t0) / 2, 3)
        cut1 = whole.duration if i == len(items) - 1 else round((ws[-1].t1 + next_start) / 2, 3)
        part = out_dir / f"{whole.audio.stem}-p{i:02d}.wav"
        if not part.exists():
            ffmpeg.run(["-ss", f"{cut0:.3f}", "-to", f"{cut1:.3f}", "-i", str(whole.audio), "-c:a", "pcm_s16le", str(part)])
        shifted = [Word(w.text, round(max(0.0, w.t0 - cut0), 3), round(max(0.0, w.t1 - cut0), 3)) for w in ws]
        results[sid] = TTSResult(part, round(cut1 - cut0, 3), shifted, cached=whole.cached, boundaries=whole.boundaries,
                                 envelope=envelope(part))
    return results


def synthesize(text: str, voice: str, out_dir: Path, rate: str = "+0%", pitch: str = "+0Hz",
               retries: int = 8, log=None, provider: str = "edge", style: str | None = None,
               model: str | None = None, align: bool = True) -> TTSResult:
    """Synthesize `text` (cached by content). Word timestamps are in seconds (estimated for non-edge providers)."""
    provider = pick_provider(provider)
    if not voice or voice.lower() in ("auto", "default"):
        voice = DEFAULT_NAMES.get(provider, "")
    voice = resolve_voice(voice) if provider == "edge" else voice
    if provider == "gemini" and not style and GEMINI_DEFAULT_STYLE:
        style = GEMINI_DEFAULT_STYLE
    out_dir.mkdir(parents=True, exist_ok=True)
    key = cache_key(text, voice, rate, pitch, provider, f"{style or ''}|{model or ''}")
    meta = out_dir / f"{key}.json"
    if meta.exists():
        data = json.loads(meta.read_text(encoding="utf-8"))
        audio = out_dir / data.get("file", f"{key}.mp3")
        if audio.exists():
            words = [Word(w["text"], w["t0"], w["t1"]) for w in data["words"]]
            if provider != "edge" and not data.get("whisper") and align:
                words = align_by_pauses(text.split(), audio, data["duration"])   # cheap; benefits from aligner updates
            return TTSResult(audio, data["duration"], words, cached=True, boundaries=data.get("boundaries", True),
                             envelope=data.get("envelope") or envelope(audio))

    if provider == "edge":
        blob, ext, boundaries = _edge(text, voice, rate, pitch, retries, log)
    elif provider == "gemini":
        blob, ext, boundaries = _gemini(text, voice, style, model)
    elif provider == "openai":
        blob, ext, boundaries = _openai(text, voice, style, model, _rate_to_speed(rate))
    elif provider == "fpt":
        blob, ext, boundaries = _fpt(text, voice, rate)
    else:
        raise TTSError(f"voice.provider '{provider}' không hỗ trợ (auto | edge | gemini | openai | fpt)")

    audio = out_dir / f"{key}{ext}"
    audio.write_bytes(blob)
    duration = ffmpeg.probe_duration(audio)
    used_whisper = False
    if not boundaries and align and provider != "edge":
        boundaries = whisper_words(blob, ext)      # word-accurate when OPENAI_API_KEY is set
        used_whisper = bool(boundaries)
        if log and boundaries:
            log(f"  căn chỉnh từng từ bằng whisper-1: {len(boundaries)} từ")
        if not boundaries:
            boundaries = align_by_pauses(text.split(), audio, duration)   # sentence-accurate, no model needed
            if log:
                log("  căn phụ đề theo khoảng lặng giữa các câu (không có mốc từ từ engine)")
    tokens = text.split()
    words = align_words(tokens, boundaries, duration)
    env = envelope(audio)
    meta.write_text(json.dumps({
        "text": text, "voice": voice, "provider": provider, "rate": rate, "pitch": pitch, "file": audio.name,
        "duration": duration, "boundaries": bool(boundaries), "whisper": used_whisper, "envelope": env,
        "words": [{"text": w.text, "t0": w.t0, "t1": w.t1} for w in words],
    }, ensure_ascii=False), encoding="utf-8")
    return TTSResult(audio, duration, words, cached=False, boundaries=bool(boundaries), envelope=env)
