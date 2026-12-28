from nurb import *
from robot_shapes import plan, block, rod, _PLATE_SCREWS


@part
def battery_plate(depth=89.8, base_color: FilamentColor = "#1a1a1a"):
    """Keeps the motors down, carries the batteries, and every body drops onto it."""
    back = 33.6 + depth
    plate = plan(33.6, back, 38.7, 41.0)
    plate += block(-22.0, 22.0, 37.8, 40.0, 38.7, 47.0)           # in front of the batteries
    plate += block(-33.1, 33.1, 111.6, 113.5, 38.7, 47.0)         # behind them
    plate += block(-11.0, 11.0, 116.6, 118.6, 38.7, 44.0)         # behind the body, so it can't slide off
    plate -= block(8.0, 22.0, 106.0, 113.6, 38.0, 48.0)           # the battery wires go down here
    for x, y in _PLATE_SCREWS:
        plate -= rod(x, y, 38.0, 42.0, 1.7)
    return add_color(Pos(0, 0, -38.7) * plate, base_color)
