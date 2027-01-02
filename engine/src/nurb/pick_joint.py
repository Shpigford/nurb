"""Ways the pieces of a new system could hold each other, as pictures to choose from. The agent invents them for what somebody wants.

First the agent only names them, so the page has something to say while it draws. Then it sends one after another: the shared
file with SYSTEM, and a few small pieces the way they stand when they are together. nurb builds those, holds each piece against
the fit and against the others, and shows a way only once all of it goes together. The picture is of those very pieces, a little
apart, on the way that they go in.

Nothing is saved until somebody picks. Then the shared file is, as it was checked, and the agent goes on from there. The choices
are kept as the chat's own line about them, so they are still there after a restart."""

import ast
import base64
import functools
import json
import math
import pathlib
import re
import time

from . import around, db, engine_run, guide, materialize, system_on, systems
from .platform_support import portable_component

TOOL = "offer_joints"
MOST = 3
MOST_PIECES = 8
SECONDS = 60
FILE = "system"
WIDE, TALL = 420, 328
TONES = ("#d5dde7", "#4c9b8f", "#e8b64a")  # what is there, what is added, and what holds the two
FROM_THE_SIDE = (-1.0, -0.6, 0.35)  # what goes into a thing on a wall is behind the rest from anywhere else, and the hooks of the guide are flush with this side
APART = 0.05  # mm between two places that are meant to be one
TAKES = 70  # seconds until three are there: 21 to 96 with real agents, when one of them was tried already 21 to 57


class Refused(ValueError):
    """Why these can't be shown, in words the agent can act on."""


@functools.cache
def tried():
    """{name: (source, pieces)} of the ways that the guide has whole, which nurb's tests build."""
    out = {}
    for page in ("ways-to-hold", "around-something"):
        for part in re.split(r"\n###+ ", (guide.TOPICS / f"{page}.md").read_text(encoding="utf-8"))[1:]:
            code = [block.split("```")[0] for block in part.split("```python\n")[1:]]
            if name := re.search(r"\(`(\w+)`\)", part.split("\n")[0]):
                out[name[1]] = code[0], code[1]
    return out


def _from_base(source):
    """What a way takes from the drawing of a thing somebody has."""
    return [alias.name for node in ast.parse(source).body if isinstance(node, ast.ImportFrom) and node.module == around.FILE for alias in node.names]


def _sized(source, sizes):
    """One of those at other sizes: the numbers at the top of its file."""
    for name, value in sizes.items():
        source, found = re.subn(rf"(?m)^{re.escape(name)} = [0-9.]+", f"{name} = {float(value)!r}", source)
        if not found:
            raise Refused(f"That way has no size called {name}. It has {', '.join(re.findall(r'(?m)^([A-Z]+) = [0-9.]+', source))}.")
    return source


def complete(source, first=()):
    """The same with the imports it forgot, for the words that nurb and its kernel have. An agent that has to be told costs the
    person a try, and there is only one thing it can have meant."""
    try:
        tree = ast.parse(source)
    except SyntaxError:
        return source
    has = {(alias.asname or alias.name) for node in ast.walk(tree) if isinstance(node, (ast.Import, ast.ImportFrom)) for alias in node.names}
    froms = {node.module for node in tree.body if isinstance(node, ast.ImportFrom) and any(alias.name == "*" for alias in node.names)}
    made = {node.name for node in ast.walk(tree) if isinstance(node, (ast.FunctionDef, ast.ClassDef))} | {node.id for node in ast.walk(tree) if isinstance(node, ast.Name) and isinstance(node.ctx, ast.Store)}
    used = {node.id for node in ast.walk(tree) if isinstance(node, ast.Name) and isinstance(node.ctx, ast.Load)} - has - made
    lines = [line for line in first if line.split()[1] not in froms]
    if not {"build123d", "nurb"} & froms:
        lines.append("from build123d import *")
    if words := sorted(used & set(systems.__all__)) if "nurb.systems" not in froms else ():
        lines.append(f"from nurb.systems import {', '.join(words)}")
    if "measured" in used and "nurb" not in froms:
        lines.append("from nurb import measured")
    if not lines:
        return source
    # After the words the file begins with, which have to stay first.
    at = tree.body[0].end_lineno if ast.get_docstring(tree) else 0
    rows = source.splitlines(keepends=True)
    return "".join([*rows[:at], *(f"{line}\n" for line in lines), *rows[at:]])


