"""Flat-shaded pictures of a part: a GLB in, PNG bytes or a pixel array out.

This is the renderer behind every picture nurb hands out: the still that rides
along with a build result, the four operator views behind `look`, the images an
MCP resource serves, and the `look` tool. It is a part illustration rather than a
lit render: every face takes one of five palette tones by the direction it
faces, every sharp crease and silhouette gets the edge stroke, and a raised-tone
shadow ellipse on the floor plane sets the part down instead of leaving it
floating. The named views (`VIEWS`) are the operator's eyes: after a build
passes, look at the part from the opposed corner, from above and from
underneath, because a slot cut through the face that presses on the desk passes
every check and holds nothing.

No GPU, no window, and no imaging library: triangles are projected with numpy, and
whatever goes over each triangle or pixel is in the compiled part (`_native`): a
z-buffer, the tones, the strokes depth-tested against it, and the downsampling by 2
for anti-aliasing. The PNG is built here out of zlib and struct. Nothing in this module imports
`nurb`, because importing the package pulls in OCCT and costs four seconds that
a thumbnail should not pay.
"""

import concurrent.futures
import functools
import io
import math
import os
import struct
import zlib

import numpy as np

from . import _native, facing, in_use, tints

VIEW = np.array([0.7, -0.75, 0.6])
VIEWS = {
    "iso": VIEW,
    "back": np.array([-0.7, 0.75, 0.6]),
    "top": np.array([0.0, 0.0, 1.0]),
    "under": np.array([0.7, -0.75, -0.6]),
    "front": np.array([0.0, -1.0, 0.12]),
}
CAPTIONS = {
    "iso": "From the front-left corner, above.",
    "back": "From the back-right corner, above: the faces the first view hides.",
    "top": "Straight down: the plan, with the part's back at the top of the picture.",
    "under": "From underneath: the face that sits on the bed, and whatever mates there.",
    "front": "From the front, as somebody sees it who stands before it.",
}
# The four an agent gets after a build: of one part, and of something put together, which has a face and whose underside says little.
PART, TOGETHER = ("iso", "back", "top", "under"), ("iso", "front", "back", "top")
LOOK_NOTE = "Read the pictures against how the part sits in use: find the face that touches the desk or the wall, then the faces that hold the payload. A corner or sliver that is none of those is debris left by a union or a chamfer that ran off its face. What you see is a hypothesis; confirm a fault by coordinate with the inspect report before editing."
FRONT_NOTE = (
    "Look at FRONT the way the person will: would you put that on your desk? A screw, a bracket, a clamp or a bar on its face, a cable out of its top, or a holder that looks like a repair is wrong, however well it holds. "
    "Change that before you say that it's done: read_guide(topic=\"holding\") has holders that don't show."
)


def views_of(stats):
    return TOGETHER if (stats or {}).get("assembles") else PART

EDGE_ANGLE_DEG = 25.0
WIDTH, HEIGHT = 640, 400
TILE = (640, 400)
SUPERSAMPLE = 2
PAD = 0.14
POOL_PAD = 0.02  # of the picture stays free around the shadow

TOP = (0xFF, 0x70, 0x50)
CHAMFER = (0xFA, 0x64, 0x44)
FRONT = (0xF0, 0x42, 0x1F)
SIDE = (0xC4, 0x2D, 0x12)
UNDER = (0x9E, 0x24, 0x10)
EDGE = (0xA3, 0x24, 0x09)
# Everything in a color of its own has edges in a darker shade of it, and what is nearly black in a lighter one, this far towards white.
EDGE_SHADE = 0.5
EDGE_LIFT = 0.27
TEXT_EDGE = (0x8B, 0x95, 0xA6)
# How crowded with lines a spot is gets counted in cells of so many supersampled pixels, and how far from the page a faded one has to be.
CROWD_CELL, CROWD_BORDER = 4, 3
# Text in its own color, the second filament: the same five tones, light, so letters
# read against the part the way white on orange prints.
TEXT_TONES = ((0xE4, 0xE6, 0xEA), (0xC9, 0xCC, 0xD3), (0xFA, 0xFA, 0xFB), (0xEE, 0xEF, 0xF2), (0xA9, 0xAE, 0xB8))
# A body in a color the part chose (a `color-<rrggbb>` node): that color, shaded by the
# same five faces in the same order as the lut, front, side, top, chamfer, under.
SHADES = (0.88, 0.74, 1.0, 0.94, 0.62)
# What `paint` holds for a face in the part's own tones and for one in the text's.
OWN, TEXT = -1, -2
SHADOW = (0xEE, 0xF2, 0xF8)
# The same pool of shade for a picture that sits on the dark theme's ground, which a
# light ellipse would light up instead of setting the part down on.
SHADOW_DARK = (0x0E, 0x12, 0x18)
# The page behind the pictures of Assemble, by whether it is dark, and the outline of what has nearly its color.
PAGE = {False: (0xFF, 0xFF, 0xFF), True: (0x17, 0x1C, 0x22)}
OUTLINE = {False: (0x6B, 0x75, 0x82), True: (0x93, 0x9E, 0xAD)}
GHOST = (0x8B, 0x95, 0xA6)
GHOST_EDGE = (0x4B, 0x55, 0x66)
GHOST_EDGE_DARK = (0xA9, 0xB4, 0xC6)  # on a dark page, where the darker stroke disappears
GHOST_ALPHA = 0.42
GHOST_BEHIND = 0.16
LABEL = (0x4B, 0x55, 0x66)
PAPER = (0xFF, 0xFF, 0xFF)


class Unrenderable(ValueError):
    """The GLB carries nothing a picture can show."""


def looks(glb_bytes, names, width=WIDTH, height=HEIGHT, cut=None):
    """PNG bytes per named view, in the order asked."""
    _check_names(names)
    mesh, ghost = _split(glb_bytes)
    out = {}
    for name in names:
        view = VIEWS[name]
        out[name] = encode_png(_frame(*_sliced(mesh, cut, view), ghost, width, height, view))
    return out


def render(glb_bytes, width=WIDTH, height=HEIGHT, view=None, cut=None, shadow=SHADOW):
    """PNG bytes for one view, with the `context` scenery left out, unless the design says what it is made of: then
    the picture is of the whole scene."""
    return encode_png(frame(glb_bytes, view, width, height, ghost=False, cut=cut, shadow=shadow, scene=cut is None))


