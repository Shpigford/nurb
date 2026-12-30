"""What is printed on a bought part, on its shape in every view: names, gold edges, buttons, and what its screen shows.

`true_shape()` is only the solids that a case has to fit. Its face is a drawing (part_face), and here that drawing becomes flat
triangles a hair in front of the solid, one set for each color. They go into the GLB as nodes in that color, so the page, the
pictures, the steps, a published project and a phone all show them without knowing of them. They are looks alone: no check, no
measurement and no print ever sees one, and the solid stays as it was.
"""

import dataclasses
import functools
import json
import math

import numpy as np

from . import part_face
from .canvas import Canvas, box, flattened, ring

OFF = 0.06  # mm in front of the solid, so the two never fight for the same pixels
THIN = 0.3  # mm: a line thinner than this is an outline, and every view draws those itself
BLOCKS = {"button": 2.4, "chip": 1.1}  # what stands out of a board without being part of its solid, in mm
RIBBON, EDGE = 3.3, 0.9  # mm of a screen's glass that never light up, as `part_face` draws them
NODE = "paint"  # stands in the name of each such node, after its color


@dataclasses.dataclass
class Paint:
    """What `true_shape()` leaves on the solid it returns. `owner` and `location` are the solid it describes, as `color.Coloring` keeps them."""

    recipe: str
    left: tuple  # the numbers of pieces that are on the other side
    screen: list  # [(color, [loop of points])] in mm from the middle of what lights up, y up
    owner: object = None
    location: object = None

    def __deepcopy__(self, memo):
        return self


def lit(recipe):
    """(left, top, width, height) of what lights up on a part's screen, in mm on its face, or None without one."""
    for it in recipe["pieces"]:
        if it["piece"] == "screen":
            (x, y), (w, h), side = it["at"], it["size"], it.get("ribbon")
            a, b, c, d = (RIBBON if side == where else EDGE for where in ("left", "top", "right", "bottom"))
            return x + a, y + b, w - a - c, h - b - d
    return None


def on_screen(shapes):
    """The flat shapes for a screen as plain numbers."""
    from .color import checked

    wrong = 'screen is a list of flat shapes with their colors, like [(Pos(-6, 2) * Circle(3), "#ffffff"), (Text("21°", 9), "#8fd0ff")]'
    if not isinstance(shapes, (list, tuple)) or not all(isinstance(one, (list, tuple)) and len(one) == 2 for one in shapes):
        raise ValueError(wrong)
    out = []
    for shape, color in shapes:
        if not hasattr(shape, "faces") or not hasattr(shape, "bounding_box") or not shape.faces() or shape.bounding_box().size.Z > 1e-3:
            raise ValueError(f"{wrong}. Each is flat, like Circle or Text, and not extruded")
        # Two that touch inside one sketch are one area, and a hole in one stays a hole.
        points, faces = shape.tessellate(0.03, 0.2)
        flat = [[[round(points[i].X, 3), round(points[i].Y, 3)] for i in face] for face in faces]
        out.append((checked(color), [loop for loop in flat if abs(_area(loop)) > 1e-6]))
    return out


def _area(loop):
    return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(loop, loop[1:] + loop[:1])) / 2


def put(solid, recipe, left=(), screen=()):
    solid._nurb_paint = Paint(json.dumps(recipe, sort_keys=True), tuple(left), list(screen), solid.wrapped, solid.location)
    return solid


def of(solid):
    """The paint a solid carries, wherever it was moved since, or None once anything has changed its shape."""
    found, wrapped = getattr(solid, "_nurb_paint", None), getattr(solid, "wrapped", None)
    return found if found is not None and wrapped is not None and wrapped.IsPartner(found.owner) else None


def carry(before, after):
    """Puts the paint of a solid on what `add_color` made of it: a region in front of the board covers it."""
    if (found := of(before)) is not None:
        moved = before.location * found.location.inverse()
        after._nurb_paint = dataclasses.replace(found, owner=after.wrapped, location=moved.inverse() * after.location)


