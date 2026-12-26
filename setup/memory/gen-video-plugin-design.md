---
name: gen-video-plugin-design
description: State and key design decisions of the gen-video Claude Code plugin built in this folder (Python vidgen pipeline, edge-tts, Playwright+Chrome render, HTML templates, Premium-level feature set)
metadata:
  type: project
---

Built 2026-09-07. v0.1 = core pipeline + 4 templates; v0.2 (same day, user asked for tramai.net "Premium" features) =
22 scene kinds, media sources (Pexels photo/video, Pollinations/Gemini AI images, website screenshots, local files),
TTS providers edge/gemini/openai, voice envelope for waveforms, runtime helpers (VG.icon Lucide, VG.draw, VG.lineChart/barChart,
VG.map world atlas, VG.countUp, VG.amp), CLI commands batch/compose/music add/new-template/voices/shot, and a 45-template library (all smoke-tested in Chrome by tests/test_templates_smoke.py)
written by 6 parallel subagents (news, realestate, tech, finance, sports, auto, health, beauty, education, entertainment, travel,
geo, cinematic, podcast, mindful, story, whiteboard, compare).

Key files: `vidgen/` pipeline; `templates/_shared/{runtime.js,base.css,icons.js,world.js,fonts}`; `skills/gen-video/` (SKILL.md +
references: project-schema, writing-script, template-authoring, creative-contract), mirrored into `.claude/skills/`;
`projects/showcase-kinds/project.json` = one scene per kind with cached voice (use it to test any template via compose + snap).

Decisions worth remembering:
- Edge TTS endpoint often refuses the first few connections ("NoAudioReceived") then works; synthesize() retries 8x with backoff. Cache in `work/_tts-cache` (v0.1 key layout kept for edge).
- Render = Playwright + installed Chrome (`channel="chrome"`), `window.__seek(t)` per frame pauses CSS/WAAPI animations; only keyframe animations are deterministic. ~24 fps render speed here.
- Music beds are loudnorm'ed to -18 LUFS then scaled by music.volume (default 0.3) and side-chain ducked.
- Pollinations image API works keyless (~5 s/image, no watermark with nologo=true); rate-limited, retried with backoff.
- Bash heredocs with certain Python content failed to parse once in this environment; Write tool used for large files.

**Why:** Non-obvious operational facts a future session would otherwise rediscover.
**How to apply:** Keep the runtime contract stable when adding templates; test templates with the showcase project; suspect Edge flakiness before code when TTS fails. See [[tramai-clone-goal]].

- Voice: user found Edge per-scene synthesis less natural than tramai.net samples. Added continuous mode (whole script in one TTS call, cut per scene at pauses; `voice.continuous`, default on) and A/B files in output/compare/. Tramai likely uses Gemini/Google TTS + STT (their copy says "nhiều giọng", "phụ đề từ nhận dạng giọng nói"). Untested: Gemini TTS needs a key.
- Voice calibration 2026-09-08: measured tramai product videos = male voice F0 ~120-130 Hz, pauses ~0.4 s, intonation sd 6 st. Defaults now NamMinh pitch -20Hz, continuous read joined by spaces, compress_pauses to 0.42 s (`voice.pause`). Edge intonation (3.7 st) cannot match theirs; needs Gemini TTS (key) for expressiveness. A/B files in output/compare/.

2026-09-08 MoneyPrinterTurbo review: adopted Pixabay stock provider (PIXABAY_API_KEY, fallback after Pexels), NVENC auto-encode (no speed gain: bottleneck is Chrome screenshot capture ~19-24 fps, not encoding), subtitle stroke var, VG.broll helper (multi-clip b-roll switching per sentence). Rejected/deferred: their stock-footage-collage core (we do HTML motion graphics), faster-whisper (user declined install), Lyria music (429 on free key), Streamlit WebUI (agent-driven UX instead).
