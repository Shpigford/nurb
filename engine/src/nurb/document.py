"""Pages to print or keep: assembly instructions, a parts list, a build sheet.

A page is a heading, a few sentences and one or more pictures of parts, drawn by the
same rasterizer as every other picture nurb hands out. The words and the poses are the
agent's; the layout is fixed, so every page of a set reads the same. Pillow lays the
page out and writes the PDF itself, so this adds no dependency.
"""

import functools
import io
import math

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


def _grid(count):
    """(columns, rows) for this many pictures: one row up to three, then two rows."""
    if count <= 3:
        return count, 1
    columns = math.ceil(count / 2)
    return columns, 2


def page(heading, text, pictures, footer):
    """One page as an RGB image.

    `pictures` is a list of (glb bytes, view, label): a view is a name from raster.VIEWS
    or an x,y,z direction, and a label (may be empty) is written under its picture.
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
    lines = _wrap(draw, text or "", body, width - MARGIN - text_x)
    step = 46
    for i, line in enumerate(lines):
        draw.text((text_x, top + 10 + i * step), line, font=body, fill=INK)
    band = max(110 if heading else 0, 10 + len(lines) * step if text else 0)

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
    columns, rows = _grid(len(pictures))
    cell_w = (width - 2 * MARGIN - (columns - 1) * GUTTER) // columns
    cell_h = (area_bottom - area_top - (rows - 1) * GUTTER) // rows
    font, labels = _fit_labels(draw, [label for _, _, label in pictures], cell_w)
    step = round(font.size * 1.25)
    label_h = 8 + max(len(lines) for lines in labels) * step if any(labels) else 0
    for i, ((glb, view, _), lines) in enumerate(zip(pictures, labels)):
        x = left + (i % columns) * (cell_w + GUTTER)
        y = area_top + (i // columns) * (cell_h + GUTTER)
        picture = raster.frame(glb, view, cell_w, cell_h - label_h)
        canvas.paste(Image.fromarray(raster._flatten(picture)), (x, y))
        for n, line in enumerate(lines):
            line_y = y + cell_h - label_h + 4 + n * step
            draw.text((x + (cell_w - draw.textlength(line, font=font)) / 2, line_y), line, font=font, fill=INK)
    return canvas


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
        lines = lines[:1] + [" ".join(lines[1:])] if len(lines) > 1 else lines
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


def assembly_steps(glb_bytes):
    """An assembly's placements as build steps: [(piece, [instance meshes])], every
    copy of a part in one step, bottom up, then in the order the assembly placed them.
    Bottom up because a flat-pack goes together from what sits lowest."""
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
        steps.setdefault(piece, []).append(meshes)
    if len(steps) < 2 and sum(len(copies) for copies in steps.values()) < 2:
        raise ValueError("this assembly places only one part, so it has no steps")
    low = {piece: min(m.bounds[0][2] for copy in copies for _, m in copy) for piece, copies in steps.items()}
    order = sorted(steps, key=lambda piece: round(low[piece], 3))
    return [(piece, steps[piece]) for piece in order]


def _scene(shown, lifted=(), lift=0.0):
    import trimesh

    scene = trimesh.Scene()
    for copies, dz in ((shown, 0.0), (lifted, lift)):
        for copy in copies:
            for name, mesh in copy:
                moved = mesh.copy()
                moved.apply_translation((0, 0, dz))
                scene.add_geometry(moved, geom_name=name)
    return scene.export(file_type="glb")


def assembly_pages(glb_bytes, title, named, view="iso", hardware=()):
    """Flat-pack instructions for an assembly, from its build alone: a page of every
    part and how many, a page per step with the new part lifted over its place, and
    the finished thing. `named` turns a part's name into what the page calls it, and
    `hardware` is the build's counted screws and inserts, listed on the first page."""
    steps = assembly_steps(glb_bytes)
    everything = [copy for _, copies in steps for copy in copies]
    bounds = np.array([m.bounds for copy in everything for _, m in copy])
    low, high = bounds[:, 0].min(axis=0), bounds[:, 1].max(axis=0)
    lift = max((high[2] - low[2]) * 0.9, float(np.linalg.norm(high - low)) * 0.22)

    def label(piece, count):
        return f"{count} x {named(piece) if piece else 'Piece'}"

    need = "Everything you need. Print these first."
    if hardware:
        # The page fonts have no multiplication sign, so the names take a plain x here.
        need += " You also need: " + ", ".join(f"{row['name'].replace('×', 'x')} ({row['count']})" for row in hardware) + "."
    plan = [("Parts", need, [(_scene([copies[0]]), view, label(piece, len(copies))) for piece, copies in steps])]
    done = []
    for n, (piece, copies) in enumerate(steps, 1):
        name = named(piece) if piece else "piece"
        many = f"{len(copies)} x {name}"
        if n == 1:
            text = f"Start with the {name}." if len(copies) == 1 else f"Lay out {many}."
        else:
            text = f"Add the {name}." if len(copies) == 1 else f"Add {many}."
        plan.append((None, text, [(_scene(done, copies, lift), view, "")]))
        done = done + copies
    plan.append(("Done", f"That is the whole {title}.", [(_scene(done), view, "")]))
    total = len(plan)
    pages, step = [], 0
    for heading, text, pictures in plan:
        if heading is None:
            step += 1
        pages.append(page(heading or str(step), text, pictures, (title, f"{len(pages) + 1} / {total}")))
    return pages
