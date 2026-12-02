"""Audio assembly: voice timeline, multi-SFX procedural sound design, music bed with ducking, final master."""
from __future__ import annotations

import hashlib
import re
import unicodedata
from pathlib import Path
from typing import TYPE_CHECKING

from . import ffmpeg
from .timing import SceneTiming

if TYPE_CHECKING:
    from .spec import Project

SAMPLE_RATE = 48000
MUSIC_EXT = {".mp3", ".wav", ".m4a", ".ogg", ".flac", ".aac"}
SFX_TYPES = ("whoosh", "pop", "click", "tick", "ding", "riser", "impact", "key", "shutter", "paper", "swish")


def make_whoosh(out_wav: Path, duration: float = 0.6) -> Path:
    """Synthesize a soft transition 'whoosh' from filtered pink noise (no external sample needed)."""
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    fade_out_start = max(0.05, duration * 0.35)
    graph = (
        f"anoisesrc=d={duration}:color=pink:seed=7:amplitude=0.5,"
        f"afade=t=in:st=0:d={duration * 0.3:.3f},afade=t=out:st={fade_out_start:.3f}:d={duration - fade_out_start:.3f},"
        f"lowpass=f=1800,highpass=f=180,aresample={SAMPLE_RATE}"
    )
    ffmpeg.run(["-f", "lavfi", "-i", graph, "-ac", "1", "-c:a", "pcm_s16le", str(out_wav)])
    return out_wav


SFX_GRAPHS: dict[str, str] = {
    "pop": ("aevalsrc='0.52*sin(2*PI*(290-140*t/0.14)*t)*exp(-22*t)':d=0.14:s=48000,"
            "afade=t=in:d=0.005,afade=t=out:st=0.08:d=0.06"),
    "click": ("aevalsrc='0.42*sin(2*PI*1450*t)*exp(-68*t)+0.22*sin(2*PI*3100*t)*exp(-95*t)':d=0.06:s=48000,"
              "afade=t=out:st=0.03:d=0.03"),
    "tick": ("aevalsrc='0.38*sin(2*PI*1800*t)*exp(-80*t)':d=0.05:s=48000,afade=t=out:st=0.02:d=0.03"),
    "ding": ("aevalsrc='0.36*sin(2*PI*880*t)*exp(-4.6*t)+0.18*sin(2*PI*1318.5*t)*exp(-6.8*t)"
             "+0.10*sin(2*PI*1760*t)*exp(-9.5*t)':d=0.75:s=48000,afade=t=in:d=0.008,afade=t=out:st=0.45:d=0.30"),
    "riser": ("anoisesrc=d=1.0:color=pink:seed=11:amplitude=0.38,highpass=f=320,lowpass=f=3200,"
              "afade=t=in:st=0:d=0.92:curve=exp,afade=t=out:st=0.92:d=0.08,aresample=48000"),
    "impact": ("aevalsrc='0.55*sin(2*PI*(92*exp(-5.5*t)+40)*t)*exp(-6.2*t)':d=0.55:s=48000,"
               "lowpass=f=320,afade=t=in:d=0.006,afade=t=out:st=0.30:d=0.25"),
    "key": ("aevalsrc='0.34*sin(2*PI*2200*t)*exp(-95*t)+0.18*sin(2*PI*4200*t)*exp(-140*t)':d=0.045:s=48000,"
            "afade=t=out:st=0.02:d=0.025"),
    "shutter": ("anoisesrc=d=0.09:color=white:seed=19:amplitude=0.45,highpass=f=1200,lowpass=f=7500,"
                "afade=t=in:d=0.003,afade=t=out:st=0.03:d=0.06,aresample=48000"),
    "paper": ("anoisesrc=d=0.22:color=pink:seed=23:amplitude=0.40,highpass=f=900,lowpass=f=5200,"
              "afade=t=in:d=0.02,afade=t=out:st=0.09:d=0.13,aresample=48000"),
    "swish": ("anoisesrc=d=0.26:color=pink:seed=31:amplitude=0.48,highpass=f=420,lowpass=f=3600,"
              "afade=t=in:d=0.07,afade=t=out:st=0.10:d=0.16,aresample=48000"),
}


