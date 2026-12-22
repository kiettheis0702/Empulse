"""Stage 4: Per-Chunk Voiced Leveler, Elastic Target-Duration Fit & 48 kHz Mastering."""
from __future__ import annotations

import subprocess
from dataclasses import dataclass
from pathlib import Path
from uuid import uuid4

import librosa
import numpy as np
import soundfile as sf

from voicecard.card import load_card

from .config import TEMP_DIR
from .engines.base import ChunkSynthResult
from .enroll import VoiceProfile, find_ffmpeg


@dataclass
class ChunkSpanTiming:
    chunk_index: int
    scene_id: str | None
    raw_text: str
    normalized_text: str
    start_sec: float
    end_sec: float
    pause_after_sec: float
    voice_id: str | None = None
    speaker_label: str | None = None
    tempo_applied: float = 1.0


@dataclass
class AssembledAudio:
    wav_path: Path
    mp3_path: Path | None
    sample_rate: int
    duration_sec: float
    peak: float
    clipped_samples: int
    mastered: bool
    chunk_spans: list[ChunkSpanTiming]
    duration_fit: dict | None = None
    scene_duration_fits: dict[str, dict] | None = None


def _room_template(profile: VoiceProfile, sr: int) -> np.ndarray:
    """Never loop residual syllables or music from synthetic references in gaps or under a dub."""
    if not profile.room_tone_wav or not load_card(profile.dir.parent, profile.voice_id).tuning.room_tone:
        return np.empty(0, dtype=np.float32)
    try:
        audio, rate = sf.read(profile.room_tone_wav, dtype="float32")
        if rate == sr:
            return audio.mean(axis=1) if audio.ndim > 1 else audio
    except (OSError, RuntimeError, ValueError):
        pass
    return np.empty(0, dtype=np.float32)


