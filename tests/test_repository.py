"""Check what Git will publish, independently of locally restored data."""
import posixpath
import re
import subprocess
from pathlib import Path
from urllib.parse import unquote

import pytest

ROOT = Path(__file__).resolve().parents[1]


@pytest.fixture(scope="module")
def tracked():
    if not (ROOT / ".git").exists():
        pytest.skip("Needs a Git checkout")
    data = subprocess.check_output(["git", "ls-files", "--stage", "-z"], cwd=ROOT)
    result = {}
    for entry in data.decode("utf-8").split("\0"):
        if entry:
            meta, path = entry.split("\t", 1)
            result[path] = meta.split()[1]
    return result


def test_private_and_generated_paths_stay_local(tracked):
    private = re.compile(
        r"^(setup/(memory/|voices/|CLAUDE\.global\.md$|.*\.zip$)|"
        r"(input|output|work|tmp|exports)/|projects/[^/]+/voice/|"
        r"(.*/)?gen-video-(goi-rieng|ho-so-rieng).*\.zip$|"
        r"\.claude/settings\.local\.json$|\.codex/config\.toml$)", re.I)
    assert not [path for path in tracked if private.match(path)]


def test_skill_copies_match_sources(tracked):
    for path, blob in tracked.items():
        if path.startswith("skills/"):
            for folder in (".agents", ".claude", ".codex"):
                assert tracked.get(f"{folder}/{path}") == blob, f"Run tools/sync_skills.py for {path}"
        elif path.startswith("commands/") and path.endswith(".md"):
            assert tracked.get(f".claude/{path}") == blob, path


def test_main_docs_reference_published_files(tracked):
    dirs = {str(parent).replace("\\", "/") for f in tracked for parent in Path(f).parents}
    missing = []
    for name in ("README.md", "HUONG-DAN-SU-DUNG.md", "CONTRIBUTING.md", "docs/README.md", "setup/README.md"):
        body = (ROOT / name).read_text(encoding="utf-8")
        for link in re.findall(r'(?:\]\(|(?:src|srcset|href)=")([^")\s]+)', body):
            path = unquote(link.partition("#")[0])
            if not path or path.startswith(("https://", "http://")):
                continue
            target = posixpath.normpath(posixpath.join(posixpath.dirname(name), path))
            if target not in tracked and target not in dirs:
                missing.append((name, target))
    assert not missing
