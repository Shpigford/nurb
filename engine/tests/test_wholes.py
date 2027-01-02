"""The picture of a whole system: everything in it goes where it fits and nothing into anything else, on all five kinds, and what is left
to print comes with what it hangs on."""

import io
import json
import math
import shutil

import numpy as np
import pytest
import trimesh
from PIL import Image
from test_print_view import client, conn  # noqa: F401
from test_systems import EXAMPLES, HERE, NUMBERS, folder

from nurb import arrange, builder, db, engine_run, goes_on, in_use, mcp_server, refit, raster, share, systems, wholes
from nurb import folder as importing


@pytest.fixture(autouse=True)
def opened(monkeypatch):
    monkeypatch.setattr(systems, "OPEN", True)
    monkeypatch.setenv("NURB_SYSTEMS", "1")
    # A build worker of its own: a spare one from another test was started while it was closed.
    monkeypatch.setattr(engine_run, "_WORKER", engine_run._EngineWorker())
    monkeypatch.setattr(engine_run, "_PARKED", type(engine_run._PARKED)())
    yield
    for one in (engine_run._WORKER, *engine_run._PARKED.values()):
        one._stop()


def system_of(kind):
    root, sources, numbers = systems._here(folder(kind))
    found = systems.read(sources, {**NUMBERS, **numbers})
    return found, {name: goes_on.pair(fit, root, sources, numbers) for name, fit in found["fits"].items()}


def part(kind, name, called=None, **sizes):
    shape = builder.build(folder(kind) / "parts" / f"{name}.py", overrides=sizes)[0]
    found, rows = goes_on.check(shape, systems.placed(shape))
    assert not [one.rule for one in found if one.severity == "fail"], (name, sizes)
    return wholes.with_meshes({"name": called or name, "glb": builder.to_glb(shape), "fits": rows})


def boxes(whole, role="part"):
    """{name: the box of that part in the frame of the fits}, a hair smaller, because things may stand side by side."""
    return [(piece.part, np.array([corners.min(0) + 0.3, corners.max(0) - 0.3])) for piece in whole.pieces if piece.role == role for corners in [arrange._corners(piece)]]


def apart(whole):
    held = boxes(whole)
    for n, (one, a) in enumerate(held):
        for other, b in held[n + 1 :]:
            assert (a[0] >= b[1]).any() or (b[0] >= a[1]).any(), (one, other)


def test_a_pin_that_prints_beside_its_holder_stands_in_its_hole():
    def cube(low, high):
        return trimesh.creation.box(bounds=[low, high])

    fits = {"lock": {"steps": [None, None], "follows": None}, "hook": {"steps": [{"way": (1, 0), "long": 20}, None], "follows": None}}
    row = lambda side, *at: {"fit": "lock", "side": side, "places": [[1, 0, 0, at[0], 0, 1, 0, at[1], 0, 0, 1, at[2]]]}  # noqa: E731
    holder = cube((0, 0, 0), (40, 30, 10))
    said = {"name": "holder", "meshes": [("color-a", holder), ("color-b", cube((58, 8, 0), (62, 12, 6)))], "fits": [row("gives", 60, 10, 6), row("takes", 10, 10, 10)]}
    (_, still), (_, pin) = arrange.together(said, fits)["meshes"]
    assert np.allclose(still.bounds, holder.bounds) and np.allclose(pin.bounds, [(8, 8, 4), (12, 12, 10)])
    # One body that holds and is held, like a tile, stays as it is, and so does a pin of a fit that repeats.
    tile = said | {"meshes": said["meshes"][:1], "fits": [row("gives", 40, 15, 5), row("takes", 0, 15, 5)]}
    assert arrange.together(tile, fits)["meshes"] == tile["meshes"]
    assert arrange.together(said, {"lock": fits["hook"]}) is said


KINDS = {
    "desk": ("cobble", lambda n: [part("cobble", "tile"), *(part("cobble", "tray", f"tray{k}", across=2 + k % 3, along=1 + k % 3, height=20.0 + 10 * (k % 2)) for k in range(n))]),
    "drawer": ("drawer", lambda n: [part("drawer", "base_plate"), *(part("drawer", "bin", f"bin{k}", across=2 + k % 4, along=2 + k % 3) for k in range(n))]),
    "wall": ("panel", lambda n: [part("panel", "bracket"), *(part("panel", "holder", f"holder{k}", count=1 + k % 4) for k in range(n))]),
    "rail": ("rail", lambda n: [part("rail", "clip", f"clip{k}", width=14.0 + 9 * (k % 4)) for k in range(n)]),
}


