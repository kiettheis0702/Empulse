"""Read-only script checks, with the same chunks and mode as synthesis."""
import json

import pytest

from voicecard.card import Rights, VoiceCard, save_card
from voice_studio import cli, dubbing
from voice_studio.engines.base import SynthesisConfig
from voice_studio.normalizer import VietnameseTextNormalizer
from voice_studio.tests.test_voice_config import client


@pytest.fixture
def check(tmp_path):
    save_card(tmp_path, VoiceCard("v", status="certified", rights=Rights(commercial_ok=True),
                                  known_issues=["thủng → thùng"]))
    (tmp_path / "v/profile.json").write_text('{"extra":{"rights_confirmed":true}}')

    def run(text, **kwargs):
        from voice_studio.script_check import check_script
        return check_script([("intro", text)], voice_id="v", voices_dir=tmp_path, **kwargs)

    return run


@pytest.mark.parametrize("word", ["did", "WON’T", "did not", "isn't", "DOES", "were"])
def test_only_short_grammar_in_continuation_blocks(check, word):
    text = f"Khi viết câu này thì đưa <en>{word}</en> lên đầu câu."
    report = check(text)
    assert not report.ok
    issue, = report.issues
    assert (issue.code, issue.severity, issue.scene_id) == ("LONE_ENGLISH", "error", "intro")
    assert word in issue.excerpt and issue.excerpt in text
    assert issue.suggestion and issue.suggestion != issue.excerpt
    assert check(issue.suggestion).ok
    assert check(text, config=SynthesisConfig(bilingual_mode="unified_ref")).ok


@pytest.mark.parametrize("text, code, excerpt", [
    ("<en>Someday.</en>", "LONE_ENGLISH", "Someday"),
    ("Đây là cách mình dùng <en>board</en> trong câu.", "LONE_ENGLISH", "board"),
    ("Ví dụ: <en>I will visit you tomorrow.</en>", "SHORT_LEAD", "Ví dụ"),
    ("Ví dụ: <en>Come here.</en>", "SHORT_LEAD", "Ví dụ"),
    ("Kỳ thi V-ACT", "UNREAD_ACRONYM", "V-ACT"),
    ("Ổ cứng NVMe", "UNREAD_ACRONYM", "NVMe"),
    ("thời gian 2:45", "AMBIGUOUS_NUMBER", "2:45"),
    ("Cột mốc 100M", "AMBIGUOUS_NUMBER", "100M"),
    ("Lúc 19:30, thời lượng 2:45", "AMBIGUOUS_NUMBER", "2:45"),
    ("Theo Zeigarnik", "FOREIGN_NAME", "Zeigarnik"),
    ("Nhiệt độ −5 độ", "SYMBOL_DROPPED", "−"),
    ("Cẩn thận 💥 nhé", "SYMBOL_DROPPED", "💥"),
    ("Túi bị thủng.", "KNOWN_ISSUE", "thủng"),
])
def test_diagnostics(check, text, code, excerpt):
    report = check(text)
    assert report.ok
    issue, = report.issues
    assert (issue.code, issue.severity) == (code, "info" if code == "FOREIGN_NAME" else "warning")
    assert excerpt in issue.excerpt and issue.excerpt in text and issue.suggestion != issue.excerpt
    if code == "UNREAD_ACRONYM":
        assert json.loads(issue.suggestion)[excerpt]


@pytest.mark.parametrize("text", [
    "Đi với tốc độ 54 km/h lúc 7h30.", "Lúc 19:30, đạt 100M view.",
    "THPT, HSA và <en>NVMe is fast.</en>", "Ví dụ như sau: <en>I will help you.</en>",
    "Ở đây ta dùng: <en>did not, or didn't.</en>", "Tập 1-3, x² và √9, ±5 và x = -3.",
    "Hôm nay trời nắng đẹp, chúng ta đi dạo nhé!",
])
def test_clean(check, text):
    assert check(text).issues == []


@pytest.mark.parametrize("text", ["Google", "Empire Team", "IELTS", "đưa <en>did</en> lên đầu câu",
                                  "Ví dụ: <en>I will help you.</en>"])
def test_engine_modes(check, text):
    cfg = SynthesisConfig(engine="vieneu")
    report = check(text, config=cfg)
    assert all(i.code not in ("LONE_ENGLISH", "SHORT_LEAD") for i in report.issues)
    assert report.chunks[0]["mode"] == "vieneu"
    if "<en>" not in text:
        assert all(i.code != "LONE_ENGLISH" for i in check(text).issues)


def test_voice_dictionary_and_custom_normalizer(check, tmp_path):
    path = tmp_path / "lexicon.json"
    path.write_text('{"Zeigarnik":"Dai ga ních","V-ACT":"Vi ác","thủng":"thủng"}', encoding="utf8")
    norm = VietnameseTextNormalizer(path)
    assert not check("Zeigarnik, V-ACT và thủng", normalizer=norm).issues


def test_uncertified_and_unconfirmed(check, tmp_path):
    save_card(tmp_path, VoiceCard("v"))
    report = check("Xin chào.")
    assert report.ok
    assert {(i.code, i.severity) for i in report.issues} == {("NOT_CERTIFIED", "info"), ("RIGHTS", "info")}


