"""Alike pieces that go on in the same way, said once, as good furniture instructions do: "4 ×", one picture and all their
screws together. And small assemblies that are built alike: how to build one, and then the others the same way.

`instructions` works out an order in which nothing is in the way, and one that is safe can still tell the same work six
times. Steps are joined here only when somebody would do them in one go: alike pieces, put on the same way, held by the same
things on the same kind of piece, and an order that allows it. Whatever isn't sure stays as it was.
"""

import collections
import itertools
import re

import numpy as np

SIZE, VOLUME = 0.5, 0.03  # mm, and the share of its volume, by which a piece may differ: its name is engraved in it
PIECES, NAMES = 16, 8  # in one step. More than that is nothing to do in one go
PLAIN = {"ids", "ways", "tilt", "stack"}


# ---- what is alike ----


def _volume(meshes):
    """What it takes up, and the middle of that."""
    from . import instructions

    def measured():
        each = [(abs(float(mesh.volume)), mesh.center_mass) for _, mesh in meshes]
        whole = sum(volume for volume, _ in each)
        return (whole, sum(volume * np.array(middle) for volume, middle in each) / whole) if whole > 1e-6 else (0.0, np.mean(instructions._span(meshes), axis=0))

    return instructions.once("volume", measured, meshes)


def _made_of(leaf):
    return leaf.get("how"), leaf.get("material"), leaf.get("thick")


def _like(one, other):
    """Are these two pieces made alike, whatever they are called? Something bought is only like its own kind."""
    from . import instructions

    if one["label"] == other["label"]:
        return True
    if "bought" in (one.get("how"), other.get("how")) or _made_of(one) != _made_of(other):
        return False
    sizes = [np.sort(np.ptp(instructions._span(leaf["meshes"]), axis=0)) for leaf in (one, other)]
    volumes = [_volume(leaf["meshes"])[0] for leaf in (one, other)]
    return bool(np.allclose(*sizes, atol=SIZE)) and abs(volumes[0] - volumes[1]) <= VOLUME * max(volumes)


def _same(a, b):
    """The same for what a step moves as one."""
    if a["label"] == b["label"]:
        return True
    if a["thing"] or b["thing"]:
        return False
    # "Dash 1" and "Dash 2" are the same kind of piece, also when one is a little shorter.
    if series([a["label"], b["label"]]) and {_made_of(leaf) for leaf in a["leaves"].values()} == {_made_of(leaf) for leaf in b["leaves"].values()}:
        return True
    if len(a["leaves"]) != len(b["leaves"]):
        return False
    if len(a["leaves"]) == 1:
        return _like(*(next(iter(block["leaves"].values())) for block in (a, b)))
    return twin(a, b) is not None


TURNS = [np.array([[sign if column == at else 0 for column in range(3)] for sign, at in zip(signs, order)], dtype=float)
         for order in itertools.permutations(range(3)) for signs in itertools.product((1, -1), repeat=3)]
TURNS = sorted((turn for turn in TURNS if np.linalg.det(turn) > 0), key=lambda turn: -np.trace(turn))  # as it stands first, and never a mirror


def twin(a, b, mine=((), ())):
    """{a piece of one small assembly: the piece in its place in the other} when both are built the same way, or None. A
    mirrored one isn't: its left is the other's right. `mine` is the hardware in each."""
    from . import instructions

    if len(a["leaves"]) != len(b["leaves"]) or collections.Counter(item["name"] for item in mine[0]) != collections.Counter(item["name"] for item in mine[1]):
        return None
    spans = [instructions._span(block["meshes"]) for block in (a, b)]
    if not np.allclose(*(np.sort(np.ptp(span, axis=0)) for span in spans), atol=SIZE):
        return None
    middles = [np.mean(span, axis=0) for span in spans]

    def spots(block, middle):
        out = []
        for place, leaf in block["leaves"].items():
            low, high = instructions._span(leaf["meshes"])
            out.append((place, leaf, (low + high) / 2 - middle, high - low, _volume(leaf["meshes"])[1] - middle))
        return out

    ones, others = spots(a, middles[0]), spots(b, middles[1])
    for turn in TURNS:
        found = {}
        for place, leaf, at, size, weight in ones:
            there = next((q for q, its, its_at, its_size, its_weight in others if q not in found.values() and np.allclose(turn @ at, its_at, atol=SIZE) and np.allclose(np.abs(turn) @ size, its_size, atol=SIZE)
                          and np.allclose(turn @ weight, its_weight, atol=SIZE * 2) and _like(leaf, its)), None)
            if there is None:
                break
            found[place] = there
        if len(found) == len(ones) and _held_alike(a, b, found) and all(
            any(item["name"] == other["name"] and np.allclose(turn @ (item["mouth"] - middles[0]), other["mouth"] - middles[1], atol=SIZE * 2) for other in mine[1]) for item in mine[0]
        ):
            return found
    return None