@pytest.mark.parametrize("n", [2, 40])
@pytest.mark.parametrize("kind", KINDS)
def test_everything_has_a_place_on_its_steps_and_nothing_is_in_anything_else(kind, n):
    name, make = KINDS[kind]
    system, shapes = system_of(name)
    parts = make(n)
    whole = arrange.arrange(system, parts, shapes)
    assert whole.left == [] and len(boxes(whole)) == n
    apart(whole)
    # The first place of each is on a step of its fit, whichever row it is in.
    fits = {one["name"]: next(row for row in one["fits"] if row["added"]) for one in parts if any(row["added"] for row in one["fits"])}
    spots = []
    for piece in whole.pieces:
        if piece.role == "part":
            row = fits[piece.part]
            spots.append((piece.at @ np.append(np.array(row["places"][0]).reshape(3, 4)[:, 3], 1.0))[:3])
    steps = system["fits"][fits[boxes(whole)[0][0]]["fit"]]["steps"]
    for axis, step in enumerate(steps):
        if step and step["long"]:
            away = (np.array(spots)[:, axis] - spots[0][axis]) / step["long"]
            assert np.abs(away - away.round()).max() < 1e-3
    assert np.ptp(np.array(spots)[:, 2]) < 1e-3
    if kind in ("desk", "drawer"):  # and all of it is over the printed base
        base = np.array([box for _, box in boxes(whole, "base")])
        held = np.array([box for _, box in boxes(whole)])
        assert (held[:, 0, :2].min(0) >= base[:, 0, :2].min(0) - 0.7).all() and (held[:, 1, :2].max(0) <= base[:, 1, :2].max(0) + 0.7).all()


@pytest.mark.parametrize("n", [2, 40])
def test_boxes_stand_in_each_other_in_piles(n):
    system, _ = system_of("boxes")
    whole = arrange.arrange(system, [part("boxes", "box", f"box{k}", units=1 + k % 3) for k in range(n)])
    held = [box for _, box in boxes(whole)]
    assert len(held) == n and min(box[0][2] for box in held) == pytest.approx(0.3)
    piles = {tuple(box[0][:2].round(1)) for box in held}
    assert len(piles) == 1 if n == 2 else 1 < len(piles) < n / 2
    # The foot of each reaches 4 mm into the one below, and no more.
    for pile in piles:
        ends = sorted((box[0][2], box[1][2]) for box in held if tuple(box[0][:2].round(1)) == pile)
        assert all(low - high == pytest.approx(-4 + 0.6, abs=0.01) for (_, high), (low, _) in zip(ends, ends[1:]))


def test_each_holder_has_its_brackets_behind_it():
    system, shapes = system_of("panel")
    parts = [part("panel", "bracket"), part("panel", "holder", "two", count=2), part("panel", "holder", "far", count=2, every=3)]
    whole = arrange.arrange(system, parts, shapes)
    assert whole.holders == {"bracket": 4} and arrange.needs(system, parts) == {"two": {"bracket": 2}, "far": {"bracket": 2}}
    assert [piece.role for piece in whole.pieces].count("holder") == 4 and any(piece.role == "hole" for piece in whole.pieces)
    # Alone it is shown itself.
    alone = arrange.arrange(system, parts[:1], shapes)
    assert [piece.part for piece in alone.pieces if piece.role == "part"] == ["bracket"]


def slotless(tmp_path):
    """The same panel with a bracket that says nothing about its slot, as one does that is tilted in."""
    root = tmp_path / "panel"
    shutil.copytree(HERE / "panel", root, ignore=shutil.ignore_patterns("__pycache__"))
    text = (root / "system.py").read_text()
    start, end = text.index('        "slot": {'), text.index('        "slide": {')
    (root / "system.py").write_text((text[:start] + text[end:]).replace('"follows": "slot"', '"steps": {"x": "slot_spacing"}'))
    bracket = root / "parts" / "bracket.py"
    bracket.write_text(bracket.read_text().replace('    body = fit_at(body, "slot", "gives", (0, 0, 0))\n', ""))
    return root


@pytest.mark.parametrize("name", ["panel", "rail"])
def test_what_somebody_buys_is_drawn_without_anything_on_it(name):
    system, shapes = system_of(name)
    whole = arrange.bought(system, shapes)
    assert whole.pieces and {piece.role for piece in whole.pieces} <= {"base", "hole"} and arrange.glb(whole)[0]
    assert arrange.bought(system, {}) is None


