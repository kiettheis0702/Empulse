# Voice direction — 2026-11-03

## Latest execution — one Cedar sample delivered, listening approval pending

The user requested exactly one sample after the two-request proposal. Ran only the Vietnamese-English-Vietnamese sample using full `gpt-realtime-2.1` / Cedar, unchanged pronunciation instructions, minimal reasoning and speed 1.0. Single-sample plan SHA `d8c8185243680187f5c9655de350ec6a3a7994f07b9fc4856d4625c1c6f7cc31`; local budget USD 0.10 within the previously proposed ceiling. One generation, no retry or fallback: response `resp_Eg9VK1fZE70KN9aIr4Rhs`, 21.8 seconds, usage-derived cost USD 0.03228. Transcript matches; MP3 decode passes. These checks do not establish natural Vietnamese pronunciation.

Delivered `output/final/English9-Cedar-Sample-2026-11-03/Cedar-Viet-Anh-Viet.mp3` and WAV. Receipt and usage: `voice/openai-native-retest/single-sample/02-viet-anh-viet/receipt.json`. **Pending user listening approval. No full narration or second sample authorized by this one-sample request.** Earlier rejections remain applicable to the older voices, not an automatic acceptance or rejection of Cedar.

## Current state — OpenAI-only retest prepared, not sent

The user rejected Marin on `gpt-realtime-2.1-mini` and all four prompt-designed GPT-Live voices (including the additional TikTok-style variant) because the Vietnamese sounded foreign. This feedback supersedes earlier automatic scores. No voice is approved for the full video. See `voice/review-status-20261103.json`.

Latest direction: use the existing OpenAI API account. Read-only GET checks returned 200 for `gpt-realtime-2.1`, `gpt-audio-1.5` and `gpt-4o-mini-tts`; this establishes model metadata access, not listening quality or a successful synthesis request. The pending two-Gemini proposal was NOT approved and must not run.

Prepared next experiment: full `gpt-realtime-2.1`, built-in Cedar, Vietnamese-only instructions, text input, WAV output. Exactly two sequential requests: pure Vietnamese and the same opening followed by an English example and a return to Vietnamese. Minimal reasoning, speed 1.0, 1,024 output tokens and 45 audio seconds per request; no paid review, retry or fallback. Estimate USD 0.102; conservative USD 0.148; proposed budget USD 0.20. Not a provider-enforced dollar cap. Exact plan SHA `d5585811c015ae832070b062b3f83d4abd2c5f86d436d09e26fa0153300c0d9b`. **PREPARED, NOT APPROVED OR SENT.** See `voice/openai-native-retest/README.md` and `openai_native_retest.py`.

Teacher cloning: speaker permission confirmed by the user; a selected 30-second reference is in `voice/clone-ready/`. The actual speaker's required consent recording is still missing and this project's recorded-voice creation access remains unconfirmed. Do not treat the four successfully created prompt profiles as proof of clone access. Do not synthesize the consent phrase or claim an ordinary audio reference request clones the teacher.

## Historical notes — superseded, not current approval or execution status

Every statement below describes an earlier stage. In particular, the old claims of no key/no GPT-Live run and the old Marin/three-voice proposal are outdated. Retained only as history; consult the current state above and execution receipts.

Latest state: the user asked us to create Vietnamese voices through their account. Three FREE prompt-to-voice profiles were successfully created (HTTP 200 each), using voice-design model `2026-10-08`: northern female, southern female, northern male. Creation evidence and request/voice IDs: `voice/designs-20261103/creation-result.json`. This confirms prompt-voice creation access only, not recorded-voice cloning access. No GPT-Live speech session has been started.

Next proposed audition: `gpt-live-1`, three sequential sessions using those existing voice IDs and the same 339-character Vietnamese/English passage. Local deadline 45 seconds, close drain 10 seconds, transport close timeout 2 seconds. Official price USD 0.05 per active session minute; conservative estimate USD 0.15 for three sessions; proposed approval USD 0.20 including contingency. No backend model, microphone, retry, fallback or additional voice creation. Local time/budget checks are not a provider hard billing cap. Exact plan: `voice/designs-20261103/audition-plan.json`, SHA `26c09ed94c5de7efaffa1b2470b17724a8afc2213a8b4cc66042c7e586b15075`. PAID AUDITION NOT YET APPROVED. Seven local tests pass; the live paid route and Vietnamese listening quality remain untested. See `voice/designs-20261103/AUDITION_README.md`.

