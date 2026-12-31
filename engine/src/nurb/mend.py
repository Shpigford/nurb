"""Small faults in a mesh somebody brought in, fixed without guessing.

Sculpted, scanned and exported files often carry a pinhole, a stray triangle or a face turned the wrong way. Nobody
sees them, and nothing can be cut from or joined to a surface that isn't closed. So nurb fixes what has one right
answer: points of a seam a hair apart are joined, scraps stuck to a finished surface go, small holes are closed where
the patch cuts through nothing, and faces are turned so that all of them face out.

What could be meant is never touched. A sound mesh comes back as the same object. A wide opening, or one somebody drew
(round, or the end of a tube), waits for a yes. A hollow space stays hollow, and a sheet of real size stays and is
named. A fix that doesn't end in a closed solid isn't a fix, and `Broken` says what is left and where.
"""

import hashlib

import numpy as np

# How far apart two rim points of a seam may be, as a share of the mesh. They also have to be four times closer to each
# other than to the next point of their own rims, or each other's nearest, so a fine rim never folds up.
SEAM, APART = 1e-4, 4
# A scrap or a flap up to this share of the surface it is on, and never over this many mm. A nozzle can't draw a sheet
# without thickness, so what is lost is nothing that would have printed.
SCRAP, SCRAP_MM = 0.02, 2.0
# One lone triangle on a finished edge is never a shape, so it may be larger.
LONE, LONE_MM = 0.05, 5.0
# A tiny closed pocket that hangs on an edge. It has an inside, so it has to be smaller than a line of plastic.
POCKET, POCKET_MM = 0.01, 0.5
# A hole closed without asking: how wide, and how much of the surface its patch may be.
HOLE, HOLE_MM, PATCH = 0.05, 10.0, 0.02
# Past these a file isn't a model with a small fault, and trying would only take time.
TRIANGLES, HOLES, OPEN_EDGES = 2_000_000, 1_000, 20_000
# The best patch for a rim is found by trying all of them, up to this many points. Longer rims are cut up flat.
TRIED = 150
_KEPT = {}
FEW = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine")


class Broken(ValueError):
    """What is still wrong, in words that follow the file's name. `closes` says that a yes would do."""

    def __init__(self, problem, closes=False):
        super().__init__(problem)
        self.problem, self.closes = problem, closes


def welded(mesh):
    """The mesh with one point where several lie, which is how it has to come in here."""
    import trimesh

    out = trimesh.Trimesh(vertices=mesh.vertices, faces=mesh.faces, process=True)
    out.merge_vertices()
    return out


def refused(path, broken):
    """Why a file can't be used as it is: a line for the person, and one for the agent that opens it."""
    if broken.closes:
        ask = "Should nurb close it, or make a new part from its measurements?"
        then = (
            f'Ask the person that before anything else. After a yes to closing: load_mesh("{path.as_posix()}", close_openings=True), '
            "which was tried and works."
        )
    else:
        ask = "nurb can't fix that without guessing, but it can make a new part from its measurements."
        then = "Offer that, and make it only after a yes."
    return f"{path.name} {broken.problem}. {ask}\n{then} scanned() reads the file as it is. Never send the person to another program to repair it."


def mended(mesh, close=False):
    """(a closed mesh, what was fixed in one sentence), or (the very same mesh, None) when nothing was wrong.

    A new mesh and None means that its shape is the same, and only bodies that touch along an edge are told apart.

    `mesh` is welded. `close` is the person's yes to closing the openings that may be meant.
    """
    sound = mesh.is_watertight and mesh.is_winding_consistent
    if sound and mesh.volume > 0 and not _turned_shells(mesh.vertices, mesh.faces)[0].any():
        return mesh, None
    if len(mesh.faces) > TRIANGLES:
        raise Broken(f"has gaps, and its {len(mesh.faces):,} triangles are too many for nurb to fix")
    # A part opens its file again on every save, and the answer is the same.
    key = hashlib.sha256(np.ascontiguousarray(mesh.vertices)).digest(), hashlib.sha256(np.ascontiguousarray(mesh.faces)).digest(), close
    try:
        if key not in _KEPT:
            out = _mended(mesh, close)
            while len(_KEPT) > 3:
                del _KEPT[next(iter(_KEPT))]
            _KEPT[key] = out
        fixed, said = _KEPT[key]
        return fixed.copy(), said
    except Broken as broken:
        if broken.closes:
            _mended(mesh, True)  # what is offered has to work, and this raises what is in the way
        raise


