"""Assembly instructions read off a build: what to print and buy, what goes on when, from
which side, and what holds it there.

Nothing here asks the part's author for an order. A part that can be lifted out of the
finished thing without hitting anything went on last, so the thing is taken apart that way
and the steps are that list backwards. What holds each part comes from what the build
recorded: screws and pins, snaps, threads, and the joint a part was cut for the bed with.
"""

import concurrent.futures
import contextvars
import hashlib
import io
import itertools
import os
import re

import numpy as np

from . import alike, between, facing, first_steps, in_use, kept_answers, leather_known, making, ordered, progress, raster, seat, step_moves, step_tools, tints, way_in
from .between import TOUCH, _span
from .document import page
from .lettered import letter

# Hardware that goes through parts to hold them, so it waits for the last one it passes through.
JOINS = ("screw", "pin")
# What goes into a part before the part goes anywhere, in the order a person would do it.
# `{what}` is the counted hardware and `{part}` the part, "the Lid" or "each Foot".
READY = {
    "insert": "Press {what} into {part} with a hot soldering iron, until {they_sit} level with the plastic.",
    "nut": "Push {what} into {part}.",
    "magnet": "Push {what} into {part}. Check which way round each one pulls before you push it in.",
    "bearing": "Press {what} into {part} until it stops.",
    "oring": "Press {what} into the groove in {part}.",
    "bumper": "Peel and stick {what} onto {part}.",
    "lamp_socket": "Stand {what} on {part} and tighten its nut from underneath.",
    "lamp_puck": "Set {what} in {part}, with the cable in its slot.",
    "board": "Set {what} in {part}.",
}
# What goes on when the thing is built.
FINISH = {
    "bulb": "Screw in {what} before you plug the lamp in.",
    "zip_tie": "Thread {what} through, and pull tight around what {they} hold.",
    "strip": "Stick {what} on, then press the {whole} against the wall{tabs}. The package says how long to press, and how long to wait before you hang anything on it.",
    "wall_screw": "{holes}Drive {what} into {it}. Leave the heads {lip} mm out, and hang the {whole} on {them}, with the narrow end of the slot{s} up.",
}
NOUNS = {"insert": "heat-set insert", "nfc_tag": "NFC tag", "oring": "O-ring", "bumper": "rubber bumper",
         "lamp_puck": "LED puck", "strip": "adhesive strip", "bulb": "LED bulb"}
# How the pieces of one part cut for the bed go together.
JOINTS = {
    "pins": "Put glue on the faces that meet and 15 mm of 1.75 mm filament in each pin hole between them, then push {it} on.",
    "dovetail": "Put glue on the faces that meet, then slide {it} down so the tongues go into their sockets.",
    "puzzle": "Put glue on the faces that meet, then slide {it} down so the tabs go into their sockets.",
    "glue": "Put glue on the faces that meet and push {it} on.",
}
# What a thing is put on or hung from, which nobody goes and gets.
PLACES = re.compile(r"\b(wall|pegboard|desk|table|floor|ceiling|door|(wall )?studs?|joists?|(fence )?posts?)$")
# What somebody eats and drinks from, as they would say it: "cat bowl" of "Round cat bowl", "food dish" of "Round, shallow food dish".
DISH = re.compile(r"\b((cat|dog|food|water|drinking|steel|glass) )*(bowl|dish|saucer|glass|cup|mug|jar)$", re.I)
PRINTED_PLACES = re.compile(r"\b(wall|pegboard|desk|table|floor|ceiling|door)$")
UP = np.array([0.0, 0.0, 1.0])
# The four corners above, then the four below: the first that shows the most wins.
STEP_PICTURE = 1200, 900  # pixels, of a step with one picture on the page
SEVERAL = 720, 600  # of one with several, which share it
CORNERS = [np.array([x, y, z]) for z in (0.6, -0.6) for x, y in ((0.7, -0.75), (-0.7, -0.75), (0.7, 0.75), (-0.7, 0.75))]
# Things a part holds or hangs on, light grey beside the plastic.
THING = "color-C6CBD3-0"
# The share of a part's outline that may still catch on the way out when something is meant
# to: a snap's hook overlaps, slanted gear teeth need a turn, and a thread's ridges overlap
# all the way round.
CATCHES = {"thread": 0.5, "snap": 0.15, "teeth": 0.3}
# A bought thing that holds others together, by what people call it, so it waits for all of them.
# The word has to be what the thing is: a "screw terminal board" is a board, and so is one "with screw holes".
FASTENS = re.compile(
    r"(?<!\bwith )(?<!\bfor )\b(screw|bolt|nut|washer|nail|rivet|dowel|staple|brad|lag|confirmat|cam lock|(zip |cable |twist )tie|strap|clamp|clip|velcro|tape|(mounting|adhesive|sticky) (strip|pad|square)|(cotter|split|spring|locking|clevis) pin)s?"
    r"(?= *$| *[^a-z -]| (in|into|for|to|through|with|and|m\d|set|kit|pack|pin|anchor|plug|eye|hook|cap)\b)"
)
TAPE = re.compile(r"\b(tape|velcro|(mounting|adhesive|sticky) (strip|pad|square)s?)(?= *$| *[^a-z -])", re.I)  # also "Double-sided tape, 60 mm piece"
# And one that sits in the first it touches, however many are around it. Anything else that touches several,
# like a circuit board shut in a box, holds nothing together: it is a piece with a step of its own.
SITS = re.compile(r"\b(caster|castor|wheel|hinge|slide|bearing|magnet|foot|feet|insert|handle|knob|latch|spring)s?\b")
HINGE = re.compile(r"\bhinges?\b", re.I)
# A bought thing that touches nothing goes with the nearest piece this side of this, in mm.
NEAR = 5.0
AT_HEAD = 6.0  # mm over a screw's head in which something covers it
# What the first page says to do with each kind of piece, in order. None is a print.
WAYS = {"sheet": "Cut", "cnc": "CNC", "laser": "Laser", "cutter": "Cutter", "leather": "Leather", None: "Print", "ordered": "Order", "bought": "Buy"}
# The pages only the PDF has.
PAPER = tuple(WAYS.values())


def _rows(glb_bytes):
    """(node, row, mesh) for everything in a GLB, cut back out of its merged nodes by
    their `placed` rows, named by the color it wears. A node from before the GLB carried them has the row {}."""
    import trimesh

    loaded = trimesh.load(io.BytesIO(glb_bytes), file_type="glb", process=False)
    nodes = [loaded.graph[node] for node in loaded.graph.nodes_geometry] if isinstance(loaded, trimesh.Scene) else []
    worn = tints.worn(tints.surfaces(loaded)) if nodes else {}
    for transform, name in nodes:
        geom = loaded.geometry[name]
        if not isinstance(geom, trimesh.Trimesh) or not len(geom.faces):
            continue
        start = 0
        for row in geom.metadata.get("placed") or [{"faces": len(geom.faces)}]:
            mesh = trimesh.Trimesh(vertices=geom.vertices, faces=geom.faces[start : start + row["faces"]], process=False)
            start += row["faces"]
            mesh.remove_unreferenced_vertices()
            mesh.apply_transform(transform)
            mesh.metadata.update({k: v for k, v in geom.metadata.items() if k in ("sculpted", "look")} | {k: v for k, v in row.items() if k == "how"})
            yield worn.get(name, name), {k: v for k, v in row.items() if k != "faces"}, mesh


def hardware_pieces(glb_bytes):
    """Every screw, insert and nut in a build on its own: {name, kind, piece, mouth, way,
    mesh}. Empty for a build from before the GLB carried them."""
    return [_hardware(name, row, mesh) for name, row, mesh in _rows(glb_bytes) if "way" in row and row.get("listed") is not False]


def _magnets(leaves, things, wired):
    """The same with the magnet that comes with a door switch, for a design that calls it bought: it gets a step of its own
    beside the switch. Only when there is one for each switch, because a round magnet in a lid is hardware."""
    from .board_bench import magnetic

    many = sum(magnetic(wired.record["devices"][called]["name"]) for called in wired.devices.values())
    mine = [place for place, leaf in leaves.items() if leaf.get("how") == "bought" and place not in wired.devices and re.search(r"\bmagnet\b", leaf["label"], re.I)]
    if not many or len(mine) != many:
        return leaves, things
    return {place: leaf for place, leaf in leaves.items() if place not in mine}, things + [{"name": leaves[place]["label"], "label": leaves[place]["label"], "meshes": leaves[place]["meshes"]} for place in mine]


def _dishes(leaves, things, own):
    """The parts and the things beside them, with a bowl or a glass that the design calls bought among the things: it is
    somebody's own, it is set in at the end and lifted out to be washed, and nobody screws it on like hardware."""
    mine = {place: found[0] for place, leaf in leaves.items() if leaf.get("how") == "bought" and place not in own and (found := DISH.search(leaf["label"]))}
    return {place: leaf for place, leaf in leaves.items() if place not in mine}, things + [{"name": f"Your {name.lower()}", "label": leaves[place]["label"], "meshes": leaves[place]["meshes"]} for place, name in mine.items()]


def _whole_hinges(leaves):
    """The parts with every moving leaf in the hinge it comes with. It is drawn by itself so that it turns with the door, and
    in the shop and in somebody's hand the hinge is one thing."""
    mine = {place: _span(leaf["meshes"]) for place, leaf in leaves.items() if leaf.get("how") == "bought" and HINGE.search(leaf["label"])}
    along = [place for place in mine if making.ALONG.search(leaves[place]["label"])]
    whole = [place for place in mine if place not in along]
    if not along or not whole:
        return leaves
    out = {place: leaf for place, leaf in leaves.items() if place not in along}
    for place in along:
        low, high = mine[place]
        hinge = min(whole, key=lambda p: np.linalg.norm(np.maximum(0, np.maximum(mine[p][0] - high, low - mine[p][1]))))
        out[hinge] = {**out[hinge], "meshes": out[hinge]["meshes"] + leaves[place]["meshes"], "reaches": (*out[hinge].get("reaches", ()), place.split(".")[0] + ".")}
    return out


def _holds_by_shape(leaves):
    """Marks what holds others together in a design that doesn't say so, by its shape: several alike, small, long and round,
    and in two other pieces for most of their length, and the nuts and washers on them. A design from before `made()` has its
    screws as pieces like any other, and they came first, into empty air. They keep their names, and nothing calls them bought."""
    plain_ones = {place: leaf for place, leaf in leaves.items() if "how" not in leaf and "cell" not in leaf and not leaf.get("threads")}
    if len(plain_ones) < 5:
        return False
    sizes = {place: _size(leaf["meshes"]) for place, leaf in leaves.items()}
    small = {place: leaf for place, leaf in plain_ones.items() if sizes[place] < 0.3 * max(sizes.values())}
    kinds = []
    for place, leaf in small.items():
        volume = alike._volume(leaf["meshes"])[0]
        kind = next((kind for kind in kinds if abs(kind["volume"] - volume) <= alike.VOLUME * max(volume, kind["volume"])), None)
        if kind is None:
            kinds.append(kind := {"volume": volume, "places": []})
        kind["places"].append(place)
    several = [kind["places"] for kind in kinds if len(kind["places"]) >= SEVERAL_ALIKE]
    screws = {}
    for places in several:
        lines = {place: line for place in places if (line := _round(leaves[place]["meshes"])) and line[2] > 1.5}
        if len(lines) < SEVERAL_ALIKE:
            continue
        held = {place: _stuck_in(leaves, sizes, place, line) for place, line in lines.items()}
        if sum(len(on) > 1 for on in held.values()) > len(places) / 2:  # one of them can end in a single piece
            screws.update({place: lines[place] for place, on in held.items() if on})
    if not screws:
        return False
    for places in several:
        if places[0] in screws:
            continue
        on = [place for place in places if any(_round(leaves[place]["meshes"], axis) and _on_line(leaves[place]["meshes"], at, axis) and sizes[place] < sizes[screw] * 1.05 for screw, (at, axis, _) in screws.items())]
        if len(on) == len(places):
            for place in on:
                leaves[place]["holds"] = "nut"
    for place in screws:
        leaves[place]["holds"] = "screw" if _head(np.concatenate([mesh.vertices for _, mesh in leaves[place]["meshes"]]) - screws[place][0], screws[place][1]) else "pin"
    return True


SEVERAL_ALIKE = 3


def _round(meshes, axis=None):
    """(its middle, the line it turns round, how many times as long as wide it is) for what is round, or six-sided like a nut, or None.
    With an `axis`, only round that one."""
    verts = np.concatenate([mesh.vertices for _, mesh in meshes])
    middle = (verts.min(axis=0) + verts.max(axis=0)) / 2
    if axis is None:
        # The line a round thing turns round is the one it is slimmest or flattest along, however it lies.
        spread = np.linalg.eigh(np.cov((verts - verts.mean(axis=0)).T))[1].T
        lines = [*np.eye(3), *spread]
    else:
        lines = [axis]
    best = None
    for line in lines:
        side = np.cross(line, (1, 0, 0) if abs(line[0]) < 0.9 else (0, 1, 0))
        side = side / np.linalg.norm(side)
        turns = np.arange(24) * np.pi / 12
        flat = (verts - middle) @ np.stack([side, np.cross(line, side)], axis=1)
        reach = (flat @ np.stack([np.cos(turns), np.sin(turns)])).max(axis=0)
        across = reach + np.roll(reach, 12)
        if across.max() - across.min() > 0.16 * across.max():
            continue
        along = verts @ line
        slim = float(np.ptp(along) / max(across.max(), 1e-9))
        if best is None or slim > best[2]:
            at = middle + np.stack([side, np.cross(line, side)], axis=1) @ np.array([(reach[0] - reach[12]) / 2, (reach[6] - reach[18]) / 2])
            best = at, line, slim
    return best


def _on_line(meshes, at, axis):
    """Is its middle on this line?"""
    off = np.mean(_span(meshes), axis=0) - at
    return bool(np.linalg.norm(off - (off @ axis) * axis) < TOUCH)


def _stuck_in(leaves, sizes, place, line):
    """The bigger pieces round this for most of its length, or nothing when it stands free, like the rung of a ladder."""
    import trimesh

    at, axis, _ = line
    verts = np.concatenate([mesh.vertices for _, mesh in leaves[place]["meshes"]]) - at
    along = verts @ axis
    side = np.cross(axis, (1, 0, 0) if abs(axis[0]) < 0.9 else (0, 1, 0))
    side = side / np.linalg.norm(side)
    # Its shaft is the slim part. A plain dowel has corners at its two ends only.
    far = np.linalg.norm(verts - np.outer(along, axis), axis=1)
    wide = float(np.percentile(far[far > 0.2 * far.max()], 25)) + 0.05
    turns = np.arange(4) * np.pi / 2
    spots = np.array([at + axis * far + wide * (np.cos(turn) * side + np.sin(turn) * np.cross(axis, side)) for far in np.linspace(along.min(), along.max(), 14)[1:-1] for turn in turns])
    low, high = spots.min(axis=0) - TOUCH, spots.max(axis=0) + TOUCH
    out, near = [], np.zeros(len(spots), dtype=bool)
    for other, leaf in leaves.items():
        if sizes[other] <= sizes[place] * 1.05:
            continue
        mine = np.zeros(len(spots), dtype=bool)
        for _, mesh in leaf["meshes"]:
            if (mesh.bounds[0] > high).any() or (mesh.bounds[1] < low).any():
                continue
            corners = mesh.triangles[((mesh.triangles.min(axis=1) < high) & (mesh.triangles.max(axis=1) > low)).all(axis=1)]
            for n, spot in enumerate(spots) if len(corners) else ():
                mine[n] |= np.linalg.norm(trimesh.triangles.closest_point(corners, np.repeat(spot[None], len(corners), axis=0)) - spot, axis=1).min() < TOUCH * 1.5
            mine |= _within(mesh, spots)  # drawn right through a board that has no hole for it
        # Round it on all sides at one height: what only lies beside it doesn't hold it.
        if mine.reshape(-1, 4).all(axis=1).any():
            out.append(other)
            near |= mine
    return out if near.mean() > 0.6 else []


def _within(mesh, spots):
    """Which of these are inside a closed mesh: a line from each goes out through it an odd number of times."""
    way = np.array([0.36, 0.48, 0.8])  # along no edge that anybody draws
    out = np.zeros(len(spots), dtype=bool)
    near = np.flatnonzero(((spots > mesh.bounds[0]) & (spots < mesh.bounds[1])).all(axis=1))
    a, b, c = np.asarray(mesh.triangles).transpose(1, 0, 2)
    across = np.cross(way, c - a)
    whole = np.einsum("ij,ij->i", b - a, across)
    level = np.abs(whole) < 1e-12
    whole = np.where(level, 1.0, whole)
    for n in near:
        off = spots[n] - a
        u = np.einsum("ij,ij->i", off, across) / whole
        turned = np.cross(off, b - a)
        v, far = turned @ way / whole, np.einsum("ij,ij->i", c - a, turned) / whole
        out[n] = ((~level) & (u >= 0) & (v >= 0) & (u + v <= 1) & (far > 0)).sum() % 2 == 1
    return out


def _holding(leaf):
    """Is this hardware: bought, or by its shape what holds others together?"""
    return leaf.get("how") == "bought" or "holds" in leaf


def _in_reach(leaves, own=()):
    """What is bought and goes on with something bigger, as hardware: {place: item}. A screw
    waits for the last piece it holds, and a caster goes on with the piece it is fixed to. A
    bought thing that touches nothing bigger is a piece of its own, like a tabletop, and so is
    one that several pieces hold, like a circuit board, or one of `own`: a thing with wires has a place of its own in the
    order, and the screws that hold it wait for it."""
    sizes = {place: _size(leaf["meshes"]) for place, leaf in leaves.items()}
    fastener = {place: "holds" in leaf or bool(FASTENS.search(leaf["label"].lower())) for place, leaf in leaves.items()}
    held = {place: on for place, on in _touched(leaves, sizes, own).items() if place not in own and (fastener[place] or len(on) == 1 or SITS.search(leaves[place]["label"].lower()))}

    def standing(place):
        """The pieces it is really on: a nut on a bolt is where the bolt is."""
        return {q for p in held[place] for q in (standing(p) if p in held else [p])}

    out = {}
    for place in sorted(held, key=sizes.get, reverse=True):
        leaf, on = leaves[place], sorted(standing(place), key=lambda p: -sizes[p])
        fastens = fastener[place]
        # A nut comes off the end of its bolt, whatever else is around it.
        bolt = next((out[p] for p in held[place] if p in out and out[p]["fastens"]), None)
        way, mouth = _way_in(leaf, [m for p in held[place] for m in leaves[p]["meshes"]], bolt and bolt["way"], fastens)
        if fastens and bolt is None and len(on) > 1 and not TAPE.search(leaf["label"]):  # tape has no head, and both sides hold it
            # A seat that lies over a screw's head touches it and isn't held by it: the screw is in before the seat covers it.
            over = lambda p: min(float((m.vertices @ -way).min()) for _, m in leaves[p]["meshes"]) > mouth @ -way - 0.3  # noqa: E731, B023
            on = [p for p in on if not over(p)] or on
        # A hinge goes on one of the two pieces it joins with the screws of that side. The other piece waits for the hinge.
        hinge = next((p for p in held[place] if p in out and HINGE.search(leaves[p]["label"])), None) if fastens else None
        if hinge and (own_piece := [p for p in held[place] if p not in held]):
            on = list(dict.fromkeys([*own_piece, out[hinge]["piece"]]))
        # The piece its head is in, which it comes out of and which comes off the same way.
        just = mouth + way * 2
        head = min(on, key=lambda p: min(np.linalg.norm(np.maximum(0, np.maximum(m.bounds[0] - just, just - m.bounds[1]))) for _, m in leaves[p]["meshes"]))
        if not fastens and HINGE.search(leaf["label"]):
            on = [head]
        out[place] = {
            "name": leaf["label"], "kind": "bought", "fastens": fastens, "piece": head, "through": on,
            "mouth": mouth, "way": way, "mesh": leaf["meshes"][0], "meshes": leaf["meshes"],
            **({"glued": leaf["glued"]} if "glued" in leaf else {}), **({"holds": leaf["holds"]} if "holds" in leaf else {}),
            "place": place, "by": [p for p in held[place] if p in held],
            **({"hinge": out[hinge]} if hinge else {}),
        }
    return out


def _afterwards(item, whole, block, joins):
    """Does this go on once the smaller assembly `whole` is built? What the design adds to it from outside does, like the
    tray under a stand or the ball in a maze, when nothing is fastened to it and it still gets to its place."""
    if item.get("fastens", True) or "place" not in item or item["place"].split(".")[0] == whole or any(item["place"] in other.get("by", ()) for other in joins):
        return False
    return any(not way["it", "all"] for way in _in_the_way({"it": {"meshes": item["meshes"]}, "all": block}, list(np.eye(3))))


