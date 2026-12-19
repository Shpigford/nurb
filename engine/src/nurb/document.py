"""Pages to print or keep: assembly instructions, a parts list, a build sheet.

A page is a heading, a few sentences and one or more pictures of parts, drawn by the
same rasterizer as every other picture nurb hands out. The words and the poses are the
agent's; the layout is fixed, so every page of a set reads the same. Pillow lays the
page out and writes the PDF itself, so this adds no dependency.
"""

import concurrent.futures
import functools
import io
import itertools
import math
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from . import raster
from .og import BRAND
from .text import FONTS_DIR

# US Letter, landscape, at 150 dpi: big enough to print, small enough to send.
DPI = 150
PAGE = (1650, 1275)
MARGIN = 90
GUTTER = 36
INK = (0x1F, 0x23, 0x2B)
MUTED = (0x6B, 0x72, 0x80)
RULE = (0xE3, 0xE6, 0xEB)
PAPER = raster.PAPER


def _bold(size):
    return ImageFont.truetype(str(FONTS_DIR / "LiberationSans-Bold.ttf"), size)


def _regular(size):
    # Pillow's own scalable face. nurb ships only bold faces, cut for printing letters.
    return ImageFont.load_default(size=size)


@functools.cache
def _lockup():
    """nurb's lockup at footer size, the same file the share link's card shows."""
    lockup = Image.open(BRAND / "lockup.png").convert("RGBA")
    return lockup.resize((round(26 * lockup.width / lockup.height), 26), Image.LANCZOS)


def _wrap(draw, text, font, width):
    """Lines that fit `width`, breaking at spaces and keeping the writer's own breaks."""
    lines = []
    for paragraph in text.split("\n"):
        line = ""
        for word in paragraph.split():
            trial = f"{line} {word}".strip()
            if line and draw.textlength(trial, font=font) > width:
                lines.append(line)
                line = word
            else:
                line = trial
        lines.append(line)
    return lines


def _grid(count, compact=False):
    """(columns, rows) for this many pictures: one row up to three, then two rows. `compact`
    keeps a few pictures the size eight would be: a screw that fills a page says nothing."""
    if compact:
        return max(4, math.ceil(count / 2)), 2
    if count <= 3:
        return count, 1
    columns = math.ceil(count / 2)
    return columns, 2


