"""O-ring grooves cut to the published gland tables, and the O-ring that goes in each.

An O-ring seals by being squeezed: the groove is shallower than the ring is thick, so
the ring presses on the groove's floor and on the surface across from it. Too little
squeeze and it weeps, too much and it will not close. The depths and widths below are
the static gland tables for the five AS568 cross-sections, which ISO 3601's metric
cross-sections sit within a percent of, so a metric ring takes the same proportions.

Three seals, by where the groove is:

- face: a ring groove cut into a flat face, the ring squeezed against the face that
  closes on it. A lid's rim, a flange, a cap held down by screws.
- piston: a groove around a plug, the ring squeezed against the bore it goes into.
  A push-in lid or stopper.
- bore: a groove inside a bore, the ring squeezed against the plug that goes in.

A radial groove gets a 45 degree roof on its upper side, like a sideways screw hole, so
it prints without support and the ring still has its full width at the floor.
"""

import re

from build123d import Axis, Plane, Polygon, Pos, Torus, revolve

from .holes import HARDWARE, LEAD, _local_up

SEALS = ("face", "piston", "bore")

# AS568 dash numbers: inside diameter and cross-section in inches, as the standard
# publishes them (Global O-Ring's chart, checked entry by entry against Apple Rubber's).
# -001 to -003 are left out: their cords are not one of the five.
_AS568_INCHES = {
    "004": (0.070, 0.070), "005": (0.101, 0.070), "006": (0.114, 0.070), "007": (0.145, 0.070), "008": (0.176, 0.070), "009": (0.208, 0.070),
    "010": (0.239, 0.070), "011": (0.301, 0.070), "012": (0.364, 0.070), "013": (0.426, 0.070), "014": (0.489, 0.070), "015": (0.551, 0.070),
    "016": (0.614, 0.070), "017": (0.676, 0.070), "018": (0.739, 0.070), "019": (0.801, 0.070), "020": (0.864, 0.070), "021": (0.926, 0.070),
    "022": (0.989, 0.070), "023": (1.051, 0.070), "024": (1.114, 0.070), "025": (1.176, 0.070), "026": (1.239, 0.070), "027": (1.301, 0.070),
    "028": (1.364, 0.070), "029": (1.489, 0.070), "030": (1.614, 0.070), "031": (1.739, 0.070), "032": (1.864, 0.070), "033": (1.989, 0.070),
    "034": (2.114, 0.070), "035": (2.239, 0.070), "036": (2.364, 0.070), "037": (2.489, 0.070), "038": (2.614, 0.070), "039": (2.739, 0.070),
    "040": (2.864, 0.070), "041": (2.989, 0.070), "042": (3.239, 0.070), "043": (3.489, 0.070), "044": (3.739, 0.070), "045": (3.989, 0.070),
    "046": (4.239, 0.070), "047": (4.489, 0.070), "048": (4.739, 0.070), "049": (4.989, 0.070), "050": (5.239, 0.070),
    "102": (0.049, 0.103), "103": (0.081, 0.103), "104": (0.112, 0.103), "105": (0.143, 0.103), "106": (0.174, 0.103), "107": (0.206, 0.103),
    "108": (0.237, 0.103), "109": (0.299, 0.103), "110": (0.362, 0.103), "111": (0.424, 0.103), "112": (0.487, 0.103), "113": (0.549, 0.103),
    "114": (0.612, 0.103), "115": (0.674, 0.103), "116": (0.737, 0.103), "117": (0.799, 0.103), "118": (0.862, 0.103), "119": (0.924, 0.103),
    "120": (0.987, 0.103), "121": (1.049, 0.103), "122": (1.112, 0.103), "123": (1.174, 0.103), "124": (1.237, 0.103), "125": (1.299, 0.103),
    "126": (1.362, 0.103), "127": (1.424, 0.103), "128": (1.487, 0.103), "129": (1.549, 0.103), "130": (1.612, 0.103), "131": (1.674, 0.103),
    "132": (1.737, 0.103), "133": (1.799, 0.103), "134": (1.862, 0.103), "135": (1.925, 0.103), "136": (1.987, 0.103), "137": (2.050, 0.103),
    "138": (2.112, 0.103), "139": (2.175, 0.103), "140": (2.237, 0.103), "141": (2.300, 0.103), "142": (2.362, 0.103), "143": (2.425, 0.103),
    "144": (2.487, 0.103), "145": (2.550, 0.103), "146": (2.612, 0.103), "147": (2.675, 0.103), "148": (2.737, 0.103), "149": (2.800, 0.103),
    "150": (2.862, 0.103), "151": (2.987, 0.103), "152": (3.237, 0.103), "153": (3.487, 0.103), "154": (3.737, 0.103), "155": (3.987, 0.103),
    "156": (4.237, 0.103), "157": (4.487, 0.103), "158": (4.737, 0.103), "159": (4.987, 0.103), "160": (5.237, 0.103), "161": (5.487, 0.103),
    "162": (5.737, 0.103), "163": (5.987, 0.103), "164": (6.237, 0.103), "165": (6.487, 0.103), "166": (6.737, 0.103), "167": (6.987, 0.103),
    "168": (7.237, 0.103), "169": (7.487, 0.103), "170": (7.737, 0.103), "171": (7.987, 0.103), "172": (8.237, 0.103), "173": (8.487, 0.103),
    "174": (8.737, 0.103), "175": (8.987, 0.103), "176": (9.237, 0.103), "177": (9.487, 0.103), "178": (9.737, 0.103),
    "201": (0.171, 0.139), "202": (0.234, 0.139), "203": (0.296, 0.139), "204": (0.359, 0.139), "205": (0.421, 0.139), "206": (0.484, 0.139),
    "207": (0.546, 0.139), "208": (0.609, 0.139), "209": (0.671, 0.139), "210": (0.734, 0.139), "211": (0.796, 0.139), "212": (0.859, 0.139),
    "213": (0.921, 0.139), "214": (0.984, 0.139), "215": (1.046, 0.139), "216": (1.109, 0.139), "217": (1.171, 0.139), "218": (1.234, 0.139),
    "219": (1.296, 0.139), "220": (1.359, 0.139), "221": (1.421, 0.139), "222": (1.484, 0.139), "223": (1.609, 0.139), "224": (1.734, 0.139),
    "225": (1.859, 0.139), "226": (1.984, 0.139), "227": (2.109, 0.139), "228": (2.234, 0.139), "229": (2.359, 0.139), "230": (2.484, 0.139),
    "231": (2.609, 0.139), "232": (2.734, 0.139), "233": (2.859, 0.139), "234": (2.984, 0.139), "235": (3.109, 0.139), "236": (3.234, 0.139),
    "237": (3.359, 0.139), "238": (3.484, 0.139), "239": (3.609, 0.139), "240": (3.734, 0.139), "241": (3.859, 0.139), "242": (3.984, 0.139),
    "243": (4.109, 0.139), "244": (4.234, 0.139), "245": (4.359, 0.139), "246": (4.484, 0.139), "247": (4.609, 0.139), "248": (4.734, 0.139),
    "249": (4.859, 0.139), "250": (4.984, 0.139), "251": (5.109, 0.139), "252": (5.234, 0.139), "253": (5.359, 0.139), "254": (5.484, 0.139),
    "255": (5.609, 0.139), "256": (5.734, 0.139), "257": (5.859, 0.139), "258": (5.984, 0.139), "259": (6.234, 0.139), "260": (6.484, 0.139),
    "261": (6.734, 0.139), "262": (6.984, 0.139), "263": (7.234, 0.139), "264": (7.484, 0.139), "265": (7.734, 0.139), "266": (7.984, 0.139),
    "267": (8.234, 0.139), "268": (8.484, 0.139), "269": (8.734, 0.139), "270": (8.984, 0.139), "271": (9.234, 0.139), "272": (9.484, 0.139),
    "273": (9.734, 0.139), "274": (9.984, 0.139), "275": (10.484, 0.139), "276": (10.984, 0.139), "277": (11.484, 0.139), "278": (11.984, 0.139),
    "279": (12.984, 0.139), "280": (13.984, 0.139), "281": (14.984, 0.139), "282": (15.955, 0.139), "283": (16.955, 0.139), "284": (17.955, 0.139),
    "309": (0.412, 0.210), "310": (0.475, 0.210), "311": (0.537, 0.210), "312": (0.600, 0.210), "313": (0.662, 0.210), "314": (0.725, 0.210),
    "315": (0.787, 0.210), "316": (0.850, 0.210), "317": (0.912, 0.210), "318": (0.975, 0.210), "319": (1.037, 0.210), "320": (1.100, 0.210),
    "321": (1.162, 0.210), "322": (1.225, 0.210), "323": (1.287, 0.210), "324": (1.350, 0.210), "325": (1.475, 0.210), "326": (1.600, 0.210),
    "327": (1.725, 0.210), "328": (1.850, 0.210), "329": (1.975, 0.210), "330": (2.100, 0.210), "331": (2.225, 0.210), "332": (2.350, 0.210),
    "333": (2.475, 0.210), "334": (2.600, 0.210), "335": (2.725, 0.210), "336": (2.850, 0.210), "337": (2.975, 0.210), "338": (3.100, 0.210),
    "339": (3.225, 0.210), "340": (3.350, 0.210), "341": (3.475, 0.210), "342": (3.600, 0.210), "343": (3.725, 0.210), "344": (3.850, 0.210),
    "345": (3.975, 0.210), "346": (4.100, 0.210), "347": (4.225, 0.210), "348": (4.350, 0.210), "349": (4.475, 0.210), "350": (4.600, 0.210),
    "351": (4.725, 0.210), "352": (4.850, 0.210), "353": (4.975, 0.210), "354": (5.100, 0.210), "355": (5.225, 0.210), "356": (5.350, 0.210),
    "357": (5.475, 0.210), "358": (5.600, 0.210), "359": (5.725, 0.210), "360": (5.850, 0.210), "361": (5.975, 0.210), "362": (6.225, 0.210),
    "363": (6.475, 0.210), "364": (6.725, 0.210), "365": (6.975, 0.210), "366": (7.225, 0.210), "367": (7.475, 0.210), "368": (7.725, 0.210),
    "369": (7.975, 0.210), "370": (8.225, 0.210), "371": (8.475, 0.210), "372": (8.725, 0.210), "373": (8.975, 0.210), "374": (9.225, 0.210),
    "375": (9.475, 0.210), "376": (9.725, 0.210), "377": (9.975, 0.210), "378": (10.475, 0.210), "379": (10.975, 0.210), "380": (11.475, 0.210),
    "381": (11.975, 0.210), "382": (12.975, 0.210), "383": (13.975, 0.210), "384": (14.975, 0.210), "385": (15.955, 0.210), "386": (16.955, 0.210),
    "387": (17.955, 0.210), "388": (18.955, 0.210), "389": (19.955, 0.210), "390": (20.955, 0.210), "391": (21.955, 0.210), "392": (22.940, 0.210),
    "393": (23.940, 0.210), "394": (24.940, 0.210), "395": (25.940, 0.210),
}
AS568 = {dash: (round(i * 25.4, 2), round(c * 25.4, 2)) for dash, (i, c) in _AS568_INCHES.items()}

