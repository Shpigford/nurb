"""Where a board goes in its box: the empty spot, the board in front of it, the board in its place, and what holds it.

The pictures look in through the opening, from one side for everything that goes into the same piece, so what is in
already stays where somebody saw it last. What holds a board is measured on its shape: how far it can move once all is
in. Nothing here is a guess from a name.
"""

import re
import threading

import numpy as np

from . import raster

UP = np.array([0.0, 0.0, 1.0])
STEPS = (0.4, 0.8, 1.2, 1.8, 2.5, 4.0, 6.0, 10.0)  # mm that a board is moved, to see when it meets something
TIGHT, OUT, ASIDE = 2.5, 6.0, 10.0  # up to here a wall keeps it, and beyond these it falls out or slides about
SPOT = (0xF0, 0x42, 0x1F)
TINY = 7  # times as big a box, and a thing in it is too small to see where it goes
CLOSER = 1.28
SIZE = 800, 880  # pixels, of a picture that shares its page with another
COUNTS = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight")


# ---- what holds it ----


def travel(solid, others, way):
    """How far, in mm, a thing moves this way before it meets one of these, or infinity."""
    before = sum((solid ^ other).volume() for other in others)
    for far in STEPS:
        moved = solid.translate(tuple(map(float, way * far)))
        if sum((moved ^ other).volume() for other in others) > before + 0.8:
            return far
    return float("inf")


def pins(solid, half, flat):
    """How many pins of the case go through the holes of a board that lies across this axis."""
    import manifold3d

    low, high = np.reshape(solid.bounding_box(), (2, 3))
    low, high = low + 0.8, high - 0.8
    low[flat], high[flat] = low[flat] - 0.6, high[flat] + 0.6
    room = manifold3d.Manifold.cube(tuple(map(float, high - low))).translate(tuple(map(float, low)))
    across = [axis for axis in range(3) if axis != flat]
    found = [np.ptp(np.reshape(one.bounding_box(), (2, 3)), axis=0) for one in ((half ^ room)).decompose()]
    return sum(bool((size[across] < 5).all() and size[flat] > 1.4) for size in found)


def slots(solid, half, flat, along):
    """How many slots of the case a board stands in on its edge: the places along it with a wall close to its faces."""
    import manifold3d

    low, high = np.reshape(solid.bounding_box(), (2, 3))
    low[flat], high[flat] = low[flat] - 1.5, high[flat] + 1.5
    room = manifold3d.Manifold.cube(tuple(map(float, high - low))).translate(tuple(map(float, low)))
    spans = sorted(tuple(np.reshape(one.bounding_box(), (2, 3))[:, along]) for one in ((half ^ room) - solid).decompose() if one.volume() > 2)
    joined = []
    for start, end in spans:
        if joined and start < joined[-1][1] + 1:
            joined[-1][1] = max(joined[-1][1], end)
        else:
            joined.append([start, end])
    return len(joined)


def held(solid, half, others, way):
    """How a thing with no screw is held: {"how": "pins" | "slots" | "hole" | "walls" | "clip" | None, "many", "by": the index in
    `others` of what keeps it from coming out again or None, the first when several do at once, "loose": can it fall out or slide about, "way": the side it
    really comes from}. `half` is the piece it goes into, and one of `others`."""
    axis = int(np.argmax(np.abs(way)))
    aside = [sign * line for n, line in enumerate(np.eye(3)) if n != axis for sign in (1, -1)]
    clip = travel(solid, [half], way) <= TIGHT
    if clip and travel(solid, [half], -way) > OUT:  # it goes in from the other side
        way, clip = -way, False
    free = [min(travel(solid, [half], one), travel(solid, others, one)) for one in aside]
    out = travel(solid, others, way)
    wide = np.ptp(np.reshape(solid.bounding_box(), (2, 3)), axis=0)
    flat, how, many = int(np.argmin(wide)), None, 0
    if clip:
        how = "clip"
    elif max(free) <= TIGHT:
        if flat == axis and (many := pins(solid, half, flat)) > 1:
            how = "pins"
        elif abs(np.subtract(*np.delete(wide, axis))) < 0.3 and np.delete(wide, axis).max() < 15:
            how = "hole"  # as thick as it is wide, like a pin
        elif flat != axis and wide[flat] < 7 and (many := slots(solid, half, flat, 3 - flat - axis)):
            how = "slots"
        else:
            how = "walls"
    by = None
    if not clip and out <= OUT:
        by = next((n for n, other in enumerate(others) if travel(solid, [other], way) <= out + 1), None)
    return {"how": how, "many": many, "by": by, "loose": not clip and (out > OUT or max(free) > ASIDE), "way": way}


