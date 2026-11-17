"""Use the existing vidgen pipeline with one FFmpeg thread per invocation."""
import os
import sys
from pathlib import Path

repo = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(repo))
os.environ['OMP_NUM_THREADS'] = '1'
os.environ['OPENBLAS_NUM_THREADS'] = '1'
from vidgen import ffmpeg, render
from vidgen.cli import main

original_run = ffmpeg.run
def serial_run(args, *a, **kw):
    return original_run(['-threads', '1', '-filter_threads', '1', '-filter_complex_threads', '1', *args], *a, **kw)
ffmpeg.run = serial_run
original_args = render.encoder_args
render.encoder_args = lambda preview: [*original_args(preview), '-threads', '1', '-filter_threads', '1']
raise SystemExit(main())
