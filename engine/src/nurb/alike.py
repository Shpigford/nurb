"""Alike pieces that go on in the same way, said once, as good furniture instructions do: "4 ×", one picture and all their
screws together. And small assemblies that are built alike: how to build one, and then the others the same way.

`instructions` works out an order in which nothing is in the way, and one that is safe can still tell the same work six
times. Steps are joined here only when somebody would do them in one go: alike pieces, or small ones that all go on the same
piece, put on the same way, held by the same things, and an order that allows it. Whatever isn't sure stays as it was.
"""

import collections
import functools
import itertools
import re

import numpy as np

SIZE, VOLUME = 0.5, 0.03  # mm, and the share of its volume, by which a piece may differ: its name is engraved in it
PIECES, NAMES, SAID = 16, 12, 8  # in one step: pieces, different ones, and how many of those its words list
SMALL = 0.35  # of what it goes on: a key cap on its plate, and not a shelf on its side
PLAIN = {"ids", "ways", "tilt", "how", "stack"}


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


def turns_into(ones, others, mirrored=False):
    """Is one of these the other when somebody turns it? Both are {name: points}, and every point of one has to lie on one of
    the other's of that name. With `mirrored`: is it the other in a mirror? A left half is never a right one, however far
    apart its pieces are, and somebody who builds two alike would have two left ones."""
    from scipy.spatial import cKDTree

    if ones.keys() != others.keys():
        return False
    a, b = (np.concatenate(list(some.values())) for some in (ones, {name: others[name] for name in ones}))
    ways = []
    if len(a) == len(b) and not mirrored:  # two of one part have their points in one order, at whatever angle they stand
        middles = a.mean(axis=0), b.mean(axis=0)
        u, _, v = np.linalg.svd((a - middles[0]).T @ (b - middles[1]))
        ways.append((v.T @ np.diag([1, 1, np.sign(np.linalg.det(v.T @ u.T))]) @ u.T, *middles))
    middles = [(some.min(axis=0) + some.max(axis=0)) / 2 for some in (a, b)]
    flip = np.diag([-1.0, 1, 1]) if mirrored else np.eye(3)
    ways += [(turn @ flip, *middles) for turn in TURNS]
    near = {name: cKDTree(points) for name, points in others.items()}
    for turn, middle, its in ways:
        moved = {name: (points - middle) @ turn.T + its for name, points in ones.items()}
        every = np.concatenate(list(moved.values()))
        if not all(np.allclose(getattr(every, end)(axis=0), getattr(b, end)(axis=0), atol=SIZE) for end in ("min", "max")):
            continue
        if all(near[name].query(points)[0].max() < SIZE and cKDTree(points).query(others[name])[0].max() < SIZE for name, points in moved.items()):
            return True
    return False


def points(block, hardware=()):
    """{name: every corner} of a small assembly and of what holds it together, for `turns_into`."""
    out = collections.defaultdict(list)
    for leaf in block["leaves"].values():
        out[leaf["label"]] += [np.asarray(mesh.vertices) for _, mesh in leaf["meshes"]]
    for item in hardware:
        out[item["name"]].append(np.asarray(item["mouth"])[None])
    return {name: np.concatenate(some) for name, some in sorted(out.items())}