def _touched(leaves, sizes, own=()):
    """{place: the bigger ones it touches} for everything bought, or the nearest when it stands just
    off. Left out when there is none. Tape is often as big as the sensor it holds, one of `own`."""
    bought = [place for place, leaf in leaves.items() if _holding(leaf)]
    boxes = {place: _span(leaf["meshes"]) for place, leaf in leaves.items()}
    if bought:
        between.ready([leaf["meshes"] for leaf in leaves.values()])

    def far(place, others):
        """{other: how far it is from there, in mm, NEAR at the most}."""
        one, its = between.closed(leaves[place]["meshes"]), {p: between.closed(leaves[p]["meshes"]) for p in others}
        known = [p for p, solid in its.items() if solid is not None] if one is not None else []
        out = dict(zip(known, between.apart(one, [its[p] for p in known], NEAR).tolist())) if known else {}
        for p in others:
            if p not in out:  # a shape that does not close as a mesh still has its box
                (low, high), (others_low, others_high) = boxes[place], boxes[p]
                out[p] = float(np.linalg.norm(np.maximum(0, np.maximum(others_low - high, low - others_high))))
        return {p: out[p] for p in others}

    out = {}
    for n, place in enumerate(bought, 1):
        progress.say("ordering", None, n, len(bought))
        low, high = boxes[place]
        # A screw drawn in a drawer holds the drawer together, however close the case it runs in comes.
        inside = place.split(".")[0] + "." if "." in place else ""
        by = [p for p in leaves if (p.startswith(inside) or inside in leaves[p].get("reaches", ())) and (sizes[p] > sizes[place] * 1.05 or p in own and TAPE.search(leaves[place]["label"])) and (boxes[p][0] < high + NEAR).all() and (boxes[p][1] > low - NEAR).all()]
        gaps = far(place, by)
        touched = [p for p in by if gaps[p] < TOUCH]
        if not touched and by:
            near = min(gaps, key=gaps.get)
            touched = [near] if gaps[near] < NEAR else []
        if not touched and own and TAPE.search(leaves[place]["label"]) and (rest := [p for p in leaves if p not in bought or p in own]):
            # Between a magnet and a lid, which are only shown: tape is still no piece with a step of its own.
            touched = [min(rest, key=lambda p: np.linalg.norm(np.maximum(0, np.maximum(boxes[p][0] - high, low - boxes[p][1]))))]
        if touched:
            out[place] = touched
    return out


def _head(verts, axis):
    """Which end of a screw or a bolt has the head: 1 along `axis`, -1 against it, 0 for neither."""
    along = verts @ axis
    wide = np.linalg.norm(verts - np.outer(along, axis), axis=1)
    reach = np.ptp(along) * 0.1
    top, bottom = wide[along > along.max() - reach].max(), wide[along < along.min() + reach].max()
    return 0 if max(top, bottom) < min(top, bottom) * 1.2 else 1 if top > bottom else -1


def _way_in(leaf, around, out=None, headed=False):
    """(way, mouth): which way a bought thing goes in, and where. It came from the side it has
    the least far to go to be clear of what it sits in: a screw along itself, a caster from below.
    One with a head comes out on the side of its head, and never across itself."""
    low, high = _span(around)
    verts = np.concatenate([m.vertices for _, m in leaf["meshes"]])
    best = None if out is None else (0, out)
    axes = [np.array(a, dtype=float) for a in ((0, 0, 1), (1, 0, 0), (0, 1, 0), *leaf.get("axes", ()))] if out is None else []
    if headed:
        # One that leans a little has its head at the end of a straight line beside it too. Its own is the one it is slimmest along.
        about = verts - verts.mean(axis=0)
        slim = lambda axis: np.linalg.norm(about - np.outer(about @ axis, axis), axis=1).max()  # noqa: E731
        axes = sorted((axis for axis in axes if _head(about, axis)), key=slim)[:1] or axes
    for axis in axes:
        along = verts @ axis
        corners = np.array([[x, y, z] for x in (low[0], high[0]) for y in (low[1], high[1]) for z in (low[2], high[2])]) @ axis
        ends = [(axis, corners.max() - along.min()), (-axis, along.max() - corners.min())]
        if headed and (head := _head(verts - verts.mean(axis=0), axis)):
            ends = [(axis * head, min(far for _, far in ends))]
        for out, far in ends:
            if best is None or far < best[0] - 0.5:
                best = far, out
    out = best[1]
    middle = (verts.min(axis=0) + verts.max(axis=0)) / 2
    return -out, middle + out * ((verts @ out).max() - middle @ out)


def _hardware(name, row, mesh):
    return {**row, "mouth": np.array(row["mouth"]), "way": np.array(row["way"]), "mesh": ("hardware-steel" if name == "context" else name, mesh)}


def outdated(glb_bytes):
    """Was this GLB made before a build said which part and which screw each mesh is?"""
    return any("kind" not in row and ("@" in name or name.startswith(("hardware-", "piece-"))) for name, row, _ in _rows(glb_bytes))


def hardware_picture(item):
    """One screw or insert by itself, standing the way it is held, as a GLB."""
    import trimesh

    # A screw a keyhole hangs on goes in head first, and is still held head up.
    out = item["way"] if item.get("seat") == "keyhole" else -item["way"]
    stood = [(name, mesh.copy()) for name, mesh in _of([item])]
    for _, mesh in stood:
        mesh.apply_transform(trimesh.geometry.align_vectors(out, (0, 0, 1)))
    return _scene(stood)


def _comes_last(item, thing, way):
    """Does this tape go over a thing that is in its place already? Then it comes off towards the eye without it."""
    from . import way_in

    tape, solid = way_in.solid(_of([item])), way_in.solid([m for m in thing if "-paint" not in m[0]])
    return tape is not None and solid is not None and seat.travel(tape, [solid], way) == float("inf")


def _of(items):
    """What `items` are drawn with. A bought thing can come in several colors."""
    return [mesh for item in items for mesh in item.get("meshes") or [item["mesh"]]]


def plain(name):
    """A hardware name with a plain x in place of the multiplication sign. A count before
    one is written 2x, or a pair of magnets reads "2 x 6 x 2 mm"."""
    return name.replace("×", "x")


def _scene(meshes):
    """(node name, mesh) pairs as something to draw. The pictures of a plan share their
    meshes: written out, each step's copy of everything before it came to hundreds of
    megabytes for a big assembly."""
    return raster.Shot(meshes)


def _moved(meshes, by):
    out = []
    for name, mesh in meshes:
        mesh = mesh.copy()
        mesh.apply_translation(by)
        out.append((name, mesh))
    return out


def _size(meshes):
    low, high = _span(meshes)
    return float(np.linalg.norm(high - low))


# ---- what is in the build ----


def _leaves(glb_bytes):
    """Every part in the build, by the place it has in it, and the things beside them:
    {place: {name, meshes, ...}}, [{name, meshes}]."""
    leaves, things, paint = {}, [], {}
    for node, row, mesh in _rows(glb_bytes):
        if row.get("painted"):  # only drawn, and never measured with. On scenery it would be a thing of its own
            if row["kind"] == "part":
                paint.setdefault(row["piece"], []).append((node, mesh))
        elif row.get("kind") == "part":
            leaf = leaves.setdefault(row["piece"], {**row, "meshes": []})
            leaf["meshes"].append((node, mesh))
        elif row.get("kind") == "shown":
            if not row.get("scan"):
                things.append({"name": row.get("name") or "", "meshes": [(THING, mesh)], "rests": True})
        elif row.get("kind") == "obstacle":
            look = mesh.metadata.get("look") or {}
            things.append({"name": row["name"], "meshes": [(f"color-{look['color'][1:]}-0" if "color" in look else THING, mesh)]})
        elif "way" not in row and node != "context":
            # A part on its own: every node that is neither metal nor scenery is it.
            leaves.setdefault("", {"name": None, "meshes": []})["meshes"].append((node, mesh))
    for place in paint.keys() & leaves.keys():
        leaves[place]["paint"] = paint[place]
    leaves = _printed_in_place(leaves)
    # In the order the assembly placed them; a GLB's own order is its graph's.
    return {place: leaves[place] for place in sorted(leaves, key=lambda p: [int(n) for n in p.split(".") if n])}, things


def _printed_in_place(leaves):
    """The leaves with every set that leaves the printer in its place as one of them."""
    out = {}
    for place, leaf in leaves.items():
        if "in_place" not in leaf:
            out[place] = leaf
            continue
        at, name = leaf["in_place"]
        whole = out.setdefault(at, {"name": name or None, "piece": at, "meshes": [], "snaps": [], "clicks": [], "threads": [], "axes": [], "made": []})
        for key in ("meshes", "snaps", "clicks", "threads", "made"):
            whole[key] = whole[key] + (leaf.get(key) or [])
        if "." in at:
            whole["within"] = leaf["within"]
    return out


def _called(leaves, named, title):
    """Gives each leaf a `label` to print on the page, the same for two only when they are
    the same print: ones that differ are "Shelf A" and "Shelf B". What is not printed was
    named and told apart by its build."""
    for leaf in leaves:
        if "how" in leaf:
            leaf["label"] = leaf["called"]
    taken = {leaf["label"] for leaf in leaves if "how" in leaf}
    leaves = [leaf for leaf in leaves if "how" not in leaf]
    for n, leaf in enumerate(leaves, 1):
        name = leaf["name"]
        leaf["label"] = leaf["drawn"] if "drawn" in leaf else f"Piece {n}" if "cell" in leaf else title if name is None else named(name) if name else "Piece"
        if leaf["label"] in taken:
            leaf["label"] += " (printed)"
    letter(leaves, lambda a, b: (a["name"], a.get("made")) == (b["name"], b.get("made")))


def _same_build(a, b):
    """Are these two smaller assemblies made of the same parts, the same way apart?"""
    def makeup(block):
        centers = [np.mean([m.centroid for _, m in leaf["meshes"]], axis=0) for leaf in block["leaves"].values()]
        far = np.linalg.norm(centers - np.mean(centers, axis=0), axis=1)
        return sorted(zip((leaf["label"] + "".join(row["glue"] for row in leaf.get("glued", ()) if not row["to"] or set(row["to"]) & set(block["leaves"])) for leaf in block["leaves"].values()), far))

    one, other = makeup(a), makeup(b)
    if [label for label, _ in one] != [label for label, _ in other] or not np.allclose([far for _, far in one], [far for _, far in other], atol=0.5):
        return False
    return alike.turns_into(*(alike.points(block, block["held"]) for block in (a, b)))  # as far apart in a mirror, and not the same


def _blocks(leaves, things, named, boards=(), bought=()):
    """What each step moves as one: a part, or a smaller assembly built before it. A thing
    the build was shown with is a block too, once it has a name a person could read. An assembly that holds the wired
    `boards` is no step of its own: its pieces go together with their wires on, like in any case. `bought` is the hardware."""
    blocks, opened = {}, {board.split(".")[0] for board in boards if "." in board}
    for place, leaf in leaves.items():
        whole = place.split(".")[0]
        if whole in opened:
            whole = ".".join(place.split(".")[:2])
        block = blocks.setdefault(whole, {"leaves": {}, "label": leaf["label"], "thing": False})
        block["leaves"][place] = leaf
        if "within" in leaf and len(block["leaves"]) > 1:
            block["label"] = named(leaf["within"]) if leaf["within"] else "Set"
    for block in blocks.values():
        block["held"] = [item for item in bought if all(place in block["leaves"] for place in item["through"])]
    letter([block for block in blocks.values() if len(block["leaves"]) > 1], _same_build)
    for n, thing in enumerate(things):
        if thing["name"] not in ("", "an obstacle"):  # what obstacle() calls one nobody named
            blocks[f"thing{n}"] = {"leaves": {f"thing{n}": thing}, "label": thing["name"], "thing": True}
    for block in blocks.values():
        block["meshes"] = [m for leaf in block["leaves"].values() for m in leaf["meshes"]]
        if len(block["leaves"]) == 1 and (out := next(iter(block["leaves"].values())).get("turns")):
            block["turns"] = np.array(out)
    return blocks


def _on_the_table(blocks, boards):
    """The boards that are wired together already, as one thing."""
    mine = [i for i, b in blocks.items() if set(boards) & set(b["leaves"])]
    if len(mine) < 2:
        return blocks
    one = {"leaves": {p: leaf for i in mine for p, leaf in blocks[i]["leaves"].items()}, "label": "boards", "thing": False, "wired": True, "meshes": [m for i in mine for m in blocks[i]["meshes"]]}
    return {i: one if i == mine[0] else b for i, b in blocks.items() if i not in mine[1:]}


# ---- what comes off, and which way ----


def _in_the_way(blocks, axes):
    """{(p, q): how much of the smaller one's outline catches} for each way out, +axis then
    -axis: along each, p meets q where, in one pixel, p starts below where q ends. A press
    fit and the facets of a curve only graze, a line of pixels with no middle to it, and
    that is nothing; a rod's wall is a small share of a long rod, and it does stop it."""
    ids = list(blocks)
    met = once("way", lambda: between._met(blocks, axes), *(b["meshes"] for b in blocks.values()), tuple(float(n) for axis in axes for n in axis))
    out = [{(p, q): 0.0 for p in ids for q in ids if p != q} for _ in range(2 * len(axes))]
    for d, p, q, share in met:
        out[int(d)][ids[int(p)], ids[int(q)]] = share
    return out


def _snaps_into(a, b):
    """Does a catch on either of these sit against the other?"""
    import trimesh

    for one, other in ((a, b), (b, a)):
        marks = np.array([mark for leaf in one["leaves"].values() for mark in leaf.get("snaps") or ()])
        for _, mesh in other["meshes"] if len(marks) else ():
            near = marks[((marks > mesh.bounds[0] - 1) & (marks < mesh.bounds[1] + 1)).all(axis=1)]
            for mark in near:
                at = trimesh.triangles.closest_point(mesh.triangles, np.repeat(mark[None], len(mesh.faces), axis=0))
                if np.linalg.norm(at - mark, axis=1).min() < 1.2:
                    return True
    return False


def _meet(a, b):
    """How two parts hold each other: "thread" when both were given one of a size, "snap",
    "teeth" for gears side by side, or None."""
    (alow, ahigh), (blow, bhigh) = _span(a["meshes"]), _span(b["meshes"])
    if not ((alow < bhigh).all() and (blow < ahigh).all()):
        return None
    sizes = [{tuple(t) for leaf in x["leaves"].values() for t in leaf.get("threads") or ()} for x in (a, b)]
    if sizes[0] & sizes[1]:
        return "thread"
    if _snaps_into(a, b):
        return "snap"
    toothed = all(any(leaf.get("teeth") and not leaf["threads"] for leaf in x["leaves"].values()) for x in (a, b))
    if toothed:
        # Side by side, not a sun gear and the ring it never reaches: some corner of one by one of the other.
        near, far = (np.unique(np.concatenate([m.vertices for _, m in x["meshes"]]).round(1), axis=0) for x in (a, b))
        near = near[((near > blow - 2) & (near < bhigh + 2)).all(axis=1)]
        if any(np.linalg.norm(far - corner, axis=1).min() < 2 for corner in near):
            return "teeth"
    return None


def _order(blocks, place, screws):
    """The steps after `place` is there, as `_taken_apart` has them. Pieces of one name come off together, and the two ends of a
    shelf then leave no way in for the rail between them, and a screw may end up under what came before it. Then it is worked out again, with
    each piece by itself and with what lies on a screw after it, and that order counts when nothing is wrong with it. One that is right stays as it is."""
    asked, covered = {}, _covered(blocks, screws)

    def wrong(steps):
        """(how many pieces have no way in, how many lie on a screw before it is there)"""
        if steps is None:
            return 2, 0
        at = {**dict.fromkeys(place, -1), **{i: n for n, step in enumerate(steps) for i in step["ids"]}}
        return sum(step["tilt"] and not step.get("how") for step in steps), sum(at[q] <= at[p] for p, q in covered)

    steps = _taken_apart(blocks, place, screws, (), asked)
    if not any(wrong(steps)):
        return steps
    twice = len({b["label"] for b in blocks.values()}) < len(blocks)
    for named, heads in itertools.product((True, False) if twice else (True,), ((), covered) if covered else ((),)):
        if (named, heads) != (True, ()) and not any(wrong(other := _taken_apart(blocks, place, screws, heads, asked, named, or_none=True))):
            return other
    return steps


def _covered(blocks, screws):
    """{(a piece, another)} for each screw whose head the other lies on: the piece is fastened first. What goes in a circle is left out, because no
    order helps there, and the build says so (`wood._circle`). Only right at the head counts: a caster stands over nobody else's screws."""
    home = {place: i for i, block in blocks.items() for place in block["leaves"]}
    ids = [i for i, block in blocks.items() if not block["thing"]]
    if not ids or not screws:
        return set()
    lows, highs = (np.array(ends).reshape(-1, 3) for ends in zip(*(_span(blocks[i]["meshes"]) for i in ids)))
    after = set()
    for item in screws:
        if item.get("name") and TAPE.search(item["name"]):
            continue
        mine = {home[p] for p in item.get("through", ()) if p in home}
        reach = np.array([item["mouth"] - item["way"] * AT_HEAD, item["mouth"]])
        low, high = reach.min(axis=0) - 8, reach.max(axis=0) + 8
        for n in np.flatnonzero(((lows < high) & (low < highs)).all(axis=1)) if mine else ():
            if (q := ids[n]) not in mine and _shut_off(item, blocks[q]["meshes"], near=AT_HEAD):
                after |= {(p, q) for p in mine}
    return {(p, q) for p, q in after if not reached(after, q, p)}


def reached(edges, start, end):
    """Is there a way from one to the other along these pairs?"""
    seen, todo = {start}, [start]
    while todo:
        here = todo.pop()
        for a, b in edges:
            if a == here and b not in seen:
                seen.add(b)
                todo.append(b)
    return end in seen


