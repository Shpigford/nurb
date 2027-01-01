"""Wood and bought things in a design that never calls made(). nurb takes every piece of such a design for a print, so there
is no cut plan and nothing on the list to buy. Most designs are prints and hear nothing of this: words alone are never
enough, because a clip for a plywood desk says plywood too. A piece has to look like a board as well, or be one that
nothing prints anyway."""

import pathlib
import re

from . import making

TREES = r"oak|pine|birch|maple|walnut|cedar|fir|spruce|poplar|beech|ash|cherry"
STOCK = r"plywood|ply|mdf|osb|hdf|chipboard|particle ?board|hardboard|melamine|hardwood|softwood|lumber|timber|[12] ?[x×] ?(?:[2468]|10|12)s?"
# "Maple leaf" is an ornament and "walnut plywood" is a board.
WOOD = re.compile(rf"\b(?:{STOCK}|(?:wood|wooden|{TREES}) (?:board|panel|plank|slab|slat|strip|sheet|shelf|top|side|leg|rail|frame|stool|bench|table)s?)\b", re.I)
# A size that is named after a sheet: plywood=18.0, or PLY_T = 0.75 * INCH.
STOCK_SIZE = re.compile(r"^\s*(?:def .*\()?.*?\b((?:\w*_)?(?:plywood|ply|mdf|osb|lumber)(?:_\w*)?)\s*(?::\s*float\s*)?=\s*([\d.]+)\s*(\*\s*(?:INCH|IN|25\.4))?", re.I)
# Said of a loose solid, which nothing prints. "M4 x 20" is a bolt without the word.
BOUGHT = re.compile(r"\b(?:(?:screw|bolt|nail|rivet|dowel|nut|washer|caster|bearing|magnet|threaded rod|standoff)s?\b(?! (?:polish|bottle|box|bin|tray|jar|driver|holder))|M\d+(?:\.\d)? ?[x×] ?\d+)", re.I)
# The thinnest wood anybody saws, in mm, and from how long on a piece is more than a spacer or a clip.
THIN, LONG = 2.5, 120.0


def _plain(text):
    return re.sub(r"[_\s]+", " ", text or "")


def _sizes(text):
    """What the design calls its plywood's thickness, in mm."""
    out = set()
    for line in text.splitlines():
        for part in re.split(r"[,(;]", line):
            if (found := STOCK_SIZE.match(part)) and (value := found[2].strip(".")):
                try:
                    out.add(float(value) * (25.4 if found[3] else 1))
                except ValueError:
                    continue
    return out


def _wooden(solid, name, wood, sizes, loose, bed):
    """A board of this design: flat and of one thickness, and nothing prints it, it is too long for the printer, or it is called
    wood or is as thick as the design's plywood."""
    called = bool(WOOD.search(_plain(name)))
    if not called and not wood:
        return False
    size = making.size(solid)
    thick = size.get("thick", 0)
    if thick < THIN:
        return False
    longest = size["size"][0]
    return loose or longest > max(bed) or (longest >= LONG and (called or any(abs(thick - one) < 0.1 for one in sizes)))


def findings(shape, path, bed, accepted=0):
    """A warning that names the boards and the bought pieces nothing says how to get."""
    from .checks import WARN, Finding

    if accepted or making.leaves(shape) or getattr(shape, "_nurb_joint", None):
        return []  # with one made() in it, `making.findings` asks about the rest
    scene = getattr(shape, "_nurb_scene", None)
    if scene is not None and scene.whole is not None:
        return []
    rows = making._every(shape) if scene is not None else [{"name": pathlib.Path(path).stem, "solid": shape, "made": None}]
    files = dict.fromkeys([str(path), *(i.path for i in scene.instances)] if scene is not None else [str(path)])
    text = "\n".join(pathlib.Path(one).read_text(encoding="utf-8") for one in files)
    wood, sizes = bool(WOOD.search(_plain(text))), _sizes(text)
    boards, bought = [], []
    for row in rows:
        solid, loose = row["solid"], scene is not None and making._drawn(row)
        if not hasattr(solid, "wrapped") or hasattr(solid, "_nurb_pieces"):
            continue
        name = getattr(solid, "label", "") or ("" if loose else row["name"] or "")
        if loose and BOUGHT.search(_plain(name)):
            bought.append(name)
        elif _wooden(solid, name, wood, sizes, loose, bed):
            boards.append(name or "a piece without a name")
    if not boards and not bought:
        return []
    boards, bought = ([making._plain(name) for name in dict.fromkeys(names)] for names in (boards, bought))
    said = lambda names: ", ".join(names[:4]) + (f" and {len(names) - 4} more" if len(names) > 4 else "")  # noqa: E731
    how = []
    if boards:
        how.append(f'{said(boards)}: this looks like wood, and without made() it has no cut plan. Return it as made(piece, "sheet", "{boards[0]}", material="3/4 in plywood"), last, after its holes')
    if bought:
        how.append(f'{said(bought)}: this is on no list to buy. Return it as made(piece, "bought", "what to ask for in the shop")')
    return [Finding(
        "how_made", WARN,
        ". ".join(how) + ". What is printed after all needs a part file and use(), and what is only there to look at goes in obstacle()"
        if scene is not None else how[0] + '. If it is printed after all, say so on its card: [accepted] how_made = 1',
        plain=f"nurb doesn't know how these are made yet: {said([*boards, *bought])}",
        value=float(len(boards) + len(bought)),
    )]