def meshes(solid):
    """[(color, mesh, whether it is what the screen shows)] where the solid now stands."""
    import trimesh

    if (found := of(solid)) is None:
        return []
    at = np.array(_matrix(solid.location * found.location.inverse()))
    out = []
    for color, points, normals, faces, shows in _drawn(found.recipe, found.left, json.dumps(found.screen)):
        mesh = trimesh.Trimesh(points @ at[:3, :3].T + at[:3, 3], faces, vertex_colors=np.full((len(points), 4), 255, dtype=np.uint8), process=False)
        mesh.vertex_normals = np.round(normals @ at[:3, :3].T, 6) + 0.0
        out.append((color, mesh, shows))
    return out


def _matrix(location):
    at = location.wrapped.Transformation()
    return [[at.Value(r, c) for c in (1, 2, 3, 4)] for r in (1, 2, 3)] + [[0, 0, 0, 1]]


# ---------------------------------------------------------------- the drawing as areas


class _Areas(Canvas):
    """A canvas that keeps what is drawn as areas of one color, none over another, where the other makes a page."""

    def __init__(self):
        super().__init__(1, 1)
        self.areas, self.turns, self.clips = [], [np.eye(3)], []

    def moved(self, a, b, c, d, e, f):
        return _Pushed(super().moved(a, b, c, d, e, f), self.turns, self.turns[-1] @ np.array([[a, c, e], [b, d, f], [0, 0, 1]]))

    def inside(self, path):
        return _Pushed(super().inside(path), self.clips, self._shape(path))

    def _shape(self, path, holes=False):
        import manifold3d

        loops, at = [], self.turns[-1]
        for step in path:
            if step[0] == "m":
                loops.append([])
            loops[-1].append(step)
        big = max((max(abs(v) for v in np.ptp(np.array(flattened(loop, 1)), axis=0)) for loop in loops), default=0) * math.sqrt(abs(np.linalg.det(at)))
        steps = int(np.clip(math.ceil(1.6 * math.sqrt(big)), 2, 8))
        loops = [np.array(flattened(loop, steps)) @ at[:2, :2].T + at[:2, 2] for loop in loops]
        return manifold3d.CrossSection([loop for loop in loops if len(loop) > 2], manifold3d.FillRule.EvenOdd if holes else manifold3d.FillRule.NonZero)

    def _lay(self, shape, color):
        for clip in self.clips:
            shape = shape ^ clip
        if shape.is_empty():
            return
        self.areas = [(was, left) for was, area in self.areas if not (left := area - shape).is_empty()] + [(color, shape)]

    def fill(self, path, color, alpha=1.0, holes=False):
        if alpha == 1:  # anything less is light and shade on a flat picture, and a shape has its own
            self._lay(self._shape(path, holes), color)

    def line(self, path, color, width, alpha=1.0, flat=False, dash=None):
        import manifold3d

        if width < THIN:
            return
        points, r = flattened(path, 4), width / 2
        strokes = []
        for (a, b), (c, d) in zip(points, points[1:]):
            if (long := math.hypot(c - a, d - b)) > 1e-6:
                u, v = (c - a) / long * r, (d - b) / long * r
                strokes.append(self._shape([("m", (a + v, b - u)), ("l", (c + v, d - u)), ("l", (c - v, d + u)), ("l", (a - v, b + u))]))
        strokes += [self._shape(ring(x, y, r)) for x, y in (points[1:-1] if flat else points)]
        if strokes:
            self._lay(manifold3d.CrossSection.batch_boolean(strokes, manifold3d.OpType.Add), color)


class _Pushed:
    def __init__(self, inner, stack, value):
        self.inner, self.stack, self.value = inner, stack, value

    def __enter__(self):
        self.stack.append(self.value)
        return self.inner.__enter__()

    def __exit__(self, *why):
        self.stack.pop()
        return self.inner.__exit__(*why)


