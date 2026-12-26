---
name: monorepo-restructure
description: "User wants gen-video turned from a tangled monolith into a monorepo (2026-12-21); Claude manages, Codex 6.3 implements; step 1 = cut import cycles via new voicecard package"
metadata:
  node_type: memory
  type: project
  originSessionId: c4ff1d08-0111-4a28-bf4d-411e88449376
  modified: 2026-12-21T12:10:53.520Z
---

2026-12-21 the user asked whether to merge ViVoice v2 or keep it separate, and said the project should be a monorepo, not a monolith. Claude proposed, and the user approved with "ok triển khai làm đi, giao cho codex, bạn quản lí":
- Stay one repo; don't split into many repos. The voice card, skills and hub are shared, and features cross packages (e.g. bug #043).
- Land v2 first: PR #2, see [[vivoice-v2-swarm]].

**Steps**
1. Cut the import cycles without moving directories.
   - The voice-card contract (`vidgen/voice_card.py`, `vidgen/studio_voices.py`) moves into a new top-level stdlib-only package `voicecard/`; the old paths stay as shims.
   - Layer rules:
     - `voicecard`: stdlib only.
     - `vidgen`: may import voicecard.
     - `voice_studio`: may import voicecard only.
     - `edit_studio`: may import vidgen and voicecard.
     - `studio_hub`: may import anything.
   - `tests/test_import_boundaries.py` enforces the rules; `docs/KIEN-TRUC-GOI.md` documents them.
   - The eccc666 edges to cut: voice_studio→vidgen.voice_card/studio_voices (25 files), vidgen/tts→voice_studio.voice_config, vidgen/cli→studio_hub.server, vidgen/audio→edit_studio.catalog, edit_studio/subtitles_asr↔voice_studio (config + collector→edit_studio.fetcher).
   - Delegated 2026-12-21 to Codex (worktree, base eccc666).
   - Progress:
     - Codex did step 1 on branch `t3/decouple-python-package-imports` @3efbf98, adding `voicecard` + `media_common` and `vidgen.catalog`, and `vidgen ui`/`hub` now runs as a subprocess. Claude's verification: 579 / 4 integration / root 227 + 1 failure that already exists on eccc666 (`test_handler_routes_byte_range_and_jobs_offline`).
     - QA FAIL; copy in `gen-video-vivoice/output/qa/monorepo-step1/2026-12-21_16-20-00/`.
     - Claude decided: M1-002 reverts the `model=auto` → card change, because the vidgen cache key has no engine, so behaviour must stay identical. M1-001 makes the edit_studio hub a subprocess and has the test catch `__import__`. M1-003 adds a Job Object tie (`media_common` helper, vidgen→media_common allowed). M1-005 completes the shims. M1-004 is only documented.
     - A fix worker was spawned from 3efbf98. Its fixes (89098b9) passed QA retest: 2,064 parity cases, 0 diffs; Job Object lifecycle checked, and real hub jobs with ffmpeg run fine.
     - Accepted: M1-006 (Job Object fallback just warns), M1-007 (scanner misses loader aliasing through variables).
     - Claude's verification: 579 / 4 / root 229 + the one pre-existing failure.
     - Pushed `refactor/monorepo-step1-boundaries` @89098b9 → PR #3 (base `feat/vivoice-studio-v2`, stacked on #2). Not merged.
     - Branch checked out in T3 worktree `t3-69f89102…` so the pull_request tools work.
     - Retest evidence: `output/qa/monorepo-step1/2026-12-21_17-30-00-retest/`.
     - The empty `t3-c81b419b…` dir was still busy; retry rmdir later.
     - The removal check blocked deleting `C:\vvqa-mono1` (339 KB); leave it.
   - 2026-12-21 user: "gộp đi, phần chưa được commit thì bạn xem tự chủ động xử lí 2 cái đó tôi cũng xong r". Claude then:
     - merged PR #2 and PR #3 (#3 retargeted with `gh pr edit --base`; the T3 tool can't stack-merge) into `feat/ai-video-autoedit-empire-edu`;
     - in the main checkout, deleted 8 untracked copies and restored 15 voice files, all verified by hash to exist in a2921ab or origin;
     - committed Casio (b4c7cf0), Empire docs (4fc80cb) and the Empire 62 project (2d6cfdf);
     - merged origin, resolving only build.py's casio `schedule_lesson` → ed7b6e0, pushed. Root 267/267, voice 580, integration 4.
     - Left untracked on purpose: research/ (never tracked), output/, tmp/, input/, other mai-* projects, the mai-tieng-anh-video skill, assets/stickers.
     - PR #1 (→ master) is still open.
