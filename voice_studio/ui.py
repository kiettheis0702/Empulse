"""Interactive Vietnamese Gradio Web Studio for Zero-Friction Voice Cloning & TTS."""
from __future__ import annotations

import json
from pathlib import Path

import gradio as gr

from .config import REPO_ROOT, VOICES_DIR
from .voice_config import build_synthesis_config, resolve_voice
from .enroll import enroll_voice, list_voice_profiles
from .lora_prep import build_lora_dataset
from .normalizer import (
    DEFAULT_CUSTOM_LEXICON_PATH,
    STARTER_CHANNEL_LEXICON,
    load_custom_lexicon,
    save_custom_lexicon,
)
from .pipeline import VoiceStudioPipeline
from .runtime.gpu_lock import gpu_lock

_pipeline = VoiceStudioPipeline()


def _lexicon_rows(mapping: dict[str, str] | None = None) -> list[list[str]]:
    src = mapping if mapping is not None else load_custom_lexicon()
    rows = [[k, v] for k, v in src.items()]
    return rows if rows else [["", ""]]


def _rows_to_lexicon_dict(table_val) -> dict[str, str]:
    if table_val is None:
        return {}
    if hasattr(table_val, "values"):
        raw_rows = table_val.values.tolist()
    elif isinstance(table_val, dict) and "data" in table_val:
        raw_rows = table_val["data"]
    else:
        raw_rows = list(table_val)
    out: dict[str, str] = {}
    for row in raw_rows:
        if not row or len(row) < 2:
            continue
        k = "" if row[0] is None else str(row[0]).strip()
        v = "" if row[1] is None else str(row[1]).strip()
        if k and v and k.lower() != "nan" and v.lower() != "nan":
            out[k] = v
    return out


def _voice_choices() -> list[tuple[str, str]]:
    return [(f"{p.display_name} [{p.voice_id}]", p.voice_id) for p in list_voice_profiles()]


def _project_choices() -> list[str]:
    proj_root = REPO_ROOT / "projects"
    if not proj_root.exists():
        return []
    return [str(p.relative_to(REPO_ROOT)) for p in sorted(proj_root.glob("*/project.json"))]


def _voice_defaults(voice, preset="studio", engine=None):
    config = resolve_voice(voice or "", voices_dir=VOICES_DIR, selection="card",
                           overrides={"style_preset": preset, "engine": engine})
    return config.engine, config.pause_scale, config.candidates_per_chunk


def _bind_voice_defaults(voice, preset, engine, pause, candidates):
    voice.change(_voice_defaults, inputs=[voice, preset], outputs=[engine, pause, candidates])
    engine.input(lambda v, p, e: _voice_defaults(v, p, e)[1:],
                 inputs=[voice, preset, engine], outputs=[pause, candidates])
    preset.input(lambda v, p, e: _voice_defaults(v, p, e)[1],
                 inputs=[voice, preset, engine], outputs=[pause])


def _ui_config(voice, engine, preset, candidates, pause, asr=True):
    resolved = resolve_voice(voice, voices_dir=VOICES_DIR, selection="card", overrides={
        "engine": engine, "style_preset": preset, "candidates_per_chunk": int(candidates),
        "pause_scale": float(pause), "enable_asr_rerank": bool(asr),
    })
    return build_synthesis_config(resolved)


