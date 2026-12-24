"""Plywood designs the sheet tests share: things people build, in inches and in mm."""

START = """from nurb import *

IN = 25.4

def screw(length, r=2.1):
    return Pos(0, 0, -1.2) * Cylinder(4.1, 2.4) + Pos(0, 0, -length / 2) * Cylinder(r, length)

class Job:
    def __init__(self, material):
        self.material, self.panels, self.metal = material, {}, []
    def panel(self, name, solid, **how):
        self.panels[name] = [solid, how]
    def fix(self, at, *names, length=50.8, called="#8 × 2 in wood screw", r=2.1):
        item = at * screw(length, r)
        for name in names:
            self.panels[name][0] = self.panels[name][0] - item
        self.metal.append(made(item, "bought", called))
    def all(self):
        return [made(solid, "sheet", name.split("|")[0], **{"material": self.material, **how}) for name, (solid, how) in self.panels.items()] + self.metal

DOWN, UP = Rot(0, 0, 0), Rot(180, 0, 0)
EAST, WEST = Rot(0, -90, 0), Rot(0, 90, 0)  # driven toward +x, toward -x
NORTH, SOUTH = Rot(90, 0, 0), Rot(-90, 0, 0)  # driven toward +y, toward -y

def box(x, y, z, w, d, h):
    return Pos(x, y, z) * Box(w, d, h, align=(Align.MIN,) * 3)
"""

BOX = START + """
@assembly
def box_(ply=12.0, width=400.0, depth=300.0, height=250.0):
    job = Job("12 mm plywood")
    job.panel("Bottom", box(0, 0, 0, width, depth, ply))
    job.panel("Front", box(0, 0, ply, width, ply, height))
    job.panel("Back", box(0, depth - ply, ply, width, ply, height))
    job.panel("Side|1", box(0, ply, ply, ply, depth - 2 * ply, height))
    job.panel("Side|2", box(width - ply, ply, ply, ply, depth - 2 * ply, height))
    how = dict(length=40.0, called="4 × 40 mm wood screw", r=2.0)
    for x in (60, width - 60):
        job.fix(Pos(x, ply / 2, 0) * UP, "Bottom", "Front", **how)
        job.fix(Pos(x, depth - ply / 2, 0) * UP, "Bottom", "Back", **how)
    for z in (60, 200):
        for x, side in ((ply / 2, "Side|1"), (width - ply / 2, "Side|2")):
            job.fix(Pos(x, 0, z) * NORTH, "Front", side, **how)
            job.fix(Pos(x, depth, z) * SOUTH, "Back", side, **how)
    return job.all()
"""

BOOKCASE = START + """
@assembly
def bookcase(ply=0.72, width=30.0, height=36.0, depth=11.25, shelves=2, dado=0.25):
    t, w, h, d, g = ply * IN, width * IN, height * IN, depth * IN, dado * IN
    job = Job("3/4 in plywood")
    levels = [(h - t) * (n + 1) / (shelves + 1) for n in range(shelves)]
    left, right = box(0, 0, 0, t, d, h), box(w - t, 0, 0, t, d, h)
    for z in (0, *levels):
        left -= box(t - g, 0, z, g, d, t)
        right -= box(w - t, 0, z, g, d, t)
    job.panel("Left side", left)
    job.panel("Right side", right)
    job.panel("Top", box(t, 0, h - t, w - 2 * t, d, t))
    for n, z in enumerate((0, *levels)):
        job.panel("Bottom" if n == 0 else f"Shelf|{n}", box(t - g, 0, z, w - 2 * t + 2 * g, d, t))
    job.panel("Back", box(0, d, 0, w, 0.25 * IN, h), material="1/4 in plywood")
    for y in (60, d - 60):
        job.fix(Pos(0, y, h - t / 2) * EAST, "Left side", "Top")
        job.fix(Pos(w, y, h - t / 2) * WEST, "Right side", "Top")
    for z in (100, h - 100):
        job.fix(Pos(t / 2, d + 0.25 * IN, z) * SOUTH, "Back", "Left side", length=1.25 * IN, called="#6 × 1-1/4 in wood screw", r=1.75)
        job.fix(Pos(w - t / 2, d + 0.25 * IN, z) * SOUTH, "Back", "Right side", length=1.25 * IN, called="#6 × 1-1/4 in wood screw", r=1.75)
    return job.all()
"""

BENCH = START + """
@assembly
def bench(ply=18.0):
    job = Job("18 mm plywood")
    h, t = 430.0, ply
    def leg(x):
        outline = Polygon((20, 0), (120, 0), (150, 60), (180, 0), (280, 0), (300, h), (0, h), align=None)
        return Pos(x, 0, 0) * extrude(Plane.YZ * outline, amount=t)
    job.panel("Leg|1", leg(100), grain="long")
    job.panel("Leg|2", leg(900 - t), grain="long")
    job.panel("Seat", box(0, -10, h, 1000, 320, t))
    job.panel("Rail", box(100 + t, 150 - t / 2, h - 120, 800 - 2 * t, t, 120))
    how = dict(length=50.0, called="4 × 50 mm wood screw", r=2.0)
    for x in (100 + t / 2, 900 - t / 2):
        for y in (60, 240):
            job.fix(Pos(x, y, h + t) * DOWN, "Seat", "Leg|1" if x < 500 else "Leg|2", **how)
    for z in (h - 90, h - 30):
        job.fix(Pos(100, 150, z) * EAST, "Leg|1", "Rail", **how)
        job.fix(Pos(900, 150, z) * WEST, "Leg|2", "Rail", **how)
    return job.all()
"""

