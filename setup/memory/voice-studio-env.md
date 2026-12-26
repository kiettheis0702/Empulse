---
name: voice-studio-env
description: "D:\\AI\\VoiceStudio\\.venv has no pip and package installs into it were denied (2026-11-18); ECAPA speaker check is a torch port, not speechbrain"
metadata:
  node_type: memory
  type: reference
  originSessionId: b39f4d56-7d63-4bbf-b4bc-1b95dc406c6f
  modified: 2026-12-19T15:28:45.416Z
---

- `D:\AI\VoiceStudio\.venv` (Python 3.12, torch 2.10 cu128) has no pip; `uv pip install --python ...` into it was blocked by the auto-mode classifier on 2026-11-18. Prefer porting small code over adding dependencies; if a package is truly needed, ask the user first.
- Speaker similarity in `voice_studio/speaker.py` is a plain-torch port of SpeechBrain ECAPA-TDNN loading the cached `speechbrain/spkrec-ecapa-voxceleb` checkpoint (cache has no `refs/main`, so it scans `snapshots/*`). Parity vs real speechbrain was exact (cos 1.000000).
- `resemble-perth` is not installed, so VieNeu's watermark (now on by default) is a no-op until `vieneu[watermark]` is installed.
- Voice-bank provenance: `vieneu-*` presets were labelled CC BY-NC locally, but on 2026-12-19 the VieNeu v3 Turbo HF card said Apache-2.0 incl. presets, commercial use OK (author's consent claim only; presets "Ngọc Huyền"/"Phạm Tuyên" share names with a Vbee voice / a public figure, keep internal). Installed vieneu 3.8.4 has 25 Turbo presets, bank had 14. Plan: docs/KE-HOACH-KHO-GIONG-2027.md. `vbee-*`/`ngoc-huyen-*` cloned from Vbee demos, `auto-7501…` from a third-party TikTok; see [[voice-calibration]].
