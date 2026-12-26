---
name: video-2k10-nguoi-que
description: Stick-figure video for @2k10.vuahocvuachill (slug 2k10-mot-nam-sau, 2026-12-22); standalone canvas engine, voices are drafts, awaiting user verdict
metadata:
  type: project
---

2026-12-22: user sent a Google Doc script plus a sample TikTok and asked for "người que" with illustrations like the sample. Here the sample WAS a style brief ("như video mẫu nhé"), unlike the case in [[fresh-creative-no-anchoring]]. They asked for existing stick-figure skills to be searched first, and for Codex to do the voice in parallel.

Delivered: `output/2k10-mot-nam-sau.mp4` (Quốc Huy Pro), `.ngoc-huyen-2-0.mp4`, `.khong-voice.mp4`. Channel @2k10.vuahocvuachill is an Empire Team channel, brand colour orange. Verdict pending.

**Why:** the engine in `projects/2k10-mot-nam-sau/` is reusable for further stick-figure videos if the user likes it.
**How to apply:** give Codex lines + a timing.json contract (word times on the final WAV) and drive visuals from it; `bash build.sh <voice>` rebuilds in ~30 s. See [[voice-handoff-to-codex]].

2026-12-22, after the first cut the user asked "chưa có logo empire nhỉ": the channel avatar's tiny "Empire Team" text does not count. Any video for an Empire-run channel, even one with its own name and avatar, needs a visible original EMPIRE TEAM logo (used: large lockup on the end shot + crown on the flagpole). See [[empire-logo-crown-flexible]].

2026-12-22 voice feedback: "đổi giọng đi, cái này video truyền động lực mà voice này hơi trêu" — Quốc Huy Pro at 1.08× sounds teasing; it was picked because the user had chosen it for the 62-formula lecture video. **Pick the voice by the video's emotion, not by the last approved voice**; a motivational script needs a warm, sincere voice near 1.0×. Codex asked to audition ~5 warm voices.

2026-12-22 round 2 (feedback relayed from a colleague's chat): voice chosen = **Thiện Minh** (`vieneu-thien-minh`). Logo = **gold crown only, small and cute**, top centre above the captions for the whole video, and also at the end instead of the long EMPIRE TEAM lockup (this supersedes the "large lockup" note above); captions and drawings moved lower (DY=80). They also asked to try a light version: `NEN=sang bash build.sh <voice> <out>` -> `output/2k10-mot-nam-sau.nen-sang.mp4`. Dark vs light verdict pending.

2026-12-22 series continued: user sent Videos 4, 5, 6 and asked for parallel subagents, "làm đẹp và đa dạng càng kiểu càng tốt, style chính vẫn sẽ là người que". One art direction per video: `2k10-no-luc-ao` (notebook vs VR pixel world), `2k10-di-truoc-mot-buoc` (flat landscapes), `2k10-khong-all-in` (papercraft theatre). All voiced by Thiện Minh, exported to `output/<slug>.mp4`, verdict pending. Thiện Minh's usage rights are unconfirmed, so all are internal drafts.

2026-12-22 voice test for `2k10-no-luc-ao`: user agreed to try Quốc Huy Pro on this comic video ("thử đi"); extra cuts `.quoc-huy-pro.mp4` (44 s) and `.thien-minh-nhanh.mp4` (46 s) sent, verdict pending. See [[viral-means-general]].

2026-12-22 final round: user said the effects are already good and little should change ("hiệu ứng đẹp rồi, không cần thay đổi gì nhiều"), and approved three light edits: tighter pauses + ~1.1x voice, statement-style opening lines, ~2 s follow CTA. Finals in `output/final/2k10/video-{1,4,5,6}-*.mp4` (Video 1 also `.nen-sang`); Video 4 uses Quốc Huy Pro, the rest Thiện Minh. Pacing script `work/2k10-mot-nam-sau/nhip.py`. Open: voice rights for both, dark vs light Video 1, tuition poster in Video 6.
**How to apply:** when the user likes the visuals, propose small script/pacing edits, not a remake.

2026-12-22 colleague feedback on the finals of Videos 4, 5, 6 (user: "điều chỉnh lại theo yêu cầu của họ"): **the whole series uses Video 1's black format and fonts**, not one art style per video. Also: Video 4 too busy, simplify and slow down; Videos 5 and 6 music quieter; Video 6 music deep and calm "như video tin tức"; Follow line must be the full script sentence (the short one sounds cut off); "Empire Team" in Video 6 sounded wrong (now voiced as "em pai tim"). New projects `projects/<slug>-den/` (shared scene code `web/chung.js`), exports `output/final/2k10/video-{4,5,6}-*.nen-den.mp4`; verdict pending.
**How to apply:** new 2K10 videos start from a `-den` project: one idea per shot, fades, music around -28 LUFS under a -15.5 voice, full-script CTA. This replaces the "diverse styles" and "~2 s CTA" notes above.

2026-12-22 evening: **Video 1 (dark) was posted on TikTok**; the user's screenshot showed the crown under the search bar and an empty band below the drawing. Measured on that phone (tall, video scaled to height, ~48 px cropped each side), in 1080x1920 coordinates: search bar down to y=219; name/description from y~1620 (repost bubble) or 1718; right button column x>895 from y=905.
Layout now: crown y 255-345, captions centred y~490, ground line y=1500, important content x 60-890. Set in `web/core.js` (SY, GS, zone) plus per-shot `[zoom, shift]` in `web/khung.js`; helpers `work/2k10-mot-nam-sau/{do-khung,do-mep-tren,soi-tiktok}.py`. Exports `*.v2.mp4` in `output/final/2k10/`, same audio.
**How to apply:** use this zone for every new vertical video and check frames with the TikTok overlay (`soi-tiktok.py`) before exporting. Compare [[mai-video-safezone-green]].
