"""From a click on a part to a step in its source, or a reason why not.

Runs in the build worker, in two calls. `plan` works out how the clicked spot moves with each
of the part's numbers, by building the part once with each of them a hair different.
`write` puts the step in the source, then builds and checks it as it is and at changed
sizes, and hands the source back only when the edit is where it was meant to be.

Every "no" is a `No`, one sentence for the person. The page offers the chat beside it.
"""

import ast
import collections
import contextlib
import math
import pathlib
import re
import shutil
import tempfile
import time

import numpy as np

from . import builder, checks, edit, hand

# Two faces that meet flatter than this have no corner to round.
CORNER = 20
# The least edge worth rounding, and the least wall left round a hole.
SHORT, RIM = 1.0, 0.8
SMALLEST = {"round": 0.3, "hole": 1.0}
USUAL = {"round": (1.0, 0.5), "hole": (4.0, 3.0, 2.0)}
PLACE = {"round": "edge", "hole": "face"}


# In the worker, whether the person has closed the card this is for.
UNWANTED = None


class No(ValueError):
    pass


class Size(No):
    """Only the size is wrong, so another one may do."""


class Slow(No):
    def __init__(self):
        super().__init__("This part takes too long to build for nurb to find a safe place in its design.")


# --- the numbers a part is made from ------------------------------------------


def _closure(tree, names):
    """The number constants of a shared file that these names are made from."""
    tops = {}
    for node in tree.body:
        if isinstance(node, (ast.FunctionDef, ast.ClassDef)):
            tops[node.name] = node
        elif isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name):
            tops[node.targets[0].id] = node
    found, waiting, seen = {}, list(names), set()
    while waiting:
        name = waiting.pop()
        if name in seen or name not in tops:
            continue
        seen.add(name)
        node = tops[name]
        value = edit._number(node.value) if isinstance(node, ast.Assign) else None
        if value is not None:
            found[name] = (value, node.value)
        else:
            waiting.extend(n.id for n in ast.walk(node) if isinstance(n, ast.Name))
    return found


def numbers(root, name, params):
    """{key: (value, how it is written, import it needs)} for each number the part can name:
    its own settings, constants, shared constants and measurements."""
    source = (root / "parts" / f"{name}.py").read_text(encoding="utf-8")
    tree = ast.parse(source)
    fn = edit._part_function(tree, name)
    out = {
        ("param", p["name"]): (p["value"], p["name"], None)
        for p in params if p["kind"] in ("int", "float") and type(p["value"]) in (int, float)
    }
    taken = {n.id for n in ast.walk(tree) if isinstance(n, ast.Name)} | {p["name"] for p in params}
    own = _closure(tree, [n.id for n in ast.walk(fn) if isinstance(n, ast.Name)])
    for const, (value, _) in own.items():
        if abs(value) >= 0.1 and const not in {p["name"] for p in params}:
            out["parts/" + name + ".py", const] = (value, const, None)
    for node in ast.walk(tree):
        modules = []
        if isinstance(node, ast.ImportFrom) and node.module and not node.level:
            modules = [(node.module, {a.name: a.asname or a.name for a in node.names}, None)]
        elif isinstance(node, ast.Import):
            modules = [(a.name, None, a.asname or a.name) for a in node.names]
        for module, asked, alias in modules:
            file = root / f"{module.replace('.', '/')}.py"
            if not file.is_file():
                continue
            shared = ast.parse(file.read_text(encoding="utf-8"))
            if asked is None:
                asked = {n.attr: n.attr for n in ast.walk(tree) if isinstance(n, ast.Attribute) and isinstance(n.value, ast.Name) and n.value.id == alias}
            for const, (value, _) in _closure(shared, asked).items():
                if abs(value) < 0.1:
                    continue
                if alias:
                    said, needs = f"{alias}.{const}", None
                elif const in asked:
                    said, needs = asked[const], None
                elif const in taken:
                    continue
                else:
                    said, needs = const, (module, const)
                out[str(file.relative_to(root)), const] = (value, said, needs)
    book = root / "measurements.toml"
    if book.is_file():
        import tomllib

        kept = tomllib.loads(book.read_text(encoding="utf-8"))
        for node in ast.walk(tree):
            if isinstance(node, ast.Call) and getattr(node.func, "id", None) == "measured" and len(node.args) == 1 and not node.keywords:
                asked = node.args[0].value if isinstance(node.args[0], ast.Constant) else None
                value = kept.get(asked, {}).get("value") if isinstance(asked, str) else None
                if type(value) in (int, float):
                    out["measurements.toml", asked] = (value, f'measured("{asked}")', None)
    return out


