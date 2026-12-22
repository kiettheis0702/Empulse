"""Text-to-speech providers: `edge` (free, word timestamps), `gemini` and `openai` (API key, estimated timestamps)."""
from __future__ import annotations

import array
import asyncio
import base64
import hashlib
import http.client
import json
import math
import os
import re
import shutil
import subprocess
import sys
import time
import unicodedata
import urllib.error
import urllib.request
import wave
from dataclasses import dataclass, field
from email.utils import parsedate_to_datetime
from pathlib import Path

from voicecard.card import has_card, load_card, tuning_fingerprint
from voicecard.resolve import resolve_voice as resolve_studio_voice
from voicecard.studio_voices import studio_shortcut
from voicecard.terms import TermError, load_terms

from . import env, ffmpeg
from .timing import Word, fallback_words
from .voice_markup import SPEAKER_PREFIX, ensure_terminal_punct, has_voice_markup, strip_voice_markup

VOICES = {
    "hoaimy": "vi-VN-HoaiMyNeural",   # nữ
    "namminh": "vi-VN-NamMinhNeural",  # nam
}
# Reference-inspired voice choices; the provider/model used by third-party videos is unverified.
# These defaults describe this pipeline, not a measured percentage of voice similarity.
DEFAULT_NAMES = {
    "edge": "vi-VN-HoaiMyNeural",
    "gemini": "Aoede",
    "openai": "nova",
    "fpt": "banmai",
    "studio": "empire-nam",
    "voxcpm2": "empire-nam",
    # VieNeu presets (vieneu-*) are CC BY-NC 4.0: never the default of a pipeline that publishes videos.
    "vieneu": "empire-nam",
}
DEFAULT_MALE = {
    "edge": "vi-VN-NamMinhNeural",
    "gemini": "Charon",
    "openai": "onyx",
    "fpt": "minhquang",
    "studio": "empire-nam",
    "voxcpm2": "empire-nam",
    "vieneu": "empire-nam",
}
GEMINI_DEFAULT_STYLE = None
# The local ViVoice Studio server runs Best-of-N + Whisper on one GPU; long scripts can take many minutes.
STUDIO_SERVER_TIMEOUT = 3600
FPT_VOICES = {"banmai": "nữ Bắc", "thuminh": "nữ Bắc", "myan": "nữ Trung", "lannhi": "nữ Nam", "linhsan": "nữ Nam",
              "leminh": "nam Bắc", "giahuy": "nam Trung", "minhquang": "nam Nam"}


def pick_provider(requested: str | None) -> str:
    """'auto' -> Gemini when GEMINI_API_KEY is set, otherwise the no-key Edge provider."""
    p = (requested or "auto").lower()
    if p != "auto":
        return p
    return "gemini" if env.get("GEMINI_API_KEY") else "edge"
EDGE_VI_VOICES = {"vi-VN-HoaiMyNeural": "nữ, trẻ, rõ ràng (mặc định)", "vi-VN-NamMinhNeural": "nam, trầm ấm"}
GEMINI_TTS_MODEL = "gemini-3.1-flash-tts-preview"   # pipeline default; may fall back to 2.5 below
GEMINI_TTS_FALLBACK = "gemini-2.5-flash-preview-tts"
GEMINI_VOICES = ("Kore", "Puck", "Zephyr", "Charon", "Fenrir", "Aoede", "Leda", "Orus")
OPENAI_TTS_MODEL = "gpt-4o-mini-tts"
OPENAI_VOICES = ("alloy", "ash", "coral", "echo", "fable", "nova", "onyx", "sage", "shimmer")
ENVELOPE_RATE = 20   # amplitude samples per second, used by waveform templates
ALIGNMENT_VERSION = "pause-dp4"  # changing derived timing must never reuse old scene cuts
PAUSE_CACHE_VERSION = 3


class TTSError(RuntimeError):
    def __init__(self, message: str, *, status_code: int | None = None):
        super().__init__(message)
        self.status_code = status_code


@dataclass
class TTSResult:
    audio: Path
    duration: float
    words: list[Word]
    cached: bool
    boundaries: bool   # True when timestamps came from the engine, False when estimated
    envelope: list[float] = field(default_factory=list)
    provider: str = ""
    voice: str = ""
    model: str | None = None
    alignment: str = "unknown"
    studio_report: dict | None = None

    @property
    def mp3(self) -> Path:   # historical name
        return self.audio


STUDIO_PROVIDERS = ("studio", "voxcpm2", "vieneu")
STUDIO_FP_VERSION = "3"   # bump when voice_studio synthesis logic changes
_WARNED_NON_STUDIO_MARKUP: set[str] = set()


def _studio_root() -> Path:
    return Path(env.get("VOICE_STUDIO_ROOT") or r"D:\AI\VoiceStudio")


def _mtime(p: Path) -> int:
    try:
        return p.stat().st_mtime_ns
    except OSError:
        return 0


def _studio_fingerprint(text: str, voice: str, *, terms=None, packs=(), project=None) -> str:
    """File-stat fingerprint of lexicon, voice profile, reference/prompt WAVs, and LoRA weights."""
    root = _studio_root()
    spk_matches = re.findall(
        r"\[\s*(?:voice\s*:\s*([\w-]+)|[^:\]\n]{1,28}\s*:\s*([A-Za-z][\w-]*))\s*\]",
        text,
        flags=re.IGNORECASE,
    )
    ids = {voice} | {(a or b) for a, b in spk_matches if (a or b)}
    ids = {studio_shortcut(i, root / "voices") or i for i in ids if i}
    lex_env = env.get("VOICE_STUDIO_LEXICON")
    lex_path = Path(lex_env) if lex_env else (root / "custom_lexicon.json")
    parts = [STUDIO_FP_VERSION, str(_mtime(root / "custom_lexicon.json")), str(_mtime(lex_path))]
    try:
        readings = load_terms(terms, packs)
    except TermError as exc:
        raise TTSError(str(exc)) from exc
    if readings.fingerprint:
        parts.append("terms:" + readings.fingerprint)
    state = root / "state" / "lexicon.json"
    if state.is_file():
        parts.append(f"lexicon:{project or ''}:{hashlib.sha1(state.read_bytes()).hexdigest()}")
    for vid in sorted(i for i in ids if i):
        d = root / "voices" / vid
        parts += [
            vid,
            f"tuning:{tuning_fingerprint(load_card(root / 'voices', vid))}",
            str(_mtime(d / "lexicon.json")),
            str(_mtime(d / "profile.json")),
            str(_mtime(d / "prompt_48k.wav")),
            str(_mtime(d / "reference_48k.wav")),
        ]
        try:
            for bank_wav in sorted([*d.glob("prompt_*_48k.wav"), *(d / "prompts").glob("*_48k.wav")]):
                parts.append(f"{bank_wav.name}:{_mtime(bank_wav)}")
        except OSError:
            pass
        for lora in (
            root / "loras" / vid / "lora_weights.safetensors",
            root / "loras" / vid / "training_report.json",
            root / "loras" / vid / "APPROVED",
            root / "loras" / vid / "README-QA-FAILED.txt",
            root / "loras" / "vn-bilingual-base" / "lora_weights.safetensors",
            root / "loras" / "vn-bilingual-base" / "training_report.json",
            root / "loras" / "vn-bilingual-base" / "APPROVED",
            root / "loras" / "vn-bilingual-base" / "README-QA-FAILED.txt",
        ):
            parts.append(str(_mtime(lora)))
    return hashlib.sha1("|".join(parts).encode("utf-8")).hexdigest()[:12]


