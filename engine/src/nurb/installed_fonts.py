"""Fonts installed on this computer, offered beside the ones nurb ships.

A part names an installed font by its family, `font="Futura"`, and draws in it only
where that family is installed. Anywhere else `add_text` draws in Standard and the
`text` check says so, because a part that opens on another computer should still build.

Each family draws in one face, chosen the way the shipped fonts were: upright, normal
width, and as close to bold as the family goes, since a regular stroke is too thin at
label sizes. That face is copied out to a file of its own, because OCCT draws the first
face of a collection whatever it is asked for, and a variable font is cut to that weight.
The copy is judged once, drawn A-Z, a-z and 0-9 for a valid solid and measured for its
narrowest stroke, and the judgement is kept beside it so the picker can grey out a font
that cannot build.
"""

import functools
import hashlib
import json
import logging
import os
import pathlib
import shutil
import sys
import tempfile
from dataclasses import dataclass

UNPRINTABLE = "its letters don't make a solid that can print"
LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
WEIGHT = 700


@dataclass(frozen=True)
class Installed:
    path: str
    index: int | None  # the face inside a .ttc, None for a single-face file
    weight: int


BROUGHT = "NURB_BROUGHT_FONTS"


def bring(into):
    """Copies of the fonts the person installed for themselves on Windows, where a walled worker may read them. Only what changed."""
    from .platform_support import patiently

    into.mkdir(parents=True, exist_ok=True)
    have = {f.name: f for f in font_dirs()[1].glob("*") if f.suffix.lower() in (".ttf", ".otf", ".ttc")} if font_dirs()[1].is_dir() else {}
    for old in into.iterdir():
        if old.name not in have:
            patiently(old.unlink)
    for name, font in have.items():
        copy, its = into / name, font.stat()
        if not copy.exists() or (copy.stat().st_size, copy.stat().st_mtime_ns) != (its.st_size, its.st_mtime_ns):
            part = copy.with_suffix(".part")
            shutil.copyfile(font, part)
            os.utime(part, ns=(its.st_atime_ns, its.st_mtime_ns))
            patiently(lambda: part.replace(copy))


def font_dirs():
    home = pathlib.Path.home()
    if sys.platform == "darwin":
        return [pathlib.Path("/System/Library/Fonts"), pathlib.Path("/Library/Fonts"), home / "Library/Fonts"]
    if sys.platform == "win32":
        local = pathlib.Path(os.environ.get("LOCALAPPDATA", home / "AppData/Local"))
        # A walled worker gets copies of the person's own, because no rule is ever changed on their folder.
        return [pathlib.Path(os.environ.get("WINDIR", "C:/Windows")) / "Fonts", pathlib.Path(os.environ.get(BROUGHT) or local / "Microsoft/Windows/Fonts")]
    return [pathlib.Path("/usr/share/fonts"), pathlib.Path("/usr/local/share/fonts"), home / ".local/share/fonts", home / ".fonts"]


def _faces(path):
    from fontTools.ttLib import TTCollection, TTFont

    if path.suffix.lower() == ".ttc":
        return list(enumerate(TTCollection(str(path), lazy=True)))
    return [(None, TTFont(str(path), lazy=True))]


@functools.cache
def installed():
    """Every family installed here that can draw A-Z, a-z and 0-9, by name, each with its chosen face."""
    from .text import FONTS

    # fontTools logs every quirk it reads past, and a fonts folder has hundreds.
    logging.getLogger("fontTools").setLevel(logging.ERROR)
    best = {}
    for folder in font_dirs():
        if not folder.is_dir():
            continue
        for path in folder.rglob("*"):
            if path.suffix.lower() not in (".ttf", ".otf", ".ttc"):
                continue
            try:
                faces = _faces(path)
            except Exception:  # a broken or foreign file in the fonts folder is not ours to report
                continue
            for index, face in faces:
                try:
                    family = face["name"].getBestFamilyName()
                    os2 = face["OS/2"]
                    italic = bool(os2.fsSelection & 0b1000000001)
                    weight = WEIGHT if "fvar" in face else os2.usWeightClass
                    width = os2.usWidthClass
                except Exception:
                    continue
                # Hidden system faces start with a dot; a shipped name always means the shipped file.
                if not family or family.startswith(".") or family in FONTS:
                    continue
                rank = (italic, width != 5, abs(weight - WEIGHT), -weight)
                if family in best and rank >= best[family][0]:
                    continue
                try:
                    cmap = face.getBestCmap() or {}
                except Exception:
                    continue
                if all(ord(c) in cmap for c in LETTERS):
                    best[family] = (rank, Installed(str(path), index, weight))
            for _, face in faces:
                face.close()
    return {family: best[family][1] for family in sorted(best, key=str.casefold)}


# Where the judgements live, which the worker is told. Every project's worker shares them,
# so each font is judged once however many projects have drawn with it.
folder = None

