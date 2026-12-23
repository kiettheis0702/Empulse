"""Run a small child instead of loading Whisper in automated tests."""
import sys
import subprocess

import pytest

from edit_studio import subtitles_asr as asr


@pytest.fixture
def source(tmp_path, monkeypatch):
    monkeypatch.setattr(asr, "ASR_CACHE_DIR", tmp_path)
    monkeypatch.setattr(asr, "STUDIO_TEMP_ROOT", tmp_path)
    monkeypatch.setattr(asr, "VOICE_STUDIO_PY", sys.executable)
    monkeypatch.setattr(asr, "have_local_whisper", lambda: True)
    monkeypatch.setattr(subprocess, "run", lambda *a, **kw: None)
    path = tmp_path / "source.wav"
    path.touch()
    return path


def test_progress_stream_and_cache(monkeypatch, source):
    monkeypatch.setattr(asr, "_WORKER_CODE", """
import sys, json, pathlib, time
print('unrelated log')
print('ASR_PROGRESS 750 4074',flush=True)
path = pathlib.Path(sys.argv[2]).parent / 'received'
for _ in range(200):
    if path.exists(): break
    time.sleep(.01)
assert path.exists()
print('ASR_PROGRESS 4074 4074',flush=True)
pathlib.Path(sys.argv[4]).write_text(json.dumps({'words':[dict(text=' hello ',t0=0,t1=1)]}))
""")
    updates = []
    def progress(done, total):
        updates.append((done, total))
        (source.parent / "received").touch()
    words = asr.transcribe_media_words(source, progress=progress)
    assert updates == [(750, 4074), (4074, 4074)]
    assert words == asr.transcribe_media_words(source)
    assert words[0].text == "hello"


def test_large_stderr_retains_last_error(monkeypatch, source):
    monkeypatch.setattr(asr, "_WORKER_CODE", """
import sys
print('noise'*50000,file=sys.stderr)
raise RuntimeError('real cause')
""")
    with pytest.raises(RuntimeError, match="real cause") as failure:
        asr.transcribe_media_words(source)
    assert len(str(failure.value)) < 1700