def _held_alike(a, b, found):
    def glued(block, name):
        return {(name(place), row["glue"], frozenset(name(to) for to in row["to"] if to in block["leaves"])) for place, leaf in block["leaves"].items() for row in leaf.get("glued", ())}

    return glued(a, found.get) == glued(b, lambda place: place)


# ---- steps in one ----


def joined(blocks, steps, place, joins):
    """The steps with alike ones in one, each with `was`, the numbers it had. A step that says anything of its own, like
    the wires or the wall, stays as it is, and nothing is carried past it."""
    from . import instructions

    steps = [{**step, "was": [n]} for n, step in enumerate(steps)]
    if any(set(step) - PLAIN - {"was", "page", "also"} for step in steps):
        return steps
    home = {p: i for i, block in blocks.items() for p in block["leaves"]}
    came = {i: n for n, step in enumerate(steps) for i in step["ids"]}
    items = collections.defaultdict(list)  # what holds or sits on the pieces of each step, as `_built` hands it out
    for item in joins:
        if at := [came[home[p]] for p in item["through"] if home.get(p) in came]:
            items[(max if item.get("fastens", True) else min)(at)].append(item)
    before, there = {}, list(place)
    for n, step in enumerate(steps):
        before[n] = there
        there = there + step["ids"]

    def held(ids, others, mine):
        """The pieces among `others` that these are fastened to."""
        found = {q for i in ids for how in instructions.CATCHES for q in blocks[i].get(how, ())}
        found |= {home[p] for i in ids for leaf in blocks[i]["leaves"].values() for row in leaf.get("glued", ()) for p in row["to"] if p in home}
        found |= {home[p] for q in others for leaf in blocks[q]["leaves"].values() for row in leaf.get("glued", ()) for p in row["to"] if home.get(p) in ids}
        found |= {home[p] for item in mine if any(home.get(p) in ids for p in item["through"]) for p in item["through"] if p in home}
        return found & set(others)

    touching = lambda ids, others: {q for q in others if any(instructions._gap_between(blocks[i]["meshes"], blocks[q]["meshes"]) < instructions.TOUCH for i in ids)}  # noqa: E731
    beside = lambda a, b: min(a[1][2], b[1][2]) - max(a[0][2], b[0][2]) > 0.5 * min(a[1][2] - a[0][2], b[1][2] - b[0][2])  # noqa: E731

    def act(step):
        """How each piece is held: with what glue, and how many of which hardware."""
        mine, many = [item for n in step["was"] for item in items[n]], len(step["ids"])
        glue = {(row["glue"], row["named"], bool(row["to"])) for i in step["ids"] for leaf in blocks[i]["leaves"].values() for row in leaf.get("glued", ()) if not row["to"] or any(home.get(p) != i for p in row["to"])}
        return glue, {name: count / many for name, count in collections.Counter(item["name"] for item in mine).items()}, {how for how in instructions.CATCHES if any(blocks[i].get(how) for i in step["ids"])}

    def onto(step, others):
        mine = [item for n in step["was"] for item in items[n]]
        return held(step["ids"], others, mine) or touching(step["ids"], others)

    def free(moved, passed):
        """Can these pieces be there already, or not yet, while those steps are done?"""
        for step in passed:
            if "page" in step or "also" in step or held(moved["ids"], step["ids"], joins) or touching(moved["ids"], step["ids"]):
                return False
        return True

    def clears(comes, others, screws):
        """Do these pieces still get to their place with the others there, and a screwdriver to their screws?"""
        for i in comes["ids"]:
            low, high = instructions._span(blocks[i]["meshes"])
            way = comes["ways"][i]
            far = 1e5 * way
            low, high = np.minimum(low, low + far) + 0.5, np.maximum(high, high + far) - 0.5
            for q in others:
                its_low, its_high = instructions._span(blocks[q]["meshes"])
                if (low < its_high).all() and (its_low < high).all():
                    return False
        return not any(instructions._shut_off(item, blocks[q]["meshes"]) for item in instructions._driven(screws) for q in others)

    def fit(one, two):
        """Would somebody do these two in one go? `two` comes later."""
        if any(set(step) - PLAIN - {"was"} or step["tilt"] for step in (one, two)) or not before[min(one["was"])]:
            return False
        ids = one["ids"] + two["ids"]
        if len(ids) > PIECES or len({blocks[i]["label"] for i in ids}) > NAMES:
            return False
        if not all(_same(blocks[one["ids"][0]], blocks[i]) for i in two["ids"]) or act(one) != act(two):
            return False
        loose = not any(act(one))
        if instructions._from(one) != instructions._from(two):
            return False
        mine = [item for step in (one, two) for n in step["was"] for item in items[n]]
        if held(one["ids"], two["ids"], mine):
            return False
        spans = {i: instructions._span(blocks[i]["meshes"]) for i in ids}
        if any(not beside(spans[i], spans[q]) for i in one["ids"] for q in touching([i], two["ids"])):
            return False  # one stands on the other
        sides = [onto(step, [q for q in before[max(step["was"])] if q not in ids]) for step in (one, two)]
        # A drawer that slides in over a shelf and one that slides in over the floor are the same work. What is fastened isn't.
        if bool(sides[0]) != bool(sides[1]) or not loose and not all(any(_same(blocks[p], blocks[q]) for q in other) for side, other in (sides, sides[::-1]) for p in side):
            return False
        return clears({"ids": [], "ways": {}}, two["ids"], [item for n in one["was"] for item in items[n]])

    def turned(step, one):
        """This step with its loose pieces put in the way that one's are, when nothing is in that way either: the top drawer
        of a chest without its lid could drop in from above."""
        if PLAIN.issuperset(set(step) - {"was"}) and one["ids"] and not any(act(step)) and instructions._from(step) != instructions._from(one):
            for way in one["ways"].values():
                other = {**step, "ways": dict.fromkeys(step["ids"], way)}
                if instructions._from(other) == instructions._from(one) and clears(other, [q for q in before[max(step["was"])] if q not in step["ids"]], []):
                    return other
        return step

    out = []
    for was in steps:
        for at in range(len(out) - 1, -1, -1):
            one, passed = out[at], out[at + 1 :]
            step = turned(was, one)
            if not fit(one, step):
                continue
            both = {"ids": one["ids"] + step["ids"], "ways": {**one["ways"], **step["ways"]}, "tilt": False, "was": one["was"] + step["was"], **({"stack": True} if one.get("stack") or step.get("stack") else {})}
            screws = lambda steps: [item for some in steps for n in some["was"] for item in items[n]]  # noqa: E731
            between = [i for some in passed for i in some["ids"]]
            if free(step, passed) and all(clears(some, step["ids"], screws([some])) for some in passed):
                out[at] = both
                break
            if free(one, passed) and clears(one, between, screws([one])):
                out[at:] = [*passed, both]
                break
        else:
            out.append(was)
    return out


