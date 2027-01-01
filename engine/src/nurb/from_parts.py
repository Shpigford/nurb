"""A system out of parts that exist: nurb's one offer, and the move.

The offer (`offer_system`) comes from the agent and is let through by nurb: only once in a project, only while it is no system, and
only when the place both parts are said to share really is the same shape in both, measured on their builds. Two parts that an
assembly puts together are one thing, and never offered.

The move (`make_system`) writes the fit down once and takes every part over to it. Each part is built as it is and as it would be,
and the two shapes are held against each other. Parts that stay the same are saved together, as one change with one Undo. One that
would come out different is left alone and named with the reason, unless the person said yes to a new shape. Ids, chats, prints and
public pages belong to the part, so they stay."""

import ast
import base64
import json
import pathlib
import re
import time

import mcp_types as types

from . import consent, db, engine_run, extract, family, materialize, part_names, requirements, shared, systems, trials, variants

KIND = "system_made"
YES, NO = "Yes, make them fit.", "No, leave them."
MARK, ONE, OTHER = "#2f62b8", "#4c9b8f", "#e8b64a"
NEAR = 0.6  # mm two places may differ in size and still be meant as the same
SAME = 0.04  # mm: under this two shapes only differ in how their curves were cut into triangles
MOST = 0.6  # of a part that a place it shares may be: beyond it the two are one thing twice
WIDE, TALL = 860, 520
WAYS_ROUND = [(*lying, turn) for lying in ((0, 0), (90, 0), (180, 0), (270, 0), (0, 90), (0, 270)) for turn in (0, 90, 180, 270)]  # all 24, degrees round x, y and then z
FILE = "system"

RULE = (
    "Offer it only when the second part is meant to hang on, stand in, stack with or lock to things the same way as the first, and a third or fourth could join them: say to yourself which. "
    "Boxes, bins or trays with the same foot, each for something else, are the plainest case, because they could stack: a box for screws and a lower one for paper clips. "
    "Never for a thing and its lid, cover, handle or stand, for the pieces of one thing, for a spare or for the same thing for the same use in another size, or because a width, a wall or a screw hole is equal. When in doubt, don't."
)


class Refused(ValueError):
    pass


def _tool(name, title, description, required, properties):
    return types.Tool.model_validate({
        "name": name, "title": title, "description": description,
        "inputSchema": {"type": "object", "additionalProperties": False, "required": ["project_id", *required],
                        "properties": {"project_id": {"type": "string", "description": "From list_projects or create_project."}, **properties}},
        "annotations": {"readOnlyHint": False, "destructiveHint": False, "idempotentHint": False, "openWorldHint": False},
    })


_POINT = {"type": "array", "items": {"type": "number"}, "minItems": 3, "maxItems": 3}
_EDIT = {"type": "object", "additionalProperties": False, "required": ["old_string", "new_string"], "properties": {"old_string": {"type": "string"}, "new_string": {"type": "string"}}}

TOOLS = [
    _tool(
        "offer_system", "Offer to make parts a system",
        "Ask the person once whether two parts of a project should become a system, so that everything they add later fits too. Call it in the same turn, right after the second part is built. " + RULE
        + " nurb shows both parts with the place marked and two buttons, and refuses when the place isn't the same in both or it asked before: then say nothing of it.",
        ["shared", "next_one", "places"],
        {
            "shared": {"type": "string", "minLength": 3, "maxLength": 80, "description": "What is the same in both, as the person would say it: The same foot, 62 × 62 mm."},
            "next_one": {"type": "string", "minLength": 3, "maxLength": 80, "description": "A third thing that could join these two the same way, and how: a taller box for pens, stacks on both."},
            "places": {"type": "array", "minItems": 2, "maxItems": 4, "description": "The place on each part, as a box in the part's own axes in mm, just large enough to hold it.",
                       "items": {"type": "object", "additionalProperties": False, "required": ["part", "low", "high"], "properties": {"part": {"type": "string"}, "low": _POINT, "high": _POINT}}},
        },
    ),
    _tool(
        "make_system", "Make a system out of parts",
        "Make parts that exist a system: the fit is written once in a shared file, and each part takes it from there. Call it after the person said yes, or asked for it. Without `parts` it answers what the parts have in common, "
        "with the numbers that differ, and changes nothing. With them, every part is built before and after and must keep its shape to a hundredth: nothing is saved unless all do. Read read_guide(topic=\"from-parts\") first.",
        [],
        {
            "file": {"type": "string", "description": "The shared file that gets SYSTEM, system when left out."},
            "source": {"type": "string", "description": "That file as a whole."},
            "edits": {"type": "array", "items": _EDIT, "description": "Or changes to the one that is there, in order."},
            "parts": {"type": "array", "minItems": 1, "items": {"type": "object", "additionalProperties": False, "required": ["name"], "properties": {
                "name": {"type": "string"}, "source": {"type": "string", "description": "The part as a whole."}, "edits": {"type": "array", "items": _EDIT, "description": "Or changes to it, in order."}}},
                "description": "Each part that comes along, taking the shape from the shared file and saying with fit_at where. One that only gets a TITLE may come along too. A name that isn't there yet, with its source, is a new part of the same change: the bracket they hang on, or the test print."},
            "leave_different": {"type": "boolean", "description": "true saves the parts that keep their shape and leaves the others as they are. nurb tells the person which and why. Only after a look at why they differ."},
            "new_shape": {"type": "array", "items": {"type": "string"}, "description": "Names of parts that may change their shape, because the person said yes to exactly that: a foot so that they stack, a hook moved by 0.2 mm."},
        },
    ),
]


