"""Repository harness shared by Codex and Claude Code; Python 3.12+, stdlib only.

This is a workflow/evidence gate, not a security sandbox or a correctness oracle.
"""
from __future__ import annotations

import argparse
from contextlib import contextmanager
from datetime import datetime, timezone
import hashlib
import json
import math
import os
from pathlib import Path
import re
import shutil
import signal
import subprocess
import sys
import time
from urllib.parse import unquote, urlsplit
import uuid


class HarnessError(Exception):
    pass


IGNORED_DIRS = {".git", "node_modules", ".venv", "venv", "__pycache__", ".next", "dist", "coverage"}
IGNORED_DIR_PATHS = {".harness/reports", ".harness/local", "web/.data"}
IGNORED_PATHS = {".harness/state.json", ".harness/write.lock"}
STATUSES = {"pending", "in_progress", "paused", "blocked", "done"}


def now():
    return datetime.now(timezone.utc).isoformat()


def read_json(path):
    try:
        return json.loads(path.read_text(encoding="utf-8-sig"))
    except (OSError, ValueError) as exc:
        if isinstance(exc, json.JSONDecodeError) and re.search(r"(?m)^<{7}(?: |$)", exc.doc):
            raise HarnessError(f"Git conflict in {path}. Resolve the conflict markers and retry.") from exc
        raise HarnessError(f"Cannot read JSON {path.name}: {exc}") from exc


def atomic_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_name(f".{path.name}.{uuid.uuid4().hex}.tmp")
    try:
        temporary.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        os.replace(temporary, path)
    finally:
        temporary.unlink(missing_ok=True)


def inside(root, relative):
    if not isinstance(relative, str) or not relative or Path(relative).is_absolute():
        raise HarnessError(f"Expected a repository-relative path: {relative!r}")
    candidate = (root / relative).resolve()
    if not candidate.is_relative_to(root.resolve()):
        raise HarnessError(f"Path escapes repository: {relative}")
    return candidate


def source_files(root):
    for base, dirs, files in os.walk(root):
        parent = Path(base).relative_to(root)
        selected = [d for d in dirs if d not in IGNORED_DIRS
                    and (parent / d).as_posix() not in IGNORED_DIR_PATHS]
        for name in selected:
            if (Path(base) / name).is_symlink():
                raise HarnessError(f"Source directory symlink is not supported: {name}")
        dirs[:] = sorted(selected)
        for name in sorted(files):
            path = Path(base) / name
            relative = path.relative_to(root).as_posix()
            if (relative in IGNORED_PATHS or name.endswith((".pyc", ".pyo", ".tmp", ".pem"))
                    or name == ".env" or (name.startswith(".env.") and name != ".env.example")
                    or relative in {".claude/settings.local.json", "CLAUDE.local.md"}):
                continue
            if path.is_symlink():
                raise HarnessError(f"Source symlink is not supported: {relative}")
            yield path


def fingerprint(root):
    digest = hashlib.sha256()
    for path in sorted(source_files(root)):
        relative = path.relative_to(root).as_posix().encode()
        digest.update(len(relative).to_bytes(4, "big"))
        digest.update(relative)
        digest.update(path.stat().st_size.to_bytes(8, "big"))
        with path.open("rb") as stream:
            for chunk in iter(lambda: stream.read(65536), b""):
                digest.update(chunk)
    return digest.hexdigest()


@contextmanager
def writer_lock(root):
    path = root / ".harness/write.lock"
    try:
        with path.open("x", encoding="utf-8") as stream:
            json.dump({"pid": os.getpid(), "created_at": now()}, stream)
    except FileExistsError as exc:
        raise HarnessError("Harness writer is busy. If interrupted, inspect .harness/write.lock and its PID before removing it.") from exc
    try:
        yield
    finally:
        path.unlink(missing_ok=True)