def test_a_pin_that_locks_a_holder_goes_into_it_and_not_on_the_board():
    """Two hooks go into the board, and a pin through the holder. The pin has a fit of its own that nothing follows."""
    import trimesh

    def block(size, middle):
        return [("body", trimesh.creation.box(size, trimesh.transformations.translation_matrix(middle)))]

    def row(fit, added, *places):
        return {"fit": fit, "side": "gives" if added else "takes", "added": added, "count": len(places), "covers": [2, 1], "places": [[1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z] for x, y, z in places]}

    panel, shapes = system_of("panel")
    system = {**panel, "fits": {"slot": panel["fits"]["slot"], "lock": {**panel["fits"]["slot"], "steps": [None, None], "follows": None}}}
    holder = {"name": "holder", "meshes": block((60, 40, 6), (0, -10, 3)), "fits": [row("slot", True, (-12.7, 0, 0), (12.7, 0, 0)), row("lock", False, (0, -20, 6))]}
    pin = {"name": "pin", "meshes": block((10, 10, 6), (0, 0, 3)), "fits": [row("lock", True, (0, 0, 0))]}
    whole = arrange.arrange(system, [pin, holder], shapes)
    at = {piece.part: piece.at[:3, 3] for piece in whole.pieces if piece.role == "part"}
    assert whole.left == [] and at["pin"] - at["holder"] == pytest.approx([0, -20, 6])
    # A holder with two holes for it has a pin in both.
    holder["fits"][1] = row("lock", False, (-20, -20, 6), (20, -20, 6))
    whole = arrange.arrange(system, [pin, holder], shapes)
    hung = next(piece.at[:3, 3] for piece in whole.pieces if piece.part == "holder")
    assert whole.left == [] and sorted((piece.at[:3, 3] - hung).round(3).tolist() for piece in whole.pieces if piece.part == "pin") == [[-20, -20, 6], [20, -20, 6]]


def test_a_part_names_what_it_can_not_be_used_without():
    steps = [{"way": (1, 0), "long": 20}, None]
    system = {"base": {"name": "Board", "how": "bought"}, "fits": {"hook": {"steps": steps, "follows": None}, "pin": {"steps": [None, None], "follows": None}, "stack": {"steps": steps, "follows": None}}}

    def one(name, *rows, asks=None):
        return {"name": name, "bbox": [1, 1, 1], "fits": [{"fit": fit, "added": added, "count": many} for fit, added, many in rows], "asks": asks}

    pin = one("pin", ("pin", True, 1))
    holder = one("holder", ("hook", True, 5), ("pin", False, 2))
    # Another thing can go on top of a bin, and the bin is good without it.
    bin_ = one("bin", ("hook", True, 2), ("stack", False, 2))
    lid = one("lid", ("stack", True, 2))
    with_its_own = one("with_its_own", ("hook", True, 5), ("pin", False, 2), ("pin", True, 2))
    assert arrange.needs(system, [pin, holder, bin_, lid, with_its_own]) == {"holder": {"pin": 2}}
    assert arrange.needs(system, [one("two_pins", ("pin", True, 2)), one("holder", ("hook", True, 5), ("pin", False, 3))]) == {"holder": {"two_pins": 2}}
    # A bracket that is tilted into its slot says nothing of the way it goes on. The holder needs it, and not the other way round.
    assert arrange.needs(system, [one("bracket", ("pin", False, 1)), one("cup", ("pin", True, 1))]) == {"cup": {"bracket": 1}}
    # What the part says itself counts first, and only for parts that are there.
    deck = one("deck", ("hook", True, 2), ("pin", False, 2), asks={"support": 2, "pin": 0, "gone": 1})
    assert arrange.needs(system, [pin, deck, one("support", ("hook", True, 1))]) == {"deck": {"support": 2}}
    assert systems.asks('NEEDS = {"support": 2, "cap": 0, "much": 2.5}') == {"support": 2, "cap": 0}
    assert systems.asks("NEEDS = made_up()") == systems.asks("NEEDS = [1]") == systems.asks(None) == {}