def page(heading, text, pictures, footer, hardware=(), compact=False):
    """One page as an RGB image.

    `pictures` is a list of (glb bytes, view, label): a view is a name from raster.VIEWS
    or an x,y,z direction, and a label (may be empty) is written under its picture. A pair
    of GLBs draws the second over the first, faded. `compact` draws a few pictures small.
    `hardware` is (glb bytes, count, name) for each kind of screw or insert the page
    uses, boxed at the top right the way flat-pack instructions do it.
    """
    canvas = Image.new("RGB", PAGE, PAPER)
    draw = ImageDraw.Draw(canvas)
    width, height = PAGE

    big = _bold(110)
    body = _regular(34)
    left, top = MARGIN, MARGIN
    heading_w = draw.textlength(heading, font=big) if heading else 0
    # Leave the words beside it a column worth reading.
    if heading_w > width - 2 * MARGIN - 600:
        raise ValueError(f"the heading {heading!r} is too wide for the page; shorten it to a number or a word or two")
    if heading:
        draw.text((left, top - 18), heading, font=big, fill=INK)
    text_x = left + (heading_w + 48 if heading else 0)
    # As many across as still leave the words a column worth reading.
    box = _hardware_box(hardware, max(1, min(3, int(width - MARGIN - text_x - 450) // 250))) if hardware else None
    if box:
        canvas.paste(box, (width - MARGIN - box.width, top))
    lines = _wrap(draw, text or "", body, width - MARGIN - text_x - (box.width + 48 if box else 0))
    step = 46
    for i, line in enumerate(lines):
        draw.text((text_x, top + 10 + i * step), line, font=body, fill=INK)
    band = max(110 if heading else 0, 10 + len(lines) * step if text else 0, box.height if box else 0)

    small = _regular(24)
    foot_y = height - MARGIN + 20
    draw.line((left, foot_y - 18, width - MARGIN, foot_y - 18), fill=RULE, width=2)
    title, number = footer
    draw.text((left, foot_y), title, font=small, fill=MUTED)
    draw.text((width - MARGIN - draw.textlength(number, font=small), foot_y), number, font=small, fill=MUTED)
    # Pages leave the app: printed, taped to a shelf, handed to whoever builds the thing.
    made = "Made with"
    mark = _lockup()
    made_w = draw.textlength(made, font=small)
    x = round((width - made_w - 10 - mark.width) / 2)
    draw.text((x, foot_y), made, font=small, fill=MUTED)
    canvas.paste(mark, (x + round(made_w) + 10, foot_y + 1), mark)

    area_top = top + band + GUTTER
    area_bottom = foot_y - 18 - GUTTER
    if pictures and area_bottom - area_top < 200:
        raise ValueError(f"the words on the page headed {heading!r} leave no room for its pictures; shorten them")
    columns, rows = _grid(len(pictures), compact)
    cell_w = (width - 2 * MARGIN - (columns - 1) * GUTTER) // columns
    cell_h = (area_bottom - area_top - (rows - 1) * GUTTER) // rows
    font, labels = _fit_labels(draw, [label for _, _, label in pictures], cell_w)
    step = round(font.size * 1.25)
    label_h = 8 + max(len(lines) for lines in labels) * step if any(labels) else 0
    for i, ((glb, view, _), lines) in enumerate(zip(pictures, labels)):
        x = left + (i % columns) * (cell_w + GUTTER)
        y = area_top + (i // columns) * (cell_h + GUTTER)
        draw_glb = raster.frame if isinstance(glb, bytes) else lambda pair, *rest: raster.pointed_out(*pair, *rest)
        picture = draw_glb(glb, view, cell_w, cell_h - label_h)
        canvas.paste(Image.fromarray(raster._flatten(picture)), (x, y))
        for n, line in enumerate(lines):
            line_y = y + cell_h - label_h + 4 + n * step
            draw.text((x + (cell_w - draw.textlength(line, font=font)) / 2, line_y), line, font=font, fill=INK)
    return canvas


def _hardware_box(items, across):
    """Each kind of hardware a step uses, drawn big enough to pick out of the bag, with
    how many, in one outlined box."""
    cell_w, picture_h, pad = 250, 110, 16
    draw = ImageDraw.Draw(Image.new("RGB", (1, 1)))
    font, labels = _fit_labels(draw, [f"{count}x {name}" for _, count, name in items], cell_w - 2 * pad)
    step = round(font.size * 1.25)
    cell_h = pad + picture_h + 8 + max(len(lines) for lines in labels) * step + pad
    columns = min(across, len(items))
    box = Image.new("RGB", (columns * cell_w, math.ceil(len(items) / columns) * cell_h), PAPER)
    draw = ImageDraw.Draw(box)
    draw.rounded_rectangle((0, 0, box.width - 1, box.height - 1), radius=14, outline=RULE, width=2)
    for i, ((glb, _, _), lines) in enumerate(zip(items, labels)):
        x, y = (i % columns) * cell_w, (i // columns) * cell_h + pad
        picture = raster.frame(glb, None, cell_w - 2 * pad, picture_h, shadow=None)
        box.paste(Image.fromarray(raster._flatten(picture)), (x + pad, y))
        for n, line in enumerate(lines):
            draw.text((x + (cell_w - draw.textlength(line, font=font)) / 2, y + picture_h + 8 + n * step), line, font=font, fill=INK)
    return box


def _fit_labels(draw, labels, width):
    """One font for every label on the page, and each label as the lines that fit under
    a picture `width` wide. A label is often a part's own name, which nobody chose to fit
    a page: so one line as large as fits, else two, and cut short only when the smallest
    size still cannot hold it."""
    for count, sizes in ((1, (30, 27, 24)), (2, (30, 27, 24, 22, 20))):
        for size in sizes:
            font = _bold(size)
            wrapped = [_wrap(draw, label, font, width) if label else [] for label in labels]
            if all(len(lines) <= count and all(draw.textlength(line, font=font) <= width for line in lines) for lines in wrapped):
                return font, wrapped
    cut = []
    for lines in wrapped:
        if len(lines) > 2:
            lines = [lines[0], " ".join(lines[1:])]
        cut.append([_cut(draw, line, font, width) for line in lines])
    return font, cut


def _cut(draw, text, font, width):
    """`text`, ended with an ellipsis as early as it takes to fit `width`."""
    if draw.textlength(text, font=font) <= width:
        return text
    while text and draw.textlength(text + "…", font=font) > width:
        text = text[:-1]
    return text.rstrip() + "…"


def pdf(images):
    """The pages as one PDF."""
    out = io.BytesIO()
    images[0].save(out, "PDF", resolution=DPI, save_all=True, append_images=images[1:])
    return out.getvalue()


def png(image):
    out = io.BytesIO()
    image.save(out, "PNG", optimize=True)
    return out.getvalue()


# A tool result carries at most about 149,000 characters, and base64 grows a picture by a
# third. Past this the result drops its words to fit, and the agent loses the file's path.
SHEET_BYTES = 90_000


def sheet(images):
    """Every page small, three across, as one PNG under SHEET_BYTES: what the agent
    checks its pages by. More pages make smaller tiles, never a bigger file."""
    columns = min(3, len(images))
    rows = math.ceil(len(images) / columns)
    for width in (1200, 960, 720, 540, 400):
        tile_w = (width - (columns + 1) * 12) // columns
        tile_h = round(tile_w * PAGE[1] / PAGE[0])
        canvas = Image.new("RGB", (width, rows * (tile_h + 12) + 12), raster.SHADOW)
        for i, image in enumerate(images):
            thumb = image.resize((tile_w, tile_h), Image.LANCZOS)
            canvas.paste(thumb, (12 + (i % columns) * (tile_w + 12), 12 + (i // columns) * (tile_h + 12)))
        # Flat-shaded pages are a few dozen colors; a palette PNG is a fraction of the size.
        data = png(canvas.quantize(colors=64))
        if len(data) <= SHEET_BYTES:
            return data
    return data


# Hardware that holds two parts together, so it goes in once both are there.
JOINS = ("screw", "pin")
# Hardware that goes on when the thing is built: what hangs it, ties a cable to it or lights it.
FINISH = ("wall_screw", "strip", "zip_tie", "lamp_socket", "bulb", "lamp_puck")
NOUNS = {"insert": "heat-set insert", "nfc_tag": "NFC tag", "oring": "O-ring", "bumper": "rubber foot"}
# The four corners above, then the four below: the first that shows the most hardware wins.
CORNERS = [np.array([x, y, z]) for z in (0.6, -0.6) for x, y in ((0.7, -0.75), (-0.7, -0.75), (0.7, 0.75), (-0.7, 0.75))]


def hardware_pieces(glb_bytes):
    """Every screw, insert and nut in a build on its own: {name, kind, embedded, piece,
    mouth, way, mesh}, cut back out of the GLB's merged metal by its `placed` rows. Empty
    for a build from before the GLB carried them."""
    import trimesh

    loaded = trimesh.load(io.BytesIO(glb_bytes), file_type="glb", process=False)
    out = []
    for node in loaded.graph.nodes_geometry if isinstance(loaded, trimesh.Scene) else ():
        transform, geom_name = loaded.graph[node]
        geom = loaded.geometry[geom_name]
        start = 0
        for row in geom.metadata.get("placed") or ():
            faces = geom.faces[start : start + row["faces"]]
            start += row["faces"]
            mesh = trimesh.Trimesh(vertices=geom.vertices, faces=faces, process=False)
            mesh.remove_unreferenced_vertices()
            mesh.apply_transform(transform)
            out.append({**row, "mouth": np.array(row["mouth"]), "way": np.array(row["way"]), "mesh": (geom_name, mesh)})
    return out


def hardware_picture(item):
    """One screw or insert by itself, standing the way it is held, as a GLB."""
    import trimesh

    name, mesh = item["mesh"]
    stood = mesh.copy()
    stood.apply_transform(trimesh.geometry.align_vectors(-item["way"], (0, 0, 1)))
    return _scene([(name, stood)])


def plain(name):
    """A hardware name in the page fonts, which have no multiplication sign. A count before
    one is written 2x, or a pair of magnets reads "2 x 6 x 2 mm"."""
    return name.replace("×", "x")


def assembly_steps(glb_bytes):
    """An assembly's placements as build steps: [(piece, {place in the scene: meshes})],
    every copy of a part in one step, bottom up, then in the order the assembly placed
    them. Bottom up because a flat-pack goes together from what sits lowest."""
    import trimesh

    loaded = trimesh.load(io.BytesIO(glb_bytes), file_type="glb", process=False)
    if not isinstance(loaded, trimesh.Scene):
        raise ValueError("this part places no other parts, so it has no steps")
    placed = {}
    for node in loaded.graph.nodes_geometry:
        transform, geom_name = loaded.graph[node]
        bits = geom_name.split("@")
        geom = loaded.geometry.get(geom_name)
        if len(bits) != 3 or geom is None or not len(geom.faces):
            continue
        _, piece, index = bits
        placed.setdefault(int(index), (piece, []))[1].append((geom_name, geom.copy().apply_transform(transform)))
    steps = {}
    for index in sorted(placed):
        piece, meshes = placed[index]
        steps.setdefault(piece, {})[index] = meshes
    if len(steps) < 2 and sum(len(copies) for copies in steps.values()) < 2:
        raise ValueError("this assembly places only one part, so it has no steps")
    low = {piece: min(m.bounds[0][2] for copy in copies.values() for _, m in copy) for piece, copies in steps.items()}
    order = sorted(steps, key=lambda piece: round(low[piece], 3))
    return [(piece, steps[piece]) for piece in order]


def _scene(meshes):
    """(node name, mesh) pairs as a GLB. Numbered, so two of one name keep their paint."""
    import trimesh

    scene = trimesh.Scene()
    for i, (name, mesh) in enumerate(meshes):
        scene.add_geometry(mesh, geom_name=f"{name}@{i}")
    return scene.export(file_type="glb")


def _moved(meshes, by):
    out = []
    for name, mesh in meshes:
        mesh = mesh.copy()
        mesh.apply_translation(by)
        out.append((name, mesh))
    return out


def _span(meshes):
    bounds = np.array([m.bounds for _, m in meshes])
    return bounds[:, 0].min(axis=0), bounds[:, 1].max(axis=0)


def _through(item, meshes):
    """Does this screw or pin pass through these meshes? It does when the wall of a hole
    goes all the way round it somewhere along its length."""
    body = item["mesh"][1].vertices - item["mouth"]
    along = body @ item["way"]
    radius = np.linalg.norm(body - np.outer(along, item["way"]), axis=1).max() + 0.6
    side = np.cross(item["way"], (0, 0, 1) if abs(item["way"][2]) < 0.9 else (1, 0, 0))
    quarters = set()
    for _, mesh in meshes:
        rel = mesh.vertices - item["mouth"]
        t = rel @ item["way"]
        off = rel - np.outer(t, item["way"])
        near = (t > along.min() - 0.5) & (t < along.max() + 0.5) & (np.linalg.norm(off, axis=1) < radius)
        quarters |= set(zip(off[near] @ side > 0, off[near] @ np.cross(item["way"], side) > 0))
    return len(quarters) == 4


def _pulled(item, around, size):
    """A piece of hardware drawn clear of the part it goes in, with a dashed line to its hole."""
    import trimesh

    out = -item["way"]
    low, high = _span(around)
    # How far the hole's mouth is from leaving the part's box, so a screw deep in a case comes out of it.
    with np.errstate(divide="ignore", invalid="ignore"):
        exits = np.where(out > 1e-6, (high - item["mouth"]) / out, np.where(out < -1e-6, (low - item["mouth"]) / out, np.inf))
    name, mesh = item["mesh"]
    inside = ((mesh.vertices - item["mouth"]) @ item["way"]).max()
    gap = max(exits.min(), 0) + size * 0.08
    pulled = _moved([(name, mesh)], out * (inside + gap))
    dash = size * 0.012
    for start in np.arange(0, gap - dash / 2, dash * 2):
        ends = (item["mouth"] + out * start, item["mouth"] + out * min(start + dash, gap))
        pulled.append((f"color-{bytes(raster.EDGE).hex()}-0", trimesh.creation.cylinder(radius=size * 0.0012, segment=ends, sections=6)))
    return pulled


def _hardware_views(standing, items, owners, size):
    """Pictures of `items` pulled out of `standing`, each from the corner that shows the
    most of what is left, until every one has been seen coming out: [(glbs, view, items)]."""
    def faces(item, view):
        return -item["way"] @ view > 0.1

    out, done, left = [], [], items
    while left:
        view = max(CORNERS, key=lambda view: sum(faces(item, view) for item in left))
        shown = [item for item in left if faces(item, view)]
        left = [item for item in left if not faces(item, view)]
        # What the other picture shows stays in place in this one, so no screw is counted twice.
        rest = [item["mesh"] for item in done + left]
        pulled = [m for item in shown for m in _pulled(item, owners.get(item["piece"]) or standing, size)]
        out.append(((_scene(standing + rest), _scene(pulled)), view, shown))
        done += shown
    return out


def _many(items):
    """"4 screws", or "2 magnets and 1 nut": what to pick up, the box beside it saying which."""
    counts = {}
    for item in items:
        noun = NOUNS.get(item["kind"], item["kind"].replace("_", " "))
        counts[noun] = counts.get(noun, 0) + 1
    said = [f"{n} {'rubber feet' if noun == 'rubber foot' and n > 1 else noun + 's' * (n > 1)}" for noun, n in counts.items()]
    return " and ".join([", ".join(said[:-1]), said[-1]] if len(said) > 1 else said)


def _labelled(views):
    """Hardware pictures as a page's, saying how many each shows and where it looks from."""
    out = []
    for glbs, view, items in views:
        turned = "" if view is CORNERS[0] else ", from below" if view[2] < 0 else ", from the other side"
        out.append((glbs, view, _many(items) + turned))
    return out


def _boxed(items):
    kinds = {}
    for item in items:
        kinds.setdefault(item["name"], []).append(item)
    return [(hardware_picture(same[0]), len(same), plain(name)) for name, same in kinds.items()]


def assembly_pages(glb_bytes, title, named, view="iso", hardware=()):
    """Flat-pack instructions for an assembly, from its build alone: a page of every
    part and how many, a page of the hardware, a page for each part that inserts or nuts
    go into first, a page per step with the new part lifted over its place and then its
    screws going in, and the finished thing. `named` turns a part's name into what the
    page calls it, and `hardware` is the build's counted screws and inserts."""
    steps = assembly_steps(glb_bytes)
    owners = {index: meshes for _, copies in steps for index, meshes in copies.items()}
    everything = [m for meshes in owners.values() for m in meshes]
    low, high = _span(everything)
    size = float(np.linalg.norm(high - low))
    lift = max((high[2] - low[2]) * 0.9, size * 0.22)

    # What each part has in it before it is put on, and the step each screw goes in at:
    # the one that adds the last part it passes through.
    step_of = {index: n for n, (_, copies) in enumerate(steps) for index in copies}
    inside, joins = {}, {}
    fasteners = hardware_pieces(glb_bytes)
    for item in fasteners:
        if item["kind"] == "board" or item["kind"] in FINISH:
            continue
        if item["kind"] in JOINS or item["piece"] not in step_of:
            through = [index for index, meshes in owners.items() if index == item["piece"] or _through(item, meshes)]
            joins.setdefault(max((step_of[i] for i in through), default=len(steps) - 1), []).append(item)
        else:
            inside.setdefault(item["piece"], []).append(item)

    def name_of(piece):
        return named(piece) if piece else "Piece"

    plan = [(
        "Parts", "Print these first.",
        [(_scene(next(iter(copies.values()))), view, f"{len(copies)} x {name_of(piece)}") for piece, copies in steps], (),
    )]
    if hardware:
        drawn = {item["name"]: item for item in reversed(fasteners)}
        pictures = [(hardware_picture(drawn[row["name"]]), view, f"{row['count']}x {plain(row['name'])}") for row in hardware if row["name"] in drawn]
        text = "Get these before you start."
        if any(row["kind"] == "insert" for row in hardware):
            text += " You also need a soldering iron to set the inserts."
        # A circuit board is drawn as scenery, so there is no picture of it alone.
        words = [f"{row['count']}x {plain(row['name'])}" for row in hardware if row["name"] not in drawn]
        if words:
            text += f" {'Also get' if pictures else 'You need'}: {', '.join(words)}."
        embedded = sorted({plain(item["name"]) for items in inside.values() for item in items if item["embedded"]})
        if embedded:
            text += f" These go in while the part prints: {', '.join(embedded)}."
        plan.append(("Hardware", text, pictures, ()))

    for piece, copies in steps:
        fitted = {index: [item for item in inside.get(index, ()) if not item["embedded"]] for index in copies}
        fitted = {index: items for index, items in fitted.items() if items}
        if not fitted:
            continue
        index, items = next(iter(fitted.items()))
        one = f"the {name_of(piece)}" if len(copies) == 1 else f"each {name_of(piece)}"
        hot = [item for item in items if item["kind"] == "insert"]
        cold = [item for item in items if item["kind"] != "insert"]
        said = []
        if hot:
            said.append(f"Press {_many(hot)} into {one} with a hot soldering iron, until they sit level with the plastic.")
        if cold:
            said.append(f"Put {_many(cold)} in {one}.")
        ready = [item["mesh"] for item in inside[index] if item["embedded"]]
        low, high = _span(copies[index])
        views = _hardware_views(copies[index] + ready, items, owners, float(np.linalg.norm(high - low)))
        plan.append((None, " ".join(said), _labelled(views), _boxed([item for same in fitted.values() for item in same])))

    standing = []
    for n, (piece, copies) in enumerate(steps):
        name, many = name_of(piece), f"{len(copies)} x {name_of(piece)}"
        if n == 0:
            text = f"Start with the {name}." if len(copies) == 1 else f"Lay out {many}."
        else:
            text = f"Add the {name}." if len(copies) == 1 else f"Add {many}."
        added = [m for index, meshes in copies.items() for m in meshes + [item["mesh"] for item in inside.get(index, ())]]
        pictures = [(_scene(standing + _moved(added, (0, 0, lift if n else 0))), view, "")]
        standing = standing + added
        screws = joins.get(n, [])
        if screws:
            text += f" Fasten {'it' if len(copies) == 1 else 'them'} with {_many(screws)}."
            pictures += _labelled(_hardware_views(standing, screws, owners, size))
            standing = standing + [item["mesh"] for item in screws]
        plan.append((None, text, pictures, _boxed(screws)))
    text = f"That is the whole {title}."
    last = [f"{row['count']}x {plain(row['name'])}" for row in hardware if row["kind"] in FINISH]
    if last:
        text += f" To finish, add {', '.join(last)}."
    plan.append(("Done", text, [(_scene(standing), view, "")], ()))

    numbers = itertools.count(1)
    numbered = [(heading or str(next(numbers)), *rest) for heading, *rest in plan]

    def draw(at):
        n, (heading, text, pictures, boxed) = at
        return page(heading, text, pictures, (title, f"{n} / {len(plan)}"), boxed, compact=heading == "Hardware")

    # Threads for the reason raster.turntable has them: a page is mostly numpy on whole images.
    with concurrent.futures.ThreadPoolExecutor(max_workers=min(4, os.cpu_count() or 1)) as pool:
        return list(pool.map(draw, enumerate(numbered, 1)))
