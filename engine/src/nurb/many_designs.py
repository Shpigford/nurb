"""A project with many designs that don't fit one another, as one page on nurb.app. Underneath it is a system whose `whole` is `set`
(docs/people/PROTOCOL.md, Systems): each design is a project of its own that says it is `for` this one, and `system_desk` packs and
`system_sending` sends them all with one yes.

What is made here is the project's own file, without any of its designs, and its picture: the first six, each in a cell of the same size, as its card shows them."""

import io
import json
import math

import numpy as np

from . import packing, published_system, raster, share

SHOWN = 6
CELL, ROOM = 360, 0.76  # pixels a side, and how much of it a design takes: as on the card of the site
SYSTEM = {"whole": published_system.SET, "base": None, "first": [], "fits": {}, "invented": None, "measured": frozenset()}


def is_many(system):
    return system["whole"] == published_system.SET


def inside(sources):
    """The names of those that are a piece of an assembly here, all the way down. `sources` is {name: code}. An assembly is one design."""
    from .shared import placed
    from .wholes import _reach

    uses = {name: placed(source) for name, source in sources.items()}
    return {piece for name in uses for piece in _reach(name, uses) if piece in uses}


def core(title, drawn, tools):
    """The project itself, ready to be packed. `drawn` has (picture, GLB) of the designs that stand in its picture, and `tools` are all of theirs."""
    from . import og

    png = picture([one for one, _ in drawn])
    shape = packing.light_view.lighter(view([glb for _, glb in drawn]), packing.VIEW)
    data = json.dumps(design(title), ensure_ascii=False).encode()
    return packing.Gathered(
        key=None, kind="whole", size=None, pieces=[], buy=[], tools=tools[:30], lost=[], design=[], notes=[], exposed=[], fixed=None, sources=[], help=None, glb=shape, plan={},
        entries=[({"path": "design.json", "kind": "design"}, data), ({"path": "view.glb", "kind": "view"}, shape), ({"path": "picture.png", "kind": "picture"}, png), ({"path": "social.png", "kind": "social"}, og.card(None, title, drawn=png))],
    )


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