def test_pins_are_counted_for_every_holder_also_for_a_printed_one(conn, monkeypatch):  # noqa: F811
    parts = [{"id": name, "name": name, "run": "r", "fits": []} for name in ("pin", "a", "b")]
    printed = set()
    monkeypatch.setattr(wholes, "_parts", lambda *_: ({"base": None}, parts, ""))
    monkeypatch.setattr(wholes, "_printed", lambda *_: printed)
    monkeypatch.setattr(arrange, "needs", lambda *_: {"a": {"pin": 2}, "b": {"pin": 2}})
    assert wholes.rest(conn, "p") == {"pin": 4, "a": 1, "b": 1}
    printed.add("a")
    assert wholes.rest(conn, "p") == {"pin": 4, "b": 1}
    printed.add("pin")
    assert wholes.rest(conn, "p") == {"pin": 2, "b": 1}


@pytest.mark.parametrize("tilted", [False, True])
def test_a_project_with_brackets_opens_and_counts_them(conn, tmp_path, tilted):  # noqa: F811
    project, _ = importing.import_folder(conn, slotless(tmp_path) if tilted else HERE / "panel")
    db.create_part(conn, project, "scene", "from nurb import *\n\n\n@assembly\ndef scene():\n    return use('holder')\n")
    ids = {row["name"]: row["id"] for row in db.parts_of(conn, project)}
    for name in ("bracket", "holder", "scene"):
        assert engine_run.run_build(conn, ids[name])[1]["error"] is None
    told = wholes.told(conn, project)["parts"]
    assert set(told) == {ids["bracket"], ids["holder"]} and told[ids["holder"]]["needs"] == {"bracket": 2}
    assert wholes.rest(conn, project) == {ids["bracket"]: 2, ids["holder"]: 1}
    # Sharper ones are the same whole, and one that is outdated doesn't stay on disk.
    at = lambda density: Image.open(io.BytesIO(wholes.picture(conn, project, density=density))).size  # noqa: E731
    assert at(2) == tuple(2 * long for long in at(1)) and wholes.where(conn, project, 2)["across"] == at(2)[0]
    kept = lambda: sorted(file.name for file in (db.home() / "pictures").glob("whole-*"))  # noqa: E731
    wholes.picture(conn, project, dark=True, density=2)
    was = kept()
    wholes.say_printed(conn, ids["bracket"], project, True)
    at(2)
    assert len(was) == len(kept()) == 3 and len(set(was) - set(kept())) == 1


def test_a_panel_shows_its_places_though_a_part_only_knows_the_bracket():
    """Notch says how far apart its slots are, and nothing about up and down."""
    system, shapes = system_of("notch")
    whole = arrange.arrange(system, [part("notch", name) for name in ("hook_scissors", "shelf_basic", "holder_pliers")], shapes)
    [slots] = [piece.meshes[0][1] for piece in whole.pieces if piece.role == "hole"]
    middles = np.array([one.bounds.mean(0)[:2] for one in slots.split()])
    assert len({y for y in middles[:, 1].round(1)}) > 1
    hung = [(piece.at @ np.append(np.array(row["places"][0]).reshape(3, 4)[:, 3], 1.0))[:2] for piece in whole.pieces if piece.role == "part" for row in [part("notch", piece.part)["fits"][0]]]
    assert all(np.abs(middles - at).max(1).min() < 0.1 for at in hung)


def test_an_empty_place_in_a_drawer_looks_like_the_plate_and_not_like_lines_on_wood():
    whole = arrange.arrange(system_of("drawer")[0], KINDS["drawer"][1](2))
    (_, floor), *more = boxes(whole, "floor") or [(None, None)]
    plates = np.array([box for _, box in boxes(whole, "base")])
    assert not more and (floor[0][:2] <= plates[:, 0, :2].min(0)).all() and (floor[1][:2] >= plates[:, 1, :2].max(0)).all() and floor[1][2] < plates[:, 0, 2].min()
    colors = {piece.role: name for piece, _, meshes in arrange.things(whole) for name, _ in meshes}
    assert colors["floor"] == colors["base"] != colors["wood"]


def test_a_bought_plate_in_a_drawer_shows_its_studs():
    system, shapes = system_of("drawer")
    system = {**system, "base": {"name": "Bought plate", "how": "bought"}}  # a copy, because what is read once is kept
    whole = arrange.arrange(system, [part("drawer", "bin", f"bin{k}") for k in range(4)], shapes)
    sheet, studs = [piece.meshes[0][1] for piece in whole.pieces if piece.role == "base"]
    assert len(studs.split()) > 20 and studs.bounds[1][2] > sheet.bounds[1][2]


