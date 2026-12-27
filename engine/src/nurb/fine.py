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


def suits(solid, material):
    """Whether a piece is worth printing through a finer nozzle at all."""
    return (material or "pla").lower() in MATERIALS and solid.volume <= SMALL


def sharper(solid, material, now, finer):
    """Whether the `finer` nozzle draws this piece's letters cleanly and the one on `now` doesn't."""
    from .text import lettering

    lettered = lettering(solid)
    return lettered is not None and floor(lettered, finer) - 1e-6 <= lettered.stroke < floor(lettered, now) - 1e-6 and suits(solid, material)