def _taken_apart(blocks, place, screws, covered, asked, named=True, or_none=False):
    """The steps after `place` is there: [{ids, ways: {id: the way it came from}, tilt}], the first laid out and
    every later one put on. The finished thing is taken apart, always what it holds or else
    what sits highest of what can come off upwards or sideways, and the list turned round.
    What can only drop out underneath goes after that, and then the highest of what is caught.
    Nothing comes off before what it is `covered` by, pieces with one name come off together when they are `named`, `asked` keeps what
    was found out about a piece and what is round it, and with `or_none` there is no answer once something has no way out."""
    ids = list(blocks)
    # Straight up and across, then the way a leaning part leans and a slanted screw points.
    axes = [np.array(a, dtype=float) for a in ((0, 0, 1), (1, 0, 0), (0, 1, 0))]
    slants = [np.array(a) for b in blocks.values() for leaf in b["leaves"].values() for a in leaf.get("axes") or ()]
    clicks = {i: [np.array(a) for leaf in b["leaves"].values() for a in leaf.get("clicks") or ()] for i, b in blocks.items()}
    turns = {i: b["turns"] for i, b in blocks.items() if "turns" in b}
    for slant in [*slants, *itertools.chain(*clicks.values()), *turns.values(), *(item["way"] for item in screws)]:
        if len(axes) < 8 and all(abs(a @ slant) < 0.999 for a in axes):
            axes.append(slant)
    ways = [sign * axis for axis in axes for sign in (1, -1)]
    many, spot = len(ids), {i: n for n, i in enumerate(ids)}
    caught = np.zeros((len(ways), many, many))  # [way, piece, what it would meet]
    for d, found in enumerate(_in_the_way(blocks, axes)):
        for (p, q), share in found.items():
            caught[d, spot[p], spot[q]] = share
    spans = {i: _span(blocks[i]["meshes"]) for i in ids}
    lows, highs = (np.array(ends).reshape(-1, 3) for ends in zip(*spans.values())) if ids else (np.zeros((0, 3)),) * 2
    allowed = np.zeros((many, many))
    for n, p in enumerate(ids):
        for m in np.flatnonzero(((lows[n] < highs) & (lows < highs[n])).all(axis=1)):  # `_meet` says None of any other
            if m > n and (how := _meet(blocks[p], blocks[q := ids[m]])):
                allowed[n, m] = allowed[m, n] = CATCHES.get(how, 0)
                blocks[p].setdefault(how, set()).add(q)
                blocks[q].setdefault(how, set()).add(p)
    sizes = {i: _size(blocks[i]["meshes"]) for i in ids}
    # The screws a part holds the heads of come off it outwards, and so does the part.
    pulled = {i: {tuple(np.round(-s["way"], 2)) for s in screws if s["piece"] in blocks[i]["leaves"]} for i in ids}
    stopped = caught > allowed
    for i, out in turns.items():
        # A clip that turns behind a slot is caught every way, and comes out of its front once it is turned back.
        for d, way in enumerate(ways):
            stopped[d, spot[i]] = way @ out < 0.999
    for p, q in covered:
        stopped[:, spot[p], spot[q]] = True  # its screw can't be undone before that is off
    down, toward = np.array([way[2] < -0.7 for way in ways]), np.array(ways)
    known = [(bool(way[2] < -0.7), bool(way[2] < 0.7), tuple(np.round(way, 2))) for way in ways]
    kind = {i: b["label"] if named else i for i, b in blocks.items()}

    def forced(d, i, q):
        """Across the way these two click together. Rails a millimeter deep are too little to be seen in the way,
        so a sliding lid would seem to lift straight off."""
        ins = clicks[i] + clicks[q]
        return bool(ins) and q in blocks[i].get("snap", ()) and all(abs(ways[d] @ a) < 0.9 for a in ins)

    def best(i, left):
        """Every way out of `left` for this one, easiest first, as (how hard, whether it forces a snap, ...,
        which way): 0 is clear above or beside, 1 clear below, 2 and up catches on something."""
        here, me = np.array([spot[j] for j in left]), spot[i]
        low, high = lows[here].min(axis=0), highs[here].max(axis=0)
        others = here[here != me]
        snaps = [q for q in blocks[i].get("snap", ()) if q != i and spot[q] in others] if "snap" in blocks[i] else ()
        shut = stopped[:, me, others].any(axis=1).tolist()
        fars = (np.where(toward > 0, high - lows[me], highs[me] - low) * np.abs(toward)).sum(axis=1).tolist()
        found = []
        for d, (under, aside, name) in enumerate(known):
            rank = 2 + sum(share for share in caught[d, me, others].tolist() if share) if shut[d] else int(under)
            outward = shut[d] or under or name not in pulled[i]
            found.append((rank, any(forced(d, i, q) for q in snaps), outward, aside, round(fars[d], 1), d))
        return sorted(found)

    def together(same, found, left):
        """{id: way} for parts that come off in one step: one way for all of them when the
        rest leaves one clear, since a stack lifted whole never meets itself."""
        if len(same) > 1 and all(found[i][0][2] for i in same):
            rest = [i for i in left if i not in same]
            ranked = [best(i, [i, *rest]) for i in same]
            shared = set.intersection(*({d for rank, *_, d in ways_out if rank < 1} for ways_out in ranked))
            for *_, d in ranked[0]:
                if d in shared:
                    return {i: ways[d] for i in same}
        return {i: ways[found[i][0][-1]] for i in same}

    left, steps = [i for i in ids if i not in place], []
    # How many of what is still there stop each piece on each way. A piece that comes off is taken out of the count, so nobody
    # asks every pair again for each step: five hundred pieces took more than ten minutes that way.
    stops, shares, solids = stopped.sum(axis=2), caught.sum(axis=2), step_moves._Solids()
    while left:
        here = [spot[i] for i in left]
        free = stops[:, here] == 0
        ranks = np.where(free[~down].any(axis=0), 0, np.where(free[down].any(axis=0), 1, 2))
        found = {}
        if (easiest := int(ranks.min())) > 1:
            # Only those that catch on the least, give or take what rounding does to a sum.
            hard = shares[:, here].min(axis=0)
            found = {i: best(i, place + left) for i, much in zip(left, hard.tolist()) if much < hard.min() + 1e-6}
            easiest = min(ways_out[0][0] for ways_out in found.values())
        kinds = {}
        for i, rank in ((i, ways_out[0][0]) for i, ways_out in found.items()) if found else zip(left, ranks.tolist()):
            if rank == easiest:
                kinds.setdefault(kind[i], []).append(i)
        alone = len({kind[i] for i in left}) == 1
        ways_of = lambda some: found or {i: best(i, place + left) for i in some}  # noqa: B023, E731
        if len(left) == 1 or (alone and easiest < 1 and len(kinds[kind[left[0]]]) == len(left)):
            steps.append({"ids": left, "ways": together(left, ways_of(left), place + left), "tilt": False})
            break
        if easiest < 1:
            off = max(kinds.values(), key=lambda same: (blocks[same[0]]["thing"], round(min(spans[i][0][2] for i in same), 2), spot[same[0]]))
        elif easiest < 2:
            off = [min((i for same in kinds.values() for i in same), key=lambda i: sizes[i])]
        else:
            likely = sorted((i for same in kinds.values() for i in same), key=lambda i: -spans[i][0][2])
            # Nothing comes off straight. The one that gets out with a tilt or round a corner is next, and not only the highest.
            def out_of(i, tilts):
                here = [j for j in place + left if j != i]  # noqa: B023
                if asked.get((i, "held by"), i) in here:
                    return None
                among = i, frozenset(here)
                if among not in asked:
                    asked[among] = _room(blocks[i], [blocks[j] for j in here], solids)
                if (among, tilts) not in asked:
                    found = asked[among] and (way_in.with_tilt(asked[among], SIDES, TILTS) if tilts else way_in.without_tilt(asked[among], SIDES))
                    asked[among, tilts] = found and found.kind
                    if asked[among] and asked[among].holder is not None:
                        asked[i, "held by"] = [j for j in here if blocks[j]["meshes"]][asked[among].holder]
                return asked[among, tilts]

            # Round a corner before with a tilt: that is easier for a hand, and sooner found.
            off, how = next((([i], how) for tilts in (False, True) for i, how in _side_by_side(lambda i: out_of(i, tilts), likely) if how), ([likely[0]], None))  # noqa: B023
            if or_none and not how:
                return None
        if easiest < 1 and len(off) == 1 and len(left) == 2 and not place:
            # Nobody starts with a disk that leans in its stand and holds it up to put the stand round it. It goes into the stand from below.
            [stays] = [i for i in left if i not in off]
            if free[down][:, left.index(stays)].any() and _weight(blocks[stays]) < _weight(blocks[off[0]]) and _falls_over(blocks[stays]["meshes"]) and not _falls_over(blocks[off[0]]["meshes"]):
                off = [stays]
        last, ways_out = steps[-1] if steps else None, together(off, ways_of(off), place + left)
        if last and easiest < 2 and not last["tilt"] and kind[last["ids"][0]] == kind[off[0]]:
            # One of the same came off just before: a stack is one step, not one a piece.
            last["ids"] = off + last["ids"]
            last["ways"].update(ways_out)
            last["stack"] = True
        else:
            steps.append({"ids": off, "ways": ways_out, "tilt": easiest >= 2, **({"how": how} if easiest >= 2 and how else {})})
        left = [i for i in left if i not in off]
        gone = [spot[i] for i in off]
        stops -= stopped[:, :, gone].sum(axis=2)
        shares -= caught[:, :, gone].sum(axis=2)
    steps = steps[::-1]
    if turns and place:
        # What the clips hold is held flat against the board, from where they go in.
        out = next(iter(turns.values()))
        front = next((d for d, way in enumerate(ways) if way @ out > 0.999), None)
        for step in steps:
            step["ways"].update({i: out for i in step["ids"] if front is not None and i not in turns and not stopped[front, spot[i], [spot[j] for j in place]].any()})
    if steps:
        steps = _held(steps, blocks, place, lambda i, there, under=False: next(((ways[d], rank) for rank, *_, d in best(i, [i, *there]) if (rank <= 1 and down[d] if under else rank < 1)), None), screws)
    return steps


def _weight(block):
    return sum(abs(float(mesh.volume)) for _, mesh in block["meshes"])


def _falls_over(meshes):
    """Would this fall over if somebody put it on the table as it is? What it weighs has to be over what it stands on."""
    points = np.concatenate([mesh.vertices for _, mesh in meshes])
    on = points[points[:, 2] < points[:, 2].min() + 1][:, :2]
    weights = np.array([max(abs(float(mesh.volume)), 1e-9) for _, mesh in meshes])
    middle = (weights[:, None] * np.array([mesh.center_mass if mesh.is_watertight else mesh.bounds.mean(axis=0) for _, mesh in meshes])).sum(axis=0)[:2] / weights.sum()
    turns = np.arange(32) * np.pi / 16
    return bool((((on - middle) @ np.stack([np.cos(turns), np.sin(turns)])).max(axis=0) < 0).any())


def _side_by_side(ask, some, many=4):
    """(one, its answer) for each of these in order, so many of them asked at a time: the compiled part works while another one waits. Whoever takes only the
    first good one gets the same as one after the other."""
    some = list(some)
    if len(some) < 2:
        yield from ((one, ask(one)) for one in some)
        return
    with concurrent.futures.ThreadPoolExecutor(many) as pool:
        for n in range(0, len(some), many):
            # Each in a copy of what is set here, like who says stop.
            answers = [(one, pool.submit(contextvars.copy_context().run, ask, one)) for one in some[n : n + many]]
            yield from [(one, answer.result()) for one, answer in answers]


TILTS = 600  # of `way_in`'s looks, for the order alone: whoever tilts out does so within 213. The film looks longer for the one piece of its step
SIDES = [UP, *(sign * axis for axis in np.eye(3)[:2] for sign in (1, -1)), -UP]


def _room(block, others, solids):
    """This one among the others, to look for a way out of them, or None when one of them doesn't close. `solids` are kept for all of a plan."""
    piece, stands = solids.of(block["meshes"]), [solids.of(other["meshes"]) for other in others if other["meshes"]]
    return None if piece is None or any(solid is None for solid in stands) else way_in.Room(piece, stands, kept=solids.small)


def _held(steps, blocks, place, way_to, screws=()):
    """The steps with nothing left in the air. Two alike go on together, and the upper of two rails has
    nothing to be screwed to until the sides are up: it waits for the first piece it touches, when it
    can still get in there."""
    touch = {}
    for a, b in itertools.combinations(blocks, 2):
        touch[a, b] = touch[b, a] = _near(blocks[a], blocks[b]) and _gap_between(blocks[a]["meshes"], blocks[b]["meshes"]) < TOUCH
    low = {i: _span(block["meshes"])[0][2] for i, block in blocks.items()}
    floor = min((low[i] for i in low if i not in place), default=0.0)
    out, there, waiting = [], list(place), []
    if not place and (first := _begins(steps, blocks, touch, way_to, screws)):
        steps = first
    for step in steps:
        later = [i for other in steps[steps.index(step) + 1 :] for i in other["ids"]]
        rest = step["ids"]

        def reached(some, among):
            """These, and what holds on to them in this step."""
            for i in some:
                some += [q for q in among if q not in some and touch[i, q]]
            return some

        # Alike pieces that hold each other stay together, as long as one of them is on something that is there.
        held = [i for i in rest if any(touch[i, q] for q in there)]
        if len(there) == len(place):  # the first ones have nothing to hold on to, and a desk may be drawn a bit below them
            held = held or [i for i in rest if low[i] < floor + TOUCH] or list(rest)
        held = reached(held, rest)
        soon = reached(list(held), [*rest, *waiting])  # once a piece is there that waits itself, and will have something to hold on to
        # One that touches nothing now or later, like a drawer on its slides, stays where it was.
        loose = reached([i for i in rest if i not in held and (i in soon or any(touch[i, q] for q in later))], rest)
        # One that stands on the table is in no air, and what goes across it could keep it out later.
        if any(low[i] < floor + TOUCH and way_to(i, there + [q for q in [*held, *later, *waiting] if q != i]) is None for i in loose):
            loose = [i for i in loose if low[i] >= floor + TOUCH]
        if loose:
            waiting += loose
            step = {**step, "ids": [i for i in step["ids"] if i not in loose], "ways": {i: w for i, w in step["ways"].items() if i not in loose}}
        if step["ids"]:
            out.append(step)
        there = there + step["ids"]
        shut = []
        while (i := next((i for i in waiting if i not in shut and any(touch[i, q] for q in there)), None)) is not None:
            found = way_to(i, there)
            if found is None and later:
                shut.append(i)
                continue
            waiting.remove(i)
            out.append({"ids": [i], "ways": {i: found[0] if found else UP}, "tilt": found is None})
            there = there + [i]
    for i in waiting:
        out.append({"ids": [i], "ways": {i: UP}, "tilt": False})
    return out


def _begins(steps, blocks, touch, way_to, screws):
    """The steps with what carries the first ones in front, or None when they may stay: casters lie lowest and would come first,
    each alone on the floor with nothing between them. So the base begins, and they go on it once it is there, or at the very
    end when one of them covers the head of a screw that comes later."""
    before = list(steps[0]["ids"])
    for n, step in enumerate(steps[1:], 1):
        if len(step["ids"]) == 1 and all(touch[step["ids"][0], q] for q in before):
            break
        if any(touch[i, q] for i in step["ids"] for q in before):
            return None
        before += step["ids"]
    else:
        return None
    if n == 1 or any(_size(blocks[q]["meshes"]) > alike.SMALL * _size(blocks[step["ids"][0]]["meshes"]) for q in before):
        return None  # laid out in one step, like the legs of a table, they stand there as somebody would put them, and so does a side
    mine = {place for q in before for place in blocks[q]["leaves"]}
    own = [item for item in screws if mine & set(item["through"])]
    rest = [i for i in blocks if i not in before]
    covers = any(_shut_off(item, blocks[q]["meshes"], whole=True) for item in screws if not any(item is one for one in own) for q in before)
    last = covers and not any(touch[i, q] for one in steps[n + 1 :] for i in one["ids"] for q in before) and not any(_shut_off(item, blocks[i]["meshes"]) for item in own for i in rest)
    on = rest if last else step["ids"]
    # What lies under it comes from below: nobody slides a caster in under a cart that stands on the floor.
    floor = _span([m for i in on for m in blocks[i]["meshes"]])[0][2]
    ways = {q: _span(blocks[q]["meshes"])[1][2] < floor + TOUCH and way_to(q, on, under=True) or way_to(q, on) for q in before}
    if any(way is None for way in ways.values()):
        return None
    on = [{"ids": one["ids"], "ways": {q: ways[q][0] for q in one["ids"]}, "tilt": False} for one in steps[:n]]
    return [{**step, "tilt": False}, *([] if last else on), *steps[n + 1 :], *(on if last else [])]


_measured, MEASURED = {}, 20_000  # what two pieces are to each other, for as long as neither changes
_recalled, _asked = {}, None  # what is on disk of that for the design whose steps are made now, and what was asked for since, by `_name`


def once(name, what, *sides):
    """`what()`, kept under this name, for these sets of meshes, each measured once: a change to one piece of a design leaves the others as they
    were. A key is every point and face of theirs, so whatever moved is another one. `sides` can hold plain values too.

    The serve keeps these answers over an update (`step_moves.facts`), so `what` is in `between`, or says in `sides` which code it is."""
    key = name, *(side if isinstance(side, tuple) else tuple((hash(m.vertices), hash(m.faces)) for _, m in side) for side in sides)
    found = _measured.get(key)
    if found is None:
        if len(_measured) >= MEASURED:
            _measured.clear()
        found = _recalled.get(_name(key)) if _recalled else None
        found = _measured[key] = what() if found is None else found
    if _asked is not None:
        _asked[key] = found
    return found


def _name(key):
    return hashlib.blake2b(repr(key).encode(), digest_size=12).hexdigest()


def recall(known):
    """From here on the answers that `remembered` gave for this design count as well. After a restart the steps of a design of forty pieces took half a minute without them."""
    global _recalled, _asked
    _recalled, _asked = {name: _plain(value, back=True) for name, value in known.items()}, {}


def remembered():
    """Every answer that the steps made since `recall` asked for, as plain values."""
    global _recalled, _asked
    asked, _recalled, _asked = _asked or {}, {}, None
    return {_name(key): _plain(value) for key, value in list(asked.items())}


def _plain(value, back=False):
    if back:
        kind, inside = value if isinstance(value, list) else (None, value)
        return np.array(inside, dtype=float) if kind == "numbers" else tuple(_plain(one, back=True) for one in inside) if kind == "both" else inside
    if isinstance(value, np.ndarray):
        return ["numbers", value.tolist()]
    if isinstance(value, tuple):
        return ["both", [_plain(one) for one in value]]
    return value if isinstance(value, bool) else float(value)


def _gap_between(one, other):
    """How far apart two sets of meshes are, or 0 when nobody can say. Never more than it takes to not touch."""
    return once("gap", lambda: between._gap(one, other), one, other)


def _place(blocks, driven=()):
    """The wall, desk or pegboard the thing is put on, never something put on it: called
    one or bigger than any printed part, and under them all or a flat thing beside them. A cabinet or a desk over
    them is one when a screw among `driven` goes up into it: anything else up there only stands on the thing."""
    # Without the clips that reach behind it: a pegboard still stands behind what they hold.
    printed = [b["meshes"] for b in blocks.values() if not b["thing"] and "turns" not in b]
    if not printed:
        return []
    # A design that is all prints reads as it always did.
    places = PLACES if any("how" in leaf for b in blocks.values() for leaf in b["leaves"].values()) else PRINTED_PLACES
    low, high = _span([m for meshes in printed for m in meshes])
    out = []
    for i, block in blocks.items():
        called = places.search(block["label"].lower())
        if not block["thing"] or not (called or not block.get("said") and _size(block["meshes"]) > max(map(_size, printed))):
            continue
        ends = _span(block["meshes"])
        middle, across = np.mean(ends, axis=0), ends[1] - ends[0]
        beside = ((middle < low) | (middle > high))[:2].any() and (called or across.min() < across.max() / 4)
        over = middle[2] > high[2] and any(item["way"][2] > 0.7 and _reaches(item, block["meshes"]) for item in driven)
        if beside or middle[2] < low[2] or over:
            out.append(i)
    return out


def _shut_in(blocks, wall):
    """The things that nobody can take out of the finished thing, whichever way: the tea in a box with its lid on."""
    hard = [m for i, b in blocks.items() if not b["thing"] and i not in wall for m in b["meshes"]]
    things = {i: b for i, b in blocks.items() if b["thing"] and i not in wall}
    if not hard or not things:
        return set()
    ways = _in_the_way({**things, "all": {"meshes": hard}}, list(np.eye(3)))
    return {i for i in things if all(way.get((i, "all"), 0) for way in ways)}


def _by_itself(blocks, joins, wall):
    """The blocks with pieces as one that are glued or screwed to each other and to nothing else, and come off the rest in one: a lid and the lip under
    it. Glued together in their places, one after the other, they could be glued to the box as well."""
    pieces = [i for i, b in blocks.items() if not b["thing"] and i not in wall]
    home = {place: i for i in pieces for place in blocks[i]["leaves"]}
    ties = {(i, home[p]) for i in pieces for leaf in blocks[i]["leaves"].values() for row in leaf.get("glued", ()) for p in row["to"] if p in home}
    for item in joins:
        through = [home[p] for p in item["through"] if p in home] if item.get("fastens", True) else []
        ties |= set(zip(through, through[1:]))
    ties |= {(b, a) for a, b in ties}
    groups, seen = [], set()
    for i in pieces:
        if i not in seen:
            groups.append([q for q in pieces if reached(ties, i, q)])
            seen |= set(groups[-1])
    if len(groups) < 2 or all(len(some) < 2 for some in groups):
        return blocks
    base = max(groups, key=lambda some: sum(_weight(blocks[i]) for i in some))  # what the rest goes on or in, also when it stands on loose feet
    out, made = dict(blocks), []
    for some in groups:
        rest = [i for i in pieces if i not in some]
        if some is base or len(some) < 2 or any(len(blocks[i]["leaves"]) > 1 for i in some) or not any(_touching(blocks, i, rest) for i in some):
            continue
        whole = {"meshes": [m for i in some for m in blocks[i]["meshes"]]}
        ways = _in_the_way({"it": whole, "all": {"meshes": [m for i in rest for m in blocks[i]["meshes"]]}}, [UP, *np.eye(3)[:2]])
        if all(way.get(("it", "all"), 0) for n, way in enumerate(ways) if n != 1):  # 1 is down
            continue
        biggest = max(some, key=lambda i: _weight(blocks[i]))
        words = [re.findall(r"\w+", blocks[i]["label"].lower()) for i in some]
        name = " ".join(word for word in words[0] if all(word in other for other in words)) or blocks[biggest]["label"]
        block = {**whole, "leaves": {p: leaf for i in some for p, leaf in blocks[i]["leaves"].items()}, "label": name[:1].upper() + name[1:], "thing": False, "own": True}
        block["held"] = [item for item in joins if item["through"] and all(p in block["leaves"] for p in item["through"])]
        made.append(block)
        out = {(biggest if i == some[0] else i): (block if i == some[0] else b) for i, b in out.items() if i == some[0] or i not in some}
    letter(made, _same_build)
    return out


def _only_shown(blocks, joins):
    """The things that are no step: nothing holds them, and no part goes on after them. What a lid shuts in or a
    screw goes into has to be there in time, and the headphones on a finished shelf don't. Also the steps without
    them, or None when nobody had to work those out."""
    place = _place(blocks)
    things = {i for i, b in blocks.items() if b["thing"] and i not in place}
    looks = things - {i for item in joins for i in item["through"]}
    if not looks or len(blocks) - len(things) - len(place) < 2:
        return looks, None
    steps = _order(blocks, place, _driven(joins))
    last = itertools.takewhile(lambda step: things.issuperset(step["ids"]), reversed(steps))
    looks = looks.intersection(i for step in last for i in step["ids"])
    return looks, [step for step in steps if not looks.issuperset(step["ids"])]


def goes_on_last(glb, source):
    """The names of what the last step puts on the finished thing, one for each. Nothing for a design without steps."""
    try:
        with progress.heard(lambda what: None):
            return assembly_plan(glb, "", str, source=source, last_only=True)
    except Nothing:
        return []


def _driven(joins):
    """What a part is screwed down with, whose heads say which way it came."""
    return [item for item in joins if item["kind"] == "screw" or item.get("fastens")]


def _order_pieces(blocks):
    """The steps for one part cut for the bed: along each row, each piece on from the
    side its neighbour is not on, or from above when the joint is a tongue."""
    cells = {i: tuple(next(iter(b["leaves"].values())).get("cell") or (0, 0)) for i, b in blocks.items()}
    steps, seen = [], set()
    for cell in sorted(set(cells.values()), key=lambda c: (c[1], c[0])):
        ids = [i for i in blocks if cells[i] == cell]
        joint = next(iter(blocks[ids[0]]["leaves"].values())).get("joint")
        way = UP if joint in ("dovetail", "puzzle") else np.array([1.0, 0, 0]) if (cell[0] - 1, cell[1]) in seen else np.array([0, 1.0, 0])
        steps.append({"ids": ids, "ways": {i: way for i in ids}, "tilt": False, "joint": joint})
        seen.add(cell)
    return steps


# ---- where each screw goes, and drawing it ----


def _through(item, meshes, end=False):
    """Does this screw or pin pass through these meshes? It does when there is wall on
    both sides of it somewhere along its length: a hole, or a slot however long. With `end`,
    only its last quarter counts, and only wall that its thread can bite in."""
    import trimesh

    way = item["way"]
    body = item["mesh"][1].vertices - item["mouth"]
    along = body @ way
    if end:
        body = body[along > along.max() - np.ptp(along) / 4]
        along = body @ way
    radius = np.linalg.norm(body - np.outer(along, way), axis=1).max() + 0.6
    # From just under the top of the head, which a cap over it may rest on.
    line = item["mouth"] + np.outer(np.linspace(along.min() + 0.3, along.max(), max(12, int(np.ptp(along)))), way)
    side = np.cross(way, (0, 0, 1) if abs(way[2]) < 0.9 else (1, 0, 0))
    low, high = line.min(axis=0) - radius, line.max(axis=0) + radius
    for _, mesh in meshes:
        if (mesh.bounds[0] > high).any() or (mesh.bounds[1] < low).any():
            continue
        near = mesh.triangles
        near = near[((near.min(axis=1) < high) & (near.max(axis=1) > low)).all(axis=1)]
        for point in line if len(near) else ():
            off = trimesh.triangles.closest_point(near, np.repeat(point[None], len(near), axis=0)) - point
            far = np.linalg.norm(off, axis=1)
            # Only wall level with this point: a face across the screw's end is not round it.
            off = off[(np.abs(off @ way) < 0.05) & (far > 0.1) & (far < radius)]
            angles = np.sort(np.arctan2(off @ np.cross(way, side), off @ side))
            if len(angles) > 1 and np.diff(angles, append=angles[0] + 2 * np.pi).max() < np.pi + 0.1:
                return True
    return False




