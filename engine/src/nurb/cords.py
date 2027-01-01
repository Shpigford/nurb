"""The cable that feeds a design, drawn by nurb: from the board's own port, along the places the design holds it at, down to
where it lies.

What it comes to is one row in the circuit's `cords`, and that row is the only description of it. Everything that has to know of
a cable reads it there: the pictures and steps, and whoever works out whether the thing still stands with it plugged in.

    from, pin     the device it is plugged into, and which of its pins
    power         the device at its other end, a charger
    kind          the plug: "usb-micro", "usb-c", "usb-b" or "barrel"
    r, bend       half its thickness, and the smallest radius its middle ever has
    weight        grams for each meter of it
    points        the middle of the cable in mm of the design, from the mouth of the port to where the drawing ends, STEP apart or less
    long          how long that way is
    stiff         how much of that, from the port on, is the plug and can't bend
    held          the places the design holds it at, on that way
    floor         how high the ground is that it lies on
    tight         only where there is less room than BEND: the "room" in mm of radius, the "turn" of that corner in radians, and where it is "at",
                  and how far the first of those places is "beside" the line straight out of the port when that is what makes it tight
    lies          from which point on it lies there, or null when it never does
"""

import math

import numpy as np

from . import part_face

# Every size here has its source in docs/makers/CABLES.md, and where makers differ it is the larger one.
# The part of a plug that stands out of its port: how wide, how thick and how long its handle is, and the soft end of it.
PLUGS = {"usb-micro": (10.8, 6.4, 17.6, 8.0), "usb-c": (12.35, 6.5, 27.0, 8.0), "usb-b": (12.0, 11.0, 28.0, 8.0), "barrel": (9.1, 9.1, 16.0, 10.0)}
TIP = {"usb-micro": 5.0, "usb-c": 6.65, "usb-b": 8.0, "barrel": 12.0}  # and of its metal, which goes in
THICK = {"usb-micro": 1.8, "usb-c": 2.0, "usb-b": 2.2, "barrel": 1.8}  # half of it
WEIGHT = {"usb-micro": 30.0, "usb-c": 34.0, "usb-b": 37.0, "barrel": 30.0}  # grams a meter, between the two that a maker has weighed
LEAST = 3.0  # mm: the tightest bend that can still be drawn, where a design leaves less room than a cable needs
BEND, SOFT = 22.0, 36.0  # mm: six times as wide as it is thick, the least a maker allows, and ten times, as others say, where there is room
STEP = 2.0
NAMES = ("The USB cable", "The power cable")  # what a picture calls it
LIES = 60.0  # mm of it on the ground: enough to see where it goes, and the thing stays what counts
MOST_POINTS = 2000
SIDES = 16  # a really round one takes 27,000 triangles, and nobody sees the difference
COLOR, METAL = "#23282e", "#b8c0c8"
# Where the port is on a part whose face doesn't show it: from the left top corner of its face, the way out, and how far in front
# of its board. The CLUE's is on its back.
PORTS = {"Adafruit CLUE (4500)": {"USB": ((25.7, 0.0), (0, -1), -2.9)}}


def port(solid, record, pin):
    """(where the port opens, the way out, the way the board looks) of a part in `true_shape()`, or None."""
    from . import board_paint

    if (paint := board_paint.of(solid)) is None or "face" not in record:
        return None
    # Its shape says what it shows, and on a board of its own the record has another face for it, seen with the plug to the left.
    face = part_face._drawn(paint.recipe)
    if pin in PORTS.get(record["name"], {}):
        (x, y), (ox, oy), z = PORTS[record["name"]][pin]
        z += face.thick
    elif face.ends.get(pin) == "port":
        (x, y), (ox, oy) = face.pins[pin], face.outs[pin]
        z = -1.35 if paint.left else face.thick + (face.ports.get((x, y)) or 1.35)
    else:
        return None
    at = np.array(board_paint._matrix(solid.location * paint.location.inverse()))
    turned = lambda *way: at[:3, :3] @ np.array(way, dtype=float)  # noqa: E731
    return at[:3, 3] + turned(x - face.w / 2, face.h / 2 - y, z), turned(ox, -oy, 0), turned(0, 0, 1)