The entries below are historical; they do not authorize a new run or restore the rejected Marin voice.

Account access check (read-only, 2026-11-03): current key GET /v1/models/gpt-realtime-2.1-mini succeeds (200); GET /v1/audio/voice_consents?limit=1 and GET /v1/audio/consent_phrases both return generic 404 Endpoint not found. This does NOT conclusively prove account-wide denial or creation access. Dashboard verification was unavailable because browser and native computer-use transports were closed. No POST/upload/generation occurred. Sanitized evidence: voice/custom-voice-access-check-20261103.json. Do not describe clone access as enabled until independently confirmed for this key/project.

Current quality decision: USER REJECTED the current Marin audition on 2026-11-03: “voice khá tệ” / “giọng bạn đưa video cực kì tệ”. Do not generate the full narration using this voice configuration or treat the sample as approved. Investigate recorded custom voices and voice design only; no further paid generation is authorized by this feedback. Quality needs a Vietnamese + English listening audition; metadata, transcript and successful rendering are insufficient.

Official Custom Voices documentation checked after feedback: cloning from a recording requires eligible-customer access, a consent recording and matching reference sample (up to 60 seconds). Existing API/model access does not establish custom-voice creation entitlement. Prompt-generated voice design is generally available, but these voices work with GPT-Live only; creation is free according to current docs, while speech audition/generation is billed. Neither route has been tested for this user's Vietnamese narration. No extra voice was created and no API generation was sent while researching these options.

Latest execution: the user approved one sample and video mux. The exact prepared plan ran once, model gpt-realtime-2.1-mini / Marin, response `resp_Eg5nuvcQcN97pDvnBVitX`, completed in 22.1049167 audio seconds, usage-derived estimate USD 0.0097214. Transcript has one omitted word; the retained completed audio was used for an audition without regenerating. Full narration remains ungenerated. See AUDITION_QA.md; earlier preparation notes below are historical.

The user clarified that the task only needs text-to-speech: a cheerful voice with good Vietnamese, and preferably their existing OpenAI API account. They do not need an interactive voice application.

Proposed direction: OpenAI `gpt-realtime-2.1-mini`, built-in voice `marin`, text input only, collect audio output into a local WAV for the video. Realtime is the API transport; the deliverable remains an ordinary audio file. Read the supplied script without additions or paraphrasing. Target clear Vietnamese, natural pronunciation of the embedded English examples, cheerful teacher delivery, and brief pauses around examples.

This supersedes the previous recommendation to prioritize Gemini. The older `voice-sample-request.json` is an unexecuted historical proposal for the Speech API; do not run it by default. No paid generation has been approved or sent. Before generation, prepare the exact new endpoint payload and single-call adapter without automatic retries, validate offline, and present the new cost estimate and scope for per-run approval. The old USD estimate must not be reused for the new model.

Official sources checked:
- https://developers.openai.com/api/docs/guides/text-to-speech — recommended successor and endpoint change.
- https://developers.openai.com/api/docs/guides/realtime-conversations — text input, audio output, buffering audio chunks to a file, available voices and Marin/Cedar quality recommendation.
- https://developers.openai.com/api/docs/guides/custom-voices — example of using the successor model to read supplied text aloud; a custom voice is not required for the selected built-in Marin voice.

No comparative Vietnamese audition has yet been performed. Assess Vietnamese tones, English pronunciation, verbatim reading and cheerful delivery on the approved short sample before committing to full narration.

Implementation prepared 2026-11-03: `openai_voice.py` provides offline `prepare`/`status` and an explicitly gated `run`; see `VOICE_README.md`. Sample/full plans are in `voice/`. `configure_openai_key.py` supports hidden manual input into the existing Windows user environment. The environment check found no key. Local WebSocket tests cover real socket/file operations with synthetic audio; no OpenAI call was made. No listening-quality claim is made until an approved real sample has been generated and heard.
