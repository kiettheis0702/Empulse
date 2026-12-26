# How six viral AI anime fights (plus one Reel) were actually made

Checked 2026-12-23. Labels: **[AUTHOR]** = the poster's own claim, **[MEASURED]** = measured here from the public video file with ffmpeg and contact sheets, **[INFERENCE]** = reasoning on top of those.

All six X videos were downloaded from their public media URLs (via api.fxtwitter.com, no login) and viewed as contact sheets: 4 frames per second for four of them, 6 for Anya vs Gojo, 2 for God Valley. Nothing was listened to: audio findings are loudness measurements. The Instagram Reel was not viewed again; its numbers come from the local notes of 22/12.

## What did each author publish about the method?

### Takeaway
None of the six published the full prompt, reference images or cost. The common pattern in the claims is one long, shot-by-shot prompt sent to a model that makes up to 45 seconds with cuts and sound in a single generation. The claims about "two prompts" and "one try" are unverified and leave out failed or blocked runs.

### Cited Findings

**1. One Piece 1199, @FotachuARGUY** (4,281,351 views at check)
- [AUTHOR] "took me about 20 minutes and two prompts" — [post](https://x.com/FotachuARGUY/status/2132541064301199803)
- [AUTHOR] "Hey, it's paid only, and I used a gigantic chinese prompt + start / end frame with my references" — [reply, 15 Dec](https://x.com/FotachuARGUY/status/2132755526815506669)
- **Conflict.** The evening before, the same author wrote the opposite: "c'est du pur prompt Texte to Video, on n'a pas encore droit aux références!" (pure text-to-video, references not available yet) — [reply, 14 Dec](https://x.com/FotachuARGUY/status/2132542802189807948)
- [AUTHOR] "I use my own methods and app I designed for faster, better outputs." — [reply](https://x.com/FotachuARGUY/status/2132733890309623995)
- [AUTHOR] On the swinging camera viewers complained about: "I asked for it, will remove it next time then" — [reply](https://x.com/FotachuARGUY/status/2132572440601514043)
- Asked about credits used and how the prompts are written; no answer among the 264 replies fetched — [question on credits](https://x.com/pixmatr4520/status/2132701376195309993), [question on prompts](https://x.com/abz123856/status/2132671718183620757)
- "The prompt was not published." — [EvalCases](https://www.evalcases.com/cases/one-piece-chapter-1199-anime-battle-animation)
- [MEASURED] A small burned-in line reads "©2026 fotachu studios animation. All Rights Reserved", so the file went through an editor after generation. — [video](https://x.com/FotachuARGUY/status/2132541064301199803)

**2. God Valley, @FotachuARGUY** (1,265,272 views)
- [AUTHOR] "made in 30 minutes using kling 4.5 preview on higgsfield" — [post](https://x.com/FotachuARGUY/status/2133273774715806138)
- [AUTHOR] On a wrong scar on one character: "I asked for it to be removed but prompt was too complex" — [reply](https://x.com/FotachuARGUY/status/2133295350714638560)
- No prompt, retries, cost or editing notes in the 32 replies fetched — [EvalCases](https://www.evalcases.com/cases/one-piece-god-valley-rocks-roger-garp-fight-kling)

**3. Luffy vs Naruto, @404UNKNWN_** (800,220 views)
- [AUTHOR] "Made with Kling 4.5 Preview" — [post](https://x.com/404UNKNWN_/status/2133695362477264909)
- Asked how many tries: [AUTHOR] "One try 😅😅 all other tries was blocked by copyright" — [reply](https://x.com/404UNKNWN_/status/2133863539437883652)
- [AUTHOR] Part 2 could not be made: "I'm getting hit with copyright tos left and right on Kling website" — [reply](https://x.com/404UNKNWN_/status/2133709764089770110)
- Three people asked for the prompt; no answer found in the 55 replies fetched — [EvalCases](https://www.evalcases.com/cases/luffy-vs-naruto-crossover-fight-kling)

**4. Gojo vs Sung Jin-Woo, @miso_bits** (about 348K views on 22/12; repost)
- The only prompt text published for any of the six, and it is a storyboard request, not the video prompt: "Storyboard an anime battle between a blindfolded sorcerer and a shadow monarch in neon-lit Tokyo / Summon an army of shadows, distort space with a purple vortex, then cut to an unsettlingly calm close-up" — [post](https://x.com/miso_bits/status/2133479018213016056)
- Credited to someone else: "Video by @fan_anime5776 on TikTok". So the tool claim (GPT-6.3 Astra + Kling 4.5) is second-hand — [post](https://x.com/miso_bits/status/2133479018213016056)

**5. Kenpachi vs Zoro, @DiabloNemesis** (282,026 views)
- [AUTHOR] Only "kenpachi vs zoro / kling 4.5 preview". No replies from the author among 69 fetched — [post](https://x.com/DiabloNemesis/status/2132937833904291983)
- [MEASURED] New: a "Made with Morphic AI" watermark sits top right for the whole video, so it was made on Morphic — [video](https://x.com/DiabloNemesis/status/2132937833904291983)

**6. Anya vs Gojo, @NACHOS2D_** (9,342 views)
- [AUTHOR] "the new grok imagine update is really good for anime. look how my test turned out". Nothing else — [post](https://x.com/NACHOS2D_/status/2127401464268263650)

**Reel, @vivarium.ai**
- [AUTHOR] "Original anime series by @vivarium.ai" and "made in @trymelius". No model, prompt or workflow in the caption. Public page showed 441,789 likes and 1,337 comments; the comments need a login and were not read — [public embed](https://www.instagram.com/reel/DhNqTFnuaMN/embed/captioned/)

**EvalCases collection**
- 35 cases, no full prompt on the collection page. Of the 13 case pages opened, 11 state "The prompt was not published" — [collection](https://www.evalcases.com/collections/ai-anime-fights)

### Inferences
- [INFERENCE] Videos 3 and 4 are each one 45-second generation. Both are exactly 1,081 frames at 24 fps (45.04 s), and Kling 4.5's limit is 45 s per request ([Atlas Cloud](https://www.atlascloud.ai/blog/tips/ai-manga-to-anime.md)). Video 6 is one 15 s generation (361 frames).
- [INFERENCE] Video 5 is probably one 40 s generation. Its 1888 x 1072 size equals Kling's 1080p output size on [Atlas Cloud](https://www.atlascloud.ai/blog/tips/ai-manga-to-anime.md).
- [INFERENCE] Video 1 (72.8 s) needs at least two generations and video 2 (224.4 s) at least five, joined and labelled in an editor. Both exceed the 45 s limit.
- [INFERENCE] Video 1's prompt probably had whole-second timecodes. From 22.9 s on, cuts fall almost exactly 4.0, 4.0 and 4.0 s apart, then 2.0 s apart from 43 to 49 s. Video 2 shows 3 and 4 second steps between 86 and 107 s.

### Gaps
- No author gave a cost, a reference image, a full retry count or an edit list.
- The original TikTok of video 4 was not opened, so its author's own notes are unknown.
- The model behind the Reel is still unknown.

## Is there any documented workflow of the same kind, with real prompts?

### Takeaway
Yes, outside the six. Two published breakdowns show the working method: an LLM writes a timed shot list, a cheap draft is generated and re-generated, and the best parts of several takes are cut together. They also give the most useful finding for impact timing: a prompted contact hold made the fight slow.

### Cited Findings
- EvoLink made a 30 s, 21:9 original-character fight with text only, no reference images. It ran four takes at 480p and cut the final from two of them — [EvoLink](https://evolink.ai/blog/astra-6-3-kling-4-5-anime-short). Vendor blog that sells access to the model.
- "The fighters moved differently in V1 and V2, even though we sent identical requests." — [EvoLink](https://evolink.ai/blog/astra-6-3-kling-4-5-anime-short)
- After take 2: "I can't see who hit whom, or how." They added "Spend four to six consecutive drawings, about a fifth of a second, on one legible full-color contact pose." The result: "it holds too long. We've lost the speed of V2." — [EvoLink](https://evolink.ai/blog/astra-6-3-kling-4-5-anime-short)
- The fix was to write the recoil into the hit: "The foot is already coming down as Block reels backward into the steel." Contact-to-separation went from 27 frames (1.13 s) to 9 frames (0.38 s) by their own count — [EvoLink](https://evolink.ai/blog/astra-6-3-kling-4-5-anime-short)
- Editing: cuts placed on matching shapes and on motion, music from one take kept running through, 16 short sound accents and a breath layered in — [EvoLink](https://evolink.ai/blog/astra-6-3-kling-4-5-anime-short)
- Full prompts are public. V5 is 8.5 KB with nine timed shots, each with camera, contact and consequence; it ends "Each hit passes in a single flowing gesture. No frozen impact poses, cutaways across contact…" — [V5](https://cdn.evolink.ai/blog/kling-4-5-anime-fight-scene/20261217-cut1/v5-prompt.txt), [V2, 38.5 KB](https://cdn.evolink.ai/blog/kling-4-5-anime-fight-scene/20261217-cut1/v2-prompt.txt), [V3](https://cdn.evolink.ai/blog/kling-4-5-anime-fight-scene/20261217-cut1/v3-prompt.txt)
- V2's reusable rules: smears "lasting one or two drawings", then "Resolve each distortion immediately into a clean, anatomically legible pose"; loose objects react three to five frames after the body — [V2](https://cdn.evolink.ai/blog/kling-4-5-anime-fight-scene/20261217-cut1/v2-prompt.txt)
- Atlas Cloud's 30 s version: 10 timed shots, characters described once and repeated, "smear frames and impact frames on hits". It bans "polished, cinematic lighting, 3D, CGI or Pixar" because such words "pull Kling toward a 3D look" — [Atlas Cloud](https://www.atlascloud.ai/blog/tips/ai-manga-to-anime.md). Vendor blog.
- In that pipeline the manga panels are not a video input: "In this pipeline Kling never sees the manga strips. It reads the timecoded shot list" — [Atlas Cloud](https://www.atlascloud.ai/blog/tips/ai-manga-to-anime.md)
- Its cost: about $1.80 per 30 s draft at 480p, about $6.72 for the 1080p finish, about $9 for one pass — [Atlas Cloud](https://www.atlascloud.ai/blog/tips/ai-manga-to-anime.md)
- [AUTHOR] A live-action-style fight, one prompt: "19 cuts in 45 seconds… Every shot is 1.5 to 3 seconds, cut on impact… AI fights look fake when the model has time to 'pose' between hits." The author later says a first run was discarded — [post](https://x.com/LudovicCreator/status/2132407828711198944), [reply](https://x.com/LudovicCreator/status/2132770962441392389)
- [AUTHOR] Another creator adjusts fight rhythm by dropping frames in the edit ("編集でコマを落としたりして調整してます") — [post](https://x.com/MiraMusic_AI/status/2132604046116630758)
- Third-party advice: a generated impact frame may miss the beat, so add single-frame flashes in the editor — [DomoAI](https://www.domoai.app/make/post/ai-anime-fight-scene)

### Inferences
- [INFERENCE] "Two prompts" and "20 minutes" describe the final path, not the work behind it. The one team that documented its takes kept two of four.
- [INFERENCE] The long hold belongs to weapon locks and stand-offs. A body blow should separate within about 0.4 s.

### Gaps
- No controlled test compares a long prompt with a short one on the same fight.

## What is the visual grammar, measured?

### Takeaway
The two fastest fights cut every 1.0 to 1.7 s on average, but speed is uneven: bursts are separated by holds of 2 s or more. In the high-contrast fights, an impact is a burst of 3 to 8 different graphic drawings (about 0.1 to 0.3 s), and the loudness jump lands on the first of them.

### Cited Findings

[MEASURED] Shots were counted by eye from contact sheets and before/after pairs. ffmpeg's scene detector alone over-counts, because flashes and fast motion look like cuts. Treat counts as roughly ±10%.

| Video | Length, fps, size of file | Shots | Average shot | Black-and-white impact bursts | First hit | Longest holds |
|---|---|---:|---:|---|---|---|
| [1 One Piece 1199](https://x.com/FotachuARGUY/status/2132541064301199803) | 72.8 s, 30, 2532x1440 | ~29 | ~2.5 s | 4 (0.03–0.27 s) | 15.6 s | 4 s talking and wide shots |
| [2 God Valley](https://x.com/FotachuARGUY/status/2133273774715806138) | 224.4 s, 50, 2532x1440 (720p copy analysed) | ~77 | ~2.9 s | 3–4 | not isolated | 4–8 s shots, many near-still |
| [3 Luffy vs Naruto](https://x.com/404UNKNWN_/status/2133695362477264909) | 45.04 s, 24, 1920x1080 | ~43 | ~1.05 s | 10 (0.04–0.21 s) | 3.0 s | 2.3 s hand lock, 2.0 s stand-off |
| [4 Gojo vs Jin-Woo](https://x.com/miso_bits/status/2133479018213016056) | 45.04 s, 24, 720x404 | ~19 | ~2.4 s | 1 (1.0 s ink splash) | 3.75 s | 4.0 s wide stand-off |
| [5 Kenpachi vs Zoro](https://x.com/DiabloNemesis/status/2132937833904291983) | 40.2 s, 30, 1888x1072 | ~24 | ~1.7 s | 2 full-frame (0.23 s, ~0.6 s) | 4.3 s | 2.9 s slow motion, 2.9 s aftermath, 5.6 s final |
| [6 Anya vs Gojo](https://x.com/NACHOS2D_/status/2127401464268263650) | 15.04 s, 24, 1280x704 | 6 | ~2.5 s | 0 (colour burst only) | 5.9 s | none |
| [Reel](https://www.instagram.com/reel/DhNqTFnuaMN/) (local notes) | 92.4 s, 24, 1916x1078 | ≤58 changes, flashes included | ≥1.6 s | 2 (3 and 4 frames) | 19.8 s | slow last 24 s |

[MEASURED] **Impact frames.** In video 3 at 7.0 s the order is: contact in colour, 2 frames white cross on black, 2 frames black ink lines on white, 1 red with white core, 1 red burst, then colour with a shock ring as both slide apart. In video 5 at 4.3 s: 8 frames of a star growing on black, then the locked pose in colour with sparks, ring, dust. Every frame or pair is a different drawing. — [video 3](https://x.com/404UNKNWN_/status/2133695362477264909), [video 5](https://x.com/DiabloNemesis/status/2132937833904291983)

[MEASURED] **Sound.** In video 3, nine of the ten bursts come with a loudness jump of about 8 to 24 dB within roughly 0.05 s of the first flash frame (the tenth follows straight after another burst). Before the biggest one (35.2 s) the track falls to about -47 dB for 0.7 s. Video 5 also has quiet gaps, at 18.3 s and 34.8–35.6 s. Integrated loudness: video 3 -17.0 LUFS, video 5 -20.6, video 4 -20.5, video 1 -22.9, video 2 -22.6, video 6 -13.6. — [video 3](https://x.com/404UNKNWN_/status/2133695362477264909), [video 5](https://x.com/DiabloNemesis/status/2132937833904291983)

[MEASURED] **Holds.** The strong ones are not frozen: the pose stays, while cloth, hair, rain, dust or a slow push keeps moving. The Kenpachi video spends 1.9 s on the sword lock straight after its first flash. — [video 5](https://x.com/DiabloNemesis/status/2132937833904291983)

[MEASURED] **Shot-size alternation.** The repeated chain is: medium attack, close insert (foot, eye, blade, hand), flash, contact, then a very wide or overhead shot where the fighters are tiny and the damage spreads. Seen in videos 3, 5 and in the Reel notes. — [video 3](https://x.com/404UNKNWN_/status/2133695362477264909), [video 5](https://x.com/DiabloNemesis/status/2132937833904291983)

[MEASURED] **Smears.** Visible as stretched limbs and streaked cloth for a few frames in videos 3 and 5 (video 5 near 12.0 and 14.5 s). Video 6 replaces them with one long blurred whip pan (0.65–1.2 s) and looks softer. — [video 5](https://x.com/DiabloNemesis/status/2132937833904291983), [video 6](https://x.com/NACHOS2D_/status/2127401464268263650)

[MEASURED] **Camera.** Side tracking beside a runner, tilt from feet to face, overhead pull-back over cracking ground, push into eyes, a fist or sole thrown at the lens. — [video 5](https://x.com/DiabloNemesis/status/2132937833904291983), [video 1](https://x.com/FotachuARGUY/status/2132541064301199803)

[MEASURED] **Light and colour.** Videos 3 and 4 use a dark blue or purple night with one glowing colour per fighter, so each stays readable when tiny. Video 5 uses a grey-blue rain scene with red architecture. Videos 1 and 2 are flat bright daylight. — [video 3](https://x.com/404UNKNWN_/status/2133695362477264909), [video 4](https://x.com/miso_bits/status/2133479018213016056)

[MEASURED] **Opening.** Video 3 starts with a fist already flying at the lens and video 5 with a fighter already at full sprint. Video 4 starts on split-screen eyes for 3 s. — [video 3](https://x.com/404UNKNWN_/status/2133695362477264909), [video 5](https://x.com/DiabloNemesis/status/2132937833904291983)

**Viewer complaints worth designing against:** three arms ([reply](https://x.com/DerKxv/status/2132890976452776412)); "No choreography or direction with multiple inconsistencies" ([reply](https://x.com/ArchonDeveloper/status/2133738974535688219)); hits too close together, wanting "more space (time) between punches" ([reply](https://x.com/Perez_Ronan/status/2133746933017518392)); terrible sound design ([reply](https://x.com/loicRambo/status/2133876271113244938)).

### Inferences
- [INFERENCE] View counts do not track fight quality. The two most-viewed videos are the slowest and have the fewest hits; they were posted by a chapter-animation account around a popular series. Videos 3 and 5 are the ones to learn combat from.
- [INFERENCE] About a fifth of the frames in videos 1 and 5 are near-duplicates (23% and 21%), which fits 24 fps footage converted to 30 fps for upload. Do not read it as deliberate animation "on twos".
- [INFERENCE] 2532 x 1440 is larger than Kling's 1888 x 1072 output, so videos 1 and 2 were probably upscaled.

### Gaps
- Sound character (music, voices, type of hit) was not judged by ear.
- Whether the flashes were generated or added later is unknown. In video 3 they are probably generated, since the file has the exact length of a single generation.

## Common beat template for 15 s and 30 s

### Takeaway
Two or three hits of rising size carry 15 seconds; four or five carry 30. Each big hit uses the same chain: wind-up, short near-silence, 4 to 8 graphic frames, contact in colour, very wide consequence, face.

### Cited Findings
- Timing ranges come from the measured table above, mainly [video 3](https://x.com/404UNKNWN_/status/2133695362477264909) and [video 5](https://x.com/DiabloNemesis/status/2132937833904291983), plus the 0.38 s contact-to-separation in [EvoLink](https://evolink.ai/blog/astra-6-3-kling-4-5-anime-short).
- Muse limits used here: 4–30 s per clip, 720p, 24 fps, advice of about 16 shots or fewer per request — [Meta prompting skill](https://dev.meta.ai/docs/skills/muse-video-2-guide.md), as recorded in the neighbouring note `muse.md`.

### Inferences

The templates are a synthesis, not a copy of any one video, and are untested on Muse.

**15 s: 11 beats, 2 big hits**

| Seconds | Beat | Framing and camera | Sound |
|---|---|---|---|
| 0.0–1.2 | Open mid-attack | Low angle, limb thrown toward lens | Whoosh at frame 0 |
| 1.2–2.8 | Two light blows, one dodge | Side tracking, both in full figure, 1–2 frame smears | Two dry contacts |
| 2.8–3.4 | Insert: foot plants or eye locks | Extreme close | Short dip |
| 3.4–3.6 | **Hit 1**: 4–5 graphic frames | Full frame | Hit starts on first flash frame |
| 3.6–5.2 | Lock held, cloth and dust move | Medium wide, side on | Strain, debris |
| 5.2–6.8 | Both slide apart, tiny | Very wide, static | Skid, then air |
| 6.8–8.2 | One face changes its mind | Slow push to close | Almost quiet |
| 8.2–10.2 | Counter-rush, 3 cuts of 0.6–0.7 s | Tracking, reverse, low | Rising |
| 10.2–10.9 | Wind-up nearly still | Close on fist or blade | Drop to near silence |
| 10.9–12.8 | **Hit 2**: 6–8 graphic frames, contact in colour, separation by 0.4 s, then overhead | Close, then overhead pull-back as ground breaks | Largest hit, delayed debris |
| 12.8–15.0 | Unresolved face-off | Two profiles or very wide hold | Wind, one last small sound |

**30 s: three 10 s blocks, 4–5 hits, about 16–18 shots**

| Seconds | Beat |
|---|---|
| 0.0–1.5 | Open mid-attack |
| 1.5–3.8 | Light exchange, side tracking |
| 3.8–4.1 | **Hit 1**, 5 graphic frames |
| 4.1–6.0 | Lock held about 2 s, environment reacts late |
| 6.0–8.0 | Overhead pull-back, cracks spread |
| 8.0–10.0 | Slow-motion or face beat, quiet. End of block 1 on a close-up |
| 10.0–12.5 | Second rush in 3–4 cuts of 0.6–0.8 s |
| 12.5–12.7 | **Hit 2**, in the air, 4 frames |
| 12.7–15.5 | Thrown apart, very wide aftermath, held |
| 15.5–18.0 | Push into the stronger fighter's face |
| 18.0–20.0 | Reversal: weaker fighter uses the setting. **Hit 3**, no flash, separation in under 0.4 s |
| 20.0–22.0 | Inserts: foot, eye, grip, about 0.6 s each |
| 22.0–22.8 | Wind-up nearly still, near silence |
| 22.8–23.2 | **Hit 4**, 8 or more graphic frames, black and white inverted once |
| 23.2–23.9 | Contact in colour, close |
| 23.9–26.0 | Extreme wide or overhead, damage travels outward |
| 26.0–30.0 | Face to face or back to back, held 3–4 s |

Rules that carry across models:
1. One clear action per shot, with contact point and consequence in the same sentence.
2. Generate each hit as a clean colour contact. Add the 4–8 graphic frames in the edit, so they land on the exact frame.
3. Keep each fighter on a fixed side and give each one glow or cloth colour.
4. Cut on motion or on a matching shape, never in a neutral pose.
5. For Muse, prefer 10 s blocks to one 30 s request, and budget several takes. This follows the weak-action warnings recorded in `muse.md`.
6. Limit flashes. Full-frame flicker is a photosensitivity risk; EvoLink labels its film for flashing lights.

### Gaps
- No evidence yet that Muse can hold 0.6 s shots. If it cannot, generate 2–3 s shots and trim them.
