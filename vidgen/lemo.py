"""Bridge to the external Lemo-Opuscar library (https://github.com/lemomo-ai/lemo-opuscar).

What we use from it, and how:
- Its code (`core/`, MIT) is imported from the external clone at run time: the sampled-instrument
  scorer `core/audio/sampler.py` (VSCO2 CE, VCSL, FreePats, Karoryfer: CC0; Salamander piano: CC BY 3.0).
- Its docs (`*.md`: the 99 `STYLE.md`, DIRECTOR.md, TECHNIQUE.md) are CC BY-NC 4.0 with an extra
  permission to read and adapt them while making our own films. They stay in the external clone: we read
  them per film, we never copy them into this repo or its skills.

The library lives outside the repo: `LEMO_OPUSCAR_HOME`, else `D:/AI/lemo-opuscar`, else `~/lemo-opuscar`.
Sample packs are downloaded on demand into `<lib>/core/audio/instruments/` (70-420 MB each).
"""
from __future__ import annotations

import hashlib
import importlib
import json
import os
import shutil
import subprocess
import sys
import tarfile
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any, Callable

REPO_URL = "https://github.com/lemomo-ai/lemo-opuscar.git"
INSTRUMENT_LIBS = ("freepats", "karoryfer", "salamander", "vcsl", "vsco2ce")
SR = 48000


class LemoError(RuntimeError):
    pass


# ---------------------------------------------------------------- library location
def _candidates() -> list[Path]:
    env = os.environ.get("LEMO_OPUSCAR_HOME")
    if env:
        return [Path(env)]
    return [Path("D:/AI/lemo-opuscar"), Path.home() / "lemo-opuscar"]


def default_home() -> Path:
    """Where `setup()` puts the library when none exists yet."""
    env = os.environ.get("LEMO_OPUSCAR_HOME")
    if env:
        return Path(env)
    return Path("D:/AI/lemo-opuscar") if Path("D:/AI").is_dir() else Path.home() / "lemo-opuscar"


def is_library(p: Path) -> bool:
    return (p / "core" / "audio" / "sampler.py").is_file() and (p / "styles").is_dir()


def find_library(required: bool = True) -> Path | None:
    for p in _candidates():
        if is_library(p):
            return p.resolve()
    if required:
        raise LemoError("Chưa có thư viện Lemo-Opuscar. Chạy: python -m vidgen lemo setup "
                        f"(hoặc đặt LEMO_OPUSCAR_HOME). Đã tìm: {', '.join(str(p) for p in _candidates())}")
    return None


def setup(update: bool = True, log: Callable[[str], None] = print) -> Path:
    """Clone the library (shallow) or fast-forward an existing clone."""
    lib = find_library(required=False)
    if lib is None:
        dest = default_home()
        if dest.exists() and any(dest.iterdir()):
            raise LemoError(f"{dest} đã có dữ liệu nhưng không phải thư viện Lemo-Opuscar")
        dest.parent.mkdir(parents=True, exist_ok=True)
        log(f"clone {REPO_URL} -> {dest}")
        subprocess.run(["git", "clone", "--depth", "1", REPO_URL, str(dest)], check=True)
        return dest.resolve()
    if update and (lib / ".git").exists():
        log(f"cập nhật {lib}")
        subprocess.run(["git", "-C", str(lib), "pull", "--ff-only"], check=False)
    return lib


