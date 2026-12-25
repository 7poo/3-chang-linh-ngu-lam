"""Small synthetic checkout for harness behavior tests."""

import json
from pathlib import Path
from shutil import copyfile


ROOT = Path(__file__).resolve().parents[1]


def create_repository(root):
    files = (
        ".agents/skills/companion-implement/SKILL.md",
        ".agents/skills/companion-resume/SKILL.md",
        ".agents/skills/companion-review/SKILL.md",
        ".codex/config.toml",
        ".codex/hooks.json",
        ".harness/config.json",
        ".harness/features.json",
        ".harness/schemas/codex-result.schema.json",
        "prototype/math.js",
        "scripts/claude_hook.py",
        "scripts/codex_hook.py",
        "scripts/codex_integration.py",
        "scripts/harness.py",
        "tests/math.test.js",
    )
    for relative in files:
        target = root / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        copyfile(ROOT / relative, target)

    features = json.loads((root / ".harness/features.json").read_text(encoding="utf-8"))["features"]
    documents = {relative for feature in features for relative in feature["docs"]}
    documents.update({"AGENTS.md", "README.md", "docs/10-agent-harness.md", "docs/11-harness-research.md"})
    for relative in documents:
        target = root / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text("# Synthetic requirements\n", encoding="utf-8")
    (root / "CLAUDE.md").write_text("@AGENTS.md\n", encoding="utf-8")
