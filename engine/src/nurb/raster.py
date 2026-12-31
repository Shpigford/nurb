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

No GPU, no window, and no imaging library: a mesh too big to draw is first
coarsened to the pixel, triangles are projected with numpy and rasterized into
a z-buffer (one tile of pixels per triangle, the small ones in batches), the
strokes are depth-tested against it, the result is downsampled 2x for
anti-aliasing, and the PNG is built here out of zlib and struct. Nothing in this module imports
`nurb`, because importing the package pulls in OCCT and costs four seconds that
a thumbnail should not pay.
"""

import concurrent.futures
import io
import os
import struct
import zlib

import numpy as np

from . import facing, tints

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
ROUND_DEG = 12.0  # two triangles that meet flatter than this are one curved surface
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
# Where lines crowd they fade towards the face under them, so a grille reads as a grille: from this share of a spot being
# lines to that one, down to CROWDED_LEAST of the line.
CROWDED = (0.30, 0.62)
CROWDED_LEAST = 0.3
CROWD_CELL, CROWD_REACH = 4, 3  # the spot: cells of so many supersampled pixels, and how many of them to each side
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

MAX_FACES = 400_000
# Tile sizes, in supersampled pixels, that triangles are drawn in batches of rather than
# one per pass of a Python loop. A big part is mostly triangles a few pixels across,
# and the loop's own overhead was most of the time its picture took.
BATCHED = (4, 8, 16, 32)
# What a bigger triangle is cut into.
BLOCK = 16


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


def frame(glb_bytes, view=None, width=WIDTH, height=HEIGHT, ghost=True, cut=None, shadow=SHADOW, ghost_edge=GHOST_EDGE, scene=False, page=None, sharp=1):
    """The picture as an (h, w, 4) uint8 array, which is what both PNG paths render. `page` is the color it lies on, for
    outlines that are seen there: see `_seen_on`. `sharp` is how many times more pixels it has than its lines are meant for:
    a picture shown at the same size with twice the pixels has lines of twice as many."""
    mesh, scenery = _split(glb_bytes, scene)
    direction = _direction(view)
    if (around := mesh.metadata.get("around")) is not None and (view is None or isinstance(view, str) and view == "iso") and not around.all():
        direction, _ = facing.seen(mesh.triangles[~around], mesh.triangles[around], direction)
    out = _frame(*_sliced(mesh, cut, direction), scenery if ghost else None, width, height, direction, shadow, ghost_edge=ghost_edge, page=page, sharp=sharp)
    _spent(mesh, scenery)
    return out


def along(shot, view, width, height, points):
    """Where these points of the world lie on the picture that `frame` makes of the shot at this size."""
    mesh, ghost = _split(shot)
    framed = np.vstack([np.asarray(m.vertices, dtype=np.float64) for m in (mesh, ghost, *(clear for clear, _ in mesh.metadata.get("glass", ()))) if m is not None])
    view = _direction(view) / np.linalg.norm(_direction(view))
    pool = _pool(np.asarray(mesh.vertices, dtype=np.float64), (framed.min(axis=0) + framed.max(axis=0)) / 2, view)
    return _camera(framed, view, width, height, pool)[0](points)[0]


def eye(shot, view, width, height):
    """How the picture that `frame` or `pointed_out` makes of this at that size is looked at, for a page that goes on from it in 3D
    without a jump: {"toward": where the eye is, "middle": the point in the picture's middle, "tall": how many mm its height shows}."""
    if isinstance(shot, tuple):
        ends = np.vstack([mesh.vertices for one in shot for _, mesh in one.meshes])
        view, pool = _direction(view), None
    elif isinstance(shot, Shot):
        # Only how far it reaches counts, and welding it for that took a design of forty pieces a quarter of a second for each picture.
        ends = np.concatenate([np.asarray(mesh.vertices, dtype=np.float32) for _, mesh in shot.meshes if len(mesh.faces) and "picture" not in mesh.metadata]).astype(np.float64)
        view = _direction(view)
        pool = _pool(ends, (ends.min(axis=0) + ends.max(axis=0)) / 2, view / np.linalg.norm(view))
    else:
        mesh, ghost = _split(shot)
        whole = np.asarray(mesh.vertices, dtype=np.float64)
        if (around := mesh.metadata.get("around")) is not None and view is None and not around.all():
            view, _ = facing.seen(mesh.triangles[~around], mesh.triangles[around], VIEW)
        view = _direction(view)
        ends = np.vstack([whole, *(np.asarray(m.vertices, dtype=np.float64) for m in (ghost, *(clear for clear, _ in mesh.metadata.get("glass", ()))) if m is not None)])
        pool = _pool(whole, (ends.min(axis=0) + ends.max(axis=0)) / 2, view / np.linalg.norm(view))
        _spent(mesh, ghost)
    view = view / np.linalg.norm(view)
    project, scale = _camera(ends, view, width, height, pool)
    right = np.cross((0.0, 0.0, 1.0), view)
    right = np.cross((0.0, 1.0, 0.0), view) if np.linalg.norm(right) < 1e-6 else right
    right = right / np.linalg.norm(right)
    at = (ends.min(axis=0) + ends.max(axis=0)) / 2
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
    bounds = np.vstack([under.vertices, over.vertices])
    faded = _frame(under, None, None, width, height, direction, None if clear else SHADOW_DARK if dark else SHADOW, bounds=bounds, page=PAGE[dark], sharp=sharp)
    ground = SHADOW_DARK if dark else PAPER
    if clear:
        faded[..., 3] = (faded[..., 3] * (1 - FADE)).astype(np.uint8)
    else:
        faded[..., :3] = (faded[..., :3] + (np.array(ground, dtype=float) - faded[..., :3]) * FADE).astype(np.uint8)
    out = _over(_frame(over, None, None, width, height, direction, shadow=None, bounds=bounds, page=PAGE[dark], sharp=sharp), faded)
    _spent(under, over)
    return out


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
    with concurrent.futures.ThreadPoolExecutor(max_workers=len(views)) as pool:
        pictures = list(pool.map(draw, [VIEWS[name] for name in views]))
    for i, (name, picture) in enumerate(zip(views, pictures)):
        y = (i // 2) * (cell_h + 1)
        x = (i % 2) * (tw + 1)
        _text(canvas[y : y + strip, x : x + tw], name.upper(), 4, 2)
        canvas[y + strip : y + strip + th, x : x + tw] = picture
    return encode_png(canvas)


def _ready_for_threads(mesh, ghost):
    """What every view asks of these meshes, computed once here rather than raced for by each. Too big a one is coarsened for each view by itself."""
    if _face_count(mesh, ghost) <= MAX_FACES:
        for one in (mesh, ghost, *(clear for clear, _ in mesh.metadata.get("glass", ()))):
            if one is not None:
                one.face_normals, one.face_adjacency_edges, one.face_adjacency_angles


def turntable(glb_bytes, frames=36, width=480, height=360, ground=PAPER):
    """The part turning once about its print axis, as (h, w, 3) RGB frames on `ground`.

    The camera walks round the part at the iso view's height, starting at the iso view,
    rather than the part turning under it, so every face keeps its tone and the shadow
    stays put under it. The framing is the part's bounding cylinder rather than each
    frame's own box, which would breathe in and out as a long part turned.
    """
    mesh, _ = _split(glb_bytes)
    verts = np.asarray(mesh.vertices, dtype=np.float64)
    lo, hi = verts.min(axis=0), verts.max(axis=0)
    middle = (lo[:2] + hi[:2]) / 2
    radius = max(float(np.linalg.norm(verts[:, :2] - middle, axis=1).max()), 1e-9)
    t = np.linspace(0.0, 2 * np.pi, 64, endpoint=False)
    ring = np.stack([middle[0] + radius * np.cos(t), middle[1] + radius * np.sin(t)], axis=1)
    bounds = np.vstack([np.column_stack([ring, np.full(64, z)]) for z in (lo[2], hi[2])])
    if len(mesh.faces) > MAX_FACES:
        # Once for the whole turn: coarsened per frame, a big mesh would change its
        # detail as it turned, and pay for it every frame.
        mesh, _ = _within_budget(mesh, None, VIEW, width * SUPERSAMPLE, height * SUPERSAMPLE, framed=bounds)
    start = np.arctan2(VIEW[1], VIEW[0])
    across, rise = np.linalg.norm(VIEW[:2]), VIEW[2]
    _ready_for_threads(mesh, None)

    def draw(i):
        a = start + 2 * np.pi * i / frames
        view = np.array([across * np.cos(a), across * np.sin(a), rise])
        return _flatten(_frame(mesh, None, None, width, height, view, bounds=bounds), ground)

    # Threads, because nearly all of a frame is numpy on whole images, which lets go of
    # the GIL: a turn draws in a fraction of the time one frame after another takes.
    with concurrent.futures.ThreadPoolExecutor(max_workers=min(8, os.cpu_count() or 1)) as pool:
        return list(pool.map(draw, range(frames)))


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
    if cut_mesh is None or not len(cut_mesh.faces):
        raise Unrenderable(f"the cut at {axis}={origin[i]:.4g} leaves nothing to draw")
    cut_mesh.merge_vertices()
    return cut_mesh, -normal


def _slice_half(mesh, origin, normal):
    """The open half on the normal's side; `_frame` closes it by painting the back faces the cap's tone.

    trimesh's own capping wants shapely, which nurb does not depend on, so the
    cut is clipped face by face and never capped here.
    """
    import trimesh

    verts, faces = trimesh.intersections.slice_faces_plane(
        np.asarray(mesh.vertices), np.asarray(mesh.faces), normal, origin
    )[:2]
    return trimesh.Trimesh(vertices=verts, faces=faces, process=False)


def _pool(verts, center, view):
    """Points around the shadow, an ellipse drawn ON the floor (the part's lowest z) around its footprint, so it lies at the
    floor's angle under the part instead of hanging flat below its lowest pixel. It is a touch wider than the footprint and
    slides towards the eye, so it shows past the near edges the way a pool of shade does under a lit part. What is round or has
    three corners doesn't fill its box, and gets a smaller one. None for a camera
    under the floor or straight above it: there is no near edge for it to show past."""
    if not (view[2] > 1e-6 and np.linalg.norm(view[:2]) > 1e-6):
        return None
    lo, hi = verts.min(axis=0), verts.max(axis=0)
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
    flo, fhi = framed.min(axis=0), framed.max(axis=0)
    center = (flo + fhi) / 2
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

    def project(points):
        r = np.asarray(points, dtype=np.float64) - center
        x = (r @ right - mid_x) * scale + width / 2
        y = height / 2 - (r @ up - mid_y) * scale
        return np.stack([x, y], axis=1), r @ view

    return project, scale


def _frame(mesh, cap_normal, ghost, width, height, view, shadow=SHADOW, bounds=None, ghost_edge=GHOST_EDGE, page=None, sharp=1):
    ss = SUPERSAMPLE
    w, h = width * ss, height * ss
    glass, sheets = mesh.metadata.get("glass", ()), mesh.metadata.get("sheets", ())
    if _face_count(mesh, ghost) > MAX_FACES:
        mesh, ghost = _within_budget(mesh, ghost, view, w, h)
    verts = np.asarray(mesh.vertices, dtype=np.float64)
    faces = np.asarray(mesh.faces, dtype=np.int64)
    normals = np.asarray(mesh.face_normals, dtype=np.float64)

    view = view / np.linalg.norm(view)
    lo, hi = verts.min(axis=0), verts.max(axis=0)
    framed = verts if ghost is None else np.vstack([verts, np.asarray(ghost.vertices, dtype=np.float64)])
    if glass:
        framed = np.vstack([framed, *(np.asarray(clear.vertices, dtype=np.float64) for clear, _ in glass)])
    if bounds is not None:  # a frame of a sequence, framed the same as the rest of it
        framed = bounds
    center = (framed.min(axis=0) + framed.max(axis=0)) / 2
    pool = None if shadow is None else _pool(verts, center, view)
    project, scale = _camera(framed, view, w, h, pool if bounds is None else None)

    pts, depth = project(verts)
    visible = (normals @ view) > 1e-6
    paint = mesh.metadata.get("paint")
    shown = _lifted(paint, page)
    # A section view re-cuts the faces, and paint for the uncut mesh describes none of them.
    colors = _colors(normals, shown if paint is not None and len(paint) == len(faces) else None)
    strokes = _strokes(mesh, visible, paint if paint is not None and len(paint) == len(faces) else None, page)

    depth_px, face_px = _rasterize(pts, depth, faces, visible, w, h)
    # The z-buffer's -1 selects the transparent last entry.
    palette = np.zeros((len(colors) + 1, 4), dtype=np.uint8)
    palette[:-1, :3] = colors
    palette[:-1, 3] = 255
    color = np.take(palette, face_px, axis=0)
    _round_tones(color, mesh, normals, shown if paint is not None and len(paint) == len(faces) else None, pts, face_px)
    if cap_normal is not None:
        painted = face_px >= 0
        depth_px, painted = _cap(color, pts, depth, faces, visible, depth_px, painted, cap_normal)
    stroke_width = max(1, int(round(1.2 * ss * sharp)))
    _draw_lines(color, _stroke_lines(pts, depth, *strokes[:2], depth_px, stroke_width, scale), strokes[2], depth_px, sharp)
    _lay(color, sheets, project, view, depth_px, scale)
    for clear, tint in glass:
        color = _ghost_over(color, clear, project, view, depth_px, stroke_width, scale, tuple(tint * EDGE_SHADE), tint)
    if ghost is not None:
        color = _ghost_over(color, ghost, project, view, depth_px, stroke_width, scale, ghost_edge)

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


def _face_count(mesh, ghost):
    return len(mesh.faces) + (len(ghost.faces) if ghost is not None else 0)


def _within_budget(mesh, ghost, view, w, h, framed=None):
    """(mesh, ghost) coarsened until together they fit under MAX_FACES.

    A whole machine as one assembly runs to millions of triangles, nearly all of
    them smaller than a pixel of the picture, and drawing each one costs a pass
    of the rasterizer's loop. Merging every vertex inside a one-pixel cell drops
    the triangles the picture could not show anyway, so a big part gets drawn
    rather than refused. The cell grows until the budget holds, which it always
    does eventually, because a cell the size of the part leaves nothing.

    The part is what the picture is for, so it is coarsened only as far as it
    needs on its own, and the scenery takes whatever budget is left, or is left
    out when it cannot fit.
    """
    if framed is None:
        framed = np.asarray(mesh.vertices) if ghost is None else np.vstack([mesh.vertices, ghost.vertices])
    _, scale = _camera(framed, view, w, h)
    cell = 1.0 / scale
    while len(mesh.faces) > MAX_FACES:
        mesh = _coarsened(mesh, cell)
        cell *= 2
    if not len(mesh.faces):
        raise Unrenderable("no geometry to draw")
    cell = 1.0 / scale
    while ghost is not None and _face_count(mesh, ghost) > MAX_FACES:
        ghost = _coarsened(ghost, cell)
        ghost = ghost if len(ghost.faces) else None
        cell *= 2
    return mesh, ghost


def _coarsened(mesh, cell):
    """The mesh with all the vertices in each `cell`-sized cube merged at their mean, and
    the triangles that collapsed to a line or a point dropped. Paint follows its faces."""
    import trimesh

    verts = np.asarray(mesh.vertices, dtype=np.float64)
    keys = np.floor((verts - verts.min(axis=0)) / cell).astype(np.int64)
    span = keys.max(axis=0) + 1
    _, cluster = np.unique((keys[:, 0] * span[1] + keys[:, 1]) * span[2] + keys[:, 2], return_inverse=True)
    cluster = cluster.reshape(-1)
    count = np.bincount(cluster)
    merged = np.stack([np.bincount(cluster, weights=verts[:, i]) for i in range(3)], axis=1) / count[:, None]
    faces = cluster[np.asarray(mesh.faces)]
    keep = (faces[:, 0] != faces[:, 1]) & (faces[:, 1] != faces[:, 2]) & (faces[:, 2] != faces[:, 0])
    out = trimesh.Trimesh(merged, faces[keep], process=False)
    for key in ("paint", "sculpted"):
        per_face = mesh.metadata.get(key)
        if per_face is not None and len(per_face) == len(mesh.faces):
            out.metadata[key] = per_face[keep]
    return out


def _cap(color, pts, depth, faces, visible, depth_px, painted, cap_normal):
    """Close an uncapped cut by painting its back faces the tone the cap would take.

    A cut mesh with no cap reads as a hollow shell, because every surface the
    camera now looks at through the opening points away from it.
    """
    back_depth, back_face = _rasterize(pts, depth, faces, ~visible, *painted.shape[::-1])
    fill = (back_face >= 0) & ~painted
    if not fill.any():
        return depth_px, painted
    color[fill, :3] = _colors(np.asarray([cap_normal], dtype=np.float64))[0]
    color[fill, 3] = 255
    depth_px = np.where(fill, back_depth, depth_px)
    return depth_px, painted | fill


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
    """2x2 box mean over premultiplied alpha, which is the anti-aliasing.

    Averaging straight alpha would drag the transparent background's color into
    every silhouette pixel and fringe the part with black.
    """
    h, w = image.shape[0] // 2, image.shape[1] // 2
    # Flat shading leaves most blocks identical. Compare all four channels
    # together and do the floating point work only at boundaries.
    image = np.ascontiguousarray(image[: h * 2, : w * 2])
    pixels = image.view(np.uint32)[..., 0]
    first = pixels[::2, ::2]
    mixed = (first != pixels[::2, 1::2]) | (first != pixels[1::2, ::2]) | (first != pixels[1::2, 1::2])
    y, x = np.nonzero(mixed)
    out = image[::2, ::2].copy()
    out[(out[..., 3] == 0) & (first != 0)] = 0
    samples = image.reshape(h, 2, w, 2, 4)[y, :, x].reshape(-1, 4, 4).astype(np.float64)
    samples[..., :3] *= samples[..., 3:4] / 255.0
    mean = samples.mean(axis=1)
    alpha = mean[:, 3:4] / 255.0
    mean[:, :3] /= np.where(alpha > 0, alpha, 1.0)
    out[y, x] = np.clip(np.rint(mean), 0, 255).astype(np.uint8)
    return out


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


def _ghost_over(color, ghost, project, view, part_depth, stroke_width, scale, stroke, tint=None):
    """The payload composited over the part's picture as a see-through grey.

    Depth-tested against the part: where the ghost is nearer it reads at
    GHOST_ALPHA, where the part hides it at GHOST_BEHIND, so a speaker sitting in
    a tray shows its bottom faintly through the tray wall and its body plainly
    above it. Its own silhouette and creases get a darker stroke, because a
    round object reads as round by its outline.
    """
    h, w = part_depth.shape
    verts = np.asarray(ghost.vertices, dtype=np.float64)
    faces = np.asarray(ghost.faces, dtype=np.int64)
    normals = np.asarray(ghost.face_normals, dtype=np.float64)
    pts, depth = project(verts)
    visible = (normals @ view) > 1e-6
    depth_px, face_px = _rasterize(pts, depth, faces, visible, w, h)
    painted = face_px >= 0
    if not painted.any():
        return color
    strokes = _stroked_edges(ghost, visible)
    edge = _stroke_mask(pts, depth, strokes, depth_px, stroke_width, scale) & painted
    # Only the pixels it covers: a glass of water is a tenth of its picture, and everything else stays as it is.
    at = np.flatnonzero(painted)
    nearer, edge = depth_px.reshape(-1)[at] > part_depth.reshape(-1)[at], edge.reshape(-1)[at]
    alpha = np.where(nearer, GHOST_ALPHA, GHOST_BEHIND if tint is None else 0.0)
    alpha = np.where(edge, np.where(nearer, 0.85, 0.35 if tint is None else 0.0), alpha)[:, None]
    src = np.where(edge[:, None], np.array(stroke, dtype=np.float64), np.array(GHOST if tint is None else tint, dtype=np.float64))
    out = color.copy()
    dst = out.reshape(-1, 4)[at].astype(np.float64)
    dst_a = dst[:, 3:4] / 255.0
    out_a = alpha + dst_a * (1 - alpha)
    safe = np.where(out_a > 0, out_a, 1.0)
    dst[:, :3] = (src * alpha + dst[:, :3] * dst_a * (1 - alpha)) / safe
    dst[:, 3] = out_a[:, 0] * 255
    out.reshape(-1, 4)[at] = np.clip(np.rint(dst), 0, 255).astype(np.uint8)
    return out


def _rasterize(pts, depth, faces, visible, w, h):
    """Per pixel: depth towards the eye (-inf where nothing paints) and the face index (-1).

    A z-buffer: small triangles in batches by size, big ones a block at a time, to the same
    pixels as drawing each alone. Sorting whole triangles back to front
    paints a far wall's long sliver over a near top face whenever their
    centroids disagree with their pixels, and a pocket floor is exactly that.
    """
    zbuf = np.full((h, w), -np.inf, dtype=np.float64)
    fbuf = np.full((h, w), -1, dtype=np.int64)
    shown = np.nonzero(visible)[0]
    xs, ys = pts[faces[shown], 0], pts[faces[shown], 1]
    # Only a pixel's middle is ever painted, and most triangles of a big model fall between
    # two of them. A hair of room keeps one whose edge runs exactly through a middle.
    covers = np.ones(len(shown), dtype=bool)
    for side in (xs, ys):
        covers &= np.ceil(side.min(axis=1) - 0.5 - 1e-6) <= np.floor(side.max(axis=1) - 0.5 + 1e-6)
    shown, xs, ys = shown[covers], xs[covers], ys[covers]
    left = np.maximum(np.floor(xs.min(axis=1)).astype(np.int64), 0)
    right = np.minimum(np.ceil(xs.max(axis=1)).astype(np.int64), w - 1)
    top = np.maximum(np.floor(ys.min(axis=1)).astype(np.int64), 0)
    bottom = np.minimum(np.ceil(ys.max(axis=1)).astype(np.int64), h - 1)
    tile = np.maximum(right - left, bottom - top) + 1
    small = (left <= right) & (top <= bottom) & (tile <= BATCHED[-1])
    big = np.flatnonzero(~small & (left <= right) & (top <= bottom))
    for at in range(0, len(big), 256):
        pick, x0, y0, x1, y1 = _blocks(xs, ys, big[at : at + 256], left, top, right, bottom)
        for of in range(0, len(pick), (1 << 20) // (BLOCK * BLOCK)):
            now = slice(of, of + (1 << 20) // (BLOCK * BLOCK))
            _rasterize_batch(pts, depth, faces, shown[pick[now]], x0[now], y0[now], x1[now], y1[now], BLOCK, zbuf, fbuf)
    done = ~small
    for size in BATCHED:
        batch = ~done & (tile <= size)
        if not batch.any():
            continue
        done |= batch
        # A chunk at a time, so a million small triangles never holds more than a few
        # million samples at once.
        rows, chunk = np.nonzero(batch)[0], (1 << 20) // (size * size)
        for at in range(0, len(rows), chunk):
            pick = rows[at : at + chunk]
            _rasterize_batch(pts, depth, faces, shown[pick], left[pick], top[pick], right[pick], bottom[pick], size, zbuf, fbuf)
    return zbuf, fbuf


def _blocks(xs, ys, rows, left, top, right, bottom):
    """The boxes of these triangles cut into BLOCK-pixel squares, without those a triangle
    does not reach: (triangle, first x, first y, last x, last y). A long thin triangle leaves
    nearly all of its box empty, and a big assembly's walls are thousands of them."""
    across = (right[rows] - left[rows]) // BLOCK + 1
    count = across * ((bottom[rows] - top[rows]) // BLOCK + 1)
    of = np.repeat(np.arange(len(rows)), count)
    n = np.arange(count.sum()) - np.repeat(np.cumsum(count) - count, count)
    pick = rows[of]
    x0, y0 = left[pick] + n % across[of] * BLOCK, top[pick] + n // across[of] * BLOCK
    x1, y1 = np.minimum(x0 + BLOCK - 1, right[pick]), np.minimum(y0 + BLOCK - 1, bottom[pick])
    x, y = xs[pick], ys[pick]
    turn = np.sign((x[:, 1] - x[:, 0]) * (y[:, 2] - y[:, 0]) - (y[:, 1] - y[:, 0]) * (x[:, 2] - x[:, 0]))
    reached = np.ones(len(pick), dtype=bool)
    for a, b in ((0, 1), (1, 2), (2, 0)):
        # How far inside this edge the block's best corner is, with a hair of room for rounding.
        dx, dy = (x[:, b] - x[:, a]) * turn, (y[:, b] - y[:, a]) * turn
        best = dx * (np.where(dx > 0, y1, y0) + 0.5 - y[:, a]) - dy * (np.where(dy > 0, x0, x1) + 0.5 - x[:, a])
        reached &= best >= -1e-6 * (np.abs(dx) + np.abs(dy)) * BLOCK
    return pick[reached], x0[reached], y0[reached], x1[reached], y1[reached]


def _rasterize_batch(pts, depth, faces, fis, x0, y0, x1, y1, size, zbuf, fbuf):
    """Draw many triangles that each fit a `size`-pixel tile into the z-buffer at once.

    The same arithmetic per triangle on every pixel of its tile, whatever its size. Where two triangles cover a pixel the nearer one wins, and on an exact
    tie the lower face index, which is what drawing them one at a time in order does.
    """
    w = zbuf.shape[1]
    tri = faces[fis]
    x, y, z = pts[tri, 0][:, :, None, None], pts[tri, 1][:, :, None, None], depth[tri]
    step = np.arange(size)
    gx = (x0[:, None, None] + step[None, None, :]) + 0.5
    gy = (y0[:, None, None] + step[None, :, None]) + 0.5
    w0 = (x[:, 1] - x[:, 0]) * (gy - y[:, 0]) - (y[:, 1] - y[:, 0]) * (gx - x[:, 0])
    w1 = (x[:, 2] - x[:, 1]) * (gy - y[:, 1]) - (y[:, 2] - y[:, 1]) * (gx - x[:, 1])
    w2 = (x[:, 0] - x[:, 2]) * (gy - y[:, 2]) - (y[:, 0] - y[:, 2]) * (gx - x[:, 2])
    area = w0 + w1 + w2
    corner = area[:, 0, 0][:, None, None]
    ahead = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
    behind = (w0 <= 0) & (w1 <= 0) & (w2 <= 0)
    inside = np.where(corner > 0, ahead, behind) & (np.abs(corner) >= 1e-9)
    inside &= (step[None, None, :] <= (x1 - x0)[:, None, None]) & (step[None, :, None] <= (y1 - y0)[:, None, None])
    which, row, col = np.nonzero(inside)
    if not len(which):
        return
    # Only interpolate covered pixels. Empty tiles include edge-on triangles
    # with zero area, and their depth is never read.
    at = (which, row, col)
    gz = (w1[at] * z[which, 0] + w2[at] * z[which, 1] + w0[at] * z[which, 2]) / area[at]
    pixel = (y0[which] + row) * w + (x0[which] + col)
    face = fis[which]
    # Per pixel, the nearest sample and then the lowest face: sorted, the first of each run.
    order = np.lexsort((face, -gz, pixel))
    pixel, gz, face = pixel[order], gz[order], face[order]
    first = np.ones(len(pixel), dtype=bool)
    first[1:] = pixel[1:] != pixel[:-1]
    pixel, gz, face = pixel[first], gz[first], face[first]
    zflat, fflat = zbuf.reshape(-1), fbuf.reshape(-1)
    wins = (gz > zflat[pixel]) | ((gz == zflat[pixel]) & (face < fflat[pixel]))
    zflat[pixel[wins]] = gz[wins]
    fflat[pixel[wins]] = face[wins]


def _draw_lines(color, lines, tones, depth_px, sharp=1):
    """The strokes in their colors, quieter where many of them crowd. What borders the page stays as it is.

    How crowded a spot is gets counted in cells and not in pixels: this is drawn for every build, and a fade needs no more."""
    h, w = lines.shape
    at = np.flatnonzero(lines >= 0)
    if not len(at):
        return
    y, x = np.divmod(at, w)
    cell = round(CROWD_CELL * sharp)
    down, across = -(-h // cell), -(-w // cell)
    spot = (y // cell) * across + x // cell
    solid = depth_px > -np.inf
    lined = _around(np.bincount(spot, minlength=down * across).reshape(down, across) / cell**2)
    filled = _around(solid[cell // 2 :: cell, cell // 2 :: cell], (down, across))
    calm, busy = CROWDED
    much = (1 - (1 - CROWDED_LEAST) * np.clip((lined / np.maximum(filled, 0.15) - calm) / (busy - calm), 0, 1)).reshape(-1)[spot]
    stroke = np.array(tones, dtype=np.uint8)[lines.reshape(-1)[at]]
    flat = color.reshape(-1, 4)
    faint = np.flatnonzero(much < 1)
    # Beside the page, and not beside a small hole that the page shows through.
    faint = faint[(filled.reshape(-1)[spot[faint]] > 0.75) | _inside(solid, y[faint], x[faint], round(3 * sharp))]
    pixel, share = at[faint], much[faint][:, None]
    stroke[faint] = np.rint(flat[pixel, :3] * (1 - share) + stroke[faint] * share)
    flat[at, :3] = stroke
    flat[at, 3] = 255


def _inside(solid, y, x, reach=3):
    """Which of these pixels have the part all round them."""
    h, w = solid.shape
    out = solid[y, x]
    for dy in (-reach, 0, reach):
        for dx in (-reach, 0, reach):
            out = out & solid[np.clip(y + dy, 0, h - 1), np.clip(x + dx, 0, w - 1)]
    return out


def _around(cells, shape=None):
    """The mean of each cell's surroundings, CROWD_REACH to each side. Outside the picture is nothing."""
    size, n = shape or cells.shape, 2 * CROWD_REACH + 1
    total = np.zeros((size[0] + n, size[1] + n))
    total[CROWD_REACH + 1 : CROWD_REACH + 1 + cells.shape[0], CROWD_REACH + 1 : CROWD_REACH + 1 + cells.shape[1]] = cells
    total = total.cumsum(axis=0).cumsum(axis=1)
    return (total[n:, n:] - total[:-n, n:] - total[n:, :-n] + total[:-n, :-n]) / n**2


def _stroke_mask(pts, depth, edges, zbuf, width, scale):
    """Boolean (h, w) of the edge stroke: crease and silhouette samples the z-buffer has in front."""
    return _stroke_lines(pts, depth, edges, np.zeros(len(edges), dtype=np.int16), zbuf, width, scale) >= 0


def _stroke_lines(pts, depth, edges, kind, zbuf, width, scale):
    """(h, w) of the `kind` each stroked pixel has, the highest where some meet, and -1 beside the strokes. All kinds at once,
    because a picture of many things has dozens."""
    h, w = zbuf.shape
    lines = np.full((h, w), -1, dtype=np.int16)
    if not len(edges):
        return lines
    slack = 3.0 / scale
    a, b = edges[:, 0], edges[:, 1]
    pa, pb = pts[a], pts[b]
    # Every edge sampled about once a pixel along its length, all edges in one array.
    n = np.maximum(2, np.ceil(np.hypot(*(pb - pa).T)).astype(np.int64) + 1)
    edge = np.repeat(np.arange(len(edges)), n)
    i = np.arange(n.sum()) - np.repeat(np.cumsum(n) - n, n)
    # np.linspace's own arithmetic, so a sample lands on the same pixel the per-edge version put it on.
    t = i * (1.0 / (n[edge] - 1))
    t[i == n[edge] - 1] = 1.0
    ix = np.clip((pa[edge, 0] + (pb[edge, 0] - pa[edge, 0]) * t).astype(np.int64), 0, w - 1)
    iy = np.clip((pa[edge, 1] + (pb[edge, 1] - pa[edge, 1]) * t).astype(np.int64), 0, h - 1)
    z = depth[a][edge] + (depth[b][edge] - depth[a][edge]) * t
    keep = z >= zbuf[iy, ix] - slack
    pixel, on = iy[keep] * w + ix[keep], kind[edge[keep]]
    flat = lines.reshape(-1)
    for one in np.unique(on):  # upwards, so the highest stays
        flat[pixel[on == one]] = one
    thin = lines.copy()
    r = int(np.ceil(width / 2))
    for dx in range(-r, r + 1):
        for dy in range(-r, r + 1):
            if dx * dx + dy * dy > (width / 2) ** 2 + 0.25 or not (dx or dy):
                continue
            to = lines[max(dy, 0) : h + min(dy, 0), max(dx, 0) : w + min(dx, 0)]
            np.maximum(to, thin[max(-dy, 0) : h + min(-dy, 0), max(-dx, 0) : w + min(-dx, 0)], out=to)
    return lines


class Shot:
    """(node name, mesh) pairs to draw, in place of a GLB of them."""

    def __init__(self, meshes):
        self.meshes = list(meshes)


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

    parts, context, paint, sculpted, glass, sheets, around = [], [], [], [], [], [], []
    loaded = None if isinstance(glb_bytes, Shot) else trimesh.load(io.BytesIO(glb_bytes), file_type="glb", process=False)
    if loaded is None:
        for name, mesh in glb_bytes.meshes:
            if not len(mesh.faces):
                continue
            if "picture" in mesh.metadata:
                sheets.append((np.array(mesh.vertices, dtype=np.float64), mesh.metadata["picture"]))
                continue
            # As a GLB would hold them, so the picture is the same either way.
            parts.append(trimesh.Trimesh(np.asarray(mesh.vertices, dtype=np.float32), mesh.faces, process=False))
            paint.append(np.tile(_paint_of(name), (len(mesh.faces), 1)))
            sculpted.append(np.full(len(mesh.faces), bool(mesh.metadata.get("sculpted"))))
    elif isinstance(loaded, trimesh.Scene):
        worn = tints.worn(tints.surfaces(loaded))
        for node in loaded.graph.nodes_geometry:
            transform, geom_name = loaded.graph[node]
            geom = loaded.geometry.get(geom_name)
            if not isinstance(geom, trimesh.Trimesh) or not len(geom.faces):
                continue
            look = (geom.metadata.get("look") or {}) if scene else {}
            if look and callable(scene) and not all(scene(row.get("name") or "") for row in geom.metadata.get("placed") or ()):
                look = {}
            if look.get("clear"):
                own = _paint_of(geom_name)
                glass.append((geom.copy().apply_transform(transform), _hex(look["color"]) if "color" in look else own if own[0] >= 0 else np.array(GHOST)))
                continue
            if look:
                parts.append(geom.copy().apply_transform(transform))
                paint.append(np.tile(_hex(look["color"]), (len(geom.faces), 1)))
                around.append((sum(len(p.faces) for p in parts[:-1]), len(geom.faces)))
                sculpted.append(np.zeros(len(geom.faces), dtype=bool))
                continue
            if geom_name.split("@")[0] == "context":
                context.append(geom.copy().apply_transform(transform))
                continue
            parts.append(geom.copy().apply_transform(transform))
            paint.append(np.tile(_paint_of(worn.get(geom_name, geom_name)), (len(geom.faces), 1)))
            sculpted.append(np.full(len(geom.faces), bool(geom.metadata.get("sculpted"))))
    elif isinstance(loaded, trimesh.Trimesh):
        parts.append(loaded)
    if not parts and glass:
        parts = [glass.pop(0)[0]]
    if not parts:
        raise Unrenderable("no geometry to draw")
    mesh = parts[0] if len(parts) == 1 else trimesh.util.concatenate(parts)
    if len(parts) > 1:
        _spent(*parts)
    if not len(mesh.faces):
        raise Unrenderable("no geometry to draw")
    ghost = None if not context else (context[0] if len(context) == 1 else trimesh.util.concatenate(context))
    # The exporter splits vertices at face boundaries (crisp normals in the
    # viewer); creases and silhouettes are only findable once they are welded.
    mesh.merge_vertices()
    if paint and any((p != OWN).any() for p in paint):
        mesh.metadata["paint"] = np.concatenate(paint)
    if any(s.any() for s in sculpted):
        mesh.metadata["sculpted"] = np.concatenate(sculpted)
    if ghost is not None:
        ghost.merge_vertices()
    for clear, _ in glass:
        clear.merge_vertices()
    if glass:
        mesh.metadata["glass"] = glass
    if around:  # which faces are only shown, for the side it is looked at from
        mesh.metadata["around"] = np.zeros(len(mesh.faces), dtype=bool)
        for start, many in around:
            mesh.metadata["around"][start:start + many] = True
    if sheets:
        mesh.metadata["sheets"] = sheets
    return mesh, ghost


def _spent(*meshes):
    """Give back what these hold. A mesh points at itself, so it otherwise waits for the
    garbage collector, and the pages of a big assembly's instructions came to 5 GB of them."""
    for mesh in meshes:
        if mesh is not None:
            mesh._cache.clear()
            mesh._data.clear()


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


def _round_tones(color, mesh, normals, paint, pts, face_px):
    """Let the border between two tones run through the triangles of a curved surface. By whole triangles it had teeth:
    a bowl's wall looked as if dark splinters stuck in it."""
    if not len(mesh.face_adjacency):
        return
    import trimesh

    faces, tones = np.asarray(mesh.faces, dtype=np.int64), _tones(normals)
    pairs = np.asarray(mesh.face_adjacency)
    pairs = pairs[np.asarray(mesh.face_adjacency_angles) < np.radians(ROUND_DEG)]
    split = pairs[tones[pairs[:, 0]] != tones[pairs[:, 1]]]
    if not len(split):
        return
    # Only what is near such a border: the triangles that touch it, and those around them for how the surface bends there.
    near = np.zeros(len(pts), dtype=bool)
    near[faces[split]] = True
    touching = near[faces].any(axis=1)
    near[faces[touching]] = True
    curved = np.flatnonzero(near[faces].any(axis=1))
    place = np.full(len(faces), -1)
    place[curved] = np.arange(len(curved))
    pairs = place[pairs]
    # Each surface by itself, so a sharp rim doesn't bend the wall below it.
    surface = trimesh.graph.connected_component_labels(pairs[(pairs >= 0).all(axis=1)], node_count=len(curved))
    _, corner = np.unique(surface.repeat(3).astype(np.int64) * len(pts) + faces[curved].ravel(), return_inverse=True)
    corner = corner.reshape(-1)
    # Each triangle counts by its angle at the corner, or a flat wall in two triangles would pull twice as hard as one in one.
    corners = np.asarray(mesh.vertices)[faces[curved]]
    sides = np.roll(corners, -1, axis=1) - corners
    sides /= np.maximum(np.linalg.norm(sides, axis=2), 1e-12)[..., None]
    angle = np.arccos(np.clip(-(sides * np.roll(sides, 1, axis=1)).sum(axis=2), -1, 1))
    weights = (normals[curved][:, None] * angle[..., None]).reshape(-1, 3)
    bent = np.stack([np.bincount(corner, weights[:, i]) for i in range(3)], axis=1)
    bent = (bent / np.maximum(np.linalg.norm(bent, axis=1), 1e-12)[:, None])[corner].reshape(-1, 3, 3)
    crossed = touching[curved] & (_tones(bent.reshape(-1, 3)).reshape(-1, 3) != tones[curved, None]).any(axis=1)
    row = np.full(len(faces) + 1, -1)
    row[curved[crossed]] = np.flatnonzero(crossed)
    at = np.flatnonzero(row[face_px.reshape(-1)] >= 0)
    if not len(at):
        return
    face = face_px.reshape(-1)[at]
    y, x = np.divmod(at, face_px.shape[1])
    a, b, c = (pts[faces[face, i]] for i in range(3))
    ab, ac, ap = b - a, c - a, np.stack([x + 0.5, y + 0.5], axis=1) - a
    area = ab[:, 0] * ac[:, 1] - ab[:, 1] * ac[:, 0]
    area = np.where(np.abs(area) < 1e-9, 1e-9, area)
    v = (ap[:, 0] * ac[:, 1] - ap[:, 1] * ac[:, 0]) / area
    w = (ab[:, 0] * ap[:, 1] - ab[:, 1] * ap[:, 0]) / area
    way = np.einsum("ij,ijk->ik", np.stack([1 - v - w, v, w], axis=1), bent[row[face]])
    way /= np.maximum(np.linalg.norm(way, axis=1), 1e-12)[:, None]
    color.reshape(-1, 4)[at, :3] = _colors(way, None if paint is None else paint[face])


def _tones(normals):
    """Which of the five tones: front, side, top, chamfer, under."""
    nz = normals[:, 2]
    tones = np.where(-normals[:, 1] >= normals[:, 0], 0, 1)
    tones = np.where(nz > 0.85, 2, tones)
    tones = np.where((nz <= 0.85) & (nz > 0.3), 3, tones)
    return np.where(nz < -0.3, 4, tones)


def _colors(normals, paint=None):
    """One tone per face, chosen by where the face points, in the color of its body."""
    tones = _tones(normals)
    lut = np.array([FRONT, SIDE, TOP, CHAMFER, UNDER], dtype=np.uint8)
    out = lut[tones].astype(np.float64)
    if paint is not None:
        text = paint[:, 0] == TEXT
        out[text] = np.array(TEXT_TONES, dtype=np.float64)[tones[text]]
        own = paint[:, 0] >= 0
        out[own] = paint[own] * np.array(SHADES)[tones[own]][:, None]
    return np.clip(np.round(out), 0, 255).astype(np.uint8)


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


def _strokes(mesh, visible, paint, page=None):
    """(edges, the line each is drawn in, the lines' colors): each piece's in its own, and the darkest line last, which wins
    where two pieces meet. A lighter one would put a halo round a black panel in a white case."""
    if paint is None:
        edges = _stroked_edges(mesh, visible)
        return edges, np.zeros(len(edges), dtype=np.int16), [EDGE]
    edges, owner = _edges_and_faces(mesh, visible)
    tones, kind = np.unique((paint[owner].astype(np.int64) + 2) @ (1 << 18, 1 << 9, 1), return_inverse=True)
    rows = [np.array([tone >> 18, tone >> 9 & 511, tone & 511]) - 2 for tone in tones]
    lines = [_line_of(row, page) for row in rows]
    order = sorted(range(len(lines)), key=lambda i: -_light(lines[i]))
    place = np.empty(len(order), dtype=np.int16)
    place[order] = np.arange(len(order))
    return edges, place[kind.reshape(-1)], [lines[i] for i in order]


def _stroked_edges(mesh, visible):
    """(k, 2) vertex pairs of the edges to stroke."""
    return np.unique(_edges_and_faces(mesh, visible)[0], axis=0)


def _edges_and_faces(mesh, visible):
    """The edges to stroke, as vertex pairs, and a face each one is seen on: a crease sharper than EDGE_ANGLE_DEG
    between two visible faces, or a silhouette (one face towards the eye, the other away)."""
    if not len(mesh.face_adjacency):
        return np.zeros((0, 2), dtype=np.int64), np.zeros(0, dtype=np.int64)
    pairs = np.asarray(mesh.face_adjacency)
    edges = np.asarray(mesh.face_adjacency_edges)
    angles = np.degrees(np.asarray(mesh.face_adjacency_angles))
    a_vis = visible[pairs[:, 0]]
    b_vis = visible[pairs[:, 1]]
    sharp = (angles > EDGE_ANGLE_DEG) & a_vis & b_vis
    # A sculpted surface's creases are texture: stroked, they read as scratches.
    sculpted = mesh.metadata.get("sculpted")
    if sculpted is not None and len(sculpted) == len(mesh.faces):
        sharp &= ~(sculpted[pairs[:, 0]] | sculpted[pairs[:, 1]])
    silhouette = a_vis != b_vis
    seen = sharp | silhouette
    return np.sort(edges[seen], axis=1), np.where(a_vis, pairs[:, 0], pairs[:, 1])[seen]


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

    zlib and struct rather than an imaging library, because this module has to
    stay importable without OCCT or Pillow in the environment.
    """
    array = np.ascontiguousarray(array, dtype=np.uint8)
    h, w, channels = array.shape
    color_type = {3: 2, 4: 6}.get(channels)
    if color_type is None:
        raise ValueError(f"expected 3 or 4 channels, got {channels}")
    raw = array.reshape(h, w * channels)
    body = zlib.compress(_scanlines(raw), 9)
    header = struct.pack(">IIBBBBB", w, h, 8, color_type, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + _chunk(b"IHDR", header) + _chunk(b"IDAT", body) + _chunk(b"IEND", b"")


def _chunk(kind, data):
    return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data) & 0xFFFFFFFF)


def _scanlines(raw):
    """The IDAT payload: every row prefixed by filter byte 0.

    Per-row adaptive filtering was measured and dropped. On flat-shaded art the
    long runs of one tone are what zlib is good at, and Sub or Paeth breaks
    every run into deltas: the notch composite came out 33% larger with the
    usual minimum-sum heuristic than with plain zeros.
    """
    return b"".join(b"\x00" + raw[y].tobytes() for y in range(raw.shape[0]))
