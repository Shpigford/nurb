"""The look inside a case: which pieces are around the electronics, where each part's face lies on its shape, the way
its cables take, and the distances that matter.

Everything is measured on the triangles a build gave, in the serve, and never taken from the design's own words: a
design says that its plug needs 30 mm, and nurb says how many there are. What can't be told is left out.
"""

import functools
import hashlib
import json
import math
import re

import numpy as np

from . import batteries, circuit, kept_answers, known_parts, part_face, ropes
from .canvas import Canvas, poly

FAR = 1000.0
TOUCHES = 0.02  # mm: what lies on the part is there, and no free room
MOST_POINTS = 20_000_000  # looked at to find the way of the cables, however fine a design's triangles are
CELL, CLEAR = 1.2, 2.0  # mm: how finely the way of a cable is looked for, and what it keeps from every wall
THICK = 0.75  # half a wire
THIN = 0.5  # and half of one in a thin cable, like those with a small plug, 28 AWG as their makers say
MOST_LINES = 3
SLIDES = (0.15, 2.0)  # mm beside a board: less is a squeeze, and more is room and no fit
UP = np.array([0.0, 0.0, 1.0])
# A common USB plug's handle in mm, how much of each corner is round, how far the middle of a socket is above its board,
# and how far out the handle and the bend of its cable need a straight way.
PLUG, ROUND, SOCKET, STRAIGHT = (10.8, 6.4), 1.0, 1.3, 30.0
SPARE = 60.0  # mm: less than this over its way is no loop
COILS, TURN, STRAND = (15.0, 12.5, 10.0, 8.0), 1.6, 1.55  # mm: how large a loop of spare cable is, how far its turns and its wires lie apart
CABLE = re.compile(r"\b(usb|cable|plug|charger)\b", re.I)
REACH = 9.0  # mm: how deep in a part a pin can be drawn, like in the middle of a plug
FINE = 0.1  # mm in a pixel, where nurb looks for any way in


def _unit(v):
    return np.asarray(v, dtype=float) / np.linalg.norm(v)


class Piece:
    def __init__(self, place, name, how):
        self.place, self.name, self.how, self.parts, self.shows = place, name, how, [], []

    @functools.cached_property
    def triangles(self):
        return np.concatenate([t for _, t in self.parts])

    @functools.cached_property
    def bounds(self):
        return self.triangles.reshape(-1, 3).min(axis=0), self.triangles.reshape(-1, 3).max(axis=0)


def _pieces(glb):
    """({place: Piece} of what the design places, [Piece] of what is only shown)."""
    from .instructions import _rows

    placed, beside, shown = {}, [], {}
    for node, row, mesh in _rows(glb):
        triangles = np.asarray(mesh.triangles, dtype=float)
        if row.get("painted"):
            if row["painted"] == "screen":
                shown.setdefault(row["piece"], []).append((node, triangles))
        elif row.get("kind") == "part":
            placed.setdefault(row["piece"], Piece(row["piece"], row.get("called") or row.get("name") or "", row.get("how"))).parts.append((node, triangles))
        elif row.get("kind") == "obstacle":
            one = Piece(None, row.get("name") or "", None)
            one.parts.append((node, triangles))
            beside.append(one)
    for place, on in shown.items():
        if place in placed:
            placed[place].shows = on
    return placed, beside


class Frame:
    """Where a part's face lies: its left top corner, the ways right, up and out of it, and its size. All in the
    design's own mm. `face` is None when the shape isn't the size the face says, because then nothing would be where it is drawn."""

    def __init__(self, called, device, piece):
        self.called, self.device, self.piece, self.trouble = called, device, piece, None
        front, top = _unit(device["front"]), _unit(device["top"])
        t = piece.triangles
        cross = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])
        area = np.linalg.norm(cross, axis=1) / 2
        t, cross, area = t[area > 1e-9], cross[area > 1e-9], area[area > 1e-9]
        normal = cross / (2 * area[:, None])
        # A board that leans looks almost to the front: its own flat side says how much.
        near = normal @ front > 0.6
        flat = {}
        for n, a, exact in zip(np.round(normal[near], 2), area[near], normal[near]):
            flat[tuple(n)] = flat.get(tuple(n), 0) + a * exact
        self.out = _unit(max(flat.values(), key=np.linalg.norm)) if flat else front
        if self.out @ front > 0.9999:
            self.out = front
        self.up = _unit(top - (top @ self.out) * self.out)
        self.right = np.cross(self.up, self.out)
        far = t.mean(axis=1) @ self.out
        level = {}
        for d, a in zip(np.round(far[normal @ self.out > 0.999], 1), area[normal @ self.out > 0.999]):
            level[d] = level.get(d, 0) + a
        self.face = part_face.of(device)
        off = lambda w, h: abs(w - self.face.w) > max(1.5, 0.06 * w) or abs(h - self.face.h) > max(1.5, 0.06 * h)  # noqa: E731
        # Usually the largest, but the glass of a screen can be larger than what is left of its board.
        planes = [self._flat(t, (normal @ self.out > 0.999) & (np.abs(far - plane) < 0.15)) for plane in sorted(level, key=level.get, reverse=True)[:3]] or [self._flat(t, np.ones(len(t), bool))]
        around = self._flat(t, np.ones(len(t), bool))  # no side of a servo is as wide as the ears on it
        points, (x0, x1), (y0, y1) = next((one for one in [*planes, around] if not off(np.ptp(one[1]), np.ptp(one[2]))), planes[0])
        self.depth = float((points @ self.out).mean())
        w, h = x1 - x0, y1 - y0
        self.loose = {}  # {a wire of its own cable: (where it comes out, the way it leaves)} when nothing else on the face can be placed
        if off(w, h):
            _, (a, b), (c, d) = around
            for pin, (x, y) in self.face.pins.items():
                if self.face.ends[pin] in ("cable", "lead"):
                    ox, oy = self.face.outs[pin]
                    at = self.right * (a + (b - a) * x / self.face.w) + self.up * (d - (d - c) * y / self.face.h) + self.out * float((t.reshape(-1, 3) @ self.out).mean())
                    self.loose[pin] = at, self.right * ox - self.up * oy
            self.trouble = f"its shape is {w:.1f} x {h:.1f} mm from the front, and its face says {self.face.w:g} x {self.face.h:g}"
            self.face = None
            self.w, self.h = w, h
        else:
            self.w, self.h = self.face.w, self.face.h
        behind = {}
        for d, a in zip(np.round(far[normal @ self.out < -0.999], 1), area[normal @ self.out < -0.999]):
            behind[d] = behind.get(d, 0) + a
        self.thick = max(0.0, self.depth - float(max(behind, key=behind.get))) if behind else 0.0  # from the face to the board's other side
        self.corner = self.right * ((x0 + x1) / 2 - self.w / 2) + self.up * ((y0 + y1) / 2 + self.h / 2) + self.out * self.depth

    def _flat(self, t, on):
        """The corners of these triangles, and how far they reach to the right and up."""
        points = t[on].reshape(-1, 3)
        return points, *(((points @ way).min(), (points @ way).max()) for way in (self.right, self.up))

    def at(self, x, y, z=0.0):
        """A place on the face, in the recipe's mm, `z` in front of the board."""
        return self.corner + self.right * x - self.up * y + self.out * z

    def flat(self, points):
        """Where points of the design lie on the face."""
        d = np.asarray(points) - self.corner
        return np.stack([d @ self.right, -(d @ self.up)], axis=-1)

    @property
    def middle(self):
        return self.at(self.w / 2, self.h / 2)


def _hits(origins, way, triangles):
    """For each ray how far each triangle is that it meets, inf where it misses. Both sides of a triangle count."""
    a, e1, e2 = triangles[:, 0], triangles[:, 1] - triangles[:, 0], triangles[:, 2] - triangles[:, 0]
    p = np.cross(way, e2)
    det = np.einsum("ij,ij->i", e1, p)
    keep = np.abs(det) > 1e-12
    a, e1, e2, p, inv = a[keep], e1[keep], e2[keep], p[keep], 1 / det[keep]
    out = np.full((len(origins), len(a)), np.inf)
    for i, o in enumerate(origins):
        s = o - a
        u = np.einsum("ij,ij->i", s, p) * inv
        q = np.cross(s, e1)
        v = q @ way * inv
        t = np.einsum("ij,ij->i", e2, q) * inv
        ok = (u >= -1e-9) & (v >= -1e-9) & (u + v <= 1 + 1e-9)
        out[i, ok] = t[ok]
    return out


def _in_strip(triangles, across, deep, wide, thick):
    """Those that reach into a strip, one way after the other, because few are left after the first."""
    for way, (low, high) in ((across, wide), (deep, thick)):
        t = triangles @ way
        triangles = triangles[(t.max(axis=1) > low + 0.01) & (t.min(axis=1) < high - 0.01)]
    return triangles


