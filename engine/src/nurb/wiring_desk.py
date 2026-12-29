"""The boards of a design as they lie on the desk while their code goes on: joined, wired, and with nothing else around.

It is the wiring picture's own drawing, cut out round the boards. The wires run on a little and fade, because where they
go was the steps before this one. The page draws the cable and the computer beside it.
"""

import copy
import itertools

import numpy as np

from .canvas import Canvas
from .wiring_picture import Scene, View, usb_free

ROOM = 26  # mm the wires are seen beyond the boards
FADE = 6, 22  # mm from the boards where they begin to fade, and where they are gone
DOTS = 8  # to a mm, and fewer when that would be a picture larger than any screen
LARGEST = 1600


def _boards(map_):
    return {c: map_.places[c] for c in map_.clusters[map_.hub] if c not in map_.outside}


def _edges(places):
    points = [p.out(*q) for p in places.values() for q in p.face.items[0].points]
    xs, ys = zip(*points)
    return float(min(xs)), float(min(ys)), float(max(xs)), float(max(ys))


def told(map_, device):
    """Where things are in the picture, in mm from its left top corner: {"size", "boards", "plug", "screen"}. `device` is the
    board the code goes on. Its cable comes in at the top, or with "side" at the left, where an Uno has its socket."""
    x0, y0, x1, y1 = _edges(_boards(map_))
    place = map_.places[device]
    out = lambda x, y: [round(float(v), 2) for v in (place.out(x, y)[0] - x0 + ROOM, place.out(x, y)[1] - y0 + ROOM)]  # noqa: E731
    bx0, by0, bx1, _ = _edges({device: place})
    screen = next((piece for piece in (map_.record["devices"][device].get("face") or {}).get("pieces", ()) if piece["piece"] == "screen"), None)
    port = next((p for p, kind in place.face.ends.items() if kind == "port"), None)
    left = port is not None and place.leaves(port)[0] < -0.9 and bx0 - x0 < 1
    return {
        **({"side": "left"} if left else {}),
        "size": [round(x1 - x0 + 2 * ROOM, 2), round(y1 - y0 + 2 * ROOM, 2)],
        "boards": [ROOM, ROOM, round(x1 - x0, 2), round(y1 - y0, 2)],
        "plug": [round(place.pin(port)[0] - x0 + ROOM, 2), round(place.pin(port)[1] - y0 + ROOM, 2)] if left else [round((bx0 + bx1) / 2 - x0 + ROOM, 2), round(by0 - y0 + ROOM, 2)],
        "screen": [*out(*screen["at"]), *screen["size"]] if screen and place.turn == 0 else None,
    }


def pixels(map_, dark=False):
    """The picture as RGBA, on a clear ground."""
    map_ = usb_free(map_)
    x0, y0, x1, y1 = _edges(_boards(map_))
    width, height = x1 - x0 + 2 * ROOM, y1 - y0 + 2 * ROOM
    only = copy.copy(map_)
    boards = _boards(map_)
    only.outside = set(map_.places) - set(boards)
    scene = Scene(map_, 0, dark)
    scene.map, scene.done, scene.later, scene.cords = only, [], [], []
    scene.now = [w for w in itertools.chain(*map_.wires.values()) if {w.head[0], w.tail[0]} & set(boards)]
    c = Canvas(width, height)
    view = View(1, ((x0 + x1) / 2, (y0 + y1) / 2), (width / 2, height / 2))
    scene.draw(c, view)
    for place in boards.values():
        scene.port(c, view, place)
    dots = min(DOTS, LARGEST / max(width, height))
    out = c.pixels(dots)
    rows, cols = np.ogrid[: out.shape[0], : out.shape[1]]
    away = lambda at, long: np.maximum(np.maximum(ROOM - at / dots, at / dots - (long - ROOM)), 0)  # noqa: E731
    far = np.hypot(away(cols, width), away(rows, height))
    out[..., 3] = (out[..., 3] * np.clip((FADE[1] - far) / (FADE[1] - FADE[0]), 0, 1)).astype(np.uint8)
    return out
