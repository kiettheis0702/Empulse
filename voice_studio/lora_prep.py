"""Stage 6: Automated Dataset Builder for VoxCPM2 Vietnamese Speaker LoRA (Colab Ready).

Takes one or more raw recordings / videos (5–60 minutes total) of a target speaker:
1. Extracts audio & removes background music via GPU HDemucs when detected.
2. Segments clean utterances (2.8s – 12.5s), rejecting clipped or noisy fragments.
3. Transcribes every segment via local `whisper-large-v3-turbo` and normalizes digits/units
   into clean Vietnamese text so acoustic tokens align 1:1 with text tokens.
4. Pairs each training clip with a clean reference clip (`ref_audio`) of the same speaker
   to jointly optimize Controllable/Reference Cloning and Vietnamese pronunciation.
5. Writes `train.jsonl`, `val.jsonl`, `voxcpm2_lora.yaml`, and bundles `lora_dataset.zip`
   ready to drop into `colab/VoxCPM2_VN_LoRA_Studio.ipynb`.
"""
from __future__ import annotations

import json
import time
import zipfile
from dataclasses import dataclass
from pathlib import Path
from typing import Callable, Literal

import numpy as np
import soundfile as sf

from .config import LORAS_DIR, TEMP_DIR, check_hardware, release_gpu_memory, resolve_whisper_path
from .enroll import (
    VIDEO_EXTS,
    _apply_micro_fade,
    _extract_audio_44k_stereo,
    _highpass_and_normalize,
    _segment_utterances,
    slugify_voice_id,
)
from .normalizer import VietnameseTextNormalizer

MEDIA_EXTS = {".wav", ".mp3", ".m4a", ".flac", ".ogg", ".opus", ".aac", *VIDEO_EXTS}


@dataclass
class LoRADatasetSummary:
    speaker_id: str
    dataset_dir: Path
    zip_path: Path
    total_clips: int
    train_clips: int
    val_clips: int
    total_minutes: float
    recommended_steps: int


