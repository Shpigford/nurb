"""How deep everything is in each pixel. `between`, `shadows` and `step_moves` measure with it, whose answers are kept over updates
for as long as this file and the compiled part stay as they are: so it uses nothing else of nurb's."""

import numpy as np

from . import _native


def depths(x, y, z, tall, wide, first=0, size=None):
    """(the lowest, the highest) in each pixel of what these triangles cover, inf and -inf where nothing is. `x` and `y` in pixels and `z` are their corners, (n, 3) each. With arrays, each triangle is
    drawn into a picture of its own, `tall` x `wide` pixels that start at `first` of `size` in all.

    The same pixels and depths as `raster._rasterize`, without which triangle it was. It goes by rows: where a row enters a triangle and where it
    leaves it, and between them the depth is a straight line."""
    size = tall * wide if size is None else size
    low, high = np.empty(size), np.empty(size)
    pictures = np.column_stack([np.broadcast_to(np.asarray(one, dtype=np.int64), len(x)) for one in (tall, wide, first)])
    _native.depths(*(np.asarray(one, dtype=np.float64) for one in (x, y, z)), pictures, low, high)
    return low, high