# ---------------------------------------------------------------- in the build worker


def drawn(scratch_root):
    """The pieces of one way, checked: {"pieces": [(points, faces, tone)], "goes": …} or {"wrong": [why]}."""
    from . import builder, goes_on

    root = pathlib.Path(scratch_root).resolve()
    with builder.recording(root / "parts" / "none.py"):
        try:
            _, sources, numbers = systems._here(root)
            system = systems.read({name: text for name, text in sources.items() if name != "pieces"}, numbers)
            if system is None:
                return {"wrong": ["source has no SYSTEM, a plain dictionary at the top of the file"]}
            for fit in system["fits"].values():
                if fit["stays"] == "snap" and (fit["room"] or {}).get("of") != "catch":
                    return {"wrong": [f"{fit['name']} stays with a snap, so its test print has to try how far it catches: \"room\": {{\"start\": 0.5, \"by\": 0.1, \"of\": \"catch\"}}, with room(\"{fit['name']}\") as the catch in the function that draws it, and the gap round it a plain number"]}
                goes_on.pair(fit, root, sources, numbers)
            make = getattr(goes_on._module(root, "pieces"), "pieces", None)
            if not callable(make):
                return {"wrong": ["pieces has no function pieces() that returns the pieces as a list"]}
            token = systems.FITS.set([])
            try:
                made = make()
                noted = systems.FITS.get()
            finally:
                systems.FITS.reset(token)
            return _checked(system, made, noted)
        except systems.Unreadable as why:
            return {"wrong": [str(why)]}
        except Exception as exc:  # the agent's own code, which can fail in any way
            return {"wrong": [f"it didn't build: {type(exc).__name__}: {exc}"]}


def _checked(system, made, noted):
    import manifold3d
    import numpy as np

    from . import checks, goes_on

    if not isinstance(made, (list, tuple)) or not 2 <= len(made) <= MOST_PIECES:
        return {"wrong": [f"pieces() returns a list of 2 to {MOST_PIECES} pieces, each where it is when they are together"]}
    pieces, wrong = [], []
    for n, shape in enumerate(made, 1):
        records = _records(shape, noted)
        if not records:
            return {"wrong": [f"piece {n} doesn't say where it uses a fit. Call fit_at last, on the finished piece, and move the piece only after that"]}
        try:
            solid = goes_on._solid(*goes_on._triangles(shape, 0.1))
        except Exception:
            solid = None
        if solid is None or solid.status() != manifold3d.Error.NoError or solid.is_empty():
            return {"wrong": [f"piece {n} is no closed solid"]}
        if len(solid.decompose()) > 1:
            wrong.append(f"piece {n} is in {len(solid.decompose())} parts that don't touch")
        found, _ = goes_on.check(shape, records)
        sideways = any(way[1] in "xy" for side in goes_on.sides(records) for way, _ in side.fit["goes_in"][-1:]) and system["whole"] != "wall"
        wrong += [
            f"piece {n}: {one.message}" + (" It goes in from the side, so nothing over it holds it down: make the tab thinner than the piece and lift it off the bottom, and leave the hole closed above and below, like side_click in the guide." if sideways and "along +z" in one.message else "")
            for one in found if one.severity == checks.FAIL or one.rule == "fit_loose"
        ]
        pieces.append((solid, goes_on.sides(records)))
    if wrong:
        return {"wrong": wrong}
    for n, (one, _) in enumerate(pieces):
        for m in range(n + 1, len(pieces)):
            both = one ^ pieces[m][0]
            if goes_on._most(both) > goes_on.TOUCH:
                wrong.append(f"pieces {n + 1} and {m + 1} are in each other by {both.volume():.1f} mm³ at {goes_on._at(goes_on._middle(both))} when they are together")
    held = [sides for _, sides in pieces]
    joined = _joined(held)
    if joined is None:
        wrong.insert(0, _not_together(held))
    if wrong:
        return {"wrong": wrong}
    moved = _apart([solid for solid, _ in pieces], joined)
    turn = _upright(system["whole"], pieces[0][1][0].turn)
    tones = _tones([solid for solid, _ in pieces], joined)
    first = next(iter(system["fits"].values()))
    out = []
    for (solid, _), move, tone in zip(pieces, moved, tones):
        points, faces = goes_on._plain(solid.translate(tuple(float(v) for v in move)))
        out.append(((points @ turn.T).astype(np.float32), faces, tone))
    return {
        "pieces": out, **({"view": FROM_THE_SIDE} if system["whole"] == "wall" and (system["base"] or {}).get("how") == "bought" else {}),
        "goes": {"in": [way for way, _ in first["goes_in"]], "stays": first["stays"], "fits": sorted(system["fits"]), "marks": sorted({side.pair["mark"] for _, sides in pieces for side in sides})},
    }