class Bench:
    """A scratch copy of the project, where a number can be changed and the part built again."""

    def __init__(self, root, name, values, deadline):
        self.name, self.values, self.deadline = name, dict(values), deadline
        self.temp = tempfile.TemporaryDirectory(prefix="hand-")
        self.root = pathlib.Path(self.temp.name) / "project"
        shutil.copytree(root, self.root, ignore=shutil.ignore_patterns("__pycache__"))
        self.path = self.root / "parts" / f"{name}.py"
        self.took = 0.0

    def close(self):
        self.temp.cleanup()

    @contextlib.contextmanager
    def _files(self, changed, source):
        kept = {}
        try:
            for (file, const), value in changed.items():
                path = self.root / file
                text = path.read_text(encoding="utf-8")
                kept.setdefault(path, text)
                if file == "measurements.toml":
                    new = re.sub(rf"(^\[\"?{re.escape(const)}\"?\][^\[]*?^value\s*=\s*)[^\s#]+", lambda m: m[1] + repr(value), text, count=1, flags=re.M | re.S)
                else:
                    new = edit._splice(text, _closure(ast.parse(text), [const])[const][1], repr(value))
                path.write_text(new, encoding="utf-8")
            if source is not None:
                kept.setdefault(self.path, self.path.read_text(encoding="utf-8"))
                self.path.write_text(source, encoding="utf-8")
            yield
        finally:
            for path, text in kept.items():
                path.write_text(text, encoding="utf-8")

    def build(self, sizes=None, source=None, values=None):
        """(shape, what was done by hand, params) with these numbers changed, and this source.
        `values` stands in for the sizes on the page."""
        if UNWANTED is not None and UNWANTED():
            raise No("Called off.")
        if time.monotonic() + self.took > self.deadline:
            raise Slow()
        sizes = sizes or {}
        changed = {k: v for k, v in sizes.items() if k[0] != "param"}
        values = {**(self.values if values is None else values), **{k[1]: v for k, v in sizes.items() if k[0] == "param"}}
        started = time.monotonic()
        try:
            with self._files(changed, source):
                shape, params, _ = builder.build(self.path, overrides=values or None)
            return shape, getattr(shape, "_nurb_hand", []), params
        finally:
            self.took = max(self.took, time.monotonic() - started)

    def judge(self, shape):
        return checks.run(shape, checks.from_card(self.path))


# --- where things are ----------------------------------------------------------


def _box(shape):
    b = shape.bounding_box()
    return np.array([list(b.min), list(b.max)])


def _frame(n):
    n = np.array(n, float)
    u = np.cross(n, np.eye(3)[int(abs(n).argmin())])
    u /= np.linalg.norm(u)
    return np.array([u, np.cross(n, u)])


def _extents(face, uv):
    points = np.array([list(e.position_at(t)) for e in face.outer_wire().edges() for t in np.linspace(0, 1, 9)]) @ uv.T
    return np.array([points.min(0), points.max(0)])


def _spots(extents):
    return np.vstack([extents, extents.mean(0)])


def _anchored(at, before, after):
    """`at` moved with the nearest of the low side, the high side or the middle, along each axis."""
    out = np.array(at, float)
    a, b = _spots(before), _spots(after)
    for i in range(3):
        k = int(np.argmin(abs(a[:, i] - out[i])))
        out[i] += b[k, i] - a[k, i]
    return out