def twin(a, b, mine=((), ())):
    """{a piece of one small assembly: the piece in its place in the other} when both are built the same way, or None. A
    mirrored one isn't: its left is the other's right. `mine` is the hardware in each."""
    from . import instructions

    if len(a["leaves"]) != len(b["leaves"]) or collections.Counter(item["name"] for item in mine[0]) != collections.Counter(item["name"] for item in mine[1]):
        return None
    spans = [instructions._span(block["meshes"]) for block in (a, b)]
    if not np.allclose(*(np.sort(np.ptp(span, axis=0)) for span in spans), atol=SIZE):
        return None
    whole = [{"": np.concatenate(list(points(block, some).values()))} for block, some in zip((a, b), mine)]
    if turns_into(*whole, mirrored=True) and not turns_into(*whole):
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
    if len(steps) < 2 or any(set(step) - PLAIN - {"was", "page", "also"} for step in steps):
        return steps
    home = {p: i for i, block in blocks.items() for p in block["leaves"]}
    came = {i: n for n, step in enumerate(steps) for i in step["ids"]}
    items = collections.defaultdict(list)  # what holds or sits on the pieces of each step, as `_built` hands it out
    for item in joins:
        if at := [came[home[p]] for p in item["through"] if home.get(p) in came]:
            items[(max if item.get("fastens", True) else min)(at)].append(item)
    order = {**dict.fromkeys(place, -1), **came}  # when each piece is there

    # Every pair is asked about again and again, so what two pieces are to each other is worked out once.
    fast = {i: {q for how in instructions.CATCHES for q in block.get(how, ())} for i, block in blocks.items()}
    for i, block in blocks.items():
        for q in {home[p] for leaf in block["leaves"].values() for row in leaf.get("glued", ()) for p in row["to"] if p in home}:
            fast[i].add(q)
            fast[q].add(i)
    for item in joins:
        through = {home[p] for p in item["through"] if p in home}
        for i in through:
            fast[i] |= through
    at = {i: n for n, i in enumerate(blocks)}
    names = list(blocks)
    lows, highs = (np.array(ends) for ends in zip(*(instructions._span(block["meshes"]) for block in blocks.values())))
    size = {i: float(np.linalg.norm(highs[n] - lows[n])) for i, n in at.items()}

    @functools.cache
    def near(i):
        """The pieces this one touches."""
        n = at[i]
        close = np.flatnonzero(((lows < highs[n] + instructions.TOUCH) & (highs > lows[n] - instructions.TOUCH)).all(axis=1))
        return {names[k] for k in close if k != n and instructions._gap_between(blocks[i]["meshes"], blocks[names[k]]["meshes"]) < instructions.TOUCH}

    same = functools.cache(lambda a, b: _same(blocks[a], blocks[b]))
    held = lambda ids: set().union(*(fast[i] for i in ids))  # noqa: E731
    touched = lambda ids: set().union(*(near(i) for i in ids))  # noqa: E731
    screws = lambda *some: [item for step in some for n in step["was"] for item in items[n]]  # noqa: E731

    def beside(a, b):
        a, b = at[a], at[b]
        return min(highs[a][2], highs[b][2]) - max(lows[a][2], lows[b][2]) > 0.5 * min(highs[a][2] - lows[a][2], highs[b][2] - lows[b][2])

    @functools.cache
    def held_by(was):
        """How each piece of these steps is held: with what glue, how many of which hardware, and what catches."""
        ids = [i for n in was for i in steps_of[n]]
        glue = {(row["glue"], row["named"], bool(row["to"])) for i in ids for leaf in blocks[i]["leaves"].values() for row in leaf.get("glued", ()) if not row["to"] or any(home.get(p) != i for p in row["to"])}
        return glue, {name: count / len(ids) for name, count in collections.Counter(item["name"] for n in was for item in items[n]).items()}, {how for how in instructions.CATCHES if any(blocks[i].get(how) for i in ids)}

    steps_of = {n: step["ids"] for n, step in enumerate(steps)}
    act = lambda step: held_by(tuple(step["was"]))  # noqa: E731

    def onto(step, ids):
        """What these go on, of what was there before them."""
        there = lambda found: {q for q in found if q not in ids and order.get(q, len(steps)) < max(step["was"])}  # noqa: E731
        return there(held(step["ids"])) or there(touched(step["ids"]))

    @functools.cache
    def linked(was):
        """What holds or touches the pieces of these steps. Nothing is carried past a step with any of it."""
        ids = [i for n in was for i in steps_of[n]]
        return held(ids) | touched(ids)

    def clears(comes, others, driven):
        """Do these pieces still get to their place with the others there, and a screwdriver to their screws?"""
        some = np.array([at[q] for q in others], dtype=int)
        for i in comes["ids"] if len(some) else ():
            far = 1e5 * comes["ways"][i]
            low, high = np.minimum(lows[at[i]], lows[at[i]] + far) + 0.5, np.maximum(highs[at[i]], highs[at[i]] + far) - 0.5
            if ((low < highs[some]) & (lows[some] < high)).all(axis=1).any():
                return False
        return not any(instructions._shut_off(item, blocks[q]["meshes"]) for item in instructions._driven(driven) for q in others)

    def kin(one, two, mixed):
        """Is this the same work with pieces that belong together? Small ones needn't be alike with `mixed`: 1 for three
        knobs, 2 for whatever is only put there. What is glued on can have an angle of its own, like a cam on its axle."""
        if one["tilt"] or two["tilt"] or set(one) - PLAIN - {"was"} or set(two) - PLAIN - {"was"} or len(one["ids"]) + len(two["ids"]) > PIECES or act(one) != act(two):
            return False
        if all(same(one["ids"][0], i) for i in two["ids"]):
            return True
        ids = one["ids"] + two["ids"]
        if not mixed or mixed == 2 and any(act(one)[:2]) or len({leaf.get("how") for i in ids for leaf in blocks[i]["leaves"].values()}) > 1:
            return False
        return mixed == 2 or len({blocks[i]["label"].split(" ")[-1].lower() for i in ids}) < 2

    def fit(one, two):
        """Would somebody do these two in one go? `two` comes later."""
        ids = one["ids"] + two["ids"]
        if instructions._from(one) != instructions._from(two) or len({blocks[i]["label"] for i in ids}) > NAMES or len(_kinds(blocks, ids)) > SAID:
            return False
        if held(one["ids"]).intersection(two["ids"]) or any(not beside(i, q) for i in one["ids"] for q in near(i).intersection(two["ids"])):
            return False  # one is held by the other, or stands on it
        sides = [onto(step, ids) for step in (one, two)]
        if not all(same(one["ids"][0], i) for i in two["ids"]) and not (sides[0] and sides[0] == sides[1] and all(size[i] < SMALL * max(size[q] for q in sides[0]) for i in ids)):
            return False
        # A drawer that slides in over a shelf and one that slides in over the floor are the same work. What is fastened isn't.
        if bool(sides[0]) != bool(sides[1]) or any(act(one)) and not all(any(same(p, q) for q in other) for side, other in (sides, sides[::-1]) for p in side):
            return False
        return clears({"ids": [], "ways": {}}, two["ids"], screws(one))

    def turned(step, one):
        """This step with its loose pieces put in the way that one's are, when nothing is in that way either: the top drawer
        of a chest without its lid could drop in from above."""
        if not any(act(step)) and instructions._from(step) != instructions._from(one):
            there = [q for q, n in order.items() if n < max(step["was"]) and q not in step["ids"]]
            for way in {tuple(way): way for way in one["ways"].values()}.values():
                other = {**step, "ways": dict.fromkeys(step["ids"], way)}
                if instructions._from(other) == instructions._from(one) and clears(other, there, []):
                    return other
        return step

    def last(out, was, mixed):
        """`out` with this step in one that is there already, or behind them."""
        up, between = True, set()
        for n in range(len(out) - 1, -1, -1):
            one = out[n]
            if "page" in one or n == 0 and not place:
                break  # the wall, and what everything else begins with
            # What holds others together is never put off: the back of a chair would hang on its glue alone.
            down = not any(act(one)) and linked(tuple(one["was"])).isdisjoint(between)
            if not (up or down) or not kin(one, was, mixed) or not fit(one, step := turned(was, one)):
                if "also" in one:
                    break
                between.update(one["ids"])
                up = up and linked(tuple(was["was"])).isdisjoint(one["ids"])
                continue
            passed = out[n + 1 :]
            both = {"ids": one["ids"] + step["ids"], "ways": {**one["ways"], **step["ways"]}, "tilt": False, "was": one["was"] + step["was"], **({"stack": True} if one.get("stack") or step.get("stack") else {})}
            if up and all(clears(some, step["ids"], screws(some)) for some in passed):
                return [*out[:n], both, *passed]
            if down and clears(one, list(between), screws(one)):
                return [*out[:n], *passed, both]
            between.update(one["ids"])
            up = up and linked(tuple(was["was"])).isdisjoint(one["ids"])
        return [*out, was]

    # All that are alike first, or a knob that comes between them would take the place of the last key cap.
    for mixed in range(3):
        out = []
        for step in steps:
            out = last(out, step, mixed)
        steps = out
    return steps