def build_lora_dataset(
    inputs: str | Path | list[str | Path],
    *,
    speaker_name: str,
    separate_vocals: Literal["auto", "always", "never"] = "auto",
    out_dir: Path | None = None,
    progress_cb: Callable[[str], None] | None = None,
) -> LoRADatasetSummary:
    log = progress_cb or (lambda msg: None)
    spk_id = slugify_voice_id(speaker_name)
    ds_dir = Path(out_dir) if out_dir else (LORAS_DIR / f"dataset_{spk_id}")
    wavs_dir = ds_dir / "wavs"
    wavs_dir.mkdir(parents=True, exist_ok=True)

    # Gather media files
    raw_list = [inputs] if isinstance(inputs, (str, Path)) else list(inputs)
    media_files: list[Path] = []
    for item in raw_list:
        p = Path(item).resolve()
        if p.is_dir():
            media_files.extend(sorted(f for f in p.rglob("*") if f.is_file() and f.suffix.lower() in MEDIA_EXTS))
        elif p.is_file() and p.suffix.lower() in MEDIA_EXTS:
            media_files.append(p)
    if not media_files:
        raise FileNotFoundError("Không tìm thấy file audio/video hợp lệ để tạo bộ dữ liệu LoRA.")

    from .enroll import _separate_vocals_hdemucs

    sr = 48000
    clip_entries: list[dict] = []
    clip_counter = 0

    for f_idx, src in enumerate(media_files, 1):
        log(f"[{f_idx}/{len(media_files)}] Đang tách giọng & cắt câu từ '{src.name}'...")
        tmp_44k = TEMP_DIR / f"lora_src_{spk_id}_{f_idx}.wav"
        try:
            _extract_audio_44k_stereo(src, tmp_44k)
            mode = "always" if (separate_vocals == "auto" and src.suffix.lower() in VIDEO_EXTS) else separate_vocals
            mono, raw_sr, _, _ = _separate_vocals_hdemucs(tmp_44k, mode=mode)
        finally:
            tmp_44k.unlink(missing_ok=True)

        wav_48k = _highpass_and_normalize(mono, raw_sr, target_sr=sr)
        utterances, _, _ = _segment_utterances(wav_48k, sr=sr, top_db=33.0)

        for s, e in utterances:
            dur = (e - s) / sr
            if dur < 2.6 or dur > 13.5:
                continue
            seg = _apply_micro_fade(wav_48k[s:e], sr, ms=8.0)
            rms = float(np.sqrt(np.mean(seg ** 2)))
            clipped = int(np.sum(np.abs(seg) >= 0.99))
            if rms < 0.012 or clipped > 5:
                continue
            clip_counter += 1
            rel_wav = f"wavs/utt_{clip_counter:04d}.wav"
            sf.write(str(ds_dir / rel_wav), seg, sr, subtype="PCM_24")
            clip_entries.append({"audio": rel_wav, "duration": round(dur, 3), "rms": round(rms, 4)})

    if len(clip_entries) < 4:
        raise RuntimeError(
            f"Chỉ trích xuất được {len(clip_entries)} đoạn sạch (cần ít nhất 4 đoạn 3–12s, khuyến nghị >= 40 đoạn / 5–20 phút)."
        )

    # Batch transcribe all clips with local Whisper-large-v3-turbo
    log(f"Đang chép lời tự động {len(clip_entries)} đoạn bằng Whisper-large-v3-turbo...")
    check_hardware(min_free_ram_gib=3.5)
    import torch
    from transformers import pipeline

    device = "cuda:0" if torch.cuda.is_available() else "cpu"
    dtype = torch.float16 if device.startswith("cuda") else torch.float32
    asr = pipeline(
        "automatic-speech-recognition",
        model=resolve_whisper_path(),
        dtype=dtype,
        device=device,
    )
    normalizer = VietnameseTextNormalizer()
    verified: list[dict] = []

    try:
        for idx, item in enumerate(clip_entries, 1):
            wav_p = ds_dir / item["audio"]
            samples, _ = sf.read(str(wav_p), dtype="float32")
            res = asr(
                {"array": samples, "sampling_rate": sr},
                batch_size=1,
                num_workers=0,
                return_timestamps=False,
                generate_kwargs={"language": "vietnamese", "task": "transcribe", "num_beams": 4},
            )
            raw_tx = str(res.get("text", "")).strip()
            norm_tx = normalizer.normalize(raw_tx, auto_en=False).voxcpm_text
            words = norm_tx.split()
            syl_rate = len(words) / max(item["duration"], 0.1)
            # Filter out music/noise hallucinations or truncated murmurs
            if len(words) < 4 or syl_rate < 1.8 or syl_rate > 7.8:
                wav_p.unlink(missing_ok=True)
                continue
            item["text"] = norm_tx
            item["raw_text"] = raw_tx
            verified.append(item)
            if idx % 10 == 0 or idx == len(clip_entries):
                log(f"  Đã chép lời {idx}/{len(clip_entries)} đoạn (hợp lệ: {len(verified)})...")
    finally:
        del asr
        release_gpu_memory()

    if len(verified) < 4:
        raise RuntimeError(f"Số đoạn hợp lệ sau lọc phát âm quá ít ({len(verified)} đoạn).")

    # Pick top clean 5.5–10s clips as reference pool so every sample gets a distinct ref_audio
    ref_pool = [c for c in verified if 5.0 <= c["duration"] <= 10.5]
    if len(ref_pool) < 2:
        ref_pool = sorted(verified, key=lambda x: abs(x["duration"] - 7.5))[: max(2, len(verified))]

    records: list[dict] = []
    for i, item in enumerate(verified):
        ref_cand = ref_pool[(i + 1) % len(ref_pool)]
        if ref_cand["audio"] == item["audio"] and len(ref_pool) > 1:
            ref_cand = ref_pool[(i + 2) % len(ref_pool)]
        records.append(
            {
                "audio": item["audio"],
                "text": item["text"],
                "ref_audio": ref_cand["audio"],
                "duration": item["duration"],
                "ref_duration": ref_cand["duration"],
            }
        )

    # Split train / val
    val_count = max(1, min(16, len(records) // 10)) if len(records) >= 10 else 0
    train_recs = records[:-val_count] if val_count > 0 else records
    val_recs = records[-val_count:] if val_count > 0 else []

    train_jsonl = ds_dir / "train.jsonl"
    train_jsonl.write_text(
        "\n".join(json.dumps(r, ensure_ascii=False) for r in train_recs) + "\n",
        encoding="utf-8",
    )
    val_jsonl = ds_dir / "val.jsonl"
    if val_recs:
        val_jsonl.write_text(
            "\n".join(json.dumps(r, ensure_ascii=False) for r in val_recs) + "\n",
            encoding="utf-8",
        )

    total_sec = sum(r["duration"] for r in records)
    total_min = round(total_sec / 60.0, 2)
    # Empirical sweet-spot step scaling for VoxCPM2 Speaker LoRA (avoid overfitting on 5–15 min audio!)
    rec_steps = int(min(2400, max(600, round(len(train_recs) * 10, -2))))
    warmup = max(50, rec_steps // 10)
    save_every = max(200, rec_steps // 4)

    yaml_text = f"""# Auto-generated VoxCPM2 Vietnamese Speaker LoRA Config ({spk_id})
pretrained_path: openbmb/VoxCPM2
hf_model_id: "openbmb/VoxCPM2"
distribute: true

train_manifest: train.jsonl
val_manifest: {"val.jsonl" if val_recs else "null"}

sample_rate: 16000
out_sample_rate: 48000
batch_size: 2
grad_accum_steps: 8
num_workers: 2
preprocessing_num_workers: 2

num_iters: {rec_steps}
max_steps: {rec_steps}
warmup_steps: {warmup}
log_interval: 10
valid_interval: {save_every}
save_interval: {save_every}

learning_rate: 0.0001
weight_decay: 0.01
max_batch_tokens: 8192
max_grad_norm: 1.0

save_path: checkpoints/{spk_id}_lora
tensorboard: logs/{spk_id}_lora

lambdas:
  loss/diff: 1.0
  loss/stop: 1.0

lora:
  enable_lm: true
  enable_dit: true
  enable_proj: false
  r: 32
  alpha: 32
  dropout: 0.0
"""
    (ds_dir / "voxcpm2_lora.yaml").write_text(yaml_text, encoding="utf-8")

    meta_summary = {
        "speaker_id": spk_id,
        "speaker_name": speaker_name,
        "created_at": time.strftime("%Y-%m-%dT%H:%M:%S"),
        "total_clips": len(records),
        "train_clips": len(train_recs),
        "val_clips": len(val_recs),
        "total_minutes": total_min,
        "recommended_steps": rec_steps,
    }
    (ds_dir / "dataset_info.json").write_text(json.dumps(meta_summary, ensure_ascii=False, indent=2), encoding="utf-8")

    # Bundle portable ZIP for 1-drag upload to Google Colab / Google Drive
    zip_path = ds_dir.parent / f"lora_dataset_{spk_id}.zip"
    log(f"Đang đóng gói '{zip_path.name}' để upload lên Google Colab...")
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for f in sorted(ds_dir.rglob("*")):
            if f.is_file():
                zf.write(f, f.relative_to(ds_dir).as_posix())

    return LoRADatasetSummary(
        speaker_id=spk_id,
        dataset_dir=ds_dir,
        zip_path=zip_path,
        total_clips=len(records),
        train_clips=len(train_recs),
        val_clips=len(val_recs),
        total_minutes=total_min,
        recommended_steps=rec_steps,
    )
