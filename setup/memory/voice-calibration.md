---
name: voice-calibration
description: Gemini Aoede chosen as default because a Gemini-judge A/B (2026-09-08) rated it closest to tramai.net; repo docs now say this is NOT verified — never claim it
metadata:
  node_type: memory
  type: project
  originSessionId: 43608276-702b-4db2-9988-8b76920818a9
  modified: 2026-10-23T00:43:37.684Z
---

**Correction (seen 2026-10-23):** README.md and skills/gen-video/SKILL.md §7 now state the provider/voice match with Trạm AI is unverified and forbid claiming Aoede/Charon is the same voice or "99%". Treat the A/B below as a model judgement that motivated the default, not proof. Empire videos (Oct 2026) actually used Edge HoaiMy/NamMinh; report the real voice from work/<slug>/build.json.

**2026-10-23 Empire voice round 2:** user said Edge HoaiMy "chưa ổn". The key has `gemini-3.8-flash-tts` (GA) with 40 native vi-VN Extended Library voices (ids `vi-vn-tutor-1`…, list cached in research/voice-2026-10-23/gemini-vi-voices.json) and voice design (designed Empire hosts: nữ `voice_w456lqj5k2e9`, nam `voice_5ww5bfb47o5b`; expire 1 yr after last use). Uses the Interactions API (`/v1beta/interactions`), wired into vidgen/tts.py (auto when voice id is vi-vn-*/voice_*). Free tier: 3 req/min, **10 req/day**; no word timestamps (pause-estimate alignment). A/B page output/final/empire-voice-ab/index.html; 6 male library voices not yet sampled (quota).

**Original note (2026-09-08):** A Gemini-judge A/B suggested tramai.net product videos use **Google Gemini TTS voice "Aoede"** (model gemini-3.1-flash-tts-preview, plain text, no style prompt). Verified by rendering the exact transcribed sentence with candidates and having gemini-3.5-flash compare timbre: Aoede plain = "cùng một giọng, 99%"; Edge HoaiMy = different voice (95%); Edge multilingual voices = foreign accent; Sulafat/Kore = different. Their tech video uses a male voice Gemini guessed as Google Cloud vi-VN Neural2-B/Wavenet-B (not verified; Gemini male candidates untested due to quota).
Earlier conclusions in this project ("tramai uses Edge HoaiMy", "male voice 125 Hz") were wrong: pitch measures on music-mixed clips are unreliable and Gemini's first single-clip identification was mistaken.

Quotas seen: gemini-3.1-flash-tts-preview returned 429 after ~24 requests in a day; gemini-3.5-flash judge hits per-minute limits when several requests run in parallel. Free image models return 429 on this key.

gen-video defaults now: voice.provider "auto" → gemini Aoede when GEMINI_API_KEY (continuous whole-script = 1 request/video, model chain 3.1 → 2.5 → Edge HoaiMy fallback), pauses compressed to 0.7 s, voice mastering on, subtitles aligned by sentence pauses (align_by_pauses) or whisper if OPENAI key. FPT.AI provider added (untested, FPT_API_KEY, free 100k chars/month). User rejected installing faster-whisper.
A/B files: output/compare/ (voice-aoede.mp3, video-aoede.mp4, tramai-yt-*.mp3, voices/*.wav).

**Why:** The user's goal was "find the voices tramai uses"; this is the answer and the evidence trail.
**How to apply:** Keep Aoede plain as default; verify the male voice when quota resets (candidates Charon/Puck/Orus/Enceladus/Iapetus/Algenib/Schedar/Alnilam, or Google Cloud). See [[gen-video-plugin-design]].