def _unit(v):
    return v / np.linalg.norm(v)


def laid(start, out, stiff, via, floor, r, away):
    """(its way as `rounded` has it, where that is tight or None, the places it is held at). A design from before can leave a cable a little less room than it
    needs. That is a finding, and no reason for its owner to see nothing at all."""
    tries = []
    for first in ("wide", "near") if via else ("wide",):
        tries.append(rounded(corners(start, out, stiff, via, floor, r, away, first), stiff))
        if tries[-1][1] is None:
            return *tries[-1], via
    held = via
    pieces, tight = max(tries, key=lambda one: (one[0] is not None, one[1]["room"]))
    if pieces is None and via and _unit(via[0] - start) @ out > 0.87:
        # An opening right behind the plug, a few mm beside it: drawn straight there, out of the plug a little to its side.
        pieces, _ = rounded(corners(start, out, stiff, via, floor, r, away, "straight"), 0.0)
    if pieces is None and via:
        pieces, _ = rounded(corners(start, out, stiff, via[1:], floor, r, away), stiff)  # past that place
        held = via[1:]
    if pieces is None:
        raise ValueError(f"power_cable(): {_tight(tight)}")
    if via and (via[0] - start) @ out > 0 and 0.5 <= (beside := float(np.linalg.norm(np.cross(via[0] - start, out)))) < 10:
        tight["beside"] = round(beside, 1)
    return pieces, tight, held


def corners(start, out, stiff, via, floor, r, away, first="wide", lies=LIES):
    """The corners of the way: straight out of the port, over the places it is held at, down to the ground and on along it. `first` is how it
    gets to the first of them: in a wide turn, with a small one right behind the plug, or straight from the port."""
    if first == "straight" or via and np.linalg.norm(np.cross(via[0] - start, out)) < 0.5 and (via[0] - start) @ out > stiff:
        way = [start]  # it is held right behind the plug
    else:
        far = 0.1 if first == "near" else BEND
        for _ in range(20 if via else 0):  # a place that lies back beside the plug takes a wider turn before it
            if np.linalg.norm(on := via[0] - start - out * (stiff + far)) > 1e-6:
                far = min(BEND * math.tan(math.acos(float(np.clip(_unit(on) @ out, -1, 1))) / 2), 4 * BEND) + 0.1
        way = [start, start + out * (stiff + far)]
    way += via
    along, flat = _unit(way[-1] - way[-2]), (way[-1] - way[-2]) * (1, 1, 0)
    if away is None:
        away = _unit(flat) if np.linalg.norm(flat) > 0.3 * np.linalg.norm(way[-1] - way[-2]) else np.array([0.0, 1.0, 0.0])
    if (high := way[-1][2] - floor - r) > 0.5:
        down = math.pi / 2
        if along[2] > -0.9:
            way.append(way[-1] + away * 2 * BEND)
            # From low over the table it slopes down, because a cable can't turn twice in so little height.
            down = math.acos(max(0.0, 1 - high / (2.4 * BEND)))
        way.append(way[-1] + away * high / math.tan(down) - (0, 0, high))
    way.append(way[-1] + away * (BEND + lies))
    # Two in one line are one stretch.
    straight = lambda a, b, c: np.linalg.norm(b - a) < 1e-6 or np.linalg.norm(c - b) > 1e-6 and _unit(b - a) @ _unit(c - b) > 1 - 1e-9  # noqa: E731
    return [way[0], *(b for a, b, c in zip(way, way[1:], way[2:]) if not straight(a, b, c)), way[-1]]


