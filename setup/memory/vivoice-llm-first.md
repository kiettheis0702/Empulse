---
name: vivoice-llm-first
description: "User direction 2026-12-22: ViVoice's main user is an AI agent, so ViVoice itself should absorb whatever it can do reliably (lint, phonetics, English check) to make later LLM voice runs easier and more accurate"
metadata:
  type: project
---

2026-12-22 the user said most voice will be produced by an AI using the voice bank and adjusting it, and "những gì có thể làm tốt ở vivoice này thì nên làm tốt để đỡ cực cho llm gen sau này, độ chính xác lớn hơn".

**Why:** voice lessons live in memories and per-video CODEX-VOICE.md runbooks, so every run redoes them by hand.
**Scope (user correction, 2026-12-22):** "đích đến kh phải kênh mai tiếng anh nhé tool này tôi build để dùng chung cho bất kì video gen nào". Never frame ViVoice goals, defaults, names or acceptance tests around one channel; Mai is only one test case. Test across topics (math, physics, admissions, tech, history, entertainment, English) and several voices.

**How to apply:** prefer deterministic rules and machine-readable output in ViVoice over UI-only features or an LLM "Enhance" button. The LLM keeps only what needs meaning (emphasis, pauses, wording).

CPU check on master 5572fbd, 2026-12-22 (no audio made):
- `lint-script` gives no warning for the lines that failed before: lone `<en>did</en>`, "Ví dụ: <en>….</en> Có nghĩa…" (Vizu), "<en>Someday.</en>".
- Untagged WON'T is normalised to "vê kép ô nờ't"; in "did not" only "did" is tagged.
- Lexicon entries WILL→Guyl, WON'T→Guôn work, leave `<en>` text alone, and `align.py` builds subtitles from the raw text, so the hand-made MAP in kit.js should be unnecessary (not yet tested on audio).
- `probe_english_spans` runs after the retry loop and skips spans under 3 words.
- `known_issues` of ngoc-huyen-2-0 is empty.

Detailed plan written 2026-12-22 at the user's request: `docs/superpowers/plans/2026-12-22-vivoice-llm-first.md` (rewritten the same day to be channel-neutral: 10 tasks, `voice.terms` + optional topic packs in project.json, no channel profile; not committed, awaiting review before Codex starts). Extra findings: `_studio_fingerprint` in vidgen/tts.py omits `state/lexicon.json`; vidgen silently falls back to Edge. Baseline: voice_studio 580, vidgen 226 passed. Related: [[voice-lone-english-words]], [[voice-phonetic-spellings]], [[voice-handoff-to-codex]].

General readings that are wrong at 5572fbd (text check): π in "S = πr²", α/ω alone, minus in "-ω²x", "Định luật II", "5 N", "S.h", TCN, HSA/TSA, M-TP, 100M. All 51 projects had been phoneticised by hand (V-ACT → "vi ây xi ti"), each with its own subtitle map.

**State 2026-12-22 (18:58):** tasks G1-G9 merged in `feat/vivoice-llm-first` (c5a6498, not pushed). Left: user marks 30 clips in `output/qa/en-probe-2026-12-22/index.html`, then `en_probe_calibrate DIR --labels FILE`; `EN_SPAN_RETRY` stays False until >=80% caught and <=15% false alarms; then real-voice acceptance (G10), QA, PR to master (before the studio branch).
