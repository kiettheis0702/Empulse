---
name: master-is-main-branch
description: "gen-video's main branch is master (not the old feat/ai-video-autoedit-empire-edu); new work branches from master and merges back via PR"
metadata:
  node_type: memory
  type: project
  originSessionId: c4ff1d08-0111-4a28-bf4d-411e88449376
  modified: 2026-12-21T11:44:45.972Z
---

Since 2026-12-21 the gen-video main checkout is on `master` (99a1c52), after PR #1 merged the long-running `feat/ai-video-autoedit-empire-edu` into it. The user had asked "Nhánh chính kh phải main hay master mà là cái ai video autoddit gì đó à" after Claude called the feat branch "nhánh chính", then approved making master the real main branch.

**Why:** a feat branch that lived for months drifted 112 commits ahead of master; a monorepo needs one main branch.
**How to apply:** call `master` the main branch; base new worktrees, swarm workers and PRs on `master`; keep feature branches short and merge them back by PR. Don't revive the old feat branch for new work. See [[monorepo-restructure]].