class Spot:
    """The clicked edge or face on the part as it stands."""

    def __init__(self, kind, shape, at, normal):
        self.kind, self.shape = kind, shape
        self.box = _box(shape)
        if kind == "round":
            self._edge(at, normal)
        else:
            self._face(at, normal)

    def _edge(self, at, normal):
        faces = hand.edge_faces(self.shape)
        found = None
        for far, edge, near in hand._ordered(list(faces), at):
            if far > 0.3:
                break
            normals = hand.normals_at(faces[edge], near)
            if normal is None or any(hand.dot(n, normal) > hand.SAME_WAY for n in normals):
                found = edge, faces[edge]
                break
        if found is None:
            raise No("nurb can't tell which edge you clicked.")
        self.item, self.faces = found
        if len(self.faces) != 2 or self.item.length < SHORT:
            raise No("This edge is too short to round." if len(self.faces) == 2 else "This is a seam and not an edge, so there is nothing to round.")
        self.at = np.array(list(self.item.position_at(0.5)))
        self.facing = tuple(hand.normals_at(self.faces, self.item.position_at(0.5)))
        turn = math.degrees(math.acos(max(-1, min(1, hand.dot(*self.facing)))))
        if (0.0, 0.0, 0.0) in self.facing or turn < CORNER:
            raise No("These two sides already meet smoothly, so there is no corner to round.")
        if not checks.is_convex(self.item, *self.faces):
            raise No("This is an inside corner. Only outside edges can be rounded by hand.")

    def _face(self, at, normal):
        got = hand.faces_near(self.shape, at, normal, most=1)
        if not got or got[0][0] > 0.05:
            raise No("A hole can only start on a flat face.")
        _, self.item, near = got[0]
        self.at = np.array(list(near))
        self.facing = tuple(self.item.normal_at())
        self.uv = _frame(self.facing)
        self.was = _spots(_extents(self.item, self.uv))
        self.pick = [int(np.argmin(abs(self.was[:, i] - self.uv[i] @ self.at))) for i in range(2)]

    def on(self, face):
        """This spot on another build's face: as far from the same side of it."""
        now = _spots(_extents(face, self.uv))
        n = np.array(self.facing)
        level = n * (np.array(list(face.center())) @ n)
        return level + sum(self.uv[i] * (self.uv[i] @ self.at + now[self.pick[i], i] - self.was[self.pick[i], i]) for i in range(2))

    def between(self, face, at):
        """How far `at` is outside the places a person could mean on this face: as far from
        one side of it as it was, or as far from the other."""
        now = _extents(face, self.uv)
        p, q = self.uv @ self.at, self.uv @ np.array(at)
        ends = np.sort(np.array([now[0] + p - self.was[0], now[1] + p - self.was[1]]), axis=0)
        return float(np.max(np.maximum(np.maximum(ends[0] - q, q - ends[1]), 0)))

    def near(self, shape, at):
        find = hand.edges_near if self.kind == "round" else hand.faces_near
        found = find(shape, at, self.facing, most=1)
        return found[0] if found else None

    def everything(self, shape):
        """(box, item) for each edge or face that points the same way as this one."""
        if self.kind == "hole":
            from build123d import GeomType

            return [(_box(f), f) for f in shape.faces() if f.geom_type == GeomType.PLANE and hand.dot(tuple(f.normal_at()), self.facing) > 0.99]
        return [
            (_box(e), e) for e, fs in hand.edge_faces(shape).items()
            if len(fs) == 2 and e.geom_type == self.item.geom_type and hand.same_way(hand.normals_at(fs, e.position_at(0.5)), self.facing)
        ]

    def place(self, item):
        return np.array(list(item.position_at(0.5))) if self.kind == "round" else self.on(item)


def _rows(items, box):
    """For each axis, everything that lines up with `box` along it, in order: the row it is in."""
    out = []
    for u in range(3):
        rest = [i for i in range(3) if i != u]
        row = [(b, item) for b, item in items if abs(b[:, rest] - box[:, rest]).max() < 0.05]
        out.append(sorted(row, key=lambda r: r[0][:, u].mean()))
    return out


SIDES = (("left", "right"), ("front", "back"), ("bottom", "top"))


def _th(n):
    return f"{n}{'th' if 10 <= n % 100 <= 20 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}"


def _repeated(spot, items, shape, step):
    """What a count does to the clicked thing: None when it is not one of a row, else
    [(end, words, how far it moves for each one more)]."""
    box = _box(spot.item)
    before = _rows(items, box)
    there = spot.everything(shape)
    target = _anchored(box.mean(0), spot.box, _box(shape))
    after = None
    size = box[1] - box[0]
    # The row can have moved as a whole, so look for it from the nearest thing like it to where
    # it went. One more divider makes every room narrower, so one side may differ.
    unlike = lambda b: int((abs((b[1] - b[0]) - size) > 0.05).sum())  # noqa: E731
    for b, _ in sorted((r for r in there if unlike(r[0]) < 2), key=lambda r: (unlike(r[0]), np.linalg.norm(r[0].mean(0) - target)))[:1]:
        after = _rows(there, b)
    if after is None:
        return None
    grown = [u for u in range(3) if len(before[u]) != len(after[u])]
    same = lambda rows, size: sum(abs((b[1] - b[0]) - size).max() < 0.02 for b, _ in rows)  # noqa: E731
    if not grown:
        # A ring of them has no first or last, and the next one could take this one's place.
        return [] if same(items, size) != same(there, size) and len(items) != len(there) and same(there, size) else None
    if len(grown) > 1:
        return []
    u = grown[0]
    row, now = before[u], after[u]
    i = next(k for k, (_, item) in enumerate(row) if item.is_same(spot.item))
    out = []
    for end, k, words in (("low", i, f"{_th(i + 1)} from the {SIDES[u][0]}"), ("high", len(now) - (len(row) - i), f"{_th(len(row) - i)} from the {SIDES[u][1]}")):
        if 0 <= k < len(now):
            out.append((end, words, (spot.place(now[k][1]) - spot.at) / step))
    if len(out) == 2 and np.linalg.norm(out[0][2] - out[1][2]) < 1e-3:
        out = out[:1]
    return out