# ---- the same in words ----


def series(labels):
    """("Tea drawer", ["A", "B"]) for "Tea drawer A" and "Tea drawer B", or None."""
    split = [label.rsplit(" ", 1) for label in labels]
    if len(split) > 1 and all(len(one) == 2 and (one[1].isdigit() or one[1].isupper() and len(one[1]) < 3) for one in split) and len({one[0] for one in split}) == 1:
        return split[0][0], [one[1] for one in split]
    return None


def _kinds(blocks, ids):
    """{what they are called: them}, "Key cap Esc" and "Key cap Tab" both as "Key cap" when they are more than one."""
    base = {}
    for i in ids:
        words = blocks[i]["label"].rsplit(" ", 1)
        lettered = len(blocks[i]["leaves"]) == 1 and next(iter(blocks[i]["leaves"].values())).get("letter")
        base[i] = words[0] if len(words) == 2 and re.match(r"[A-Z\d]", words[1]) and not lettered else None
    out = {}
    for i in ids:
        label = blocks[i]["label"]
        alone = base[i] is None or len({blocks[q]["label"] for q in ids if base[q] == base[i]}) < 2
        out.setdefault((label, True) if alone else (base[i], False), []).append(i)
    return out


def named(blocks, ids):
    """All of these inside a sentence: "the tea drawers A, B and C", "the mint left (AA) and the mint right (AB)", or "the
    six key caps" when that says it."""
    from . import instructions

    said = []
    for (base, whole), same in _kinds(blocks, ids).items():
        if whole:
            said.append(instructions._several(blocks[same[0]], len(same)))
            continue
        many = instructions._plural(instructions._mid({**blocks[same[0]], "label": base}))
        rest = sorted((blocks[i]["label"][len(base) + 1 :] for i in same), key=lambda one: (len(one), one))
        if len(blocks[same[0]]["leaves"]) > 1 and len(set(rest)) < len(same):  # planters are told by their names, and key caps by the picture
            kinds = {label: [i for i in same if blocks[i]["label"] == label] for label in dict.fromkeys(blocks[i]["label"] for i in same)}
            said += [instructions._several(blocks[ones[0]], len(ones)) for ones in kinds.values()]
            continue
        few = len(set(rest)) == len(same) and (len(same) < 5 or len(blocks[same[0]]["leaves"]) > 1)
        said.append(f"the {many} {instructions._listed(rest)}" if few else f"the {instructions.COUNTS[len(same)] if len(same) < len(instructions.COUNTS) else len(same)} {many}")
    return instructions._listed(said)


