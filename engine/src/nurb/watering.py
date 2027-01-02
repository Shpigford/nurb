"""The kind of job for water: what stays in a soap dish or a planter and where, what a saucer holds, and whether a funnel runs over.

The design is a map of heights from above. Water fills each hollow until it runs over somewhere, and a hole only takes it once it stands
high enough to break its own skin. `native/src/pools.rs` finds those levels. Nothing flows in here, so nothing is said of time, and
a film and drops always stay on plastic, so nobody hears that something gets dry.
"""

import base64
import math

import numpy as np

from . import _native

VERSION = 1
CELLS, FINEST, ROUGHEST = 90_000, 0.4, 2.0  # of the map, and the sides of one in mm
TENSION, HEAVY = 0.0728, 998.0 * 9.80665  # N/m, and N/m3
# How much of what a book says the skin over a hole holds: no source has measured it for a dish, so this is wide. Soap makes it weaker.
SKIN, SOAPY = (0.35, 1.0), (0.15, 1.0)
# mm that stay on a flat floor after the rest has run off its edge. Water on a printed plate pulls itself into a drop of about 3 mm
# (from its contact angle, 71 to 106 degrees: cris.brighton.ac.uk/ws/files/32619332), and nobody has measured where it stops to run off.
# So this range is nurb's own.
PUDDLE = (0.0, 1.5)
TILTS = ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1))  # degrees that a table is off
SMALL = 1.0  # ml that nobody minds
SPARE = 0.1  # of what is poured
DRAWN = 200  # cells to a side, for the page
HIDDEN = 2.0  # ml of room under a roof, which the map can't see
# Liters a minute at home: the middle of all uses, and what nearly all stay under. Yarra Valley Water 2004,
# efiling.energy.ca.gov/GetDocument.aspx?tn=71104
TAPS = (2.6, 7.0)
# How much of a hole's width the water uses: 0.62 for an edge to 0.80 for a short pipe. Joye et al. 2003, Can. J. Chem. Eng.
LOSS = (0.62, 0.80)


def plain(said):
    return {"must": said["must"], "ml": said["ml"], "soapy": said["soapy"]}


class Shape:
    """A map of the design from above, in cells of `side` mm from `corner` on."""


def shape(build, plan, fine):
    from scipy import ndimage

    from . import builder, zbuffer

    scene = build.scene
    solids = [solid for _, _, solid in builder.printed_parts(build.solid)] if scene else [build.solid]
    meshes = [builder.to_mesh(solid, 0.05) for solid in solids]
    corners = np.concatenate([np.asarray(mesh.vertices)[np.asarray(mesh.faces)] for mesh in meshes])
    low, high = corners.min((0, 1)), corners.max((0, 1))
    out = Shape()
    out.side = h = float(np.clip(math.sqrt(np.prod(high[:2] - low[:2]) / CELLS), FINEST, ROUGHEST))
    out.wide, out.tall = (int(math.ceil(one / h)) + 4 for one in (high - low)[:2])
    out.corner = low[:2] - 2 * h
    x, y = (corners[..., 0] - out.corner[0]) / h, (corners[..., 1] - out.corner[1]) / h
    under, top = zbuffer.depths(x, y, corners[..., 2], out.tall, out.wide)
    out.top = np.where(np.isfinite(top), top, np.nan).reshape(out.tall, out.wide)
    under = np.where(np.isfinite(under), under, np.nan).reshape(out.top.shape)
    # Room between the highest and the lowest that isn't plastic is under a roof.
    out.hidden = max(0.0, float(np.nansum(out.top - under)) * h * h - sum(abs(mesh.volume) for mesh in meshes)) / 1000
    out.holes, out.across = np.zeros(out.top.shape, int), {}
    lots, count = ndimage.label(np.isnan(out.top))
    for n in range(1, count + 1):
        mine = lots == n
        if mine[0, 0]:
            continue
        middle = ndimage.distance_transform_edt(np.pad(mine, 1)).max()
        d = max(2 * middle - 0.5, 0.5) * h
        long = max(mine.sum() * h * h / (math.pi * d * d / 4), 1.0)
        rim = ndimage.binary_dilation(mine, np.ones((3, 3))) & ~np.isnan(out.top)
        out.holes[mine] = n
        out.across[n] = {"d": d, "long": long, "area": float(mine.sum() * h * h), "end": float(np.nanmin(under[rim]))}
    return out


def holds(hole, skin):
    """How many mm water stands over a hole before it goes down: twice as high over a round one as over a long slot of that width."""
    return skin * (2 + 2 / hole["long"]) * TENSION / (HEAVY * hole["d"] / 1000) * 1000