class Repository:
    def __init__(self, root):
        self.root = Path(root).resolve()

    def config(self):
        data = read_json(self.root / ".harness/config.json")
        if not isinstance(data, dict) or data.get("schema_version") != 1:
            raise HarnessError("Unsupported config schema")
        checks = data.get("checks")
        if not isinstance(checks, list) or not checks:
            raise HarnessError("At least one executable check is required")
        seen = set()
        for item in checks:
            if not isinstance(item, dict):
                raise HarnessError("Invalid check entry")
            key, argv, timeout = item.get("id"), item.get("argv"), item.get("timeout_seconds")
            if not isinstance(key, str) or not re.fullmatch(r"[a-z][a-z0-9-]*", key) or key in seen:
                raise HarnessError("Invalid or duplicate check ID")
            seen.add(key)
            if not isinstance(argv, list) or not argv or not all(isinstance(v, str) and v for v in argv):
                raise HarnessError(f"Check {key} must use an argv array, not a shell string")
            if item.get("scope") not in {"harness", "application"}:
                raise HarnessError(f"Invalid scope for {key}")
            if isinstance(timeout, bool) or not isinstance(timeout, (int, float)) or not math.isfinite(timeout) or not 0 < timeout <= 600:
                raise HarnessError(f"Invalid timeout for {key}: use 1–600 seconds")
        providers = data.get("providers", {})
        if not isinstance(providers, dict):
            raise HarnessError("Providers must be an object")
        for name in ("codex", "claude"):
            value = providers.get(name, {})
            if not isinstance(value, dict) or value.get("binary") != name:
                raise HarnessError(f"Expected native {name} binary")
        if providers["codex"].get("sandbox") != "workspace-write":
            raise HarnessError("Codex adapter requires workspace-write sandbox")
        claude = providers["claude"]
        turns, budget = claude.get("max_turns"), claude.get("max_budget_usd")
        if isinstance(turns, bool) or not isinstance(turns, int) or not 1 <= turns <= 100:
            raise HarnessError("Claude max_turns must be 1–100")
        if isinstance(budget, bool) or not isinstance(budget, (int, float)) or not math.isfinite(budget) or not 0 < budget <= 100:
            raise HarnessError("Claude budget must be >0 and <=100 USD")
        return data

    def features(self):
        data = read_json(self.root / ".harness/features.json")
        if (not isinstance(data, dict) or data.get("schema_version") != 1
                or not isinstance(data.get("features"), list) or not data["features"]):
            raise HarnessError("Invalid features schema")
        checks = {c["id"] for c in self.config()["checks"]}
        result = {}
        for feature in data["features"]:
            if not isinstance(feature, dict):
                raise HarnessError("Invalid feature")
            key = feature.get("id")
            if not isinstance(key, str) or not re.fullmatch(r"[A-Z][A-Z0-9_-]*", key) or key in result:
                raise HarnessError("Invalid or duplicate feature ID")
            for field in ("title",):
                if not isinstance(feature.get(field), str) or not feature[field].strip():
                    raise HarnessError(f"Missing {field} in {key}")
            for field in ("depends_on", "docs", "checks"):
                if not isinstance(feature.get(field), list) or not all(isinstance(v, str) for v in feature[field]):
                    raise HarnessError(f"Invalid {field} in {key}")
            if not feature["checks"] or not set(feature["checks"]) <= checks:
                raise HarnessError(f"Unknown or missing checks in {key}")
            if not isinstance(feature.get("requires_application_check"), bool):
                raise HarnessError(f"Missing requires_application_check in {key}")
            criteria = feature.get("criteria")
            if not isinstance(criteria, list) or not criteria:
                raise HarnessError(f"Missing acceptance criteria in {key}")
            ids = set()
            for criterion in criteria:
                if (not isinstance(criterion, dict) or not isinstance(criterion.get("id"), str)
                        or not criterion["id"].startswith(key + "-") or criterion["id"] in ids
                        or not isinstance(criterion.get("text"), str) or not criterion["text"].strip()):
                    raise HarnessError(f"Invalid/duplicate criterion in {key}")
                ids.add(criterion["id"])
            for relative in feature["docs"]:
                if not inside(self.root, relative).is_file():
                    raise HarnessError(f"Missing document {relative}")
            result[key] = feature
        visiting, visited = set(), set()

        def visit(key):
            if key not in result:
                raise HarnessError(f"Unknown dependency {key}")
            if key in visiting:
                raise HarnessError(f"Dependency cycle at {key}")
            if key in visited:
                return
            visiting.add(key)
            for dependency in result[key]["depends_on"]:
                visit(dependency)
            visiting.remove(key)
            visited.add(key)

        for key in result:
            visit(key)
        return result

    def state(self):
        data = read_json(self.root / ".harness/state.json")
        if (not isinstance(data, dict) or data.get("schema_version") != 1
                or not isinstance(data.get("tasks"), dict)):
            raise HarnessError("Invalid state schema")
        features = self.features()
        for key, task in data["tasks"].items():
            if key not in features or not isinstance(task, dict) or task.get("status") not in STATUSES:
                raise HarnessError(f"Invalid task state: {key}")
        active = data.get("active_task")
        running = [key for key, value in data["tasks"].items() if value["status"] == "in_progress"]
        if active is not None and (active not in features or active not in running):
            raise HarnessError("Active task must reference an in_progress task")
        if running != ([] if active is None else [active]):
            raise HarnessError("Only one active task is supported per checkout")
        return data

    def save(self, state):
        atomic_json(self.root / ".harness/state.json", state)

    def check(self):
        self.config()
        self.features()
        self.state()
        for required in ("AGENTS.md", "CLAUDE.md", "docs/10-agent-harness.md", "docs/11-harness-research.md"):
            if not (self.root / required).is_file():
                raise HarnessError(f"Missing {required}")
        if "@AGENTS.md" not in (self.root / "CLAUDE.md").read_text(encoding="utf-8"):
            raise HarnessError("CLAUDE.md must import shared AGENTS.md")
        errors = []
        for path in source_files(self.root):
            if path.suffix != ".md":
                continue
            content = path.read_text(encoding="utf-8-sig")
            if len(re.findall(r"(?m)^```", content)) % 2:
                errors.append(f"Unbalanced code fences: {path.name}")
            for match in re.finditer(r"\]\((<[^>]+>|[^\s)]+)(?:\s+\"[^\"]*\")?\)", content):
                target = match.group(1).strip("<>")
                parsed = urlsplit(target)
                if parsed.scheme or parsed.netloc or not parsed.path:
                    continue
                candidate = (path.parent / unquote(parsed.path)).resolve()
                if not candidate.is_relative_to(self.root) or not candidate.exists():
                    errors.append(f"Broken/escaping local link in {path.name}: {target}")
        if errors:
            raise HarnessError("\n".join(errors))
        return {"ok": True, "features": len(self.features()), "message": "Schemas, dependency graph and local Markdown links pass"}

    def status(self):
        state, features = self.state(), self.features()
        rows = []
        for key, feature in features.items():
            task = state["tasks"].get(key, {})
            status = task.get("status", "pending")
            unmet = [d for d in feature["depends_on"] if state["tasks"].get(d, {}).get("status") != "done"]
            rows.append({"id": key, "status": status, "ready": status in {"pending", "paused", "blocked"} and not unmet,
                         "unmet_dependencies": unmet, "title": feature["title"]})
        return {"active_task": state["active_task"], "tasks": rows}

    def start(self, key, owner):
        with writer_lock(self.root):
            state, features = self.state(), self.features()
            if key not in features:
                raise HarnessError(f"Unknown task {key}")
            if state["active_task"]:
                raise HarnessError(f"Already active: {state['active_task']}; resume or checkpoint --pause first")
            row = next(item for item in self.status()["tasks"] if item["id"] == key)
            if not row["ready"]:
                raise HarnessError(f"Task not ready: {key}; unmet={row['unmet_dependencies']}, status={row['status']}")
            task = state["tasks"].setdefault(key, {})
            task.update({"status": "in_progress", "owner": owner, "started_at": now()})
            state["active_task"] = key
            self.save(state)
        return {"started": key, "owner": owner}

    def context(self, key=None):
        state, features = self.state(), self.features()
        key = key or state["active_task"]
        if key is not None and key not in features:
            raise HarnessError(f"Unknown task {key}")
        ready = [r["id"] for r in self.status()["tasks"] if r["ready"]]
        result = {"project": "AI Companion; children 8–12; mobile-first web; Vietnamese",
                  "read_first": "AGENTS.md", "active_task": state["active_task"], "ready_tasks": ready,
                  "rules": ["Use synthetic data", "One active task per checkout", "Verify before complete",
                            "Harness checks do not validate application behavior"]}
        if key:
            result["feature"] = features[key]
            result["progress"] = state["tasks"].get(key, {"status": "pending"})
        return result

    def checkpoint(self, summary, next_action, pause=False, blocked=None):
        if not summary.strip() or not next_action.strip():
            raise HarnessError("Checkpoint needs factual --summary and --next")
        with writer_lock(self.root):
            state = self.state()
            key = state["active_task"]
            if not key:
                raise HarnessError("No active task to checkpoint")
            entry = {"at": now(), "summary": summary, "next": next_action, "blocked": blocked,
                     "source_digest": fingerprint(self.root)}
            task = state["tasks"][key]
            task["last_checkpoint"] = entry
            if pause or blocked:
                task["status"] = "blocked" if blocked else "paused"
                state["active_task"] = None
            self.save(state)
        return {"checkpointed": key, "status": task["status"]}

    def verify(self):
        with writer_lock(self.root):
            state, config = self.state(), self.config()
            before = fingerprint(self.root)
            run_id = uuid.uuid4().hex
            report_dir = self.root / ".harness/reports" / run_id
            report_dir.mkdir(parents=True)
            results = []
            for check in config["checks"]:
                argv = [sys.executable if value == "{python}" else value for value in check["argv"]]
                output_path = report_dir / f"{check['id']}.log"
                started = time.monotonic()
                error = None
                try:
                    with output_path.open("wb") as output:
                        code = run_check(argv, self.root, check["timeout_seconds"], output)
                except (HarnessError, OSError, subprocess.TimeoutExpired) as exc:
                    code, error = -1, type(exc).__name__
                results.append({"id": check["id"], "scope": check["scope"], "argv": check["argv"],
                                "returncode": code, "error": error,
                                "seconds": round(time.monotonic() - started, 3),
                                "log": output_path.relative_to(self.root).as_posix()})
            after = fingerprint(self.root)
            report = {"schema_version": 1, "at": now(), "source_digest": before,
                      "source_unchanged": before == after, "checks": results,
                      "passed": before == after and all(r["returncode"] == 0 for r in results)}
            path = report_dir / "verification.json"
            atomic_json(path, report)
            state["last_verification"] = {"report": path.relative_to(self.root).as_posix(),
                                          "report_sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
                                          "source_digest": before, "passed": report["passed"]}
            self.save(state)
        return report

    def complete(self, key, evidence_path):
        with writer_lock(self.root):
            state, features, config = self.state(), self.features(), self.config()
            if state["active_task"] != key:
                raise HarnessError("Only the active task can be completed")
            feature = features[key]
            evidence_file = inside(self.root, evidence_path)
            evidence = read_json(evidence_file)
            if not isinstance(evidence, dict) or evidence.get("feature_id") != key:
                raise HarnessError("Evidence feature_id does not match task")
            rows = evidence.get("criteria")
            if not isinstance(rows, list) or not all(isinstance(row, dict) for row in rows):
                raise HarnessError("Evidence needs one entry per acceptance criterion")
            expected = {c["id"] for c in feature["criteria"]}
            ids = [row.get("id") for row in rows]
            if any(not isinstance(v, str) for v in ids) or len(ids) != len(set(ids)) or set(ids) != expected:
                raise HarnessError("Evidence must cover every criterion exactly once")
            for row in rows:
                text, files = row.get("evidence"), row.get("files")
                if not isinstance(text, str) or len(text.strip()) < 20 or not isinstance(files, list) or not files:
                    raise HarnessError("Each criterion needs a meaningful explanation and file references")
                for relative in files:
                    if not inside(self.root, relative).is_file():
                        raise HarnessError(f"Evidence file missing: {relative}")
            selected = [c for c in config["checks"] if c["id"] in feature["checks"]]
            if feature["requires_application_check"] and not any(c["scope"] == "application" for c in selected):
                raise HarnessError("Task requires a real application check: register it and add its ID to this feature")
            last = state.get("last_verification")
            if not isinstance(last, dict) or not last.get("passed"):
                raise HarnessError("Run a passing verify before complete")
            if last.get("source_digest") != fingerprint(self.root):
                raise HarnessError("Verification is stale: source changed; run verify again")
            report_path = inside(self.root, last["report"])
            if not report_path.is_file() or hashlib.sha256(report_path.read_bytes()).hexdigest() != last.get("report_sha256"):
                raise HarnessError("Verification report missing or changed; run verify again")
            report = read_json(report_path)
            passed_ids = {r["id"] for r in report["checks"] if r["returncode"] == 0}
            if (not report.get("passed") or not report.get("source_unchanged")
                    or report.get("source_digest") != last["source_digest"] or not set(feature["checks"]) <= passed_ids):
                raise HarnessError("Required checks did not pass on this source")
            task = state["tasks"][key]
            task.update({"status": "done", "completed_at": now(), "evidence": evidence_path,
                         "verification": last, "completion_kind": "local_checks_and_author_evidence"})
            state["active_task"] = None
            self.save(state)
        return {"completed": key, "note": "Local checks and author evidence recorded; independent review is separate"}

    def launch_plan(self, provider, key, model=None, mode="implement", resume_session=None):
        config = self.config()["providers"][provider]
        if provider != "codex" and (mode != "implement" or resume_session):
            raise HarnessError("Review/resume extensions in this adapter are Codex-specific")
        if mode not in {"implement", "review"}:
            raise HarnessError("Unknown launch mode")
        if resume_session:
            try:
                resume_session = str(uuid.UUID(resume_session))
            except (ValueError, AttributeError) as exc:
                raise HarnessError("Resume needs an explicit session UUID; --last is not supported") from exc
            if mode == "review":
                raise HarnessError("Review uses a fresh read-only session, not saved session permissions")
        context = self.context(key)
        workflow = f".harness/prompts/{mode}.md"
        purpose = ("Continue this one implementation task. Run relevant tests and checkpoint factual progress. "
                   if mode == "implement" else
                   "Review this task without editing source, evidence or task state. Report reproducible findings. ")
        prompt = (f"Follow AGENTS.md and {workflow}. {purpose}"
                  "Read linked requirements. Do not change criteria/check scope to fake completion.\n\n"
                  + json.dumps(context, ensure_ascii=False, indent=2))
        result_path = None
        if provider == "codex":
            sandbox = "read-only" if mode == "review" else config["sandbox"]
            result_path = f".harness/local/codex/results/{key}-{uuid.uuid4().hex}.json"
            schema_path = self.root / ".harness/schemas/codex-result.schema.json"
            if not schema_path.is_file():
                raise HarnessError("Codex result schema missing")
            argv = [config["binary"], "exec", "-C", str(self.root), "--sandbox", sandbox,
                    "--strict-config", "--output-schema", str(schema_path),
                    "--output-last-message", str(self.root / result_path)]
            if not (self.root / ".git").exists():
                argv.append("--skip-git-repo-check")
            if model:
                argv.extend(["--model", model])
            if resume_session:
                argv.extend(["resume", resume_session])
            argv.append("-")
            prompt += (f"\n\nFinal report must use task_id={key!r}, mode={mode!r} and the supplied JSON schema. "
                       "claimed_status is a report, never permission to mark the task done. "
                       "For review, put findings with file locations in summary and checks/limits in their fields.")
        else:
            argv = [config["binary"], "-p", "--max-turns", str(config["max_turns"]),
                    "--max-budget-usd", str(config["max_budget_usd"])]
            if model:
                argv.extend(["--model", model])
        return {"provider": provider, "mode": mode, "resume_session": resume_session,
                "result_path": result_path, "argv": argv, "cwd": str(self.root), "stdin_prompt": prompt,
                "limits": "Native permissions apply. No auto-loop. Claude budget is an estimate; Codex has no USD cap here."}


