from pathlib import Path
import json
from types import SimpleNamespace

from vidgen import bench


def test_parse_score_formats():
    assert bench.parse_score("SCORE: 7.5/10\n- tốt") == 7.5
    assert bench.parse_score("SCORE: 8/10") == 8.0
    assert bench.parse_score("Điểm: 6,5/10 vì ...") == 6.5
    assert bench.parse_score("không có điểm") is None
    assert bench.parse_score("SCORE: 11/10") is None
    assert bench.parse_score("SCORE: 0/10") is None


def test_reference_mapping():
    assert bench.reference_for("tech/dark").name == "XSErAHIO3dU.mp4"
    assert bench.reference_for("whiteboard/hand").name == "CptuxfOQE78.mp4"
    assert bench.reference_for("unknown/x").name == "jmtRTzCkomQ.mp4"
    assert bench.reference_for("news/light", {"news": "abc"}).name == "abc.mp4"
    assert bench.reference_for("compare/duo-light").name == "s-lb7yYL6_Y.mp4"


def test_bench_keeps_history_and_voice_options(tmp_path, monkeypatch):
    monkeypatch.setattr(bench, 'BENCH_DIR', tmp_path/'bench')
    monkeypatch.setattr(bench, 'REF_DIR', tmp_path)
    spec = tmp_path/'project.json'
    spec.write_text(json.dumps({'voice':{'pause':.7,'style':'warm'},'scenes':[]}), encoding='utf-8')
    (tmp_path/'jmtRTzCkomQ.mp4').write_bytes(b'reference')
    calls=[]
    def fake_build(path, **kwargs):
        data=json.loads(path.read_text(encoding='utf-8')); calls.append(data)
        mp4=tmp_path/(data['slug']+'.mp4'); mp4.write_bytes(b'video')
        return SimpleNamespace(mp4=mp4)
    monkeypatch.setattr(bench,'build',fake_build)
    monkeypatch.setattr(bench.judge,'ask',lambda parts:'SCORE: 8.5/10\nSpecific feedback')
    bench.bench(['news/light'],spec,pause=0,log=lambda *a:None,voice={'provider':'gemini','name':'Aoede'})
    bench.bench(['realestate/architecture'],spec,pause=0,log=lambda *a:None)
    index=json.loads((tmp_path/'bench'/'results.json').read_text(encoding='utf-8'))
    runs=list((tmp_path/'bench'/'runs').glob('*/manifest.json'))
    assert set(index)=={'news/light','realestate/architecture'} and len(runs)==2
    assert calls[0]['voice']=={'pause':.7,'style':'warm','provider':'gemini','name':'Aoede'}
    assert index['news/light']['score']==8.5 and index['news/light']['mp4_sha256']
    assert not list(tmp_path.glob('bench-*.json'))


def test_failed_build_is_recorded_without_erasing_other_scores(tmp_path,monkeypatch):
    dest=tmp_path/'bench'; dest.mkdir()
    (dest/'results.json').write_text(json.dumps({'news/light':{'score':8.5}}))
    spec=tmp_path/'project.json'; spec.write_text('{}')
    monkeypatch.setattr(bench,'BENCH_DIR',dest)
    def fail(*args,**kwargs): raise RuntimeError('render failed')
    monkeypatch.setattr(bench,'build',fail)
    result=bench.bench(['tech/dark'],spec,log=lambda *a:None)
    index=json.loads((dest/'results.json').read_text())
    assert result[0].score is None and index['tech/dark']['status']=='build_error'
    assert index['news/light']['score']==8.5 and not list(tmp_path.glob('bench-*.json'))


def test_render_only_never_calls_judge(tmp_path,monkeypatch):
    monkeypatch.setattr(bench,'BENCH_DIR',tmp_path/'bench')
    spec=tmp_path/'project.json'; spec.write_text('{}')
    video=tmp_path/'video.mp4'; video.write_bytes(b'video')
    monkeypatch.setattr(bench,'build',lambda *a,**k:SimpleNamespace(mp4=video))
    def forbidden(*a,**k): raise AssertionError('judge must not run')
    monkeypatch.setattr(bench.judge,'ask',forbidden)
    monkeypatch.setattr(bench.judge,'_part',forbidden)
    bench.bench(['news/light'],spec,render_only=True,log=lambda *a:None)
    entry=json.loads((tmp_path/'bench'/'results.json').read_text())['news/light']
    assert entry['score'] is None and entry['status']=='rendered'