def test_a_test_print_is_in_no_whole_and_no_count(conn):  # noqa: F811
    project, _ = importing.import_folder(conn, EXAMPLES / "notch")
    names = {part["name"] for part in wholes._parts(conn, project)[1]}
    assert len(names) == 12 and "fit_test" not in names and "hook_scissors" in names


def test_a_part_without_a_fit_is_left_out_and_named():
    system, _ = system_of("cobble")
    loose = {**part("cobble", "tray", "loose"), "fits": []}
    assert arrange.arrange(system, [part("cobble", "tile"), part("cobble", "tray"), loose]).left == ["loose"]


@pytest.fixture
def cobble(conn):  # noqa: F811
    project, _ = importing.import_folder(conn, EXAMPLES / "cobble")
    db.approve_project(conn, project)
    for row in db.parts_of(conn, project):
        if row["kind"] == "part":
            assert engine_run.run_build(conn, row["id"])[1]["error"] is None
    return project, {row["name"]: row["id"] for row in db.parts_of(conn, project)}


def test_the_page_gets_the_whole_and_what_is_printed(conn, client, cobble):  # noqa: F811
    project, ids = cobble
    told = client.get(f"/api/projects/{project}").json()
    assert told["systems"] and told["system"]["whole"] == "desk" and set(told["system"]["parts"]) == {ids[name] for name in ("tile", "pen_cup", "tray")}, "the test print is no part"
    [card] = [one["system"] for one in client.get("/api/projects").json()["projects"] if one["id"] == project]
    assert (card["parts"], card["printed"]) == (3, 0) and card["picture"] == told["system"]["picture"]
    first = client.get(f"/api/projects/{project}/whole.png")
    assert first.status_code == 200 and first.content[:4] == b"\x89PNG"
    where = client.get(f"/api/projects/{project}/whole/where").json()
    assert set(where["parts"]) == set(told["system"]["parts"]) and where["key"] == card["picture"]

    client.post(f"/api/parts/{ids['tray']}/finished", json={"printed": True})
    now = client.get(f"/api/projects/{project}").json()["system"]
    assert now["parts"][ids["tray"]]["printed"] and now["picture"] != card["picture"]
    # What is left goes on the plate with as many tiles as it stands on, and nothing else does.
    on = client.post(f"/api/projects/{project}/whole/plate").json()["parts"]
    assert set(on) == {ids["pen_cup"], ids["tile"]} and on[ids["pen_cup"]] == 1
    saved = db.plate_of(conn, project)["parts"]
    assert {id for id, one in saved.items() if one["on"]} == set(on) and not saved[ids["fit_test"]]["on"]


def test_a_print_nurb_saw_finish_counts_and_a_file_alone_does_not(conn, cobble):  # noqa: F811
    project, ids = cobble
    printed = lambda: {id for id, one in wholes.told(conn, project)["parts"].items() if one["printed"]}  # noqa: E731
    refit.handed(conn, project, "desk.3mf", [(ids["tray"], {}), (ids["pen_cup"], {})])
    assert printed() == set()
    refit.ended(conn, ["desk.gcode.3mf"])
    assert printed() == {ids["tray"], ids["pen_cup"]}
    wholes.say_printed(conn, ids["tray"], project, False)
    assert printed() == {ids["pen_cup"]}


def test_the_agent_marks_only_parts_of_the_system(conn, cobble, monkeypatch):  # noqa: F811
    project, _ = cobble
    ask = lambda **more: mcp_server.dispatch(conn, "mark_printed", {"project_id": project, **more}, "http://127.0.0.1:1")  # noqa: E731
    said = json.loads(ask(parts=["tile", "tray"]).content[0].text)
    assert said["printed"] == ["tile", "tray"] and said["left_to_print"] == {"pen_cup": 1}
    assert ask(parts=["fit_test"]).is_error
    assert json.loads(ask(parts=["tray"], printed=False).content[0].text)["not_printed"] == ["pen_cup", "tray"]
    monkeypatch.setattr(systems, "OPEN", False)
    assert ask().is_error and "mark_printed" not in {tool.name for tool in mcp_server.offered()}


def test_what_goes_public_says_nothing_about_prints(conn, cobble):  # noqa: F811
    project, ids = cobble
    before, size = wholes.public(conn, project)
    wholes.say_printed(conn, ids["tray"], project, True)
    after, _ = wholes.public(conn, project)
    assert before == after and len(size) == 3 and min(size) > 20
    names = in_use._open(before).geometry
    assert {name.split("@")[1] for name in names} >= {"pen_cup", "tray"} and arrange.PALE[False] not in "".join(names)
    assert share.cutout(before)[:4] == b"\x89PNG"
    fewer, _ = wholes.public(conn, project, [ids["tile"], ids["tray"]])
    assert "pen_cup" not in "".join(in_use._open(fewer).geometry)


