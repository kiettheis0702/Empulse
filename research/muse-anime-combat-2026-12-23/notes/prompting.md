# Muse Video 2.0: prompting and workflow for 2D anime fights (as of 2026-12-23)

Evidence labels: **[OFFICIAL]** Meta; **[VENDOR]** sells or resells access (Higgsfield, BeatAPI, apimodels, Sequencer, OpenArt, Mage); **[PARTNER]** creator with a visible platform tie; **[USER]** no visible tie; **[FRAMES]** I downloaded the clip and looked at sampled stills (0.8 to 12 fps). I did not listen to audio or judge motion at playback speed. X posts were read through the public fxtwitter mirror.

## 1. Real examples: how good is its anime combat?

### Takeaway
Drawing quality, held character design and cut-to-cut staging are good. Dense, fast hand-to-hand exchanges are the weak spot. The usable evidence is about ten clips, mostly one published take each, with no failure rates.

### Cited Findings
| Clip | Who | Inputs / length | Prompt published? | What I saw [FRAMES] |
|---|---|---|---|---|
| [Two women, rooftop, one take](https://x.com/viva_artificial/status/2133447238680776856) | @viva_artificial, bio lists creator-partner programmes [PARTNER] | 2 character sheets (niji 8), 10 s, 16:9 | Yes, Prompt A | Designs never swap; stays 2D; clean palm-strike launch, tumble and landing; white flash on the final clash. Bad: fighters mostly trade one move at a time; "about eight strikes in one second" reads as only a few exchanges over about 2 s; the white-haired fighter leaves frame around 5 to 6.5 s although the prompt says keep both in frame; faces stay neutral. |
| [Attack Titan vs Armored Titan throw](https://x.com/leaf_sanren/status/2133507496279195742) | @leaf_sanren [USER] | colour reference + storyboard; prompt asks 12 s, posted file is a 9 s side-by-side composite | Yes, Prompt B | Best grappling example: slip, wrist catch, throw and landing are readable, bodies stay separate, grip persists. Shot design tracks the board shown under it. |
| [River House Ninja](https://higgsfield.ai/@higgsfield.studio/blogs/meta-s-new-ai-video-model-8-animation-tests) | Higgsfield [VENDOR] | 5 refs, 40 s, 21:9 | Yes, Prompt C | Best-looking anime choreography found: low orbit, flip, table block, crash through screens, underwater section. Bad: chair clash shows an unclear slab-like object, limbs merge in overlaps, cheek bandage comes and goes. |
| [Ogre vs. Bear](https://higgsfield.ai/@higgsfield.studio/blogs/meta-s-new-ai-video-model-8-animation-tests) | Higgsfield [VENDOR] | none listed, 15 s | Yes, Prompt D | Strong wind-up, contact pose, speed lines, launch, skid, settle. Hammer orientation is inconsistent through the strike. One hit, not an exchange. |
| [Purple Aura](https://higgsfield.ai/@higgsfield.studio/blogs/meta-s-new-ai-video-model-8-animation-tests) | Higgsfield [VENDOR] | 3 refs, 31 s | Yes, on page | Excellent effects animation. Orb design changes between shots. No opponent fights back. |
| [Luffy vs Saitama](https://x.com/Leviwoyun/status/2133490634736513199) | @Leviwoyun [USER] | first frame; author recommends Midjourney for it; 30 s | No | Most "sakuga-like" user clip: extreme foreshortening, monochrome impact passages, large scale changes. Style drops from the rich first frame to flatter TV cel almost at once. Author: consistency is excellent but stylisation does not reach Kling (paraphrase from Chinese). |
| [Blue Lock match](https://x.com/Leviwoyun/status/2133830005528608927) | same | 30 s | No | Good acceleration and sketch-style impact frames. Shirt numbers change between shots. |
| [Levi vs Beast Titan](https://x.com/JakerJoe1/status/2133442402027205011) | @JakerJoe1 [USER] | "1 clean 2D keyframe + 1 long prompt", 30 s, "Cost: $0" | No | Clean TV look, silhouette impact frame. Much of the action is hidden by smoke or implied by cuts. |
| [Swordswomen at a torii](https://x.com/levelma100/status/2134964476890009992) | @levelma100 [USER] | Muse chat, ~7 s | No | Sharp 2D, designs hold; settles into standing poses; ends on a generic energy clash. |
| [Cloud-bridge swordsmen](https://x.com/studio_oneroom/status/2133816211570098290) | @studio_oneroom, Higgsfield creator partner [PARTNER] | 30 s, $1.20 | No | Beautiful staging; most of the runtime is poses, eyes, debris and aftermath. |
| [Cat fist duel](https://x.com/kuroneko0618/status/2133820152852713753) | @kuroneko0618, "Made with Higgsfield" [PARTNER, unclear] | 30 s | No | Readable, but turn-based, with a more rendered look. |

- Not usable as 2D evidence: the most-viewed fight found, [Goku vs Broly](https://x.com/hirenthakore/status/2134346482333405616) (1,651 likes, about 92k views when read), is photoreal in every sampled frame, though [BeatAPI's catalogue](https://github.com/BeatAPI/awesome-muse-video-2-prompts) files it under "Anime & Stylized".
- [@wistudiopro](https://x.com/wistudiopro/status/2134440865594753126), same prompt on several models (photoreal): "It looks good shot by shot, but on a sequence this complex it drifts from the plan."
- [@caravfxaigc](https://x.com/caravfxaigc/status/2133418571644690845), 2D cartoon chase: Kling 4.5 understands the prompt better; Muse's advantages are multiple references and easy revision by chatting with the agent (paraphrase from Chinese).
- apimodels [VENDOR] sends ["45s 1080p sword fights"](https://dev.to/super_lewis/meta-muse-video-2-review-339-verified-cases-0037s-api-1-ugc-acting-honest-720p-limits--2gii) to Kling 4.5. It sells both; no head-to-head shown.
- Higgsfield [VENDOR] said Muse had "the most varied angles and the closest action" against Seedance 2.5 and Happy Wan in [its tests](https://higgsfield.ai/guides/muse-video-2). Kling 4.5 was not in that comparison.
- [EvalCases' anime-fight collection](https://www.evalcases.com/collections/ai-anime-fights) lists 35 cases; none is labelled Muse. Nearly all are Kling 4.5.

### Inferences
- Good at: one to three clear beats, one big hit, throws, effects, scale, aftermath. Risky: long unbroken flurries. For volume combat, Kling 4.5 has more public proof.
- The 40 s and 31 s Higgsfield clips exceed Meta's 30 s limit, so they were probably joined or extended. The page does not say. [Sequencer](https://sequencer.media/posts/model-reviews/muse-video-2) also notes the runtimes do not reveal the number of calls.

### Gaps
- No Reddit evidence: Reddit search returned 403 and web search found no threads. No TikTok or Instagram examples checked. YouTube reviews were found but not watched.
- No independent same-prompt anime-fight test of Muse against Kling 4.5 with both outputs inspected.

## 2. Official prompting guidance

### Takeaway
Meta's guide favours about 10-second clips, short fight shots, named references with one job each, and plain positive description. Times are guidance, not exact.

### Cited Findings
From [Meta's prompting guide](https://dev.meta.ai/docs/skills/muse-video-2-guide.md) and [API docs](https://dev.meta.ai/docs/muse-video) [OFFICIAL]:
- Limits: 4 to 30 s; 720p, 24 fps only; up to 20 images, 5 videos, 5 audio clips; ratios 16:9, 9:16, 4:3, 3:4, 1:1, 21:9.
- Tags are `@Image1`, `@Video1`, `@Audio1`: case-sensitive, numbered in attachment order. A clip being extended is called "the previous video". Higgsfield pages show other spellings (`@Image 1`, `image1`, `<<<image_1>>>`); follow the platform in use.
- "About 10 seconds is the sweet spot for quality and prompt-following."
- Fights: "objects can vanish from hands, and damage can reset after a cut. Name every prop a character is holding, state what has changed at the start of each shot, and split fights or chases into short shots."
- Camera: "Big motion and fast camera moves cost fine detail."
- Prefer positive wording: "Naming an unwanted item can make it appear."
- Character sheets: front, side, back, optional three-quarter and face close-up. At first mention write "Maya from @Image1". Images outweigh contradictory text.
- Per-shot keyframes: `Shot 2 opens on @Image4.`
- About 1.5 s per shot: aim for 16 or fewer shots in one request.
- Say "no music" and "no speech" if wanted; music is sometimes ignored, so replace it in post.
- A sheet carries its art style.

[Higgsfield guide](https://higgsfield.ai/guides/muse-video-2) [VENDOR]: give each fighter a side of the frame and say which damage carries through.

### Inferences
- Working order: style line; reference roles; fighter A / fighter B; place; timed shots; camera; continuity; sound. This order is my synthesis of the published prompts.

### Gaps
- The OpenRouter URL I tried returned 404, so no OpenRouter guidance was read.

## 3. Workflows

### Takeaway
Best supported route: 2D character sheets plus a storyboard image, an LLM-written timed shot list, clips of about 10 s, then extension with sheets re-attached.

### Cited Findings
- **Storyboard as reference:** Prompt B is the clearest user proof: Image 1 for colour and character, Image 2 for the action order, plus "Never show the reference sheets, gutters, split screens, still panels, captions or logos."
- **LLM shot list:** the same author says GPT-6.3 wrote the storyboard and prompt, which were handed to Muse unchanged (paraphrase from Chinese) — [post](https://x.com/leaf_sanren/status/2133507496279195742).
- **Extending:** Meta says to extend from the previous video rather than its last frame, pass character references on every clip, and prefer fewer, longer extensions. Over 30 s: a 20 to 30 s opening, then 8 to 10 s extensions — [guide](https://dev.meta.ai/docs/skills/muse-video-2-guide.md).
- **Blocked fight as motion source:** Meta recommends posed or rigged figures for fights in 3D previs, pieces of about 10 s or less, each shot held about 3 s or more, one colour per figure — [guide, section 7](https://dev.meta.ai/docs/skills/muse-video-2-guide.md). I found no published anime fight made this way.
- **Motion from a video:** Meta advises a short prompt, whole body in frame, and up to about 4 takes — [guide, section 6](https://dev.meta.ai/docs/skills/muse-video-2-guide.md).

**The "17 frames into 45 s" workflow** — [Tenten article](https://developer.tenten.co/muse-video-2-45s-anime-workflow)
1. Make 17 Midjourney storyboard frames, one spatial reference, one 45 s audio mix (ElevenLabs).
2. Embed all of it in one offline HTML file with start and end times.
3. Write the shot list on absolute film time; place breaks where motion has settled (14.50 s and 29.33 s).
4. Codex operates the free Muse desktop app and submits the file.
5. Muse split it into 15 + 15 + 16 s and returned a stitched 45.000 s, 1280x720, 24 fps cut.
6. Check audio by waveform comparison (reported r about 0.9996).
7. Fix by hand: a third shoulder tap was invented, punches landed slightly ahead of the sound, brief three-frame freezes, one hand out of frame that a retry did not fix. Then 24 to 48 fps interpolation and added impact sounds.

Credibility: **plausible, not independently verified.** Limits, price and audio-copy behaviour match Meta's docs, and it reports specific defects. But the page has stills only, no video, project file or original post. The English version is by Ewan Mak; the [Chinese version](https://tenten.co/learning/muse-video-2-45s-anime-workflow/) is by "Skye"; neither names who made the film. Searches found no earlier source, so the origin is unknown. The HTML route relies on the Muse app; the API takes images and audio as separate fields. Codex packages, submits and audits; it does not animate.

### Gaps
- No example found of a long Muse anime fight with every generation disclosed.

## 4. Failure modes and fixes

### Takeaway
Reported failures are mostly pacing, invented or dropped actions, and continuity. Fixes are mostly shorter shots and explicit state.

### Cited Findings
| Failure | Evidence | Reported fix |
|---|---|---|
| Drifts from a complex plan | [@wistudiopro](https://x.com/wistudiopro/status/2134440865594753126); Meta: long takes "drop shots, add cuts and reorder events" | About 10 s clips, fewer beats — [Meta](https://dev.meta.ai/docs/skills/muse-video-2-guide.md) |
| Extra repeated actions, stalls, impact off the sound | [Tenten](https://developer.tenten.co/muse-video-2-45s-anime-workflow) | Count contacts frame by frame, trim, layer impact sounds |
| Generic chase from vague outcomes | [Tenten](https://developer.tenten.co/muse-video-2-45s-anime-workflow) | Describe the path, the stationary object and the final state |
| Props vanish, damage resets | [Meta](https://dev.meta.ai/docs/skills/muse-video-2-guide.md) | Name props; restate changes in each shot |
| Identity drift across extensions | [Meta](https://dev.meta.ai/docs/skills/muse-video-2-guide.md) | Re-attach sheets to every clip |
| Fixed 720p | [Meta](https://dev.meta.ai/docs/muse-video) | Upscale and interpolate afterwards; closer framing |
| Known characters blocked | [Meta](https://dev.meta.ai/docs/muse-video): iconic characters from major studios are blocked; same prompt may pass once and fail later | Original characters. Goku, Luffy and Titan clips above did get through, so enforcement is uneven |

### Inferences
- Slow or turn-based hits, limb merging in overlaps and small costume drift are my frame observations (section 1), not a reported statistic. I saw no clear full identity swap or obvious extra limb in the sampled stills.
- 3D drift: Prompt A's "never live action and never 3D" plus 2D sheets held 2D in its published take. That is one take, not proof the wording caused it.

### Gaps
- No user report found of a fight refused for violence, and no refusal rate.

## 5. Transferable techniques: KLING 4.5 EVIDENCE ONLY, not tested on Muse here

### Takeaway
The most useful lesson is pace: many short shots starting mid-action, both fighters acting in every beat.

### Cited Findings
- 7 or 8 shots of about 3 s came out slow and posed. Thirteen written shots of 1 to 1.5 s in 20 s fixed it — [@dyyhoangaiker on Higgsfield](https://higgsfield.ai/@dyyhoangaiker/blogs/is-kling-4-5-the-best-model-for-anime-8-text-to-video-tests-with-every-prompt) [VENDOR platform]. Prompt E is the reusable block.
- Same source: open on a punch already landing, give every hit one physical consequence, end on a short close shot.
- Write both fighters into every beat; split a hit into contact, give, force, reaction; keep black-and-white impact frames for the biggest hit; give each fighter a trail colour — [VidGuy](https://www.vidguy.ai/blog/how-to-make-ai-anime-fight-scenes) [VENDOR].
- Rhythm wording: "a hold, then a burst, then a hold" — [Dan Kieft](https://kling-4-5-ai-animation.vercel.app/).
- Avoid "confident ink lines" and "hard shadows" (gave an American comic look); keep only always-true facts in the shared style block; write "bare-headed, loose hair" instead of "no cap"; review fast parts at 8 fps — [LeanZero](https://leanzero.net/blog/how-to-make-ai-anime-fights-kling) [USER].

### Inferences
- Conflict to test: Kling's 1 to 1.5 s cutting against Meta's warning about dense sequences. Suggested first Muse test: 10 s, 5 to 7 shots.
- "Extreme wide after the hit" appears in published prompts, but the Kling tester above found a wide final shot over 2.5 s kills energy. Use it short.

## 6. Verbatim prompts

### Takeaway
Copied by script from the saved source text. Line breaks may differ from the original layout.

### Cited Findings

**Prompt A — Muse, @viva_artificial** ([source](https://x.com/viva_artificial/status/2133447238680776856))
```text
A ten-second, 16:9 anime hand-to-hand fight between two women, in ONE CONTINUOUS SHOT with no cuts, drawn as a polished modern anime illustration, never live action and never 3D. @Image1 is the reference sheet of CHARACTER A and @Image2 is the reference sheet of CHARACTER B. Each sheet shows the same character from the front, the side and the back. Use the sheets only to copy each character's look exactly; never show the sheets, their layout, their poses or any text in the picture.

CHARACTER A (from @Image1): a young woman with short black hair with bright teal-green streaks and a small hairpin, amber eyes, wearing an oversized black hooded coat with glowing cyan lines and buckled straps over a white crop top, black shorts with a utility belt and thigh strap, and chunky black sneakers with cyan lights. She fights with fast punches and spinning kicks.

CHARACTER B (from @Image2): a young woman with very long silver-white hair with red tips and a red ribbon, red eyes, wearing a loose white haori jacket with red patches over a black collar, a long pleated red hakama skirt and black platform sandals. She fights with sharp open-palm strikes, blocks and sidesteps; her long hair and sleeves trail behind her.

Exactly these two women, no one else. Each keeps her own hair, eyes and clothes in every frame; they never swap or mix looks. Bare hands only, no weapons.

THE PLACE: an empty concrete rooftop at dusk with a low parapet and a plain evening sky. The place stays calm and whole: nothing breaks, nothing flies, and nothing moves except the two women.

THE FIGHT: one continuous, very fast exchange, one single action in each moment. 0.00 to 2.00 s: already in motion in the first frame, A dashes about 8 metres in half a second and throws a straight punch, B slips aside and answers with a palm strike; they trade four fast strikes and blocks. 2.00 to 4.00 s: A spins into a high roundhouse kick, B leans back under it and catches the next punch on her forearm, sliding back about 3 metres. 4.00 to 6.00 s: B steps in and drives an open palm into A's chest; A is thrown backwards about 5 metres, skids across the roof on her feet and stops in a low crouch. 6.00 to 8.00 s: A springs up and rushes in at about 9 metres per second; the two trade about eight strikes in one second, arms and legs blurring. 8.00 to 10.00 s: both leap, A's fist and B's open palm meet in mid-air at the centre of the frame, their coat, hair and sleeves flaring outward, and the shot ends on that clash.

CAMERA: lens 28 mm, about 5 metres from them, at chest height, following the fight sideways in one unbroken take and always keeping both women fully in the frame. At 6.00 s it whips around the fight through about 120 degrees in one second, then settles. It never cuts, never zooms and never fades.

No text, no letters, no logos and no watermark anywhere in the picture.
```

**Prompt B — Muse, @leaf_sanren** ([source](https://x.com/leaf_sanren/status/2133507496279195742))
```text
Use Muse Video 2 to generate one 12-second, 16:9 landscape video at 720p with synchronized sound. Return one standalone, full-screen color clip. Begin in motion on the first frame.

IMAGE 1 is the color and character reference. Start with its composition. Eren’s Attack Titan is low on the left, with long dark hair, pointed ears, green eyes and exposed teeth. Reiner’s Armored Titan is on the right, with a blond crop and ivory plates over dark red muscle. Preserve the proportions, armor pattern, clear blue sky, sunlit meadow and distant pale wall. Tiny rooftops at the wall's base establish their enormous scale.

IMAGE 2 is a storyboard. Read the three panels from left to right as successive actions: slip the punch, catch the wrist, turn into the throw. Draw the movement between those poses and complete the landing. Keep the entire picture in the color style of Image 1 throughout. Never show the reference sheets, gutters, split screens, still panels, captions or logos.

Pure hand-drawn Japanese theatrical action anime. Tapered black ink, crisp two-step cel shadows, painted clouds, sharp silhouettes. Use short smear drawings on fast movement and crisp poses at contact. Keep the camera on the same side of the fight so the viewer can follow the captured arm.

0–2 s — Open at grass height. The armored right fist is already racing from right to left. Eren drops just enough for the knuckles to graze his streaming hair. Wind from the missed punch flattens a strip of grass behind him. Track the fist past his eye.

2–4 s — Cut tight. Eren’s open hand closes just behind the armored fist. His other hand reinforces the grip. Briefly drop the sound to a single dry clack of armor. The fist stops traveling left, but the heavy shoulder keeps surging forward.

4–8 s — Pull wide enough to see both fighters’ feet. Without releasing that same wrist, Eren steps inside, turns his back to Reiner and sinks his hips below Reiner’s center of gravity. Eren’s heels dig trenches. Reiner pitches over his shoulder, head leading, rear foot leaving the ground last. Follow one continuous, heavy arc. Keep both bodies distinct and the grip visible. No cut during the rotation.

8–10 s — Reiner lands upper back first. Hold the contact pose sharp for two frames. A deep ground impact, then a delayed fan of angular turf and soil, then one brief camera jolt. Keep the faces visible above the dust.

10–12 s — Settle into a low wide shot. Eren remains crouched on the left holding the same wrist. Reiner lies on the right, one shoulder pinned. Loose soil patters down. A small curl of white steam lifts from an armor seam. Cut while the grip is still tight.

Sound: wind rush, a crisp wrist catch, grinding armor, earth tearing and one heavy landing. No speech, narration, lyrics or music. Exactly two fighters. No extra limbs, duplicate bodies, changing armor, floating poses or replay.
```

**Prompt C — Muse, Higgsfield "River House Ninja"** ([source](https://higgsfield.ai/@higgsfield.studio/blogs/meta-s-new-ai-video-model-8-animation-tests))
```text
Create a 40-second hand-drawn 2D anime action sequence in 21:9 at 24 fps, 1680 × 720. Start on the eyes of a young fighter in a sunlit tatami room. Carry the fight through the paper screens, over the veranda and into the river below. Change the entire rhythm at 24 seconds as the camera goes underwater. Finish at water level on the same young man catching his breath.
REFERENCE IMAGES
image1 — The unarmed fighter. Match his tousled black hair, grey eyes, small rectangular cheek bandage, patterned indigo jacket over a white shirt, loose brown trousers, pale wraps and bare feet. Keep his face and proportions consistent from the extreme close-up to the last profile.
image2 — The two masked ninjas. Ninja A is the taller figure in black with a deep red sash across his chest and waist. Ninja B wears slate grey with an open strip around the eyes. Use the character sheet for their silhouettes and costume details. Only Ninja A goes into the river with the fighter.
image3 — The tatami room. Preserve the wooden beams, shoji grid, central table, two chairs, long white curtains and the opening onto the veranda. Put a small stack of worn books on the table. The river and hanging willow branches are visible beyond the railing.
image4 — The wooden house on stilts and the river beneath it. Use the upper part of the reference for the tiled roof, veranda and distant wooded bank. Use the lower part for the green water, shafts of light, wooden posts, stones and weeds. Keep the riverbed visible through the clear water.
VISUAL DIRECTION
Use fine ink contours, flat cel shadows and detailed painted backgrounds. Keep the fighter's indigo jacket and the red sash easy to pick out against the dark timber. Draw the flashes of motion, paper, splinters, spray and bubbles in the same 2D style as the figures. Let foreground objects cross the lens to give the moving camera depth. Keep every cut motivated by a change of pose, direction or scale.
PART 1 / THE TATAMI ROOM AND THE FALL
Warm afternoon light cuts diagonally across the fighter's face and casts long rectangular patches on the tatami. The shaded wood stays cool and dark. Alternate short, held poses with bursts of fast movement. Let the jacket hem, loose trousers and red sash finish moving a few frames after the body.
0.00–1.58 s | The eyes
Fill the frame with the fighter's eyes beneath loose black bangs. A thin horizontal reflection glides across his pupils. He barely moves. His gaze shifts, then the camera snaps back past his face to reveal his raised, wrapped hands against the glowing shoji.
1.58–2.96 s | Two silhouettes
Continue the pullback as Ninja A rushes in from the left and Ninja B sweeps across the right foreground. Keep the fighter centred in the wedge of sunlight. His shoulders turn as the two silhouettes cross at different heights. Use a few broad smear drawings at the edges of the frame.
2.96–6.79 s | Floor-level orbit
Cut low and swing the camera around all three. A bright arc flashes across the frame. The fighter bends into a deep backward curve, one hand close to the floor, then springs upright. Hold the palm contact for a beat before Ninja A flies left. Follow the fighter through a cartwheel beside the table. Ninja B crosses close to the lens. Tilt up into the fighter's tucked jump, let him hang for a few frames against the dark ceiling, then drop with him into a low landing. The white curtain lifts behind him.
6.79–9.42 s | The flip
Cut to a side view against the sunlit wall. The fighter ducks out of sight behind Ninja B, vaults above him and turns fully upside down against the bright paper panels. Follow the whole arc. He lands behind the grey silhouette, stays low for a beat, then looks back over his shoulder.
9.42–12.67 s | The book
From table height, look up past the fighter at the returning black-and-red figure. Cut closer as the fighter snatches up a worn tan book. At about 10.2 seconds, the book bursts open beside his face. Stretch this instant into slow motion. The pages fan out, torn scraps spin through the light and a little dust hangs between the two figures. Keep the fighter's eyes visible behind his wrapped forearm. Snap back to full speed as they separate.
12.67–15.58 s | The chair
Open out to show the furniture and both figures from head to foot. A wooden chair swings through the foreground and breaks apart in the clash with Ninja B. Let the larger pieces spin past the table while small splinters keep falling. Follow Ninja B tumbling across the tatami, then hold briefly on him lying still among the loose pages. He stays in the room.
15.58–18.63 s | White curtain, dark table
Frame the open veranda straight on. Ninja A is on the left, the fighter on the right. The long white curtain catches the air and balloons across the black silhouette, briefly filling the centre of the image. The fighter draws the small wooden table into the foreground. A sharp impact leaves a blade standing upright in the tilted tabletop as the fabric lifts and reveals the red sash again.
18.63–21.42 s | Through the screens
Cut outside the room, looking in past the horizontal veranda rail. The two figures collide and travel across the frame together. Track alongside them as the paper lattice buckles and tears. For an instant, an intact shoji panel hides them. Cut to the veranda as they burst through in a cloud of white scraps, tumble across the sunlit boards and break through the railing. Leave the curtain behind in the doorway.
21.42–24.00 s | The fall
Cut to a symmetrical wide shot from across the river. Hold the entire tiled house high in the frame, with a small eruption of paper and broken wood at the centre. Pick up the same fall from this wider angle. Tilt down as the tangled figures turn upside down and hit the green water at about 23 seconds. A crown of pale spray folds in on itself. Let the last drops fall into widening rings before the cut.
PART 2 / UNDER THE HOUSE
Cut below the surface at the centre of the splash. Shift to deep teal shadows and bright turquoise sunlight. Light ripples over the bodies and the stones below. Slow the spacing of each movement so the figures feel suspended. Their torsos turn first, their sleeves and hair drift after them, and the bubbles keep rising long after each gesture ends.
24.00–27.17 s | Through the stilts
Open inside a dense cloud of bright bubbles sweeping past the lens. As it clears, reveal Ninja A on the left and the fighter on the right. Track sideways between the dark posts. Each near post briefly hides part of the action while the distant posts move slowly behind it. The fighter folds sideways and rolls almost horizontal in the current, his jacket opening like a fan, then turns back towards the red sash.
27.17–30.54 s | Hands and the riverbed
Cut tight on the black sleeve and the fighter's pale wrist wraps. Hold the contact between their hands long enough to read the contrasting shapes. Their hands separate. Follow the falling sword down as it turns slowly, a small red tassel trailing above it. It settles diagonally among dark stones and green weeds. Stay on the riverbed for a moment as the last bubbles drift up through moving patches of light.
30.54–33.83 s | The underwater exchange
Return to a side-on tracking shot. Frame Ninja A on the left and the fighter on the right. A short flurry of punches and a broad turning kick send out separate bursts of white bubbles. Let the poses change sharply while the bodies drift more slowly through the water. Foreground posts pass across the frame between beats. The red sash trails away to the left as the fighter gathers himself in the open water.
33.83–36.33 s | Backlit silhouettes
Cut to a low angle looking straight up between the posts. A bright patch of rippling surface frames the fighter's head. His final upward punch carries the black silhouette across the light. Let the camera linger as Ninja A floats backwards towards the lens, his red sash curving across the dark foreground. A few isolated bubbles catch the light. Allow the movement to slow almost to a stop.
36.33–37.58 s | The ascent
Cut wide near the riverbed. Ninja A drifts away in the background. The fighter turns upward and swims towards the bright gap between the posts. Follow from below and behind as his bare feet recede, two pale trails curling behind him. A swirl of white water fills the lens.
37.58–40.00 s | Air
Cut to water level beside a thick wooden post. The fighter breaks the surface, throwing his head back as sheets of water run over his hair and jacket. He dips briefly to his chin, then lifts his head and looks left. End on his wet profile on the right of the frame, the raised house and wooded bank visible behind him. Hold the last few frames with only his breathing, falling droplets and small ripples moving.
SOUND AND FINISH
Open on quiet room tone and a single sharp tick. Build a tight rhythm of cloth snaps, rushing air, footfalls and low impacts. Bring the crackle of torn pages forward during the slow-motion beat. Give the chair a dry wooden crack and the collapsing screens a longer rolling crash. Let the wide shot go briefly quiet before the splash.
At the underwater cut, muffle the high frequencies. Layer bubbling, deep water movement and rounded, distant thuds. Leave a pocket of quiet over the riverbed. Bring the high frequencies back as the fighter breaks the surface. End on a breath and water lapping against the posts. Use brief exertion sounds only. No spoken dialogue, music, narration, text, logos or visible timecodes.
```

**Prompt D — Muse, Higgsfield "Ogre vs. Bear"** ([source](https://higgsfield.ai/@higgsfield.studio/blogs/meta-s-new-ai-video-model-8-animation-tests))
```text
SCENE CONTEXT
A colossal blue-grey ogre brute fights a giant bear in a rocky valley and ends it with one hammer strike to the muzzle that sends the animal flying. Six-shot combat burst. 2D hand-drawn animation, French animation school short-film aesthetic with anime-grade staging.
CHARACTERS AND SETTING
The ogre: adult ogre brute warrior, massive top-heavy silhouette, gigantic shoulders and forearms, short thick legs, slate blue-grey skin, shaggy silver-white hair and angular beard, small yellow-amber eyes, two blunt lower tusks, scar through one eyebrow, torn dust-grey sleeveless tunic, crimson sash with gold shield clasp, plum-brown baggy trousers, black cloth-wrapped boots, leather wrist wraps with cream fur trim. Enraged, teeth bared, muscles locked.
The hammer: two-handed war hammer, blocky ochre-gold head with a square striking face, brass collar, stamped triangle glyph, weathered wood shaft, crimson leather grip wrap, torn crimson cloth strip trailing from the pommel.
The valley: rocky valley of fractured dark stone shelves and broken timber props, towering peaks, burning orange sky with floating square and rectangular molten-gold glyphs.
The bear: an enormous shaggy bear, three times the ogre's height, matted dark brown fur with stone-grey growths along the spine and shoulders, small sunken eyes, broad heavy muzzle, long thick forelimbs with blunt claws. Designed in the same flat graphic 2D style.
ANIMATION FORMAT
2D hand-drawn cel animation. Bold graphic shape design, flat blocked color with hard-edged shadow planes, expressive gestural linework with slight line boil, paper grain and dry-brush texture. Character, bear, hammer and all effects animated STEPPED ON TWOS at 12 drawings per second with crisp pose-to-pose reads and clear holds; camera and background plate travel smoothly underneath. No 3D render, no CGI, no photorealism, no smooth interpolation on the characters.
Full 12 principles pushed hard: extreme squash and stretch on impact, multi-drawing anticipation, overlapping action and drag in beard, hair, tunic hem, sash tail, pommel cloth and the bear's fur, follow-through settling several drawings late, aggressive slow-in slow-out, wide clean arcs, full smear frames on the swings, straight-ahead chaos in debris and fur, crushing weight in every contact. Secondary action continuous: beard clumps swinging on their own rhythm, dust shedding off the shoulders, the bear's fur rippling in waves one drawing behind its body, fingers re-gripping the shaft, a single-drawing eye twitch.
FORMAT MODE
Controlled six-segment sequence with HARD CUTS and one SMASH CUT. Real-time motion with one slow-motion contact beat. No subtitles, no dissolves, no fades.
OPTICS
SEGMENT 1 = 47° standard normal, camera 4 meters, whip-panning; widens toward 84° as the frame opens onto the bear.
SEGMENT 2 = 84° classic wide, camera 1.2 meters, low on the ground looking steeply up.
SEGMENT 3 = 29° short telephoto portrait, camera 5 meters, background dissolved into a soft flat bokeh wash.
SEGMENT 4 = 47° normal pushing hard into 84° wide as the camera is driven in on the impact, then whipping right to follow the launched body.
SEGMENT 5 = 84° classic wide, camera 1.5 meters, craning down with the tumbling animal.
SEGMENT 6 = 29° short telephoto, camera 5 meters, slow physical dolly in.
Each lens change is motivated by camera movement, never a digital zoom.
CAMERA — ALWAYS ALIVE
Handheld documentary language throughout, real operator weight: constant organic drift, breathing sway, delayed corrections, visible lag behind fast action then a catch-up, overshoot and settle after every whip. No locked-off frame, no gimbal glide, no digital jitter. The camera flinches on impacts, gets shoved back by the strike, staggers when the bear lands, and the operator re-finds the subject afterward. Camera moves smoothly while the drawn content stays stepped on twos.
COMPOSITION
Anime-grade staging on the golden ratio: fighters land on golden-section verticals, horizon on a golden-section horizontal. Rhythmic composition of heavy dark masses against open bright negative space, foreground rock blades framing the action, extreme scale contrast between the ogre and the bear. Four separated depth layers with atmospheric haze. Cut rhythm accelerates from Beat 1 to Beat 4, then decompresses across Beats 5 and 6.
COLOR
Locked 70 / 20 / 10 split in every segment: 70 percent deep charcoal violet-brown rock, dark brown fur and burnt sienna sky, 20 percent molten amber and burnt orange light, 10 percent screaming crimson accent on the sash and cloth strip plus pale gold-white on the impact sparks.
FIRST FRAME AND SPATIAL BLOCKING
The first visible frame already contains the ogre in medium-close framing at x 34 percent, y 55 percent, body angled screen-right, and the bear standing on a raised rock shelf in deep midground at x 70 percent, y 40 percent. No empty establishing beat. The ogre stays screen-left of the bear for the entire sequence; the screen direction never flips.
ACTION TIMING
BEAT 1 — Medium-close on the ogre, face twisted in rage, torso coiled. He hurls his left arm out in a huge sweeping throw, the crimson sash strip whipping after it. The camera whip-pans left to right with the swing and widens out, revealing the bear on the shelf in the background. Gold sparks trail the arc as flat drawn shapes; dust and torn earth kick up flat from under his boots.
HARD CUT
BEAT 2 — Low wide, camera on the ground looking steeply up. The bear rears up, roars and charges straight at camera on all fours, one forelimb winding back to swipe, muzzle wide open. The camera shudders with each footfall and tilts up to follow the mass rising over it. Thin strings of saliva swing from the open muzzle and stretch as it moves. Small stones and dust shed off the cliff edge above. Its fur drags a full drawing behind the body.
HARD CUT
BEAT 3 — Tight three-quarter close-up of the ogre's face, camera orbiting fast around his head. His yellow-amber eyes lock forward, jaw clenched, and he snaps his open hand out to the side; the hammer flies into frame from offscreen and slams into his palm, the fingers closing around the grip on one drawing. Molten-gold rune sparks concentrate around the hand before the hammer arrives. Background dissolved into flat soft shapes.
SMASH CUT
BEAT 4 — Medium shot, the ogre and the bear meet head-on. He leaps and drives the square face of the hammer flat into the side of the bear's MUZZLE — a clean blunt strike across the snout and cheek, not into the open mouth. One slow-motion drawing on contact: the muzzle deforms and folds sideways, the fur compresses in a ring around the hammer face, the whole head twists away. Then full speed — the bear is LAUNCHED off its feet, torn from the ground and sent flying backwards screen-right through the air, body arcing, limbs trailing loose. A few thick ropes of saliva fling from the muzzle as flat drawn strands and stretch out behind the head. Impact detonates gold and white sparks as hard-edged flat shapes, a hand-inked white flash at the frame edges, bold speed lines fanning outward. The camera is driven in hard, shaken, loses the frame for an instant, then whips right to chase the flying body. No blood, no wounds, no red spray — only saliva, dust and sparks.
HARD CUT
BEAT 5 — Wide. The bear crashes down full-length far screen-right, skids through the dirt and rolls once, throwing a thick flat cut-out cloud of dust, dirt and splintered timber that rolls toward camera; it comes to rest on its side, chest heaving, tongue slack, a last thread of saliva swinging from the muzzle. The ogre lands cleanly on one knee in the foreground at x 30 percent, y 68 percent, hammer head planted in the dirt, beard and sash still settling three drawings after his body stops. The camera cranes down with the tumbling animal and staggers on the ground impact.
HARD CUT
BEAT 6 — Short telephoto close-up on the ogre, slow dolly in. He breathes heavily, chest rising, the rage draining out of his face into flat calm. His eyes drift from the fallen bear back down to the hammer in his hand. A stray hair strand pops for a single drawing. Dust motes drift through the foreground as flat drawn specks in the orange light.
PHYSICS
Weight is the whole point. The bear's charge shakes the ground and displaces dust and stones. The hammer carries real mass — wrists react to it, the shaft accelerates and decelerates through the arc, shoulders counter-rotate, the follow-through drags the ogre's whole body forward. The launch obeys momentum: the bear leaves the ground along the exact vector of the swing, rotates slightly as it flies, limbs and fur trailing behind the torso, and loses height in a real arc before it lands, skids and settles in stages. Saliva behaves as a viscous fluid — it stretches into strands, snaps, clings to the fur and swings on its own delay. Fur, cloth and hair always lag the body and settle late.
VFX
All effects are 2D hand-drawn cel animation: sparks, dust, shockwave shapes, speed lines, impact flashes, saliva strands, debris and dust clouds as flat cut-out silhouettes. No particle simulation, no volumetric smoke, no lens flares, no glow post-processing, no motion blur simulation, no 3D debris.
LIGHTING
Hard directional key from the burning orange sky, raking across the valley from screen-right. Strong contre-jour halo separating both fighters from the background in Beat 4. The ogre reads as a near-black silhouette carved by a hot gold rim on shoulders, beard and hammer head; the bear's fur catches a bright edge along its spine and the flying saliva strands catch the light as pale gold flecks. The impact flash briefly becomes the only light source. In Beat 5 the settling dust catches the light as flat glowing bands. No flat frontal fill anywhere.
AUDIO
No dialogue, no music, no narration. Wind through the valley, the bear's roar, heavy footfalls shaking the ground, a held breath before contact, one deep sub-heavy impact, the whoosh of the launched body, then the crash, the skid and settling debris.
POSITIVE LOCKS
Exactly two figures are present: the ogre and the bear. No other characters. The strike lands on the outside of the muzzle, never inside the mouth. The bear is knocked flying and survives, unwounded — the sequence is completely bloodless, with only saliva as fluid. The hammer stays in the ogre's hand from Beat 3 onward and never changes design. The ogre remains screen-left of the bear throughout. Every segment contains visible camera movement.
```

**Prompt E — KLING 4.5, not Muse, "Speed & Impact Law"** ([source](https://higgsfield.ai/@dyyhoangaiker/blogs/is-kling-4-5-the-best-model-for-anime-8-text-to-video-tests-with-every-prompt))
```text
SPEED LAW: everything happens at real-time speed or faster. No slow motion anywhere, no speed ramping, no posing, no standoffs, no shot holds still. Every shot starts in the middle of the action and cuts at its peak. The camera is always within one or two metres of the subject, foreground objects whip past the lens, and the camera shakes on every hit or pass. The subject fills at least a third of the frame in every shot.
IMPACT LAW: every hit physically damages the location, and the damage grows with each hit: first rain or dust blasted outward in a ring, then surfaces cracking, then something breaking open, then a whole structure caving in. Debris, dust and water keep flying through the next shot.
```

**Prompt F — KLING 4.5, not Muse, "Rooftop rain fight"** (same source as E)
```text
[Generation Goal]
Generate a 20-second 2D Japanese anime fight sequence, 16:9, thirteen fast shots joined by hard cuts, in the style of the most intense episode of a high-budget shonen anime: blinding speed, extreme camera movement and destruction that escalates with every hit. A rainy night over the tiled rooftops and the lantern street of an old Japanese town: two original martial artists fight hand to hand. Hand-drawn sakuga animation: clean line art, flat colour, two-tone cel shading, painted night town; on ones for every strike; smear frames, afterimages, speed lines, 2-frame black-and-white impact frames.
SPEED LAW: the fighters move faster than the eye: a dash across a whole roof takes a quarter of a second and leaves an afterimage streak; exchanges are 6 to 10 strikes per second. No slow motion anywhere, no speed ramping, no posing, no standoffs, no shot holds still. Every shot starts mid-strike and cuts at the moment of impact. The camera never stops moving: crash zooms, whip pans, fast orbits, low tracking along the ridge, the camera shakes on every hit. The fighters fill at least a third of the frame in every shot.
IMPACT LAW: every hit physically damages the town, and the damage grows: rain blasted outward in a ring, roof tiles erupting in a wave along the ridge, a roof caving into a crater with snapping beams, a wooden water tank bursting, the stone street cracking into a crater, lantern strings ripped away by the wind of a punch, shop shutters buckling. Debris, dust and water keep flying through the next shot.
FIGHTER A: a young man with short red-brown hair, a black sleeveless training top, bandaged forearms, dark trousers, barefoot. Red-brown belongs only to him.
FIGHTER B: a young woman with a long white ponytail, a navy hakama-style wide trouser, a sleeveless white top, fingerless black gloves. White hair belongs only to her.
Both are unarmed and fight only with hands and feet. A starts on the left, B on the right.
Location: a dense old town of dark tiled roofs at night in heavy rain, wooden eaves, wooden water tanks on some roofs, strings of glowing red paper lanterns across a narrow stone street below, shops with metal shutters, a pagoda silhouette in the distance, lightning.
FIRST FRAME: close medium shot on the ridge, A's punch already landing on B's crossed forearms, the rain around them blasted outward in a white ring, roof tiles under their feet jumping into the air, lightning flash behind. Lit pocket: the impact point.
LIGHTING lock: blue night rain, red lantern glow from below, white lightning flashes; faces and bodies always clearly lit, never dark on dark.
[Shot 1 — 0 to 1 s] The block holds for a split second, then a 2-frame black-and-white impact frame, and both fighters vanish into afterimage streaks.
[Shot 2 — 1 to 2.5 s] HARD CUT. Low tracking shot along the ridge at full speed: the two streak side by side trading strikes while running, roof tiles kicked up in a wake behind each.
[Shot 3 — 2.5 to 4 s] HARD CUT. Fast 360-degree orbit: a flurry of ten punches and blocks in one and a half seconds, every contact bursting rain into spray, afterimages of fists everywhere.
[Shot 4 — 4 to 5.5 s] HARD CUT. B's spinning kick lands on A's guard: he is launched backward along the roof, his heels ploughing two trenches through the tiles, shards spraying off the eave into the street.
[Shot 5 — 5.5 to 6.5 s] HARD CUT. Crash zoom into B's eyes as she leaps after him, rain streaking past her face.
[Shot 6 — 6.5 to 8 s] HARD CUT. Camera low looking up: B drops an axe kick, A dodges by a hair, her heel smashes the roof and it caves into a crater, beams snapping, a column of tiles and dust erupting past the lens.
[Shot 7 — 8 to 9 s] HARD CUT. Through the dust A answers with a rising uppercut-style palm strike to B's guard, launching her into the air.
[Shot 8 — 9 to 10.5 s] HARD CUT. Whip pan following B through the air: she smashes back-first through a wooden rooftop water tank and the water explodes outward in a wall.
[Shot 9 — 10.5 to 11.5 s] HARD CUT. Camera riding beside B: she kicks off a falling plank and fires back down at A like a bullet, water trailing off her.
[Shot 10 — 11.5 to 13 s] HARD CUT. A drops into the lantern street to meet her: he lands, the stone road cracks into a crater and the puddles erupt in a ring of water; the camera whips up to B diving in.
[Shot 11 — 13 to 15 s] HARD CUT. Street level, camera tracking backward fast as they fight down the street: a missed punch rips a whole lantern string away, a kick sends A into a metal shop shutter that buckles inward, he rebounds off it straight into another exchange.
[Shot 12 — 15 to 17 s] HARD CUT. Side view: both throw a final punch, the fists collide; one black-and-white impact frame; a dome-shaped shockwave blasts the rain away, lanterns blown outward, tiles peeling off every roof around them in a ring.
[Shot 13 — 17 to 20 s] HARD CUT. Medium shot: the shockwave throws them apart, both flip backward and land crouched on opposite rooftops, the tiles cracking under their feet, the rain falling again; instantly both launch at each other again and the video ends on that leap.
[Maintain Consistency]
Exactly two fighters, both unarmed; same outfits and colours throughout. No hand seals, no energy beams, no glowing auras, no headbands, no symbols on clothing. No blood. The only cuts are the specified HARD CUTS. Night and rain in every frame. No on-screen text, no subtitles.
Audio: fast taiko drums and heavy rain from the first frame; every strike a sharp crack, every block a heavy thud; tiles shattering, beams snapping, water tank bursting, stone cracking, metal shutter crunch; full silence for one beat after the fist collision, then a thunderclap and the drums return.
```

**Prompt G — Muse, OFFICIAL Meta storyboard example (claymation, not a fight)** ([source](https://research.meta.ai/blog/muse-video2-and-image2))
```text
Shoot the storyboard in Image 1 as a claymation film: 20 seconds, six shots, one for each numbered panel, in order. The look: handmade plasticine puppets with visible fingerprints and tool marks, animated frame by frame at 12 frames a second, glass bead eyes, a miniature kitchen set of painted wood and card with tiny real props, warm practical light from a stove's little glow and a moonlit window, real miniature depth of field. It should look like a handmade film that took a year to shoot, never like 3D animation. The storyboard itself never appears; from the first frame it is the finished film.

1: a cosy kitchen at night, a fat tabby cat asleep in a basket by the stove, the camera pushing in slowly. 2: two small mice peek out of a hole in the skirting board, one tall and thin, one round. 3: they tiptoe past the sleeping cat's twitching whiskers. 4: on the kitchen table, the last wedge of cheese under a glass dome; the round mouse lifts the dome while the thin one slides the wedge out. 5: close on the cat: one eye opens. 6: the mice run for their hole with the wedge carried between them, and the cat's paw lands just too late; hold.

Sound from the first frame to the last: the cat's slow snoring, a ticking clock, tiny pattering feet, the soft clink of the glass dome, a squeak; no music, no speech.
```

### Gaps
- BeatAPI's "Reproducible Prompt" fields are not always the creator's prompt. Several are generic rewrites "inspired by" a post, and Prompts A and B are truncated there. Use the original posts.
