"""Automated TikTok / Shorts video editor (`vidgen edit`):
- Smart silence & dead-air removal (`silencedetect` -> editable JSON cut-list)
- Auto jump-cut masking via alternating punch-ins (`1.0x` <-> `1.10x`)
- 9:16 vertical reframing (`cover` crop or `blur` background pad)
- B-roll cutaway replacement over continuous speaker audio
- 5 TikTok-native kinetic ASS caption styles (`tiktok-pop`, `karaoke`, `dan-koe`, `hormozi`, `box-pill`) inside safe zones
- Broadcast `-16 LUFS` voice mastering + ducked music + micro-SFX
"""
from __future__ import annotations

import json
import re
import subprocess
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any

from media_common.video_library import after_render

from . import audio, ffmpeg, render
from .spec import ASPECTS
from .subtitles import to_srt
from .timing import Cue, SceneTiming, Word, build_cues

ROOT = Path(__file__).resolve().parent.parent
FONTS_DIR = ROOT / "templates" / "_shared" / "fonts"
CAPTION_STYLES = ("tiktok-pop", "karaoke", "dan-koe", "hormozi", "box-pill")
REFRAME_MODES = ("cover", "blur", "keep")
_SILENCE_START = re.compile(r"silence_start:\s*([0-9.+-]+)")
_SILENCE_END = re.compile(r"silence_end:\s*([0-9.+-]+)")


class EditError(RuntimeError):
    pass


@dataclass
class EditSegment:
    index: int
    start: float
    end: float
    zoom: float = 1.0
    broll: str | None = None
    note: str = ""

    @property
    def duration(self) -> float:
        return round(max(0.0, self.end - self.start), 4)


