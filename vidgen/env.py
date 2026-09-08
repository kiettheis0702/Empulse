"""Read API keys from the process environment, falling back to the Windows user environment (setx)."""
from __future__ import annotations

import os
import sys


def get(name: str) -> str | None:
    value = os.environ.get(name)
    if value:
        return value
    if sys.platform == "win32" and not os.environ.get("VIDGEN_NO_REGISTRY"):
        try:
            import winreg
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as key:
                value, _ = winreg.QueryValueEx(key, name)
                if value:
                    os.environ[name] = str(value)
                    return str(value)
        except OSError:
            return None
    return None