# ---------------------------------------------------------------- the offer


def _asked(conn, project_id):
    return conn.execute(
        "SELECT * FROM messages WHERE project_id = ? AND json_extract(payload, '$.tool') = 'offer_system' AND json_extract(payload, '$.pictures') IS NOT NULL ORDER BY sequence_number DESC LIMIT 1", (project_id,)
    ).fetchone()


def _waiting(conn, project_id):
    """The offer while nobody has answered it. Whatever they write in place of a press ends it too."""
    row = _asked(conn, project_id) if systems.OPEN else None
    if row is None or conn.execute("SELECT 1 FROM messages WHERE project_id = ? AND role = 'user' AND sequence_number > ?", (project_id, row["sequence_number"])).fetchone():
        return None
    return row


def answers(conn, part):
    """The two buttons under the agent's question, or None."""
    if _waiting(conn, part["project_id"]) is None:
        return None
    return [{"id": "make_system", "label": YES.rstrip("."), "say": YES}, {"id": "leave_parts", "label": NO.rstrip("."), "say": NO}]


def of(conn, part):
    """What the page shows on the stage while the question is open, or None."""
    row = _waiting(conn, part["project_id"])
    said = json.loads(row["payload"]) if row else {}
    return {"picture": f"/api/system-offer/{row['id']}.png", "shared": said["shared"]} if part["id"] in said.get("for", ()) else None


def shown(conn, message_id, dark):
    row = conn.execute("SELECT payload FROM messages WHERE id = ?", (message_id,)).fetchone()
    pictures = json.loads(row["payload"] or "{}").get("pictures") if row else None
    return base64.b64decode(pictures["dark" if dark else "light"]) if pictures else None


def _parts(conn, project_id):
    return {row["name"]: row for row in db.parts_of(conn, project_id) if row["kind"] == "part" and not row["archived"]}


def _files(conn, project_id):
    return {row["name"]: row for row in db.parts_of(conn, project_id) if row["kind"] == "module"}


def is_one(conn, project_id):
    return bool(systems.files_with({name: row["source"] or "" for name, row in _files(conn, project_id).items()}))


def may(conn, project_id):
    """Whether nurb may still offer it here."""
    return systems.OPEN and _asked(conn, project_id) is None and not is_one(conn, project_id)


def offer(conn, project_id, shared_, places, record):
    """Show the offer, or Refused with why it isn't one. `record` keeps the line in the chat."""
    from . import raster

    quiet = " Don't mention it to the person."
    if _asked(conn, project_id) is not None:
        raise Refused("nurb asked that here already, and asks only once in a project." + quiet)
    if is_one(conn, project_id):
        raise Refused("This project is a system already. Build the part on its shared file." + quiet)
    parts, names = _parts(conn, project_id), [one["part"] for one in places]
    if strange := [name for name in names if name not in parts]:
        raise Refused(f"There is no part called {strange[0]} here.")
    if len(set(names)) < 2:
        raise Refused("Name the place on two different parts.")
    for row in parts.values():
        if len(set(shared.placed(row["source"] or "")) & set(names)) > 1:
            raise Refused(f"{row['name']} puts these together, so they are pieces of one thing and no system." + quiet)
    glbs = {}
    for name in names:
        run = db.latest_run(conn, parts[name]["id"])
        if run is None or run["status"] != "ok" or not run["glb"] or run["revision_id"] != parts[name]["current_revision_id"]:
            raise Refused(f"{name} has to be built first.")
        glbs[name] = bytes(run["glb"])
    with engine_run.store_released():
        pieces = _marked([(one["part"], glbs[one["part"]], one["low"], one["high"]) for one in places], quiet)
        meshes = _meshes(pieces)
        side = _side(meshes)
        pictures = {theme: base64.b64encode(raster.encode_png(_frame(meshes, side, WIDE * 2, TALL * 2, theme == "dark"))).decode("ascii") for theme in ("light", "dark")}
    if _asked(conn, project_id) is not None:
        raise Refused("nurb asked that here already." + quiet)
    record({"shared": shared_, "for": [parts[name]["id"] for name in names], "pictures": pictures})


