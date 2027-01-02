"""Writes engine/src/nurb/plain_words.json, the names that `from nurb import *` and the like give a design, so that whoever asks whether a
design is plain doesn't load the CAD kernel for it. Run it with `npm run py -- scripts/plain_words.py` after adding a word to nurb or taking
another build123d. `tests/test_plain.py` says when that is due."""

import json
import pathlib

from nurb import plain

if __name__ == "__main__":
    pathlib.Path(plain.WORDS).write_text(json.dumps(plain.words_now(), indent=0) + "\n", encoding="utf-8")
