"""Command-Line Interface for ViVoice Studio (`python -m voice_studio <command>`)."""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

from voicecard.terms import TermError

from .config import VOICES_DIR, audit_external_dependencies, check_hardware, clean_temp_dir, prune_takes_cache
from .voice_config import build_synthesis_config, resolve_voice
from .enroll import enroll_voice, list_voice_profiles, upgrade_voice_profile
from .lora_prep import build_lora_dataset
from .rights import license_warning

try:
    from .pipeline import VoiceStudioPipeline
except ModuleNotFoundError:
    VoiceStudioPipeline = None  # type: ignore[assignment,misc]


def _setup_utf8() -> None:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass


def _parse_age_days(spec: str) -> float:
    s = (spec or "30d").strip().lower()
    m = re.fullmatch(r"(\d+(?:\.\d+)?)\s*([dhm]?)", s)
    if not m:
        raise ValueError(f"Định dạng thời gian không hợp lệ: '{spec}' (ví dụ: 30d, 24h, 60m)")
    val = float(m.group(1))
    unit = m.group(2) or "d"
    if unit == "h":
        return val / 24.0
    if unit == "m":
        return val / 1440.0
    return val


def main(argv: list[str] | None = None) -> int:
    _setup_utf8()
    parser = argparse.ArgumentParser(
        prog="voice_studio",
        description="ViVoice Studio — Hệ thống Clone Giọng & Tổng Hợp Tiếng Việt 48 kHz",
    )
    sub = parser.add_subparsers(dest="cmd", required=True)

    from . import bank_cli
    bank_cli.register(sub)

    # doctor
    p_doc = sub.add_parser("doctor", help="Kiểm tra GPU, VRAM, RAM, dung lượng ổ đĩa, đường dẫn ngoài & dọn thư mục tạm")
    p_doc.add_argument("--clean-temp", action="store_true", help="Xoá các thư mục/file tạm (pytest_*, vidgen_tts_*) cũ hơn 1 ngày")
    p_doc.add_argument("--older-than-hours", type=float, default=24.0, help="Ngưỡng giờ cho --clean-temp (mặc định: 24.0)")

    selections = sub.add_parser("selections", help="Sao lưu hoặc khôi phục lựa chọn bản đọc")
    selections.add_argument("action", choices=("export", "import"))
    selections.add_argument("file", help="Tệp JSON (import thay toàn bộ lựa chọn hiện tại)")

    # cache
    p_ca = sub.add_parser("cache", help="Kiểm tra hoặc dọn dẹp cache từng câu (D:\\AI\\VoiceStudio\\cache\\takes)")
    p_ca.add_argument("--prune", action="store_true", help="Xoá các bản take cũ hơn --older-than")
    p_ca.add_argument("--older-than", default="30d", help="Ngưỡng tuổi file cần xoá khi --prune (ví dụ: 30d, 24h, 0d)")

    # voices
    sub.add_parser("voices", help="Liệt kê toàn bộ hồ sơ giọng clone đang có sẵn")

    # enroll
    p_en = sub.add_parser("enroll", help="Tạo hồ sơ giọng clone (tự xây Prompt Bank 4 sắc thái + <=18s Reference khi đưa 45s–2 phút)")
    p_en.add_argument("media", nargs="+", type=Path, help="Một hoặc nhiều file/thư mục .wav, .mp3, .m4a, .mp4...")
    p_en.add_argument("--name", default=None, help="Tên hiển thị cho giọng")
    p_en.add_argument("--id", default=None, help="Mã giọng ngắn gọn (tự tạo nếu bỏ trống)")
    p_en.add_argument("--transcript", default=None, help="Transcript thủ công (chỉ dùng khi 1 file <= 15.5s)")
    p_en.add_argument("--accent", default="Bắc", help="Vùng miền (Bắc / Trung / Nam)")
    p_en.add_argument("--separate", choices=["auto", "always", "never"], default="auto", help="Chế độ tách nhạc nền")
    p_en.add_argument("--anchor-voice", default=None, help="ID giọng hoặc file mẫu neo để lọc sạch giọng người lạ/TTS (ECAPA >= 0.65)")
    p_en.add_argument("--min-speaker-sim", type=float, default=0.65, help="Ngưỡng ECAPA giữ đúng người nói (mặc định: 0.65)")
    p_en.add_argument("--allow-unfiltered", action="store_true", help="Cho phép bỏ qua lọc ECAPA khi thiếu checkpoint (chỉ dùng cho bản thu đơn 100% sạch)")
    p_en.add_argument("--lora", default=None, help="Đường dẫn thư mục/file LoRA nếu có")

    # upgrade-voice
    p_up = sub.add_parser("upgrade-voice", help="Nâng cấp giọng có sẵn lên Multi-Style Instant Clone (4 sắc thái + <=18s Reference, sao lưu backup_prev/)")
    p_up.add_argument("voice_id", help="Mã giọng cần nâng cấp (ví dụ: empire-nam)")
    p_up.add_argument("extra_media", nargs="+", type=Path, help="Các file/thư mục audio hoặc video bổ sung của cùng người nói")
    p_up.add_argument("--separate", choices=["auto", "always", "never"], default="auto")
    p_up.add_argument("--min-speaker-sim", type=float, default=0.65, help="Ngưỡng ECAPA giữ đúng người nói gốc (mặc định: 0.65)")
    p_up.add_argument("--allow-unfiltered", action="store_true", help="Cho phép bỏ qua lọc ECAPA khi thiếu checkpoint")

    # empire-sources
    sub.add_parser("empire-sources", help="Liệt kê kho bài giảng dài 48 kHz nội bộ của Giáo viên Empire & kịch bản thu nhanh 90s/12p")

    # speak
    p_sp = sub.add_parser("speak", help="Tổng hợp giọng đọc từ văn bản với bất kỳ giọng clone / file mẫu nào")
    p_sp.add_argument("--voice", default="empire-nam", help="Tên đầy đủ (Quốc Huy Pro, Hải Đăng, Thanh Long Beta), ID giọng hoặc đường dẫn mẫu")
    p_sp.add_argument("--text", default=None, help="Chuỗi văn bản cần đọc")
    p_sp.add_argument("--script-file", type=Path, default=None, help="Đọc văn bản từ file .txt")
    p_sp.add_argument("--engine", choices=["voxcpm2", "vieneu"], help="Mặc định theo thẻ giọng cho cả tên và mã. Dùng --engine voxcpm2 để giữ VoxCPM2.")
    p_sp.add_argument("--candidates", type=int, default=None, help="Số ứng viên Best-of-N mỗi câu (mặc định: 2)")
    p_sp.add_argument("--steps", type=int, default=None, help="Số bước diffusion VoxCPM2 (mặc định: 24)")
    p_sp.add_argument("--cfg", type=float, default=None, help="Ghi đè hệ số CFG (bỏ trống = tự động theo ngữ điệu câu)")
    p_sp.add_argument("--preset", choices=["studio", "tiktok-viral", "edu-clear", "story-podcast"], default="studio", help="Preset nhịp cắt & EQ hậu kỳ (tiktok-viral = nhịp nhanh, sáng rõ kiểu kênh triệu view)")
    p_sp.add_argument("--tempo", type=float, default=1.0, help="Tốc độ đọc giữ nguyên cao độ (mặc định theo preset)")
    p_sp.add_argument("--target-duration", type=float, default=None, help="Khóa cứng tổng thời lượng đầu ra theo giây (co giãn đàn hồi nhịp nghỉ + atempo)")
    p_sp.add_argument("--strict-duration", action="store_true", help="Báo lỗi dừng ngay nếu --target-duration bị vượt hoặc thiếu (overflow/underflow)")
    p_sp.add_argument("--pause-scale", type=float, help="Nhân khoảng nghỉ giữa các câu. Studio mặc định 0.45 cho Adam bựa và Hải Đăng trên VieNeu. Trên VoxCPM2, Quốc Huy Pro dùng 0.35 và Thanh Long Beta dùng 0.45.")
    p_sp.add_argument("--no-level", action="store_true", help="Không san độ to các câu về bằng nhau (giữ lên xuống tự nhiên)")
    p_sp.add_argument("--bilingual", choices=["auto_switch", "unified_ref", "continuation_only"], default="auto_switch")
    p_sp.add_argument("--bilingual-min-en-words", type=int, default=3, help="Số từ tiếng Anh tối thiểu để chuyển cả câu sang bilingual_ref (mặc định: 3)")
    p_sp.add_argument("--lora", default=None, help="Đường dẫn checkpoint LoRA (tuỳ chọn)")
    p_sp.add_argument("--no-asr", action="store_true", help="Tắt kiểm phát âm bằng Whisper")
    p_sp.add_argument("--no-master", action="store_true", help="Tắt chuỗi EQ/Compressor/-16 LUFS")
    p_sp.add_argument("--out-dir", type=Path, default=None, help="Thư mục lưu kết quả")

    bank_cli.add_readings(p_sp)
    p_sp.add_argument("--project", help="Mã dự án để áp dụng từ điển riêng")

    # project
    p_pr = sub.add_parser("project", help="Xuất trọn bộ voice + cắt cảnh + word timestamps cho project.json của gen-video")
    bank_cli.add_readings(p_pr)
    p_pr.add_argument("project_json", type=Path, help="Đường dẫn tới projects/<slug>/project.json")
    p_pr.add_argument("--voice", help="ID giọng hoặc đường dẫn file mẫu")
    p_pr.add_argument("--engine", choices=["voxcpm2", "vieneu"])
    p_pr.add_argument("--preset", choices=["studio", "tiktok-viral", "edu-clear", "story-podcast"], help="Preset nhịp cắt & EQ hậu kỳ")
    p_pr.add_argument("--tempo", type=float, help="Tốc độ đọc giữ nguyên cao độ")
    p_pr.add_argument("--pause-scale", type=float, help="Ghi đè hệ số nghỉ giữa các câu như lệnh speak")
    p_pr.add_argument("--strict-duration", action="store_true", help="Báo lỗi dừng ngay nếu scenes[].target_duration không đạt")
    p_pr.add_argument("--candidates", type=int, default=None)
    p_pr.add_argument("--out-dir", type=Path, default=None)

    # dub
    p_db = sub.add_parser("dub", help="Lồng tiếng khóa cứng từng mốc hình + tăng tốc TikTok + tự động ducking SFX cho video dựng sẵn")
    p_db.add_argument("spec_json", type=Path, help="File JSON khai báo video, sfx_wav (tuỳ chọn) và mảng cues [{id, start, end, text}]")
    p_db.add_argument("--voice", default=None, help="Ghi đè voice_id (ví dụ: ngoc-huyen-2-0, empire-nam)")
    p_db.add_argument("--engine", choices=["voxcpm2", "vieneu"], help="Ghi đè engine của tệp mốc và thẻ giọng")
    p_db.add_argument("--tempo", type=float, default=None, help="Ghi đè tốc độ đọc giữ nguyên cao độ (ví dụ: 1.15)")
    p_db.add_argument("--resynth", default="", help="Danh sách cue_id cần sinh lại (phân tách bằng dấu phẩy), giữ nguyên cache các câu còn lại")
    p_db.add_argument("--max-takes", type=int, default=6, help="Số seed tối đa tự gieo lại cho câu chưa đạt chuẩn")
    p_db.add_argument("--audit-only", action="store_true", help="Chỉ kiểm tra trước độ khớp cửa sổ thời gian & bẫy song ngữ <en> (không chạy GPU)")

    # ab
    p_ab = sub.add_parser("ab", help="Chạy bảng đấu A/B thực tế giữa VoxCPM2 Studio và VieNeu-TTS v3 Turbo")
    p_ab.add_argument("--voice", default="empire-nam", help="ID giọng hoặc đường dẫn file mẫu để clone")
    p_ab.add_argument("--candidates", type=int, default=2)
    p_ab.add_argument("--out-dir", type=Path, default=None)

    # prepare-lora
    p_lr = sub.add_parser("prepare-lora", help="Cắt câu, tách nhạc, lọc đúng 1 người nói (ECAPA >= 0.65) & tạo gói ZIP train LoRA Colab")
    p_lr.add_argument("inputs", nargs="+", help="Một hoặc nhiều file/thư mục audio/video (5–30 phút)")
    p_lr.add_argument("--name", required=True, help="Tên giọng LoRA (ví dụ: empire_nam_v1)")
    p_lr.add_argument("--separate", choices=["auto", "always", "never"], default="auto")
    p_lr.add_argument("--anchor-voice", default=None, help="ID giọng đã lưu hoặc file WAV/MP3 mẫu của đúng người nói (bắt buộc nếu kênh xen lẫn TTS/nhiều MC)")
    p_lr.add_argument("--min-speaker-sim", type=float, default=0.65, help="Ngưỡng ECAPA cosine tối thiểu để giữ câu cùng người nói (mặc định: 0.65)")
    p_lr.add_argument("--allow-unfiltered", action="store_true", help="Cho phép bỏ qua lọc ECAPA khi thiếu checkpoint (chỉ dùng cho bản thu đơn sạch)")
    p_lr.add_argument("--english-replay", type=float, default=0.15, help="Tỷ lệ câu Tiếng Anh sạch pha kèm chống quên phát âm song ngữ (mặc định: 0.15)")
    p_lr.add_argument("--warm-start-lora", type=Path, default=None, help="Khởi tạo tiếp nối từ LoRA nền đã qua QA Gate")
    p_lr.add_argument("--allow-short-debug", action="store_true", help="Cho phép tạo gói test ngắn <45s (chỉ dùng kiểm thử kỹ thuật)")
    p_lr.add_argument("--script", type=Path, default=None, help="Kịch bản người nói đã đọc (vd voice_studio/assets/golden_lora_script_120.txt): lời train lấy đúng từ kịch bản, Whisper chỉ để kiểm, câu đọc lệch bị bỏ")
    p_lr.add_argument("--keep-english-clips", action="store_true", help="Giữ câu có từ tiếng Anh/chữ cái đáp án trong lời Whisper (mặc định bỏ vì Whisper chép tiếng Anh xen kẽ không đáng tin)")
    p_lr.add_argument("--out-dir", type=Path, default=None)

    # pool-speakers
    p_ps = sub.add_parser("pool-speakers", help="Liệt kê các giọng đơn 8–15+ phút có sẵn trên ổ D: kèm file WAV nghe thử")
    p_ps.add_argument("--lang", default="vi", help="Ngôn ngữ (vi / en)")
    p_ps.add_argument("--min-minutes", type=float, default=5.0, help="Thời lượng tối thiểu (phút)")

    # collect-lora
    p_cl = sub.add_parser("collect-lora", help="Thu thập & gạn lọc 10–20 phút giọng đơn từ nhiều video/URL, bài giảng dài hoặc kho pool mở")
    p_cl.add_argument("inputs", nargs="*", help="Danh sách URL (TikTok/YouTube), file .txt chứa URL, hoặc file/thư mục bài giảng .mp4/.wav")
    p_cl.add_argument("--from-pool", default=None, help="Hoặc trích xuất thẳng 1 speaker_id có sẵn từ kho v2-pool (ví dụ: vi:capybara1812_0036)")
    p_cl.add_argument("--name", required=True, help="Tên định danh giọng LoRA xuất ra")
    p_cl.add_argument("--target-minutes", type=float, default=15.0, help="Mục tiêu số phút giọng sạch cần gom (mặc định: 15.0, tự dừng khi đủ)")
    p_cl.add_argument("--anchor-voice", default=None, help="ID giọng hoặc file mẫu của người nói thật (bắt buộc truyền khi kênh có xen TTS/nhiều host)")
    p_cl.add_argument("--min-speaker-sim", type=float, default=0.65, help="Ngưỡng tương đồng ECAPA tối thiểu (mặc định: 0.65)")
    p_cl.add_argument("--allow-unfiltered", action="store_true", help="Cho phép bỏ qua lọc ECAPA khi thiếu checkpoint")
    p_cl.add_argument("--slice-start", type=float, default=None, help="Giây bắt đầu cắt mỗi video bài giảng dài (ví dụ: 120 để bỏ nhạc dạo/chào đầu)")
    p_cl.add_argument("--slice-duration", type=float, default=None, help="Số giây cắt tối đa mỗi video dài (ví dụ: 600 = 10 phút/video)")
    p_cl.add_argument("--separate", choices=["auto", "always", "never"], default="auto", help="Chế độ tách nhạc nền HDemucs")
    p_cl.add_argument("--english-replay", type=float, default=0.15, help="Tỷ lệ câu Tiếng Anh pha kèm chống quên phát âm song ngữ (mặc định: 0.15)")
    p_cl.add_argument("--warm-start-lora", type=Path, default=None)
    p_cl.add_argument("--allow-short-debug", action="store_true")
    p_cl.add_argument("--script", type=Path, default=None, help="Kịch bản người nói đã đọc: dùng đúng lời kịch bản làm lời train (không dùng với --from-pool)")
    p_cl.add_argument("--keep-english-clips", action="store_true", help="Giữ câu có từ tiếng Anh/chữ cái đáp án trong lời Whisper (mặc định bỏ)")
    p_cl.add_argument("--out-dir", type=Path, default=None)

    # clone-check
    p_cc = sub.add_parser("clone-check", help="So clone ngắn với giọng THẬT giữ riêng (ECAPA cửa sổ 4s, cao độ) + trang nghe song song")
    p_cc.add_argument("--speak-dir", type=Path, required=True, help="Thư mục kết quả của lệnh speak (có voice_48k.wav, manifest.json)")
    p_cc.add_argument("--heldout", type=Path, nargs="+", required=True, help="File giọng thật KHÔNG dùng để tạo giọng (làm mốc so)")
    p_cc.add_argument("--real", type=Path, nargs="*", default=[], help="File giọng thật buổi khác để so biên độ tự nhiên")
    p_cc.add_argument("--others", type=Path, nargs="*", default=[], help="File giọng người khác (đối chứng)")
    p_cc.add_argument("--out", type=Path, required=True, help="Thư mục xuất index.html + report.json")
    p_cc.add_argument("--title", default="Kiểm clone ngắn")

    # ui
    p_ui = sub.add_parser("ui", help="Mở giao diện Web Studio trực quan trên trình duyệt")
    p_ui.add_argument("--host", default="127.0.0.1")
    p_ui.add_argument("--port", type=int, default=7865)
    p_ui.add_argument("--gradio", action="store_true", help="Mở giao diện cũ kể cả khi đã chọn bản mới")
    p_ui.add_argument("--no-browser", action="store_true", help="Không tự mở trình duyệt")

    studio = sub.add_parser("studio", help="Mở ViVoice Studio mới cùng máy chủ API")
    studio.add_argument("--host", default="127.0.0.1")
    studio.add_argument("--port", type=int, default=7866)
    studio.add_argument("--no-browser", action="store_true", help="Không tự mở trình duyệt")

    # serve
    p_sv = sub.add_parser("serve", help="Chạy HTTP API Server (tương thích OpenAI TTS + gen-video)")
    p_sv.add_argument("--host", default="127.0.0.1")
    p_sv.add_argument("--port", type=int, default=8010)

    args = parser.parse_args(argv)
    if args.cmd in ("speak", "project", "lint-script"):
        try:
            if args.cmd == "lint-script":
                return bank_cli.run(args, VOICES_DIR)
            voice = {}
            if args.cmd == "project" and args.project_json.is_file():
                voice = json.loads(args.project_json.read_text(encoding="utf-8-sig")).get("voice") or {}
                if not isinstance(voice, dict):
                    parser.error("Trường voice phải là một đối tượng.")
            args.readings = bank_cli.readings(args, voice)
            args.project_voice = voice
        except TermError as exc:
            parser.error(str(exc))
        except (OSError, ValueError):
            parser.error("Không đọc được kịch bản. Hãy kiểm tra tệp đầu vào.")
    uses_gpu = (args.cmd in {"speak", "project", "bench", "certify", "enroll", "upgrade-voice", "ab"}
                or args.cmd in {"prepare-lora", "collect-lora"}
                or (args.cmd == "dub" and not args.audit_only)
                or (args.cmd == "bank" and args.action == "import-presets"))
    if uses_gpu:
        from .runtime.gpu_lock import gpu_lock
        with gpu_lock(f"CLI {args.cmd}", on_wait=lambda msg: print(msg, file=sys.stderr, flush=True)):
            return _dispatch(args, parser)
    return _dispatch(args, parser)