# Static gland depth and groove width by cross-section, mm: the middle of each range in
# the Parker O-Ring Handbook (ORD 5700), Design Chart 4-3 for a face seal holding liquid
# and Design Chart 4-2 for an industrial static radial seal. A cord between two rows takes
# the proportions of its neighbours.
GLANDS = {
    1.78: dict(face=(1.32, 2.64), radial=(1.30, 2.43)),
    2.62: dict(face=(1.96, 3.53), radial=(2.08, 3.62)),
    3.53: dict(face=(2.64, 4.62), radial=(2.84, 4.81)),
    5.33: dict(face=(3.99, 7.11), radial=(4.36, 7.20)),
    6.99: dict(face=(5.23, 8.94), radial=(5.78, 9.59)),
}

# A ring stretched onto the floor it sits on stays put; past 5% it thins and loses squeeze.
STRETCH = (0.0, 0.05, 0.02)  # least, most, aimed for
# A ring sitting in a bore groove is squeezed into it a little, so it does not fall out.
CRUSH = (0.0, 0.03, 0.01)
# Below this cord a print's own error is a large share of the squeeze.
THIN_CORD = 2.5


def parse(size):
    """(dash or None, inside diameter, cross-section) from "AS568-030", "030" or "20x2"."""
    text = str(size).strip().upper().replace("×", "X").replace("MM", "").replace(",", ".").replace(" ", "")
    dash = re.fullmatch(r"(?:AS568)?-?(\d{3})", text)
    if dash and dash.group(1) in AS568:
        return (dash.group(1), *AS568[dash.group(1)])
    metric = re.fullmatch(r"(\d+(?:\.\d+)?)X(\d+(?:\.\d+)?)", text)
    if metric:
        inside, cord = float(metric.group(1)), float(metric.group(2))
        if 0 < inside < 1000 and 0.5 <= cord <= 10:
            return (None, inside, cord)
    raise ValueError(
        f"no O-ring size {size!r}. Write an AS568 dash number like \"AS568-030\", or a metric "
        f"ring as sold, inside diameter by cross-section, like \"20x2\"."
    )


