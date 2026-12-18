"""QR codes on a part: `add_qr`, and the encoder behind it.

The encoder is ISO/IEC 18004 in byte mode, versions 1 to 40, written here rather than
taken as a dependency: it is a few hundred lines of fixed tables and arithmetic, and a
seventh dependency for it would not survive being asked about. Text goes in as UTF-8,
which every phone scanner reads.

The code goes on the part the way text does, through `text.place`, so it shows and
exports in its own color. A module is the smallest thing the code draws, so it is
judged like a letter's stroke, and a code whose modules are thinner than the printer
lays down is refused with what to change, because a code a phone cannot read is not a
smaller version of a working one.
"""

import itertools

ECC_LEVELS = ("L", "M", "Q", "H")
# The format bits each level writes, in the order of ECC_LEVELS.
_FORMAT_BITS = {"L": 1, "M": 0, "Q": 3, "H": 2}

# Error correction codewords per block, and the number of blocks, for each level and
# version 1 to 40 (index 0 unused). From the standard's table 9.
_ECC_PER_BLOCK = {
    "L": (0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30),
    "M": (0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28),
    "Q": (0, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30),
    "H": (0, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30),
}
_BLOCKS = {
    "L": (0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25),
    "M": (0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49),
    "Q": (0, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68),
    "H": (0, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81),
}

# The blank border a scanner needs around the code, in modules. The standard asks for
# four; the face around the code has to stay clear this far.
QUIET = 4

# How far a dark module's corner is pulled in where it meets another only at that
# corner, as a share of a module. Two squares that touch at a point make a solid that
# meets itself along an edge, which meshes with a crack; pulled apart this little they
# print as one, and a phone never sees the difference.
PINCH = 0.03


def _gf_mul(x, y):
    z = 0
    for i in reversed(range(8)):
        z = (z << 1) ^ ((z >> 7) * 0x11D)
        z ^= ((y >> i) & 1) * x
    return z


def _rs_divisor(degree):
    result = [0] * (degree - 1) + [1]
    root = 1
    for _ in range(degree):
        for j in range(degree):
            result[j] = _gf_mul(result[j], root)
            if j + 1 < degree:
                result[j] ^= result[j + 1]
        root = _gf_mul(root, 0x02)
    return result


def _rs_remainder(data, divisor):
    result = [0] * len(divisor)
    for b in data:
        factor = b ^ result.pop(0)
        result.append(0)
        for i, coef in enumerate(divisor):
            result[i] ^= _gf_mul(coef, factor)
    return result


def _alignment(version):
    if version == 1:
        return []
    count = version // 7 + 2
    step = (version * 8 + count * 3 + 5) // (count * 4 - 4) * 2
    size = version * 4 + 17
    return [6] + sorted(size - 7 - i * step for i in range(count - 1))


def _raw_modules(version):
    """Modules left for data and error correction once the fixed patterns are drawn."""
    result = (16 * version + 128) * version + 64
    if version >= 2:
        count = version // 7 + 2
        result -= (25 * count - 10) * count - 55
        if version >= 7:
            result -= 36
    return result


def _data_capacity(version, ecc):
    """Data codewords a version holds at a level."""
    return _raw_modules(version) // 8 - _ECC_PER_BLOCK[ecc][version] * _BLOCKS[ecc][version]


def _bits_needed(version, length):
    return 4 + (8 if version < 10 else 16) + 8 * length


def capacity(ecc):
    """The most bytes of text a QR code holds at this level, at version 40."""
    return (_data_capacity(40, ecc) * 8 - 4 - 16) // 8


def version_for(data, ecc):
    """The smallest version that holds `data` (bytes) at level `ecc`, or None."""
    for version in range(1, 41):
        if _bits_needed(version, len(data)) <= _data_capacity(version, ecc) * 8:
            return version
    return None


