---
name: ky-hieu-toan-thcs
description: Empire sheet Video 3 "40+ ký hiệu toán học lớp 6–9" (slug ky-hieu-toan-thcs) — 3D clay tube morphing through 54 symbols, delivered 2026-12-24, verdict pending
metadata:
  type: project
---
Slug `ky-hieu-toan-thcs`, 2 min 22 s, delivered 2026-12-24, awaiting the user's verdict. User brief: the linked sample only shows the genre, "làm đẹp hơn", voice by Codex, Phudu titles + Montserrat/Helvetica content.

Open questions put to the user: the script opens with "Cùng Empire" but the CTA follows "Học Toán Thầy Văn Allancia" (kept both as written); 7 short lines were added for symbols that were on screen but not narrated; Thiện Minh publishing rights unconfirmed.

**Why:** first video with one solid colour per chapter and a real-time three.js look; the user's verdict decides whether this engine is reused for maths videos.
**How to apply:** engine = web/engine.js (immediate-mode tubes/balls/slabs) + web/glyphs.js (stroke definitions of every symbol, morphable). SFX placed on a word's first consonant makes it unintelligible (ASR heard "trừ" as "chữ"): put pops before the word and check ASR on the final mix, not just the dry voice. See [[tiktok-safe-zone]], [[voice-handoff-to-codex]], [[empire-logo-crown-flexible]].

2026-12-24 voice feedback: Thiện Minh rejected ("voice này nghe kh hợp"). It is a deep storytelling voice; this is a bright, cheerful maths lesson for grades 6–9.
**Why:** second time a voice was carried over from the previous series (see [[video-2k10-nguoi-que]]: pick by the video's emotion).
**How to apply:** for lesson videos start from bright, teacher-like voices (Hải Đăng, Ngọc Huyền 2.0) and audition on the same excerpt before the full render. Round 2 delivered 2026-12-24: full cuts `output/ky-hieu-toan-thcs.ngoc-huyen.mp4` (recommended, ASR cleaner) and `.hai-dang.mp4` (R/góc/tam giác/ngang unclear to ASR), 5 samples in `voice/mau/`; user choice pending. Build: `CACH=13 bash build.sh <name> <out>` (CACH = SFX margin in dB under the voice). "hằng số"→"hàng số" and "xác suất"→"sắc xuất" came out of every voice tested, so probably an ASR limit; needs a human ear.

2026-12-24 look rejected (relayed from the team): "đổi lại style video đi họ bảo hơi xấu nhìn như giun". Uniform round-capped tubes that wriggle while morphing read as worms.
**How to apply:** never draw symbols as soft tubes again; use a real math font (Lete Sans Math Bold, OFL, in `style2/fonts/`), crisp edges, no wriggling morphs. Three new looks mocked in `style2/` (flat poster = recommended + 7 s motion test, 3D keycaps, marked exam paper); choice pending. The voice choice is also still open.
2026-12-24: user asked for "1 video nhiều style" so others can vote → `output/ky-hieu-toan-thcs.so-6-kieu.mp4` (57 s, 6 numbered looks on the same line L16: poster, keycaps, marked exam, chalkboard, 3D blocks, pixel game; voting grid at the end). Source `style2/kieu.js` + `kieu.py film out.mp4 6` (~20 s) + `tieng.py`. Vote pending; then build the full film in the chosen look.
**How to apply:** when a look is rejected, send one numbered comparison video on the same content, not separate stills.
2026-12-24: the one-after-another cut was not enough: "để theo kiểu ô lưới để họ nhìn lần biết luôn đi" → all 6 play at once in a 2×3 grid: `output/ky-hieu-toan-thcs.luoi-6-kieu.mp4` (18 s) + `.png` (`python style2/kieu.py luoi out.mp4 5`).
**How to apply:** style votes = a simultaneous grid, numbered, plus a still image.

2026-12-26: user said "làm tiếp video này đi", voice by Codex, without naming a winner of the 6-look vote. Built as a new project `ky-hieu-toan-thay-van`: dark, flat symbol flashcards, real thầy Văn sticker, Hải Đăng voice, same family as [[toan7-tam-giac-can]] and [[casio-7-thao-tac]]; opening shortened and "Cùng Empire" → "Cùng thầy Văn" (told the user). Verdict pending.
**How to apply:** continue in the new project, not the old tube one; `web/kit.js` + `web/dm.js` hold reusable flat demos for 54 symbols.