def normal(size):
    """One way to write a size, "AS568-030" or "20x2", so the same ring always has one name."""
    dash, inside, cord = parse(size)
    return f"AS568-{dash}" if dash else f"{inside:g}x{cord:g}"


def oring_name(size):
    """What an O-ring is called in a list, like "AS568-030 O-ring, 37.69 × 1.78 mm"."""
    dash, inside, cord = parse(size)
    if dash:
        return f"AS568-{dash} O-ring, {inside:g} × {cord:g} mm"
    return f"{inside:g} × {cord:g} mm O-ring"


def gland(cord, seal):
    """(depth, width) of the groove for a ring of this cross-section, mm."""
    kind = "face" if seal == "face" else "radial"
    cords = sorted(GLANDS)
    lo = max([c for c in cords if c <= cord] or cords[:1])
    hi = min([c for c in cords if c >= cord] or cords[-1:])
    t = 0.0 if hi == lo else (cord - lo) / (hi - lo)
    # Proportions, not millimetres, carry over to a cord between two table rows.
    depth = cord * ((1 - t) * GLANDS[lo][kind][0] / lo + t * GLANDS[hi][kind][0] / hi)
    width = cord * ((1 - t) * GLANDS[lo][kind][1] / lo + t * GLANDS[hi][kind][1] / hi)
    return round(depth, 2), round(width, 2)