def _reach(triangles, along, across, deep, wide, thick, start=None):
    """The extent along one way of what stands in a strip: from the first of it after `start`, or without one to its
    last. Triangles are cut off at the sides of the strip, so a rib thinner than any grid still counts."""
    t = _in_strip(triangles, across, deep, wide, thick)
    t = np.stack([t @ along, t @ across, t @ deep], axis=-1)
    low, high = np.array([wide[0], thick[0]]) + 0.01, np.array([wide[1], thick[1]]) - 0.01
    if start is not None:
        t = t[t[..., 0].max(axis=1) > start - TOUCHES]
    first = t[..., 0].min(axis=1) if start is not None else -t[..., 0].max(axis=1)
    best = np.inf
    for i in np.argsort(first):
        if first[i] >= best:
            break
        shape = [tuple(p) for p in t[i]]
        for axis, side, at in ((1, 1, low[0]), (1, -1, high[0]), (2, 1, low[1]), (2, -1, high[1]), *(((0, 1, start - TOUCHES),) if start is not None else ())):
            shape = _cut(shape, axis, side, at)
        if shape:
            best = min(best, min(p[0] for p in shape) if start is not None else -max(p[0] for p in shape))
    return None if best == np.inf else best if start is not None else -best


def _cut(shape, axis, side, at):
    """The part of a flat shape on one side of a plane."""
    out = []
    for p, q in zip(shape, shape[1:] + shape[:1]):
        a, b = side * (p[axis] - at), side * (q[axis] - at)
        if a >= 0:
            out.append(p)
        if a * b < 0:
            k = a / (a - b)
            out.append(tuple(u + (v - u) * k for u, v in zip(p, q)))
    return out


def _strip(frame, side, wide, at):
    """(the way off a part on that side, across it, into it, where the strip there begins, (how wide it is, how deep))."""
    x, y = at if len(at) == 2 else (at[0] if at and side in ("above", "below") else frame.w / 2, at[0] if at and side in ("left", "right") else frame.h / 2)
    if side in ("in front", "behind"):
        way, across, deep, middle = frame.out if side == "in front" else -frame.out, frame.right, frame.up, frame.at(x, y)
        thick = middle @ deep - wide / 2, middle @ deep + wide / 2
    else:
        way, across, middle = {
            "above": (frame.up, frame.right, frame.at(x, 0)), "below": (-frame.up, frame.right, frame.at(x, frame.h)),
            "left": (-frame.right, frame.up, frame.at(0, y)), "right": (frame.right, frame.up, frame.at(frame.w, y)),
        }[side]
        # Beside an edge the strip is as deep as the part is thick, and no deeper: what is behind the board isn't beside it.
        deep, back = frame.out, float((frame.piece.triangles.reshape(-1, 3) @ frame.out).min())
        # A hair less, or the ledge its front or back rests on would be beside it.
        inset = min(0.1, (frame.depth - back) / 4)
        thick = max(frame.depth - wide, back) + inset, frame.depth - inset
    return way, across, deep, middle, ((middle @ across - wide / 2, middle @ across + wide / 2), thick)


def _free(frame, side, others, wide=12.0, at=()):
    """(how many mm are free beside a part on that side, from where, to where), or None when nothing is there."""
    way, across, deep, middle, strip = _strip(frame, side, wide, at)
    start = _reach(frame.piece.triangles, way, across, deep, *strip)
    if start is None or not len(others):
        return None
    end = _reach(others, way, across, deep, *strip, start)
    if end is None or end - start > FAR:
        return None
    gap = max(0.0, float(end - start))
    begin = middle + way * (start - middle @ way)
    return gap, begin, begin + way * gap


def _said(mm):
    return round(mm, 1) if mm < 9.95 else int(mm + 0.05)


def _triangles(pieces):
    pieces = list(pieces)
    return np.concatenate([p.triangles for p in pieces]) if pieces else np.zeros((0, 3, 3))


def _frames(record, placed):
    return {
        called: Frame(called, device, placed[device["piece"]])
        for called, device in record["devices"].items() if "front" in device and device.get("piece") in placed
    }


BENDS = 5.0  # mm over a hole with a soldered wire in it
JOINT = 8.0  # mm where several wires meet under a tube, which lies on the bent ones
SOCKETS = 25.0  # mm over a board's pins: the pin, the socket on it and the bend of its wire
SPARE_ROUND = 1.0  # mm that a case leaves round what goes into a board of the person's own: a print is never exact, and that board is paid for by then
ON_ROWS = 14.0 + 6.0 - 5.84 + SPARE_ROUND  # mm over its pins, which stand 5.84 high: the block on them, the bend of its wires, and that


def _pushed_on(record, frames):
    """The rooms for the sockets on a board's pins, whether the design asks for them or not: a box where they hit the
    wall looks right on the screen, and nobody gets the board into it."""
    asked, out = {(one["device"], one["side"]) for one in record.get("rooms", ())}, []
    if "own_board" in record and (f := frames.get("board")) and f.face and ("board", "in front") not in asked:
        for pin in (f"{row['called']} {pin}" for row in record["own_board"]["rows"] if "solder" not in row for pin, _, _ in row["pins"]):
            out.append({"device": "board", "side": "in front", "needs": round(ON_ROWS, 1), "why": "For the plugs on its pins and the bend of their wires", "wide": 2.5, "at": [round(float(v), 2) for v in f.face.pins[pin]]})
    joints = {end for end, _ in circuit.shared(record)}
    for join in record["joins"]:
        for called, pin in (end for pair in join["pairs"] for end in pair if join["kind"] == "wire"):
            f = frames.get(called)
            if f is None or not f.face or (called, "in front") in asked:
                continue
            if f.device["pins"].get(pin, {}).get("end") == "hole" and pin in f.face.pins:
                out.append({"device": called, "side": "in front", "needs": JOINT if (called, pin) in joints else BENDS, "why": "For the joint of several wires under its tube" if (called, pin) in joints else "For its soldered wires, which stand up before they bend", "wide": 2.5, "at": [round(float(v), 2) for v in f.face.pins[pin]]})
                continue
            if f.device["pins"].get(pin, {}).get("end") == "socket" and f.face.ends.get(pin) == "hole":  # a breadboard
                out.append({"device": called, "side": "in front", "needs": SOCKETS, "why": "For the wires in its holes", "wide": 2.5, "at": [round(float(v), 2) for v in f.face.pins[pin]]})
                continue
            if "runs" not in f.device or f.face.ends.get(pin) != "post":
                continue
            out.append({"device": called, "side": "in front", "needs": SOCKETS, "why": "For the sockets on its pins", "wide": 2.5, "at": [round(float(v), 2) for v in f.face.pins[pin]]})
    return out


def measured(record, glb):
    """The rooms the design asks for, and the one its pins need, each with the `mm` there really are, or `open` when nothing stands there at all."""
    placed, _ = _pieces(glb)
    frames, out = _frames(record, placed), []
    pins = {}
    for one in _pushed_on(record, frames):
        others = _triangles(p for place, p in placed.items() if place != frames[one["device"]].piece.place)
        found = _free(frames[one["device"]], one["side"], others, one["wide"], one["at"])
        if found and (one["device"] not in pins or found[0] < pins[one["device"]][0]):
            pins[one["device"]] = found[0], one
    for one in [*record.get("rooms", ()), *(one for _, one in pins.values())]:
        one = {k: v for k, v in one.items() if k not in ("mm", "open")}
        frame = frames.get(one["device"])
        others = _triangles(p for place, p in placed.items() if frame and place != frame.piece.place)
        found = frame and _free(frame, one["side"], others, one["wide"], one.get("at", ()))
        out.append({**one, "mm": round(found[0], 2)} if found else {**one, "open": True} if frame else one)
    return out


# ---------------------------------------------------------------- whether a USB plug gets in


def sockets(record):
    """The parts whose USB socket somebody has to reach once the case is closed. A cable that is led through a piece is
    plugged in before that."""
    out, usb = [], lambda name, pin: "usb" in name.lower() or pin.get("end", "").startswith("usb")  # noqa: E731
    for join in record["joins"]:
        if join["kind"] != "plug" or "through_piece" in join:
            continue
        for d, p in (end for pair in join["pairs"] for end in pair):
            device = record["devices"][d]
            if "piece" in device and device["pins"][p]["does"] == "need" and usb(p, device["pins"][p]) and (d, p) not in out:
                out.append((d, p))
    # A battery is charged through its board, and nothing in the design is plugged in there.
    out += [(d, p) for _, d, _ in batteries.charges(record).values() for p, pin in record["devices"][d]["pins"].items() if "piece" in record["devices"][d] and pin["does"] == "need" and usb(p, pin) and (d, p) not in out]
    return out


