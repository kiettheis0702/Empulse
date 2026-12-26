---
name: tiktok-safe-zone
description: Measured TikTok safe zone (app + phone web link view) for all vertical videos; supersedes older per-project numbers
metadata:
  type: feedback
---
Content incl. crown: x 72–890, y 306–1400 (1080x1920 canvas); last caption line ends at y ≤ 1380; right column x>895 blocked from y≈754. Backgrounds and photos still bleed to the full frame.

**Why:** 2026-12-24 user looked at posted Video 7 and asked to fix the safe zone. Opened from a shared link on a phone, TikTok crops the 9:16 video to y 149–1771, header covers to y≈296, account name starts at y≈1402. The older zone (captions to y 1502) was measured from the app only (search bar to 219, name from ~1620).
**How to apply:** use it for new vertical videos from the start. In [[bac-ho-7-moc]] and [[asean-6-moc]] it is done by the SK/SX/SY transform in `web/core.js`; `soi.py` draws both overlays. Real check: open a posted video in Chrome DevTools phone emulation (412x915), reload, insert a frame as an img after the video element, screenshot.