def with_tool(part, low, high, name="", **look):
    """The same part as a build with a tool in it, a plain box."""
    scene = in_use._open(part["glb"])
    tool = trimesh.creation.box(bounds=[low, high])
    tool.metadata.update(placed=[{"kind": "shown", "name": name, "faces": len(tool.faces)}], **({"look": look} if look else {}))
    scene.add_geometry(tool, node_name="context@@9" if look else "context", geom_name="context@@9" if look else "context")
    return wholes.with_meshes(part | {"glb": scene.export(file_type="glb"), "source": ""})


def built(name, **sizes):
    shape = builder.build(folder("panel") / "parts" / "holder.py", overrides=sizes)[0]
    return {"name": name, "glb": builder.to_glb(shape), "fits": goes_on.check(shape, systems.placed(shape))[1]}


def test_a_tool_hangs_in_its_holder_and_covers_no_other():
    system, shapes = system_of("panel")
    plain = [built(f"h{n}", count=2) for n in range(6)]
    low, high = (ends(np.concatenate([mesh.vertices for _, mesh in wholes.with_meshes(plain[0])["meshes"]]), axis=0) for ends in (np.min, np.max))
    row = next(row for row in plain[0]["fits"] if row["added"])
    down = arrange._frame(row["places"][0])[1, :3]  # up on the wall, in the design's own frame
    # A handle that hangs down twice as far as the holder is high.
    long = 2 * float(np.ptp(np.array([low, high]) @ np.abs(down))) * -down
    tool = np.minimum(low, low + long), np.maximum(high, high + long)
    parts = [with_tool(one, *tool) for one in plain]
    whole = arrange.arrange(system, [part("panel", "bracket"), *parts], shapes)
    assert whole.left == [] and all(piece.beside for piece in whole.pieces if piece.role == "part")
    apart(whole)

    # Everywhere it is gray, in a picture with printed parts only in those, and a click on it is one on its holder.
    grays = lambda drawn: sum(name == "color-a8b2c0-0" for _, _, meshes in drawn for name, _ in meshes)  # noqa: E731
    everything, some = arrange.things(whole), arrange.things(whole, {"h0", "h1"})
    assert (grays(everything), grays(some)) == (6, 2) and arrange.shot(whole, {"h0", "h1"})[0].used == arrange.shot(whole)[0].used
    seen, names = arrange.where(whole)
    fewer, _ = arrange.where(whole, {"h0"})
    at = names.index("h1") + 1
    assert (seen == at).sum() > 1.5 * (fewer == at).sum() > 0 and (seen == names.index("h0") + 1).sum() == pytest.approx((fewer == names.index("h0") + 1).sum(), rel=0.05)

    # In the public file they can be taken away, and the size is that of what gets made.
    glb, size = arrange.glb(whole)
    tools = {name: mesh for name, mesh in in_use._open(glb).geometry.items() if mesh.metadata.get("beside")}
    assert len(tools) == 6 and all(name.startswith("context@") and mesh.metadata["beside"] == "thing" and mesh.metadata["look"] == {"color": in_use.GRAY} for name, mesh in tools.items())
    made = np.concatenate([mesh.vertices for mesh in in_use._open(glb).geometry.values() if not mesh.metadata.get("beside")])
    assert np.allclose(size, np.ptp(made, axis=0), atol=0.1)