def _records(shape, noted):
    """Where this piece uses a fit, in the frame it stands in now. A piece that was only moved since `fit_at` is still known by its shape."""
    from .meshpart import Mesh

    if isinstance(shape, Mesh):
        return systems.placed(shape)
    mine = [spec for spec in noted if spec["of"] is not None and getattr(shape, "wrapped", None) is not None and spec["of"].TShape() == shape.wrapped.TShape()]
    return [{**spec, "at": shape.location * spec["at"]} for spec in systems.settled(shape, mine)]


def _joined(held):
    """[(piece that gives, piece that takes, the giving side)] for every two that meet, or None when they aren't all one thing."""
    import numpy as np

    out = []
    for n, mine in enumerate(held):
        for m, theirs in enumerate(held):
            pair = next((
                one for one in mine if one.side == "gives" for other in theirs
                if n != m and other.side == "takes" and other.fit["name"] == one.fit["name"] and _alike(one, other)
                and any(np.abs(a[:, 3] - b[:, 3]).max() < APART or _along(one, a, b) for a in one.places for b in other.places)
            ), None)
            if pair is not None:
                out.append((n, m, pair))
    reached = {0}
    while more := {b for a, b, _ in out if a in reached} | {a for a, b, _ in out if b in reached}:
        if more <= reached:
            break
        reached |= more
    return out if len(reached) == len(held) else None


def _not_together(held):
    """The piece that is off by the least, and the move that puts it right."""
    import numpy as np

    from . import goes_on

    near = min((
        (float(np.linalg.norm(a[:, 3] - b[:, 3])), n, m, one, a[:, 3] - b[:, 3], _alike(one, other))
        for n, mine in enumerate(held) for m, theirs in enumerate(held) if n != m
        for one in mine if one.side == "gives" for other in theirs if other.side == "takes" and other.fit["name"] == one.fit["name"]
        for a in one.places for b in other.places if not (_alike(one, other) and np.abs(a[:, 3] - b[:, 3]).max() < APART)
    ), key=lambda one: (not one[5], one[0]), default=None)
    if near is None:
        return "the pieces aren't together: none of them takes a fit that another one gives. Each fit in SYSTEM needs a piece on both sides, one with fit_at(…, \"gives\", …) and one with \"takes\""
    far, n, m, one, move, alike = near
    name = one.fit["name"]
    if not alike:
        return f"piece {n + 1} gives {name} and piece {m + 1} takes it, turned another way. Turn the place in fit_at by its fit's axes, like Location((x, y, z), (0, 0, 180)), or say with \"turns\" how many ways round it goes in"
    if far < APART:
        return "the pieces aren't all together: some of them hold each other, and no fit joins those to the rest"
    if m == 0:
        n, m, move = m, n, -move
    where = " and ".join(f"{goes_on._mm(abs(v))} mm along {'+' if v > 0 else '-'}{axis}" for v, axis in zip(move, "xyz") if abs(v) > APART / 2)
    return f"the pieces aren't together: the places of {name} on piece {n + 1} and piece {m + 1} are {goes_on._mm(far)} mm apart, and have to be one place. Move piece {m + 1} by {where}, or its fit_at"


