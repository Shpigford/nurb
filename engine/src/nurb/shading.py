"""The kind of job for a lamp: does somebody who sits or stands there look into the bulb?

The design is seen from where eyes are, all round it, and each pixel in which the bulb lies in front of every wall is bulb that dazzles. The bulb is
the one the design has already, from `lamp_bulb` or `lamp_socket`, and `lamps` knows its outline. This is about the bulb itself and where straight
lines go. How bright a shade glows depends on its plastic and isn't said.
"""

import base64
import math

import numpy as np

VERSION = 1
# mm from the seat and from the floor to the eye, 5th of 100 women, the middle, and 95th of 100 men: ANSUR II, 1,986 women and 4,082 men,
# tools.openlab.psu.edu/publicData. To stand was not measured there: it is their height less what is over the eyes.
SITS, STANDS = (698, 776, 860), (1421, 1579, 1753)
SLUMP, SHOES = (40, 20, 0), (0, 15, 30)  # mm lost by who sits at ease, and won by soles: nurb's own
TABLE, SEAT = (710, 760), (430, 485)  # mm over the floor, as shops give them: castlery.com, wayfair.com
NEAR, FAR = {"sitting": 350, "standing": 450}, 3000  # mm from the middle of the lamp to the eyes, nurb's own
# A lamp that is seen this much over the horizon or lower dazzles: 15 degrees for a frosted bulb (20 to 50 kcd/m2) and 30 for a clear one (over 500).
# EN 12464-1, table "Minimum shielding angles". Somebody who looks further up than that sees any lamp.
GLARE = (15.0, 30.0)
DOWN = 60.0  # degrees below the horizon, for who looks into a shade from over it: nurb's own
SHORT = 0.93  # of the length a bulb is drawn with, which is on the long side
AROUND = {"first": 12, "search": 12, "last": 36}
FARTHER = 5  # distances for each height
PIXELS = 48  # across the bulb
SPECK = 0.01  # of the bulb: less is the edge of a pixel
ROUND = 40  # corners of a drawn bulb


def plain(said):
    return {"over": said["over"], "high": said["high"], "people": list(said["people"]), "flip": bool(said["upside_down"])}


def eyes(plan):
    """[(who, the height of the eyes in mm over the lowest point of the design)], low to high for each."""
    rows = []
    for who in plan["people"]:
        for n, (sits, stands) in enumerate(zip(SITS, STANDS)):
            # The lowest eyes are those of a small person on a low chair at a high table.
            floor = SEAT[0] + (SEAT[1] - SEAT[0]) * n / 2 + sits - SLUMP[n] if who == "sitting" else stands + SHOES[n]
            ground = TABLE[1] + (TABLE[0] - TABLE[1]) * n / 2 if plan["over"] == "table" else 0
            rows.append((who, ("short", "average", "tall")[n], floor - ground - plan["high"]))
    return rows


def turned(outline):
    """(corners, faces) of this outline of (radius, height) turned round Z."""
    outline = np.asarray(outline, float)
    a = np.arange(ROUND) * 2 * math.pi / ROUND
    # Its flat sides lie inside the round bulb, so they go out until they are as large on average.
    wide = outline[:, :1] * (math.pi / ROUND / math.sin(math.pi / ROUND))
    points = np.stack([wide * np.cos(a), wide * np.sin(a), np.repeat(outline[:, 1:], ROUND, 1)], -1).reshape(-1, 3)
    n, k = np.meshgrid(np.arange(len(outline) - 1), np.arange(ROUND), indexing="ij")
    here, there = n * ROUND + k, n * ROUND + (k + 1) % ROUND
    return points, np.concatenate([np.stack([here, there, there + ROUND], -1), np.stack([here, there + ROUND, here + ROUND], -1)]).reshape(-1, 3)


def glass(bulb, socket, short):
    """(what of a bulb is lit, the socket and the neck below it), each as corners and faces in its own frame. The lower part of an LED bulb is its
    housing."""
    from . import lamps

    said = lamps.SOCKETS[socket]
    outline = np.array(lamps.bulb_profile(bulb, socket)) * (1, 1)
    neck, lit = outline[:3], outline[4:] if lamps.BULBS[bulb]["form"] == "reflector" else outline[3:]
    lit = lit - (0, lamps.BULBS[bulb]["length"] * (1 - short))
    across, tall = said["body"]
    below = [(0, said["cap"] - tall), (across / 2, said["cap"] - tall), (across / 2, said["cap"]), (neck[-1][0], said["cap"]), tuple(lit[0])]
    return turned(lit), turned(below)