def _formula(at, moves, cross=()):
    """Each coordinate as text: a multiple of each number it moves with, and what is left.
    `cross` is what a longer row adds when its pitch is another number's doing."""
    out = []
    for i in range(3):
        rest, terms = float(at[i]), []
        for value, said, by in moves:
            k = float(by[i])
            if abs(k) < 2e-3:
                continue
            quarter = round(k * 4) / 4
            k = quarter if abs(k - quarter) < 2e-3 else round(k, 4)
            rest -= k * value
            sign = "-" if k < 0 else "+"
            terms.append(f"{sign} {said}" if abs(k) == 1 else f"{sign} {abs(k):g} * {said}")
        for (count, said), (value, other), by in cross:
            if abs(k := round(float(by[i]), 4)) >= 1e-3:
                terms.append(f"{'-' if k < 0 else '+'} {abs(k):g} * ({said} - {count}) * ({other} - {value:g})")
        rest = round(rest, 4)
        text = " ".join(terms)
        text = text[2:] if text.startswith("+ ") else text.replace("- ", "-", 1) if text.startswith("- ") else text
        if rest or not terms:
            text = f"{text} {'-' if rest < 0 else '+'} {abs(rest):g}" if terms else f"{rest:g}"
        out.append(text)
    return "(" + ", ".join(out) + ")"


# --- the two calls -------------------------------------------------------------


def _plain(name):
    """PLANET_TEETH -> planet teeth."""
    return name.lower().replace("_", " ")


def _target(root, name, values, at, normal, piece):
    """The part to edit, the sizes it stands at, and the click in its own coordinates. On an
    assembly that is the clicked part's own source, before it was placed."""
    from build123d import Location, Vector

    if not piece:
        return name, values, at, normal
    shape, _, _ = builder.build(root / "parts" / f"{name}.py", overrides=values or None)
    scene = getattr(shape, "_nurb_scene", None)
    if scene is None:
        raise No("nurb can't tell which part you clicked.")
    solids = [h.solid for h in scene.hinges] + scene.statics
    names = {pathlib.Path(i.path).stem for i in scene.instances}
    leaves = [leaf for i, s in enumerate(solids) for leaf in builder._leaves(s, str(i), builder._part_name(s, names))]
    close = sorted((solid.distance_to(Vector(*at)), i) for i, (_, called, solid) in enumerate(leaves) if called == piece)
    if not close or close[0][0] > 0.3:
        raise No("nurb can't tell which part you clicked.")
    solid = leaves[close[0][1]][2]
    for made in scene.instances:
        if pathlib.Path(made.path).stem == piece and made.solid.wrapped.IsPartner(solid.wrapped):
            back = made.solid.location * solid.location.inverse()
            p = back * Location(Vector(*at))
            q = back * Location(Vector(*at) + Vector(*normal))
            return piece, dict(made.overrides), tuple(p.position), tuple(q.position - p.position)
    raise No("This part was changed after it was placed in the assembly, so nurb can't edit it from here.")


def _fits(spot, kind, size):
    """Whether this size goes on the part as it stands, or the reason."""
    from build123d import Vector

    near, facing = tuple(spot.at), spot.facing
    try:
        if kind == "round":
            hand.hand_round(spot.shape, "it", near, facing, size)
        else:
            face, at = spot.item, Vector(*spot.at)
            if any(face.distance_to(p) > 1e-3 for p in hand.ring(face, at, size / 2 + RIM)):
                return "room"
            solid = next(s for s in spot.shape.solids() if any(f.is_same(face) for f in s.faces()))
            ways = hand.ways_out(solid, at, [at, *hand.ring(face, at, size / 2 + 0.05)], -face.normal_at())
            if min(ways) < max(ways) / 2:
                return "behind"
            hand.hand_hole(spot.shape, "it", near, facing, size)
    except hand.Lost:
        return "room"
    return None