def _alike(one, other):
    from . import goes_on

    return goes_on._alike(one, other)


def _along(one, a, b):
    """Whether two places are the same on a rail, which has no steps along itself."""
    import numpy as np

    free = [np.array((*step["way"], 0.0)) for step in one.fit["steps"] if step and step["long"] == 0]
    away = one.turn.T @ (b[:, 3] - a[:, 3])
    for way in free:
        away = away - way * (away @ way)
    return bool(free) and np.abs(away).max() < APART


def _apart(solids, joined):
    """How far each piece is moved for the picture: back the way it came until it is clear, and a little more. What a loose key
    holds together stays side by side, and only the key is lifted out."""
    import numpy as np

    from . import goes_on

    out, own = {0: np.zeros(3)}, {0: np.zeros(3)}
    while link := next((one for one in joined if (one[0] in out) != (one[1] in out)), None):
        gives, takes, side = link
        here, new = (gives, takes) if gives in out else (takes, gives)
        added = takes if side.fit["comes"] == "takes" else gives
        if new != added and here != 0 and _free(solids[here], solids[new], own[here]):
            own[new] = np.zeros(3)
            out[new] = out[here] - own[here]
            continue
        if new != added and here != 0:
            # A magnet or a pin lies between them, so they part to both sides of it.
            before, axis = out[here] - own[here], side.turn @ np.array(goes_on.WAYS[side.fit["goes_in"][-1][0]])
            (low, high), middle = goes_on._bounds(solids[here]), lambda one: sum(goes_on._bounds(one)) / 2  # noqa: E731
            axis = axis if (middle(solids[new]) - middle(solids[0])) @ axis > 0 else -axis
            gap = axis * (abs((high - low) @ axis) + 0.15 * float(np.linalg.norm(np.subtract(*goes_on._bounds(solids[new])))))
            own[new], out[here], out[new] = gap, before + gap, before + 2 * gap
            continue
        near = [solids[here]]
        own[new] = _back(solids[new], near, side, 1 if new == added else -1)
        out[new] = out[here] + own[new]
    return [out[n] for n in range(len(solids))]


def _free(solid, other, move):
    """Whether what holds two pieces comes out of both on one way, like a key lifted from above, or has the second one in its way."""
    return all((solid.translate(tuple(float(v) for v in move * share)) ^ other).volume() < 0.5 for share in (0.15, 0.3, 0.5, 0.75, 1.0))


def _back(solid, near, side, sign):
    """The way out for one piece, as the fit says it goes in, the other way round."""
    import numpy as np

    from . import goes_on

    back = np.zeros(3)
    for number, (way, long) in enumerate(reversed(side.fit["goes_in"])):
        way = -sign * (side.turn @ np.array(goes_on.WAYS[way]))
        if number == len(side.fit["goes_in"]) - 1:
            corners = lambda one: np.asarray(one.to_mesh64().vert_properties)[:, :3]  # noqa: E731
            mine, theirs = (corners(solid) + back) @ way, np.concatenate([corners(one) @ way for one in near])
            long = max(long or 0.0, theirs.max() - mine.min())
            # Seen from above, a piece right over another one hides where it goes.
            long += (0.3 if abs(way @ side.turn[:, 2]) > 0.7 else 0.12) * float(np.linalg.norm(np.ptp(corners(solid), axis=0)))
        back = back + way * long
    return back


def _upright(whole, turn):
    """The rotation that stands the pieces as they are used: the fit's z up on a desk, and toward the person on a wall."""
    import numpy as np

    used = np.eye(3) if whole != "wall" else np.array([[1.0, 0, 0], [0, 0, -1.0], [0, 1.0, 0]])
    return used @ turn.T


def _tones(solids, joined):
    """Gray for the first, which is what is there already or what somebody owns, teal for what comes to it, and yellow for the
    small thing that holds two of them."""
    meets = [sum(n in one[:2] for one in joined) for n in range(len(solids))]
    small = {n for n in range(1, len(solids)) if len(solids) > 2 and meets[n] > 1 and solids[n].volume() < 0.35 * max(solid.volume() for solid in solids)}
    return [TONES[0] if n == 0 else TONES[2] if n in small else TONES[1] for n in range(len(solids))]


