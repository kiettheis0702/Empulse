"""Interactive Vietnamese Gradio Web Studio for Zero-Friction Voice Cloning & TTS."""
from __future__ import annotations

import json
from pathlib import Path

import gradio as gr

from .config import REPO_ROOT
from .engines.base import SynthesisConfig
from .enroll import enroll_voice, list_voice_profiles
from .lora_prep import build_lora_dataset
from .pipeline import VoiceStudioPipeline

_pipeline = VoiceStudioPipeline()


def _voice_choices() -> list[tuple[str, str]]:
    return [(f"{p.display_name} [{p.voice_id}]", p.voice_id) for p in list_voice_profiles()]


def _project_choices() -> list[str]:
    proj_root = REPO_ROOT / "projects"
    if not proj_root.exists():
        return []
    return [str(p.relative_to(REPO_ROOT)) for p in sorted(proj_root.glob("*/project.json"))]


def build_ui() -> gr.Blocks:
    with gr.Blocks(title="ViVoice Studio — Clone Giọng & TTS Tiếng Việt 48kHz") as demo:
        gr.Markdown(
            """
            # 🎙️ ViVoice Studio — Clone Giọng & TTS Tiếng Việt 48 kHz
            **Chỉ cần thả file giọng mẫu bất kỳ (`.wav`, `.mp3`, `.m4a`, `.mp4` có nhạc nền cũng được) hoặc chọn giọng có sẵn, nhập kịch bản là xuất ngay Voice chuẩn phòng thu 48 kHz + Phụ đề `.srt`!**
            """
        )

        with gr.Tabs():
            # ===============================================================
            # TAB 1: ONE-SHOT CLONE & SPEAK
            # ===============================================================
            with gr.Tab("⚡ 1. Tạo Voice Ngay (Clone 1 Chạm)"):
                with gr.Row():
                    with gr.Column(scale=5):
                        saved_voice = gr.Dropdown(
                            choices=_voice_choices(),
                            value="empire-nam",
                            label="Chọn giọng đã lưu trong Kho Giọng",
                        )
                        direct_upload = gr.File(
                            label="HOẶC thả trực tiếp file Audio/Video giọng mới vào đây (.wav, .mp3, .m4a, .mp4) — ưu tiên dùng file này nếu có",
                            file_count="single",
                        )
                        direct_tx = gr.Textbox(
                            label="Transcript của file mẫu mới (Bỏ trống = tự động nhận diện bằng Whisper-v3-Turbo)",
                            placeholder="Không bắt buộc nhập — hệ thống tự nghe và chép lời...",
                            lines=2,
                        )
                        lora_input = gr.Textbox(
                            label="Đường dẫn LoRA giọng riêng (Tuỳ chọn — từ Google Colab)",
                            placeholder="Ví dụ: D:\\AI\\VoiceStudio\\loras\\empire_custom",
                        )
                    with gr.Column(scale=7):
                        script_box = gr.Textbox(
                            label="Kịch bản cần đọc (hỗ trợ số, đơn vị Lý/Hóa, công thức <math>b² - 4ac</math>, xen Tiếng Anh tự động)",
                            lines=7,
                            value=(
                                "Cơm vừa chín là... cạch! Nồi cơm điện tự nhảy sang nút Ủ tại Empire Team. "
                                "Vậy vì sao diện tích 50m² hay công thức <math>b² - 4ac</math> lại đọc trơn tru đến vậy?"
                            ),
                        )
                        with gr.Row():
                            engine_sel = gr.Radio(
                                choices=[
                                    ("VoxCPM2 Studio 48kHz (Âm sắc sâu + Tự chuyển ngữ Anh–Việt)", "voxcpm2"),
                                    ("VieNeu-TTS v3 Turbo 48kHz (10.000h Thuần Việt + Nhịp nhanh)", "vieneu"),
                                ],
                                value="voxcpm2",
                                label="Chọn Engine Tổng Hợp",
                            )
                        with gr.Row():
                            cand_slider = gr.Slider(
                                minimum=1, maximum=4, step=1, value=2,
                                label="Số bản sinh thử mỗi câu (Best-of-N chống ngọng)",
                            )
                            pause_slider = gr.Slider(
                                minimum=0.6, maximum=1.5, step=0.05, value=1.0,
                                label="Hệ số nhịp nghỉ giữa câu",
                            )
                            asr_chk = gr.Checkbox(value=True, label="Bật Whisper kiểm tra dấu & căn mốc từ")

                        run_btn = gr.Button("🎙️ Tạo Voice 48 kHz Ngay", variant="primary")

                with gr.Row():
                    out_audio = gr.Audio(label="Nghe Bản Master 48 kHz", type="filepath")
                    with gr.Column():
                        out_files = gr.File(label="Tải về trọn bộ (WAV 24-bit, MP3 192k, SRT, HTML Review)")
                out_log = gr.Markdown(label="Báo cáo kiểm tra phát âm từng câu")

                def _on_quick_speak(v_saved, v_file, v_tx, lora_p, txt, eng, n_cand, p_scale, do_asr):
                    target_voice = v_file if v_file else v_saved
                    cfg = SynthesisConfig(
                        engine=eng,
                        candidates_per_chunk=int(n_cand),
                        pause_scale=float(p_scale),
                        enable_asr_rerank=bool(do_asr),
                    )
                    res = _pipeline.synthesize(
                        voice=target_voice,
                        text=txt,
                        config=cfg,
                        voice_transcript=v_tx.strip() if v_tx else None,
                        lora_path=lora_p.strip() if lora_p else None,
                    )
                    files = [str(res.wav_path), str(res.srt_path), str(res.review_html_path)]
                    if res.mp3_path and res.mp3_path.exists():
                        files.insert(1, str(res.mp3_path))
                    lines = [
                        f"### ✅ Hoàn tất: `{res.duration_sec:.2f}s` · Giọng: **{res.voice_name}** · Engine: `{res.engine}` · CER trung bình: `{res.mean_cer:.4f}`",
                        f"Mở trang nghe duyệt từng câu: `{res.review_html_path}`",
                        "",
                        "| Câu | Mode | Điểm | CER | Kịch bản chuẩn hóa | Whisper nghe lại | Ghi chú |",
                        "|---|---|---:|---:|---|---|---|",
                    ]
                    for cr in res.chunk_results:
                        s = cr.selected
                        note_s = "; ".join(s.qa_notes) if s.qa_notes else "OK"
                        lines.append(
                            f"| {cr.chunk_index + 1} | `{s.mode_used}` | {s.total_score:.1f} | {s.cer_score:.3f} | {cr.normalized_text} | {s.asr_text} | {note_s} |"
                        )
                    return str(res.wav_path), files, "\n".join(lines)

                run_btn.click(
                    _on_quick_speak,
                    inputs=[saved_voice, direct_upload, direct_tx, lora_input, script_box, engine_sel, cand_slider, pause_slider, asr_chk],
                    outputs=[out_audio, out_files, out_log],
                )

            # ===============================================================
            # TAB 2: VOICE ENROLLMENT BANK
            # ===============================================================
            with gr.Tab("👤 2. Lưu Giọng Clone Mới Vào Kho"):
                gr.Markdown("Đưa file thu âm hoặc video (`.mp4`, `.mp3`, `.wav`, `.m4a`) vào để tách nhạc nền, cắt đoạn vàng 6–10s và lưu vĩnh viễn.")
                with gr.Row():
                    en_file = gr.File(label="File Audio hoặc Video chứa giọng mẫu", file_count="single")
                    with gr.Column():
                        en_name = gr.Textbox(label="Tên hiển thị cho giọng", placeholder="Ví dụ: Thầy Sang Tiếng Anh")
                        en_accent = gr.Dropdown(["Bắc", "Trung", "Nam", "Song ngữ"], value="Bắc", label="Vùng miền")
                        en_sep = gr.Radio(
                            [("Tự động nhận biết nhạc nền (Khuyên dùng)", "auto"), ("Luôn tách nhạc nền (HDemucs GPU)", "always"), ("Bản thu đã sạch (Không tách)", "never")],
                            value="auto",
                            label="Chế độ tách nhạc nền",
                        )
                        en_tx = gr.Textbox(label="Transcript thủ công (Bỏ trống = Whisper tự chép lời)", lines=2)
                        en_btn = gr.Button("💾 Phân Tích & Lưu Vào Kho Giọng", variant="primary")
                en_preview = gr.Audio(label="Đoạn mẫu vàng đã trích xuất (48 kHz sạch)", type="filepath")
                en_info = gr.JSON(label="Thông số Hồ sơ giọng")

                def _on_enroll(f_obj, name_s, acc_s, sep_s, tx_s):
                    if not f_obj:
                        raise gr.Error("Hãy chọn file audio hoặc video trước!")
                    prof = enroll_voice(
                        f_obj,
                        display_name=name_s.strip() or Path(f_obj).stem,
                        transcript=tx_s.strip() or None,
                        accent=acc_s,
                        separate_vocals=sep_s,
                    )
                    return (
                        prof.prompt_wav,
                        json.loads((prof.dir / "profile.json").read_text(encoding="utf-8")),
                        gr.update(choices=_voice_choices(), value=prof.voice_id),
                    )

                en_btn.click(
                    _on_enroll,
                    inputs=[en_file, en_name, en_accent, en_sep, en_tx],
                    outputs=[en_preview, en_info, saved_voice],
                )

            # ===============================================================
            # TAB 3: GEN-VIDEO PROJECT RENDERER
            # ===============================================================
            with gr.Tab("🎬 3. Tạo Voice Cho Project gen-video"):
                with gr.Row():
                    proj_dd = gr.Dropdown(choices=_project_choices(), label="Chọn project.json trong repo")
                    proj_voice = gr.Dropdown(choices=_voice_choices(), value="empire-nam", label="Chọn Giọng Clone")
                    proj_eng = gr.Radio(["voxcpm2", "vieneu"], value="voxcpm2", label="Engine")
                proj_btn = gr.Button("🚀 Xuất Trọn Bộ Voice + Cắt Cảnh + Mốc Từ Cho Project", variant="primary")
                proj_audio = gr.Audio(label="Toàn bài đã ghép", type="filepath")
                proj_out_md = gr.Markdown()

                def _on_proj(p_rel, v_id, eng_s):
                    if not p_rel:
                        raise gr.Error("Hãy chọn một project.json!")
                    cfg = SynthesisConfig(engine=eng_s, candidates_per_chunk=2, enable_asr_rerank=True)
                    res = _pipeline.synthesize_project(REPO_ROOT / p_rel, voice=v_id, config=cfg)
                    return (
                        str(res.wav_path),
                        f"✅ Đã xuất **{len(res.scene_outputs)} cảnh** tại `{res.job_dir}`\n- Master WAV: `{res.wav_path}`\n- Phụ đề SRT: `{res.srt_path}`\n- Trang nghe duyệt: `{res.review_html_path}`",
                    )

                proj_btn.click(_on_proj, inputs=[proj_dd, proj_voice, proj_eng], outputs=[proj_audio, proj_out_md])

            # ===============================================================
            # TAB 4: COLAB LORA PACKAGER
            # ===============================================================
            with gr.Tab("📦 4. Đóng Gói Train LoRA (Google Colab)"):
                gr.Markdown(
                    "Bỏ 1 hoặc nhiều file thu âm / video dài **5–30 phút** của cùng một người nói $\\rightarrow$ "
                    "Hệ thống tự tách nhạc nền, cắt câu chuẩn 3–12s, chép lời bằng Whisper và đóng gói thành `lora_dataset_*.zip` "
                    "để đưa lên `colab/VoxCPM2_VN_LoRA_Studio.ipynb`."
                )
                lora_files = gr.File(label="Chọn 1 hoặc nhiều file Audio/Video (5–30 phút)", file_count="multiple")
                lora_spk = gr.Textbox(label="Đặt tên định danh giọng LoRA", value="empire_host_custom")
                lora_btn = gr.Button("📦 Tự Động Cắt Câu, Chép Lời & Xuất Gói ZIP Colab", variant="primary")
                lora_zip_out = gr.File(label="Tải gói Dataset ZIP đưa lên Colab")
                lora_summary = gr.Markdown()

                def _on_prep_lora(files_list, spk_s):
                    if not files_list:
                        raise gr.Error("Hãy tải lên ít nhất 1 file audio/video dài!")
                    summary = build_lora_dataset(files_list, speaker_name=spk_s.strip() or "custom_voice")
                    msg = (
                        f"### ✅ Đã tạo gói huấn luyện LoRA: `{summary.zip_path}`\n"
                        f"- Tổng thời lượng sạch: **{summary.total_minutes} phút** ({summary.total_clips} câu: {summary.train_clips} train / {summary.val_clips} val)\n"
                        f"- Số bước train tối ưu đã cấu hình sẵn: **{summary.recommended_steps} steps**\n"
                        f"- Mở notebook `colab/VoxCPM2_VN_LoRA_Studio.ipynb` trên Google Colab (chọn GPU L4/A100) và upload file ZIP này!"
                    )
                    return str(summary.zip_path), msg

                lora_btn.click(_on_prep_lora, inputs=[lora_files, lora_spk], outputs=[lora_zip_out, lora_summary])

    return demo
