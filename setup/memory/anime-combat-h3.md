---
name: anime-combat-h3
description: "Anime combat goal (user 2026-12-22) — Wan \"Mảnh nắng\" clips judged far below the combat videos the user wants; current plan is KE-HOACH-COMBAT.md (H3 multi-shot 8 s drafts)"
metadata:
  node_type: memory
  type: project
  originSessionId: 0c4a7628-896f-4df4-805d-d29ede9f23f4
  modified: 2026-12-22T14:54:13.798Z
---

On 2026-12-22 the user said the Skyrelay/"Mảnh nắng" Wan clips came out "khá tệ" compared with the combat videos they expect, and no longer wants them reviewed. The target is real 2D anime combat: chained strikes, several camera angles, fast hits.

**Why:** single static contact tests (fist into palm) can pass and still disappoint; the user judges on combat energy.
**How to apply:** follow `research/anime-fight-2026-12-22/KE-HOACH-COMBAT.md` (supersedes steps 1–5 of KE-HOACH-GEN.md): one 8 s, 5-angle sequence per generation, drafts first, stop H3 if no draft shows combat. On 2026-12-22 the user said Codex does the work and Claude manages/reviews: Codex tasks started for the Colab runner (`projects/skyrelay-combat/`) and for the 3 drawings. The Sakuga LoRA is downloaded into the combat/ folder and matches H3 INT8 208/208. Civitai downloads: the user is signed in in their default Chrome, not in the DevTools profile, so open the download URL with Start-Process; the user wants such files fetched without being asked. H3 is the only main model; AnimeGen I2V is a fallback for single shots. GPU/CU rules in [[colab-cu-policy]].

2026-12-22 evening: the user judged the first drawings "nhựa" (plastic: even thick outline, rim light, smooth shading, 3D-looking background) and sent reference videos, five of six labelled Kling 4.5, as the level of anime authenticity they want. They asked for Gojo vs Anya; Claude uses original characters instead (Tép, small and fast, vs Bệ, huge). **How to apply:** draw thin uneven pencil line, two flat tones, matte, painted background; hits need fist-to-camera, ink impact frames, a held pose, then a very wide shot. Whether to pay for a Kling 4.5 test beside H3 was put to the user, answer pending.

2026-12-22 late: the user wants to know whether free local generation can reach the reference level (internal use only). Findings are in KE-HOACH-COMBAT.md, section "Chạy free trên RTX 5070": H3 runs on 12 GB cards per community timings (not yet measured here); JOKER141 Combat Base V2 + Motion Repair V2 fit the INT8 file and are now stacked in jobs 2, 3, 5, 6, 7. The blocker is disk: about 36 GB needed, C and D nearly full; the two Wan 2.2 files in work/skyrelay/local (another session's) could be removed only if the user agrees. The machine has 47.6 GB RAM, and the SSD read at only about 26 MB/s during the Wan test.