# ---------------------------------------------------------------- in the serve


def picture(pieces, dark, view=None):
    """The pieces as a PNG on nothing, at twice the size it is shown at."""
    import numpy as np
    import trimesh

    from . import raster

    meshes = [(f"color-{tone[1:]}-{n}", trimesh.Trimesh(np.asarray(points), np.asarray(faces), process=False)) for n, (points, faces, tone) in enumerate(pieces)]
    return raster.encode_png(raster.frame(raster.Shot(meshes), view or raster.VIEW, WIDE * 2, TALL * 2, shadow=None, page=raster.PAGE[dark], sharp=2))


def _row(conn, project_id):
    return conn.execute(
        "SELECT * FROM messages WHERE project_id = ? AND json_extract(payload, '$.tool') = ? AND json_extract(payload, '$.ways') IS NOT NULL ORDER BY sequence_number DESC LIMIT 1",
        (project_id, TOOL),
    ).fetchone()


def _keep(conn, row, payload):
    with db.transaction(conn):
        conn.execute("UPDATE messages SET payload = ? WHERE id = ?", (json.dumps(payload), row["id"]))
    db.changed("sketch", payload["for_part"], row["project_id"])


def offer(conn, project_id, part, question, ways, start):
    """Take the names, or one way that is ready, and answer the agent. `start` writes the first line in the chat."""
    if not systems.OPEN:
        raise Refused("nurb doesn't do systems yet.")
    names = [" ".join(one["name"].split()) for one in ways]
    if len({name.casefold() for name in names}) != len(names):
        raise Refused("Give each way a name of its own.")
    row = _row(conn, project_id)
    held = json.loads(row["payload"]) if row else None
    if held and not held.get("picked") and held["for_part"] != part["id"]:
        held = None
    drawing = [one for one in ways if "source" in one]
    ready = [one for one in ways if "tried" in one]
    if len(ready) > 1:
        raise Refused("Only one of them may be a way that nurb has tried already. Invent the others for what this person wants.")
    if ready and (drawing or len(ways) == 1):
        raise Refused("Send tried with the first call, the one with all the names.")
    if ready:
        source, pieces = tried()[ready[0]["tried"]]
        there = around.names(conn, project_id) or set()
        if missing := [name for name in _from_base(source) if name not in there]:
            raise Refused(f"{ready[0]['tried']} is for another thing: it needs {', '.join(missing)} in what show_base drew. Take one that fits, or draw all of them yourself.")
        source = _sized(source, around.fitting(conn, project_id, ready[0]["tried"]) | (ready[0].get("sizes") or {}))
        if "slot_spacing_up" not in around.sizes(conn, project_id):
            source = source.replace('"slot_spacing_up"', '"slot_spacing"')
    if not drawing:
        kept = {one["name"].casefold(): one for one in (held or {}).get("ways", ()) if one.get("pictures") and not held.get("picked")}
        payload = {"question": " ".join(question.split()), "for_part": part["id"], "began": time.time(),
                   "ways": [{**kept.get(name.casefold(), {}), "name": name, "says": " ".join(one["says"].split())} for name, one in zip(names, ways)]}
        if held and not held.get("picked"):
            _keep(conn, row, {**held, **payload, "began": held["began"]})
        else:
            start(payload)
            db.changed("sketch", part["id"], project_id)
        again = held and not held.get("picked")
        said = {"shown": names}
        if ready:
            put = _put(conn, project_id, ready[0]["name"], ready[0]["says"], source, pieces)
            said["drawn"] = ready[0]["name"] if put["shown"] else put
        left_ = [name for name in names if name != said.get("drawn") and name.casefold() not in kept]
        pages = ("own-system", "around-something" if around.names(conn, project_id) else "ways-to-hold", "systems")
        return {**said, **({} if again else {"guide": f"{guide.page(*pages)}\n\n{guide.BUILD123D_SHEET}"}),
                "next": "The person sees the names and waits for the pictures. " + ("" if again else "`guide` has all you need, so read no other page now. ") + f"Draw {' and '.join(left_)}, one call for each, the simplest at once: its name, its sentence, source and pieces."}
    if len(drawing) != 1 or len(ways) != 1:
        raise Refused("Send one way with its source in each call, so its picture is there as soon as it is ready.")
    if not held:
        raise Refused("First send the names and sentences of all the ways, without source, so the person sees what is coming.")
    if held.get("picked"):
        raise Refused(f"The person has picked {held['picked']} already. Draw no more, and end your turn: their message is on its way to you.")
    one, name = drawing[0], names[0]
    at = next((n for n, way in enumerate(held["ways"]) if way["name"].casefold() == name.casefold()), None)
    undrawn = [n for n, way in enumerate(held["ways"]) if not way.get("pictures")]
    if at is None and len(undrawn) == 1:  # it thought of a better one for the last place
        at = undrawn[0]
        held["ways"][at] = {"name": name, "says": " ".join(one["says"].split())}
        _keep(conn, row, held)
    if at is None:
        raise Refused(f"There is no way called {name} on the screen. They are {', '.join(way['name'] for way in held['ways'])}. To put another in the place of one, send all the names and sentences again without source.")
    return _put(conn, project_id, name, one["says"], complete(one["source"]), one["pieces"])


