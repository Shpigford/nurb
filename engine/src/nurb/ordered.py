"""A flat piece that a cutting service makes: what the build says about it, the checks before anybody gets
a file, and that file. nurb writes it and stops there. The person uploads it, orders and pays.

`survey` runs in the build. Everything else is plain Python for the serve, which never loads the kernel.
A file is made from the solid's own outline, opened again, and held against the triangles of the model on
screen. When the two differ by more than `sheets.AGREE` there is no file.
"""

import math

from . import dxf, outlines, sheets

UNITS = r"inches|inch|in|mm|\"|″"
FLAT = "nurb makes order files for flat pieces only, and this one"


def survey(found):
    """{piece: its outline, or {"problem": why there is no file, "short": that in a few words, when it has some}}
    for every ordered piece of a build."""
    return {one["piece"]: _read(one["solid"]) for one in found if one["made"] is not None and one["made"].how == "ordered"}


def _read(solid):
    from . import panels

    read = panels.read(solid)
    if "problem" in read:
        why = read["problem"]
        if "separate pieces" in why:
            return {"short": "It’s in separate pieces", "problem": f"{why}. The middle of a cut-out letter like O falls out too, so leave a bridge to it"}
        if "flat" in why or "curved from face to face" in why or "mesh" in why:
            return {"short": "It isn’t a flat piece", "problem": f"{FLAT} isn't. A bent or solid shape needs another way, like a flat design, a shop that takes 3D files, or something bought"}
        return {"problem": why.replace("flat-bottomed grooves and straight slanted edges", "nothing else")}
    if read["grooves"] or any(not h["through"] for h in read["holes"]):
        return {"short": "It has a cut that doesn’t go through", "problem": f"{FLAT} has something cut or drilled only partway through. Take it right through or leave it out. Engraving and raised letters can't go in the file either"}
    if read["edge_holes"]:
        return {"short": "It has a hole in its edge", "problem": f"{FLAT} has a hole in its edge. Leave it out and drill it at home"}
    if read["slants"] or read["eased"]:
        return {"short": "Its edges aren’t square", "problem": f"{FLAT} has a slanted, beveled or rounded edge. The cut goes straight down, so leave the edges square and file them at home"}
    sunk = [[*h["at"], h["d"], h["wide"], _side(h, read["thick"]), "counterbore" if any(s[0] == "bore" for s in h["steps"]) else "countersink"] for h in read["holes"] if h["steps"]]
    return {k: read[k] for k in ("size", "thick", "outline", "openings", "rounds", "at")} | {"sunk": sunk}


def _side(hole, thick):
    """Which face a hole opens out on: "front", "back" or "both"."""
    sides = {"front" if (step[-2] + step[-1]) / 2 > thick / 2 else "back" for step in hole["steps"]}
    return sides.pop() if len(sides) == 1 else "both"


def rows(found, read, told):
    """What the build keeps for the serve: one row for each kind of piece, by the name the page calls it."""
    out = {}
    for one in found:
        piece = one["piece"]
        if piece not in read:
            continue
        name = told[piece]["called"]
        row = out.setdefault(name, {"name": name, "material": one["made"].material, "pieces": [], "at": [], **{k: v for k, v in read[piece].items() if k != "at"}})
        row["pieces"].append(piece)
        if "at" in read[piece]:
            row["at"].append([[float(v) for v in line] for line in read[piece]["at"]])
    return list(out.values())


# ---- the check against the model ----


def _wrong(why):
    return sheets.Refused(f"nurb works every size out twice, and two of them don't agree: {why}. So there is no file yet. Ask for a change in the chat, and nurb tries again.")


def _model(glb, row):
    """[triangles in the piece's own frame] for each piece of a row, as the page draws them."""
    import numpy as np

    from . import instructions

    leaves, _ = instructions._leaves(glb)
    if set(leaves) == {""}:  # a part file of its own, which places nothing
        leaves = {row["pieces"][0]: leaves[""]}
    out = []
    for piece, at in zip(row["pieces"], row["at"]):
        if piece not in leaves:
            raise _wrong(f"{row['name']} isn't in the design")
        corners = np.concatenate([np.asarray(m.triangles, dtype=float) for _, m in leaves[piece]["meshes"]])
        back = np.linalg.inv(np.array(at))
        out.append((corners.reshape(-1, 3) @ back[:3, :3].T + back[:3, 3]).reshape(-1, 3, 3))
    return out