# ---- the same in words ----


def series(labels):
    """("Tea drawer", ["A", "B"]) for "Tea drawer A" and "Tea drawer B", or None."""
    split = [label.rsplit(" ", 1) for label in labels]
    if len(split) > 1 and all(len(one) == 2 and (one[1].isdigit() or one[1].isupper() and len(one[1]) < 3) for one in split) and len({one[0] for one in split}) == 1:
        return split[0][0], [one[1] for one in split]
    return None


def named(blocks, ids):
    """All of these inside a sentence: "the tea drawers A, B and C", or "the mint left (AA) and the mint right (AB)"."""
    from . import instructions

    kinds = {}
    for i in ids:
        kinds.setdefault(blocks[i]["label"], []).append(i)
    if len(kinds) == len(ids) and (found := series(list(kinds))) and not any(leaf.get("letter") for i in ids for leaf in blocks[i]["leaves"].values() if len(blocks[i]["leaves"]) == 1):
        base = instructions._mid({**blocks[ids[0]], "label": found[0]})
        return f"the {instructions._plural(base)} {instructions._listed(sorted(found[1], key=lambda one: (len(one), one)))}"
    return instructions._listed([instructions._several(blocks[same[0]], len(same)) for same in kinds.values()])


PLACE = re.compile(r"\b(left|right|front|back|rear|upper|lower|top|bottom|middle)\b", re.I)