def resolve_voice(name: str) -> str:
    return VOICES.get(name.lower().strip(), name)


def cache_key(text: str, voice: str, rate: str, pitch: str, provider: str = "edge", extra: str = "") -> str:
    if provider == "edge" and not extra.strip("|"):
        h = hashlib.sha1(f"{voice}|{rate}|{pitch}|{text}".encode("utf-8")).hexdigest()   # v0.1 layout
    else:
        h = hashlib.sha1(f"{provider}|{voice}|{rate}|{pitch}|{extra}|{text}".encode("utf-8")).hexdigest()
    return h[:16]


def tts_cache_key(
    text: str,
    voice: str,
    rate: str,
    pitch: str,
    provider: str = "edge",
    style: str | None = None,
    model: str | None = None,
    *, terms=None, packs=(), project=None,
) -> str:
    """Compute effective cache key matching `synthesize()` (including studio fingerprint & markup handling)."""
    prov = pick_provider(provider)
    if not voice or voice.lower() in ("auto", "default"):
        voice = DEFAULT_NAMES.get(prov, "")
    voice = resolve_voice(voice) if prov == "edge" else voice
    if prov == "gemini" and not style and GEMINI_DEFAULT_STYLE:
        style = GEMINI_DEFAULT_STYLE
    is_studio = prov in STUDIO_PROVIDERS
    eff_pitch = "+0Hz" if is_studio else pitch
    key_text = text if is_studio else strip_voice_markup(text)
    extra = f"{style or ''}|{model or ''}"
    if is_studio:
        extra += "|" + _studio_fingerprint(text, voice, terms=terms, packs=packs, project=project)
    return cache_key(key_text, voice, rate, eff_pitch, prov, extra)


_PUNCT = re.compile(r"[^\w]+", re.UNICODE)


def _norm(token: str) -> str:
    token = unicodedata.normalize("NFC", token).lower()
    return _PUNCT.sub("", token)


def align_words(tokens: list[str], boundaries: list[Word], duration: float) -> list[Word]:
    """Map engine word boundaries onto the script's whitespace tokens (keeps punctuation in text).

    Boundary texts usually equal the tokens minus punctuation. Tokens the engine skipped or
    re-spelled (numbers, abbreviations) get times interpolated between their neighbours.
    """
    if not tokens or duration <= 0:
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


_CLAUSE_END = re.compile(r"[,;:\u2014\u2013]$")


def _dp_match(expected: list[float], strong: bool, silences: list[tuple[int, float, float]], win: float,
              skip_b: float) -> dict[int, int]:
    """Monotone assignment of boundaries (with expected times) to silences [(orig index, start, end)] by DP.
    Returns {boundary k: original silence index}."""
    M, K = len(expected), len(silences)
    if not M or not K:
        return {}
    INF = float("inf")
    dp = [[INF] * (K + 1) for _ in range(M + 1)]
    back: list[list[tuple[int, int] | None]] = [[None] * (K + 1) for _ in range(M + 1)]
    dp[0][0] = 0.0
    for k in range(M + 1):
        for j in range(K + 1):
            cur = dp[k][j]
            if cur == INF:
                continue
            if k < M and cur + skip_b < dp[k + 1][j]:
                dp[k + 1][j] = cur + skip_b; back[k + 1][j] = (k, j)
            if j < K:
                _, s0, e0 = silences[j]
                skip_s = (0.1 + 0.7 * min((e0 - s0) / 0.8, 1.0)) if strong else (0.05 + 0.2 * min((e0 - s0) / 0.5, 1.0))
                if cur + skip_s < dp[k][j + 1]:
                    dp[k][j + 1] = cur + skip_s; back[k][j + 1] = (k, j)
            if k < M and j < K:
                _, s0, e0 = silences[j]
                d = abs(expected[k] - (s0 + e0) / 2)
                if d <= win:
                    bonus = 0.5 * min((e0 - s0) / 0.8, 1.0) if strong else 0.2 * min((e0 - s0) / 0.5, 1.0)
                    cost = (d / win) ** 2 - bonus
                    if cur + cost < dp[k + 1][j + 1]:
                        dp[k + 1][j + 1] = cur + cost; back[k + 1][j + 1] = (k, j)
    match: dict[int, int] = {}
    k, j = M, K
    while (k, j) != (0, 0):
        pk, pj = back[k][j]
        if pk == k - 1 and pj == j - 1:
            match[k - 1] = silences[j - 1][0]
        k, j = pk, pj
    return match


def align_by_pauses(tokens: list[str], audio: Path, duration: float, min_gap: float = 0.28) -> list[Word]:
    """Alignment without any speech model, for voices that return no word timestamps (Gemini/FPT) when whisper is
    unavailable. Sentence ends are matched to silences by a monotone DP (prior: the N longest pauses blended with the
    proportional position), then clause commas are matched to the remaining pauses between those anchors; words are
    spread by length inside each anchored segment. Falls back to a proportional spread when nothing matches."""
    if not tokens or duration <= 0:
        return []
    cum = [0]
    for tok in tokens:
        cum.append(cum[-1] + len(tok) + 1)
    total_chars = float(cum[-1])
    strong_b = [i + 1 for i, tok in enumerate(tokens[:-1]) if _SENT_END.search(tok)]
    weak_b = [i + 1 for i, tok in enumerate(tokens[:-1]) if not _SENT_END.search(tok) and _CLAUSE_END.search(tok)]
    silences = [(s, e) for s, e in detect_silences(audio, min_gap, -38) if s > 0.1 and e < duration - 0.1]
    if not (strong_b or weak_b) or not silences:
        return fallback_words(" ".join(tokens), duration)
    prop = lambda i: cum[i] / total_chars * duration  # noqa: E731
    anchors: dict[int, tuple[float, float]] = {}      # token index -> (silence start, silence end)
    if strong_b:
        n = len(strong_b)
        longest = sorted(sorted(silences, key=lambda q: q[1] - q[0], reverse=True)[:n])
        prior = [(a + b) / 2 for a, b in longest] if len(longest) == n else [prop(i) for i in strong_b]
        expected = [0.5 * (pr + prop(i)) for pr, i in zip(prior, strong_b)]
        pool = [(j, s0, e0) for j, (s0, e0) in enumerate(silences)]
        m = _dp_match(expected, True, pool, 1.5, 1.5)
        if m:  # second pass with expectations interpolated between matched anchors
            pts = [(0.0, 0.0)] + sorted((float(cum[strong_b[k]]), sum(silences[j]) / 2) for k, j in m.items()) + [(total_chars, duration)]
            def interp(c: float) -> float:
                for (c0, t0), (c1, t1) in zip(pts, pts[1:]):
                    if c <= c1:
                        return t0 + (t1 - t0) * (c - c0) / max(c1 - c0, 1e-6)
                return duration
            m = _dp_match([interp(cum[i]) for i in strong_b], True, pool, 1.2, 1.5)
        for k, j in m.items():
            anchors[strong_b[k]] = silences[j]
    if weak_b:
        # Match clauses independently inside each pair of sentence anchors. A global
        # clause match can otherwise steal a silence on the wrong side of a sentence.
        sentence_anchors = [(0, (0.0, 0.0))] + sorted(anchors.items()) + [(len(tokens), (duration, duration))]
        for (i0, previous), (i1, following) in zip(sentence_anchors, sentence_anchors[1:]):
            local = [i for i in weak_b if i0 < i < i1]
            if not local:
                continue
            start, end = previous[1], following[0]
            pool = [(j, s0, e0) for j, (s0, e0) in enumerate(silences) if start <= s0 < e0 <= end]
            expected = [start + (end - start) * (cum[i] - cum[i0]) / (cum[i1] - cum[i0]) for i in local]
            for k, j in _dp_match(expected, False, pool, 0.8, 0.35).items():
                anchors[local[k]] = silences[j]
    if not anchors:
        return fallback_words(" ".join(tokens), duration)
    out: list[Word] = []
    tok_i, t_cursor = 0, 0.0
    for idx, (s0, e0) in sorted(anchors.items()) + [(len(tokens), (duration, duration))]:
        sent = tokens[tok_i:idx]
        if sent:
            # Sparse anchors can leave a very short interval. Stretching it to a
            # minimum per-word duration would overlap the next anchor or the audio end.
            a, b = t_cursor, min(duration, max(s0, t_cursor))
            weights = [len(t) + 1 for t in sent]
            total = float(sum(weights))
            t = a
            for tok, w in zip(sent, weights):
                dt = (b - a) * w / total
                out.append(Word(tok, round(t, 3), round(t + dt, 3)))
                t += dt
        tok_i, t_cursor = idx, max(e0, t_cursor)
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