def _shut_off(item, meshes, whole=False, near=None):
    """Does any of these meshes stand between a screwdriver and this screw's head? A loose wire doesn't: it is bent aside.
    With `whole`, does any lie over a bit of the head, so that the screw itself can't get in any more? With `near`, only what is that close to it."""
    hard = [(name, mesh) for name, mesh in meshes if not mesh.metadata.get("wire")]
    head, where = _of([item]) if whole else (), tuple(float(n) for n in (*item["way"], *item["mouth"]))
    if near:
        return once("over", lambda: between._stands_before(item["way"], item["mouth"], hard, head, near), hard, head, (*where, float(near)))
    return once("shut", lambda: between._stands_before(item["way"], item["mouth"], hard, head), hard, head, where)


def _behind(blocks, joins, hung):
    """The pieces that have to be on the wall before the others go on, or none: shelves that hang on a panel cover the
    screws it is fastened to the wall with. What screws join to that panel is part of it."""
    ones = {i: b for i, b in blocks.items() if not b["thing"]}
    held = {i for i, b in ones.items() if any(_through(item, b["meshes"]) for item in hung)}
    while more := {i for item in joins if len(own := {i for i, b in ones.items() if set(item["through"]) & set(b["leaves"])}) > 1 and own & held for i in own} - held:
        held |= more
    front = [b for i, b in ones.items() if i not in held and any(_shut_off(item, b["meshes"]) for item in hung)]
    return [i for i in blocks if i in held] if held and front else []


def _reaches(item, meshes):
    """Does this screw end inside these meshes' box? A bought thing is drawn as a plain
    shape, with no hole for it."""
    tip = item["mouth"] + item["way"] * ((item["mesh"][1].vertices - item["mouth"]) @ item["way"]).max()
    return any(((tip > m.bounds[0] + 1) & (tip < m.bounds[1] - 1)).all() for _, m in meshes)


def _owned(item, leaves):
    """The place of the part a piece of hardware is in: its own, or for one that no placed
    part carries, the part nearest its hole."""
    if item["piece"] in leaves:
        return item["piece"]
    if (whole := next((p for p in leaves if item["piece"].startswith(f"{p}.")), None)) is not None:
        return whole  # a piece of something printed in place
    gaps = {place: min(np.linalg.norm(m.vertices - item["mouth"], axis=1).min() for _, m in leaf["meshes"]) for place, leaf in leaves.items()}
    return min(gaps, key=gaps.get)


def _flat_on(item, meshes):
    """This piece of tape as somebody puts it on these: with its flat side, from where it lies."""
    (low, high), thing = _span(_of([item])), np.mean(_span(meshes), axis=0)
    flat = np.eye(3)[int(np.argmin(high - low))]
    way = flat * (float(np.sign((thing - (low + high) / 2) @ flat)) or 1.0)
    return {**item, "way": way, "mouth": (low + high) / 2 - way * float((high - low) @ flat) / 2}


def _pulled(item, around, size):
    """A piece of hardware drawn clear of the part it goes in, with a dashed line to its hole."""
    import trimesh

    out = -item["way"]
    low, high = _span(around)
    # How far the hole's mouth is from leaving the part's box, so a screw deep in a case comes out of it.
    with np.errstate(divide="ignore", invalid="ignore"):
        exits = np.where(out > 1e-6, (high - item["mouth"]) / out, np.where(out < -1e-6, (low - item["mouth"]) / out, np.inf))
    meshes = _of([item])
    inside = max(((mesh.vertices - item["mouth"]) @ item["way"]).max() for _, mesh in meshes)
    gap = max(exits.min(), 0) + size * 0.08
    pulled = _moved(meshes, out * (inside + gap))
    dash = size * 0.012
    for start in np.arange(0, gap - dash / 2, dash * 2):
        ends = (item["mouth"] + out * start, item["mouth"] + out * min(start + dash, gap))
        pulled.append((f"color-{bytes(raster.EDGE).hex()}-0", trimesh.creation.cylinder(radius=size * 0.0012, segment=ends, sections=6)))
    return pulled


def _hardware_views(standing, items, leaves, size, corners=CORNERS):
    """Pictures of `items` pulled out of `standing`, each from the corner that shows the
    most of what is left, until every one has been seen coming out: [(glbs, view, items)]."""
    def faces(item, view):
        return -item["way"] @ view > 0.1

    out, done, left = [], [], items
    while left:
        view = max(corners, key=lambda view: sum(faces(item, view) for item in left))
        shown = [item for item in left if faces(item, view)]
        left = [item for item in left if not faces(item, view)]
        # What the other picture shows stays in place in this one, so no screw is counted twice.
        rest = _of(done + left)
        pulled = [m for item in shown for m in _pulled(item, leaves[item["piece"]]["meshes"], size)]
        out.append(((_scene(standing + rest), _scene(pulled)), view, shown))
        done += shown
    return out


def _many(items, wired=False):
    """"4 screws", or "2 magnets and 1 nut": what to pick up, the box beside it saying which. `wired` is a step of a thing with electronics."""
    if wired:  # "#2 × 1/4 in (2.2 mm) pan-head screw" is no "in", and two "screw for plastic" are screws
        items = [{**item, "name": re.sub(r"\s+for plastics?\b", "", re.sub(r"\s*\([^)]*\)", "", item["name"]))} for item in items]
    counts = {}
    for item in items:
        noun = item["name"] if re.fullmatch(r"Piece \w+", item["name"]) else _noun(item["name"]) if item["kind"] == "bought" else plain(item["name"]) if item["kind"] == "board" else NOUNS.get(item["kind"], item["kind"].replace("_", " "))
        counts[noun] = counts.get(noun, 0) + 1
    # Nobody counts tape, they cut it.
    said = [_inside_a_sentence(noun) if re.search(r"\b(tape|velcro)\b", noun, re.I) else noun if n == 1 and noun.startswith("Piece ") else f"{n} x {noun}" if noun.startswith("Piece ") else f"{n} {_plural(noun) if n > 1 else noun}" for noun, n in counts.items()]
    return " and ".join([", ".join(said[:-1]), said[-1]] if len(said) > 1 else said)


# What a number in a name counts, when it is not the thing itself: the 3 of "3 V pump" goes with its V.
UNITS = re.compile(r"in\.?|inch|mm|cm|m|ft|v|volts?|w|watts?|ma|a|amps?|m?ah|ohms?|kg|g|lbs?|oz|rpm|ml|l|tooth|teeth|pins?|ways?|ports?|channels?", re.I)


PARTS_OF_ONE = "¼½¾⅛⅜⅝⅞⅓⅔"  # "2½ in" is one number


def _noun(name):
    """"wood screw" for "#8 × 2 in wood screw", "fan" for "12 V fan" and "battery box" for "3 x AAA battery box":
    the box beside the words has the whole name. A number that stays without its unit would read as a count."""
    words = re.sub(r"\s+for\s+\d.*", "", plain(re.split(r"[,(]", name)[0])).split()
    # "3 x AAA battery box" and "5 star knob" start with a count of something in the thing. "608 bearing" doesn't.
    if len(words) > 2 and re.fullmatch(r"\d\d?", words[0]):
        rest = words[2:] if words[1].lower() == "x" else words[1:]
        if len(rest) > 1 and not re.search(r"\d", rest[0]) and not UNITS.fullmatch(rest[0]) and rest[0].lower() not in ("x", "by"):
            if rest[-1].endswith("s") and not rest[-1].endswith("ss"):  # "4 AAA batteries" are bought together
                return f"set of {words[0]} {' '.join(rest)}"
            words = rest[1:]
    out, after = [], False
    for n, word in enumerate(words):
        number = bool(re.search(rf"[\d{PARTS_OF_ONE}]", word))
        # "smooth steel rod 3 mm x 60 mm" has said what it is before its size.
        if not number and word.lower() not in ("x", "by", "-") and not (after and UNITS.fullmatch(word) and (out or n + 1 < len(words))):
            out.append(word)
        after = bool(re.fullmatch(rf"#?[\d{PARTS_OF_ONE}][\d{PARTS_OF_ONE}./-]*", word))
    out = [word for word in out if word not in ("DIN", "ISO", "EN")] or out
    return " ".join(out) or plain(name)


ODD = {"foot": "feet", "shelf": "shelves", "half": "halves", "leaf": "leaves", "knife": "knives"}


def _plural(noun):
    if part := re.search(r" (with|of) | \(|, ", noun):  # "casters with brake", "hex bars, 308 mm"
        return _plural(noun[: part.start()]) + noun[part.start() :]
    if noun.endswith("s"):
        return noun
    *before, last = noun.rsplit(" ", 1)
    if odd := ODD.get(last.lower()):
        return " ".join([*before, last[0] + odd[1:]])
    return noun[:-1] + "ies" if re.search(r"[^aeiou]y$", noun) else noun + "es" if re.search(r"(x|ch|sh)$", noun) else noun + "s"


def _turned(view, home=CORNERS[0]):
    return "" if view is home else "from below" if view[2] < 0 else "from the other side"


def _labelled(views, home=CORNERS[0]):
    """Hardware pictures as a page's, saying how many each shows and where it looks from."""
    return [(glbs, view, ", ".join(filter(None, (_many(items), _turned(view, home))))) for glbs, view, items in views]


def _boxed(items):
    kinds = {}
    for item in items:
        kinds.setdefault(item["name"], []).append(item)
    return [(hardware_picture(same[0]), len(same), plain(name)) for name, same in kinds.items()]


def _mid(block):
    """A piece's name inside a sentence: "the left end". A thing that is all prints keeps their titles' capitals."""
    label, leaf = block["label"], next(iter(block["leaves"].values()))
    if leaf.get("how") == "bought" and re.search(r" [A-Z]", label):
        return label  # a maker's name: "the Adafruit CLUE"
    if re.search(r" [A-Z][a-z]{2}", label):
        return label  # a name of two words: "the Earl Grey back"
    return label[0].lower() + label[1:] if leaf.get("mixed") and label[1:2].islower() else label


def _lettered(said, block):
    """A panel with the letter somebody wrote on it: "the left end (B)"."""
    letter = next(iter(block["leaves"].values())).get("letter") if len(block["leaves"]) == 1 else None
    return f"{said} ({letter})" if letter and not block["label"].endswith(f" {letter}") else said


COUNTS = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve")


def _several(block, many):
    """Pieces that are alike, as somebody would say them: "the two rails (B)"."""
    name = _mid(block)
    if many > 1 and re.search(r" ([A-Z]|\d+)$", name):
        return f"{many} x {name}"  # nobody says "the two Row As"
    if many == 1 and block.get("twins"):
        return _lettered(f"{block['twins']} {name}", block)
    return _lettered(_the(name, block["thing"]) if many == 1 else f"the {COUNTS[many] if many < len(COUNTS) else many} {_plural(name)}", block)


# The hole to drill first for a wood screw into plywood, by its gauge. As finepowertools.com lists them
# for softwood, read on 23 December 2026. A screw in mm gets about two thirds of its own width.
PILOTS = {6: "3/32 in", 8: "7/64 in", 10: "1/8 in"}


def tools_for(names, printed):
    """What a person picks up to put these in: "Drill, 7/64 in bit, screwdriver". None for nothing bought that fastens.
    The ones in `printed` have their hole already."""
    out = []
    for name in names:
        low = name.lower()
        if name not in printed and re.search(r"\b(screw|lag|confirmat)s?\b", low) and not re.search(r"\b(machine|cap|set|thumb) screw|^\s*m\d", low):
            gauge, wide = re.search(r"#\s*(\d+)\b", name), re.match(r"\s*(\d+(?:\.\d+)?)\s*(?:mm\s*)?[×x]", name)
            bit = PILOTS.get(int(gauge[1])) if gauge else f"{round(float(wide[1]) * 1.3) / 2:g} mm" if wide and "mm" in low and 2 < float(wide[1]) < 9 else None
            out += ["Drill", *([f"{bit} bit"] if bit else ["a bit thinner than the screw"]), "screwdriver"]
        elif re.search(r"\b(bolt|nut)s?\b", low):
            out += ["Wrench"]
        elif re.search(r"\b(screw)s?\b", low):
            out += ["Screwdriver"]
        elif re.search(r"\b(nail|brad)s?\b", low):
            out += ["Hammer"]
        elif re.search(r"\bdowels?\b", low):
            out += ["Drill", "mallet"]
    seen = {}
    for one in out:
        seen.setdefault(one.lower(), one)
    said = list(seen.values())
    return ", ".join([said[0], *(one if re.match(r"[A-Z]?\d", one) else one[0].lower() + one[1:] for one in said[1:])]) if said else None


def _the(label, thing=False):
    """"the Lid", or a name that is already one: "Piece 2", "a full roll"."""
    if label[:4].lower() == "the ":
        return f"the {label[4:]}"
    if thing and label.split()[0].lower() in ("a", "an", "your", "some"):
        return label[0].lower() + label[1:]
    return label if re.fullmatch(r"(Piece|Row) \w+", label) else f"the {label}"


# ---- the pages ----


def assembly_pages(glb_bytes, title, named, hardware=()):
    """`assembly_plan` as pages to print."""
    return list(drawn(assembly_plan(glb_bytes, title, named, hardware), title))


def drawn(plan, title, number=1, done=lambda image: image):
    """Every step of a plan as a page, one by one, and what `done` makes of it. `number` is the one on a circuit board of their own, which is drawn for black ink here."""
    onto = lambda shots: [(shot.painted("paper", title, number) if hasattr(shot, "painted") else shot, *rest) for shot, *rest in shots]  # noqa: E731

    def draw(at):
        n, step = at
        return done(page(step["heading"], "\n".join([step["text"], *([step["more"]] if step.get("more") else []), *([step["on_paper"]] if "on_paper" in step else []), *(f"{note['title']} {note['text']}" for note in step.get("notes", ()))]) + (f"\nUse: {step['use']}." if "use" in step else ""), onto(step.get("printed", step["pictures"])), (title, f"{n} / {len(plan)}"), step["hardware"], compact=step["heading"] == "Hardware", **({"wrong": " ".join(filter(None, [step["wrong"], step.get("ask")]))} if "wrong" in step else {})))

    # Threads, because drawing lets go of the GIL. Four, because laying out the words doesn't, and with eight a page comes hardly sooner.
    with concurrent.futures.ThreadPoolExecutor(max_workers=min(4, os.cpu_count() or 1)) as pool:
        for n, one in enumerate(pool.map(draw, enumerate(plan, 1)), 1):
            progress.say("picturing", None, n, len(plan))
            yield one


def picture(step, n, width, height, dark=False, bare=False, sharp=1):
    """The nth picture of a step by itself, for the app: its pictures, then its hardware. With `sharp` it is the same picture in
    that many times more pixels each way, for a large window; the wiring is laid out for its room and has enough already."""
    shots = [(glb, view, raster.SHADOW_DARK if dark else raster.SHADOW) for glb, view, _ in step["pictures"]] + [(glb, None, None) for glb, *_ in (*step["hardware"], *step.get("things", ()))]
    glb, view, shadow = shots[n]
    if hasattr(glb, "pixels"):  # the wiring, drawn to the page's own size
        return glb.pixels(width / 2, height / 2, dark, **({"bare": True} if bare else {}))
    width, height = round(width * sharp), round(height * sharp)
    if hasattr(glb, "drawn"):  # a look into a box
        return glb.drawn(width, height, dark, sharp)
    if not isinstance(glb, tuple):
        return raster.frame(glb, view, width, height, shadow=shadow, page=raster.PAGE[dark], sharp=sharp)
    return raster.pointed_out(*glb, view, width, height, dark=dark, sharp=sharp)


# The findings of a build that a step can't be done for, and the sentence a step has when nurb found no way in.
IN_STEPS = ("panel_overlap", "pieces_overlap", "no_way_in", "screw_reach", "screw_hidden", "hangs_in_air", "panels_meet")
TURN_IT = " You may need to turn or tilt {} to get past the other parts."
ASK = "Ask for a change in the chat before you make anything."


class Nothing(ValueError):
    """A design that has no steps, and needs none."""


