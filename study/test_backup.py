"""Offline regression checks. No account, network, or real ballots."""

from pathlib import Path
import sqlite3
import tarfile
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

import backup
import storage


class BackupTest(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)

    def test_votes_restore_without_tickets(self):
        def export(args, **kwargs):
            dump = Path(args[args.index("--output") + 1])
            dump.write_text(Path(__file__).with_name("schema.sql").read_text() + """
                INSERT INTO games(id,ticket,sequence) VALUES (1,'test-bearer','[]');
                INSERT INTO votes VALUES (1,0,'trial','left','right','A');
            """)

        with patch("backup.subprocess.run", export):
            saved = backup.snapshot(self.root, False)
        self.assertNotIn(b"test-bearer", saved.read_bytes())
        with sqlite3.connect(saved) as db:
            self.assertEqual(db.execute("SELECT choice FROM votes").fetchall(), [("A",)])
        self.assertEqual(list(self.root.iterdir()), [saved])

    def test_research_preserves_evidence_without_browser_state(self):
        research = self.root / "print-preference"
        evidence = self.root / "tmp/runs"
        (research / "vote").mkdir(parents=True)
        (research / "vote/catalog.mjs").touch()
        (self.root / "artifacts").mkdir()
        evidence.mkdir(parents=True)
        (evidence / "verified").touch()
        (evidence.parent / "experiment.py").touch()
        (evidence.parent / "browser-ticket").touch()
        with patch.multiple(backup, data=self.root, research=research, evidence=evidence):
            first, second = backup.archive(self.root / "snapshots")
        with tarfile.open(first) as tar:
            self.assertIn("print-preference/vote/catalog.mjs", tar.getnames())
        with tarfile.open(second) as tar:
            self.assertIn("tmp/runs/verified", tar.getnames())
            self.assertIn("tmp/experiment.py", tar.getnames())
            self.assertNotIn("tmp/browser-ticket", tar.getnames())

    def test_chunk_roundtrip_and_corruption(self):
        objects = {}

        def r2(args, **kwargs):
            key = args[args.index("--remote") - 1]
            path = Path(args[-1])
            if "put" in args:
                objects[key] = path.read_bytes()
            else:
                path.write_bytes(objects[key])

        source = self.root / "trial.sqlite"
        source.write_bytes(b"test-data")
        restored = self.root / "copy" / source.name
        restored.parent.mkdir()
        with patch("storage.chunk", 4), patch("storage.subprocess.run", r2):
            storage.transfer("put", source)
            storage.transfer("get", restored)
            self.assertEqual(restored.read_bytes(), source.read_bytes())
            with self.assertRaises(SystemExit):
                storage.transfer("get", restored)
            bad = self.root / "other" / source.name
            bad.parent.mkdir()
            objects[f"{storage.bucket}/trial.sqlite/00001"] = b"oops"
            with self.assertRaisesRegex(SystemExit, "checksum"):
                storage.transfer("get", bad)
            self.assertFalse(bad.exists())
