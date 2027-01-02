"""Which triangle is in front in each pixel. `raster` draws with it, and `between` measures with it, whose answers are kept over updates
for as long as this file stays as it is: so it uses nothing else of nurb's."""

import numpy as np

BATCHED = (4, 8, 16, 32)
BLOCK = 16
AT_ONCE = 1 << 22  # covered pixels that `depths` works out in one go: a few hundred MB at most


def _rasterize(pts, depth, faces, visible, w, h):
    """Per pixel: depth towards the eye (-inf where nothing paints) and the face index (-1).

    A z-buffer: small triangles in batches by size, big ones a block at a time, to the same
    pixels as drawing each alone. Sorting whole triangles back to front
    paints a far wall's long sliver over a near top face whenever their
    centroids disagree with their pixels, and a pocket floor is exactly that.
    """
    zbuf = np.full((h, w), -np.inf, dtype=np.float64)
    fbuf = np.full((h, w), -1, dtype=np.int64)
    shown = np.nonzero(visible)[0]
    xs, ys = pts[faces[shown], 0], pts[faces[shown], 1]
    # Only a pixel's middle is ever painted, and most triangles of a big model fall between
    # two of them. A hair of room keeps one whose edge runs exactly through a middle.
    covers = np.ones(len(shown), dtype=bool)
    for side in (xs, ys):
        covers &= np.ceil(side.min(axis=1) - 0.5 - 1e-6) <= np.floor(side.max(axis=1) - 0.5 + 1e-6)
    shown, xs, ys = shown[covers], xs[covers], ys[covers]
    left = np.maximum(np.floor(xs.min(axis=1)).astype(np.int64), 0)
    right = np.minimum(np.ceil(xs.max(axis=1)).astype(np.int64), w - 1)
    top = np.maximum(np.floor(ys.min(axis=1)).astype(np.int64), 0)
    bottom = np.minimum(np.ceil(ys.max(axis=1)).astype(np.int64), h - 1)
    tile = np.maximum(right - left, bottom - top) + 1
    small = (left <= right) & (top <= bottom) & (tile <= BATCHED[-1])
    big = np.flatnonzero(~small & (left <= right) & (top <= bottom))
    for at in range(0, len(big), 256):
        pick, x0, y0, x1, y1 = _blocks(xs, ys, big[at : at + 256], left, top, right, bottom)
        for of in range(0, len(pick), (1 << 20) // (BLOCK * BLOCK)):
            now = slice(of, of + (1 << 20) // (BLOCK * BLOCK))
            _rasterize_batch(pts, depth, faces, shown[pick[now]], x0[now], y0[now], x1[now], y1[now], BLOCK, zbuf, fbuf)
    done = ~small
    for size in BATCHED:
        batch = ~done & (tile <= size)
        if not batch.any():
            continue
        done |= batch
        # A chunk at a time, so a million small triangles never holds more than a few
        # million samples at once.
        rows, chunk = np.nonzero(batch)[0], (1 << 20) // (size * size)
        for at in range(0, len(rows), chunk):
            pick = rows[at : at + chunk]
            _rasterize_batch(pts, depth, faces, shown[pick], left[pick], top[pick], right[pick], bottom[pick], size, zbuf, fbuf)
    return zbuf, fbuf


def _rasterize_batch(pts, depth, faces, fis, x0, y0, x1, y1, size, zbuf, fbuf):
    """Draw many triangles that each fit a `size`-pixel tile into the z-buffer at once.

    The same arithmetic per triangle on every pixel of its tile, whatever its size. Where two triangles cover a pixel the nearer one wins, and on an exact
    tie the lower face index, which is what drawing them one at a time in order does.
    """
    w = zbuf.shape[1]
    tri = faces[fis]
    x, y, z = pts[tri, 0][:, :, None, None], pts[tri, 1][:, :, None, None], depth[tri]
    step = np.arange(size)
    gx = (x0[:, None, None] + step[None, None, :]) + 0.5
    gy = (y0[:, None, None] + step[None, :, None]) + 0.5
    w0 = (x[:, 1] - x[:, 0]) * (gy - y[:, 0]) - (y[:, 1] - y[:, 0]) * (gx - x[:, 0])
    w1 = (x[:, 2] - x[:, 1]) * (gy - y[:, 1]) - (y[:, 2] - y[:, 1]) * (gx - x[:, 1])
    w2 = (x[:, 0] - x[:, 2]) * (gy - y[:, 2]) - (y[:, 0] - y[:, 2]) * (gx - x[:, 2])
    area = w0 + w1 + w2
    corner = area[:, 0, 0][:, None, None]
    ahead = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
    behind = (w0 <= 0) & (w1 <= 0) & (w2 <= 0)
    inside = np.where(corner > 0, ahead, behind) & (np.abs(corner) >= 1e-9)
    inside &= (step[None, None, :] <= (x1 - x0)[:, None, None]) & (step[None, :, None] <= (y1 - y0)[:, None, None])
    which, row, col = np.nonzero(inside)
    if not len(which):
        return
    # Only interpolate covered pixels. Empty tiles include edge-on triangles
    # with zero area, and their depth is never read.
    at = (which, row, col)
    gz = (w1[at] * z[which, 0] + w2[at] * z[which, 1] + w0[at] * z[which, 2]) / area[at]
    pixel = (y0[which] + row) * w + (x0[which] + col)
    face = fis[which]
    # Per pixel, the nearest sample and then the lowest face: sorted, the first of each run.
    order = np.lexsort((face, -gz, pixel))
    pixel, gz, face = pixel[order], gz[order], face[order]
    first = np.ones(len(pixel), dtype=bool)
    first[1:] = pixel[1:] != pixel[:-1]
    pixel, gz, face = pixel[first], gz[first], face[first]
    zflat, fflat = zbuf.reshape(-1), fbuf.reshape(-1)
    wins = (gz > zflat[pixel]) | ((gz == zflat[pixel]) & (face < fflat[pixel]))
    zflat[pixel[wins]] = gz[wins]
    fflat[pixel[wins]] = face[wins]


def _blocks(xs, ys, rows, left, top, right, bottom):
    """The boxes of these triangles cut into BLOCK-pixel squares, without those a triangle
    does not reach: (triangle, first x, first y, last x, last y). A long thin triangle leaves
    nearly all of its box empty, and a big assembly's walls are thousands of them."""
    across = (right[rows] - left[rows]) // BLOCK + 1
    count = across * ((bottom[rows] - top[rows]) // BLOCK + 1)
    of = np.repeat(np.arange(len(rows)), count)
    n = np.arange(count.sum()) - np.repeat(np.cumsum(count) - count, count)
    pick = rows[of]
    x0, y0 = left[pick] + n % across[of] * BLOCK, top[pick] + n // across[of] * BLOCK
    x1, y1 = np.minimum(x0 + BLOCK - 1, right[pick]), np.minimum(y0 + BLOCK - 1, bottom[pick])
    x, y = xs[pick], ys[pick]
    turn = np.sign((x[:, 1] - x[:, 0]) * (y[:, 2] - y[:, 0]) - (y[:, 1] - y[:, 0]) * (x[:, 2] - x[:, 0]))
    reached = np.ones(len(pick), dtype=bool)
    for a, b in ((0, 1), (1, 2), (2, 0)):
        # How far inside this edge the block's best corner is, with a hair of room for rounding.
        dx, dy = (x[:, b] - x[:, a]) * turn, (y[:, b] - y[:, a]) * turn
        best = dx * (np.where(dx > 0, y1, y0) + 0.5 - y[:, a]) - dy * (np.where(dy > 0, x0, x1) + 0.5 - x[:, a])
        reached &= best >= -1e-6 * (np.abs(dx) + np.abs(dy)) * BLOCK
    return pick[reached], x0[reached], y0[reached], x1[reached], y1[reached]



def depths(x, y, z, tall, wide, first=0, size=None):
    """(the lowest, the highest) in each pixel of what these triangles cover, inf and -inf where nothing is. `x` and `y` in pixels and `z` are their corners, (n, 3) each. With arrays, each triangle is
    drawn into a picture of its own, `tall` x `wide` pixels that start at `first` of `size` in all.

    The same pixels and depths as `_rasterize`, without which triangle it was. It goes by rows: where a row enters a triangle and where it
    leaves it, and between them the depth is a straight line."""
    size = tall * wide if size is None else size
    low, high = np.full(size, np.inf), np.full(size, -np.inf)
    across = (x[:, 1] - x[:, 0]) * (y[:, 2] - y[:, 0]) - (x[:, 2] - x[:, 0]) * (y[:, 1] - y[:, 0])
    top, bottom = np.maximum(np.ceil(y.min(axis=1) - 0.5), 0), np.minimum(np.floor(y.max(axis=1) - 0.5), np.asarray(tall) - 1)
    left, right = np.maximum(np.ceil(x.min(axis=1) - 0.5), 0), np.minimum(np.floor(x.max(axis=1) - 0.5), np.asarray(wide) - 1)
    there = np.flatnonzero((np.abs(across) >= 1e-9) & (top <= bottom) & (left <= right))
    boxes = np.cumsum((bottom - top + 1)[there] * (right - left + 1)[there])
    wide, first = np.broadcast_to(wide, len(x)), np.broadcast_to(first, len(x))
    for part in np.split(there, np.searchsorted(boxes, np.arange(AT_ONCE, boxes[-1] if len(boxes) else 0, AT_ONCE))):
        if len(part):
            pixel, deep = _covered(x[part], y[part], z[part], across[part], top[part].astype(np.int64), bottom[part].astype(np.int64), wide[part], first[part])
            np.minimum.at(low, pixel, deep)
            np.maximum.at(high, pixel, deep)
    return low, high


def _covered(x, y, z, across, top, bottom, wide, first):
    """(pixel, how deep) wherever one of these covers the middle of a pixel."""
    dz1, dz2 = z[:, 1] - z[:, 0], z[:, 2] - z[:, 0]
    by_x = (dz1 * (y[:, 2] - y[:, 0]) - dz2 * (y[:, 1] - y[:, 0])) / across
    by_y = (dz2 * (x[:, 1] - x[:, 0]) - dz1 * (x[:, 2] - x[:, 0])) / across
    start = z[:, 0] - by_x * (x[:, 0] - 0.5) - by_y * (y[:, 0] - 0.5)  # in the middle of pixel 0, 0
    rows = bottom - top + 1
    of = np.repeat(np.arange(len(x)), rows)
    row = np.arange(len(of)) + np.repeat(top - np.cumsum(rows) + rows, rows)
    enters, leaves = np.full(len(of), np.inf), np.full(len(of), -np.inf)
    for a, b in ((0, 1), (1, 2), (2, 0)):
        flat = y[:, a] == y[:, b]
        slope = (x[:, b] - x[:, a]) / np.where(flat, 1, y[:, b] - y[:, a])
        at = (x[:, a] - y[:, a] * slope)[of] + (row + 0.5) * slope[of]
        cuts = (np.minimum(y[:, a], y[:, b])[of] <= row + 0.5) & (row + 0.5 <= np.maximum(y[:, a], y[:, b])[of]) & ~flat[of]
        enters, leaves = np.where(cuts, np.minimum(enters, at), enters), np.where(cuts, np.maximum(leaves, at), leaves)
    # A hair of room, as an edge can run right through the middles.
    begin = np.maximum(np.ceil(enters - 0.5 - 1e-9), 0)
    many = np.minimum(np.floor(leaves - 0.5 + 1e-9), wide[of] - 1) - begin + 1
    some = np.flatnonzero(many > 0)
    of, row, begin, many = of[some], row[some], begin[some].astype(np.int64), many[some].astype(np.int64)
    head = np.cumsum(many) - many
    step = np.arange(many.sum())
    return step + np.repeat(first[of] + row * wide[of] + begin - head, many), np.repeat(start[of] + by_x[of] * (begin - head) + by_y[of] * row, many) + step * np.repeat(by_x[of], many)