CABINET = START + """
@assembly
def cabinet(ply=17.9, back=5.2, open=0.0):
    w, h, d, t = 600.0, 700.0, 350.0, ply
    job = Job("18 mm plywood")
    job.panel("Side|1", box(0, 0, 0, t, d, h))
    job.panel("Side|2", box(w - t, 0, 0, t, d, h))
    job.panel("Top", box(t, 0, h - t, w - 2 * t, d, t))
    job.panel("Bottom", box(t, 0, 0, w - 2 * t, d, t))
    job.panel("Back", box(0, d, 0, w, back, h), material="5 mm plywood")
    door = box(2, -t - 1, 2, w - 4, t, h - 4)
    door -= Pos(w - 50, -t / 2, h / 2) * Rot(90, 0, 0) * Cylinder(2.5, 3 * t)
    how = dict(length=50.0, called="4 × 50 mm wood screw", r=2.0)
    for y in (70, d - 70):
        for z in (t / 2, h - t / 2):
            job.fix(Pos(0, y, z) * EAST, "Side|1", "Top" if z > 300 else "Bottom", **how)
            job.fix(Pos(w, y, z) * WEST, "Side|2", "Top" if z > 300 else "Bottom", **how)
    small = dict(length=20.0, called="3 × 20 mm wood screw", r=1.5)
    for z in (90, h - 90):
        job.fix(Pos(t / 2, d + back, z) * SOUTH, "Back", "Side|1", **small)
        job.fix(Pos(w - t / 2, d + back, z) * SOUTH, "Back", "Side|2", **small)
    hinges = [made(box(t, -1, z, 50, 1, 50) + box(t, 0, z, 2, 40, 50), "bought", "Cabinet hinge") for z in (80, h - 130)]
    job.panel("Door", door)
    return [*job.all(), *hinges]
"""

# Legs that lean, their ends cut at the angle they lean at, and a gusset with a round corner.
SAWHORSE = START + """
@assembly
def leaning(ply=0.75):
    t = ply * IN
    job = Job("3/4 in plywood")
    lean = 15.0
    long = 24 * IN
    foot = Pos(0, 0, 300) * Rot(lean, 0, 0) * Box(200, t, 900)
    leg = foot & box(-500, -500, 0, 1000, 1000, long)
    job.panel("Leg", leg)
    job.panel("Top", box(-300, -260, long, 600, 240, t))
    corner = extrude(Plane.XY * (Rectangle(200, 150) - Pos(100, 75) * Rectangle(80, 80) + Pos(60, 35) * Circle(40)), amount=t)
    job.panel("Gusset", Pos(0, 400, 0) * corner)
    return job.all()
"""

BIG = START + """
@assembly
def wall(ply=18.0, n=9):
    job = Job("18 mm plywood")
    for k in range(int(n)):
        job.panel(f"Board {k + 1}" if k % 3 == 0 else f"Plank|{k}", box(0, 0, k * ply, 1500 - (100 * (k % 3 == 0)), 420, ply))
    return job.all()
"""

TOO_BIG = START + """
@assembly
def table(ply=18.0, length=2600.0):
    job = Job("18 mm plywood")
    job.panel("Tabletop", box(0, 0, 0, length, 800, ply))
    job.panel("Rail", box(0, 0, -100, 900, ply, 100))
    return job.all()
"""

DESIGNS = {"box_": BOX, "bookcase": BOOKCASE, "bench": BENCH, "cabinet": CABINET, "leaning": SAWHORSE, "wall": BIG}

DRAWER = START + """
@assembly
def drawer(ply=12.0, width=361.0, depth=300.0):
    job = Job("12 mm plywood")
    job.panel("Drawer front", box(0, 0, 0, width, ply, 80))
    job.panel("Drawer back", box(0, depth - ply, 0, width, ply, 80))
    job.panel("Drawer side|1", box(0, ply, 0, ply, depth - 2 * ply, 80))
    job.panel("Drawer side|2", box(width - ply, ply, 0, ply, depth - 2 * ply, 80))
    how = dict(length=40.0, called="4 × 40 mm wood screw", r=2.0)
    for x, side in ((ply / 2, "Drawer side|1"), (width - ply / 2, "Drawer side|2")):
        job.fix(Pos(x, 0, 40) * NORTH, "Drawer front", side, **how)
        job.fix(Pos(x, depth, 40) * SOUTH, "Drawer back", side, **how)
    return job.all()
"""

# The case comes within a millimeter of the drawer's screws, at its sides and its back.
UNIT = START + """
@assembly
def unit(ply=12.0):
    job = Job("12 mm plywood")
    job.panel("Case bottom", box(0, 0, 0, 387, 312.5, ply))
    job.panel("Case top", box(0, 0, 112, 387, 312.5, ply))
    job.panel("Case side|1", box(0, 0, ply, ply, 312.5, 100))
    job.panel("Case side|2", box(375, 0, ply, ply, 312.5, 100))
    job.panel("Case back", box(ply, 300.5, ply, 363, ply, 100))
    how = dict(length=40.0, called="4 × 40 mm wood screw", r=2.0)
    for x, side in ((6, "Case side|1"), (381, "Case side|2")):
        for y in (60, 240):
            job.fix(Pos(x, y, 0) * UP, "Case bottom", side, **how)
            job.fix(Pos(x, y, 124) * DOWN, "Case top", side, **how)
    for x in (100, 290):
        job.fix(Pos(x, 306.5, 0) * UP, "Case bottom", "Case back", **how)
    return [*job.all(), Pos(13, 0, 13) * use("drawer")]
"""
