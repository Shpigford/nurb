"""The steps for leather, in the order it is really worked in: holes while a piece is flat, then thinning, the edges
nobody reaches later, forming, folding, glue, sewing, hardware, and the last edges.

`instructions.assembly_plan` puts them in front of whatever else a design has."""

import math
import re

from . import leather_known

HARD = re.compile(r"\b(ring|buckle|bar|clasp|hook|carabiner|d-ring|keeper)s?\b", re.I)


def _and(words):
    return " and ".join([", ".join(words[:-1]), words[-1]] if len(words) > 1 else words)


def _mm(value):
    return f"{value:.1f}".removesuffix(".0") + " mm"


def lying(row, look, holes=True):
    """[(node name, mesh)] of a piece as it is cut, its smooth side up, in the color of `look`, a mesh of the finished one."""
    import manifold3d
    import trimesh

    from . import outlines

    shape = lambda loops: manifold3d.CrossSection(loops, manifold3d.FillRule.NonZero)  # noqa: E731
    region = shape([outlines.corners(row["outline"], 0.02)])
    turns = [n * math.pi / 8 for n in range(16)]
    rounds = [[(u + r * math.cos(t + k * outlines.TWIST), v + r * math.sin(t + k * outlines.TWIST)) for t in turns] for k, (u, v, r) in enumerate(row["rounds"])] if holes else []
    if inner := [*(outlines.corners(loop, 0.02) for loop in row["openings"]), *rounds]:
        region -= shape(inner)
    solid = region.extrude(row["thick"]).to_mesh()
    return [(look[0], trimesh.Trimesh(solid.vert_properties[:, :3], solid.tri_verts, process=False))]