def _retry_after(headers, detail: str) -> float:
    """HTTP Retry-After (seconds/date) and Google's JSON RetryInfo, in seconds."""
    delays = [0.0]
    value = headers.get("Retry-After") if headers else None
    if value:
        try:
            delays.append(float(value))
        except ValueError:
            try:
                delays.append(parsedate_to_datetime(value).timestamp() - time.time())
            except (ValueError, TypeError, OverflowError):
                pass
    for value in re.findall(r'"retryDelay"\s*:\s*"([0-9.]+)s"', detail):
        try:
            delays.append(float(value))
        except ValueError:
            pass
    return max(d for d in delays if math.isfinite(d))


def _fixed_quota(detail: str) -> bool:
    """Daily/disabled/billing quota will not recover during a short retry loop."""
    return bool(re.search(r"per.?day|daily|insufficient_quota|billing_hard_limit_reached|"
                          r'"quotaValue"\s*:\s*"?0(?:"|[,}])|limit:\s*0(?:\D|$)', detail, re.I))


def _post_json(url: str, headers: dict[str, str], body: dict, timeout: int = 120) -> bytes:
    """Retry transient service/transport failures four times before provider fallback.

    Permanent authentication/model errors and daily quota exhaustion fail immediately;
    rate-limit retry instructions longer than 30 seconds are left to the caller.
    """
    req = urllib.request.Request(url, data=json.dumps(body).encode("utf-8"),
                                 headers={"Content-Type": "application/json", **headers})
    endpoint = url.split("?")[0]
    for attempt in range(4):
        delay = float(2 ** attempt)
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:  # noqa: S310
                return resp.read()
        except urllib.error.HTTPError as exc:
            detail = exc.read().decode("utf-8", "replace")
            delay = max(delay, _retry_after(exc.headers, detail))
            retryable = exc.code in (408, 429, 500, 502, 503, 504)
            if exc.code == 429 and _fixed_quota(detail):
                retryable = False
            if not retryable or attempt == 3 or delay > 30:
                for name, value in headers.items():
                    if value and ("key" in name.lower() or name.lower() == "authorization"):
                        detail = detail.replace(value, "[redacted]").replace(value.removeprefix("Bearer "), "[redacted]")
                raise TTSError(f"HTTP {exc.code} từ {endpoint}: {detail[:400]}", status_code=exc.code) from None
        except (urllib.error.URLError, TimeoutError, ConnectionError, http.client.HTTPException) as exc:
            if attempt == 3:
                # Transport exceptions may echo request URLs/credentials; expose only their type.
                raise TTSError(f"TTS {type(exc).__name__} từ {endpoint} sau 4 lần thử") from None
        time.sleep(delay)
    raise AssertionError("unreachable TTS retry state")


GEMINI_38_MODEL = "gemini-3.8-flash-tts"
GEMINI_INTERACTIONS = "https://generativelanguage.googleapis.com/v1beta/interactions"


def _gemini_library_voice(voice: str | None) -> bool:
    """Extended Voice Library ids (e.g. vi-vn-tutor-1) and designed voices (voice_...) need the 3.8 Interactions API."""
    return bool(voice) and (voice.startswith("voice_") or re.match(r"^[a-z]{2,3}-[a-z]{2}-", voice) is not None)


def _gemini_interactions(text: str, voice: str, style: str | None, model: str, key: str) -> tuple[bytes, str, list[Word], str]:
    """Gemini 3.8 TTS: `text` is read verbatim (inline tags such as <short pause> allowed); delivery goes in `style`."""
    content: dict = {"type": "text", "text": text}
    if style:
        content["annotations"] = [{"type": "speech_metadata", "style": style.strip()}]
    body = {"model": model, "input": [{"type": "user_input", "content": [content]}], "response_format": {"type": "audio"},
            "generation_config": {"speech_config": [{"voice": voice or "Kore"}]}}
    payload = json.loads(_post_json(GEMINI_INTERACTIONS, {"x-goog-api-key": key}, body, timeout=300))
    for step in payload.get("steps") or []:
        for part in step.get("content") or []:
            if part.get("type") == "audio" and part.get("data"):
                blob = base64.b64decode(part["data"])
                ext = ".wav" if "wav" in str(part.get("mime_type", "audio/wav")) else ".bin"
                return blob, ext, [], payload.get("model") or model
    raise TTSError(f"Gemini {model} không trả về audio (status={payload.get('status')})")


def _gemini(text: str, voice: str, style: str | None, model: str | None) -> tuple[bytes, str, list[Word], str]:
    key = env.get("GEMINI_API_KEY")
    if not key:
        raise TTSError("voice.provider = gemini cần biến môi trường GEMINI_API_KEY (miễn phí tại aistudio.google.com)")
    if (model or "").startswith("gemini-3.8") or (not model and _gemini_library_voice(voice)):
        return _gemini_interactions(text, voice, style, model or GEMINI_38_MODEL, key)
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
            if exc.status_code in (429, 404):
                continue          # quota or model retired: try the next model
            raise
    if payload is None:
        raise TTSError(str(last))
    candidates = payload.get("candidates") or []
    parts = candidates[0].get("content", {}).get("parts", []) if candidates else []
    for part in parts:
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
            return buf.getvalue(), ".wav", [], m_name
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