def test_sandwich_dub_wording(check):
    text = "<en>come down with</en> là bị ốm <en>He came down with the flu.</en>"
    message = ("Mở câu bằng Tiếng Anh rồi kẹp cụm Việt ngắn 'là bị ốm' trước câu Tiếng Anh dài dễ bị kéo giọng lơ lớ. "
               "Khuyên đổi sang cấu trúc 2 vế '[Cụm Việt >= 3 từ] <en>[Cụm Anh]</en>' để kích hoạt bilingual_splice.")
    assert "[a] " + message in dubbing.audit_cues([dubbing.CueEntry("a", 0, 10, text)]).warnings
    issue, = check(text).issues
    assert (issue.code, issue.message, issue.excerpt) == ("EN_SANDWICH", message, text)
    assert not check(issue.suggestion).issues
    assert not check("<en>come down with</en> có nghĩa là bị ốm <en>He came down with the flu.</en>").issues


def test_lint_cli(check, tmp_path, monkeypatch, capsys):
    monkeypatch.setattr(cli, "VOICES_DIR", tmp_path)
    txt = tmp_path / "script.txt"
    txt.write_text("54 km/h")
    assert cli.main(["lint-script", "v", str(txt)]) == 0
    assert json.loads(capsys.readouterr().out)["issues"] == []
    project = tmp_path / "project.json"
    project.write_text(json.dumps({
        "scenes": [{"narration": "Xin chào."}, {"id": "abc", "narration": "đưa <en>did</en> lên đầu câu"}],
        "hook_variants": [{"id": "b", "narration": "Kỳ thi V-ACT"}],
    }))
    assert cli.main(["lint-script", "v", str(project)]) == 2
    report = json.loads(capsys.readouterr().out)
    assert not report["ok"]
    assert [c["scene_id"] for c in report["chunks"]] == ["s1", "abc", "hook_b"]
    assert [c["index"] for c in report["chunks"]] == [0, 1, 2]
    assert report["issues"][0]["scene_id"] == "abc"


def test_check_api(client):
    def post(**kwargs):
        return client.post("/v1/text/check", json=dict(voice="my-mic", **kwargs))

    assert post(text="54 km/h").json()["ok"]
    body = post(scenes=[dict(id="a", text="đưa <en>did</en> lên đầu câu")]).json()
    assert not body["ok"]
    assert body["chunks"][0]["scene_id"] == "a"
    for invalid in [{}, {"text": " "}, {"scenes": []}, {"scenes": [{"id": "a", "text": ""}]},
                    {"text": "a", "scenes": [{"id": "b", "text": "b"}]}, {"text": r"D:\private\file"}]:
        assert post(**invalid).status_code == 422


@pytest.mark.parametrize("text", ["Từ 2010 - 2011", "100M USD", "The phone is ringing.",
                                   "Định luật II Newton", "Ví dụ: <en>I will help you.</en> Tôi sẽ giúp bạn."])
def test_ordinary_phrases(check, text):
    assert check(text).issues == []


@pytest.mark.parametrize("excerpt", ["WON’T", "did   not", "<en>did   not</en>", "<en>did</en> <en>not</en>",
                                      "<en>did, not</en>"])
def test_original_excerpt_and_no_acronym_double_count(check, excerpt):
    text = f"Chúng ta sẽ học cách dùng {excerpt} trong những câu sau."
    issue, = check(text).issues
    assert (issue.severity, issue.excerpt) == ("error", excerpt)
    assert check(text.replace(excerpt, issue.suggestion)).ok


def test_preserve_spacing_and_punctuation(check):
    text = "Ví dụ:  <en>I   am here.</en>"
    issue, = check(text).issues
    assert issue.excerpt == text


def test_known_terms_from_scoped_rules(check):
    from voice_studio.lexicon import Entry, Lexicon
    rules = Lexicon(version=1, entries=(
        Entry(pattern="V-ACT", replacement="Vi ác", scope="project:demo"),
        Entry(pattern="thủng", replacement="thủng", scope="voice:v"),
    ))
    norm = VietnameseTextNormalizer(project="demo", rules=rules)
    assert not check("V-ACT và thủng.", normalizer=norm).issues


def test_api_voice_and_project_scope(client):
    client.post("/v1/lexicon", json=dict(pattern="V-ACT", replacement="Vi ác", scope="project:demo")).raise_for_status()
    payload = dict(voice="Hải Đăng", project="demo", text="Kỳ thi V-ACT")
    body = client.post("/v1/text/check", json=payload).json()
    assert body["chunks"][0]["mode"] == "vieneu"
    assert "Vi ác" in body["chunks"][0]["normalized_text"]
    assert not any(i["scene_id"] or i["code"] == "UNREAD_ACRONYM" for i in body["issues"])


def test_filtered_symbol_only(check):
    issue, = check("💥").issues
    assert (issue.code, issue.excerpt) == ("SYMBOL_DROPPED", "💥")


def test_negative_and_plus_minus_are_separate(check):
    issue, = check("Đo được −3 ± 2 độ.").issues
    assert (issue.code, issue.excerpt) == ("SYMBOL_DROPPED", "−")


def test_no_silent_loss_when_sandwich_has_a_tail(check):
    text = "<en>come down with</en> là bị ốm <en>He came down with the flu</en> nghĩa là cậu ấy bị cúm."
    issue, = check(text).issues
    assert "nghĩa là cậu ấy bị cúm." in text.replace(issue.excerpt, issue.suggestion)