def _says_where(labels):
    """"Mint left" and "Mint right" are where their names say."""
    return len({PLACE.sub("", label) for label in labels}) == 1 and all(PLACE.search(label) for label in labels)


def where(blocks, ids, view):
    """Which of these goes where, when they have different names, as the picture from `view` shows them."""
    from . import instructions

    if len({blocks[i]["label"] for i in ids}) < 2:
        return ""
    if _says_where([blocks[i]["label"] for i in ids]) and not re.search(r"\bright\b.*\bleft\b", " ".join(blocks[i]["label"].lower() for i in sorted(ids, key=lambda i: np.mean(instructions._span(blocks[i]["meshes"]), axis=0) @ np.cross((0, 0, 1), view)))):
        return ""
    middle = {i: np.mean(instructions._span(blocks[i]["meshes"]), axis=0) for i in ids}
    tall = min(float(np.ptp(instructions._span(blocks[i]["meshes"]), axis=0)[2]) for i in ids)
    right = np.cross((0, 0, 1), view)
    rows = []
    for i in sorted(ids, key=lambda i: -middle[i][2]):
        if rows and middle[rows[-1][0]][2] - middle[i][2] < max(tall / 2, 1):
            rows[-1].append(i)
        else:
            rows.append([i])
    found = series(list(dict.fromkeys(blocks[i]["label"] for i in ids)))
    short = lambda i: found and blocks[i]["label"].rsplit(" ", 1)[1] or instructions._lettered(instructions._mid(blocks[i]), blocks[i])  # noqa: E731
    said = []
    for row in rows:
        runs = [(name, len(list(same))) for name, same in itertools.groupby(sorted(row, key=lambda i: middle[i] @ right), short)]
        said.append(instructions._listed([f"{many} x {name}" if many > 1 else name for name, many in runs]))
    if len(rows) == 1:
        return f"In the picture, from left to right: {said[0]}."
    if max(map(len, rows)) == 1:
        return f"From the top down: {instructions._listed(said)}."
    return f"In the picture, from the top down and each row from left to right: {'; '.join(said)}."


def _first_words(theirs, mine):
    """What each of these names begins with where the first assembly's have another word, and nothing else is different."""
    names = []
    for leaves in (theirs, mine):
        labels = [leaf["label"].split(" ") for leaf in leaves]
        many = 0
        while all(len(label) > many + 1 and label[many] == labels[0][many] for label in labels):
            many += 1
        names.append((" ".join(labels[0][:many]), [label[many:] for label in labels]))
    return names[0][0] if names[0][1] == names[1][1] and names[0][0] and names[1][0] else None


def each(step, items):
    """", 5 for each" after a count of screws, for alike pieces that were steps of their own."""
    many = len(step["ids"])
    even = len(step.get("was", ())) > 1 and items and len({item["name"] for item in items}) == 1 and len(items) % many == 0
    return f", {len(items) // many} for each" if even else ""


LONG = 1500  # characters. A plan with a longer text is no plan, and nobody reads one


def others(blocks, first, twins, order):
    """[(ids, words)] for the small assemblies built like the first one, [(id, {its piece: theirs})], with the pieces
    each takes when they have names of their own, in the `order` the first took its own."""
    from . import instructions

    out = []
    for i, found in twins:
        takes, theirs, mine = [], [blocks[i]["leaves"][found[place]] for place in order], [first["leaves"][place] for place in order]
        # "Mint floor" and "Mint back" of the one are "Jasmine floor" and "Jasmine back" of the other.
        name = _first_words(theirs, mine)
        for leaf, its in zip(theirs, mine):
            if leaf["label"] != its["label"]:
                alone = {"label": leaf["label"], "leaves": {0: leaf}}
                said = instructions._lettered(instructions._mid(alone), alone)
                takes.append(said[len(name) + 1 :] if name and takes else "the " + said)  # "the jasmine floor (N), back (AM) and left (Y)"
        line = f"{blocks[i]['label']} takes {instructions._listed(takes)}." if takes else ""
        line = "" if out and line in out[-1][1] else line  # there are two of it
        if out and len(out[-1][1]) + len(line) < LONG:
            out[-1] = out[-1][0] + [i], " ".join(filter(None, [out[-1][1], line]))
        else:
            out.append(([i], line))
    return out