def rounded(way, stiff):
    """([("line", a, b) or ("arc", a, middle, b, center, radius)] with every corner in as wide a bend as there is room for, or None
    when it can't be drawn, and `tight` of the row or None)."""
    legs = [float(np.linalg.norm(b - a)) for a, b in zip(way, way[1:])]
    ways = [_unit(b - a) for a, b in zip(way, way[1:])]
    turns = [0.0, *(math.acos(float(np.clip(a @ b, -1, 1))) for a, b in zip(ways, ways[1:])), 0.0]
    # What each corner needs of the stretch on either side of it. What is left over is shared, and the plug doesn't bend.
    cuts = [math.tan(turn / 2) for turn in turns]
    needs = [stiff, *(BEND * cut for cut in cuts[1:-1]), 0.0]
    spare = [(leg - a - b) / (2 if 0 < n < len(legs) - 1 else 1) for n, (leg, a, b) in enumerate(zip(legs, needs, needs[1:]))]
    # Where that is too much, the corners of a stretch share what there is.
    rooms = [BEND * max(0.0, leg - (0 if n else stiff)) / max(needs[n + 1] + (needs[n] if n else 0), 1e-9) for n, leg in enumerate(legs)]
    out, at, wides, tight = [], way[0], [0.0], None
    for n, corner in enumerate(way[1:-1], 1):
        room, wide = min(rooms[n - 1], rooms[n]), min(SOFT, (needs[n] + max(0.0, min(spare[n - 1], spare[n]))) / max(cuts[n], 1e-6))
        if room < BEND:
            wide = max(room, LEAST)
            if room < BEND - 0.05 and (tight is None or room < tight["room"]):
                tight = {"room": round(room, 1), "turn": round(turns[n], 3), "at": [round(float(v), 2) for v in corner]}
        wides.append(wide)
    # Then the plug gives way in the drawing, and there has to be room for the tightest bend.
    for leg, a, b in zip(legs, range(len(legs)), range(1, len(legs) + 1)):
        if sum(wides[n] * cuts[n] for n in (a, b) if 0 < n < len(legs)) > leg + 1e-6:
            return None, tight
    for n, corner in enumerate(way[1:-1], 1):
        before, after, turn, wide, cut = ways[n - 1], ways[n], turns[n], wides[n], cuts[n]
        a, b = corner - before * wide * cut, corner + after * wide * cut
        center = corner + _unit(after - before) * wide / math.cos(turn / 2)
        middle = center + _unit(corner - center) * wide
        if np.linalg.norm(a - at) > 1e-3:
            out.append(("line", at, a))
        out.append(("arc", a, middle, b, center, wide))
        at = b
    if np.linalg.norm(way[-1] - at) > 1e-3:
        out.append(("line", at, way[-1]))
    return out, tight


def _tight(one):
    """That there is too little room for a bend, with the numbers and what helps."""
    spot = ", ".join(f"{v:.0f}" for v in one["at"])
    if "beside" in one:
        what = f"The first place of via= is {one['beside']:g} mm beside the line straight out of the port. Put it on that line, and the opening or the clip with it, or move the board"
    elif one["turn"] > 1.7:
        what = f"To turn back down it needs {2 * BEND:g} mm to the side: name a place at least that far from the plug"
    else:
        what = f"Leave at least {BEND * math.tan(one['turn'] / 2):.0f} mm of straight way on both sides of that corner, with a place of via= moved or left out, or the board moved"
    return f"the cable has {int(one['room'])} mm for its bend at ({spot}) and needs {BEND:g}. {what}."


def sampled(pieces):
    """The points of that way, no further than STEP apart."""
    out = [pieces[0][1]]
    for kind, a, *rest in pieces:
        if kind == "line":
            many = max(1, math.ceil(np.linalg.norm(rest[0] - a) / STEP))
            out += [a + (rest[0] - a) * i / many for i in range(1, many + 1)]
        else:
            _, b, center, r = rest
            u, v = (a - center) / r, (b - center) / r
            turn = math.acos(float(np.clip(u @ v, -1, 1)))
            many = max(2, math.ceil(turn * r / STEP))
            out += [center + r * (math.sin(turn * (1 - i / many)) * u + math.sin(turn * i / many) * v) / math.sin(turn) for i in range(1, many + 1)]
    return np.array(out)


