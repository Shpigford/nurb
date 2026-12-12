from nurb import *


@part
def tentacle_hook(length=90.0, thickness=14.0, curl=1.0, draft=False):
    # An exact back plate with countersunk screw holes, and a tapering tentacle as a field.
    plate = Box(30, 70, 6, align=(Align.CENTER, Align.CENTER, Align.MIN))
    for y in (-22, 22):
        plate -= Pos(0, y, 0) * Cylinder(2.2, 20)
        plate -= Pos(0, y, 6) * Cone(2.2, 5, 2.8, align=(Align.CENTER, Align.CENTER, Align.MAX))
    points = [(0, 8, 3), (0, 8 - length * 0.15, 0.45 * length), (0, 8 - length * 0.45 * curl, 0.75 * length), (0, 8 - length * 0.62 * curl, 0.6 * length), (0, 8 - length * 0.55 * curl, 0.45 * length)]
    arm = sdf.tube(points, [thickness / 2, thickness * 0.4, thickness * 0.28, thickness * 0.18, thickness * 0.12])
    hook = Mesh(plate) + arm.displace(sdf.noise(6, octaves=2), 0.5).mesh(0.4)
    return hook - Box(thickness * 2, 70, thickness, align=(Align.CENTER, Align.CENTER, Align.MAX))
