"""Edit Studio jobs run in their own process, outside the RPC server."""
from hashlib import sha256
from dataclasses import asdict
import os
import re
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from uuid import uuid4

from edit_studio import exporters
from edit_studio.heavy_vfx import clone_katana_reference_edit
from edit_studio.subtitles_asr import generate_subtitles_for_media, write_srt_from_cues
from edit_studio.timeline import (EditProject, build_beat_montage_project, build_edit_project,
                                  load_captions_from_file, remap_captions_to_edited_timeline)
from media_common.video import ffmpeg_bin, probe_media
from .edit_store import (create_from_project, document, focus, folder, music, read, recent,
                         reserve, save, session_info, snapshot, write)
from .edit_render import render


def waveform(source):
    import array
    peaks = []
    with subprocess.Popen([ffmpeg_bin(), "-v", "error", "-nostdin", "-i", str(source),
                           "-vn", "-ac", "1", "-ar", "8000", "-f", "s16le", "-"],
                          stdout=subprocess.PIPE) as proc:
        while chunk := proc.stdout.read(1600):
            peaks.append(round(max(map(abs, array.array("h", chunk))) / 32768, 3))
    if proc.returncode:
        raise ValueError("Không đọc được sóng âm.")
    return peaks


def proxies(repo, report, session, refs):
    root = folder(repo, session)
    files = read(root / "session.json")["files"]
    dest = root / "proxy"
    dest.mkdir(exist_ok=True)
    for i, ref in enumerate(refs):
        token = sha256(ref.encode()).hexdigest()[:24]
        meta = dest / (token + ".json")
        src = Path(files[ref])
        if meta.exists() or not src.is_file():
            continue
        report("Tạo bản xem thử", i, len(refs))
        image = src.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp", ".bmp"}
        audio = src.suffix.lower() in {".mp3", ".wav", ".aac", ".flac", ".m4a", ".ogg"}
        info = {} if image or audio else probe_media(src)
        suffix = ".jpg" if image else ".m4a" if audio else ".mp4"
        tmp = dest / (uuid4().hex + suffix)
        options = ["-frames:v", "1"] if image else ["-vn", "-c:a", "aac"] if audio else [
            "-map", "0:v:0", "-map", "0:a:0?", "-vf", "scale=-2:540,setsar=1",
            "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p",
            "-bf", "0", "-enc_time_base", "demux", "-fps_mode", "vfr", "-force_key_frames", "expr:gte(t,n_forced*0.5)",
            "-bsf:v", f"setts=duration=min(DURATION\\,{info['duration']}/TB-PTS)",
            "-c:a", "aac", "-movflags", "+faststart"]
        subprocess.run([ffmpeg_bin(), "-nostdin", "-v", "error", "-threads", "1", "-i", str(src),
                        *options, "-threads", "1", str(tmp)], check=True)
        tmp.replace(dest / (token + suffix))
        peaks = waveform(src) if info.get("has_audio") else []
        write(meta, dict(peaks=peaks, duration=info.get("duration"), image=image))
    return dict(id=session)


def prepare(repo, report, session, refs, options):
    root = folder(repo, session)
    meta = read(root / "session.json")
    files = meta["files"]
    clips = [Path(files[ref]) for ref in refs]
    report("Đang chuẩn bị video")
    if meta["kind"] == "chinh":
        src = clips[0]
        srt = src.with_suffix(".srt") if options["captions"] else None
        project = build_edit_project(src, profile=options["profile"], aspect=options["aspect"],
                                     cut_silence=options["cut_silence"], auto_sfx=options["sfx"],
                                     srt_path=srt)
        info = probe_media(src)
        for seg in project.segments:
            seg.auto_focus = (seg.index <= 16 and project.aspect == "9:16" and
                              project.reframe == "cover" and info["width"] > info["height"] * 1.1)
        if srt and not srt.exists() and project.has_audio:
            report("Đang chép lời trên máy")
            cues, _ = generate_subtitles_for_media(src, out_srt=root / "voice.srt",
                                                    caption_style=project.caption_style, report=report)
            project.captions = remap_captions_to_edited_timeline(cues, project)
    elif options["mode"] == "mau":
        project = clone_katana_reference_edit(Path(files[options["reference"]]), clips,
                                               max_duration=options["length"])
    else:
        ref = options["music"]
        track = files.get(ref) or music(repo, ref)
        project = build_beat_montage_project(clips, Path(track), max_duration=options["length"])
    if not project.segments or any(s.duration < .2 for s in project.segments):
        raise ValueError("Mỗi đoạn cần dài ít nhất 0,2 giây.")
    proxies(repo, report, session, refs)
    if (root / "edit-project.json").exists():
        raise ValueError("Bản dựng đã có thay đổi.")
    write(root / "edit-project.json", project.to_dict())
    return dict(id=session)