def ports(record, glb):
    """For each of those sockets whether a common plug has a straight way to it: {"device", and "open", or what is in the
    way: "by" with how many "mm" ("shut" when it is all of it), how many mm are free round the plug when that is "tight" at a
    board of the person's own, or "nowhere" when nobody said where the socket is and no
    edge has a way}. Only "device" when that can't be told."""
    if not (wanted := sockets(record)):
        return []
    placed, _ = _pieces(glb)
    frames, out = _frames(record, placed), []
    for called, pin in wanted:
        f, row = frames.get(called), {"device": called}
        if f is not None:
            # What is plugged in there is in nobody's way, whether it is a part with pins or only drawn.
            mine = {record["devices"][d].get("piece") for join in record["joins"] if join["kind"] == "plug" and any([called, pin] == list(end) for pair in join["pairs"] for end in pair) for pair in join["pairs"] for d, _ in pair}
            near = [p for place, p in placed.items() if place not in mine and not (p.how == "bought" and CABLE.search(p.name))]
            case = _case(placed, [f])
            # The case has to let it out however far away its wall is. Anything else only counts right at the socket, and so does
            # the case where the design draws the cable, which may turn inside: `cords.blocked` looks at the rest of its way.
            turns = any(row["from"] == called for row in record.get("cords", ()))
            seen = [(p, np.inf if p.place in case and not turns else STRAIGHT) for p in near]
            if "face" in f.device and f.face and pin in f.face.pins and f.face.ends[pin] == "port":
                row.update(_at_socket(f, pin, seen))
                if row.get("open") and called == record.get("own_board", {}).get("module"):
                    roomy = _at_socket(f, pin, seen, SPARE_ROUND)
                    if "mm" in roomy:
                        row = {"device": called, "at": roomy["at"], "by": roomy["by"], "tight": round(max(0.0, SPARE_ROUND - roomy["mm"]), 1)}
            else:
                row.update({"open": True} if not case or _any_way(f, seen) else {"nowhere": True, "at": f.middle.round(2).tolist()})
        out.append(row)
    return out


def blocked(record):
    """The findings for what `ports` measured, beside those about the shape: the box is what has to change, and not a wire."""
    out = []
    for one in record.get("ports", ()):
        device = record["devices"][one["device"]]
        name = part_face.short(device["face"].get("name", device["name"]) if "face" in device else device["name"])
        if "mm" in one:
            said = f"The {one['by']} is {one['mm']:g} mm in the way of the USB plug. A common one is {PLUG[0]:g} x {PLUG[1]:g} mm, and it can't go all the way into the {name}."
        elif "tight" in one:
            said = f"The {one['by']} leaves {one['tight']:g} mm round the USB plug of the {name}, and a print is never that exact. Make its opening {PLUG[0] + 2 * SPARE_ROUND:g} x {PLUG[1] + 2 * SPARE_ROUND:g} mm or more, right in front of the port."
        elif "shut" in one:
            said = f"The {one['by']} is right in front of the {name}'s USB port, so no plug gets in."
        elif "nowhere" in one:
            said = f"Once the case is closed, no USB plug gets to the {name}."
        else:
            continue
        # The words of `checks`, which loads the kernel, and the serve never does.
        out.append({"rule": "plug_blocked", "label": "plug blocked", "severity": "warn" if "tight" in one else "fail", "message": said, "where": one["at"], "face": None})
    return out


def _port_high(f, pin):
    """How far the middle of a USB port is in front of the face: as its maker has it, or SOCKET. Behind the board where the face is the side without the port."""
    return -f.thick - SOCKET if part_face.from_below(f.device, f.face) else f.face.ports.get(f.face.pins[pin]) or SOCKET


def _at_socket(f, pin, near, spare=0.0):
    plug = tuple(side + 2 * spare for side in PLUG)
    ox, oy = f.face.outs[pin]
    way, across, middle = f.right * ox - f.up * oy, f.up if ox else f.right, f.at(*f.face.pins[pin], _port_high(f, pin))
    at = {"at": middle.round(2).tolist()}
    start, worst = float(middle @ way), (0.0, None)

    def hit(piece, far, less):
        for cut in ((ROUND, 0.0), (0.0, ROUND)):
            wide, thick = (((v := side / 2 - less - c) and (float(middle @ to) - v, float(middle @ to) + v)) for side, c, to in zip(plug, cut, (across, f.out)))
            if (at := _reach(piece.triangles, way, across, f.out, wide, thick, start)) is not None and at < start + far:
                return True
        return False

    most = plug[1] / 2 - ROUND - 0.1
    for piece, far in near:
        if not hit(piece, far, worst[0] + 0.05):
            continue
        low, high = worst[0] + 0.05, most
        if not hit(piece, far, high):
            while high - low > 0.02:
                half = (low + high) / 2
                low, high = (half, high) if hit(piece, far, half) else (low, half)
        worst = high, piece
    if worst[1] is None:
        return {"open": True}
    return {**at, "by": " ".join("".join(c for c in worst[1].name if c.isprintable()).replace("_", " ").split())[:40], **({"shut": True} if worst[0] >= most else {"mm": round(worst[0], 1)})}


def _any_way(f, near):
    """Whether a plug gets straight to any edge of a part, wherever along it and on whichever side of the board."""
    from PIL import Image, ImageDraw

    own = f.piece.triangles.reshape(-1, 3)
    low, high = float((own @ f.out).min()) - SOCKET, float((own @ f.out).max()) + SOCKET
    for way, across, long in ((f.up, f.right, f.w), (-f.up, f.right, f.w), (f.right, f.up, f.h), (-f.right, f.up, f.h)):
        long += PLUG[0] - 7  # a plug is wider than its socket, and may stand over the end of a narrow board
        start, middle = float((own @ way).max()), float(f.middle @ across)
        x0, y0 = middle - long / 2, low - PLUG[1] / 2
        size = [math.ceil(v / FINE) + 1 for v in (long, high - low + PLUG[1])]
        shade = Image.new("1", size)
        draw = ImageDraw.Draw(shade)
        for piece, far in near:
            t = np.stack([piece.triangles @ way, piece.triangles @ across, piece.triangles @ f.out], axis=-1)
            t = t[(t[..., 0].max(axis=1) > start + TOUCHES) & (t[..., 0].min(axis=1) < start + far) & (t[..., 1].max(axis=1) > x0) & (t[..., 1].min(axis=1) < x0 + long)
                  & (t[..., 2].max(axis=1) > y0) & (t[..., 2].min(axis=1) < y0 + high - low + PLUG[1])]
            for one in t:
                if len(shape := _cut([tuple(p) for p in one], 0, 1, start + TOUCHES)) > 1:
                    draw.polygon([((x - x0) / FINE, (y - y0) / FINE) for _, x, y in shape], fill=1, outline=1)
        total = np.pad(np.asarray(shade, dtype=np.int64).cumsum(axis=0).cumsum(axis=1), ((1, 0), (1, 0)))
        free = []
        for cut in ((ROUND, 0.0), (0.0, ROUND)):
            # Three pixels less, because a line takes one on each side that isn't there.
            w, h = (round((side - 2 * c) / FINE) - 3 for side, c in zip(PLUG, cut))
            if total.shape[1] <= w or total.shape[0] <= h:
                break
            full = total[h:, w:] - total[:-h, w:] - total[h:, :-w] + total[:-h, :-w]
            free.append((full == 0, w, h))
        if len(free) == 2:
            (a, w1, h1), (b, w2, h2) = free  # both round the same middle
            dx, dy = (w2 - w1) // 2, (h1 - h2) // 2
            rows, cols = min(a.shape[0], b.shape[0] - dy), min(a.shape[1] - dx, b.shape[1])
            if (a[:rows, dx:dx + cols] & b[dy:dy + rows, :cols]).any():
                return True
    return False


# ---------------------------------------------------------------- what the page draws


def _meets(a, b, room=0.0):
    return bool((a[0] - room <= b[1]).all() and (b[0] - room <= a[1]).all())


def _joined(bounds):
    bounds = list(bounds)
    return np.min([b[0] for b in bounds], axis=0), np.max([b[1] for b in bounds], axis=0)


def _case(placed, boards):
    """The printed pieces around the boards: those that reach over one, and those that close them."""
    ours = {f.piece.place for f in boards}
    # A finished box from the shop is a case too, when a board is in it.
    around = lambda p, f: (p.bounds[0] <= f.piece.bounds[0]).all() and (p.bounds[1] >= f.piece.bounds[1]).all()  # noqa: E731
    made = {place: p for place, p in placed.items() if place not in ours and (p.how != "bought" or any(around(p, f) for f in boards))}
    around = {place for place, p in made.items() if any(_meets(p.bounds, (f.middle, f.middle), 0.5) for f in boards)}
    around = around or {place for place, p in made.items() if any(_meets(p.bounds, f.piece.bounds, 3) for f in boards)}
    if around:
        box = _joined(placed[place].bounds for place in around)
        around |= {place for place, p in made.items() if _meets(p.bounds, box, 1) and _meets(((p.bounds[0] + p.bounds[1]) / 2,) * 2, box, 3)}
    return around


