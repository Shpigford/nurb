"""Render from private study records. Only the ballot assets belong in Git."""

import os
from pathlib import Path

study = Path(__file__).resolve().parents[1]
data = Path(os.environ.get("NURB_STUDY_DATA", Path.home() / "Development/nurb-study-data")).expanduser().resolve()
research = data / "print-preference"
evidence = data / "tmp" / "runs"
scratch = study.parent / ".context/tmp/study"