def _refusal(kind, why, size, best):
    if why == "behind":
        return "The wall behind this spot is not the same all over, so a hole here would cut into what is behind it. Another spot may work."
    if kind == "round":
        return f"This edge won't round at {size:g} mm." + (f" {best:g} mm fits." if best else " There is no room for it, or the corners at its ends don't allow it.")
    return f"A hole of {size:g} mm does not fit here." + (f" {best:g} mm fits." if best else "")


def _best(spot, kind, size):
    """The largest round number under this size that fits, or None."""
    lo, hi = SMALLEST[kind], size
    if _fits(spot, kind, lo):
        return None
    # By ratio, so a size of 999 finds 5.5 as surely as a size of 6 does.
    for _ in range(9):
        mid = math.sqrt(lo * hi)
        lo, hi = (lo, mid) if _fits(spot, kind, mid) else (mid, hi)
    best = math.floor(lo * 2 + 1e-6) / 2 if lo >= 1 else math.floor(lo * 10 + 1e-6) / 10
    return best if best >= SMALLEST[kind] and not _fits(spot, kind, best) else None


def _editable(source, name, kind):
    """Whether a step can go into this source at all, tried before anything is built."""
    try:
        edit.add_hand_step(source, name, edit.HandStep(kind, "(0, 0, 0)", [[0, 0, 1], [0, 1, 0]] if kind == "round" else [0, 0, 1], 1.0, "the top"))
    except edit.EditError as exc:
        raise No(str(exc)) from None


def _off(spot, face_or_edge, at):
    """How far `at` is from every place a person could mean on the clicked thing, as another build has it."""
    far, item, _ = face_or_edge
    return max(far, spot.between(item, at)) if spot.kind == "hole" else far


# How long the plan may spend on trying sizes further away.
STRAIGHT_SECONDS = 15


def _stays_straight(bench, spot, moves):
    """Refuse when a number moves the spot by steps or bends, such as `max(width, 40)`: a sum
    follows it near this size and leaves it further on. Each number is tried well down and well up."""
    until = time.monotonic() + STRAIGHT_SECONDS
    far = lambda m: float(np.linalg.norm(m["by"])) * abs(m["value"])  # noqa: E731
    for m in sorted((m for m in moves if not isinstance(m["by"], dict)), key=far, reverse=True):
        value, whole = m["value"], isinstance(m["value"], int)
        for ways in ((-1 / 3, -0.15), (0.5, 0.2)):
            for share in ways:
                if time.monotonic() + bench.took > until:
                    return
                other = value + (max(1, round(abs(value) * abs(share))) * (1 if share > 0 else -1)) if whole else round(value * (1 + share), 4)
                if whole and far(m) < 1e-3 and abs(value) > 12:
                    break  # a seed or a year, not a size
                try:
                    built = bench.build({tuple(m["key"]): other})[0]
                    if not built.solids():
                        continue
                except Slow:
                    return
                except Exception:
                    continue
                at = spot.at + np.array(m["by"]) * (other - value)
                got = spot.near(built, at)
                if got is None or _off(spot, got, at) > (0.1 if spot.kind == "hole" else hand.NEAR):
                    raise No(f"nurb can't tie this to the part safely: it would {'move to another place' if spot.kind == 'hole' else 'lose its place'} when {_plain(m['key'][1])} changes.")
                break


