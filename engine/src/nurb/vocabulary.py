"""What `from nurb import *` hands a part file: build123d's names and nurb's own. See `nurb/__init__.py`."""

from typing import Annotated, Literal  # noqa: F401  -- a choice parameter: style: Literal["a", "b"] = "a"

from . import when_used as _when_used
from .platform_support import import_build123d as _import_build123d

with _when_used.loading():
    _b3d = _import_build123d()
    import trimesh as _trimesh  # noqa: F401  -- it takes from the same packages
from build123d import *  # noqa: F401,F403  -- geometry vocabulary

from .drawings import Artwork, add_artwork, artwork  # noqa: E402
from .bearings import bearing, pin  # noqa: E402
from .held import rests  # noqa: E402
from .seats import hold_board, slide_in, snap_cover, snap_frame, snap_opening  # noqa: E402
from .assembly import assembly, cut_from, drive, hinge, obstacle, show_with, use  # noqa: E402
from .channels import cable_channel, channel_print  # noqa: E402
from .boards import board_size, mount_board, port_cutout  # noqa: E402
from .checks import concave_edges, is_convex  # noqa: E402
from .color import FilamentColor, add_color  # noqa: E402
from .compartments import Layout, compartment_bins, compartments  # noqa: E402
from .crown import crown  # noqa: E402
from .feet import rubber_feet  # noqa: E402
from .gears import center_distance, gear, mesh_angle, pitch_radius, planetary, rack, ring_gear  # noqa: E402
from .grille import grille  # noqa: E402
from .grip import grip_pattern, knurl  # noqa: E402
from .gridfinity import gridfinity_baseplate, gridfinity_bin  # noqa: E402
from .holes import counterbore, fasten, hole  # noqa: E402
from .hand import hand_hole, hand_round  # noqa: E402
from .hinges import add_hinge, living_hinge  # noqa: E402
from .chains import bend_chain, drag_chain  # noqa: E402
from .snaps import snap_arm, snap_ring  # noqa: E402
from .springs import centering_spring, leaf_spring, serpentine_spring, spiral_spring  # noqa: E402
from .inplace import print_in_place  # noqa: E402
from .joints import dovetail, puzzle, sliding_lid  # noqa: E402
from .making import glued, made  # noqa: E402
from .cutter_read import score  # noqa: E402
from .fingers import interlock  # noqa: E402
from .hides import leather, leather_back, leather_bend, leather_edge, leather_fold, leather_gusset, leather_length, leather_loop, leather_mold, leather_pocket, leather_rivet, leather_snap, leather_stitch  # noqa: E402
from .lamps import lamp_bulb, lamp_puck, lamp_shade, lamp_socket  # noqa: E402
from .magnets import magnet, nfc_tag, weight  # noqa: E402
from .orings import oring_groove  # noqa: E402
from .pegboards import multiconnect_slots, skadis_pegs  # noqa: E402
from .measurements import fit_steps, measured  # noqa: E402
from .mounts import french_cleat, keyhole, strip_pad, strip_recess, wall_screw_hole  # noqa: E402
from .bending import check_bending  # noqa: E402
from .printsettings import pause_at, print_settings  # noqa: E402
from .qr import add_qr  # noqa: E402
from .mesh import import_stl  # noqa: E402  -- must win, see below
from .meshpart import Mesh, load_mesh  # noqa: E402
from .stepfile import import_step  # noqa: E402  -- must win too
from .objects import scanned  # noqa: E402
from .orient import stand  # noqa: E402
from .pieces import split_for_bed  # noqa: E402
from .polish import chamfer, polish  # noqa: E402  -- must win, see below
from .registry import Group, Main, part, reject  # noqa: E402  -- must win over any build123d name
from . import sdf  # noqa: E402
from .text import Font, add_text, letters  # noqa: E402
from .threads import thread, thread_depth, thread_pitch  # noqa: E402
from .tclips import skadis_clip, skadis_clip_seats, skadis_hung  # noqa: E402
from .ties import cable_clip, zip_tie_anchor, zip_tie_slot  # noqa: E402