def assembly_plan(glb_bytes, title, named, hardware=(), sawn=None, beamed=None, bladed=None, routed=None, wired=None, hides=None, source=None, last_only=False, findings=()):
    """Flat-pack instructions from a build alone, as [{heading, text, pictures, hardware}]
    in `document.page`'s own terms: a page of every part and how many, a
    page of the hardware, a page for each part that inserts, magnets or a board go into
    first, a page per step with what is added drawn off the side it comes from and then
    its screws going in, a page for what hangs it up, and the finished thing. `named`
    turns a part's name into what the page calls it, and `hardware` is the build's
    counted screws and inserts.

    The last one is `careful` when it also says what to try before somebody uses the thing.

    Each step also has `uses`, the names of what goes on in it, and the first has `needs`:
    {"pieces", "things"}, each [{name, count}], every one of which some `uses` can name. A
    count of 0 is "some".

    A step in which something is put somewhere has `puts`, and the last one has `whole`: what `step_moves.told` works the moves out from. There is
    no `whole` for what is sewn or folded by hand, because nothing in the design says how that moves, and so there is no film of it.

    `sawn` is what the serve knows about the sheets: `sheets.plan` when there is one, False when
    it refused, so no size to cut is shown, and None when nobody asked. `beamed` is the same for the laser,
    from `laser.plan`, `bladed` for the cutting machine, from `cutter.plan`,
    and `routed` for the CNC router, from `cnc.plan`. `wired` is the table with the electronics on it, from
    `wiring_steps.of`: its wires go in before the case, each a step with `more` to say and the number of its `wire`.
    `hides` is what a build says about its leather, whose steps `leather_steps` has.
    `source` says how the design is used (`in_use`): it stands so in every picture, and what it is for goes on at the very end. `last_only` gives
    no steps, only the names of that. `findings` are the ones of the build: a step that can't be done as designed has `wrong`, which says why, and `ask`."""
    blocked = [(row["rule"], some) for row in findings if row["rule"] in IN_STEPS for some in row.get("pieces", ())], []  # and (a step's first picture, what is wrong in it)
    use = in_use.of(glb_bytes, source)
    glb_bytes = in_use.upright(glb_bytes, source)
    leaves, things = _leaves(glb_bytes)
    rests, things = ([t for t in things if bool(t.get("rests")) == own] for own in (True, False))
    if not leaves:
        raise Nothing("there is nothing here to put together")
    painted = {**(wired.painted(leaves) if wired else {}), **{place: leaf["paint"] for place, leaf in leaves.items() if "paint" in leaf}}  # only drawn, and never measured with
    _called(list(leaves.values()), named, title)
    leaves = _whole_hinges(leaves)
    every, bought = leaves, {}
    sewing = []
    if hides:
        from . import leather_steps

        sewing = leather_steps.pages(leaves, hides, _scene, CORNERS[0], _laid)
        # What holds leather goes in while it is sewn, and thread is bought by its length.
        thread, fixed = {s["piece"] for s in hides["sewn"]["seams"]}, {f["piece"] for f in hides["fixings"]}
        whole = [m for leaf in leaves.values() for m in leaf["meshes"]]
        every = {place: leaf for place, leaf in leaves.items() if place not in thread}
        if all(leaf.get("how") in ("leather", "bought") for leaf in leaves.values()):
            return _of_leather(every, hides, sewing, whole)
        leaves = {place: leaf for place, leaf in every.items() if place not in fixed}
    if wired:
        leaves, things = _magnets(*_dishes(leaves, things, wired.devices), wired)
        things = wired.takes_its_cable(things)
    mixed, shaped = any("how" in leaf for leaf in every.values()), _holds_by_shape(every)
    if mixed or shaped:
        bought = _in_reach(leaves, wired.devices if wired else ())
        leaves = {place: leaf for place, leaf in leaves.items() if place not in bought}
    if mixed:
        for leaf in leaves.values():
            leaf["mixed"] = True
        # Nobody drills for a screw that ends in a hole the printer made. One of the same name in wood keeps its drill.
        ends = [(plain(item["name"]), any(_through(item, leaf["meshes"], end=True) for leaf in leaves.values() if "how" not in leaf)) for item in bought.values() if item["fastens"]]
        printed = {name for name, _ in ends} - {name for name, there in ends if not there}
    blocks = _blocks(leaves, things, named, wired.boards if wired else (), bought.values())
    if use is not None and use.patch is not None:  # the design says itself what it is on, so a large thing in it is no wall
        for block in blocks.values():
            block["said"] = True
    eyes = _eyes(glb_bytes, use)
    if wired:
        wired.corners = eyes
        blocks = _on_the_table(blocks, wired.boards)
    items = hardware_pieces(glb_bytes)
    for item in items:
        item["piece"] = _owned(item, leaves)
    # A screw for the wall is recorded by itself, and one from a shop is drawn in the design.
    into = [item for item in items if item["kind"] == "wall_screw" and item["seat"] == "countersink"]
    wall = _place(blocks, [*(item for item in bought.values() if item["fastens"]), *into])
    onto = {i: blocks[i] for i in wall}
    if in_use.said(source):  # what stands beside such a design is what it's for. Without a name it is no step above, and goes on at the end too
        rests += [{**thing, "rests": True} for thing in things if thing["name"] in ("", "an obstacle")]
    if mixed:
        # What somebody has to get for it went through made(), so the rest is only there to look at. What is shut in goes in before the lid.
        kept = _shut_in(blocks, wall) if in_use.said(source) and not wired else ()
        rests += [{"name": b["label"], "meshes": b["meshes"]} for i, b in blocks.items() if b["thing"] and i not in wall and i not in kept and in_use.said(source)]
        blocks = {i: b for i, b in blocks.items() if not b["thing"] or i in wall or i in kept}
    cut = any("cell" in leaf for leaf in leaves.values())
    if len(leaves) < 2 and not items and not bought:
        raise Nothing("this part prints in one piece and needs no hardware, so there is nothing to put together")

    # What holds it to the wall goes in last, because screws from behind can't be reached once it hangs there.
    hung = [item for item in bought.values() if item["fastens"] and (making.WALL_SCREW.search(item["name"]) or any(_reaches(item, blocks[i]["meshes"]) for i in wall))]
    if len(hung) == sum(item["fastens"] for item in bought.values()) and len(leaves) < 2:
        hung = []
    # One part that bolts go through first gets them on the table, and then the wall.
    first = len(leaves) == 1 and len(hung) < len(bought)
    hung += [item for item in into if first or any(_reaches(item, blocks[i]["meshes"]) for i in wall)]
    inside, joins, last = {}, [item for item in bought.values() if not any(item is one for one in hung)], []
    boards = {place: [i for i in items if i["kind"] == "board" and i["piece"] == place] for place in leaves}
    for item in items:
        if any(item is one for one in hung):
            continue
        if item["kind"] in JOINS or (item["kind"] == "wall_screw" and item["seat"] == "countersink"):
            item["through"] = [p for p, leaf in leaves.items() if p == item["piece"] or _through(item, leaf["meshes"])]
            on_board = any(((item["mouth"] > b["mesh"][1].bounds[0] - 3) & (item["mouth"] < b["mesh"][1].bounds[1] + 3)).all() for b in boards[item["piece"]])
            if item["kind"] in JOINS:
                item["through"] += [i for i, b in blocks.items() if b["thing"] and i not in wall and _reaches(item, b["meshes"])]
            if on_board and len(item["through"]) == 1:
                inside.setdefault(item["piece"], []).append(item)
            else:
                joins.append(item)
        elif item["kind"] in FINISH:
            last.append(item)
        else:
            inside.setdefault(item["piece"], []).append(item)
    if hung or any(item["kind"] in ("wall_screw", "strip") for item in last):
        # It hangs on the wall by these, so it goes there last and is built without it.
        blocks = {i: b for i, b in blocks.items() if i not in wall}
    if mixed and not wired and not cut:
        blocks = _by_itself(blocks, joins, wall)
    looks, order = _only_shown(blocks, joins)
    # What the finished thing is for. In a design with wires its own steps say what goes where.
    rests = [] if wired else rests + [{"name": blocks[i]["label"], "meshes": blocks[i]["meshes"]} for i in looks]
    blocks = {i: b for i, b in blocks.items() if i not in looks}
    if last_only:
        return [] if _nets(leaves) else [thing["name"] for thing in rests]
    # What an earlier step puts in has to be there before the start, whoever's it is. The design doesn't say what somebody owns.
    beside = [b["label"] for i, b in blocks.items() if b["thing"] and i not in wall]
    shown = {b["label"]: b["meshes"] for i, b in blocks.items() if b["thing"] and i not in wall}

    parts = {}
    drawn = [leaf["label"] for leaf in leaves.values() if "drawn" in leaf]  # needed, and not printed
    for leaf in (leaves if mixed else every).values():
        if "drawn" not in leaf:
            parts.setdefault(leaf["label"], []).append(leaf)
    said = ["Print this first." if sum(map(len, parts.values())) == 1 else "Print these first."]
    said += [f"If {_the(label)} is too big for your printer, it prints in pieces: open it by itself for the steps that join them." for label, same in parts.items() if same[0].get("split")]
    plan = [(
        "Parts", " ".join(said),
        [(_scene(same[0]["meshes"]), CORNERS[0], label if cut else f"{len(same)} x {label}") for label, same in parts.items()], (), (),
    )]
    joints = {leaf.get("joint") for leaf in leaves.values()} - {None}
    bring = ["1.75 mm filament"] * ("pins" in joints) + ["glue"] * bool(joints)
    kinds = [row["named"] or _inside_a_sentence(row["glue"]) for leaf in every.values() for row in leaf.get("glued", ())]
    bring = list({name.lower(): name for name in reversed(bring + kinds)}.values())[::-1] if kinds else bring
    # A design that says how it's used or where it hangs marks with made() what somebody has to get, and the rest is theirs already.
    used = in_use.said(source) or "fit_at(" in (source or "")
    needs = {"pieces": [{"name": label, "count": len(same)} for label, same in parts.items()],
             "things": [{"name": _spoken(label), "count": beside.count(label), **({"there": True} if used else {})} for label in shown] + [{"name": label, "count": drawn.count(label)} for label in dict.fromkeys(drawn)] + [{"name": _spoken(name), "count": 0} for name in bring]}
    if mixed:
        overview, pages, needs["pieces"], buy = _ways(every, sawn, beamed, bladed, routed, painted, title, hides)
        needs["things"] = buy + [{"name": name, "count": many} for name, many in (wired.unseen() if wired else ())] + needs["things"] + [{"name": name, "count": many} for name, many, _ in (wired.brought() if wired else ())]
        first, *more = _with_hardware((plan[0][0], " ".join(["Get these ready.", *said[1:]]), overview, (), ()), hardware, items, inside, shown, bring)
        plan = [first, *pages, *more]
    else:
        plan = _with_hardware(plan[0], hardware, items, inside, shown, bring)
    plan += sewing
    puts = []  # (the first picture of a step, what moves in it)
    plan += _readied(leaves, inside, puts)
    chapters = {}  # {where one begins: its name}
    from . import sheets

    far = (lambda mm: f"{sheets.about(mm, sawn['unit'])} {sawn['unit']}") if sawn else _far
    if wired:
        chapters[len(plan)] = "The wires"
        plan += wired.before(leaves)
        chapters.update({n: "The code" for n, step in enumerate(plan) if isinstance(step, dict) and step.get("code")})
        chapters[len(plan)] = "Putting it together"
    fitted = {place: leaf["meshes"] + painted.get(place, []) + [item["mesh"] for item in inside.get(place, ())] for place, leaf in leaves.items()}

    # A smaller assembly is built by itself first, once however many of it there are.
    rows = {}
    if cut and joints & {"pins", "glue"}:
        for place, leaf in leaves.items():
            rows.setdefault(leaf["cell"][1], []).append(place)
    if len(rows) > 1 and any(len(row) > 1 for row in rows.values()):
        # Pins point along both cuts, so a row goes together before the rows do.
        blocks = {f"row{n}": {"leaves": {p: leaves[p] for p in row}, "label": f"Row {n + 1}" if len(row) > 1 else leaves[row[0]]["label"], "thing": False,
                              "meshes": [m for p in row for m in leaves[p]["meshes"]], "row": n} for n, row in enumerate(rows.values())}
    home = {place: i for i, block in blocks.items() for place in block["leaves"]}
    built = set()
    small = {i: block for i, block in blocks.items() if len(block["leaves"]) > 1 and not block.get("wired") and not (wired and all(leaf.get("how") == "bought" for leaf in block["leaves"].values()))}
    own = {i: [item for item in joins if all(home[p] == i for p in item["through"]) and not _afterwards(item, i, block, joins)] for i, block in small.items()}
    joins = [item for item in joins if not any(item is one for mine in own.values() for one in mine)]
    for i, block in small.items():
        mine = own[i]
        if block["label"] not in built:
            built.add(block["label"])
            same = sum(b["label"] == block["label"] for b in blocks.values())
            pages, _ = _built({p: {"leaves": {p: leaf}, "label": leaf["label"], "thing": False, "meshes": leaf["meshes"]} for p, leaf in block["leaves"].items()},
                              mine, leaves, fitted, cut, far=far, puts=puts, blocked=blocked)
            first = f"Build {_the(_mid(block) if block.get('own') else block['label'])} first." if same == 1 else f"Build {_several(block, same)} first, {'both' if same == 2 else 'all'} the same way."
            plan += [(heading, f"{first} {text}" if n == 0 else text, pictures, boxed if same == 1 else [(p, c * same, t) for p, c, t in boxed], uses)
                     for n, (heading, text, pictures, boxed, uses) in enumerate(pages)]
            if not cut:
                twins = [(q, found) for q, other in small.items() if other["label"] not in built and (found := alike.twin(block, other, (mine, own[q])))]
                plan += _twins(blocks, block, pages, twins, own, fitted)
                built |= {blocks[q]["label"] for q, _ in twins}
        for place in block["leaves"]:
            fitted[place] = fitted[place] + _of([item for item in mine if item["piece"] == place])
    wired_only = False
    if wired:
        from . import wiring_case

        blocks = wiring_case.stood(blocks)
        for block in blocks.values():
            if _shop(block):  # the list beside the steps has the shop's name
                block["label"] = wired.called(block)
        order = wired.order(blocks, lambda rest: _order(rest, [], _driven(joins)), things, joins, glb_bytes)

    def on_the_wall(standing, called=None):
        """What the step says and shows that fastens it there."""
        on = [i for i in wall if any(_reaches(item, onto[i]["meshes"]) for item in hung)]
        where = f"{'under' if hung[0]['way'][2] > 0.7 else 'against'} the {_inside_a_sentence(onto[on[0]]['label'])}" if on else "against the wall" if any(one is item for one in into for item in hung) else "in its place"
        behind = [m for i in on for m in onto[i]["meshes"]]
        # Seen from the side the thing is on, and from below for one that hangs under something.
        ways = [item["way"] for item in hung]
        eye = max(eyes, key=lambda c: sum(-way @ c > 0 for way in ways)) if on else None
        placed = [(_scene(standing + behind), eye, "Where it goes")] if on else []
        over = bool(on) and hung[0]["way"][2] > 0.7
        # What is built from boards is heavy before anything stands in it, and drywall alone doesn't hold that.
        studs = _studs(hung, far) if not over and (not on or re.search(r"\b(wall|stud)", onto[on[0]]["label"], re.I)) and hung[0].get("into") != "wall" and any(leaf.get("how") == "sheet" for leaf in leaves.values()) else ""
        many = len(_loose(blocks))  # each is held and marked by itself
        what, them = (f"each {_mid(next(b for b in blocks.values() if not b['thing']))}", "them") if many else (_the(called) if called else f"the {title}", "it")
        hold = f"Hold {what} {where}" + ("" if over else ", level and as high as you want it,")
        return f"{studs}{_apart_by(blocks)}{(holes := _holes_for(hung, hold, over, many))}{f'Then fasten {them} there with' if holes else f'{hold} and fasten it there with'} {_many(hung)}.", placed + _labelled(_hardware_views(standing, hung, leaves, _size(standing), eyes), eyes[0]), _boxed(hung), _names(hung)

    up_first = _behind(blocks, joins, hung) if not wired and not cut else ()
    if up_first:
        held, rest = {i: blocks[i] for i in up_first}, _order(blocks, up_first, _driven(joins))
        text, pictures, boxed, uses = on_the_wall([m for b in held.values() for m in b["meshes"]], next(iter(held.values()))["label"] if len(held) == 1 else None)
        rest[0]["also"] = _of(hung)
        order = [*_order(held, [], [item for item in _driven(joins) if any(item["piece"] in b["leaves"] for b in held.values())]), {"ids": [], "ways": {}, "page": {"text": text, "pictures": pictures, "hardware": boxed, "uses": list(uses)}}, *rest]
    if wired and not joins and all(leaf.get("how") == "bought" for b in blocks.values() for leaf in b["leaves"].values()):
        wired_only = True
        plan += wired.power_in()
        standing = [m for meshes in fitted.values() for m in meshes]  # nothing to build: it is wired, and that is all
    elif len(blocks) > 1 or joins:
        power = wired.power_in() if wired else []
        if power and (shuts := next((n for n, step in enumerate(order or ()) if step.get("said", "").startswith("Close it")), None)) is not None:
            order[shuts:shuts], power = [{"ids": [], "ways": {}, "page": step} for step in power], []
        pages, standing = _built(blocks, joins, leaves, fitted, cut, title if len(blocks) == 1 else None, order, eyes, far, puts, blocked)
        plan += pages + power
    else:
        standing = [m for meshes in fitted.values() for m in meshes]
    for kind, words in FINISH.items():
        mine = [item for item in last if item["kind"] == kind]
        if mine:
            one = len(mine) == 1
            text = words.format(what=_many(mine), whole=title, lip=f"{mine[0].get('lip', 2) + 0.5:g}", they="it" if one else "they", them="it" if one else "them", s="" if one else "s",
                                 holes=_holes_for(mine), it="the wall" if mine[0].get("into") is None else "the wood" if mine[0]["into"] == "wood" else "the plug" if one else "the plugs",
                                 # Side by side the tabs all hang down. Strips that lie across have theirs at both ends.
                                 tabs=f" with the pull tab{'' if one else 's'} at the bottom" if kind == "strip" and all(_tab(item) @ _tab(mine[0]) > 0.9 for item in mine) else "")
            text = (_how_high(mine, standing) if kind == "wall_screw" else "") + text
            plan.append((None, text, _labelled(_hardware_views(standing, mine, leaves, _size(standing), eyes), eyes[0]), _boxed(mine), _names(mine)))
            puts.append((plan[-1][2][0][0], step_moves.Puts(standing, items=mine, hold={place: leaf["meshes"] for place, leaf in leaves.items()})))
            standing = standing + _of(mine)
    if hung and not up_first:
        plan.append((None, *on_the_wall(standing)))
        standing = standing + _of(hung)
    if wired:
        chapters[len(plan)] = "Water and power" if any("submersible" in device["name"].lower() for device in wired.record["devices"].values()) else "Power"
    for step in wired.after() if wired else ():
        standing = standing + step.pop("with", [])
        up = {id(mesh) for place in step.pop("raises", ()) for _, mesh in fitted[place]}
        seen = [m for m in standing if id(m[1]) not in up] + _moved([m for m in standing if id(m[1]) in up], UP * 45)
        if "first" in step:
            shown = {id(mesh) for thing in things for _, mesh in thing["meshes"]}  # a floor in the design would hide the stand, and the wheels would touch it
            off_floor = [m for m in standing if id(m[1]) not in shown]
            plan.append(first_steps.pictures(step, standing if step["first"]["is"] == "drive" else off_floor, wired.record, every))
            continue
        seen_from = _corners(blocks, eyes)
        eye = max(seen_from, key=lambda c: float(c @ step["towards"])) if step.get("towards") is not None else seen_from[0]
        step = {**{k: v for k, v in step.items() if k != "towards"}, "pictures": step["pictures"] or [(_scene(seen), eye, "")]}
        if "watch" in step and (flow := _flowing(step["pictures"][0], wired, leaves)):
            step["watch"] = {**step["watch"], "flow": flow}
        plan.append(step)
    careful = _try_it(title, every) if mixed else ""
    done = [(_scene(standing), _corners(blocks, eyes)[0], "")]
    patch = in_use.patch_of(use)
    behind = [(f"color-{in_use.PATCH[1:]}-0", patch)] if patch is not None else []
    if rests and not _nets(leaves):
        page, done, standing = _goes_on(rests, standing, behind, use, eyes, leaves, puts)
        plan.append(page)
    elif behind and not wired_only:
        done = [(raster.Shot(standing + behind, in_use.around(use, standing, behind, use.eye)), tuple(use.eye), "")]
        standing = standing + behind
    if _nets(leaves) and (folded := [m for thing in things if thing["name"].lower().startswith("folded ") for m in thing["meshes"]]):
        standing = folded  # its pieces lie flat, as they are cut, and nobody ends with that
        done = [(_scene(standing), _corners(blocks, eyes)[0], "")]
    plan.append(("Done", ("Compare your wires with this picture." if wired_only else "Compare yours with this picture.") + careful, [(wired.whole(), None, "")] if wired_only else done, (), ()))

    # A crowded page is one nobody can tell the parts on.
    pages = []
    for n, page_ in enumerate(plan):
        begins = {"chapter": chapters[n]} if n in chapters else {}
        if isinstance(page_, dict):
            pages.append({**page_, **begins})
            continue
        heading, text, pictures, boxed, uses = page_
        text, more, shut, tools, many = (*text, None, None, None)[:5] if isinstance(text, tuple) else (text, None, None, None, 1)
        pages += [{"heading": heading, "text": text, "pictures": pictures[at:at + 12], "hardware": boxed, "uses": list(uses), **({"more": more} if more else {}), **({"shut": shut} if shut else {}), **({"tools": tools} if tools else {}), **({"was": many} if (many or 1) > 1 and at == 0 else {}), **(begins if at == 0 else {})} for at in range(0, len(pictures), 12)]
    numbers = itertools.count(1)
    plan = [{"hardware": (), "uses": [], **page_, "heading": page_.get("heading") or str(next(numbers))} for page_ in pages]
    plan[0]["needs"] = needs
    moved, wrong = {id(shot): what for shot, what in puts}, {id(shot): said for shot, said in blocked[1]}
    shown = {id(mesh): thing["name"] for thing in things for _, mesh in thing["meshes"]}
    for step in plan:
        if step["heading"].isdigit() and step["pictures"] and (what := moved.get(id(step["pictures"][0][0]))):
            what.shown = shown
            step["puts"] = what
        if step["pictures"] and (said := wrong.get(id(step["pictures"][0][0]))):
            step["wrong"], step["ask"] = said, ASK
            for them in ("it", "them"):
                step["text"] = step["text"].replace(TURN_IT.format(them), "")
    if not (_nets(leaves) or bladed and any(row["scores"] for row in bladed["rows"])):
        plan[-1]["whole"] = step_moves.Puts([m for m in standing if m not in table] if (table := _table(behind)) else standing, shown=shown)  # wires in it are laid once somebody looks
    if wired:  # each step says its tools, and the first page has every one of them
        for step in plan:
            if step["heading"].isdigit():
                step["tools"] = [*dict.fromkeys([*step.get("tools", ()), *step_tools.of([name for *_, name in step["hardware"]], printed if mixed else ())])]
                if step["tools"]:
                    step["use"] = step.get("use") or step_tools.said(step["tools"])
        needs["things"] += [{"name": name, "count": 1} for name in step_tools.among(plan)]
    if mixed and wired:
        # Everything to have on the table, each with its picture: a name alone is no help to somebody who sees these for the first time.
        from . import needed

        seen = {row["name"]: shot for row, (shot, _, _) in zip(buy, [shot for step in plan if step["heading"] == WAYS["bought"] for shot in step["pictures"]])}
        pictured = {row["name"]: needed.Named(row["name"], row["count"]) for row in needs["things"]}
        plan[0]["things"] = [(one if (one := pictured[row["name"]]).rather else seen.get(row["name"]) or one, row["count"], row["name"]) for row in needs["things"]]
    if wired:  # the screw in somebody's hand and the tool beside it say the same
        spelled = step_tools.spelled
        for row in needs["things"]:
            row["name"] = spelled(row["name"])
        plan[0].update({"things": [(shot, many, spelled(name)) for shot, many, name in plan[0]["things"]]} if "things" in plan[0] else {})
        label = lambda one: re.sub(r"^(\d+\s?[x×] )?(.+)$", lambda found: (found[1] or "") + spelled(found[2]), one)  # noqa: E731, "4x M3 x 8 mm screw"
        for step in plan:
            if not step["heading"].isdigit():
                step["pictures"] = [(shot, view, label(said)) for shot, view, said in step["pictures"]]
            step["hardware"], step["uses"] = [(shot, many, spelled(name)) for shot, many, name in step["hardware"]], [spelled(name) for name in step["uses"]]
        plan[0]["wires"] = wired.rows()
    if careful:
        plan[-1]["careful"] = True
    if mixed:
        plan[0]["groups"] = [{"title": label, "text": words} for _, _, label, words in _grouped(every, sawn, beamed, bladed, routed)]
        if wired and (more := [{"kind": "bought", "name": _inside_a_sentence(name)} for name, many in wired.unseen() for _ in range(many)]):
            for group in plan[0]["groups"]:
                if group["title"] == "Buy these":
                    group["text"] += f" Not in the picture: {_many(more)}."
                    group["title"], group["each"] = "Have these at hand", True
        if wired and wired.record.get("check_first"):
            plan[0]["groups"].append({"title": "Check before you buy", "text": wired.record["check_first"]})
        if wired and (left := needed.not_needed(wired.record, [row["name"] for row in needs["things"]])):
            plan[0]["groups"].append({"title": "Not needed any more", "text": " ".join(f"{one['name']}: {one['why']}" for one in left)})
        for step in plan:
            if step["heading"].isdigit() and not wired and (use := step.get("use") or tools_for((name for *_, name in step["hardware"]), printed)):
                step["use"] = use
            # These names come with a multiplication sign, and the counts beside them are written 2x.
            step["text"] = plain(step["text"])
            step["pictures"] = [(shot, view, plain(label)) for shot, view, label in step["pictures"]]
            # Each piece with its size, to take to the saw or the shop. The app has the same list beside every step.
            if step["heading"] in PAPER:
                step["paper"] = True
    return plan