def _marked(places, quiet):
    """[(solid, tone)] of the picture, once the place is the same in all of them."""
    import manifold3d
    import numpy as np

    held = []
    for name, glb, low, high in places:
        solid, low, high = _solid(glb), np.array(low, float), np.array(high, float)
        if solid is None:
            raise Refused(f"{name} is no closed shape, so nurb can't tell whether the place is the same." + quiet)
        if (high - low < 0.5).any():
            raise Refused(f"The box on {name} is empty: high has to be larger than low on every axis.")
        there = solid ^ manifold3d.Manifold.cube(tuple(high - low)).translate(tuple(low))
        if there.volume() < 1:
            raise Refused(f"There is nothing of {name} in that box. Boxes are in the part's own axes, as it is modeled.")
        if there.volume() > MOST * solid.volume():
            raise Refused(f"That box holds most of {name}. Mark only the place where it holds on, stands or stacks. When the two are the same all over, they are one thing twice and no system.")
        held.append((name, solid, there))
    first = held[0]
    for name, _, there in held[1:]:
        if (why := _unlike(first[2], there)) is not None:
            raise Refused(f"The place isn't the same on {first[0]} and {name}: {why}. Check the boxes once. When they really differ, the parts share nothing yet." + quiet)
    out, right = [], 0.0
    for n, (_, solid, there) in enumerate(held):
        low, high = _bounds(solid)
        move = (right - low[0], -(low[1] + high[1]) / 2, -low[2])
        right += high[0] - low[0] + max(20.0, 0.6 * (high[0] - low[0]))
        out += [((solid - there).translate(move), (ONE, OTHER)[n % 2]), (there.translate(move), MARK)]
    return out


def _bounds(solid):
    import numpy as np

    box = solid.bounding_box()
    return np.array(box[:3]), np.array(box[3:])


def _unlike(one, other):
    """Why these two aren't the same shape, or None. Which way each part is modeled doesn't matter."""
    import numpy as np

    best = None
    size = np.subtract(*_bounds(one)[::-1])
    for way in WAYS_ROUND:
        there = other.rotate(way)
        low, high = _bounds(there)
        off = float(np.abs(high - low - size).max())
        if best is not None and off > NEAR and best[0] <= off:
            continue
        both = one ^ there.translate(tuple(_bounds(one)[0] + size / 2 - (low + high) / 2))
        alike = both.volume() / max(one.volume(), other.volume())
        if best is None or (off <= NEAR, alike) > (best[0] <= NEAR, best[1]):
            best = off, alike
    if best[0] > NEAR:
        return f"it is {best[0]:.1f} mm larger on one of them. When it is only longer there, like a wider lip for the same rail, mark a piece of the same length on both"
    return None if best[1] > 0.9 else "it has about that size on both, and another shape"


def _solid(glb):
    from . import goes_on, refit

    return refit._solid(glb, goes_on)


def _meshes(pieces):
    import trimesh

    from . import goes_on

    meshes = []
    for n, (solid, tone) in enumerate(pieces):
        if not solid.is_empty():
            points, faces = goes_on._plain(solid)
            meshes.append((f"color-{tone[1:]}-{n}", trimesh.Trimesh(points, faces, process=False)))
    return meshes


def _frame(meshes, side, wide, tall, dark=False, sharp=2):
    from . import raster

    return raster.frame(raster.Shot(meshes), side, wide, tall, shadow=None, page=raster.PAGE[dark], sharp=sharp)


def _side(meshes):
    """The side to look from: the usual one, unless the marked place is much better to see from another. From below only when nothing
    of it shows from above."""
    import numpy as np

    from . import raster

    x, y, z = raster.VIEW
    mark, best = np.array([int(MARK[n:n + 2], 16) for n in (1, 3, 5)], float), None
    seen = {}
    for up in (z, -z):
        for view in ((x, y, up), (-x, y, up), (-x, -y, up), (x, -y, up)):
            pixels = _frame(meshes, view, 430, 260, sharp=1).reshape(-1, 4)
            color = pixels[pixels[:, 3] > 200][:, :3].astype(float)
            # A face in shade is the same color, only darker.
            along = color @ mark / (np.linalg.norm(color, axis=1) * np.linalg.norm(mark) + 1e-9)
            seen[view] = int((along > 0.985).sum())
        best = max(seen, key=seen.get)
        if seen[best] > 150:
            break
    usual = (x, y, z)
    return usual if seen[usual] > 0.5 * seen[best] else best


# ---------------------------------------------------------------- what parts have in common


def _numbers(node, defaults):
    """The numbers of some statements in order, a size of the part by its default."""
    out = []
    for child in ast.walk(node):
        if isinstance(child, ast.Constant) and isinstance(child.value, (int, float)) and not isinstance(child.value, bool):
            out.append((None, child.value))
        elif isinstance(child, ast.Name) and isinstance(child.ctx, ast.Load) and child.id in defaults:
            out.append((child.id, defaults[child.id]))
    return out