# The worker's own copy of the faces it draws with, set per project. A copied face is only
# ever read back here, so one project cannot leave a face behind for another to draw with.
private = None


def cache_dir(root=None):
    """Where the judgements live, and the shared cache a face falls back to off a worker. The
    serve finds it under `root`'s scratch."""
    if root is not None:
        return pathlib.Path(root) / "scratch" / ".fonts"
    return folder or pathlib.Path(tempfile.gettempdir()) / "nurb-fonts"


def _faces_dir():
    """Where a copied face is written and read, kept to the worker that drew it."""
    return private if private is not None else cache_dir()


def _key(name, font):
    stat = os.stat(font.path)
    said = f"{name}\0{font.path}\0{font.index}\0{stat.st_size}\0{stat.st_mtime_ns}"
    return hashlib.sha1(said.encode()).hexdigest()[:16]


def prepared(name):
    """The chosen face of an installed family as a file of its own, made once. Kept to this
    worker (see `private`), so a face left in the shared cache is never drawn from."""
    from fontTools.ttLib import TTCollection, TTFont

    font = installed()[name]
    folder = _faces_dir()
    target = folder / f"{_key(name, font)}.ttf"
    if target.exists():
        return target
    face = TTCollection(font.path)[font.index] if font.index is not None else TTFont(font.path)
    if "fvar" in face:
        from fontTools.varLib import instancer

        axes = {a.axisTag: a for a in face["fvar"].axes}
        location = {tag: None for tag in axes}
        if "wght" in axes:
            location["wght"] = min(max(WEIGHT, axes["wght"].minValue), axes["wght"].maxValue)
        face = instancer.instantiateVariableFont(face, location)
    folder.mkdir(parents=True, exist_ok=True)
    partial = target.with_suffix(".part")
    face.save(str(partial))
    partial.replace(target)
    return target


def judged(name):
    """{"stroke": narrowest stroke per em} for a font that draws, {"error": why} for one that
    does not. The note is kept in the shared cache, so the next build reads it."""
    font = installed()[name]
    note = cache_dir() / f"{_key(name, font)}.json"
    # Another project's worker can write the shared cache, so a link is not followed and a
    # note that is not a plain judgement is ignored and made again.
    if note.is_file() and not note.is_symlink():
        try:
            read = json.loads(note.read_text())
        except (OSError, ValueError):
            read = None
        if isinstance(read, dict) and ("stroke" in read or "error" in read):
            return read
    path = prepared(name)
    try:
        said = {"stroke": round(narrowest(path), 3)}
        _draws(name, path)
    except Exception:
        said = {"error": UNPRINTABLE}
    note.parent.mkdir(parents=True, exist_ok=True)
    partial = note.with_suffix(f".json.{os.getpid()}")
    partial.write_text(json.dumps(said))
    partial.replace(note)
    return said


def _draws(name, path):
    from build123d import Text, extrude

    from .text import _outlines

    for line in (LETTERS[:26], LETTERS[26:52], LETTERS[52:]):
        flat = _outlines(Text(line, 10, font=name, font_path=str(path)), 10)
        if not flat.faces() or not all(f.is_valid for f in flat.faces()) or not extrude(flat, 1).is_valid:
            raise ValueError(line)


def narrowest(path, share=0.05, em=120):
    """The stroke width all but the thinnest `share` of the ink in A-Z, a-z and 0-9 is at
    least, per em: the depth at which opening the drawn letters starts to take ink away.

    tests/test_text.py measures the shipped fonts with an exact distance transform; this
    steps an octagon instead, which keeps to numpy and lands a few percent under it.
    """
    import numpy as np
    from PIL import Image, ImageDraw, ImageFont

    font = ImageFont.truetype(str(path), em)
    cell = int(em * 1.6)
    image = Image.new("L", (cell * 8, cell * 8), 0)
    draw = ImageDraw.Draw(image)
    for i, c in enumerate(LETTERS):
        draw.text(((i % 8) * cell + em // 4, (i // 8) * cell + em // 4), c, font=font, fill=255)
    ink = np.asarray(image) > 127
    whole = np.count_nonzero(ink)
    if not whole:
        raise ValueError("the font drew nothing")

    def step(a, square, grow):
        p = np.pad(a, 1)
        join = np.logical_or if grow else np.logical_and
        out = join.reduce([p[1:-1, 1:-1], p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]])
        if square:
            out = join(out, join.reduce([p[:-2, :-2], p[:-2, 2:], p[2:, :-2], p[2:, 2:]]))
        return out

    eroded, r = ink, 0
    while True:
        deeper = step(eroded, r % 2 == 1, False)
        opened = deeper
        for i in range(r + 1):
            opened = step(opened, (r - i) % 2 == 1, True)
        if 1 - np.count_nonzero(opened & ink) / whole >= share or not deeper.any():
            return (2 * r + 1) / em
        eroded, r = deeper, r + 1
