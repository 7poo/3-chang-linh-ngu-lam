"""Codex lifecycle hooks. Do not consume transcripts, model output or tool arguments."""
import hashlib
import json
import os
from pathlib import Path
import sys

from harness import HarnessError, Repository, atomic_json, fingerprint, now

MAX_EVENT_BYTES = 1024 * 1024


def technical_snapshot(repo, event):
    state = repo.state()
    key = state["active_task"]
    task = state["tasks"].get(key, {})
    # Hash session IDs before using them in paths; never accept an event-supplied path.
    session = str(event.get("session_id", "unknown"))
    safe_id = hashlib.sha256(session.encode()).hexdigest()[:24]
    snapshot = {"schema_version": 1, "at": now(), "event": event["hook_event_name"],
                "active_task": key, "owner": task.get("owner"),
                "last_authored_checkpoint": task.get("last_checkpoint"),
                "note": "Technical snapshot only; no inferred progress or acceptance."}
    path = repo.root / ".harness/local/codex/handoffs" / f"{safe_id}.json"
    atomic_json(path, snapshot)
    return path


def response(repo, event):
    name = event.get("hook_event_name")
    if os.environ.get("COMPANION_HARNESS_MODE") == "review" and name != "SessionStart":
        return {}
    if name == "SessionStart":
        context = repo.context()
        context["codex"] = {"source": event.get("source"),
                            "hint": "Read only linked requirements; use shared verify/complete gates."}
        return {"hookSpecificOutput": {"hookEventName": name,
                                      "additionalContext": json.dumps(context, ensure_ascii=False)}}
    if name in {"PreCompact", "Interrupt"}:
        state = repo.state()
        if state["active_task"] and state["tasks"][state["active_task"]].get("owner") == "codex":
            technical_snapshot(repo, event)
        return {}
    if name == "Stop" and not event.get("stop_hook_active"):
        state = repo.state()
        key = state["active_task"]
        if key:
            task = state["tasks"][key]
            if task.get("owner") == "codex" and task.get("last_checkpoint", {}).get("source_digest") != fingerprint(repo.root):
                return {"decision": "block", "reason": (
                    f"Task {key} has unrecorded progress. Write a factual checkpoint using "
                    "python scripts/harness.py checkpoint --summary \"...\" --next \"...\" --pause "
                    "or verify and complete if acceptance is met. Do not invent completion. "
                    "If the user requested a stop or interruption, respect that request.")}
    return {}


def main():
    try:
        raw = sys.stdin.buffer.read(MAX_EVENT_BYTES + 1)
        if len(raw) > MAX_EVENT_BYTES:
            raise HarnessError("Hook event exceeds input limit")
        event = json.loads(raw.decode("utf-8-sig"))
        if not isinstance(event, dict):
            raise HarnessError("Hook event must be an object")
        # The trusted script location selects the repo, never cwd/transcript_path from input.
        repo = Repository(Path(__file__).resolve().parents[1])
        result = response(repo, event)
    except (HarnessError, OSError, ValueError, TypeError, KeyError) as exc:
        # Advisory lifecycle hooks must not trap a user when local state is corrupt.
        result = {"systemMessage": f"Codex harness hook unavailable ({type(exc).__name__}); run harness doctor."}
    print(json.dumps(result, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