def pools(shape, tilt=(0, 0), skin=1.0, puddle=0.0, shut=False):
    """How deep water stays in each cell, mm, and the level it stands at, on a table that is so many degrees off. It runs over an edge only from
    `puddle` mm on. `shut` closes every hole."""
    rows, columns = np.mgrid[:shape.tall, :shape.wide]
    leans = shape.side * (columns * math.tan(math.radians(tilt[0])) + rows * math.tan(math.radians(tilt[1])))
    ground, sill = shape.top + leans, np.full(shape.top.shape, puddle)
    for n, hole in shape.across.items():
        sill[shape.holes == n] = np.inf if shut else max(holds(hole, skin), puddle)
    level = np.empty(ground.size)
    _native.water_levels(np.ascontiguousarray(ground), np.ascontiguousarray(sill), level)
    level = level.reshape(ground.shape)
    deep = np.where(np.isfinite(level) & ~np.isnan(ground), level - np.nan_to_num(ground), 0.0)
    return deep, level - leans


def worth(plan, shape):
    """The run takes some hundredths of a second, so it is the cheap sum itself."""
    if shape.hidden > HIDDEN:
        return {"state": "cant", "why": "this has a hollow under a roof, and nurb looks at it from above. It can't say where water stays in there"}
    if plan["must"] == "runs_through" and not shape.across:
        return {"state": "cant", "why": "nothing goes straight through this from top to bottom, so nurb can't say how water runs through it. Draw it the way it is used, with its spout down"}
    return {"state": "run"}


def cases(plan, when):
    if plan["must"] == "runs_through":
        return [{"loss": loss} for loss in LOSS]
    puddles = PUDDLE if plan["must"] == "drains" else (0.0, 0.0)  # what stands over a rim is nothing that a saucer keeps
    return [{"tilt": list(tilt), "skin": skin, "puddle": puddle} for skin, puddle in zip(SOAPY if plan["soapy"] else SKIN, puddles) for tilt in TILTS]


def run(shape, plan, cases, fine, stop=lambda: False, hands=1, show=False):
    out = []
    for case in cases:
        if stop():
            return None
        out.append(_through(shape, case) if plan["must"] == "runs_through" else _stays(shape, plan, case, show))
    return out


def surface(shape, deep, level):
    """The water as a page draws it: how high it stands in each cell and how deep it is there, NaN where none is. It goes a cell further than it
    stands, into the walls, so that no gap shows, and over each hole that holds it back."""
    from scipy import ndimage

    deep = np.where(deep > 0.05, deep, 0.0)
    every = max(1, math.ceil(max(deep.shape) / DRAWN))
    wet = deep > 0
    near = ndimage.distance_transform_edt(~wet, return_distances=True, return_indices=True) if wet.any() else (np.full(deep.shape, np.inf), np.zeros((2, *deep.shape), int))
    drawn = near[0] <= 1.5 * every
    for n in shape.across:
        mine = shape.holes == n
        rim = ndimage.binary_dilation(mine, np.ones((3, 3))) & ~mine
        drawn[mine] = wet[rim].all()
    rows = [np.where(drawn, one[tuple(near[1])], np.nan)[::every, ::every].astype(np.float32) for one in (level, deep)]
    return {"corner": [round(float(one + shape.side / 2), 3) for one in shape.corner], "side": shape.side * every, "tall": rows[0].shape[0], "wide": rows[0].shape[1], "rows": base64.b64encode(np.stack(rows).tobytes()).decode()}


def _at(shape, cell, z):
    y, x = np.unravel_index(cell, shape.top.shape)
    return [round(float(shape.corner[0] + (x + 0.5) * shape.side), 1), round(float(shape.corner[1] + (y + 0.5) * shape.side), 1), round(float(z), 1)]


