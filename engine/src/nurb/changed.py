"""A part that an assembly changed after use(): cut, joined to something, rounded, or taken apart with .solids().

The kernel makes a new solid then, and nothing recorded on the part is on it. Its faces still lie on the
part's own surfaces, though: the same objects in memory, at the place where the assembly put the part. So they say
which part it was and how it was moved, and it prints in its changed shape, on the side the part was drawn to print on.

What a part cut out of something else has the part's surfaces the other way round, and a pad drawn off one of its faces has
only that one. Neither is the part, so neither prints.
"""

import copy
import pathlib
from dataclasses import replace

from . import making

# A desk with a printed knob joined to it is no knob.
GROWN = 2.0


def claim(rec, solids):
    """Give each changed part among `solids`, which an assembly returned, its print in `rec.instances`. What was a printed
    part and can't be followed any more keeps its name in `_nurb_lost`, for the finding in making.py."""
    parts = {id(i.solid): i for i in rec.instances if making.of(i.solid) is None}
    todo = [s for s in solids if id(s) not in rec.obstacles and making.of(s) is None
            and not hasattr(s, "_nurb_instances") and not hasattr(s, "_nurb_posed") and getattr(s, "wrapped", None) is not None]
    if not parts or not todo:
        return
    known = {}
    for part, instance in parts.items():
        for surface, at, facing in _surfaces(instance.solid):
            known.setdefault(surface, []).append((part, at, facing))
    together = {}  # part -> [how often each of its bodies was placed, its prints so far]
    for solid in todo:
        _claim(rec, solid, parts, known, together)


def _claim(rec, solid, parts, known, together):
    found, lost = [], []
    label = (getattr(solid, "label", "") or "").replace("-", "_")
    named = [part for part, i in parts.items() if pathlib.Path(i.path).stem == label]
    for body in solid.solids():
        part, at, names = _whose(body, known, named)
        if part is None:
            lost += [pathlib.Path(parts[p].path).stem for p in names]
            continue
        group = next((g for g in found if g[0] == part and _near(g[1], at)), None)
        if group is None:
            found.append((part, at, [body]))
        else:
            group[2].append(body)
    grown = [g for g in found if sum(b.volume for b in g[2]) > GROWN * parts[g[0]].solid.volume]
    lost += [pathlib.Path(parts[part].path).stem for part, *_ in grown]
    found = [g for g in found if g not in grown]
    start = len(rec.instances)
    several = len({part for part, *_ in found}) < len(found)
    for part, at, bodies in found:
        instance = parts[part]
        name = pathlib.Path(instance.path).stem
        own = {b.wrapped.TShape() for b in instance.solid.solids()}
        mine = [b.wrapped.TShape() for b in bodies]
        if set(mine) == own:
            rec.instances.append(instance)
        elif getattr(instance.solid, "_nurb_in_place", None) and set(mine) <= own:
            # Bodies that print together, each posed by itself: one print for each full set.
            placed, prints = together.setdefault(part, ({}, [0]))
            for one in mine:
                placed[one] = placed.get(one, 0) + 1
            if max(placed.values()) > prints[0]:
                prints[0] += 1
                rec.instances.append(instance)
        else:
            n = len(rec.instances)
            rec.instances.append(replace(instance, solid=_printed(instance.solid, at, bodies), changed=n + 1, piece=str(n - start + 1) if several else ""))
        if len(found) == 1:
            _carry(instance.solid, at, solid)
            solid.label = getattr(solid, "label", "") or name
    if len(rec.instances) > start:
        solid._nurb_instances = range(start, len(rec.instances))
    elif found:
        solid._nurb_posed = True  # it prints with another body of its part
    if named and not found and not lost:
        lost.append(label)  # mirrored, scaled or made again: the kernel kept only its name
    if lost:
        solid._nurb_lost = tuple(dict.fromkeys(lost))


def _surfaces(shape):
    """[(surface, where it was moved to, which way it faces)] for every face."""
    from build123d import Location
    from nanocct.BRep import BRep_Tool
    from nanocct.TopAbs import TopAbs_ShapeEnum
    from nanocct.TopExp import TopExp_Explorer
    from nanocct.TopLoc import TopLoc_Location
    from build123d.topology import downcast

    out, faces = [], TopExp_Explorer(shape.wrapped, TopAbs_ShapeEnum.TopAbs_FACE)
    while faces.More():
        face, at = downcast(faces.Current()), TopLoc_Location()
        out.append((BRep_Tool.Surface_s(face, at), Location(at), face.Orientation()))
        faces.Next()
    return out


def _whose(body, known, named=()):
    """(the part this body was, where the assembly put that part, ()) or (None, None, the parts it could be). `named` are
    the parts its label names: a cut keeps the label, and a pad drawn off a face has none."""
    from nanocct.Geom import Geom_Plane

    ways, surfaces = [], {}  # [part, place, the faces that say so]
    for n, (surface, at, facing) in enumerate(_surfaces(body)):
        for part, its, faced in known.get(surface, ()):
            if faced != facing:
                continue
            surfaces[n] = surface
            place = at * its.inverse()
            way = next((w for w in ways if w[0] == part and _near(w[1], place)), None)
            if way is None:
                ways.append(way := (part, place, set()))
            way[2].add(n)
    if not ways:
        return None, None, ()
    part, place, faces = max(ways, key=lambda w: len(w[2]))
    if part not in named and len(set(surfaces.values())) == 1 and isinstance(next(iter(surfaces.values())), Geom_Plane):
        return None, None, ()
    if len(faces) < len(surfaces):
        return None, None, dict.fromkeys(w[0] for w in ways)
    return part, place, ()


def _near(a, b):
    a, b = a.wrapped.Transformation(), b.wrapped.Transformation()
    return all(abs(a.Value(r, c) - b.Value(r, c)) < 1e-5 for r in (1, 2, 3) for c in (1, 2, 3, 4))


def _printed(part, at, bodies):
    """These bodies where the part was before the assembly put it at `at`, with what the part asks of its print."""
    from build123d import Compound

    out = at.inverse() * (bodies[0] if len(bodies) == 1 else Compound(children=[copy.copy(b) for b in bodies]))
    _carry(part, type(at)(), out)
    return out


def _carry(part, at, out):
    """Give `out`, cut from `part` standing at `at`, the split, the hardware and the slicer settings of the part."""
    from .builder import Hardware, placed_hardware
    from .pieces import lower

    if hasattr(part, "_nurb_split"):
        out._nurb_split = part._nurb_split
    back, box = out.location.inverse(), out.bounding_box()
    inside = lambda p: all(lo - 1 <= v <= hi + 1 for lo, v, hi in zip(box.min, p, box.max))  # noqa: E731
    held = [(spec, back * at * place) for spec, place in placed_hardware(part) if inside((at * place).position)]
    if held:
        own = getattr(out, "_nurb_hardware", None)
        out._nurb_hardware = Hardware([*held, *(own.items if own else ())])
    printing = getattr(part, "_nurb_print", None)
    if printing is not None:
        stood = at * part.location * (printing.frame or type(at)()).inverse()
        out._nurb_print = replace(printing, frame=stood.inverse() * out.location, pauses=lower(printing.pauses, part, at.inverse() * out if printing.pauses else out))