def _put(conn, project_id, name, says, source, pieces):
    """Build one way and show it, or say what is wrong with it."""
    answer = _build(conn, project_id, source, pieces)
    row = _row(conn, project_id)  # the store was let go meanwhile
    held = json.loads(row["payload"]) if row else {}
    at = next((n for n, way in enumerate(held.get("ways", ())) if way["name"].casefold() == name.casefold()), None)
    if answer.get("wrong"):
        return {"shown": False, "wrong": _told(answer["wrong"]), "next": "Nothing of it is on the screen but its name. Fix what is wrong and send this way again."}
    if held.get("picked"):
        raise Refused(f"The person has picked {held['picked']} already. Draw no more, and end your turn: their message is on its way to you.")
    if at is None:
        raise Refused(f"{name} isn't on the screen any more.")
    goes = answer["goes"]
    for way in held["ways"]:
        if way["name"].casefold() != name.casefold() and set((way.get("goes") or {}).get("marks", ())) == set(goes["marks"]):
            return {"shown": False, "wrong": [f"it holds with the very same shapes as {way['name']}"], "next": "Think of another way for the pieces to hold each other, and send the names again if it needs another one."}
    held["ways"][at] = {
        "name": held["ways"][at]["name"], "says": " ".join(says.split()), "source": source, "pieces": pieces, "goes": goes,
        "pictures": {theme: base64.b64encode(picture(answer["pieces"], dark, answer.get("view"))).decode("ascii") for theme, dark in (("light", False), ("dark", True))},
        "at": time.time(),
    }
    _keep(conn, row, held)
    left = [way["name"] for way in held["ways"] if not way.get("pictures")]
    same = [way["name"] for way in held["ways"] if way.get("goes") and way["name"].casefold() != name.casefold() and (way["goes"]["in"], way["goes"]["stays"]) == (goes["in"], goes["stays"])]
    return {
        "shown": True,
        **({"note": f"It goes in and stays the same way as {' and '.join(same)}. That is fine when it is good at something else, and say what in its sentence."} if same else {}),
        "next": f"Now draw {left[0]}." if left else "All of them are on the person's screen with a button each. Ask which one they like in one short sentence, don't list them, and end your turn.",
    }


def _told(wrong):
    """What is wrong, once: two pieces that are alike have the same mistake."""
    out = {}
    for why in wrong:
        piece, _, what = why.partition(": ") if re.match(r"piece \d+: ", why) else ("", "", why)
        out.setdefault(re.sub(r"\(-?[\d., -]+\)", "", what), why)
    return list(out.values())[:5]