@pytest.mark.parametrize("sizes", [[3], [7, 3], [3, 7, 2], [2 + k * 5 % 7 for k in range(20)], [3, 2, 24, 3, 2, 4]], ids=["one", "two", "three", "twenty", "giant"])
@pytest.mark.parametrize("lean", [0.0, 14.0], ids=["grid", "slanted"])
def test_a_wall_is_tidy(sizes, lean):
    """Nothing reaches over an edge or over anything else, also as the picture sees it, rows hang at one height, and what is free is even."""
    step = 28.0
    cube = lambda *ends: trimesh.creation.box(bounds=ends)  # noqa: E731
    places = lambda *at: [[1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, 0] for x, y in at]  # noqa: E731
    fit = {"name": "hook", "comes": "takes", "follows": None, "steps": [{"way": (1.0, 0.0), "long": step}, {"way": (lean / math.hypot(lean, step), step / math.hypot(lean, step)), "long": math.hypot(lean, step)}]}
    grid = {"name": "grid", "meshes": [("color-a", cube((-14, -14, -4), (154, 154, 0)))], "fits": [{"fit": "hook", "side": "takes", "added": False, "count": 36, "places": places(*((i * step, j * step) for j in range(6) for i in range(6)))}]}
    parts = []
    for n, wide in enumerate(sizes):
        # Every other one hangs by its second row of holes, and its thing stands up, hangs down and comes forward by different amounts.
        top, size = 13 + step * (n % 2), wide * step - 3
        thing = cube((size / 2 - 8 * wide, top - 30 * wide, 5), (size / 2 + 8 * wide, top + 40 * (n % 3), 20 + 9 * (n % 5)))
        parts.append({"name": f"h{n}", "meshes": [("color-b", cube((-11, top - 50, 0), (size - 11, top, 8)))], "beside": [("a8b2c0", thing)], "fits": [{"fit": "hook", "side": "takes", "added": True, "count": 1, "places": places((0, 0))}]})
    system = {"whole": "wall", "fits": {"hook": fit}, "base": {"name": "Board", "how": "bought"} if lean else {"name": "Grid", "how": "printed", "part": "grid"}, "first": []}
    hook = cube((-2, -5, -3), (2, 5, 0))
    whole = arrange.arrange(system, parts if lean else [grid, *parts], {"hook": {"gives": (hook.vertices, hook.faces), "takes": (hook.vertices, hook.faces)}} if lean else None)
    wall = np.concatenate([arrange._corners(piece)[:, :2] for piece in whole.pieces if piece.role == "base"])
    low, high, held, rows = wall.min(0), wall.max(0), [], {}
    # The places that are there to see: the slots of the board, eight corners each, or the squares of every grid.
    slots = [mesh.vertices.reshape(-1, 8, 3).mean(1)[:, :2] for piece in whole.pieces if piece.role == "hole" for _, mesh in piece.meshes]
    squares = [[piece.at[0, 3] + i * step, piece.at[1, 3] + j * step] for piece in whole.pieces if piece.role == "base" and piece.part for i in range(6) for j in range(6)]
    real = np.concatenate(slots) if lean else np.array(squares)
    for piece in whole.pieces:
        if piece.role != "part":
            continue
        assert np.abs(real - piece.at[:2, 3]).max(1).min() < 1e-6, piece.part
        ends = np.array([mesh.bounds for _, mesh in [*piece.meshes, *piece.beside]]) + piece.at[:3, 3]
        ends[:, 0, :2] = np.minimum(ends[:, 0, :2], ends[:, 0, :2] - ends[:, 1, 2:] * 0.42)
        a, b = ends[:, 0, :2].min(0), ends[:, 1, :2].max(0)
        assert (a - low >= step - 0.01).all() and (high - b >= step - 0.01).all(), (piece.part, a - low, high - b)
        assert all((a >= d).any() or (c >= b).any() for c, d in held), piece.part
        held.append((a, b))
        rows.setdefault(round(ends[0, 1, 1]), []).append((a[0], b[0]))
    assert len(held) == len(sizes) and len(rows) <= (len(sizes) + 1) // 2
    assert high[1] - low[1] <= 2 * (high[0] - low[0]) + 0.1
    for row in rows.values():
        row = sorted(row)
        free = [after - before for before, after in zip([low[0], *(b for _, b in row)], [*(a for a, _ in row), high[0]])]
        assert max(free) - min(free) <= 2 * step


def test_only_what_goes_in_a_part_is_shown_with_it():
    def shown(low, high, name="", **look):
        return [color for color, _ in with_tool(built("one"), low, high, name, **look)["beside"]]

    assert shown((0, 0, 0), (20, 20, 20)) == ["a8b2c0"] and shown((0, 0, 0), (20, 20, 20), color="#aa3300") == ["aa3300"]
    assert shown((-200, -200, -3), (200, 200, 0), "Wall") == []
    # A pole so long that everything on the wall would be a speck.
    assert shown((0, 0, 0), (20, 20, 3000)) == []
    # Somebody's scan never leaves this computer.
    one = built("one")
    scene = in_use._open(one["glb"])
    cup = trimesh.creation.box((20, 20, 20))
    cup.metadata["placed"] = [{"kind": "shown", "name": "cup", "faces": 12, "scan": True}]
    scene.add_geometry(cup, node_name="context", geom_name="context")
    one |= {"glb": scene.export(file_type="glb"), "source": ""}
    assert len(wholes.with_meshes(one)["beside"]) == 1 and wholes.with_meshes(one | {"public": True})["beside"] == []


