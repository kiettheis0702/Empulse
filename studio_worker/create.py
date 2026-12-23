"""The only writer of Studio drafts. Animatics render a private copy, then merge one ready revision."""
from contextlib import contextmanager
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import shutil
from uuid import uuid4

from vidgen.preprod import PreprodManager, _working_inputs_fingerprint, _normalize_scene_dict
from vidgen.spec import slugify
from . import Conflict
from .create_shot import shot

CHANGED = "Kịch bản gốc đã đổi ngoài Studio."


def digest(path):
    return sha256(path.read_bytes()).hexdigest() if path.is_file() else None


def base(data):
    # Background rendering / playback changes history, never the text being edited.
    fields = {k: v for k, v in data.items() if k not in
              ("revisions", "active_revision_id", "viewed_revisions", "metrics")}
    return sha256(json.dumps(fields, sort_keys=True).encode()).hexdigest()


def script_key(data):
    """Track the editable content independently of notes, review and render history."""
    scenes = [{k: v for k, v in scene_view(sc).items() if k != "review"} for sc in data["scenes"]]
    return base(dict(title=data["title"], brief=data["brief"], scenes=scenes, voice=data["voice_config"],
                     template=data["template"], aspect=data["aspect"]))


def matches_revision(data, rev):
    snap = rev["inputs_snapshot"]
    return (_working_inputs_fingerprint(data) == rev["inputs_fingerprint"]
            and all(data.get(k) == snap.get(k) for k in ("title", "template", "voice_config"))
            and [x.get("emphasis") for x in data["scenes"]] == [x.get("emphasis") for x in snap["scenes"]])


class Draft(PreprodManager):
    """One transaction, buffering the manager's intermediate writes until commit."""
    def __init__(self, repo, slug):
        if slugify(slug) != slug:
            raise ValueError("Mã dự án không hợp lệ.")
        super().__init__(repo / "projects", repo / "work")
        self.slug = slug
        self.path = repo / "projects" / slug / "preprod.json"
        self.source = self.path.with_name("project.json")
        for path in (self.path, self.source, self.session_work_dir(slug), self.path.parent / "media",
                     self.path.with_suffix(".json.tmp"), self.source.with_suffix(".json.tmp")):
            if path.resolve() != path or not path.is_relative_to(repo):
                raise ValueError("Thư mục không hợp lệ.")
        self.original = digest(self.path)
        self.data = None

    def _read_raw_session(self, slug):
        if self.data is None:
            if self.original:
                s = self.data = super()._read_raw_session(slug)
                if self.source.is_file() and digest(self.source) != s.get("source_snapshot_sha256"):
                    clean = script_key(s) == s.get("imported_script")
                    if "imported_script" not in s:
                        clean = any(r["revision_id"] == s.get("approved_revision_id") and matches_revision(s, r)
                                    for r in s.get("revisions", []))
                    if clean:
                        self.import_source()
            else:
                self.import_source()
        return self.data

    def import_source(self):
        old = self.data or {}
        data = self._derive_session_from_project(self.slug)
        source = json.loads(self.source.read_text("utf-8-sig"))
        voice = source.get("voice") or {}
        data["voice_config"]["voice_id"] = voice.get("name", "") if voice.get("provider") in (
            "studio", "voxcpm2", "vieneu") else ""
        for key in ("revisions", "notes", "active_revision_id", "viewed_revisions", "metrics", "shared_assets"):
            if key in old:
                data[key] = old[key]
        data["references"] += [r for r in old.get("references", []) if r.get("role") != "content_source"]
        previous = {x["id"]: x for x in old.get("scenes", [])}
        for sc, raw in zip(data["scenes"], source.get("scenes") or []):
            # Hub normalizes these for display. Studio edits the author's exact text.
            for field in ("title", "narration", "visual_note"):
                if isinstance(raw.get(field), str):
                    sc[field] = raw[field]
            prior = previous.get(sc["id"], {})
            if prior.get("visual_note"):
                sc["visual_note"] = prior["visual_note"]
            vis = prior.get("visual_source", {})
            if vis.get("studio_mode") and not sc["visual_source"].get("original_image_spec"):
                sc["visual_source"] = dict(vis)
            for key in ("studio_mode", "link", "ref"):
                if key in vis:
                    sc["visual_source"][key] = vis[key]
        if old.get("voice_config", {}).get("voice_id") == data["voice_config"]["voice_id"]:
            data["voice_config"] = old["voice_config"]
        if any(r["revision_id"] == old.get("approved_revision_id") and matches_revision(data, r)
               for r in data["revisions"]):
            data["approved_revision_id"] = old["approved_revision_id"]
        data["imported_script"] = script_key(data)
        self.data = data

    def _build_vidgen_spec_from_revision(self, slug, session, rev, handoff_dir, *, preserve_source=False):
        spec, pending = super()._build_vidgen_spec_from_revision(
            slug, session, rev, handoff_dir, preserve_source=preserve_source)
        for item, scene in zip(spec["scenes"], rev["inputs_snapshot"]["scenes"]):
            item["narration"] = scene["narration"]
            if "title" in item or scene.get("title") != scene["id"]:
                item["title"] = scene["title"]
            if "visual_note" in item:
                item["visual_note"] = scene["visual_note"]
        return spec, pending

    def _write_raw_session(self, slug, session):
        self.data = session

    def enrich_session_for_client(self, session):
        return session  # No Hub diagnostics, local paths or file URLs on the wire.

    def read(self, expected=None):
        data = self._read_raw_session(self.slug)
        if any(not re.fullmatch(r"[\w-]+", x.get("id", "")) for x in data.get("scenes", [])):
            raise ValueError("Mã cảnh không hợp lệ.")
        if expected is not None and base(data) != expected:
            raise Conflict("AI vừa sửa kịch bản. Nội dung bạn đang gõ vẫn còn ở đây.")
        return data

    def commit(self):
        if self.original != digest(self.path):
            raise Conflict("AI vừa sửa kịch bản.")
        super()._write_raw_session(self.slug, self.data)