def _stays(shape, plan, case, show):
    from scipy import ndimage

    deep, level = pools(shape, case["tilt"], case["skin"], case["puddle"])
    each = shape.side**2 / 1000
    deepest = int(deep.argmax())
    at = _at(shape, deepest, shape.top.ravel()[deepest]) if deep.max() > 0 else None
    if plan["must"] == "drains":
        stays = float(deep.sum() * each)
        stays = stays if plan["ml"] is None else min(stays, plan["ml"])
        most = max(SMALL, SPARE * (plan["ml"] or 0))
        goal = {"name": "drains", "kind": "must", "ok": stays <= most, "off": max(0.0, stays - most), "number": round(stays, 1), "unit": "ml"}
        goals = [goal if goal["ok"] else {**goal, "why": "water stays here", "at": at}, {"name": "stays", "kind": "least", "ok": True, "off": 0.0, "number": round(max(stays, 0.1), 1), "unit": "ml"}]
    else:
        lots, count = ndimage.label(deep > 0)
        largest = float(max(ndimage.sum(deep, lots, range(1, count + 1)), default=0.0) * each) if count else 0.0
        goal = {"name": "keeps", "kind": "must", "ok": largest >= plan["ml"], "off": max(0.0, plan["ml"] - largest), "number": round(largest, 1), "unit": "ml"}
        goals = [goal if goal["ok"] else {**goal, "why": "it runs over before all of the water is in", "at": at}]
    out = {"goals": goals}
    if show:
        # Only as much as is poured, standing lower in each hollow by the same part of its depth.
        if plan["ml"] is not None and deep.sum() * each > plan["ml"]:
            lots, count = ndimage.label(deep > 0)
            most = np.r_[0.0, ndimage.maximum(deep, lots, range(1, count + 1))][lots]
            less, more = 0.0, 1.0
            for _ in range(20):
                part = (less + more) / 2
                less, more = (part, more) if (deep - part * most).clip(0).sum() * each > plan["ml"] else (less, part)
            deep, level = (deep - more * most).clip(0), level - more * most
        out["show"] = {"level": surface(shape, deep, level)}
    return out


def _through(shape, case):
    """Full to where it runs over, a funnel lets so many liters a minute out at its end, and a tap gives more or less than that."""
    deep, level = pools(shape, shut=True)
    gives = 0.0
    for n, hole in shape.across.items():
        rows, columns = np.nonzero(shape.holes == n)
        near = level[max(rows.min() - 2, 0):rows.max() + 3, max(columns.min() - 2, 0):columns.max() + 3]
        full = np.nanmax(np.where(np.isfinite(near), near, np.nan)) - hole["end"]
        gives += case["loss"] * hole["area"] * 1e-6 * math.sqrt(2 * 9.80665 * max(full, 0) / 1000) * 60_000
    usual, strong = TAPS
    goal = {"name": "runs_through", "kind": "must", "ok": gives >= usual, "off": round(max(0.0, 1 - gives / usual), 4), "number": round(gives, 2), "unit": "l/min"}
    if not goal["ok"]:
        goal.update(why="it runs over under a tap as people mostly use it", at=_at(shape, int(np.nanargmax(shape.top)), np.nanmax(shape.top)))
    return {"goals": [goal], "spills": gives < strong}


def known(shape, plan):
    """A bowl cut from a ball, whose water a book has, and a plate that holds nothing."""
    bowl = Shape()
    bowl.side, bowl.tall, bowl.wide, bowl.corner, bowl.across = 1.0, 121, 121, np.zeros(2), {}
    far = np.hypot(*(np.mgrid[:121, :121] - 60.0))
    bowl.top, bowl.holes = np.where(far < 40, 30 - np.sqrt(np.maximum(50.0**2 - far**2, 0)), 0.0), np.zeros((121, 121), int)
    exact = math.pi * 20**2 * (3 * 50 - 20) / 3 / 1000
    if abs(pools(bowl)[0].sum() / 1000 - exact) > 0.01 * exact:
        return "in nurb's own check a round bowl didn't hold what it does by hand, so nothing here can be trusted"
    bowl.top = np.zeros((121, 121))
    if pools(bowl)[0].sum() > 1e-6:
        return "in nurb's own check water stood on a flat plate, so nothing here can be trusted"
    return None


def judge(plan, cases, first, chosen=None):
    def one(outcomes):
        said = {"wrong": [], "unsure": []}
        for goals in zip(*(one["goals"] for one in outcomes)):
            failed = [goal for goal in goals if not goal["ok"]]
            if failed:
                worst = max(failed, key=lambda goal: goal["off"])
                said["wrong" if len(failed) == len(goals) else "unsure"].append({"goal": worst["name"], "why": worst["why"], "at": worst["at"]})
        said["holds"] = False if said["wrong"] else None if said["unsure"] else True
        numbers = [one["goals"][0]["number"] for one in outcomes]
        if plan["must"] != "runs_through":
            said["ml"] = [min(numbers), max(numbers)]
        if said["holds"] and all(one.get("spills") for one in outcomes):
            said["also"] = "under a tap that is wide open it still runs over"
        said["worked"], said["of"] = sum(all(goal["ok"] for goal in one["goals"]) for one in outcomes), len(outcomes)
        worst = int(np.argmax([max(goal["off"] for goal in one["goals"]) for one in outcomes]))
        said["runs"] = [("failed" if not said["holds"] else "worked", worst)]
        return said

    out = {"may_say": "yes_no" if plan["must"] == "runs_through" else "number", "first": one(first)}
    if chosen is not None:
        out["chosen"] = one(chosen)
    out["holds"] = out["chosen" if chosen is not None else "first"]["holds"]
    out["search"] = out["holds"] is not True
    return out
