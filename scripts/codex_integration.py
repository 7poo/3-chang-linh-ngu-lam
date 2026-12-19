"""Validate the native Codex harness; optional native smoke makes no model request."""
import argparse
import json
from pathlib import Path
import queue
import re
import shlex
import shutil
import subprocess
import sys
import threading
import time
import tomllib

ROOT = Path(__file__).resolve().parents[1]
SKILLS = ("companion-implement", "companion-review", "companion-resume")
REPORT_FIELDS = {"task_id", "mode", "claimed_status", "summary", "checks_run", "limitations", "next_action"}


def load(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def validate_result(data, task_id, mode):
    if not isinstance(data, dict) or set(data) != REPORT_FIELDS:
        raise ValueError("Codex report has missing or extra fields")
    if data["task_id"] != task_id or data["mode"] != mode:
        raise ValueError("Codex report does not match requested task/mode")
    statuses = {"reviewed", "blocked"} if mode == "review" else {"ready_for_verification", "in_progress", "blocked"}
    if data["claimed_status"] not in statuses:
        raise ValueError("Invalid claimed status for this mode; report cannot authorize completion")
    for key in ("summary", "next_action"):
        if not isinstance(data[key], str):
            raise ValueError(f"Codex report {key} must be a string")
    for key in ("checks_run", "limitations"):
        if not isinstance(data[key], list) or not all(isinstance(v, str) for v in data[key]):
            raise ValueError(f"Codex report {key} must be a string array")
    return data


def hook_argv(handler):
    # The bootstrap is a fixed python -c program, not shell interpolation.
    argv = shlex.split(handler["command"], posix=True)
    if len(argv) != 3 or argv[:2] != ["python", "-c"]:
        raise ValueError("Expected the portable Python Codex hook dispatcher")
    return [sys.executable, *argv[1:]]


def discovered_skills(prompt_json):
    def strings(value):
        if isinstance(value, str):
            yield value
        elif isinstance(value, dict):
            for item in value.values():
                yield from strings(item)
        elif isinstance(value, list):
            for item in value:
                yield from strings(item)
    text = "\n".join(strings(prompt_json)).replace("\\", "/")
    # Count actual catalog entries, not mentions of skill names in AGENTS.md.
    return {name: bool(re.search(rf"(?m)^\s*- {re.escape(name)}:.*\(file: [^\n]*{re.escape(name)}/SKILL\.md\)", text))
            for name in SKILLS}


def check_project(root=ROOT):
    root = Path(root).resolve()
    config = tomllib.loads((root / ".codex/config.toml").read_text(encoding="utf-8-sig"))
    if config.get("sandbox_mode") != "workspace-write" or config.get("approval_policy") != "on-request":
        raise ValueError("Codex project defaults must preserve workspace-write and normal approvals")
    if config.get("features", {}).get("hooks") is not True:
        raise ValueError("Codex lifecycle hooks must be enabled")
    if "hooks" in config:
        raise ValueError("Define project hooks in one place: .codex/hooks.json")
    hooks = load(root / ".codex/hooks.json")["hooks"]
    required = {"SessionStart", "PreCompact", "Stop", "Interrupt"}
    if set(hooks) != required:
        raise ValueError("Missing or unexpected Codex lifecycle hook events")
    commands = set()
    for event, groups in hooks.items():
        if not isinstance(groups, list) or len(groups) != 1 or len(groups[0].get("hooks", [])) != 1:
            raise ValueError(f"Expected exactly one dispatcher for {event}")
        handler = groups[0]["hooks"][0]
        if handler.get("type") != "command" or handler.get("async", False):
            raise ValueError("Lifecycle policy uses synchronous command hooks")
        if not 0 < handler.get("timeout", 0) <= (3 if event == "Interrupt" else 15):
            raise ValueError(f"Unexpected timeout for {event}")
        hook_argv(handler)
        commands.add(handler["command"])
        if event == "SessionStart":
            pattern = groups[0].get("matcher", "")
            if not all(re.fullmatch(pattern, source) for source in ("startup", "resume", "compact", "clear", "fork")):
                raise ValueError("SessionStart must restore context for every supported source")
    if len(commands) != 1:
        raise ValueError("Codex lifecycle events must share one dispatcher")
    schema = load(root / ".harness/schemas/codex-result.schema.json")
    if schema.get("type") != "object" or schema.get("additionalProperties") is not False:
        raise ValueError("Codex output schema must be a closed object")
    if set(schema["required"]) != set(schema["properties"]) or set(schema["required"]) != REPORT_FIELDS:
        raise ValueError("Codex strict output schema must require all declared fields")
    if set(schema["properties"]["claimed_status"].get("enum", [])) != {"ready_for_verification", "in_progress", "blocked", "reviewed"}:
        raise ValueError("Codex report statuses must not include an automatic completion authority")
    for name in SKILLS:
        text = (root / ".agents/skills" / name / "SKILL.md").read_text(encoding="utf-8")
        if not text.startswith("---\n") or f"name: {name}\n" not in text or "\ndescription: " not in text:
            raise ValueError(f"Invalid skill frontmatter: {name}")
    return {"ok": True, "events": sorted(hooks), "skills": list(SKILLS), "output_schema": "valid"}


def native_configuration(native, root):
    """Read effective config and hook metadata over native stdio RPC. No thread or model is started."""
    process = subprocess.Popen([native, "app-server", "--stdio", "--strict-config"], cwd=root,
                               stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                               text=True, encoding="utf-8")
    messages = queue.Queue()

    def read_responses():
        for line in process.stdout:
            try:
                messages.put(json.loads(line))
            except ValueError:
                pass
        messages.put(None)

    reader = threading.Thread(target=read_responses, daemon=True)
    reader.start()

    def request(request_id, method, params):
        process.stdin.write(json.dumps({"id": request_id, "method": method, "params": params}) + "\n")
        process.stdin.flush()
        deadline = time.monotonic() + 15
        while True:
            remaining = deadline - time.monotonic()
            if remaining <= 0:
                raise ValueError("Native Codex metadata request timed out")
            try:
                response = messages.get(timeout=remaining)
            except queue.Empty as exc:
                raise ValueError("Native Codex metadata request timed out") from exc
            if response is None:
                raise ValueError("Native Codex metadata process ended early")
            if response.get("id") == request_id:
                if "error" in response:
                    raise ValueError(f"Native Codex metadata request failed: {method}")
                return response["result"]

    try:
        request(1, "initialize", {"clientInfo": {"name": "companion-harness-smoke", "version": "0.2"},
                                  "capabilities": {"experimentalApi": True}})
        process.stdin.write(json.dumps({"method": "initialized"}) + "\n")
        process.stdin.flush()
        config = request(2, "config/read", {"cwd": str(root), "includeLayers": True})
        hook_data = request(3, "hooks/list", {"cwds": [str(root)]})
        project_path = (root / ".codex").resolve()
        layers = [layer for layer in config.get("layers", [])
                  if isinstance(layer.get("name"), dict) and layer["name"].get("type") == "project"
                  and Path(layer["name"].get("dotCodexFolder", "")).resolve() == project_path]
        project_hooks = []
        for entry in hook_data.get("data", []):
            for hook in entry.get("hooks", []):
                if Path(hook.get("sourcePath") or ".").resolve() == project_path / "hooks.json":
                    project_hooks.append(hook)
        active = bool(layers) and all(layer.get("disabledReason") is None for layer in layers)
        # Return allowlisted metadata only. Never return raw config, hook commands or user secrets.
        return {"project_layer_recognized": bool(layers), "project_layer_active": active,
                "project_hook_events": sorted(h.get("eventName") for h in project_hooks),
                "hook_trust_states": sorted({str(h.get("trustStatus")) for h in project_hooks}),
                "activation_note": "Inspect project trust and /hooks; harness never grants trust automatically"}
    finally:
        process.terminate()
        try:
            process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait()
        process.stdin.close()
        reader.join(timeout=1)
        process.stdout.close()


def smoke(root=ROOT):
    root = Path(root).resolve()
    result = {"project": check_project(root), "model_requests": 0}
    native = shutil.which("codex")
    if not native or Path(native).suffix.lower() in {".cmd", ".bat"}:
        raise ValueError("Native Codex executable is needed for smoke; static check is still available")
    version = subprocess.run([native, "--version"], capture_output=True, text=True, timeout=15, check=True)
    result["cli_version"] = version.stdout.strip()
    help_run = subprocess.run([native, "exec", "--help"], capture_output=True, text=True, timeout=15, check=True)
    flags = ("--sandbox", "--strict-config", "--output-schema", "--output-last-message")
    result["adapter_flags_available"] = all(flag in help_run.stdout for flag in flags)
    if not result["adapter_flags_available"]:
        raise ValueError("Installed Codex does not support required adapter flags")
    # This command renders local instructions without calling the model. Never persist its raw output:
    # it can include user/global instructions or plugin descriptions.
    # This CLI supports --strict-config on exec/app-server, but rejects it on debug.
    rendered = subprocess.run([native, "debug", "prompt-input", "Local harness smoke; do not call a model."],
                              cwd=root, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=45)
    result["prompt_render_exit_code"] = rendered.returncode
    result["shared_guidance_loaded"] = "Build the AI Companion described in this repository" in rendered.stdout
    result["raw_prompt_saved"] = False
    if rendered.returncode != 0 or not result["shared_guidance_loaded"]:
        raise ValueError("Native instruction render failed or AGENTS.md was not loaded; inspect local Codex configuration")
    result["native_skill_catalog"] = discovered_skills(json.loads(rendered.stdout))
    if not all(result["native_skill_catalog"].values()):
        raise ValueError("One or more repository skills are missing from the native skill catalog")
    result["native_configuration"] = native_configuration(native, root)
    # Execute the actual registered dispatcher from a nested cwd; no model and no invented completion.
    handler = load(root / ".codex/hooks.json")["hooks"]["SessionStart"][0]["hooks"][0]
    call = subprocess.run(hook_argv(handler), cwd=root / "docs", input=json.dumps({
        "hook_event_name": "SessionStart", "session_id": "synthetic-smoke", "source": "startup"}),
        capture_output=True, text=True, encoding="utf-8", timeout=15, check=True)
    output = json.loads(call.stdout)
    result["nested_hook_dispatcher"] = output.get("hookSpecificOutput", {}).get("hookEventName") == "SessionStart"
    if not result["nested_hook_dispatcher"]:
        raise ValueError("Registered hook dispatcher failed from nested directory")
    result["ok"] = True
    return result


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("command", choices=("check", "smoke"))
    args = cli.parse_args()
    try:
        result = check_project() if args.command == "check" else smoke()
        print(json.dumps(result, ensure_ascii=False, indent=2))
        return 0
    except (OSError, ValueError, KeyError, TypeError, subprocess.SubprocessError) as exc:
        # Do not echo native stdout/stderr or user config into diagnostics.
        print(f"codex integration: {type(exc).__name__}: {str(exc)[:200]}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