def _seen(corners):
    """The model from straight above, as closed lines of points: its outline and what is open right through it."""
    import manifold3d
    import numpy as np

    flat = corners[:, :, :2]
    a, b = flat[:, 1] - flat[:, 0], flat[:, 2] - flat[:, 0]
    turns = a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0]
    # The far face winds the other way, and would cancel the near one out.
    whole = manifold3d.CrossSection([t if way > 0 else t[::-1] for t, way in zip(flat, turns) if abs(way) > 1e-7], manifold3d.FillRule.NonZero)
    return [np.asarray(p) for p in whole.to_polygons()], whole.area()


def against(row, corners, loops, over):
    """Raises Refused unless these loops are the model's own outline and holes, everywhere, the same way round."""
    import numpy as np

    thick = float(np.ptp(corners[:, :, 2]))
    if abs(thick - row["thick"]) > sheets.AGREE:
        raise _wrong(f"{row['name']} is {row['thick']:.2f} mm thick on the list and {thick:.2f} mm in the design")
    if over:
        loops = [outlines.turned_over(loop, row["size"][0]) for loop in loops]
    # Two alike can lie turned round or over from one another. The first was read as it lies.
    ways = [(False, False), (True, True), (True, False), (False, True)]
    length, width = row["size"]
    why = None
    seen, much = _seen(corners)
    for flip_u, flip_v in ways if row.get("_alike") else ways[:1]:
        lines = [np.stack([length - p[:, 0] if flip_u else p[:, 0], width - p[:, 1] if flip_v else p[:, 1]], axis=1) for p in seen]
        why = _apart(lines, much, loops)
        if why is None:
            return
    raise _wrong(f"{why} of {row['name']} isn't where the design has it")


def _apart(lines, much, loops):
    """What differs between the model's flat-sided lines and these loops, or None."""
    import numpy as np

    if len(lines) != len(loops):
        return "a hole"
    left, slack = list(range(len(loops))), 0.0
    order = sorted(range(len(lines)), key=lambda k: -np.ptp(lines[k], axis=0).max())
    boxes = []
    for loop in loops:
        points = outlines.sampled(loop, 1.0)[0]
        boxes.append(((points.min(axis=0) + points.max(axis=0)) / 2, np.ptp(points, axis=0)))
    for k in order:
        line, best = lines[k], None
        middle = (line.min(axis=0) + line.max(axis=0)) / 2
        wide = np.ptp(line, axis=0)
        near = [(float(np.linalg.norm(boxes[n][0] - middle)) + float(np.abs(boxes[n][1] - wide).sum()), n) for n in left]
        for _, n in sorted(near)[:3]:
            sag = _fits(line, loops[n])
            if sag is not None:
                best = n, sag
                break
        if best is None:
            return "the outline" if k == order[0] else "a hole"
        left.remove(best[0])
        slack += best[1]
    mine = abs(outlines.area(max(loops, key=lambda loop: abs(outlines.area(loop)))))
    mine = 2 * mine - sum(abs(outlines.area(loop)) for loop in loops)
    # Flat facets cut a sliver off every arc, and the rest has to weigh the same.
    if abs(mine - much) > slack + 0.02 * sum(map(outlines.length, loops)):
        return "the area"
    return None


