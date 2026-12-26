---
name: studio-one-ui
description: "2026-12-22 user approved all 4 monorepo follow-ups (studio_app = main UI, web/ out of voice, preprod to vidgen, projects/ own repo) and wants the UI easy to read and manage; Codex implements, Claude integrates"
metadata:
  node_type: memory
  type: project
  originSessionId: e58b31db-9cd2-4170-8ab4-069c9b64dbc1
  modified: 2026-12-22T14:13:52.344Z
---

User 2026-12-22: "cứ làm theo đề xuất, nhưng nên tổ chức sao cho giao diện nhìn dễ nhìn và dễ quản lí, rồi giao codex làm đi".

Plan: `docs/superpowers/plans/2026-12-22-studio-mot-giao-dien.md` on branch `refactor/studio-web-app` (integration worktree `gen-video-studio-web`, base master 060754a, plan commit 7c97d11). It replaces Task 7 of [[studio-chat-plan]].

- Wave 1 (3 Codex gpt-6.3-astra high, T3 worktrees): T1 `refactor/studio-web-t1-server` (web/ at root, studio_app main server, single-instance lock, web suite in run_tests), T2 `refactor/studio-web-t2-preprod`, T3 `feat/studio-web-t3-library-api`.
- Wave 2 after Claude merges wave 1: T4 `feat/studio-web-t4-ui` (5 labelled nav groups with tabs, Video page, features/ folders). Then independent Codex QA, user looks, PR to master.
- Later, own plan: projects/ into its own repo. Wait until other sessions' uncommitted work in projects/ is committed; repo name and visibility need the user.

**Why:** 10 unlabelled icons, no place to manage rendered videos, two web UIs.
**How to apply:** new UI features go in studio_app + web/, not studio_hub. A second studio_app instance on the same state dir marks running chats as interrupted, so keep one instance.

**Status 2026-12-22 (late):** built and tested on local branch `refactor/studio-web-app` (worktree `gen-video-studio-web`, HEAD 3d87670), not pushed. Three Codex QA rounds each found bugs; the round-3 ones were fixed and checked by Claude only. Trial server on port 7898 uses throwaway state. Waiting for the user's trial and OK before the PR to `master`; then clean up the merged T3 worktrees. See [[claude-designs-codex-builds]].

**2026-12-23, scope extended by the user:** every feature missing from the web gets a mockup, then Codex builds it, Claude is QA and sends bugs back to Codex until clean. Mockup at 94f58ac/8aa55f9 on the same branch; plan `docs/superpowers/plans/2026-12-23-studio-lam-video-tren-web.md`. Video group has 4 tabs: Kho video, Dựng mới, Biên tập, Kho mẫu. Wave 1 = shared base (`feat/studio-work-base`, delegated 12-23); wave 2 = 4 parallel tasks (create, bench, shorts + compare, shelf + machine); wave 3 = Claude QA loop. PR to `master` waits for all of it and the user's OK.

**Status 2026-12-23 (13:10):** all 4 parts built, 3 Claude QA rounds clean, merged locally at b3aa99a on `refactor/studio-web-app` (not pushed). Trial server on 7898 = this build on the real repo with throwaway voice state (no voices listed). Next: user trial → OK → push, PR to `master`, merge, clean T3 worktrees.


**2026-12-23 (13:55):** chat box redone on the user's request "làm giống kiểu T3 đi" (T3 Code composer: paperclip left, borderless pickers + round send right); they then asked for a reasoning picker, now added (Claude/Codex; Antigravity carries the level in the model name). Local HEAD 770937b, live on 7898, still not pushed.


**MERGED 2026-12-23:** PR #7 into `master` (935532b) on the user's order; main checkout updated to it. All suites passed first (voice_studio 796). Left: offered to remove 13 merged T3 worktrees (~6 GB), waiting for the user; trial server 7898 still runs from worktree `gen-video-studio-web`, so move it before removing that one.

12-23 (14:40): the 13 merged worktrees are removed (user: "dọn đi"); branches kept. `curl_cffi` 0.16.0 installed in the repo `.venv` 12-23 (user OK); TikTok links download. It bypassed the private-address guard, so `guard_curl()` was added (public_url.py, fetch.py, test, pyproject): uncommitted in the main checkout AND copied uncommitted to gen-video-studio-web; asked the user whether to commit+push.
