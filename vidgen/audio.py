"""Audio assembly: voice timeline, generated SFX, music bed with ducking, final master."""
from __future__ import annotations

import hashlib
from pathlib import Path

from . import ffmpeg
from .timing import SceneTiming

SAMPLE_RATE = 48000
MUSIC_EXT = {".mp3", ".wav", ".m4a", ".ogg", ".flac", ".aac"}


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


def _adelay(ms: int) -> str:
    return f"adelay={ms}|{ms}"


# Broadcast-style voice chain (from an A/B against tramai.net samples): fuller lows, less TTS "metal", steady loudness
VOICE_MASTER = ("lowshelf=f=200:g=1.5,highshelf=f=9000:g=-2,"
                "acompressor=threshold=-20dB:ratio=1.8:attack=10:release=150,"
                "loudnorm=I=-16:TP=-1.5:LRA=11")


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


def duck_filter(threshold: float = 0.05, ratio: float = 4.0, attack: int = 60, release: int = 450) -> str:
    return f"sidechaincompress=threshold={threshold}:ratio={ratio}:attack={attack}:release={release}"


def mix_master(voice_wav: Path, music_path: Path | None, music_volume: float, sfx_wav: Path | None,
               sfx_times: list[float], total: float, out_wav: Path) -> Path:
    """Voice + (music ducked under voice) + SFX hits at sfx_times -> stereo 48 kHz master wav."""
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    args: list[str] = ["-i", str(voice_wav)]
    filters: list[str] = ["[0:a]asplit=2[voice][sc]"]
    mix_labels = ["[voice]"]
    idx = 1
    if music_path is not None and music_volume > 0:
        args += ["-stream_loop", "-1", "-i", str(music_path)]
        # normalise the bed to -18 LUFS first so `music_volume` means the same for any source file
        filters.append(
            f"[{idx}:a]aresample={SAMPLE_RATE},aformat=channel_layouts=stereo,atrim=0:{total:.3f},"
            f"loudnorm=I=-18:TP=-2:LRA=11,volume={music_volume:.3f},"
            f"afade=t=in:d=1.0,afade=t=out:st={max(0.0, total - 1.5):.3f}:d=1.5[music]")
        filters.append(f"[music][sc]{duck_filter()}[ducked]")
        mix_labels.append("[ducked]")
        idx += 1
    else:
        filters.append("[sc]anullsink")
    if sfx_wav is not None and sfx_times:
        for t in sfx_times:
            args += ["-i", str(sfx_wav)]
            ms = int(round(t * 1000))
            filters.append(f"[{idx}:a]aformat=channel_layouts=stereo,volume=0.35,{_adelay(ms)}[sfx{idx}]")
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