def make_sfx(kind: str, out_dir: Path) -> Path:
    """Resolve a 48kHz studio CC0 SFX if available, else synthesize a royalty-free fallback WAV."""
    k = kind.strip().lower()
    studio = _lookup_studio_sfx(k)
    if studio is not None:
        return studio[0]
    if k == "whoosh":
        out = out_dir / "whoosh.wav"
        return out if out.is_file() else make_whoosh(out)
    if k not in SFX_GRAPHS:
        raise ValueError(f"unknown sfx kind '{kind}', allowed: {', '.join(SFX_TYPES)}")
    out_dir.mkdir(parents=True, exist_ok=True)
    out = out_dir / f"sfx-{k}.wav"
    if out.is_file():
        return out
    ffmpeg.run(["-f", "lavfi", "-i", SFX_GRAPHS[k], "-ac", "1", "-ar", str(SAMPLE_RATE), "-c:a", "pcm_s16le", str(out)])
    return out


_TOKEN_NORM = re.compile(r"[^\w]+", re.UNICODE)


def _norm_tok(s: str) -> str:
    return _TOKEN_NORM.sub("", unicodedata.normalize("NFC", s).lower())


def _phrase_time(timing: SceneTiming, phrase: str) -> float | None:
    target = [_norm_tok(x) for x in phrase.split() if _norm_tok(x)]
    if not target:
        return None
    words = [(_norm_tok(w.text), w.t0) for w in timing.words]
    for i in range(0, len(words) - len(target) + 1):
        if all(words[i + j][0] == target[j] for j in range(len(target))):
            return words[i][1]
    return None


def _lookup_studio_sfx(kind_or_id: str) -> tuple[Path, float] | None:
    """Resolve an ID or alias against the 73-sound 48kHz Stereo CC0 library (`assets/sfx/manifest.json`)."""
    try:
        from edit_studio.catalog import AssetCatalog
        entry = AssetCatalog().get_sfx(kind_or_id)
        if entry and entry.path.is_file():
            return entry.path, entry.default_gain
    except Exception:  # noqa: BLE001
        pass
    return None