@functools.lru_cache(64)
def _drawn(recipe, left, screen):
    """[(color, points, normals, faces, whether the screen shows it)] on `true_shape()` as it lies: its back at 0, round its middle, y up."""
    import manifold3d

    from .known_parts import standing

    recipe, screen = json.loads(recipe), json.loads(screen)
    # The ribbon of a screen helps to tell its sides apart on a flat picture. On the shape its glass is dark from edge to edge.
    plain = {**recipe, "pieces": [{k: v for k, v in it.items() if k != "ribbon"} for it in recipe["pieces"]]}
    face = part_face._drawn(json.dumps(plain, sort_keys=True))
    w, h, thick = face.w, face.h, face.thick
    solids = {id(it): (rect, high) for it, rect, high in standing(recipe, w, h)}
    out = {}

    def add(color, triangles, shows=False):
        out.setdefault((color, shows), []).append(triangles)

    def lay(shape, color, z, shows=False):
        loops = shape.simplify(0.015).to_polygons()
        if not loops:
            return
        flat = np.concatenate(loops)
        at = np.column_stack([flat[:, 0] - w / 2, h / 2 - flat[:, 1], np.full(len(flat), z + OFF)])
        triangles = at[np.asarray(manifold3d.triangulate(loops))]
        cross = np.cross(triangles[:, 1] - triangles[:, 0], triangles[:, 2] - triangles[:, 0])[:, 2]
        triangles[cross < 0] = triangles[cross < 0][:, ::-1]
        add(color, triangles, shows)

    def cut(paint, rect=None):
        c = _Areas()
        for one in paint:
            one(c)
        within = c._shape(box(rect[0], rect[2], rect[1] - rect[0], rect[3] - rect[2])) if rect else None
        return [(color, area ^ within if within else area) for color, area in c.areas]

    body, *stand = face.items
    c = _Areas()
    # What is only an area of color on the board has a solid too, a hair high, and what is printed there lies on that.
    low = [(rect, high) for rect, high in solids.values() if high < 0.5]
    holes = [c._shape(ring(x, y, it["across"] / 2)) for it in recipe["pieces"] if it["piece"] == "hole" for x, y in it["at"]]
    on_top = [item for item in stand if item.piece not in left and item.kind != "under"]
    raised = [item for item in on_top if id(it := recipe["pieces"][item.piece - 1]) in solids or it["piece"] in BLOCKS]
    for color, area in cut([body.paint, *(item.paint for item in on_top if item not in raised)], (0, w, 0, h)):
        for hole in holes:
            area = area - hole
        for (x0, x1, y0, y1), high in low:
            spot = c._shape(box(x0, y0, x1 - x0, y1 - y0))
            lay(area ^ spot, color, thick + high)
            area = area - spot
        if color != face.color:  # that is the solid's own
            lay(area, color, thick)
    for item in raised:
        it = recipe["pieces"][item.piece - 1]
        if id(it) in solids:
            rect, high = solids[id(it)]
        else:
            rect, high = None, BLOCKS[it["piece"]]
            edge = np.array([(x - w / 2, h / 2 - y) for x, y in item.points])
            a, b = edge, np.roll(edge, -1, axis=0)
            if _area(edge.tolist()) < 0:
                a, b = b, a
            up = lambda flat, z: np.column_stack([flat, np.full(len(flat), z)])  # noqa: E731
            foot, top = thick, thick + high + OFF
            add(item.side, np.concatenate([np.stack([up(a, foot), up(b, foot), up(b, top)], axis=1), np.stack([up(a, foot), up(b, top), up(a, top)], axis=1)]))
        for color, area in cut([item.paint], rect):
            lay(area, color, thick + high)
        if it["piece"] == "screen" and screen:
            (x, y, across, down), c = lit(recipe), _Areas()
            glass = c._shape(box(x, y, across, down))
            screen, shown = [], screen  # a part has one
            for color, loops in shown:
                loops = [[(x + across / 2 + u, y + down / 2 - v) for u, v in loop] for loop in loops]
                loops = [loop if _area(loop) > 0 else loop[::-1] for loop in loops]
                c._lay(manifold3d.CrossSection(loops, manifold3d.FillRule.Positive) ^ glass, color)
            for color, area in c.areas:
                lay(area, color, thick + high + OFF, True)
    return [(color, *_shared(np.round(np.concatenate(found), 3)), shows) for (color, shows), found in out.items()]


def _shared(triangles):
    """(points, their normals, faces), with each corner once for all the triangles that lie flat round it."""
    normals = np.cross(triangles[:, 1] - triangles[:, 0], triangles[:, 2] - triangles[:, 0])
    long = np.linalg.norm(normals, axis=1)
    triangles, normals = triangles[long > 1e-6], np.round(normals[long > 1e-6] / long[long > 1e-6, None], 4)
    rows, faces = np.unique(np.hstack([triangles.reshape(-1, 3), np.repeat(normals, 3, axis=0)]) + 0.0, axis=0, return_inverse=True)
    return rows[:, :3], rows[:, 3:], faces.reshape(-1, 3)