def _seat(seal, diameter, cord):
    """The diameter the ring sits on, and how far that is from the ring's own size."""
    depth, _ = gland(cord, seal)
    if seal == "face":
        return diameter, depth
    if seal == "piston":
        return diameter - 2 * depth, depth
    return diameter + 2 * depth, depth


def _fit(seal, diameter, inside, cord):
    """How far the ring is stretched onto its floor, or squeezed into a bore groove, as a
    fraction; and whether that is in range."""
    floor, _ = _seat(seal, diameter, cord)
    if seal == "bore":
        crush = (inside + 2 * cord) / floor - 1
        return crush, CRUSH[0] - 1e-9 <= crush <= CRUSH[1] + 1e-9, CRUSH[2]
    stretch = floor / inside - 1
    return stretch, STRETCH[0] - 1e-9 <= stretch <= STRETCH[1] + 1e-9, STRETCH[2]


def _cord_for(diameter):
    # A printed groove is good to about 0.15mm. The face table lets a 2.62 cord's squeeze
    # vary by 0.15mm either way and a 1.78's by only 0.13, so the thicker cord is the
    # default wherever it fits.
    return 2.62 if diameter < 60 else 3.53


def pick(seal, diameter, cord=None):
    """The AS568 ring that fits `diameter` best for this seal, or a ValueError saying the
    diameters that do take one. With no `cord`, the preferred one first, then the others
    from thick to thin, because the dash sizes of one cord leave gaps another fills."""
    given = cord
    cords = [cord] if cord else [_cord_for(diameter)] + [c for c in (3.53, 2.62, 1.78) if c != _cord_for(diameter)]
    for each in cords:
        fits = []
        for dash, (inside, c) in AS568.items():
            if abs(c - each) > 0.05:
                continue
            amount, ok, aim = _fit(seal, diameter, inside, c)
            if ok:
                fits.append((abs(amount - aim), dash))
        if fits:
            return f"AS568-{min(fits)[1]}"
    cord = cords[0]
    # Nothing in range: say which diameters near this one would take a ring.
    near = sorted(
        (abs(d - diameter), d, dash)
        for dash, (inside, c) in AS568.items()
        if abs(c - cord) <= 0.05
        for d in [_ideal(seal, inside, c)]
    )[:2]
    said = " or ".join(f"{d:.1f}mm (AS568-{dash})" for _, d, dash in sorted(near, key=lambda n: n[1]))
    raise ValueError(
        f"no AS568 O-ring{f' with a {cord:g}mm cord' if given else ''} fits a {seal} seal at {diameter:g}mm. "
        f"Make it {said}, or pass size= for a metric ring you have."
    )


