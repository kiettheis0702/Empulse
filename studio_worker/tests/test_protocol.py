import json
import subprocess
import sys


def test_parallel_sessions_and_clean_output(tmp_path):
    code = """
import os, time, threading
from studio_worker import edit
from studio_worker.__main__ import main
both = threading.Barrier(2)
def test(repo, session, number):
    print('log')
    os.write(1, b'noise')
    if number < 3:
        both.wait(timeout=3)
    if number == 1:
        time.sleep(.1)
    if number == 4:
        raise ValueError("Sai dữ liệu")
    return number
edit.METHODS['test'] = test
main()
"""
    rows = [dict(id=i, method='test', params=dict(session=s, number=i))
            for i, s in enumerate("abaa", 1)]
    p = subprocess.run([sys.executable, "-X", "utf8", "-c", code, "serve", "--repo", str(tmp_path)],
                       input="".join(json.dumps(r) + "\n" for r in rows), text=True, encoding="utf8",
                       capture_output=True, timeout=12, check=True)
    replies = list(map(json.loads, p.stdout.splitlines()))
    assert [r["id"] for r in replies] == [2, 1, 3, 4]
    assert replies[-1]["error"] == dict(kind="invalid", message="Sai dữ liệu")
    assert "noise" in p.stderr and "log" in p.stderr
