# Meta Muse Video 2 (`muse-video-2.0`): fact sheet for 2D anime combat from Vietnam

Retrieved 2026-12-23. Meta's docs pages carry no visible date unless one is given. Labels: **[OFFICIAL]** = Meta; **[PLATFORM]** = the host's own docs or live API data; **[VENDOR]** = claim by someone selling access; **[INDEP]** = press or user test. No sign-up, login or purchase was made, so access from a Vietnamese account and card is untested.

## What did Meta announce, and what can the model do?

### Takeaway
Announced 2026-12-16 as "Muse Video 2"; the API ID is `muse-video-2.0`. It makes 4–30 s clips at 720p / 24 fps with audio always generated, takes up to 20 image, 5 video and 5 audio references, and can edit and extend. No 1080p, no seed and no hard first/last-frame control.

### Cited Findings
- [OFFICIAL] Title "Introducing Muse Video 2 and Muse Image 2", December 16, 2026 — [Meta research blog](https://research.meta.ai/blog/muse-video2-and-image2). Newsroom post same date, updated Dec 17 — [about.fb.com](https://about.fb.com/news/2026/12/introducing-muse-image-2-muse-video-2-new-ai-features/)
- [OFFICIAL] `duration`: "The clip's length in whole seconds, from 4 to 30. Default 10." `resolution`: "`720p`, the default and only value." `ratio`: 16:9 (default), 9:16, 4:3, 3:4, 1:1, 21:9 — [Meta video guide](https://dev.meta.ai/docs/muse-video)
- [OFFICIAL] Output sizes: 1280x720, 720x1280, 960x720, 720x960, 720x720, 1680x720. "The output is an MP4 with H.264 video at 24 fps and an AAC audio track." — [Meta video guide](https://dev.meta.ai/docs/muse-video)
- [OFFICIAL] References: "Up to 20 images", "Up to 5 videos", "Up to 5 voice or music clips"; audio up to 128 MiB in all — [Meta video guide](https://dev.meta.ai/docs/muse-video)
- [OFFICIAL] Input video must be MP4/MOV, exactly one of the output sizes, exactly 24 fps, no rotation metadata, each clip ≥4 s, ≤30 s total per request — [Meta video guide](https://dev.meta.ai/docs/muse-video)
- [OFFICIAL] First frame: supplied as a reference image and named in the prompt. Closing and intermediate keyframes work the same way, but "Prompted states and times are guidance, not exact constraints" — [Meta prompting skill](https://dev.meta.ai/docs/skills/muse-video-2-guide.md)
- [PLATFORM] OpenRouter's live listing shows `"supported_frame_images": []` and `"seed": false` — [OpenRouter video models API](https://openrouter.ai/api/v1/videos/models)
- [OFFICIAL] Extend: `previous_video` continues from the final frame. "The output is only the new clip"; you join the parts yourself — [Meta video guide](https://dev.meta.ai/docs/muse-video)
- [OFFICIAL] Edit/restyle: clip in `reference_videos`; example "Restyle @Video1 as a hand-painted watercolor. Keep the camera move." — [Meta video guide](https://dev.meta.ai/docs/muse-video)
- [OFFICIAL] Multi-shot in one clip is supported by prompt (e.g. "Shot 2 opens on @Image4."). At ~1.5 s per shot, "aim for about 16 or fewer shots in one request" — [Meta prompting skill](https://dev.meta.ai/docs/skills/muse-video-2-guide.md)
- [PLATFORM] Prompt length: 1 to 32,000 characters on fal — [fal schema](https://fal.ai/models/meta/muse-video-2/reference-to-video/llms.txt); "Up to 32,000 characters" on Higgsfield — [Higgsfield blog, 2026-12-16](https://higgsfield.ai/blog/muse-2-0-on-higgsfield). Meta's guide states no limit.
- [OFFICIAL] "A render usually takes one to four minutes." — [Meta video guide](https://dev.meta.ai/docs/muse-video). [PLATFORM] OpenRouter shows 46.36 s median latency, 98.12% availability over 3 days — [OpenRouter](https://openrouter.ai/meta/muse-video-2)

### Inferences
- Third-party listings of fast/pro variants should be distrusted: Meta's pricing page and OpenRouter's listing each show one Muse Video 2 model with one price.

### Gaps
- Meta's guide mentions no seed parameter; it does not explicitly say seeds are unsupported.

## How can it be accessed, and at what price?

### Takeaway
$0.08 per second is the list price on Meta's API, OpenRouter and fal. Vietnam is not on Meta's API restricted list. I found no evidence that the consumer Muse app is open in Vietnam. Higgsfield's 1-credit-per-second promo was stated to run until December 22, so assume it is over.

### Cited Findings
**Price text**
- [OFFICIAL] "Generated video $0.08 per second / Input video $0.08 per second … The audio track and reference images are included." Rate limit 20 requests per minute per team — [Meta pricing](https://dev.meta.ai/docs/pricing-rate-limits)
- [PLATFORM] OpenRouter SKUs: `"video_input_seconds": "0.08"`, `"video_output_seconds_720p": "0.08"` — [OpenRouter API](https://openrouter.ai/api/v1/videos/models)
- [PLATFORM] fal: "Your request will cost $0.08 per second of video generated." — [fal](https://fal.ai/models/meta/muse-video-2/reference-to-video/llms.txt)
- [INDEP] WaveSpeed $0.088/s; a 30 s run cost $2.64 (2026-12-17) — [JZ Creates](https://jzcreates.com/blog/muse-video-2-examples/)
- [VENDOR] Nereo, not affiliated with Meta: "0.75 credits per second"; welcome credits for new accounts (updated 2026-12-22) — [Nereo](https://nereo.io/blog/what-is-muse-video-2)
- [INDEP] Launch partners named as Higgsfield, fal and the Runway Developer API; Adobe Firefly "soon" — [CineD](https://www.cined.com/meta-muse-video-2-multi-shot-ai-video-with-sound-tops-text-to-video-rankings/)

**Cost per clip (own arithmetic)**

| Job | Meta / OpenRouter / fal list price |
|---|---|
| 8 s new clip | $0.64 |
| 15 s new clip | $1.20 |
| 30 s new clip | $2.40 |
| 10 s new clip guided by a 10 s previs or motion video (Meta/OpenRouter) | $1.60 |
| Extend a 10 s clip by 10 s (Meta/OpenRouter) | $1.60 |

**Higgsfield**
- [VENDOR] "Promotional pricing for video generation using Muse Video 2 lasts until December 22, 2026, with 1 credit per second of generated video." — [Higgsfield blog, 2026-12-16](https://higgsfield.ai/blog/muse-2-0-on-higgsfield)
- [VENDOR] Plans (US prices, "Last updated: 2026-12-22"; other regions can differ): Free 0 credits; Starter 270 credits $19/mo; Plus 1,200 credits $47 first month then $59/mo, or $30/mo billed $360 yearly; Ultra 3,000 credits $79 first month then $129/mo, or $45/mo billed $540 yearly — [Higgsfield pricing.md](https://higgsfield.ai/pricing.md)
- Own arithmetic at the promo rate, for 8 / 15 / 30 s: Starter $0.56 / $1.06 / $2.11; Plus monthly at $59 $0.39 / $0.74 / $1.48; Plus annual $0.20 / $0.38 / $0.75.
- **Conflict on free use:** the product FAQ says "Muse Video 2 is available on the Higgsfield Free plan, and new accounts get free credits at sign-up" — [product page](https://higgsfield.ai/meta-muse/video-2). The pricing page lists Free at 0 credits, and the help center says "By default, Muse generations deduct credits… Offers are personalized and aren't available on every account." — [help center](https://higgsfield.ai/help-center/ai-models/how-do-i-use-muse)

**Meta API from Vietnam**
- [OFFICIAL] The Geographic Use Policy ("Last updated: December 17, 2026") lists Restricted Territories: Afghanistan, Belarus, Cambodia, China (incl. Hong Kong, Macau), Cuba, Eritrea, Ethiopia, Haiti, Iran, Iraq, Libya, Myanmar, Nicaragua, North Korea, Pakistan, Russia, Somalia, Syria, Crimea/Donetsk/Luhansk, Venezuela, Western Sahara. **Vietnam is not listed.** Muse Video 2 is additionally barred in Illinois and Texas — [Geographic Use Policy](https://dev.meta.ai/legal/geographic-use-policy)
- [OFFICIAL] The same policy says access exists "only in jurisdictions where Meta has enabled access" and forbids bypassing geographic controls — [Geographic Use Policy](https://dev.meta.ai/legal/geographic-use-policy)
- [OFFICIAL] API "is available in most countries and territories where Meta AI is available and billing is supported" — [Meta help](https://dev.meta.ai/help/accounts-and-login/supported-countries). Billing needs a card plus a legal name and address; no registered business is required — [Meta help](https://dev.meta.ai/help/billing/set-up-billing). Age 18+ — [Meta help](https://dev.meta.ai/help/accounts-and-login/age-requirement)

**Muse app and Meta apps**
- [OFFICIAL] Models are "now upgrading your creativity on Instagram, Edits, WhatsApp, and Messenger"; the post names no countries, prices or limits — [about.fb.com](https://about.fb.com/news/2026/12/introducing-muse-image-2-muse-video-2-new-ai-features/)
- [INDEP] As of 2026-11-18 one tracker listed the US, Canada, Japan, Singapore and Australia; elsewhere sign-up shows "Muse isn't available in your country or region yet" — [Carly](https://www.usecarly.com/blog/meta-muse-availability/). Later coverage adds the EU (December) — [9to5Mac](https://9to5mac.com/2026/12/07/metas-muse-ai-agent-expands-to-the-eu-following-us-charm-hardware-release/), the Gulf states — [CryptoBriefing](https://cryptobriefing.com/meta-muse-ai-agent-uae-gulf-launch/) and India — [NewsBytes](https://www.newsbytesapp.com/news/science/meta-brings-its-ai-agent-muse-to-india/story). (These three were read as search results, not full pages.)
- [INDEP] One free Muse desktop account made a 45 s anime cut in 4 generations: "23% cumulative weekly quota used". The author warns that some accounts with unused quota still had video generation disabled; country not stated — [Tenten](https://developer.tenten.co/muse-video-2-45s-anime-workflow)

**Muse Code subscription (possible cheaper route)**
- [OFFICIAL] "Video creation works on a subscription, where each video comes out of your usage allowance"; five-hour and weekly limits apply; benefits "may vary by region" — [video creation](https://dev.meta.ai/docs/muse-code/video-generation), [subscriptions](https://dev.meta.ai/docs/muse-code/subscriptions)
- [OFFICIAL] Subscriptions default to Contributor mode, which lets Meta train on your content; it can be turned off — [subscriptions](https://dev.meta.ai/docs/muse-code/subscriptions)
- [INDEP] Prices reported as $5 / $15 / $50 per month, with a $200 top tier — [The New Stack](https://thenewstack.io/muse-code-sdk-pricing/), [AI Pricing Guru](https://www.aipricing.guru/muse-code-subscription-pricing/) (from search results; Meta's docs page gives no prices)

### Inferences
- OpenRouter or fal looks like the simplest pay-as-you-go route from Vietnam; whether a Vietnamese card or account is accepted was not tested.
- Reference images are free on Meta's API, but every second of previs or extended footage is charged.

### Gaps
- Higgsfield's Muse rate after December 22: not published in anything I found. The Generate button shows the cost before you start.
- How many seconds of video a Muse Code plan or the free Muse app gives: not published.
- Replicate: no listing seen, but it was not checked directly. OpenRouter and fal account-level fees and minimum top-ups were not checked.
- "$0.04 per second" and "15 free minutes per day" circulate on social media; CineD could not verify either in primary sources — [CineD](https://www.cined.com/meta-muse-video-2-multi-shot-ai-video-with-sound-tops-text-to-video-rankings/)
- Unofficial reseller names such as muse2video.ai and musevideos2.com are not Meta sites and were not used as sources.

## What does an API request look like?

### Takeaway
OpenRouter is `POST https://openrouter.ai/api/v1/videos` with model `meta/muse-video-2`; Meta direct is `POST https://api.meta.ai/v1/videos` with `muse-video-2.0`. Field names differ (`aspect_ratio` vs `ratio`).

### Cited Findings
- [PLATFORM] OpenRouter fields listed for this model: `model`, `prompt`, `duration`, `resolution`, `aspect_ratio`, `input_references`, `callback_url`, `provider`. `generate_audio: false` is rejected — [OpenRouter model page](https://openrouter.ai/meta/muse-video-2)
- [PLATFORM] `supported_tasks`: `generate`, `edit`, `extend`; durations are every integer 4–30; `allowed_passthrough_parameters` is empty — [OpenRouter API](https://openrouter.ai/api/v1/videos/models)
- [PLATFORM] To edit or extend, "Set task to edit or extend and pass the source clip as one video_url entry in input_references" — [OpenRouter video docs](https://openrouter.ai/docs/guides/overview/multimodal/video-generation)
- [PLATFORM] Submit returns `202` with `id`, `polling_url`, `status`. Poll until `completed`, `failed`, `cancelled` or `expired`, then download `unsigned_urls[n]` with the same API key — [OpenRouter video docs](https://openrouter.ai/docs/guides/overview/multimodal/video-generation)
- [PLATFORM] OpenRouter's page data for the Meta endpoint shows no training on prompts and 30-day retention — [OpenRouter model page](https://openrouter.ai/meta/muse-video-2)

OpenRouter body, **assembled from the documented fields, not copied from a docs sample and not run**:

```json
{
  "model": "meta/muse-video-2",
  "prompt": "Kai from @Image1 fights Ren from @Image2 on the rooftop from @Image3 ...",
  "duration": 10,
  "resolution": "720p",
  "aspect_ratio": "9:16",
  "input_references": [
    { "type": "image_url", "image_url": { "url": "https://example.com/kai-sheet.png" } }
  ]
}
```

Meta direct, copied from the docs:

```shell
curl -X POST "https://api.meta.ai/v1/videos" \
  -H "Authorization: Bearer $MODEL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
  "model": "muse-video-2.0",
  "prompt": "Night, a roadside diner. A trucker slams his plate down: \"I said no onions.\"",
  "duration": 10,
  "ratio": "16:9"
}'
```
Source: [Meta video guide](https://dev.meta.ai/docs/muse-video)

- [OFFICIAL] Then `GET /v1/videos/{video_id}` every 10–20 s, and `GET /v1/videos/{video_id}/content`. The OpenAI SDK's `videos.create` is rejected (multipart). Other fields: `reference_images`, `reference_videos`, `reference_audios`, `previous_video`, `safety_identifier` — [Meta video guide](https://dev.meta.ai/docs/muse-video)
- [PLATFORM] fal endpoints: `meta/muse-video-2/text-to-video` and `meta/muse-video-2/reference-to-video`; fields `prompt`, `duration` (default 5), `resolution`, `aspect_ratio`, `reference_image_urls`, `reference_audio_urls`. This endpoint's schema has no reference-video field — [fal](https://fal.ai/models/meta/muse-video-2/reference-to-video/llms.txt)

### Inferences
- For previs-driven fights (video reference), use Meta direct, Higgsfield, or test OpenRouter; the fal reference endpoint does not document a video input.

### Gaps
- OpenRouter's docs do not say whether `@Image1` tags pass through unchanged, whether a video can guide motion with `task: generate`, or whether `previous_job_id` works for Muse. Test with a 4 s clip ($0.32).

## What are the policies on violence, characters, faces, watermark and rights?

### Takeaway
Fictional fighting is not on Meta's blocked list, and Meta's own launch page showcases a hard-hitting monster fight. Iconic studio characters and celebrities are blocked, including through reference images. You own the outputs, but must not strip Meta's provenance marks.

### Cited Findings
- [OFFICIAL] "A-list celebrities, national politicians and iconic characters from major film studios are blocked, whether the prompt names them or a reference image shows them." — [Meta video guide, Safety](https://dev.meta.ai/docs/muse-video)
- [OFFICIAL] "Always blocked: sexual content involving minors, sexual or humiliating content of real people, realistic deceptive content such as fake endorsements, and instructions for real-world harm." Fights are not mentioned — [Meta video guide, Safety](https://dev.meta.ai/docs/muse-video)
- [OFFICIAL] "the same prompt can produce a video that fails the check on one run and one that passes on another." A blocked video ends `"status": "failed"` with `content_policy_violation`; a refused image returns `400` — [Meta video guide, Safety](https://dev.meta.ai/docs/muse-video)
- [OFFICIAL] The Acceptable Use Policy bars content "intended to incite or promote violence, extremism, terrorism, abuse, or any infliction of bodily harm to an individual" — [AUP](https://dev.meta.ai/legal/acceptable-use-policy)
- [OFFICIAL] Launch showcase "The Monster Fight" (0:24) asks for "a fast, sustained hand-to-hand fight" with visible punches, throws and debris — [Meta research blog](https://research.meta.ai/blog/muse-video2-and-image2)
- [VENDOR] Published Muse fights include a flat 2D rooftop fight, a swordsman vs stone giant, and a castle battle with an arrow through the hero's head — [Higgsfield guide, 2026-12-16](https://higgsfield.ai/guides/muse-video-2)
- [OFFICIAL] "you own all rights, title, and interests in and to your Inputs and Outputs"; services are "intended for your commercial use". You must hold the rights to your inputs — [Terms](https://dev.meta.ai/legal/terms-of-service), [Meta help](https://dev.meta.ai/help/policies-and-privacy/output-copyright)
- [OFFICIAL] Media carries Meta's "invisible watermarking technology" (Content Seal) — [about.fb.com](https://about.fb.com/news/2026/12/introducing-muse-image-2-muse-video-2-new-ai-features/). The AUP forbids removing or altering any watermark, label or metadata — [AUP](https://dev.meta.ai/legal/acceptable-use-policy)
- [OFFICIAL] Not covered by zero data retention; finished videos are deleted 30 days after the job ends — [Meta video guide](https://dev.meta.ai/docs/muse-video)

### Inferences
- Original characters in a fictional fight should be the low-risk case. Lookalikes of famous anime heroes are the most likely trigger, though Meta's text names film studios, not anime.

### Gaps
- User reports about blocked fights, blood or gore: none found. Reddit refused the search tool, so this is absence of evidence only.
- Whether API output carries Content Seal, and whether a blocked generation is billed: not stated for video. I saw no mention of a visible watermark in the pages read.
- Higgsfield's, fal's and OpenRouter's own commercial terms were not reviewed.

## What are the known weaknesses, especially for 2D combat?

### Takeaway
Action is the weak spot. Higgsfield, which sells the model, says so itself, and an early-access filmmaker reported melting on fast movement. Keep clips near 10 seconds, split fights into short shots and budget for several takes.

### Cited Findings
- [VENDOR, against its own interest] "Muse Video 2 struggled with action scenes and object handling, with faces and bodies drifting." (tested 2026-12-14) — [Higgsfield blog](https://higgsfield.ai/blog/muse-2-0-on-higgsfield). **Conflict:** its guide, dated Dec 16, says the model "holds up in stress tests: fast bodies, long takes, a hundred cuts" — [Higgsfield guide](https://higgsfield.ai/guides/muse-video-2)
- [INDEP] Henry Daubrez, early access, reported "melting artifacts on fast movements" while praising prompt adherence. Read as a quote in search results; the related X post is linked from [AGI Hunt](https://agihunt.info/en/e/1a280fdfc1cf36e5720eff949d2)
- [INDEP] 45 s anime test: "punches connecting slightly ahead of impact audio plus brief three-frame freezes", plus an invented extra action and some action outside the frame. Asking for 1080p still returned 720p — [Tenten](https://developer.tenten.co/muse-video-2-45s-anime-workflow)
- [INDEP] Car-chase test: street changed mid-clip, the wrong vehicle fired its thrusters, a car vanished at 0:18 and an extra car appeared in an edit. One failed extend was not charged — [JZ Creates, 2026-12-17](https://jzcreates.com/blog/muse-video-2-examples/)
- [INDEP] 47% in "Editing & Montage" on Higgsfield Arena against 73% for Kling 4.5 Preview; CineD notes Higgsfield both runs that Arena and sells the model — [CineD](https://www.cined.com/meta-muse-video-2-multi-shot-ai-video-with-sound-tops-text-to-video-rankings/)
- [INDEP] General preference rankings are strong: Arena text-to-video 1,595 (#1), image-to-video 1,580 (#1), 2026-12-16 — [VentureBeat](https://venturebeat.com/ai/metas-muse-video-2-overtakes-google-as-the-highest-scoring-ai-video-model-globally-offering-30-second-clips-for-2-40). Artificial Analysis places it #1 text-to-video and #3 image-to-video with audio, 2026-12-17 — [Build Fast with AI](https://www.buildfastwithai.com/blogs/muse-video-2-review)
- [VENDOR] In an anime diving test, Muse had the most varied camera angles and Seedance 2.5 "the cleanest lines and the calmest camera" (paraphrased by the fetch tool) — [Higgsfield guide](https://higgsfield.ai/guides/muse-video-2)

**Meta's own warnings and advice for action** (all [Meta prompting skill](https://dev.meta.ai/docs/skills/muse-video-2-guide.md))
- "objects can vanish from hands, and damage can reset after a cut. Name every prop a character is holding, state what has changed at the start of each shot, and split fights or chases into short shots."
- "Big motion and fast camera moves cost fine detail."
- "About 10 seconds is the sweet spot for quality and prompt-following."
- For fights, use a 3D previs with "Posed mannequins or rigged figures", each piece about 10 s or less and each shot held about 3 s or more.
- Use multi-angle character sheets. "A 2D or animated character can retain that style in a photoreal setting."
- "no music" is "still sometimes ignored"; replace the audio in post when it matters.

**Published 2D fight prompt that Higgsfield says produced its rooftop clip** (3 reference images, 20 s) — [Higgsfield guide](https://higgsfield.ai/guides/muse-video-2)
> Make a 20-second fight in flat, hand-drawn 2D with Muse Video 2.0, from these three references: a kid in a yellow hoodie with a red umbrella fights a large man in a red horned mask with rope-wrapped fists, on a painted rooftop above a crowded harbour town. It stays a drawing to the last frame.

- [VENDOR] On its drawn examples: "Far-away characters lose detail and get it back in close-up… Backgrounds move, hits get impact frames." Mech-fight tip: "give each fighter a side of the frame and specify which damage should carry through to later shots." — [Higgsfield guide](https://higgsfield.ai/guides/muse-video-2)

### Inferences
- A sensible first test is two 10 s clips from character sheets on OpenRouter ($1.60), one text-directed and one with a previs if the endpoint accepts it (+$0.80), before committing to a plan.
- 720p vertical output is 720x1280, so a 1080x1920 TikTok master needs upscaling.

### Gaps
- No independent, controlled comparison of Muse Video 2 with Seedance or Kling on 2D anime combat was found.
- Reroll rates for fight scenes: no published figure.
