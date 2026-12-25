"""Behavioral tests with synthetic repositories; never invoke a paid model."""
import contextlib
import copy
import io
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

from harness_fixture import create_repository

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from harness import HarnessError, Repository, atomic_json, fingerprint, main, read_json, writer_lock
from claude_hook import response


class HarnessTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(prefix="companion-harness-")
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name) / "repo with spaces"
        create_repository(self.root)
        self.repo = Repository(self.root)
        atomic_json(self.root / ".harness/state.json", {
            "schema_version": 1, "active_task": None, "tasks": {}, "last_verification": None})
        config = self.repo.config()
        config["checks"] = [
            {"id": "repository", "scope": "harness", "argv": ["{python}", "scripts/harness.py", "check"], "timeout_seconds": 15},
            {"id": "harness-tests", "scope": "harness", "argv": ["{python}", "-c", "print('synthetic passing check')"], "timeout_seconds": 15},
            {"id": "codex-integration", "scope": "harness", "argv": ["{python}", "scripts/codex_integration.py", "check"], "timeout_seconds": 15},
            *[check for check in config["checks"] if check["id"] == "math-prototype"],
            # Bản giả lập của ba cổng ứng dụng web (đường chạy thật nằm ở .harness/config.json): features.json thật tham chiếu chúng.
            *[{"id": cid, "scope": "application", "argv": ["{python}", "-c", "print('synthetic passing check')"], "timeout_seconds": 15}
              for cid in ("web-typecheck", "web-build", "web-tests")],
        ]
        atomic_json(self.root / ".harness/config.json", config)

    def evidence(self, key="H00", drop_last=False):
        criteria = self.repo.features()[key]["criteria"]
        if drop_last:
            criteria = criteria[:-1]
        relative = f".harness/evidence/{key}.json"
        atomic_json(self.root / relative, {"feature_id": key, "criteria": [
            {"id": c["id"], "evidence": "Synthetic fixture: explicit evidence for the test scenario only.",
             "files": ["AGENTS.md"]} for c in criteria]})
        return relative

    def change_config(self, update):
        config = self.repo.config()
        update(config)
        atomic_json(self.root / ".harness/config.json", config)

    def test_repository_schema_and_document_links(self):
        self.assertTrue(self.repo.check()["ok"])

    def test_dependency_gate(self):
        with self.assertRaisesRegex(HarnessError, "not ready"):
            self.repo.start("B05", "codex")

    def test_only_one_active_task(self):
        self.repo.start("H00", "codex")
        with self.assertRaisesRegex(HarnessError, "Already active"):
            self.repo.start("H00", "claude")

    def test_checkpoint_and_switch_providers(self):
        self.repo.start("H00", "codex")
        self.repo.checkpoint("Finished one synthetic increment", "Continue fixture work", pause=True)
        self.repo.start("H00", "claude")
        context = self.repo.context()
        self.assertEqual(context["progress"]["owner"], "claude")
        self.assertEqual(context["progress"]["last_checkpoint"]["next"], "Continue fixture work")

    def test_blocker_preserves_facts_and_releases_task(self):
        self.repo.start("H00", "claude")
        self.repo.checkpoint("Provider not installed", "Install native CLI", blocked="Missing CLI")
        self.assertIsNone(self.repo.state()["active_task"])
        self.assertEqual(self.repo.state()["tasks"]["H00"]["status"], "blocked")

    def test_missing_verification_cannot_complete(self):
        self.repo.start("H00", "codex")
        evidence = self.evidence()
        with self.assertRaisesRegex(HarnessError, "passing verify"):
            self.repo.complete("H00", evidence)

    def test_failed_check_cannot_complete(self):
        self.repo.start("H00", "codex")
        evidence = self.evidence()
        self.change_config(lambda c: c["checks"][1].update(argv=["{python}", "-c", "raise SystemExit(7)"]))
        report = self.repo.verify()
        self.assertFalse(report["passed"])
        self.assertEqual(report["checks"][1]["returncode"], 7)
        with self.assertRaisesRegex(HarnessError, "passing verify"):
            self.repo.complete("H00", evidence)

    def test_source_edit_invalidates_verification(self):
        self.repo.start("H00", "codex")
        evidence = self.evidence()
        self.assertTrue(self.repo.verify()["passed"])
        with (self.root / "README.md").open("a", encoding="utf-8") as stream:
            stream.write("\nA source change after verification.\n")
        with self.assertRaisesRegex(HarnessError, "stale"):
            self.repo.complete("H00", evidence)

    def test_source_modified_during_check_fails(self):
        self.change_config(lambda c: c["checks"][1].update(argv=["{python}", "-c",
            "from pathlib import Path; Path('changed.py').write_text('x = 1')"]))
        report = self.repo.verify()
        self.assertFalse(report["source_unchanged"])
        self.assertFalse(report["passed"])

    def test_local_web_database_does_not_invalidate_verification(self):
        database = self.root / "web/.data/lac.sqlite"
        database.parent.mkdir(parents=True)
        database.write_bytes(b"synthetic database before the check")
        self.change_config(lambda config: config["checks"][1].update(argv=["{python}", "-c",
            "from pathlib import Path; Path('web/.data/lac.sqlite').write_bytes(b'synthetic update')"]))
        self.repo.start("H00", "codex")
        evidence = self.evidence()
        report = self.repo.verify()
        self.assertTrue(report["source_unchanged"])
        self.assertTrue(report["passed"])
        database.write_bytes(b"synthetic update after verification")
        self.assertEqual(self.repo.complete("H00", evidence)["completed"], "H00")

    def test_data_directory_outside_web_is_still_source(self):
        before = fingerprint(self.root)
        fixture = self.root / "prototype/.data/fixture.json"
        fixture.parent.mkdir()
        fixture.write_text("{}", encoding="utf-8")
        self.assertNotEqual(before, fingerprint(self.root))

    def test_incomplete_acceptance_evidence_rejected(self):
        self.repo.start("H00", "codex")
        evidence = self.evidence(drop_last=True)
        self.repo.verify()
        with self.assertRaisesRegex(HarnessError, "every criterion"):
            self.repo.complete("H00", evidence)

    def test_duplicate_evidence_rejected(self):
        self.repo.start("H00", "codex")
        path = self.evidence()
        data = read_json(self.root / path)
        data["criteria"].append(copy.deepcopy(data["criteria"][0]))
        atomic_json(self.root / path, data)
        with self.assertRaisesRegex(HarnessError, "exactly once"):
            self.repo.complete("H00", path)

    def test_evidence_path_cannot_escape_repository(self):
        self.repo.start("H00", "codex")
        with self.assertRaisesRegex(HarnessError, "escapes"):
            self.repo.complete("H00", "../outside.json")

    def test_acceptance_reference_must_exist(self):
        self.repo.start("H00", "codex")
        path = self.evidence()
        data = read_json(self.root / path)
        data["criteria"][0]["files"] = ["missing.py"]
        atomic_json(self.root / path, data)
        with self.assertRaisesRegex(HarnessError, "file missing"):
            self.repo.complete("H00", path)

    def test_successful_completion_and_next_ready_task(self):
        self.repo.start("H00", "codex")
        evidence = self.evidence()
        self.assertTrue(self.repo.verify()["passed"])
        self.repo.complete("H00", evidence)
        self.assertEqual(self.repo.state()["tasks"]["H00"]["status"], "done")
        self.assertIsNone(self.repo.state()["active_task"])
        ready = {r["id"] for r in self.repo.status()["tasks"] if r["ready"]}
        self.assertEqual(ready, {"H01", "B01"})

    def test_changed_report_cannot_complete(self):
        self.repo.start("H00", "codex")
        evidence = self.evidence()
        self.repo.verify()
        report = self.root / self.repo.state()["last_verification"]["report"]
        report.write_text("{}", encoding="utf-8")
        with self.assertRaisesRegex(HarnessError, "report missing or changed"):
            self.repo.complete("H00", evidence)

    def test_missing_report_in_another_checkout_requires_verify(self):
        self.repo.start("H00", "codex")
        evidence = self.evidence()
        self.repo.verify()
        report = self.root / self.repo.state()["last_verification"]["report"]
        report.unlink()
        with self.assertRaisesRegex(HarnessError, "report missing or changed"):
            self.repo.complete("H00", evidence)

    def test_application_task_cannot_pass_with_harness_checks_only(self):
        data = read_json(self.root / ".harness/features.json")
        data["features"][0]["requires_application_check"] = True
        atomic_json(self.root / ".harness/features.json", data)
        self.repo.start("H00", "codex")
        evidence = self.evidence()
        self.repo.verify()
        with self.assertRaisesRegex(HarnessError, "real application check"):
            self.repo.complete("H00", evidence)

    def test_registered_application_check_is_required_and_run(self):
        data = read_json(self.root / ".harness/features.json")
        data["features"][0]["requires_application_check"] = True
        data["features"][0]["checks"].append("app-tests")
        self.change_config(lambda c: c["checks"].append({"id": "app-tests", "scope": "application",
            "argv": ["{python}", "-c", "assert 2 + 2 == 4"], "timeout_seconds": 15}))
        atomic_json(self.root / ".harness/features.json", data)
        self.repo.start("H00", "codex")
        evidence = self.evidence()
        self.repo.verify()
        self.repo.complete("H00", evidence)

    def test_timeout_fails_check_and_releases_lock(self):
        self.change_config(lambda c: c["checks"][1].update(
            argv=["{python}", "-c", "import time; time.sleep(10)"], timeout_seconds=0.1))
        report = self.repo.verify()
        self.assertFalse(report["passed"])
        self.assertEqual(report["checks"][1]["error"], "TimeoutExpired")
        self.assertFalse((self.root / ".harness/write.lock").exists())

    def test_lock_protects_state_mutations(self):
        with writer_lock(self.root):
            with self.assertRaisesRegex(HarnessError, "writer is busy"):
                self.repo.start("H00", "codex")
        self.repo.start("H00", "codex")

    def test_dependency_cycle_rejected(self):
        data = read_json(self.root / ".harness/features.json")
        data["features"][0]["depends_on"] = ["B01"]
        atomic_json(self.root / ".harness/features.json", data)
        with self.assertRaisesRegex(HarnessError, "cycle"):
            self.repo.features()

    def test_broken_markdown_link_rejected(self):
        (self.root / "broken.md").write_text("[missing](docs/not-found.md)", encoding="utf-8")
        with self.assertRaisesRegex(HarnessError, "Broken"):
            self.repo.check()

    def test_escaping_markdown_link_rejected(self):
        (self.root / "broken.md").write_text("[outside](../outside.md)", encoding="utf-8")
        with self.assertRaisesRegex(HarnessError, "escaping"):
            self.repo.check()

    def test_secret_and_generated_files_do_not_enter_source_digest(self):
        before = fingerprint(self.root)
        (self.root / ".env").write_text("SYNTHETIC_SECRET=do-not-use", encoding="utf-8")
        generated = self.root / "node_modules" / "generated.js"
        generated.parent.mkdir()
        generated.write_text("generated", encoding="utf-8")
        self.assertEqual(before, fingerprint(self.root))

    def test_example_environment_is_source_and_invalidates_digest(self):
        before = fingerprint(self.root)
        (self.root / ".env.example").write_text("SYNTHETIC_PLACEHOLDER=", encoding="utf-8")
        self.assertNotEqual(before, fingerprint(self.root))

    def test_codex_adapter_no_bypass_and_prompt_on_stdin(self):
        plan = self.repo.launch_plan("codex", "H00")
        self.assertIn("workspace-write", plan["argv"])
        self.assertEqual(plan["argv"][-1], "-")
        self.assertIn("H00-1", plan["stdin_prompt"])
        self.assertNotIn("--dangerously-bypass-approvals-and-sandbox", plan["argv"])

    def test_claude_adapter_bounded_and_provider_neutral_context(self):
        plan = self.repo.launch_plan("claude", "H00")
        self.assertIn("--max-turns", plan["argv"])
        self.assertIn("--max-budget-usd", plan["argv"])
        self.assertNotIn("--dangerously-skip-permissions", plan["argv"])
        self.assertIn("H00-1", plan["stdin_prompt"])

    def test_dry_run_never_invokes_native_provider(self):
        with patch("harness.subprocess.run") as native, contextlib.redirect_stdout(io.StringIO()):
            code = main(["--root", str(self.root), "run", "--provider", "claude", "--task", "H00", "--dry-run"])
        self.assertEqual(code, 0)
        native.assert_not_called()
        self.assertIsNone(self.repo.state()["active_task"])

    def test_native_launch_requires_matching_active_owner(self):
        with contextlib.redirect_stderr(io.StringIO()), patch("harness.subprocess.run") as native:
            code = main(["--root", str(self.root), "run", "--provider", "claude", "--task", "H00"])
        self.assertEqual(code, 2)
        native.assert_not_called()

    def test_native_launch_passes_prompt_as_stdin_without_shell(self):
        self.repo.start("H00", "claude")
        with patch("harness.shutil.which", return_value=str(Path(sys.executable))), \
                patch("harness.subprocess.run") as native:
            native.return_value.returncode = 0
            code = main(["--root", str(self.root), "run", "--provider", "claude", "--task", "H00"])
        self.assertEqual(code, 0)
        self.assertIn("H00-1", native.call_args.kwargs["input"])
        self.assertFalse(native.call_args.kwargs.get("shell", False))
        self.assertEqual(self.repo.state()["tasks"]["H00"]["status"], "in_progress")

    def test_check_batch_shim_is_rejected_instead_of_using_shell(self):
        self.change_config(lambda c: c["checks"][1].update(argv=["fake-command"]))
        original_which = shutil.which
        def resolve(command):
            return "C:/synthetic/fake-command.cmd" if command == "fake-command" else original_which(command)
        with patch("harness.shutil.which", side_effect=resolve):
            report = self.repo.verify()
        self.assertFalse(report["passed"])
        self.assertEqual(report["checks"][1]["error"], "HarnessError")

    def test_session_start_hook_returns_shared_context(self):
        self.repo.start("H00", "claude")
        result = response(self.repo, {"hook_event_name": "SessionStart"})
        context = json.loads(result["hookSpecificOutput"]["additionalContext"])
        self.assertEqual(context["active_task"], "H00")

    def test_stop_hook_blocks_missing_checkpoint_but_never_loops(self):
        self.repo.start("H00", "claude")
        event = {"hook_event_name": "Stop", "stop_hook_active": False}
        self.assertEqual(response(self.repo, event)["decision"], "block")
        self.assertEqual(response(self.repo, {**event, "stop_hook_active": True}), {})
        self.repo.checkpoint("A factual checkpoint", "Continue work")
        self.assertEqual(response(self.repo, event), {})
        (self.root / "changed.txt").write_text("changed", encoding="utf-8")
        self.assertEqual(response(self.repo, event)["decision"], "block")

    def test_claude_hook_does_not_block_codex_task(self):
        self.repo.start("H00", "codex")
        self.assertEqual(response(self.repo, {"hook_event_name": "Stop"}), {})

    def test_malformed_config_is_reported_without_traceback(self):
        (self.root / ".harness/config.json").write_text("{broken", encoding="utf-8")
        with contextlib.redirect_stderr(io.StringIO()) as errors:
            code = main(["--root", str(self.root), "check"])
        self.assertEqual(code, 2)
        self.assertNotIn("Traceback", errors.getvalue())

    def test_git_conflict_in_state_identifies_the_affected_file(self):
        state = self.root / ".harness/state.json"
        state.write_text("{\n<<<<<<< Updated upstream\n=======\n>>>>>>> Stashed changes\n}", encoding="utf-8")
        with contextlib.redirect_stderr(io.StringIO()) as errors:
            code = main(["--root", str(self.root), "status"])
        self.assertEqual(code, 2)
        self.assertIn(f"Git conflict in {state.resolve()}", errors.getvalue())

    def test_malformed_provider_shape_is_rejected(self):
        self.change_config(lambda c: c.update(providers=[]))
        with self.assertRaisesRegex(HarnessError, "Providers must be an object"):
            self.repo.config()


if __name__ == "__main__":
    unittest.main()
