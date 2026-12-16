"""Save a private research snapshot of the vote history without bearer tickets."""

import argparse
import os
from datetime import datetime, timezone
from pathlib import Path
import sqlite3
import subprocess
import tempfile
import tarfile

from render.paths import data, evidence, research
from storage import check_access, transfer


def snapshot(folder, remote):
    folder.mkdir(parents=True, exist_ok=True, mode=0o700)
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    target = folder / f"votes-{'remote' if remote else 'local'}-{stamp}.sqlite"
    with tempfile.TemporaryDirectory(dir=folder) as tmp:
        dump = Path(tmp) / "export.sql"
        subprocess.run([
            "npx", "--yes", "wrangler@4.170.0", "d1", "export", "nurb-drawer-votes",
            "--remote" if remote else "--local", "--output", str(dump), "--skip-confirmation",
        ], cwd=Path(__file__).resolve().parent, check=True, stdout=subprocess.DEVNULL)
        db = sqlite3.connect(":memory:")
        db.executescript(dump.read_text())
        db.execute("UPDATE games SET ticket=NULL")
        db.commit()
        # Rebuild the database so retired ticket bytes cannot survive in free space.
        dest = Path(tmp) / "votes.sqlite"
        db.execute("VACUUM INTO ?", (str(dest),))
        db.close()
        saved = sqlite3.connect(dest)
        if saved.execute("PRAGMA integrity_check").fetchone() != ("ok",) or saved.execute("PRAGMA foreign_key_check").fetchone():
            raise ValueError("Vote database failed integrity checks")
        if saved.execute("SELECT 1 FROM games WHERE ticket IS NOT NULL").fetchone():
            raise ValueError("Snapshot contains a live ticket")
        count = saved.execute("SELECT count(*) FROM votes").fetchone()[0]
        saved.close()
        os.link(dest, target)
        print(f"Saved {count} ballots to {target}")
        return target


def archive(folder):
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    if not (research / "vote/catalog.mjs").is_file() or not evidence.is_dir():
        raise SystemExit("Restore both research and evidence before taking a snapshot.")
    folder.mkdir(parents=True, exist_ok=True)
    # Preserve raw runs and the original experiment scripts. Browser state and test tickets stay local.
    scripts = [p for p in evidence.parent.rglob("*") if evidence not in p.parents
               and (p.suffix in {".py", ".js", ".sh", ".mjs"} or p.name in {"package.json", "package-lock.json"})]
    for label, paths in [("research", [research]), ("evidence", [evidence, data / "artifacts", *scripts])]:
        target = folder / f"{label}-{stamp}.tar.gz"
        with tempfile.TemporaryDirectory(dir=folder) as tmp:
            output = Path(tmp) / "archive.tar.gz"
            with tarfile.open(output, "w:gz", compresslevel=1) as tar:
                for path in paths:
                    tar.add(path, arcname=path.relative_to(data))
            os.link(output, target)
        print(f"Saved {target}", flush=True)
        yield target


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--research", action="store_true", help="Archive private source records and raw run evidence")
    parser.add_argument("--upload", action="store_true", help="Also save to private R2")
    mode.add_argument("--remote", action="store_true", help="Read production D1 instead of local test data")
    args = parser.parse_args()
    os.umask(0o077)
    folder = data / "snapshots"
    if args.upload:
        check_access()
    files = archive(folder) if args.research else [snapshot(folder, args.remote)]
    for path in files:
        if args.upload:
            transfer("put", path)
