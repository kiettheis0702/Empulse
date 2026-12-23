"""Shared asset catalog for generation and editing.

Loads verified local assets from `assets/sfx/`, `assets/luts/`, `assets/overlays/`, and `assets/presets/`.
"""
from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = ROOT / "assets"
SFX_DIR = ASSETS_DIR / "sfx"
LUTS_DIR = ASSETS_DIR / "luts"
OVERLAYS_DIR = ASSETS_DIR / "overlays"
PRESETS_DIR = ASSETS_DIR / "presets"


@dataclass(frozen=True)
class SfxEntry:
    id: str
    category: str
    path: Path
    duration: float
    peak_db: float
    mean_db: float
    default_gain: float
    tags: tuple[str, ...]
    use_case_vi: str
    license: str
    source: str
    name_vi: str = ""


class AssetCatalog:
    def __init__(self, root: Path = ROOT) -> None:
        self.root = root
        self.sfx_manifest_path = root / "assets" / "sfx" / "manifest.json"
        self.profiles_path = root / "assets" / "presets" / "editing-profiles.json"
        self._sfx_by_id: dict[str, SfxEntry] = {}
        self._categories: dict[str, str] = {}
        self._profiles: dict[str, dict[str, Any]] = {}
        self._load()

    def _load(self) -> None:
        if self.sfx_manifest_path.is_file():
            raw = json.loads(self.sfx_manifest_path.read_text(encoding="utf-8"))
            self._categories = dict(raw.get("categories") or {})
            for item in raw.get("sounds") or []:
                p = self.root / item["path"]
                entry = SfxEntry(
                    id=item["id"],
                    category=item["category"],
                    path=p,
                    duration=float(item["duration"]),
                    peak_db=float(item.get("peak_db", -3.0)),
                    mean_db=float(item.get("mean_db", -20.0)),
                    default_gain=float(item.get("default_gain", 0.34)),
                    tags=tuple(t.strip() for t in item.get("tags", [])),
                    use_case_vi=str(item.get("use_case_vi", "")),
                    name_vi=str(item.get("name_vi", "")),
                    license=str(item.get("license", "CC0-1.0")),
                    source=str(item.get("source", "")),
                )
                self._sfx_by_id[entry.id] = entry
        if self.profiles_path.is_file():
            self._profiles = json.loads(self.profiles_path.read_text(encoding="utf-8"))

    @property
    def categories(self) -> dict[str, str]:
        return dict(self._categories)

    @property
    def profiles(self) -> dict[str, dict[str, Any]]:
        return dict(self._profiles)

    def get_profile(self, name: str = "empire-edu") -> dict[str, Any]:
        if name in self._profiles:
            return dict(self._profiles[name])
        if self._profiles:
            return dict(next(iter(self._profiles.values())))
        return {
            "title": "Default",
            "target_lufs": -15.0,
            "lut": "clean-crisp-edu",
            "vignette": False,
            "film_grain": 0.0,
            "caption_style": "tiktok-pop",
            "punch_zoom": 1.08,
            "default_transition": "cut",
            "transition_duration": 0.0,
            "sfx_pack": {
                "hook": "double-hit-hook",
                "transition": "whoosh-fast",
                "broll": "whoosh-fast",
                "stat_pop": "pop-hand",
                "pre_reveal": "riser-short-1s",
                "reveal": "shimmer-aha",
                "page": "page-turn-crisp",
            },
        }

    def list_sfx(self, category: str | None = None) -> list[SfxEntry]:
        items = list(self._sfx_by_id.values())
        if category:
            items = [s for s in items if s.category == category]
        return items

    def get_sfx(self, sfx_id_or_alias: str) -> SfxEntry | None:
        key = sfx_id_or_alias.strip().lower()
        if key in self._sfx_by_id:
            return self._sfx_by_id[key]
        aliases = {
            "whoosh": "whoosh-fast",
            "whip": "whip-snap",
            "impact": "bass-impact",
            "boom": "sub-boom-cinema",
            "pop": "pop-hand",
            "click": "click-mouse-1",
            "ding": "ding-notification",
            "aha": "shimmer-aha",
            "riser": "riser-short-1s",
            "suckback": "suckback-vacuum",
            "typing": "typing-realistic",
            "page": "page-turn-crisp",
            "shutter": "camera-shutter",
            "flash": "camera-flash-charge",
            "tick": "tick-single",
            "countdown": "clock-countdown-3s",
            "scratch": "record-scratch",
            "glitch": "glitch-logo",
        }
        if key in aliases and aliases[key] in self._sfx_by_id:
            return self._sfx_by_id[aliases[key]]
        matches = self.search_sfx(key)
        return matches[0] if matches else None

    def search_sfx(self, query: str, category: str | None = None) -> list[SfxEntry]:
        kw = query.strip().lower()
        scored: list[tuple[int, SfxEntry]] = []
        for s in self.list_sfx(category=category):
            score = 0
            if kw == s.id:
                score += 100
            elif kw in s.id:
                score += 50
            if any(kw == t for t in s.tags):
                score += 40
            elif any(kw in t for t in s.tags):
                score += 20
            if kw in s.use_case_vi.lower():
                score += 15
            if kw in s.category.lower():
                score += 10
            if score > 0:
                scored.append((score, s))
        scored.sort(key=lambda pair: (-pair[0], pair[1].id))
        return [s for _, s in scored]

    def resolve_lut(self, lut_name_or_path: str | None) -> Path | None:
        if not lut_name_or_path or lut_name_or_path.lower() in ("none", "off", "false"):
            return None
        cand = Path(lut_name_or_path)
        if cand.is_file():
            return cand.resolve()
        by_slug = self.root / "assets" / "luts" / (
            lut_name_or_path if lut_name_or_path.endswith(".cube") else f"{lut_name_or_path}.cube"
        )
        return by_slug.resolve() if by_slug.is_file() else None

    def list_luts(self) -> list[Path]:
        ldir = self.root / "assets" / "luts"
        return sorted(ldir.glob("*.cube")) if ldir.is_dir() else []

    def resolve_overlay(self, name: str) -> Path | None:
        p = self.root / "assets" / "overlays" / name
        return p.resolve() if p.is_file() else None