def frame(glb_bytes, view=None, width=WIDTH, height=HEIGHT, ghost=True, cut=None, shadow=SHADOW, ghost_edge=GHOST_EDGE, scene=False, page=None, sharp=1, drawn_only=False, window=None):
    """The picture as an (h, w, 4) uint8 array, which is what both PNG paths render. `page` is the color it lies on, for
    outlines that are seen there: see `_seen_on`. `sharp` is how many times more pixels it has than its lines are meant for:
    a picture shown at the same size with twice the pixels has lines of twice as many. With `drawn_only` it ends where what is
    drawn ends, and nothing beyond that is worked out, or outside of `window`, (left, top, right, bottom), which begins on even numbers."""
    used = in_use.told(glb_bytes) if cut is None and (isinstance(glb_bytes, Shot) or scene and view == "iso") else None
    mesh, scenery = _split(glb_bytes, scene)
    direction = _direction(view)
    if used:
        shadow = None if used["placed"] else shadow  # it hangs on a wall, or a desk is drawn under it
        direction = np.array(used["from"], dtype=float)
    elif (around := mesh.around) is not None and (view is None or isinstance(view, str) and view == "iso") and not around.all():
        direction, _ = facing.seen(mesh.triangles[~around], mesh.triangles[around], direction)
    mesh, cap = _sliced(mesh, cut, direction)
    scenery, bounds = scenery if ghost else None, used and _corners(used)
    window = _window(mesh, scenery, direction, width, height, bounds, used, sharp) if drawn_only else window
    out = _frame(mesh, cap, scenery, width, height, direction, shadow, bounds=bounds, ghost_edge=ghost_edge, page=page, sharp=sharp, window=window)
    out = _cut_off(out, used, width, height, window) if used and used["cut"] else out
    if not drawn_only:
        return out
    if used:  # it ends where `in_use` says, also where something is cut off and fades
        (x0, y0, x1, y1), (wide, tall) = window, framed_in(used, width, height)
        left, top = max(0, int(width / 2 - wide)) - x0, max(0, int(height / 2 - tall)) - y0
        return out[top : min(math.ceil(height / 2 + tall) + 1, height) - y0, left : min(math.ceil(width / 2 + wide) + 1, width) - x0]
    rows, columns = (np.flatnonzero(out[..., 3].any(axis=axis)) for axis in (1, 0))
    return out[rows[0] : rows[-1] + 1, columns[0] : columns[-1] + 1]


def _window(mesh, ghost, view, width, height, bounds, used, sharp):
    """(left, top, right, bottom) of the part of the picture that holds all that is drawn, with its lines. It begins on a cell
    that `_draw_lines` counts in, so these pixels are those of the whole picture."""
    if used:
        wide, tall = framed_in(used, width, height)
        ends = np.array([(width / 2 - wide, height / 2 - tall), (width / 2 + wide, height / 2 + tall)])
    else:
        points = _all_points(mesh, ghost)
        at = _camera(points, view, width, height)[0](points)[0]
        ends = facing.ends_of(at)
    step, line = round(CROWD_CELL * sharp), 2 * sharp + 1
    (x0, y0), (x1, y1) = np.floor((ends[0] - line) / step).astype(int) * step, np.ceil((ends[1] + line) / step).astype(int) * step
    return max(int(x0), 0), max(int(y0), 0), min(int(x1), width), min(int(y1), height)


def _corners(used):
    """The four corners of the picture that `in_use` worked out, as points of the world."""
    view = np.array(used["from"], dtype=float) / np.linalg.norm(used["from"])
    right = np.cross((0.0, 0.0, 1.0), view)
    right /= np.linalg.norm(right)
    x0, y0, x1, y1 = used["window"]
    return np.array([x * right + y * np.cross(view, right) for x in (x0, x1) for y in (y0, y1)])


CUT_FADE = 0.13  # of the picture's side: over this much something that is cut off fades out


def framed_in(used, width, height):
    """Half of the picture that `in_use` worked out, across and up, in the pixels of a frame it is in the middle of."""
    x0, y0, x1, y1 = used["window"]
    scale = min(width * (1 - 2 * PAD) / (x1 - x0), height * (1 - 2 * PAD) / (y1 - y0))
    return (x1 - x0) * scale / 2, (y1 - y0) * scale / 2


def _cut_off(image, used, width, height, window=None):
    """What reaches past the picture fades out before its edge, on the sides where something does."""
    x0, y0, x1, y1 = window or (0, 0, width, height)
    wide, tall = framed_in(used, width, height)
    x, y = np.arange(x0, x1) + 0.5 - width / 2, height / 2 - np.arange(y0, y1) - 0.5
    keep = np.ones((y1 - y0, x1 - x0))
    for side in used["cut"]:
        inside = (x + wide, y + tall, wide - x, tall - y)[side]
        share = np.clip(inside / (CUT_FADE * 2 * (wide, tall)[side % 2]), 0, 1)
        keep = keep * (share[None, :] if side % 2 == 0 else share[:, None])
    image[..., 3] = (image[..., 3] * keep).round().astype(np.uint8)
    return image


def along(shot, view, width, height, points):
    """Where these points of the world lie on the picture that `frame` makes of the shot at this size."""
    mesh, ghost = _split(shot)
    framed = _all_points(mesh, ghost)
    view = _direction(view) / np.linalg.norm(_direction(view))
    pool = _pool(mesh.points, facing.ends_of(framed).mean(axis=0), view)
    return _camera(framed, view, width, height, pool)[0](points)[0]


def eye(shot, view, width, height):
    """How the picture that `frame` or `pointed_out` makes of this at that size is looked at, for a page that goes on from it in 3D
    without a jump: {"toward": where the eye is, "middle": the point in the picture's middle, "tall": how many mm its height shows}."""
    if used := in_use.told(shot):
        x0, y0, x1, y1 = used["window"]
        corners = _corners(used)
        scale = min(width * (1 - 2 * PAD) / (x1 - x0), height * (1 - 2 * PAD) / (y1 - y0))
        return {"toward": (np.array(used["from"]) / np.linalg.norm(used["from"])).round(4).tolist(), "middle": corners.mean(axis=0).round(3).tolist(), "tall": round(height / scale, 3)}
    if isinstance(shot, tuple):
        ends = np.vstack([mesh.vertices for one in shot for _, mesh in one.meshes])
        view, pool = _direction(view), None
    elif isinstance(shot, Shot):
        # Only how far it reaches counts, and welding it for that took a design of forty pieces a quarter of a second for each picture.
        ends = np.concatenate([np.asarray(mesh.vertices, dtype=np.float32) for _, mesh in shot.meshes if len(mesh.faces) and "picture" not in mesh.metadata]).astype(np.float64)
        view = _direction(view)
        pool = _pool(ends, facing.ends_of(ends).mean(axis=0), view / np.linalg.norm(view))
    else:
        mesh, ghost = _split(shot)
        whole = mesh.points
        if (around := mesh.around) is not None and view is None and not around.all():
            view, _ = facing.seen(mesh.triangles[~around], mesh.triangles[around], VIEW)
        view = _direction(view)
        ends = _all_points(mesh, ghost)
        pool = _pool(whole, facing.ends_of(ends).mean(axis=0), view / np.linalg.norm(view))
    view = view / np.linalg.norm(view)
    project, scale = _camera(ends, view, width, height, pool)
    right = np.cross((0.0, 0.0, 1.0), view)
    right = np.cross((0.0, 1.0, 0.0), view) if np.linalg.norm(right) < 1e-6 else right
    right = right / np.linalg.norm(right)
    at = facing.ends_of(ends).mean(axis=0)
    (x, y), = project([at])[0]
    middle = at + right * (width / 2 - x) / scale + np.cross(view, right) * (y - height / 2) / scale
    return {"toward": view.round(4).tolist(), "middle": middle.round(3).tolist(), "tall": round(height / scale, 3)}


