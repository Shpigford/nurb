"""Pages to print or keep: assembly instructions, a parts list, a build sheet.

A page is a heading, a few sentences and one or more pictures of parts, drawn by the
same rasterizer as every other picture nurb hands out. The words and the poses are the
agent's; the layout is fixed, so every page of a set reads the same. Pillow lays the
page out and writes the PDF itself, so this adds no dependency.
"""

import functools
import io
import math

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
        draw_glb = raster.frame if not isinstance(glb, tuple) else lambda pair, *rest: raster.pointed_out(*pair, *rest)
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