def _fits(line, loop):
    """The area its flat facets may cost when a line of the model lies on a loop all along both, or None.
    The corners of the facets lie on the true curve, and only the straight run between two of them leaves it."""
    import numpy as np

    if outlines.between(line, loop).max() > sheets.AGREE:
        return None
    after = np.roll(line, -1, axis=0)
    points, sag = [], []
    for n, c in enumerate(loop):
        end = loop[(n + 1) % len(loop)]
        if len(c) == 2:
            points.append(np.linspace(c, end[:2], max(2, int(math.dist(c, end[:2]) / 2) + 2)))
            sag.append(np.zeros(len(points[-1])))
            continue
        start, sweep = outlines.turn(c, end)
        turned = start + c[5] * sweep * np.linspace(0, 1, max(3, int(sweep * c[4] / 1) + 3))
        points.append(np.stack([c[2] + c[4] * np.cos(turned), c[3] + c[4] * np.sin(turned)], axis=1))
        sag.append(np.full(len(turned), c[4]))
    points, radius = np.concatenate(points), np.concatenate(sag)
    along = after - line
    long = np.linalg.norm(along, axis=1)
    off, facet = np.empty(len(points)), np.empty(len(points), dtype=int)
    for at in range(0, len(points), 500):
        p = points[at : at + 500, None]
        t = np.clip(((p - line) * along).sum(-1) / np.maximum(long**2, 1e-18), 0, 1)
        far = np.linalg.norm(line + t[..., None] * along - p, axis=-1)
        k = far.argmin(axis=1)
        off[at : at + 500], facet[at : at + 500] = far[np.arange(len(k)), k], k
    # A facet can span several arcs, and leaves the curve by no more than its tightest one lets it.
    tight = np.full(len(line), np.inf)
    np.minimum.at(tight, facet[radius > 0], radius[radius > 0])
    allowed = np.where(radius > 0, np.minimum(long[facet] ** 2 / (8 * tight[facet]), sheets.SAG), 0.0)
    if (off > sheets.AGREE + 1.05 * allowed).any():
        return None
    return float((off * 1.0).mean() * outlines.length(loop) * 1.5)


# ---- the file ----


def _same(file, solid):
    """Are the lines of the file those read off the solid, to a hundredth of a mm, each on each?"""
    left = list(solid)
    for loop in file:
        points = outlines.sampled(loop, 0.5)[0]
        for n, other in enumerate(left):
            if abs(abs(outlines.area(loop)) - abs(outlines.area(other))) < 0.01 * outlines.length(other) \
                    and outlines.between(points, other, 0.5).max() < 0.01 and outlines.between(outlines.sampled(other, 0.5)[0], loop, 0.5).max() < 0.01:
                del left[n]
                break
        else:
            return False
    return not left


def _facing(row):
    """(outline and openings, round holes, turned over?): the piece seen from the side its countersinks are on,
    or from the one that looks up, or to the front, where it stands in the design. Letters read right from there."""
    loops, rounds = [row["outline"], *row["openings"]], row["rounds"]
    back = sum({"back": 1, "front": -1}.get(s[4], 0) for s in row["sunk"])
    x, y, z = (line[2] for line in row["at"][0][:3])
    looks = z if abs(z) > 0.3 else -y if abs(y) > 0.3 else x
    if back < 0 or (back == 0 and looks > 0):
        return loops, rounds, False
    length = row["size"][0]
    return [outlines.turned_over(loop, length) for loop in loops], [[length - u, v, r] for u, v, r in rounds], True


def mouths(row):
    """[(u, v, how wide, "Countersink")] on the side the file and the page show."""
    over = _facing(row)[2]
    return [(row["size"][0] - u if over else u, v, wide, kind.capitalize()) for u, v, _, wide, face, kind in row["sunk"] if face in ("both", "back" if over else "front")]


def drawn(row, glb, unit):
    """(the DXF, its outline, its openings), or Refused with why there is none."""
    if "problem" in row:
        raise sheets.Refused(f"{row['problem']}.")
    loops, rounds, _ = _facing(row)
    data = dxf.write(loops, rounds, unit)
    return data, *proved(data, row, glb, unit)


def proved(data, row, glb, unit):
    """The (outline, openings) of a finished file, once they are seen to be the design's. Nothing here
    knows how the file was made: it is read, and held against the triangles of every piece it is for."""
    loops, rounds, over = _facing(row)
    try:
        found = dxf.read(data)
        outer, inner = dxf.checked(found)
    except (dxf.Wrong, KeyError, ValueError) as why:
        raise _wrong(f"the file of {row['name']} came out wrong, {why}") from None
    # The straight sides of the file have to be straight, which facets alone could not tell from a shallow arc.
    if not _same([outer, *inner], [*loops, *map(outlines.ring, rounds)]):
        raise _wrong(f"the file of {row['name']} isn't the shape the design has")
    if found["unit"] != unit or len(found["rounds"]) != len(rounds) + sum(outlines.circle(loop) is not None for loop in loops):
        raise _wrong(f"the file of {row['name']} came out wrong")
    for n, corners in enumerate(_model(glb, row)):
        against({**row, "_alike": n > 0}, corners, [outer, *inner], over)
    return outer, inner