def plan(root, name, values, kind, at, normal, piece, seconds):
    deadline = time.monotonic() + seconds
    root = pathlib.Path(root)
    name, values, at, normal = _target(root, name, values or {}, at, normal, piece)
    source = (root / "parts" / f"{name}.py").read_text(encoding="utf-8")
    _editable(source, name, kind)
    if both := checks.other_hand(root / "parts" / f"{name}.py", values):
        # Clicked on the mirrored one. The change goes into the shape that both hands are made from.
        values, at, normal = {**values, both.setting: False}, tuple(both.point(at)), normal and tuple(both.way(normal))
    bench = Bench(root, name, values, deadline)
    try:
        shape, _, params = bench.build()
        from .meshpart import Mesh

        if isinstance(shape, Mesh):
            raise No("This part is a mesh, so it has no edges or flat faces to change by hand.")
        if getattr(shape, "_nurb_scene", None) is not None or getattr(shape, "_nurb_split", None):
            raise No("This part is made of pieces, so nurb can't tell where a change by hand belongs.")
        spot = Spot(kind, shape, at, normal)
        if kind == "round":
            up = checks.from_card(bench.path).up
            low = min(hand.dot(tuple(v), up) for v in shape.vertices())
            if all(hand.dot(tuple(spot.item.position_at(t)), up) < low + 0.01 for t in (0, 0.5, 1)):
                raise No("This edge sits on the print bed. Rounded, its underside would print in the air and come out rough.")
            if getattr(shape, "_nurb_threads", None) and spot.item.geom_type.name not in ("LINE", "CIRCLE"):
                raise No("This edge is part of a screw thread. Rounded, it might not screw together any more.")
        size, why = None, None
        for usual in USUAL[kind]:
            why = _fits(spot, kind, usual)
            if why is None:
                size = usual
                break
        if size is None:
            raise No(_refusal(kind, why, USUAL[kind][-1], None) if kind == "round" or why == "behind" else "There is no room for a hole here.")
        # Every other number is held still, so each one's own share is what is measured.
        bench.values = {p["name"]: p["value"] for p in params if p["kind"] in ("int", "float") and type(p["value"]) in (int, float)} | bench.values
        items, asks, moves, cross = None, [], [], []
        for key, (value, said, needs) in numbers(root, name, params).items():
            built = None
            small = min(0.02, abs(value) * 0.02) or 0.02
            for step in (1, -1) if isinstance(value, int) else (small, -small):
                try:
                    built = bench.build({key: value + step})[0]
                    break
                except Slow:
                    raise
                except Exception:
                    continue
            if built is None or not hasattr(built, "faces") or not built.solids():
                continue
            by, row = None, None
            if isinstance(value, int):
                items = items if items is not None else spot.everything(shape)
                row = _repeated(spot, items, built, step)
                if row == []:
                    raise No(f"{hand.said(key[1].lower())} repeats this {PLACE[kind]} around the part, so nurb can't tell which one to follow when it changes.")
            if row and len(row) == 1:
                by = row[0][2]
            elif row:
                asks.append(dict(param=key[1], count=value, options=[dict(id=end, say=words) for end, words, _ in row]))
                by = {end: list(map(float, move)) for end, _, move in row}
            else:
                target = _anchored(spot.at, spot.box, _box(built)) if isinstance(value, int) else spot.at
                got = spot.near(built, target)
                if got is None:
                    continue
                _, item, q = got
                q = np.array(list(q))
                if kind == "hole":
                    q = spot.on(item)
                else:
                    middle = spot.place(item)
                    if np.linalg.norm(middle - target) <= (30 if isinstance(value, int) else 5) * abs(step):
                        q = middle
                by = (q - spot.at) / step
            shift = float(abs(_box(built) - spot.box).max() + abs(built.volume - shape.volume) ** (1 / 3)) / abs(step)
            moves.append(dict(key=list(key), value=value, said=said, needs=needs, shift=shift, step=step,
                              by=by if isinstance(by, dict) else [float(v) for v in by]))
        _stays_straight(bench, spot, moves)
        # One more in a row moves this one by the row's pitch, and the pitch can follow another
        # number. Both changed at once is then more than each of them alone.
        for row in [m for m in moves if isinstance(m["by"], dict)]:
            for other in moves:
                if other is row or isinstance(other["by"], dict) or other["shift"] < 1e-3:
                    continue
                try:
                    built = bench.build({tuple(row["key"]): row["value"] + row["step"], tuple(other["key"]): other["value"] + other["step"]})[0]
                except Slow:
                    raise
                except Exception:
                    continue
                found = {end: move for end, _, move in _repeated(spot, items, built, 1) or []}
                extra = {
                    end: [float(v) for v in (found[end] - np.array(row["by"][end]) * row["step"] - np.array(other["by"]) * other["step"]) / (row["step"] * other["step"])]
                    for end in row["by"] if end in found
                }
                if len(extra) == len(row["by"]) and any(abs(v) > 1e-3 for by in extra.values() for v in by):
                    cross.append(dict(row=row["key"][1], count=(row["value"], row["said"]), other=(other["value"], other["said"]), by=extra))
        return dict(part=name, values=values, kind=kind, at=[float(v) for v in spot.at], click=[float(v) for v in at], normal=[float(v) for v in normal],
                    facing=[list(map(float, f)) for f in spot.facing] if kind == "round" else list(map(float, spot.facing)),
                    size=size, asks=asks, moves=moves, cross=cross, source=source)
    finally:
        bench.close()


def _by(move, stay):
    if isinstance(move["by"], dict):
        return move["by"][stay[move["key"][1]]]
    return move["by"]