def install(project, path):
    if not exporters.detect_capcut_drafts_dir():
        raise ValueError("Chưa cài CapCut trên máy này hoặc chưa mở lần đầu.")
    if os.name == "nt":
        status = subprocess.check_output(["tasklist", "/FI", "IMAGENAME eq CapCut.exe", "/NH"])
        if b"capcut.exe" in status.lower():
            raise ValueError("CapCut đang mở. Hãy đóng CapCut rồi thử lại.")
    exporters.export_capcut_draft(project, path, install_to_capcut=True)


def transcribe(repo, report, session, version):
    """Keep word spans on the source clock until the editor applies its current cuts."""
    root = folder(repo, session)
    project = EditProject.from_dict(read(root / "snapshots" / (version[:32] + ".json")))
    paths = {path: ref for ref, path in read(root / "session.json")["files"].items()}
    token = uuid4().hex
    tracks = {}
    sources = dict.fromkeys(s.source or project.source for s in project.segments)
    for i, path in enumerate(sources):
        src = Path(path)
        ref = paths.get(path) or "local:" + sha256(path.encode()).hexdigest()[:24]
        report("Đang chép lời trên máy", i, len(sources))
        if src.with_suffix(".srt").is_file():
            cues = load_captions_from_file(src.with_suffix(".srt"))
        elif probe_media(src)["has_audio"]:
            with TemporaryDirectory(dir=root) as tmp:
                cues, _ = generate_subtitles_for_media(src, out_srt=Path(tmp) / "sub.srt",
                                                        caption_style=project.caption_style, report=report)
        else:
            continue
        tracks[ref] = [asdict(cue) for cue in cues]
    write(root / ("words-" + token + ".json"), tracks)
    return dict(token=token)


def transcript(repo, session, token):
    if not re.fullmatch("[a-f0-9]{32}", token):
        raise FileNotFoundError
    path = folder(repo, session) / ("words-" + token + ".json")
    if path.resolve() != path:
        raise FileNotFoundError
    return read(path)


def publish(repo, report, session, version, format, request=None, library_key=None):
    root = folder(repo, session)
    project = EditProject.from_dict(read(root / "snapshots" / (version[:32] + ".json")))
    if format == "mp4":
        return render(repo, root, session, project, report, request or uuid4().hex, library_key)
    slug = session + "." + uuid4().hex[:10]
    report("Đang xuất bản dựng")
    out = repo / "exports" / session
    if out.resolve() != out:
        raise ValueError("Sai thư mục xuất.")
    out.mkdir(parents=True, exist_ok=True)
    if format == "capcut":
        try:
            install(project, out / slug)
        except ValueError as error:
            report(str(error))
            raise
        return dict(installed=True)
    path = out / (slug + "." + format)
    if format == "srt":
        write_srt_from_cues(project.captions, path)
    elif format == "xml":
        exporters.export_premiere_xml(project, path)
    else:
        exporters.export_fcpxml(project, path)
    return dict(url=f"/v1/edit/sessions/{session}/files/{path.name}")


METHODS = {"edit.info": session_info, "edit.transcript": transcript, "edit.list": recent, "edit.reserve": reserve, "edit.get": document,
           "edit.save": save, "edit.snapshot": snapshot, "edit.focus": focus}
JOBS = {"edit-captions": transcribe, "edit-prepare": prepare, "edit-proxy": proxies, "edit-render": publish, "edit-export": publish}