def _codewords(data, version, ecc):
    bits = []

    def put(value, length):
        bits.extend((value >> i) & 1 for i in reversed(range(length)))

    put(0b0100, 4)
    put(len(data), 8 if version < 10 else 16)
    for b in data:
        put(b, 8)
    room = _data_capacity(version, ecc) * 8
    put(0, min(4, room - len(bits)))
    put(0, -len(bits) % 8)
    pad = 0xEC
    while len(bits) < room:
        put(pad, 8)
        pad ^= 0xEC ^ 0x11
    words = [int("".join(map(str, bits[i : i + 8])), 2) for i in range(0, len(bits), 8)]

    # Split into blocks, give each its error correction, and interleave.
    blocks_n, ecc_len = _BLOCKS[ecc][version], _ECC_PER_BLOCK[ecc][version]
    raw = _raw_modules(version) // 8
    short = blocks_n - raw % blocks_n
    short_len = raw // blocks_n
    divisor = _rs_divisor(ecc_len)
    blocks, k = [], 0
    for i in range(blocks_n):
        chunk = words[k : k + short_len - ecc_len + (0 if i < short else 1)]
        k += len(chunk)
        ecc_words = _rs_remainder(chunk, divisor)
        if i < short:
            chunk = chunk + [0]
        blocks.append(chunk + ecc_words)
    out = []
    for i in range(len(blocks[0])):
        for j, block in enumerate(blocks):
            if i != short_len - ecc_len or j >= short:
                out.append(block[i])
    return out