def _make_room_pause(room_template: np.ndarray, length_samples: int, rng: np.random.Generator) -> np.ndarray:
    """Synthesize a seamless natural pause from the speaker's quiet room-tone floor."""
    if length_samples <= 0:
        return np.zeros(0, dtype=np.float32)
    if len(room_template) < 64:
        return np.zeros(length_samples, dtype=np.float32)

    out = np.empty(length_samples, dtype=np.float32)
    filled = 0
    tpl_len = len(room_template)
    while filled < length_samples:
        offset = int(rng.integers(0, max(1, tpl_len // 2)))
        piece = room_template[offset:]
        take_n = min(len(piece), length_samples - filled)
        out[filled:filled + take_n] = piece[:take_n]
        filled += take_n

    fade = min(240, length_samples // 4)
    if fade > 1:
        out[:fade] *= np.linspace(0.0, 1.0, fade, dtype=np.float32)
        out[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)
    return out * 0.45


def _voiced_rms_level(samples: np.ndarray, top_db: float = 34.0) -> float:
    """Measure active voiced RMS ignoring internal micro-silences."""
    if len(samples) == 0:
        return 0.0
    intervals = librosa.effects.split(samples, top_db=top_db, frame_length=1024, hop_length=256)
    if len(intervals) > 0:
        voiced = np.concatenate([samples[s:e] for s, e in intervals if e > s])
        if len(voiced) > 128:
            return float(np.sqrt(np.mean(voiced ** 2)))
    return float(np.sqrt(np.mean(samples ** 2)))


def _level_chunk_voiced_rms(
    samples: np.ndarray,
    *,
    target_rms: float = 0.145,
    gain_db: float = 0.0,
) -> np.ndarray:
    """Match chunk voiced loudness to a steady broadcast target (`±0.4 dB`), applying director `gain_db`."""
    cur_rms = _voiced_rms_level(samples)
    if cur_rms < 1e-4:
        return samples
    desired_rms = target_rms * float(10.0 ** (gain_db / 20.0))
    scale = float(np.clip(desired_rms / cur_rms, 0.32, 2.80))
    out = (samples * scale).astype(np.float32)
    peak = float(np.max(np.abs(out))) if len(out) else 0.0
    if peak > 0.94:
        out = out * (0.94 / peak)
    return out


STYLE_PRESET_DEFAULTS: dict[str, dict] = {
    "studio": {
        "pause_scale": 1.0,
        "tempo": 1.0,
        "af_chain": (
            "highpass=f=65,"
            "equalizer=f=175:t=q:w=1.2:g=1.2,"
            "equalizer=f=3600:t=q:w=1.4:g=0.9,"
            "highshelf=f=10500:g=-1.2,"
            "acompressor=threshold=-19dB:ratio=1.9:attack=12:release=160,"
            "loudnorm=I=-16:TP=-1.5:LRA=10"
        ),
    },
    "tiktok-viral": {
        "pause_scale": 0.62,
        "tempo": 1.07,
        "af_chain": (
            "highpass=f=75,"
            "equalizer=f=185:t=q:w=1.3:g=1.0,"
            "equalizer=f=3650:t=q:w=1.3:g=1.8,"
            "equalizer=f=7200:t=q:w=2.0:g=-1.6,"
            "acompressor=threshold=-20dB:ratio=2.4:attack=8:release=120,"
            "loudnorm=I=-14:TP=-1.2:LRA=7"
        ),
    },
    "edu-clear": {
        "pause_scale": 0.80,
        "tempo": 1.02,
        "af_chain": (
            "highpass=f=70,"
            "equalizer=f=170:t=q:w=1.2:g=0.9,"
            "equalizer=f=3800:t=q:w=1.4:g=1.5,"
            "equalizer=f=7400:t=q:w=2.0:g=-1.2,"
            "acompressor=threshold=-19dB:ratio=2.1:attack=10:release=140,"
            "loudnorm=I=-15:TP=-1.4:LRA=8"
        ),
    },
    "story-podcast": {
        "pause_scale": 1.15,
        "tempo": 0.98,
        "af_chain": (
            "highpass=f=60,"
            "equalizer=f=160:t=q:w=1.1:g=1.6,"
            "equalizer=f=3400:t=q:w=1.5:g=0.6,"
            "highshelf=f=10000:g=-1.5,"
            "acompressor=threshold=-18dB:ratio=1.8:attack=15:release=190,"
            "loudnorm=I=-16:TP=-1.5:LRA=11"
        ),
    },
}


def _apply_pitch_preserving_tempo(samples: np.ndarray, sr: int, tempo: float) -> np.ndarray:
    """Stretch/compress utterance speed cleanly without altering speaker pitch (FFmpeg WSOLA atempo)."""
    t = float(np.clip(tempo, 0.75, 1.45))
    if abs(t - 1.0) < 0.010 or len(samples) < int(0.15 * sr):
        return samples
    ffmpeg = find_ffmpeg()
    token = uuid4().hex
    tmp_in = TEMP_DIR / f"tempo_in_{token}.wav"
    tmp_out = TEMP_DIR / f"tempo_out_{token}.wav"
    sf.write(str(tmp_in), samples, sr, subtype="PCM_24")
    try:
        proc = subprocess.run(
            [
                ffmpeg, "-v", "error", "-y",
                "-i", str(tmp_in),
                "-af", f"atempo={t:.4f},aresample={sr}",
                "-ac", "1", "-ar", str(sr), "-c:a", "pcm_s24le",
                str(tmp_out),
            ],
            capture_output=True,
            text=True,
        )
        if proc.returncode == 0 and tmp_out.exists():
            out, _ = sf.read(str(tmp_out), dtype="float32")
            return out.mean(axis=1).astype(np.float32) if out.ndim > 1 else out.astype(np.float32)
        return samples
    finally:
        tmp_in.unlink(missing_ok=True)
        tmp_out.unlink(missing_ok=True)


def master_wav_broadcast(
    raw_wav: Path,
    out_wav: Path,
    *,
    sample_rate: int = 48000,
    expected_samples: int | None = None,
    style_preset: str = "studio",
) -> None:
    """Apply preset-specific studio voice EQ + compression + LUFS loudness normalization."""
    ffmpeg = find_ffmpeg()
    preset_cfg = STYLE_PRESET_DEFAULTS.get(style_preset, STYLE_PRESET_DEFAULTS["studio"])
    af_chain = f"{preset_cfg['af_chain']},aresample={sample_rate}"
    # Concurrent jobs all export voice_48k.wav in separate folders but share TEMP_DIR.
    tmp_master = TEMP_DIR / f"master_{uuid4().hex}.wav"
    cmd = [
        ffmpeg,
        "-v", "error",
        "-y",
        "-i", str(raw_wav),
        "-af", af_chain,
        "-ac", "1",
        "-ar", str(sample_rate),
        "-c:a", "pcm_s24le",
        str(tmp_master),
    ]
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True)
        if proc.returncode != 0 or not tmp_master.exists():
            raise RuntimeError(f"FFmpeg mastering thất bại: {proc.stderr[:300]}")
        samples, sr = sf.read(str(tmp_master), dtype="float32")
        if samples.ndim > 1:
            samples = samples.mean(axis=1)
        if expected_samples is not None:
            if len(samples) > expected_samples:
                samples = samples[:expected_samples]
            elif len(samples) < expected_samples:
                samples = np.pad(samples, (0, expected_samples - len(samples)))
        peak = float(np.max(np.abs(samples))) if len(samples) else 0.0
        if peak > 0.96:
            samples = samples * (0.95 / peak)
        sf.write(str(out_wav), samples, sr, subtype="PCM_24")
    finally:
        tmp_master.unlink(missing_ok=True)


def export_mp3_192k(wav_path: Path, mp3_path: Path) -> None:
    ffmpeg = find_ffmpeg()
    cmd = [
        ffmpeg,
        "-v", "error",
        "-y",
        "-i", str(wav_path),
        "-ac", "1",
        "-ar", "48000",
        "-c:a", "libmp3lame",
        "-b:a", "192k",
        str(mp3_path),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"FFmpeg xuất MP3 thất bại: {proc.stderr[:300]}")


def _append_or_overlap(
    pieces: list[np.ndarray],
    seg: np.ndarray,
    overlap_samples: int,
    sr: int,
) -> int:
    """Append `seg` or crossfade-overlap its head onto the tail of `pieces` (`[chồng lời]` cross-talk).

    Uses smooth tapering (previous speaker 1.0 -> 0.85, incoming speaker fade-in) without localized
    per-window peak squashing, leaving peak ceiling & broadcast limiting to the global pass.
    """
    if overlap_samples <= 0 or not pieces or len(seg) == 0:
        pieces.append(seg)
        return 0
    while len(pieces) > 1 and len(pieces[-1]) < overlap_samples:
        tail2 = np.concatenate([pieces[-2], pieces[-1]])
        pieces.pop()
        pieces[-1] = tail2
    ov = min(overlap_samples, len(pieces[-1]), len(seg))
    if ov <= 0:
        pieces.append(seg)
        return 0
    prev_tail = pieces[-1][-ov:] * np.linspace(1.0, 0.85, ov, dtype=np.float32)
    seg_ov = seg[:ov].copy()
    fade_n = min(int(0.012 * sr), ov)
    if fade_n > 2:
        seg_ov[:fade_n] *= np.linspace(0.0, 1.0, fade_n, dtype=np.float32)
    mixed = (prev_tail + seg_ov).astype(np.float32)
    pieces[-1] = np.concatenate([pieces[-1][:-ov], mixed, seg[ov:]])
    return ov


def assemble_and_master(
    chunk_results: list[ChunkSynthResult],
    profile: VoiceProfile,
    out_wav: Path,
    *,
    pause_scale: float = 1.0,
    tempo: float = 1.0,
    style_preset: str = "studio",
    target_duration_sec: float | None = None,
    scene_target_durations: dict[str, float] | None = None,
    level_chunks: bool = True,
    master_audio: bool = True,
    also_mp3: bool = True,
) -> AssembledAudio:
    """Stitch chunk takes with single-pass WSOLA tempo, voiced RMS leveling, overlap & 48kHz mastering."""
    sr = 48000
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    preset_cfg = STYLE_PRESET_DEFAULTS.get(style_preset, STYLE_PRESET_DEFAULTS["studio"])
    eff_pause_scale = float(pause_scale) * (float(preset_cfg["pause_scale"]) if pause_scale == 1.0 else 1.0)
    eff_tempo = float(tempo) if abs(float(tempo) - 1.0) >= 0.01 else float(preset_cfg["tempo"])

    room_tpl = _room_template(profile, sr)

    lead_sec = 0.04 if style_preset == "tiktok-viral" else 0.06
    raw_segs: list[np.ndarray] = []
    base_tempos: list[float] = []
    max_tempos: list[float] = []
    gain_dbs: list[float] = []
    lead_pauses: list[float] = []
    after_pauses: list[float] = []
    elastic_flags: list[bool] = []
    overlaps: list[float] = []

    for idx, item in enumerate(chunk_results):
        seg = item.selected.samples
        if item.selected.sample_rate != sr:
            seg = librosa.resample(seg, orig_sr=item.selected.sample_rate, target_sr=sr, res_type="soxr_vhq")
        seg = seg.astype(np.float32)
        raw_segs.append(seg)

        raw_tempo_mul = float(getattr(item, "tempo_mul", 1.0) or 1.0)
        # Protect Vietnamese hỏi/ngã dip contours ('Thảo', 'nghĩ') with a stricter 1.12x ceiling on [nhanh]
        t_cap = 1.12 if raw_tempo_mul > 1.01 else 1.18
        max_tempos.append(t_cap)
        if abs(raw_tempo_mul - 1.0) >= 0.01:
            b_tempo = float(np.clip(eff_tempo * raw_tempo_mul, 0.85, t_cap))
        else:
            b_tempo = float(np.clip(eff_tempo, 0.75, 1.45))
        base_tempos.append(b_tempo)
        gain_dbs.append(float(getattr(item, "gain_db", 0.0) or 0.0))

        lead_pauses.append(max(0.0, float(getattr(item, "lead_pause_sec", 0.0) or 0.0)))
        ov_req = max(0.0, float(getattr(item, "overlap_prev_sec", 0.0) or 0.0)) if idx > 0 else 0.0
        overlaps.append(ov_req)

        is_last = idx == len(chunk_results) - 1
        explicit_p = bool(getattr(item, "explicit_pause_after", False))
        if is_last and not explicit_p:
            p_sec = 0.12
            elastic = False
        elif explicit_p:
            p_sec = max(0.0, float(item.pause_after))
            elastic = False
        else:
            p_sec = max(0.07, float(item.pause_after) * eff_pause_scale)
            cur_v = getattr(item, "voice_id", None)
            nxt_v = getattr(chunk_results[idx + 1], "voice_id", None)
            if cur_v and nxt_v and cur_v != nxt_v:
                p_sec = float(np.clip(p_sec * 0.55, 0.15, 0.24))
            elastic = True
        after_pauses.append(p_sec)
        elastic_flags.append(elastic)

    def _pred_dur(i: int, mul: float = 1.0) -> float:
        eff_t = float(np.clip(base_tempos[i] * mul, 0.85, max_tempos[i]))
        return len(raw_segs[i]) / (sr * max(eff_t, 0.1))

    # Zero inter-turn silence on overlapped utterances ([chồng lời])
    for idx in range(1, len(chunk_results)):
        if overlaps[idx] > 0.01:
            after_pauses[idx - 1] = 0.0
            elastic_flags[idx - 1] = False
            lead_pauses[idx] = 0.0
            max_ov = min(_pred_dur(idx - 1), _pred_dur(idx)) * 0.45
            overlaps[idx] = min(overlaps[idx], max_ov)

    fit_muls: list[float] = [1.0] * len(chunk_results)
    sc_naturals: dict[str, float] = {}

    # Stage A: Plan Per-Scene Target-Duration Fit (`scenes[].target_duration`) BEFORE running WSOLA
    if scene_target_durations and raw_segs:
        for sid_key, raw_sc_target in scene_target_durations.items():
            target_sc = float(raw_sc_target or 0.0)
            if target_sc <= 0.35:
                continue
            idxs = [i for i, cr in enumerate(chunk_results) if cr.scene_id == sid_key]
            if not idxs:
                continue
            sc_margin = 0.12
            sc_speech = sum(_pred_dur(i) for i in idxs)
            sc_fixed = (
                sum(lead_pauses[i] for i in idxs[1:])
                + sum(after_pauses[i] for i in idxs[:-1] if not elastic_flags[i])
                - sum(overlaps[i] for i in idxs[1:])
            )
            sc_elastic = sum(after_pauses[i] for i in idxs[:-1] if elastic_flags[i])
            cur_sc_total = sc_speech + sc_fixed + sc_elastic + sc_margin
            sc_naturals[sid_key] = cur_sc_total
            diff_sc = target_sc - cur_sc_total

            if abs(diff_sc) > 0.015 and sc_elastic > 0.05:
                desired_el = float(np.clip(sc_elastic + diff_sc, sc_elastic * 0.52, sc_elastic * 1.50))
                ratio_el = desired_el / sc_elastic
                for i in idxs[:-1]:
                    if elastic_flags[i]:
                        after_pauses[i] *= ratio_el
                cur_sc_total = sc_speech + sc_fixed + sum(after_pauses[i] for i in idxs[:-1]) + sc_margin

            rem_sc_speech = target_sc - (sc_fixed + sum(after_pauses[i] for i in idxs[:-1]) + sc_margin)
            if sc_speech > 0.15 and abs(target_sc - cur_sc_total) > 0.020:
                needed_t_sc = 9.99 if rem_sc_speech <= 0.05 else (sc_speech / rem_sc_speech)
                for i in idxs:
                    fit_muls[i] *= needed_t_sc

    # Stage B: Plan Job-Level Target-Duration Fit BEFORE running WSOLA
    natural_job_dur: float | None = None
    if target_duration_sec is not None and target_duration_sec > 0.35 and raw_segs:
        speech_dur_pred = sum(_pred_dur(i, fit_muls[i]) for i in range(len(raw_segs)))
        ov_sum = sum(overlaps)
        fixed_pauses = lead_sec + sum(lead_pauses) + sum(p for p, el in zip(after_pauses, elastic_flags) if not el) - ov_sum
        elastic_sum = sum(p for p, el in zip(after_pauses, elastic_flags) if el)
        cur_total = speech_dur_pred + fixed_pauses + elastic_sum
        natural_job_dur = cur_total
        diff = target_duration_sec - cur_total

        if abs(diff) > 0.015 and elastic_sum > 0.05:
            desired_elastic = float(np.clip(elastic_sum + diff, elastic_sum * 0.52, elastic_sum * 1.50))
            ratio_p = desired_elastic / elastic_sum
            after_pauses = [p * ratio_p if el else p for p, el in zip(after_pauses, elastic_flags)]
            cur_total = speech_dur_pred + fixed_pauses + sum(p for p, el in zip(after_pauses, elastic_flags) if el)

        rem_speech_budget = target_duration_sec - (lead_sec + sum(lead_pauses) + sum(after_pauses) - ov_sum)
        if speech_dur_pred > 0.15 and abs(target_duration_sec - cur_total) > 0.025:
            needed_job_mul = 9.99 if rem_speech_budget <= 0.05 else (speech_dur_pred / rem_speech_budget)
            fit_muls = [m * needed_job_mul for m in fit_muls]

    # Stage C: Execute AT MOST ONE pitch-preserving WSOLA tempo pass + voiced RMS leveling per chunk!
    prepared_segs: list[np.ndarray] = []
    final_tempos: list[float] = []
    for idx, raw_s in enumerate(raw_segs):
        has_fit = abs(fit_muls[idx] - 1.0) >= 0.005
        if has_fit or abs(base_tempos[idx] - eff_tempo) >= 0.005:
            f_tempo = float(np.clip(base_tempos[idx] * fit_muls[idx], 0.85, max_tempos[idx]))
        else:
            f_tempo = base_tempos[idx]
        final_tempos.append(f_tempo)
        seg = _apply_pitch_preserving_tempo(raw_s, sr, f_tempo) if abs(f_tempo - 1.0) >= 0.010 else raw_s
        if level_chunks or abs(gain_dbs[idx]) > 0.05:
            seg = _level_chunk_voiced_rms(seg, target_rms=0.145, gain_db=gain_dbs[idx])
        prepared_segs.append(seg)
        if idx > 0 and overlaps[idx] > 0.01:
            max_ov_real = min(len(prepared_segs[idx - 1]), len(seg)) * 0.45 / sr
            overlaps[idx] = min(overlaps[idx], max_ov_real)

    # Finalize Per-Scene tail holds & record exact `scene_duration_fits`
    scene_duration_fits: dict[str, dict] = {}
    if scene_target_durations and prepared_segs:
        for sid_key, raw_sc_target in scene_target_durations.items():
            target_sc = float(raw_sc_target or 0.0)
            if target_sc <= 0.35:
                continue
            idxs = [i for i, cr in enumerate(chunk_results) if cr.scene_id == sid_key]
            if not idxs:
                continue
            sc_margin = 0.12
            final_span_dur = (
                sum(len(prepared_segs[i]) / sr for i in idxs)
                + sum(lead_pauses[i] for i in idxs[1:])
                + sum(after_pauses[i] for i in idxs[:-1])
                - sum(overlaps[i] for i in idxs[1:])
            )
            min_possible_sc = final_span_dur + sc_margin
            max_hold_sc = max(1.80, target_sc * 0.40)
            if min_possible_sc > target_sc + 0.045:
                sc_status = "overflow"
                achieved_sc = round(min_possible_sc, 3)
            elif (target_sc - min_possible_sc) > max_hold_sc:
                after_pauses[idxs[-1]] = max(after_pauses[idxs[-1]], max_hold_sc)
                elastic_flags[idxs[-1]] = False
                sc_status = "underflow"
                achieved_sc = round(final_span_dur + 0.04 + max_hold_sc, 3)
            else:
                extra_guard = 0.08 if idxs[-1] < len(chunk_results) - 1 else 0.02
                needed_tail_p = max(0.08, (target_sc - 0.04 - final_span_dur) + extra_guard)
                after_pauses[idxs[-1]] = max(after_pauses[idxs[-1]], needed_tail_p)
                elastic_flags[idxs[-1]] = False
                sc_status = "ok"
                achieved_sc = round(target_sc, 3)
            scene_duration_fits[sid_key] = {
                "target": round(target_sc, 3),
                "natural": round(sc_naturals.get(sid_key, min_possible_sc), 3),
                "achieved": achieved_sc,
                "tempo_applied": round(float(np.mean([final_tempos[i] for i in idxs])), 3),
                "status": sc_status,
            }

    # Finalize Job-Level sample padding & record exact `duration_fit`
    tail_pad_samples = 0
    job_duration_fit: dict | None = None
    if target_duration_sec is not None and target_duration_sec > 0.35 and prepared_segs:
        est_samples = (
            int(round(lead_sec * sr))
            + sum(int(round(lp * sr)) for lp in lead_pauses)
            + sum(len(s) for s in prepared_segs)
            + sum(int(round(ap * sr)) for ap in after_pauses)
            - sum(int(round(ov * sr)) for ov in overlaps)
        )
        target_samples = int(round(target_duration_sec * sr))
        max_pad_samples = int(round(max(1.80, target_duration_sec * 0.35) * sr))
        if target_samples > est_samples:
            if (target_samples - est_samples) <= max_pad_samples:
                tail_pad_samples = target_samples - est_samples
                job_status = "ok"
            else:
                tail_pad_samples = max_pad_samples
                job_status = "underflow"
            est_final_sec = (est_samples + tail_pad_samples) / sr
        else:
            shave = min(est_samples - target_samples, max(0, int(round(after_pauses[-1] * sr)) - int(0.03 * sr))) if after_pauses else 0
            if after_pauses and shave > 0:
                after_pauses[-1] = max(0.03, (int(round(after_pauses[-1] * sr)) - shave) / sr)
            est_final_sec = (est_samples - shave) / sr
            job_status = "overflow" if est_final_sec > target_duration_sec + 0.045 else "ok"
        job_duration_fit = {
            "target": round(target_duration_sec, 3),
            "natural": round(natural_job_dur if natural_job_dur is not None else est_final_sec, 3),
            "achieved": round(est_final_sec, 3),
            "tempo_applied": round(float(np.mean(final_tempos)), 3),
            "status": job_status,
        }

    rng = np.random.default_rng(2026)
    pieces: list[np.ndarray] = []
    spans: list[ChunkSpanTiming] = []
    cursor_samples = 0

    lead_in = _make_room_pause(room_tpl, int(round(lead_sec * sr)), rng)
    pieces.append(lead_in)
    cursor_samples += len(lead_in)

    for idx, item in enumerate(chunk_results):
        lp_samples = int(round(lead_pauses[idx] * sr))
        if lp_samples > 0:
            pieces.append(_make_room_pause(room_tpl, lp_samples, rng))
            cursor_samples += lp_samples

        seg = prepared_segs[idx]
        ov_req_samples = int(round(overlaps[idx] * sr)) if idx > 0 else 0
        ov_used = _append_or_overlap(pieces, seg, ov_req_samples, sr)
        start_s = (cursor_samples - ov_used) / sr
        cursor_samples = cursor_samples - ov_used + len(seg)
        end_s = cursor_samples / sr

        pause_samples = int(round(after_pauses[idx] * sr))
        if pause_samples > 0:
            pieces.append(_make_room_pause(room_tpl, pause_samples, rng))
            cursor_samples += pause_samples

        spans.append(
            ChunkSpanTiming(
                chunk_index=item.chunk_index,
                scene_id=item.scene_id,
                raw_text=item.raw_text,
                normalized_text=item.normalized_text,
                start_sec=round(start_s, 3),
                end_sec=round(end_s, 3),
                pause_after_sec=round(pause_samples / sr, 3),
                voice_id=getattr(item, "voice_id", None),
                speaker_label=getattr(item, "speaker_label", None),
                tempo_applied=final_tempos[idx],
            )
        )

    if tail_pad_samples > 0:
        pieces.append(_make_room_pause(room_tpl, tail_pad_samples, rng))
        cursor_samples += tail_pad_samples

    full = np.concatenate(pieces) if pieces else np.zeros(int(0.5 * sr), dtype=np.float32)
    peak_raw = float(np.max(np.abs(full))) if len(full) else 0.0
    if peak_raw > 1e-6:
        gain = min(0.92 / peak_raw, 2.2)
        full = full * gain

    raw_out = TEMP_DIR / f"raw_assembled_{uuid4().hex}.wav"
    try:
        if master_audio and len(chunk_results) > 0:
            sf.write(str(raw_out), full, sr, subtype="PCM_24")
            master_wav_broadcast(
                raw_out,
                out_wav,
                sample_rate=sr,
                expected_samples=len(full),
                style_preset=style_preset,
            )
        else:
            sf.write(str(out_wav), full, sr, subtype="PCM_24")
    finally:
        raw_out.unlink(missing_ok=True)

    final_samples, final_sr = sf.read(str(out_wav), dtype="float32")
    final_peak = float(np.max(np.abs(final_samples))) if len(final_samples) else 0.0
    clipped = int(np.sum(np.abs(final_samples) >= 0.998))
    final_dur_sec = round(len(final_samples) / final_sr, 3)
    if job_duration_fit is not None:
        job_duration_fit["achieved"] = final_dur_sec

    mp3_path: Path | None = None
    if also_mp3:
        mp3_path = out_wav.with_suffix(".mp3")
        export_mp3_192k(out_wav, mp3_path)

    return AssembledAudio(
        wav_path=out_wav,
        mp3_path=mp3_path,
        sample_rate=final_sr,
        duration_sec=final_dur_sec,
        peak=round(final_peak, 4),
        clipped_samples=clipped,
        mastered=master_audio,
        chunk_spans=spans,
        duration_fit=job_duration_fit,
        scene_duration_fits=scene_duration_fits or None,
    )