def unit_of(kept, materials, have):
    """What the sheet beside it is said in too: one project has one unit. When nobody said one, it is
    inches for a design that comes out even in inches and not in mm."""
    unit = sheets.unit_of(have, materials)
    sizes = [v for row in kept for v in row.get("size", ())]
    if unit == "mm" and sizes and sheets.unit_of(have, [*materials, "1 in"]) == "in":
        off = lambda step: max(abs(v / step - round(v / step)) * step for v in sizes)  # noqa: E731
        if off(sheets.INCH / 16) < 0.01 < off(0.5):
            return "in"
    return unit


def made(stats, findings, glb, have):
    """(unit, [each row with its file and what it holds, or with why there is none])."""
    from . import checks

    kept = stats.get("_order") or []
    unit = unit_of(kept, [row["material"] for row in (stats.get("making") or {}).get("rows", ()) if row.get("material")], have)
    broken = [f["message"].rstrip(".") + "." for f in findings if f.get("severity") == checks.FAIL and f.get("rule") in ("solids", "mesh", "check")]
    out = []
    for row in kept:
        try:
            if broken:
                raise sheets.Refused(" ".join(dict.fromkeys(broken)))
            data, outer, inner = drawn(row, glb, unit)
            out.append({**row, "file": data, "outer": outer, "inner": inner})
        except sheets.Refused as why:
            # The few words are about the piece's own problem, and other reasons have none.
            out.append({**{k: v for k, v in row.items() if k != "short" or str(why) == f"{row.get('problem')}."}, "refused": str(why)})
    return unit, out


# ---- the pieces on the stage ----


def laid(rows_, glb):
    """Every ordered piece of a build lying flat beside the others, as a GLB in the design's own colors, the way
    each file shows it. The biggest first, in rows about as wide as they are deep."""
    import numpy as np
    from . import builder, instructions

    leaves, _ = instructions._leaves(glb)
    if set(leaves) == {""}:  # a part file of its own, which places nothing
        leaves = {rows_[0]["pieces"][0]: leaves[""]}
    flat = []
    for row in rows_:
        # A piece without a file has no frame of its own that a build could find, and stands as it is designed.
        over = "at" in row and row["at"] and "sunk" in row and _facing(row)[2]
        for n, piece in enumerate(row["pieces"]):
            if piece not in leaves:
                continue
            back = np.linalg.inv(np.array(row["at"][n])) if row.get("at") else np.eye(4)
            if over:
                back = np.diag([-1.0, 1.0, -1.0, 1.0]) @ back
            meshes = [(name, mesh.copy()) for name, mesh in leaves[piece]["meshes"]]
            for _, mesh in meshes:
                mesh.apply_transform(back)
            low, high = instructions._span(meshes)
            flat.append((high - low, low, meshes, row["name"]))
    flat.sort(key=lambda one: -one[0][0] * one[0][1])
    if not flat:
        raise sheets.Refused("Nothing in this design is ordered.")
    gap = 0.06 * max(float(max(size[:2])) for size, *_ in flat)
    wide = max(max(float(size[0]) for size, *_ in flat), 1.2 * math.sqrt(sum(float((size[0] + gap) * (size[1] + gap)) for size, *_ in flat)))
    nodes, x, y, deep = {}, 0.0, 0.0, 0.0
    for n, (size, low, meshes, name) in enumerate(flat):
        if x and x + size[0] > wide + 1e-6:
            x, y, deep = 0.0, y - deep - gap, 0.0
        for node, mesh in meshes:
            mesh.apply_translation((x - low[0], y - size[1] - low[1], -low[2]))
            nodes.setdefault(node if len(flat) == 1 else f"{node.split('@')[0]}@{name}@{n}", []).append(mesh)
        x, deep = x + float(size[0]) + gap, max(deep, float(size[1]))
    return builder._nodes_glb(nodes)


# ---- what the page and the agent are told ----


def says(material, thick):
    """Has this material's own name said its thickness, as "3/16 in mild steel" does?"""
    return any(abs(mm - thick) < 0.06 for mm, _ in _said(material))