def alike(sources, most=6):
    """What several parts say the same way, whatever their numbers: [{"parts", "source", "numbers"}], the longest first. `numbers`
    are only the ones that differ, by part."""
    seen, trees = {}, {}
    for name, source in sources.items():
        try:
            tree = ast.parse(source or "")
        except SyntaxError:
            continue
        trees[name] = source.splitlines()
        for node in [tree, *(one for one in ast.walk(tree) if isinstance(one, ast.FunctionDef))]:
            local, defaults = set(), {}
            if isinstance(node, ast.FunctionDef):
                local, args = extract._bound(node), [*node.args.args, *node.args.kwonlyargs]
                given = [*([None] * (len(node.args.args) - len(node.args.defaults))), *node.args.defaults, *node.args.kw_defaults]
                defaults = {arg.arg: value.value for arg, value in zip(args, given) if isinstance(value, ast.Constant) and isinstance(value.value, (int, float)) and not isinstance(value.value, bool)}
            body = [one for one in node.body if not isinstance(one, (ast.Import, ast.ImportFrom, ast.FunctionDef))]
            for start in range(len(body)):
                names, shapes, numbers = {}, [], []
                for end in range(start, len(body)):
                    shapes.append(re.sub(r"C-?[0-9][0-9.e+-]*", "N", extract._shape(body[end], local, names)))
                    numbers += _numbers(body[end], defaults)
                    text = "|".join(shapes)
                    if len(text) >= extract.MIN_TEXT:
                        seen.setdefault(text, {}).setdefault(name, (body[start].lineno, body[end].end_lineno, list(numbers)))
    found, out = sorted((one for one in seen.items() if len(one[1]) > 1), key=lambda one: (-len(one[1]) * len(one[0]))), []
    for _, sites in found:
        if any(all(name in kept["sites"] and kept["sites"][name][0] <= at[0] and at[1] <= kept["sites"][name][1] for name, at in sites.items()) for kept in out):
            continue
        first = next(iter(sites))
        many = zip(*(numbers for _, _, numbers in sites.values())) if len({len(numbers) for _, _, numbers in sites.values()}) == 1 else ()
        differ = [{part: value for part, (_, value) in zip(sites, row)} | ({"size": row[0][0]} if row[0][0] else {}) for row in many if len({value for _, value in row}) > 1]
        out.append({"sites": sites, "parts": sorted(sites), "source": "\n".join(trees[first][sites[first][0] - 1:sites[first][1]])[:1500], "numbers": differ[:12]})
        if len(out) == most:
            break
    return [{key: value for key, value in one.items() if key != "sites"} for one in out]


def common(files, parts):
    """{function of a shared file: the parts that call it}, for those that two or more do."""
    offers = {node.name: name for name, source in files.items() for node in _tree(source).body if isinstance(node, ast.FunctionDef)}
    out = {}
    for part, source in parts.items():
        calls = {node.func.id if isinstance(node.func, ast.Name) else node.func.attr for node in ast.walk(_tree(source)) if isinstance(node, ast.Call) and isinstance(node.func, (ast.Name, ast.Attribute))}
        for name in calls & offers.keys():
            out.setdefault(name, []).append(part)
    return {name: sorted(users) for name, users in sorted(out.items(), key=lambda one: -len(one[1])) if len(users) > 1}


def _tree(source):
    try:
        return ast.parse(source or "")
    except SyntaxError:
        return ast.Module([], [])


def note(conn, project_id, name):
    """What a build says to the agent about the part it just made beside others, or None."""
    if not may(conn, project_id):
        return None
    parts = {one: row["source"] or "" for one, row in _parts(conn, project_id).items()}
    if len(parts) < 2 or name not in parts or shared.placed(parts[name]):
        return None
    files = {one: row["source"] or "" for one, row in _files(conn, project_id).items()}
    if not any(name in one["parts"] for one in alike(parts, 20)) and not any(name in users for users in common(files, parts).values()):
        return None
    return f"These parts are drawn alike, and nurb can offer once to make them a system (offer_system). {RULE}"


def told(conn, project_id):
    """What get_project says of it."""
    if not systems.OPEN or is_one(conn, project_id):
        return {}
    if _asked(conn, project_id) is not None:
        return {"system_offer": "nurb asked whether these parts should become a system. Never bring it up again. When the person says yes or asks for it: read_guide(topic=\"from-parts\") and make_system."}
    parts = {name: row["source"] or "" for name, row in _parts(conn, project_id).items()}
    used = {name: len(users) for name, users in common({name: row["source"] or "" for name, row in _files(conn, project_id).items()}, parts).items() if len(users) > 2}
    if not used:
        return {}
    return {"could_be_a_system": {"shared_by": used, "note": "Several parts take the same shape from a shared file. When that shape is what they hang on, stand in or stack with, do what the person asked for first, and then offer once, with offer_system, to make them a system. " + RULE}}


# ---------------------------------------------------------------- the move


def _changed(source, one, what):
    from .mcp_server import _replaced

    if one.get("source") and one.get("edits"):
        raise Refused(f"Send {what} whole or as edits, not both.")
    if one.get("source"):
        return one["source"]
    for edit in one.get("edits") or ():
        source = _replaced(source or "", edit)
    return source


