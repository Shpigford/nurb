"""Wood and bought things in a design that never calls made(). nurb takes every piece of such a design for a print, so there
is no cut plan and nothing on the list to buy. Most designs are prints and hear nothing of this: words alone are never
enough, because a clip for a plywood desk says plywood too. A piece has to look like a board as well, or be one that
nothing prints anyway."""

import io
import pathlib
import re
import tokenize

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


# "Wood screws into an oak door" is about the door. "Made of plywood" and "a pine shelf" are about the thing.
ELSEWHERE = re.compile(r"\b(?:for|under|on|onto|into|to|through|in|inside|behind|against|between|with|round|around|like|holds?|fits?)\b(?: [\w./×\"″-]+){0,4}$", re.I)
SIZE = re.compile(r"\b\d[\d/.\- ]*(?:in|inch|mm|cm)\b ?", re.I)  # the "in" of "3/4 in plywood" is an inch
# Thinner than this a plate is as likely a print, whatever the words around it say.
THICK = 9.0


def _about_itself(text):
    """Does a comment or a text of this design say that it is made of wood?"""
    said = []
    try:
        said = [token.string for token in tokenize.generate_tokens(io.StringIO(text).readline) if token.type in (tokenize.STRING, tokenize.COMMENT)]
    except (tokenize.TokenError, SyntaxError):
        return False
    return any(not ELSEWHERE.search(words[: found.start()].rstrip()) for words in (SIZE.sub("", _plain(one)) for one in said) for found in WOOD.finditer(words))


def _wooden(solid, name, wood, sizes, loose, bed, itself):
    """A board of this design: flat and of one thickness, and nothing prints it, it is too long for the printer, or it is called
    wood, is as thick as the design's plywood, or is thick in a design that says it is of wood."""
    called = bool(WOOD.search(_plain(name)))
    if not called and not wood:
        return False
    size = making.size(solid)
    thick = size.get("thick", 0)
    if thick < THIN:
        return False
    longest = size["size"][0]
    return loose or longest > max(bed) or (longest >= LONG and (called or (itself and thick >= THICK) or any(abs(thick - one) < 0.1 for one in sizes)))


def findings(shape, path, bed, accepted=0):
    """A warning that names the boards and the bought pieces nothing says how to get."""
    return _told(shape, path, bed, accepted)[0]


def added(found, shape, path, bed, accepted=0):
    """The findings of a build with that warning. What it names is also only shown and not printed. An agent would read both as
    two things to do, so that one is then for the person alone, who reads it above the plate."""
    mine, rows = _told(shape, path, bed, accepted)
    if loose := [row for row in rows if making._drawn(row)]:
        every, named = making.drawn(shape), {row["piece"] for row in loose}
        rest = [row for row in every if row["piece"] not in named]
        whole = making.only_shown(shape, every)
        found = [f for f in found if f != whole] + [making.only_shown(shape, loose, for_person=True), *([making.only_shown(shape, rest)] if rest else [])]
    return [*found, *mine]


def _told(shape, path, bed, accepted):
    """(the findings, the rows of `making.leaves` they are about)."""
    from .checks import WARN, Finding

    if accepted or making.leaves(shape) or getattr(shape, "_nurb_joint", None):
        return [], []  # with one made() in it, `making.findings` asks about the rest
    scene = getattr(shape, "_nurb_scene", None)
    rows = making._every(shape) if scene is not None else [{"piece": "", "name": pathlib.Path(path).stem, "solid": shape, "made": None, "prints": True}]
    if scene is not None and scene.whole is not None and len(rows) > 1:
        return [], []  # somebody said that they print together
    files = dict.fromkeys([str(path), *(i.path for i in scene.instances)] if scene is not None else [str(path)])
    text = [pathlib.Path(one).read_text(encoding="utf-8") for one in files]
    wood, sizes, itself = bool(WOOD.search(_plain("\n".join(text)))), _sizes("\n".join(text)), any(map(_about_itself, text))
    boards, bought, named = [], [], []
    for row in rows:
        solid, loose = row["solid"], scene is not None and making._drawn(row)
        if not hasattr(solid, "wrapped") or hasattr(solid, "_nurb_pieces"):
            continue
        name = getattr(solid, "label", "") or ("" if loose else row["name"] or "")
        if loose and BOUGHT.search(_plain(name)):
            bought.append(row)
        elif _wooden(solid, name, wood, sizes, loose, bed, itself):
            boards.append(row)
    if not boards and not bought:
        return [], []

    def names(some):
        # A single inline board stands for the whole assembly.
        every = making._named(shape, some) if scene is not None else [making._plain(some[0]["name"])] if some else []
        return ", ".join(every[:4]) + (f" and {len(every) - 4} more" if len(every) > 4 else "")

    how = []
    if boards:
        first = making._spoken(boards[0]["solid"]) or making._plain(boards[0]["name"] or pathlib.Path(path).stem)
        how.append(f'{names(boards)}: this looks like wood, and without made() it has no cut plan. Return it as made(piece, "sheet", "{first}", material="3/4 in plywood"), last, after its holes')
    if bought:
        how.append(f'{names(bought)}: this is on no list to buy. Return it as made(piece, "bought", "what to ask for in the shop")')
    return [Finding(
        "how_made", WARN,
        ". ".join(how) + ". What is printed after all needs a part file and use(), and what is only there to look at goes in obstacle()"
        if scene is not None else how[0] + '. If it is printed after all, say so on its card: [accepted] how_made = 1',
        plain=f"nurb doesn't know how these are made yet: {', '.join(filter(None, map(names, (boards, bought))))}",
        value=float(len(boards) + len(bought)),
    )], [*boards, *bought]
