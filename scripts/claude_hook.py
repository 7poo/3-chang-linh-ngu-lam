"""Claude hook transport. Never reads transcripts, secrets or the full user prompt."""
import json
from pathlib import Path
import sys

from harness import HarnessError, Repository, fingerprint


def response(repo, event):
    name = event.get("hook_event_name")
    if name == "SessionStart":
        return {"hookSpecificOutput": {"hookEventName": name,
                                      "additionalContext": json.dumps(repo.context(), ensure_ascii=False)}}
    if name == "Stop" and not event.get("stop_hook_active"):
        state = repo.state()
        active = state["active_task"]
        if active:
            task = state["tasks"][active]
            checkpoint = task.get("last_checkpoint", {})
            if task.get("owner") == "claude" and checkpoint.get("source_digest") != fingerprint(repo.root):
                return {"decision": "block", "reason": (
                    f"Task {active} has no checkpoint for current source. Record factual progress with "
                    "python scripts/harness.py checkpoint --summary \"...\" --next \"...\" --pause; "
                    "or verify and complete if acceptance criteria are met. Do not mark unfinished work done.")}
    return {}


def main():
    try:
        # Only read the event metadata needed for context/stop; no transcript access.
        event = json.load(sys.stdin)
        root = Path(__file__).resolve().parents[1]
        current = Path(event.get("cwd", root)).resolve()
        for candidate in (current, *current.parents):
            if (candidate / ".harness/config.json").is_file():
                root = candidate
                break
        print(json.dumps(response(Repository(root), event), ensure_ascii=False))
        return 0
    except (HarnessError, OSError, ValueError, TypeError, AttributeError) as exc:
        # A convenience hook must not trap the user in a stop loop.
        print(json.dumps({"systemMessage": f"Harness hook unavailable: {type(exc).__name__}. Run harness doctor."}))
        return 0


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
