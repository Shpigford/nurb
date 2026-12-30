"""What goes onto a servo's shaft: the arm from its bag, the piece that arm carries, and the smallest screw.

A servo only turns half a circle, and its arm can go on in any position. So the servo is turned to where the design
stands as it is drawn, `at` in `servo_arm()`, and only then the arm goes on. Where the arm lies is worked out from the
piece: it is what lets it in from its side, as close to the shaft's end as it goes.
"""

import numpy as np

ARMS = {"two sides": "the arm with two sides", "one side": "the arm with one side", "cross": "the arm like a cross"}
THICK, COLLAR, FREE = 1.6, 3.0, 12.0  # mm: the arm, the part of it with the teeth, and the way it needs to get in
BLACK, STEEL = "color-34393F-0", "color-9AA3AB-0"  # both as they lie in the bag


class Arm:
    """One arm in its place: `out` is the way the shaft points, `tip` its end."""

    def __init__(self, servo, piece, top, kind, over):
        from .wiring_case import _closed, _near

        self.out, self.kind, self.over = np.asarray(top, dtype=float) / np.linalg.norm(top), kind, over
        points = np.concatenate([np.asarray(mesh.vertices) for _, mesh in servo])
        far = points @ self.out
        end = points[far > far.max() - 0.3]
        self.tip = end.mean(axis=0)
        self.teeth = min(float(np.linalg.norm(end - self.tip - np.outer((end - self.tip) @ self.out, self.out), axis=1).max()), 3.0)  # what its collar goes over
        self.side = np.cross(self.out, [1.0, 0, 0] if abs(self.out[0]) < 0.9 else [0, 1.0, 0])
        self.side /= np.linalg.norm(self.side)
        near = _near(piece, (self.tip - 1, self.tip + 1), 24)
        self.near = near and _closed(near)
        self.known = True  # is there a place for it at all? Without one it is in no picture
        self.high, self.turn = self._place()
        self.through = over or self.near is None or (self._put(_round(1.0, self.high, 60)) ^ self.near).volume() < 0.5

    def _put(self, solid, high=0.0, turn=0.0):
        """A solid with the shaft as its z, in the design."""
        a = np.radians(turn)
        x = np.cos(a) * self.side + np.sin(a) * np.cross(self.out, self.side)
        return solid.transform(np.column_stack([x, np.cross(self.out, x), self.out, self.tip + self.out * high]))

    def _place(self):
        """(how far over the shaft's end the arm lies, how it is turned)."""
        if self.near is None:
            return 0.3, 0.0
        turns = range(0, 360 if self.kind == "one side" else 180, 10)
        if self.over:
            # It is pressed down onto the piece, so it lies where it could go deepest: in its groove, and not across it.
            # The shaft ends in its collar, so it never goes deeper than that.
            way, found = _flat(self.kind, 0, FREE) + _round(3.4, -COLLAR, THICK), {}
            for turn in turns:
                for high in np.arange(3.0, -COLLAR + 0.4, -0.25):
                    if (self._put(way, high, turn) ^ self.near).volume() > 0.5:
                        break
                    found[turn] = float(high)
            self.known = bool(found)
            turn = min(found, key=found.get, default=0)
            return max(found.get(turn, 0.3), 0.0), float(turn)
        # The way it takes until it lies there, and the collar under it.
        way = _flat(self.kind, -FREE, THICK) + _round(3.4, -FREE, THICK)
        tries = [(high, turn) for high in sorted(np.arange(-3, 8.1, 0.5), key=lambda h: abs(h - 0.3)) for turn in turns]
        best = None
        for high, turn in tries:
            hit = (self._put(way, high, turn) ^ self.near).volume()
            if best is None or hit < best[0] - 0.5:
                best = hit, float(high), float(turn)
            if hit < 0.5:
                break
        return best[1:]

    def arm(self, lift=0.0):
        if not self.known:
            return []
        solid = _flat(self.kind, 0, THICK) + _round(3.4, -COLLAR, THICK) - _round(1.3, -COLLAR - 1, THICK + 1) - _round(self.teeth, -COLLAR - 1, 0)
        for x, y in _ends(self.kind):
            for k in (0.45, 0.65, 0.85):
                solid -= _round(0.5, -1, THICK + 1).translate((x * k, y * k, 0))
        return [(BLACK, _mesh(self._put(solid, self.high + lift, self.turn)))]

    def screw(self, lift=0.0):
        if not self.known:
            return []
        solid = _round(1.9, THICK, THICK + 1.3) + _round(0.9, -4, THICK)
        return [(STEEL, _mesh(self._put(solid, self.high + lift)))]

    def arrow(self, high, side=1):
        """An arrow that points at the shaft from this side, its tip this far from the arm."""
        solid = _round(0.05, 0, 4.6, 2.6) + _round(0.9, 4, 9)
        return [("color-F0421F-0", _mesh(self._put(solid if side > 0 else solid.mirror((0, 0, 1)), self.high + high)))]

    def points(self, meshes, view):
        """The side most of the piece points to, in words as somebody sees it who looks from `view`, or None for a wheel and for what points between two sides."""
        middle = np.mean([mesh.vertices.min(axis=0) + mesh.vertices.max(axis=0) for _, mesh in meshes], axis=0) / 2 - self.tip
        middle -= self.out * (middle @ self.out)
        size = max(float(np.ptp(np.concatenate([mesh.vertices for _, mesh in meshes]), axis=0).max()), 1.0)
        axis = int(np.argmax(np.abs(middle)))
        rest = np.delete(np.abs(middle), axis).max()
        if abs(middle[axis]) < size * 0.1 or rest > abs(middle[axis]) * 0.5:
            return None
        return (("to the left", "to the right"), ("to the front", "to the back"), ("down", "up"))[axis][int((middle[axis] > 0) != (axis < 2 and view[1] > 0))]  # from behind, left and front are the other way round


def _ends(kind):
    """Where the sides of the arm end, from its middle."""
    return {"two sides": [(15, 0), (-15, 0)], "one side": [(19, 0)], "cross": [(15, 0), (-15, 0), (0, 9), (0, -9)]}[kind]


def _round(r, low, high, r_high=None):
    import manifold3d

    return manifold3d.Manifold.cylinder(high - low, r, -1 if r_high is None else r_high, 32).translate((0, 0, low))


def _flat(kind, low, high):
    """The outline of the arm, from this height to that one."""
    import manifold3d

    return manifold3d.Manifold.batch_boolean(
        [manifold3d.Manifold.batch_hull([_round(2.6, low, high), _round(1.9, low, high).translate((x, y, 0))]) for x, y in _ends(kind)], manifold3d.OpType.Add)


def _mesh(solid):
    import trimesh

    made = solid.to_mesh()
    return trimesh.Trimesh(made.vert_properties[:, :3], made.tri_verts, process=False)
