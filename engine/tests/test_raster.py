"""The flat-shaded renderer, asserted on pixels rather than on file size."""

import base64
import struct
import zlib

import numpy as np
import pytest
import trimesh

from nurb import raster, zbuffer


def _glb(*geoms):
    scene = trimesh.Scene()
    for name, mesh in geoms:
        scene.add_geometry(mesh, node_name=name, geom_name=name)
    return scene.export(file_type="glb")


def _split_faces(mesh):
    """What the engine's exporter does: one vertex per face corner, for crisp normals."""
    return trimesh.Trimesh(vertices=mesh.vertices[mesh.faces].reshape(-1, 3), faces=np.arange(len(mesh.faces) * 3).reshape(-1, 3), process=False)


def _box_glb(extents=(40, 30, 20)):
    box = trimesh.creation.box(extents=extents)
    box.apply_translation([0, 0, extents[2] / 2])
    return _glb(("part", _split_faces(box)))


def _cradle_glb():
    tray = trimesh.creation.box(extents=(60, 60, 8))
    tray.apply_translation([0, 0, 4])
    speaker = trimesh.creation.cylinder(radius=20, height=80)
    speaker.apply_translation([0, 0, 48])
    return _glb(("part@cradle@0", tray), ("context", speaker))


def _rails_glb():
    base = trimesh.creation.box(extents=(100, 40, 5))
    base.apply_translation([0, 0, 2.5])
    parts = [base]
    for y in (-12, 12):
        rail = trimesh.creation.box(extents=(100, 6, 10))
        rail.apply_translation([0, y, 10])
        parts.append(rail)
    return _glb(("part", trimesh.util.concatenate(parts)))


def _ihdr(png):
    assert png[:8] == b"\x89PNG\r\n\x1a\n"
    assert png[12:16] == b"IHDR"
    w, h, depth, color_type = struct.unpack(">IIBB", png[16:26])
    return w, h, depth, color_type


def _tones(image):
    rgb = image[..., :3] if image.shape[2] == 4 else image
    flat = rgb.reshape(-1, 3)
    if image.shape[2] == 4:
        flat = flat[image[..., 3].reshape(-1) > 250]
    return {tuple(int(c) for c in row) for row in flat}


def test_png_is_transparent_at_the_asked_size():
    png = raster.render(_box_glb(), width=200, height=120)
    assert _ihdr(png) == (200, 120, 8, 6)


def test_a_box_paints_the_palette_and_a_darker_stroke():
    image = raster.frame(_box_glb(), width=240, height=160)
    tones = _tones(image)
    for tone in (raster.TOP, raster.FRONT, raster.SIDE):
        assert tone in tones
    assert raster.SHADOW in tones
    assert raster.EDGE in tones
    assert sum(raster.EDGE) < sum(raster.SIDE)


def test_context_is_a_ghost_in_looks_and_absent_from_render():
    plain = raster.frame(_cradle_glb(), width=240, height=160, ghost=False)
    ghosted = raster.frame(_cradle_glb(), width=240, height=160, ghost=True)
    assert not (ghosted == plain).all()
    # The ghost's own alpha shows wherever it hangs over empty space.
    over_nothing = (plain[..., 3] == 0) & (ghosted[..., 3] > 0)
    assert over_nothing.any()
    alphas = ghosted[..., 3][over_nothing]
    # Modal, not maximum: the ghost's own edge stroke is darker on purpose.
    assert np.bincount(alphas).argmax() == round(raster.GHOST_ALPHA * 255)


def test_an_assembly_piece_paints_by_the_name_before_its_part():
    assert (raster._paint_of("text@sign@2") == raster._paint_of("text")).all()
    assert (raster._paint_of("color-ff0000-2@sign@2") == raster._paint_of("color-ff0000-0")).all()
    assert (raster._paint_of("part@sign@2") == raster._paint_of("part")).all()


def test_glb_without_triangles_is_unrenderable():
    cloud = trimesh.Scene(trimesh.PointCloud(np.zeros((3, 3)))).export(file_type="glb")
    with pytest.raises(raster.Unrenderable):
        raster.render(cloud)


