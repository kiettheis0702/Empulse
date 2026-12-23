from PIL import Image, ImageDraw
import pytest

from vidgen.animatic import render_animatic_panel


@pytest.mark.parametrize("has_audio,production_status,kind,badge", [
    (False, "ready_local", "image", "Chưa có giọng đọc"),
    (True, "ready_local", "image", None),
    (True, "needs_ai_gen", "sketch", "Chờ tạo video AI"),
    (True, "needs_shoot", "sketch", "Chờ quay"),
    (True, "sketch_placeholder", "sketch", "Phác thảo"),
])
def test_labels_and_missing_visual(tmp_path, monkeypatch, has_audio, production_status, kind, badge):
    image = tmp_path / "photo.png"
    Image.new("RGB", (32, 64), "#EEE").save(image)
    labels = {}
    original = ImageDraw.ImageDraw.text

    def capture(draw, xy, text, **kwargs):
        labels[text] = (xy, kwargs)
        return original(draw, xy, text, **kwargs)

    monkeypatch.setattr(ImageDraw.ImageDraw, "text", capture)
    render_animatic_panel(tmp_path / "panel.png", width=540, height=960, brand_mode="empire",
                          revision_id="v1", scene_index=1, scene_total=7, scene_id="hook",
                          scene_title="23 người.\nTrùng sinh nhật?", visual_note="", continuity_note="",
                          visual_kind=kind, image_path=image if kind == "image" else None,
                          cue_index=0, cue_total=4, cue_text="Lời một.", full_narration="Dài " * 100,
                          scene_progress=.25, has_audio=has_audio, production_status=production_status)
    expected = {"EMPIRE", "Cảnh 1 trên 7", "23 người.", "Trùng sinh nhật?", "Lời đọc", "“Lời một.”"}
    if badge:
        expected.add(badge)
    if kind == "sketch":
        empty = "Chưa mô tả hình cho cảnh này."
        expected.update({"Hình sẽ vẽ", empty})
        (x, y), style = labels[empty]
        assert x == 270 and 425 <= y <= 428 and style["anchor"] == "mm"
        assert style["fill"] == labels["Cảnh 1 trên 7"][1]["fill"]
    assert set(labels) == expected