def run_check(argv, cwd, timeout, output):
    """Run configured checks without a shell; stop their process tree on timeout."""
    executable = shutil.which(argv[0])
    if executable and Path(executable).suffix.lower() in {".cmd", ".bat"}:
        raise HarnessError("Windows batch checks are not supported; use an executable or Python/Node runner")
    kwargs = {"start_new_session": True} if os.name != "nt" else {"creationflags": subprocess.CREATE_NEW_PROCESS_GROUP}
    with subprocess.Popen(argv, cwd=cwd, stdin=subprocess.DEVNULL, stdout=output,
                          stderr=subprocess.STDOUT, **kwargs) as process:
        try:
            return process.wait(timeout=timeout)
        except (subprocess.TimeoutExpired, KeyboardInterrupt):
            try:
                if os.name == "nt":
                    subprocess.run(["taskkill", "/PID", str(process.pid), "/T", "/F"],
                                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=10, check=False)
                else:
                    os.killpg(process.pid, signal.SIGKILL)
            except (OSError, subprocess.TimeoutExpired):
                pass
            finally:
                process.kill()
                process.wait()
            raise


def doctor(repo):
    result = {"python": sys.version.split()[0], "root": str(repo.root), "providers": {}}
    for binary in ("git", "codex", "claude"):
        path = shutil.which(binary)
        entry = {"installed": bool(path)}
        # Batch shims need a shell on Windows; do not silently invoke one.
        if path and Path(path).suffix.lower() not in {".cmd", ".bat"}:
            try:
                call = subprocess.run([path, "--version"], capture_output=True, text=True,
                                      encoding="utf-8", errors="replace", timeout=10, check=False)
                entry.update({"version": call.stdout.strip()[:200], "returncode": call.returncode})
            except (OSError, subprocess.TimeoutExpired) as exc:
                entry["error"] = type(exc).__name__
        elif path:
            entry["note"] = "Windows batch shim: use native executable or launch CLI manually"
        result["providers"][binary] = entry
    result["repository"] = repo.check()
    return result