def test_garbage_bytes_raise():
    with pytest.raises(Exception):
        raster.render(b"not a glb at all")


def test_the_same_glb_renders_the_same_bytes():
    glb = _box_glb()
    assert raster.render(glb, width=160, height=120) == raster.render(glb, width=160, height=120)


def test_a_sharper_picture_is_the_same_picture():
    """With twice the pixels its lines have twice as many, so shown at one size they are as thick as before."""
    glb = _rails_glb()
    plain, fine = raster.frame(glb, width=320, height=200), raster.frame(glb, width=640, height=400, sharp=2)
    ink = lambda image: (np.abs(image[..., :3].astype(int) - raster.EDGE).max(axis=2) < 30).mean()  # noqa: E731
    assert fine.shape == (400, 640, 4) and abs(ink(fine) / ink(plain) - 1) < 0.3
    assert ink(raster.frame(glb, width=640, height=400)) < 0.7 * ink(plain), "which it isn't by itself"


def test_rails_do_not_paint_over_the_top_face():
    """The z-buffer regression: a far rail's sliver must not cover the near rail."""
    glb = _rails_glb()
    mesh, _ = raster._split(glb)
    width, height = 320, 200
    image = raster.frame(glb, raster.VIEW, width=width, height=height, ghost=False)
    ss = raster.SUPERSAMPLE
    project, _ = raster._camera(np.asarray(mesh.vertices), raster.VIEW / np.linalg.norm(raster.VIEW), width * ss, height * ss)
    for x in (-30.0, 0.0, 30.0):
        # The near rail's front face (y = -15) and its top face (z = 15).
        for point, tone in (((x, -15.0, 10.0), raster.FRONT), ((x, -12.0, 15.0), raster.TOP)):
            pts, _ = project([point])
            px, py = int(pts[0, 0] / ss), int(pts[0, 1] / ss)
            assert tuple(int(c) for c in image[py, px, :3]) == tone, f"{point} painted {image[py, px, :3]}"


def test_named_views_come_back_in_order():
    out = raster.looks(_box_glb(), list(raster.VIEWS), width=160, height=120)
    assert list(out) == ["iso", "back", "top", "under", "front"]
    assert all(_ihdr(png) == (160, 120, 8, 6) for png in out.values())


def test_under_has_no_shadow_and_back_differs_from_iso():
    frames = {name: raster.frame(_box_glb(), name, width=160, height=120, ghost=False) for name in raster.VIEWS}
    assert raster.SHADOW not in _tones(frames["under"])
    assert raster.SHADOW in _tones(frames["iso"])
    assert not (frames["back"] == frames["iso"]).all()


def test_unknown_view_is_refused():
    with pytest.raises(ValueError, match="unknown view 'side'"):
        raster.looks(_box_glb(), ["iso", "side"])


def test_a_cut_removes_the_half_above_the_plane():
    glb = _box_glb()
    mesh, _ = raster._split(glb)
    kept, cap_normal = raster._sliced(mesh, ("z", 10.0), raster.VIEW)
    assert kept.bounds[1][2] == pytest.approx(10.0)
    assert tuple(cap_normal) == (0.0, 0.0, 1.0)
    whole = raster.frame(glb, "iso", width=200, height=140, ghost=False)
    half = raster.frame(glb, "iso", width=200, height=140, ghost=False, cut=("z", 10.0))
    assert not (half == whole).all()
    # Looking straight down into the cut still finds a lid: the cap.
    lid = raster.frame(glb, "top", width=200, height=140, ghost=False, cut=("z", None))
    assert raster.TOP in _tones(lid)


def _decode_png(png):
    """The pixels back out of an encode_png file: one zlib stream, filter 0 on every row."""
    w, h, depth, color_type = _ihdr(png)
    channels = {2: 3, 6: 4}[color_type]
    idat = b""
    pos = 8
    while pos < len(png):
        length = struct.unpack(">I", png[pos : pos + 4])[0]
        kind = png[pos + 4 : pos + 8]
        if kind == b"IDAT":
            idat += png[pos + 8 : pos + 8 + length]
        pos += 12 + length
    rows = np.frombuffer(zlib.decompress(idat), dtype=np.uint8).reshape(h, 1 + w * channels)
    assert (rows[:, 0] == 0).all()
    return rows[:, 1:].reshape(h, w, channels)