def _mended(mesh, close):
    import trimesh

    points, faces = np.array(mesh.vertices, dtype=float), np.array(mesh.faces, dtype=np.int64)
    done = {}
    if not len(faces) or _balance(_Edges(faces, len(points))).any():
        faces = _without_empty(points, faces, done)
        faces = _without_empty(points, _seamed(points, faces, done), done)
        faces = _without_scraps(points, faces, done)
        if not len(faces):
            raise Broken("has no surface with an inside, only loose triangles")
        faces = _agreeing(points, faces, done)
        faces = _closed(points, faces, done, close)
    # Otherwise it is closed all round, and all that can be wrong is which way it faces.
    points, faces = _manifold(points, faces)
    out = trimesh.Trimesh(points, _facing_out(points, faces, done), process=False)
    if out.volume <= 0:
        raise Broken("has shapes that run through each other and face in, so nobody can tell which part is solid")
    return out, _said(done)


# --- edges ------------------------------------------------------------------


class _Edges:
    """Each edge once, with the sides of triangles that lie on it. Side `3 * f + k` runs from corner k of face f."""

    def __init__(self, faces, points):
        self.start, self.end = faces.reshape(-1), np.roll(faces, -1, axis=1).reshape(-1)
        self.width = points
        self.keys, self.of, self.count = np.unique(self.name(self.start, self.end), return_inverse=True, return_counts=True)
        self.of = self.of.reshape(-1)
        self.first = np.cumsum(self.count) - self.count
        self.sides = np.argsort(self.of, kind="stable")

    def name(self, a, b):
        return np.minimum(a, b) * self.width + np.maximum(a, b)

    def known(self, a, b):
        """How many triangles already lie on the edge between each a and b."""
        name = self.name(a, b)
        at = np.minimum(np.searchsorted(self.keys, name), len(self.keys) - 1)
        return np.where(self.keys[at] == name, self.count[at], 0)

    def pairs(self):
        """The two sides of each edge that has exactly two."""
        at = self.first[self.count == 2]
        return self.sides[at], self.sides[at + 1]


def _balance(edges):
    """How much more often each edge is run one way than the other. In a closed solid that is never."""
    return np.bincount(edges.of, np.where(edges.start < edges.end, 1, -1), len(edges.count))


def _whole(edges, side, count):
    """Which groups of triangles are closed by themselves: on each edge they share with others they bring two."""
    _, at, own = np.unique(edges.of * count + side, return_inverse=True, return_counts=True)
    return np.bincount(side, (edges.count[edges.of] > 2) & (own[at.reshape(-1)] != 2), count) == 0


def _groups(count, a, b):
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components

    return connected_components(coo_matrix((np.ones(len(a), bool), (a, b)), shape=(count, count)), directed=False)


def _spans(points, faces, group, count):
    """The diagonal of the box around each group of triangles."""
    corners = points[faces]
    low, high = np.full((count, 3), np.inf), np.full((count, 3), -np.inf)
    np.minimum.at(low, group, corners.min(axis=1))
    np.maximum.at(high, group, corners.max(axis=1))
    return np.linalg.norm(high - low, axis=1)


def _areas(points, faces):
    a, b, c = (points[faces[:, k]] for k in range(3))
    return np.linalg.norm(np.cross(b - a, c - a), axis=1) / 2


def _volumes(points, faces, group, count):
    corners = points[faces] - points[faces[0, 0]]
    return np.bincount(group, np.einsum("ij,ij->i", corners[:, 0], np.cross(corners[:, 1], corners[:, 2])) / 6, count)


# --- the fixes --------------------------------------------------------------


