"""Settings thumbnails. From engine run uv run python ../desktop/scripts/render_hardware.py."""

from pathlib import Path

from build123d import Box, Circle, Compound, Cone, Cylinder, Helix, Plane, Pos, RegularPolygon, Rot, Sphere, Torus, chamfer, extrude, sweep

from nurb import builder, raster, thread
from nurb.holes import hardware_solid


def screw():
    shaft, _ = thread(10, 23)
    head = Cylinder(8, 8)
    head = chamfer(head.edges(), 0.7) - extrude(RegularPolygon(4, 6), 6)
    return Rot(-24, 24, 0) * Compound([head, Pos(0, 0, -4) * Rot(180, 0, 0) * shaft])


def insert():
    core = Cylinder(4, 11) - Cylinder(2.4, 12)
    # Two bands of opposing teeth, with a relief between them.
    teeth = [
        Rot(0, 0, angle) * Pos(4, 0, z) * Rot(z * 7, 0, 0) * Rot(0, 0, 45) * Box(1.05, 1.05, 3.7)
        for angle in range(0, 360, 20) for z in (-2.5, 2.5)
    ]
    return Compound([core, *teeth])


def bearing():
    outer = Cylinder(11, 6) - Cylinder(9, 7)
    inner = Cylinder(6, 6) - Cylinder(4, 7)
    balls = [Rot(0, 0, angle) * Pos(7.5, 0, 0.8) * Sphere(1.55) for angle in range(0, 360, 30)]
    return Compound([outer, inner, *balls])


def zip_tie():
    loop = Cylinder(10, 4) - Cylinder(9, 6)
    clasp = Pos(10, 0, 0) * Box(5, 5, 6)
    tail = Pos(10, 9, 0) * Box(1, 20, 4)
    return Compound([loop, clasp, tail])


def ring(radius, bore, height):
    return Cylinder(radius, height) - Cylinder(bore, height + 2)


def radial(shape, count):
    return [Rot(0, 0, i * 360 / count) * shape for i in range(count)]