def build_ui() -> gr.Blocks:
    default_engine, default_pause, default_candidates = _voice_defaults("empire-nam")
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
                            label="Kịch bản cần đọc (hỗ trợ <math>b² - 4ac</math>, [hào hứng]/[thầm thì]/[nhấn mạnh]/[nghỉ 0.5s]/[chồng lời], hội thoại [Nam:id]: ...)",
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
                                value=default_engine,
                                label="Chọn Engine Tổng Hợp",
                            )
                        with gr.Row():
                            preset_sel = gr.Dropdown(
                                choices=[
                                    ("Phòng thu cân bằng (-16 LUFS · Studio)", "studio"),
                                    ("TikTok Viral Nhịp Nhanh (-14 LUFS · Sáng rõ, ngắt gọn)", "tiktok-viral"),
                                    ("Bài giảng / Kiến thức sắc nét (-15 LUFS · Edu Clear)", "edu-clear"),
                                    ("Kể chuyện / Podcast trầm ấm (-16 LUFS · Story)", "story-podcast"),
                                ],
                                value="studio",
                                label="Phong cách Nhịp & Hậu kỳ Âm thanh",
                            )
                            cand_slider = gr.Slider(
                                minimum=1, maximum=4, step=1, value=default_candidates,
                                label="Số bản sinh thử mỗi câu (Best-of-N chống ngọng)",
                            )
                            pause_slider = gr.Slider(
                                minimum=0, maximum=1.5, step=0.05, value=default_pause,
                                label="Hệ số nhịp nghỉ giữa câu",
                            )
                            asr_chk = gr.Checkbox(value=True, label="Bật Whisper kiểm tra dấu & căn mốc từ")

                        _bind_voice_defaults(saved_voice, preset_sel, engine_sel, pause_slider, cand_slider)
                        run_btn = gr.Button("🎙️ Tạo Voice 48 kHz Ngay", variant="primary")

                with gr.Row():
                    out_audio = gr.Audio(label="Nghe Bản Master 48 kHz", type="filepath")
                    with gr.Column():
                        out_files = gr.File(label="Tải về trọn bộ (WAV 24-bit, MP3 192k, SRT, HTML Review)")
                out_log = gr.Markdown(label="Báo cáo kiểm tra phát âm từng câu")

                @gpu_lock("Gradio tạo giọng", on_wait=gr.Info)
                def _on_quick_speak(v_saved, v_file, v_tx, lora_p, txt, eng, preset_s, n_cand, p_scale, do_asr):
                    target_voice = v_file if v_file else v_saved
                    cfg = _ui_config(target_voice, eng, preset_s, n_cand, p_scale, do_asr)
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
                        f"### ✅ Hoàn tất: `{res.duration_sec:.2f}s` · Giọng: **{res.voice_name}** · Engine: `{res.engine}` · Preset: `{preset_s}` · CER: `{res.mean_cer:.4f}`",
                        f"Mở trang nghe duyệt từng câu: `{res.review_html_path}`",
                    ]
                    if res.license_warning:
                        lines.append(f"> ⚠️ **Quyền dùng giọng:** {res.license_warning}")
                    if res.needs_review:
                        lines.append(f"> ⚠️ Câu vẫn dưới chuẩn sau tự sửa: {[i + 1 for i in res.needs_review]} — nghe lại trước khi dùng.")
                    lines += [
                        "",
                        "| Câu | Mode | Điểm | Lỗi âm tiết | Màu giọng (ECAPA) | Kịch bản chuẩn hóa | Whisper nghe lại | Ghi chú |",
                        "|---|---|---:|---:|---:|---|---|---|",
                    ]
                    for cr in res.chunk_results:
                        s = cr.selected
                        note_s = "; ".join(s.qa_notes) if s.qa_notes else "OK"
                        lines.append(
                            f"| {cr.chunk_index + 1} | `{s.mode_used}` | {s.total_score:.1f} | {s.syllable_errors:g} | "
                            f"{'—' if s.timbre_similarity is None else f'{s.timbre_similarity:.2f}'} | {cr.normalized_text} | {s.asr_text} | {note_s} |"
                        )
                    return str(res.wav_path), files, "\n".join(lines)

                run_btn.click(
                    _on_quick_speak,
                    inputs=[saved_voice, direct_upload, direct_tx, lora_input, script_box, engine_sel, preset_sel, cand_slider, pause_slider, asr_chk],
                    outputs=[out_audio, out_files, out_log],
                )

            # ===============================================================
            # TAB 2: VOICE ENROLLMENT BANK
            # ===============================================================
            with gr.Tab("👤 2. Lưu Giọng Clone Mới Vào Kho (Multi-Style IVC)"):
                gr.Markdown(
                    "Đưa **1 hoặc nhiều file** thu âm/video (`.mp4`, `.mp3`, `.wav`, `.m4a` · lý tưởng **45 giây – 2 phút** của cùng 1 người) "
                    "→ Tự tách nhạc nền, lọc ECAPA (`>= 0.65`) chống lẫn người lạ, ghép **Reference <= 18s** và trích **Prompt Bank 4 sắc thái** (`calm`, `energetic`, `question`, `bilingual`)."
                )
                with gr.Row():
                    en_file = gr.File(label="Chọn 1 hoặc nhiều file Audio/Video chứa giọng mẫu (10s – 2 phút)", file_count="multiple")
                    with gr.Column():
                        en_name = gr.Textbox(label="Tên hiển thị cho giọng", placeholder="Ví dụ: Thầy Sang Tiếng Anh")
                        en_accent = gr.Dropdown(["Bắc", "Trung", "Nam", "Song ngữ"], value="Bắc", label="Vùng miền")
                        en_sep = gr.Radio(
                            [("Tự động nhận biết nhạc nền (Khuyên dùng)", "auto"), ("Luôn tách nhạc nền (HDemucs GPU)", "always"), ("Bản thu đã sạch (Không tách)", "never")],
                            value="auto",
                            label="Chế độ tách nhạc nền",
                        )
                        en_tx = gr.Textbox(
                            label="Transcript thủ công — chỉ dùng khi 1 file ≤ 15 giây (file dài/nhiều file: Whisper tự chép lời từng sắc thái)",
                            lines=2,
                        )
                        en_btn = gr.Button("💾 Phân Tích & Lưu Multi-Style Voice Vào Kho", variant="primary")
                en_preview = gr.Audio(label="Đoạn mẫu vàng mặc định đã trích xuất (48 kHz sạch)", type="filepath")
                en_info = gr.JSON(label="Thông số Hồ sơ giọng & Các ngăn sắc thái (prompt_bank)")

                @gpu_lock("Gradio lưu giọng", on_wait=gr.Info)
                def _on_enroll(f_obj, name_s, acc_s, sep_s, tx_s):
                    if not f_obj:
                        raise gr.Error("Hãy chọn ít nhất 1 file audio hoặc video trước!")
                    files_in = f_obj[0] if (isinstance(f_obj, list) and len(f_obj) == 1) else f_obj
                    first_stem = Path(f_obj[0] if isinstance(f_obj, list) else f_obj).stem
                    prof = enroll_voice(
                        files_in,
                        display_name=name_s.strip() or first_stem,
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
                    proj_eng = gr.Radio(["voxcpm2", "vieneu"], value=default_engine, label="Engine")
                    proj_preset = gr.Dropdown(
                        choices=[
                            ("Phòng thu (-16 LUFS · Studio)", "studio"),
                            ("TikTok Viral (-14 LUFS · Nhịp nhanh)", "tiktok-viral"),
                            ("Bài giảng sắc nét (-15 LUFS · Edu Clear)", "edu-clear"),
                            ("Kể chuyện / Podcast (-16 LUFS · Story)", "story-podcast"),
                        ],
                        value="studio",
                        label="Preset Hậu kỳ",
                    )
                with gr.Row():
                    proj_cand = gr.Slider(1, 4, step=1, value=default_candidates, label="Số bản sinh thử mỗi câu")
                    proj_pause = gr.Slider(0, 1.5, step=0.05, value=default_pause, label="Hệ số nhịp nghỉ giữa câu")
                _bind_voice_defaults(proj_voice, proj_preset, proj_eng, proj_pause, proj_cand)
                proj_btn = gr.Button("🚀 Xuất Trọn Bộ Voice + Cắt Cảnh + Mốc Từ Cho Project", variant="primary")
                proj_audio = gr.Audio(label="Toàn bài đã ghép", type="filepath")
                proj_out_md = gr.Markdown()

                @gpu_lock("Gradio đọc dự án", on_wait=gr.Info)
                def _on_proj(p_rel, v_id, eng_s, preset_s, n_cand, p_scale):
                    if not p_rel:
                        raise gr.Error("Hãy chọn một project.json!")
                    cfg = _ui_config(v_id, eng_s, preset_s, n_cand, p_scale)
                    res = _pipeline.synthesize_project(REPO_ROOT / p_rel, voice=v_id, config=cfg)
                    return (
                        str(res.wav_path),
                        f"✅ Đã xuất **{len(res.scene_outputs)} cảnh** tại `{res.job_dir}`\n- Master WAV: `{res.wav_path}`\n- Phụ đề SRT: `{res.srt_path}`\n- Trang nghe duyệt: `{res.review_html_path}`",
                    )

                proj_btn.click(_on_proj, inputs=[proj_dd, proj_voice, proj_eng, proj_preset, proj_cand, proj_pause],
                               outputs=[proj_audio, proj_out_md])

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

                @gpu_lock("Gradio chuẩn bị LoRA", on_wait=gr.Info)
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

            # ===============================================================
            # TAB 5: PRONUNCIATION LEXICON STUDIO (HOT-RELOAD)
            # ===============================================================
            with gr.Tab("📖 5. Từ Điển Phát Âm Kênh"):
                gr.Markdown(
                    f"Quản lý cách đọc tên riêng, thuật ngữ Toán–Lý–Tâm lý và thương hiệu riêng của kênh "
                    f"(lưu tại `{DEFAULT_CUSTOM_LEXICON_PATH}` — **áp dụng tức thì** cho Tab 1, Tab 3 và HTTP API mà không cần khởi động lại)."
                )
                lex_table = gr.Dataframe(
                    headers=["Từ gốc / Tên riêng", "Cách đọc Tiếng Việt"],
                    datatype=["str", "str"],
                    value=_lexicon_rows(),
                    column_count=2,
                    row_count=6,
                    interactive=True,
                    label="Bảng quy tắc phiên âm tùy chỉnh",
                )
                with gr.Row():
                    lex_starter_btn = gr.Button("➕ Nạp Gợi Ý Thuật Ngữ Toán–Lý–Tâm Lý Mẫu")
                    lex_reload_btn = gr.Button("🔄 Tải Lại Từ Đĩa")
                    lex_save_btn = gr.Button("💾 Lưu Từ Điển & Áp Dụng Ngay", variant="primary")
                lex_status = gr.Markdown()

                with gr.Row():
                    lex_probe_in = gr.Textbox(
                        label="Câu thử nghiệm chuẩn hóa trực tiếp (0.01 giây, không tốn GPU)",
                        value="Định lý Bernoulli, công thức Euler và hiệu ứng tâm lý Zeigarnik tiết ra Dopamine.",
                        lines=2,
                    )
                lex_probe_btn = gr.Button("🔍 Kiểm Tra Chuẩn Hóa Ngay")
                lex_probe_out = gr.Markdown()

                def _preview_norm(sample_txt: str) -> str:
                    norm = _pipeline.chunker.normalizer.normalize(sample_txt or "", auto_en=True)
                    return (
                        f"**Chuẩn hóa VoxCPM2:** `{norm.voxcpm_text}`\n\n"
                        f"**Chuẩn hóa VieNeu-v3:** `{norm.vieneu_text}`"
                    )

                def _on_lex_starter(cur_table, sample_txt):
                    merged = dict(STARTER_CHANNEL_LEXICON)
                    merged.update(_rows_to_lexicon_dict(cur_table))
                    return _lexicon_rows(merged), "ℹ️ Đã chèn bộ từ mẫu — bấm **Lưu Từ Điển** để ghi xuống đĩa.", _preview_norm(sample_txt)

                def _on_lex_reload(sample_txt):
                    loaded = load_custom_lexicon()
                    return _lexicon_rows(loaded), f"🔄 Đã tải `{len(loaded)}` mục từ `{DEFAULT_CUSTOM_LEXICON_PATH}`.", _preview_norm(sample_txt)

                def _on_lex_save(cur_table, sample_txt):
                    entries = _rows_to_lexicon_dict(cur_table)
                    saved_p = save_custom_lexicon(entries)
                    return (
                        _lexicon_rows(entries),
                        f"✅ Đã lưu **{len(entries)} mục** vào `{saved_p}` — đã hot-reload tức thì!",
                        _preview_norm(sample_txt),
                    )

                lex_starter_btn.click(_on_lex_starter, inputs=[lex_table, lex_probe_in], outputs=[lex_table, lex_status, lex_probe_out])
                lex_reload_btn.click(_on_lex_reload, inputs=[lex_probe_in], outputs=[lex_table, lex_status, lex_probe_out])
                lex_save_btn.click(_on_lex_save, inputs=[lex_table, lex_probe_in], outputs=[lex_table, lex_status, lex_probe_out])
                lex_probe_btn.click(_preview_norm, inputs=[lex_probe_in], outputs=[lex_probe_out])

    return demo