def pages(leaves, kept, scene, view, laid):
    """[{text, pictures, uses, use}] for the leather in `leaves`, {place: leaf}. `kept` is the build's `_leather`,
    `scene` makes a picture of meshes, `view` is where it is looked at from and `laid` puts things side by side. The steps go by the tools of whoever has the
    design, and for a stranger (`by_hand`) by a knife, with one sentence for somebody with a laser."""
    rows = [{**row, "pieces": [p for p in row["pieces"] if p in leaves]} for row in kept["rows"]]
    rows = [row for row in rows if row["pieces"]]
    if not rows:
        return []
    row_of = {place: row for row in rows for place in row["pieces"]}
    name = lambda place: leaves[place]["label"]  # noqa: E731
    names = lambda some: _and(list(dict.fromkeys(f"the {row['name'][0].lower() + row['name'][1:] if row['name'][1:2].islower() else row['name']}" for row in some)))  # noqa: E731
    seen = lambda places: scene([mesh for place in dict.fromkeys(places) if place in leaves for mesh in leaves[place]["meshes"]])  # noqa: E731
    each = lambda some: [(seen(row["pieces"][:1]), view, row["name"]) for row in some[:6]]  # noqa: E731
    out = []

    def cut(some, holes=True):
        """The pieces before anything is folded or formed. A page online has one picture for a step, so all lie on it."""
        flats = [(lying(row, leaves[row["pieces"][0]]["meshes"][0], holes), row["name"]) for row in some[:6]]
        return [(scene(laid([meshes for meshes, _ in flats])), view, "")] if kept.get("by_hand") else [(scene(meshes), view, name) for meshes, name in flats]

    def say(text, pictures, uses=(), use=None):
        # The first sentence is the step, and the rest says how.
        text, _, more = text.partition(". ")
        # `use` is one tool after the other with a comma between, because a list of tools is made from it. What is bought
        # by its amount, like thread and glue, is on that other list.
        out.append({"heading": None, "text": text.rstrip(".") + ".", **({"more": more} if more else {}), "pictures": pictures, "hardware": (), "uses": list(uses), **({"use": use} if use else {})})

    seams, fixings = [s for s in kept["sewn"]["seams"] if s["piece"] in leaves], [f for f in kept["fixings"] if f["piece"] in leaves]
    formed = [row for row in rows if row["forms"]]
    flat = [row for row in rows if row["rounds"]]
    beam = kept.get("laser")
    if by_hand := kept.get("by_hand"):
        words = f"Cut out {names(rows)} with the paper pattern. Print it at 100%, tape it on the smooth side and cut along the lines with a sharp knife. Go along a metal ruler where they are straight."
        if by_hand["laser"]:
            words += " With a laser, use the laser file, smooth side down" + (", and skip the next step." if flat else ".")
        say(words, cut(rows, holes=False), use="Sharp knife, cutting mat, metal ruler")
    elif beam:
        say("Lay the leather in the laser with its smooth side down. The file shows every piece from the back, so the smoke lands where nobody looks. Tape over the smooth side keeps that clean too.", cut(rows), use="Laser cutter, wide masking tape")
    if flat:
        wide = max(seam["hole"] for seam in seams) if seams else None
        stitch = any(kind == "stitch" for row in flat for kind in row["kinds"])
        words = f"Make the holes in {names(flat)} now, while {'it lies' if len(flat) == 1 and len(flat[0]['pieces']) == 1 else 'they lie'} flat{', if the laser hasn’t cut them' if beam else ''}. Tape the paper pattern on the smooth side and go through each mark with an awl"
        words += f", {_mm(wide)} wide," if stitch and wide else ""
        words += " or with stitching chisels that have the same spacing." if stitch else "."
        if any(kind != "stitch" for row in flat for kind in row["kinds"]):
            words += " Punch the bigger ones with a round punch: the pattern shows them at their real size."
        if formed:
            words += f" Leave {names(formed)} without holes for now."
        say(words, cut(flat), use="Awl or stitching chisels, mallet, board to hit on")
    if thin := [row for row in rows if row["skives"]]:
        parts = [f"{names([row])} to {_mm(min(s['to'] for s in row['skives']))}" for row in thin]
        say(f"Thin {_and(parts)} between the dotted lines on the pattern. Shave the back, never the smooth side, a little at a time.", cut(thin), use="Skiving knife")
    if len(rows) > 1:
        which = "no stitches run along, because they are hard to reach once it is sewn" if seams else "are hard to reach once it is together"
        say(f"Smooth the edges that {which}. Sand them, dampen them or put edge finish on, and rub them with something round and smooth.", cut(rows), use="Fine sandpaper, edge slicker or smooth wooden dowel")
    if formed:
        rim = "Hold it down with clips or a frame round the edge"
        say(f"Form {names(formed)}. Wrap what goes in it in cling film. Hold the leather in lukewarm water until it is soft right through, lay it over with the smooth side up, and press it down round the edges with your fingers and something smooth. {rim}, and let it dry overnight, away from heat.", each(formed), use="Cling film, clips, smooth spoon")
        say(f"Lay {names(formed)} on the piece behind it and cut its edge level with that one. The pattern has 10 mm more all round, to hold on to while you formed it.", each(formed), use="Sharp knife")
    bent = [row for row in rows if not row["forms"] and any(abs(f["degrees"]) >= 60 for f in row["folds"])]
    into = [leaf["label"] for leaf in leaves.values() if leaf.get("how") == "bought" and HARD.search(leaf["label"]) and leaf["piece"] not in {f["piece"] for f in fixings}]
    if bent:
        words = f"Fold {names(bent)} at the dashed lines. Dampen the fold on both sides first and bend it slowly, so the smooth side doesn’t crack."
        if into:
            words += f" Put {_and([f'the {n[0].lower() + n[1:]}' for n in dict.fromkeys(into)])} in the fold before you close it."
        say(words, [(seen([*(p for row in bent for p in row["pieces"]), *(p for p, leaf in leaves.items() if leaf["label"] in into)]), view, "Folded")], uses=dict.fromkeys(into))
    snaps = [f for f in fixings if len(f["stack"]) > 1]
    if snaps:
        held = [p for p in leaves if p in row_of]
        say(f"Set {_and(list(dict.fromkeys(f['name'].replace('Line', 'the Line') for f in snaps)))} now, while you reach both sides. The cap goes in from the smooth side of the flap, the stud into the piece under it. Try the hole size on a scrap first, because snaps of one size differ.", [(seen([*held, *(f["piece"] for f in snaps)]), view, "Where it goes")], uses=[name(f["piece"]) for f in snaps], use="Snap setter, mallet")
    done, groups = [], []
    for seam in seams:
        # A pocket's two sides are one job.
        if groups and set(groups[-1][-1]["holds"]) == set(seam["holds"]):
            groups[-1].append(seam)
        else:
            groups.append([seam])
    for same in groups:
        places = [p for p in same[0]["holds"] if p in row_of]
        mine = list({id(row_of[p]): row_of[p] for p in places}.values())
        late = [row for row in mine if row["forms"]]
        glue = "Roughen the back along the stitch line, put a thin strip of glue there and press them together" if len(places) == 1 else "Put a thin strip of glue along the stitches and press them together, the holes over each other"
        holes, needs = _and([str(s["holes"]) for s in same]), max(s["needs"] for s in same) / 1000
        words = f"{'Glue and sew' if len(places) > 1 else 'Glue and sew the two layers of'} {names(mine)}{' together' if len(places) > 1 else ''}. {glue}. Let it dry."
        if late:
            words += f" Then push the awl through the holes of the piece behind, right through {names(late)}, so both have the same {holes}."
        words += f" Sew the {holes} holes with a needle on each end of {needs:.1f} m of thread{' for each row' if len(same) > 1 else ''}: both needles go through every hole, one from each side. Go back over the last two or three stitches, cut the thread and tuck it in."
        done = list(dict.fromkeys([*done, *places, *(s["piece"] for s in same), *(p for p, leaf in leaves.items() if leaf["label"] in into)]))
        say(words, [(seen(done), view, "Sewn")], uses=dict.fromkeys(name(p) for p in places))
    rivets = [f for f in fixings if len(f["stack"]) == 1]
    if rivets:
        held = [*row_of, *done, *(f["piece"] for f in rivets)]
        kinds = {}
        for f in rivets:
            kinds[name(f["piece"])] = kinds.get(name(f["piece"]), 0) + 1
        say(f"Push {_and([f'{many} × {what}' for what, many in kinds.items()])} through the holes and set {'it' if len(rivets) == 1 else 'them'} on something hard.", [(seen(dict.fromkeys(held)), view, "Where they go")], uses=list(kinds), use="Rivet setter, mallet")
    veg = any(leather_known.tanned(row["material"]) != "chrome" for row in rows)
    how = "Finish the outside edges. Sand them level, round them a little, dampen them or put gum on, and rub them until they shine." if veg else "Finish the outside edges. Trim them level and paint them with two thin coats of edge paint."
    say(how, [(seen([*row_of, *done]), view, "")], use="Fine sandpaper, edge slicker or smooth wooden dowel" if veg else "Edge paint")
    return out