# `add_text` is here because text on a part is the most common thing people print with
# words on it, and build123d's Text quietly draws in Arial when the font it was asked
# for is missing, which builds different geometry on a different machine. This one
# draws from a font file it knows, shipped or installed, says so when an installed font
# is missing, fits the text to the face, and keeps raised
# and flush letters as their own body so they show and export in a second color.
# `add_artwork` and `artwork` are here because "put my logo on this" and "make a
# cookie cutter from this drawing" start from a picture the person already has. They
# read the SVG or traced PNG kept with the project by name, so a part never opens a
# file path, and `add_artwork` places it the way `add_text` places words, so the
# thinnest lines are judged by the same check. `Artwork` annotates a parameter that
# names one, `logo: Artwork = "logo"`, so another drawing is one edit.
# `add_qr` is here because a QR code is one of the most customized things people print, and
# a code a phone cannot read is worse than none. It encodes in the package, places the
# code the way `add_text` places words, so it prints in its own color, and refuses squares
# smaller than the printer lays down, saying whether to grow the code or shorten the text.
# `add_color` is here because a multi-color print puts a filament on a body, and a part
# that paints a region by hand ends up with one fused solid the slicer cannot split.
# It keeps each region as its own body, so it shows in its color and exports on its own
# filament, the same way text does.
# `Literal` is here because a parameter with named options (a font, a style) is
# declared as `style: Literal["raised", "flush"] = "raised"`, and anything else is
# refused. The keyword default is still the one declaration.
# `Annotated`, `Group` and `Main` are here because a part with fifteen parameters needs
# some order. `width: Annotated[float, Group("Size")] = 40.0` says what one belongs to
# on the same keyword default. `Main` is for parts from before 1.46, which still use it.
# `scanned` is here because a holder, a mount or a cover is made for a real thing, and
# a scan of it is the one source of its shape that is not a guess. It reads the object
# by name from the project, already in mm and on the bed, and offers the outline, the
# envelope and the fitted spot a part around it needs. It is never a solid to edit.
# `split_for_bed` is here because a mount for a long tool is longer than most beds, and
# the cut belongs after the build, against whichever printer the project has: the part
# file marks itself, the runtime cuts it with pin holes for filament across each cut.
# The gears are here because an involute tooth is the one shape an agent cannot
# eyeball: trapezoid teeth render like gears and grind the first time they turn. The
# maths is fixed and short, and `planetary` refuses the tooth counts that cannot
# assemble before anything is printed. `drive` is here because a gear train moves many
# solids at once by rules the assembly already writes, so the parameter is the joint,
# and the sweep re-poses the whole mechanism along it to find the angle where teeth clash.
# `print_in_place` is here because a gear cartridge or a captive hinge is several bodies
# on purpose, and without a declaration the `solids` rule cannot tell that from a part
# that came apart. The declaration names the gap, and the gap is what gets checked.
# `add_hinge` is here because a printed hinge drawn by hand fails in known ways: a
# round pin whose underside droops into its bore and fuses, a knuckle hung off a wall
# on air, or a body parked inside the other half's swing. It takes the person's two
# bodies and an axis, so one function covers a lid, a door, a stand and a case.
# `hand_hole` and `hand_round` are here because a person can add a hole or round an edge on
# the part itself, and that has to be a line of its source: it survives a new size, and an
# agent rewriting the part can see it and keep it.
# `dovetail`, `puzzle` and `sliding_lid` are here because two printed pieces that lock
# by shape need a socket a clearance larger than its tongue, and drawn by hand that
# clearance is zero, which never goes together, or a guess, which rattles. They come
# as pairs with the fits table's number in the socket, and the lid's track slopes 45
# degrees so neither the lid nor the box prints on air.
# `drag_chain` is here because a chain's joints have to turn, stop and print at once:
# a pivot that prints joined, ends that stop it sagging past straight and curling past
# its radius, and links laid out in rows that snap together. `bend_chain` lays the
# printed bodies out running, so an assembly's slider rolls the U-turn and the sweep
# judges every joint through it.
# `living_hinge` is here because its strip only lasts in PP or TPU, and the part it
# returns is tagged so the checks can say so in any other material.
# `thread` is here because a printed thread copied from the ISO table fails on the
# printer: its 60 degree flanks sag, its crests smear, and a ridge trimmed to length
# feathers into a sliver on the first turn, all of which build clean. It draws the
# printable form, and the outside and the inside from one call, so the pair always
# matches. `thread_pitch` and `thread_depth` are here so a part can size what sits around a
# thread, a jar's bore inside its neck, from the same numbers.
# `snap_arm` and `snap_ring` are here because a snap sized by eye strains its root past
# what the plastic stretches and breaks on the first click. The depth comes from the
# strain rule, and each snap rides on the part so the checks judge it in the project's material.
# `cable_channel` and `channel_print` are here because a channel's lid drawn by hand
# snaps with a skirt that flexes across its layers and lets go. These cut the catches as
# fingers that bend in the layers, seat the lid with the fits table's gap, and make every
# piece of a run share one cross-section so any piece butts against any other.
# `skadis_pegs` and `multiconnect_slots` are here because a pegboard's holes sit at a
# pitch nobody can see from the part, and hooks drawn by eye land between them. They lay
# the board's real lattice over the face a person picked, join or cut a connector at the
# holes that fit, and record every hole the face offers so the viewer can show the rest.
# `skadis_clip_seats`, `skadis_clip` and `skadis_hung` are the same for the T-clips many
# people have on their SKÅDIS board: a seat and its clip only meet when both come from one
# set of numbers, and the clip's length is what makes it hold.
# The springs are here for the same reason, only worse: a spring bends on every press, so
# one drawn by eye cracks within days. Each is laid out from its travel, lies flat so it
# flexes in the layer plane, and rides on the part with the strain it takes at full travel.
# `polish` is here because the doctrine prescribes the algorithm and every project
# would otherwise write it: chamfer is all or nothing, so one edge that cannot land
# takes the pass down and the set gets narrowed by hand until it builds.
# `from nurb import *` hands a part file the whole build123d vocabulary, @part, the
# convexity test, and `measured`. The convexity test is here because a polish pass cannot
# be written without it: chamfering an inside corner is the one polish mistake that looks
# fine in code. `measured` is here because the alternative to asking for a dimension is
# inventing one, and an invented one builds, checks clean and prints. `fit_steps` is
# here because a stepped fit test only works when the app knows exactly which
# clearances were printed: the values come from the engine and ride on the build, so
# the "Which one fit?" buttons always match the labels on the plate.
# `stand` is here because a diagonal print variant cannot be written without it: the
# rotation is trivial, but the bed facet it cuts is a doctrine rule (2mm of flat, or the
# first layer is one extrusion line wide and peels), and a part file left to tilt by
# hand ships the knife edge.
# `crown` is here because rounding a variable-height rim by hand is an eight-step sweep
# construction (issue #55), and every direct fillet of such a rim dies in OCCT's corner
# capping. It is the doctrine's one sanctioned round-edge treatment.
# `counterbore` is here because the naive alternative is two cylinders that build,
# check as an ordinary bridge, and print a screw seat on sagging air: the stepped
# bridging stack is fixed print-farm practice, not a judgement, so it is generated.
# `grille` is here because a vent is the most common thing cut into a lid or an
# enclosure, and one laid out by hand drifts: change the panel and the outer cells
# hang off as ragged half-holes or miss the face, where the cut does nothing and says
# nothing. It keeps whole cells only, defaults its web to the project's min_wall and
# nozzle, and costs the part one cut however many cells there are.
# `knurl` and `grip_pattern` are here because a grip texture is thousands of facets,
# and drawn as a solid it costs seconds to fuse and the check pass over an hour to read.
# They hand back a Mesh, refuse a pitch the nozzle cannot print, and are skipped in a
# draft build the way the polish pass is.
# `hole` is here because a screw hole is a table lookup an agent gets wrong by copying:
# a nut pocket drawn on the across-corners column is narrower than the nut across its
# flats and the nut never goes in. The ISO numbers live in code, the pockets that float
# a ceiling get the counterbore's bridge steps, and it never cuts a thread.
# `reject` is here because a part that knows a configuration cannot work (a hole
# narrower than the tool it holds) has to be able to say so, and the alternative is a
# bare ValueError that the viewer can only present as a crash. A refusal through
# `reject` keeps its message and the parameter it names, and is shown as a limit of
# the design.
# `chamfer` deliberately shadows build123d's. Same behaviour, same exception type;
# what it adds is the doctrine's rule on the way out of a failure, because the kernel's
# own advice is "try a smaller length value(s)" and following it is how a part ends up
# with a 0.4mm chamfer that lands and prints as a defect. It is the most common way a
# part stops building, so it is the one message worth owning. `fillet` is deliberately
# not wrapped: build123d's fillet error already names `max_fillet()` and a smaller
# radius really is the fix there, so the chamfer rule would be wrong half the time.
# `import_stl` shadows build123d's for a blunter reason: build123d's returns a `Face`,
# a sheet of triangles with no inside, and subtracting from one segfaults instead of
# raising. A part builds inside the engine worker, so the build dies without printing
# anything. It is also the first name a model tries when a downloaded
# file lands in a project. This one returns a real solid for the flat-faced meshes that
# survive the trip, and refuses the rest pointing at measurement.
# `import_step` shadows build123d's because that one reads a path from the process's own
# folder, so the path a file is kept under was never found and the part got drawn again.
# `load_mesh` is the other door for a downloaded file, the one with no size limit: the
# mesh stays triangles and is cut and joined with mesh booleans, because the files
# people want to change are curved and dense, and converting those to a solid costs
# a minute a save. `Mesh` is here so a solid can start a mesh expression, since
# build123d's operators raise on a mesh on their right.
# `sdf` is here because an organic shape (blobs melting together, a stone surface, a
# wandering vase) is a few lines as a distance field and a fight as a B-rep, where every
# blend is a fillet that can fail. It is a namespace, `sdf.sphere`, `sdf.noise`, so its
# lowercase shapes never shadow build123d's `Sphere` and `Box` in a part file.
__all__ = [
    *getattr(_b3d, "__all__", [n for n in dir(_b3d) if not n.startswith("_")]),
    "part",
    "reject",
    "is_convex",
    "concave_edges",
    "measured",
    "fit_steps",
    "polish",
    "crown",
    "stand",
    "counterbore",
    "grille",
    "knurl",
    "grip_pattern",
    "hole",
    "fasten",
    "magnet",
    "rubber_feet",
    "zip_tie_slot",
    "zip_tie_anchor",
    "cable_clip",
    "cable_channel",
    "channel_print",
    "mount_board",
    "port_cutout",
    "board_size",
    "keyhole",
    "wall_screw_hole",
    "french_cleat",
    "strip_recess",
    "strip_pad",
    "oring_groove",
    "bearing",
    "pin",
    "gridfinity_bin",
    "gridfinity_baseplate",
    "compartments",
    "compartment_bins",
    "weight",
    "nfc_tag",
    "lamp_socket",
    "lamp_bulb",
    "lamp_shade",
    "lamp_puck",
    "pause_at",
    "print_settings",
    "check_bending",
    "assembly",
    "use",
    "cut_from",
    "hinge",
    "drive",
    "gear",
    "ring_gear",
    "rack",
    "planetary",
    "mesh_angle",
    "pitch_radius",
    "center_distance",
    "print_in_place",
    "add_hinge",
    "hand_hole",
    "hand_round",
    "living_hinge",
    "drag_chain",
    "bend_chain",
    "thread",
    "thread_pitch",
    "thread_depth",
    "snap_arm",
    "serpentine_spring",
    "leaf_spring",
    "spiral_spring",
    "centering_spring",
    "skadis_pegs",
    "skadis_clip_seats",
    "skadis_clip",
    "skadis_hung",
    "multiconnect_slots",
    "snap_ring",
    "dovetail",
    "puzzle",
    "sliding_lid",
    "obstacle",
    "rests",
    "hold_board",
    "snap_frame",
    "slide_in",
    "snap_opening",
    "snap_cover",
    "made",
    "glued",
    "interlock",
    "leather",
    "leather_fold",
    "leather_length",
    "leather_loop",
    "leather_pocket",
    "leather_mold",
    "leather_gusset",
    "leather_edge",
    "leather_back",
    "leather_bend",
    "leather_stitch",
    "leather_rivet",
    "leather_snap",
    "score",
    "letters",
    "show_with",
    "scanned",
    "split_for_bed",
    "add_text",
    "add_artwork",
    "artwork",
    "Artwork",
    "Layout",
    "add_qr",
    "add_color",
    "FilamentColor",
    "Font",
    "Literal",
    "Annotated",
    "Group",
    "Main",
    "load_mesh",
    "Mesh",
    "sdf",
]