2. Move directories into `apps/` and `packages/`. Re-measured 2026-12-21 after the merge:
   - ~100 files (skills ×4 copies, docs, scripts) run `python -m <pkg>` from the repo root.
   - 50 code sites build paths like `ROOT / "templates"`.
   - The D: venv has no pip. Editable installs in the repo .venv would make every worktree import the main checkout's code.
   - Claude now recommends not moving the import roots (do a lighter version instead) and asked the user to choose.
   - 2026-12-21 user: "bạn cứ xem lên kế hoach triển khai chi tiết đi rồi gửi kế hoạch đó cho codex swarm xử lí" → Claude chose the light version.
     - Plan: `docs/superpowers/plans/2026-12-21-monorepo-step2-light.md`, committed 5724c25 on integration branch `refactor/monorepo-step2-package-layout` (worktree `gen-video-mono2`, base ed7b6e0).
     - Three Codex workers (gpt-6.3-astra high, worktrees from ed7b6e0):
       - W1 `refactor/monorepo-step2-w1-tests`: tests into `<pkg>/tests`; root `conftest.py` sets the temp root in `pytest_configure` so voice keeps D:.
       - W2 `build/monorepo-step2-w2-deps`: pyproject groups + `tests/test_package_deps.py`.
       - W3 `feat/monorepo-step2-w3-runner`: `tools/run_tests.py`, hub `repo_python()` fallback, collector skip, docs.
     - Baseline at ed7b6e0 (fresh worktree): repo 290 collected / 267 non-integration; voice 586.
     - Next: merge W1→W2→W3 into mono2, run both venvs, independent Codex QA (stop at no new S1/S2).
     - User asked 2026-12-21 "UI được qa lại chưa": the last browser/e2e UI QA was at eccc666; step 1 and the merge were checked only by HTTP and Python suites. 7866 and 8010 still run pre-merge code. Claude added a browser UI QA pass to the step-2 QA (plan item 5, f4e0c50): vitest + 27 e2e, ViVoice + Hub walkthrough at 1440/390 px. Restart 8010 only with the user's OK.
     - Merged W1 (d3a1659), W2 (67cdf2e), W3 (dbb31f6) with no conflicts + Claude doc fix → **ea6dbc1**. `tools/run_tests.py` all PASS: contracts 26, vidgen 226, edit_studio 9, studio_hub 32, media_common 1, voice 580 (collector ran for real with the 2 research files copied in, then removed); voice integration 4. Repo collected 317 = 290 + 15 + 12.
     - Two Codex QA workers dispatched at ea6dbc1: code QA (ports 7890–7892, report `%TEMP%\vvqa-mono2-code\report\BUGLOG.md`) and UI QA (vitest/e2e/dist check + ViVoice + Hub browser walkthrough, ports 7893–7899 + 41973, report `%TEMP%\vvqa-mono2-ui\report\BUGLOG.md`). Copy reports to `gen-video-vivoice/output/qa/monorepo-step2/` afterwards. Not merged into the user's branch; ask first.
     - Both QA PASS. UI: vitest 10, e2e 27, all ViVoice/Hub pages OK at 1440/390; 3 pre-existing S3/S4 (Hub Tiền kỳ path label clipped on mobile, Tools tooltip clipped at 390, dist CRLF-only diff after Windows build) left unfixed. Code: 6 S3 (M2-001…006), all fixed by Claude → 67a1e77, 314ba25, dc2fc1d (head **dc2fc1d**). Full run after fixes: contracts 28, vidgen 226, edit 9, hub 32, media 1, voice 580, all PASS. Reports + integrator notes in `gen-video-vivoice/output/qa/monorepo-step2/2026-12-21_{ui,code}/`; Temp folders deleted.
     - User asked "Nhánh chính kh phải main hay master…": Claude had wrongly called the feat branch "nhánh chính"; the repo's main branch is `master` (was stuck at f1d146a, 2026-09-08). User approved "Làm đi" for: merge step 2 → feat, PR #1 feat → master, switch the main checkout to master.
     - Done 2026-12-21: PR #4 (step 2) merged into feat (7dee204); PR #1 retitled/rebodied and merged into master (**99a1c52**); main checkout switched to `master` and fast-forwarded (174 untracked files untouched); local feat branch synced to origin. In the main checkout: repo suites all PASS, collector test runs for real and passes.
     - Cleaned: 5 T3 worktrees (W1–W3, both QA), `gen-video-mono2`, 4 merged local branches. Remote branches kept. Remaining worktrees: main, gen-video-kho-giong, gen-video-vivoice (7866 + QA evidence).
     - User 2026-12-21 "Ok làm đi, giao cho codex nhớ QA lại có lỗi kêu codex fix luôn":
       - Claude restarted 8010 (it was idle and held no model lease) from the master checkout, hidden, logs in `work/logs/vivoice-8010.{out,err}.log`; 55 voices, `/studio/` serves the new UI. Both 8010 and 7866 (eccc666, from gen-video-vivoice) now share one model lease (`%LOCALAPPDATA%\ViVoice\gpu.model.lock`, held until process exit) → whichever runs a GPU job first holds it and the other answers 409. User agreed 2026-12-21 ("để 1 port thôi"): Claude stopped 7866 (idle, no GPU); only 8010 runs, UI at http://127.0.0.1:8010/studio/. `voice_studio/run_studio_next.bat` would start 7866 again.
       - Codex fix worker for M2-UI-001..003 on `fix/ui-mobile-overflow-and-dist-eol` (base master 99a1c52), evidence in `%TEMP%\vvqa-uifix\evidence`. Then loop: independent Codex QA → Codex fixes any bug → retest (cap 3 rounds), then PR into master + merge + fast-forward the main checkout.
       - Fix 1 → e099de2 (a140bf8 .gitattributes LF for web dist, e572f42 hub badge wrap, e099de2 tooltip flip via CSS anchor). QA1 FAIL: 3 originals FIXED, but UF-001 (S3, branch-caused: flipped tooltip `::after` steals clicks from the 2nd nav row), UF-002 (S3, also master: top-row tooltip steals clicks), UF-003 (S4: existing master checkout switched to branch still builds 3 EOL-modified files from stale CRLF sources). Reports archived in `gen-video-vivoice/output/qa/ui-fixes/`.
       - Fix 2 dispatched: branch `fix/ui-tooltip-pointer-and-eol` from e099de2 (pointer-events none on tooltips; build always LF). Next: QA round 2.
   - The original plan for this step:, each with its own manifest and tests.
   - Package names stay, but `python -m vidgen` from the repo root then needs PYTHONPATH or an editable install.
   - The D: venv has no pip, and a `.pth` file would pin one checkout, so path setup comes from the launchers (vs.ps1, hub).
   - Wait until the in-flight Casio/Empire work in the main checkout (vidgen/build.py, cli.py, render.py, scaffold.py, vidgen/casio.py) is committed; git merge-ort follows directory renames only for committed work.
