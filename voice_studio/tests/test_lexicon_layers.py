import voice_studio.normalizer as normalizer_mod
from voice_studio.normalizer import VietnameseTextNormalizer

def test_lexicon_layer_order(tmp_path, monkeypatch):
    (tmp_path / "custom_lexicon.json").write_text('{"Simpson": "xim xơn", "R": "e"}', encoding="utf-8")
    voice, proj = tmp_path / "v.json", tmp_path / "p.json"
    voice.write_text('{"R": "e rờ", "pi": "pi"}', encoding="utf-8")
    proj.write_text('{"pi": "bi"}', encoding="utf-8")
    monkeypatch.setattr(normalizer_mod, "STUDIO_DATA_ROOT", tmp_path)
    monkeypatch.setenv("VOICE_STUDIO_LEXICON", str(proj))
    n = VietnameseTextNormalizer(); n.set_voice_lexicon(voice)
    out = n.normalize("Simpson R pi", auto_en=False).vieneu_text.lower()
    assert "xim xơn" in out and "e rờ" in out and "bi" in out


def test_project_env_no_longer_drops_channel_lexicon(tmp_path, monkeypatch):
    monkeypatch.setattr(normalizer_mod, "STUDIO_DATA_ROOT", tmp_path)
    (tmp_path / "custom_lexicon.json").write_text('{"Simpson":"xim xơn"}', encoding="utf-8")
    monkeypatch.setenv("VOICE_STUDIO_LEXICON", str(tmp_path / "other"))
    assert "xim xơn" in VietnameseTextNormalizer().normalize("Simpson", auto_en=False).vieneu_text.lower()


def test_voice_lexicon_hot_reload_on_mtime(tmp_path):
    n = VietnameseTextNormalizer()
    v = tmp_path / "v.json"
    n.set_voice_lexicon(v)
    for word in ["một", "hai"]:
        v.write_text('{"ABC":"' + word + '"}', encoding="utf-8")
        assert word in n.normalize("ABC", auto_en=False).vieneu_text.lower()
        v.unlink()
        assert word not in n.normalize("ABC", auto_en=False).vieneu_text.lower()


def test_missing_voice_lexicon_is_noop(tmp_path):
    n = VietnameseTextNormalizer()
    before = n.normalize("Lớp 9", auto_en=False).vieneu_text.lower()
    n.set_voice_lexicon(tmp_path / "missing")
    assert n.normalize("Lớp 9", auto_en=False).vieneu_text.lower() == before


def test_vietnamese_grouped_millions_and_versions():
    n = VietnameseTextNormalizer()
    out = n.normalize("Số 1.234.567 có mấy chữ số?", auto_en=False).voxcpm_text
    assert "triệu" in out and "nghìn" in out and "chấm" not in out
    assert "chấm" in n.normalize("Phiên bản 3.12.4", auto_en=False).voxcpm_text