def look(record, glb):
    """What the page needs for the look inside, or None when no part of the design has a side that looks to the front."""
    placed, beside = _pieces(glb)
    frames = _frames(record, placed)
    if not frames:
        return None
    boards = [f for f in frames.values() if not f.device.get("motor")]
    boards = [f for f in boards if _case(placed, [f])] or boards or list(frames.values())
    case = _case(placed, boards)
    # A case with a hook over a pot's rim has the sensor in the pot within its size, and not in it.
    walls = _triangles(placed[p] for p in case)
    sides = {f.piece.place: _around(f.piece, walls) for f in frames.values()} if case else {}
    away = {place for place, n in sides.items() if n <= 2} if max(sides.values(), default=0) >= 4 else set()
    if away & {f.piece.place for f in boards}:
        boards = [f for f in boards if f.piece.place not in away]
        case = _case(placed, boards)
    # An open holder is smaller than what it holds, and all of that is in the picture.
    box = _joined([placed[p].bounds for p in case] + [f.piece.bounds for f in boards])
    within = lambda p: _meets(((p.bounds[0] + p.bounds[1]) / 2,) * 2, box, 5)  # noqa: E731
    walls = _triangles(placed[p] for p in case)
    held = {place for place, p in placed.items() if place not in case and place not in away and within(p)}
    first = max(boards, key=lambda f: ("runs" in f.device, f.w * f.h))
    lines = _lines(record, frames, placed, held | case, first)
    drawn = [f for f in frames.values() if f.piece.place in held and f.face]
    way = first.out * 0.82 - first.right * 0.5 + first.up * 0.32
    if way[2] < 0.15:
        way[2] = 0.45  # from under the table nobody looks
    cables, lost = _cables(record, frames, placed, case, held, box, first)
    return {
        "case": sorted(case), "held": sorted(held), "beside": [p.name for p in beside if _reaches(p, box, walls)],
        "box": [box[0].round(2).tolist(), box[1].round(2).tolist()], "from": _unit(way).round(4).tolist(),
        "faces": [_told_face(f) for f in drawn],
        "cables": cables, "lost": lost,
        "lines": lines,
        "missing": {f.called: f.trouble for f in frames.values() if f.trouble and f.piece.place in held},
    }


def _reaches(piece, box, walls):
    """Whether something that is only shown has an end in the case, like the plug of a cable that comes in: the case is
    then around it on five sides or more. A pot behind the case is close to it, and not in it."""
    return _around(piece, walls, box) >= 5


def _around(piece, walls, box=None):
    """On how many of its six sides the case is, seen from the place on it where that is most."""
    points = piece.triangles.reshape(-1, 3)
    box = piece.bounds + np.array([[-9.0], [9.0]]) if box is None else box
    points = np.unique(points[((points > box[0] + 1) & (points < box[1] - 1)).all(axis=1)].round(1), axis=0)
    points = points[:: max(1, len(points) // 40)]
    if not len(points):
        return 0
    ways = [np.eye(3)[axis] * sign for axis in range(3) for sign in (-1.0, 1.0)]
    around = sum((np.isfinite(hits) & (hits > 0)).any(axis=1).astype(int) for hits in (_hits(points, way, walls) for way in ways))
    return int(around.max())


def _lines(record, frames, placed, near, first):
    out = []
    for one in record.get("rooms", ()):
        frame = frames.get(one["device"])
        others = _triangles(p for place, p in placed.items() if frame and place != frame.piece.place)
        found = frame and _free(frame, one["side"], others, one["wide"], one.get("at", ()))
        if found:
            mm, short = _said(found[0]), found[0] < one["needs"] - 0.05
            name = part_face.short(frame.device["face"].get("name", frame.device["name"]) if "face" in frame.device else frame.device["name"])
            side = {"left": "left of", "right": "right of", "in front": "in front of"}.get(one["side"], one["side"])
            out.append({"from": found[1].round(2).tolist(), "to": found[2].round(2).tolist(), "says": f"{mm:g} mm {side} the {name}", "why": f"It needs {one['needs']:g} mm. {one['why']}" if short else one["why"], **({"short": True} if short else {})})
    out = sorted(out, key=lambda row: not row.get("short"))[:MOST_LINES]
    if len(out) < MOST_LINES and first.piece.place in near:
        others = _triangles(p for place, p in placed.items() if place in near and p.how != "bought")
        for a, b, down in (("left", "right", first.h), ("above", "below", first.w)):
            sides = [_nearest(first, side, others, down) for side in (a, b)]
            if all(sides) and all(SLIDES[0] <= s[0] <= SLIDES[1] for s in sides):
                (one, start, end), two = sides[0], sides[1][0]
                name = part_face.short(first.device["face"].get("name", first.device["name"]) if "face" in first.device else first.device["name"])
                same = abs(one - two) < 0.1
                out.append({"from": start.round(2).tolist(), "to": end.round(2).tolist(), "says": f"{_said(min(one, two)):g} mm on each side" if same else f"{_said(one):g} mm {a}, {_said(two):g} mm {b}", "why": f"Room for the {name} to slide in"})
                break
    return out


def _nearest(frame, side, others, long):
    """The narrowest place beside an edge, looked for along all of it."""
    places = [(float(at),) for at in np.arange(2.0, long - 1.9, 2.0)]
    if places:  # all that is in any of the strips, once
        _, across, deep, _, (_, thick) = _strip(frame, side, 1.0, places[0])
        ends = [end for at in (places[0], places[-1]) for end in _strip(frame, side, 1.0, at)[-1][0]]
        others = _in_strip(others, across, deep, (min(ends), max(ends)), thick)
    found = [hit for at in places if (hit := _free(frame, side, others, 1.0, at))]
    return min(found, key=lambda hit: hit[0], default=None)


def _told_face(f):
    """A part's face as blocks on its board, for the page to build, all in the recipe's mm. `matrix` takes them to the design's."""
    xs, ys = zip(*(p for item in f.face.items for p in item.points))
    x0, y0, x1, y1 = min(xs), min(ys), max(xs), max(ys)
    m = [*f.right, 0, *-f.up, 0, *f.out, 0, *f.corner, 1]
    return {
        "called": f.called, "piece": f.piece.place, "matrix": [round(float(v), 5) for v in m],
        "picture": [round(v, 3) for v in (x0, y0, x1 - x0, y1 - y0)],
        "board": [[round(float(x), 3), round(float(y), 3)] for x, y in f.face.items[0].points],
        "blocks": [
            {"outline": [[round(float(x), 3), round(float(y), 3)] for x, y in item.points], "low": round(max(0.0, item.low - f.face.thick), 3), "high": round(item.high - f.face.thick, 3), "side": item.side}
            for item in f.face.items[1:] if item.high - f.face.thick > 0.05
        ],
    }


def picture(record, glb, called):
    """The painted face of one part as it lies in the case, with what the design itself draws on its screen."""
    from . import raster

    placed, _ = _pieces(glb)
    f = _frames(record, placed).get(called)
    if f is None or f.face is None:
        return None
    return raster.encode_png(_painted(f, 16.0)[0])


def on_shape(called, device, meshes):
    """The painted face as a thin sheet in front of the shape of a part, for `raster` to draw: ("picture", mesh), or None
    when the design doesn't say which way it looks or its shape has another size. `meshes` is [(node, mesh)]."""
    from . import raster

    if "front" not in device or "face" not in device:
        return None
    piece = Piece(device.get("piece"), called, "bought")
    piece.parts = [(node, np.asarray(mesh.triangles, dtype=float)) for node, mesh in meshes]
    f = Frame(called, device, piece)
    if f.face is None:
        return None
    pixels, (x0, y0, w, h) = _painted(f, 8.0)
    return raster.sheet(pixels, [f.at(x, y, 0.05) for x, y in ((x0, y0), (x0 + w, y0), (x0 + w, y0 + h), (x0, y0 + h))])


def _painted(f, most):
    """(RGBA, (left, top, width, height) of it on the face in mm), `most` pixels to a mm."""
    x0, y0, w, h = _told_face(f)["picture"]
    k = min(most, 1400 / max(w, h))
    c = Canvas(round(w * k), round(h * k))
    with c.moved(k, 0, 0, k, -x0 * k, -y0 * k):
        for item in f.face.items:
            item.paint(c)
        _on_screen(c, f)
    return c.pixels(1.0), (x0, y0, w, h)


def _on_screen(c, f):
    """Eyes, a word, a chart: whatever the design put on the shape of the screen in a color of its own."""
    from .canvas import box
    from .raster import _paint_of

    screens = [(*p["at"], *p["size"]) for p in f.face.recipe["pieces"] if p["piece"] == "screen"]
    if not screens or len(f.piece.parts) + len(f.piece.shows) < 2:
        return
    colors = {}
    for node, t in f.piece.parts:
        colors.setdefault(node.split("@")[0], []).append(t)
    colors = {node: np.concatenate(t) for node, t in colors.items()}
    size = lambda t: np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1).sum()  # noqa: E731
    body = max(colors, key=lambda node: size(colors[node]))
    for x, y, w, h in screens:
        with c.inside(box(x, y, w, h)):
            for node, t in colors.items():
                paint = _paint_of(node)
                if node == body or paint[0] < 0:
                    continue
                cross = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])
                color = "#" + "".join(f"{int(v):02x}" for v in paint)
                for one in f.flat(t[cross @ f.out > 1e-9]):
                    c.fill(poly(one), color)
                    c.line(poly(one), color, 0.05)
            for node, t in f.piece.shows:
                for one in f.flat(t):
                    c.fill(poly(one), f"#{node.split('-')[1]}")
                    c.line(poly(one), f"#{node.split('-')[1]}", 0.05)