def differs(one, other):
    """(how many mm the two are apart where it is most, where that is), or None when they are the same shape."""
    worst = None
    for piece in [*(one - other).decompose(), *(other - one).decompose()]:
        volume, area = piece.volume(), piece.surface_area()
        thick = 2 * volume / area if area else 0.0
        if volume > 0.05 and thick > SAME and (worst is None or thick > worst[0]):
            low, high = _bounds(piece)
            worst = round(float(thick), 2), [round(float(n), 1) for n in (low + high) / 2]
    return worst


def look(conn, project_id):
    """What the parts have in common, for the agent to write the fit from."""
    parts = {name: row["source"] or "" for name, row in _parts(conn, project_id).items()}
    files = {name: row["source"] or "" for name, row in _files(conn, project_id).items()}
    return {
        "drawn_alike": alike(parts), "from_shared_files": common(files, parts),
        "note": "Nothing changed. `numbers` are the ones that differ: a size the person chose stays each part's own, and one that says how it holds on is the fit. Write the fit from what most parts have, then send all parts, the odd ones too, so that nurb can say how far off they are.",
    }


def make(conn, project_id, args, deadline):
    """(the parts that moved, [{"part", "why", "mm", "where"}] of those that don't, whether it was saved)."""
    if engine_run.needs_approval(conn, project_id):
        raise engine_run.ask_first()
    rows, modules, file = _parts(conn, project_id), _files(conn, project_id), args.get("file") or FILE
    sent = {one["name"]: one for one in args["parts"]}
    new = {name for name, one in sent.items() if name not in rows}
    if strange := [name for name in new if not sent[name].get("source")]:
        raise Refused(f"There is no part called {strange[0]} here. For a new one, send its source.")
    for name in new:
        db._check_name(name, "part")
        rows[name] = {"id": None, "project_id": project_id, "name": name, "source": "", "card_md": None}
    before = family.version(conn, project_id)
    old = modules[file]["source"] if file in modules else None
    source = _changed(old, args, "the shared file")
    if not source:
        raise Refused("Send the shared file with SYSTEM in it, as `source` or as `edits`.")
    sources = {name: _changed(rows[name]["source"], one, name) for name, one in sent.items()}
    files = {name: row["source"] or "" for name, row in modules.items()} | {file: source}
    db._check_name(file, "module")
    try:
        if systems.read(files, {row["name"]: float(row["value"]) for row in db.measurements_of(conn, project_id)}) is None:
            raise Refused("The shared file has no SYSTEM, a plain dictionary at its top. read_guide(topic=\"systems\") has its fields.")
    except systems.Unreadable as why:
        raise Refused(str(why)) from None
    may_change = set(args.get("new_shape") or ())
    # Whoever takes something from the shared file already is built too, and whatever puts a part together with others.
    from .mcp_server import importers

    others = {row["name"]: row for row in importers(conn, project_id, modules[file]["id"])} if file in modules and source != old else {}
    others |= {name: row for name, row in rows.items() if set(shared.placed(row["source"] or "")) & sent.keys()}
    others = {name: row for name, row in others.items() if name not in sent and name in rows}

    good, left = {}, []
    with materialize.trial_folder(project_id) as folder:
        now = materialize.materialize(conn, project_id, into=pathlib.Path(folder) / "before")
        root = materialize.materialize(conn, project_id, into=pathlib.Path(folder) / "after")
        (root / f"{file}.py").write_text(source, encoding="utf-8", newline="\n")
        for name, text in sources.items():
            (root / "parts" / f"{name}.py").write_text(text, encoding="utf-8", newline="\n")
        wrong = _shapes_wrong(root)
        if wrong:
            raise Refused(f"The two shapes of the fit don't go together yet: {wrong}")
        kept, owed = {name: _stored(conn, row) for name, row in rows.items() if name in sent or name in others}, []
        kept |= {name: {"glb_bytes": None, "stats": {}, "findings": [], "error": None} for name in new}
        for name in sorted([*sent, *others], key=lambda one: one in others):
            row = rows[name]
            was = kept[name] or _built(now, row, None, deadline)
            made = _built(root, row, None, deadline)
            named = name in sources and name not in new and sources[name] != row["source"] and _spoken(sources[name]) == _spoken(row["source"])
            why = _verdict(name, was, made, name in may_change, name in sent, named)
            if why is None and _presets(now, root, row, made, deadline, name in may_change, owed) is not None:
                why = {"why": "one of its saved sizes would come out different"}
            if why is None:
                good[name] = made
                continue
            if name in others:
                raise Refused(f"{name} isn't among the parts you sent and doesn't come out the same: {why['why']}. Send it too, or leave what it takes from the shared file as it is.")
            left.append({"part": name, **why, "was": was, "made": made})
        if left:
            _as_it_is(root, left)
    if left and (not args.get("leave_different") or any(one["part"] in new for one in left)) or not set(good) & sent.keys():
        return [], [_plainly(one) for one in left], False
    _save(conn, project_id, before, file, source, {name: sources[name] for name in sent if name in good}, good, left, owed, may_change)
    return [name for name in sent if name in good], [_plainly(one) for one in left], True