def used(plan, points):
    """These points the way the lamp is used, or from there the way it is drawn: turned half round X."""
    return points * (1, -1, -1) if plan["flip"] else points


class Shape:
    """The walls of a design, and [the long and the short bulb, each with what is lit and what isn't] for each bulb in it."""


def shape(build, plan, fine):
    from . import builder, lamps

    out = Shape()
    solids = [solid for _, _, solid in builder.printed_parts(build.solid)] if build.scene else [build.solid]
    points, faces, many = [], [], 0
    for solid in solids:
        mesh = builder.to_mesh(solid, 0.1)
        points.append(np.asarray(mesh.vertices, float))
        faces.append(np.asarray(mesh.faces) + many)
        many += len(points[-1])
    out.walls = used(plan, np.concatenate(points)), np.concatenate(faces)
    out.low = float(out.walls[0][:, 2].min())
    out.bulbs, held = [], []
    for _, spec, at in builder._hardware_by_piece(build.solid):
        if spec["kind"] != "bulb":
            continue
        place = lamps._apply(at, np.zeros((1, 3)))[0]
        # A base with its socket and the shade over it both draw the same bulb.
        if all(np.linalg.norm(place - other) > lamps.BULB_GAP for other in held):
            held.append(place)
            socket = spec.get("socket") or lamps.BULBS[spec["size"]]["caps"][0]
            out.bulbs.append([[(used(plan, lamps._apply(at, points)), faces) for points, faces in glass(spec["size"], socket, short)] for short in (SHORT, 1.0)])
    return out


def worth(plan, shape):
    """The run is the cheap sum itself."""
    if not shape.bulbs:
        return {"state": "cant", "why": "no bulb is drawn in this design, so nurb can't say who sees it. Draw it where it sits with lamp_bulb(at, bulb)"}
    return {"state": "run"}


def cases(plan, when):
    return [{"glare": glare, "short": short, "around": AROUND[when]} for glare in GLARE for short in (0, 1)]


class View:
    """What one eye sees round the bulb: how near the walls are in each pixel, as one over how far ahead. That is flat over a triangle seen in
    perspective, and how far isn't."""

    def __init__(self, walls, lit, eye):
        corners = np.concatenate([one[0] for one in lit])
        middle = (corners.min(0) + corners.max(0)) / 2
        reach = np.linalg.norm(corners - middle, axis=1).max()
        far = np.linalg.norm(middle - eye)
        ahead = (middle - eye) / far
        side = np.cross(ahead, (0, 0, 1.0))
        side = side / np.linalg.norm(side) if np.linalg.norm(side) > 1e-6 else np.array((1.0, 0, 0))
        self.eye, self.axes = eye, np.stack([side, np.cross(side, ahead), ahead], 1)
        self.scale = PIXELS / 2 / (reach / math.sqrt(max(far**2 - reach**2, 1.0)))
        self.walls = self.near(walls)

    def near(self, solid):
        from . import zbuffer

        points, faces = solid
        x, y, z = ((points - self.eye) @ self.axes).T
        ahead = z > 1.0  # not what is beside the eye or behind it
        z = 1 / np.where(ahead, z, 1.0)
        x, y = x * z * self.scale + PIXELS / 2, y * z * self.scale + PIXELS / 2
        # On which sides of the picture each corner is. A triangle with all three beyond one of them isn't in it.
        out = (x < 0) | (x > PIXELS) * 2 | (y < 0) * 4 | (y > PIXELS) * 8 | ~ahead * 16
        a, b, c = out[faces.T]
        faces = faces[((a & b & c) == 0) & (((a | b | c) & 16) == 0)]
        return zbuffer.depths(x[faces], y[faces], z[faces], PIXELS, PIXELS)[1].reshape(PIXELS, PIXELS)

    def sees(self, lit, housing=None):
        """(how many pixels the bulb has, how near it is in each, in which of them nothing covers it)."""
        bulb = self.near(lit)
        cover = self.walls if housing is None else np.maximum(self.walls, self.near(housing))
        return np.isfinite(bulb).sum(), bulb, np.isfinite(bulb) & (bulb > cover)

    def places(self, pixels, near):
        """Where in space it is what these pixels show, that near."""
        y, x = ((pixels + 0.5 - PIXELS / 2) / self.scale).T
        return self.eye + np.stack([x, y, np.ones_like(x)], -1) @ self.axes.T / near[tuple(pixels.T)][:, None]


def ends(lit, eye):
    """Degrees over the horizon from this eye to the lowest and the highest of a bulb."""
    way = lit[0] - eye
    rises = np.degrees(np.arctan2(way[:, 2], np.hypot(way[:, 0], way[:, 1])))
    return float(rises.min()), float(rises.max())