def resolve_sfx_events(project: "Project", timeline: list[SceneTiming], adir: Path) -> list[tuple[Path, float, float]]:
    """Build (wav_path, global_time_sec, gain) list from project.sfx ('studio', 'rich', or bool) and per-scene sfx_cues."""
    events: list[tuple[Path, float, float]] = []
    total_end = timeline[-1].start + timeline[-1].duration if timeline else 0.0

    if project.sfx is True or project.sfx == "studio":
        trans = _lookup_studio_sfx("swipe-organic") or (make_sfx("whoosh", adir), 0.35)
        for t in timeline[1:]:
            events.append((trans[0], max(0.0, t.start - 0.08), round(trans[1] * 0.9, 3)))
        for scene, t in zip(project.scenes, timeline):
            if scene.kind == "hook":
                hk = _lookup_studio_sfx("double-hit-hook") or (make_sfx("impact", adir), 0.32)
                events.append((hk[0], max(0.0, t.start + 0.04), round(hk[1] * 0.85, 3)))
            elif scene.kind in ("stat", "chart", "score"):
                st = _lookup_studio_sfx("pop-hand") or (make_sfx("pop", adir), 0.30)
                events.append((st[0], t.start + 0.26, round(st[1] * 0.85, 3)))
            elif scene.kind in ("compare", "cards"):
                cd = _lookup_studio_sfx("card-slide-1")
                if cd:
                    events.append((cd[0], t.start + 0.22, round(cd[1] * 0.85, 3)))
            elif scene.kind in ("explain", "steps", "timeline", "formula"):
                pg = _lookup_studio_sfx("page-turn-crisp")
                if pg:
                    events.append((pg[0], t.start + 0.18, round(pg[1] * 0.80, 3)))
            elif scene.kind == "predict":
                qu = _lookup_studio_sfx("question-curious")
                if qu:
                    events.append((qu[0], t.start + 0.30, round(qu[1] * 0.85, 3)))
            elif scene.kind == "answer" or scene.data.get("takeaway"):
                rs = _lookup_studio_sfx("riser-short-1s")
                aha = _lookup_studio_sfx("shimmer-aha") or (make_sfx("ding", adir), 0.30)
                hit_t = max(t.start + 0.45, t.start + min(1.3, t.duration * 0.35))
                if rs and hit_t - 1.15 >= 0.1:
                    events.append((rs[0], round(hit_t - 1.15, 3), round(rs[1] * 0.78, 3)))
                events.append((aha[0], round(min(total_end - 0.1, hit_t), 3), round(aha[1] * 0.90, 3)))
    else:
        if project.sfx:
            whoosh = make_sfx("whoosh", adir)
            for t in timeline[1:]:
                events.append((whoosh, t.start, 0.35))
        if project.sfx == "rich":
            for scene, t in zip(project.scenes, timeline):
                if scene.kind == "hook":
                    events.append((make_sfx("impact", adir), max(0.0, t.start + 0.08), 0.25))
                elif scene.kind == "stat":
                    events.append((make_sfx("pop", adir), t.start + 0.28, 0.28))
                elif scene.kind in ("answer", "predict") and (scene.data.get("takeaway") or scene.data.get("answer") is not None):
                    events.append((make_sfx("ding", adir), max(t.start + 0.4, t.start + t.duration - 1.1), 0.28))

    for scene, t in zip(project.scenes, timeline):
        for cue in getattr(scene, "sfx_cues", None) or []:
            kind = str(cue.get("type", "")).strip().lower()
            if not kind:
                continue
            wav_file: Path | None = None
            default_vol = 0.32
            if project.sfx == "studio" or kind not in SFX_TYPES:
                studio_hit = _lookup_studio_sfx(kind)
                if studio_hit:
                    wav_file, default_vol = studio_hit
            if wav_file is None and kind in SFX_TYPES:
                wav_file = make_sfx(kind, adir)
            if wav_file is None:
                continue
            local_t: float | None = None
            if cue.get("t") is not None:
                local_t = float(cue["t"])
            elif cue.get("at"):
                local_t = _phrase_time(t, str(cue["at"]))
            if local_t is None:
                local_t = float(cue.get("fallback", 0.2))
            vol = max(0.02, min(1.0, float(cue.get("volume", default_vol))))
            global_t = max(0.0, min(total_end - 0.05, t.start + local_t))
            events.append((wav_file, global_t, vol))
    return events


def _adelay(ms: int) -> str:
    return f"adelay={ms}|{ms}"


# Broadcast-style voice chain (from an A/B against tramai.net samples): fuller lows, less TTS "metal", steady loudness
VOICE_MASTER = ("lowshelf=f=200:g=1.5,highshelf=f=9000:g=-2,"
                "acompressor=threshold=-20dB:ratio=1.8:attack=10:release=150,"
                "loudnorm=I=-16:TP=-1.5:LRA=11")


def should_master_voice(voice_cfg: dict, voice_results: dict) -> bool:
    """Decide whether `build_voice_track` should run `VOICE_MASTER`.

    `"auto"` (default) skips a second EQ/compressor/loudnorm pass when every scene came from
    `voice_studio:*` (which already outputs broadcast-mastered 48 kHz audio), while still honoring
    explicit boolean or string overrides (`true`/`false`).
    """
    m = voice_cfg.get("master", "auto")
    if isinstance(m, str):
        m_norm = m.strip().lower()
        if m_norm in ("", "auto"):
            return not (
                bool(voice_results)
                and all(str(getattr(r, "model", "") or "").startswith("voice_studio:") for r in voice_results.values())
            )
        return m_norm not in ("false", "0", "no", "off", "none")
    if m is None:
        return False
    return bool(m)