def _dispatch(args, parser):
    from . import bank_cli
    if args.cmd in ("bank", "bench", "certify"):
        return bank_cli.run(args, VOICES_DIR)
    if args.cmd == "project":
        from voicecard.studio_voices import project_overrides

        voice = args.project_voice
        if voice.get("provider") not in (None, "studio", "voxcpm2", "vieneu"):
            voice = {}
        name = voice.get("name")
        args.voice = args.voice or (name if name and name not in ("auto", "default") else "empire-nam")
        project = project_overrides(voice)
        args.engine = args.engine or project.get("engine")
        args.preset = args.preset or project.get("style_preset")
        if args.tempo is None:
            args.tempo = project.get("tempo")
    if args.cmd in ("speak", "project"):
        resolved = resolve_voice(args.voice, voices_dir=VOICES_DIR, overrides={
            "engine": args.engine, "style_preset": args.preset, "tempo": args.tempo,
            "candidates_per_chunk": args.candidates, "pause_scale": args.pause_scale,
            "cfg_scale": getattr(args, "cfg", None),
            "inference_timesteps": getattr(args, "steps", None) or None,
            "enable_asr_rerank": not getattr(args, "no_asr", False),
        })
        args.voice = resolved.voice_id

    if args.cmd == "doctor":
        hw = check_hardware(min_free_ram_gib=1.0)
        profiles = list_voice_profiles()
        from .align import mms_aligner_status
        from .engines.vieneu_engine import vieneu_watermark_status
        from .speaker import speaker_encoder_status

        wm_status = vieneu_watermark_status()
        ext_warnings = audit_external_dependencies()
        warnings_all: list[str] = []
        if wm_status.startswith("missing"):
            warnings_all.append(
                "Thiếu gói resemble-perth: VieNeu không gắn được watermark 48 kHz (kiểm tra voice_studio/requirements-lock.txt)."
            )
        warnings_all.extend(ext_warnings)
        doc_payload: dict = {
            "status": "degraded" if wm_status.startswith("missing") else "ok",
            "hardware": vars(hw),
            "voices_count": len(profiles),
            "speaker_similarity": speaker_encoder_status(),
            "vieneu_watermark": wm_status,
            "word_aligner": mms_aligner_status(),
            "external_path_warnings": ext_warnings,
        }
        if args.clean_temp:
            doc_payload["cleaned_temp"] = clean_temp_dir(older_than_hours=args.older_than_hours)
        if warnings_all:
            doc_payload["warnings"] = warnings_all
        print(json.dumps(doc_payload, ensure_ascii=False, indent=2))
        return 1 if wm_status.startswith("missing") else 0

    if args.cmd == "selections":
        import sqlite3
        from .selections import Selections, data_root
        try:
            Selections(data_root()).backup(args.file, restore=args.action == "import")
        except (OSError, sqlite3.Error, KeyError, ValueError, TypeError):
            print("Không thể sao lưu hoặc khôi phục lựa chọn. Kiểm tra tệp JSON.", file=sys.stderr)
            return 1
        return 0

    if args.cmd == "cache":
        days = _parse_age_days(args.older_than)
        rep = prune_takes_cache(older_than_days=days, dry_run=not args.prune)
        print(json.dumps(rep, ensure_ascii=False, indent=2))
        return 0

    if args.cmd == "voices":
        for p in list_voice_profiles():
            grade = (p.extra or {}).get("acoustics", {}).get("clone_grade", "-")
            preset_tag = " [VieNeu Native]" if (p.extra or {}).get("vieneu_preset") else ""
            bank_keys = sorted(((p.extra or {}).get("prompt_bank") or {}).keys())
            bank_tag = f" [Multi-Style: {','.join(bank_keys)}]" if len(bank_keys) >= 2 else ""
            print(
                f"- {p.voice_id:24s} | Hạng {grade:2s} | {p.display_name} "
                f"({p.gender}, {p.accent}, prompt {p.prompt_duration_sec}s, ref {p.reference_duration_sec}s)"
                f"{preset_tag}{bank_tag}"
            )
        return 0

    if args.cmd == "enroll":
        media_in = args.media[0] if len(args.media) == 1 else args.media
        prof = enroll_voice(
            media_in,
            display_name=args.name,
            voice_id=args.id,
            transcript=args.transcript,
            accent=args.accent,
            separate_vocals=args.separate,
            anchor_voice=args.anchor_voice,
            min_speaker_sim=args.min_speaker_sim,
            allow_unfiltered=args.allow_unfiltered,
            lora_path=args.lora,
        )
        bank = (prof.extra or {}).get("prompt_bank") or {}
        print(json.dumps({
            "status": "enrolled",
            "voice_id": prof.voice_id,
            "display_name": prof.display_name,
            "prompt_wav": prof.prompt_wav,
            "prompt_duration_sec": prof.prompt_duration_sec,
            "reference_duration_sec": prof.reference_duration_sec,
            "prompt_bank_styles": sorted(bank.keys()),
            "prompt_text": prof.prompt_text,
            "vocal_separated": prof.vocal_separated,
            "snr_db": prof.snr_db,
            "manual_transcript_ignored": bool(prof.extra.get("manual_transcript_ignored")),
            "prompt_text_review": bool(prof.extra.get("prompt_text_review")),
            "license_warning": license_warning(prof),
        }, ensure_ascii=False, indent=2))
        return 0

    if args.cmd == "upgrade-voice":
        prof = upgrade_voice_profile(
            args.voice_id,
            args.extra_media,
            separate_vocals=args.separate,
            min_speaker_sim=args.min_speaker_sim,
            allow_unfiltered=args.allow_unfiltered,
        )
        bank = (prof.extra or {}).get("prompt_bank") or {}
        acoustics = (prof.extra or {}).get("acoustics") or {}
        print(json.dumps({
            "status": "upgraded",
            "voice_id": prof.voice_id,
            "display_name": prof.display_name,
            "reference_duration_sec": prof.reference_duration_sec,
            "prompt_bank_styles": sorted(bank.keys()),
            "speaker_segments_kept": acoustics.get("speaker_segments_kept"),
            "speaker_segments_rejected": acoustics.get("speaker_segments_rejected"),
            "license_warning": license_warning(prof),
        }, ensure_ascii=False, indent=2))
        return 0

    if args.cmd == "empire-sources":
        from .collector import list_empire_internal_sources

        print(json.dumps(list_empire_internal_sources(), ensure_ascii=False, indent=2))
        return 0

    if args.cmd == "speak":
        txt = args.text
        if not txt and args.script_file:
            txt = args.script_file.read_text(encoding="utf-8")
        if not txt:
            parser.error("Cần truyền --text hoặc --script-file")
        cfg = build_synthesis_config(
            resolved,
            target_duration_sec=args.target_duration,
            strict_duration=bool(args.strict_duration),
            bilingual_mode=args.bilingual,
            bilingual_min_en_words=args.bilingual_min_en_words,
            master_audio=not args.no_master,
            level_chunks=not args.no_level,
        )
        pipe = VoiceStudioPipeline()
        res = pipe.synthesize(
            voice=args.voice,
            text=txt,
            project=args.project,
            terms=args.readings,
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
            "needs_review_chunks": [i + 1 for i in res.needs_review],
            "license_warning": res.license_warning,
        }, ensure_ascii=False, indent=2))
        return 0

    if args.cmd == "project":
        cfg = build_synthesis_config(resolved, strict_duration=bool(args.strict_duration))
        pipe = VoiceStudioPipeline()
        res = pipe.synthesize_project(
            args.project_json,
            terms=args.readings,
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
            "needs_review_chunks": [i + 1 for i in res.needs_review],
            "license_warning": res.license_warning,
        }, ensure_ascii=False, indent=2))
        return 0

    if args.cmd == "dub":
        from .dubbing import dub_video_from_spec

        force_set = {c.strip() for c in args.resynth.split(",") if c.strip()}
        res_dub = dub_video_from_spec(
            args.spec_json,
            voice_override=args.voice,
            engine_override=args.engine,
            tempo_override=args.tempo,
            resynth_cues=force_set,
            max_takes=args.max_takes,
            audit_only=args.audit_only,
            progress_cb=lambda m: print(m, flush=True),
        )
        print(json.dumps(res_dub, ensure_ascii=False, indent=2))
        if args.audit_only:
            return 0 if res_dub.get("ok", True) else 1
        if res_dub["clipped_cues"]:
            print(f"Cảnh báo: Bản nháp bị cắt lời ở mốc {', '.join(res_dub['clipped_cues'])}. "
                  "Hãy rút ngắn lời rồi dựng lại.", file=sys.stderr)
            return 3
        if res_dub["review_required"]:
            ids = dict.fromkeys(r["cue_id"] for r in res_dub["review_reasons"])
            print(f"Cảnh báo: Cần nghe lại các mốc {', '.join(ids)} trước khi duyệt.", file=sys.stderr)
        return 0 if res_dub["export_ok"] else 1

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
            anchor_voice=args.anchor_voice,
            min_speaker_sim=args.min_speaker_sim,
            allow_unfiltered=args.allow_unfiltered,
            english_replay_ratio=args.english_replay,
            warm_start_lora=args.warm_start_lora,
            allow_short_debug=args.allow_short_debug,
            out_dir=args.out_dir,
            progress_cb=lambda m: print(m, flush=True),
            script_path=args.script,
            english_clips="keep" if args.keep_english_clips else "drop",
        )
        print(json.dumps(vars(summary), default=str, ensure_ascii=False, indent=2))
        return 0

    if args.cmd == "pool-speakers":
        from dataclasses import asdict
        from .collector import list_local_pool_speakers

        entries = list_local_pool_speakers(language=args.lang, min_minutes=args.min_minutes)
        print(json.dumps([asdict(e) for e in entries], ensure_ascii=False, indent=2))
        return 0

    if args.cmd == "collect-lora":
        from dataclasses import asdict
        from .collector import harvest_media_sources, package_pool_speaker_lora

        if args.from_pool and args.script:
            parser.error("--script chỉ dùng cho bản thu đọc theo kịch bản, không dùng với --from-pool.")
        if args.from_pool:
            res = package_pool_speaker_lora(
                args.from_pool,
                speaker_name=args.name,
                target_minutes=args.target_minutes,
                english_replay_ratio=args.english_replay,
                min_speaker_sim=args.min_speaker_sim,
                allow_unfiltered=args.allow_unfiltered,
                warm_start_lora=args.warm_start_lora,
                out_dir=args.out_dir,
                progress_cb=lambda m: print(m, flush=True),
            )
        else:
            if not args.inputs:
                parser.error("Cần truyền ít nhất 1 URL / file / thư mục vào inputs, hoặc dùng --from-pool <speaker_id>.")
            res = harvest_media_sources(
                args.inputs,
                speaker_name=args.name,
                target_minutes=args.target_minutes,
                anchor_voice=args.anchor_voice,
                min_speaker_sim=args.min_speaker_sim,
                allow_unfiltered=args.allow_unfiltered,
                slice_start=args.slice_start,
                slice_duration=args.slice_duration,
                separate_vocals=args.separate,
                english_replay_ratio=args.english_replay,
                allow_short_debug=args.allow_short_debug,
                warm_start_lora=args.warm_start_lora,
                out_dir=args.out_dir,
                progress_cb=lambda m: print(m, flush=True),
                script_path=args.script,
                english_clips="keep" if args.keep_english_clips else "drop",
            )
        print(json.dumps(asdict(res), default=str, ensure_ascii=False, indent=2))
        return 0

    if args.cmd == "clone-check":
        from . import clone_check

        rep = clone_check.run_clone_check(
            args.speak_dir,
            heldout=args.heldout,
            real=args.real,
            others=args.others,
            out_dir=args.out,
            title=args.title,
        )
        print(json.dumps({"rows": rep.get("rows", []), "page": str(Path(args.out) / "index.html")}, ensure_ascii=False, indent=2))
        return 0

    if args.cmd == "ui":
        from .runtime.preferences import ui_mode
        if not args.gradio and ui_mode() == "next":
            args.cmd = "studio"

    if args.cmd == "ui":
        from .ui import build_ui

        demo = build_ui()
        demo.launch(server_name=args.host, server_port=args.port, inbrowser=not args.no_browser)
        return 0

    if args.cmd == "studio":
        import webbrowser
        import uvicorn
        from .server import app

        class StudioServer(uvicorn.Server):
            async def startup(self, sockets=None):
                await super().startup(sockets)
                if self.started and not args.no_browser:
                    host = "127.0.0.1" if args.host == "0.0.0.0" else args.host
                    if ":" in host:
                        host = f"[{host}]"
                    webbrowser.open(f"http://{host}:{args.port}/studio/")

        StudioServer(uvicorn.Config(app, host=args.host, port=args.port, workers=1)).run()
        return 0

    if args.cmd == "serve":
        import uvicorn
        from .server import app

        uvicorn.run(app, host=args.host, port=args.port)
        return 0

    return 1