def places(lit, low, who, high, around):
    """Where such eyes can be: all round, from right beside the lamp to across the room. Each angle from which a lamp dazzles has a place where
    the whole bulb is just at it, because that is where an edge that is a little too short shows it."""
    middle = (lit[0].min(0) + lit[0].max(0)) / 2
    eye = low + high
    far = []
    for limit in GLARE[::-1] if middle[2] > eye else (DOWN,):
        less, more = NEAR[who], FAR
        for _ in range(20):  # from `more` on, some of the bulb isn't further up or down than that
            half = (less + more) / 2
            lowest, highest = ends(lit, middle * (1, 1, 0) + (half, 0, eye))
            less, more = (less, half) if (lowest <= limit if middle[2] > eye else highest >= -limit) else (half, more)
        far.append(more)
    for far in [*far[:-1], *np.geomspace(far[-1], FAR, FARTHER - len(far) + 1)]:
        for n in range(around):
            a = 2 * math.pi * (n + 0.5) / around
            yield np.array((middle[0] + far * math.cos(a), middle[1] + far * math.sin(a), eye))


def run(shape, plan, cases, fine, stop=lambda: False, hands=1, show=False):
    from concurrent.futures import ThreadPoolExecutor

    looked, out = {}, []
    with ThreadPoolExecutor(hands) as pool:
        for around in dict.fromkeys(case["around"] for case in cases):
            jobs = [(n, bulb, eye) for bulb in shape.bulbs for n, (who, _, high) in enumerate(eyes(plan)) for eye in places(bulb[1][0], shape.low, who, high, around)]

            def look(job):
                n, bulb, eye = job
                if stop():
                    return None
                view = View(shape.walls, [lit for lit, _ in bulb], eye)
                parts = []
                for lit, housing in bulb:
                    whole, _, bare = view.sees(lit, housing)
                    lowest, highest = ends(lit, eye)
                    parts.append([float(bare.sum() / whole) if lowest <= glare + 0.2 and highest >= -DOWN - 0.2 else 0.0 for glare in GLARE])
                return n, bulb, eye, parts

            looked[around] = list(pool.map(look, jobs))
            if None in looked[around]:
                return None
    for case in cases:
        rows = looked[case["around"]]
        parts = np.array([row[3][case["short"]][GLARE.index(case["glare"])] for row in rows])
        worst = int(parts.argmax())
        most = float(parts[worst])
        ok = most <= SPECK
        goal = {"name": "hidden", "kind": "must", "ok": ok, "off": 0.0 if ok else round((most + float(parts.mean())) / 2, 4), "number": round(100 * most), "unit": "%"}
        one = {"goals": [goal]}
        if not ok:
            people = eyes(plan)
            who = sorted({rows[n][0] for n in np.flatnonzero(parts > SPECK)})
            one["who"] = [f"{people[n][1]} person who is {people[n][0]}" for n in who]
            how, at = _through(shape, rows[worst], case)
            goal.update(at=np.round(used(plan, at), 1).tolist(), why=f"{'somebody' if len(who) == len(people) else 'a ' + one['who'][0]} sees the bulb {how}")
        if show:
            one["show"] = {"ways": film(shape, plan, case, rows[worst])}
        out.append(one)
    return out


def _through(shape, row, case):
    """(which way the light gets out to this eye, the place of the design beside it)."""
    _, bulb, eye, _ = row
    view = View(shape.walls, [lit for lit, _ in bulb], eye)
    _, near, bare = view.sees(*bulb[case["short"]])
    spots = np.argwhere(bare)
    (seen,) = view.places(spots[[int(np.linalg.norm(spots - spots.mean(0), axis=1).argmin())]], near)  # in the middle of what is seen
    far = np.linalg.norm(seen - eye)
    way = (seen - eye) / far
    points = shape.walls[0]
    along = (points - eye) @ way
    between, along = points[(along > 0) & (along < far)], along[(along > 0) & (along < far)]
    if not len(between):
        return "with nothing in front of it", seen
    line = eye + along[:, None] * way
    n = int(np.linalg.norm(between - line, axis=1).argmin())
    beside, passes = between[n], line[n]
    level = np.cross(way, (0, 0, 1.0))
    near = between[np.abs((between - passes) @ (level / np.linalg.norm(level))) < 15]
    up = near[:, 2] - passes[2] if len(near) else np.zeros(1)
    how = "under the lower edge" if up.min() >= -0.5 else "over the upper edge" if up.max() <= 0.5 else "through an opening in the shade"
    return how, beside