PLACE = re.compile(r"\b(left|right|front|back|rear|upper|lower|top|bottom|middle)\b", re.I)


def tags(blocks, ids):
    """{piece: what to write on it in the picture} when they have different names that don't say where each goes."""
    labels = list(dict.fromkeys(blocks[i]["label"] for i in ids))
    if len(labels) < 2 or len({PLACE.sub("", label) for label in labels}) == 1 and all(PLACE.search(label) for label in labels):
        return {}
    letters = [next(iter(blocks[i]["leaves"].values())).get("letter") if len(blocks[i]["leaves"]) == 1 else None for i in ids]
    if all(letters):
        return dict(zip(ids, letters))  # it is written on the panel, too
    return {i: blocks[i]["label"][0 if whole else len(base) + 1 :] for (base, whole), same in _kinds(blocks, ids).items() for i in same}


def where(blocks, ids):
    """What the words say about those names."""
    from . import instructions

    kept = tags(blocks, ids)
    if not kept:
        return ""
    said = named(blocks, ids)
    counted = {kept[i] for (_, whole), same in _kinds(blocks, ids).items() for i in same if not whole}
    missing = [name for name in sorted(counted, key=lambda one: (len(one), one)) if not re.search(rf"(?<!\w){re.escape(name)}(?!\w)", said, re.I)]
    return f"The picture shows which goes where{': ' + instructions._listed(missing) if missing else ''}."


def facing(on, pieces, way, looking):
    """Where to look from to see pieces that sit on something: from the side they stand out on, or else the one they came from."""
    from . import instructions

    (low, high), spans = instructions._span(on), [instructions._span(meshes) for meshes in pieces]
    out = {}
    for axis in np.eye(3):
        out[tuple(axis)] = min(float((its_high - high) @ axis) for _, its_high in spans)
        out[tuple(-axis)] = min(float((low - its_low) @ axis) for its_low, _ in spans)
    side = max(out, key=out.get)
    way = np.array(side) if out[side] > 0.2 else np.round(way / np.linalg.norm(way))
    front = np.array([0, np.sign(looking[1]), 0])
    return way + (0.3 * front if abs(way[2]) > 0.7 else np.array([0, 0, 0.3]) + 0.2 * np.sign(looking) * (way == 0) * (1, 1, 0))


