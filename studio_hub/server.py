"""HTTP Server for Unified Studio Hub (`http://127.0.0.1:8888`).

Supports:
- Full HTTP Byte-Range (`206 Partial Content`) streaming so large 1080x1920 MP4s and 48kHz WAVs seek instantaneously.
- Safe mount points `/files/repo/<rel>` and `/files/vs/<rel>` so standalone HTML review pages, fonts, videos, and voice samples resolve all relative paths natively.
- On-the-fly `.srt` -> `WEBVTT` conversion (`/api/vtt?src=...`) for HTML5 `<video><track>` subtitles.
- REST endpoints for inventory, project inspector, async job execution/cancellation, file upload, and sub-server launching (`:7865` / `:8765`).
"""
from __future__ import annotations

import copy
import difflib
import json
import mimetypes
import re
import shutil
import subprocess
import time
import webbrowser
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, unquote, urlparse

from edit_studio.shorts import ShortsManager
from vidgen.preprod import PreprodManager, check_local_voice_readiness, get_pilot_templates

from .inventory import (
    PRO_EDIT_ARCHETYPES,
    REPO_PYTHON,
    REPO_ROOT,
    VOICE_STUDIO_ROOT,
    build_bootstrap_payload,
    compute_pro_edit_warnings,
    file_url,
    get_pro_edit_detail,
    get_project_detail,
    probe_ports,
    resolve_src_token,
    scan_doctor,
    scan_pro_edit,
    vtt_url,
)
from .jobs import JobManager, _repo_env, _voice_studio_env

STATIC_DIR = Path(__file__).resolve().parent / "static"

mimetypes.add_type("video/mp4", ".mp4")
mimetypes.add_type("audio/wav", ".wav")
mimetypes.add_type("audio/mpeg", ".mp3")
mimetypes.add_type("audio/mp4", ".m4a")
mimetypes.add_type("text/vtt", ".vtt")
mimetypes.add_type("text/plain; charset=utf-8", ".srt")
mimetypes.add_type("text/plain; charset=utf-8", ".cube")
mimetypes.add_type("font/ttf", ".ttf")

_SRT_TIME_RE = re.compile(r"(\d{2}:\d{2}:\d{2}),(\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}),(\d{3})")
_RANGE_RE = re.compile(r"bytes=(\d*)-(\d*)")
_SAFE_FILENAME_RE = re.compile(r"[^A-Za-z0-9._-]+")
_FAVICON_SVG = (
    b'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">'
    b'<rect width="32" height="32" rx="6" fill="#B8331A"/>'
    b'<text x="16" y="21" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="14" fill="#FFFFFF">GV</text>'
    b'</svg>'
)


def srt_to_vtt(srt_text: str) -> str:
    body = srt_text.lstrip("\ufeff").replace("\r\n", "\n").replace("\r", "\n")
    body = _SRT_TIME_RE.sub(r"\1.\2 --> \3.\4", body)
    return "WEBVTT\n\n" + body.strip() + "\n"


def _resolve_mounted_file(url_path: str, repo_base: Path = REPO_ROOT) -> Path | None:
    if url_path.startswith("/files/repo/"):
        rel = unquote(url_path[len("/files/repo/"):]).lstrip("/\\")
        base = repo_base.resolve()
        try:
            cand = (base / rel).resolve()
            cand.relative_to(base)
            if cand.is_dir() and (cand / "index.html").is_file():
                return cand / "index.html"
            if cand.is_file():
                return cand
        except (OSError, ValueError):
            pass
        base = REPO_ROOT.resolve()
    elif url_path.startswith("/files/vs/") and VOICE_STUDIO_ROOT.exists():
        rel = unquote(url_path[len("/files/vs/"):]).lstrip("/\\")
        base = VOICE_STUDIO_ROOT.resolve()
    elif url_path.startswith("/static/"):
        rel = unquote(url_path[len("/static/"):]).lstrip("/\\")
        base = STATIC_DIR.resolve()
    else:
        return None
    try:
        cand = (base / rel).resolve()
        cand.relative_to(base)
        if cand.is_dir() and (cand / "index.html").is_file():
            return cand / "index.html"
        return cand if cand.is_file() else None
    except (OSError, ValueError):
        return None


