"""One clamped strip. Printability findings never imply a load rating."""

import hashlib
import json
import math
import tempfile
from pathlib import Path

from .printsettings import carried

SPAN, WIDTH, THICKNESS = 100, 20, 5
WEIGHTS = (250, 500)
ORIENTATIONS = {(WIDTH, THICKNESS): "flat", (THICKNESS, WIDTH): "edge"}

# Only independently reviewed, orientation-specific studies belong here.
# Keyed by the resolved preset digest and actual printed orientation.
_REVIEWED_MPA = {}


def tip_mm(grams, modulus_mpa):
    """Integrate slope change times remaining span in N and mm (midpoint rule)."""
    force = grams * 0.00980665
    inertia = WIDTH * THICKNESS**3 / 12
    dx = SPAN / 100
    total = 0.0
    for i in range(100):
        remaining = SPAN - (i + 0.5) * dx
        curvature = force * remaining / (modulus_mpa * inertia)
        total += curvature * dx * remaining
    return total


def interval(grams, modulus_mpa):
    center = tip_mm(grams, modulus_mpa)
    return center * 0.8, center * 1.2


def check_bending(shape, *, grams=None, support=None, load=None, safety_critical=None):
    """Record a bending question on a finished rectangular strip. Returns the same shape.

    Confirm the weight in grams, support="clamped_20mm", load="static_tip" and
    safety_critical=False with the person. Leave unknowns unset. Never rates a load.
    """
    shape._nurb_bending = (grams, support, load, safety_critical)
    return shape


def report(shape, ctx, request, *, card_error=False):
    grams, support, load, critical = request
    if critical is None:
        return dict(message="What will the strip hold? Could a failure hurt someone?", question="use")
    if critical is not False:
        return dict(message="This check cannot assess safety-critical uses. Get a qualified engineering review.")
    if support is None:
        return dict(message="How is the strip held in place?", question="support")
    if support != "clamped_20mm":
        return dict(message="The test uses a rigid clamp over the first 20 mm. This mount needs a separate test.")
    if load is None:
        return dict(message="Where does the weight sit? Does it move?", question="load")
    if load != "static_tip":
        return dict(message="The test uses a steady weight at the tip. Test your actual load separately.")
    if type(grams) not in (int, float) or grams <= 0:
        return dict(message="How many grams hang from the free end?", question="weight")
    if grams not in WEIGHTS:
        weights = f"The study only covers weights of {WEIGHTS[0]} g and {WEIGHTS[1]} g."
        if not _REVIEWED_MPA:
            weights += " Neither has been validated yet."
        return dict(message=weights)
    if card_error:
        return dict(message="Check the part’s print settings before estimating flex.")

    # STL and 3MF print the actual solid. A card can rotate the preview independently.
    if ctx.up != (0, 0, 1):
        return dict(message="The preview and print directions differ. Check the orientation in the slicer.")
    length, across, height = shape.bounding_box().size
    orientation = next((name for (w, h), name in ORIENTATIONS.items()
                        if math.isclose(across, w) and math.isclose(height, h)), None)
    if (not orientation or not math.isclose(length, SPAN + 20)
            or getattr(shape, "_nurb_pieces", None) or getattr(shape, "_nurb_scene", None)
            or not hasattr(shape, "solids") or len(shape.solids()) != 1 or len(shape.faces()) != 6
            or not math.isclose(shape.volume, length * across * height)):
        return dict(message="Only a solid 120 × 20 × 5 mm rectangular strip is supported. Test this shape separately.")
    if ctx.material != "pla":
        return dict(message="This test only covers PLA. Check the material in your print settings.")
    settings = carried(shape)
    if (not settings or settings.vase or settings.pauses or settings.supports
            or settings.regions != [({"wall_loops": "3", "sparse_infill_density": "100%"}, None)]):
        return dict(message="This test requires three walls and 100% infill throughout. Check your slicer settings.")

    setup = dict(grams=grams, support=support, load=load, span_mm=SPAN, width_mm=WIDTH,
                 thickness_mm=THICKNESS, orientation=orientation, material=ctx.material, walls=3, infill=100)
    return dict(setup=setup, message="We haven’t validated this setup on printed parts yet.")


def preset_digest(kit):
    from . import slicing

    machine, process, filament, _ = kit
    presets = [slicing._flatten(p) for p in (machine, process, filament)]
    return hashlib.sha256(json.dumps(presets, sort_keys=True).encode()).hexdigest()


def reviewed(report, printer_toml):
    """Resolve current slicer settings at read time. Names can survive a preset edit."""
    setup = report.get("setup")
    if not _REVIEWED_MPA or not setup or not printer_toml:
        return report
    from . import checks, slicing

    try:
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / checks.PRINTER_FILE).write_text(printer_toml, encoding="utf-8")
            if checks.nozzle(root) != "0.4" or checks.printer(root).material != setup["material"]:
                return report
            kit, _ = slicing.kit(root, material=setup["material"])
            if not kit or str(slicing.layer_height(kit[1])) != "0.2":
                return report
            modulus = _REVIEWED_MPA.get((preset_digest(kit), setup["orientation"]))
    except (OSError, ValueError, slicing.Unavailable):
        return report
    if not modulus:
        return report
    low, high = interval(setup["grams"], modulus)
    if not 0 < low < high <= 5:
        return report
    return dict(setup=setup, deflection_mm=[low, high], message=(
        f"Estimated tip movement after 10 seconds is {low:.2f} to {high:.2f} mm. "
        "The strip is most likely to crack at the clamp. Shorten the free span to reduce flex. "
        "This does not establish a safe load."
    ))