@dataclass
class EditPlan:
    source: str
    width: int
    height: int
    fps: float
    has_audio: bool
    original_duration: float
    edited_duration: float
    aspect: str
    reframe: str
    segments: list[EditSegment] = field(default_factory=list)

    @property
    def saved_seconds(self) -> float:
        return round(max(0.0, self.original_duration - self.edited_duration), 3)

    @property
    def saved_pct(self) -> float:
        if self.original_duration <= 0:
            return 0.0
        return round(100.0 * self.saved_seconds / self.original_duration, 1)

    def to_dict(self) -> dict[str, Any]:
        return {
            "source": self.source,
            "width": self.width,
            "height": self.height,
            "fps": self.fps,
            "has_audio": self.has_audio,
            "original_duration": self.original_duration,
            "edited_duration": self.edited_duration,
            "saved_seconds": self.saved_seconds,
            "saved_pct": self.saved_pct,
            "aspect": self.aspect,
            "reframe": self.reframe,
            "segments": [asdict(s) for s in self.segments],
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> "EditPlan":
        segs = [EditSegment(
            index=int(s.get("index", i + 1)),
            start=float(s["start"]),
            end=float(s["end"]),
            zoom=float(s.get("zoom", 1.0)),
            broll=s.get("broll"),
            note=str(s.get("note", "")),
        ) for i, s in enumerate(data.get("segments") or [])]
        edited = round(sum(s.duration for s in segs), 3)
        return cls(
            source=str(data["source"]),
            width=int(data.get("width", 1080)),
            height=int(data.get("height", 1920)),
            fps=float(data.get("fps", 30.0)),
            has_audio=bool(data.get("has_audio", True)),
            original_duration=float(data.get("original_duration", edited)),
            edited_duration=edited,
            aspect=str(data.get("aspect", "9:16")),
            reframe=str(data.get("reframe", "cover")),
            segments=segs,
        )


def probe_media_info(path: Path) -> dict[str, Any]:
    proc = subprocess.run(
        [ffmpeg.ffprobe_bin(), "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path)],
        capture_output=True, text=True, encoding="utf-8", errors="replace", check=True,
    )
    info = json.loads(proc.stdout)
    v = next((s for s in info.get("streams", []) if s.get("codec_type") == "video"), None)
    a = next((s for s in info.get("streams", []) if s.get("codec_type") == "audio"), None)
    if not v:
        raise EditError(f"{path}: không tìm thấy luồng video")
    fps_str = v.get("avg_frame_rate") or v.get("r_frame_rate") or "30/1"
    num, _, den = fps_str.partition("/")
    fps = float(num) / max(1.0, float(den or 1)) if num else 30.0
    fps = min(60.0, max(12.0, round(fps, 3)))
    dur = float(info.get("format", {}).get("duration") or v.get("duration") or 0.0)
    return {
        "width": int(v["width"]),
        "height": int(v["height"]),
        "fps": fps,
        "duration": round(dur, 4),
        "has_audio": a is not None,
    }


def detect_silences(media_path: Path, noise_db: float = -38.0, min_silence: float = 0.45) -> list[tuple[float, float]]:
    proc = subprocess.run(
        [ffmpeg.ffmpeg_bin(), "-hide_banner", "-nostats", "-i", str(media_path),
         "-af", f"silencedetect=noise={noise_db}dB:d={min_silence}", "-vn", "-f", "null", "-"],
        capture_output=True, text=True, encoding="utf-8", errors="replace",
    )
    silences: list[tuple[float, float]] = []
    cur_start: float | None = None
    for line in proc.stderr.splitlines():
        m_s = _SILENCE_START.search(line)
        if m_s:
            cur_start = max(0.0, float(m_s.group(1)))
            continue
        m_e = _SILENCE_END.search(line)
        if m_e and cur_start is not None:
            end = float(m_e.group(1))
            if end > cur_start:
                silences.append((round(cur_start, 4), round(end, 4)))
            cur_start = None
    return silences


def speech_segments_from_silences(duration: float, silences: list[tuple[float, float]], *,
                                  keep_pad: float = 0.12, merge_gap: float = 0.22,
                                  min_clip: float = 0.20) -> list[tuple[float, float]]:
    """Invert silence intervals into padded speech intervals, merging tiny micro-gaps."""
    if duration <= 0:
        return []
    if not silences:
        return [(0.0, round(duration, 4))]
    raw: list[tuple[float, float]] = []
    cursor = 0.0
    for s_start, s_end in sorted(silences):
        seg_end = min(duration, s_start + keep_pad)
        if seg_end - cursor >= min_clip:
            raw.append((max(0.0, cursor), seg_end))
        cursor = max(cursor, max(0.0, s_end - keep_pad))
    if duration - cursor >= min_clip:
        raw.append((cursor, duration))
    if not raw:
        return [(0.0, round(duration, 4))]
    merged: list[tuple[float, float]] = [raw[0]]
    for st, en in raw[1:]:
        prev_s, prev_e = merged[-1]
        if st - prev_e <= merge_gap:
            merged[-1] = (prev_s, max(prev_e, en))
        else:
            merged.append((st, en))
    return [(round(s, 3), round(e, 3)) for s, e in merged if e - s >= min_clip]


def create_edit_plan(input_mp4: Path, *, cut_silence: bool = True, noise_db: float = -38.0,
                     min_silence: float = 0.45, keep_pad: float = 0.12, punch_in: bool = True,
                     punch_zoom: float = 1.10, aspect: str = "9:16", reframe: str = "cover") -> EditPlan:
    input_mp4 = Path(input_mp4).resolve()
    if not input_mp4.is_file():
        raise EditError(f"Không tìm thấy video đầu vào: {input_mp4}")
    if aspect not in ASPECTS and reframe != "keep":
        raise EditError(f"aspect '{aspect}' không hợp lệ (chọn trong {list(ASPECTS)})")
    if reframe not in REFRAME_MODES:
        raise EditError(f"reframe '{reframe}' không hợp lệ (chọn trong {REFRAME_MODES})")
    meta = probe_media_info(input_mp4)
    dur = meta["duration"]
    if cut_silence and meta["has_audio"]:
        silences = detect_silences(input_mp4, noise_db=noise_db, min_silence=min_silence)
        spans = speech_segments_from_silences(dur, silences, keep_pad=keep_pad)
    else:
        spans = [(0.0, round(dur, 3))]
    segments: list[EditSegment] = []
    for idx, (st, en) in enumerate(spans, 1):
        zoom = round(punch_zoom, 3) if (punch_in and len(spans) > 1 and idx % 2 == 0) else 1.0
        segments.append(EditSegment(index=idx, start=st, end=en, zoom=zoom))
    edited_dur = round(sum(s.duration for s in segments), 3)
    return EditPlan(
        source=str(input_mp4), width=meta["width"], height=meta["height"], fps=meta["fps"],
        has_audio=meta["has_audio"], original_duration=round(dur, 3), edited_duration=edited_dur,
        aspect=aspect, reframe=reframe, segments=segments,
    )


def _ffmpeg_escape_path(path: Path) -> str:
    """Escape a Windows/POSIX path for FFmpeg filtergraph options like ass='...' or fontsdir='...'."""
    s = path.resolve().as_posix()
    return s.replace("\\", "/").replace(":", "\\:").replace("'", r"\'")


def _ass_time(sec: float) -> str:
    sec = max(0.0, sec)
    cs = int(round(sec * 100))
    h, rem = divmod(cs, 360000)
    m, rem = divmod(rem, 6000)
    s, c = divmod(rem, 100)
    return f"{h}:{m:02d}:{s:02d}.{c:02d}"


def _ass_escape(text: str) -> str:
    return text.replace("\\", r"\\").replace("{", r"\{").replace("}", r"\}")


def parse_srt_cues(srt_text: str) -> list[Cue]:
    blocks = re.split(r"\r?\n\s*\r?\n", srt_text.strip())
    cues: list[Cue] = []
    ts_re = re.compile(r"(\d+):(\d+):(\d+)[,.](\d+)\s*-->\s*(\d+):(\d+):(\d+)[,.](\d+)")
    for b in blocks:
        lines = [ln.strip() for ln in b.splitlines() if ln.strip()]
        if len(lines) < 2:
            continue
        m = ts_re.search(lines[0]) or (ts_re.search(lines[1]) if len(lines) >= 2 else None)
        if not m:
            continue
        text_start = 2 if ts_re.search(lines[1]) else 1
        txt = " ".join(lines[text_start:]).strip()
        if not txt:
            continue
        g = [int(x) for x in m.groups()]
        t0 = g[0] * 3600 + g[1] * 60 + g[2] + g[3] / 1000.0
        t1 = g[4] * 3600 + g[5] * 60 + g[6] + g[7] / 1000.0
        tokens = txt.split()
        span = max(0.05, t1 - t0)
        weights = [len(tok) + 1 for tok in tokens]
        tot_w = sum(weights) or 1
        cur = t0
        words: list[Word] = []
        for tok, w in zip(tokens, weights):
            nxt = cur + span * (w / tot_w)
            words.append(Word(tok, round(cur, 3), round(nxt, 3)))
            cur = nxt
        cues.append(Cue(round(t0, 3), round(t1, 3), words))
    return cues


def build_ass_subtitles(cues: list[Cue], width: int, height: int, style_name: str = "tiktok-pop") -> str:
    """Render TikTok safe-zone kinetic captions in SubStation Alpha (.ass) format."""
    if style_name not in CAPTION_STYLES:
        raise EditError(f"caption_style '{style_name}' không hợp lệ (chọn trong {CAPTION_STYLES})")
    scale = min(width, height) / 1080.0
    margin_v = int(round((360 if height > width else 90) * scale))
    margin_l = int(round(72 * scale))
    margin_r = int(round((140 if height > width else 72) * scale))

    # ASS colors are &HAABBGGRR
    if style_name == "hormozi":
        fsize = int(round(80 * scale))
        primary, secondary, outline_c, back_c = "&H00FFFFFF", "&H0000E6FF", "&H00000000", "&H80000000"
        border_style, outline, shadow, bold = 1, round(6 * scale, 1), round(3 * scale, 1), -1
    elif style_name == "dan-koe":
        fsize = int(round(64 * scale))
        primary, secondary, outline_c, back_c = "&H00FAFAFA", "&H00F8BD38", "&H0009090B", "&H90000000"
        border_style, outline, shadow, bold = 1, round(3 * scale, 1), round(4 * scale, 1), -1
    elif style_name == "box-pill":
        fsize = int(round(62 * scale))
        primary, secondary, outline_c, back_c = "&H00FFFFFF", "&H0066D1FF", "&H3814100E", "&H3814100E"
        border_style, outline, shadow, bold = 3, round(16 * scale, 1), 0, -1
    elif style_name == "karaoke":
        fsize = int(round(68 * scale))
        primary, secondary, outline_c, back_c = "&H0066D1FF", "&H00FFFFFF", "&H00000000", "&H70000000"
        border_style, outline, shadow, bold = 1, round(4.5 * scale, 1), round(2 * scale, 1), -1
    else:  # tiktok-pop
        fsize = int(round(72 * scale))
        primary, secondary, outline_c, back_c = "&H0066D1FF", "&H00FFFFFF", "&H00000000", "&H75000000"
        border_style, outline, shadow, bold = 1, round(5 * scale, 1), round(2.5 * scale, 1), -1

    header = "\n".join([
        "[Script Info]",
        "ScriptType: v4.00+",
        f"PlayResX: {width}",
        f"PlayResY: {height}",
        "WrapStyle: 0",
        "ScaledBorderAndShadow: yes",
        "",
        "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, "
        "Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
        f"Style: Default,Be Vietnam Pro,{fsize},{primary},{secondary},{outline_c},{back_c},{bold},0,0,0,100,100,0,0,"
        f"{border_style},{outline},{shadow},2,{margin_l},{margin_r},{margin_v},1",
        "",
        "[Events]",
        "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
    ])
    events: list[str] = []
    for cue in cues:
        if not cue.words:
            continue
        start_s, end_s = _ass_time(cue.t0), _ass_time(cue.t1)
        if style_name == "hormozi":
            parts = []
            for idx, w in enumerate(cue.words):
                dur_cs = max(5, int(round((w.t1 - w.t0) * 100)))
                word_txt = _ass_escape(w.text.upper())
                color_tag = r"{\c&H0000E6FF&}" if (idx == len(cue.words) - 1 or len(w.text) >= 5) else r"{\c&H00FFFFFF&}"
                parts.append(f"{{\\k{dur_cs}}}{color_tag}{word_txt}")
            anim = r"{\fscx84\fscy84\t(0,80,\fscx106\fscy106)\t(80,140,\fscx100\fscy100)}"
            events.append(f"Dialogue: 0,{start_s},{end_s},Default,,0,0,0,,{anim}{' '.join(parts)}")
        elif style_name == "dan-koe":
            words_rendered = []
            for idx, w in enumerate(cue.words):
                wt = _ass_escape(w.text)
                if idx == len(cue.words) - 1 and len(cue.words) > 1:
                    words_rendered.append(r"{\c&H0066D1FF&}" + wt + r"{\c&H00FAFAFA&}")
                else:
                    words_rendered.append(wt)
            anim = r"{\fad(90,60)\fscx96\fscy96\t(0,110,\fscx100\fscy100)}"
            events.append(f"Dialogue: 0,{start_s},{end_s},Default,,0,0,0,,{anim}{' '.join(words_rendered)}")
        elif style_name in ("tiktok-pop", "karaoke"):
            parts = []
            for w in cue.words:
                dur_cs = max(5, int(round((w.t1 - w.t0) * 100)))
                tag = "\\kf" if style_name == "karaoke" else "\\k"
                parts.append(f"{{{tag}{dur_cs}}}{_ass_escape(w.text)}")
            anim = r"{\fscx88\fscy88\t(0,85,\fscx103\fscy103)\t(85,140,\fscx100\fscy100)}" if style_name == "tiktok-pop" else r"{\fad(60,50)}"
            events.append(f"Dialogue: 0,{start_s},{end_s},Default,,0,0,0,,{anim}{' '.join(parts)}")
        else:  # box-pill
            txt = " ".join(_ass_escape(w.text) for w in cue.words)
            events.append(f"Dialogue: 0,{start_s},{end_s},Default,,0,0,0,,{{\\fad(70,50)}}{txt}")
    return header + "\n" + "\n".join(events) + "\n"


def _segment_video_filter(target_w: int, target_h: int, zoom: float, reframe: str, fps: float) -> tuple[str, bool]:
    """Return (filter_str_or_complex, is_complex) for reframing + punch-in zoom on one segment."""
    zw = int(round(target_w * zoom))
    zh = int(round(target_h * zoom))
    zw += zw % 2
    zh += zh % 2
    if reframe == "blur":
        graph = (
            f"[0:v]fps={fps:.3f},split=2[bg][fg];"
            f"[bg]scale={target_w}:{target_h}:force_original_aspect_ratio=increase,"
            f"crop={target_w}:{target_h},boxblur=24:4,eq=brightness=-0.12[bg2];"
            f"[fg]scale={zw}:-2:force_original_aspect_ratio=decrease[fg2];"
            f"[bg2][fg2]overlay=(W-w)/2:(H-h)/2,crop={target_w}:{target_h},setsar=1[vout]"
        )
        return graph, True
    vf = (
        f"fps={fps:.3f},"
        f"scale={zw}:{zh}:force_original_aspect_ratio=increase,"
        f"crop={target_w}:{target_h}:(iw-{target_w})/2:(ih-{target_h})/2,setsar=1"
    )
    return vf, False


def render_edit(plan: EditPlan, out_mp4: Path, work_dir: Path, *,
                srt_path: Path | None = None, script_text: str | None = None,
                caption_style: str = "tiktok-pop", master_voice: bool = True,
                music_path: Path | None = None, music_volume: float = 0.26,
                sfx: bool = True, preview: bool = False, log=print) -> tuple[Path, Path | None]:
    """Execute an EditPlan into a finished MP4 (+ optional SRT) locally via FFmpeg."""
    source = Path(plan.source)
    if not source.is_file():
        raise EditError(f"Không tìm thấy video nguồn: {source}")
    if not plan.segments:
        raise EditError("EditPlan không có đoạn cắt nào")

    work_dir.mkdir(parents=True, exist_ok=True)
    seg_dir = work_dir / "segments"
    seg_dir.mkdir(parents=True, exist_ok=True)

    if plan.reframe == "keep":
        target_w, target_h = plan.width - plan.width % 2, plan.height - plan.height % 2
    else:
        target_w, target_h = ASPECTS[plan.aspect]
    if preview:
        target_w, target_h = (target_w // 2) - (target_w // 2) % 2, (target_h // 2) - (target_h // 2) % 2
    fps = min(plan.fps, 15.0) if preview else plan.fps
    enc = render.encoder_args(preview)

    log(f"[1/4] Cắt & chuẩn hoá {len(plan.segments)} đoạn ({plan.original_duration:.1f}s -> {plan.edited_duration:.1f}s, tiết kiệm {plan.saved_pct}%)")
    v_parts: list[Path] = []
    a_parts: list[Path] = []
    broll_sfx_times: list[float] = []
    timeline_cursor = 0.0

    for seg in plan.segments:
        dur = seg.duration
        if dur <= 0.02:
            continue
        vp = seg_dir / f"v_{seg.index:04d}.mp4"
        if seg.broll:
            bpath = Path(seg.broll)
            if not bpath.is_absolute():
                bpath = source.parent / bpath
            if not bpath.is_file():
                raise EditError(f"B-roll không tồn tại cho đoạn #{seg.index}: {bpath}")
            broll_sfx_times.append(timeline_cursor)
            is_img = bpath.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}
            vf, _ = _segment_video_filter(target_w, target_h, 1.04, "cover", fps)
            if is_img:
                ffmpeg.run(["-loop", "1", "-t", f"{dur:.4f}", "-i", str(bpath),
                            "-vf", vf, *enc, "-pix_fmt", "yuv420p", "-an", str(vp)])
            else:
                ffmpeg.run(["-stream_loop", "-1", "-t", f"{dur:.4f}", "-i", str(bpath),
                            "-vf", vf, *enc, "-pix_fmt", "yuv420p", "-an", str(vp)])
        else:
            vf, is_complex = _segment_video_filter(target_w, target_h, seg.zoom, plan.reframe, fps)
            if is_complex:
                ffmpeg.run(["-ss", f"{seg.start:.4f}", "-t", f"{dur:.4f}", "-i", str(source),
                            "-filter_complex", vf, "-map", "[vout]", *enc, "-pix_fmt", "yuv420p", "-an", str(vp)])
            else:
                ffmpeg.run(["-ss", f"{seg.start:.4f}", "-t", f"{dur:.4f}", "-i", str(source),
                            "-vf", vf, *enc, "-pix_fmt", "yuv420p", "-an", str(vp)])
        v_parts.append(vp)

        if plan.has_audio:
            ap = seg_dir / f"a_{seg.index:04d}.wav"
            ffmpeg.run(["-ss", f"{seg.start:.4f}", "-t", f"{dur:.4f}", "-i", str(source),
                        "-vn", "-ar", str(audio.SAMPLE_RATE), "-ac", "2", "-c:a", "pcm_s16le", str(ap)])
            a_parts.append(ap)
        timeline_cursor = round(timeline_cursor + dur, 4)

    raw_video = work_dir / "concat_video.mp4"
    render.concat_videos(v_parts, raw_video)
    actual_total = round(ffmpeg.probe_duration(raw_video), 4)

    # 2. Assemble & master speech audio
    log("[2/4] Xử lý âm thanh (-16 LUFS broadcast + nhạc nền + SFX)")
    voice_wav = work_dir / "voice_raw.wav"
    if a_parts:
        alist = work_dir / "audio_parts.txt"
        alist.write_text("".join(f"file '{p.resolve().as_posix()}'\n" for p in a_parts), encoding="utf-8")
        concat_a = work_dir / "concat_audio.wav"
        ffmpeg.run(["-f", "concat", "-safe", "0", "-i", str(alist), "-c:a", "pcm_s16le", str(concat_a)])
        if master_voice:
            ffmpeg.run(["-i", str(concat_a), "-af", audio.VOICE_MASTER, "-ar", str(audio.SAMPLE_RATE),
                        "-ac", "2", "-c:a", "pcm_s16le", str(voice_wav)])
        else:
            voice_wav = concat_a
    else:
        ffmpeg.run(["-f", "lavfi", "-i", f"anullsrc=r={audio.SAMPLE_RATE}:cl=stereo:d={actual_total:.3f}",
                    "-c:a", "pcm_s16le", str(voice_wav)])

    sfx_events: list[tuple[Path, float, float]] = []
    if sfx and broll_sfx_times:
        whoosh = audio.make_sfx("whoosh", work_dir / "sfx")
        sfx_events.extend((whoosh, t, 0.30) for t in broll_sfx_times)

    master_wav = work_dir / "master.wav"
    audio.mix_master(voice_wav, music_path, music_volume if music_path else 0.0, None, [],
                     actual_total, master_wav, sfx_events=sfx_events)

    # 3. Captions (from SRT or pause-aligned script)
    cues: list[Cue] = []
    if srt_path and Path(srt_path).is_file():
        cues = parse_srt_cues(Path(srt_path).read_text(encoding="utf-8"))
    elif script_text and script_text.strip():
        from . import tts
        words = tts.align_by_pauses(script_text.strip(), voice_wav, actual_total)
        max_ch = 18 if caption_style == "hormozi" else 28
        cues = build_cues(words, max_chars=max_ch)

    final_video = raw_video
    out_srt: Path | None = None
    if cues:
        log(f"[3/4] Burn phụ đề kinetic ({caption_style}, {len(cues)} cụm từ trong TikTok safe zone)")
        ass_path = work_dir / "captions.ass"
        ass_path.write_text(build_ass_subtitles(cues, target_w, target_h, style_name=caption_style), encoding="utf-8")
        subbed_video = work_dir / "subbed_video.mp4"
        ass_esc = _ffmpeg_escape_path(ass_path)
        fonts_esc = _ffmpeg_escape_path(FONTS_DIR)
        ffmpeg.run(["-i", str(raw_video), "-vf", f"ass='{ass_esc}':fontsdir='{fonts_esc}'",
                    *enc, "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(subbed_video)])
        final_video = subbed_video
        out_srt = out_mp4.with_suffix(".srt")
        out_srt.parent.mkdir(parents=True, exist_ok=True)
        st = SceneTiming("edit", 0.0, actual_total, 0.0, actual_total,
                         [w for c in cues for w in c.words], cues, [])
        out_srt.write_text(to_srt([st]), encoding="utf-8")
    else:
        log("[3/4] Phụ đề: bỏ qua (truyền --srt hoặc --script để bật phụ đề động)")

    log(f"[4/4] Xuất MP4 hoàn chỉnh -> {out_mp4}")
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    render.mux(final_video, master_wav, out_mp4)
    after_render(out_mp4, log, trial=preview)
    return out_mp4, out_srt