def _plainly(one):
    return {key: value for key, value in one.items() if key not in ("was", "made")}


def _shapes_wrong(root):
    with engine_run._worker_for({"op": "fits", "scratch_root": str(root)}) as run:
        answer = run(60)
    if "unreadable" in answer:
        return answer["unreadable"]
    if "fits" not in answer:
        raise Refused("nurb couldn't check the shapes of the fit just now. Send the same again.")
    return "; ".join(f"{name}: {' '.join(wrong)}" for name, wrong in answer["fits"].items() if wrong) or None


def _stored(conn, row):
    """The part as it was built last, when that is how it is now."""
    if row["id"] is None:
        return None
    run = db.latest_run(conn, row["id"])
    if run is None or run["status"] != "ok" or not run["glb"] or run["revision_id"] != row["current_revision_id"] or run["overrides"] != "{}":
        return None
    return {"glb_bytes": bytes(run["glb"]), "stats": json.loads(run["stats"]), "findings": json.loads(run["findings"] or "[]"), "error": None}


def _built(root, row, values, deadline):
    made = engine_run.trial_build(root, row["name"], values, False, deadline, lambda: False, check_mates=values is None, project_id=row["project_id"])
    if not made or made.get("unwanted") or made.get("timed_out"):
        raise Refused("Building all of them took too long, and nothing was saved. Send fewer parts at once: the rest can follow in a second call.")
    return made


def _spoken(source):
    """A design without its title and what it is for, which change nothing about its shape."""
    tree = _tree(source)
    tree.body = [node for node in tree.body if not (isinstance(node, ast.Assign) and any(isinstance(one, ast.Name) and one.id in ("TITLE", "IN_USE") for one in node.targets))]
    return ast.dump(tree)


def _verdict(name, was, made, may_change, says, only_named=False):
    """Why this part can't come along as it is, or None."""
    if made["glb_bytes"] is None:
        return {"why": f"it doesn't build with it: {(made['error'] or '').strip().splitlines()[-1][:300]}", "broke": True}
    had = {(one["rule"], one["message"]) for one in was["findings"] if one["severity"] == "fail"}
    if wrong := next((one for one in made["findings"] if one["severity"] == "fail" and (one["rule"], one["message"]) not in had and (may_change or one["rule"].startswith("fit_"))), None):
        return {"why": wrong["message"]}
    if says and not only_named and not made["stats"].get("fits") and not made["stats"].get("room_steps"):
        return {"why": "it never says where it uses the fit. Call fit_at on the finished shape", "broke": True}
    if may_change or was["glb_bytes"] is None:
        return None
    one, other = _solid(was["glb_bytes"]), _solid(made["glb_bytes"])
    if one is None or other is None:
        return None if was["stats"].get("volume") == made["stats"].get("volume") and was["stats"].get("bbox") == made["stats"].get("bbox") else {"why": "it comes out different"}
    apart = differs(one, other)
    return None if apart is None else {"why": f"it would come out different, by {apart[0]:g} mm at {tuple(apart[1])}", "mm": apart[0], "where": apart[1]}


def _presets(now, root, row, made, deadline, may_change, owed):
    """Whether a saved size comes out different. One there is no time for is checked in the background, as after any shared change."""
    for preset in variants.of(row["card_md"], made["params"]):
        if time.monotonic() > deadline - 45:
            owed.append(row["id"])
            return None
        after = _built(root, row, preset["values"], deadline)
        if may_change and after["glb_bytes"] is not None:
            continue
        was = _built(now, row, preset["values"], deadline)
        if (was["glb_bytes"] is None) != (after["glb_bytes"] is None):
            return preset["name"]
        if was["glb_bytes"] is not None and (one := _solid(was["glb_bytes"])) is not None and (other := _solid(after["glb_bytes"])) is not None and differs(one, other):
            return preset["name"]
    return None


def _as_it_is(root, left):
    """Add whether each part that stays behind goes on all the same: the fit held against it as it is, where it was to use it."""
    open_ = [one for one in left if not one.get("broke") and one["was"]["glb_bytes"] and one["made"]["stats"].get("fits")]
    if not open_:
        return
    asked = [{"glb": one["was"]["glb_bytes"], "sides": [[row["fit"], row["side"], row["places"], bool(row.get("overhangs"))] for row in one["made"]["stats"]["fits"]]} for one in open_]
    with engine_run._worker_for({"op": "refit", "scratch_root": str(root), "prints": asked}) as run:
        told_ = run(60).get("prints") or [None] * len(open_)
    for one, said in zip(open_, told_):
        if said:
            one["goes_on"], one["plain"] = said[0] == "still", said[1]