_STUDIO_REPORT_FILES = ("manifest.json", "review.json", "review.html", "subtitles.srt", "voice_48k.mp3")


def _keep_studio_report(job_dir: Path, report_dir: Path | None) -> None:
    """Copy the reviewable QA artifacts (manifest, review.html + takes) out of a temp studio job dir before
    it is deleted, so every build can be listened to and handed over with its review page."""
    if report_dir is None or not job_dir.is_dir():
        return
    try:
        if report_dir.exists():
            shutil.rmtree(report_dir, ignore_errors=True)
        report_dir.mkdir(parents=True, exist_ok=True)
        for name in _STUDIO_REPORT_FILES:
            if (job_dir / name).is_file():
                shutil.copy2(job_dir / name, report_dir / name)
        if (job_dir / "takes").is_dir():
            shutil.copytree(job_dir / "takes", report_dir / "takes", dirs_exist_ok=True)
    except OSError:
        pass


def _studio_report_summary(report_dir: Path | None) -> dict | None:
    """Human-facing QA summary (1-based chunk numbers) from a kept studio report."""
    if report_dir is None:
        return None
    try:
        man = report_dir / "manifest.json"
        if man.is_file():
            m = json.loads(man.read_text(encoding="utf-8"))
            qa = m.get("qa_summary") or {}
            review = report_dir / "review.html"
            compact = report_dir / "review.json"
            return {
                "job_dir": str(report_dir),
                "review": json.loads(compact.read_text(encoding="utf-8")) if compact.is_file() else None,
                "review_html": str(review) if review.is_file() else None,
                "needs_review": [int(i) + 1 for i in (qa.get("needs_review_chunks") or [])],
                "min_timbre": qa.get("min_timbre_similarity"),
                "modes": qa.get("modes"),
                "license_warning": (m.get("voice_profile") or {}).get("license_warning"),
            }
        rep = report_dir / "report.json"
        if rep.is_file():
            return json.loads(rep.read_text(encoding="utf-8"))
    except (OSError, ValueError, TypeError):
        return None
    return None


def publish_studio_review(results: dict[str, TTSResult], work: Path, log) -> None:
    """One report per project. Continuous and multi-scene reads share one Studio job."""
    dest = work / "voice-review.json"
    groups = {}
    for sid, result in results.items():
        summary = getattr(result, "studio_report", None)
        if not summary or not summary.get("review"):
            dest.unlink(missing_ok=True)  # no stale verdict from a previous build
            return
        groups.setdefault(id(summary), []).append(sid)
    if not groups:
        return

    checked, offset, rows = 0, 0., []
    for ids in groups.values():
        result = results[ids[0]]
        summary = result.studio_report
        report = summary["review"]
        for row in report["to_review"]:
            root = Path(summary["job_dir"]).resolve()
            src = (root / row["audio"]).resolve()
            if not src.is_relative_to(root) or src.suffix.lower() != ".wav" or not src.is_file():
                dest.unlink(missing_ok=True)
                log(f"  [voice_studio] Thiếu WAV của câu {row['chunk']}, chưa thể lưu báo cáo nghe.")
                return
            chunk = checked + row["chunk"]
            audio = work / "voice-review" / f"{chunk}.wav"
            audio.parent.mkdir(exist_ok=True)
            shutil.copyfile(src, audio)
            scene = row.get("scene_id")
            if not scene:
                cursor = 0.
                for scene in ids:
                    cursor += results[scene].duration
                    if row["time"][0] < cursor:
                        break
            rows.append(dict(row, chunk=chunk, scene_id=scene, audio=audio.relative_to(work).as_posix(),
                             time=[round(offset + t, 3) for t in row["time"]]))
        checked += report["checked"]
        offset += sum(results[s].duration for s in ids)
    data = dict(version=1, ok=not rows, checked=checked, to_review=rows)
    dest.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    log(f"  [voice_studio] {len(rows)}/{checked} câu cần nghe lại · {dest}")
    for item in rows[:4]:
        detail = " ".join(item["detail"].split())[:140]
        log(f"  Câu {item['chunk']} · {item['time'][0]:.2f}s · {detail}")


def _studio_job_env():
    values = os.environ.copy()
    if path := env.get("VOICE_STUDIO_LEXICON"):
        values["VOICE_STUDIO_LEXICON"] = str(Path(path).resolve())
    return values


def _cached_voice_warning(voice, previous):
    root = _studio_root() / "voices"
    vid = studio_shortcut(voice, root) or voice
    if not has_card(root, vid):
        return previous
    rights = load_card(root, vid).rights
    if rights.internal_only:
        return f"{vid} chỉ thử nội bộ. {rights.note}"
    if not rights.commercial_ok:
        return f"{vid} chưa rõ quyền dùng thương mại."
    try:
        profile = json.loads((root / vid / "profile.json").read_text(encoding="utf-8"))
        confirmed = (profile.get("extra") or {}).get("rights_confirmed") is True
    except (ValueError, OSError, AttributeError):
        confirmed = False
    if not confirmed:
        return f"{vid} chưa xác nhận quyền đăng kênh."
    return previous  # may include secondary speakers


def _log_studio_report(summary: dict | None, log=None) -> None:
    if summary and summary.get("license_warning"):
        warning = f"[voice_studio] {summary['license_warning']}"
        if log:
            log(warning)
        else:
            print(warning, file=sys.stderr)
    if not summary or summary.get("review") or not summary.get("needs_review"):
        return
    msg = (f"  ⚠ [voice_studio] {len(summary['needs_review'])} câu cần nghe lại (chunk {summary['needs_review']}): "
           f"xem {summary.get('review_html') or 'review.html'}")
    if log:
        log(msg)
    else:
        print(msg, file=sys.stderr)


def _studio_config(voice: str, provider: str, model: str | None):
    engine = None
    if provider != "studio" or model:
        engine = "vieneu" if provider == "vieneu" or "vieneu" in (model or "").lower() else "voxcpm2"
    return resolve_studio_voice(
        voice or DEFAULT_NAMES[engine or "studio"], voices_dir=_studio_root() / "voices",
        overrides={"engine": engine},
    )


def _studio_target(voice: str, provider: str, model: str | None) -> tuple[str, str]:
    resolved = _studio_config(voice, provider, model)
    return resolved.engine, resolved.voice_id


