"""The small pieces of a print whose letters a finer nozzle draws cleanly and this one cannot.

They print on a plate of their own, with the finer nozzle's presets, and everything else
stays on the nozzle the printer has. Only letters, codes and artwork count, by the same rule
the `text` check judges them with. A big piece never does: a finer nozzle takes far longer
over all of it, for the sake of its top few layers.
"""

from . import checks

# In mm3. A 180 x 90 mm faceplate 1 mm thick is under it, a 4 mm panel that size is not.
SMALL = 20_000.0

# What both Bambu and Prusa print through their finest nozzle. Neither has TPU there, and
# wood, fiber and most glitter clog it: a spool like that is known by its own preset, which
# `slicing.finer_filament` looks up.
MATERIALS = ("pla", "petg", "abs", "asa", "pc")


def floor(lettered, nozzle):
    """The thinnest stroke this nozzle lays down cleanly, for letters or for artwork."""
    return (checks.TEXT_LINES if lettered.typed else checks.WALL_LINES) * float(nozzle)


def sharper(solid, material, now, finer):
    """Whether the `finer` nozzle draws this piece's letters cleanly and the one on `now` doesn't."""
    lettered = lettering_of(solid)
    return lettered is not None and floor(lettered, finer) - 1e-6 <= lettered.stroke < floor(lettered, now) - 1e-6 and (material or "pla").lower() in MATERIALS and solid.volume <= SMALL


# How much of a piece the close-up shows, in mm. Less, and a word is cut off; more, and nobody sees the strokes.
CLOSE = (24.0, 24.0 * 280 / 492)


def closest(solids):
    """(which solid, (x0, y0, x1, y1)): the smallest letters among `solids`, and the window around
    them for a picture from above. None when none of them lies on top, where a picture could show it."""
    best = None
    for i, solid in enumerate(solids):
        lettered, box = lettering_of(solid), solid.bounding_box()
        if lettered is None or lettered.letters is None:
            continue
        spots = [s.bounding_box() for s in lettered.letters.solids()]
        if not spots or min(s.max.Z for s in spots) < box.max.Z - 0.05 or max(s.size.Z for s in spots) > 3:
            continue
        rank = (lettered.stroke, box.size.X * box.size.Y)
        if best is None or rank < best[0]:
            best = rank, i, spots
    if best is None:
        return None
    _, i, spots = best
    wide, high = CLOSE

    def around(low, high, room):
        """Centered on all of it when that fits, or else on the most letters: small ones are many."""
        ends = (min(low), max(high))
        if ends[1] - ends[0] <= room:
            return sum(ends) / 2 - room / 2
        return max(low, key=lambda at: sum(at <= a and b <= at + room for a, b in zip(low, high)))

    x0 = around([s.min.X for s in spots], [s.max.X for s in spots], wide)
    there = [s for s in spots if s.max.X > x0 and s.min.X < x0 + wide]
    y0 = around([s.min.Y for s in there], [s.max.Y for s in there], high)
    return i, (x0, y0, x0 + wide, y0 + high)


def lettering_of(solid):
    from .text import lettering

    return lettering(solid)
