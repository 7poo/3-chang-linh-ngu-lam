"""Offline integrity checks for the draft Grade 3 reference, not learning validation."""
import csv
import json
from pathlib import Path
import unittest


DATA = Path(__file__).resolve().parents[1] / "docs" / "data"


class TextbookReferenceTests(unittest.TestCase):
    def test_book_joins(self):
        book = json.loads((DATA / "toan3-kntt-t1-index.json").read_bytes())
        self.assertEqual((book["grade"], book["volume"]), (3, 1))
        lessons = book["lessons"]
        pages = json.loads((DATA / "toan3-kntt-t1-signals.json").read_bytes())["lessons"]
        with (DATA / "toan3-kntt-t1-templates.csv").open(encoding="utf-8-sig", newline="") as f:
            samples = list(csv.DictReader(f))
        self.assertEqual((len(lessons), len(pages), len(samples)), (44, 44, 44))
        self.assertEqual(len({x["url"] for x in lessons}), 44)
        self.assertEqual([p["start_page"] for p in pages],
                         sorted({p["start_page"] for p in pages}))
        self.assertEqual([pages[n-1]["start_page"] for n in (1, 9, 16, 23, 30, 36, 41, 44)],
                         [6, 28, 49, 67, 85, 97, 113, 120])
        previous = set()
        for n, (lesson, page, sample) in enumerate(zip(lessons, pages, samples), 1):
            with self.subTest(lesson=n):
                topic = 1 + sum(n >= start for start in (9, 16, 23, 30, 36, 41))
                self.assertEqual((lesson["lesson"], page["lesson"], sample["lesson"]), (n, n, str(n)))
                self.assertEqual((lesson["topic"], sample["book_topic"]), (topic, str(topic)))
                self.assertEqual(sample["start_page"], str(page["start_page"]))
                self.assertEqual(sample["lesson_url"], lesson["url"])
                self.assertIn(f"/bai-{n}-", lesson["url"])
                self.assertIsInstance(page["signals"], list)
                self.assertEqual((sample["grade"], sample["volume"]), ("3", "1"))
                self.assertEqual(sample["status"], "draft_reference_only")
                self.assertIn(sample["skill"], {"READ", "PLAN", "MODEL", "CALC", "CHECK"})
                self.assertIn(sample["trial_d"], {"D1", "D2", "D3"})
                self.assertTrue(sample["synthetic_question"] and sample["reference_answer"])
                self.assertNotIn(sample["draft_code"], previous)
                if sample["prerequisite_example"]:
                    self.assertIn(sample["prerequisite_example"], previous)
                previous.add(sample["draft_code"])
