from nurb import *


@part
def pebble_knob(diameter=34.0, height=22.0, bore=6.0, lumps=7, roughness=1.0, draft=False):
    # Lumps melted round a dome, as a field; the bore stays an exact cylinder.
    r = diameter / 2
    dome = sdf.ellipsoid(r * 0.75, r * 0.75, height * 0.9)
    ring = sdf.sphere(r * 0.38).move(r * 0.6, 0, height * 0.35).repeat_around(lumps)
    knob = sdf.union(dome, ring, blend=5).displace(sdf.noise(9), 0.6 * roughness)
    # The flat it stands on is cut with a solid, so its edge is crisp.
    below = Box(diameter * 2, diameter * 2, height, align=(Align.CENTER, Align.CENTER, Align.MAX))
    return knob.mesh(0.35) - below - Cylinder(bore / 2, height * 1.2)
