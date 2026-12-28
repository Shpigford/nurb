"""Words on a screen, as big as they fit. Only plain letters, without accents."""
import displayio
import terminalio


def _line(text, across, y, scale):
    font = terminalio.FONT
    wide, high = font.get_bounding_box()[:2]
    colors = displayio.Palette(2)
    colors[1] = 0xFFFFFF
    grid = displayio.TileGrid(font.bitmap, pixel_shader=colors, width=max(1, len(text)), height=1, tile_width=wide, tile_height=high)
    for n, letter in enumerate(text):
        glyph = font.get_glyph(ord(letter))
        grid[n] = glyph.tile_index if glyph else 0
    group = displayio.Group(scale=scale, x=max(0, (across - len(text) * wide * scale) // 2), y=y)
    group.append(grid)
    return group


def draw(display, lines):
    """Up to four lines, in the middle."""
    across, down = display.width, display.height
    wide, high = terminalio.FONT.get_bounding_box()[:2]
    longest = max([1] + [len(line) for line in lines])
    scale = max(1, min(across // (wide * longest), down // (high * max(1, len(lines)))))
    top = max(0, (down - high * scale * len(lines)) // 2)
    page = displayio.Group()
    for n, line in enumerate(lines):
        page.append(_line(line, across, top + n * high * scale, scale))
    display.root_group = page