def _said(material):
    """[(mm, the words)] for every size in a material's name."""
    import re

    out = []
    for words, said, unit in re.findall(rf"((?<![\d.\-/])(\d+(?:-\d+/\d+|/\d+|\.\d+)?|\.\d+)[\s-]*({UNITS}))(?![a-z])", material, re.I):
        out.append((sheets.heard(said if said[0] != "." else f"0{said}", "mm" if unit.lower() == "mm" else "in"), words))
    return out


def _apart_from_its_name(material, thick, unit):
    """A warning when the material's name says another thickness than the piece has: the person picks by the name."""
    import re

    is_ = f"The piece is {sheets.exact(thick, unit)} {unit} thick"
    said = _said(material)
    if said and all(abs(mm - thick) > max(0.1, 0.03 * thick) for mm, _ in said):
        return f"{is_}, and its material says {said[0][1]}. Make the two agree before you order."
    if re.search(r"\b\d+[\s-]*(ga|gauge)\b", material, re.I):
        return f"{is_}. A gauge is another thickness in each metal, so pick by the size."
    return None


def _plain(material, thick):
    """The material without the thickness it starts with, which the page says on its own."""
    import re

    if says(material, thick):
        rest = re.sub(rf"^\s*[\d.][\d\-/.]*[\s-]*({UNITS})(\s+thick)?\s+", "", material, flags=re.I)
        material = rest or material
    return material[:1].upper() + material[1:]


def _across(row, unit):
    return " × ".join(sheets.exact(v, unit) for v in row["size"]) + f" {unit}"


def line(row, unit):
    """"3/16 in mild steel, 8 × 8 in", under the name on the printed page."""
    material = _plain(row["material"], row["thick"])
    # The page fonts lack some alphabets, and half a word is worse than none.
    material = "" if any(ord(ch) > 255 and ch.isalpha() for ch in material) else f" {material[0].lower() + material[1:] if material[1:2].islower() else material}"
    return f"{sheets.exact(row['thick'], unit)} {unit}{material or ' thick'}, {_across(row, unit)}. Seen from {'its front' if not row['sunk'] else 'the side with the wider holes'}."


def filename(row, unit):
    """The name says what a person is asked for at the upload."""
    material = _plain(row["material"], row["thick"]).lower()
    thick = f"{row['thick'] / sheets.INCH:.3f}" if unit == "in" else sheets.exact(row["thick"], "mm")
    return f"{row['name']}, {material}, {thick} {unit} thick.dxf"


def _notes(row, unit):
    out = []
    for kind in ("countersink", "counterbore"):
        mine = [s for s in row["sunk"] if s[5] == kind]
        if not mine:
            continue
        n, both = len(mine), len({s[4] for s in mine} | ({"front", "back"} if any(s[4] == "both" for s in mine) else set())) > 1
        wide = " and ".join(f"{one} {unit}" for one in sorted({sheets.exact(s[3], unit) for s in mine}))
        out.append(f"{n} hole{'s have' if n > 1 else ' has'} a {kind} {wide} wide{', and not all from one side' if both else ''}. The file has only the plain hole{'s' if n > 1 else ''}, so ask for the {kind} when you order or cut it at home. The page to print shows where"
                   + (" on the side it is seen from." if both else "."))
    return out


def shown(unit, rows_):
    """What Make shows for each ordered piece, every size in words."""
    from . import services

    pieces = []
    for row in rows_:
        piece = {"name": row["name"], "count": len(row["pieces"])}
        if "refused" in row:
            pieces.append({**piece, "material": row["material"][:1].upper() + row["material"][1:], "refused": row["refused"], **({"short": row["short"]} if "short" in row else {})})
            continue
        piece |= {"material": _plain(row["material"], row["thick"]), "size": _across(row, unit), "about": " × ".join(sheets.about(v, unit) for v in row["size"]), "thick": f"{sheets.exact(row['thick'], unit)} {unit}"}
        judged = services.judge(row, unit)
        if differs := _apart_from_its_name(row["material"], row["thick"], unit):
            judged["wrong"].insert(0, differs)
            judged["answers"].insert(0, {"is": "thickness", "service": None, "text": differs})
        pieces.append({**piece, "notes": _notes(row, unit), **judged})
    return {"unit": unit, "pieces": pieces}