def test_while_systems_are_closed_nothing_is_there(conn, client, cobble, monkeypatch):  # noqa: F811
    project, _ = cobble
    monkeypatch.setattr(systems, "OPEN", False)
    assert not {"system", "systems"} & set(client.get(f"/api/projects/{project}").json())
    listed = client.get("/api/projects").json()
    assert "systems" not in listed and not any("system" in one for one in listed["projects"])
    assert client.get(f"/api/projects/{project}/whole.png").status_code == 404 and wholes.public(conn, project) == (None, None)


@pytest.mark.parametrize("kind, name, sees", [(HERE / "rail", "clip", "base"), (HERE / "panel", "bracket", "hole"), (EXAMPLES / "notch", "hook_scissors", "hole")])
def test_the_bought_thing_under_it_is_drawn_by_the_build_worker(conn, kind, name, sees):  # noqa: F811
    """Only the project's own code knows what a rail or a slot looks like, and that runs in the worker alone."""
    project, _ = importing.import_folder(conn, kind)
    db.approve_project(conn, project)
    [row] = [row for row in db.parts_of(conn, project) if row["name"] == name]
    assert engine_run.run_build(conn, row["id"])[1]["error"] is None
    system, parts, files = wholes._parts(conn, project)
    whole = wholes._whole(conn, project, [part for part in parts if part["run"]], system, files)
    assert not whole.bare and any(piece.role == sees and piece.meshes for piece in whole.pieces)


def test_the_picture_is_cut_out_where_the_drawing_ends_and_asks_no_part_for_its_back(monkeypatch):
    """The back is for the picture of one part. Looking for it here took most of the time of a large system."""
    monkeypatch.setattr(in_use, "back_of", lambda *_: pytest.fail("nobody needs it here"))
    for kind, (name, make) in KINDS.items():
        system, shapes = system_of(name)
        whole = arrange.arrange(system, make(5), shapes)
        # What is kept of the picture is all that is drawn of it, with at most the room of a line round it, and the map lies exactly on it.
        size = arrange._size(1)
        full = raster.frame(arrange.shot(whole)[0], width=size[0], height=size[1], ghost=False, page=raster.PAGE[False])[..., 3] > 0
        kept = np.asarray(Image.open(io.BytesIO(arrange.picture(whole))).convert("RGBA"))[..., 3] > 0
        assert kept.sum() == full.sum(), kind
        assert all(4 >= at[0] and at[-1] >= long - 7 for axis, long in ((1, kept.shape[0]), (0, kept.shape[1])) for at in [kept.any(axis=axis).nonzero()[0]]), kind
        part, _ = arrange.where(whole)
        assert part.shape == kept.shape and kept[part > 0].mean() > 0.999, kind
        # For a screen with more pixels it is the same picture, as many times as large, and so is the map.
        sharp, (finer, _) = np.asarray(Image.open(io.BytesIO(arrange.picture(whole, density=3))).convert("RGBA"))[..., 3] > 0, arrange.where(whole, density=3)
        assert sharp.shape == finer.shape == (3 * part.shape[0], 3 * part.shape[1]) and sharp[finer > 0].mean() > 0.999, kind
        assert (finer[1::3, 1::3] == part).mean() > 0.995, kind


def test_a_hole_of_a_board_is_drawn_with_few_triangles():
    """A wall has hundreds of them, and a phone loads no heavy model by itself."""
    round_ = trimesh.creation.cylinder(3.2, 8, sections=400)
    hole = arrange._outline((round_.vertices, round_.faces))
    assert len(hole.faces) < 150 and np.allclose(np.ptp(hole.vertices, axis=0)[:2], 6.4, atol=0.1)


def test_a_copy_of_the_project_for_a_trial_draws_no_fit_again(tmp_path, monkeypatch):
    drawn, was = [], goes_on._drawn
    monkeypatch.setattr(goes_on, "_drawn", lambda fit, root: drawn.append(root.name) or was(fit, root))
    for name in ("abc", "abc.trials/one", "abc.trials/two", "other"):
        shutil.copytree(folder("cobble"), tmp_path / name)
        root, sources, numbers = systems._here(tmp_path / name)
        goes_on.pair(systems.read(sources, {**NUMBERS, **numbers})["fits"]["foot"], root, sources, numbers)
    assert drawn == ["abc", "other"]