def _saved(seal, diameter):
    """The O-ring the person saved in Settings that fits best, so the part uses what is in
    their drawer before anything they would have to buy. None when none fits."""
    from .workshop import saved_hardware

    try:
        saved = saved_hardware()
    except Exception:  # an unreadable config, or one a sandbox keeps out of reach
        return None
    fits = []
    for item in saved:
        if item["kind"] != "oring":
            continue
        _, inside, cord = parse(item["size"])
        amount, ok, aim = _fit(seal, diameter, inside, cord)
        if ok:
            # A thick cord first, since a printed groove's error is a smaller share of it.
            fits.append((cord < THIN_CORD, abs(amount - aim), item["size"]))
    return min(fits)[2] if fits else None


def _ideal(seal, inside, cord):
    """The `diameter` at which this ring fits as aimed."""
    depth, _ = gland(cord, seal)
    if seal == "bore":
        return (inside + 2 * cord) / (1 + CRUSH[2]) - 2 * depth
    floor = inside * (1 + STRETCH[2])
    return floor if seal == "face" else floor + 2 * depth


def oring_groove(at, diameter, seal="face", size=None):
    """Cut a groove for an O-ring at `at`, and record the ring that goes in it.

    `at` is the groove's centre and its axis, like fasten(): for a face seal, a point on
    the face with +z going into the part (`Pos(0, 0, top) * Rot(180, 0, 0)` for a top
    face); for a radial seal, a point on the axis at the middle of the groove. `diameter`
    is the one the part already has:

    - "face": the groove's inside wall. The ring is stretched onto it.
    - "piston": the bore the plug goes into. The groove is cut around the plug.
    - "bore": the plug that goes in. The groove is cut into the bore's wall.

    `size` is the ring: an AS568 dash number, "AS568-030", or a metric ring as sold,
    "20x2" for 20mm inside and a 2mm cord. Leave it out and a ring saved in Settings that
    fits is used, else the AS568 ring that fits, a 2.62mm cord under 60mm and 3.53mm above. Groove depth and width come from
    the static gland tables. Returns the placed cutter to subtract; the ring is drawn in
    the viewer and counted in the part's hardware list.
    """
    from build123d import Location

    if not isinstance(at, Location):
        at = Pos(*at)
    if seal not in SEALS:
        raise ValueError(f"oring_groove() has no seal {seal!r}. Pick \"face\", \"piston\" or \"bore\".")
    if diameter <= 0:
        raise ValueError(f"diameter must be positive, got {diameter:g}")
    if size is None:
        size = _saved(seal, diameter) or pick(seal, diameter)
    _, inside, cord = parse(size)
    amount, ok, _ = _fit(seal, diameter, inside, cord)
    if not ok:
        what = "squeezed into the groove" if seal == "bore" else "stretched onto its floor"
        if amount < 0:
            what = "loose in the groove" if seal == "bore" else "loose on its floor"
        try:
            better = f" {pick(seal, diameter, cord)} fits."
        except ValueError:
            better = ""
        raise ValueError(
            f"The {oring_name(size)} would be {what} by {abs(amount) * 100:.1f}% in a {seal} seal at "
            f"{diameter:g}mm, outside 0 to {(CRUSH if seal == 'bore' else STRETCH)[1] * 100:g}%.{better}"
        )
    depth, width = gland(cord, seal)
    floor, _ = _seat(seal, diameter, cord)
    up = _local_up(at)
    spec = dict(kind="oring", size=normal(size))
    spec.update(seal=seal, diameter=float(diameter), inside=inside, cord=cord, depth=depth, width=width, floor=round(floor, 3))
    placed = HARDWARE.get()
    if placed is not None:
        placed.append((spec, at))
    return at * _cutter(spec, 1.0 if up[2] >= 0 else -1.0)


