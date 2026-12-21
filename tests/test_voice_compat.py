"""Public voice helpers available before the package split (eccc666)."""


def test_legacy_voice_imports():
    from vidgen import studio_voices
    from voice_studio import voice_config
    from voicecard import card, resolve
    from voicecard import studio_voices as shortcuts

    for name in ("Tuning", "load_card", "alias_index", "normalize_alias", "valid_id"):
        assert getattr(studio_voices, name) is getattr(card, name)
    for name in ("default_pause_scale", "native_vieneu_preset", "project_overrides", "settings",
                 "shortcut_engine", "studio_shortcut", "studio_voices_dir"):
        assert getattr(studio_voices, name) is getattr(shortcuts, name)

    for name in ("Tuning", "load_card", "has_card"):
        assert getattr(voice_config, name) is getattr(card, name)
    for name in ("DUB_TEMPO", "ResolvedVoice", "Selection", "Source", "resolve_voice"):
        assert getattr(voice_config, name) is getattr(resolve, name)
    assert voice_config.studio_shortcut is shortcuts.studio_shortcut
    assert callable(voice_config.build_synthesis_config)
