"""Multi-track EditProject schema, Auto-SFX Choreographer, and Beat-Montage planner."""
from __future__ import annotations

import json
import re
import shutil
import subprocess
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any

from . import beats
from .catalog import ROOT, AssetCatalog

ASPECT_SIZES: dict[str, tuple[int, int]] = {
    "9:16": (1080, 1920),
    "16:9": (1920, 1080),
    "1:1": (1080, 1080),
}

XFADE_TRANSITIONS = (
    "cut", "smoothleft", "smoothright", "smoothup", "smoothdown",
    "slideleft", "slideright", "slideup", "slidedown",
    "wipeleft", "wiperight", "zoomin", "fade", "fadeblack", "fadewhite",
    "dissolve", "circleopen", "pixelize",
)

CAPTION_STYLES = ("tiktok-pop", "hormozi", "dan-koe", "karaoke", "box-pill", "empire-clean", "neon-glow")
BROLL_MODES = ("fullscreen", "pip_card", "split_top")

_SILENCE_START = re.compile(r"silence_start:\s*([0-9.+-]+)")
_SILENCE_END = re.compile(r"silence_end:\s*([0-9.+-]+)")
_HAS_NUMBER_OR_EMPH = re.compile(r"(\d+[.,]?\d*\s*%?|\b(?:vì sao|bí mật|sự thật|kết quả|đáp án)\b|[?!])", re.IGNORECASE)


def ffmpeg_bin() -> str:
    return shutil.which("ffmpeg") or "ffmpeg"


def ffprobe_bin() -> str:
    return shutil.which("ffprobe") or "ffprobe"


@dataclass
class ClipSegment:
    index: int
    start: float
    end: float
    source: str | None = None  # None = project.source
    zoom: float = 1.0
    motion: str = "static"  # static | push_in | pull_out
    transition: str = "cut"
    transition_duration: float = 0.0
    focus_x: float = 0.5  # 0.0 (left) .. 0.5 (center) .. 1.0 (right) for 16:9 -> 9:16 subject framing
    speed: float = 1.0    # 0.25 .. 4.0 playback speed
    speed_ramp: str = "none"  # none | fast_in_slow | slow_in_fast
    role: str = "body"  # hook | body | reveal | outro
    note: str = ""

    @property
    def raw_duration(self) -> float:
        return round(max(0.0, self.end - self.start), 4)

    @property
    def duration(self) -> float:
        raw = max(0.0, self.end - self.start)
        if self.speed_ramp == "fast_in_slow":
            return round(raw * (0.45 / 2.4 + 0.55 / 0.55), 4)
        if self.speed_ramp == "slow_in_fast":
            return round(raw * (0.50 / 0.6 + 0.50 / 2.5), 4)
        spd = max(0.25, min(4.0, float(self.speed or 1.0)))
        return round(raw / spd, 4)


@dataclass
class BrollOverlay:
    index: int
    timeline_start: float
    duration: float
    path: str
    mode: str = "fullscreen"  # fullscreen | pip_card | split_top
    flash_in: bool = False
    in_point: float = 0.0
    label: str = ""
    ai_prompt: str = ""


@dataclass
class CalloutOverlay:
    """Animated graphic card / chapter badge / stat pop overlaid in the TikTok safe zone."""
    index: int
    timeline_start: float
    duration: float = 2.6
    title: str = ""
    subtitle: str = ""
    style: str = "glass-gold"  # glass-gold | alert-red | clean-pill | emerald-win
    position: str = "top"      # top | upper-left


@dataclass
class VfxCue:
    """Heavy-edit visual effect window (`freeze_cutout | hud_track | counter_card | impact_shake | rgb_glitch`)."""
    index: int
    effect: str
    time: float
    duration: float = 1.0
    title: str = ""
    subtitle: str = ""
    accent: str = "cyan"
    intensity: float = 1.0


@dataclass
class SfxCue:
    sfx_id: str
    time: float
    gain: float = 0.35
    path: str = ""
    reason: str = ""


@dataclass
class WordSpan:
    text: str
    t0: float
    t1: float


@dataclass
class CaptionCue:
    t0: float
    t1: float
    words: list[WordSpan] = field(default_factory=list)

    @property
    def text(self) -> str:
        return " ".join(w.text for w in self.words)