def _cutter(spec, roof):
    """The groove, revolved about the frame's z. `roof` is +1 or -1, the way up is."""
    seal, floor, depth, width, cord = (spec[k] for k in ("seal", "floor", "depth", "width", "cord"))
    r = floor / 2
    if seal == "face":
        outline = [(r, -LEAD), (r + width, -LEAD), (r + width, depth), (r, depth)]
    else:
        # From the floor out past the surface the ring seals against, with the upper wall
        # sloped at 45 degrees from the floor's edge so it never overhangs.
        # Just past the surface the ring seals against: any further and the 45 degree roof
        # notches a shoulder or flange beside the groove.
        reach = depth + 0.5
        out = r + reach if seal == "piston" else max(r - reach, 0.1)
        h = width / 2
        rise = abs(out - r)
        outline = [(r, -h * roof), (out, -h * roof), (out, (h + rise) * roof), (r, h * roof)]
    return revolve(Plane.XZ * Polygon(*outline, align=None), Axis.Z)


def oring_solid(spec):
    """The ring at rest in its groove, in the groove's frame."""
    seal, floor, depth, cord = (spec[k] for k in ("seal", "floor", "depth", "cord"))
    if seal == "face":
        # On the floor and stretched onto the inside wall, standing proud until closed.
        return Pos(0, 0, depth - cord / 2) * Torus(floor / 2 + cord / 2, cord / 2)
    if seal == "piston":
        return Torus(floor / 2 + cord / 2, cord / 2)
    return Torus(floor / 2 - cord / 2, cord / 2)


def findings(placed):
    """Each groove printed so that its seal leaks: layers across it, a floor bridged on
    air, or a cord so thin the print's own error eats the squeeze."""
    from .checks import WARN, Finding
    from .holes import _once

    found = []
    for spec, at in placed:
        if spec["kind"] != "oring":
            continue
        up = _local_up(at)
        where = tuple(round(v, 2) for v in (at * Pos(0, 0, 0)).position)
        name = oring_name(spec["size"])
        if abs(up[2]) < 0.99:
            found.append(Finding(
                "oring", WARN,
                f"The groove for the {name} does not face straight up or down as printed, so layer lines cross the seal and water follows them out. Turn the part so the groove's axis is vertical.",
                where=where,
            ))
        elif spec["seal"] == "face" and up[2] > 0:
            found.append(Finding(
                "oring", WARN,
                f"The face groove for the {name} opens downward as printed, so its floor is bridged on air and comes out rough where the ring seals. Print the part with this face up.",
                where=where,
            ))
        if spec["cord"] < THIN_CORD:
            found.append(Finding(
                "oring", WARN,
                f"The {name} has a {spec['cord']:g}mm cord, squeezed {spec['cord'] - spec['depth']:.2f}mm: a printed groove is only good to about 0.15mm, {0.15 / (spec['cord'] - spec['depth']) * 100:.0f}% of that, which can take it from sealing to weeping. Use a 2.62mm cord if the wall has room.",
                where=where,
            ))
    return _once(found, "grooves")