@contextmanager
def locked(repo, slug):
    # OS releases the lock even when ProcessTree terminates a job.
    root = repo / "work" / "preprod"
    if root.resolve() != root or slugify(slug) != slug:
        raise ValueError("Thư mục không hợp lệ.")
    root.mkdir(parents=True, exist_ok=True)
    with (root / (slug + ".lock")).open("a+b") as lock:
        if os.name == "nt":
            import msvcrt
            lock.seek(0)
            msvcrt.locking(lock.fileno(), msvcrt.LK_LOCK, 1)
        else:
            import fcntl
            fcntl.flock(lock, fcntl.LOCK_EX)
        yield Draft(repo, slug)


def scene_view(sc):
    v = sc.get("visual_source") or {}
    mode = v.get("studio_mode") or {"local_asset": "tep", "ai_video_pending": "ai"}.get(v.get("mode"), "ve")
    return dict(id=sc["id"], title=sc.get("title", ""), text=sc.get("narration", ""),
                note=sc.get("visual_note", ""), emphasis=sc.get("studio_emphasis", ", ".join(sc.get("emphasis", []))),
                review=sc.get("review_status", "pending"), seconds=sc.get("expected_duration_sec", 3),
                mode=mode, ref=v.get("ref"), name=Path(v.get("path") or "").name, link=v.get("link", ""))


def view(d):
    s = d.read()
    items = []
    for r in reversed(s.get("revisions", [])):
        if r["status"] != "ready":
            continue
        titles = {x["id"]: x.get("title", "") for x in r["inputs_snapshot"]["scenes"]}
        items.append(dict(id=r["revision_id"], number=r["revision_number"], seconds=r["total_duration_sec"],
                          stale=not matches_revision(s, r), viewed=r["revision_id"] in s["viewed_revisions"],
                          scenes=[dict(id=x["scene_id"], title=titles.get(x["scene_id"]), start=x["start_sec"],
                                       seconds=x["duration_sec"]) for x in r["scenes"]]))
    return dict(slug=d.slug, base=base(s), title=s["title"], aspect=s["aspect"], template=s["template"],
                source=s.get("source_snapshot_sha256"), latest=digest(d.source),
                changed=s.get("source_snapshot_sha256") != digest(d.source),
                brief=s["brief"], voice=s["voice_config"].get("voice_id", ""), scenes=[scene_view(x) for x in s["scenes"]],
                rhythm=any(x.get("role") == "style_sample" for x in s["references"]),
                revisions=items, approved=s.get("approved_revision_id"), notes=s.get("notes", []))