def _said(one):
    """Why it stays behind, as the page says it."""
    if one.get("plain"):
        return one["plain"].rstrip(".") + "."
    if one.get("mm"):
        return f"It would change by {one['mm']:g} mm." if not one.get("goes_on") else f"It goes on as it is, but its shape is {one['mm']:g} mm different."
    return "nurb couldn't take it over."


def _save(conn, project_id, before, file, source, sources, good, left, owed, changed):
    rows, modules = _parts(conn, project_id), _files(conn, project_id)
    with db.transaction(conn):
        if family.version(conn, project_id) != before:
            raise trials.Refused(family.MOVED)
        revisions, was, created = {}, {}, None
        with consent.from_here(conn, project_id):
            if file not in modules:
                created = db.create_part(conn, project_id, file, source, kind="module")
                revisions[created] = conn.execute("SELECT current_revision_id FROM parts WHERE id = ?", (created,)).fetchone()[0]
            elif modules[file]["source"] != source:
                key = modules[file]["id"]
                was[key] = modules[file]["current_revision_id"]
                revisions[key] = db.add_revision(conn, key, source, note="Made the parts a system")
            made_now = {name: db.create_part(conn, project_id, name, text, note="Made for the system") for name, text in sources.items() if name not in rows}
            rows = _parts(conn, project_id)
            for name, text in sources.items():
                if text != rows[name]["source"]:
                    key = rows[name]["id"]
                    was[key] = rows[name]["current_revision_id"]
                    revisions[key] = db.add_revision(conn, key, text, rows[name]["card_md"], note="Made it part of the system")
        for name, made in good.items():
            row = engine_run._part_row(conn, rows[name]["id"])
            tracked = [label for label in db.labels_of(conn, row["id"]) if label["role"]]
            engine_run.record_build(conn, row, made, db.now(), None, tracked, requirements.snapshot(conn, row, {}), requirements.input_digest(conn, row))
        trials.unfinished(conn, owed, presets=True)
        chat = db.active_chat(conn, project_id)
        db.add_message(conn, project_id, "assistant", None, {
            "type": KIND, "scoped": True, "revisions": revisions, "was": was, "created": created, "new": list(made_now.values()), "parts": [rows[name]["id"] for name in sources if good[name]["stats"].get("fits") or good[name]["stats"].get("room_steps")],
            "changed": [rows[name]["id"] for name in sources if name in changed and name not in made_now], "left": [{"id": rows[one["part"]]["id"], "says": _said(one)} for one in left],
        }, part=chat["part"] if chat and chat["part"] in rows else None)  # the chat of a part that is gone is closed: nobody would see Undo there
    db.changed("project", project_id, project_id)


# ---------------------------------------------------------------- the line about it, and the way back


def _without(source):
    """A shared file without its SYSTEM."""
    lines = source.splitlines(keepends=True)
    for node in reversed(_tree(source).body):
        if isinstance(node, ast.Assign) and any(isinstance(one, ast.Name) and one.id == "SYSTEM" for one in node.targets):
            del lines[node.lineno - 1:node.end_lineno]
    return "".join(lines)


def _misses(source, name, file):
    """Whether this part takes something from the shared file that the file as it was doesn't have."""
    had = {name for node in _tree(file).body for name in ([node.name] if isinstance(node, (ast.FunctionDef, ast.ClassDef)) else [one.id for one in ast.walk(node) if isinstance(one, ast.Name) and isinstance(one.ctx, ast.Store)])}
    taken = {one.name for node in ast.walk(_tree(source)) if isinstance(node, ast.ImportFrom) and node.module == name for one in node.names}
    return not had or bool(taken - had)


def _stands(conn, said):
    now = {row["id"]: row["current_revision_id"] for row in conn.execute("SELECT id, current_revision_id FROM parts WHERE id IN (SELECT value FROM json_each(?))", (json.dumps(list(said["revisions"])),))}
    # The shared file that came with it goes as a whole, so it may have changed: its test print nearly always asks for that.
    return all(now.get(key) == revision for key, revision in said["revisions"].items() if key != said["created"]) and (not said["created"] or said["created"] in now)


def line(conn, row, payload):
    """What the page says of it."""
    there = {one["id"]: one for one in db.parts_of(conn, row["project_id"])}
    return {
        "type": KIND, "id": row["id"], "project_id": row["project_id"], "count": len(set(payload["parts"]) - set(payload.get("new", ()))),
        "new": [part_names.called(there[one]) for one in payload.get("new", ()) if one in there], "changed": len(payload["changed"]),
        "left": [{"id": one["id"], "name": part_names.called(there[one["id"]]), "says": one["says"]} for one in payload["left"] if one["id"] in there],
        "undone": bool(payload.get("undone")), "undo": not payload.get("undone") and _stands(conn, payload),
    }


