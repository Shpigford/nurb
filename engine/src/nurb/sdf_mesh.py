"""Marching tetrahedra and surface cleanup for distance fields."""

import numpy as np
import trimesh

from .registry import reject

# Points per batch while the grid is evaluated: enough for numpy to stay fast, few
# enough that a field built from a dozen temporaries stays well under a gigabyte.
BATCH = 100_000

# Grid points over which a mesh refuses: about 40s and 2GB. A part this size wants a
# coarser `detail`.
MOST_POINTS = 120_000_000


# A dense lattice can have far more surface than a solid with the same bounds.
# Each crossing cube produces up to twelve triangles and their working arrays.
MOST_CROSSINGS = 500_000

# A cube's corners numbered x + 2y + 4z, split into six tetrahedra round its long
# diagonal 0-7. Neighbouring cubes split their shared faces the same way, so the
# triangles meet edge to edge and the surface closes.
_TETS = np.array([(0, 1, 3, 7), (0, 1, 5, 7), (0, 2, 3, 7), (0, 2, 6, 7), (0, 4, 5, 7), (0, 4, 6, 7)])
_CORNERS = np.array([(c & 1, (c >> 1) & 1, (c >> 2) & 1) for c in range(8)])


def _grid(fn, low, count, step):
    """The field on every grid point, evaluated a batch of x planes at a time."""
    xs, ys, zs = (low[i] + np.arange(count[i]) * step for i in range(3))
    values = np.empty(tuple(count), float)
    planes = max(1, BATCH // (count[1] * count[2]))
    yy, zz = np.meshgrid(ys, zs, indexing="ij")
    for start in range(0, count[0], planes):
        x = xs[start : start + planes]
        px = np.broadcast_to(x[:, None, None], (len(x), *yy.shape))
        py = np.broadcast_to(yy, px.shape)
        pz = np.broadcast_to(zz, px.shape)
        out = np.asarray(fn(px, py, pz), float)
        values[start : start + len(x)] = np.broadcast_to(out, px.shape)
    return values


def _corners(grid):
    """Eight views of the same grid, one per corner of each cube."""
    x, y, z = grid.shape
    return [grid[i:i + x - 1, j:j + y - 1, k:k + z - 1] for i, j, k in _CORNERS]


def _texture(values, low, step, layers):
    # A clipped pattern can change the sign only within its depth. For
    # interpolation we also need every corner of a cube that already
    # straddles zero, or that could do so after all the layers are applied.
    reach = sum(abs(depth) for _, depth in layers)
    needed = (values >= -reach) & (values <= reach)
    signs = _corners(values < 0)
    corners = _corners(needed)
    possible = np.zeros_like(signs[0])
    for near, inside in zip(corners, signs):
        possible |= near | (inside != signs[0])
    for near in corners:
        near |= possible
    del signs, inside, possible

    nx, ny, nz = values.shape
    planes = max(1, BATCH // (ny * nz))
    for start in range(0, nx, planes):
        i, j, k = np.nonzero(needed[start:start + planes])
        if not len(i):
            continue
        i += start
        points = (low[0] + i * step, low[1] + j * step, low[2] + k * step)
        sample = values[i, j, k]
        for pattern, depth in layers:
            sample -= depth * np.clip(pattern(*points), -1.0, 1.0)
        values[i, j, k] = sample


def triangulate(fn, bounds, step, texture=None):
    low, high = bounds
    if np.any(high <= low):
        reject("this shape is empty: the shapes it intersects do not overlap")
    # Two spare planes past every side, so the surface never touches the edge of the grid.
    low = low - 2 * step
    count = np.ceil((high + 2 * step - low) / step).astype(int) + 1
    if int(np.prod(count)) > MOST_POINTS:
        size = high - low
        reject(f"a {size[0]:.0f} x {size[1]:.0f} x {size[2]:.0f}mm shape at {step:g}mm detail is too many points to mesh: use a coarser detail, {step * (np.prod(count) / MOST_POINTS) ** (1 / 3):.2g}mm or more")
    # The sparse evaluation is only for the grid. Settling the vertices
    # below still needs the full field and its gradient at every vertex.
    base_field, layers = texture or (fn, ())
    values = _grid(base_field, low, count, step)
    if layers:
        _texture(values, low, step, layers)
    values[values == 0] = 1e-9  # a corner exactly on the surface would fold a triangle flat
    edge = np.zeros_like(values, bool)
    edge[[0, -1], :, :] = edge[:, [0, -1], :] = edge[:, :, [0, -1]] = True
    if np.any(values[edge] < 0):
        reject("the shape runs past the box it was meshed in: a custom field's bounds are too small, or a pattern was displaced more than its depth")

    # A cube needs triangles only when its corners disagree.
    nx, ny, nz = count
    corner_inside = _corners(values < 0)
    crossing = np.zeros_like(corner_inside[0])
    for corner in corner_inside[1:]:
        crossing |= corner != corner_inside[0]
    if np.count_nonzero(crossing) > MOST_CROSSINGS:
        reject(f"too much surface to mesh at {step:g}mm detail: use a coarser detail or a simpler pattern")
    cx, cy, cz = np.nonzero(crossing)
    del crossing, corner_inside, edge
    if not len(cx):
        reject("this shape is empty: nothing in it is inside the field")

    flat = values.ravel()
    strides = np.array([ny * nz, nz, 1])
    base = cx * strides[0] + cy * strides[1] + cz * strides[2]
    corner_ids = base[:, None] + (_CORNERS @ strides)[None, :]  # (cubes, 8)

    ids = corner_ids[:, _TETS].reshape(-1, 4)  # (cubes * 6, 4)
    vals = flat[ids]
    ins = vals < 0
    n_in = ins.sum(axis=1)
    keep = (n_in > 0) & (n_in < 4)
    ids, ins, n_in = ids[keep], ins[keep], n_in[keep]
    del vals, keep, corner_ids, base, cx, cy, cz
    # Inside corners first, so each case reads off fixed positions.
    order = np.argsort(~ins, axis=1, kind="stable")
    ids = np.take_along_axis(ids, order, axis=1)
    del order, ins

    def edges(pairs, rows):
        a = ids[rows][:, [p[0] for p in pairs]]
        b = ids[rows][:, [p[1] for p in pairs]]
        return np.minimum(a, b), np.maximum(a, b)

    tri_a, tri_b, tri_in = [], [], []
    one = np.nonzero(n_in == 1)[0]
    three = np.nonzero(n_in == 3)[0]
    two = np.nonzero(n_in == 2)[0]
    for rows, pairs in (
        (one, [(0, 1), (0, 2), (0, 3)]),
        (three, [(3, 0), (3, 1), (3, 2)]),
        (two, [(0, 2), (0, 3), (1, 3)]),
        (two, [(0, 2), (1, 3), (1, 2)]),
    ):
        a, b = edges(pairs, rows)
        tri_a.append(a)
        tri_b.append(b)
        tri_in.append(rows)
    a = np.concatenate(tri_a)
    b = np.concatenate(tri_b)
    rows = np.concatenate(tri_in)

    del tri_a, tri_b, tri_in, one, two, three
    n_total = len(flat)
    keys = a.astype(np.int64) * n_total + b
    unique, inverse = np.unique(keys.ravel(), return_inverse=True)
    ua, ub = unique // n_total, unique % n_total
    va, vb = flat[ua], flat[ub]
    t = (va / (va - vb))[:, None]
    del keys, unique, values, flat, va, vb

    def position(index):
        i = index // strides[0]
        j = (index // strides[1]) % ny
        k = index % nz
        return low + np.stack([i, j, k], axis=1) * step

    pa, pb = position(ua), position(ub)
    vertices = pa + (pb - pa) * t
    faces = inverse.reshape(-1, 3)
    del pa, pb, ua, ub, t

    # Wind every triangle outward: its normal should point from the tetrahedron's inside
    # corners to its outside ones.
    tet_ids = ids[rows]
    tet_in = n_in[rows]
    points = position(tet_ids.ravel()).reshape(-1, 4, 3)
    weights_in = (np.arange(4)[None, :] < tet_in[:, None]).astype(float)
    centre_in = (points * weights_in[..., None]).sum(1) / weights_in.sum(1, keepdims=True)
    centre_out = (points * (1 - weights_in)[..., None]).sum(1) / (1 - weights_in).sum(1, keepdims=True)
    del points, weights_in, tet_ids, tet_in, ids, rows, n_in
    # Judged on the edges' midpoints, not the vertices: a vertex can sit on a grid
    # point, and a triangle squashed flat there has no direction to read.
    tri = ((position(a.ravel()) + position(b.ravel())) / 2).reshape(-1, 3, 3)
    normal = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
    flip = np.einsum("ij,ij->i", normal, centre_out - centre_in) < 0
    faces[flip] = faces[flip][:, ::-1]

    del a, b, tri, normal, centre_in, centre_out
    vertices = _settled(fn, vertices, faces, step)
    return _cleaned(fn, vertices, faces, step)


def _settled(fn, vertices, faces, step, rounds=1):
    """The vertices evened out along the surface and moved onto it.

    Marching tetrahedra places a vertex where the field crosses zero along a straight
    grid edge, which is off a curved surface, and its triangles are slivers next to
    wide ones. Drawn, that reads as a staircase. A round slides every vertex halfway
    to the middle of its neighbours, then steps it back onto the surface along the
    field's slope, never further than one grid step from where it began. Four field
    evaluations a round, because a textured field is most of the cost of a mesh.

    A sharp edge it cannot fix: the grid cuts across it and leaves a jagged band. So a
    field's own edges should be rounded (a blend), and a sharp one cut with a solid.
    """
    start = vertices.copy()
    v = vertices.copy()
    edges = np.concatenate([faces[:, [0, 1]], faces[:, [1, 2]], faces[:, [2, 0]]])
    counts = np.maximum(np.bincount(edges[:, 0], minlength=len(v)), 1).astype(float)[:, None]
    h = step * 0.1
    for _ in range(rounds):
        middle = np.zeros_like(v)
        np.add.at(middle, edges[:, 0], v[edges[:, 1]])
        v = v + 0.5 * (middle / counts - v)
        x, y, z = v[:, 0], v[:, 1], v[:, 2]
        d = np.asarray(fn(x, y, z), float)
        g = np.stack([np.asarray(fn(x + h, y, z), float), np.asarray(fn(x, y + h, z), float), np.asarray(fn(x, y, z + h), float)], axis=1)
        g = (g - d[:, None]) / h
        g2 = np.einsum("ij,ij->i", g, g)
        v = v - np.where(g2 > 1e-12, d / np.maximum(g2, 1e-12), 0.0)[:, None] * g
        offset = v - start
        length = np.linalg.norm(offset, axis=1)
        far = length > step
        v[far] = start[far] + offset[far] / length[far, None] * step
    return v


def _cleaned(fn, vertices, faces, step):
    """Through manifold: proof it closes, flat runs merged, then settled once more.

    Merging leaves slivers where it collapsed edges, and settling the merged mesh evens
    them out again: a knob goes from a thousand slivers to under a hundred, at a quarter
    of the triangles. If settling turns any triangle over, the merged mesh is kept as it was.
    """
    import manifold3d

    mesh = manifold3d.Mesh(vert_properties=np.asarray(vertices, np.float32), tri_verts=np.asarray(faces, np.uint32))
    solid = manifold3d.Manifold(mesh)
    if solid.status() != manifold3d.Error.NoError:
        reject(f"the field meshed into a surface that does not close ({solid.status().name}): try a different detail")
    # A texture can pinch off crumbs smaller than anything prints. They would only make
    # the part fail as more than one piece, so they go: under a cubic millimetre each.
    # By size, not sign: a closed cavity is a piece too, inside out, so its volume is negative.
    pieces = solid.decompose()
    kept = [piece for piece in pieces if abs(piece.volume()) >= 1.0]
    if kept and len(kept) < len(pieces):
        # `compose` keeps only outward pieces, so the cavities go back in as holes.
        bodies = manifold3d.Manifold.compose([piece for piece in kept if piece.volume() > 0])
        holes = [_turned_out(piece) for piece in kept if piece.volume() < 0]
        solid = bodies - manifold3d.Manifold.compose(holes) if holes else bodies
    out = solid.simplify(step / 10).to_mesh()
    v = np.asarray(out.vert_properties)[:, :3].astype(float)
    f = np.asarray(out.tri_verts).astype(np.int64)
    settled = _settled(fn, v, f, step)
    # A vertex whose move turned a triangle over goes back where it was, a few times
    # over, since putting one back can turn over a neighbour that had moved with it.
    before = _normals(v, f)
    for _ in range(4):
        flipped = np.einsum("ij,ij->i", before, _normals(settled, f)) <= 0
        if not flipped.any():
            break
        back = np.unique(f[flipped])
        settled[back] = v[back]
    return trimesh.Trimesh(settled, f, process=False)


def _turned_out(piece):
    """An inside-out piece (a cavity's wall) as the solid that fills the cavity."""
    import manifold3d

    m = piece.to_mesh()
    vertices = np.array(m.vert_properties, np.float32)[:, :3].copy()
    faces = np.array(m.tri_verts, np.uint32).reshape(-1, 3)[:, ::-1].copy()
    return manifold3d.Manifold(manifold3d.Mesh(vert_properties=vertices, tri_verts=faces))


def _normals(v, f):
    t = v[f]
    return np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])