def components():
    yield "washer", Compound([Pos(0, 0, i * 1.6) * ring(9, 4.8, 1.3) for i in range(2)])
    yield "spacer", ring(6, 3.4, 10)
    yield "standoff", extrude(RegularPolygon(6, 6), 13) - Cylinder(2.5, 30)
    coil = Helix(3.6, 18, 6)
    yield "spring", sweep(Plane(origin=coil @ 0, z_dir=coil % 0) * Circle(1.05), path=coil)
    yield "clip", ring(9, 6.5, 1.8) - Pos(8, 0, 0) * Box(8, 6, 4)
    yield "rivet", Rot(0, 32, 0) * Compound([Cylinder(2, 24), Pos(0, 0, 4) * Cylinder(5, 2), Pos(0, 0, 8) * Cylinder(3, 6)])
    leaf = Box(10, 19, 1.6)
    for y in (-5, 5):
        leaf -= Pos(0, y, 0) * Cylinder(1.5, 4)
    yield "hinge", Compound([Pos(i, 0, 0) * leaf for i in (-6, 6)] + [Pos(0, i, 0) * Rot(90, 0, 0) * Cylinder(2, 6) for i in (-6.5, 0, 6.5)])
    yield "latch", Compound([Box(19, 10, 2), Pos(-3, 0, 2) * Box(10, 7, 2), Pos(5, 0, 3) * (Box(10, 6, 2) - Box(8, 4, 3))])
    yield "bushing", ring(6, 4, 14) + Pos(0, 0, 6) * ring(9, 4, 2)
    yield "threaded_rod", Rot(-35, 38, 0) * thread(8, 32)[0]
    yield "lead_screw", Rot(-35, 38, 0) * Compound([thread(8, 32)[0], Pos(0, 0, 13) * ring(8, 4, 3)])
    yield "coupler", Compound([Pos(0, 0, i*4.7) * ring(7, 3, 4.3) for i in range(-2, 3)])
    yield "belt", Compound([ring(12, 11, 5), *radial(Pos(10.5, 0, 0) * Box(1, 1, 5), 30)])
    yield "pulley", Compound([ring(7, 3, 14), Pos(0, 0, 6) * ring(10, 3, 2), Pos(0, 0, -2) * ring(10, 3, 2),
                              *radial(Pos(7.7, 0, 2) * Box(1.5, 1.5, 6), 16)])
    yield "gear", Compound([ring(9, 3, 5), *radial(Pos(10, 0, 0) * Box(2.3, 2.4, 5), 14)])
    rail = Box(28, 5, 4)
    for x in (-11, -6, 6, 11):
        rail -= Pos(x, 0, 0) * Cylinder(1, 6)
    yield "rail", Compound([rail, Pos(0, 0, 4) * Box(10, 9, 4)])
    extrusion = Box(23, 10, 10) - Rot(0, 90, 0) * Cylinder(1.5, 28)
    for angle in range(0, 360, 90):
        extrusion -= Rot(angle, 0, 0) * Pos(0, 0, 4.6) * Box(25, 3, 4)
    yield "extrusion", extrusion
    yield "slot_nut", (Box(16, 10, 4) + Pos(0, 0, 2) * Box(16, 5, 4)) - Cylinder(2.3, 10)
    yield "motor", Compound([Box(16, 16, 13), Pos(0, 0, 7) * Cylinder(6, 1), Pos(0, 0, 11) * Cylinder(1.6, 7)])
    yield "servo", Compound([Box(15, 9, 13), Pos(0, 0, 2) * Box(22, 9, 1.5), Pos(3, 0, 8) * Cylinder(4.4, 3), Pos(3, 0, 11) * Cylinder(2, 3)])
    frame = Box(22, 22, 5) - Cylinder(10, 8)
    for x in (-9, 9):
        for y in (-9, 9):
            frame -= Pos(x, y, 0) * Cylinder(1.1, 8)
    yield "fan", Compound([frame, Cylinder(4, 5), *radial(Pos(6.4, 0, 0) * Rot(32, 0, 15) * Box(6, 4, 1), 7)])
    yield "switch", Compound([Box(14, 7, 7), Pos(1, 0, 5.7) * Rot(0, -14, 0) * Box(17, 4, 1), *[Pos(x, 0, -6) * Box(2, 1, 5) for x in (-6, 0, 6)]])
    yield "connector", Compound([Box(15, 7, 10) - Pos(0, 0, 2) * Box(13, 5, 10), *[Pos(x, 0, -2) * Box(1, 1, 13) for x in (-4.5, -1.5, 1.5, 4.5)]])
    yield "electronics", Compound([Box(21, 13, 1.4), Pos(0, 0, 2) * Box(9, 8, 2.6), *[Pos(x, y, 2) * Box(1.4, 1.4, 2.6) for y in (-5.5, 5.5) for x in range(-9, 10, 3)]])
    yield "led", Compound([Cylinder(4, 6), Pos(0, 0, 3) * Sphere(4), Pos(0, 0, -3) * Cylinder(5, 1), *[Pos(x, 0, -9) * Cylinder(0.6, 12) for x in (-2, 2)]])
    yield "nozzle", Compound([extrude(RegularPolygon(7, 6), 5), Pos(0, 0, -3) * Cone(1.3, 5, 6), Pos(0, 0, 8) * ring(4, 2, 6)])
    yield "tube", Rot(0, 65, 0) * ring(4, 2.8, 21)
    yield "fitting", Compound([extrude(RegularPolygon(7, 6), 5), Pos(0, 0, -3) * ring(4, 2, 6), Pos(0, 0, 8) * ring(5, 2, 6), Pos(0, 0, 12) * ring(6, 2, 1.5)])
    yield "other", Compound([Box(18, 14, 9) - Pos(0, 0, 2) * Box(15, 11, 10), Pos(0, 0, 1) * Box(1.5, 11, 7)])


def shapes():
    yield from components()
    yield "screw", screw()
    yield "nut", hardware_solid({"kind": "nut", "size": "M6"})
    yield "insert", insert()
    yield "bearing", bearing()
    yield "oring", Torus(9, 1.7)
    yield "zip_tie", zip_tie()
    yield "bumper", Cone(6, 4.5, 4)
    pin = Cylinder(2, 16)
    yield "pin", Rot(0, 90, 0) * chamfer(pin.edges(), 0.3)
    yield "magnet", Compound([Pos(0, 0, i * 3.3) * Cylinder(8, 3) for i in range(3)])


if __name__ == "__main__":
    folder = Path(__file__).resolve().parents[1] / "public" / "hardware"
    folder.mkdir(exist_ok=True)
    for kind, shape in shapes():
        glb = builder.to_glb(shape)
        for suffix, shadow in (("", raster.SHADOW), (".dark", raster.SHADOW_DARK)):
            (folder / f"{kind}{suffix}.png").write_bytes(raster.render(glb, 160, 160, shadow=shadow))
