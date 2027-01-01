from nurb import *
from nurb.systems import fit_at
from system import channel


@part
def holder(count=2, spacing=25.4, every=1, tall=32.0, stop=4.0, said=0.0):
    """`spacing` is how far apart the channels are cut, and `said` how far away the note is: tests get both wrong."""
    wide = ((count - 1) * every + 1) * 25.4
    middle = (count - 1) * every * 25.4 / 2
    top = 12.7 + stop
    body = Pos(middle, top - tall / 2, 4) * Box(wide, tall, 8)
    cut = [Pos(i * every * spacing, 0, 0) * channel() for i in range(count)]
    cut += [Pos(i * every * spacing, -25, 0) * channel() for i in range(count)]
    body -= cut
    return Rot(90, 0, 0) * fit_at(body, "slide", "takes", (said, 0, 0), count=(count, 1), every=(every, 1))