def _without_empty(points, faces, done):
    """Without triangles that have a corner twice, and with each triangle once."""
    whole = (faces[:, 0] != faces[:, 1]) & (faces[:, 1] != faces[:, 2]) & (faces[:, 2] != faces[:, 0])
    done["empty"] = done.get("empty", 0) + int((~whole).sum())
    faces = faces[whole]
    if not len(faces):
        return faces
    _, same, many = np.unique(np.sort(faces, axis=1), axis=0, return_inverse=True, return_counts=True)
    same = same.reshape(-1)
    if (many == 1).all():
        return faces
    # Two copies that face opposite ways are a sheet folded shut, or the wall between two bodies that share a side, and
    # both go. Unless that would open a hole: then it is one triangle that was written twice.
    low = np.sort(faces, axis=1)
    lead = np.argmin(faces, axis=1)
    ahead = np.take_along_axis(faces, ((lead + 1) % 3)[:, None], axis=1)[:, 0] == low[:, 1]
    facing = np.bincount(same, np.where(ahead, 1, -1))
    edges = _Edges(faces, len(points))
    others = edges.count[edges.of].reshape(-1, 3) - many[same][:, None]
    needed = np.bincount(same, (others == 1).any(axis=1)) > 0
    wanted = np.where((facing == 0) & ~needed, 0, 1)
    prefer = np.where(facing[same] >= 0, ahead, ~ahead)
    order = np.lexsort((np.arange(len(faces)), ~prefer, same))
    place = np.empty(len(faces), np.int64)
    place[order] = np.arange(len(faces)) - (np.cumsum(many) - many)[same[order]]
    keep = place < np.where(many == 1, 1, wanted)[same]
    done["double"] = done.get("double", 0) + int((~keep).sum())
    return faces[keep]


def _seamed(points, faces, done):
    """Rim points a hair apart as one point."""
    from scipy.spatial import cKDTree

    if not len(faces):
        return faces
    edges = _Edges(faces, len(points))
    sides = edges.sides[edges.first[edges.count == 1]]
    if not len(sides):
        return faces
    a, b = edges.start[sides], edges.end[sides]
    rim = np.unique(np.concatenate((a, b)))
    long = np.linalg.norm(points[a] - points[b], axis=1)
    short = np.full(len(points), np.inf)
    np.minimum.at(short, a, long)
    np.minimum.at(short, b, long)
    gap = SEAM * float(np.linalg.norm(np.ptp(points[faces].reshape(-1, 3), axis=0)))
    near = cKDTree(points[rim]).query_pairs(gap, output_type="ndarray")
    if not len(near):
        return faces
    p, q = rim[near[:, 0]], rim[near[:, 1]]
    apart = np.linalg.norm(points[p] - points[q], axis=1)
    free = edges.known(p, q) == 0
    p, q, apart = p[free], q[free], apart[free]
    nearest = np.full(len(points), np.inf)
    np.minimum.at(nearest, p, apart)
    np.minimum.at(nearest, q, apart)
    fits = (apart * APART < np.minimum(short[p], short[q])) | ((apart == nearest[p]) & (apart == nearest[q]))
    if not fits.any():
        return faces
    _, group = _groups(len(points), p[fits], q[fits])
    _, first = np.unique(group, return_index=True)
    done["seam"] = int(len(points) - len(first))
    return first[group][faces]


