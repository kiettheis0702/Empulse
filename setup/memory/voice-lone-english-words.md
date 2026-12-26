---
name: voice-lone-english-words
description: "ngoc-huyen-2-0 mangles lone English words (did, was, were, had) inside Vietnamese, even when tagged <en>; fix = ≥2-word <en> phrase after a colon at clause end; check with English-only Whisper"
metadata:
  node_type: memory
  type: project
  originSessionId: 4aab8ccf-fadd-4efc-b645-28e045a947a9
  modified: 2026-12-04T08:45:46.183Z
---

2026-12-04, Video 2 (past simple). The user heard "were" wrong at 1:16, but the voice studio's own ASR check had passed the line. That check runs Whisper in Vietnamese mode, which is too lenient on English.

**What fails:** short or lone English words.
- "did" came out as "he is / zit".
- "were" came out as "are / will / where / work".
- "was or were" came out as "what's over"; "was and were" as "what's and what".
- "did or didn't" came out as "and then".

**What works:** full sentences.
- "You were late. We were late. They were late."
- "I was, he was, she was, it was"
- "Was she happy? Were they happy?" and "Did you go?"
- "She were happy." and "I go to school yesterday."
- Rules said in plain Vietnamese ("trong câu phủ định và câu hỏi…") instead of naming did/didn't.

**Cases with no text fix:**
- A sentence ending in "went." drifted to "win". Adding "to school" fixed it.
- "Did you watched TV?" was always said as "watch": the model corrects the grammar, and the -ed /t/ also merges with the T of TV. Keep the wrong sentence on screen and add a Vietnamese line that explains the -ed.

**Method that worked:**
1. Batch-test candidate lines with `D:\AI\VoiceStudio\.venv\Scripts\python.exe -m voice_studio project variants.json --voice ngoc-huyen-2-0 --preset tiktok-viral --tempo 1.15 --candidates 3`.
2. Cut each `<en>` span by its word timestamps.
3. Transcribe each span with `whisper-large-v3-turbo` set to `language="en"` (scripts were in the session scratchpad: `en_probe.py`, `probe_var.py`).
4. Keep only lines whose transcript matches.

On-screen subtitles map phonetic spellings back to written forms (vê hai→V2, e đê→ED, tu bi→to be) through `KIT.fixSubs` and `--fix-srt` in `projects/mai-qkd-full/make_scenes.py`.

**Why:** a grammar video that mispronounces the target form teaches the wrong thing, and the built-in ASR check cannot catch it.
**How to apply:** for English-teaching voice scripts, write English as whole short sentences, never as lone function words. Run the English-only probe before calling the voice done. See [[voice-phonetic-spellings]], [[mai-video-safezone-green]].

**Chunker gotcha (since 2026-12-19 change to `voice_studio/chunker.py`):** an `<en>…</en>` ending in "." followed by an uppercase word starts a new chunk. Mai Video 5 hit this on 2026-12-20:
- "Ví dụ:" was left alone with an English sentence and read as "Vizu".
- "Someday" landed in a Vietnamese chunk and was read as "sô mê đây".
- Fix: put a comma after the tag, e.g. `<en>… tomorrow</en>, có nghĩa là …`. The example then stays one `bilingual_ref` chunk.
- Check offline (no GPU) with `ProsodicChunker().chunk_text(text)` and `VoxCPM2StudioEngine._should_use_bilingual_ref` before running the voice.

2026-12-20, Video 4 "had". The user wanted English "had", not the phonetic "hét" or "hát". Probe: 5 contexts × 4 spellings on the ViVoice server, scored with Whisper-en forced choice (had vs hat/head/hot…) on the cut span. Results:
- A lone `<en>had</en>` inside a Vietnamese sentence stays in `continuation` mode, because English < 3 words. It comes out as "hat"/"hot"/"head", no better than hét/hát.
- `bilingual_mode=unified_ref` did not help either.
- A simulated vi|en|vi splice did not help.
- What works: put "had" in an English phrase of at least 2 words at the END of a Vietnamese clause that ends with ":". That makes the engine use `bilingual_splice` (`_can_cleanly_split_bilingual` in voxcpm_engine.py), so the English part is read in the English reference mode. Examples:
  - `…công thức chung là: <en>subject plus had.</en>`
  - `…tạo thành: <en>had not, or hadn't.</en>`
  - `Ví dụ như sau: <en>Had she left?</en>`
  - `…ta đều dùng: <en>had, not has or have.</en>`
- The Vietnamese part of the clause needs at least 3 words, so write "Ví dụ như sau:", not "Ví dụ:".
- The chunker cuts at sentence ends, so a following sentence does not break the splice.
- Caveat: Whisper also misses a correct English "had" when the word is cut out alone (control "she had left" was heard as "at"). Judge with the full phrase.
Probe scripts are in the session scratchpad (had_synth.py, had_score.py).
