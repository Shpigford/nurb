from nurb import *

@part
def stone_pot(width=80.0, height=60.0, wall=3.0, crack_size=16.0, roughness=1.0, draft=False):
    stone = sdf.ellipsoid(width / 2, width * 0.42, height * 0.7).move(z=height * 0.45).warp(40, 2)
    outside = stone.displace(sdf.cells(crack_size), 0.5 * roughness).displace(sdf.cracks(crack_size, 3), 0.7 * roughness)
    inside = stone.grow(-wall - 1.5 * roughness)
    keep = Box(width * 2, width * 2, height, align=(Align.CENTER, Align.CENTER, Align.MIN))
    # Stop the cavity above the floor, and let only the drain reach the bed.
    pot = (outside.mesh() & keep) - (inside.mesh() & (Pos(0, 0, wall) * keep))
    return pot - Cylinder(4, wall * 3)
