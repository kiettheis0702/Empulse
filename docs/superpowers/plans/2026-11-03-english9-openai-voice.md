# English 9 OpenAI voice script implementation plan

Execute sequentially in this chat, with no agents or parallel test/build workers.

Goal: Prepare a usable, locally verified OpenAI TTS runner, without making any paid API request.
Spec: user requests script preparation, cheerful Vietnamese/English voice, existing OpenAI account preferred; ask for a key only if missing. Model direction is in projects/english9-unit1-3/VOICE_DECISION.md.

Architecture: A project-local Python CLI with prepare, status and run commands. Plan files contain exact text, style, model and limited request counts. Every run requires the exact plan hash and a budget supplied on the command line. A WebSocket collector writes PCM/WAV, transcript, response IDs and usage; the standard vidgen providers are not invoked.

Constraints: No real API smoke tests, paid alignment, retries, automatic fallback, credential logging, unrelated code edits or commits. Do not overwrite previous outputs or regenerate after interrupted requests. One generation per connection; no audio-input devices. Use the existing Windows user-environment key lookup. Missing key is not a blocker for offline preparation.

- [x] Write red tests for safe preparation, approval mismatch, duplicate runs, incomplete/network responses, transcript mismatch, request IDs and usable WAV output.
- [x] Implement openai_voice.py and pinned WebSocket dependency. Prepare one short audition and a complete chapter-based plan from story.json. Keep limits and timing explicit; output transcript is checked, not treated as independently verified word timing.
- [x] Test via a real local WebSocket server with synthetic audio, never OpenAI; exercise success, timeout, disconnect, API error and schema mismatch. Check no automatic resend and persistence of accepted IDs/partial audio.
- [x] Write Vietnamese usage instructions and a masked local key setup helper. Run prepare/status and report actual key presence and offline test evidence.

Evidence: VOICE_QA.md in the project; 11 local tests pass, sample/full prepare and status run, independent FFprobe verifies synthetic WAV format. OPENAI_API_KEY missing. Zero OpenAI/paid requests. No claim of live endpoint or voice-quality verification.

Review focus: ambiguous timeout after acceptance; stale approval after script edits; malformed/short audio; successful response with changed narration; credentials in logs; concurrent or repeated runs of the same approved plan; accurate distinction between estimated cost and billed usage.
