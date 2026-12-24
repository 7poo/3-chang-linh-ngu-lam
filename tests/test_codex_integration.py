"""Native Codex contracts tested with synthetic events/results, no paid model calls."""
import contextlib
import io
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from harness import HarnessError, Repository, atomic_json, fingerprint, main
from codex_hook import response
from codex_integration import check_project, discovered_skills, hook_argv, validate_result


class CodexIntegrationTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(prefix="codex-native-harness-")
        self.root = Path(self.temp.name) / "repo with spaces"
        shutil.copytree(ROOT, self.root, ignore=shutil.ignore_patterns(
            ".git", ".venv", "node_modules", ".next", ".data", "__pycache__", "reports", "local", "write.lock",
            ".env", ".env.*", "*.pem", "settings.local.json", "CLAUDE.local.md"))
        atomic_json(self.root / ".harness/state.json", {"schema_version": 1, "active_task": None,
                    "tasks": {"H00": {"status": "done"}}, "last_verification": None})
        self.repo = Repository(self.root)

    def tearDown(self):
        self.temp.cleanup()

    def report(self, mode="implement"):
        return {"task_id": "H01", "mode": mode,
                "claimed_status": "reviewed" if mode == "review" else "ready_for_verification",
                "summary": "Synthetic result only", "checks_run": [],
                "limitations": ["No model called"], "next_action": "Inspect synthetic result"}

    def test_project_configuration_and_skills_are_valid(self):
        self.assertTrue(check_project(self.root)["ok"])

    def test_skill_discovery_counts_catalog_entries_not_instruction_mentions(self):
        self.assertFalse(any(discovered_skills([{"text": "Use $companion-implement, $companion-review, $companion-resume"}]).values()))
        catalog = [{"text": "- companion-implement: (file: r2/companion-implement/SKILL.md)"}]
        self.assertTrue(discovered_skills(catalog)["companion-implement"])

    def test_output_schema_cannot_add_done_claim(self):
        path = self.root / ".harness/schemas/codex-result.schema.json"
        data = json.loads(path.read_text())
        data["properties"]["claimed_status"]["enum"].append("done")
        atomic_json(path, data)
        with self.assertRaisesRegex(ValueError, "completion authority"):
            check_project(self.root)

    def test_duplicate_inline_hooks_are_rejected(self):
        path = self.root / ".codex/config.toml"
        path.write_text(path.read_text() + "\n[hooks]\n", encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "one place"):
            check_project(self.root)

    def test_session_start_after_compaction_restores_task_context(self):
        self.repo.start("H01", "codex")
        output = response(self.repo, {"hook_event_name": "SessionStart", "source": "compact"})
        context = json.loads(output["hookSpecificOutput"]["additionalContext"])
        self.assertEqual(context["active_task"], "H01")
        self.assertEqual(context["codex"]["source"], "compact")

    def test_stop_reminder_is_bounded_and_clears_with_checkpoint(self):
        self.repo.start("H01", "codex")
        event = {"hook_event_name": "Stop", "stop_hook_active": False}
        self.assertEqual(response(self.repo, event)["decision"], "block")
        self.assertEqual(response(self.repo, {**event, "stop_hook_active": True}), {})
        self.repo.checkpoint("Implemented one synthetic increment", "Continue remaining cases")
        self.assertEqual(response(self.repo, event), {})
        (self.root / "change.txt").write_text("new source", encoding="utf-8")
        self.assertEqual(response(self.repo, event)["decision"], "block")

    def test_stop_does_not_interfere_with_claude_or_unclaimed_tasks(self):
        event = {"hook_event_name": "Stop"}
        self.assertEqual(response(self.repo, event), {})
        self.repo.start("H01", "claude")
        self.assertEqual(response(self.repo, event), {})

    def test_compaction_snapshot_does_not_change_authored_state_or_digest(self):
        self.repo.start("H01", "codex")
        before_state, before_digest = self.repo.state(), fingerprint(self.root)
        response(self.repo, {"hook_event_name": "PreCompact", "session_id": "../../outside",
                            "prompt": "SYNTHETIC-PRIVATE", "last_assistant_message": "SYNTHETIC-PRIVATE"})
        self.assertEqual(self.repo.state(), before_state)
        self.assertEqual(fingerprint(self.root), before_digest)
        snapshots = list((self.root / ".harness/local/codex/handoffs").glob("*.json"))
        self.assertEqual(len(snapshots), 1)
        self.assertNotIn("SYNTHETIC-PRIVATE", snapshots[0].read_text())
        self.assertIsNone(json.loads(snapshots[0].read_text())["last_authored_checkpoint"])

    def test_interrupt_snapshot_avoids_source_scan(self):
        self.repo.start("H01", "codex")
        with patch("codex_hook.fingerprint", side_effect=AssertionError("must not scan during interrupt")):
            self.assertEqual(response(self.repo, {"hook_event_name": "Interrupt", "session_id": "fixture"}), {})

    def test_review_mode_never_forces_checkpoint_or_writes_snapshot(self):
        self.repo.start("H01", "codex")
        with patch.dict(os.environ, {"COMPANION_HARNESS_MODE": "review"}):
            self.assertEqual(response(self.repo, {"hook_event_name": "Stop"}), {})
            self.assertEqual(response(self.repo, {"hook_event_name": "PreCompact"}), {})
        self.assertFalse((self.root / ".harness/local").exists())

    def test_registered_dispatcher_runs_from_nested_directory_and_ignores_event_path(self):
        self.repo.start("H01", "codex")
        hooks = json.loads((self.root / ".codex/hooks.json").read_text())
        handler = hooks["hooks"]["SessionStart"][0]["hooks"][0]
        native = subprocess.run(hook_argv(handler), cwd=self.root / "docs", input=json.dumps({
            "hook_event_name": "SessionStart", "source": "resume", "cwd": "C:/unrelated",
            "transcript_path": "C:/do-not-read"}), capture_output=True, text=True, encoding="utf-8", timeout=10)
        self.assertEqual(native.returncode, 0)
        output = json.loads(native.stdout)
        self.assertEqual(json.loads(output["hookSpecificOutput"]["additionalContext"])["active_task"], "H01")

    def test_malformed_event_does_not_create_stop_loop(self):
        call = subprocess.run([sys.executable, str(self.root / "scripts/codex_hook.py")], input="{broken",
                              capture_output=True, text=True, encoding="utf-8", timeout=10)
        self.assertEqual(call.returncode, 0)
        self.assertIn("systemMessage", json.loads(call.stdout))
        self.assertNotIn("decision", json.loads(call.stdout))

    def test_review_launch_is_fresh_read_only_without_task_claim(self):
        plan = self.repo.launch_plan("codex", "H01", mode="review")
        self.assertEqual(plan["argv"][plan["argv"].index("--sandbox") + 1], "read-only")
        self.assertNotIn("resume", plan["argv"])
        self.assertIn(".harness/prompts/review.md", plan["stdin_prompt"])
        self.assertIsNone(self.repo.state()["active_task"])

    def test_resume_requires_explicit_uuid_and_no_global_last(self):
        session = "9f6dd494-f819-4385-a7c4-6168282183e1"
        plan = self.repo.launch_plan("codex", "H01", resume_session=session)
        self.assertEqual(plan["argv"][-3:], ["resume", session, "-"])
        self.assertNotIn("--last", plan["argv"])
        with self.assertRaisesRegex(HarnessError, "UUID"):
            self.repo.launch_plan("codex", "H01", resume_session="--last")
        with self.assertRaisesRegex(HarnessError, "fresh read-only"):
            self.repo.launch_plan("codex", "H01", mode="review", resume_session=session)

    def test_extended_modes_do_not_silently_apply_to_claude(self):
        with self.assertRaisesRegex(HarnessError, "Codex-specific"):
            self.repo.launch_plan("claude", "H01", mode="review")

    def test_result_validation_rejects_wrong_task_mode_and_completion_claim(self):
        result = self.report()
        for field, value in (("task_id", "B99"), ("mode", "review"), ("claimed_status", "done"), ("checks_run", "all passed")):
            with self.subTest(field=field), self.assertRaises(ValueError):
                validate_result({**result, field: value}, "H01", "implement")

    def test_valid_native_report_never_completes_task_automatically(self):
        self.repo.start("H01", "codex")
        def native(argv, **kwargs):
            target = Path(argv[argv.index("--output-last-message") + 1])
            atomic_json(target, self.report())
            self.assertEqual(kwargs["env"]["COMPANION_HARNESS_MODE"], "implement")
            return subprocess.CompletedProcess(argv, 0)
        with patch("harness.shutil.which", return_value=sys.executable), patch("harness.subprocess.run", side_effect=native):
            code = main(["--root", str(self.root), "run", "--provider", "codex", "--task", "H01"])
        self.assertEqual(code, 0)
        self.assertEqual(self.repo.state()["tasks"]["H01"]["status"], "in_progress")

    def test_success_exit_without_result_is_an_error(self):
        self.repo.start("H01", "codex")
        with patch("harness.shutil.which", return_value=sys.executable), patch("harness.subprocess.run") as native, \
                contextlib.redirect_stderr(io.StringIO()):
            native.return_value.returncode = 0
            code = main(["--root", str(self.root), "run", "--provider", "codex", "--task", "H01"])
        self.assertEqual(code, 2)
        self.assertEqual(self.repo.state()["tasks"]["H01"]["status"], "in_progress")


if __name__ == "__main__":
    unittest.main()
