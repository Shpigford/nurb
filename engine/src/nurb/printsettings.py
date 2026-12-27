"""Slicer settings a part carries into its 3MF: vase mode, tree supports, and regions with more walls or infill.

Only what a slicer actually reads back from a 3MF is worth writing, so each of these was
checked by slicing a written file with the slicer itself (Bambu Studio 2.9, PrusaSlicer 2.9):

- A region is a modifier part in `Metadata/model_settings.config`, with `wall_loops` and
  `sparse_infill_density` on it. Bambu Studio honors it in a bare 3MF and keeps it when it
  rewrites the file as a project; OrcaSlicer reads the same file. PrusaSlicer does not: its
  modifiers are triangle ranges of one mesh, and it refuses an object of any type but
  "model", so the region prints there as part of the part, clipped to it so it adds nothing.
- Vase mode is `spiral_mode`, a whole-plate process setting: Bambu Studio ignores it on an
  object, so it rides the project settings the slicer writes for the export. PrusaSlicer
  reads its own `spiral_vase` only from a full print config, which would replace the
  person's printer, so a bare file says to turn it on instead.
- Tree supports are whole-plate process settings like vase mode, from the bed only so they
  never land on the part. PrusaSlicer calls them organic supports.
- A pause for embedded hardware is in `slicing.prusa_pauses` and `slicing.bambu_pauses`.
"""

import contextvars
import copy
import math
from dataclasses import dataclass, field

# What print_settings() recorded during the build running now. builder.build opens it.
PRINT = contextvars.ContextVar("nurb_print", default=None)

# What vase mode turns off with it. Bambu Studio refuses to slice a spiral with more than
# one wall, a top, infill, supports or a smooth timelapse, so the file carries all of it.
VASE = {
    "spiral_mode": "1",
    "wall_loops": "1",
    "top_shell_layers": "0",
    "sparse_infill_density": "0%",
    "enable_support": "0",
    "timelapse_type": "0",
}


# What supports=True turns on: tree supports, standing on the bed only, so they never land
# on the part, and placed where the slicer finds overhangs.
SUPPORTS = {
    "enable_support": "1",
    "support_type": "tree(auto)",
    "support_on_build_plate_only": "1",
}


@dataclass
class Print:
    """What a part asks of the slicer: vase mode, supports, pauses above the bed and regions in its frame."""

    vase: bool = False
    supports: bool = False
    regions: list = field(default_factory=list)
    pauses: set[float] = field(default_factory=set)
    # Where the returned body stood when the build ended, since a region is placed in
    # that frame and a body can already carry a move of its own.
    frame: object = None


def pause_at(height):
    """Pause before printing over a hand-cut pocket. Give its roof height in mm above the print bed.

    Call inside the part, e.g. `pause_at(7.45)`. This adds a 3MF pause without cutting
    geometry or recording hardware. Check the pause in the slicer's layer preview.
    """
    if isinstance(height, bool) or not isinstance(height, (int, float)) or not math.isfinite(height) or round(height, 2) <= 0:
        raise ValueError("pause_at needs a positive height in mm above the bed")
    held = PRINT.get()
    if held is not None:
        held.pauses.add(round(float(height), 2))


def print_settings(region=None, walls=None, infill=None, vase=False, supports=False):
    """Ask the slicer for more walls or infill in part of a part, to print it as a vase, or on supports.

    Call it anywhere in a part, like fasten(). The settings go into the 3MF the part
    exports, and the part's slice estimate counts them.

    - `walls` (a count) and `infill` (a percent) inside `region`, a solid placed in the
      frame of the part being returned: `print_settings(Pos(0, 0, 5) * Box(20, 20, 10),
      walls=6, infill=40)` for a stronger mounting boss. With no region they cover the
      whole part. Bambu Studio and OrcaSlicer read them; PrusaSlicer does not.
    - `vase=True` prints the part as one spiraling wall with no top and no infill, for a
      vase, a pen cup, a lamp shade. Bambu Studio and OrcaSlicer read it from an export
      with print settings; elsewhere the export says to turn it on.
    - `supports=True` prints it on tree supports from the bed, for the underside of a
      sculpted shape: a chin, a mushroom cap, a curled tentacle. Only for a surface whose
      scar nobody minds; never for one that has to fit something.
    """
    held = PRINT.get()
    if (supports or (held and held.supports)) and (vase or (held and held.vase)):
        raise ValueError("vase mode prints one wall with no supports, so it takes no supports=True")
    if vase:
        if region is not None or walls is not None or infill is not None:
            raise ValueError("vase mode prints one wall and no infill, so it takes no region, walls or infill")
    elif walls is None and infill is None:
        if not supports:
            raise ValueError("print_settings() needs walls=, infill=, vase=True or supports=True")
    else:
        if walls is not None and (int(walls) != walls or not 1 <= walls <= 20):
            raise ValueError(f"walls is a count from 1 to 20, got {walls!r}")
        if infill is not None and not 0 <= infill <= 100:
            raise ValueError(f"infill is a percent from 0 to 100, got {infill!r}")
        if region is not None and not hasattr(region, "bounding_box"):
            raise ValueError("region is a solid, like Pos(0, 0, 5) * Box(20, 20, 10), placed where the settings apply")
    if held is None:
        return
    if supports:
        held.supports = True
    if walls is None and infill is None and not vase:
        return
    if vase:
        held.vase = True
        return
    settings = {}
    if walls is not None:
        settings["wall_loops"] = str(int(walls))
    if infill is not None:
        settings["sparse_infill_density"] = f"{infill:g}%"
    held.regions.append((settings, region))