# How far towards white a picture goes behind what it points out.
FADE = 0.55


def pointed_out(glb_bytes, over_bytes, view, width, height, dark=False, clear=False, sharp=1):
    """One picture of two GLBs through one camera, as `frame` returns it: the first faded,
    the second in full color in front of it. A screw drawn against the part it goes in is
    a speck the same darkness as the part's own edges. `clear` is one for any page: nothing lies under it, and what is
    faded lets the page through."""
    under, over = _split(glb_bytes)[0], _split(over_bytes)[0]
    direction = _direction(view)
    bounds = np.vstack([under.points, over.points])
    faded = _frame(under, None, None, width, height, direction, None if clear else SHADOW_DARK if dark else SHADOW, bounds=bounds, page=PAGE[dark], sharp=sharp)
    ground = SHADOW_DARK if dark else PAPER
    if clear:
        faded[..., 3] = (faded[..., 3] * (1 - FADE)).astype(np.uint8)
    else:
        faded[..., :3] = (faded[..., :3] + (np.array(ground, dtype=float) - faded[..., :3]) * FADE).astype(np.uint8)
    return _over(_frame(over, None, None, width, height, direction, shadow=None, bounds=bounds, page=PAGE[dark], sharp=sharp), faded)


def composite(glb_bytes, tile=TILE, cut=None, views=PART):
    """Four views tiled 2x2 on white, each under its name, as one RGB PNG.

    One picture rather than four, because a tool result carrying four images
    costs four times the tokens to say the same thing, and the operator reads
    them together anyway.
    """
    tw, th = tile
    strip = 18
    mesh, ghost = _split(glb_bytes)
    cell_h = th + strip
    canvas = np.full((cell_h * 2 + 1, tw * 2 + 1, 3), PAPER, dtype=np.uint8)
    canvas[cell_h, :] = SHADOW
    canvas[:, tw] = SHADOW
    _ready_for_threads(mesh, ghost)

    def draw(view):
        return _flatten(_frame(*_sliced(mesh, cut, view), ghost, tw, th, view))

    # Side by side, as `turntable` does it: every build of an agent waits for this picture.
    pictures = _side_by_side(draw, [VIEWS[name] for name in views])
    for i, (name, picture) in enumerate(zip(views, pictures)):
        y = (i // 2) * (cell_h + 1)
        x = (i % 2) * (tw + 1)
        _text(canvas[y : y + strip, x : x + tw], name.upper(), 4, 2)
        canvas[y + strip : y + strip + th, x : x + tw] = picture
    return encode_png(canvas)


def _ready_for_threads(mesh, ghost):
    """What every view asks of these meshes, worked out once here rather than raced for by each."""
    for one in (mesh, ghost, *(clear for clear, _ in mesh.glass)):
        if one is not None:
            one.skin


def turntable(glb_bytes, frames=36, width=480, height=360, ground=PAPER):
    """The part turning once about its print axis, as (h, w, 3) RGB frames on `ground`.

    The camera walks round the part at the iso view's height, starting at the iso view,
    rather than the part turning under it, so every face keeps its tone and the shadow
    stays put under it. The framing is the part's bounding cylinder rather than each
    frame's own box, which would breathe in and out as a long part turned.
    """
    mesh, _ = _split(glb_bytes)
    verts = mesh.points
    lo, hi = facing.ends_of(verts)
    middle = (lo[:2] + hi[:2]) / 2
    radius = max(float(np.linalg.norm(verts[:, :2] - middle, axis=1).max()), 1e-9)
    t = np.linspace(0.0, 2 * np.pi, 64, endpoint=False)
    ring = np.stack([middle[0] + radius * np.cos(t), middle[1] + radius * np.sin(t)], axis=1)
    bounds = np.vstack([np.column_stack([ring, np.full(64, z)]) for z in (lo[2], hi[2])])
    start = np.arctan2(VIEW[1], VIEW[0])
    across, rise = np.linalg.norm(VIEW[:2]), VIEW[2]
    _ready_for_threads(mesh, None)

    def draw(i):
        a = start + 2 * np.pi * i / frames
        view = np.array([across * np.cos(a), across * np.sin(a), rise])
        return _flatten(_frame(mesh, None, None, width, height, view, bounds=bounds), ground)

    # Threads, because nearly all of a frame is numpy on whole images, which lets go of
    # the GIL: a turn draws in a fraction of the time one frame after another takes.
    return _side_by_side(draw, range(frames))


def _check_names(names):
    unknown = [name for name in names if name not in VIEWS]
    if unknown:
        raise ValueError(f"unknown view {unknown[0]!r}; choose from {', '.join(VIEWS)}")


def _direction(view):
    if view is None:
        return VIEW
    if isinstance(view, str):
        _check_names([view])
        return VIEWS[view]
    return np.asarray(view, dtype=np.float64)


def _sliced(mesh, cut, view):
    """(the part cut by a plane, the cap's outward normal), keeping the half the camera looks into."""
    if cut is None:
        return mesh, None
    axis, position = cut
    i = "xyz".index(str(axis).lower())
    lo, hi = mesh.bounds[:, i]
    origin = mesh.bounds.mean(axis=0)
    if position is not None:
        origin[i] = float(position)
    # A plane past the part would silently draw it uncut; say where the part is instead.
    if not lo < origin[i] < hi:
        raise Unrenderable(
            f"the cut at {axis}={origin[i]:.4g} misses the part, which spans {axis} {lo:.4g} to {hi:.4g}"
        )
    normal = np.zeros(3)
    normal[i] = -1.0 if view[i] >= 0 else 1.0
    cut_mesh = _slice_half(mesh, origin, normal)
    if not len(cut_mesh.corners):
        raise Unrenderable(f"the cut at {axis}={origin[i]:.4g} leaves nothing to draw")
    return cut_mesh, -normal


def _slice_half(mesh, origin, normal):
    """The open half on the normal's side; `_frame` closes it by painting the back faces the cap's tone.

    trimesh's own capping wants shapely, which nurb does not depend on, so the
    cut is clipped face by face and never capped here.
    """
    import trimesh

    verts, faces = trimesh.intersections.slice_faces_plane(
        mesh.vertices, mesh.faces.astype(np.int64), normal, origin
    )[:2]
    return Solid(verts, faces)


def _pool(verts, center, view):
    """Points around the shadow, an ellipse drawn ON the floor (the part's lowest z) around its footprint, so it lies at the
    floor's angle under the part instead of hanging flat below its lowest pixel. It is a touch wider than the footprint and
    slides towards the eye, so it shows past the near edges the way a pool of shade does under a lit part. What is round or has
    three corners doesn't fill its box, and gets a smaller one. None for a camera
    under the floor or straight above it: there is no near edge for it to show past."""
    if not (view[2] > 1e-6 and np.linalg.norm(view[:2]) > 1e-6):
        return None
    lo, hi = facing.ends_of(verts)
    ex, ey = (hi - lo)[:2] / 2
    grow = 0.12 * max(ex, ey, 1e-9)
    towards_eye = view[:2] / np.linalg.norm(view[:2]) * 0.16 * max(ex, ey)
    # How far out its corners are: 1 for a box, and 0.71 for a cylinder.
    fills = np.sqrt((((verts[:, :2] - (lo + hi)[:2] / 2) / np.maximum((ex, ey), 1e-9)) ** 2).sum(axis=1).max() / 2)
    t = np.linspace(0.0, 2 * np.pi, 96, endpoint=False)
    return np.stack([
        center[0] + towards_eye[0] + (ex * 1.2 + grow) * fills * np.cos(t),
        center[1] + towards_eye[1] + (ey * 1.2 + grow) * fills * np.sin(t),
        np.full_like(t, lo[2]),
    ], axis=1)


class _Camera:
    """World points to pixels and depth towards the eye. `rows` says the same to `_native.Scene`."""

    def __init__(self, middle, across, down, towards, x, y):
        self.rows = np.array([middle, across, down, towards, (x, y, 0)], dtype=np.float64)

    def __call__(self, points):
        r = np.asarray(points, dtype=np.float64) - self.rows[0]
        return r @ self.rows[1:3].T + self.rows[4, :2], r @ self.rows[3]

    def from_corner(self, x, y):
        """The same for a picture that begins at this pixel."""
        middle, across, down, towards, at = self.rows
        return _Camera(middle, across, down, towards, at[0] - x, at[1] - y)


def _camera(verts, view, width, height, pool=None):
    """(project, scale): world points to pixels and depth towards the eye. The part gets its margin all round, and its shadow,
    `pool`, only has to be whole: the picture moves for it first, and the part gets smaller only when that isn't enough."""
    view = view / np.linalg.norm(view)
    right = np.cross((0.0, 0.0, 1.0), view)
    if np.linalg.norm(right) < 1e-6:
        right = np.cross((0.0, 1.0, 0.0), view)
    right /= np.linalg.norm(right)
    up = np.cross(view, right)
    framed = np.asarray(verts, dtype=np.float64)
    center = facing.ends_of(framed).mean(axis=0)
    fx, fy = (framed - center) @ right, (framed - center) @ up
    span_x = max(fx.max() - fx.min(), 1e-9)
    span_y = max(fy.max() - fy.min(), 1e-9)
    scale = min(width * (1 - 2 * PAD) / span_x, height * (1 - 2 * PAD) / span_y)
    mid_x, mid_y = (fx.min() + fx.max()) / 2, (fy.min() + fy.max()) / 2
    if pool is not None:
        px, py = (pool - center) @ right, (pool - center) @ up
        room_x, room_y = width * (1 - 2 * POOL_PAD), height * (1 - 2 * POOL_PAD)
        scale = min(scale, room_x / np.ptp(np.append(px, (fx.min(), fx.max()))), room_y / np.ptp(np.append(py, (fy.min(), fy.max()))))
        mid_x = min(max(mid_x, px.max() - room_x / 2 / scale), px.min() + room_x / 2 / scale)
        mid_y = min(max(mid_y, py.max() - room_y / 2 / scale), py.min() + room_y / 2 / scale)

    return _Camera(center, right * scale, up * -scale, view, width / 2 - mid_x * scale, height / 2 + mid_y * scale), scale


def _rasterize(pts, depth, faces, visible, w, h):
    """Per pixel: how near to the eye (-inf where nothing paints) and the face index (-1). A pixel belongs to the nearest face
    over its middle, and to the first of them where two are equally near.

    Sorting whole triangles back to front instead paints a far wall's long sliver over a near top face whenever their
    centroids disagree with their pixels, and a pocket floor is exactly that."""
    near, first = np.empty((h, w)), np.empty((h, w), dtype=np.int32)
    _native.fill(np.asarray(pts, dtype=np.float64), np.asarray(depth, dtype=np.float64), np.asarray(faces, dtype=np.int64), _flags(visible), near, first)
    return near, first


def _front(seen, w, h):
    """`_rasterize` for what `Solid.seen` gives."""
    near, first = np.empty((h, w)), np.empty((h, w), dtype=np.int32)
    seen.fill(near, first)
    return near, first


def _flags(some):
    return np.ascontiguousarray(some, dtype=bool).view(np.uint8)


class Solid:
    """Triangles to draw: `points`, and three of them for each triangle in `corners`.

    `body` says which row of `paint` each wears, and without one all wear the only row, or the part's own tones. The creases
    of a `sculpted` one are its texture. What is drawn with it are its `glass`, [(Solid, color)], and its `sheets`, and
    `around` marks the triangles that are only shown."""

    def __init__(self, points, corners, paint=None, body=None, sculpted=None, share=None, edged=True):
        self.points, self.corners = np.ascontiguousarray(points, dtype=np.float64), np.ascontiguousarray(corners, dtype=np.int64)
        self.paint, self.body, self.sculpted, self.share, self.edged = paint, body, sculpted, share, edged
        self.glass, self.sheets, self.around = [], [], None

    @functools.cached_property
    def skin(self):
        """The exporter splits corners at face boundaries (crisp normals in the viewer). Creases and silhouettes are only
        findable once they are welded."""
        return _native.Skin(self.points, self.corners)

    @functools.cached_property
    def vertices(self):
        return np.frombuffer(self.skin.points).reshape(-1, 3)

    @functools.cached_property
    def faces(self):
        return np.frombuffer(self.skin.faces, dtype=np.uint32).reshape(-1, 3)

    @functools.cached_property
    def face_normals(self):
        return np.frombuffer(self.skin.normals).reshape(-1, 3)

    @property
    def triangles(self):
        return self.points[self.corners]

    @property
    def bounds(self):
        return facing.ends_of(self.points)

    def seen(self, camera, away=False):
        """It from one side, for filling, painting and stroking: see `_native.Scene` and `_camera`."""
        return _native.Scene([self._shape()], np.zeros(1, dtype=np.int32), np.zeros((1, 3)), np.zeros(1, dtype=np.int32), camera, away)

    def _shape(self):
        return self.skin, None if self.body is None else np.ascontiguousarray(self.body, dtype=np.int32), None if self.sculpted is None else _flags(self.sculpted)


class Repeated(Solid):
    """A few shapes, each at many places: [Solid], and [(which of them, how far from there, the row of `paint` its first body wears)].
    Their corners are joined once for each shape and never with those of the next one, so where two things touch there is a line."""

    def __init__(self, shapes, places, paint):
        self.shapes, self.places, self.paint = shapes, places, paint
        self.glass, self.sheets, self.around = [], [], None

    def seen(self, camera, away=False):
        which, shifts, bodies = zip(*self.places, strict=True)
        _side_by_side(lambda shape: shape.skin, self.shapes)
        return _native.Scene(
            [shape._shape() for shape in self.shapes], np.array(which, dtype=np.int32), np.array(shifts, dtype=np.float64).reshape(-1, 3), np.array(bodies, dtype=np.int32), camera, away
        )


    @property
    def many(self):
        """How many triangles are at each place."""
        return [len(self.shapes[which].corners) for which, _, _ in self.places]


def one(meshes, sculpted=None):
    """Several (points, faces) as one Solid, each a body of its own. `sculpted` says which are."""
    each = lambda values, kind: np.repeat(np.array(values, dtype=kind), [len(faces) for _, faces in meshes])  # noqa: E731
    return Solid(*_joined(meshes), body=each(range(len(meshes)), np.int32) if len(meshes) > 1 else None, sculpted=each(sculpted, bool) if any(sculpted or ()) else None)


def _all_points(mesh, ghost):
    return np.vstack([one.points for one in (mesh, ghost, *(clear for clear, _ in mesh.glass)) if one is not None])


def _frame(mesh, cap_normal, ghost, width, height, view, shadow=SHADOW, bounds=None, ghost_edge=GHOST_EDGE, page=None, sharp=1, window=None):
    """`window` is the part of the picture that is worked out, and all of it without one."""
    ss = SUPERSAMPLE
    w, h = width * ss, height * ss
    view = view / np.linalg.norm(view)
    framed = _all_points(mesh, ghost) if bounds is None else bounds  # a frame of a sequence, framed the same as the rest of it
    center = facing.ends_of(framed).mean(axis=0)
    pool = None if shadow is None else _pool(mesh.points, center, view)
    whole, scale = _camera(framed, view, w, h, pool if bounds is None else None)
    x0, y0, x1, y1 = np.array(window or (0, 0, width, height)) * ss
    w, h, project = int(x1 - x0), int(y1 - y0), whole.from_corner(x0, y0)
    seen = mesh.seen(project.rows)
    depth_px, face_px = _front(seen, w, h)
    color = np.empty((h, w, 4), dtype=np.uint8)
    seen.paint(face_px, _five(_lifted(mesh.paint, page)), color)
    if cap_normal is not None:
        depth_px = _cap(color, mesh.seen(project.rows, away=True), depth_px, face_px, cap_normal)
    kind, tones = _strokes(mesh.paint, page)
    stroke_width = max(1, int(round(1.2 * ss * sharp)))
    _draw_lines(color, _stroke_lines(seen, kind, depth_px, stroke_width, scale), tones, depth_px, sharp)
    _lay(color, mesh.sheets, project, view, depth_px, scale)
    for clear, tint in mesh.glass:
        color = _ghost_over(color, clear, project, depth_px, stroke_width, scale, tuple(tint * EDGE_SHADE), tint)
    if ghost is not None:
        color = _ghost_over(color, ghost, project, depth_px, stroke_width, scale, ghost_edge)

    if pool is not None:
        gpts, _ = project(pool)
        under = np.zeros_like(color)
        _fill_polygon(under, gpts[:, 0], gpts[:, 1], shadow)
        if ghost is None:
            # The solid, its strokes and the shadow are all opaque until the box filter.
            np.copyto(color, under, where=color[..., 3:4] == 0)
        else:
            color = _over(color, under)

    return _halve(color) if ss > 1 else color


def _cap(color, backs, depth_px, face_px, cap_normal):
    """Close an uncapped cut by painting its back faces the tone the cap would take. Returns how near everything is then.

    A cut mesh with no cap reads as a hollow shell, because every surface the
    camera now looks at through the opening points away from it.
    """
    back_depth, back_face = _front(backs, *face_px.shape[::-1])
    fill = (back_face >= 0) & (face_px < 0)
    color[fill] = (*_five(None)[0].reshape(5, 3)[_tones(np.asarray([cap_normal], dtype=np.float64))[0]], 255)
    return np.where(fill, back_depth, depth_px)


def _over(src, dst):
    """Source-over of two straight-alpha RGBA arrays."""
    s, d = src.astype(np.float64), dst.astype(np.float64)
    sa, da = s[..., 3:4] / 255.0, d[..., 3:4] / 255.0
    out_a = sa + da * (1 - sa)
    safe = np.where(out_a > 0, out_a, 1.0)
    rgb = (s[..., :3] * sa + d[..., :3] * da * (1 - sa)) / safe
    out = np.empty_like(src)
    out[..., :3] = np.clip(np.rint(rgb), 0, 255).astype(np.uint8)
    out[..., 3] = np.clip(np.rint(out_a[..., 0] * 255), 0, 255).astype(np.uint8)
    return out


def _halve(image):
    """2x2 box mean over premultiplied alpha, which is the anti-aliasing."""
    h, w = image.shape[:2]
    return np.frombuffer(_native.halve(np.ascontiguousarray(image)), dtype=np.uint8).reshape(h // 2, w // 2, 4)


def _flatten(image, ground=PAPER):
    """RGBA down to RGB on an opaque ground."""
    a = image[..., 3:4].astype(np.float64) / 255.0
    rgb = image[..., :3].astype(np.float64) * a + np.array(ground, dtype=np.float64) * (1 - a)
    return np.clip(np.rint(rgb), 0, 255).astype(np.uint8)


def _fill_polygon(canvas, xs, ys, color):
    """Even-odd scanline fill, the one polygon this renderer draws."""
    h, w = canvas.shape[:2]
    y0 = max(int(np.floor(ys.min())), 0)
    y1 = min(int(np.ceil(ys.max())), h - 1)
    ax, ay = xs, ys
    bx, by = np.roll(xs, -1), np.roll(ys, -1)
    for py in range(y0, y1 + 1):
        yc = py + 0.5
        crosses = ((ay <= yc) & (by > yc)) | ((by <= yc) & (ay > yc))
        if not crosses.any():
            continue
        t = (yc - ay[crosses]) / (by[crosses] - ay[crosses])
        hits = np.sort(ax[crosses] + t * (bx[crosses] - ax[crosses]))
        for left, right in zip(hits[0::2], hits[1::2]):
            ia = max(int(np.ceil(left - 0.5)), 0)
            ib = min(int(np.floor(right - 0.5)), w - 1)
            if ib >= ia:
                canvas[py, ia : ib + 1, :3] = color
                canvas[py, ia : ib + 1, 3] = 255


def _ghost_over(color, ghost, project, part_depth, stroke_width, scale, stroke, tint=None):
    """The payload composited over the part's picture as a see-through grey.

    Depth-tested against the part: where the ghost is nearer it reads at
    GHOST_ALPHA, where the part hides it at GHOST_BEHIND, so a speaker sitting in
    a tray shows its bottom faintly through the tray wall and its body plainly
    above it. Its own silhouette and creases get a darker stroke, because a
    round object reads as round by its outline.
    """
    h, w = part_depth.shape
    seen = ghost.seen(project.rows)
    depth_px, face_px = _front(seen, w, h)
    painted = face_px >= 0
    if not painted.any():
        return color
    edge = (_stroke_lines(seen, np.zeros(1, dtype=np.int16), depth_px, stroke_width, scale) >= 0) & painted
    # Only the pixels it covers: a glass of water is a tenth of its picture, and everything else stays as it is.
    at = np.flatnonzero(painted)
    nearer, edge = depth_px.reshape(-1)[at] > part_depth.reshape(-1)[at], edge.reshape(-1)[at]
    alpha = np.where(nearer, ghost.share or GHOST_ALPHA, GHOST_BEHIND if tint is None else 0.0)
    alpha = np.where(edge & ghost.edged, np.where(nearer, 0.85, 0.35 if tint is None else 0.0), alpha)[:, None]
    src = np.where((edge & ghost.edged)[:, None], np.array(stroke, dtype=np.float64), np.array(GHOST if tint is None else tint, dtype=np.float64))
    out = color.copy()
    dst = out.reshape(-1, 4)[at].astype(np.float64)
    dst_a = dst[:, 3:4] / 255.0
    out_a = alpha + dst_a * (1 - alpha)
    safe = np.where(out_a > 0, out_a, 1.0)
    dst[:, :3] = (src * alpha + dst[:, :3] * dst_a * (1 - alpha)) / safe
    dst[:, 3] = out_a[:, 0] * 255
    out.reshape(-1, 4)[at] = np.clip(np.rint(dst), 0, 255).astype(np.uint8)
    return out


def _draw_lines(color, lines, tones, depth_px, sharp=1):
    """The strokes in their colors, quieter where many of them crowd. What borders the page stays as it is."""
    _native.draw_lines(lines, depth_px, np.array(tones, dtype=np.uint8).reshape(-1, 3), round(CROWD_CELL * sharp), round(CROWD_BORDER * sharp), color)


def _stroke_lines(seen, kind, zbuf, width, scale):
    """(h, w) of the line each stroked pixel has, the highest where some meet, and -1 beside the strokes: along creases sharper than
    EDGE_ANGLE_DEG and silhouettes, where the z-buffer has nothing in front. `kind` is the line of each body, all at once, because a
    picture of many things has dozens."""
    lines = np.empty(zbuf.shape, dtype=np.int16)
    seen.stroke(kind, zbuf, math.cos(math.radians(EDGE_ANGLE_DEG)), 3.0 / scale, width, lines)
    return lines


class Shot:
    """(node name, mesh) pairs to draw, in place of a GLB of them, or a `Repeated`. `used` frames them as `in_use.around` says."""

    def __init__(self, meshes, used=None):
        self.meshes, self.used = meshes if isinstance(meshes, Repeated) else list(meshes), used


class _Picture:
    """An image that lies on a sheet. Copies of the sheet share it."""

    def __init__(self, pixels):
        self.pixels = pixels

    def __deepcopy__(self, memo):
        return self


def sheet(pixels, corners):
    """("picture", mesh) of an RGBA image on a flat sheet, to draw beside other meshes. `corners` go round from its left top one."""
    import trimesh

    return "picture", trimesh.Trimesh(np.array(corners), [(0, 2, 1), (0, 3, 2)], process=False, metadata={"picture": _Picture(pixels)})


def _lay(color, sheets, project, view, depth_px, scale):
    """The images on their sheets, wherever nothing is in front of them."""
    from PIL import Image

    h, w = color.shape[:2]
    for corners, picture in sheets:
        a, b, _, d = corners
        if np.cross(b - a, a - d) @ view < 1e-6:
            continue  # seen from behind
        # No finer than the page: whole areas of the image become one pixel of it.
        size = [max(1, min(n, round(float(np.linalg.norm(side)) * scale))) for n, side in zip(picture.pixels.shape[1::-1], (b - a, d - a))]
        image = np.asarray(Image.fromarray(picture.pixels).resize(size, Image.BOX))
        pts, depth = project(np.array([a, b, d]))
        ways = np.column_stack([pts[1] - pts[0], pts[2] - pts[0]])
        if abs(np.linalg.det(ways)) < 1e-6:
            continue
        every = np.array([pts[0], pts[1], pts[2], pts[1] + pts[2] - pts[0]])
        (x0, y0), (x1, y1) = np.maximum(np.floor(every.min(axis=0)).astype(int), 0), np.minimum(np.ceil(every.max(axis=0)).astype(int), (w, h))
        if x0 >= x1 or y0 >= y1:
            continue
        ys, xs = np.mgrid[y0:y1, x0:x1]
        u, v = np.linalg.inv(ways) @ np.stack([xs.ravel() + 0.5 - pts[0][0], ys.ravel() + 0.5 - pts[0][1]])
        far = depth[0] + u * (depth[1] - depth[0]) + v * (depth[2] - depth[0])
        on = (u >= 0) & (u < 1) & (v >= 0) & (v < 1) & (far >= depth_px[y0:y1, x0:x1].ravel() - 0.02)
        paint = image[(v[on] * size[1]).astype(int), (u[on] * size[0]).astype(int)]
        ys, xs, much = ys.ravel()[on], xs.ravel()[on], paint[:, 3:4] / 255
        color[ys, xs, :3] = np.round(paint[:, :3] * much + color[ys, xs, :3] * (1 - much))


def _mesh(glb_bytes):
    return _split(glb_bytes)[0]


def _split(glb_bytes, scene=False):
    """(the part, the `context` scenery or None), each welded for edge finding. With `scene`, scenery whose colors the
    design gives is drawn like the part (or only what `scene` says yes to, by its name), and what it calls clear is in the part's `glass` as [(mesh, color)]."""
    import trimesh

    if isinstance(glb_bytes, Shot) and isinstance(glb_bytes.meshes, Repeated):
        return glb_bytes.meshes, None
    parts, context, paint, sculpted, glass, sheets, around = [], [], [], [], [], [], []
    loaded = None if isinstance(glb_bytes, Shot) else trimesh.load(io.BytesIO(glb_bytes), file_type="glb", process=False)

    def add(points, faces, wears, rough=False, only_shown=False):
        parts.append((points, faces))
        paint.append(wears)
        sculpted.append(rough)
        around.append(only_shown)

    if loaded is None:
        for name, mesh in glb_bytes.meshes:
            if not len(mesh.faces):
                continue
            if "picture" in mesh.metadata:
                sheets.append((np.array(mesh.vertices, dtype=np.float64), mesh.metadata["picture"]))
                continue
            beside = mesh.metadata.get("beside")
            if beside == "place" or beside and (glb_bytes.used or {}).get("clear"):
                through = Solid(mesh.vertices, mesh.faces, share=mesh.metadata.get("share", in_use.CLEAR_SHARE), edged=beside != "place")
                glass.append((through, _hex(in_use.PATCH if beside == "place" else in_use.GRAY)))
                continue
            # As a GLB would hold them, so the picture is the same either way.
            add(np.asarray(mesh.vertices, dtype=np.float32), mesh.faces, _paint_of(name), bool(mesh.metadata.get("sculpted")))
    elif isinstance(loaded, trimesh.Scene):
        worn = tints.worn(tints.surfaces(loaded))
        for node in loaded.graph.nodes_geometry:
            transform, geom_name = loaded.graph[node]
            geom = loaded.geometry.get(geom_name)
            if not isinstance(geom, trimesh.Trimesh) or not len(geom.faces):
                continue
            about, its = geom.metadata, in_use.placed(geom, transform)
            rough = about.get("sculpted")
            look = (about.get("look") or {}) if scene else {}
            if look and callable(scene) and not all(scene(row.get("name") or "") for row in about.get("placed") or ()):
                look = {}
            if look.get("clear"):
                own = _paint_of(geom_name)
                clear = Solid(*its, sculpted=np.ones(len(geom.faces), dtype=bool) if rough is True else None, share=look.get("share"), edged=about.get("beside") != "place")
                glass.append((clear, _hex(look["color"]) if "color" in look else own if own[0] >= 0 else np.array(GHOST)))
            elif look:
                add(*its, _hex(look["color"]), only_shown=True)
            elif geom_name.split("@")[0] == "context":
                context.append(its)
            else:
                add(*its, _paint_of(worn.get(geom_name, geom_name)), bool(rough))
    elif isinstance(loaded, trimesh.Trimesh):
        add(loaded.vertices, loaded.faces, np.array([OWN] * 3))
    if not parts and glass:
        mesh = glass.pop(0)[0]
    elif not parts:
        raise Unrenderable("no geometry to draw")
    else:
        many = [len(faces) for _, faces in parts]
        each = lambda values, kind: np.repeat(np.array(values, dtype=kind), many)  # noqa: E731
        mesh = Solid(*_joined(parts))
        if any((wears != OWN).any() for wears in paint):
            mesh.paint, mesh.body = np.array(paint), each(range(len(parts)), np.int32)
        if any(sculpted):
            mesh.sculpted = each(sculpted, bool)
        if any(around):  # which faces are only shown, for the side it is looked at from
            mesh.around = each(around, bool)
    mesh.glass, mesh.sheets = glass, sheets
    return mesh, Solid(*_joined(context)) if context else None


def _joined(meshes):
    """Several (points, faces) as one."""
    if len(meshes) == 1:
        return meshes[0]
    first = np.cumsum([0, *(len(points) for points, _ in meshes)])
    return np.concatenate([points for points, _ in meshes]), np.concatenate([faces + at for (_, faces), at in zip(meshes, first)])


def _hex(color):
    return np.array([int(color[i : i + 2], 16) for i in (1, 3, 5)])


def _paint_of(node):
    """A node's paint as an RGB row: the part's own tones, the text's, or a color."""
    node = node.split("@")[0]  # an assembly's piece names its part after the paint
    if node == "text":
        return np.array([TEXT, TEXT, TEXT])
    if node.startswith("color-"):
        hex_ = node.split("-")[1]
        return np.array([int(hex_[i : i + 2], 16) for i in (0, 2, 4)])
    if node in HARDWARE_PAINT:
        return np.array(HARDWARE_PAINT[node])
    return np.array([OWN, OWN, OWN])


# What fasten() placed is metal, never the part's plastic: brass inserts, dark steel, and
# an O-ring's black rubber.
HARDWARE_PAINT = {"hardware-brass": (181, 137, 59), "hardware-steel": (88, 92, 100), "hardware-rubber": (40, 40, 44), "hardware-bulb": (240, 214, 150)}


def _tones(normals):
    """Which of the five tones: front, side, top, chamfer, under."""
    nz = normals[:, 2]
    tones = np.where(-normals[:, 1] >= normals[:, 0], 0, 1)
    tones = np.where(nz > 0.85, 2, tones)
    tones = np.where((nz <= 0.85) & (nz > 0.3), 3, tones)
    return np.where(nz < -0.3, 4, tones)


def _five(paint):
    """What each of these paints looks like in the five tones of `_tones`, (k, 15). Without any it is the part's own."""
    out = np.tile(np.array([FRONT, SIDE, TOP, CHAMFER, UNDER], dtype=np.float64), (1 if paint is None else len(paint), 1, 1))
    if paint is not None:
        out[paint[:, 0] == TEXT] = TEXT_TONES
        own = paint[:, 0] >= 0
        out[own] = paint[own][:, None] * np.array(SHADES)[:, None]
    return np.clip(np.round(out), 0, 255).astype(np.uint8).reshape(-1, 15)


def _light(color):
    """How light a color is to the eye, from 0 to 1."""
    part = np.asarray(color, dtype=float) / 255
    return float(np.where(part <= 0.04045, part / 12.92, ((part + 0.055) / 1.055) ** 2.4) @ (0.2126, 0.7152, 0.0722))


def _seen_on(page, body, stroke):
    """The stroke for a piece of this color, or a color that is seen when the piece nearly has the page's and its stroke
    would be lost with it: a black board on a dark page, and anything white on a white one."""
    if page is None:
        return stroke
    apart = lambda a, b: (max(_light(a), _light(b)) + 0.05) / (min(_light(a), _light(b)) + 0.05)  # noqa: E731
    return OUTLINE[_light(page) < 0.5] if apart(body, page) < 1.45 and apart(stroke, page) < 3 else stroke


def _lifted(paint, page):
    """The colors on a dark page, with what nearly has the page's a bit lighter. An outline alone made a black board in its case look like an empty frame."""
    if paint is None or page is None or _light(page) >= 0.5:
        return paint
    out = np.array(paint, dtype=float)
    for tone in np.unique(out[out[:, 0] >= 0], axis=0):
        if (_light(tone) + 0.05) / (_light(page) + 0.05) < 1.45:
            out[(out == tone).all(axis=1)] = tone * 0.72 + np.array(OUTLINE[True]) * 0.28
    return out


def _line_of(tone, page):
    """The color of the edges of a piece in this paint."""
    if tone[0] == OWN:
        return EDGE
    if tone[0] == TEXT:
        return TEXT_EDGE
    dark = (int(max(tone)) + int(min(tone))) / 510 < 0.2  # as the 3D view decides it, see `nearBlack` in scene.ts
    return _seen_on(page, tone, tuple(int(v) for v in (tone + (255 - tone) * EDGE_LIFT if dark else tone * EDGE_SHADE)))


def _strokes(paint, page=None):
    """(the line that each paint's edges are drawn in, the lines' colors): the darkest line last, which wins where two pieces meet. A
    lighter one would put a halo round a black panel in a white case."""
    if paint is None:
        return np.zeros(1, dtype=np.int16), [EDGE]
    tones, its = np.unique(paint, axis=0, return_inverse=True)  # those of the same paint share a line
    lines = [_line_of(tone, page) for tone in tones]
    order = sorted(range(len(lines)), key=lambda i: -_light(lines[i]))
    place = np.empty(len(order), dtype=np.int16)
    place[order] = np.arange(len(order))
    return place[its.reshape(-1)], [lines[i] for i in order]


# A 5x7 uppercase font, drawn by hand for this file: the only text a picture
# carries is a view name, so the alphabet stops at letters, digits and three
# marks rather than dragging in a font file the viewer would have to ship.
FONT = {
    " ": "00000 00000 00000 00000 00000 00000 00000",
    "A": "01110 10001 10001 11111 10001 10001 10001",
    "B": "11110 10001 10001 11110 10001 10001 11110",
    "C": "01110 10001 10000 10000 10000 10001 01110",
    "D": "11110 10001 10001 10001 10001 10001 11110",
    "E": "11111 10000 10000 11110 10000 10000 11111",
    "F": "11111 10000 10000 11110 10000 10000 10000",
    "G": "01110 10001 10000 10111 10001 10001 01110",
    "H": "10001 10001 10001 11111 10001 10001 10001",
    "I": "11111 00100 00100 00100 00100 00100 11111",
    "J": "00111 00010 00010 00010 00010 10010 01100",
    "K": "10001 10010 10100 11000 10100 10010 10001",
    "L": "10000 10000 10000 10000 10000 10000 11111",
    "M": "10001 11011 10101 10101 10001 10001 10001",
    "N": "10001 11001 10101 10011 10001 10001 10001",
    "O": "01110 10001 10001 10001 10001 10001 01110",
    "P": "11110 10001 10001 11110 10000 10000 10000",
    "Q": "01110 10001 10001 10001 10101 10010 01101",
    "R": "11110 10001 10001 11110 10100 10010 10001",
    "S": "01111 10000 10000 01110 00001 00001 11110",
    "T": "11111 00100 00100 00100 00100 00100 00100",
    "U": "10001 10001 10001 10001 10001 10001 01110",
    "V": "10001 10001 10001 10001 10001 01010 00100",
    "W": "10001 10001 10001 10101 10101 11011 10001",
    "X": "10001 10001 01010 00100 01010 10001 10001",
    "Y": "10001 10001 01010 00100 00100 00100 00100",
    "Z": "11111 00001 00010 00100 01000 10000 11111",
    "0": "01110 10001 10011 10101 11001 10001 01110",
    "1": "00100 01100 00100 00100 00100 00100 01110",
    "2": "01110 10001 00001 00010 00100 01000 11111",
    "3": "11111 00010 00100 00010 00001 10001 01110",
    "4": "00010 00110 01010 10010 11111 00010 00010",
    "5": "11111 10000 11110 00001 00001 10001 01110",
    "6": "00110 01000 10000 11110 10001 10001 01110",
    "7": "11111 00001 00010 00100 01000 01000 01000",
    "8": "01110 10001 10001 01110 10001 10001 01110",
    "9": "01110 10001 10001 01111 00001 00010 01100",
    "-": "00000 00000 00000 01110 00000 00000 00000",
    ".": "00000 00000 00000 00000 00000 00000 00100",
    ":": "00000 00100 00000 00000 00100 00000 00000",
}
GLYPH_SCALE = 2


def _text(strip, message, x, y, color=LABEL):
    """Letter a label into an RGB strip at 2x, so glyphs are 10x14."""
    s = GLYPH_SCALE
    h, w = strip.shape[:2]
    for char in message.upper():
        rows = FONT.get(char, FONT[" "]).split()
        bits = np.array([[c == "1" for c in row] for row in rows])
        block = np.repeat(np.repeat(bits, s, axis=0), s, axis=1)
        bh, bw = block.shape
        if x + bw > w or y + bh > h:
            break
        target = strip[y : y + bh, x : x + bw]
        target[block] = color
        x += bw + s


def encode_png(array):
    """PNG bytes for an (h, w, 3) or (h, w, 4) uint8 array, byte-for-byte repeatable.

    Most pictures have at most 256 colors: five tones for each, and what the edges between two of them are mixed to. Those get
    a palette, which loses nothing, and are a third smaller in a tenth of the time. One with more colors takes zlib's slowest
    level, because it travels to nurb.app, to phones and to agents, and nothing quicker that was tried is as small.

    zlib and struct rather than an imaging library, because this module has to
    stay importable without OCCT or Pillow in the environment.
    """
    array = np.ascontiguousarray(array, dtype=np.uint8)
    if array.ndim != 3 or array.shape[2] not in (3, 4):
        raise ValueError(f"expected (h, w) with 3 or 4 channels, got {array.shape}")
    h, w, channels = array.shape
    chunks, color_type, level = [], {3: 2, 4: 6}[channels], 9
    if few := _native.palette(array):
        colors = np.frombuffer(few[0], dtype=np.uint8).reshape(-1, 4)
        array, color_type, level = np.frombuffer(few[1], dtype=np.uint8), 3, 6
        chunks.append(_chunk(b"PLTE", colors[:, :3].tobytes()))
        # How opaque each is, up to the last that isn't quite.
        if len(clear := np.flatnonzero(colors[:, 3] < 255)):
            chunks.append(_chunk(b"tRNS", colors[: clear[-1] + 1, 3].tobytes()))
    header = struct.pack(">IIBBBBB", w, h, 8, color_type, 0, 0, 0)
    body = _deflated(_scanlines(array.reshape(h, -1)), level)
    return b"\x89PNG\r\n\x1a\n" + _chunk(b"IHDR", header) + b"".join(chunks) + _chunk(b"IDAT", body) + _chunk(b"IEND", b"")


PIECE = 1 << 18


def _deflated(data, level):
    """What `zlib.compress` says, in pieces that several cores work on. Each begins with what came before it at hand, so together they are as
    small as one, and how large a piece is never depends on the computer, so neither do the bytes."""
    starts = range(0, max(len(data), 1), PIECE)

    def one(at):
        more = {"zdict": data[max(0, at - (1 << 15)) : at]} if at else {}
        press = zlib.compressobj(level, zlib.DEFLATED, -15, **more)
        return press.compress(data[at : at + PIECE]) + press.flush(zlib.Z_FINISH if at == starts[-1] else zlib.Z_SYNC_FLUSH)

    return b"\x78\xda" + b"".join(_side_by_side(one, starts)) + struct.pack(">I", zlib.adler32(data))


def _side_by_side(work, items):
    """What `work` says of each. For what lets go of the GIL, as zlib, the compiled part and large numpy arrays do."""
    hands = min(8, len(items), os.cpu_count() or 1)
    if hands < 2:
        return [work(item) for item in items]
    with concurrent.futures.ThreadPoolExecutor(max_workers=hands) as pool:
        return list(pool.map(work, items))


def _chunk(kind, data):
    return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data) & 0xFFFFFFFF)


def _scanlines(raw):
    """The IDAT payload: every row prefixed by filter byte 0.

    Per-row adaptive filtering was measured and dropped. On flat-shaded art the
    long runs of one tone are what zlib is good at, and Sub or Paeth breaks
    every run into deltas: the notch composite came out 33% larger with the
    usual minimum-sum heuristic than with plain zeros.
    """
    return np.concatenate([np.zeros((len(raw), 1), dtype=np.uint8), raw], axis=1).tobytes()