def _studio(
    text: str,
    voice: str,
    rate: str,
    style: str | None,
    model: str | None,
    provider: str = "studio",
    report_dir: Path | None = None,
    *, terms=None, packs=(), project=None,
) -> tuple[bytes, str, list[Word], str]:
    """Local 48 kHz ViVoice Studio adapter (`voxcpm2` | `vieneu` with Whisper word timestamps).

    Uses local HTTP server `http://127.0.0.1:8010/v1/studio/synthesize` when it answers `/health`,
    otherwise invokes `D:\\AI\\VoiceStudio\\.venv\\Scripts\\python.exe -m voice_studio speak`.
    When the server is up, its errors and timeouts are raised as-is: falling back to the CLI would load
    a second copy of the models onto the same 12 GB GPU while the server is still working.
    """
    resolved = _studio_config(voice, provider, model)
    eng, voice_id = resolved.engine, resolved.voice_id
    preset = style if style in ("studio", "tiktok-viral", "edu-clear", "story-podcast") else "studio"
    tempo = _rate_to_speed(rate)

    # 1. Use the local ViVoice Studio daemon when it is running on 127.0.0.1:8010
    api_url = (env.get("VOICE_STUDIO_URL") or "http://127.0.0.1:8010").rstrip("/")
    payload_bytes = json.dumps({
        "voice": voice_id,
        "text": text,
        "terms": terms, "packs": packs, "project": project,
        "engine": eng,
        "style_preset": preset,
        "tempo": tempo,
        "candidates_per_chunk": resolved.candidates_per_chunk,
        "enable_asr_rerank": True,
    }).encode("utf-8")
    if not env.get("VOICE_STUDIO_LEXICON") and _studio_server_up(api_url):
        st_info = _studio_server_status(api_url)
        if st_info and st_info.get("busy"):
            print(
                f"[voice_studio] Server đang bận ({st_info.get('job') or 'GPU job'}), xếp hàng chờ tới lượt...",
                file=sys.stderr,
            )
        timeout = int(env.get("VOICE_STUDIO_TIMEOUT") or STUDIO_SERVER_TIMEOUT)
        req = urllib.request.Request(
            f"{api_url}/v1/studio/synthesize",
            data=payload_bytes,
            headers={"Content-Type": "application/json"},
        )
        busy_msg = (
            f"ViVoice Studio server chạy quá {timeout}s vẫn chưa xong; không chạy thêm job GPU thứ hai. "
            "Đợi server xong rồi build lại (audio đã sinh nằm trong D:\\AI\\VoiceStudio\\outputs) "
            "hoặc tăng VOICE_STUDIO_TIMEOUT."
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:  # noqa: S310
                res = json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            raise TTSError(f"ViVoice Studio server báo lỗi {exc.code}: {_http_error_detail(exc)}") from exc
        except TimeoutError as exc:  # socket.timeout is an alias of TimeoutError
            raise TTSError(busy_msg) from exc
        except urllib.error.URLError as exc:
            if isinstance(exc.reason, TimeoutError):
                raise TTSError(busy_msg) from exc
            raise TTSError(f"Mất kết nối ViVoice Studio server giữa chừng: {exc.reason}") from exc
        if res.get("license_warning"):
            print(f"[voice_studio] CẢNH BÁO quyền dùng giọng: {res['license_warning']}", file=sys.stderr)
        if report_dir is not None:
            # Server job dirs persist under D:\AI\VoiceStudio\outputs, so record where the review page lives.
            try:
                report_dir.mkdir(parents=True, exist_ok=True)
                (report_dir / "report.json").write_text(json.dumps({
                    "review_html": res.get("review_html_path"),
                    "job_dir": res.get("job_dir"),
                    "review": res.get("review"),
                    "needs_review": [int(i) + 1 for i in (res.get("needs_review_chunks") or [])],
                    "license_warning": res.get("license_warning"),
                }, ensure_ascii=False, indent=2), encoding="utf-8")
            except OSError:
                pass
        wav_p = Path(res["wav_path"])
        words = [
            Word(str(w["text"]), round(float(w["t0"]), 3), round(float(w["t1"]), 3))
            for w in (res.get("words") or [])
            if w.get("text")
        ]
        return wav_p.read_bytes(), ".wav", words, f"voice_studio:{eng}"

    # 2. Fallback (no server running): direct CLI execution via D:\AI\VoiceStudio\.venv
    studio_py = Path(env.get("VOICE_STUDIO_PYTHON") or str(_studio_root() / ".venv" / "Scripts" / "python.exe"))
    repo_root = Path(__file__).resolve().parents[1]
    if not studio_py.exists():
        raise TTSError(f"Không tìm thấy môi trường ViVoice Studio tại '{studio_py}'.")

    signature = [eng, voice_id, preset, tempo, text, terms, packs, project]
    job_hash = hashlib.sha1(json.dumps(signature).encode()).hexdigest()[:12]
    job_dir = _studio_root() / "temp" / f"vidgen_tts_{job_hash}"
    job_dir.mkdir(parents=True, exist_ok=True)
    try:
        script_txt = job_dir / "input.txt"
        script_txt.write_text(text, encoding="utf-8")

        cmd = [
            str(studio_py), "-m", "voice_studio", "speak",
            "--voice", voice_id,
            "--script-file", str(script_txt),
            "--engine", eng,
            "--preset", preset,
            "--tempo", f"{tempo:.2f}",
            "--out-dir", str(job_dir),
        ]
        if terms:
            table = job_dir / "terms.json"
            table.write_text(json.dumps(terms, ensure_ascii=False), encoding="utf-8")
            cmd.extend(["--terms", str(table)])
        for pack in packs:
            cmd.extend(["--pack", pack])
        if project:
            cmd.extend(["--project", project])
        proc = subprocess.run(cmd, cwd=str(repo_root), env=_studio_job_env(), capture_output=True, text=True, encoding="utf-8", errors="replace")
        wav_p = job_dir / "voice_48k.wav"
        manifest_p = job_dir / "manifest.json"
        if proc.returncode != 0 or not wav_p.exists():
            raise TTSError(f"ViVoice Studio lỗi ({proc.returncode}): {(proc.stderr or proc.stdout)[-400:]}")

        words = []
        if manifest_p.exists():
            m_data = json.loads(manifest_p.read_text(encoding="utf-8"))
            words = [
                Word(str(w["text"]), round(float(w["t0"]), 3), round(float(w["t1"]), 3))
                for w in (m_data.get("words") or [])
                if w.get("text")
            ]
            lic = (m_data.get("voice_profile") or {}).get("license_warning")
            if lic:
                print(f"[voice_studio] CẢNH BÁO quyền dùng giọng: {lic}", file=sys.stderr)
        wav_bytes = wav_p.read_bytes()
        return wav_bytes, ".wav", words, f"voice_studio:{eng}"
    finally:
        _keep_studio_report(job_dir, report_dir)
        shutil.rmtree(job_dir, ignore_errors=True)


def studio_scene_files(scenes_spec, voice, out_dir, *, rate="+0%", style=None, model=None,
                       provider="studio", terms=None, packs=(), project=None):
    """Keep the original WAV names. A sidecar records the batch context and word times."""
    eng, voice_id = _studio_target(voice, provider, model)
    preset = style if style in ("studio", "tiktok-viral", "edu-clear", "story-podcast") else "studio"
    tempo = _rate_to_speed(rate)
    text = "\n".join(nar for _, nar, _, _ in scenes_spec)
    fp = _studio_fingerprint(text, voice_id, terms=terms, packs=packs, project=project)
    speakers = sorted({sc_v for _, _, sc_v, _ in scenes_spec if sc_v and sc_v != voice_id})
    context = [scenes_spec, voice_id, fp, *[_studio_fingerprint("", name) for name in speakers]]
    batch = hashlib.sha1(json.dumps(context).encode()).hexdigest()
    paths = {}
    for sid, nar, sc_v, td in scenes_spec:
        signature = f"{eng}|{sc_v or voice_id}|{preset}|{tempo}|{td}|{fp}|{sid}|{nar}"
        key = hashlib.sha1(signature.encode()).hexdigest()[:16]
        paths[sid] = out_dir / f"studio-sc-{key}.wav"
    return paths, batch


def cached_studio_scenes(paths, batch):
    records = {}
    for sid, path in paths.items():
        if not path.is_file() or not path.with_suffix(".json").is_file():
            return None
        record = json.loads(path.with_suffix(".json").read_text(encoding="utf-8"))
        if record.get("batch") != batch:
            return None
        records[sid] = record
    return records


def synthesize_studio_scenes(
    scenes_spec: list[tuple[str, str, str | None, float | None]],
    voice: str,
    out_dir: Path,
    *,
    rate: str = "+0%",
    style: str | None = None,
    model: str | None = None,
    provider: str = "studio",
    log=None, terms=None, packs=(), project=None,
) -> dict[str, TTSResult]:
    """Synthesize multi-scene scripts with per-scene `voice` & `target_duration` via ViVoice Studio."""
    resolved = _studio_config(voice, provider, model)
    eng, voice_id = resolved.engine, resolved.voice_id
    preset = style if style in ("studio", "tiktok-viral", "edu-clear", "story-podcast") else "studio"
    tempo = _rate_to_speed(rate)
    out_dir.mkdir(parents=True, exist_ok=True)

    sc_tuples = [(sid, nar, sc_v) for sid, nar, sc_v, _ in scenes_spec]
    sc_targets = {sid: float(td) for sid, _, _, td in scenes_spec if td is not None and float(td) > 0}
    api_url = (env.get("VOICE_STUDIO_URL") or "http://127.0.0.1:8010").rstrip("/")

    paths, batch = studio_scene_files(scenes_spec, voice, out_dir, rate=rate, style=style, model=model,
                                      provider=provider, terms=terms, packs=packs, project=project)
    cached = cached_studio_scenes(paths, batch)
    cli_job_dir: Path | None = None
    try:
        if cached:
            scenes_map = cached
            summary = dict(next(iter(cached.values())).get("studio_report") or {})
            speakers = {voice_id, *(v for _, _, v, _ in scenes_spec if v)}
            warnings = [summary.get("license_warning"), *[_cached_voice_warning(v, None) for v in sorted(speakers)]]
            summary["license_warning"] = " ".join(dict.fromkeys(w for w in warnings if w))
            _log_studio_report(summary, log)
        elif not env.get("VOICE_STUDIO_LEXICON") and _studio_server_up(api_url):
            st_info = _studio_server_status(api_url)
            if st_info and st_info.get("busy") and log:
                log(f"  [voice_studio] server đang bận ({st_info.get('job') or 'GPU job'}), xếp hàng chờ tới lượt...")
            timeout = int(env.get("VOICE_STUDIO_TIMEOUT") or STUDIO_SERVER_TIMEOUT)
            payload = json.dumps({
                "voice": voice_id,
                "scenes": sc_tuples,
                "terms": terms, "packs": packs, "project": project,
                "scene_target_durations": sc_targets or None,
                "engine": eng,
                "style_preset": preset,
                "tempo": tempo,
                "candidates_per_chunk": resolved.candidates_per_chunk,
                "enable_asr_rerank": True,
            }).encode("utf-8")
            req = urllib.request.Request(
                f"{api_url}/v1/studio/synthesize",
                data=payload,
                headers={"Content-Type": "application/json"},
            )
            try:
                with urllib.request.urlopen(req, timeout=timeout) as resp:  # noqa: S310
                    res_data = json.loads(resp.read().decode("utf-8"))
            except urllib.error.HTTPError as exc:
                raise TTSError(f"ViVoice Studio server báo lỗi {exc.code}: {_http_error_detail(exc)}") from exc
            except Exception as exc:
                raise TTSError(f"ViVoice Studio server lỗi: {exc}") from exc
            scenes_map = res_data.get("scenes") or {}
            summary = {
                "license_warning": res_data.get("license_warning"),
                "job_dir": res_data.get("job_dir"),
                "review": res_data.get("review"),
                "review_html": res_data.get("review_html_path"),
                "needs_review": [int(i) + 1 for i in (res_data.get("needs_review_chunks") or [])],
            }
            _log_studio_report(summary, log)
        else:
            studio_py = Path(env.get("VOICE_STUDIO_PYTHON") or str(_studio_root() / ".venv" / "Scripts" / "python.exe"))
            repo_root = Path(__file__).resolve().parents[1]
            if not studio_py.exists():
                raise TTSError(f"Không tìm thấy môi trường ViVoice Studio tại '{studio_py}'.")
            sig = hashlib.sha1(json.dumps([eng, voice_id, preset, tempo, batch], ensure_ascii=False).encode("utf-8")).hexdigest()[:12]
            cli_job_dir = _studio_root() / "temp" / f"vidgen_sc_{sig}"
            cli_job_dir.mkdir(parents=True, exist_ok=True)
            # synthesize_project scopes web lexicon entries by the parent folder.
            source = cli_job_dir / project if project and re.fullmatch(r"[\w][\w.-]*", project) else cli_job_dir
            source.mkdir(exist_ok=True)
            tmp_pj = source / "project.json"
            tmp_pj.write_text(
                json.dumps({
                    "voice": {"terms": terms, "packs": packs},
                    "scenes": [
                        {"id": sid, "narration": nar, "voice": sc_v, "target_duration": td}
                        for sid, nar, sc_v, td in scenes_spec
                    ]
                }, ensure_ascii=False),
                encoding="utf-8",
            )
            cmd = [
                str(studio_py), "-m", "voice_studio", "project", str(tmp_pj),
                "--voice", voice_id, "--engine", eng, "--preset", preset, "--tempo", f"{tempo:.2f}",
                "--out-dir", str(cli_job_dir),
            ]
            proc = subprocess.run(cmd, cwd=str(repo_root), env=_studio_job_env(), capture_output=True, text=True, encoding="utf-8", errors="replace")
            manifest_p = cli_job_dir / "manifest.json"
            if proc.returncode != 0 or not manifest_p.exists():
                raise TTSError(f"ViVoice Studio project lỗi ({proc.returncode}): {(proc.stderr or proc.stdout)[-400:]}")
            scenes_map = (json.loads(manifest_p.read_text(encoding="utf-8")).get("scenes") or {})

            summary = _studio_report_summary(cli_job_dir)
            if summary and summary.get("review_html"):
                # The finally block keeps this report and deletes the temporary CLI folder.
                summary["review_html"] = str(out_dir / f"{cli_job_dir.name}.studio" / "review.html")
        results: dict[str, TTSResult] = {}
        if cli_job_dir is not None:
            summary = _studio_report_summary(cli_job_dir)
            if summary:
                kept = out_dir / f"{cli_job_dir.name}.studio"
                summary["job_dir"] = str(kept)
                if summary.get("review_html"):
                    summary["review_html"] = str(kept / "review.html")
        for sid, nar, sc_v, td in scenes_spec:
            sc_out = scenes_map.get(sid)
            if not sc_out or not sc_out.get("audio"):
                raise TTSError(f"ViVoice Studio không trả về audio cho cảnh '{sid}'")
            dst_wav = paths[sid]
            if not cached:
                dst_wav.with_suffix(".json").unlink(missing_ok=True)
                dst_wav.write_bytes(Path(sc_out["audio"]).read_bytes())
            dur = float(sc_out.get("duration") or ffmpeg.probe_duration(dst_wav))
            raw_words = [
                Word(str(w["text"]), round(float(w["t0"]), 3), round(float(w["t1"]), 3))
                for w in (sc_out.get("words") or [])
                if w.get("text")
            ]
            if not cached:
                record = dict(batch=batch, audio=dst_wav.name, duration=dur, words=sc_out.get("words"),
                              studio_report=summary)
                dst_wav.with_suffix(".json").write_text(json.dumps(record), encoding="utf-8")
            clean_nar = strip_voice_markup(nar)
            aligned = align_words(clean_nar.split(), raw_words, dur) if raw_words else fallback_words(clean_nar, dur)
            results[sid] = TTSResult(
                audio=dst_wav,
                duration=round(dur, 3),
                words=aligned,
                cached=bool(cached),
                boundaries=bool(raw_words),
                envelope=envelope(dst_wav),
                provider=provider,
                voice=sc_v or voice_id,
                model=f"voice_studio:{eng}",
                alignment="engine" if raw_words else "proportional_estimate",
                studio_report=summary,
            )
        return results
    finally:
        if cli_job_dir is not None:
            report_dir = out_dir / f"{cli_job_dir.name}.studio"
            _keep_studio_report(cli_job_dir, report_dir)
            _log_studio_report(_studio_report_summary(report_dir), log)
            shutil.rmtree(cli_job_dir, ignore_errors=True)


def _studio_server_up(api_url: str) -> bool:
    try:
        with urllib.request.urlopen(f"{api_url}/health", timeout=3) as resp:  # noqa: S310
            resp.read()
        return True
    except Exception:
        return False


def _studio_server_status(api_url: str) -> dict | None:
    try:
        with urllib.request.urlopen(f"{api_url}/v1/status", timeout=2) as resp:  # noqa: S310
            return json.loads(resp.read().decode("utf-8"))
    except Exception:
        return None


def _http_error_detail(exc: "urllib.error.HTTPError") -> str:
    try:
        body = exc.read().decode("utf-8", "replace")
    except Exception:
        return str(exc.reason)
    try:
        return str(json.loads(body).get("detail") or body)[-400:]
    except Exception:
        return body[-400:]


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

    Returns (wav, words, duration). The pause target changes silence length, not the speaking rate.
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


def _resolved_voice_name(voice: str | None, provider: str) -> str:
    """Same 'auto'/'default' resolution as `synthesize()`, so the speaker reset names the voice actually used."""
    prov = pick_provider(provider)
    if not voice or str(voice).lower() in ("auto", "default"):
        return DEFAULT_NAMES.get(prov, "")
    if prov in STUDIO_PROVIDERS:
        return studio_shortcut(voice, _studio_root() / "voices") or str(voice)
    return str(voice)


def join_script_texts(items: list[tuple[str, str]], provider: str = "edge",
                      default_voice: str | None = None) -> tuple[str, list[str]]:
    """Format and join per-scene narrations for continuous-mode synthesis.

    voice_studio carries the last `[Speaker:id]:` across paragraphs (one dialogue script), so when the
    joined script contains dialogue, every scene that does not open with its own speaker prefix is
    prefixed with `[voice:<default_voice>]:` to return to the project voice at that scene boundary.
    """
    punct_texts = [ensure_terminal_punct(t) for _, t in items]
    is_studio = pick_provider(provider) in STUDIO_PROVIDERS
    spoken = list(punct_texts)
    vid = (default_voice or "").strip()
    if is_studio and re.fullmatch(r"[\w-]+", vid) and any(SPEAKER_PREFIX.search(t) for t in punct_texts):
        spoken = [t if SPEAKER_PREFIX.match(t.lstrip()) else f"[voice:{vid}]: {t}" for t in punct_texts]
    # Edge pauses ~1 s on paragraph breaks; ViVoice Studio uses paragraph breaks for clean scene/speaker turns.
    sep = "\n\n" if is_studio else " "
    return sep.join(spoken), punct_texts


def synthesize_script(items: list[tuple[str, str]], voice: str, out_dir: Path, rate: str = "+0%", pitch: str = "+0Hz",
                      log=None, provider: str = "edge", style: str | None = None, model: str | None = None,
                      align: bool = True, pause: float | None = 0.42,
                      *, terms=None, packs=(), project=None) -> dict[str, TTSResult]:
    """Read the WHOLE script in one pass (natural flow across scenes, 1 API request), then cut per scene.

    items: [(scene_id, narration)]. Cuts are placed halfway through the pause between the last word of a
    scene and the first word of the next, so nothing is clipped. Returns one TTSResult per scene id.
    """
    full, punct_texts = join_script_texts(items, provider=provider, default_voice=_resolved_voice_name(voice, provider))
    whole = synthesize(full, voice, out_dir, rate, pitch, log=log, provider=provider, style=style, model=model, align=align,
                       terms=terms, packs=packs, project=project)
    counts = [len(strip_voice_markup(t).split()) for t in punct_texts]
    words = whole.words
    if len(words) != sum(counts):
        raise TTSError(f"continuous mode: {len(words)} words for {sum(counts)} tokens")
    audio_src, total = whole.audio, whole.duration
    if pause:
        # Preserve the raw provider cache. Only derived audio/timings depend on the
        # pause setting, current aligner, and actual source word boundaries.
        signature = json.dumps({"pause": float(pause), "aligner": ALIGNMENT_VERSION,
                                "duration": total, "words": [vars(w) for w in words]},
                               sort_keys=True, ensure_ascii=False)
        derived_key = hashlib.sha1(signature.encode("utf-8")).hexdigest()[:16]
        tight = out_dir / f"{whole.audio.stem}-tight{PAUSE_CACHE_VERSION}-{derived_key}.wav"
        meta = tight.with_suffix(".json")
        data = json.loads(meta.read_text(encoding="utf-8")) if meta.exists() else None
        if data and (out_dir / data["file"]).exists():
            audio_src, total = out_dir / data["file"], data["duration"]
            words = [Word(w["text"], w["t0"], w["t1"]) for w in data["words"]]
        else:
            audio_src, words, total = compress_pauses(whole.audio, words, whole.duration, tight, keep=float(pause))
            meta.write_text(json.dumps({"file": audio_src.name, "duration": total, "words": [vars(w) for w in words]},
                                       ensure_ascii=False), encoding="utf-8")
        if log:
            log(f"  nén khoảng lặng > {pause:.2f}s: {whole.duration:.1f}s -> {total:.1f}s")
    whole = TTSResult(audio_src, total, words, whole.cached, whole.boundaries, whole.envelope,
                      whole.provider, whole.voice, whole.model, whole.alignment, whole.studio_report)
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
        # Scene numbering alone is not a cache key: regrouping the same narration
        # changes its cut points without changing the whole-script audio filename.
        cut_key = hashlib.sha1(f"{ALIGNMENT_VERSION}|{cut0:.3f}|{cut1:.3f}".encode()).hexdigest()[:16]
        part = out_dir / f"{whole.audio.stem}-part3-{cut_key}.wav"
        if not part.exists():
            ffmpeg.run(["-ss", f"{cut0:.3f}", "-to", f"{cut1:.3f}", "-i", str(whole.audio), "-c:a", "pcm_s16le", str(part)])
        shifted = [Word(w.text, round(max(0.0, w.t0 - cut0), 3), round(max(0.0, w.t1 - cut0), 3)) for w in ws]
        results[sid] = TTSResult(part, round(cut1 - cut0, 3), shifted, cached=whole.cached, boundaries=whole.boundaries,
                                 envelope=envelope(part), provider=whole.provider, voice=whole.voice,
                                 model=whole.model, alignment=whole.alignment, studio_report=whole.studio_report)
    return results


def synthesize(text: str, voice: str, out_dir: Path, rate: str = "+0%", pitch: str = "+0Hz",
               retries: int = 8, log=None, provider: str = "edge", style: str | None = None,
               model: str | None = None, align: bool = True, *, terms=None, packs=(), project=None) -> TTSResult:
    """Synthesize `text` (cached by content). Word timestamps are in seconds (estimated for non-edge providers)."""
    provider = pick_provider(provider)
    if not voice or voice.lower() in ("auto", "default"):
        voice = DEFAULT_NAMES.get(provider, "")
    voice = resolve_voice(voice) if provider == "edge" else voice
    if provider == "gemini" and not style and GEMINI_DEFAULT_STYLE:
        style = GEMINI_DEFAULT_STYLE
    is_studio = provider in STUDIO_PROVIDERS
    if is_studio:
        pitch = "+0Hz"
    clean_text = strip_voice_markup(text)
    if not is_studio and has_voice_markup(text) and provider not in _WARNED_NON_STUDIO_MARKUP:
        _WARNED_NON_STUDIO_MARKUP.add(provider)
        warn_msg = "  cảnh báo: thẻ đạo diễn chỉ có tác dụng với provider studio"
        if log:
            log(warn_msg)
        else:
            print(warn_msg, file=sys.stderr)
    out_dir.mkdir(parents=True, exist_ok=True)
    key = tts_cache_key(text, voice, rate, pitch, provider=provider, style=style, model=model,
                        terms=terms, packs=packs, project=project)
    meta = out_dir / f"{key}.json"
    if meta.exists():
        data = json.loads(meta.read_text(encoding="utf-8"))
        audio = out_dir / data.get("file", f"{key}.mp3")
        if audio.exists():
            words = [Word(w["text"], w["t0"], w["t1"]) for w in data["words"]]
            if provider == "edge":
                alignment = "engine" if data.get("boundaries", True) else "proportional_estimate"
            elif not align:
                words = fallback_words(clean_text, data["duration"])
                alignment = "proportional_estimate"
            elif data.get("alignment") == "engine":
                alignment = "engine"
            elif data.get("whisper"):
                alignment = "whisper"
            else:
                words = align_by_pauses(clean_text.split(), audio, data["duration"])   # cheap; benefits from aligner updates
                alignment = "pause_estimate"
            if is_studio:
                summary = dict(data.get("studio_report") or {})
                summary["license_warning"] = _cached_voice_warning(voice, summary.get("license_warning"))
                _log_studio_report(summary, log)
            return TTSResult(audio, data["duration"], words, cached=True, boundaries=alignment in ("engine", "whisper"),
                             envelope=data.get("envelope") or envelope(audio), provider=data.get("provider", provider),
                             voice=data.get("voice", voice), model=data.get("model"), alignment=alignment,
                             studio_report=summary if is_studio else None)

    actual_model = None
    studio_report: dict | None = None
    spoken_text = text if is_studio else clean_text
    if provider == "edge":
        blob, ext, boundaries = _edge(spoken_text, voice, rate, pitch, retries, log)
    elif provider == "gemini":
        blob, ext, boundaries, actual_model = _gemini(spoken_text, voice, style, model)
    elif provider == "openai":
        blob, ext, boundaries = _openai(spoken_text, voice, style, model, _rate_to_speed(rate))
        actual_model = model or OPENAI_TTS_MODEL
    elif provider == "fpt":
        blob, ext, boundaries = _fpt(spoken_text, voice, rate)
    elif is_studio:
        report_dir = out_dir / f"{key}.studio"
        blob, ext, boundaries, actual_model = _studio(text, voice, rate, style, model, provider=provider,
                                                      report_dir=report_dir, terms=terms, packs=packs, project=project)
        studio_report = _studio_report_summary(report_dir)
        _log_studio_report(studio_report, log)
    else:
        raise TTSError(f"voice.provider '{provider}' không hỗ trợ (auto | edge | gemini | openai | fpt | studio | voxcpm2 | vieneu)")

    audio = out_dir / f"{key}{ext}"
    audio.write_bytes(blob)
    duration = ffmpeg.probe_duration(audio)
    used_whisper = False
    alignment = "engine" if boundaries else "proportional_estimate"
    if not boundaries and align and provider != "edge":
        boundaries = whisper_words(blob, ext)      # recognizer timestamps when OPENAI_API_KEY is set
        used_whisper = bool(boundaries)
        alignment = "whisper" if used_whisper else "pause_estimate"
        if log and boundaries:
            log(f"  căn chỉnh từng từ bằng whisper-1: {len(boundaries)} từ")
        if not boundaries:
            boundaries = align_by_pauses(clean_text.split(), audio, duration)   # pause-based estimate; no model needed
            if log:
                log("  căn phụ đề theo khoảng lặng giữa các câu (không có mốc từ từ engine)")
    tokens = clean_text.split()
    words = align_words(tokens, boundaries, duration)
    env = envelope(audio)
    meta.write_text(json.dumps({
        "text": text, "voice": voice, "provider": provider, "rate": rate, "pitch": pitch, "file": audio.name,
        "duration": duration, "boundaries": alignment in ("engine", "whisper"), "whisper": used_whisper, "envelope": env,
        "model": actual_model, "alignment": alignment, "alignment_version": ALIGNMENT_VERSION,
        "words": [{"text": w.text, "t0": w.t0, "t1": w.t1} for w in words],
        "studio_report": studio_report,
    }, ensure_ascii=False), encoding="utf-8")
    return TTSResult(audio, duration, words, cached=False, boundaries=alignment in ("engine", "whisper"), envelope=env,
                     provider=provider, voice=voice, model=actual_model, alignment=alignment, studio_report=studio_report)