def _new(before, after):
    """The failed checks in `after` that are not in `before`, by rule and how many."""
    was = collections.Counter(f.rule for f in before if f.severity == checks.FAIL)
    out = []
    for f in after:
        if f.severity == checks.FAIL:
            was[f.rule] -= 1
            if was[f.rule] < 0:
                out.append(f.said)
    return out


def _changes(bench, made, stay, plain):
    """Up to two other sizes to try the edit at: a large change of the number that moves the
    spot most, and a small one of the next. (sizes, the part without the edit, its findings)"""
    def weight(m):
        far = float(np.linalg.norm(_by(m, stay))) * abs(m["value"])
        return (far > 1e-3, far, m["shift"] * abs(m["value"]))

    clean, out = bench.judge(plain), []
    for m in sorted((m for m in made["moves"] if m["key"][0] == "param"), key=weight, reverse=True)[:5]:
        value, whole = m["value"], isinstance(m["value"], int)
        for share in ((0.5, 0.25, -0.2) if not out else (0.1, -0.1)):
            other = value + (max(1, round(abs(value) * abs(share))) * (1 if share > 0 else -1) if whole else round(value * share, 3))
            if other == value:
                continue
            try:
                shape = bench.build({tuple(m["key"]): other})[0]
                found = bench.judge(shape)
            except Slow:
                if not out:
                    raise
                return clean, out
            except Exception:
                continue
            if not _new(clean, found) and shape.solids():
                out.append((m, other, shape, found))
                break
        if len(out) == 2:
            break
    return clean, out


def write(root, made, size, stay, seconds, saved=(), assemblies=()):
    """The part's source with this edit in it, built and checked, or a `No`.

    `saved` is [(what to call it, values)]: the part's own sizes and its variants, which have to
    take the edit as well as the sizes on the page. `assemblies` are the ones that place the part."""
    deadline = time.monotonic() + seconds
    root, name, kind = pathlib.Path(root), made["part"], made["kind"]
    source = (root / "parts" / f"{name}.py").read_text(encoding="utf-8")
    if source != made["source"]:
        raise No("The part changed since you clicked. Click the spot again.")
    for ask in made["asks"]:
        if stay.get(ask["param"]) not in {o["id"] for o in ask["options"]}:
            raise No("Choose which one to follow first.")
    bench = Bench(root, name, made["values"], deadline)
    try:
        plain, _, params = bench.build()
        spot = Spot(kind, plain, made["click"], made["normal"])
        if size < SMALLEST[kind]:
            raise Size(f"{SMALLEST[kind]:g} mm is the least nurb can make here.")
        why = _fits(spot, kind, size)
        if why:
            best = _best(spot, kind, size)
            raise (Size if best else No)(_refusal(kind, why, size, best))
        moves = [(m["value"], m["said"], _by(m, stay)) for m in made["moves"]]
        paired = {c["other"][1] for c in made["cross"]}
        used = [m for m in made["moves"] if m["said"] in paired or any(abs(v) >= 2e-3 for v in _by(m, stay))]
        step = edit.HandStep(
            kind=kind, near=_formula(made["at"], moves, [(c["count"], c["other"], c["by"][stay[c["row"]]]) for c in made["cross"]]), facing=made["facing"], size=float(size),
            where=_where(spot), needs=[tuple(m["needs"]) for m in used if m["needs"]],
        )
        source, param = edit.add_hand_step(source, name, step)
        shape, done, _ = _edited(bench, source, {}, param)
        row = next((r for r in done if r["name"] == param), None)
        off = None if row is None else math.dist(row["at"], made["at"])
        if off is None or off > 0.05 or edit.other_hand(source, name) and not hand.still_there(shape, row):
            raise No("nurb could not write this in a way that stays in its place.")
        if _bodies(shape) != _bodies(plain):
            raise No("This part is printed in several colors, and a change by hand would lose them.")
        _fits_everywhere(bench, source, param, saved, assemblies)
        clean, others = _changes(bench, made, stay, plain)
        checked = bench.judge(shape)
        problems, later = _new(clean, checked), []
        for m, other, bare, found in others:
            try:
                changed, done, _ = _edited(bench, source, {tuple(m["key"]): other}, param)
            except hand.Lost:
                raise No(f"nurb can't tie this to the part safely: it would lose its place when {_plain(m['key'][1])} changes.") from None
            row = next(r for r in done if r["name"] == param)
            expect = np.array(made["at"]) + np.array(_by(m, stay)) * (other - m["value"])
            if kind == "hole":
                face = spot.near(bare, expect)
                if face is None or spot.between(face[1], row["at"]) > 0.1:
                    raise No(f"nurb can't tie this to the part safely: it would move to another place when {_plain(m['key'][1])} changes.")
            for ask in made["asks"]:
                if ask["param"] != m["key"][1]:
                    _row_holds(bench, made, spot, stay, ask["param"], m, other, bare, expect)
            for problem in _new([*found, *(_Fail(r) for r in _rules(clean, checked))], bench.judge(changed)):
                later.append(dict(param=m["key"][1], value=other, message=problem))
        return dict(part=name, source=source, param=param, size=float(size), problems=problems, later=later, where=step.where)
    finally:
        bench.close()


