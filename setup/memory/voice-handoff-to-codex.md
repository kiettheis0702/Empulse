---
name: voice-handoff-to-codex
description: "User has Codex generate the voice; Claude delivers the voice script + an MD runbook, and builds a 10s visual test with a temporary Edge voice"
metadata:
  node_type: memory
  type: feedback
  originSessionId: ec63996f-ebd3-4d8b-b7f2-5b3271ca10bd
  modified: 2026-12-07T15:31:06.442Z
---

2026-12-07, Video 3 Mai Tiếng Anh (thì quá khứ tiếp diễn, slug `mai-qktd`): "phần voice chỉ cần cho kịch bản kèm md làm tôi cho codex gen, phân tích trước xong gen cho tôi 10s xem thử".

**Why:** the user splits the work: Claude does analysis, script and visuals; Codex runs the GPU voice job (ViVoice ngoc-huyen-2-0).

**How to apply:** for these videos, do not run the studio voice yourself. Deliver `PLAN.md`, `VOICE-SCRIPT.md` and `CODEX-VOICE.md` in the project. The narration in `project.json` stays the source of truth. Add placeholder `custom/<id>.html` files so Codex can run `vidgen compose` / `build --preview` (voice is cached in `work/_tts-cache` by text, so the later real build reuses it). Watch for one thing: vidgen silently falls back to Edge if studio fails, so the runbook must make Codex check `build.json` tts.provider. The 10s test uses a separate `preview10.json` with an Edge voice, labelled as a temporary voice. 
2026-12-07 later: the user said the delivered voice "nghe khá tệ, không được như các video trước". Cause: Codex did not build on the real voice. It cut the ngoc-huyen voice (natural 153.8 s at 1.15×) into 45 pieces, regenerated some, and time-stretched each piece (0.77–1.25×) to fit the Edge draft's 180.5 s timeline. It then muxed the result onto the draft video, frame-identical to Claude's Edge draft `mai-qktd-draft.mp4`. That is double WSOLA, uneven tempo, broken prosody and timbre jumps. Video 2 sounded fine because it was built straight from `vidgen build` on the studio voice. So: never leave an Edge full-length draft lying around as if it were a timeline, and the runbook must forbid stretching, splicing or re-muxing the voice onto any existing video. The final MP4 comes only from `vidgen build project.json`, where the visuals follow the voice. See [[mai-video-safezone-green]], [[voice-lone-english-words]], [[subtitle-no-orphans]].
