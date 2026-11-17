"""`edit_studio`: Pro TikTok Video Editing, Studio SFX Choreography, Color LUTs & NLE Exporters."""
from .ai_broll import BrollSlotProposal, plan_ai_broll
from .beats import BeatPeak, detect_audio_beats, find_visual_fatigue_windows
from .broll_library import BrollItem, build_1fps_mosaics, index_broll_folder
from .catalog import AssetCatalog, SfxEntry
from .exporters import export_capcut_draft, export_fcpxml, export_premiere_xml
from .renderer import render_project, render_safezone_sheet
from .review_ui import write_interactive_review_html
from .subtitles_asr import (
    align_script_to_asr_words,
    generate_subtitles_for_media,
    group_words_into_cues,
    have_local_whisper,
)
from .timeline import (
    BrollOverlay,
    CaptionCue,
    ClipSegment,
    EditProject,
    SfxCue,
    WordSpan,
    build_beat_montage_project,
    build_edit_project,
    choreograph_sfx,
    from_vidgen_project,
    remap_captions_to_edited_timeline,
)

__all__ = [
    "AssetCatalog",
    "BeatPeak",
    "BrollOverlay",
    "BrollSlotProposal",
    "CaptionCue",
    "ClipSegment",
    "EditProject",
    "SfxCue",
    "SfxEntry",
    "WordSpan",
    "build_beat_montage_project",
    "build_edit_project",
    "choreograph_sfx",
    "detect_audio_beats",
    "export_capcut_draft",
    "export_fcpxml",
    "export_premiere_xml",
    "find_visual_fatigue_windows",
    "plan_ai_broll",
    "render_project",
    "render_safezone_sheet",
]