def words(found, many, by, closes):
    """That as sentences. `many` when the thing's name is more than one, `by` the name of what keeps it in, `closes` when
    that is what closes the box."""
    it, them, s = ("They", "them", "") if many else ("It", "it", "s")
    n = COUNTS[found["many"]] if found["many"] < len(COUNTS) else str(found["many"])
    said = {
        "clip": f"Press {them} in until {'they click' if many else 'it clicks'}.",
        "pins": f"{it} go{'' if many else 'es'} onto the {n} little pins.",
        "slots": f"{it} slide{s} into the {'slot' if found['many'] == 1 else f'{n} slots'}.",
        "hole": f"{it} go{'' if many else 'es'} into the hole there.",
        "walls": f"{it} fit{s} between the little walls there.",
    }.get(found["how"], "")
    if found["loose"]:
        return " ".join(filter(None, [said, f"nurb sees nothing that holds {them} there. Ask for a change in the chat before you print."]))
    last = "" if not by else f"{by[:1].upper()}{by[1:]} hold{'' if by.endswith('s') else 's'} {them} in {'once the box is closed' if closes else 'a few steps from now'}."
    return " ".join(filter(None, [said, last]))


def facing(front, way):
    """Which way the side with the lights faces, for somebody who looks into the open box from the side `way`."""
    right = np.cross(UP, way) if abs(way[2]) < 0.5 else np.array([1.0, 0, 0])
    up = UP if abs(way[2]) < 0.5 else np.array([0, 1.0, 0])
    ways = {"out of the box, towards you": way, "into the box, away from you": -way, "up": up, "down": -up, "right": right, "left": -right}
    said, line = max(ways.items(), key=lambda one: float(np.dot(front, one[1])))
    return f"The side with the lights faces {said}{', as in the picture' if said in ('up', 'down', 'right', 'left') else ''}." if np.dot(front, line) > 0.9 else ""


# ---- the pictures ----


class Eye:
    """The side to look in from, the same for everything that goes into one piece: the one that shows most of the spots."""

    def __init__(self, case, way):
        self.case, self.way, self.spots = case, way / np.linalg.norm(way), []
        self._lock, self._view = threading.Lock(), None

    def view(self):
        with self._lock:
            if self._view is None:
                self._view = max(self._views(), key=self._seen)
            return self._view

    def _views(self):
        """The usual one first. Steep enough to look over a wall, and slanted enough that the box still looks like one."""
        if abs(self.way[2]) > 0.5:
            leans = [(0.3, -0.45), (-0.3, -0.45), (0, -0.3), (0, -0.15), (0.3, 0.45), (-0.3, 0.45), (0, 0.15)]
            return [self.way + np.array([x, y, 0.0]) for x, y in leans]
        side = np.cross(UP, self.way)
        return [self.way + UP * up + side * by for up, by in ((0.45, 0.3), (0.45, -0.3), (0.3, 0.0), (0.15, 0.0), (-0.3, 0.3), (-0.3, -0.3), (-0.15, 0.0))]

    def _seen(self, view):
        """How much of the spots is seen from there, in tenths, so that a hair more never turns the box round."""
        bounds, shares = _points(self.case), []
        whole = _depths(self.case, view, bounds)
        for spot in self.spots:
            alone = _depths(spot, view, bounds)
            on = alone > -np.inf
            shares.append((alone[on] >= whole[on] - 0.6).mean() if on.any() else 0.0)
        return round(float(np.mean(shares)) * 10) if shares else 0


def _points(meshes):
    return np.vstack([mesh.bounds for _, mesh in meshes])


def _corners(low, high):
    return np.array([[x, y, z] for x in (low[0], high[0]) for y in (low[1], high[1]) for z in (low[2], high[2])])


def _depths(meshes, view, bounds, size=160):
    """How near the eye everything is, on a small picture."""
    mesh = raster._split(raster.Shot(meshes))[0]
    view = view / np.linalg.norm(view)
    project, _ = raster._camera(_corners(bounds.min(axis=0), bounds.max(axis=0)), view, size, size)
    points, depth = project(np.asarray(mesh.vertices, dtype=np.float64))
    faces = np.asarray(mesh.faces, dtype=np.int64)
    near, painted = raster._rasterize(points, depth, faces, (np.asarray(mesh.face_normals) @ view) > 1e-6, size, size)
    return np.where(painted >= 0, near, -np.inf)