_MASKS = (
    lambda x, y: (x + y) % 2 == 0,
    lambda x, y: y % 2 == 0,
    lambda x, y: x % 3 == 0,
    lambda x, y: (x + y) % 3 == 0,
    lambda x, y: (x // 3 + y // 2) % 2 == 0,
    lambda x, y: x * y % 2 + x * y % 3 == 0,
    lambda x, y: (x * y % 2 + x * y % 3) % 2 == 0,
    lambda x, y: ((x + y) % 2 + x * y % 3) % 2 == 0,
)


def _penalty(m):
    """The standard's score for patterns that confuse a scanner, lower is better."""
    n = len(m)
    score = 0
    for line in [list(row) for row in m] + [list(col) for col in zip(*m)]:
        run = 1
        for a, b in itertools.pairwise(line):
            if a == b:
                run += 1
            else:
                score += run - 2 if run >= 5 else 0
                run = 1
        score += run - 2 if run >= 5 else 0
        s = "0000" + "".join("1" if v else "0" for v in line) + "0000"
        for pattern in ("10111010000", "00001011101"):
            at = s.find(pattern)
            while at != -1:
                score += 40
                at = s.find(pattern, at + 1)
    for y in range(n - 1):
        for x in range(n - 1):
            if m[y][x] == m[y][x + 1] == m[y + 1][x] == m[y + 1][x + 1]:
                score += 3
    dark, total = sum(map(sum, m)), n * n
    return score + ((abs(dark * 20 - total * 10) + total - 1) // total - 1) * 10


def encode(text, ecc="M"):
    """The module grid of `text` as a QR code: rows of booleans, top row first, True dark.

    Refuses text too long for any QR code at `ecc`, saying how long it may be.
    """
    if ecc not in ECC_LEVELS:
        raise ValueError(f"error_correction is one of {', '.join(ECC_LEVELS)}, not {ecc!r}")
    data = text.encode("utf-8")
    version = version_for(data, ecc)
    if version is None:
        raise ValueError(
            f"{len(data)} bytes is more than a QR code holds at error_correction {ecc!r}, "
            f"which is {capacity(ecc)}; shorten the text"
            + (" or use error_correction 'L'" if ecc != "L" and len(data) <= capacity("L") else "")
        )
    size = version * 4 + 17
    modules = [[False] * size for _ in range(size)]
    fixed = [[False] * size for _ in range(size)]

    def mark(x, y, dark):
        modules[y][x] = dark
        fixed[y][x] = True

    for i in range(size):
        mark(6, i, i % 2 == 0)
        mark(i, 6, i % 2 == 0)
    for cx, cy in ((3, 3), (size - 4, 3), (3, size - 4)):
        for dy in range(-4, 5):
            for dx in range(-4, 5):
                if 0 <= cx + dx < size and 0 <= cy + dy < size:
                    mark(cx + dx, cy + dy, max(abs(dx), abs(dy)) not in (2, 4))
    spots = _alignment(version)
    last = len(spots) - 1
    for i, ay in enumerate(spots):
        for j, ax in enumerate(spots):
            if (i, j) in ((0, 0), (0, last), (last, 0)):
                continue
            for dy in range(-2, 3):
                for dx in range(-2, 3):
                    mark(ax + dx, ay + dy, max(abs(dx), abs(dy)) != 1)

    def format_bits(mask):
        data_bits = _FORMAT_BITS[ecc] << 3 | mask
        rem = data_bits
        for _ in range(10):
            rem = (rem << 1) ^ ((rem >> 9) * 0x537)
        bits = (data_bits << 10 | rem) ^ 0x5412
        out = [(bits >> i) & 1 == 1 for i in range(15)]
        for i in range(6):
            mark(8, i, out[i])
        mark(8, 7, out[6])
        mark(8, 8, out[7])
        mark(7, 8, out[8])
        for i in range(9, 15):
            mark(14 - i, 8, out[i])
        for i in range(8):
            mark(size - 1 - i, 8, out[i])
        for i in range(8, 15):
            mark(8, size - 15 + i, out[i])
        mark(8, size - 8, True)

    format_bits(0)  # reserves the format areas before data goes in
    if version >= 7:
        rem = version
        for _ in range(12):
            rem = (rem << 1) ^ ((rem >> 11) * 0x1F25)
        bits = version << 12 | rem
        for i in range(18):
            dark = (bits >> i) & 1 == 1
            a, b = size - 11 + i % 3, i // 3
            mark(a, b, dark)
            mark(b, a, dark)

    words = _codewords(data, version, ecc)
    i = 0
    right = size - 1
    while right >= 1:
        if right == 6:
            right = 5
        for vert in range(size):
            for j in range(2):
                x = right - j
                upward = (right + 1) & 2 == 0
                y = size - 1 - vert if upward else vert
                if not fixed[y][x] and i < len(words) * 8:
                    modules[y][x] = (words[i >> 3] >> (7 - (i & 7))) & 1 == 1
                    i += 1
        right -= 2

    best = None
    for mask, rule in enumerate(_MASKS):
        for y in range(size):
            for x in range(size):
                if not fixed[y][x] and rule(x, y):
                    modules[y][x] = not modules[y][x]
        format_bits(mask)
        score = _penalty(modules)
        if best is None or score < best[0]:
            best = (score, mask)
        for y in range(size):
            for x in range(size):
                if not fixed[y][x] and rule(x, y):
                    modules[y][x] = not modules[y][x]
    mask = best[1]
    for y in range(size):
        for x in range(size):
            if not fixed[y][x] and _MASKS[mask](x, y):
                modules[y][x] = not modules[y][x]
    format_bits(mask)
    return modules


def outlines(grid):
    """The dark modules as polygons in module units, y up, the top-left module at (0, n-1).

    Each is (loop, ...) of (x, y) points: counter-clockwise outer loops and clockwise
    holes, every one closed implicitly. Squares that touch only at a corner are pulled
    apart there by PINCH, so no outline meets itself or another at a point.
    """
    n = len(grid)

    def dark(c, r):
        return 0 <= c < n and 0 <= r < n and grid[n - 1 - r][c]

    # Boundary edges, dark on the left, keyed by start point.
    edges = {}
    for r in range(n):
        for c in range(n):
            if not dark(c, r):
                continue
            for (dc, dr), a, b in (
                ((0, -1), (c, r), (c + 1, r)),
                ((1, 0), (c + 1, r), (c + 1, r + 1)),
                ((0, 1), (c + 1, r + 1), (c, r + 1)),
                ((-1, 0), (c, r + 1), (c, r)),
            ):
                if not dark(c + dc, r + dr):
                    edges.setdefault(a, []).append(b)

    outs_at = {p: list(v) for p, v in edges.items()}

    def turn(prev, point):
        options = outs_at[point]
        if len(options) == 1:
            return options[0]
        # Two squares meet only at this corner: turn left, staying on this square.
        din = (point[0] - prev[0], point[1] - prev[1])
        return next(o for o in options if din[0] * (o[1] - point[1]) - din[1] * (o[0] - point[0]) > 0)

    def take(a, b):
        edges[a].remove(b)
        if not edges[a]:
            del edges[a]

    loops = []
    while edges:
        a = next(iter(edges))
        b = edges[a][0]
        take(a, b)
        loop, prev, point = [], a, b
        while True:
            nxt = turn(prev, point)
            din = (point[0] - prev[0], point[1] - prev[1])
            dout = (nxt[0] - point[0], nxt[1] - point[1])
            if din != dout:
                pull = PINCH if len(outs_at[point]) == 2 else 0.0
                loop.append((point[0] + pull * (dout[0] - din[0]), point[1] + pull * (dout[1] - din[1])))
            if (point, nxt) == (a, b):
                break
            take(point, nxt)
            prev, point = point, nxt
        loops.append(loop)
    return _nest(loops)


def _area(loop):
    return sum(x0 * y1 - x1 * y0 for (x0, y0), (x1, y1) in zip(loop, loop[1:] + loop[:1])) / 2


def _inside(point, loop):
    x, y = point
    hit = False
    for (x0, y0), (x1, y1) in zip(loop, loop[1:] + loop[:1]):
        if (y0 > y) != (y1 > y) and x < x0 + (y - y0) * (x1 - x0) / (y1 - y0):
            hit = not hit
    return hit


def _nest(loops):
    """[(outer, [holes])]: each hole given to the smallest outer loop around it."""
    outers = [(loop, []) for loop in loops if _area(loop) > 0]
    for hole in (loop for loop in loops if _area(loop) < 0):
        around = [o for o in outers if _inside(hole[0], o[0])]
        min(around, key=lambda o: _area(o[0]))[1].append(hole)
    return outers


def _sketch(grid, module):
    """The dark modules as flat faces on XY, `module` mm square."""
    from build123d import Compound, Face, Vector, Wire

    def wire(loop):
        return Wire.make_polygon([Vector(x * module, y * module) for x, y in loop], close=True)

    return Compound([Face(wire(outer), [wire(h) for h in holes]) for outer, holes in outlines(grid)])


def add_qr(body, text, face=None, *, size=None, depth=0.6, style="raised", error_correction="M", color="#000000"):
    """Put a QR code a phone can scan on a flat face of a part, and return the part with it.

    text: what the code says: a web address, a Wi-Fi login (`WIFI:T:WPA;S:name;P:password;;`),
        or any words. Longer text makes a denser code with smaller squares.
    face: the flat face to put it on. Defaults to the highest face that looks up. To use
        part of a face, pass a `Rectangle` placed on it, as for `add_text`.
    size: the code's width in mm, its quiet border not included. Leave it out and it
        fills the face, keeping the four-module border clear that a scanner needs.
    depth: how far the squares stand up or sink in. 0.6 is three 0.2mm layers, where a
        one-filament printer pauses for the color swap.
    style: "raised" squares stand on the face, "engraved" ones are cut into it, and
        "flush" ones are cut in and filled level, as a second body for a second filament.
        Engraved squares get a floor in `color`; with `color=None` they are the part's own
        color, and the code reads only in raking light.
    error_correction: "L", "M" (default), "Q" or "H": how much of the code can be scuffed
        or covered and still scan, 7% to 30%. Higher means more, smaller squares.
    color: "#rrggbb" for the squares, black by default. A phone needs dark squares on a
        light part, so print the part in a light filament.

    Refuses a code whose squares are thinner than this printer lays down, or that does not
    fit the face with its border, saying what to change. Call it last, like `add_text`.
    """
    from .grille import _default_wall
    from .registry import reject
    from .text import _plane, _top_face, place

    if not text:
        return body
    grid = encode(text, error_correction)
    n = len(grid)
    face = face if face is not None else _top_face(body)
    room = _plane(face).to_local_coords(face).bounding_box()
    widest = min(room.size.X, room.size.Y) * n / (n + 2 * QUIET)
    if size is None:
        size = widest
    elif size <= 0:
        raise ValueError(f"size must be more than 0mm, not {size}")
    elif size > widest + 1e-6:
        reject(
            f"a {size:g}mm QR code needs {QUIET} squares of clear border, so this "
            f"{room.size.X:.1f} x {room.size.Y:.1f}mm face fits one {widest:.1f}mm across at most"
        )
    module, floor = size / n, _default_wall()
    if module < floor - 1e-9:
        fewer = [
            f"set error correction to {level} ({len(encode(text, level))} squares)"
            for level in ECC_LEVELS[: ECC_LEVELS.index(error_correction)]
            if len(encode(text, level)) < n
        ][:1]
        reject(
            f"this QR code is {n} squares across, so at {size:.1f}mm each square is {module:.2f}mm, thinner than "
            f"the {floor:.2f}mm this printer lays down. Make the code at least {n * floor:.0f}mm across, "
            + (f"shorten the text, or {fewer[0]}" if fewer else "or shorten the text")
        )
    return place(
        body, lambda at: _sketch(grid, at / n), face, size=size, depth=depth, style=style,
        margin=0, color=color, name="the QR code", ratio=1 / n,
    )
