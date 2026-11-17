"""ViVoice Studio — Studio-grade Vietnamese Voice Cloning & TTS Pipeline for gen-video.

Automatically routes all caches, models, and temporary files to D:\\AI\\VoiceStudio
to keep C: drive completely untouched and avoid conflicting with parallel video builds.
"""
from __future__ import annotations

from .config import bootstrap_env

bootstrap_env()

__version__ = "1.0.0"