class _ThreadingStudioServer(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True

    def handle_error(self, request: Any, client_address: Any) -> None:
        import sys
        exc = sys.exc_info()[1]
        if isinstance(exc, (ConnectionAbortedError, ConnectionResetError, BrokenPipeError)):
            return
        super().handle_error(request, client_address)


def create_server(
    host: str = "127.0.0.1",
    port: int = 8888,
    job_manager: JobManager | None = None,
    preprod_manager: PreprodManager | None = None,
    shorts_manager: ShortsManager | None = None,
) -> ThreadingHTTPServer:
    jobs = job_manager or JobManager()
    preprod = preprod_manager or PreprodManager(file_url=file_url, vtt_url=vtt_url)
    shorts_mgr = shorts_manager or ShortsManager(
        work_root=preprod.work_root,
        output_root=getattr(preprod, "output_root", preprod.work_root.parent / "output"),
    )
    workspace_base = preprod.work_root.parent.resolve()

    def _ws_file_url(rel_or_abs: str | None, cache_tag: str = "") -> str | None:
        if not rel_or_abs:
            return None
        p = Path(rel_or_abs)
        cand = p.resolve() if p.is_absolute() else (workspace_base / rel_or_abs.lstrip("/\\")).resolve()
        if not cand.exists():
            cand_repo = (REPO_ROOT / rel_or_abs.lstrip("/\\")).resolve()
            if cand_repo.exists():
                cand = cand_repo
        u = file_url(cand)
        if not u and cand.exists():
            try:
                rel_ws = cand.relative_to(workspace_base).as_posix()
                u = f"/files/repo/{rel_ws}"
            except ValueError:
                u = None
        if u and cache_tag:
            sep = "&" if "?" in u else "?"
            u = f"{u}{sep}v={cache_tag}"
        return u

    def _ws_vtt_url(srt_rel_or_abs: str | None) -> str | None:
        if not srt_rel_or_abs:
            return None
        p = Path(srt_rel_or_abs)
        cand = p.resolve() if p.is_absolute() else (workspace_base / srt_rel_or_abs.lstrip("/\\")).resolve()
        v = vtt_url(cand)
        if v:
            return v
        try:
            rel_ws = cand.relative_to(workspace_base).as_posix()
            return f"/api/vtt?src=repo:{rel_ws}"
        except ValueError:
            return None

    def _enrich_shorts_session(sess: dict[str, Any]) -> dict[str, Any]:
        out = copy.deepcopy(sess)
        out["source_video_url"] = _ws_file_url(out.get("source_rel") or out.get("source_path"))
        for clip in out.get("clips") or []:
            sv = str(clip.get("spec_version") or 1)
            clip["framing_preview_url"] = _ws_file_url(clip.get("framing_preview_rel"), cache_tag=sv)
            latest_id = clip.get("latest_ready_revision_id")
            clip["latest_mp4_url"] = None
            clip["latest_srt_url"] = None
            clip["latest_vtt_url"] = None
            clip["latest_safezone_url"] = None
            clip["latest_review_html_url"] = None
            clip["latest_edit_project_rel"] = None
            for rev in clip.get("revisions") or []:
                rid = str(rev.get("revision_id") or "r1")
                rev["mp4_url"] = _ws_file_url(rev.get("mp4_rel"), cache_tag=rid)
                rev["srt_url"] = _ws_file_url(rev.get("srt_rel"), cache_tag=rid)
                rev["vtt_url"] = _ws_vtt_url(rev.get("srt_rel"))
                rev["safezone_url"] = _ws_file_url(rev.get("safezone_rel"), cache_tag=rid)
                rev["review_html_url"] = _ws_file_url(rev.get("review_html_rel"), cache_tag=rid)
                exp_urls: dict[str, str | None] = {}
                for fmt_k, exp_rel in (rev.get("exports") or {}).items():
                    exp_urls[fmt_k] = _ws_file_url(exp_rel)
                rev["exports_urls"] = exp_urls
                if latest_id and rev.get("revision_id") == latest_id:
                    clip["latest_mp4_url"] = rev["mp4_url"]
                    clip["latest_srt_url"] = rev["srt_url"]
                    clip["latest_vtt_url"] = rev["vtt_url"]
                    clip["latest_safezone_url"] = rev["safezone_url"]
                    clip["latest_review_html_url"] = rev["review_html_url"]
                    clip["latest_edit_project_rel"] = rev.get("edit_project_rel")
        return out

    class HubHandler(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def log_message(self, fmt: str, *args: Any) -> None:  # noqa: A003
            return

        def _send_bytes(self, raw: bytes, content_type: str, status: int = 200, extra_headers: dict[str, str] | None = None) -> None:
            self.send_response(status)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(raw)))
            self.send_header("Cache-Control", "no-cache")
            if extra_headers:
                for k, v in extra_headers.items():
                    self.send_header(k, v)
            self.end_headers()
            try:
                self.wfile.write(raw)
            except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
                pass

        def _send_json(self, obj: Any, status: int = 200) -> None:
            raw = json.dumps(obj, ensure_ascii=False).encode("utf-8")
            self._send_bytes(raw, "application/json; charset=utf-8", status=status)

        def _stream_file(self, fpath: Path, head_only: bool = False) -> None:
            try:
                st = fpath.stat()
            except OSError:
                self.send_error(HTTPStatus.NOT_FOUND)
                return

            total = st.st_size
            ctype = mimetypes.guess_type(fpath.name)[0] or "application/octet-stream"
            if ctype.startswith("text/") and "charset" not in ctype:
                ctype += "; charset=utf-8"

            range_hdr = self.headers.get("Range", "")
            start = 0
            end = max(0, total - 1)
            status = HTTPStatus.OK

            if range_hdr and total > 0:
                m = _RANGE_RE.match(range_hdr.strip())
                if m:
                    s_raw, e_raw = m.group(1), m.group(2)
                    if s_raw == "" and e_raw:
                        suffix_len = int(e_raw)
                        start = max(0, total - suffix_len)
                    else:
                        start = int(s_raw) if s_raw else 0
                        if e_raw:
                            end = min(total - 1, int(e_raw))
                    if start >= total or start > end:
                        self.send_response(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
                        self.send_header("Content-Range", f"bytes */{total}")
                        self.send_header("Content-Length", "0")
                        self.end_headers()
                        return
                    status = HTTPStatus.PARTIAL_CONTENT

            length = (end - start + 1) if total > 0 else 0
            self.send_response(status)
            self.send_header("Content-Type", ctype)
            self.send_header("Accept-Ranges", "bytes")
            self.send_header("Content-Length", str(length))
            if status == HTTPStatus.PARTIAL_CONTENT:
                self.send_header("Content-Range", f"bytes {start}-{end}/{total}")
            self.end_headers()

            if head_only or length <= 0:
                return

            chunk_size = 256 * 1024
            try:
                with fpath.open("rb") as f:
                    f.seek(start)
                    remaining = length
                    while remaining > 0:
                        buf = f.read(min(chunk_size, remaining))
                        if not buf:
                            break
                        self.wfile.write(buf)
                        remaining -= len(buf)
            except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
                pass

        def do_HEAD(self) -> None:  # noqa: N802
            parsed = urlparse(self.path)
            if parsed.path in ("/", "/index.html"):
                self._stream_file(STATIC_DIR / "index.html", head_only=True)
                return
            mounted = _resolve_mounted_file(parsed.path, repo_base=workspace_base)
            if mounted:
                self._stream_file(mounted, head_only=True)
                return
            self.send_error(HTTPStatus.NOT_FOUND)

        def do_GET(self) -> None:  # noqa: N802
            parsed = urlparse(self.path)
            path = parsed.path
            qs = parse_qs(parsed.query)

            if path in ("/", "/index.html"):
                self._stream_file(STATIC_DIR / "index.html")
                return

            if path == "/favicon.ico":
                self._send_bytes(_FAVICON_SVG, "image/svg+xml", status=200)
                return

            if path.startswith(("/static/", "/files/repo/", "/files/vs/")):
                mounted = _resolve_mounted_file(path, repo_base=workspace_base)
                if mounted:
                    self._stream_file(mounted)
                else:
                    self.send_error(HTTPStatus.NOT_FOUND)
                return

            if path == "/api/health":
                self._send_json({"status": "ok", "ports": probe_ports()})
                return

            if path == "/api/bootstrap":
                force = qs.get("force", ["0"])[0] == "1"
                payload = build_bootstrap_payload(force_doctor=force)
                payload["preprod"] = {
                    "sessions": preprod.list_sessions(),
                    "pilot_templates": get_pilot_templates(),
                }
                payload["pro_edit"] = scan_pro_edit(work_root=preprod.work_root)
                payload["summary"]["pro_edit_count"] = len(payload["pro_edit"]["projects"])
                shorts_sessions = shorts_mgr.list_sessions()
                payload["shorts"] = {"sessions": shorts_sessions}
                payload["summary"]["shorts_sessions_count"] = len(shorts_sessions)
                pilot_dir = preprod.work_root / "shorts-pilot"
                if pilot_dir.is_dir():
                    src_list = payload.get("edit_studio", {}).get("source_videos")
                    if isinstance(src_list, list):
                        existing_paths = {str(x.get("path")) for x in src_list}
                        for mp4_p in sorted(pilot_dir.glob("*.mp4")):
                            rel_p = shorts_mgr._rel_or_abs(mp4_p)
                            if rel_p not in existing_paths:
                                src_list.insert(0, {
                                    "path": rel_p,
                                    "label": f"[Bài giảng Pilot] {mp4_p.name}",
                                    "url": _ws_file_url(rel_p),
                                })
                payload["jobs"] = jobs.list_jobs()
                self._send_json(payload)
                return

            if path == "/api/doctor":
                self._send_json(scan_doctor(force=True))
                return

            if path == "/api/project":
                slug = (qs.get("slug") or [""])[0].strip()
                detail = get_project_detail(slug)
                if not detail:
                    self._send_json({"error": f"Không tìm thấy project '{slug}'"}, status=404)
                else:
                    self._send_json(detail)
                return

            if path == "/api/edit-project":
                proj_id = (qs.get("id") or [""])[0].strip()
                detail = get_pro_edit_detail(proj_id, work_root=preprod.work_root)
                if not detail:
                    self._send_json({"ok": False, "error": f"Không tìm thấy dự án hậu kỳ '{proj_id}'"}, status=404)
                else:
                    self._send_json({"ok": True, "detail": detail})
                return

            if path == "/api/preprod/list":
                self._send_json({
                    "ok": True,
                    "sessions": preprod.list_sessions(),
                    "pilot_templates": get_pilot_templates(),
                })
                return

            if path == "/api/preprod/session":
                slug = (qs.get("slug") or [""])[0].strip()
                if not slug:
                    self._send_json({"ok": False, "error": "Thiếu tham số slug"}, status=400)
                    return
                try:
                    sess = preprod.get_session(slug)
                    self._send_json({"ok": True, "session": sess})
                except FileNotFoundError as exc:
                    self._send_json({"ok": False, "error": str(exc)}, status=404)
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/shorts/list":
                self._send_json({"ok": True, "sessions": shorts_mgr.list_sessions()})
                return

            if path == "/api/shorts/session":
                slug = (qs.get("slug") or [""])[0].strip()
                if not slug:
                    self._send_json({"ok": False, "error": "Thiếu tham số slug"}, status=400)
                    return
                try:
                    sess = shorts_mgr.get_session(slug)
                    self._send_json({
                        "ok": True,
                        "session": _enrich_shorts_session(sess),
                        "sessions": shorts_mgr.list_sessions(),
                    })
                except FileNotFoundError as exc:
                    self._send_json({"ok": False, "error": str(exc)}, status=404)
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/shorts/export-transcript":
                slug = (qs.get("slug") or [""])[0].strip()
                topic_hint = (qs.get("topic") or [""])[0].strip()
                try:
                    txt = shorts_mgr.export_transcript_for_external_ai(slug, topic_hint=topic_hint)
                    self._send_json({"ok": True, "text": txt})
                except FileNotFoundError as exc:
                    self._send_json({"ok": False, "error": str(exc)}, status=404)
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/preprod/voice-check":
                engine = (qs.get("engine") or ["voxcpm2"])[0].strip()
                voice_id = (qs.get("voice_id") or ["empire-nam"])[0].strip()
                self._send_json(
                    check_local_voice_readiness(
                        engine=engine,
                        voice_id=voice_id,
                        vs_root=preprod.vs_root,
                        vs_python=preprod.vs_python,
                        file_url=file_url,
                    )
                )
                return

            if path == "/api/vtt":
                token = (qs.get("src") or [""])[0]
                srt_p = resolve_src_token(token)
                if (not srt_p or not srt_p.is_file()) and token.startswith("repo:"):
                    cand = (workspace_base / token[5:].lstrip("/\\")).resolve()
                    try:
                        cand.relative_to(workspace_base)
                        if cand.is_file():
                            srt_p = cand
                    except ValueError:
                        pass
                if not srt_p or not srt_p.is_file():
                    self.send_error(HTTPStatus.NOT_FOUND)
                    return
                vtt = srt_to_vtt(srt_p.read_text(encoding="utf-8", errors="replace"))
                self._send_bytes(vtt.encode("utf-8"), "text/vtt; charset=utf-8")
                return

            if path == "/api/jobs":
                jid = (qs.get("id") or [""])[0].strip()
                if jid:
                    rec = jobs.get_job(jid)
                    if not rec:
                        self._send_json({"error": "Không tìm thấy job"}, status=404)
                    else:
                        self._send_json(rec)
                else:
                    self._send_json({"jobs": jobs.list_jobs(), "ports": probe_ports()})
                return

            self.send_error(HTTPStatus.NOT_FOUND)

        def do_POST(self) -> None:  # noqa: N802
            parsed = urlparse(self.path)
            path = parsed.path
            length = int(self.headers.get("Content-Length", "0") or 0)

            if path == "/api/upload":
                raw_name = unquote(self.headers.get("X-Filename") or "upload.bin")
                safe_name = _SAFE_FILENAME_RE.sub("_", Path(raw_name).name).strip("._") or "upload.bin"
                dest_dir = preprod.work_root / "hub-uploads"
                dest_dir.mkdir(parents=True, exist_ok=True)
                stamp = time.strftime("%Y%m%d-%H%M%S")
                dest = dest_dir / f"{stamp}-{safe_name}"
                remaining = length
                with dest.open("wb") as out_f:
                    while remaining > 0:
                        chunk = self.rfile.read(min(512 * 1024, remaining))
                        if not chunk:
                            break
                        out_f.write(chunk)
                        remaining -= len(chunk)
                try:
                    rel = dest.resolve().relative_to(workspace_base).as_posix()
                    url_out = file_url(dest) or ("/files/repo/" + rel)
                except ValueError:
                    rel = str(dest)
                    url_out = file_url(dest)
                self._send_json({
                    "ok": True,
                    "name": dest.name,
                    "path": rel,
                    "abs_path": str(dest),
                    "url": url_out,
                })
                return

            body_raw = self.rfile.read(length).decode("utf-8", errors="replace") if length > 0 else "{}"
            try:
                body = json.loads(body_raw) if body_raw.strip() else {}
            except json.JSONDecodeError:
                self._send_json({"ok": False, "error": "JSON không hợp lệ"}, status=400)
                return

            # ----------------- PREPRODUCTION ENDPOINTS -----------------
            if path == "/api/preprod/create":
                try:
                    sess = preprod.create_session(body)
                    self._send_json({"ok": True, "session": sess, "sessions": preprod.list_sessions()})
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/preprod/save":
                slug = str(body.get("slug") or "").strip()
                if not slug:
                    self._send_json({"ok": False, "error": "Thiếu slug"}, status=400)
                    return
                try:
                    sess = preprod.save_draft(slug, body)
                    self._send_json({"ok": True, "session": sess, "sessions": preprod.list_sessions()})
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/preprod/import":
                slug = str(body.get("slug") or "").strip()
                raw_json = str(body.get("raw_json") or "")
                try:
                    sess = preprod.import_json_scenes(slug, raw_json)
                    self._send_json({"ok": True, "session": sess})
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/preprod/scene-status":
                slug = str(body.get("slug") or "").strip()
                scene_id = str(body.get("scene_id") or "").strip()
                status_val = str(body.get("status") or "pending").strip()
                try:
                    sess = preprod.set_scene_review_status(
                        slug,
                        scene_id,
                        status_val,
                        clear_transition_flag=bool(body.get("clear_transition_flag", True)),
                    )
                    self._send_json({"ok": True, "session": sess})
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/preprod/view":
                slug = str(body.get("slug") or "").strip()
                rev_id = str(body.get("revision_id") or "").strip()
                try:
                    sess = preprod.mark_revision_viewed(slug, rev_id)
                    self._send_json({"ok": True, "session": sess})
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/preprod/notes":
                slug = str(body.get("slug") or "").strip()
                op = str(body.get("op") or "add").strip()
                try:
                    if op == "add":
                        sess = preprod.add_note(
                            slug,
                            revision_id=str(body.get("revision_id") or ""),
                            text=str(body.get("text") or ""),
                            global_time_sec=float(body["global_time_sec"]) if body.get("global_time_sec") is not None else None,
                            scene_id=str(body["scene_id"]).strip() if body.get("scene_id") else None,
                            scene_offset_sec=float(body["scene_offset_sec"]) if body.get("scene_offset_sec") is not None else None,
                            mark_scene_needs_work=bool(body.get("mark_scene_needs_work", False)),
                        )
                    elif op == "update":
                        sess = preprod.update_note(
                            slug,
                            str(body.get("note_id") or ""),
                            status=str(body["status"]) if body.get("status") else None,
                            text=str(body["text"]) if body.get("text") is not None else None,
                        )
                    elif op == "delete":
                        sess = preprod.delete_note(slug, str(body.get("note_id") or ""))
                    else:
                        raise ValueError(f"Thao tác ghi chú không hợp lệ: {op}")
                    self._send_json({"ok": True, "session": sess, "sessions": preprod.list_sessions()})
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/preprod/dissect-ref":
                slug = str(body.get("slug") or "").strip()
                ref_id = str(body.get("ref_id") or "ref-sample").strip()
                video_path = str(body.get("video_path") or "").strip()
                try:
                    sess = preprod.attach_dissect_to_reference(slug, ref_id, video_path)
                    self._send_json({"ok": True, "session": sess})
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/preprod/render":
                slug = str(body.get("slug") or "").strip()
                if not slug:
                    self._send_json({"ok": False, "error": "Thiếu slug"}, status=400)
                    return
                try:
                    rev_id, _ = preprod.allocate_revision(slug)
                    if body.get("sync"):
                        sess = preprod.execute_allocated_revision(slug, rev_id, log=lambda _m: None)
                        self._send_json({"ok": True, "revision_id": rev_id, "session": sess})
                        return

                    def _animatic_worker(log_fn: Any, _rec: Any) -> dict[str, Any]:
                        sess_done = preprod.execute_allocated_revision(slug, rev_id, log=log_fn)
                        rev_done = next((r for r in sess_done.get("revisions") or [] if r["revision_id"] == rev_id), {})
                        art_paths = []
                        for k in ("mp4_rel", "srt_rel", "sheet_rel"):
                            if rev_done.get(k):
                                p_cand = preprod._resolve_workspace_file(rev_done[k], slug)
                                if p_cand and p_cand.is_file():
                                    art_paths.append(str(p_cand))
                        return {"slug": slug, "revision_id": rev_id, "_artifact_paths": art_paths}

                    rec = jobs.start_callable_job(
                        pillar="preprod",
                        action="preprod_render",
                        title=f"Dựng bản nháp Animatic {rev_id} ({slug})",
                        command_display=f"[local-animatic] slug={slug} revision={rev_id} (offline 0đ)",
                        worker_fn=_animatic_worker,
                    )
                    self._send_json({
                        "ok": True,
                        "revision_id": rev_id,
                        "job": rec.to_dict(),
                        "session": preprod.get_session(slug),
                    })
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/preprod/voice-local":
                slug = str(body.get("slug") or "").strip()
                voice_id = str(body.get("voice_id") or "empire-nam").strip()
                engine = str(body.get("engine") or "voxcpm2").strip()
                readiness = check_local_voice_readiness(
                    engine=engine,
                    voice_id=voice_id,
                    vs_root=preprod.vs_root,
                    vs_python=preprod.vs_python,
                    file_url=file_url,
                )
                if not readiness.get("ready"):
                    self._send_json({"ok": False, "error": readiness["message"], "voice_readiness": readiness}, status=400)
                    return
                try:
                    temp_proj, scratch_dir, _ = preprod.prepare_scratch_voice_job(slug, voice_id, engine)

                    def _scratch_voice_worker(log_fn: Any, rec_job: Any) -> dict[str, Any]:
                        env = _voice_studio_env()
                        env["HF_HUB_OFFLINE"] = "1"
                        env["TRANSFORMERS_OFFLINE"] = "1"
                        argv = [
                            str(preprod.vs_python),
                            "-m", "voice_studio", "project",
                            str(temp_proj),
                            "--voice", voice_id,
                            "--engine", engine,
                            "--candidates", "1",
                            "--out-dir", str(scratch_dir),
                        ]
                        proc = subprocess.Popen(
                            argv,
                            cwd=str(REPO_ROOT),
                            env=env,
                            stdout=subprocess.PIPE,
                            stderr=subprocess.STDOUT,
                            text=True,
                            encoding="utf-8",
                            errors="replace",
                        )
                        rec_job._proc = proc
                        assert proc.stdout is not None
                        for raw_ln in proc.stdout:
                            log_fn(raw_ln.rstrip("\r\n"))
                        rc = proc.wait()
                        if rc != 0:
                            raise RuntimeError(f"Voice Studio trả mã lỗi {rc}")
                        preprod.bind_scratch_voice_outputs(slug, scratch_dir, voice_id, engine)
                        wav_master = scratch_dir / "voice_48k.wav"
                        return {
                            "slug": slug,
                            "voice_id": voice_id,
                            "_artifact_paths": [str(wav_master)] if wav_master.is_file() else [],
                        }

                    rec = jobs.start_callable_job(
                        pillar="voice",
                        action="preprod_scratch_voice",
                        title=f"Lời đọc tạm Local ({voice_id} · {engine}) cho {slug}",
                        command_display=f"{preprod.vs_python} -m voice_studio project [offline] --voice {voice_id} --engine {engine}",
                        worker_fn=_scratch_voice_worker,
                    )
                    self._send_json({"ok": True, "job": rec.to_dict(), "voice_readiness": readiness})
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc), "voice_readiness": readiness}, status=400)
                return

            if path == "/api/preprod/approve":
                slug = str(body.get("slug") or "").strip()
                rev_id = str(body.get("revision_id") or "").strip()
                try:
                    sess = preprod.approve_revision(
                        slug,
                        rev_id,
                        approve_all_scenes=bool(body.get("approve_all_scenes", True)),
                    )
                    self._send_json({"ok": True, "session": sess, "sessions": preprod.list_sessions()})
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/preprod/handoff":
                slug = str(body.get("slug") or "").strip()
                rev_id = str(body["revision_id"]).strip() if body.get("revision_id") else None
                apply_src = bool(body.get("apply_to_source", False))
                try:
                    bundle = preprod.export_handoff_package(slug, revision_id=rev_id, apply_to_source=apply_src)
                    self._send_json(bundle)
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/project/save":
                slug = str(body.get("slug") or "").strip()
                dry_run = bool(body.get("dry_run", False))
                updates = body.get("updates") or {}
                if not slug:
                    self._send_json({"ok": False, "error": "Thiếu slug project"}, status=400)
                    return
                proj_root = (REPO_ROOT / "projects").resolve()
                pdir = (proj_root / slug).resolve()
                try:
                    pdir.relative_to(proj_root)
                except ValueError:
                    self._send_json({"ok": False, "error": "Slug không hợp lệ"}, status=400)
                    return
                pjson = pdir / "project.json"
                if not pjson.is_file():
                    self._send_json({"ok": False, "error": f"Không tìm thấy {slug}/project.json"}, status=404)
                    return
                try:
                    from vidgen.spec import parse_project

                    old_text = pjson.read_text(encoding="utf-8")
                    orig = json.loads(old_text)
                    merged = copy.deepcopy(orig)
                    summary: list[str] = []

                    for k in ("title", "template", "renderer", "aspect"):
                        if k in updates and updates[k] is not None and str(updates[k]).strip():
                            val = str(updates[k]).strip()
                            if merged.get(k) != val:
                                summary.append(f"Đổi {k}: {merged.get(k, '(mặc định)')} -> {val}")
                                merged[k] = val

                    if "sfx" in updates and updates["sfx"] is not None:
                        sfx_v = updates["sfx"]
                        if merged.get("sfx") != sfx_v:
                            summary.append(f"Đổi chế độ SFX: {merged.get('sfx', 'studio')} -> {sfx_v}")
                            merged["sfx"] = sfx_v

                    if isinstance(updates.get("voice"), dict):
                        cur_v = merged.get("voice")
                        base_v = dict(cur_v) if isinstance(cur_v, dict) else {}
                        for vk, vv in updates["voice"].items():
                            if vv is None or vv == "":
                                base_v.pop(vk, None)
                            else:
                                base_v[vk] = vv
                        if base_v != cur_v:
                            summary.append(f"Cập nhật giọng đọc: {base_v.get('provider', 'auto')}:{base_v.get('name', 'auto')}")
                            merged["voice"] = base_v

                    if isinstance(updates.get("music"), dict):
                        cur_m = merged.get("music")
                        base_m = dict(cur_m) if isinstance(cur_m, dict) else {}
                        for mk, mv in updates["music"].items():
                            if mv is None or mv == "":
                                base_m.pop(mk, None)
                            else:
                                base_m[mk] = mv
                        if base_m != cur_m:
                            summary.append(f"Cập nhật nhạc nền: {base_m.get('file', 'auto')}")
                            merged["music"] = base_m

                    if isinstance(updates.get("scenes"), list):
                        orig_scenes = merged.get("scenes") or []
                        by_id = {str(s.get("id") or f"s{i+1}"): s for i, s in enumerate(orig_scenes)}
                        new_scenes = []
                        changed_sc = 0
                        for idx, sc_in in enumerate(updates["scenes"]):
                            if not isinstance(sc_in, dict):
                                continue
                            sid = str(sc_in.get("id") or f"s{idx+1}").strip()
                            base_sc = copy.deepcopy(by_id.get(sid) or (orig_scenes[idx] if idx < len(orig_scenes) else {"id": sid, "kind": "explain", "narration": ""}))
                            before_sc = copy.deepcopy(base_sc)
                            base_sc["id"] = sid
                            if sc_in.get("kind"):
                                base_sc["kind"] = str(sc_in["kind"]).strip()
                            if "title" in sc_in:
                                if str(sc_in["title"]).strip():
                                    base_sc["title"] = str(sc_in["title"]).strip()
                                else:
                                    base_sc.pop("title", None)
                            if "narration" in sc_in and str(sc_in["narration"]).strip():
                                base_sc["narration"] = str(sc_in["narration"]).strip()
                            if "emphasis" in sc_in and isinstance(sc_in["emphasis"], list):
                                base_sc["emphasis"] = [str(x).strip() for x in sc_in["emphasis"] if str(x).strip()]
                            if base_sc != before_sc:
                                changed_sc += 1
                            new_scenes.append(base_sc)
                        if new_scenes:
                            merged["scenes"] = new_scenes
                            if changed_sc or len(new_scenes) != len(orig_scenes):
                                summary.append(f"Cập nhật {changed_sc} cảnh (tổng {len(new_scenes)} cảnh)")

                    # Validate strictly with vidgen's spec parser before writing
                    parse_project(merged, pdir)
                    new_text = json.dumps(merged, ensure_ascii=False, indent=2) + "\n"
                    diff_text = "".join(
                        difflib.unified_diff(
                            old_text.splitlines(keepends=True),
                            new_text.splitlines(keepends=True),
                            fromfile=f"projects/{slug}/project.json (hiện tại)",
                            tofile=f"projects/{slug}/project.json (mới)",
                            n=2,
                        )
                    )
                    if not summary and not diff_text:
                        summary.append("Không có thay đổi nào so với project.json hiện tại.")

                    if dry_run:
                        self._send_json({
                            "ok": True,
                            "dry_run": True,
                            "summary": summary,
                            "unified_diff": diff_text,
                        })
                        return

                    bak_path = pdir / "project.json.bak"
                    if old_text != new_text:
                        shutil.copy2(pjson, bak_path)
                        pjson.write_text(new_text, encoding="utf-8")

                    self._send_json({
                        "ok": True,
                        "saved": True,
                        "backup_path": f"projects/{slug}/project.json.bak",
                        "summary": summary,
                        "unified_diff": diff_text,
                        "detail": get_project_detail(slug),
                    })
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/project/restore":
                slug = str(body.get("slug") or "").strip()
                proj_root = (REPO_ROOT / "projects").resolve()
                pdir = (proj_root / slug).resolve()
                try:
                    pdir.relative_to(proj_root)
                except ValueError:
                    self._send_json({"ok": False, "error": "Slug không hợp lệ"}, status=400)
                    return
                pjson = pdir / "project.json"
                bak_path = pdir / "project.json.bak"
                if not bak_path.is_file():
                    self._send_json({"ok": False, "error": "Chưa có bản sao dự phòng project.json.bak"}, status=404)
                    return
                try:
                    from vidgen.spec import parse_project

                    bak_data = json.loads(bak_path.read_text(encoding="utf-8"))
                    parse_project(bak_data, pdir)
                    shutil.copy2(bak_path, pjson)
                    self._send_json({"ok": True, "detail": get_project_detail(slug)})
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/vidgen/snap":
                slug = str(body.get("slug") or "").strip()
                scene_id = str(body.get("scene_id") or "").strip()
                t_sec = float(body.get("t") if body.get("t") not in (None, "") else 1.2)
                if not slug:
                    self._send_json({"ok": False, "error": "Thiếu slug project"}, status=400)
                    return
                pjson = (REPO_ROOT / "projects" / slug / "project.json").resolve()
                if not pjson.is_file():
                    self._send_json({"ok": False, "error": f"Không tìm thấy project {slug}"}, status=404)
                    return

                def _snap_worker(log_fn: Any, rec_job: Any) -> dict[str, Any]:
                    work_dir = REPO_ROOT / "work" / slug
                    det = get_project_detail(slug) or {}
                    comp_list = det.get("composed_scenes") or []
                    hit = next((c for c in comp_list if not scene_id or c["id"] == scene_id), None)
                    if not hit:
                        log_fn(f"Chưa có HTML cảnh đã compose cho {slug} — đang chạy vidgen compose trước...")
                        p_comp = subprocess.Popen(
                            [str(REPO_PYTHON), "-m", "vidgen", "compose", f"projects/{slug}/project.json"],
                            cwd=str(REPO_ROOT),
                            env=_repo_env(),
                            stdout=subprocess.PIPE,
                            stderr=subprocess.STDOUT,
                            text=True,
                            encoding="utf-8",
                            errors="replace",
                        )
                        rec_job._proc = p_comp
                        assert p_comp.stdout is not None
                        for ln in p_comp.stdout:
                            log_fn(ln.rstrip("\r\n"))
                        if p_comp.wait() != 0:
                            raise RuntimeError("Compose HTML thất bại")
                        det = get_project_detail(slug) or {}
                        comp_list = det.get("composed_scenes") or []
                        hit = next((c for c in comp_list if not scene_id or c["id"] == scene_id), comp_list[0] if comp_list else None)
                    if not hit:
                        raise RuntimeError("Không tìm thấy file HTML của cảnh để chụp (project có thể dùng renderer=remotion)")

                    snaps_dir = work_dir / "snaps"
                    snaps_dir.mkdir(parents=True, exist_ok=True)
                    out_png = snaps_dir / f"{hit['id']}-t{t_sec:.1f}s.png"
                    log_fn(f"Đang chụp khung 1080×1920 cảnh '{hit['id']}' tại t={t_sec:.1f}s...")
                    p_snap = subprocess.Popen(
                        [str(REPO_PYTHON), "-m", "vidgen", "snap", hit["html_path"], "--t", str(t_sec), "--out", str(out_png)],
                        cwd=str(REPO_ROOT),
                        env=_repo_env(),
                        stdout=subprocess.PIPE,
                        stderr=subprocess.STDOUT,
                        text=True,
                        encoding="utf-8",
                        errors="replace",
                    )
                    rec_job._proc = p_snap
                    assert p_snap.stdout is not None
                    for ln in p_snap.stdout:
                        log_fn(ln.rstrip("\r\n"))
                    if p_snap.wait() != 0:
                        raise RuntimeError("vidgen snap thất bại")
                    return {"slug": slug, "scene_id": hit["id"], "snap_url": file_url(out_png), "_artifact_paths": [str(out_png)]}

                rec = jobs.start_callable_job(
                    pillar="vidgen",
                    action="vidgen_snap",
                    title=f"Chụp khung cảnh '{scene_id or 'đầu'}' @ {t_sec:.1f}s ({slug})",
                    command_display=f"{REPO_PYTHON} -m vidgen snap [scene={scene_id or 'auto'}] --t {t_sec:.1f}",
                    worker_fn=_snap_worker,
                )
                self._send_json({"ok": True, "job": rec.to_dict()})
                return

            if path == "/api/edit-project/create":
                raw_video = str(body.get("video") or "").strip()
                title = str(body.get("title") or "").strip()
                arch_id = str(body.get("archetype") or "claude-hud-tech").strip()
                seed_cues = bool(body.get("seed_cues", True))
                hook_behind = str(body.get("hook_behind_text") or "").strip()
                if not raw_video:
                    self._send_json({"ok": False, "error": "Hãy chọn file video nguồn (.mp4 / .mov) để tạo dự án Pro Edit"}, status=400)
                    return
                src_p = Path(raw_video)
                if not src_p.is_absolute():
                    cand_ws = (workspace_base / raw_video).resolve()
                    src_p = cand_ws if cand_ws.is_file() else (REPO_ROOT / raw_video).resolve()
                if not src_p.is_file():
                    self._send_json({"ok": False, "error": f"Không tìm thấy file video nguồn: {raw_video}"}, status=404)
                    return
                try:
                    from edit_studio import timeline
                    from edit_studio.catalog import AssetCatalog

                    arch = next((a for a in PRO_EDIT_ARCHETYPES if a["id"] == arch_id), PRO_EDIT_ARCHETYPES[0])
                    cat = AssetCatalog(REPO_ROOT)
                    srt_cand = src_p.with_suffix(".srt")
                    proj = timeline.build_edit_project(
                        src_p,
                        profile=arch["profile"],
                        aspect="9:16",
                        reframe=arch["reframe"],
                        cut_silence=True,
                        srt_path=srt_cand if srt_cand.is_file() else None,
                        auto_sfx=True,
                        catalog=cat,
                    )
                    if title:
                        proj.title = title
                    if arch.get("lut"):
                        proj.lut = arch["lut"]
                    if arch.get("caption_style"):
                        proj.caption_style = arch["caption_style"]
                    if hook_behind:
                        proj.hook_behind_text = hook_behind

                    dur = max(1.0, proj.edited_duration)
                    if seed_cues and dur >= 2.5:
                        if arch_id == "claude-hud-tech":
                            proj.progress_bar = True
                            proj.vfx_cues = [
                                timeline.VfxCue(index=0, effect="hud_track", time=round(min(0.6, dur * 0.12), 2), duration=round(min(2.4, dur * 0.32), 2), title="TARGET SPEC", subtitle="AI TRACKED", accent="cyan", intensity=1.0),
                            ]
                            if dur >= 5.5:
                                proj.vfx_cues.append(timeline.VfxCue(index=1, effect="counter_card", time=round(dur * 0.52, 2), duration=round(min(2.8, dur * 0.35), 2), title="CHỈ SỐ TĂNG TRƯỞNG", subtitle="20,000,000 Đ", accent="emerald", intensity=1.0))
                            if dur >= 4.0:
                                proj.vfx_cues.append(timeline.VfxCue(index=2, effect="rgb_glitch", time=round(dur * 0.46, 2), duration=0.38, accent="cyan", intensity=1.1))
                        elif arch_id == "katana-velocity":
                            if len(proj.segments) >= 2:
                                proj.segments[min(1, len(proj.segments) - 1)].speed_ramp = "fast_in_slow"
                            proj.vfx_cues = [
                                timeline.VfxCue(index=0, effect="hud_track", time=0.25, duration=round(min(1.6, dur * 0.28), 2), title="VELOCITY", subtitle="2.4X -> 0.55X", accent="cyan", intensity=1.0),
                                timeline.VfxCue(index=1, effect="impact_shake", time=round(min(dur - 0.5, dur * 0.45), 2), duration=0.42, accent="amber", intensity=1.2),
                            ]
                            if dur >= 5.0:
                                proj.vfx_cues.append(timeline.VfxCue(index=2, effect="freeze_cutout", time=round(dur * 0.68, 2), duration=1.0, title="APEX DROP", subtitle="KATANA VFX", accent="amber", intensity=1.0))
                        elif arch_id == "scrapbook-paparazzi":
                            proj.reframe = "scrapbook"
                            proj.vfx_cues = [
                                timeline.VfxCue(index=0, effect="freeze_cutout", time=round(min(1.1, dur * 0.22), 2), duration=1.0, title="ARCHIVE CUT", subtitle="ZINE EDITION", accent="cyan", intensity=1.0),
                            ]
                            if dur >= 4.5:
                                proj.vfx_cues.append(timeline.VfxCue(index=1, effect="impact_shake", time=round(dur * 0.58, 2), duration=0.42, accent="amber", intensity=1.15))
                        elif arch_id == "hook-behind-story":
                            if not proj.hook_behind_text:
                                proj.hook_behind_text = "ĐIỂM MẤU CHỐT"
                            if dur >= 5.5:
                                proj.callouts = [
                                    timeline.CalloutOverlay(index=0, timeline_start=round(max(2.65, dur * 0.45), 2), duration=2.4, title="BÀI HỌC THỰC CHIẾN", subtitle="Tái cấu trúc câu chuyện", style="glass-gold", position="top-center"),
                                ]

                    slug_raw = re.sub(r"[^a-z0-9]+", "-", (title or src_p.stem).lower()).strip("-")[:40] or "pro-edit"
                    folder_name = f"edit-studio-{slug_raw}"
                    out_folder = (preprod.work_root / folder_name).resolve()
                    if (out_folder / "edit-project.json").is_file():
                        folder_name = f"edit-studio-{slug_raw}-{int(time.time()) % 10000}"
                        out_folder = (preprod.work_root / folder_name).resolve()
                    out_folder.mkdir(parents=True, exist_ok=True)
                    pjson = out_folder / "edit-project.json"
                    pjson.write_text(json.dumps(proj.to_dict(), ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

                    detail = get_pro_edit_detail(folder_name, work_root=preprod.work_root)
                    pro_scan = scan_pro_edit(work_root=preprod.work_root)
                    self._send_json({"ok": True, "id": folder_name, "detail": detail, "projects": pro_scan["projects"]})
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/edit-project/save":
                proj_id = str(body.get("id") or "").strip().strip("/\\")
                dry_run = bool(body.get("dry_run", False))
                incoming = body.get("project") or {}
                if not proj_id or ".." in proj_id or "/" in proj_id or "\\" in proj_id:
                    self._send_json({"ok": False, "error": "Mã dự án Pro Edit không hợp lệ"}, status=400)
                    return
                folder = (preprod.work_root / proj_id).resolve()
                try:
                    folder.relative_to(preprod.work_root.resolve())
                except ValueError:
                    self._send_json({"ok": False, "error": "Đường dẫn ngoài vùng cho phép"}, status=400)
                    return
                pjson = folder / "edit-project.json"
                if not pjson.is_file():
                    self._send_json({"ok": False, "error": f"Không tìm thấy {proj_id}/edit-project.json"}, status=404)
                    return
                try:
                    from edit_studio import timeline

                    old_text = pjson.read_text(encoding="utf-8")
                    orig = json.loads(old_text)
                    merged = copy.deepcopy(orig)
                    for k, v in incoming.items():
                        if k in ("edited_duration", "saved_pct"):
                            continue
                        merged[k] = v

                    validated = timeline.EditProject.from_dict(merged)
                    warnings = compute_pro_edit_warnings(validated)
                    out_dict = validated.to_dict()
                    if merged.get("source_srt"):
                        out_dict["source_srt"] = merged["source_srt"]
                    if "auto_focus" in merged:
                        out_dict["auto_focus"] = bool(merged["auto_focus"])

                    new_text = json.dumps(out_dict, ensure_ascii=False, indent=2) + "\n"
                    diff_text = "".join(
                        difflib.unified_diff(
                            old_text.splitlines(keepends=True),
                            new_text.splitlines(keepends=True),
                            fromfile=f"work/{proj_id}/edit-project.json (hiện tại)",
                            tofile=f"work/{proj_id}/edit-project.json (mới)",
                            n=2,
                        )
                    )
                    summary = [
                        f"Đoạn cắt (segments): {len(orig.get('segments') or [])} -> {len(validated.segments)} ({validated.edited_duration:.2f}s)",
                        f"Claude Heavy-VFX: {len(orig.get('vfx_cues') or [])} -> {len(validated.vfx_cues)} khối | Callouts: {len(validated.callouts)} | B-Roll: {len(validated.brolls)}",
                    ]
                    if not diff_text:
                        summary = ["Không có thay đổi so với edit-project.json hiện tại."]

                    if dry_run:
                        self._send_json({
                            "ok": True,
                            "dry_run": True,
                            "summary": summary,
                            "warnings": warnings,
                            "unified_diff": diff_text,
                        })
                        return

                    bak_path = folder / "edit-project.json.bak"
                    if old_text != new_text:
                        shutil.copy2(pjson, bak_path)
                        pjson.write_text(new_text, encoding="utf-8")

                    detail = get_pro_edit_detail(proj_id, work_root=preprod.work_root)
                    pro_scan = scan_pro_edit(work_root=preprod.work_root)
                    self._send_json({
                        "ok": True,
                        "saved": True,
                        "backup_path": f"work/{proj_id}/edit-project.json.bak",
                        "summary": summary,
                        "warnings": warnings,
                        "unified_diff": diff_text,
                        "detail": detail,
                        "projects": pro_scan["projects"],
                    })
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/edit-project/restore":
                proj_id = str(body.get("id") or "").strip().strip("/\\")
                if not proj_id or ".." in proj_id or "/" in proj_id or "\\" in proj_id:
                    self._send_json({"ok": False, "error": "Mã dự án không hợp lệ"}, status=400)
                    return
                folder = (preprod.work_root / proj_id).resolve()
                try:
                    folder.relative_to(preprod.work_root.resolve())
                except ValueError:
                    self._send_json({"ok": False, "error": "Đường dẫn không hợp lệ"}, status=400)
                    return
                pjson = folder / "edit-project.json"
                bak_path = folder / "edit-project.json.bak"
                if not bak_path.is_file():
                    self._send_json({"ok": False, "error": "Chưa có bản sao dự phòng edit-project.json.bak"}, status=404)
                    return
                try:
                    from edit_studio import timeline

                    bak_data = json.loads(bak_path.read_text(encoding="utf-8"))
                    timeline.EditProject.from_dict(bak_data)
                    shutil.copy2(bak_path, pjson)
                    detail = get_pro_edit_detail(proj_id, work_root=preprod.work_root)
                    pro_scan = scan_pro_edit(work_root=preprod.work_root)
                    self._send_json({"ok": True, "detail": detail, "projects": pro_scan["projects"]})
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/higgsfield/compile-prompt":
                subject = str(body.get("subject") or "").strip()
                if not subject:
                    self._send_json({"ok": False, "error": "Hãy nhập mô tả cảnh quay hoặc ý đồ hình ảnh"}, status=400)
                    return
                model = str(body.get("model") or "dop").strip()
                camera = str(body.get("camera") or "dolly_in").strip()
                optics = str(body.get("optics") or "35mm_anamorphic").strip()
                aperture = str(body.get("aperture") or "f/1.4").strip()
                soul = str(body.get("soul_preset") or "soul_cinema").strip()
                katana = str(body.get("katana_preset") or "").strip() or None
                has_kf = bool(body.get("has_keyframe", True))
                slot_time = float(body.get("slot_time") or 0.0)
                duration = float(body.get("duration") or 2.4)
                keyframe_path = str(body.get("keyframe_path") or "media/shot-keyframe.jpg").strip()
                try:
                    from vidgen import env as vg_env
                    from vidgen import providers

                    compiled = providers.compile_cinema_prompt(
                        subject,
                        camera=camera,
                        optics=optics,
                        aperture=aperture,
                        style_preset=soul,
                        katana_preset=katana,
                        kind="video",
                        has_keyframe=has_kf,
                    )
                    model_ep = providers.HIGGSFIELD_VIDEO_MODELS.get(model, model)
                    kat_line = f"\n- Katana Preset: `{katana}`" if katana else ""
                    claude_mcp = (
                        f"Hãy đóng vai Đạo diễn Hậu kỳ Claude Code + Higgsfield:\n"
                        f"1. Kiểm tra chi phí 0đ trước (không tự ý gọi API trả phí khi chưa được tôi xác nhận).\n"
                        f"2. Cảnh cần dựng tại mốc `{slot_time:.2f}s` (độ dài `{duration:.2f}s`):\n"
                        f"   - Model Higgsfield: `{model_ep}` | Camera duy nhất: `{camera}` | Ống kính: `{optics}` (`{aperture}`) | Màu Soul: `{soul}`{kat_line}\n"
                        f"   - Keyframe neo bố cục: `{keyframe_path}`\n"
                        f"   - Prompt chuẩn hoá Cinema Studio v4:\n"
                        f"     \"{compiled}\"\n"
                        f"3. Sau khi có clip MP4 (hoặc nếu dùng Katana local), gắn vào `brolls[]` của `edit-project.json` (chế độ `split_top` giữ mặt người nói 50% dưới hoặc `fullscreen` có `flash_in`), tuyệt đối không để AI vẽ chữ tiếng Việt lên video mà phủ chữ/VFX bằng `edit_studio`."
                    )
                    vidgen_snippet = {
                        "videos": {
                            "provider": "higgsfield",
                            "model": model,
                            "optics": optics,
                            "aperture": aperture,
                            "style_preset": soul,
                            "duration": int(round(max(3.0, min(10.0, duration)))),
                        },
                        "scene_image": {
                            "video_prompt": subject,
                            "keyframe": keyframe_path,
                            "camera": camera,
                            **({"katana": katana} if katana else {}),
                        },
                    }
                    self._send_json({
                        "ok": True,
                        "paid_api_called": False,
                        "hf_key_ready": bool(providers.higgsfield_auth_header()),
                        "fal_key_ready": bool(vg_env.get("FAL_KEY")),
                        "model_endpoint": model_ep,
                        "compiled_prompt": compiled,
                        "claude_mcp_prompt": claude_mcp,
                        "vidgen_snippet": json.dumps(vidgen_snippet, ensure_ascii=False, indent=2),
                    })
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            # ----------------- LONG VIDEO TO SHORTS ENDPOINTS -----------------
            if path == "/api/shorts/ingest":
                video_path = str(body.get("video_path") or "").strip() or None
                url_in = str(body.get("url") or "").strip() or None
                fetch_start = float(body["fetch_start"]) if body.get("fetch_start") not in (None, "") else None
                fetch_duration = float(body["fetch_duration"]) if body.get("fetch_duration") not in (None, "") else None
                srt_path = str(body.get("srt_path") or "").strip() or None
                words_json_path = str(body.get("words_json_path") or "").strip() or None
                script_text = str(body.get("script_text") or "").strip() or None
                language = str(body.get("language") or "vi").strip()
                topic_query = str(body.get("topic_query") or "").strip()
                min_dur = float(body.get("min_duration") or 30.0)
                max_dur = float(body.get("max_duration") or 60.0)
                max_cands = int(body.get("max_candidates") or 5)
                profile = str(body.get("profile") or "empire-edu").strip()
                session_slug = str(body.get("session_slug") or "").strip() or None
                force_reindex = bool(body.get("force_reindex", False))

                if not video_path and not url_in:
                    self._send_json({"ok": False, "error": "Hãy chọn đường dẫn file MP4 trên máy hoặc nhập URL cần tải."}, status=400)
                    return

                # Fast pre-flight validation on local files so corrupted/missing files return immediate 400
                if video_path and not url_in:
                    from edit_studio.shorts import validate_source_video

                    resolved_src = shorts_mgr._resolve_local_input(video_path)
                    if resolved_src is None:
                        self._send_json({"ok": False, "error": "Đường dẫn video nguồn không hợp lệ."}, status=400)
                        return
                    chk = validate_source_video(resolved_src)
                    if not chk.get("ok"):
                        self._send_json({"ok": False, "error": chk.get("error") or "Video nguồn bị hỏng."}, status=400)
                        return

                if body.get("sync"):
                    try:
                        sess = shorts_mgr.ingest_source(
                            video_path=video_path,
                            url=url_in,
                            fetch_start=fetch_start,
                            fetch_duration=fetch_duration,
                            srt_path=srt_path,
                            words_json_path=words_json_path,
                            script_text=script_text,
                            language=language,
                            topic_query=topic_query,
                            min_duration=min_dur,
                            max_duration=max_dur,
                            max_candidates=max_cands,
                            profile=profile,
                            session_slug=session_slug,
                            force_reindex=force_reindex,
                        )
                        self._send_json({
                            "ok": True,
                            "session": _enrich_shorts_session(sess),
                            "sessions": shorts_mgr.list_sessions(),
                        })
                    except Exception as exc:  # noqa: BLE001
                        self._send_json({"ok": False, "error": str(exc)}, status=400)
                    return

                target_lbl = Path(video_path).name if video_path else (url_in or "video")[:42]

                def _shorts_ingest_worker(log_fn: Any, _rec: Any) -> dict[str, Any]:
                    log_fn(f"Đang phân tích nguồn & lập chỉ mục transcript 1 lần cho '{target_lbl}' (0đ Offline)...")
                    sess_done = shorts_mgr.ingest_source(
                        video_path=video_path,
                        url=url_in,
                        fetch_start=fetch_start,
                        fetch_duration=fetch_duration,
                        srt_path=srt_path,
                        words_json_path=words_json_path,
                        script_text=script_text,
                        language=language,
                        topic_query=topic_query,
                        min_duration=min_dur,
                        max_duration=max_dur,
                        max_candidates=max_cands,
                        profile=profile,
                        session_slug=session_slug,
                        force_reindex=force_reindex,
                    )
                    log_fn(
                        f"Hoàn tất chỉ mục '{sess_done['slug']}': {sess_done.get('sentence_count', 0)} câu "
                        f"({sess_done.get('transcript_method')}, cache={sess_done.get('transcript_reused_from_cache')}), "
                        f"đề xuất {len(sess_done.get('clips') or [])} đoạn."
                    )
                    return {"slug": sess_done["slug"], "clip_count": len(sess_done.get("clips") or [])}

                rec = jobs.start_callable_job(
                    pillar="edit",
                    action="shorts_ingest",
                    title=f"Phân tích Video dài → Shorts: {target_lbl}",
                    command_display=f"python -m edit_studio shorts ingest {video_path or url_in} (0đ local)",
                    worker_fn=_shorts_ingest_worker,
                )
                self._send_json({"ok": True, "job": rec.to_dict()})
                return

            if path == "/api/shorts/search":
                slug = str(body.get("slug") or "").strip()
                if not slug:
                    self._send_json({"ok": False, "error": "Thiếu tham số slug"}, status=400)
                    return
                try:
                    sess = shorts_mgr.requery_candidates(
                        slug,
                        topic_query=str(body.get("topic_query") or ""),
                        min_duration=float(body.get("min_duration") or 30.0),
                        max_duration=float(body.get("max_duration") or 60.0),
                        max_candidates=int(body.get("max_candidates") or 5),
                    )
                    self._send_json({
                        "ok": True,
                        "session": _enrich_shorts_session(sess),
                        "sessions": shorts_mgr.list_sessions(),
                    })
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/shorts/script":
                slug = str(body.get("slug") or "").strip()
                script_text = str(body.get("script_text") or "")
                clip_id = str(body["clip_id"]).strip() if body.get("clip_id") else None
                try:
                    sess = shorts_mgr.apply_script_correction(slug, script_text, clip_id=clip_id)
                    self._send_json({"ok": True, "session": _enrich_shorts_session(sess)})
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/shorts/import-candidates":
                slug = str(body.get("slug") or "").strip()
                raw_json = str(body.get("raw_json") or "")
                try:
                    sess = shorts_mgr.import_external_candidates(slug, raw_json)
                    self._send_json({
                        "ok": True,
                        "session": _enrich_shorts_session(sess),
                        "sessions": shorts_mgr.list_sessions(),
                    })
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/shorts/clip":
                slug = str(body.get("slug") or "").strip()
                op = str(body.get("op") or "update").strip()
                try:
                    if op == "add":
                        sess = shorts_mgr.add_manual_clip(
                            slug,
                            start=float(body.get("start") or 0.0),
                            end=float(body.get("end") or 30.0),
                            title=str(body.get("title") or ""),
                            framing_mode=str(body.get("framing_mode") or "auto_focus"),
                            profile=str(body["profile"]).strip() if body.get("profile") else None,
                        )
                    else:
                        clip_id = str(body.get("clip_id") or "").strip()
                        patch = body.get("patch") if isinstance(body.get("patch"), dict) else body
                        sess = shorts_mgr.update_clip(slug, clip_id, patch)
                    self._send_json({
                        "ok": True,
                        "session": _enrich_shorts_session(sess),
                        "sessions": shorts_mgr.list_sessions(),
                    })
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/shorts/framing-preview":
                slug = str(body.get("slug") or "").strip()
                clip_id = str(body.get("clip_id") or "").strip()
                try:
                    sess = shorts_mgr.preview_clip_framing(slug, clip_id)
                    self._send_json({"ok": True, "session": _enrich_shorts_session(sess)})
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/shorts/render":
                slug = str(body.get("slug") or "").strip()
                preview = bool(body.get("preview", False))
                raw_ids = body.get("clip_ids")
                if not raw_ids and body.get("clip_id"):
                    raw_ids = [str(body["clip_id"]).strip()]
                clip_ids = [str(x).strip() for x in (raw_ids or []) if str(x).strip()]
                if not slug or not clip_ids:
                    self._send_json({"ok": False, "error": "Hãy chọn phiên và ít nhất 1 clip để kết xuất."}, status=400)
                    return

                try:
                    # Freeze each clip's `spec_version` snapshot IMMEDIATELY so mid-render edits never corrupt outputs!
                    allocated: list[tuple[str, str]] = []
                    for cid in clip_ids:
                        rev_id, _ = shorts_mgr.allocate_clip_render(slug, cid, preview=preview)
                        allocated.append((cid, rev_id))

                    if body.get("sync"):
                        rendered_ok: list[str] = []
                        failed_map: dict[str, str] = {}
                        for cid, rev_id in allocated:
                            try:
                                shorts_mgr.execute_clip_render(slug, cid, rev_id, log=lambda _m: None)
                                rendered_ok.append(cid)
                            except Exception as exc_c:  # noqa: BLE001
                                failed_map[cid] = str(exc_c)
                        sess_final = shorts_mgr.get_session(slug)
                        self._send_json({
                            "ok": len(rendered_ok) > 0,
                            "rendered_clips": rendered_ok,
                            "failed_clips": failed_map,
                            "session": _enrich_shorts_session(sess_final),
                            "sessions": shorts_mgr.list_sessions(),
                            **({"error": "; ".join(f"{k}: {v}" for k, v in failed_map.items())} if failed_map and not rendered_ok else {}),
                        }, status=200 if rendered_ok else 400)
                        return

                    def _shorts_render_worker(log_fn: Any, _rec: Any) -> dict[str, Any]:
                        ok_cids: list[str] = []
                        err_cids: dict[str, str] = {}
                        art_paths: list[str] = []
                        for idx_c, (cid, rev_id) in enumerate(allocated, 1):
                            log_fn(f"[{idx_c}/{len(allocated)}] Đang kết xuất clip {cid} ({rev_id}, preview={preview})...")
                            try:
                                sess_c = shorts_mgr.execute_clip_render(slug, cid, rev_id, log=log_fn)
                                ok_cids.append(cid)
                                clip_c = next((c for c in (sess_c.get("clips") or []) if c["clip_id"] == cid), {})
                                rev_c = next((r for r in (clip_c.get("revisions") or []) if r["revision_id"] == rev_id), {})
                                for rel_k in ("mp4_rel", "srt_rel", "safezone_rel", "review_html_rel"):
                                    if rev_c.get(rel_k):
                                        f_abs = shorts_mgr._resolve_local_input(rev_c[rel_k])
                                        if f_abs and f_abs.is_file():
                                            art_paths.append(str(f_abs))
                                log_fn(f"  -> Hoàn tất {cid} ({rev_id})")
                            except Exception as exc_c:  # noqa: BLE001
                                err_cids[cid] = str(exc_c)
                                log_fn(f"  -> LỖI trên {cid} ({rev_id}): {exc_c} (các clip khác vẫn giữ nguyên)")
                        if err_cids and not ok_cids:
                            raise RuntimeError("; ".join(f"{k}: {v}" for k, v in err_cids.items()))
                        return {
                            "slug": slug,
                            "rendered_clips": ok_cids,
                            "failed_clips": err_cids,
                            "_artifact_paths": art_paths,
                        }

                    rec = jobs.start_callable_job(
                        pillar="edit",
                        action="shorts_render",
                        title=f"Kết xuất {len(allocated)} clip Shorts ({slug})",
                        command_display=f"python -m edit_studio shorts render {slug} {' '.join(c for c, _ in allocated)}" + (" --preview" if preview else ""),
                        worker_fn=_shorts_render_worker,
                    )
                    self._send_json({
                        "ok": True,
                        "allocated": [{"clip_id": c, "revision_id": r} for c, r in allocated],
                        "job": rec.to_dict(),
                        "session": _enrich_shorts_session(shorts_mgr.get_session(slug)),
                    })
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/shorts/export":
                slug = str(body.get("slug") or "").strip()
                clip_id = str(body.get("clip_id") or "").strip()
                fmt = str(body.get("format") or "fcpxml").strip()
                install_cc = bool(body.get("install_capcut", fmt == "capcut"))
                try:
                    res = shorts_mgr.export_clip_timeline(
                        slug,
                        clip_id,
                        fmt=fmt,
                        revision_id=str(body["revision_id"]).strip() if body.get("revision_id") else None,
                        install_capcut=install_cc,
                    )
                    self._send_json({
                        "ok": True,
                        "format": fmt,
                        "path": res["path"],
                        "path_rel": res["path_rel"],
                        "url": _ws_file_url(res["path_rel"]),
                        "session": _enrich_shorts_session(res["session"]),
                    })
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/jobs/run":
                action = str(body.get("action") or "").strip()
                params = body.get("params") or {}
                try:
                    rec = jobs.start_job(action, params)
                    self._send_json({"ok": True, "job": rec.to_dict()})
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            if path == "/api/jobs/cancel":
                jid = str(body.get("id") or "").strip()
                cancelled = jobs.cancel_job(jid)
                self._send_json({"ok": cancelled})
                return

            if path == "/api/services/start":
                service = str(body.get("service") or "").strip()
                params = body.get("params") or {}
                try:
                    info = jobs.start_sub_service(service, params)
                    self._send_json({"ok": True, **info})
                except Exception as exc:  # noqa: BLE001
                    self._send_json({"ok": False, "error": str(exc)}, status=400)
                return

            self._send_json({"ok": False, "error": "Endpoint không tồn tại"}, status=404)

    return _ThreadingStudioServer((host, port), HubHandler)


def run_hub_server(host: str = "127.0.0.1", port: int = 8888, open_browser: bool = True) -> None:
    httpd = create_server(host=host, port=port)
    url = f"http://{host}:{port}"
    print("=" * 68)
    print("  🎬 GEN-VIDEO UNIFIED STUDIO HUB (Gen Video · Voice · Edit)")
    print(f"  🌐 Địa chỉ Web UI : {url}")
    print("  ⌨️  Nhấn Ctrl+C để dừng server")
    print("=" * 68)
    if open_browser:
        webbrowser.open(url)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nĐã đóng Studio Hub.")
    finally:
        httpd.server_close()