def _of_leather(leaves, hides, sewing, whole):
    """The plan for a thing that is all leather and what is bought for it."""
    overview, pages, rows, buy = _ways(leaves, hides=hides)
    more = [{**leather_known.counted(name), "how": "bought"} for name in hides["buy"]]
    plan = [{"heading": "Parts", "text": "Get these ready.", "pictures": overview}, *({"heading": heading, "text": text, "pictures": pictures, "paper": True} for heading, text, pictures, *_ in pages), *sewing,
            {"heading": "Done", "text": "Compare yours with this picture.", "pictures": [(_scene(whole), CORNERS[0], "")]}]
    numbers = itertools.count(1)
    plan = [{"hardware": (), "uses": [], **step, "heading": step["heading"] or str(next(numbers))} for step in plan]
    plan[0]["needs"] = {"pieces": rows, "things": buy + more}
    plan[0]["groups"] = [{"title": label, "text": words} for _, _, label, words in _grouped(leaves)]
    for group in plan[0]["groups"]:
        if group["title"] == "Buy these":
            break
    else:
        plan[0]["groups"].append(group := {"title": "Buy these", "text": ""})
    group["text"] = " ".join(filter(None, [group["text"], f"{'Also ' if group['text'] else ''}{'; '.join(hides['buy'])}."]))
    for step in plan:
        step["text"] = plain(step["text"])
        if "more" in step:
            step["more"] = plain(step["more"])
        step["pictures"] = [(shot, view, plain(label)) for shot, view, label in step["pictures"]]
    return plan