# ---------------------------------------------------------------- styles
def list_styles(lib: Path | None = None, query: str | None = None) -> list[dict[str, Any]]:
    """style.json of every style; `query` filters on slug/name/category/uses (case-insensitive, any word)."""
    lib = lib or find_library()
    out = []
    for sj in sorted((lib / "styles").glob("*/style.json")):
        try:
            d = json.loads(sj.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            continue
        if d.get("slug") == "my-style":
            continue
        d["style_md"] = str(sj.parent / "STYLE.md")
        hay = " ".join([d.get("slug", ""), d.get("en", ""), d.get("category_en", ""), d.get("line", ""),
                        " ".join(d.get("uses", []))]).lower()
        if query and not any(w in hay for w in query.lower().split()):
            continue
        out.append(d)
    return out


# ---------------------------------------------------------------- sample packs
def _manifest(lib: Path) -> dict[str, Any]:
    return json.loads((lib / "tools" / "assets.json").read_text(encoding="utf-8"))


def _sha256(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def _download(url: str, tmp: Path, size: int, log: Callable[[str], None]) -> None:
    have = tmp.stat().st_size if tmp.exists() else 0
    if have > size:
        tmp.unlink()
        have = 0
    if have == size:
        return
    log(f"↓ {url.rsplit('/', 1)[-1]} ({size / 1e6:.0f} MB){f', tiếp tục từ {have / 1e6:.0f} MB' if have else ''}")
    curl = shutil.which("curl")
    if curl:
        r = subprocess.run([curl, "-L", "--fail", "--retry", "3", "--retry-delay", "2", "--connect-timeout", "20",
                            "-C", "-", "-#", "-o", str(tmp), url])
        if r.returncode:
            raise LemoError(f"tải thất bại (curl exit {r.returncode}); chạy lại để tải tiếp")
        return
    req = urllib.request.Request(url, headers={"Range": f"bytes={have}-"} if have else {})
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            append = have > 0 and resp.status == 206
            with open(tmp, "ab" if append else "wb") as f:
                while chunk := resp.read(1 << 20):
                    f.write(chunk)
    except (OSError, urllib.error.URLError) as exc:
        raise LemoError(f"tải thất bại ({exc}); chạy lại để tải tiếp") from exc


def _safe_extract(archive: Path, root: Path) -> None:
    with tarfile.open(archive) as t:
        if hasattr(tarfile, "data_filter"):
            t.extractall(root, filter="data")
            return
        base = os.path.realpath(root)
        for m in t.getmembers():
            dest = os.path.realpath(os.path.join(base, m.name))
            if os.path.isabs(m.name) or m.issym() or m.islnk() or m.isdev() or not dest.startswith(base + os.sep):
                raise LemoError(f"gói chứa mục không an toàn ({m.name}); không giải nén")
        t.extractall(root)


def have_instruments(lib_name: str, lib: Path | None = None) -> bool:
    lib = lib or find_library()
    root = lib / "core" / "audio" / "instruments"
    try:
        pack_file = _manifest(lib)["packs"][f"instruments-{lib_name}"]["file"]
    except (OSError, ValueError, KeyError):
        pack_file = f"instruments-{lib_name}.tar"
    return ((root / lib_name).is_dir() and (root / "index.json").is_file()
            and not (lib / ".release" / f"{pack_file}.download").exists())


def fetch_instruments(names: list[str], lib: Path | None = None, log: Callable[[str], None] = print) -> list[str]:
    """Download + verify (sha256) + unpack the given sample libraries; returns the ones fetched now.

    Same layout and markers as the library's own tools/fetch.sh (which needs a POSIX `sh` + `python3`),
    so the library's sampler sees the packs as installed.
    """
    lib = lib or find_library()
    man = _manifest(lib)
    fetched = []
    for name in names:
        if name not in INSTRUMENT_LIBS:
            raise LemoError(f"không có thư viện mẫu {name!r}; có: {', '.join(INSTRUMENT_LIBS)}")
        if have_instruments(name, lib):
            continue
        pack = man["packs"][f"instruments-{name}"]
        staging = lib / ".release"
        staging.mkdir(exist_ok=True)
        tmp = staging / f"{pack['file']}.download"
        need = int(pack["size"] * 2.2) - (tmp.stat().st_size if tmp.exists() else 0)
        free = shutil.disk_usage(lib).free
        if free < need:
            raise LemoError(f"không đủ dung lượng: {pack['file']} cần ~{need / 1e9:.1f} GB trống, còn {free / 1e9:.1f} GB")
        url = f"https://github.com/{man['repo']}/releases/download/{man['tag']}/{pack['file']}"
        _download(url, tmp, int(pack["size"]), log)
        if _sha256(tmp) != pack["sha256"]:
            tmp.unlink()
            raise LemoError("sai checksum: gói trên release đã đổi; chạy `vidgen lemo setup` để cập nhật thư viện rồi thử lại")
        _safe_extract(tmp, lib)
        tmp.unlink()
        fetched.append(name)
        log(f"✓ instruments-{name}")
    try:
        (lib / ".release").rmdir()
    except OSError:
        pass
    return fetched


# ---------------------------------------------------------------- sampler / scoring
def sampler(lib: Path | None = None):
    """Import the library's `core.audio.sampler` (MIT). Automatic downloads via `sh` are turned off:
    `render_score` fetches packs itself with `fetch_instruments`."""
    lib = lib or find_library()
    os.environ["LEMO_FETCH"] = "0"
    if str(lib) not in sys.path:
        sys.path.insert(0, str(lib))
    try:
        return importlib.import_module("core.audio.sampler")
    except ModuleNotFoundError as exc:
        raise LemoError(f"thiếu thư viện Python cho sampler ({exc.name}): "
                        ".venv\\Scripts\\python -m pip install scipy soxr soundfile") from exc


def expand_score(score: dict[str, Any]) -> list[dict[str, Any]]:
    """Flatten a score: `events` plus `loops` ([{t0, t1, bar, events:[relative events]}] repeated every `bar` s
    while the bar starts before t1). Events are sampler dicts: t, inst, pitch, dur, vel, pan, gain, release, attack, var."""
    events = [dict(e) for e in score.get("events", [])]
    for lp in score.get("loops", []):
        t0, t1, bar = float(lp.get("t0", 0)), float(lp["t1"]), float(lp["bar"])
        if bar <= 0:
            raise LemoError("loops[].bar phải > 0")
        k = 0
        while t0 + k * bar < t1 - 1e-6:
            for e in lp.get("events", []):
                t = t0 + k * bar + float(e.get("t", 0))
                if t < t1:
                    events.append({**e, "t": round(t, 4)})
            k += 1
    for e in events:
        if "inst" not in e or "t" not in e:
            raise LemoError(f"sự kiện thiếu 't' hoặc 'inst': {e}")
    return sorted(events, key=lambda e: float(e["t"]))


def render_score(score_path: Path, out_wav: Path, *, lib: Path | None = None, fetch: bool = True,
                 log: Callable[[str], None] = print) -> Path:
    """Render a JSON score to a 48 kHz stereo 24-bit WAV (+ `<out>.credits.txt` with the sample credits).

    score.json: {"dur": 62, "seed": 7, "events": [...], "loops": [...],
                 "room": {"size": .4, "mix": .18}, "fade_out": 2.0, "peak": 0.89}
    """
    import numpy as np
    import soundfile as sf

    score = json.loads(Path(score_path).read_text(encoding="utf-8"))
    events = expand_score(score)
    if not events:
        raise LemoError("bản nhạc không có sự kiện nào")
    lib = lib or find_library()
    S = sampler(lib)
    insts = list(dict.fromkeys(str(e["inst"]) for e in events))
    try:
        libs = list(dict.fromkeys(S.lib_of(n) for n in insts))
    except KeyError as exc:
        raise LemoError(str(exc)) from exc
    missing = [n for n in libs if not have_instruments(n, lib)]
    if missing:
        if not fetch:
            raise LemoError(f"chưa tải thư viện mẫu: {', '.join(missing)} (python -m vidgen lemo fetch {' '.join(missing)})")
        fetch_instruments(missing, lib, log)
        S._IDX = None  # packs bring a fresh index.json
    S.seed(int(score.get("seed", 20260925)))
    dur = float(score["dur"]) if score.get("dur") else None
    mix = S.render(events, dur, master=False)
    room = score.get("room")
    if room:
        mix = S.room(mix, size=float(room.get("size", .4)), mix=float(room.get("mix", .18)),
                     damp=float(room.get("damp", .5)))
    fade = float(score.get("fade_out", 0) or 0)
    if fade > 0:
        n = min(len(mix), int(fade * SR))
        mix[-n:] *= np.linspace(1, 0, n, dtype=np.float32)[:, None]
    peak = float(np.abs(mix).max())
    target = float(score.get("peak", .89))
    if peak > 0:
        mix = mix * np.float32(target / peak)
    out_wav = Path(out_wav)
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(out_wav), mix.astype(np.float32), SR, subtype="PCM_24")
    credits = S.credits(insts)
    out_wav.with_suffix(".credits.txt").write_text(
        "\n".join([f"Instruments: {', '.join(insts)}", *credits,
                   "Scored with the Lemo-Opuscar sampler (MIT), https://github.com/lemomo-ai/lemo-opuscar"]) + "\n",
        encoding="utf-8")
    log(f"✓ {out_wav} ({len(mix) / SR:.1f}s, {len(events)} nốt, {len(insts)} nhạc cụ)")
    return out_wav


def list_instruments(lib: Path | None = None, family: str | None = None) -> list[dict[str, Any]]:
    lib = lib or find_library()
    S = sampler(lib)
    rows = []
    for nm in S.instruments(family):
        spec = S.REG[nm]
        pack = S.lib_of(nm)
        rows.append({"name": nm, "family": spec["fam"], "kind": spec["kind"], "pack": pack,
                     "installed": have_instruments(pack, lib), "desc": spec.get("desc", ""),
                     "licence": S.LIC[S._lic(nm)][1]})
    return rows