def parser():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1])
    sub = cli.add_subparsers(dest="command", required=True)
    for name in ("check", "doctor", "status", "verify"):
        sub.add_parser(name)
    context = sub.add_parser("context")
    context.add_argument("--task")
    start = sub.add_parser("start")
    start.add_argument("task")
    start.add_argument("--owner", choices=("codex", "claude", "human"), required=True)
    checkpoint = sub.add_parser("checkpoint")
    checkpoint.add_argument("--summary", required=True)
    checkpoint.add_argument("--next", dest="next_action", required=True)
    checkpoint.add_argument("--pause", action="store_true")
    checkpoint.add_argument("--blocked")
    complete = sub.add_parser("complete")
    complete.add_argument("task")
    complete.add_argument("--evidence", required=True)
    run = sub.add_parser("run")
    run.add_argument("--provider", choices=("codex", "claude"), required=True)
    run.add_argument("--task", required=True)
    run.add_argument("--model")
    run.add_argument("--mode", choices=("implement", "review"), default="implement")
    run.add_argument("--resume-session", help="Explicit Codex session UUID; never selects --last")
    run.add_argument("--dry-run", action="store_true")
    return cli


def main(argv=None):
    args = parser().parse_args(argv)
    repo = Repository(args.root)
    try:
        if args.command == "doctor":
            result = doctor(repo)
        elif args.command in {"check", "status", "verify"}:
            result = getattr(repo, args.command)()
        elif args.command == "context":
            result = repo.context(args.task)
        elif args.command == "start":
            result = repo.start(args.task, args.owner)
        elif args.command == "checkpoint":
            result = repo.checkpoint(args.summary, args.next_action, args.pause, args.blocked)
        elif args.command == "complete":
            result = repo.complete(args.task, args.evidence)
        else:
            result = repo.launch_plan(args.provider, args.task, args.model, args.mode, args.resume_session)
            if not args.dry_run:
                state = repo.state()
                if args.mode != "review" and (state["active_task"] != args.task or state["tasks"][args.task]["owner"] != args.provider):
                    raise HarnessError("Start/resume the task with this provider owner before launching")
                executable = shutil.which(result["argv"][0])
                if not executable:
                    raise HarnessError(f"{args.provider} CLI not installed; run doctor or use --dry-run")
                if Path(executable).suffix.lower() in {".cmd", ".bat"}:
                    raise HarnessError("Use a native .exe on Windows or launch the CLI manually; no shell fallback")
                result["argv"][0] = executable
                if result["result_path"]:
                    inside(repo.root, result["result_path"]).parent.mkdir(parents=True, exist_ok=True)
                environment = os.environ.copy()
                if args.provider == "codex":
                    environment["COMPANION_HARNESS_MODE"] = args.mode
                call = subprocess.run(result["argv"], cwd=repo.root, input=result["stdin_prompt"],
                                      text=True, encoding="utf-8", env=environment, check=False)
                if call.returncode == 0 and args.provider == "codex":
                    from codex_integration import validate_result
                    validate_result(read_json(inside(repo.root, result["result_path"])), args.task, args.mode)
                return call.returncode
        print(json.dumps(result, ensure_ascii=False, indent=2))
        return 1 if args.command == "verify" and not result["passed"] else 0
    except (HarnessError, OSError, KeyError, TypeError, ValueError) as exc:
        print(f"harness: {exc}", file=sys.stderr)
        return 2
    except KeyboardInterrupt:
        print("Interrupted. Task remains active; inspect progress and checkpoint before switching.", file=sys.stderr)
        return 130


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    raise SystemExit(main())