def test_the_composite_is_the_four_views_in_order_under_their_labels():
    glb = _box_glb()
    tw, th = 200, 130
    png = raster.composite(glb, tile=(tw, th))
    pixels = _decode_png(png)
    strip = (pixels.shape[0] - 1) // 2 - th
    assert strip > 0 and pixels.shape[1] == tw * 2 + 1
    for i, name in enumerate(raster.PART):
        y = (i // 2) * (th + strip + 1)
        x = (i % 2) * (tw + 1)
        expected = raster._flatten(raster.frame(glb, name, width=tw, height=th, ghost=False))
        assert (pixels[y + strip : y + strip + th, x : x + tw] == expected).all(), name
        label = pixels[y : y + strip, x : x + tw]
        assert (label == raster.LABEL).all(axis=2).any(), f"no {name} label"
    # The four quadrants are four different pictures.
    frames = [raster._flatten(raster.frame(glb, n, width=tw, height=th, ghost=False)) for n in raster.PART]
    assert all(not (a == b).all() for k, a in enumerate(frames) for b in frames[k + 1 :])
    for corner in (pixels[0, 0], pixels[0, -1], pixels[-1, 0], pixels[-1, -1]):
        assert tuple(corner) == raster.PAPER
    assert len(base64.b64encode(png)) < 80_000


def test_encode_png_takes_rgb_and_rgba():
    rgb = np.zeros((4, 6, 3), dtype=np.uint8)
    rgba = np.zeros((4, 6, 4), dtype=np.uint8)
    assert _ihdr(raster.encode_png(rgb)) == (6, 4, 8, 2)
    assert _ihdr(raster.encode_png(rgba)) == (6, 4, 8, 6)
    with pytest.raises(ValueError):
        raster.encode_png(np.zeros((4, 6, 2), dtype=np.uint8))


def test_encode_png_round_trips_through_zlib():
    import zlib

    array = np.random.default_rng(0).integers(0, 255, (5, 7, 3), dtype=np.uint8)
    png = raster.encode_png(array)
    start = 8 + 25
    length = struct.unpack(">I", png[start : start + 4])[0]
    raw = zlib.decompress(png[start + 8 : start + 8 + length])
    stride = 7 * 3 + 1
    rows = np.frombuffer(raw, dtype=np.uint8).reshape(5, stride)
    assert (rows[:, 0] == 0).all()
    assert (rows[:, 1:].reshape(5, 7, 3) == array).all()


def test_a_cut_past_the_part_says_where_the_part_is():
    with pytest.raises(raster.Unrenderable, match=r"z=40 misses the part, which spans z -?0 to 20"):
        raster.render(_box_glb(), cut=("z", 40.0))


def test_shadowless_preview_preserves_silhouette_coverage():
    image = raster.frame(_box_glb(), width=240, height=160, ghost=False, shadow=None)
    assert raster.SHADOW not in _tones(image)
    alpha = image[..., 3]
    assert alpha.min() == 0 and alpha.max() == 255
    assert np.any((alpha > 0) & (alpha < 255))


def test_a_dark_ground_gets_a_dark_shadow():
    image = raster.frame(_box_glb(), width=240, height=160, ghost=False, shadow=raster.SHADOW_DARK)
    tones = _tones(image)
    assert raster.SHADOW_DARK in tones
    assert raster.SHADOW not in tones


def _sphere_glb(name="part"):
    sphere = trimesh.creation.icosphere(subdivisions=5, radius=20)
    sphere.apply_translation([0, 0, 20])
    return _glb((name, _split_faces(sphere)))


def test_a_mesh_over_the_budget_is_drawn_coarser_rather_than_refused(monkeypatch):
    whole = raster.frame(_sphere_glb(), width=240, height=160, ghost=False)
    # 20,480 triangles against a budget of 2,000 stands in for a machine's assembly.
    monkeypatch.setattr(raster, "MAX_FACES", 2000)
    coarse = raster.frame(_sphere_glb(), width=240, height=160, ghost=False)
    # The part's tones are orange; the shadow under it is not.
    part = lambda image: (image[..., 3] == 255) & (image[..., 0].astype(int) > image[..., 2].astype(int) + 0x40)
    assert part(coarse).sum() == pytest.approx(part(whole).sum(), rel=0.03)


def test_coarsening_keeps_a_body_in_its_own_color(monkeypatch):
    monkeypatch.setattr(raster, "MAX_FACES", 2000)
    tones = _tones(raster.frame(_sphere_glb("color-1e90ff-0"), width=240, height=160, ghost=False))
    blue = {tone for tone in tones if tone[2] > tone[0]}
    assert len(blue) >= 3
    assert raster.TOP not in tones and raster.FRONT not in tones


def test_scenery_over_the_budget_is_coarsened_before_the_part(monkeypatch):
    monkeypatch.setattr(raster, "MAX_FACES", 2000)
    part, scenery = raster._split(_glb(
        ("part", trimesh.creation.icosphere(subdivisions=3, radius=5)),
        ("context", trimesh.creation.icosphere(subdivisions=5, radius=60)),
    ))
    drawn, ghost = raster._within_budget(part, scenery, raster._direction("iso"), 480, 320)
    assert len(drawn.faces) == len(part.faces) == 1280
    assert ghost is None or len(drawn.faces) + len(ghost.faces) <= 2000
    # And the picture still comes out, ghost and all.
    assert (raster.frame(_glb(("part", part), ("context", scenery)), width=240, height=160)[..., 3] == 255).any()


@pytest.mark.parametrize("glb", [_sphere_glb, _rails_glb, _cradle_glb])
def test_batched_triangles_paint_the_same_pixels_as_one_at_a_time(glb, monkeypatch):
    batched = raster.frame(glb(), width=240, height=160)
    # No tile is size zero, so every triangle goes through the loop.
    monkeypatch.setattr(zbuffer, "BATCHED", (0,))
    assert (raster.frame(glb(), width=240, height=160) == batched).all()


def _painted_width(frame):
    cols = np.nonzero((frame < 200).any(axis=2).any(axis=0))[0]
    return cols.max() - cols.min()


def test_a_turntable_holds_its_framing_while_the_part_turns():
    # Framed per frame, a long bar would fill the picture side on and end on alike.
    bar = _box_glb(extents=(100, 10, 10))
    frames = raster.turntable(bar, frames=8, width=240, height=180)
    assert len(frames) == 8 and all(f.shape == (180, 240, 3) for f in frames)
    widths = [_painted_width(f) for f in frames]
    assert min(widths) < max(widths) / 2


def test_a_turntable_keeps_a_body_in_its_own_color():
    for frame in raster.turntable(_sphere_glb("color-1e90ff-0"), frames=4, width=240, height=160):
        tones = _tones(frame)
        assert any(b > r + 60 for r, _, b in tones)
        assert raster.TOP not in tones and raster.FRONT not in tones


def test_a_turntable_coarsens_a_big_mesh_once_for_the_whole_turn(monkeypatch):
    monkeypatch.setattr(raster, "MAX_FACES", 2000)
    calls = []
    coarsened = raster._coarsened
    monkeypatch.setattr(raster, "_coarsened", lambda mesh, cell: calls.append(cell) or coarsened(mesh, cell))
    raster.turntable(_sphere_glb(), frames=6, width=240, height=160)
    once = len(calls)
    calls.clear()
    raster.turntable(_sphere_glb(), frames=12, width=240, height=160)
    assert once and len(calls) == once


def test_the_turntable_gif_loops_every_frame():
    import io

    from PIL import Image

    from nurb import turntable

    data = turntable.gif(_box_glb())
    image = Image.open(io.BytesIO(data))
    assert data[:6] == b"GIF89a"
    assert image.size == turntable.SIZE and image.n_frames == turntable.FRAMES
    assert image.info["loop"] == 0 and image.info["duration"] == turntable.FRAME_MS


def test_box_filter_preserves_flat_blocks_and_weights_mixed_alpha():
    image = np.array([
        [[22, 33, 44, 255], [22, 33, 44, 255], [255, 0, 0, 255], [0, 255, 0, 85]],
        [[22, 33, 44, 255], [22, 33, 44, 255], [0, 0, 255, 0], [0, 0, 255, 0]],
    ], dtype=np.uint8)
    assert raster._halve(image).tolist() == [[[22, 33, 44, 255], [191, 64, 0, 85]]]
    image[..., 3] = 0
    assert not raster._halve(image).any()


def alone(pts, depth, faces, w, h):
    """Each triangle on every pixel of the picture, in order: what `_rasterize` has to match."""
    zbuf, fbuf = np.full((h, w), -np.inf), np.full((h, w), -1, dtype=np.int64)
    gx, gy = np.arange(w)[None, :] + 0.5, np.arange(h)[:, None] + 0.5
    for fi, face in enumerate(faces):
        (x, y), z = pts[face].T, depth[face]
        w0 = (x[1] - x[0]) * (gy - y[0]) - (y[1] - y[0]) * (gx - x[0])
        w1 = (x[2] - x[1]) * (gy - y[1]) - (y[2] - y[1]) * (gx - x[1])
        w2 = (x[0] - x[2]) * (gy - y[2]) - (y[0] - y[2]) * (gx - x[2])
        area = w0 + w1 + w2
        if abs(area[0, 0]) < 1e-9:
            continue
        inside = (w0 >= 0) & (w1 >= 0) & (w2 >= 0) if area[0, 0] > 0 else (w0 <= 0) & (w1 <= 0) & (w2 <= 0)
        gz = (w1 * z[0] + w2 * z[1] + w0 * z[2]) / area
        nearer = inside & (gz > zbuf)
        zbuf[nearer], fbuf[nearer] = gz[nearer], fi
    return zbuf, fbuf


@pytest.mark.parametrize("kind", ["any", "slivers", "specks", "on the middles", "past the edges"])
def test_triangles_drawn_together_paint_what_each_would_alone(kind):
    """Big ones are cut into blocks and ones that cover no pixel are dropped, and neither shows."""
    rng = np.random.default_rng(7)
    w, h, n = 150, 110, 120
    pts = rng.uniform(0, (w, h), (n * 3, 2))
    if kind == "slivers":
        pts[1::3] = pts[0::3] + rng.uniform(-90, 90, (n, 2))
        pts[2::3] = pts[1::3] + rng.uniform(-0.8, 0.8, (n, 2))
    elif kind == "specks":
        pts[1::3], pts[2::3] = pts[0::3] + rng.uniform(-1.5, 1.5, (n, 2)), pts[0::3] + rng.uniform(-1.5, 1.5, (n, 2))
    elif kind == "on the middles":  # edges and corners exactly through the point a pixel is painted by
        pts = np.floor(pts) + 0.5
    elif kind == "past the edges":
        pts = (pts - (w / 2, h / 2)) * 3
    depth, faces = rng.uniform(-5, 5, n * 3), np.arange(n * 3).reshape(-1, 3)
    faces = np.concatenate([faces, faces[:5]])  # the same triangle twice: the first keeps its pixels
    zbuf, fbuf = raster._rasterize(pts, depth, faces, np.ones(len(faces), dtype=bool), w, h)
    want, face = alone(pts, depth, faces, w, h)
    assert (fbuf == face).all() and (fbuf >= 0).any()
    np.testing.assert_allclose(zbuf, want, atol=1e-9)


def test_a_round_part_throws_no_larger_shadow_than_a_box_does():
    def beside(mesh):
        """How much of the picture is shadow, for each pixel of the part."""
        glb = trimesh.Scene(mesh).export(file_type="glb")
        with_it, without = (raster.frame(glb, "iso", 640, 480, ghost=False, shadow=shadow)[..., 3] > 0 for shadow in (raster.SHADOW, None))
        return with_it.sum() / without.sum() - 1

    assert 0 < beside(trimesh.creation.cylinder(50, 30)) < beside(trimesh.creation.box((100, 100, 30)))


def test_the_whole_shadow_is_on_the_picture():
    """A long, narrow part throws one far past its own ends, and a picture for a link is wide and low."""
    glb = trimesh.Scene(trimesh.creation.box(extents=(20, 2000, 2))).export(file_type="glb")
    alpha = raster.frame(glb, "iso", 1200, 630, ghost=False)[..., 3]
    assert not (alpha[0].any() or alpha[-1].any() or alpha[:, 0].any() or alpha[:, -1].any())


def test_each_piece_has_edges_of_its_own_and_the_darker_line_wins_where_two_meet():
    def box(x, name):
        mesh = trimesh.creation.box((20, 20, 20))
        mesh.apply_translation((x, 0, 0))
        return name, mesh

    drawn = lambda *names: _tones(raster.frame(raster.Shot([box(20 * i, name) for i, name in enumerate(names)]), width=240, height=160, shadow=None))  # noqa: E731
    white, green, black = "color-f2f1ec-0", "color-2fb463-0", "color-1b1c1f-0"
    assert (0x79, 0x78, 0x76) in drawn(white) and (0x17, 0x5A, 0x31) in drawn(green)
    assert raster.EDGE not in drawn(white, green, black) and raster.EDGE in drawn(white, "part")
    # A darker line on black would not be seen.
    lighter = (88, 89, 91)
    assert lighter in drawn(black)
    edges, kind, lines = raster._strokes(mesh := raster._split(raster.Shot([box(0, white), box(20, black)]))[0], mesh.face_normals @ raster.VIEW > 0, mesh.metadata["paint"])
    assert lines == [(0x79, 0x78, 0x76), lighter] and set(kind) == {0, 1} and len(edges) == len(kind)


def test_lines_are_quieter_where_they_crowd_and_not_at_the_outline():
    ribs = [("color-f2f1ec-0", trimesh.creation.box((0.5, 20, 20 + i % 2), trimesh.transformations.translation_matrix((i * 0.5, 0, 0)))) for i in range(60)]
    image = raster.frame(raster.Shot(ribs), "top", width=240, height=160, shadow=None)
    row = image[80, image[80, :, 3] > 250, :3].astype(int)
    line = np.array((0x79, 0x78, 0x76))
    assert np.abs(row[:2] - line).sum(axis=1).min() < 60
    assert np.abs(row[20:-20] - line).sum(axis=1).min() > 60


@pytest.mark.parametrize("once", [1 << 22, 500])
def test_depths_are_those_of_the_rasterizer_that_draws(monkeypatch, once):
    """The pictures draw with the one, and the steps measure with the other: the same pixels, both sides, open shapes and slivers too."""
    monkeypatch.setattr(zbuffer, "AT_ONCE", once)
    rng = np.random.default_rng(3)
    corners = rng.uniform(-20, 140, (300, 1, 3)) + rng.normal(0, 1, (300, 3, 3)) * rng.choice([0.5, 5, 40], (300, 1, 1))
    corners[:60] = corners[:60].round()  # edges that run right through the middle of pixels, or along them
    corners[:30] += 0.5
    points, faces, every = corners.reshape(-1, 3), np.arange(900).reshape(-1, 3), np.ones(300, dtype=bool)
    low, high = zbuffer.depths(corners[:, :, 0], corners[:, :, 1], corners[:, :, 2], 90, 120)
    assert np.allclose(high.reshape(90, 120), zbuffer._rasterize(points[:, :2], points[:, 2], faces, every, 120, 90)[0])
    assert np.allclose(low.reshape(90, 120), -zbuffer._rasterize(points[:, :2], -points[:, 2], faces, every, 120, 90)[0])


def test_many_pictures_drawn_in_one_go_are_each_their_own():
    square = np.array([[[0, 0, 1], [4, 0, 1], [4, 4, 1]], [[0, 0, 1], [4, 4, 1], [0, 4, 1]]], dtype=float)
    both = np.concatenate([square, square * (0.5, 0.5, 7)])
    low, high = zbuffer.depths(*both.transpose(2, 0, 1), np.array([4, 4, 2, 2]), np.array([4, 4, 3, 3]), np.array([0, 0, 16, 16]), 22)
    assert (high[:16] == 1).all() and high[16:].tolist() == [7, 7, -np.inf] * 2 and (low[:16] == 1).all()
