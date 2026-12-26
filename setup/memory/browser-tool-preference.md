---
name: browser-tool-preference
description: For web research the user wants Chrome DevTools MCP (mcp__chrome-devtools__*) instead of the Claude-in-Chrome extension
metadata:
  node_type: memory
  type: feedback
  originSessionId: 43608276-702b-4db2-9988-8b76920818a9
  modified: 2026-10-22T20:05:01.734Z
---

When I tried to start the Claude-in-Chrome extension (tabs_context_mcp) on 2026-10-23, the user rejected it and said "có thể dùng gg dev tool" — use the Chrome DevTools MCP tools instead.

**Why:** User's explicit choice of browser tooling.
**How to apply:** Default to mcp__chrome-devtools__* (new_page, evaluate_script, take_screenshot) for browsing/scraping in this project. TikTok tip that worked: hook fetch/XHR via navigate_page initScript to capture /api/post/item_list responses while scrolling (full stats incl. saves/shares, ASR caption URLs); yt-dlp needs curl_cffi impersonation and still gets blocked after a few profile requests; TikTok video pages don't play when logged out. See [[empire-tiktok-direction]].
