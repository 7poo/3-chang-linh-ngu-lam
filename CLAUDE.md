@AGENTS.md

## Claude Code integration

Use the shared harness with `--owner claude`. Project hooks add current task context at session start and remind you to checkpoint before stopping with unrecorded changes. They do not run models or approve tool calls.

Use `python scripts/harness.py context` after compaction or when switching sessions. Follow the normal permissions of Claude Code; the harness does not grant extra access. Read `docs/10-agent-harness.md` for native CLI usage and limitations.