def build_voice_track(timeline: list[SceneTiming], voice_files: dict[str, Path], total: float, out_wav: Path,
                      master: bool = True) -> Path:
    """Place each scene's voice file at scene.start + voice_offset on a silent bed of `total` seconds."""
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    args: list[str] = ["-f", "lavfi", "-i", f"anullsrc=r={SAMPLE_RATE}:cl=stereo:d={total:.3f}"]
    labels: list[str] = ["[0:a]"]
    filters: list[str] = []
    n = 1
    for scene in timeline:
        path = voice_files.get(scene.id)
        if path is None:
            continue
        args += ["-i", str(path)]
        ms = int(round((scene.start + scene.voice_offset) * 1000))
        filters.append(f"[{n}:a]aresample={SAMPLE_RATE},aformat=channel_layouts=stereo,{_adelay(ms)}[v{n}]")
        labels.append(f"[v{n}]")
        n += 1
    chain = f",{VOICE_MASTER}" if master else ""
    graph = ";".join(filters + [f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0:dropout_transition=0,"
                                f"atrim=0:{total:.3f}{chain}[out]"])
    ffmpeg.run([*args, "-filter_complex", graph, "-map", "[out]", "-c:a", "pcm_s16le", str(out_wav)])
    return out_wav


def duck_filter(threshold: float = 0.025, ratio: float = 5.5, attack: int = 10, release: int = 260) -> str:
    return f"sidechaincompress=threshold={threshold}:ratio={ratio}:attack={attack}:release={release}"


def mix_master(voice_wav: Path, music_path: Path | None, music_volume: float, sfx_wav: Path | None,
               sfx_times: list[float], total: float, out_wav: Path,
               *, sfx_events: list[tuple[Path, float, float]] | None = None) -> Path:
    """Voice + (music spectrally ducked in 220–5200 Hz speech band under voice) + SFX hits -> stereo 48 kHz master wav."""
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    args: list[str] = ["-i", str(voice_wav)]
    filters: list[str] = [f"[0:a]aresample={SAMPLE_RATE},aformat=channel_layouts=stereo,asplit=2[voice][sc]"]
    mix_labels = ["[voice]"]
    idx = 1
    if music_path is not None and music_volume > 0:
        args += ["-stream_loop", "-1", "-i", str(music_path)]
        # Phase-coherent 3-band Linkwitz-Riley split: duck ONLY the 220-5200Hz vocal intelligibility band
        # with fast 10ms attack so sub-bass (<220Hz) and airy highs (>5.2kHz) never pump!
        filters.append(
            f"[{idx}:a]aresample={SAMPLE_RATE},aformat=channel_layouts=stereo,atrim=0:{total:.3f},"
            f"loudnorm=I=-18:TP=-2:LRA=11,volume={music_volume:.3f},"
            f"afade=t=in:d=1.0,afade=t=out:st={max(0.0, total - 1.5):.3f}:d=1.5,"
            f"acrossover=split=220 5200:order=4th[m_lo][m_mid][m_hi]")
        filters.append(f"[m_mid][sc]{duck_filter()}[m_mid_ducked]")
        filters.append("[m_lo][m_mid_ducked][m_hi]amix=inputs=3:normalize=0:dropout_transition=0[ducked]")
        mix_labels.append("[ducked]")
        idx += 1
    else:
        filters.append("[sc]anullsink")
    combined_sfx: list[tuple[Path, float, float]] = list(sfx_events or [])
    if sfx_wav is not None and sfx_times:
        combined_sfx.extend((sfx_wav, t, 0.35) for t in sfx_times)
    for wav_file, t, gain in combined_sfx:
        args += ["-i", str(wav_file)]
        ms = int(round(max(0.0, t) * 1000))
        filters.append(f"[{idx}:a]aresample={SAMPLE_RATE},aformat=channel_layouts=stereo,volume={gain:.3f},{_adelay(ms)}[sfx{idx}]")
        mix_labels.append(f"[sfx{idx}]")
        idx += 1
    if len(mix_labels) == 1:
        filters.append(f"[voice]atrim=0:{total:.3f},alimiter=limit=0.95[out]")
    else:
        filters.append(f"{''.join(mix_labels)}amix=inputs={len(mix_labels)}:normalize=0:dropout_transition=0,"
                       f"atrim=0:{total:.3f},alimiter=limit=0.95[out]")
    ffmpeg.run([*args, "-filter_complex", ";".join(filters), "-map", "[out]",
                "-ar", str(SAMPLE_RATE), "-ac", "2", "-c:a", "pcm_s16le", str(out_wav)])
    return out_wav


