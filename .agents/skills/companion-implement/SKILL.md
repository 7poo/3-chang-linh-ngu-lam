---
name: companion-implement
description: Implement an AI Companion backlog task in this repository using its acceptance criteria, executable checks, and shared Codex/Claude progress state.
---

Run `python scripts/harness.py context` and read the selected task's linked requirements. Resume the active task; otherwise claim a ready task with owner `codex`. Do not overwrite an active Claude or human task.

For this product, check family/child authorization, real-world completion provenance, consent and memory lifecycle when the change touches them. Their requirements live in `docs/02-prd-mvp.md`, `docs/05-data-and-memory.md` and `docs/06-safety-and-privacy.md`; read only relevant sections.

Use the implementation workflow in `.harness/prompts/implement.md`. Write acceptance evidence before the final verify so its source fingerprint is covered. Application tasks need a real application check attached to that feature, not only the harness suite. Record unfinished work with checkpoint/pause; use the harness complete command only after criteria are met.