# ---------------------------------------------------------------- the way of the cables


def _leaves(f, pin):
    """(where a wire starts, the way it leaves) at a pin: on the part itself, and never beside it in the air."""
    if f.face is None:
        spot, way = f.loose[pin]
        those = [p for p, (at, _) in f.loose.items() if np.allclose(at, spot)]
        return _on_it(f, spot + f.out * (those.index(pin) - (len(those) - 1) / 2) * STRAND, way)
    (x, y), kind, out = f.face.pins[pin], f.face.ends[pin], f.face.outs[pin]
    if kind in ("lead", "cable"):
        way, spot, across = f.right * out[0] - f.up * out[1], f.at(x, y, -f.thick / 2), f.out
        if behind := known_parts.BACK_LEADS.get((f.device.get("face") or {}).get("name")):
            way, across = -f.out, f.right
            spot = f.at(*behind) + f.out * (float((f.piece.triangles @ f.out).min()) - f.depth)
        # Its wires come out side by side.
        those = [p for p, at in f.face.pins.items() if at == (x, y) and f.face.ends[p] == kind]
        spot = spot + across * (those.index(pin) - (len(those) - 1) / 2) * STRAND
    elif kind in ("edge", "hole", "post"):
        spot, way = f.at(x, y, 1.4 if kind != "hole" else 0.4), _unit(f.out + 0.8 * (f.right * out[0] - f.up * out[1]))
    else:
        spot, way = f.at(x, y, 2.2), f.right * out[0] - f.up * out[1]
    return _on_it(f, spot, way)


def _on_it(f, spot, way):
    """Where a wire comes out of the part. A pin is drawn in the middle of its plug, and the wire shows from the edge of that on."""
    hits = np.sort(_hits((spot + way * REACH)[None], -way, f.piece.triangles)[0])
    if (hits := hits[hits > 0]).size and hits[0] < 2 * REACH:
        return spot + way * (REACH - float(hits[0])), way
    down = _hits(spot[None], -f.out, f.piece.triangles)
    return spot - f.out * (float(near) if (near := down[down > 0].min(initial=np.inf)) < 4 else 0.0), way


class _Room:
    """The free room in and just outside the case, in small cells, and the way from every one of them out."""

    def __init__(self, solids, box, walls=()):
        from scipy.ndimage import distance_transform_edt

        self.box, grow = box, 8.0
        self.low = box[0] - grow
        self.cell = max(CELL, float(np.max(box[1] - box[0])) / 110)
        self.shape = np.ceil((box[1] + grow - self.low) / self.cell).astype(int) + 1
        full = np.zeros(self.shape, dtype=bool)
        for points in _sampled(solids, self.cell * 0.7):
            full[tuple(self._cells(points).T)] = True
        for piece in walls:
            self._fill(full, piece)
        self.room = distance_transform_edt(~full) * self.cell

    def _fill(self, full, piece):
        """A thick wall is full all the way through, and not only where its triangles are."""
        import manifold3d
        import trimesh
        from PIL import Image, ImageDraw
        from scipy.ndimage import binary_erosion

        for _, triangles in piece.parts:
            mesh = trimesh.Trimesh(triangles.reshape(-1, 3), np.arange(len(triangles) * 3).reshape(-1, 3), process=False)
            mesh.merge_vertices(digits_vertex=3)
            solid = manifold3d.Manifold(manifold3d.Mesh(vert_properties=np.asarray(mesh.vertices, dtype=np.float32), tri_verts=np.asarray(mesh.faces, dtype=np.uint32)))
            if solid.is_empty():  # it doesn't close, so nobody can say what is in it
                continue
            first, last = (self._cells(triangles.reshape(-1, 3)[[i]])[0][2] for i in (triangles.reshape(-1, 3)[:, 2].argmin(), triangles.reshape(-1, 3)[:, 2].argmax()))
            for z in range(first, last + 1):
                layer = np.zeros(self.shape[:2], dtype=bool)
                for loop in solid.slice(float(self.low[2] + z * self.cell + 0.01)).to_polygons():
                    drawn = Image.new("1", tuple(int(n) for n in self.shape[:2]))
                    ImageDraw.Draw(drawn).polygon([tuple(p) for p in (np.asarray(loop) - self.low[:2]) / self.cell], fill=1)
                    layer ^= np.asarray(drawn).T
                full[..., z] |= binary_erosion(layer)  # its edge is there from the triangles, and drawn it would be too wide

    def _cells(self, points):
        return np.clip(np.round((np.atleast_2d(points) - self.low) / self.cell).astype(int), 0, self.shape - 1)

    def place(self, cell):
        return self.low + np.asarray(cell, dtype=float) * self.cell

    def off(self, start, leaving):
        """(where a wire starts, the way it leaves, the first place off the pin with the most room around it)."""
        best = max(np.arange(1.0, 5.1, 0.5), key=lambda d: self.room[tuple(self._cells(start + leaving * d)[0])] - 0.1 * d)
        return start, leaving, start + leaving * best

    def ways(self, goal, free):
        """For every free cell the next one on the way to `goal`, a mask of cells."""
        from scipy.sparse import coo_matrix
        from scipy.sparse.csgraph import dijkstra

        number = np.full(self.shape, -1)
        cells = np.argwhere(free)
        number[free] = np.arange(len(cells))
        # Close to a wall a step costs more, so a cable runs down the middle of a hole and not along its edge.
        cost = 1 + 8 * np.clip((CLEAR + 1.5 - self.room[free]) / (CLEAR + 1.5), 0, 1) ** 2
        rows, cols, long = [], [], []
        for step in [(a, b, c) for a in (-1, 0, 1) for b in (-1, 0, 1) for c in (-1, 0, 1) if (a, b, c) > (0, 0, 0)]:
            to = cells + step
            ok = ((to >= 0) & (to < self.shape)).all(axis=1)
            other = np.full(len(cells), -1)
            other[ok] = number[tuple(to[ok].T)]
            ok = other >= 0
            rows.append(np.flatnonzero(ok))
            cols.append(other[ok])
            long.append(math.hypot(*step) * (cost[ok] + cost[other[ok]]) / 2)
        n = len(cells)
        graph = coo_matrix((np.concatenate(long), (np.concatenate(rows), np.concatenate(cols))), shape=(n, n)).tocsr()
        ends = number[goal & free]
        if not len(ends):
            return None
        far, before, _ = dijkstra(graph, directed=False, indices=ends, min_only=True, return_predecessors=True)
        return number, cells, far, before


