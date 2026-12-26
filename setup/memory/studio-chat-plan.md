---
name: studio-chat-plan
description: 2026-12-22 user wants the ViVoice web UI to become a place to chat and make any video; engines Claude/Codex/Antigravity, user mainly uses Claude
metadata:
  type: project
---

User (2026-12-22): rework the current UI so they can chat there to make videos and other work "thay vì tôi chat bình thường"; "linh hoạt dùng codex claude hay anti đều được, dù chính tôi sẽ dùng claude" ("anti" = Google Antigravity, CLI `agy`).

Plan: docs/superpowers/plans/2026-12-22-studio-chat-lam-video.md (new package `studio_app` on port 8010, React app in voice_studio/web). Written 2026-12-22, approved; runs in parallel with [[vivoice-llm-first]].

Tested on this machine 2026-12-22: `claude -p` stream-json, `codex app-server`, `agy acp` all stream and can be interrupted. `agy` wrote a file without asking permission. `claude -p` with plan sign-in uses plan limits, but an ANTHROPIC_API_KEY in the environment would be billed.

**Why:** the user does not want to depend on a terminal or T3 to make videos.
**How to apply:** keep it general for any video, one port, local only.

**Status 2026-12-22:** user approved both plans ("phân cho codex swarm làm đi"). Wave 1 delegated via T3 (gpt-6.3-astra high, worktrees): g1-reading-rules (base feat/vivoice-llm-first 421d4fc), s1-chat-backend and s2-policy (base feat/studio-chat d667624). Claude integrates each wave into the feat/ branches; user tries the app after wave 2 and wave 3.

**State 2026-12-22 (19:50):** waves 1+2 and S8 (Codex, Antigravity) merged in `feat/studio-chat` (92e1c0a, not pushed). Live-tested with all three engines: edit + draft build, message during a build, Stop during a build, image attachment, automatic follow-up, final 1080x1920 build (project `thu-bau-troi-xanh`, throwaway). Next: user's trial on port 7890 (`python -m studio_app --port 7890 --repo <main checkout>`, stops after 2 h); S6/S7 wait for that feedback; then S9-S11, QA, PR to master after the voice branch. Integration worktree: `gen-video-int-studio` (remove after merge).
Gotcha: Codex app-server merges `mcp_servers={}` with the user's config, and a per-thread `features` table replaces the CLI one. Without per-server `enabled=false` plus `features.plugins/apps=false`, a chat could reach the user's 885 connected-app tools and desktop control. The engine now refuses to run if any non-Studio tool is listed.
Gotcha: Claude CLI `--permission-mode manual` runs Read/Grep/`cat .env` WITHOUT asking; the engine must pass `permissions.ask`/`deny` rules through `--settings`.
