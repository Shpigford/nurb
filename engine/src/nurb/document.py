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

from . import drawers, letterhead, raster

# US Letter, landscape, at 150 dpi: big enough to print, small enough to send.
DPI = 150
PAGE = (1650, 1275)
MARGIN = 90
GUTTER = 36
# The same black and gray as the cut list, for a printer that has only black.
INK = (0, 0, 0)
MUTED = (0x55, 0x55, 0x55)
RULE = (0xE3, 0xE6, 0xEB)
PAPER = raster.PAPER


def _bold(size):
    return ImageFont.truetype(str(letterhead.BOLD), size)


def _regular(size):
    return ImageFont.truetype(str(letterhead.REGULAR), size)


def _runs(text, font):
    """The text as [(font, a stretch of it)]: `font` wherever it has the letters."""
    main = letterhead.BOLD if font.path == str(letterhead.BOLD) else letterhead.REGULAR
    return [(font if path in (main, None) else ImageFont.truetype(str(path), font.size), part) for path, part in letterhead.runs(text, main)]


def _long(draw, text, font):
    return sum(draw.textlength(part, font=face) for face, part in _runs(text, font))


def _put(draw, x, base, text, font, fill=INK):
    """Text from `x` on, standing on the baseline `base`."""
    for face, part in _runs(text, font):
        draw.text((x, base), part, font=face, fill=fill, anchor="ls")
        x += draw.textlength(part, font=face)


# Where the corner with nurb's mark is: the end of its words, on their baseline.
CORNER = PAGE[0] - MARGIN, PAGE[1] - MARGIN + 40


def _mark(canvas, draw):
    """The mark every page of nurb's has, at the same size in the same corner. Returns where it starts."""
    dot, fine = DPI / 72, 8
    font = _bold(letterhead.SIZE * dot)
    words = draw.textlength(letterhead.WORDS, font=font)
    x, faces = letterhead.mark(*CORNER, words, dot)
    _put(draw, CORNER[0] - words, CORNER[1], letterhead.WORDS, font)
    # Drawn big and made small, which is what gives it smooth edges.
    left, top = int(x) - 1, int(min(v for ring in faces for _, v in ring)) - 1
    side = round(letterhead.MARK * dot) + 4
    big = Image.new("L", (side * fine, side * fine), 0)
    for ring in faces:
        ImageDraw.Draw(big).polygon([((u - left) * fine, (v - top) * fine) for u, v in ring], fill=255)
    canvas.paste(INK, (left, top), big.resize((side, side), Image.LANCZOS))
    return x


def _wrap(draw, text, font, width):
    """Lines that fit `width`, breaking at spaces and keeping the writer's own breaks."""
    # Letters next to a space can move a little closer, so the words added up are only nearly as long as the line.
    lines, known, space = [], {}, _long(draw, " ", font)

    def fits(trial):
        about = -space
        for word in trial.split():
            if word not in known:
                known[word] = _long(draw, word, font)
            about += known[word] + space
        return about <= width if abs(about - width) > 2 * space else _long(draw, trial, font) <= width

    for paragraph in text.split("\n"):
        line = ""
        for word in paragraph.split():
            trial = f"{line} {word}".strip()
            if line and not fits(trial):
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


