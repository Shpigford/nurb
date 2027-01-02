from nurb import *


@assembly
def key_fob(strap=25.0, thick=2.0, long=75.0, ring_bar=3.0):
    """A strap folded round a split ring and sewn to itself."""
    leather_kind = "vegetable-tanned leather"
    body = leather_fold(leather_loop(ring_bar, 12, long - 12, thick=thick), strap, thick)
    behind, edge = long - 14, strap / 2 - 4
    body, thread = leather_stitch(body, along=[(behind, -edge, 0), (behind, edge, 0), (5, edge, 0), (5, -edge, 0), (behind, -edge, 0)], spacing=4, thread=0.8)
    ring = Pos(long + 14, 0, 0) * Torus(14, ring_bar / 2)
    return [made(body, "leather", "Strap", material=leather_kind), thread, made(ring, "bought", "Split ring, 25 mm inside")]
