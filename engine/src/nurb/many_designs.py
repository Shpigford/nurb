"""A project with many designs that don't fit one another, as one page on nurb.app. Underneath it is a system whose `whole` is `set`
(docs/people/PROTOCOL.md, Systems): each design is a project of its own that says it is `for` this one, and `system_desk` packs and
`system_sending` sends them all with one yes.

What is made here is the project's own file, without any of its designs, and its picture: the first six, each in a cell of the same size, as its card shows them."""

import io
import math

import numpy as np

from . import packing, published_system, raster, share

SHOWN = 6
CELL, ROOM = 360, 0.76  # pixels a side, and how much of it a design takes: as on the card of the site
SYSTEM = {"whole": published_system.SET, "base": None, "first": [], "fits": {}, "invented": None, "measured": frozenset()}


def is_many(system):
    return system["whole"] == published_system.SET


def design(title):
    """Its `design.json`. Each design is in its own, so one that is taken down is in nobody's hands any more."""
    return {"format": share.MANY, "name": "project", "title": title, "source": ""}


def picture(pngs):
    """These pictures in three columns, clear where nothing is drawn."""
    from PIL import Image

    wide = min(len(pngs), 3)
    out = Image.new("RGBA", (wide * CELL, math.ceil(len(pngs) / 3) * CELL))
    for n, png in enumerate(pngs):
        shot, most = Image.open(io.BytesIO(png)).convert("RGBA"), round(CELL * ROOM)
        by = min(most / shot.width, most / shot.height)
        shot = shot.resize((max(round(shot.width * by), 1), max(round(shot.height * by), 1)), Image.LANCZOS)
        out.paste(shot, (n % 3 * CELL + (CELL - shot.width) // 2, n // 3 * CELL + (CELL - shot.height) // 2))
    return raster.encode_png(np.asarray(out))


def view(glbs):
    """The same designs side by side as one GLB, at their real sizes and each in its own colors."""
    import trimesh

    from . import in_use, tints

    opened = [in_use._open(packing.light_view.drawn(glb)) for glb in glbs]
    wide, deep = (max(one.extents[axis] for one in opened) * 1.25 for axis in (0, 1))
    out = trimesh.Scene()
    for n, loaded in enumerate(opened):
        low, high = loaded.bounds
        at = np.array([n % 3 * wide, -(n // 3) * deep, 0]) - [(low[0] + high[0]) / 2, (low[1] + high[1]) / 2, low[2]]
        worn = tints.worn(tints.surfaces(loaded))
        for m, node in enumerate(loaded.graph.nodes_geometry):
            transform, name = loaded.graph[node]
            points, faces = in_use.placed(loaded.geometry[name], transform)
            named = f"{worn.get(name, name).split('@')[0]}@design_{n + 1}@{m}"
            out.add_geometry(trimesh.Trimesh(points + at, faces, process=False), node_name=named, geom_name=named)
    return out.export(file_type="glb")
