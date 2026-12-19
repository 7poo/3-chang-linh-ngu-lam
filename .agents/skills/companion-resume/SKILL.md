---
name: companion-resume
description: Continue an interrupted AI Companion coding task or hand work between Codex and Claude using existing checkpoints and verification evidence.
---

Run harness context/status and inspect the latest authored checkpoint before changing source. Inspect current files to verify the recorded next action still applies. Technical snapshots under `.harness/local/codex/handoffs/` record lifecycle metadata, not completed work; do not promote them into acceptance evidence.

If a task is active under another provider, finish that writer's handoff before changing owner. For a paused/blocked task whose blocker is resolved, start it with owner `codex`. Preserve historical task evidence. A prior passing verification becomes stale after source changes and local reports must be recreated in a different checkout.

Native resume requires an explicit session UUID with `--resume-session`; never select a global `--last` thread. A fresh Codex session can always continue from shared context even without the previous transcript. See `docs/12-codex-harness.md` for exact commands and trust requirements.