def _fits_everywhere(bench, source, param, saved, assemblies):
    for called, values in saved:
        if values == bench.values:
            continue
        try:
            bench.build(values=values)
        except (Slow, No):
            raise
        except Exception:
            continue  # It did not build before the edit either.
        try:
            _edited(bench, source, {}, param, values)
        except hand.Lost as exc:
            raise Size(f"It fits at the sizes you are trying, and not {called}. {exc}") from None
    for name in assemblies:
        path = bench.root / "parts" / f"{name}.py"
        try:
            builder.build(path)
        except Exception:
            continue
        try:
            with bench._files({}, source):
                builder.build(path)
        except Exception as exc:
            raise Size(f"{hand.said(name)} places this part at another size, where it does not fit. {exc if isinstance(exc, hand.Lost) else ''}".strip()) from None


def _row_holds(bench, made, spot, stay, count, m, other, bare, at):
    """One more in the row at this other size too: a long row can wrap or start again there, and
    then the one to follow is not where any sum would put it."""
    row = next(r for r in made["moves"] if r["key"][1] == count)
    no = No(f"nurb can't tie this to the part safely: its place in the row changes when {_plain(count)} and {_plain(m['key'][1])} both change.")
    try:
        there = Spot(spot.kind, bare, tuple(at), spot.facing[0] if spot.kind == "round" else spot.facing)
        both = bench.build({tuple(m["key"]): other, tuple(row["key"]): row["value"] + row["step"]})[0]
    except Slow:
        raise
    except No:
        raise no from None
    except Exception:
        return  # The part does not take both, so nobody gets there.
    found = {end: move for end, _, move in _repeated(there, there.everything(bare), both, 1) or []}
    move = found.get(stay[count], next(iter(found.values())) if len(found) == 1 else None)
    said = np.array(row["by"][stay[count]]) * row["step"]
    for c in made["cross"]:
        if c["row"] == count and c["other"][1] == m["said"]:
            said = said + np.array(c["by"][stay[count]]) * row["step"] * (other - m["value"])
    if move is None or np.linalg.norm(move - said) > 0.1:
        raise no


class _Fail:
    severity = checks.FAIL

    def __init__(self, rule):
        self.rule = rule


def _rules(before, after):
    was = collections.Counter(f.rule for f in before if f.severity == checks.FAIL)
    return list((collections.Counter(f.rule for f in after if f.severity == checks.FAIL) - was).elements())


def _edited(bench, source, sizes, param, values=None):
    try:
        return bench.build(sizes, source, values)
    except (hand.Lost, No):
        raise
    except Exception as exc:
        raise No("The part did not build with this change.") from exc


def _bodies(shape):
    from . import color

    found = color.placed_bodies(shape)
    return sorted(str(c) for c, _ in found) if found else []


def _where(spot):
    """Which side of the part it is on, in words."""
    from .labels import facing as way

    words = {"up": "the top", "down": "the underside", "+X": "the right side", "-X": "the left side", "+Y": "the back", "-Y": "the front", "sloped": "a sloped side"}
    if spot.kind == "hole":
        return words[way(spot.facing)]
    # Round a hole or a post only the flat side says where it is: the other one faces every way.
    flat = [n for n, face in zip(spot.facing, spot.faces) if face.geom_type.name == "PLANE"]
    return " and ".join(dict.fromkeys(words[way(n)] for n in (flat or spot.facing[:1])))


def run(scratch_root, step, seconds, unwanted=None, **asked):
    """The worker's door: what was worked out, or `refused` with the sentence to show."""
    global UNWANTED
    UNWANTED = unwanted
    try:
        return plan(scratch_root, seconds=seconds, **asked) if step == "plan" else write(scratch_root, seconds=seconds, **asked)
    except (No, hand.Lost) as exc:
        return {"refused": str(exc), **({"size": True} if isinstance(exc, Size) else {})}