def _without_scraps(points, faces, done):
    """Without the flaps, specks and tiny pockets on a surface that is whole without them."""
    for _ in range(4):  # a flap can hang on another
        if not len(faces):
            break
        edges = _Edges(faces, len(points))
        if (edges.count == 2).all():
            break
        left, right = edges.pairs()
        count, group = _groups(len(faces), left // 3, right // 3)
        spans, area = _spans(points, faces, group, count), np.bincount(group, _areas(points, faces), count)
        main = spans[np.argmax(area)]
        side = group[np.arange(len(edges.of)) // 3]
        shared, alone = edges.count[edges.of] > 2, edges.count[edges.of] == 1
        opened = np.bincount(side, alone, count) > 0
        hung = np.bincount(side, shared, count) > 0
        flat = np.abs(_volumes(points, faces, group, count)) <= 1e-9 * main**3
        pocket = ~opened & hung & _whole(edges, side, count)
        out = (opened | (flat & ~hung)) & (spans <= min(SCRAP * main, SCRAP_MM))
        out |= opened & hung & (np.bincount(group) == 1) & (spans <= min(LONE * main, LONE_MM))
        out |= pocket & (spans <= min(POCKET * main, POCKET_MM))
        out[np.argmax(area)] = False
        # Only what leaves a whole surface behind. An edge that would then have one triangle was holding something.
        while out.any():
            stay = np.bincount(edges.of, ~out[side], len(edges.count))[edges.of]
            torn = np.bincount(side, out[side] & shared & (stay != 2) & (stay != 0), count) > 0
            if not (torn & out).any():
                break
            out &= ~torn
        if not out.any():
            break
        done["stray"] = done.get("stray", 0) + int(out[group].sum())
        faces = faces[~out[group]]
    return faces


def _agreeing(points, faces, done):
    """Neighbors that agree which side is out, with as few triangles turned as possible."""
    edges = _Edges(faces, len(points))
    left, right = edges.pairs()
    against = edges.start[left] == edges.start[right]
    if not against.any():
        return faces
    # Every triangle stands in the graph twice, as it is and turned. Neighbors that disagree are linked crosswise, so
    # what hangs together there is one way to turn a whole surface.
    f, g, count = left // 3, right // 3, len(faces)
    _, way = _groups(2 * count, np.concatenate((f, f + count)), np.concatenate((g + against * count, g + ~against * count)))
    if (way[:count] == way[count:]).any():
        raise Broken("has a surface that turns into its own back, so it has no inside")
    group = np.minimum(way[:count], way[count:])
    turned = way[:count] != group
    turned ^= (np.bincount(group, turned) * 2 > np.bincount(group))[group]
    done["turned"] = int(turned.sum())
    faces = faces.copy()
    faces[turned] = faces[turned][:, ::-1]
    return faces


def _closed(points, faces, done, close):
    """With its holes patched. Raises for the ones that may be meant, unless `close`."""
    edges = _Edges(faces, len(points))
    alone = edges.sides[edges.first[edges.count == 1]]
    left, right = edges.pairs()
    count, group = _groups(len(faces), left // 3, right // 3)
    spans, area = _spans(points, faces, group, count), np.bincount(group, _areas(points, faces), count)
    corners = points[faces]
    near = _Near(points, faces)
    normals = np.cross(corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0])
    normals /= np.maximum(np.linalg.norm(normals, axis=1), 1e-300)[:, None]
    # A surface that ends on an edge which is whole without it.
    odd = edges.sides[(edges.count[edges.of] % 2 == 1)[edges.sides] & (edges.count[edges.of] > 2)[edges.sides]]
    ends = np.setdiff1d(np.intersect1d(group[odd // 3], group[alone // 3]), [np.argmax(area)])
    if len(ends):
        raise _sheet_at(points, faces[group == ends[np.argmax(area[ends])]])
    crowded = edges.sides[edges.first[(edges.count > 2) & (_balance(edges) != 0)]]
    if len(crowded):
        raise Broken(f"has {_many(len(crowded), 'edge')} where surfaces run into each other, {_place(corners, points[edges.start[crowded[0]]])}")
    rings = _rings(points, faces, edges.start[alone], edges.end[alone], alone // 3) if len(alone) <= OPEN_EDGES else None
    if rings is None or len(rings) > HOLES:
        raise Broken(f"is damaged in too many places for nurb to fix: {len(alone):,} open edges")
    new, inner, left_open = [], set(), []
    for ring, beside in rings:
        at = points[ring]
        wide = float(np.linalg.norm(np.ptp(at, axis=0)))
        body = group[beside[np.argmax(area[group[beside]])]]
        patch = blocked = None
        for tried in _patches(ring, at, edges):
            if near.cut(tried) or (new and _Near(points, np.vstack(new)).cut(tried)):
                blocked = True
            elif not inner.isdisjoint(_diagonals(tried, ring)):
                continue
            else:
                patch = tried
                break
        where = wide, at.min(axis=0) / 2 + at.max(axis=0) / 2
        if patch is None:
            why = "without cutting through the shape" if blocked else "in one clear way"
            raise Broken(f"has a hole {wide:.3g} mm across {_place(corners, where[1])} that can't be closed {why}")
        small = wide <= min(HOLE * spans[body], HOLE_MM) and _areas(points, patch).sum() <= PATCH * area[body]
        if not close and not (small and not _drawn(points, ring, patch, normals[beside])):
            left_open.append(where)
            continue
        kind = ("pinhole" if wide < 1 else "hole") if small else "opening"
        done[kind] = done.get(kind, 0) + 1
        inner |= _diagonals(patch, ring)
        new.append(patch)
    if left_open:
        wide, at = max(left_open, key=lambda one: one[0])
        more = f", and {_many(len(left_open) - 1, 'more opening')}" if len(left_open) > 1 else ""
        meant = "It may be meant to be there" if len(left_open) == 1 else "They may be meant to be there"
        raise Broken(f"has an opening {wide:.3g} mm across {_place(corners, at)}{more}. {meant}", closes=True)
    faces = np.vstack([faces, *new])
    edges = _Edges(faces, len(points))
    count, group = _groups(len(faces), *(side // 3 for side in edges.pairs()))
    # A sheet without thickness closes too, back onto itself, and is as empty as before.
    empty = _empty(points, faces, group, count) & _whole(edges, group[np.arange(len(edges.of)) // 3], count)
    if empty.any():
        raise _sheet_at(points, faces[group == np.argmax(empty)])
    return faces


def _rings(points, faces, start, end, face):
    """Each open rim as a ring of points, the way round a patch has to run, with the triangle beside each side."""

    def nearest(ways):
        """Where holes touch at a point, the way that stays round the same one: the first one across the gap."""
        at, back = points[path[-1]], points[path[-2]] - points[path[-1]]
        a, b, c = points[faces[beside[-1]]]
        normal = np.cross(b - a, c - a)
        side = np.cross(back, normal) / max(np.linalg.norm(normal), 1e-300)
        ahead = points[[step for step, _ in ways]] - at
        return int(np.argmin(np.arctan2(ahead @ side, ahead @ back) % (2 * np.pi)))

    after = {}
    for a, b, f in zip(start.tolist(), end.tolist(), face.tolist()):
        after.setdefault(b, []).append((a, f))  # a patch runs against its neighbors
    rings = []
    while after:
        path, beside, seen = [next(iter(after))], [], {}
        seen[path[0]] = 0
        while True:
            ways = after.get(path[-1])
            if not ways:  # it runs into an edge that has too many triangles, which is what gets said
                break
            step, f = ways.pop(nearest(ways) if len(ways) > 1 and len(path) > 1 else -1)
            if not ways:
                del after[path[-1]]
            beside.append(f)
            if step in seen:  # round again: that much of the path is a hole
                cut = seen[step]
                rings.append((np.array(path[cut:]), np.array(beside[cut:])))
                for point in path[cut + 1:]:
                    del seen[point]
                path, beside = path[: cut + 1], beside[:cut]
                if len(path) == 1:
                    break
            else:
                seen[step] = len(path)
                path.append(step)
    return rings


def _patches(ring, at, edges):
    """Ways to fill a ring with triangles between its own points, the best first."""
    if len(ring) < 3:
        return
    if len(ring) <= TRIED:
        a, b = np.meshgrid(ring, ring)
        taken = edges.known(a, b) > 0
        cut = _smallest(at, taken)
        if cut is not None:
            yield ring[cut]
        if len(ring) == 4:
            for corner, cut in ((0, [[0, 1, 2], [0, 2, 3]]), (1, [[0, 1, 3], [1, 2, 3]])):
                if not taken[corner, corner + 2]:
                    yield ring[cut]
    if len(ring) > 4:
        import manifold3d

        if (normal := _facing(at)) is None:
            return
        u = np.cross(normal, [1.0, 0, 0] if abs(normal[0]) < 0.9 else [0, 1.0, 0])
        u /= np.linalg.norm(u)
        flat = (at - at.mean(axis=0)) @ np.stack([u, np.cross(normal, u)], axis=1)
        cut = np.asarray(manifold3d.triangulate([flat], allow_convex=False), np.int64).reshape(-1, 3)
        if len(cut) == len(ring) - 2:
            yield ring[cut]


def _facing(at):
    """The way a ring faces, or None for one without any width."""
    at = at - at.mean(axis=0)
    normal = np.cross(at, np.roll(at, -1, axis=0)).sum(axis=0)
    long = np.linalg.norm(normal)
    return normal / long if long > 1e-12 * np.ptp(at, axis=0).max() ** 2 else None


def _smallest(at, taken):
    """The patch with the least area, out of all there are. In a flat rim of any shape that is the one that stays inside."""
    n = len(at)
    cost, best = np.full((n, n), np.inf), np.zeros((n, n), np.int64)
    cost[np.arange(n - 1), np.arange(1, n)] = 0
    for gap in range(2, n):
        i = np.arange(n - gap)[:, None]
        k, j = i + np.arange(1, gap)[None, :], i + gap
        a, b, c = at[i], at[k], at[j]
        total = cost[i, k] + cost[k, j] + np.linalg.norm(np.cross(b - a, c - a), axis=2)
        least = np.argmin(total, axis=1)
        i, j = i[:, 0], j[:, 0]
        cost[i, j], best[i, j] = total[i, least], k[i, least]
        if gap < n - 1:
            cost[i, j] = np.where(taken[i, j], np.inf, cost[i, j])
    if not np.isfinite(cost[0, n - 1]):
        return None
    out, todo = [], [(0, n - 1)]
    while todo:
        i, j = todo.pop()
        if j - i > 1:
            k = int(best[i, j])
            out.append((i, k, j))
            todo += [(i, k), (k, j)]
    return np.array(out)


def _diagonals(patch, ring):
    rim = {frozenset(pair) for pair in zip(ring.tolist(), np.roll(ring, -1).tolist())}
    return {frozenset((t[k], t[(k + 1) % 3])) for t in patch.tolist() for k in range(3)} - rim


class _Near:
    """The triangles of a surface in order along x, so a small patch is held only against the ones beside it."""

    def __init__(self, points, faces):
        corners = points[faces]
        order = np.argsort(corners[:, :, 0].min(axis=1))
        self.points, self.faces, self.corners = points, faces[order], corners[order]
        self.low, self.high = self.corners.min(axis=1), self.corners.max(axis=1)
        self.reach = np.maximum.accumulate(self.high[:, 0])

    def cut(self, patch):
        """Whether a patch goes through the surface anywhere."""
        for triangle, its in zip(patch, self.points[patch]):
            low, high = its.min(axis=0), its.max(axis=0)
            some = slice(np.searchsorted(self.reach, low[0], "left"), np.searchsorted(self.low[:, 0], high[0], "right"))
            close = some.start + np.flatnonzero(((self.low[some] <= high) & (self.high[some] >= low)).all(axis=1))
            close = close[np.isin(self.faces[close], triangle).sum(axis=1) < 2]
            if len(close):
                many = self.corners[close]
                one = np.broadcast_to(its, many.shape)
                if _through(one, many).any() or _through(many, one).any():
                    return True
        return False


def _through(a, b):
    """For each pair, whether a side of triangle `a` goes through the inside of triangle `b`."""
    hit = np.zeros(len(a), bool)
    e, f = b[:, 1] - b[:, 0], b[:, 2] - b[:, 0]
    for k in range(3):
        o, way = a[:, k], a[:, (k + 1) % 3] - a[:, k]
        p = np.cross(way, f)
        with np.errstate(all="ignore"):
            by = 1 / np.einsum("ij,ij->i", e, p)
            s = o - b[:, 0]
            u, q = np.einsum("ij,ij->i", s, p) * by, np.cross(s, e)
            v, t = np.einsum("ij,ij->i", way, q) * by, np.einsum("ij,ij->i", f, q) * by
            hit |= (u > 1e-7) & (v > 1e-7) & (u + v < 1 - 1e-7) & (t > 1e-7) & (t < 1 - 1e-7)
    return hit


def _drawn(points, ring, patch, beside):
    """Whether an opening looks like somebody made it: a circle, or the end of a tube, with a sharp edge all round.

    One missing triangle never does.
    """
    at = points[ring]
    if len(ring) == 3:
        return False
    if len(ring) >= 8 and (normal := _facing(at)) is not None:
        flat = at - at.mean(axis=0)
        flat = flat - np.outer(flat @ normal, normal)
        middle = np.linalg.lstsq(np.column_stack([2 * flat, np.ones(len(flat))]), (flat**2).sum(axis=1), rcond=None)[0][:3]
        far = np.linalg.norm(at - at.mean(axis=0) - middle, axis=1)
        if np.ptp(far) <= 0.02 * far.mean():
            return True
    a, b, c = (points[patch[:, k]] for k in range(3))
    normals = np.cross(b - a, c - a)
    long = np.linalg.norm(normals, axis=1)
    normals /= np.maximum(long, 1e-300)[:, None]
    of = {(t[k], t[(k + 1) % 3]): i for i, t in enumerate(patch.tolist()) for k in range(3)}
    sides = np.array([of[pair] for pair in zip(ring.tolist(), np.roll(ring, -1).tolist())])
    lengths = np.linalg.norm(np.roll(at, -1, axis=0) - at, axis=1)
    sharp = np.einsum("ij,ij->i", normals[sides], beside) < 0.5
    sharp &= long[sides] > 1e-9 * lengths.max() ** 2  # a slit without width has no direction
    return lengths[sharp].sum() > 0.9 * lengths.sum()


def _empty(points, faces, group, count):
    """Which shells hold nothing: their two sides lie on each other."""
    volume, area = np.abs(_volumes(points, faces, group, count)), np.bincount(group, _areas(points, faces), count)
    return 2 * volume <= 1e-4 * _spans(points, faces, group, count) * area


def _turned_shells(points, faces):
    """Which triangles belong to a closed shell that faces the wrong way, and the shells.

    A shell inside another that faces in is a hollow space, and one that faces out may be a second body. Both stay. Only
    a shell with nothing around it is known to be wrong. What is inside it then has to face the other way, as a hollow
    space in it would, because nobody can tell a second body from a hollow space when both face in.
    """
    wrong = np.zeros(len(faces), bool)
    count, group = _groups(len(faces), *(side // 3 for side in _Edges(faces, len(points)).pairs()))
    volume = _volumes(points, faces, group, count)
    against = np.flatnonzero(volume < 0)
    if not len(against) or count > 200 or len(against) > 50:
        return (np.full(len(faces), volume.sum() < 0), group) if len(against) and count > 200 else (wrong, group)
    members = [np.flatnonzero(group == g) for g in range(count)]
    boxes = [(points[faces[m]].min(axis=(0, 1)), points[faces[m]].max(axis=(0, 1))) for m in members]

    def around(g):
        """The shells around this one, or None when it runs through another."""
        out = []
        some = points[faces[members[g][:: max(1, len(members[g]) // 8)], 0]]
        for h in range(count):
            if h == g or (boxes[h][0] > boxes[g][1]).any() or (boxes[h][1] < boxes[g][0]).any():
                continue
            inside = _winding(some, points[faces[members[h]]]) > 0.5
            if inside.all():
                out.append(h)
            elif inside.any():
                return None
        return out

    if count == 1:
        return np.ones(len(faces), bool), group
    outside = [around(g) for g in range(count)]
    # When every shell that isn't inside another faces in, the whole file is inside out, also where they overlap.
    outer = [g for g in range(count) if not outside[g]]
    if not all(volume[g] < 0 for g in outer):
        torn = any(outside[g] is None for g in against)  # it may cut a piece out of the one it runs through
        outer = [] if torn else [g for g in outer if volume[g] < 0]
    for g in range(count):
        held = any(h in outer for h in outside[g] or ())
        if held and volume[g] < 0:
            raise Broken("has one shape inside another and both face in, so nobody can tell whether the inside is hollow")
        wrong[members[g]] = held or g in outer
    return wrong, group


def _winding(at, triangles):
    """How often a closed shell goes round each point: 0 outside."""
    out = []
    for point in at:
        a, b, c = (triangles[:, k] - point for k in range(3))
        x, y, z = (np.linalg.norm(v, axis=1) for v in (a, b, c))
        dot = lambda p, q: np.einsum("ij,ij->i", p, q)  # noqa: E731
        out.append(np.arctan2(dot(a, np.cross(b, c)), x * y * z + dot(a, b) * z + dot(b, c) * x + dot(c, a) * y).sum() / (2 * np.pi))
    return np.abs(out)


def _facing_out(points, faces, done):
    wrong, _ = _turned_shells(points, faces)
    if wrong.any():
        if wrong.all():
            done.pop("turned", None)
            done["inside out"] = 1
        else:
            done["turned"] = done.get("turned", 0) + int(wrong.sum())
        faces = faces.copy()
        faces[wrong] = faces[wrong][:, ::-1]
    return faces


def _manifold(points, faces):
    """The points and triangles of a closed solid, held against the kernel that will cut it."""
    import manifold3d

    edges = _Edges(faces, len(points))
    used, small = np.unique(faces, return_inverse=True)
    points, faces = points[used], small.reshape(-1, 3)
    solid = manifold3d.Manifold(manifold3d.Mesh(np.asarray(points, np.float32), np.asarray(faces, np.uint32)))
    if _balance(edges).any() or solid.status() != manifold3d.Error.NoError or solid.is_empty():
        raise Broken("isn't a closed solid, even with its holes closed")
    if (edges.count == 2).all():
        return points, faces
    points, faces = _apart(points, faces, edges)
    if (_Edges(faces, len(points)).count == 2).all():
        return points, faces
    # A body that touches itself along an edge can't be told apart with its own triangles. The kernel redraws them there.
    out = solid.to_mesh()
    return np.asarray(out.vert_properties, float)[:, :3], np.asarray(out.tri_verts, np.int64)


def _apart(points, faces, edges):
    """Bodies that share an edge are each closed, but not told apart. Here each gets its own points, in the same places."""
    left, right = edges.pairs()
    pairs = [np.column_stack((left, right))]
    for at in np.flatnonzero(edges.count > 2):
        sides = edges.sides[edges.first[at]: edges.first[at] + edges.count[at]]
        a, b = sorted((edges.start[sides[0]], edges.end[sides[0]]))
        along = points[b] - points[a]
        along /= max(np.linalg.norm(along), 1e-300)
        u = np.cross(along, np.eye(3)[np.argmin(np.abs(along))])
        u /= max(np.linalg.norm(u), 1e-300)
        tips = points[faces[sides // 3, (sides % 3 + 2) % 3]] - points[a]
        angle = np.round(np.arctan2(tips @ np.cross(along, u), tips @ u), 9)
        # Going round the edge, material begins behind each triangle that runs back along it, and ends at the next one
        # that runs ahead. Those two belong to one body.
        ahead = edges.start[sides] == a
        order = np.lexsort((ahead, angle))
        depth = np.cumsum(np.where(ahead[order], -1, 1))
        begun = []
        for side in np.roll(order, -(int(np.argmin(depth)) + 1)):
            if ahead[side]:
                pairs.append([[sides[begun.pop()], sides[side]]])
            else:
                begun.append(side)
    a, b = np.vstack(pairs).T
    # Corners of triangles that hang together across those pairs are one point.
    after = lambda side: side - side % 3 + (side + 1) % 3  # noqa: E731
    _, corner = _groups(3 * len(faces), np.concatenate((a, after(a))), np.concatenate((after(b), b)))
    _, first, corner = np.unique(corner, return_index=True, return_inverse=True)
    return points[faces.reshape(-1)[first]], corner.reshape(-1, 3)


# --- what is said -----------------------------------------------------------


def _many(n, one, more=None):
    return f"{FEW[n] if n < len(FEW) else f'{n:,}'} {one if n == 1 else more or one + 's'}"


def _said(done):
    """What was fixed, in one sentence for the person."""
    words = {
        "pinhole": ("pinhole closed", "pinholes closed"),
        "hole": ("small hole closed", "small holes closed"),
        "opening": ("opening closed", "openings closed"),
        "stray": ("stray triangle removed", "stray triangles removed"),
        "double": ("double triangle removed", "double triangles removed"),
        "empty": ("empty triangle removed", "empty triangles removed"),
        "turned": ("triangle turned the right way", "triangles turned the right way"),
    }
    said = [_many(done[key], *word) for key, word in words.items() if done.get(key)]
    if done.get("seam"):
        said.append("a split seam joined")
    if done.get("inside out"):
        said.append("the surface turned right side out")
    if not said:
        return None
    text = said[0] if len(said) == 1 else f"{', '.join(said[:-1])} and {said[-1]}"
    return f"{text[0].upper()}{text[1:]}."


def _place(corners, at):
    """Where something is, in words when it is at an end."""
    low, high = corners.min(axis=(0, 1)), corners.max(axis=(0, 1))
    up = (at[2] - low[2]) / max(high[2] - low[2], 1e-9)
    side = "at the top" if up > 0.95 else "at the bottom" if up < 0.05 else "in the side"
    return f"{side} (x {at[0]:.4g}, y {at[1]:.4g}, z {at[2]:.4g})"


def _sheet_at(points, faces):
    corners = points[faces]
    low, high = corners.min(axis=(0, 1)), corners.max(axis=(0, 1))
    return Broken(f"has a sheet without any thickness, {np.linalg.norm(high - low):.3g} mm across, around x {(low[0] + high[0]) / 2:.4g}, y {(low[1] + high[1]) / 2:.4g}, z {(low[2] + high[2]) / 2:.4g}")
