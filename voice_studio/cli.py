"""Command-Line Interface for ViVoice Studio (`python -m voice_studio <command>`)."""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from .config import check_hardware
from .engines.base import SynthesisConfig
from .enroll import enroll_voice, list_voice_profiles
from .lora_prep import build_lora_dataset
from .pipeline import VoiceStudioPipeline


def _setup_utf8() -> None:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass


def main(argv: list[str] | None = None) -> int:
    _setup_utf8()
    parser = argparse.ArgumentParser(
        prog="voice_studio",
        description="ViVoice Studio — Hệ thống Clone Giọng & Tổng Hợp Tiếng Việt 48 kHz",
    )
    sub = parser.add_subparsers(dest="cmd", required=True)

    # doctor
    sub.add_parser("doctor", help="Kiểm tra GPU, VRAM, RAM, dung lượng ổ đĩa & danh sách giọng")

    # voices
    sub.add_parser("voices", help="Liệt kê toàn bộ hồ sơ giọng clone đang có sẵn")

    # enroll
    p_en = sub.add_parser("enroll", help="Tạo hồ sơ giọng clone từ bất kỳ file Audio/Video nào")
    p_en.add_argument("media", type=Path, help="Đường dẫn tới file .wav, .mp3, .m4a, .mp4...")
    p_en.add_argument("--name", default=None, help="Tên hiển thị cho giọng")
    p_en.add_argument("--id", default=None, help="Mã giọng ngắn gọn (tự tạo nếu bỏ trống)")
    p_en.add_argument("--transcript", default=None, help="Transcript thủ công (bỏ trống sẽ tự nhận diện bằng Whisper)")
    p_en.add_argument("--accent", default="Bắc", help="Vùng miền (Bắc / Trung / Nam)")
    p_en.add_argument("--separate", choices=["auto", "always", "never"], default="auto", help="Chế độ tách nhạc nền")
    p_en.add_argument("--lora", default=None, help="Đường dẫn thư mục/file LoRA nếu có")

    # speak
    p_sp = sub.add_parser("speak", help="Tổng hợp giọng đọc từ văn bản với bất kỳ giọng clone / file mẫu nào")
    p_sp.add_argument("--voice", default="empire-nam", help="ID giọng đã lưu HOẶC đường dẫn trực tiếp tới file audio/video mẫu")
    p_sp.add_argument("--text", default=None, help="Chuỗi văn bản cần đọc")
    p_sp.add_argument("--script-file", type=Path, default=None, help="Đọc văn bản từ file .txt")
    p_sp.add_argument("--engine", choices=["voxcpm2", "vieneu"], default="voxcpm2", help="Chọn engine TTS (mặc định: voxcpm2)")
    p_sp.add_argument("--candidates", type=int, default=2, help="Số ứng viên Best-of-N mỗi câu (mặc định: 2)")
    p_sp.add_argument("--steps", type=int, default=24, help="Số bước diffusion VoxCPM2 (mặc định: 24)")
    p_sp.add_argument("--cfg", type=float, default=None, help="Ghi đè hệ số CFG (bỏ trống = tự động theo ngữ điệu câu)")
    p_sp.add_argument("--bilingual", choices=["auto_switch", "unified_ref", "continuation_only"], default="auto_switch")
    p_sp.add_argument("--lora", default=None, help="Đường dẫn checkpoint LoRA (tuỳ chọn)")
    p_sp.add_argument("--no-asr", action="store_true", help="Tắt kiểm phát âm bằng Whisper")
    p_sp.add_argument("--no-master", action="store_true", help="Tắt chuỗi EQ/Compressor/-16 LUFS")
    p_sp.add_argument("--out-dir", type=Path, default=None, help="Thư mục lưu kết quả")

    # project
    p_pr = sub.add_parser("project", help="Xuất trọn bộ voice + cắt cảnh + word timestamps cho project.json của gen-video")
    p_pr.add_argument("project_json", type=Path, help="Đường dẫn tới projects/<slug>/project.json")
    p_pr.add_argument("--voice", default="empire-nam", help="ID giọng hoặc đường dẫn file mẫu")
    p_pr.add_argument("--engine", choices=["voxcpm2", "vieneu"], default="voxcpm2")
    p_pr.add_argument("--candidates", type=int, default=2)
    p_pr.add_argument("--out-dir", type=Path, default=None)

    # ab
    p_ab = sub.add_parser("ab", help="Chạy bảng đấu A/B thực tế giữa VoxCPM2 Studio và VieNeu-TTS v3 Turbo")
    p_ab.add_argument("--voice", default="empire-nam", help="ID giọng hoặc đường dẫn file mẫu để clone")
    p_ab.add_argument("--candidates", type=int, default=2)
    p_ab.add_argument("--out-dir", type=Path, default=None)

    # prepare-lora
    p_lr = sub.add_parser("prepare-lora", help="Cắt câu, tách nhạc & chép lời tạo gói ZIP train LoRA trên Google Colab")
    p_lr.add_argument("inputs", nargs="+", help="Một hoặc nhiều file/thư mục audio/video (5–30 phút)")
    p_lr.add_argument("--name", required=True, help="Tên giọng LoRA (ví dụ: empire_nam_v1)")
    p_lr.add_argument("--separate", choices=["auto", "always", "never"], default="auto")
    p_lr.add_argument("--out-dir", type=Path, default=None)

    # ui
    p_ui = sub.add_parser("ui", help="Mở giao diện Web Studio trực quan trên trình duyệt")
    p_ui.add_argument("--host", default="127.0.0.1")
    p_ui.add_argument("--port", type=int, default=7865)

    # serve
    p_sv = sub.add_parser("serve", help="Chạy HTTP API Server (tương thích OpenAI TTS + gen-video)")
    p_sv.add_argument("--host", default="127.0.0.1")
    p_sv.add_argument("--port", type=int, default=8010)

    args = parser.parse_args(argv)

    if args.cmd == "doctor":
        hw = check_hardware(min_free_ram_gib=1.0)
        profiles = list_voice_profiles()
        print(json.dumps({"hardware": vars(hw), "voices_count": len(profiles)}, ensure_ascii=False, indent=2))
        return 0

    if args.cmd == "voices":
        for p in list_voice_profiles():
            print(f"- {p.voice_id:18s} | {p.display_name} ({p.gender}, {p.accent}, mẫu {p.prompt_duration_sec}s)")
        return 0

    if args.cmd == "enroll":
        prof = enroll_voice(
            args.media,
            display_name=args.name,
            voice_id=args.id,
            transcript=args.transcript,
            accent=args.accent,
            separate_vocals=args.separate,
            lora_path=args.lora,
        )
        print(json.dumps({
            "status": "enrolled",
            "voice_id": prof.voice_id,
            "display_name": prof.display_name,
            "prompt_wav": prof.prompt_wav,
            "prompt_duration_sec": prof.prompt_duration_sec,
            "prompt_text": prof.prompt_text,
            "vocal_separated": prof.vocal_separated,
            "snr_db": prof.snr_db,
        }, ensure_ascii=False, indent=2))
        return 0

    if args.cmd == "speak":
        txt = args.text
        if not txt and args.script_file:
            txt = args.script_file.read_text(encoding="utf-8")
        if not txt:
            parser.error("Cần truyền --text hoặc --script-file")
        cfg = SynthesisConfig(
            engine=args.engine,
            cfg_scale=args.cfg,
            inference_timesteps=args.steps,
            bilingual_mode=args.bilingual,
            candidates_per_chunk=args.candidates,
            enable_asr_rerank=not args.no_asr,
            master_audio=not args.no_master,
        )
        pipe = VoiceStudioPipeline()
        res = pipe.synthesize(
            voice=args.voice,
            text=txt,
            config=cfg,
            out_dir=args.out_dir,
            lora_path=args.lora,
            progress_cb=lambda m: print(m, flush=True),
        )
        print(json.dumps({
            "status": "ok",
            "engine": res.engine,
            "voice_id": res.voice_id,
            "wav": str(res.wav_path),
            "mp3": str(res.mp3_path) if res.mp3_path else None,
            "srt": str(res.srt_path),
            "review_html": str(res.review_html_path),
            "duration_sec": res.duration_sec,
            "mean_score": res.mean_score,
            "mean_cer": res.mean_cer,
        }, ensure_ascii=False, indent=2))
        return 0

    if args.cmd == "project":
        cfg = SynthesisConfig(engine=args.engine, candidates_per_chunk=args.candidates, enable_asr_rerank=True)
        pipe = VoiceStudioPipeline()
        res = pipe.synthesize_project(
            args.project_json,
            voice=args.voice,
            config=cfg,
            out_dir=args.out_dir,
            progress_cb=lambda m: print(m, flush=True),
        )
        print(json.dumps({
            "status": "ok",
            "scenes_rendered": len(res.scene_outputs),
            "job_dir": str(res.job_dir),
            "wav": str(res.wav_path),
            "srt": str(res.srt_path),
            "review_html": str(res.review_html_path),
        }, ensure_ascii=False, indent=2))
        return 0

    if args.cmd == "ab":
        cases = [
            (
                "01_thuan_viet_khoa_hoc",
                "Bài 1 · Thuần Việt (Kiểm 6 thanh điệu, hỏi/ngã & phụ âm cuối -c/-ch/-nh/-ng/-p/-t)",
                "Cơm vừa chín là... cạch! Nồi cơm điện tự nhảy sang nút ủ, chẳng cần ai bấm cũng không hẹn giờ. "
                "Vậy làm sao nó biết hạt gạo đã cạn sạch nước? Bí mật nằm ở một đĩa từ nhạy nhiệt dưới đáy nồi!",
            ),
            (
                "02_toan_ly_cong_thuc",
                "Bài 2 · Toán & Vật Lý Phổ Thông (Kiểm đọc số liệu, đơn vị đo & công thức học thuật)",
                "Trong sách giáo khoa THPT, khi xét phương trình bậc hai với biểu thức <math>b² - 4ac</math> lớn hơn 0, "
                "hoặc một chiếc xe chạy với vận tốc 54 km/h trên diện tích 120m² ở nhiệt độ 25°C, mọi con số đều phải đọc thật chuẩn xác.",
            ),
            (
                "03_song_ngu_anh_viet",
                "Bài 3 · Song Ngữ Anh–Việt (Kiểm giữ màu giọng khi chuyển sang Tiếng Anh chuẩn)",
                "Tháng 12 này, một sự kiện đặc biệt chính thức xuất hiện tại <en>Empire Team</en>! "
                "Khi ôn tập chuyên đề <en>phrasal verbs</en> và <en>modal verbs</en>, các bạn hãy nhớ kỹ cấu trúc <en>look forward to</en> nhé!",
            ),
        ]
        pipe = VoiceStudioPipeline()
        out_html = pipe.run_ab_suite(
            voice=args.voice,
            test_cases=cases,
            candidates_per_chunk=args.candidates,
            out_dir=args.out_dir,
            progress_cb=lambda m: print(m, flush=True),
        )
        print(json.dumps({"status": "ok", "ab_html": str(out_html)}, ensure_ascii=False, indent=2))
        return 0

    if args.cmd == "prepare-lora":
        summary = build_lora_dataset(
            args.inputs,
            speaker_name=args.name,
            separate_vocals=args.separate,
            out_dir=args.out_dir,
            progress_cb=lambda m: print(m, flush=True),
        )
        print(json.dumps(vars(summary), default=str, ensure_ascii=False, indent=2))
        return 0

    if args.cmd == "ui":
        from .ui import build_ui

        demo = build_ui()
        demo.launch(server_name=args.host, server_port=args.port, inbrowser=True)
        return 0

    if args.cmd == "serve":
        import uvicorn
        from .server import app

        uvicorn.run(app, host=args.host, port=args.port)
        return 0

    return 1
