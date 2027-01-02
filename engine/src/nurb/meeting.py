"""Where two rigid shapes touch or are about to: for what sits loosely in a holder (`touching`) and what slides in a guide (`sliding`)."""

import copy

import numpy as np

CREASE = np.radians(20)
EVERY = 9.0  # mm between two places along an edge
AWAY = 0.6  # mm from a corner, so that a place lies on a face and not on its rim


class Solid:
    """A shape as its triangles, with the corners that are one joined."""

    def __init__(self, points, faces):
        import trimesh

        mesh = trimesh.Trimesh(np.asarray(points, float), np.asarray(faces), process=True)
        mesh.merge_vertices(digits_vertex=4)
        mesh.update_faces(mesh.area_faces > 1e-7)
        self.points, self.faces, self.normals = np.asarray(mesh.vertices), np.asarray(mesh.faces), np.asarray(mesh.face_normals)
        self.corners, self.middle = self.points[self.faces], np.asarray(mesh.center_mass)
        self.low, self.high = self.corners.min(1), self.corners.max(1)
        outward = np.asarray(mesh.face_adjacency_convex) & (np.asarray(mesh.face_adjacency_angles) > CREASE)
        self.edges = self.points[np.asarray(mesh.face_adjacency_edges)[outward]]

    def moved(self, by):
        """The same one somewhere else."""
        out = copy.copy(self)
        for name in ("points", "corners", "low", "high", "edges", "middle"):
            setattr(out, name, getattr(self, name) + by)
        return out

    def rims(self):
        """Places along each sharp edge that points outward, which is where a shape with flat sides touches another first."""
        out = [np.zeros((0, 3))]
        for a, b in self.edges:
            long = np.linalg.norm(b - a)
            at = np.linspace(0, 1, max(2, int(long / EVERY) + 1))
            if long > 4 * AWAY:
                at = np.r_[0, at.clip(AWAY / long, 1 - AWAY / long), 1]
            out.append(a + (b - a) * at[:, None])
        return np.unique(np.concatenate(out).round(3), axis=0)


def over(places, solid, reach, inside=1e-3):
    """[places, ways out, gaps] of each place that stands over a face of `solid`, closer than `reach`. A place in a corner stands over two."""
    near = ((places > solid.points.min(0) - reach) & (places < solid.points.max(0) + reach)).all(1)
    places = places[near]
    rows = []
    for start in range(0, len(places), 256):
        some = places[start:start + 256]
        close = ((solid.low < some.max(0) + reach) & (solid.high > some.min(0) - reach)).all(1)
        corners, normals = solid.corners[close], solid.normals[close]
        gaps = ((some[:, None] - corners[:, 0]) * normals).sum(2)
        i, j = np.nonzero((gaps > -inside) & (gaps < reach))
        foot, within = some[i] - gaps[i, j][:, None] * normals[j], np.ones(len(i), bool)
        for k in range(3):
            a, b = corners[j, k], corners[j, (k + 1) % 3]
            within &= (np.cross(b - a, foot - a) * normals[j]).sum(1) > -1e-6 * np.linalg.norm(b - a, axis=1).clip(1)
        i, j = i[within], j[within]
        rows.append(np.c_[some[i], normals[j], gaps[i, j].clip(0)])
    if not rows:
        return np.zeros((0, 3)), np.zeros((0, 3)), np.zeros(0)
    rows = np.concatenate(rows)
    _, first = np.unique(rows.round(3), axis=0, return_index=True)  # two triangles of one face
    rows = rows[np.sort(first)]
    return rows[:, :3], rows[:, 3:6], rows[:, 6]


def between(moves, stays, reach, *rims):
    """[places, ways, gaps]: where `moves` can come to touch `stays`, and which way it is pushed back there. `rims` are those of both, when
    somebody has them already."""
    mine, other = rims or (moves.rims(), stays.rims())
    a, b = over(mine, stays, reach), over(other, moves, reach)
    return np.concatenate([a[0], b[0]]), np.concatenate([a[1], -b[1]]), np.concatenate([a[2], b[2]])
