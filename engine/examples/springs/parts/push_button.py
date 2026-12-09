from nurb import *


@part
def push_button(travel=3.0, spring_length=24.0, width=18.0, height=6.0, wall=2.4):
    """A button that springs back, printed in one piece: a serpentine between a back wall and the button, in a channel.

    travel: how far the button pushes in, mm
    spring_length: mm
    width: of the spring and the button, mm
    height: mm
    wall: of the channel, mm
    """
    gap = 0.5  # round the button and the spring, so neither prints fused to the channel
    nose = travel + 4  # how far the button stands out past the channel's mouth
    spring = serpentine_spring(spring_length, width, travel, height=height)
    button = Pos(spring_length, 0, 0) * Box(nose + 6, width, height, align=(Align.MIN, Align.CENTER, Align.MIN))
    inside = width + 2 * gap
    run = spring_length + 6
    channel = Pos(-wall, 0, 0) * Box(run + wall, inside + 2 * wall, height, align=(Align.MIN, Align.CENTER, Align.MIN))
    channel -= Box(run + 1, inside, height, align=(Align.MIN, Align.CENTER, Align.MIN))
    return channel + spring + button
