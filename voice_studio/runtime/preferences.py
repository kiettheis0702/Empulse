"""UI choice for the next launch. Environment overrides the saved selection."""
import json
import os

from . import state_dir


def read_settings():
    try:
        data = json.loads((state_dir() / "settings.json").read_text(encoding="utf-8"))
    except FileNotFoundError:
        return {}
    if not isinstance(data, dict):
        raise ValueError("Cấu hình không hợp lệ.")
    return data


def ui_mode():
    value = os.getenv("VIVOICE_UI")
    if value in ("gradio", "next"):
        return value
    try:
        saved = read_settings().get("ui")
    except (ValueError, OSError):
        return "gradio"
    return "next" if saved == "next" else "gradio"