3. Optional, later: move content (`projects/` has 459 files) out of the code.

**Why:** two runtimes already exist: vidgen uses the repo .venv; ViVoice uses `D:\AI\VoiceStudio\.venv` with torch and `requirements-lock.txt`. Yet there is one `pyproject.toml` (named "vidgen", 2 deps), and the packages import each other in cycles.
**How to apply:**
- Keep each step on its own branch, stacked on v2.
- Run the full suites (both venvs) after every step.
- Don't merge into the user's branch without asking.
- Don't touch the main checkout; other sessions work there.
- 2026-12-21 UI fixes (UF-001 tooltip click-steal, UF-002 same on master, UF-003 CRLF dist after build; plus Hub badge wrap): Codex fix round 2 → Codex QA2 PASS 676/676 → PR #5 merged into master (f4bbe63); main checkout fast-forwarded, 8010 serves it (no restart needed: static dist read from disk). Reports archived in gen-video-vivoice/output/qa/ui-fixes/2026-12-21_{qa1,fix1,fix2,qa2}. Finished T3 worktrees and merged local branches removed.
- 2026-12-21 premium UI redesign merged as PR #6 (master 5572fbd); see [[vivoice-ui-premium]]. Main checkout fast-forwarded; 8010 serves it without restart.

**2026-12-21 cleanup:** the worktrees `gen-video-vivoice` and `gen-video-kho-giong` were removed (both branches merged into master). All their QA evidence now lives in the main checkout at `gen-video/output/qa/` (the `gen-video-vivoice/output/qa/...` paths above moved there unchanged; the kho-giong SDD evidence is in `output/qa/kho-giong-2026-12-19/`).