class Spot:
    """One of the two pictures: the thing in front of its empty spot, or in its place with its screws in front of their holes."""

    def __init__(self, eye, there, thing, lifted=None, screws=(), shines=None):
        self.shines = shines  # the way its lights look
        self.eye, self.there, self.thing, self.lifted, self.screws = eye, list(there), list(thing), lifted, list(screws)

    def _away(self, view):
        """How far out the thing is drawn, so that its spot is free on the picture."""
        way, side = self.eye.way, view / np.linalg.norm(view)
        shown = way - side * (way @ side)
        slope = max(float(np.linalg.norm(shown)), 0.15)
        along = shown / np.linalg.norm(shown)
        low, high = _box(self.thing)
        reach = float(np.ptp(_corners(low, high) @ along))
        return way * (reach * 1.12 + 5) / slope

    def drawn(self, width, height, dark=False, sharp=1):
        """The picture, closer than the others: it shares its page, and its edge may cut off a bit of the shadow."""
        wide, tall = round(width * CLOSER), round(height * CLOSER)
        left, top = (wide - width) // 2, (tall - height) // 2
        return self._drawn(wide, tall, dark, sharp)[top:top + height, left:left + width]

    def _drawn(self, width, height, dark, sharp):
        view = self.eye.view()
        low, high = _box(self.thing)
        away = self._away(view)
        # All of the box, so that every step shows it the same, and closer only for something tiny in a big one.
        box_low, box_high = _box(self.eye.case)
        size = float(np.linalg.norm(high - low))
        room = np.inf if size * TINY > float(np.linalg.norm(box_high - box_low)) else size * TINY / 3
        near = _corners(np.maximum(box_low, low - room), np.minimum(box_high, high + room))
        framed = np.vstack([near, _corners(low, high), _corners(low, high) + away])
        shadow = raster.SHADOW_DARK if dark else raster.SHADOW
        layer = lambda meshes, shadow=None: raster._frame(raster._split(raster.Shot(meshes))[0], None, None, width, height, view, shadow=shadow, bounds=framed, page=raster.PAGE[dark], sharp=sharp)  # noqa: E731
        project = raster._camera(framed, view, width, height)[0]
        if self.lifted is not None:
            out = layer(self.there, shadow)
            out = _marked(out, layer(self.thing)[..., 3], (255, 255, 255) if _orange(self.eye.case) else SPOT)
            out = raster._over(layer(_moved([*self.thing, *self.lifted], away)), out)
            out = self._beam(out, project, view, away)
            ends, _ = project(np.array([(low + high) / 2 + away, (low + high) / 2]))
            edge, _ = project(_corners(low, high) + away)
            return _arrow(out, *_between(ends, edge, sharp))
        out = self._beam(layer([*self.there, *self.thing], shadow), project, view, 0)
        if self.screws:
            pulled = []
            holes = []
            for item in self.screws:
                _, mesh = item["mesh"]
                gap = -item["way"] * (float(((mesh.vertices - item["mouth"]) @ item["way"]).max()) + 9)
                pulled += _moved([item["mesh"]], gap)
                holes.append((project(np.array([item["mouth"] + gap * 0.55, item["mouth"]]))[0]))
            out = raster._over(layer(pulled), out)
            for line in holes:
                out = _arrow(out, *line, wide=0.55)
        return out


    def _beam(self, picture, project, view, away):
        """The light that comes out of its lights, because from the side nobody can tell which side has them."""
        if self.shines is None or abs(np.dot(self.shines, view) / np.linalg.norm(view)) > 0.6:
            return picture  # one looks at them, or at the back
        front = np.asarray(self.shines, dtype=float)
        low, high = _box(self.thing)
        long = np.eye(3)[int(np.argmax((high - low) * (1 - np.abs(front))))]
        half, middle = float((high - low) @ long) * 0.36, (low + high) / 2 + away
        middle = middle + front * float((high - low) @ np.abs(front)) / 2
        far = half * 0.62
        at = lambda t, u: middle + long * u * (half + far * 0.35 * t) + front * far * t  # noqa: E731
        return _shone(picture, lambda t, u: project(np.array([at(t, u)]))[0][0])