def recent(repo):
    rows = []
    for path in sorted((repo / "projects").glob("*/preprod.json"), key=lambda p: -p.stat().st_mtime):
        try:
            d = Draft(repo, path.parent.name)
            s = d.read()
            n = sum(x.get("review_status") == "approved" for x in s["scenes"])
            note = f"Kịch bản · {n}/{len(s['scenes'])} cảnh đã chốt"
            step = "kich-ban"
            if s.get("approved_revision_id") and d.source.is_file():
                step, note = "dung", "Sẵn sàng dựng"
            elif rid := s.get("active_revision_id"):
                count = sum(x["revision_id"] == rid and x["status"] == "open" for x in s["notes"])
                step, note = "nhap", f"Bản nháp {rid[1:]} · {count} ghi chú chưa xong"
            thumb = next((scene_view(x) for x in s["scenes"] if (x.get("visual_source") or {}).get("path")), None)
            rows.append(dict(slug=d.slug, name=s["title"], note=note, step=step, thumb=thumb))
        except (OSError, ValueError, KeyError, TypeError):
            continue
    return rows


def create(repo, title, topic, aspect, duration, template, voice, sample=None):
    slug = slugify(title, 45) + "-" + uuid4().hex[:10]
    with locked(repo, slug) as d:
        if d.path.parent.exists():
            raise Conflict("Dự án đã tồn tại.")
        beats = sample["beats"] if sample else []
        refs = [dict(id="sample", role="style_sample", allowed_in_production=False,
                     local_path=sample["path"], dissect_summary={"beats": beats})] if sample else []
        d.create_session(dict(slug=slug, title=title, aspect=aspect, template=template,
                              brief=dict(topic=topic, target_duration_sec=duration),
                              voice_config=dict(voice_id=voice, studio_selection=True), references=refs,
                              scenes=[dict(id=f"s{i+1}", title="", expected_duration_sec=t)
                                      for i, t in enumerate(beats or [3])]))
        for sc in d.data["scenes"]:
            sc["title"] = ""
        if not duration:
            d.data["brief"]["target_duration_sec"] = 0
        d.commit()
        return view(d)


def load(repo, slug):
    return view(Draft(repo, slug))


def picture(repo, slug, sid):
    for scene in Draft(repo, slug).read()["scenes"]:
        if scene["id"] == sid:
            return scene.get("visual_source", {}).get("path")
    raise KeyError(sid)


def reimport(repo, slug, expected, source):
    with locked(repo, slug) as d:
        d.read(expected)
        if not source or source != digest(d.source):
            raise Conflict(CHANGED)
        d.import_source()
        if source != d.data["source_snapshot_sha256"]:
            raise Conflict(CHANGED)
        d.commit()
        return view(d)


def from_form(d, row, old, paths):
    sid = row["id"]
    if not re.fullmatch("[a-z0-9]+(-[a-z0-9]+)*", sid) or len(sid) > 40:
        raise ValueError("Mã cảnh không hợp lệ.")
    sc = dict(old, title=row["title"], narration=row["text"], visual_note=row["note"])
    if row["emphasis"] != scene_view(old)["emphasis"]:
        # Keep embedded commas in existing phrases when the user edits another field.
        sc["emphasis"] = [w for w in row["emphasis"].split(",") if w.strip()]
    if sc["narration"] != old.get("narration") and not any(
            r.get("role") == "style_sample" for r in d.data["references"]):
        sc.pop("expected_duration_sec", None)
    v = old.get("visual_source", {})
    mode, ref = row["mode"], row.get("ref")
    if mode != scene_view(old)["mode"] or ref != v.get("ref"):
        v = dict(mode="sketch_auto", studio_mode=mode)
        if mode == "tep" and ref:
            src = Path(paths[ref])
            if any(r.get("role") == "style_sample" and r.get("local_path")
                   and Path(r["local_path"]).resolve() == src.resolve() for r in d.data["references"]):
                raise ValueError("Video mẫu chỉ được dùng để tham khảo nhịp.")
            folder = d.path.parent / "media"
            folder.mkdir(exist_ok=True)
            target = folder / (uuid4().hex + src.suffix)
            shutil.copyfile(src, target)
            v.update(mode="local_asset", path="media/" + target.name, ref=ref)
    if mode == "ai" and (v.get("mode") != "ai_video_pending" or row["note"] != old.get("visual_note")):
        v = dict(v, mode="ai_video_pending", ai_prompt=row["note"])
    if mode == "web":
        v = dict(v, link=row.get("link", ""))
    sc["visual_source"] = v
    return sc


