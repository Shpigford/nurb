"""Settings thumbnails. From engine run uv run python ../desktop/scripts/render_hardware.py."""

from pathlib import Path

from build123d import Box, Compound, Cone, Cylinder, Pos, RegularPolygon, Rot, Sphere, Torus, chamfer, extrude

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


def shapes():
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
