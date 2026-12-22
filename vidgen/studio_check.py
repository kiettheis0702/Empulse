"""Check all uncached ViVoice lines before submitting the first synthesis request."""
from __future__ import annotations

import json
import subprocess
import tempfile
import urllib.error
import urllib.request
from pathlib import Path

from . import env, tts
from .spec import Project, slugify


def readings(project: Project) -> dict:
    return dict(terms=project.voice.get("terms"), packs=project.voice.get("packs", []), project=project.slug)


def scene_batch(project: Project):
    if any(s.voice or s.target_duration for s in project.scenes):
        return [(s.id, s.narration, s.voice, s.target_duration) for s in project.scenes]
    return None


def cached(cache_dir, text, name, rate, pitch, provider, style, model, **options):
    key = tts.tts_cache_key(text, name, rate, pitch, provider, style, model, **options)
    meta = cache_dir / f"{key}.json"
    if not meta.is_file():
        return False
    data = json.loads(meta.read_text(encoding="utf-8"))
    return (cache_dir / data.get("file", f"{key}.mp3")).is_file()


def _report(voice, engine, scenes, options):
    api = (env.get("VOICE_STUDIO_URL") or "http://127.0.0.1:8010").rstrip("/")
    if not env.get("VOICE_STUDIO_LEXICON") and tts._studio_server_up(api):
        payload = dict(voice=voice, engine=engine, scenes=[dict(id=sid, text=t) for sid, t in scenes], **options)
        req = urllib.request.Request(f"{api}/v1/text/check", data=json.dumps(payload).encode(),
                                     headers={"Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=60) as response:
                return json.loads(response.read())
        except urllib.error.HTTPError as exc:
            if exc.code != 404:  # a server started before this check existed: use the CLI below
                raise tts.TTSError(f"ViVoice không soát được lời ({exc.code}): {tts._http_error_detail(exc)}") from exc

    python = Path(env.get("VOICE_STUDIO_PYTHON") or tts._studio_root() / ".venv/Scripts/python.exe")
    if not python.is_file():
        raise tts.TTSError(f"Không tìm thấy môi trường ViVoice Studio tại '{python}'.")
    doc = dict(slug=options["project"], voice=dict(engine=engine, terms=options["terms"], packs=options["packs"]),
               scenes=[dict(id=sid, narration=t) for sid, t in scenes])
    with tempfile.TemporaryDirectory(prefix="vidgen-check-") as tmp:
        path = Path(tmp) / "project.json"
        path.write_text(json.dumps(doc, ensure_ascii=False), encoding="utf-8")
        proc = subprocess.run([str(python), "-m", "voice_studio", "lint-script", voice, str(path)],
                              cwd=str(Path(__file__).resolve().parents[1]), env=tts._studio_job_env(),
                              capture_output=True, text=True, encoding="utf-8", errors="replace")
    if proc.returncode not in (0, 2) or not proc.stdout.strip():
        raise tts.TTSError(f"ViVoice không soát được lời: {(proc.stderr or proc.stdout)[-400:]}")
    return json.loads(proc.stdout)


def preflight(project: Project, name: str, provider: str, cache_dir: Path, warn, *, hooks=False):
    v = project.voice
    mode = v.get("check", "strict")
    if provider not in tts.STUDIO_PROVIDERS or mode == "off":
        return
    options = readings(project)
    params = dict(rate=str(v["rate"]), provider=provider, style=v.get("style"), model=v.get("model"), **options)

    def missing(text):
        return not cached(cache_dir, text, name, pitch="+0Hz", **params)

    groups = {}
    if hooks:
        items = [(f"hook_{slugify(str(h.get('id') or f'v{i}'), max_len=24)}",
                  h.get("narration", project.scenes[0].narration).strip())
                 for i, h in enumerate(project.hook_variants, 1)]
        groups[name] = [(sid, text) for sid, text in items if missing(text)]
    elif batch := scene_batch(project):
        paths, signature = tts.studio_scene_files(batch, name, cache_dir, **params)
        if not tts.cached_studio_scenes(paths, signature):
            for sid, text, speaker, _ in batch:
                groups.setdefault(speaker or name, []).append((sid, text))
    else:
        items = [(s.id, s.narration) for s in project.scenes]
        if v.get("continuous", True) and len(items) > 1:
            full, _ = tts.join_script_texts(items, provider, tts._resolved_voice_name(name, provider))
            groups[name] = items if missing(full) else []
        else:
            groups[name] = [(sid, text) for sid, text in items if missing(text)]

    errors = []
    # A multi-voice project loads one engine, selected by the primary voice.
    engine, primary = tts._studio_target(name, provider, v.get("model"))
    for speaker, lines in groups.items():
        if not lines:
            continue
        voice_id = primary if speaker == name else tts._resolved_voice_name(speaker, provider)
        try:
            report = _report(voice_id, engine, lines, options)
            if (not isinstance(report, dict) or not isinstance(report.get("ok"), bool)
                    or not isinstance(report.get("issues"), list)):
                raise ValueError("Báo cáo soát lời không hợp lệ.")
            for issue in report["issues"]:
                level = issue["severity"]
                if level == "info":
                    continue
                message = (f"[{issue['code']}] {issue.get('scene_id') or voice_id} “{issue.get('excerpt', '')}” "
                           f"{issue.get('message', '')} {issue.get('suggestion', '')}").strip()
                if level == "error" and mode == "strict":
                    errors.append(message)
                else:
                    warn(message)
            if not report["ok"] and not errors and mode == "strict":
                errors.append("ViVoice báo kịch bản có lỗi.")
        except (OSError, ValueError, KeyError, TypeError, tts.TTSError) as exc:
            if mode == "strict":
                raise tts.TTSError(f"Không thể soát lời ViVoice: {exc}") from exc
            warn(f"Không thể soát lời ViVoice: {exc}")
    if errors:
        raise tts.TTSError("Hãy sửa lời trước khi tạo giọng:\n" + "\n".join(errors))