def _flowing(picture_, wired, leaves):
    """The way of the water through its tube on this picture, for the page to let it run: an SVG path, with the size it is for."""
    from . import wiring_case

    tube = next((leaf["meshes"] for place, leaf in leaves.items() if place not in wired.devices and wiring_case.TUBE.search(leaf["label"])), None)
    pump = next((leaves[place]["meshes"] for place, called in wired.devices.items() if place in leaves and "submersible" in wired.record["devices"][called]["name"].lower()), None)
    if not tube or not pump:
        return None
    points = wiring_case.stream(tube, pump, wired.rim)
    if len(points) < 3:
        return None
    (width, height), (shot, view, _) = STEP_PICTURE, picture_
    line = raster.along(shot, view, width, height, points)
    return {"d": "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in line), "width": width, "height": height}


def _far(mm):
    return f"{mm:.0f} mm ({mm / 25.4:.1f} in)"


def _upright(screws):
    """Which way is up once these screws are in a wall. A part that is drawn on its back has its top at +Y."""
    return np.array([0.0, 1.0, 0.0]) if abs(screws[0]["way"][2]) > 0.7 else UP


def _how_high(screws, standing):
    """Where the screws go that a thing is hung on, for somebody who knows how high its top should be and has only the wall in front of them."""
    up = _upright(screws)
    over = max(float((mesh.vertices @ up).max()) for _, mesh in standing) - max(float(item["mouth"] @ up) for item in screws)
    if not _level(screws):
        return f"The highest head sits {_far(over)} below the top edge. "
    return f"The {'heads sit' if len(screws) > 1 else 'head sits'} {_far(over)} below its top edge. "


def _level(screws):
    return float(np.ptp([item["mouth"] @ _upright(screws) for item in screws])) < 1


def _spots(screws):
    """Where to mark screws that sit at different heights, like those of planters in a honeycomb, each from the lowest one."""
    up = _upright(screws)
    right = np.cross(up, screws[0]["way"])  # a keyhole's way is out of the wall, towards whoever stands there
    at = sorted((round(float(item["mouth"] @ right), 1), round(float(item["mouth"] @ up), 1)) for item in screws)
    first = min(at, key=lambda one: (one[1], one[0]))
    way = lambda mm, more, less: f"{_far(abs(mm))} {more if mm > 0 else less}" if abs(mm) >= 1 else ""  # noqa: E731
    rest = [" and ".join(filter(None, (way(x - first[0], "to the right", "to the left"), way(y - first[1], "up", "down")))) for x, y in at if (x, y) != first]
    return f"Mark the {len(at)} spots as in the picture. Begin with the lowest one. Seen from the front, the others are, from left to right: {'; '.join(rest)}. "


def _studs(screws, far):
    """What comes before anything built from boards goes on a wall: the studs, as far apart as the design has its screws."""
    side = np.cross(_upright(screws), screws[0]["way"])
    at = sorted(float(item["mouth"] @ side) for item in screws)
    rows = [one for n, one in enumerate(at) if n == 0 or one - at[n - 1] > 10]
    many = len(rows)
    apart = f" This design has its screws {far(rows[1] - rows[0])} apart. If your studs are not, say so in the chat before you drill." if many == 2 else ""
    return f"Find {'the stud' if many == 1 else f'{COUNTS[many] if many < len(COUNTS) else many} studs'} in the wall first and mark {'its' if many == 1 else 'their'} middle: a stud finder shows {'it' if many == 1 else 'them'}, or a small magnet, which holds on to the screws in a stud.{apart} "


def _along(far, blocks, ids, there):
    """How high boards go on the boards they meet in this step, where somebody can mark it before they drill: "The lower edges of
    the three shelves (B), measured up from the lower end of the two sides (D): 0, 6 in and 12 in"."""
    cut = lambda i: not blocks[i]["thing"] and all(leaf.get("how") in making.CUT for leaf in blocks[i]["leaves"].values())  # noqa: E731
    span = {i: _span(blocks[i]["meshes"]) for i in {*ids, *there} if i in blocks and cut(i)}
    tall = lambda i: span[i][1][2] - span[i][0][2]  # noqa: E731
    out, told = [], []
    groups = lambda some: {label: [i for i in some if i in span and blocks[i]["label"] == label] for label in dict.fromkeys(blocks[i]["label"] for i in some if i in span)}  # noqa: E731
    names = groups(ids).values()
    # What goes on in one step is told together, whatever it is called, or else each by its name.
    for kinds in ([list(ids)], names) if len(names) > 1 and all(i in span for i in ids) else (names,):
        for new in kinds if not out else ():
            for old in groups(there).values():
                post, rung = (new, old) if tall(new[0]) > tall(old[0]) else (old, new)
                if tall(post[0]) < 2.5 * tall(rung[0]) or not all(any(_gap_between(blocks[a]["meshes"], blocks[b]["meshes"]) < TOUCH for b in post) for a in rung):
                    continue
                if post is old and _caps(blocks, new, there):
                    continue  # a lid finds its height by itself
                foot = min(span[i][0][2] for i in post)
                rung = sorted(rung, key=lambda i: span[i][0][2])  # noqa: B023
                up = sorted({round(float(span[i][0][2] - foot), 1) for i in rung})
                if len(up) == 1 and (up[0] < 1 or abs(max(span[i][1][2] for i in post) - max(span[i][1][2] for i in rung)) < 1):
                    continue  # flush at the bottom or the top, which the picture shows
                if (new[0], up) in told:
                    continue  # what is on these pieces already went there with them
                told.append((new[0], up))
                out.append(f"The lower edge{'s' if len(rung) > 1 else ''} of {alike.named(blocks, rung)}, measured up from the lower end of {alike.named(blocks, post)}: {_listed([far(mm) if mm >= 1 else '0' for mm in up])}.")
    return out


def _holes_for(screws, hold="Hold it against the wall", over=False, pieces=0):
    """What to do before screws go into a wall or into wood, once somebody has held the thing there: "Mark the 3 holes. Drill
    them...", or nothing for a screw that doesn't say what it goes into. With `over` it goes up into something,
    and with `pieces` the screws are for so many loose ones that are alike."""
    screws = [item for item in screws if "into" in item]
    if not screws:
        return ""
    many, first = len(screws), screws[0]
    marks = f"{hold} and mark {'its' if pieces else 'the'} {f'{many // (pieces or 1)} holes' if many > (pieces or 1) else 'hole'}. "
    if first["seat"] == "keyhole":
        apart = f"{_far(np.linalg.norm(screws[1]['mouth'] - first['mouth']))} apart and " if many == 2 else ""
        marks = f"Mark the {many} spots, {apart}level with each other. " if _level(screws) else _spots(screws)
        marks = marks if many > 1 else "Mark the spot. "
    if first["into"] is None:  # the design doesn't say, so neither does nurb
        shorter = ", and take shorter screws if these would come through" if over else ""
        return f"{marks}In wood, drill {'each one' if many > 1 else 'it'} with a {PILOTS[int(first['name'][1:].split(' ')[0])]} bit{shorter}. In drywall, brick or concrete, drill for a wall plug the way its package says, and push it in.{'' if over else ' Behind drywall, only a stud holds something heavy.'} "
    if first["into"] != "wood":
        return f"{marks}Drill {'each one' if many > 1 else 'it'} as wide and as deep as the package of the plugs says, and push a plug in. "
    deep = first["length"] - (first["lip"] + 0.5 if first["seat"] == "keyhole" else first["depth"])
    return f"{marks}Drill {'each one' if many > 1 else 'it'} with a {PILOTS[int(first['name'][1:].split(' ')[0])]} bit, less than {deep:.0f} mm deep. "


def _tab(strip):
    """Which way the pull tab of a strip points from its middle."""
    off = strip["mouth"] - strip["mesh"][1].bounds.mean(axis=0)
    off = off - (off @ strip["way"]) * strip["way"]
    return off / max(np.linalg.norm(off), 1e-6)


def _loose(blocks):
    """The alike pieces that nothing joins but what they are fastened to, from one end to the other, or nothing."""
    ones = [b for b in blocks.values() if not b["thing"]]
    if len(ones) < 2 or len({b["label"] for b in ones}) > 1 or any(_gap_between(a["meshes"], b["meshes"]) < TOUCH for a, b in itertools.combinations(ones, 2)):
        return []
    middle = np.array([np.mean(_span(b["meshes"]), axis=0) for b in ones])
    along = middle[np.argmax(np.linalg.norm(middle - middle[0], axis=1))] - middle[0]
    return [middle[k] for k in np.argsort(middle @ along)]


def _apart_by(blocks):
    """How far apart they go, before somebody marks the first hole."""
    at = _loose(blocks)
    off = [float(np.linalg.norm(b - a)) for a, b in itertools.pairwise(at)]
    if not off or max(off) - min(off) > 1:
        return ""
    said = _several(next(b for b in blocks.values() if not b["thing"]), len(at))
    return f"{said[0].upper()}{said[1:]} go {_far(off[0])} apart, from middle to middle. "


def _try_it(title, leaves):
    """What to know before somebody sits or stands on it. nurb never says that it is safe."""
    # "Hallway bench" is one, and "Bench drawers" aren't.
    if not re.search(r"\b(bench|stool|chair|seat|steps?|footstool|ottoman)( (with|for)\b.*)?$", title, re.I) and not any(re.fullmatch(r"(bench )?(seat|tread)", leaf["label"], re.I) for leaf in leaves.values()):
        return ""
    low, high = _span([m for leaf in leaves.values() for m in leaf["meshes"]])
    # What stands on the ground, or on feet, and goes most of the way up.
    legs = {}
    for leaf in leaves.values():
        bottom, top = _span(leaf["meshes"])
        if leaf.get("how") != "bought" and top[2] - bottom[2] > (high[2] - low[2]) * 0.5 and bottom[2] < low[2] + (high[2] - low[2]) * 0.25:
            legs.setdefault(leaf["label"], []).append({"label": leaf["label"], "leaves": {0: leaf}, "thing": False})
    carry = f"{_listed([_several(same[0], len(same)) for same in legs.values()])} and {'its' if sum(map(len, legs.values())) == 1 else 'their'} joints carry the weight. " if legs else ""
    return f" {carry[:1].upper() + carry[1:]}Before anyone uses it, hold on to something steady and put your weight on it a little at a time. Stop if it bends, creaks or rocks."


def _grouped(leaves, cut=None, beam=None, blade=None, bit=None):
    """[(how, rows, "Cut 13 panels", "From 3/4 in plywood, 17.9 mm thick.")]: what a mixed thing is made
    of, in the order a person gets it ready. A row is every piece with one name."""
    out = []
    for how in (*WAYS, "loose"):
        rows = {}
        for leaf in leaves.values():
            if leaf.get("how") == how and not (how == "bought" and making.ALONG.search(leaf["label"])):
                rows.setdefault(leaf["label"], []).append(leaf)
        if not rows:
            continue
        if how in making.CUT:
            rows = dict(sorted(rows.items(), key=lambda row: (len(row[1][0].get("letter", "")), row[1][0].get("letter", ""))))
        n = sum(map(len, rows.values()))
        each = _listed([f"{len(same)} × {label}" for label, same in rows.items()]) + "."
        if how == "sheet":
            kinds = [_sheets_of(cut, stock) for stock in cut["stocks"]] if cut else list(dict.fromkeys(same[0]["material"] if cut is False else _stock(same[0]) for same in rows.values()))
            boards = bool(cut) and any(stock.get("thing") == "board" for stock in cut["stocks"])
            title = f"Cut {n} {'piece' if boards else 'panel'}{'s' * (n > 1)}"
            words = f"From {_listed(kinds)}." + (f" Write each letter on its {'piece' if boards else 'panel'} as you cut it." if cut else " There is no cut list for it yet. Make says why." if cut is False else "")
        elif how == "cnc" and bit and bit["machine"]["origin"]:
            title = f"Cut {n} piece{'s' * (n > 1)} with your Shaper Origin"
            words = f"From {_listed([_inside_a_sentence(stock['material']) for stock in bit['stocks']])}. Make puts the files on a USB stick or helps you upload them."
        elif how == "cnc":
            kinds = [_lasered(bit, stock) for stock in bit["stocks"]] if bit else list(dict.fromkeys(same[0]["material"] if bit is False else _stock(same[0]) for same in rows.values()))
            title = f"Cut {n} piece{'s' * (n > 1)} on your CNC router"
            words = f"From {_listed(kinds)}." + (" There is no CNC file for it yet. Make says why." if bit is False else " Make has the file and which piece is which.")
        elif how == "laser":
            kinds = [_lasered(beam, stock) for stock in beam["stocks"]] if beam else list(dict.fromkeys(same[0]["material"] if beam is False else _stock(same[0]) for same in rows.values()))
            title = f"Laser-cut {n} piece{'s' * (n > 1)}"
            words = f"From {_listed(kinds)}." + (" There is no laser file for it yet. Make says why." if beam is False else " Make has the file and which piece is which.")
        elif how == "cutter":
            kinds = list(dict.fromkeys(_inside_a_sentence(same[0]["material"]) for same in rows.values()))
            flipped = sorted({_inside_a_sentence(s["material"]) for s in blade["sheets"] if s["mirrored"]}) if blade else []
            title = f"Cut {n} piece{'s' * (n > 1)} on your cutting machine"
            words = f"From {_listed(kinds)}." + (" There is no cutting file for it yet. Make says why." if blade is False else " Make has the files." + (f" The files aren't mirrored: cut the {_listed(flipped)} with Mirror on." if flipped else ""))
        elif how == "leather":
            title = f"Cut {n} piece{'s' * (n > 1)} of leather"
            words = f"From {_listed(list(dict.fromkeys(_stock(same[0]) for same in rows.values())))}. Make has a paper pattern at real size, and a file for a laser or a cutting machine that can cut it."
        elif how is None:
            title, words = f"Print {n} part{'s' * (n > 1)}", each
        elif how == "ordered":
            title, words = f"Order {n} part{'s' * (n > 1)}", _listed([f"{len(same)} × {label}, {_stock(same[0])}" for label, same in rows.items()]) + "."
        elif how == "bought":
            title, words = "Buy these", _many([{"kind": "bought", "name": label} for label, same in rows.items() for _ in same]) + "."
        else:
            title, words = f"{n} other piece{'s' * (n > 1)}", "nurb doesn't know yet how to get " + ("it" if n == 1 else "them") + f": {_listed(list(rows))}. Ask in the chat."
        out.append((how, rows, title, words))
    return out


def _sheets_of(cut, stock):
    """"one 4 × 8 ft sheet of 3/4 in plywood"."""
    many = sum(sheet["material"] == stock["material"] and abs(sheet["thick"] - stock["thick"]) < 0.1 for sheet in cut["sheets"])
    material = _inside_a_sentence(stock["material"])
    return f"{ {1: 'one', 2: 'two', 3: 'three', 4: 'four'}.get(many, many)} {stock['sheet_said']} {stock.get('thing', 'sheet')}{'s' * (many > 1)} of {material}"


def _lasered(beam, stock):
    """"one sheet of 1/8 in birch plywood"."""
    many = sum(sheet["stock"] is stock for sheet in beam["sheets"])
    material = _inside_a_sentence(stock["material"])
    return f"{ {1: 'one', 2: 'two', 3: 'three', 4: 'four'}.get(many, many)} sheet{'s' * (many > 1)} of {material}"


def _inside_a_sentence(name):
    return name[0].lower() + name[1:] if name[1:2].islower() else name


def _listed(said):
    return " and ".join([", ".join(said[:-1]), said[-1]] if len(said) > 1 else said)


def _stock(leaf):
    material = leaf["material"]
    if material[1:2].islower():  # "Birch plywood", inside a sentence
        material = material[0].lower() + material[1:]
    # "18 mm plywood" has said it.
    said = "thick" not in leaf or re.search(rf"(?<![\d.]){leaf['thick']:g} ?mm\b", material) or (leaf.get("how") == "ordered" and ordered.says(material, leaf["thick"]))
    return material if said else f"{material}, {leaf['thick']:g} mm thick"


def _ways(leaves, cut=None, beam=None, blade=None, bit=None, painted=None, design="", hides=None):
    """What to get ready for a thing that is not all printed: (the pictures of the first page,
    a page for each way with every piece and its size, the rows for the pieces, and for what to buy)."""
    from . import leather_steps

    flat = {place: row for row in (hides or {}).get("rows", ()) for place in row["pieces"]}
    overview, pages, rows, buy = [], [], [], []
    for how, named, title, words in _grouped(leaves, cut, beam, blade, bit):
        place_of = {id(leaf): place for place, leaf in leaves.items()}
        ones = [same[0]["meshes"] + (painted or {}).get(place_of[id(same[0])], []) for same in named.values()]
        if how == "leather":  # its size is that of the flat piece
            ones = [leather_steps.lying(flat[place], same[0]["meshes"][0]) if (place := place_of[id(same[0])]) in flat else meshes for meshes, same in zip(ones, named.values())]
        # Panels where they stand say what they make. Anything else is laid out, one of each.
        scene = [m for same in named.values() for leaf in same for m in leaf["meshes"]] if how in making.CUT else _laid(ones)
        overview.append((_scene(scene), CORNERS[0], title))
        listed = [{"name": label, "count": len(same), "how": how or "printed", **({"material": same[0]["material"]} if "material" in same[0] else {}), **({"letter": same[0]["letter"]} if "letter" in same[0] else {}), **({"tool": "Shaper Origin"} if how == "cnc" and bit and bit["machine"]["origin"] else {})} for label, same in named.items()]
        (buy if how == "bought" else rows).extend(listed)
        if how == "cnc" and bit and bit["machine"]["origin"]:
            from . import origin

            pages.append(("Shaper Origin", f"{title}. {words} {origin.set_up(bit)}", [(_scene(scene), CORNERS[0], "")], (), ()))
            for sheet in bit["sheets"]:
                row = sheet["pieces"][0]["row"]
                same = named.get(row["name"]) or next(iter(named.values()))
                pages.append((f"Cut {row['name']}", origin.step(sheet, design, bit["unit"]), [(_scene(same[0]["meshes"]), CORNERS[0], f"{len(row['pieces'])} x {row['name']}")], (), ()))
            continue
        # The cut list itself goes in front of the steps, with its sizes checked. Without one, there is no size to cut to.
        if how in WAYS and not (how == "sheet" and cut is not None):
            size = {label: ", " + " x ".join(f"{v:g}" for v in same[0]["size"]) + " mm" if "size" in same[0] and not (how == "cnc" and bit is False) and not (how == "laser" and beam is False) and not (how == "cutter" and blade is False) else "" for label, same in named.items()}
            told = f"{title}." if how in (None, "bought") else f"{title}. {words}"
            pages.append((WAYS[how], told, [(_scene(meshes), CORNERS[0], f"{len(same)}{'x' if how == 'bought' else ' x'} {label}{size[label]}") for meshes, (label, same) in zip(ones, named.items())], (), ()))
    return overview, pages, rows, buy


def _laid(things):
    """Things side by side on the ground, the tallest at the back."""
    spans = [_span(meshes) for meshes in things]
    order = sorted(range(len(things)), key=lambda i: -spans[i][1][2] + spans[i][0][2])
    across = max(sum(high[0] - low[0] for low, high in spans) / max(1, round(len(things) ** 0.5)), max(high[0] - low[0] for low, high in spans))
    gap = across * 0.15
    out, x, y, deep = [], 0.0, 0.0, 0.0
    for i in order:
        low, high = spans[i]
        wide, far = high[0] - low[0], high[1] - low[1]
        if x and x + wide > across * 1.1:
            x, y, deep = 0.0, y - deep - gap, 0.0
        out += _moved(things[i], np.array([x - low[0], y - far - low[1], -low[2]]))
        x, deep = x + wide + gap, max(deep, far)
    return out


def _spoken(name):
    """A thing's name as a list shows it. The Print view's `_beside` says it the same way."""
    name = " ".join(name.replace("_", " ").split())
    return name[:1].upper() + name[1:]


def _names(items):
    return list(dict.fromkeys(item["name"] for item in items))


def _table(behind):
    """The bit of desk under the thing, which the film leaves out: it has a ground of its own with a shadow on it."""
    return [(name, mesh) for name, mesh in behind if np.ptp(mesh.vertices[:, 2]) < 1e-6]


def _goes_on(rests, standing, behind, use, eyes, leaves, puts):
    """(the step in which somebody puts what the finished thing is for in its place, the picture of the end, all that stands there then).
    It is theirs already, so it is on no list and stays gray."""
    meshes = [m for thing in rests for m in thing["meshes"]]
    for _, mesh in meshes:
        mesh.metadata["beside"] = "thing"
    meshes = [(f"color-{in_use.GRAY[1:]}-0" if name == THING else name, mesh) for name, mesh in meshes]
    names = list(dict.fromkeys(_the(name, True) for thing in rests if (name := _spoken(thing["name"])) and thing["name"] != "an obstacle"))
    block = lambda some, thing: {"leaves": {}, "label": "", "thing": thing, "meshes": some}  # noqa: E731
    with progress.heard(lambda what: None):  # nobody waits for this one by itself
        steps = _order({0: block(standing, False), 1: block(meshes, True)}, [], [])
    way = next((step["ways"][1] for step in steps[1:] if 1 in step["ids"]), UP)
    eye = use.eye if use is not None and use.patch is not None else np.asarray(eyes[0], dtype=float)
    # Right over its place, so that the picture shows both.
    apart = _apart({"ids": [1], "ways": {1: way}, "near": 0.12 * _size(standing)}, {1: meshes}, standing, _size(standing))
    shot = lambda some: raster.Shot(standing + behind + some, in_use.around(use, standing, behind + some, eye))  # noqa: E731
    one = len(rests) == 1
    where = "its place" if not names or one and not re.search(r"[^s]s$", names[0]) else "their place" if one else "their places"
    page = (None, f"Put {_listed(names) if names else 'what it holds'} in {where}.", [(shot(apart), tuple(eye), "")], (), ())
    puts.append((page[2][0][0], step_moves.Puts([m for m in standing + behind if m not in _table(behind)], {"rests": meshes}, {"rests": way}, hold={place: leaf["meshes"] for place, leaf in leaves.items()})))  # without a name: a video only has those of pieces
    done = shot(meshes)
    done.used["clear"] = bool(use and use.clear)
    return page, [(done, tuple(eye), "")], standing + behind + meshes


def _with_hardware(parts, hardware, items, inside, shown, bring):
    """The page of parts, and one of everything that is not printed when there is anything."""
    drawn = {item["name"]: item for item in reversed(items)}
    pictures = [(hardware_picture(drawn[row["name"]]), CORNERS[0], f"{row['count']}x {plain(row['name'])}") for row in hardware if row["name"] in drawn]
    text = ["Get these before you start."] if hardware or shown else []
    if any(row["kind"] == "insert" for row in hardware):
        text.append("You also need a soldering iron to set the inserts.")
    pictures += [(_scene(meshes), CORNERS[0], name[:1].upper() + name[1:]) for name, meshes in shown.items()]
    words = [f"{row['count']}x {plain(row['name'])}" for row in hardware if row["name"] not in drawn] + bring
    if words:
        text.append(f"Also have ready: {', '.join(words)}.")
    embedded = sorted({plain(item["name"]) for same in inside.values() for item in same if item.get("method") == "embed"})
    if embedded:
        text.append(f"These go in while the part prints: {', '.join(embedded)}.")
    if not pictures:
        # Nothing but words: they go on the page of parts.
        heading, first, *rest = parts
        return [(heading, " ".join([first, *text]), *rest)]
    return [parts, ("Hardware", " ".join(text), pictures, (), ())]


def _readied(leaves, inside, puts):
    """A page for each part that something goes into before the part goes anywhere, and
    another for a board, whose screws only reach once the inserts are in."""
    plan, kinds = [], {}
    for place, leaf in leaves.items():
        if any(item.get("method") != "embed" for item in inside.get(place, ())):
            kinds.setdefault(leaf["label"], []).append(place)
    for label, places in kinds.items():
        one = _the(label) if len(places) == 1 else f"each {label}"
        place = places[0]
        meshes = leaves[place]["meshes"]
        standing = meshes + [item["mesh"] for item in inside[place] if item.get("method") == "embed"]
        todo = [(p, item) for p in places for item in inside.get(p, ()) if item.get("method") != "embed"]
        for kinds_now in ([k for k in READY if k != "board"], ["board"], JOINS):
            every = [(p, item) for p, item in todo if item["kind"] in kinds_now]
            mine = [item for p, item in every if p == place]
            if not mine:
                continue
            said = []
            for kind in kinds_now:
                same = [i for i in mine if i["kind"] == kind and i.get("method") != "side"]
                if kind in READY and same:
                    said.append(READY[kind].format(what=_many(same), part=one, they_sit="it sits" if len(same) == 1 else "they sit"))
            if side := [i for i in mine if i.get("method") == "side"]:
                hold = "it" if len(side) == 1 else "each nut"
                said.append(f"Slide {_many(side)} into {one} from the side. Hold {hold} against the stop while starting the screw.")
            if not said:
                said = [f"Fasten the board with {_many(mine)}."]
            plan.append((None, " ".join(said), _labelled(_hardware_views(standing, mine, leaves, _size(meshes))), _boxed([item for _, item in every]), [label, *_names(mine)]))
            puts.append((plan[-1][2][0][0], step_moves.Puts(standing, items=mine, hold={"": meshes}, placed=[item for item in inside[place] if any(item["mesh"] is one for one in standing)])))
            standing = standing + _of(mine)
    return plan


def _eyes(glb_bytes, use=None):
    """The corners, first the one that the page and the pictures of the whole design are seen from (`facing`)."""
    if use is not None and use.back is not None:
        return sorted(CORNERS, key=lambda c: not np.allclose(c, use.eye))
    view, _ = once("facing", lambda: facing.of(glb_bytes, CORNERS[0]), (hashlib.sha256(glb_bytes).hexdigest(), kept_answers.code()))
    return sorted(CORNERS, key=lambda c: not np.allclose(c, view)) if not np.allclose(view, CORNERS[0]) else CORNERS


def _corners(blocks, corners=CORNERS):
    """The corners to look from, the usual one first, without those a wall or a pegboard hides it from."""
    middle = np.mean(_span([m for b in blocks.values() if not b["thing"] for m in b["meshes"]]), axis=0)
    away = [np.mean(_span(blocks[i]["meshes"]), axis=0) - middle for i in _place(blocks)]
    return [c for c in corners if all(a @ c <= 1 for a in away)] or corners


def _built(blocks, joins, leaves, fitted, cut, alone=None, order=None, eyes=CORNERS, far=_far, puts=None, blocked=((), None)):
    """The pages that put `blocks` together, and everything standing at the end of them.
    `alone` is the part's name when there is only one, and its screws go into the world. `order` is the steps
    when they are known already: one with `apart` leaves the piece of that name on the table with all that is on it, and
    one that `brings` (that piece, the way) puts it on. `eyes` is CORNERS, the one the design is seen from first. `puts` gets
    (a step's first picture, what moves in it), for `step_moves`. `blocked` is what the build found wrong, and gets (a step's first picture, what that is there)."""
    meshes_of = {i: [m for place in b["leaves"] for m in fitted.get(place, b["meshes"])] for i, b in blocks.items()}
    if cut:
        place, steps = [], _order_pieces(blocks) if "row" not in next(iter(blocks.values())) else [
            {"ids": [i], "ways": {i: np.array([0, 1.0, 0])}, "tilt": False, "joint": next(iter(b["leaves"].values()))["joint"]} for i, b in blocks.items()]
    else:
        place = _place(blocks)
        steps = alike.joined(blocks, order or _order(blocks, place, _driven(joins)), place, joins)
    home = {p: i for i, b in blocks.items() for p in b["leaves"]}
    step_of = {i: n for n, step in enumerate(steps) for i in step["ids"]}
    lands = next((n for n, step in enumerate(steps) if step.get("lands")), None)

    def when(item):
        """The step this goes with. What only sits in a piece goes on with the first one it touches, not the last, and
        tape on one side of a box when the box gets to its place."""
        if (given := next((n for n, step in enumerate(steps) if any(item is one for one in step.get("tape", ()))), None)) is not None:
            return given
        at = [step_of[home[p]] for p in item["through"] if home[p] in step_of]
        if TAPE.search(item["name"]) and item.get("fastens", True) and len(set(at)) == 1:
            # A small case of its own is closed on the table, and gets to its place in a later step.
            own = next((n for n, step in enumerate(steps) if n > at[0] and step.get("near") and "brings" in step and home[item["through"][0]] == step["brings"][0]), lands)
            if own is not None and at[0] < own:
                return own
        return (joined if item.get("fastens", True) else min)(at)

    joined, aside = _joined(steps), {}
    size = _size([m for i in step_of for m in blocks[i]["meshes"]])
    later = any("places" in step for step in steps)  # the wall comes with one of the steps, and hides nothing before
    corners = eyes if later else _corners(blocks, eyes)
    corner = corners[0]
    plan = []
    standing = [] if later else [m for i in place for m in meshes_of[i]]
    there, shut, loose = [] if later else list(place), set(), {}
    placed, wires = [], set()  # the hardware that is in already, and the ids of what is a wire's
    for n, step in enumerate(steps):
        if "page" in step:  # nothing is put anywhere, only something done to what stands there
            if not step["page"].get("pictures"):
                # A half that lies beside it is in the picture too, with the wires that go over to it.
                seen, cable = standing, step.get("only", [])
                other = next(((aside[one["brings"][0]], one["brings"][1]) for one in steps[n:] if "brings" in one and one["brings"][0] in aside), None)
                if other and "between" in step:
                    ends = {id(mesh) for key in step["hides"] for _, mesh in loose.get(key, ())}
                    seen, half = ([m for m in some if id(m[1]) not in ends] for some in (standing, other[0]))
                    apart = _apart({"ids": [0], "ways": {0: other[1]}}, {0: half}, seen, size)
                    by = _span(apart)[0] - _span(half)[0]
                    if any(mesh is step["board"] for _, mesh in half):
                        cable = _moved(cable, by)
                    seen = seen + apart + step["between"](by)
                eye = max(corners, key=lambda c: (step["from"] @ c > 0, c is corner)) if "from" in step else corner
                step["page"] = {**step["page"], "pictures": [(_scene(seen + cable), eye, "")]}
                if "pulls" in step:  # the same once more with the plug out
                    step["page"]["pictures"].append((_scene(seen + _moved(cable, step["pulls"])), eye, ""))
                    step["page"]["printed"] = step["page"]["pictures"][-1:]
            plan.append(step["page"])
            continue
        ids, first = step["ids"], not there or "apart" in step
        for i in ids:  # of two with one name, the second one that comes is "the other"
            same = [q for q, b in blocks.items() if not b["thing"] and b["label"] == blocks[i]["label"] and not re.search(r" ([A-Z]|\d+)$", b["label"])]
            blocks[i]["twins"] = None if len(ids) > 1 or len(same) < 2 else "one" if not any(q in there for q in same) else "the other" if len(same) == 2 else "another"
        if "apart" in step:
            aside[step["apart"]], standing = standing, []
        walls = [m for i in place for m in meshes_of[i]] if "places" in step else []
        if step.get("places") == "first":
            standing, there, walls, corners = standing + walls, there + place, [], _corners(blocks, eyes)
            corner = corners[0]
        # A tube whose other end is still free, or a cable that hangs out of the box, looks different until its step comes.
        gone = {id(mesh) for key in step.get("settles", ()) for _, mesh in loose.pop(key, ())}
        standing = [m for m in standing if id(m[1]) not in gone] + step.get("also", [])
        looks, rests = step.get("looks", {}), step.get("rests", {})
        loose.update({**looks, **rests})
        standing += [m for meshes in rests.values() for m in meshes]  # there already, and not in the hand
        now = {**meshes_of, **{i: looks[i] for i in ids if i in looks}}
        wires |= {id(mesh) for meshes in (*(meshes for key, meshes in looks.items() if key not in ids or step_moves.yields(blocks[key]["label"])), *rests.values(), step.get("then", ())) for _, mesh in meshes}
        if ids:
            now[ids[0]] = now[ids[0]] + [m for key, meshes in looks.items() if key not in ids for m in meshes]
        added = [m for i in ids for m in now[i]] + ([*aside.pop(step["brings"][0]), *(m for meshes in looks.values() for m in meshes)] if "brings" in step else [])
        added = [m for m in added if id(m[1]) not in gone]
        text, looking, pictures = step.get("said") or _said(blocks, step, place, there, first), corner, []
        if first:
            apart = added
            if "said" in step:  # seen from the side the next piece comes from
                looking = max(corners, key=lambda c: (sum(way @ c > 0 for way in step["ways"].values()), c is corner))
        else:
            drawn = {i: _turned_back(meshes, blocks[i]["turns"]) if "turns" in blocks.get(i, ()) else meshes for i, meshes in now.items()}
            apart = _apart(*(({"ids": [0], "ways": {0: step["brings"][1]}}, {0: added}) if "brings" in step else (step, drawn)), standing, size)
            # From where each comes off towards the eye, when the usual corner is behind them all.
            sides = [step["from"]] if "from" in step else list(step["ways"].values())
            if sides and all(way @ looking < -0.1 for way in sides):
                looking = max(corners, key=lambda c: sum(way @ c > 0 for way in sides))
        into = "eye" in step and not first
        if "shots" in step:
            pictures += step["shots"]
        elif into:
            # The wires that hang from it come along, and so does the tape between it and the box.
            hanging = [m for meshes in looks.values() for m in meshes]
            thing = [m for m in added if not any(m[1] is mesh for _, mesh in hanging)]
            under = [item for item in joins if when(item) == n and TAPE.search(item["name"]) and any(home[p] in step["names"] if "names" in step else home[p] in ids for p in item["through"])]
            over = [item for item in under if _comes_last(item, thing, step["eye"].way)]
            pictures.append((seat.Spot(step["eye"], standing, thing, hanging + _of([item for item in under if not any(item is other for other in over)]), shines=step.get("shines")), None, "Where it goes"))
        elif not alone:
            # A wire that is fastened at both ends already hangs between what stands there and what comes.
            between = step["between"](_span(apart)[0] - _span(added)[0]) if "between" in step and not first else []
            scene = _scene(standing + apart + between + step.get("only", []))
            if not first and len(step.get("was", ())) > 1 and (names := alike.tags(blocks, ids)):
                if min(_size(now[i]) for i in ids) < 0.15 * size:  # key caps on a rack, where nobody could tell them apart
                    under = _touching(blocks, ids[0], there)
                    on = [m for q in under for m in meshes_of[q]] or standing
                    beside = [m for q in there if q not in under and any(_size(meshes_of[q]) < _size(meshes_of[p]) and _touching(blocks, q, [p]) for p in under) for m in meshes_of[q]]
                    pictures.append((alike.Tagged(_scene(on + beside + added), alike.facing(on, [now[i] for i in ids], step["ways"][ids[0]], looking), [(names[i], now[i]) for i in ids], near=True), None, "Which goes where"))
                else:
                    drawn = iter(apart)  # as `_apart` hands them out
                    scene = alike.Tagged(scene, looking, [(names[i], [next(drawn) for _ in now[i]]) for way in {tuple(way): way for way in step["ways"].values()}.values() for i in ids if tuple(step["ways"][i]) == tuple(way)])
            pictures.append((scene, looking, "" if looking is corner else (_turned(looking, eyes[0]) or "from the other side").capitalize()))
        pictures += step.get("beside", [])
        mine = [item for item in joins if when(item) == n]
        said, glues = _glued(blocks, ids, there)
        plainly = not first and "said" not in step and not step.get("joint") and not (place and there == place) and not all("turns" in blocks[i] for i in ids)
        # The screws of a hinge that goes on in this step are said with it.
        its = [item for item in mine if any(item.get("hinge") is other for other in mine)] if plainly else []
        one, held = _in_one(blocks, step, there, [item for item in mine if not any(item is other for other in its)], home, said) if plainly else (None, False)
        which = alike.where(blocks, ids) if len(step.get("was", ())) > 1 else ""
        # Drawers that only slide in between shelves need nothing marked.
        for i in ids:
            blocks[i]["twins"] = None  # which of two it is, is said once
        heights = () if any(blocks[i].get("own") for i in ids) else _along(far, blocks, ids, there) if not which or mine or said or any(len(blocks[i]["leaves"]) == 1 for i in ids) else ()
        text = " ".join(filter(None, [one or " ".join([text, *said]), which, *heights]))
        kept = [i for i in _keeps(blocks, ids, there, joins) if i not in shut]
        shut.update(kept)
        before, standing, there = standing, standing + added + step.get("then", []) + walls, there + ids
        if into:
            # Screws that go in from the side somebody looks in from are in the second picture, and any other has one of its own.
            front = [item for item in _driven(mine) if not TAPE.search(item["name"]) and -item["way"] @ step["eye"].way > 0.5]
            pictures.append((seat.Spot(step["eye"], before + step.get("then", []) + hanging + _of(under), thing, screws=front, shines=step.get("shines")), None, "In its place" + (f", with its screw{'s' * (len(front) > 1)}" if front else "")))
        shut_off = None
        if mine:
            them = "them" if len(ids) > 1 or ids and blocks[ids[0]].get("wired") else "it"
            screws, pins, wall = ([i for i in mine if i["kind"] == kind] for kind in ("screw", "pin", "wall_screw"))
            it = _the(alone) if alone else them
            sits, holds = ([i for i in mine if i["kind"] == "bought" and i["fastens"] == fastens] for fastens in (False, True))
            said = [f"{'Put' if alone or first else 'Then add'} {_many(sits)}{alike.each(step, sits)}{f' on {it}' if alone or first else ''}{f' with {_many(its)}' if its else ''}."] * bool(sits)
            holds, screws = ([], []) if held else ([item for item in holds if not any(item is other for other in its)], screws)
            said += [f"Fasten {it if alone or not sits else 'everything' if not first else 'them'} with {_many(holds, bool(order))}{alike.each(step, holds)}."] * bool(holds)
            said += [f"Fasten {it} with {_many(screws, bool(order))}{alike.each(step, screws)}."] * bool(screws) + [f"Push in {_many(pins)}."] * bool(pins) + [f"{_holes_for(wall, f'Hold {it} against the wall, level and as high as you want it,')}{'Then screw' if _holes_for(wall) else 'Screw'} {'it' if _holes_for(wall) and it != 'them' else it} to the wall with {_many(wall)}."] * bool(wall)
            said = ["Do one after the other."] * bool(len(step.get("was", ())) > 1 and (holds or screws)) + said
            for name, them in _by_glue((row, item) for item in mine for row in item.get("glued") or ()).items():
                nouns = [_noun(item["name"]) for item in them]
                said.append(f"Glue the {_listed([_plural(noun) if nouns.count(noun) > 1 else noun for noun in dict.fromkeys(nouns)])} in place{name}.")
            glues += [row["glue"] for item in mine for row in item.get("glued") or ()]
            text = " ".join(([] if alone else [text]) + said)
            text = re.sub(r"^((?:Fasten .+ to the box|Stick .+))\. Fasten (?:it|them) with", lambda m: m[1] + ("," if ", " in m[1] else "") + " with", text)
            if "back" in step:  # tape goes on the thing in the hand first, and that is where somebody looks for it
                tape = [item for item in mine if TAPE.search(item["name"])]
                pictures = [*_labelled(_hardware_views(step["back"], [_flat_on(item, step["back"]) for item in tape], {item["piece"]: {"meshes": step["back"]} for item in tape}, _size(step["back"]), eyes), eyes[0]), *pictures]
                front, under, into = [], tape, True
            pictures += _labelled(_hardware_views(standing, [item for item in mine if not into or not any(item is one for one in (*front, *under))], leaves, _size(standing), eyes), eyes[0])
            if order and (hidden := [item for item in _driven(mine) if not TAPE.search(item["name"]) and _shut_off(item, standing)]):
                step["more"] = " ".join(filter(None, [step.get("more"), f"nurb sees no straight way for a screwdriver to {'this screw' if len(hidden) == 1 else 'these screws' if len(hidden) == len(mine) else f'{len(hidden)} of these screws'}. Ask for a change in the chat before you print."]))
                by = [b["label"] for i, b in blocks.items() if i in there and any(_shut_off(item, [m for m in standing if any(m[1] is one for _, one in now[i])]) for item in hidden)]
                shut_off = {"many": len(hidden), "holds": blocks[(ids or [home[hidden[0]["through"][0]]])[0]]["label"], "by": f"the {_listed(by)} {'is' if len(by) == 1 else 'are'}" if by else "something is"}
            if any(item.get("nowhere") for item in mine):
                step["more"] = " ".join(filter(None, [step.get("more"), "The design doesn’t show what it goes on. Ask for that in the chat before you print."]))
            standing = standing + _of(mine)
        if kept and "said" not in step:
            text = f"{text} That holds {_some(blocks, kept, there)} in place."
        uses = [_spoken(leaf["name"]) if blocks[i]["thing"] else leaf["label"] for i in step.get("names", ids) for leaf in blocks[i]["leaves"].values()]
        glue = {"pins": ["1.75 mm filament", "Glue"], None: []}.get(step.get("joint"), ["Glue"])
        many = len(step.get("was", (n,)))
        if pictures and (wrong := _wrong(blocked[0], blocks, step, there, mine, placed, bool(shut_off))):
            blocked[1].append((pictures[0][0], wrong))
        placed += mine if puts is None else ()
        if puts is not None and pictures:
            moved = {i: now[i] for i in ids} if "brings" not in step else {step["brings"][0]: added}
            ways = step["ways"] if "brings" not in step else {step["brings"][0]: step["brings"][1]}
            puts.append((pictures[0][0], step_moves.Puts(
                [m for m in before if id(m[1]) not in gone], {i: [m for m in meshes if id(m[1]) not in gone] for i, meshes in moved.items()}, ways, mine, first,
                hold={i: blocks[i]["meshes"] for i in there if i not in ids},
                names={i: blocks[i]["label"] for i in moved if i in blocks}, turned={i for i in ids if "turns" in blocks[i]}, glued=bool(glues) and not first,
                leaves={i: [leaf for j in ([i] if "brings" not in step or i != step["brings"][0] else [j for j in there if any(m[1] is one for m in added for _, one in blocks[j]["meshes"])]) for leaf in blocks[j]["leaves"].values()] for i in blocks if i in {*there, *ids, *moved}},
                placed=list(placed), wires=set(wires), after=standing,
            )))
            placed += mine
        plan.append((None, (text, step.get("more"), shut_off, step.get("tools"), many) if "more" in step or many > 1 else text, pictures, _boxed(mine), [*dict.fromkeys([*uses, *step.get("uses", ())]), *([] if first else glue), *dict.fromkeys(glues), *_names(mine)]))
    return plan, standing


def _wrong(found, blocks, step, there, mine, placed, said):
    """Why this step can't be done as the thing is designed, or None. `found` is [(rule, the pieces)], and `said` is when the step tells of its screws by itself."""
    home, ids, out = {place: i for i, block in blocks.items() for place in block["leaves"]}, step["ids"], []
    among = lambda some: [i for i in dict.fromkeys(home.get(place) for place in some) if i is not None and i in there]  # noqa: E731
    it = _some(blocks, ids, ids)
    runs, shut, heads, loose = [], [], {}, []
    for rule, some in found:
        if rule in ("screw_reach", "screw_hidden"):
            screw, over = some
            # What is bought lies on it from an earlier step on. In the same step it can go on after the screw.
            if any(item.get("place") == screw for item in mine) and (among([over]) or any(item.get("place") == over for item in placed)):
                heads.setdefault(over, set()).add(screw)
        elif len(some) == 1:
            loose += [i for i in among(some) if i in ids and len(there) > len(ids)]  # the first one stands on the table
        elif len(mates := among(some)) > 1 and any(i in ids for i in mates):
            if rule != "no_way_in":
                runs.append(mates)
            elif len(mates) == len({home.get(place) for place in some}) and step["tilt"] and not step.get("how"):
                shut += [i for i in mates if i not in ids]
    if runs:
        for one, other in dict.fromkeys(tuple(sorted(pair, key=lambda i: i not in ids)) for pair in runs):
            out.append(f"{_some(blocks, [one], [one])} runs into {_some(blocks, [other], [other]) if blocks[one]['label'] != blocks[other]['label'] else 'the other one'}, so they can’t go together like this.")
        out = list(dict.fromkeys(out))[:2]
    elif shut:
        out.append(f"{it} can’t get in here: {_some(blocks, shut, shut)} {'is' if len(shut) == 1 else 'are'} in the way.")
    if heads and not said:
        over = among(heads)
        names = _listed([*([_some(blocks, over, over)] if over else []), *dict.fromkeys(f"the {_inside_a_sentence(_noun(item['name']))}" for item in placed if item.get("place") in heads)])
        many, all_ = len(set().union(*heads.values())), sum(item.get("fastens", True) for item in mine)
        which = ("the screw" if many == 1 else "the screws") if many == all_ else f"{COUNTS[many] if many < len(COUNTS) else many} of the screws"
        out.append(f"you can’t get a screwdriver to {which}: {names} {'covers' if len(heads) == 1 else 'cover'} {'its head' if many == 1 else 'their heads'}.")
    if loose and not out:
        out.append(f"nothing touches {_some(blocks, loose, loose)}, so nothing holds {'it' if len(loose) == 1 else 'them'} here.")
    return " ".join(one[:1].upper() + one[1:] for one in out) or None


def _twins(blocks, first, pages, twins, own, fitted):
    """The page that builds the others which are like the first one but have another name, or pieces with names of their own.
    `pages` are the first one's, `twins` is [(the block, {its piece: theirs})] and `own` the hardware in each."""
    used = list(dict.fromkeys(name for *_, uses in pages for name in uses))
    order = [place for name in used for place, leaf in first["leaves"].items() if leaf["label"] == name]
    glues = [name for name in used if name not in {leaf["label"] for leaf in first["leaves"].values()} and not any(item["name"] == name for items in own.values() for item in items)]
    was, out = sum(page_[1][4] if isinstance(page_[1], tuple) else 1 for page_ in pages), []
    for ids, takes in alike.others(blocks, first, twins, order):
        holds = [item for i in ids for item in own[i]]
        whole = [[m for place in blocks[i]["leaves"] for m in fitted[place]] + _of(own[i]) for i in ids]
        text = f"Build {alike.named(blocks, ids)} the same way as {_mid(first) if re.search(r" ([A-Z]|\d+)$", first["label"]) else _the(_mid(first))}. {takes}".strip()
        labels = [leaf["label"] for i in ids for leaf in blocks[i]["leaves"].values()]
        out.append((None, (text, None, None, None, was * len({blocks[i]["label"] for i in ids})), [(_scene(_laid(whole)), CORNERS[0], "")], _boxed(holds), list(dict.fromkeys([*labels, *glues, *_names(holds)]))))
    return out


def _joined(steps):
    """What says at which step pieces are all together, by the steps they came with: the last of them, or the one that
    brings one half of a box to the other."""
    halves, after = [], []
    for n, step in enumerate(steps):
        if "apart" in step or not halves:
            halves.append(set())
        halves[-1].add(n)
        if "brings" in step:
            other = next(half for half in halves if any(step["brings"][0] in steps[k]["ids"] for k in half))
            halves = [half for half in halves if half is not other]
            halves[-1] |= other
        after.append([set(half) for half in halves])

    def joined(came):
        came = set(came)
        return next((n for n, now in enumerate(after) if any(came <= half for half in now)), None)

    return joined


def _by_glue(rows):
    """{" with waterproof glue": [what it is for, ...]}, and under "" what needs no name for its glue."""
    out = {}
    for row, what in rows:
        same = out.setdefault(f" with {row['named']}" if row["named"] else "", [])
        if not any(what is one for one in same):
            same.append(what)
    return out


def _nets(leaves):
    """Is something here folded by hand, as its glue says? Only a net is glued to itself, and nurb has it flat and never folded: so a film of the
    thing going together would show sheets that lie on each other. The lines to fold on, which a cutting machine scores, say the same (`cutter_read.score`)."""
    return any(not row["to"] for leaf in leaves.values() for row in leaf.get("glued", ()))


def _glued(blocks, ids, there):
    """What to glue as these go on, in words, and the glues it takes: to what already stands, and to each other."""
    home = {place: i for i, block in blocks.items() for place in block["leaves"]}
    rows = [(row, (i, to)) for i in ids for leaf in blocks[i]["leaves"].values() for row in leaf.get("glued", ())
            for to in ([home[p] for p in row["to"] if home.get(p, i) != i and home[p] in [*there, *ids]] or [None] * (not row["to"] and len(blocks[i]["leaves"]) == 1))]
    said = []
    for name, pairs in _by_glue(rows).items():
        if folded := {i for i, to in pairs if to is None}:
            # Only a net is glued to itself, and it lies flat until somebody folds it.
            one = "Fold it and glue its tabs" if len(ids) == 1 else "Fold them and glue their tabs" if len(folded) == len(ids) else f"Fold {_some(blocks, folded, ids)} and glue the tabs"
            said.append(f"{one}{name}.")
        now, stands = [i for i in ids if any(i == one for one, to in pairs if to is not None)], [q for q in there if any(q == to for _, to in pairs)]
        if not now:
            continue
        together = any(to in ids for _, to in pairs)
        to = _some(blocks, stands, there)
        who = "it" if len(ids) == 1 else "them" if len(now) == len(ids) else _some(blocks, now, ids)
        said.append(f"Glue {who} {f'to {to}' if stands else ''}{' and ' if stands and together else ''}{'to each other' if stands and together else 'together' if together else ''}{name}.")
    return said, list(dict.fromkeys(row["glue"] for row, _ in rows))


def _in_one(blocks, step, there, mine, home, glued):
    """(a step as somebody would say it, whether its screws are in there), "Glue and screw the two rails (B) between the
    sides with 8 wood screws. They go through the sides into the rails.", or (None, False) for one that says it better
    by itself. Every word of it is measured: what touches, on which side, and what each screw goes through."""
    ids = step["ids"]
    if step["tilt"] or any(q in there for i in ids for how in CATCHES for q in blocks[i].get(how, ())):
        return None, False
    what, many, everyone = alike.named(blocks, ids), len(ids) > 1, [*there, *ids]
    turned = [item for item in mine if item["kind"] == "screw" or item["kind"] == "bought" and item.get("fastens")]
    # Nails, dowels and bolts are no screws.
    if not all(item["kind"] == "screw" or re.search(r"\bscrews?$", _noun(item["name"])) for item in turned):
        turned = []
    if all(blocks[i].get("own") for i in ids) and not glued and not mine:  # its lip reaches into half a dozen pieces, and it goes on top
        return f"Put {what} in {'its place' if not many else 'their places'}{_from(step)}. Nothing here is glued or screwed.", False
    between = _between(blocks, ids, there)
    into = {q for item in turned for p in item["through"] if (q := home.get(p)) in there}
    pairs = [(i, home[p]) for i in ids for leaf in blocks[i]["leaves"].values() for row in leaf.get("glued", ()) for p in row["to"] if home.get(p) in there]
    stands = {q for _, q in pairs}
    # One glue for all of them, and none that goes anywhere else, is said along with the rest.
    shared = len(glued) == 1 and re.fullmatch(r"Glue (it|them) to .+", glued[0]) and " each other" not in glued[0]
    if glued and not shared or turned and not into:
        return None, False
    among = lambda some: _some(blocks, [q for q in there if q in some], there)  # noqa: E731
    if between and between <= (into if turned else stands or between):
        where, on = f"between {among(between)}", between
    elif turned or stands:
        on = into or stands
        where = f"to {among(on)}"
    else:
        where, on = _rests(blocks, ids, there), set()
        if where and len({blocks[i]["label"] for i in ids}) > 1 and (where.count(" the ") > 2 or where.startswith("against") and len({q for i in ids for q in _touching(blocks, i, there)}) > 1):
            where = "in their places"  # nobody needs every piece round six drawers
    if not where:
        return None, False
    comes = _from(step)
    if where.startswith("under") or comes == " from the side" and (glued or turned):  # those say it, and the picture does
        comes = ""
    if comes == " from the side" and any(a @ b < -0.9 for a, b in itertools.combinations(step["ways"].values(), 2)):
        comes = " from both sides"
    verb = " and ".join(["glue"] * bool(glued) + ["screw"] * bool(turned)) or "put"
    using = " and ".join(filter(None, [*re.findall(r" with (.+)\.$", glued[0] if glued else ""), turned and _many(turned)]))
    comma = "," if "," in blocks[ids[-1]]["label"] else ""  # "the closet rod, cut 18 in long, between the ends"
    text = [f"{verb.capitalize()} {what}{comma} {where}{comes}{f' with {using}' if using else ''}{', one at a time' if step.get('stack') else ''}."]
    if turned and (path := _path(blocks, turned, home, everyone)):
        text.append(f"{'They go' if len(turned) > 1 else 'It goes'} {path}.")
    if sides := _on_each(turned) or alike.each(step, turned)[2:]:
        text[0] = f"{text[0][:-1]}, {sides}."
    if glued and stands != on:
        text.append(f"Glue goes everywhere {'they touch' if many else 'it touches'} {among(stands)}.")
    return " ".join(text), bool(turned)


def _from(step):
    ways = list(step["ways"].values())
    return " from below" if all(w[2] < -0.7 for w in ways) else " from the side" if all(abs(w[2]) <= 0.7 for w in ways) else ""


def _on_each(screws):
    """"4 on each side" or "10 from below and 4 on each side", or None for screws that all come from one side or from
    sides nobody can say in a few words. A picture shows only the ones that face it, and nobody should stop at those."""
    ways = {}
    for item in screws:
        way = tuple(int(n) for n in item["way"].round())
        ways[way] = ways.get(way, 0) + 1
    said = [f"{many} from {where}" for way, where in (((0, 0, 1), "below"), ((0, 0, -1), "above")) if (many := ways.pop(way, 0))]
    if len(ways) == 2 and tuple(-n for n in min(ways)) == max(ways) and len({*ways.values()}) == 1:
        said.append(f"{ways.popitem()[1]} on each side")
        ways = {}
    return None if ways or len(said) == 1 and "each" not in said[0] else _listed(said) or None


def _path(blocks, screws, home, everyone):
    """The way screws go, "through the sides into the rails", or None when they don't all go the same one."""
    first, last = set(), set()
    for item in screws:
        through = {home[p] for p in item["through"] if p in home}
        ends = {i for i in through if _through(item, blocks[i]["meshes"], end=True)}
        if len(ends) != 1 or through == ends:
            return None
        first |= through - ends
        last |= ends
    if {blocks[i]["label"] for i in first} & {blocks[i]["label"] for i in last}:
        return None
    if hinges := [item["hinge"] for item in screws if "hinge" in item]:
        into = _some(blocks, [i for i in everyone if i in last], everyone)
        noun = _noun(hinges[0]["name"])
        return f"through the {_plural(noun) if len({id(one) for one in hinges}) > 1 else noun} into {into}" if len(hinges) == len(screws) else None
    return " ".join(f"{word} {_some(blocks, [i for i in everyone if i in some], everyone)}" for word, some in (("through", first), ("into", last)))


def _between(blocks, ids, there):
    """The pieces that all of these stand between, one on either side of each, or an empty set."""
    found = []
    for i in ids:
        (low, high), near = _span(blocks[i]["meshes"]), _touching(blocks, i, there)
        sides = []
        for axis in range(3):
            pair = ([], [])
            for q in near:
                its_low, its_high = _span(blocks[q]["meshes"])
                other = [a for a in range(3) if a != axis]
                # A rail on the outside of two legs is at their ends too, and not between them.
                if (np.minimum(high, its_high) - np.maximum(low, its_low))[other].min() < TOUCH:
                    continue
                if its_low[axis] > high[axis] - TOUCH:
                    pair[1].append(q)
                elif its_high[axis] < low[axis] + TOUCH:
                    pair[0].append(q)
            if len(pair[0]) == len(pair[1]) == 1:
                sides.append({*pair[0], *pair[1]})
        if len(sides) != 1:
            return set()
        found.append(sides[0])
    return set().union(*found) if len({frozenset(blocks[q]["label"] for q in pair) for pair in found}) == 1 else set()


def _shop(block):
    """Is this one bought thing, with a step of its own?"""
    return len(block["leaves"]) == 1 and next(iter(block["leaves"].values())).get("how") == "bought"


def _touching(blocks, i, others):
    """The ones among `others` that this piece touches. Boxes that lie apart need no measuring, and nearly all do."""
    return [q for q in others if not blocks[q]["thing"] and _near(blocks[i], blocks[q]) and _gap_between(blocks[i]["meshes"], blocks[q]["meshes"]) < TOUCH]


def _near(one, other):
    (a, b, c), (d, e, f) = _box(one)
    (g, h, i), (j, k, l) = _box(other)
    return a <= j + TOUCH and g <= d + TOUCH and b <= k + TOUCH and h <= e + TOUCH and c <= l + TOUCH and i <= f + TOUCH


def _box(block):
    """The box round a block as plain numbers, kept for as long as it is drawn with the same meshes."""
    kept = block.get("box")
    if kept is None or kept[0] is not block["meshes"]:
        low, high = _span(block["meshes"])
        kept = block["box"] = block["meshes"], (low.tolist(), high.tolist())
    return kept[1]


def _share_inside(one, meshes):
    """How much of one box is inside the box round these meshes, from 0 to 1."""
    (low, high), (its_low, its_high) = _span(one["meshes"]), _span(meshes)
    return float(np.prod(np.clip(np.minimum(high, its_high) - np.maximum(low, its_low), 0, None) / np.maximum(high - low, 1e-6)))


def _caps(blocks, ids, there):
    """Is this a lid with a part that reaches down into its box? It ends above all that is there and covers it, and little of it goes in."""
    (low, high), (its_low, its_high) = _span([m for i in ids for m in blocks[i]["meshes"]]), _span([m for q in there for m in blocks[q]["meshes"]])
    return (high[2] > its_high[2] + TOUCH and low[2] > (its_low[2] + its_high[2]) / 2 and high[2] - its_high[2] > 0.4 * (high[2] - low[2])
            and all(low[k] < its_low[k] + TOUCH and high[k] > its_high[k] - TOUCH for k in (0, 1)))


def _rests(blocks, ids, there):
    """Where pieces go, "in the front", "on the legs", "under the seat" or "against the back", or None when they touch nothing yet."""
    on = [q for q in there if any(_touching(blocks, i, [q]) for i in ids)]
    if not on:
        return None
    around = [m for q in on for m in blocks[q]["meshes"]]
    (low, high), (its_low, its_high) = _span([m for i in ids for m in blocks[i]["meshes"]]), _span(around)
    how = ("in" if all(_share_inside(blocks[i], around) > 0.5 for i in ids) else "on" if low[2] > its_high[2] - TOUCH or all(_shop(blocks[i]) for i in ids) or _caps(blocks, ids, on)
           else "under" if high[2] < its_low[2] + TOUCH else "against")
    if how == "against" and all(_share_inside(blocks[i], [m for q in there for m in blocks[q]["meshes"]]) > 0.9 for i in ids):
        return None  # a drawer goes into its case, whichever side of it is the one it touches
    return f"{how} {_some(blocks, on, there)}"


def _keeps(blocks, ids, there, joins):
    """The bought things already there that these pieces shut in, with no screw or glue of their own."""
    out = []
    for i in there:
        if not _shop(blocks[i]) or any(leaf.get("glued") for leaf in blocks[i]["leaves"].values()) or any(set(blocks[i]["leaves"]) & set(item["through"]) for item in joins if item.get("fastens", True)):
            continue
        now = _touching(blocks, i, ids)
        before = _touching(blocks, i, [q for q in there if q != i]) if now else ()
        if before and now and _share_inside(blocks[i], [m for q in (*before, *now) for m in blocks[q]["meshes"]]) > 0.9:
            out.append(i)
    return out


def _some(blocks, some, among):
    """Pieces inside a sentence: "the left side and the rails", or "2 of the rails" when it is not all of them."""
    out = {}
    for i in some:
        out.setdefault(blocks[i]["label"], []).append(i)
    if len(out) > alike.SAID:
        return f"the {len(some)} pieces there"  # nobody reads fifty names, and a page has no room for them
    said = []
    for label, same in out.items():
        # "the closet rod" for "Closet rod, cut 18 in long", which was said in full when it was picked up.
        every, name = sum(blocks[i]["label"] == label for i in among), _mid(blocks[same[0]]).split(", ")[0]
        said.append(_the(name) if every == 1 else f"{'the' if len(same) == every else 'one of the' if len(same) == 1 else f'{len(same)} of the'} {_plural(name)}")
    return _listed(said)


def _turned_back(meshes, axis):
    """A clip as somebody pushes it in, a quarter turn before it holds."""
    import trimesh

    turn = trimesh.transformations.rotation_matrix(np.pi / 2, axis, np.mean(_span(meshes), axis=0))
    return [(name, mesh.copy().apply_transform(turn)) for name, mesh in meshes]


def _apart(step, meshes_of, standing, size):
    """What a step adds, drawn clear of what stands there on the side it comes from."""
    low, high = _span(standing)
    out = []
    for way in {tuple(way): way for way in step["ways"].values()}.values():
        ids = [i for i in step["ids"] if tuple(step["ways"][i]) == tuple(way)]
        mine = [m for i in ids for m in meshes_of[i]]
        mlow, mhigh = _span(mine)
        reach = np.where(way > 0, high - mlow, mhigh - low) @ np.abs(way)
        if type(step.get("near")) is float:  # just over what it goes into
            out += _moved(mine, way * step["near"])
            continue
        if step.get("near"):  # right over its place, where it is clear what it goes to
            reach = min(reach, (mhigh - mlow) @ np.abs(way))
        out += _moved(mine, way * max(reach + size * 0.08, size * 0.15))
    return out


def _said(blocks, step, place, there, first):
    """One step in words: what to pick up, where it comes from, and what holds it."""
    ids, block = step["ids"], blocks[step["ids"][0]]
    one = len(ids) == 1
    said = alike.named(blocks, ids)
    if step.get("joint"):
        said = " and ".join(blocks[i]["label"] for i in ids)
        return f"Start with {said}." if first else f"Add {said}. {JOINTS[step['joint']].format(it='it' if one else 'them')}"
    if first:
        return f"Start with {said}." if one else f"Lay out {said}."
    if all("turns" in blocks[i] for i in ids):
        pliers = " with pliers" if any(leaf.get("pliers") for i in ids for leaf in blocks[i]["leaves"].values()) else ""
        return f"Push {said} through the round seat{'' if one else 's'} and the board, then give {'it' if one else 'each one'} a quarter turn clockwise{pliers}, seen from the front, until it stops."
    if place and there == place and any("turns" in b for b in blocks.values()):
        return f"Hold {said} against {_the(blocks[place[0]]['label'], True)}, each round seat over a slot."
    if place and there == place:
        return f"Put {said} on {_the(blocks[place[0]]['label'], True)}."
    ways, where = list(step["ways"].values()), _from(step)
    held = {how: any(q in there for i in ids for q in blocks[i].get(how, ())) for how in CATCHES}
    if held["thread"]:
        return f"Screw {said} into place{where}."
    if held["snap"] and where == " from the side":
        return f"Slide {said} in{where} until {'it clicks' if one else 'they click'}."
    if held["snap"]:
        return f"Push {said} {'down' if all(w[2] > 0.7 for w in ways) else 'in'}{where} until {'it clicks' if one else 'they click'}."
    if held["teeth"] and not where:
        return f"Add {said}. Turn {'it' if one else 'them'} until the teeth mesh."
    return (f"Add {said}{',' if where and ',' in blocks[ids[-1]]['label'] else ''}{where}" + (", one at a time." if step.get("stack") else ".")
            + (f" Put {'it' if one else 'them'} in where there is room, then slide {'it' if one else 'them'} along." if step.get("how") == "corner" else "" if step.get("how") == "straight" else TURN_IT.format("it" if one else "them") if step["tilt"] else ""))