def carried(shape):
    """The Print a shape carries, or None."""
    return getattr(shape, "_nurb_print", None)


def regions(shape):
    """(settings, solid) for each region on `shape`, where the shape is now, clipped to it.

    Clipped so a slicer that reads the region as more of the part, as PrusaSlicer does,
    adds nothing past the part's own surface."""
    from .inplace import pieces_of

    if (whole := pieces_of(shape)) is not None:
        return [region for _, piece in whole.pieces for region in regions(piece)]
    held = carried(shape)
    if held is None:
        return []
    out = []
    for settings, region in held.regions:
        # A copy is its own object, since the modifier is marked on it.
        region = copy.copy(shape) if region is None else _clipped(shape, held, region)
        if region is not None and getattr(region, "volume", 1) > 0:
            out.append((settings, region))
    return out


def _clipped(shape, held, region):
    moved = shape.location if held.frame is None else shape.location * held.frame.inverse()
    return (moved * region) & shape


def asked(shape):
    """(settings, whether it is the whole part, volume, corners) for each region `shape` names,
    as the slicer gets it. The corners are measured from the part's own, low ones first."""
    from .inplace import pieces_of

    if (whole := pieces_of(shape)) is not None:
        return [row for _, piece in whole.pieces for row in asked(piece)]
    held = carried(shape)
    out = []
    for settings, region in held.regions if held else []:
        inside = shape if region is None else _clipped(shape, held, region)
        volume = getattr(inside, "volume", 0)
        corners = None
        if volume:
            box, part = inside.bounding_box(), shape.bounding_box()
            corners = [tuple(box.min - part.min), tuple(box.max - part.max)]
        out.append((settings, volume > shape.volume * 0.999, volume, corners))
    return out


def said(settings):
    """A region's settings in words, like "6 walls, 40% infill"."""
    words = []
    if "wall_loops" in settings:
        n = settings["wall_loops"]
        words.append(f"{n} {'wall' if n == '1' else 'walls'}")
    if "sparse_infill_density" in settings:
        words.append(f"{settings['sparse_infill_density']} infill")
    return ", ".join(words)


def lines(shape):
    """What the part asks of the slicer, one line each, for the part's slice panel."""
    held = carried(shape)
    if held is None:
        return []
    out = ["Vase mode: one spiraling wall, no top, no infill"] if held.vase else []
    for height in sorted(held.pauses):
        out.append(f"Pause at {height:g} mm to insert hardware. Check the pause in your slicer.")
    if held.supports:
        out.append("Tree supports from the bed, under the overhangs")
    for settings, region in held.regions:
        out.append(f"{said(settings).capitalize()} {'in the whole part' if region is None else 'in one region'}")
    return out


def vase_findings(shape, samples=5):
    """A vase part with more than one outline in a layer: a spiral prints one wall around
    one outline, so a hole or a second island gets dropped or filled by the slicer."""
    from build123d import Plane

    from .checks import WARN, Finding
    from .meshpart import Mesh

    if isinstance(shape, Mesh):
        return []
    box = shape.bounding_box()
    for i in range(1, samples + 1):
        z = box.min.Z + box.size.Z * i / (samples + 1)
        try:
            faces = (shape & Plane.XY.offset(z)).faces()
        except Exception:  # a kernel refusal on one section must not hide the rest of the checks
            continue
        holes = sum(len(f.inner_wires()) for f in faces)
        if len(faces) > 1 or holes:
            what = f"{len(faces)} separate outlines" if len(faces) > 1 else "a hole through it"
            return [Finding(
                "vase", WARN,
                f"Vase mode prints one wall around one outline per layer, and at z={z:.1f} this part has {what}: the slicer drops or fills it. Make every layer one outline with no holes, or leave out vase=True.",
                where=(round(box.center().X, 2), round(box.center().Y, 2), round(z, 2)),
                plain=f"Vase mode prints one outline per layer, and at {z:.0f}mm this part has {what}.",
            )]
    return []