LIGHTS, PICTURES = 11, 45


def film(shape, plan, case, row):
    """Light on its way from the bulb to an eye, as places like the ones `playing` records. What meets a wall stays there."""
    _, bulb, eye, _ = row
    lit, housing = bulb[case["short"]]
    view = View(shape.walls, [lit for lit, _ in bulb], eye)
    _, near, _ = view.sees(lit, housing)
    spots = np.argwhere(np.isfinite(near))
    spots = spots[np.linspace(0, len(spots) - 1, LIGHTS).round().astype(int)]
    corners = np.concatenate([points[faces] for points, faces in (shape.walls, housing)])
    a, one, two = corners[:, 0], corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0]
    rows = np.zeros((PICTURES, 2 + LIGHTS, 7), np.float32)
    rows[..., 6] = 1
    rows[:, 0, :3] = eye
    for n, start in enumerate(view.places(spots, near)):
        way = eye - start
        across = np.cross(way, two)
        flat = (one * across).sum(1)
        flat = np.where(np.abs(flat) < 1e-9, np.inf, flat)
        u, turn = ((start - a) * across).sum(1) / flat, np.cross(start - a, one)
        v, far = turn @ way / flat, (two * turn).sum(1) / flat
        meets = far[(u >= 0) & (v >= 0) & (u + v <= 1) & (far > 1e-4) & (far < 1)]
        rows[:, 2 + n, :3] = start + np.minimum(np.linspace(0, 1, PICTURES), meets.min(initial=1.0))[:, None] * way
    rows[..., :3] = used(plan, rows[..., :3])
    rows[:, 1, :3] = 0
    still, here = (0.0, 0.0, 0.0, 1.0), (0.0, 0.0, 0.0)
    things = [{"called": "eye", "parts": [["ball", [12.0], [], here, still]]},
              {"called": "bulb", "parts": [["hull", [], used(plan, lit[0]).round(2).tolist(), here, still]]}, *({"called": "light", "parts": [["ball", [2.0], [], here, still]]} for _ in spots)]
    return {"a_second": 30, "count": PICTURES, "things": things, "pieces": [], "rows": base64.b64encode(rows.astype("<f4").tobytes()).decode(), "timeless": True}


def known(shape, plan):
    """A round tube over a ball, whose edge hides the ball from a height that a line by hand gives."""
    a = np.linspace(0, math.pi, 24)
    ball, tube = turned(np.c_[30 * np.sin(a), 40 - 30 * np.cos(a)]), turned([(60, 0), (60, 200)])
    # Light that grazes the ball's lowest side and the edge of the tube on the eye's side.
    lo, hi = 0.0, math.pi / 2
    for _ in range(40):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if 40 * math.cos(mid) - 30 > 60 * math.sin(mid) else (lo, mid)
    for off, hidden in ((-3, True), (3, False)):
        angle = math.radians(math.degrees(lo) + off)
        eye = np.array((2000 * math.cos(angle) + 60, 0, -2000 * math.sin(angle)))
        whole, _, bare = View(tube, [ball], eye).sees(ball)
        if (bare.sum() <= SPECK * whole) != hidden:
            return "in nurb's own check a round edge didn't hide a ball where it does by hand, so nothing here can be trusted"
    return None


def judge(plan, cases, first, chosen=None):
    """It works when no eye sees the bulb, whichever bulb is in it. When only the brightest or only the longest shows, nurb can't tell."""

    def one(outcomes):
        goals = [one["goals"][0] for one in outcomes]
        failed = [n for n, goal in enumerate(goals) if not goal["ok"]]
        said = {"wrong": [], "unsure": []}
        if failed:
            worst = max(failed, key=lambda n: goals[n]["off"])
            row = {"goal": "hidden", "why": goals[worst]["why"], "at": goals[worst]["at"], "who": outcomes[worst]["who"]}
            if len(failed) < len(goals):
                frosted = [n for n in failed if cases[n]["glare"] == GLARE[0]]
                row["only"] = "with a longer or shorter bulb of the same name" if frosted else "with a clear bulb, not with a frosted one"
            said["unsure" if len(failed) < len(goals) else "wrong"].append(row)
        said["holds"] = False if said["wrong"] else None if failed else True
        said["runs"] = [("failed", max(failed, key=lambda n: goals[n]["off"]))] if failed else [("worked", len(goals) - 1)]
        return said

    out = {"may_say": "yes_no", "first": one(first)}
    if chosen is not None:
        out["chosen"] = one(chosen)
    out["holds"] = out["chosen" if chosen is not None else "first"]["holds"]
    out["search"] = out["holds"] is not True
    return out
