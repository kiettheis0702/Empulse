"""Feature routers of the ViVoice API, one module per workstream.

A module here exposes ``router`` (a FastAPI ``APIRouter``) and is listed in ``ROUTER_MODULES``.
``server.py`` includes them in order, after the core routers and before the ``/studio`` mount.
"""
from __future__ import annotations

import importlib

# One line per feature module, e.g. "voice_studio.routers.pins".
ROUTER_MODULES: list[str] = [
    "voice_studio.routers.voices",
    "voice_studio.routers.tools",
    "voice_studio.routers.models",
    "voice_studio.routers.effects",
    "voice_studio.routers.compare",
    "voice_studio.routers.projects",
    "voice_studio.routers.lexicon",
    "voice_studio.routers.settings",
    "voice_studio.routers.pins",
    "voice_studio.routers.dub",
]


def feature_routers():
    return [importlib.import_module(module).router for module in ROUTER_MODULES]