def save(repo, slug, expected, form, paths):
    with locked(repo, slug) as d:
        s = d.read(expected)
        before = {x["id"]: x for x in s["scenes"]}
        rows = form["scenes"]
        scenes = [from_form(d, row, before.get(row["id"], {"id": row["id"]}), paths) for row in rows]
        if not scenes or len({x["id"] for x in scenes}) != len(scenes):
            raise ValueError("Cần ít nhất một cảnh và mã cảnh không trùng nhau.")
        cfg = {} if form["voice"] == s["voice_config"]["voice_id"] else dict(
            voice_id=form["voice"], studio_selection=True)
        d.save_draft(slug, dict(scenes=scenes, title=form["title"], brief=form["brief"], voice_config=cfg))
        for sc, row in zip(s["scenes"], rows):
            sc.update(title=row["title"], narration=row["text"], visual_note=row["note"],
                      studio_emphasis=row["emphasis"], review_status=row["review"])
        d.commit()
        return view(d)


def action(repo, slug, expected, op, revision, **args):
    with locked(repo, slug) as d:
        s = d.read(expected)
        if op == "view":
            d.mark_revision_viewed(slug, revision)
        elif op == "note":
            d.add_note(slug, revision_id=revision, text=args["text"], global_time_sec=args["at"], scene_id=args["scene"])
        elif op == "resolve":
            d.update_note(slug, args["note"], status="resolved" if args["done"] else "open")
        elif op in ("approve", "export"):
            if s.get("source_snapshot_sha256") != digest(d.source) or args["source"] != digest(d.source):
                raise Conflict(CHANGED)
            if op == "approve":
                d.approve_revision(slug, revision)
            else:
                rev = next(r for r in s["revisions"] if r["revision_id"] == revision)
                s["imported_script"] = script_key(rev["inputs_snapshot"])
                try:
                    d.export_handoff_package(slug, revision_id=revision, apply_to_source=True, verify_source=True)
                except ValueError as exc:
                    if str(exc) == CHANGED:
                        raise Conflict(CHANGED) from exc
                    raise
        else:
            raise ValueError("Thao tác không hợp lệ.")
        d.commit()
        return view(d)


def animatic(repo, report, slug):
    with locked(repo, slug) as d:
        s = d.read()
        if not d.original:
            d.commit()
        s["scenes"] = [{**_normalize_scene_dict(x, i, d.path.parent), **x} for i, x in enumerate(s["scenes"])]
        for x in s["scenes"]:
            x["extra_data"].pop("studio_emphasis", None)
        rid, rec = d.allocate_revision(slug)
    total = len(rec["inputs_snapshot"]["scenes"])
    step = 0

    def progress(line):
        nonlocal step
        if line.strip().startswith("+"):
            step += 1
            report(f"Ghép cảnh {step} trên {total}.", step, total, step * 95 / total)

    d.execute_allocated_revision(slug, rid, log=progress)
    with locked(repo, slug) as latest:
        target = latest.read()
        if any(r["revision_id"] == rid for r in target["revisions"]):
            raise Conflict("Bản nháp đã đổi.")
        target["revisions"].append(d.data["revisions"][-1])
        target["active_revision_id"] = rid
        target["metrics"].update({k: v for k, v in s["metrics"].items() if k != "post_review_edit_cycles"})
        latest.commit()
    return dict(revision=rid)


def dissect(repo, report, path, key):
    from vidgen.dissect import dissect_video
    report("Tìm chỗ cắt cảnh trong " + Path(path).name)
    result = dissect_video(Path(path), repo / "work" / "rhythm" / key)
    return dict(duration=result.duration, aspect=result.aspect_guess, palette=result.palette,
                beats=[dict(seconds=b.duration, image=f"/v1/create/beats/{key}/{Path(b.frame_file).name}")
                       for b in result.beats])


def hooks(repo, slug, expected, obj):
    with locked(repo, slug) as d:
        s = d.read()
        if digest(d.source) != expected or s.get("source_snapshot_sha256") != expected:
            raise Conflict(CHANGED)
        tmp = d.source.with_suffix(".json.tmp")
        tmp.write_text(json.dumps(obj, ensure_ascii=False, indent=2), "utf8")
        tmp.replace(d.source)
        s["source_snapshot_sha256"] = digest(d.source)
        d.commit()
        return view(d)


METHODS = {"create.list": recent, "create.new": create, "create.get": load, "create.picture": picture,
           "create.save": save, "create.reimport": reimport,
           "create.action": action, "create.hooks": hooks}
JOBS = {"animatic": animatic, "dissect": dissect, "shot": shot}
