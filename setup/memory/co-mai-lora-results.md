---
name: co-mai-lora-results
description: "Cô Mai LoRA runs C (23 min) and D (127 min) on 2026-11-19 — what improved, what regressed, gate noise, lost C weights"
metadata:
  node_type: memory
  type: project
  originSessionId: b39f4d56-7d63-4bbf-b4bc-1b95dc406c6f
  modified: 2026-11-19T16:18:58.314Z
---

Codex trained cô Mai VoxCPM2 LoRA on Colab L4 on 2026-11-19 (report: D:\AI\VoiceStudio\outputs\lora-co-mai\BAO-CAO-CODEX.md; both runs cost 5.94 CU).
- C (23 min, 250 steps): notebook gate rejected it because one test sentence (vi_tones) CER was 0.045 against a base of 0.021 (tolerance +0.015). That is noise level: the same sentence's base CER is 0.082 in D. Blind test was still good (ECAPA 0.780 vs zero-shot 0.697). **C weights were not kept** because the Codex md said not to keep failed-run weights.
- D (127 min, 600 steps, best step 288): passed the gate. On the 39 s lecture script with `--pause-scale 0.45 --no-level`:
  - sentence-final pitch fall dropped 2.85→1.86 semitones (real is −0.5..+1);
  - likeness to held-out Unit 2 was unchanged (0.708 vs 0.707);
  - three new tone slips heard by Whisper (tường→tưởng, lùi→lui, đề→để), not yet checked by ear.
- More data (D) did not beat C, so the bottleneck is likely transcript quality (tones, missing punctuation), not minutes.

**Why:** these results set the next step for the co-mai voice.
**How to apply:**
- Next Codex task should keep the closest-candidate weights even when the gate fails, so the user can listen.
- Consider retraining C, or cleaning transcripts, before any longer run.
- The user's ear overrides these scores. See [[voice-calibration]].