def drawn(pieces, out, looks, kind, r):
    """The solid: a metal tip in the port, the handle, its soft end, and the cable along its way."""
    from build123d import Cone, Cylinder, Line, Location, Plane, RectangleRounded, RegularPolygon, ThreePointArc, Wire, extrude, sweep

    from .color import add_color

    wide, thick, handle, soft = PLUGS[kind]
    start = pieces[0][1]
    face = Plane(tuple(start), x_dir=tuple(np.cross(looks, out)), z_dir=tuple(out))
    body = face * extrude(RectangleRounded(wide, thick, min(wide, thick) * 0.3), handle) if kind != "barrel" else face * Location((0, 0, handle / 2)) * Cylinder(wide / 2, handle)
    body += face * Location((0, 0, handle + soft / 2)) * Cone(min(wide, thick) * 0.42, r * 1.25, soft)
    edges = [Line(tuple(p[1]), tuple(p[2])) if p[0] == "line" else ThreePointArc(tuple(p[1]), tuple(p[2]), tuple(p[3])) for p in pieces]
    body += sweep(Plane(tuple(start), z_dir=tuple(out)) * RegularPolygon(r, SIDES), path=Wire(edges))
    long = TIP[kind]
    tip = face * Location((0, 0, -long / 2)) * Cylinder(2.75, long) if kind == "barrel" else face * Location((0, 0, -long)) * extrude(RectangleRounded(8.25, 2.4, 1.1) if kind == "usb-c" else RectangleRounded(wide * 0.63, 1.8, 0.6), long)
    return add_color(add_color(body, COLOR), METAL, tip)


def clean(row, need, devices):
    """One row with nothing in it but what one holds: part code may have written it."""
    finite = lambda v, most=1e5: type(v) in (int, float) and math.isfinite(v) and abs(v) <= most  # noqa: E731
    spot = lambda at: isinstance(at, (list, tuple)) and len(at) == 3 and all(map(finite, at))  # noqa: E731
    need(isinstance(row, dict) and row.get("from") in devices and row.get("power") in devices and row.get("pin") in devices[row["from"]]["pins"] and row.get("kind") in PLUGS)
    need(all(finite(row.get(k)) for k in ("r", "bend", "weight", "long", "stiff", "floor")) and 0 < row["r"] < 20 and 0 <= row["weight"] < 1000)
    need(isinstance(row.get("points"), list) and 1 < len(row["points"]) <= MOST_POINTS and all(map(spot, row["points"])))
    need(isinstance(row.get("held"), list) and len(row["held"]) <= 50 and all(map(spot, row["held"])))
    need(row.get("lies") is None or type(row["lies"]) is int and 0 <= row["lies"] < len(row["points"]))
    tight = row.get("tight")
    need(tight is None or isinstance(tight, dict) and finite(tight.get("room"), BEND) and tight["room"] >= 0 and finite(tight.get("turn"), 3.15) and tight["turn"] >= 0 and spot(tight.get("at")) and finite(tight.get("beside", 0), 10))
    return {**{k: row[k] for k in ("from", "pin", "power", "kind", "r", "bend", "weight", "long", "stiff", "floor", "lies")}, **({"tight": {**{k: tight[k] for k in ("room", "turn", "beside") if k in tight}, "at": list(tight["at"])}} if tight else {}), "points": [list(at) for at in row["points"]], "held": [list(at) for at in row["held"]]}


def turned(row, location):
    """The same cable of a smaller assembly where a bigger one puts it."""
    from .board_paint import _matrix

    at = np.array(_matrix(location))
    moved = lambda points: [[round(float(v), 3) for v in at[:3, :3] @ np.array(p) + at[:3, 3]] for p in points]  # noqa: E731
    points = moved(row["points"])
    floor = points[-1][2] - row["r"] if row["lies"] is not None else row["floor"] + float(at[2, 3])
    return {**row, "points": points, "held": moved(row["held"]), "floor": round(floor, 3), **({"tight": {**row["tight"], "at": moved([row["tight"]["at"]])[0]}} if row.get("tight") else {})}