def _sampled(triangles, step):
    """Points all over the triangles, no more than `step` apart, some at a time."""
    a, b, c = triangles[:, 0], triangles[:, 1] - triangles[:, 0], triangles[:, 2] - triangles[:, 0]
    long = np.maximum(np.linalg.norm(b, axis=1), np.maximum(np.linalg.norm(c, axis=1), np.linalg.norm(b - c, axis=1)))
    parts = np.clip(np.ceil(long / step).astype(int), 1, 400)
    if (total := int(((parts + 1) * (parts + 2) // 2).sum())) > MOST_POINTS:
        parts = np.maximum(1, (parts * math.sqrt(MOST_POINTS / total)).astype(int))
    for n in np.unique(parts):
        rows = parts == n
        u, v = np.meshgrid(np.arange(n + 1), np.arange(n + 1))
        ok = u + v <= n
        u, v = u[ok] / n, v[ok] / n
        for some in np.array_split(np.flatnonzero(rows), max(1, int(rows.sum()) * len(u) // 2_000_000)):
            yield (a[some, None] + b[some, None] * u[None, :, None] + c[some, None] * v[None, :, None]).reshape(-1, 3)


def _cables(record, frames, placed, case, held, box, first):
    """[{color, edge, r, points}] of every wire with an end on a face in the case, and the names of those that find no way."""
    ends, rows = lambda pair: [(d, p) if (f := frames.get(d)) and p in (f.face.pins if f.face else f.loose) and f.piece.place in held else None for d, p in pair], []  # noqa: E731
    boxes = _boxes(placed, case)
    lies_in = lambda f: next((n for n, b in enumerate(boxes) if _meets((f.middle, f.middle), b)), None) if len(boxes) > 1 else None  # noqa: E731
    for join, pair in _wired(record):
        (a, b), names = ends(pair), [d for d, _ in pair]
        at = [lies_in(frames[end[0]]) if end else None for end in (a, b)]
        if None not in at and at[0] != at[1]:  # from one box to another: it leaves both
            for n, end, mine in zip(at, ((a, None), (None, b)), (a, b)):  # a strip of lights in its rail needs no way out of a box
                rows.append((n, ({**join, "quiet": "cable" in join or frames[mine[0]].face is None}, end, names)))
        elif a or b:
            rows.append((at[0] if at[0] == at[1] or not b else at[1] if not a else None, (join, (a, b), names)))
    if not rows or not case:
        return [], []
    out, lost = [], []
    for n in dict.fromkeys(n for n, _ in rows):  # each box by itself, or a long strip on the wall makes the grid too coarse
        mine = [row for m, row in rows if m == n]
        if n is None:
            found = _laid(record, frames, placed, case, held, box, first, mine)
        else:
            there = boxes[n]
            held_there = {p for p in held if _meets(((placed[p].bounds[0] + placed[p].bounds[1]) / 2,) * 2, there, 5)}
            found = _laid(record, frames, placed, {p for p in case if _meets(placed[p].bounds, there)}, held_there, there, first, mine)
        out += found[0]
        lost += found[1]
    return out, lost


def _laid(record, frames, placed, case, held, box, first, rows):
    """The same for these wires, [(join, its ends in here, the things at both ends)], in one box."""
    room = _Room(_triangles(placed[p] for p in case | held), box, [placed[p] for p in case])
    starts = {}
    for _, pair, _ in rows:
        for end in pair:
            if end:
                starts[end] = room.off(*_leaves(frames[end[0]], end[1]))
    grid = np.stack(np.meshgrid(*(np.arange(n) for n in room.shape), indexing="ij"), axis=-1) * room.cell + room.low
    plugs = np.zeros(room.shape, dtype=bool)
    for called, pin in sockets(record):  # the opening for the USB plug is the plug's, and it is often wider than that
        if (f := frames.get(called)) and f.face and f.face.ends.get(pin) == "port":
            ox, oy = f.face.outs[pin]
            way, across, off = f.right * ox - f.up * oy, f.up if ox else f.right, grid - f.at(*f.face.pins[pin], _port_high(f, pin))
            plugs |= (off @ way > 0) & (np.abs(off @ across) < PLUG[0] / 2 + 5) & (np.abs(off @ f.out) < PLUG[1] / 2 + 5)
    inner = ((grid >= box[0] - 0.01) & (grid <= box[1] + 0.01)).all(axis=-1)
    boards = _joined(frames[d].piece.bounds for d, _ in starts)
    out, lost, ways, taken, laid = [], [], {}, {}, {}

    def find(key, b, through, clear, near=None):
        """(the way of one wire or None, where it may go out). With `near` it goes out there and nowhere else."""
        # First with air all round it. Between connectors that sit close there is none, and a wire still goes there.
        # And the plug's opening is only for a case that has no other.
        for shared, tight in ((False, False), (False, True), *(((True, False), (True, True)) if plugs.any() else ())):
            this = key, near, shared, tight
            if this not in ways:
                free = (room.room > 0 if tight else room.room >= THICK + 0.4) & (shared | ~plugs)
                for *_, one in starts.values():
                    free[tuple(room._cells(one)[0])] = True
                if b:
                    goal = np.zeros(room.shape, dtype=bool)
                    goal[tuple(room._cells(starts[b][2])[0])] = True
                    ways[this] = (room.ways(goal, free & inner), None)
                else:
                    wall = placed[through].bounds if through in case else box
                    porch, goal, faces = _outside(grid, inner, wall, boards)
                    if near:
                        goal &= np.linalg.norm(grid - near, axis=-1) < BUNDLE
                    ways[this] = (room.ways(goal, free & (inner | porch)), (wall, faces))
            found, exits = ways[this]
            if (way := found and _followed(room, found, clear)) is not None:
                return way, exits
        return None, exits

    # The wires of one thing outside are one cable: each by itself would take the hole that is next to it, and the black
    # one of a sensor once left beside the USB plug. They all take the one that is the shortest for them together.
    together, holes = {}, {}
    for join, (a, b), names in rows:
        if not (a and b):
            through = join.get("through_piece")
            together.setdefault((through if through in case else None, names[1] if a else names[0]), []).append(starts[a or b][2])
    for (through, other), clears in together.items():
        ends = [way[-1] for clear in clears if (way := find(("out", through), None, through, clear)[0]) is not None] if len(clears) > 1 else []
        if len(ends) < 2 or max(np.linalg.norm(one - ends[0]) for one in ends) < BUNDLE:
            continue
        long = lambda way: float(np.linalg.norm(np.diff(way, axis=0), axis=1).sum())  # noqa: E731
        tried = {}
        for near in (tuple(map(float, one)) for one in ends):
            found = [find(("out", through), None, through, clear, near)[0] for clear in clears]
            if not any(way is None for way in found):
                tried[near] = sum(map(long, found))
        if tried:
            holes[through, other] = min(tried, key=tried.get)
    for join, (a, b), names in rows:
        a, b, other = (a, b, None) if a and b else (a or b, None, names[1] if a else names[0])
        start, leaving, clear = starts[a]
        through = join.get("through_piece")
        cable = b and join.get("cable")  # its wires lie side by side all the way
        key = ("cable", cable) if cable else ("to", b) if b else ("out", through if through in case else None)
        way, exits = find(key, b, through, clear, holes.get((key[1], other)) if not b else None)
        way = laid.setdefault(cable, way) if cable else way
        if way is None:
            if cable or join.get("quiet"):
                continue  # it has more than enough of itself, and goes round
            shut = [said for end in (a, b) if end and (said := _shut(frames, placed, case | held, end, starts[end]))]
            lost.append(f"{join['color']} from {'.'.join(join['pairs'][0][0])} to {'.'.join(join['pairs'][0][1])}{': ' if shut else ''}{', and '.join(shut)}")
            continue
        outward = None if b else _exit(way[-1], *exits)
        # Wires on one way lie side by side.
        bundle = taken.setdefault(key, {}).setdefault(other or a[0], len(taken[key]))
        nth = sum(1 for row in out if row["_key"] == key)
        side = _beside(outward if outward is not None else leaving, nth)
        way = _smooth(way, room)
        # Only a hair apart, so that each knows its side. How they lie beside each other comes out when they are laid.
        middle = way + side * 0.1 * np.clip(np.linspace(0, 6, len(way)), 0, 1)[:, None]
        points = [start, *middle]
        if b:
            points.append(starts[b][0])
        else:
            points += _away(points[-1], outward, box, first, bundle * 5.0 + nth * 0.4)
        long, group = _length(record, join, (a[0], b[0])) if b else (None, None)
        core, edge = part_face.wire_colors(join["color"])
        out.append({"_key": key, "_long": long, "_group": group, "color": core, "edge": edge, "r": THIN if (f := frames[a[0]]).face and f.face.ends[a[1]] in ("socket", "cable") else THICK, "ends": [a[0], b[0] if b else other], "points": [[round(float(v), 2) for v in p] for p in points], **({} if b else {"leaves": True}), **({"n": join["n"]} if "n" in join else {})})
    over, fronts = np.zeros(room.shape, dtype=bool), np.zeros(3)  # in front of a board, where a loop would hide it
    for f in frames.values():
        if f.face and f.piece.place in held:
            d = grid - f.corner
            x, y, z = d @ f.right, -(d @ f.up), d @ f.out
            fronts += np.abs(f.out)
            over |= (x > 0) & (x < f.w) & (y > 0) & (y < f.h) & (np.abs(z) < 40)
    others = np.zeros(room.shape, dtype=bool)  # what stands in the box without being a part of it
    for piece in (p for place, p in placed.items() if place not in case | held and _meets(p.bounds, box)):
        for points in _sampled(piece.triangles, room.cell * 0.7):
            others[tuple(room._cells(points).T)] = True
        room._fill(others, piece)
    _coil(room, inner & ~plugs & ~others, over, int(np.argmax(fronts)), out)
    return [{k: v for k, v in row.items() if k[0] != "_"} for row in out], lost


def _fallen(rows, placed):
    """[the points of each of these wires as it really lies, or None for one that can't lie anywhere without being in something]."""
    import manifold3d
    import trimesh

    from .way_in import solid

    mesh = lambda t: trimesh.Trimesh(t.reshape(-1, 3), np.arange(len(t) * 3).reshape(-1, 3), process=False)  # noqa: E731
    solids = [found for piece in placed.values() if (found := solid([(name, mesh(t)) for name, t in piece.parts])) is not None]
    whole, out, groups = manifold3d.Manifold.batch_boolean(solids, manifold3d.OpType.Add), [None] * len(rows), []
    ways = [np.array(row["points"][:-AWAY] if row.get("leaves") else row["points"], dtype=float) for row in rows]
    for n, way in enumerate(ways):  # wires that are near each other lie on each other
        bounds = np.array([way.min(axis=0), way.max(axis=0)])
        near = [group for group in groups if _meets(group[0], bounds, 5)]
        groups = [group for group in groups if not any(group is one for one in near)] + [(_joined([bounds, *(group[0] for group in near)]), [*(m for group in near for m in group[1]), n])]
    for _, those in groups:
        found = ropes.lie([ways[n] for n in those], [(2, 1 if rows[n].get("leaves") else 2) for n in those], whole, [rows[n]["r"] for n in those], tied=[rows[n].get("tied") for n in those])
        for n, way in zip(those, found):
            out[n] = way
    # A cable is there with all of its wires or not at all.
    short = {frozenset(row["ends"]) for row, way in zip(rows, out) if way is None}
    return [None if frozenset(row["ends"]) in short else way for row, way in zip(rows, out)]


@functools.lru_cache(maxsize=8)
def _fell(record, glb):
    return _fallen(_looked(record, glb)["cables"], _pieces(glb)[0])


def lying(record, glb):
    """[the points of each wire of `kept` as it really lies, or None], worked out once for a build. That takes seconds, so only who draws them asks."""
    return _fell(json.dumps(record, sort_keys=True), glb)


def seen(record, glb):
    """`kept` for somebody to look at: with its wires as they really lie, and without those that can't."""
    look = kept(record, glb)
    if not look or not look["cables"]:
        return look
    cables = [{**{k: v for k, v in row.items() if k != "tied"}, "points": [[round(float(v), 2) for v in p] for p in way] + (row["points"][-AWAY:] if row.get("leaves") else [])}
              for row, way in zip(look["cables"], lying(record, glb)) if way is not None]
    return {**look, "cables": cables}


def _boxes(placed, case):
    """The bounds of each box, where a design has several that stand apart, like a sensor's own little one."""
    out = []
    for piece in (placed[p].bounds for p in sorted(case)):
        near = [b for b in out if _meets(b, piece, 1)]
        out = [b for b in out if not any(b is one for one in near)] + [_joined([*near, piece])]
    return out


def _length(record, join, ends):
    """(how long the cable of this wire is in mm, what that cable is called), or (None, None) when nobody knows."""
    devices = record["devices"]
    cables = [join["cable"]] if "cable" in join else [d for d, _ in join["pairs"][0] if "piece" not in devices[d]]
    names = [devices[d]["name"] for d in cables]
    own = [mm for d in ends for word, mm in known_parts.LONG.items() if word in devices[d]["name"]]
    known = [int(said[1]) if (said := re.search(r"(\d+) mm", name)) else next((mm for word, mm in known_parts.LONG.items() if word in name), None) for name in names]
    if not known or None in known or any(re.search(r"\bmm or longer\b", name) for name in names):
        return None, None
    return sum(known) + sum(own), cables[0]


def _coil(room, inner, over, front, rows):
    """Lay what is left over of each cable in a loop beside its way, where there is room for one, and say how much it is
    in `spare`. All its wires go round together."""
    groups, taken = {}, np.zeros(room.shape, dtype=bool)
    for row in rows:
        row["_way"] = np.array(row["points"], dtype=float)
        if row["_group"]:
            groups.setdefault(row["_group"], []).append(row)
        for a, b in zip(row["_way"], row["_way"][1:]):
            taken[tuple(room._cells(a + (b - a) * np.linspace(0, 1, 8)[:, None]).T)] = True
    for group in groups.values():
        long = [float(np.linalg.norm(np.diff(row["_way"], axis=0), axis=1).sum()) for row in group]
        spare = group[0]["_long"] - max(long)
        if spare < SPARE:
            continue
        for row in group:
            row["spare"] = round(spare)
        if (found := _room_for(room, inner & ~taken, over, front, [row["_way"] for row in group])) is None:
            continue
        middle, axis, r = found
        turns = int(np.clip(round(spare / (2 * math.pi * r)), 1, 3))
        for n, row in enumerate(group):
            way, tied = _round(row["_way"], middle, axis, r - STRAND * n, turns)
            row["points"] = [[round(float(v), 2) for v in p] for p in way]
            row["loop"], row["tied"] = True, tied
            taken[tuple(room._cells(way).T)] = True


def _room_for(room, free, over, front, ways):
    """(the middle, the way it looks, how large) of the largest loop that fits beside these wires, or None."""
    from scipy.signal import fftconvolve

    high = TURN * 1.5 + THICK
    shut = (~(free & (room.room >= THICK))).astype(np.float32)
    hard = (room.room < THICK).astype(np.float32)
    # It lies flat, and never stands on its edge: nothing holds it up like that.
    for r in COILS:
        best = None
        for along, axis in ((2, UP),):
            reach = int(math.ceil((r + 1) / room.cell))
            off = np.stack(np.meshgrid(*[np.arange(-reach, reach + 1)] * 3, indexing="ij"), axis=-1) * room.cell
            up = np.abs(off @ axis)
            wide = np.linalg.norm(off - (off @ axis)[..., None] * axis, axis=-1)
            ring = (up <= high) & (wide <= r + THICK) & (wide >= r - STRAND * (len(ways) - 1) - THICK)
            ring = ring[::-1, ::-1, ::-1].astype(np.float32)
            fits = fftconvolve(shut, ring, mode="same") < 0.5
            # And it lies on something: a little lower, a good part of it all round would be in there.
            drop = max(1, round(1.5 / room.cell))
            under = np.ones(fits.shape, dtype=bool)
            for side in (off[..., 0] > 0, off[..., 0] < 0, off[..., 1] > 0, off[..., 1] < 0):
                bottom = (ring > 0) & side[::-1, ::-1, ::-1] & (np.abs(off[..., 2]) <= high)
                on = np.roll(fftconvolve(hard, bottom.astype(np.float32), mode="same"), drop, axis=2)
                under &= on > 0.08 * bottom.sum()
            fits = np.argwhere(fits & under)
            fits = fits[((fits >= reach) & (fits < np.array(room.shape) - reach)).all(axis=1)]
            if not len(fits):
                continue
            at = room.place(fits)
            near = np.min([np.linalg.norm(at - p, axis=1) for p in ways[0][2:-2:2]], axis=0) if len(ways[0]) > 6 else np.full(len(at), np.inf)
            # Best flat like most of the boards, with the cable along its rim, and beside the boards and not on them.
            cost = 30 * (along != front) + np.abs(near - r) + 25 * fftconvolve(over.astype(np.float32), ring, mode="same")[tuple(fits.T)] / ring.sum()
            for n in np.argsort(cost)[:80:4]:
                if (best is None or cost[n] < best[0]) and all(_clear(room, way, at[n], axis, r - STRAND * i) for i, way in enumerate(ways)):
                    best = cost[n], at[n], axis, r
                    break
        if best:
            return best[1:]
    return None


def _joins_at(way, middle, axis, r):
    """(where on its way a wire turns off to the loop, the place on the loop it comes to)."""
    n = 2 + int(np.argmin(np.linalg.norm(way[2:-2] - middle, axis=1)))
    out = way[n] - middle
    out -= axis * (out @ axis)
    return n, middle + _unit(out if np.linalg.norm(out) > 0.5 else np.cross(axis, [0.3, 0.5, 0.8])) * r


def _clear(room, way, middle, axis, r):
    """Is there nothing between a wire and the loop it goes round?"""
    n, at = _joins_at(way, middle, axis, r)
    between = np.concatenate([a + (at + axis * lift - a) * np.linspace(0, 1, 24)[1:, None] for a in (way[n], way[n + 1]) for lift in (-TURN * 1.5, TURN * 1.5)])
    return bool((room.room[tuple(room._cells(between).T)] > THICK + 0.2).all())


def _round(way, middle, axis, r, turns):
    """(the way with this many turns of a loop in it, from where to where on it the loop is, in mm)."""
    n, at = _joins_at(way, middle, axis, r)
    one = (at - middle) / r
    other = np.cross(axis, one)
    if other @ (way[n + 1] - way[n - 1]) < 0:
        other = -other
    t = np.linspace(0, turns * 2 * math.pi, turns * 20 + 1)
    loop = middle + r * (np.cos(t)[:, None] * one + np.sin(t)[:, None] * other) + axis * (TURN * (t / (2 * math.pi) - turns / 2))[:, None]
    whole = np.concatenate([way[: n + 1], loop, way[n + 1:]])
    for _ in range(3):  # it bends off, and doesn't break off
        for at in (n, n + 1, n + len(loop), n + len(loop) + 1):
            whole[at] = whole[at] / 2 + (whole[at - 1] + whole[at + 1]) / 4
    far = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(whole, axis=0), axis=1))])
    return whole, (float(far[n + 4]), float(far[n + len(loop) - 3]))


def _wired(record):
    """[(join, its two ends)] of the wires as they lie: one through a cable that the design doesn't show goes to what the
    cable is plugged into, and two that end on one name have a pin each."""
    from .wiring_map import Map

    map_, there = Map(record, routed=False), {}
    for n, join in enumerate(record["joins"], 1):
        for pair in map_.pairs.get(n, join["pairs"]) if join["kind"] == "plug" else ():  # each plug has a socket of its own
            for (d, p), other in (pair, pair[::-1]):
                if "piece" not in record["devices"][d]:
                    there[d, p] = tuple(other)
    # The wire of a cable hangs on the pin of its plug.
    plugs = {(d, wire): pin for d, device in record["devices"].items() for pin, wire, _ in part_face.cable(device) or ()}
    beyond = {(w.tail[0], legs[0]): w.head for ws in map_.wires.values() for w in ws if (legs := circuit.diode(record, w.tail[0]))}  # a diode hangs in its wire
    out = []
    # A cable with a plug at both ends, in a design that has a step for each of them.
    for d, device in record["devices"].items():
        if "piece" not in device and all(it.get("end") not in part_face.FREE for it in device["pins"].values()):
            for one, other in (pair for pair in device.get("same", ()) if len(pair) == 2):
                if (a := there.get((d, one))) and (b := there.get((d, other))):
                    out.append(({"kind": "plug", "cable": d, "color": part_face.color_in(one) or part_face.SMALL_PLUG.get(map_.named(*a)) or "gray", "pairs": [[list(a), list(b)]]}, [a, b]))
    for n, join in enumerate(record["joins"], 1):
        if join["kind"] == "plug" and "cable" in join:
            out += [({"kind": "plug", "cable": join["cable"], "color": wire.colors[0], "pairs": [[list(wire.tail), list(wire.head)]]}, [wire.tail, wire.head]) for wire in map_.wires.get(n, ())]
        if join["kind"] == "plug" and "cable" not in join:  # what hangs on the plug of a battery holder
            for pair in join["pairs"]:
                if tail := next((end for end in pair if "piece" in record["devices"][end[0]] and record["devices"][end[0]].get("cells")), None):
                    head = next(end for end in pair if end is not tail)
                    out.append(({"kind": "plug", "color": part_face.color_in(tail[1]) or "gray", "pairs": [[list(tail), list(head)]]}, [tuple(tail), tuple(head)]))
        if join["kind"] == "wire" and n in map_.wires:
            wire = map_.wires[n][0]
            if circuit.diode(record, wire.tail[0]):
                continue  # its leg, which the wire on its other leg goes on through
            join = {**join, "n": n} if circuit.cut_from_roll(record, join) else join  # so `lengths` finds it again
            out.append((join, [there.get((end[0], plugs[end]), end) if end in plugs else beyond.get(end, end) for end in (wire.tail, wire.head)]))
    return out


def in_the_box(record, glb):
    """[(color, the points of its way, the things at its ends, does it leave, how much of its cable is left over, does that lie in a
    loop, half its thickness, from where to where on it that loop is tied, a function that says how it really lies)] of every wire as far as it lies in the closed case."""
    rows = (kept(record, glb) or {}).get("cables", ())
    return [(row["color"], np.array(row["points"][:-AWAY] if row.get("leaves") else row["points"]), row["ends"], bool(row.get("leaves")), row.get("spare", 0), bool(row.get("loop")), row["r"], row.get("tied"), lambda n=n: lying(record, glb)[n]) for n, row in enumerate(rows)]


SLACK, STRIPPED = 40.0, 8.0  # mm a soldered wire is longer than its way, so its board still turns over in the hand, and what goes into the two joints


def lengths(record, glb):
    """{the number of a join: how long to cut its wire, in mm} for each wire from the roll. One that lies in the box is as
    long as its way there. For any other it is the straight line and half of it again, and nothing where an end isn't drawn."""
    wires = {n: join for n, join in enumerate(record["joins"], 1) if circuit.cut_from_roll(record, join)}
    if not wires:
        return {}
    way = lambda row: float(np.linalg.norm(np.diff(np.array(row["points"]), axis=0), axis=1).sum())  # noqa: E731
    lies = {row["n"]: way(row) for row in (kept(record, glb) or {}).get("cables", ()) if "n" in row and not row.get("leaves")}
    placed, _ = _pieces(glb)
    out = {}
    for n, join in wires.items():
        ends = [placed.get(record["devices"][d].get("piece")) for d, _ in join["pairs"][0]]
        if n not in lies and all(ends):
            a, b = (sum(piece.bounds) / 2 for piece in ends)
            lies[n] = float(np.linalg.norm(a - b)) * 1.5
        if n in lies:
            out[n] = math.ceil((lies[n] + SLACK + STRIPPED) / 10) * 10
    return out


def _shut(frames, placed, near, end, start):
    """What stands so close in front of a pin that no wire gets to it, or None."""
    at, way, _ = start
    own = frames[end[0]].piece.place
    for place in sorted(near - {own}):
        hits = _hits(at[None], way, placed[place].triangles)
        if (hits[hits > 0].min(initial=np.inf)) < 2 * THICK + 0.5:
            return f"{(placed[place].name or 'something').replace('_', ' ')} stands right in front of {'.'.join(end)}"
    return None


def _exit(last, wall, faces):
    """The way out at the end of a cable: through the face of the wall it is farthest beyond."""
    axis, sign = max(faces, key=lambda face: last[face[0]] - wall[1][face[0]] if face[1] > 0 else wall[0][face[0]] - last[face[0]])
    return np.eye(3)[axis] * sign


def _outside(grid, inner, wall, boards):
    """(the cells just outside the case behind the piece a cable goes through, the farthest of them, the faces it may go through)."""
    middle, (low, high) = (boards[0] + boards[1]) / 2, wall
    if not ((low < middle) & (middle < high)).all():
        axis = int(np.argmin(high - low))
        sign = 1.0 if (low[axis] + high[axis]) / 2 >= middle[axis] else -1.0
        faces = [(axis, sign)]
    else:
        faces = [(axis, sign) for axis in range(3) for sign in (-1.0, 1.0) if not (axis == 2 and sign < 0)]
    porch, goal = np.zeros(inner.shape, dtype=bool), np.zeros(inner.shape, dtype=bool)
    for axis, sign in faces:
        beyond = (grid[..., axis] - high[axis]) if sign > 0 else (low[axis] - grid[..., axis])
        others = [i for i in range(3) if i != axis]
        over = (beyond > -0.01) & (beyond < 6) & np.logical_and.reduce([(grid[..., i] > low[i]) & (grid[..., i] < high[i]) for i in others])
        porch |= over
        goal |= over & (beyond > 3)
    return porch, goal, faces


def _followed(room, found, start):
    number, cells, far, before = found
    near = cells - room._cells(start)[0]
    n = int(np.argmin((near**2).sum(axis=1) + np.where(np.isfinite(far), 0, 1e9)))
    if not np.isfinite(far[n]) or (near[n] ** 2).sum() * room.cell**2 > 36:
        return None
    way = [n]
    while before[way[-1]] >= 0 and len(way) < 5000:
        way.append(int(before[way[-1]]))
    return room.place(cells[way])


def _smooth(way, room):
    """The way without the corners of the cells it was found in, and never across the corner of something."""
    way = way.copy()
    for _ in range(12):
        smooth = way.copy()
        smooth[1:-1] = way[1:-1] / 2 + (way[:-2] + way[2:]) / 4
        keeps = room.room[tuple(room._cells(smooth).T)] >= np.minimum(room.room[tuple(room._cells(way).T)], THICK + 0.4)
        way = np.where(keeps[:, None], smooth, way)
    # No more points than it needs, and all of them where something is close.
    near = room.room[tuple(room._cells(way).T)] < 3 * THICK
    keep = near | (np.arange(len(way)) % max(1, len(way) // 24) == 0)
    keep[[0, -1]] = True
    return way[keep]


def _beside(out, nth):
    """Where the nth wire of a bundle lies in it, across the way it runs."""
    one = _unit(np.cross(out, UP)) if np.linalg.norm(np.cross(out, UP)) > 0.1 else np.array([1.0, 0.0, 0.0])
    if not nth:
        return np.zeros(3)
    a = (nth - 1) * math.pi / 3
    return (one * math.cos(a) + np.cross(out, one) * math.sin(a)) * 1.7


BUNDLE = 9.0  # mm: how close together the wires of one thing leave the case
AWAY = 5  # points of a cable that lie outside, the ones `_away` gives


def _away(last, out, box, first, over):
    """From the hole down onto the table, and out of the picture on the side that is seen."""
    low, side = box[0][2] + THICK, first.right - first.right[2] * UP
    side = _unit(side) if np.linalg.norm(side) > 0.1 else np.array([1.0, 0.0, 0.0])
    fall = max(8.0, (last[2] - low) * 0.45)
    a = last + out * 8
    b = last + out * (20 + fall * 0.5) + side * 10
    b[2] = low + (last[2] - low) * 0.45
    c = last + out * (26 + fall + over) + side * 34
    c[2] = low
    d, e = c + side * 70, c + side * 420
    return [a, b, c, d, e]


@functools.lru_cache(maxsize=8)
def _looked(record, glb):
    key = f"looked {kept_answers.code()} {hashlib.sha256(glb).hexdigest()} {record}"  # nearly all of nurb's electronics has a say in it
    found = kept_answers.find_json(key)
    if found is None:
        found = look(json.loads(record), glb)
        kept_answers.keep_json(key, found)
    return found


def kept(record, glb):
    """`look`, worked out once for a build."""
    return _looked(json.dumps(record, sort_keys=True), glb)