def _build(conn, project_id, source, pieces):
    """One way built in a copy of the project, by the build worker, because it runs the agent's code."""
    if engine_run.needs_approval(conn, project_id):
        raise engine_run.ask_first()
    with materialize.trial_folder(project_id) as folder:
        root = materialize.materialize(conn, project_id, into=folder)
        for name in systems.files_with({path.stem: path.read_text(encoding="utf-8") for path in root.glob("*.py")}):
            if not name.startswith("base_"):
                (root / f"{name}.py").unlink()
        (root / f"{FILE}.py").write_text(system_on.based(conn, project_id, source), encoding="utf-8", newline="\n")
        (root / "pieces.py").write_text(complete(pieces, [f"from {FILE} import *"]), encoding="utf-8", newline="\n")
        with engine_run._worker_for({"op": "joint", "scratch_root": str(root)}) as run:
            answer = run(SECONDS)
    if "pieces" in answer or answer.get("wrong"):
        return answer
    return {"wrong": ["it took too long to build. Draw smaller pieces with less on them"] if answer.get("timed_out") else [answer.get("error") or "nurb couldn't build it"]}


def pick(conn, project_id, name, save):
    """Somebody picked this one. `save` keeps its shared file. Says again what was picked when it is the same press twice."""
    row = _row(conn, project_id)
    held = json.loads(row["payload"]) if row else {}
    way = next((one for one in held.get("ways", ()) if one["name"].casefold() == " ".join(name.split()).casefold() and one.get("pictures")), None)
    if way is None:
        there = [one["name"] for one in held.get("ways", ()) if one.get("pictures")]
        raise Refused(f"There is no way called {name} to pick. " + (f"There is {', '.join(there)}." if there else "None is drawn yet."))
    if held.get("picked") != way["name"]:
        save(system_on.based(conn, project_id, way["source"]))
        _keep(conn, row, {**held, "picked": way["name"]})
    return way


def told(conn, project_id):
    """(the ways on the screen, the one that was picked or None), for an agent that wasn't there when they were offered."""
    row = _row(conn, project_id) if systems.OPEN else None
    held = json.loads(row["payload"]) if row else {}
    return [one["name"] for one in held.get("ways", ()) if one.get("pictures")], held.get("picked")


def last_picked(conn, project_id):
    """The address of the picture of what they picked, or None."""
    row = _row(conn, project_id)
    held = json.loads(row["payload"]) if row else {}
    return next((f"/api/joints/{row['id']}/{n}.png?at={math.floor(one['at'])}" for n, one in enumerate(held.get("ways", ())) if one["name"] == held.get("picked")), None)


def left(ways, began, now):
    """About how many seconds until the last picture is there, by what was measured for each that isn't yet."""
    undrawn = sum(not one.get("pictures") for one in ways)
    since = max([began, *(one["at"] for one in ways if one.get("pictures"))])
    return max(15, round(TAKES * undrawn / MOST - (now - since))) if undrawn else 0


def of(conn, part):
    """The choice as the page shows it in place of a design, or None once one is picked or something is built after it."""
    if not systems.OPEN:
        return None
    row = _row(conn, part["project_id"])
    held = json.loads(row["payload"]) if row else None
    if not held or held["for_part"] != part["id"]:
        return None
    if held.get("picked"):
        return {"id": row["id"], "question": held["question"], "left_s": 0, "ways": [], "picked": last_picked(conn, part["project_id"])} if part["current_revision_id"] is None else None
    return {
        "id": row["id"], "question": held["question"], "left_s": left(held["ways"], held["began"], time.time()),
        "ways": [{
            "name": one["name"], "says": one["says"],
            **({"picture": f"/api/joints/{row['id']}/{n}.png?at={math.floor(one['at'])}"} if one.get("pictures") else {}),
        } for n, one in enumerate(held["ways"])],
    }


def shown(conn, message_id, n, dark):
    """The PNG of one of them, or None."""
    row = conn.execute("SELECT payload FROM messages WHERE id = ?", (message_id,)).fetchone()
    ways = (json.loads(row["payload"] or "{}").get("ways") or []) if row else []
    pictures = ways[n].get("pictures") if n < len(ways) else None
    return base64.b64decode(pictures["dark" if dark else "light"]) if pictures else None