class Tagged:
    """A picture with the names of the pieces that go on, `tags` as [(name, its meshes where they are drawn)]. `near` is for
    key caps on a rack: only the place they go to, as large as the picture."""

    def __init__(self, shot, view, tags, near=False):
        self.shot, self.view, self.tags, self.near = shot, view, tags, near

    def _seen(self, width, height, dark, sharp):
        """The picture, and what says where a point of the world is on it."""
        from . import instructions, raster

        look = {"shadow": raster.SHADOW_DARK if dark else raster.SHADOW, "page": raster.PAGE[dark], "sharp": sharp}
        if not self.near:
            return raster.frame(self.shot, self.view, width, height, **look), lambda points: raster.along(self.shot, self.view, width, height, points)
        low, high = instructions._span([m for _, meshes in self.tags for m in meshes])
        room = float(np.linalg.norm(high - low)) * 0.12
        framed = np.array(list(itertools.product(*zip(low - room, high + room))))
        view = np.asarray(self.view, dtype=float) / np.linalg.norm(self.view)
        # What it goes on is cut off where the picture ends, and the line round that is left out.
        rim = round(8 * sharp)
        wide, tall = width + 2 * rim, height + 2 * rim
        project = raster._camera(framed, view, wide, tall)[0]
        pixels = raster._frame(raster._split(self.shot)[0], None, None, wide, tall, view, bounds=framed, **{**look, "shadow": None})
        return np.ascontiguousarray(pixels[rim:-rim, rim:-rim]), lambda points: project(points)[0] - rim

    def drawn(self, width, height, dark=False, sharp=1):
        from PIL import Image, ImageDraw, ImageFont

        from . import instructions, letterhead

        width, height = round(width), round(height)
        pixels, at = self._seen(width, height, dark, sharp)
        out = Image.fromarray(pixels)
        draw, size = ImageDraw.Draw(out), max(11, round(min(width, height) / 24))
        font, pad, taken = ImageFont.truetype(str(letterhead.BOLD), size), size * 0.35, []
        ground, ink = ((232, 237, 244, 255), (18, 24, 33, 255)) if dark else ((18, 24, 33, 255), (255, 255, 255, 255))
        for name, meshes in self.tags:
            low, high = instructions._span(meshes)
            corners = at(np.array(list(itertools.product(*zip(low, high)))))
            (left, top), (right, bottom) = corners.min(axis=0), corners.max(axis=0)
            wide, tall = draw.textlength(name, font=font) + 2 * pad, size * 1.35
            x = min(max((left + right) / 2 - wide / 2, 1), width - wide - 1)
            free = lambda y: 1 <= y <= height - tall - 1 and not any(x < b and a < x + wide and y < d and c < y + tall for a, c, b, d in taken)  # noqa: E731, B023
            # On the piece itself when there is room, or else over its edge, as near as nothing else is.
            home = (top + bottom) / 2 - tall / 2 if right - left > wide and bottom - top > 3 * tall else top - tall * 0.7
            y = min((y for y in (home + way * n * tall / 2 for n in range(12) for way in (1, -1)) if free(y)), key=lambda y: abs(y - home), default=max(home, 1))
            taken.append((x, y, x + wide, y + tall))
            draw.rounded_rectangle((x, y, x + wide, y + tall), radius=size * 0.3, fill=ground)
            draw.text((x + wide / 2, y + tall / 2), name, font=font, fill=ink, anchor="mm")
        return np.asarray(out)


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


LONG = 900  # characters. A page of the PDF still has room for its picture then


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
        if len(takes) > NAMES:
            takes = [f"its own {len(takes)} pieces"]
        line = f"{blocks[i]['label']} takes {instructions._listed(takes)}." if takes else ""
        line = "" if out and line in out[-1][1] else line  # there are two of it
        if out and len(out[-1][1]) + len(line) < LONG:
            out[-1] = out[-1][0] + [i], " ".join(filter(None, [out[-1][1], line]))
        else:
            out.append(([i], line))
    return out