@dataclass
class EditProject:
    title: str
    source: str
    profile: str = "empire-edu"
    aspect: str = "9:16"
    reframe: str = "cover"  # cover | blur | keep
    width: int = 1080
    height: int = 1920
    fps: float = 30.0
    has_audio: bool = True
    original_duration: float = 0.0
    lut: str = "clean-crisp-edu"
    vignette: bool = False
    film_grain: float = 0.0
    progress_bar: bool = False
    hook_behind_text: str = ""  # Viral 'Text-Behind-Person' giant headline on opening 2.4s hook
    caption_style: str = "tiktok-pop"
    target_lufs: float = -15.0
    music_path: str = ""
    music_volume: float = 0.24
    music_drop_window: tuple[float, float] | None = None
    segments: list[ClipSegment] = field(default_factory=list)
    brolls: list[BrollOverlay] = field(default_factory=list)
    callouts: list[CalloutOverlay] = field(default_factory=list)
    vfx_cues: list[VfxCue] = field(default_factory=list)
    sfx_cues: list[SfxCue] = field(default_factory=list)
    captions: list[CaptionCue] = field(default_factory=list)

    def effective_overlap(self, seg_idx: int) -> float:
        """Overlap (seconds) between `segments[seg_idx]` and `segments[seg_idx + 1]`."""
        if seg_idx < 0 or seg_idx >= len(self.segments) - 1:
            return 0.0
        seg = self.segments[seg_idx]
        nxt = self.segments[seg_idx + 1]
        if seg.transition == "cut" or seg.transition_duration <= 0.02:
            return 0.0
        max_allowed = min(seg.duration, nxt.duration) * 0.40
        return round(max(0.0, min(seg.transition_duration, max_allowed)), 4)

    def segment_timeline_starts(self) -> list[float]:
        starts: list[float] = []
        cursor = 0.0
        for i, seg in enumerate(self.segments):
            starts.append(round(cursor, 4))
            cursor += seg.duration - self.effective_overlap(i)
        return starts

    @property
    def edited_duration(self) -> float:
        if not self.segments:
            return 0.0
        total = sum(s.duration for s in self.segments) - sum(
            self.effective_overlap(i) for i in range(len(self.segments) - 1)
        )
        return round(max(0.05, total), 4)

    @property
    def saved_pct(self) -> float:
        if self.original_duration <= 0:
            return 0.0
        saved = max(0.0, self.original_duration - self.edited_duration)
        return round(100.0 * saved / self.original_duration, 1)

    def to_dict(self) -> dict[str, Any]:
        d = asdict(self)
        d["edited_duration"] = self.edited_duration
        d["saved_pct"] = self.saved_pct
        if self.music_drop_window is not None:
            d["music_drop_window"] = list(self.music_drop_window)
        return d

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> "EditProject":
        segs = []
        for idx_s, s in enumerate(data.get("segments", [])):
            sd = {k: v for k, v in s.items() if k in ClipSegment.__dataclass_fields__}
            sd.setdefault("index", idx_s)
            segs.append(ClipSegment(**sd))
        brolls = []
        for idx_b, b in enumerate(data.get("brolls", [])):
            bd = {k: v for k, v in b.items() if k in BrollOverlay.__dataclass_fields__}
            if "path" not in bd and "source" in b:
                bd["path"] = str(b["source"])
            if "in_point" not in bd and "start" in b:
                bd["in_point"] = float(b["start"])
            bd.setdefault("index", idx_b)
            brolls.append(BrollOverlay(**bd))
        callouts = []
        for idx_c, c in enumerate(data.get("callouts", [])):
            cd = {k: v for k, v in c.items() if k in CalloutOverlay.__dataclass_fields__}
            cd.setdefault("index", idx_c)
            callouts.append(CalloutOverlay(**cd))
        vfx_cues = []
        for idx_v, vc in enumerate(data.get("vfx_cues", [])):
            vd = {k: v for k, v in vc.items() if k in VfxCue.__dataclass_fields__}
            if "time" not in vd and "timeline_start" in vc:
                vd["time"] = float(vc["timeline_start"])
            vd.setdefault("index", idx_v)
            vfx_cues.append(VfxCue(**vd))
        sfxs = [SfxCue(**{k: v for k, v in x.items() if k in SfxCue.__dataclass_fields__})
                for x in data.get("sfx_cues", [])]
        caps = [
            CaptionCue(
                t0=float(c["t0"]),
                t1=float(c["t1"]),
                words=[WordSpan(text=str(w["text"]), t0=float(w["t0"]), t1=float(w["t1"])) for w in c.get("words", [])],
            )
            for c in data.get("captions", [])
        ]
        mdw = data.get("music_drop_window")
        drop_tuple = (float(mdw[0]), float(mdw[1])) if isinstance(mdw, (list, tuple)) and len(mdw) == 2 else None
        return cls(
            title=str(data.get("title", "Edited Video")),
            source=str(data.get("source", "")),
            profile=str(data.get("profile", "empire-edu")),
            aspect=str(data.get("aspect", "9:16")),
            reframe=str(data.get("reframe", "cover")),
            width=int(data.get("width", 1080)),
            height=int(data.get("height", 1920)),
            fps=float(data.get("fps", 30.0)),
            has_audio=bool(data.get("has_audio", True)),
            original_duration=float(data.get("original_duration", 0.0)),
            lut=str(data.get("lut", "clean-crisp-edu")),
            vignette=bool(data.get("vignette", False)),
            film_grain=float(data.get("film_grain", 0.0)),
            progress_bar=bool(data.get("progress_bar", False)),
            hook_behind_text=str(data.get("hook_behind_text", "")),
            caption_style=str(data.get("caption_style", "tiktok-pop")),
            target_lufs=float(data.get("target_lufs", -15.0)),
            music_path=str(data.get("music_path", "")),
            music_volume=float(data.get("music_volume", 0.24)),
            music_drop_window=drop_tuple,
            segments=segs,
            brolls=brolls,
            callouts=callouts,
            vfx_cues=vfx_cues,
            sfx_cues=sfxs,
            captions=caps,
        )