MUSIC_GRAPHS = {
    # warm sustained chord (A2 + A3 + C#4 + E4, slightly detuned), slow swell, echo
    "calm": ("sine=f=110:d=96[a];sine=f=220.4:d=96[b];sine=f=277.2:d=96[c];sine=f=330.1:d=96[d];"
             "[a][b][c][d]amix=inputs=4:normalize=0,volume=0.22,tremolo=f=0.11:d=0.55,lowpass=f=1100,"
             "aecho=0.7:0.5:700|1300:0.25|0.15,afade=t=in:d=3,aresample=48000[out]"),
    # low pulse + soft high tick, newsroom feel
    "news": ("sine=f=98:d=96[a];sine=f=196.3:d=96[b];sine=f=1568:d=96[c];"
             "[a][b]amix=inputs=2:normalize=0,volume=0.28,tremolo=f=2:d=0.65,lowpass=f=600[low];"
             "[c]volume=0.006,tremolo=f=1:d=0.6[hi];[low][hi]amix=inputs=2:normalize=0,aecho=0.6:0.4:250:0.2,afade=t=in:d=2,aresample=48000[out]"),
    # synth bass pulse with arpeggio blips
    "tech": ("aevalsrc='0.26*sin(2*PI*110*t)*(0.55+0.45*sin(2*PI*2*t))+0.07*sin(2*PI*440*t)*gt(mod(t\\,0.5)\\,0.38)"
             "+0.05*sin(2*PI*659*t)*gt(mod(t\\,1)\\,0.88)+0.05*sin(2*PI*880*t)*gt(mod(t\\,2)\\,1.9)':d=96:s=48000,"
             "lowpass=f=2600,aecho=0.6:0.4:380:0.25,afade=t=in:d=2[out]"),
}


def synth_music(kind: str, out_dir: Path) -> Path:
    """Generate a 96-second placeholder music bed (`calm`, `news` or `tech`) with pure ffmpeg synthesis."""
    graph = MUSIC_GRAPHS[kind]
    out_dir.mkdir(parents=True, exist_ok=True)
    out = out_dir / f"{kind}-synth.mp3"
    try:
        ffmpeg.run(["-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono:d=0.1", "-filter_complex", graph, "-map", "[out]",
                    "-ac", "2", "-c:a", "libmp3lame", "-q:a", "4", str(out)])
    except ffmpeg.FFmpegError:
        out = out_dir / f"{kind}-synth.m4a"
        ffmpeg.run(["-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono:d=0.1", "-filter_complex", graph, "-map", "[out]",
                    "-ac", "2", "-c:a", "aac", "-b:a", "128k", str(out)])
    return out


def list_music(music_dir: Path) -> list[Path]:
    if not music_dir.is_dir():
        return []
    return sorted(p for p in music_dir.iterdir() if p.suffix.lower() in MUSIC_EXT)


def pick_music(music_dir: Path, choice: str | None, mood: str | None, seed: str) -> Path | None:
    """choice: 'auto' | 'none' | path. 'auto' prefers a file whose name contains `mood`, else picks by seed."""
    if choice in (None, "", "none", "off", "false"):
        return None
    if choice != "auto":
        p = Path(choice)
        if not p.is_absolute():
            p = music_dir / p if (music_dir / p).exists() else p
        return p if p.exists() else None
    files = list_music(music_dir)
    if not files:
        return None
    if mood:
        matches = [f for f in files if mood.lower() in f.stem.lower()]
        if matches:
            files = matches
    n = int(hashlib.sha1(seed.encode("utf-8")).hexdigest(), 16)
    return files[n % len(files)]
