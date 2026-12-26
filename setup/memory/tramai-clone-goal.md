---
name: tramai-clone-goal
description: User wants a Claude Code plugin/skill that turns an idea/script into a finished Vietnamese voice-over video, modeled on tramai.net's video products
metadata:
  type: project
---

On 2026-09-07 the user asked for a Claude Code skill/plugin that reproduces what tramai.net sells: give an idea or script, get back an MP4 with AI voice, subtitles, animation and music. They care about the video products, not the website.

Research findings (2026-09-07):
- Trạm AI = a downloadable project folder opened in Claude/Cursor/Codex; command is `/gen-video --template <category/name> <idea|script|article URL>`. Templates named like `news/real-estate-civic-light`, `creative/spatial-flow-sfx`.
- Output: 9:16 vertical editorial motion-graphics videos (HTML/CSS animation rendered locally), Vietnamese TTS ("giọng miễn phí"), karaoke subtitles with highlighted keyword, source-credited photos (Pexels API + article images), background music + transition SFX. ~50 templates by industry (news, real estate, tech, cinematic/philosophy, whiteboard hand-drawn, character comparison, geopolitical map, math lesson, podcast waveform, sports, travel, finance, education).
- Sample videos: YouTube channel @tramaivn.

**Why:** Sets the target look/feel and the CLI shape for the plugin being built in this folder.
**How to apply:** Keep the same UX (one command + template + idea), Vietnamese-first voice, 9:16 default, local render. See [[gen-video-plugin-design]] once written.