def probe_media(path: Path) -> dict[str, Any]:
    proc = subprocess.run(
        [ffprobe_bin(), "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path)],
        capture_output=True, text=True, encoding="utf-8", errors="replace", check=True,
    )
    info = json.loads(proc.stdout)
    v = next((s for s in info.get("streams", []) if s.get("codec_type") == "video"), None)
    a = next((s for s in info.get("streams", []) if s.get("codec_type") == "audio"), None)
    if v is None:
        raise RuntimeError(f"Không tìm thấy luồng video trong {path}")
    fps_raw = v.get("avg_frame_rate") or v.get("r_frame_rate") or "30/1"
    num, _, den = fps_raw.partition("/")
    fps = float(num) / max(1.0, float(den or 1)) if num else 30.0
    fps = min(60.0, max(12.0, round(fps, 3)))
    dur = float(info.get("format", {}).get("duration") or v.get("duration") or 0.0)
    return {
        "width": int(v["width"]),
        "height": int(v["height"]),
        "fps": fps,
        "duration": round(max(0.05, dur), 4),
        "has_audio": a is not None,
    }


def detect_silences(media_path: Path, noise_db: float = -38.0, min_silence: float = 0.42) -> list[tuple[float, float]]:
    proc = subprocess.run(
        [ffmpeg_bin(), "-hide_banner", "-nostats", "-i", str(media_path),
         "-af", f"silencedetect=noise={noise_db}dB:d={min_silence}", "-vn", "-f", "null", "-"],
        capture_output=True, text=True, encoding="utf-8", errors="replace",
    )
    out: list[tuple[float, float]] = []
    cur_s: float | None = None
    for ln in proc.stderr.splitlines():
        ms = _SILENCE_START.search(ln)
        if ms:
            cur_s = max(0.0, float(ms.group(1)))
            continue
        me = _SILENCE_END.search(ln)
        if me and cur_s is not None:
            en = float(me.group(1))
            if en > cur_s:
                out.append((round(cur_s, 4), round(en, 4)))
            cur_s = None
    return out


def invert_silences(duration: float, silences: list[tuple[float, float]], *,
                    keep_pad: float = 0.14, merge_gap: float = 0.24,
                    min_clip: float = 0.25) -> list[tuple[float, float]]:
    if duration <= 0:
        return []
    if not silences:
        return [(0.0, round(duration, 3))]
    raw: list[tuple[float, float]] = []
    cursor = 0.0
    for s0, s1 in sorted(silences):
        seg_end = min(duration, s0 + keep_pad)
        if seg_end - cursor >= min_clip:
            raw.append((max(0.0, cursor), seg_end))
        cursor = max(cursor, max(0.0, s1 - keep_pad))
    if duration - cursor >= min_clip:
        raw.append((cursor, duration))
    if not raw:
        return [(0.0, round(duration, 3))]
    merged: list[tuple[float, float]] = [raw[0]]
    for st, en in raw[1:]:
        ps, pe = merged[-1]
        if st - pe <= merge_gap:
            merged[-1] = (ps, max(pe, en))
        else:
            merged.append((st, en))
    return [(round(a, 3), round(b, 3)) for a, b in merged if b - a >= min_clip]


def parse_srt_to_captions(srt_text: str) -> list[CaptionCue]:
    blocks = re.split(r"\r?\n\s*\r?\n", srt_text.strip())
    ts_re = re.compile(r"(\d+):(\d+):(\d+)[,.](\d+)\s*-->\s*(\d+):(\d+):(\d+)[,.](\d+)")
    cues: list[CaptionCue] = []
    for blk in blocks:
        lines = [x.strip() for x in blk.splitlines() if x.strip()]
        if len(lines) < 2:
            continue
        m = ts_re.search(lines[0]) or ts_re.search(lines[1])
        if not m:
            continue
        txt_idx = 2 if ts_re.search(lines[1]) else 1
        txt = " ".join(lines[txt_idx:]).strip()
        if not txt:
            continue
        g = [int(v) for v in m.groups()]
        t0 = g[0] * 3600 + g[1] * 60 + g[2] + g[3] / 1000.0
        t1 = g[4] * 3600 + g[5] * 60 + g[6] + g[7] / 1000.0
        tokens = txt.split()
        span = max(0.05, t1 - t0)
        weights = [len(tok) + 1 for tok in tokens]
        tot = sum(weights) or 1
        cur = t0
        words: list[WordSpan] = []
        for tok, w in zip(tokens, weights):
            nxt = cur + span * (w / tot)
            words.append(WordSpan(text=tok, t0=round(cur, 3), t1=round(nxt, 3)))
            cur = nxt
        cues.append(CaptionCue(t0=round(t0, 3), t1=round(t1, 3), words=words))
    return cues


def load_captions_from_file(srt_path: Path) -> list[CaptionCue]:
    """Load exact Whisper word-level timestamps from `<srt>.words.json` sidecar if available, else parse `.srt`."""
    srt_path = Path(srt_path)
    sidecar = srt_path.with_suffix(".words.json")
    if sidecar.is_file():
        try:
            raw = json.loads(sidecar.read_text(encoding="utf-8"))
            if isinstance(raw, list) and raw:
                return [
                    CaptionCue(
                        t0=float(c["t0"]),
                        t1=float(c["t1"]),
                        words=[WordSpan(text=str(w["text"]), t0=float(w["t0"]), t1=float(w["t1"])) for w in c.get("words", [])],
                    )
                    for c in raw
                    if c.get("words")
                ]
        except Exception:  # noqa: BLE001
            pass
    return parse_srt_to_captions(srt_path.read_text(encoding="utf-8"))


def detect_subject_focus_x(video_path: Path, timestamp: float, default: float = 0.5) -> float:
    """Estimate horizontal subject centroid (`0.15..0.85`) via local `u2netp.onnx` saliency mask for smart 16:9->9:16 framing."""
    try:
        import tempfile
        import numpy as np
        from PIL import Image
        from . import cutout
        if not cutout.have_cutout_model():
            return default
        with tempfile.TemporaryDirectory() as td:
            fp = Path(td) / "probe.jpg"
            subprocess.run(
                [ffmpeg_bin(), "-hide_banner", "-loglevel", "error", "-y",
                 "-ss", f"{max(0.0, timestamp):.3f}", "-i", str(video_path), "-frames:v", "1", "-vf", "scale=320:-1", str(fp)],
                check=True,
            )
            if not fp.is_file():
                return default
            mask = cutout.predict_foreground_mask(Image.open(fp).convert("RGB"))
            arr = np.asarray(mask, dtype=np.float32)
            col_weights = arr.mean(axis=0)
            total = float(col_weights.sum())
            if total < 5.0 * arr.shape[1]:
                return default
            xs = np.linspace(0.0, 1.0, len(col_weights), dtype=np.float32)
            cx = float((col_weights * xs).sum() / total)
            src_ar = float(arr.shape[1]) / max(1.0, float(arr.shape[0]))
            dst_ar = 9.0 / 16.0
            if src_ar > dst_ar * 1.05:
                win_frac = dst_ar / src_ar
                fx = (cx - 0.5 * win_frac) / max(0.05, 1.0 - win_frac)
            else:
                fx = cx
            return round(max(0.0, min(1.0, fx)), 3)
    except Exception:  # noqa: BLE001
        return default


def choreograph_sfx(project: EditProject, catalog: AssetCatalog | None = None) -> list[SfxCue]:
    """Auto-design layered studio SFX cues tailored to the timeline's cuts, B-rolls, numbers, and reveals."""
    cat = catalog or AssetCatalog(ROOT)
    prof = cat.get_profile(project.profile)
    pack = prof.get("sfx_pack") or {}
    cues: list[SfxCue] = []
    total_dur = project.edited_duration
    if total_dur <= 0.2:
        return cues

    def add_cue(key_or_id: str, t_sec: float, reason: str, gain_mult: float = 1.0) -> None:
        sfx_id = pack.get(key_or_id, key_or_id)
        entry = cat.get_sfx(sfx_id)
        if not entry or not entry.path.is_file():
            return
        clamped_t = round(max(0.0, min(max(0.0, total_dur - 0.05), t_sec)), 3)
        cues.append(SfxCue(
            sfx_id=entry.id,
            time=clamped_t,
            gain=round(min(0.85, max(0.05, entry.default_gain * gain_mult)), 3),
            path=str(entry.path),
            reason=reason,
        ))

    # 1. Opening Hook Hit (T=0.03s)
    add_cue("hook", 0.03, "Hook pattern-interrupt 0s", gain_mult=0.95)

    # 2. Segment transitions (skip cuts spaced < 1.3s apart so SFX never spam)
    starts = project.segment_timeline_starts()
    last_trans_sfx = 0.0
    for idx in range(1, len(project.segments)):
        t_cut = starts[idx]
        prev_seg = project.segments[idx - 1]
        cur_seg = project.segments[idx]
        if t_cut - last_trans_sfx < 1.35:
            continue
        if cur_seg.role == "reveal":
            # Pre-reveal riser + reveal chime!
            riser_entry = cat.get_sfx(pack.get("pre_reveal", "riser-short-1s"))
            r_dur = riser_entry.duration if riser_entry else 1.1
            add_cue("pre_reveal", max(0.2, t_cut - r_dur + 0.08), "Pre-reveal tension riser", gain_mult=0.88)
            add_cue("reveal", t_cut + 0.04, "Key reveal / Aha moment", gain_mult=1.0)
            if project.music_drop_window is None and t_cut > 1.2:
                project.music_drop_window = (round(max(0.0, t_cut - 0.65), 2), round(min(total_dur, t_cut + 0.35), 2))
            last_trans_sfx = t_cut
        elif prev_seg.transition != "cut" or abs(cur_seg.zoom - prev_seg.zoom) >= 0.05:
            add_cue("transition", max(0.05, t_cut - 0.09), f"Segment cut #{idx + 1}", gain_mult=0.85)
            last_trans_sfx = t_cut

    # 3. B-Roll cutaways & Flash-in hits
    for br in project.brolls:
        if br.flash_in:
            add_cue("camera-flash-charge", max(0.0, br.timeline_start - 0.06), f"Light-leak flash B-roll #{br.index}", gain_mult=0.85)
        else:
            add_cue("broll", max(0.0, br.timeline_start - 0.08), f"B-roll entry #{br.index} ({br.mode})", gain_mult=0.90)

    # 3B. Graphic Callout Card pops
    for co in getattr(project, "callouts", []) or []:
        sfx_key = "impact" if co.style == "alert-red" else "card-place"
        if all(abs(c.time - co.timeline_start) > 0.28 for c in cues):
            add_cue(sfx_key, max(0.0, co.timeline_start - 0.04), f"Callout card #{co.index}: '{co.title[:22]}'", gain_mult=0.84)

    # 3C. Heavy-Edit VFX Cues (`freeze_cutout`, `hud_track`, `counter_card`, `impact_shake`, `rgb_glitch`) & Speed-Ramps
    for i_s, seg in enumerate(project.segments):
        if getattr(seg, "speed_ramp", "none") == "fast_in_slow":
            drop_t = starts[i_s] + seg.raw_duration * (0.45 / 2.4)
            add_cue("whip-snap", max(0.0, starts[i_s] + 0.02), f"Speed-ramp whip #{i_s + 1}", gain_mult=0.88)
            add_cue("bass-impact", max(0.0, drop_t - 0.02), f"Speed-ramp slow-mo drop #{i_s + 1}", gain_mult=0.92)
    for vc in getattr(project, "vfx_cues", []) or []:
        if vc.effect == "freeze_cutout":
            add_cue("tape-stop-brake", max(0.0, vc.time - 0.14), f"Freeze cutout brake #{vc.index}", gain_mult=0.82)
            add_cue("camera-burst-paparazzi", vc.time, f"Paparazzi cutout pop #{vc.index}", gain_mult=0.95)
            add_cue("whip-snap", min(total_dur - 0.05, vc.time + vc.duration - 0.04), f"Unfreeze snap #{vc.index}", gain_mult=0.80)
        elif vc.effect == "hud_track":
            add_cue("sci-fi-powerup", max(0.0, vc.time - 0.03), f"HUD reticle lock #{vc.index}", gain_mult=0.86)
            add_cue("typing-burst", min(total_dur - 0.05, vc.time + 0.18), f"HUD telemetry stream #{vc.index}", gain_mult=0.72)
        elif vc.effect == "counter_card":
            add_cue("snap-glass", vc.time, f"Frosted counter enter #{vc.index}", gain_mult=0.85)
            end_chime = "cash-register-coins" if ("$" in vc.subtitle or "%" in vc.subtitle) else "confirm-bright"
            add_cue(end_chime, min(total_dur - 0.08, vc.time + vc.duration * 0.62), f"Counter target hit #{vc.index}", gain_mult=0.82)
        elif vc.effect == "impact_shake":
            add_cue("sub-boom-cinema", max(0.0, vc.time - 0.02), f"Impact camera shake #{vc.index}", gain_mult=0.94)
        elif vc.effect == "rgb_glitch":
            add_cue("glitch-digital", vc.time, f"RGB chromatic glitch #{vc.index}", gain_mult=0.88)

    # 4. Caption emphasis pops (numbers / % / key questions) with >= 2.4s cooldown
    last_pop = 0.8
    for cap in project.captions:
        if cap.t0 - last_pop >= 2.4 and cap.t0 < total_dur - 0.6 and _HAS_NUMBER_OR_EMPH.search(cap.text):
            # Avoid colliding with existing SFX within 0.35s
            if all(abs(c.time - cap.t0) > 0.35 for c in cues):
                add_cue("stat_pop", cap.t0, f"Keyword/number emphasis: '{cap.text[:24]}'", gain_mult=0.82)
                last_pop = cap.t0

    # 5. If no explicit 'reveal' segment existed and video >= 6s, place a subtle closing takeaway chime near the final 22%
    if total_dur >= 6.0 and not any(s.role == "reveal" for s in project.segments):
        t_aha = round(total_dur * 0.78, 2)
        if all(abs(c.time - t_aha) > 0.5 for c in cues):
            add_cue("reveal", t_aha, "Closing takeaway chime", gain_mult=0.80)

    cues.sort(key=lambda c: c.time)
    return cues


def remap_captions_to_edited_timeline(
    captions: list[CaptionCue],
    project: EditProject,
    *,
    force_remap: bool = False,
) -> list[CaptionCue]:
    """Map source-timeline SRT cues onto the edited output timeline (`out_t = src_t - seg.start + seg_out_start`).
    Supports non-linear story reordering (`segments` in any narrative order), single-segment trims, and `xfade` overlaps,
    while splitting cues cleanly at segment cut boundaries so captions never bleed across cuts."""
    if not captions or not project.segments:
        return captions
    ed_dur = project.edited_duration
    max_cap_t = max(c.t1 for c in captions)
    non_linear = any(
        project.segments[i].start < project.segments[i - 1].end - 0.5
        for i in range(1, len(project.segments))
    )
    leading_trim = project.segments[0].start > 0.35
    needs_remap = (
        force_remap
        or non_linear
        or leading_trim
        or (project.original_duration - ed_dur >= 0.35 and max_cap_t > ed_dur + 0.15)
    )
    if not needs_remap:
        return captions

    starts = project.segment_timeline_starts()
    remapped: list[CaptionCue] = []
    for i, seg in enumerate(project.segments):
        s_out0 = starts[i]
        s_out1 = min(ed_dur, s_out0 + seg.duration)
        t_scale = seg.duration / max(0.01, seg.raw_duration)
        seg_cues: list[CaptionCue] = []
        for cue in captions:
            c_words: list[WordSpan] = []
            for w in cue.words:
                mid = 0.5 * (w.t0 + w.t1)
                if seg.start - 0.04 <= mid <= seg.end + 0.04:
                    nt0 = round(max(s_out0, s_out0 + (w.t0 - seg.start) * t_scale), 3)
                    nt1 = round(min(s_out1, max(nt0 + 0.04, s_out0 + (w.t1 - seg.start) * t_scale)), 3)
                    if nt1 > nt0 + 0.015:
                        c_words.append(WordSpan(text=w.text, t0=nt0, t1=nt1))
            if c_words:
                seg_cues.append(CaptionCue(t0=c_words[0].t0, t1=max(c_words[0].t0 + 0.08, c_words[-1].t1), words=c_words))
        for idx_c, c in enumerate(seg_cues):
            nxt_t0 = seg_cues[idx_c + 1].t0 if idx_c + 1 < len(seg_cues) else s_out1
            c.t1 = round(min(s_out1, min(c.t1 + 0.08, max(c.t0 + 0.06, nxt_t0 - 0.02))), 3)
        remapped.extend(seg_cues)
    return remapped


def build_edit_project(
    input_video: Path,
    *,
    profile: str = "empire-edu",
    aspect: str = "9:16",
    reframe: str = "cover",
    cut_silence: bool = True,
    noise_db: float = -38.0,
    min_silence: float = 0.42,
    keep_pad: float = 0.15,
    srt_path: Path | None = None,
    music_path: str = "",
    progress_bar: bool = False,
    auto_sfx: bool = True,
    auto_focus: bool = True,
    catalog: AssetCatalog | None = None,
) -> EditProject:
    src = Path(input_video).resolve()
    if not src.is_file():
        raise FileNotFoundError(f"Không tìm thấy video đầu vào: {src}")
    cat = catalog or AssetCatalog(ROOT)
    prof = cat.get_profile(profile)
    meta = probe_media(src)
    dur = meta["duration"]

    trans_name = str(prof.get("default_transition", "cut"))
    trans_dur = float(prof.get("transition_duration", 0.0)) if trans_name != "cut" else 0.0
    eff_pad = max(keep_pad, trans_dur * 0.5 + 0.08)

    if cut_silence and meta["has_audio"]:
        sils = detect_silences(src, noise_db=noise_db, min_silence=min_silence)
        spans = invert_silences(dur, sils, keep_pad=eff_pad)
    else:
        spans = [(0.0, round(dur, 3))]

    eff_reframe = str(prof.get("reframe", reframe)) if reframe == "cover" else reframe
    punch_zoom = float(prof.get("punch_zoom", 1.08))
    segments: list[ClipSegment] = []
    n_spans = len(spans)
    is_landscape_to_vert = meta["width"] > meta["height"] * 1.1 and aspect == "9:16" and eff_reframe in ("cover", "scrapbook")
    for i, (st, en) in enumerate(spans, 1):
        role = "hook" if i == 1 else ("outro" if i == n_spans and n_spans >= 3 else ("reveal" if i == n_spans - 1 and n_spans >= 4 else "body"))
        zoom = round(punch_zoom, 3) if (n_spans > 1 and i % 2 == 0) else 1.0
        motion = "push_in" if (role in ("hook", "reveal") or (en - st) >= 3.2) else "static"
        # Use smooth xfade only on major topic shifts (every 2nd/3rd cut) so jump-cuts stay crisp
        use_xfade = trans_name != "cut" and i < n_spans and (en - st) >= 1.4 and (i == 1 or i % 2 == 1)
        fx = detect_subject_focus_x(src, 0.5 * (st + en)) if (auto_focus and is_landscape_to_vert and i <= 16) else 0.5
        segments.append(ClipSegment(
            index=i,
            start=st,
            end=en,
            zoom=zoom,
            motion=motion,
            transition=trans_name if use_xfade else "cut",
            transition_duration=trans_dur if use_xfade else 0.0,
            focus_x=fx,
            role=role,
        ))

    tw, th = (meta["width"] - meta["width"] % 2, meta["height"] - meta["height"] % 2) if eff_reframe == "keep" else ASPECT_SIZES.get(aspect, (1080, 1920))
    captions: list[CaptionCue] = []
    if srt_path and Path(srt_path).is_file():
        captions = load_captions_from_file(Path(srt_path))

    proj = EditProject(
        title=src.stem,
        source=str(src),
        profile=profile,
        aspect=aspect,
        reframe=eff_reframe,
        width=tw,
        height=th,
        fps=meta["fps"],
        has_audio=meta["has_audio"],
        original_duration=dur,
        lut=str(prof.get("lut", "clean-crisp-edu")),
        vignette=bool(prof.get("vignette", False)),
        film_grain=float(prof.get("film_grain", 0.0)),
        progress_bar=progress_bar,
        caption_style=str(prof.get("caption_style", "tiktok-pop")),
        target_lufs=float(prof.get("target_lufs", -15.0)),
        music_path=music_path,
        segments=segments,
        captions=captions,
    )
    if captions:
        proj.captions = remap_captions_to_edited_timeline(captions, proj)
    if auto_sfx:
        proj.sfx_cues = choreograph_sfx(proj, catalog=cat)
    return proj


def build_beat_montage_project(
    clips: list[Path],
    music_file: Path,
    *,
    profile: str = "higgsfield-cinema-hook",
    aspect: str = "9:16",
    max_duration: float = 18.0,
    min_beat_gap: float = 0.85,
    catalog: AssetCatalog | None = None,
) -> EditProject:
    """Cut multiple video/image clips automatically on the musical beats of `music_file`."""
    if not clips:
        raise ValueError("Cần ít nhất 1 clip để dựng beat montage")
    music_file = Path(music_file).resolve()
    cat = catalog or AssetCatalog(ROOT)
    prof = cat.get_profile(profile)
    detected = beats.detect_audio_beats(music_file, min_gap=min_beat_gap)
    # Build beat boundaries
    cut_times = [0.0] + [b.time for b in detected if 0.7 <= b.time <= max_duration - 0.5]
    if len(cut_times) < 2:
        step = round(max_duration / max(1, len(clips)), 2)
        cut_times = [round(i * step, 2) for i in range(len(clips))]
    cut_times.append(round(max_duration, 2))

    tw, th = ASPECT_SIZES.get(aspect, (1080, 1920))
    trans_cycle = ["zoomin", "smoothleft", "slideup", "fadewhite"]
    segments: list[ClipSegment] = []
    for i in range(len(cut_times) - 1):
        cpath = Path(clips[i % len(clips)]).resolve()
        dur = round(cut_times[i + 1] - cut_times[i], 3)
        if dur < 0.3:
            continue
        is_last = i == len(cut_times) - 2
        tr = "cut" if is_last or dur < 0.9 else trans_cycle[i % len(trans_cycle)]
        td = 0.20 if tr != "cut" else 0.0
        segments.append(ClipSegment(
            index=len(segments) + 1,
            start=0.0,
            end=round(dur + td, 3),
            source=str(cpath),
            zoom=1.06 if i % 2 == 1 else 1.0,
            motion="push_in",
            transition=tr,
            transition_duration=td,
            role="hook" if i == 0 else ("outro" if is_last else "body"),
        ))

    proj = EditProject(
        title=f"montage-{music_file.stem}",
        source=str(Path(clips[0]).resolve()),
        profile=profile,
        aspect=aspect,
        reframe="cover",
        width=tw,
        height=th,
        fps=30.0,
        has_audio=False,
        original_duration=max_duration,
        lut=str(prof.get("lut", "cinema-teal-orange")),
        vignette=True,
        film_grain=float(prof.get("film_grain", 0.08)),
        progress_bar=False,
        caption_style=str(prof.get("caption_style", "karaoke")),
        target_lufs=-14.0,
        music_path=str(music_file),
        music_volume=0.85,
        segments=segments,
    )
    proj.sfx_cues = choreograph_sfx(proj, catalog=cat)
    return proj


def from_vidgen_project(
    project_or_slug: str | Path,
    *,
    profile: str = "empire-edu",
    xfade_transition: str = "cut",
    xfade_duration: float = 0.0,
    burn_captions: bool = False,
    catalog: AssetCatalog | None = None,
) -> EditProject:
    """Bridge a built `vidgen` project (`projects/<slug>/project.json` or `<slug>`) into a multi-track `EditProject`:
    - Remuxes `work/<slug>/video/all.mp4` + clean `work/<slug>/audio/voice.wav` (when available) so Music & Studio SFX stay on separate editable stems!
    - Slices Track V1 cleanly along every `vidgen` scene (`s1`, `s2`, `s3`...) with exact `kind` -> `role` mapping (`hook`, `answer` -> `reveal`, `outro`).
    - Loads `output/<slug>.srt` onto the editable Subtitle track (without double-burning onto HTML scenes unless `burn_captions=True`).
    - Choreographs 48 kHz Stereo Studio SFX across scene boundaries, stats, pages, and reveals.
    """
    cat = catalog or AssetCatalog(ROOT)
    prof = cat.get_profile(profile)

    raw_arg = Path(project_or_slug)
    if raw_arg.is_file() and raw_arg.suffix.lower() == ".json":
        pdata = json.loads(raw_arg.read_text(encoding="utf-8"))
        slug = str(pdata.get("slug") or raw_arg.parent.name)
        scene_kinds = {str(s.get("id") or f"s{i+1}"): str(s.get("kind") or "points")
                       for i, s in enumerate(pdata.get("scenes") or [])}
        title = str(pdata.get("title") or slug)
    else:
        slug = raw_arg.stem if raw_arg.suffix.lower() == ".mp4" else str(project_or_slug).strip("/\\")
        pjson = ROOT / "projects" / slug / "project.json"
        if pjson.is_file():
            pdata = json.loads(pjson.read_text(encoding="utf-8"))
            scene_kinds = {str(s.get("id") or f"s{i+1}"): str(s.get("kind") or "points")
                           for i, s in enumerate(pdata.get("scenes") or [])}
            title = str(pdata.get("title") or slug)
        else:
            pdata = {}
            scene_kinds = {}
            title = slug

    work_dir = ROOT / "work" / slug
    build_json = work_dir / "build.json"
    silent_all = work_dir / "video" / "all.mp4"
    if not silent_all.is_file():
        silent_all = work_dir / "video-preview" / "all.mp4"
    clean_voice = work_dir / "audio" / "voice.wav"
    out_mp4 = ROOT / "output" / f"{slug}.mp4"
    if not out_mp4.is_file():
        out_mp4 = ROOT / "output" / f"{slug}.preview.mp4"

    # Prefer clean stem (`silent_all` + `clean_voice`) so Music & SFX are 100% separate in CapCut / re-render!
    if silent_all.is_file() and clean_voice.is_file():
        clean_stem = work_dir / "clean_voice_stem.mp4"
        if not clean_stem.is_file() or clean_stem.stat().st_mtime < max(silent_all.stat().st_mtime, clean_voice.stat().st_mtime):
            subprocess.run([
                ffmpeg_bin(), "-hide_banner", "-loglevel", "error", "-y",
                "-i", str(silent_all), "-i", str(clean_voice),
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", str(clean_stem),
            ], check=True)
        src_video = clean_stem
    elif out_mp4.is_file():
        src_video = out_mp4
    else:
        raise FileNotFoundError(f"Chưa thấy bản build cho '{slug}' (hãy chạy `python -m vidgen build` trước)")

    meta = probe_media(src_video)
    dur = meta["duration"]

    binfo = json.loads(build_json.read_text(encoding="utf-8")) if build_json.is_file() else {}
    b_scenes = binfo.get("scenes") or []
    segments: list[ClipSegment] = []
    if b_scenes:
        for i, sc in enumerate(b_scenes, 1):
            sid = str(sc.get("id", f"s{i}"))
            st = float(sc.get("start", 0.0))
            en = min(dur, round(st + float(sc.get("duration", 2.0)), 4))
            kind = scene_kinds.get(sid, "body")
            role = "hook" if (i == 1 or kind == "hook") else (
                "reveal" if kind in ("answer", "stat") and i >= len(b_scenes) - 1 else (
                    "outro" if kind == "outro" else "body"
                )
            )
            tr = xfade_transition if (xfade_transition != "cut" and i < len(b_scenes)) else "cut"
            td = xfade_duration if tr != "cut" else 0.0
            segments.append(ClipSegment(
                index=i, start=round(st, 4), end=en,
                zoom=1.0, motion="static",
                transition=tr, transition_duration=td,
                role=role, note=f"{sid} ({kind})",
            ))
    else:
        segments.append(ClipSegment(index=1, start=0.0, end=round(dur, 4), role="hook"))

    srt_file = ROOT / "output" / f"{slug}.srt"
    captions = parse_srt_to_captions(srt_file.read_text(encoding="utf-8")) if srt_file.is_file() else []
    music_used = str(binfo.get("music") or "")

    proj = EditProject(
        title=title,
        source=str(src_video.resolve()),
        profile=profile,
        aspect=str(pdata.get("aspect") or "9:16"),
        reframe="keep",
        width=meta["width"],
        height=meta["height"],
        fps=meta["fps"],
        has_audio=meta["has_audio"],
        original_duration=dur,
        lut=str(prof.get("lut", "clean-crisp-edu")),
        vignette=bool(prof.get("vignette", False)),
        film_grain=float(prof.get("film_grain", 0.0)),
        progress_bar=False,
        caption_style=str(prof.get("caption_style", "empire-clean")),
        target_lufs=float(prof.get("target_lufs", -15.0)),
        music_path=music_used if clean_voice.is_file() else "",
        music_volume=float((pdata.get("music") or {}).get("volume", 0.26)),
        segments=segments,
        captions=captions if burn_captions else [],
    )
    proj.sfx_cues = choreograph_sfx(proj, catalog=cat)
    # Keep captions populated for NLE export even when burn_captions=False during MP4 re-render
    if not burn_captions and captions:
        proj._nle_captions = captions  # type: ignore[attr-defined]
    return proj
