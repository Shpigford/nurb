from nurb import *

# Seat and clip: SKÅDIS T-Clip System, copyright Line Arc Line, drawn anew by nurb.
# License: CC BY 4.0, printables.com/model/256896-skadis-t-clip-system


@part
def tool_holder_clip_fit_test():
    """A clip for each board thickness around the measured one, labelled, and one seat to try them in on the board."""
    pieces = []
    for i, thickness in enumerate(fit_steps("skadis_thickness", by=0.2, floor=4.4)):
        x, y = 32 * (i % 3), -24 * (i // 3)
        clip = Pos(x, y) * skadis_clip(board_thickness=thickness)
        # In the middle, where raised letters stay clear of the seat's cone.
        label = (Plane.XY.offset(4.8) * Pos(x, y + 5.8) * Rectangle(14, 5.6)).face()
        pieces.append(add_text(clip, f"{thickness:g}", label, size=5.6, font="Heavy"))
    seat = skadis_clip_seats(Box(32, 32, 5.4, align=(Align.CENTER, Align.CENTER, Align.MIN)), (0, 0, 0))
    return print_in_place(*pieces, Pos(66, -31) * seat)