def page(heading, text, pictures, footer, hardware=(), compact=False, wrong=""):
    """One page as an RGB image.

    `pictures` is a list of (glb bytes, view, label): a view is a name from raster.VIEWS
    or an x,y,z direction, and a label (may be empty) is written under its picture. A pair
    of GLBs draws the second over the first, faded. `compact` draws a few pictures small.
    `hardware` is (glb bytes, count, name) for each kind of screw or insert the page
    uses, boxed at the top right the way flat-pack instructions do it. `wrong` is a warning under the words.
    """
    canvas = Image.new("RGB", PAGE, PAPER)
    draw = ImageDraw.Draw(canvas)
    width, height = PAGE

    big = _bold(110)
    body = _regular(34)
    left, top = MARGIN, MARGIN
    heading_w = _long(draw, heading, big) if heading else 0
    # Leave the words beside it a column worth reading.
    if heading_w > width - 2 * MARGIN - 600:
        raise ValueError(f"the heading {heading!r} is too wide for the page; shorten it to a number or a word or two")
    if heading:
        _put(draw, left, top - 18 + big.getmetrics()[0], heading, big)
    text_x = left + (heading_w + 48 if heading else 0)
    # As many across as still leave the words a column worth reading.
    box = _hardware_box(hardware, max(1, min(3, int(width - MARGIN - text_x - 450) // 250))) if hardware else None
    if box:
        canvas.paste(box, (width - MARGIN - box.width, top))
    lines = _wrap(draw, text or "", body, width - MARGIN - text_x - (box.width + 48 if box else 0))
    step = 46
    for i, line in enumerate(lines):
        _put(draw, text_x, top + 10 + i * step + body.getmetrics()[0], line, body)
    if wrong:
        y = top + 10 + len(lines) * step + 14
        draw.polygon([(text_x, y + 33), (text_x + 19, y), (text_x + 38, y + 33)], outline=INK, width=3)
        draw.line((text_x + 19, y + 11, text_x + 19, y + 21), fill=INK, width=4)
        draw.line((text_x + 19, y + 25, text_x + 19, y + 28), fill=INK, width=4)
        warned = _wrap(draw, wrong, _bold(34), width - MARGIN - text_x - 56 - (box.width + 48 if box else 0))
        for i, line in enumerate(warned):
            _put(draw, text_x + 56, y - 6 + i * step + body.getmetrics()[0], line, _bold(34))
    band = max(110 if heading else 0, 10 + len(lines) * step + (14 + len(warned) * step if wrong else 0) if text else 0, box.height if box else 0)

    small = _regular(letterhead.SIZE * DPI / 72)
    foot_y = height - MARGIN + 20
    draw.line((left, foot_y - 18, width - MARGIN, foot_y - 18), fill=RULE, width=2)
    title, number = footer
    # Pages leave the app: printed, taped to a shelf, handed to whoever builds the thing.
    x = _mark(canvas, draw) - 33 - draw.textlength(number, font=small)
    _put(draw, x, CORNER[1], number, small, MUTED)
    _put(draw, left, CORNER[1], _cut(draw, title, small, x - left - 33), small, MUTED)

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
        if hasattr(glb, "pixels"):  # a picture that draws itself, like one of the wiring
            picture = glb.pixels(cell_w / 2, (cell_h - label_h) / 2)
        elif hasattr(glb, "drawn"):
            picture = glb.drawn(cell_w, cell_h - label_h)
        else:
            draw_glb = functools.partial(drawers.call, "frame") if not isinstance(glb, tuple) else lambda pair, *rest: drawers.call("pointed_out", *pair, *rest)
            picture = draw_glb(glb, view, cell_w, cell_h - label_h)
        canvas.paste(Image.fromarray(raster._flatten(picture)), (x, y))
        for n, line in enumerate(lines):
            line_y = y + cell_h - label_h + 4 + n * step
            _put(draw, x + (cell_w - _long(draw, line, font)) / 2, line_y + font.getmetrics()[0], line, font)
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
        picture = drawers.call("frame", glb, None, cell_w - 2 * pad, picture_h, shadow=None)
        box.paste(Image.fromarray(raster._flatten(picture)), (x + pad, y))
        for n, line in enumerate(lines):
            _put(draw, x + (cell_w - _long(draw, line, font)) / 2, y + picture_h + 8 + n * step + font.getmetrics()[0], line, font)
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
            if all(len(lines) <= count and all(_long(draw, line, font) <= width for line in lines) for lines in wrapped):
                return font, wrapped
    cut = []
    for lines in wrapped:
        if len(lines) > 2:
            lines = [lines[0], " ".join(lines[1:])]
        cut.append([_cut(draw, line, font, width) for line in lines])
    return font, cut


def _cut(draw, text, font, width):
    """`text`, ended with an ellipsis as early as it takes to fit `width`."""
    if _long(draw, text, font) <= width:
        return text
    while text and _long(draw, text + "…", font) > width:
        text = text[:-1]
    return text.rstrip() + "…"


# More pages than this are packed tighter. nurb.app takes a file of up to 40 MB and a design of up to 500 steps, which leaves
# 80 KB for a page. Every page keeps its 150 dots per inch, and on paper the two look the same.
LONG, QUALITY, TIGHTER = 100, 75, 35


def quality_of(count):
    return TIGHTER if count > LONG else QUALITY


def pack(image, quality):
    """(a page as a PDF holds it, its size in pixels), for whoever draws many at once."""
    packed = io.BytesIO()
    image.save(packed, "JPEG", quality=quality, optimize=True)
    return packed.getvalue(), image.size


def pdf(images, count=None):
    """The pages as one PDF, with the mark on each a link. `images` can be packed ones too. `count` says how many come, when `images` makes them one by one: a page
    takes 6 MB until it is packed, so hundreds of them at once are too much for a small computer."""
    import pypdfium2

    quality = quality_of(count or len(images))
    corner = [at * 72 / DPI for at in CORNER]
    with pypdfium2.PdfDocument.new() as doc:
        for image in images:
            packed, pixels = image if isinstance(image, tuple) else pack(image, quality)
            picture = pypdfium2.PdfImage.new(doc)
            picture.load_jpeg(io.BytesIO(packed), inline=True)
            size = [side * 72 / DPI for side in pixels]
            picture.set_matrix(pypdfium2.PdfMatrix().scale(*size))
            page = doc.new_page(*size)
            page.insert_obj(picture)
            page.gen_content()
            letterhead.link(page, *corner)
            page.close()
        out = io.BytesIO()
        doc.save(out)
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
