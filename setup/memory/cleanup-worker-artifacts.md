---
name: cleanup-worker-artifacts
description: Disk fills up from swarm worktrees and QA sandboxes; delete what is merged/copied as soon as it is no longer needed
metadata:
  node_type: memory
  type: feedback
  originSessionId: c4ff1d08-0111-4a28-bf4d-411e88449376
  modified: 2026-12-21T04:33:09.819Z
---

2026-12-21 the user's disk filled up during the ViVoice swarm (C: ~1 GB free). They cleaned it themselves at ~10:45, which took out `node_modules` and `__pycache__` in active worktrees, then asked: "bạn cần giữ cái nào, nào không còn cần xong thì xóa cho tôi".

Each T3 worker worktree (`~/.t3/worktrees/gen-video/t3-*`) is about 0.6–0.8 GB. 35 of them came to about 31 GB. QA sandboxes on D: (`D:\vvqa-*`, `D:\vv-*`) were 1–2 GB each.

**Why:** the user does not want to babysit disk space while agents run. Their own cleanup can break running work.

**How to apply:**
- After merging a worker branch, remove its worktree (`git worktree remove --force`, then `prune`). Check first that HEAD is an ancestor of the integration branch.
- After copying QA evidence into `output/qa/`, delete the reviewer's sandbox.
- Tell every reviewer and worker to keep its temp folder small and to delete `node_modules`, code copies and sandbox roots when it finishes.
- Keep only what is still in use, and list what is kept and why.
- Archive location since 2026-12-21: the main checkout's `output/qa/<topic>/` (not a sibling worktree, which gets removed too).
- A worktree's `.venv` can be a **junction to the main checkout's `.venv`** (gen-video-kho-giong had one). Before deleting a worktree folder, list reparse points (`Get-ChildItem -Force -Recurse | Where LinkType`) and remove junctions first; never `rm -rf` through them. `git worktree remove --force` left the target intact on 2026-12-21, but verify the main `.venv` afterwards.
- "Dọn đi" after a merge (user, 2026-12-21) covered: merged worktrees, all merged local branches, merged remote branches on GitHub, Temp sandboxes once evidence was copied.

Related: [[vivoice-v2-swarm]].