def blocked(record, glb):
    """The findings where a cable runs through a piece of the design, by its middle: beside a clip or in a tight slot it touches and is fine."""
    import manifold3d

    from .inside import _pieces
    from .wiring_case import _closed

    placed, out = _pieces(glb)[0], []
    for row in record["cords"]:
        points = np.array(row["points"])
        if tight := row.get("tight"):
            # A little too tight only wears it. Under half of what it needs no cable goes that way.
            out.append({"rule": "cable_blocked", "label": "cable bends tightly", "severity": "warn" if tight["room"] >= BEND / 2 else "fail", "where": tight["at"], "face": None, "message": f"T{_tight(tight)[1:]}"})
        low = points[int(np.argmin(points[:, 2]))]
        # A place below the table is meant: the cable goes through a hole in it.
        if (deep := row["floor"] + row["r"] - low[2]) > 1 and all(at[2] > row["floor"] for at in row["held"]):
            out.append({"rule": "cable_blocked", "label": "cable blocked", "severity": "fail", "where": low.round(2).tolist(), "face": None,
                        "message": f"The cable goes {deep:.0f} mm into what the design stands on, at ({low[0]:.0f}, {low[1]:.0f}). A port that looks straight down needs {row['stiff'] + BEND + row['r']:.0f} mm below it "
                                   "for the plug and the bend. Lift the board, lean it so that the plug looks down and to the back, or turn it so that the port looks to the back."})
        bits = manifold3d.Manifold.compose([manifold3d.Manifold.cube((0.2,) * 3, True).translate(tuple(p)) for p in points.tolist()])
        for place, piece in placed.items():
            if place == record["devices"][row["from"]].get("piece") or (solid := _closed(_meshes(piece))) is None:
                continue
            if (hit := solid ^ bits).volume() < 0.5 * 0.2**3:
                continue
            at = np.mean(np.reshape(hit.bounding_box(), (2, 3)), axis=0)
            name = " ".join("".join(c for c in piece.name if c.isprintable()).replace("_", " ").split())[:40] or "case"
            spot = ", ".join(f"{v:.0f}" for v in at)
            out.append({"rule": "cable_blocked", "label": "cable blocked", "severity": "fail", "where": at.round(2).tolist(), "face": None,
                        "message": f"The cable runs through the {name} at ({spot}). Cut an opening for it there, or lead it round with via= in power_cable()."})
    return out


def _meshes(piece):
    import trimesh

    return [(node, trimesh.Trimesh(t.reshape(-1, 3), np.arange(len(t) * 3).reshape(-1, 3), process=False)) for node, t in piece.parts]


def missing(record):
    """What a design lacks of where its power comes from, in words for the agent."""
    looks, out = record.get("looks") or {}, []
    shown = " ".join(looks.get("shown", ())).lower()
    fed = {row["power"] for row in record.get("cords", ())}
    for join in record["joins"]:
        for (a, p), (b, q) in join["pairs"]:
            for (power, pin), (board, to) in (((a, p), (b, q)), ((b, q), (a, p))):
                one, other = record["devices"][power], record["devices"][board]
                if one["pins"][pin]["does"] != "supply" or "runs" in one or "piece" in one or "fed" in one["pins"][pin] or "piece" not in other or power in fed:
                    continue
                fed.add(power)
                if "batter" in one["name"].lower():
                    out.append(f"The batteries ({power}) aren't drawn, so nobody sees where they go or how to change them. Give their holder a place in the design: device(kind, at * true_shape(kind), called=\"{power}\").")
                elif "cable" not in shown and "cord" not in shown:
                    out.append(
                        f"The cable that feeds {board} isn't in the design, so the person doesn't see how it is plugged in and where the cable goes. Decide where it leaves, and return "
                        f"power_cable({power}, {board}) with the pieces: read_guide(topic=\"electronics-case\")."
                    )
    return out
