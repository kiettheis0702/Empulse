"""Offline comparison in .venv-zipvoice or .venv-moss. No calls to hosted TTS."""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(os.getenv("VOICE_STUDIO_ROOT", r"D:\AI\VoiceStudio"))
CACHE = ROOT / "cache/huggingface"
os.environ.update(HF_HOME=str(CACHE), HF_HUB_OFFLINE="1", TORCH_HOME=str(ROOT / "cache/torch"),
                  OMP_NUM_THREADS="2", MKL_NUM_THREADS="2", TEMP=str(ROOT / "temp"), TMP=str(ROOT / "temp"))
MOSS = "OpenMOSS-Team--MOSS-TTS-Local-Transformer-v1.5/snapshots/d6c6076c164060c822fbc6ef9fce409cb5f99cc6"
CODEC = "OpenMOSS-Team--MOSS-Audio-Tokenizer-v2/snapshots/f6e20e543b33d2c252a7ef71bdf8aa71e5ff9169"
ZIP = "contextboxai--ViZipvoice/snapshots/7903dcb99d5a17c2e59a0ef5f7db32de4bed357b"


def snapshot(name):
    return CACHE / "hub" / ("models--" + name)


def load_zip():
    sys.path.insert(0, str(ROOT / "tools/zipvoice"))
    import torch
    import torchaudio
    import soundfile as sf
    from zipvoice.vizipvoice import ViZipVoiceTTS

    # Only this isolated process handles WAV I/O. TorchCodec needs shared FFmpeg
    # DLLs, whereas the workstation ships ffmpeg.exe only.
    def read_wav(path):
        audio, sr = sf.read(path, dtype="float32", always_2d=True)
        return torch.from_numpy(audio.T.copy()), sr

    def save_wav(path, waveform, sample_rate):
        sf.write(path, waveform.detach().cpu().numpy().T, sample_rate, subtype="PCM_24")

    torchaudio.load, torchaudio.save = read_wav, save_wav
    tts = ViZipVoiceTTS(model_dir=snapshot(ZIP), vocoder_path=ROOT / "models/vocos-mel-24khz", num_threads=1)

    def synthesize(wav, transcript, text, path, seed):
        tts.synthesize(prompt_wav=wav, prompt_text=transcript, text=text, output_path=path, seed=seed)
    return synthesize


def load_moss():
    import torch
    import soundfile as sf
    from transformers import AutoModel, AutoProcessor

    torch.backends.cuda.enable_cudnn_sdp(False)
    # The tokenizer and generator together exceed 12 GiB. Encode and decode on the CPU.
    processor = AutoProcessor.from_pretrained(str(snapshot(MOSS)), codec_path=str(snapshot(CODEC)),
                                             trust_remote_code=True)
    model = AutoModel.from_pretrained(str(snapshot(MOSS)), trust_remote_code=True, local_files_only=True,
                                      attn_implementation="sdpa", dtype=torch.bfloat16).to("cuda").eval()
    refs = {}

    @torch.inference_mode()
    def synthesize(wav, transcript, text, path, seed):
        torch.manual_seed(seed)
        if wav not in refs:
            data, sr = sf.read(wav, always_2d=True, dtype="float32")
            refs[wav] = processor.encode_audios_from_wav(torch.from_numpy(data.T.copy()), sampling_rate=sr)
        messages = [processor.build_user_message(text=transcript + " " + text, language="Vietnamese"),
                    processor.build_assistant_message(audio_codes_list=refs[wav])]
        batch = processor([messages], mode="continuation")
        result = model.generate(input_ids=batch["input_ids"].to("cuda"),
                                attention_mask=batch["attention_mask"].to("cuda"), max_new_tokens=768,
                                do_sample=True, audio_temperature=1.7, audio_top_p=.8, audio_top_k=25,
                                audio_repetition_penalty=1.)
        message = processor.decode(result)[0]
        if message is None:
            raise RuntimeError(f"Không giải mã được {path.name}")
        audio = message.audio_codes_list[0].detach().float().cpu().numpy().T
        sf.write(path, audio, processor.model_config.sampling_rate, subtype="PCM_24")
    return synthesize


def main():
    import psutil
    parser = argparse.ArgumentParser()
    parser.add_argument("engine", choices=["zipvoice", "moss"])
    parser.add_argument("--voice", choices=["empire-nam", "vbee-quoc-huy-pro", "vieneu-mai-anh"])
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--check", action="store_true", help="Nạp trọng số, không sinh câu")
    args = parser.parse_args()
    if not args.voice and not args.check:
        parser.error("Cần --voice hoặc --check")
    if psutil.virtual_memory().available < 8*1024**3:
        raise RuntimeError("RAM trống dưới 8 GiB")
    engine = load_moss() if args.engine == "moss" else load_zip()
    if args.check:
        print("Loaded", args.engine)
        return
    folder = ROOT / "voices" / args.voice
    p = json.loads((folder / "profile.json").read_text(encoding="utf-8"))
    transcript = p["raw_transcript"]
    if args.voice == "vbee-quoc-huy-pro":
        transcript = " ".join(slot["text"] for slot in p["extra"]["prompt_bank"].values())
    corpus = Path(__file__).resolve().parents[1] / "assets/bench/bench-vi-v1.json"
    out = ROOT / "outputs/spike" / args.engine / args.voice / str(args.seed)
    out.mkdir(parents=True, exist_ok=True)
    for item in json.loads(corpus.read_text(encoding="utf-8"))["items"]:
        path = out / (item["id"] + ".wav")
        if path.is_file():
            continue
        temp = path.with_suffix(".part.wav")
        text = re.sub(r"</?(en|math)>", "", item["text"])
        engine(folder / "reference_48k.wav", transcript, text, temp, args.seed)
        temp.replace(path)
        print(path, flush=True)


if __name__ == "__main__":
    from filelock import FileLock
    with FileLock(str(ROOT / "temp/synthesis.lock")):
        main()