def undo(conn, project_id, message_id, said):
    """Every part and the shared file as they were. A shared file that came with it goes again, and parts that did are put away."""
    from .mcp_server import importers

    if said.get("undone") or not _stands(conn, said):
        raise ValueError("One of these changed again since, so nurb can't take this back as one. Each part has its own History.")
    began = conn.execute("SELECT created_at FROM messages WHERE id = ?", (message_id,)).fetchone()["created_at"]
    file = said["created"] or next((row["id"] for row in _files(conn, project_id).values() if row["id"] in said["was"]), None)
    name = next((row["name"] for row in _files(conn, project_id).values() if row["id"] == file), None)
    before = db.get_revision(conn, file, said["was"][file])["source"] if file in said["was"] else ""
    # A part made since that only takes what the file had before goes on building.
    since = [one for one in importers(conn, project_id, file) if one["created_at"] > began and one["id"] not in {*said["was"], *said.get("new", ())} and _misses(one["source"], name, before)] if file else []
    new = [one for one in _parts(conn, project_id).values() if one["id"] in said.get("new", ())]
    if any("room_steps" not in one["source"] for one in since):
        raise ValueError("Another part uses the system by now, so nurb can't take this back as one. Each part has its own History.")
    with db.transaction(conn):
        for key, revision in said["was"].items():
            kept = db.get_revision(conn, key, revision)
            db.add_revision(conn, key, kept["source"], kept["card_md"], note="Took it out of the system again")
        for one in [*since, *new]:  # a test print has nothing left to test, and is put away with its history
            db.archive_part(conn, one["id"])
        if said["created"] and not since and not new:
            db.delete_part(conn, said["created"])
        elif said["created"]:  # what was put away still reads it, so it stays as an ordinary shared file
            source = next(row["source"] for row in _files(conn, project_id).values() if row["id"] == said["created"])
            db.add_revision(conn, said["created"], _without(source), note="Took the system out again")
        conn.execute("UPDATE messages SET payload = json_set(payload, '$.undone', 1) WHERE id = ?", (message_id,))
    engine_run.want_rebuild([one["id"] for one in _parts(conn, project_id).values() if one["id"] in said["was"] or not said["created"]], project_id)
    db.changed("project", project_id, project_id)


# ---------------------------------------------------------------- the tools


def offer_system(conn, args, base_url):
    from . import mcp_server

    project = mcp_server._project(conn, args["project_id"])
    try:
        offer(conn, project["id"], args["shared"].rstrip("."), args["places"], lambda payload: mcp_server._record(conn, project["id"], "offer_system", None, "Asked whether they should fit together", payload))
    except Refused as why:
        raise mcp_server.Refused(str(why)) from None
    return mcp_server._ok({
        "shown": True,
        "say": "End your answer with two short sentences: what both have in common, and the question what you would make them do and that everything they add later fits too. Like: Both boxes have the same foot, 62 × 62 mm. Shall I make them stack? Then every box you add later fits these two as well. "
               f"Two buttons stand under it, \"{YES.rstrip('.')}\" and \"{NO.rstrip('.')}\". End your turn there, and change nothing before they answer. nurb never asks this again here, so after a no don't mention it again.",
    })


def make_system(conn, args, base_url, deadline=None):
    from . import mcp_server

    if deadline is None:
        deadline = time.monotonic() + mcp_server.TOOL_TIMEOUT_SECONDS - mcp_server.TOOL_SAFETY_SECONDS
    project = mcp_server._project(conn, args["project_id"])
    if not args.get("parts"):
        return mcp_server._ok(look(conn, project["id"]))
    try:
        moved, left, saved = make(conn, project["id"], args, deadline)
    except (Refused, trials.Refused) as why:
        raise mcp_server.Refused(f"Nothing was saved. {why}") from None
    if not saved:
        return mcp_server._ok({"saved": False, "not_the_same": left, "note": "Nothing was saved. Where a part should have stayed the same, correct it: compare what it drew itself with what it takes from the shared file. "
                               "Where its own numbers are different, send the same again with leave_different, and nurb tells the person. Give it a new shape only when they said yes to that."})
    # A project that a second part made has the name of the first one, and "Fits Screw box" says nothing on the screw box.
    named = project["folder"] and project["name"] not in {part_names.called(row) for row in _parts(conn, project["id"]).values()}
    db_note = "" if named else " It has no name of its own yet: ask in one short question what to call it, and call name_system with the answer."
    return mcp_server._ok({
        "saved": True, "parts": moved, **({"left_as_they_were": left} if left else {}),
        "note": "The page shows this as one line with Undo" + (", and each part that doesn't fit it with a button to make it fit" if left else "") + ". So say in one sentence that these parts are a system now, without the ones that were left, and don't repeat the list. "
                + ("Parts with a new way to hold on need a test print first: write fit_test now, as read_guide(topic=\"fit-tests\") says." if args.get("new_shape") else "These parts fit as they did before, so don't make a test print unless they ask.") + db_note,
    })


HANDLERS = {"offer_system": offer_system, "make_system": make_system}