def _box(meshes):
    bounds = np.array([mesh.bounds for _, mesh in meshes])
    return bounds[:, 0].min(axis=0), bounds[:, 1].max(axis=0)


def _moved(meshes, by):
    out = []
    for name, mesh in meshes:
        mesh = mesh.copy()
        mesh.apply_translation(by)
        out.append((name, mesh))
    return out


def _orange(meshes):
    """Would nurb's orange disappear on this? A piece without a color of its own is orange too."""
    name, _ = max(meshes, key=lambda row: len(row[1].faces))
    found = re.match(r"color-([0-9a-f]{6})", name, re.I)
    red, green, blue = (int(found[1][n:n + 2], 16) for n in (0, 2, 4)) if found else SPOT
    return red > 170 and red - blue > 110 and red - green > 50


def _marked(picture, mask, color):
    """The spot in a color of its own, with a line round it."""
    from PIL import Image, ImageFilter

    size = max(3, round(picture.shape[1] / 200) | 1)
    line = np.zeros(mask.shape)
    if mask.any():
        # Only round the spot: these filters are slow, and most of the picture is empty.
        near = tuple(slice(max(int(at.min()) - 2 * size, 0), int(at.max()) + 2 * size + 1) for at in np.nonzero(mask))
        inner = Image.fromarray(np.ascontiguousarray(mask[near]))
        line[near] = np.asarray(inner.filter(ImageFilter.MaxFilter(size)), dtype=float) - np.asarray(inner.filter(ImageFilter.MinFilter(size)), dtype=float)
    much = np.maximum(mask / 255 * 0.38, np.clip(line / 255, 0, 1))[..., None]
    over = np.concatenate([np.broadcast_to(np.array(color, dtype=float), (*mask.shape, 3)), much * 255], axis=2).astype(np.uint8)
    return raster._over(over, picture)


def _between(ends, edge, sharp):
    """Where the arrow begins, just outside the thing, and where it ends, in the middle of the spot."""
    start, end = ends
    way = (end - start) / max(float(np.linalg.norm(end - start)), 1e-6)
    out = float(((edge - start) @ way).max())
    return start + way * min(out + 4 * sharp, float(np.linalg.norm(end - start)) * 0.72), end


def _arrow(picture, start, end, wide=1.0):
    from PIL import Image, ImageDraw

    scale, long = 3, float(np.linalg.norm(end - start))
    if long < 6:
        return picture
    way = (end - start) / long
    side, thick = np.array([-way[1], way[0]]), picture.shape[1] / 90 * wide
    head = min(thick * 3.2, long * 0.6)
    neck = end - way * head
    shape = [start + side * thick / 2, neck + side * thick / 2, neck + side * thick * 1.5, end, neck - side * thick * 1.5, neck - side * thick / 2, start - side * thick / 2]
    layer = Image.new("RGBA", (picture.shape[1] * scale, picture.shape[0] * scale))
    points = [tuple(p * scale) for p in shape]
    draw = ImageDraw.Draw(layer)
    draw.line([*points, points[0], points[1]], fill=(255, 255, 255, 255), width=round(thick * 0.55 * scale), joint="curve")
    draw.polygon(points, fill=(*SPOT, 255))
    return raster._over(np.asarray(layer.resize((picture.shape[1], picture.shape[0]), Image.BOX)), picture)


def _shone(picture, at, color=(255, 190, 40)):
    """A picture with light on it, brightest where it comes from. `at(t, u)` is a place in it: how far out, and how far to the side."""
    from PIL import Image, ImageDraw

    height, width = picture.shape[:2]
    mask = Image.new("L", (width * 2, height * 2), 0)
    draw = ImageDraw.Draw(mask)
    spot = lambda t, u: tuple(float(v) * 2 for v in at(t, u))  # noqa: E731
    steps = 24
    for n in range(steps):
        a, b = n / steps, (n + 1) / steps
        draw.polygon([spot(a, -1), spot(a, 1), spot(b, 1), spot(b, -1)], fill=round(150 * (1 - a)))
    wide = max(3, round(height * 2 * 0.011))
    for u in np.linspace(-0.9, 0.9, 6):  # rays, for a picture whose ground is as bright as light
        draw.line([spot(0.14, u), spot(0.62, u)], fill=255, width=wide)
    light = np.zeros((height, width, 4), dtype=np.uint8)
    light[..., :3], light[..., 3] = color, np.asarray(mask.resize((width, height), Image.LANCZOS))
    return raster._over(light, picture)
