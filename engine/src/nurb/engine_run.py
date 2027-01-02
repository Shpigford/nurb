"""One build, from rows to a stored result.

The engine only knows files, so a v2 build is: materialize the project, run the same
sequence `nurb dev` runs, and write what came back into build_runs.
"""

import atexit
import collections
import contextlib
import copy
import datetime
import faulthandler
import functools
import gc
import hashlib
import importlib
import json
import math
import multiprocessing
import os
import pathlib
import re
import secrets
import shutil
import signal
import sqlite3
import subprocess
import sys
import tempfile
import threading
import time
import traceback
from dataclasses import replace

from . import _native, answers, builder, checks, crew, db, edit, failures, fit_rooms, fit_tests, hand, inplace, making, materialize, ordered, pieces, progress, registry, reports, requirements, sandbox, systems, unsaid, wood, with_engine
from .platform_support import PRIVATE, HeldOpen, patiently, temporary_folder

BUILD_TIMEOUT_SECONDS = 240
# Where the build worker leaves its stack when the kernel crashes it, inside its work folder.
FAULTS = "worker-faults"


def _empty_result(error, *, timed_out=False):
    return {
        "glb_bytes": None,
        "render": None,
        "params": [],
        "findings": [],
        "stats": {},
        "inspect": [],
        "error": error,
        "timed_out": timed_out,
    }


_BINARY_IMPORT_MARKERS = (
    "dlopen",
    "mach-o",
    "incompatible architecture",
    "cannot open shared object",
    "undefined symbol",
    "symbol not found",
    "cpython-",
    ".so",
    ".pyd",
)


def _import_hint(exc):
    """Actionable hint when a part imports a package nurb does not ship or a binary built for another Python, or uses a word it never imported."""
    version = f"{sys.version_info.major}.{sys.version_info.minor}"
    available = (
        "nurb (build123d), numpy, PIL (Pillow), trimesh, the Python standard library, "
        "and this project's own shared modules"
    )
    isolation = "sandboxed" if sandbox.walled() else "separate"
    if isinstance(exc, ModuleNotFoundError):
        return (
            f"nurb builds parts in its own {isolation} Python {version} with no package installer; "
            f"only {available} are available. Rewrite this part without external third-party packages."
        )
    if isinstance(exc, ImportError):
        detail = str(exc).lower()
        if any(marker in detail for marker in _BINARY_IMPORT_MARKERS):
            return (
                f"nurb builds parts in its own {isolation} Python {version} and cannot load compiled "
                f"extensions built for another Python version; only {available} are available. "
                "Rewrite this part without external third-party packages."
            )
    if isinstance(exc, NameError) and exc.name:
        from . import electronics

        if exc.name in electronics.__all__:
            return f"{exc.name} comes with the words for electronics. Put this under the other import: from nurb.electronics import *"
    return None


def _user_traceback(exc, path):
    """Trim nurb's own frames so the trace starts in the user's part file."""
    tb = exc.__traceback__
    target = str(pathlib.Path(path).resolve())
    walk = tb
    while walk:
        if walk.tb_frame.f_code.co_filename == target:
            tb = walk
            break
        walk = walk.tb_next
    return "".join(traceback.format_exception(type(exc), exc, tb))


def _root_for(scratch_root, database_path, project_id, revision_id=None):
    """The folder the engine builds from, written out fresh when rows are the truth."""
    if database_path is None:
        return pathlib.Path(scratch_root)
    connection = db.connect(database_path)
    try:
        return pathlib.Path(materialize.materialize(connection, project_id, revision_id=revision_id))
    finally:
        connection.close()


ELSEWHERE = "this design was moved or deleted while its build waited"


def _name_now(database_path, project_id, revision_id):
    """What the design of this revision is called now, or None when it isn't in the project any more."""
    connection = db.connect(database_path)
    try:
        row = connection.execute(
            "SELECT p.name FROM part_revisions r JOIN parts p ON p.id = r.part_id WHERE r.id = ? AND p.project_id = ?", (revision_id, project_id)
        ).fetchone()
        return row and row["name"]
    finally:
        connection.close()


def _build_in_process(
    scratch_root,
    part_name,
    overrides=None,
    profile=None,
    tolerance=0.1,
    database_path=None,
    project_id=None,
    measure=False,
    comparison=False,
    check_mates=False,
    early=False,
):
    """Build one part out of a materialized folder. Never raises for a bad part.

    Exactly one of `glb_bytes` and `error` comes back set, so a caller never has to
    guess whether there is geometry to show.
    """
    from . import orient, probe
    from .polish import stats as polish_stats

    if not str(part_name).isidentifier() or str(part_name).startswith("_"):
        raise ValueError(f"not a part name: {part_name!r}")
    from .assembly import Interrupted

    root = _root_for(scratch_root, database_path, project_id)
    path = root / "parts" / f"{part_name}.py"
    result = _empty_result(None)

    try:
        from . import measurements

        used = set()
        token = measurements.READ.set(used)
        try:
            shape, params, ms = built = builder.build(path, overrides=overrides)
        finally:
            measurements.READ.reset(token)
        if measurements.OUTSIDE not in used and not check_mates:
            _keep(root, path, overrides, built, None if comparison or overrides else set(used))
        result["outside"] = measurements.OUTSIDE in used
        used.discard(measurements.OUTSIDE)
        result["params"] = params
        scene = getattr(shape, "_nurb_scene", None)
        if check_mates and scene:
            from .assembly import _hits

            for index, solid in enumerate(scene.statics):
                volume, _ = _hits(solid, scene.statics[:index] + scene.obstacles)
                if volume:
                    raise ValueError(f"Fixed pieces overlap by {volume:.3g} mm³. Check their spacing.")
    except registry.Rejected as exc:
        result["error"] = str(exc)
        result["params"] = getattr(exc, "_nurb_params", [])
        return result
    except Interrupted:
        return {**_empty_result(UNWANTED), "unwanted": True}
    except BaseException as exc:
        if isinstance(exc, AttributeError) and exc.name in ("scale", "scaled"):
            from .objects import Scan

            if isinstance(exc.obj, Scan):
                result["error"] = "The scan cannot be resized. Use the measured sizes to adjust the holder."
                result["traceback"] = (
                    f"{result['error']} Remove the scale operation and keep the original scanned() object. "
                    "Use measured() for each opening and adjust clearance separately. If the scan disagrees "
                    "with the measurements, check the contact surfaces before changing the design."
                )
                return result
        error = f"{type(exc).__name__}: {exc}"
        tb = _user_traceback(exc, path)
        try:
            reports.build_failed(exc, path)
        except Exception:
            pass  # a report must never cost a build its result
        ours = reports.system_failed(exc, path) or isinstance(exc, SystemError)  # the compiled part went wrong
        hint = failures.OURS if ours else sandbox.CLOSED if sandbox.named_closed(exc) else _import_hint(exc)
        if hint:
            # Above the exception line, not after it: the app shows a failed
            # build's last line to the person, and the hint is for the agent.
            error = f"{hint}\n{error}"
            *frames, last = tb.rstrip().split("\n")
            tb = "\n".join([*frames, hint, last]) + "\n"
        result["error"] = error
        result["traceback"] = tb
        result["params"] = getattr(exc, "_nurb_params", [])
        return result

    ctx, card_error = _context(root, path, profile, params)
    inplace.settle(shape, ctx, path)
    # Read before anything rebuilds the shape: the steps ride on the part's own result.
    fit_steps, rooms = getattr(shape, "_nurb_fit_steps", None), getattr(shape, "_nurb_rooms", None)
    bending = getattr(shape, "_nurb_bending", None)

    try:
        # Read before pieces.apply, which hands back a new Compound without the log.
        try:
            polished = polish_stats(shape)
        except Exception:  # a report that cannot be read must not fail a build that worked
            polished = None
        log = getattr(shape, "_nurb_polish", None)
        by_hand = getattr(shape, "_nurb_hand", None)
        teeth = getattr(shape, "_nurb_teeth", None)
        from . import snaps as snap_fits
        from . import springs as flat_springs

        # Placed before the cut, so a move the part made of itself survives the new compound.
        snaps = snap_fits.placed_snaps(shape)
        springs = flat_springs.placed_springs(shape)
        from . import pegboards as boards

        pegboards = boards.placed(shape)
        fits = systems.placed(shape)
        from . import channels as cable_channels

        channels = cable_channels.rows(shape)
        compartments = getattr(shape, "_nurb_compartments", None)
        mended = getattr(shape, "_nurb_mended", None)
        shape = pieces.apply(shape, ctx.bed)
        if log:
            shape._nurb_polish = log
        if teeth:
            shape._nurb_teeth = teeth
        if snaps:
            # Relative to whatever frame came back: the same part, or a cut compound at rest.
            shape._nurb_snaps = [(spec, shape.location.inverse() * at) for spec, at in snaps]
        if springs:
            shape._nurb_springs = [(spec, shape.location.inverse() * at) for spec, at in springs]
        if pegboards:
            shape._nurb_pegboards = [{**spec, "at": shape.location.inverse() * at} for spec, at in pegboards]
        if rooms:
            shape._nurb_rooms = rooms
        if fits:
            shape._nurb_fits = [{**spec, "at": shape.location.inverse() * spec["at"]} if hasattr(shape, "location") else spec for spec in fits]
        glb, triangles = builder.glb_with_mesh(shape, tolerance, up=ctx.up)
        if tolerance != checks.MESH_TOLERANCE:
            triangles = None
        stats = {
            **builder.stats(shape),
            "ms": round(ms, 1),
            "glb_hash": hashlib.blake2b(glb, digest_size=16).hexdigest(),
        }
        if mended and "meshes" not in stats:
            stats["meshes"] = [{"path": path, "mended": said, "solid": True} for path, said in mended.items()]
        payloads = getattr(shape, "_nurb_payloads", None)
        if payloads:
            stats["payloads"] = [name for _, name in payloads]
        pose = getattr(shape, "_nurb_pose", None)
        if pose is not None:
            stats["pose"] = pose
        if getattr(shape, "_nurb_grid", None):
            stats["gridfinity"] = True
        from .objects import Scan, placed

        shown = placed(shape)
        if shown:
            stats["objects"] = shown
        split = getattr(shape, "_nurb_pieces", None)
        if split:
            stats["pieces"] = len(split)
            # Only a part cut for the bed has a joint; a set of bins is pieces that never join.
            if getattr(shape, "_nurb_joint", None):
                stats["joint"] = shape._nurb_joint
        from .holes import bill

        # An assembly's pieces print on their own, so only a part's own build knows its bed.
        placed = builder.placed_hardware(shape)
        bed = None if not placed or getattr(shape, "_nurb_scene", None) is not None else shape.bounding_box().min.Z
        if bed is not None and split:
            from .magnets import embedded_in

            # A piece cut for the bed prints from its own bottom, not the whole part's.
            whole = bed
            bed = lambda spec, at: next((p.bounding_box().min.Z for p in split if embedded_in(p, spec, at)), whole)  # noqa: E731
        hardware = bill(placed, bed)
        if hardware:
            stats["hardware"] = hardware
        # Whether the page offers Assemble: the same answer the steps would come to, known with the shape.
        # Pieces are what prints apart: a chain that prints joined is one, however many links move.
        scene = getattr(shape, "_nurb_scene", None)
        stats["assembles"] = bool(hardware or stats.get("joint") or (scene and len({place for _, place in builder.printing(scene)} if builder.in_place(scene) else set(scene.places)) > 1))
        if scene:
            stats["prints"] = len(builder.printing(scene))
            if drawn := making.only_drawn(shape):
                stats["only_drawn"] = drawn
        # Only a build that calls made() says anything here. Without it, everything is printed.
        if ways := making.leaves(shape):
            cut = wood.survey(ways, scene.obstacles if scene else ())
            told = making.told(ways, cut)
            if any(one["made"] and one["made"].how == "leather" for one in ways):
                from . import hides

                stats["_leather"] = hides.told(ways, making.to_cut(ways, cut, told, "leather"))
            stats["making"] = making.summary(ways, told, making.glue(shape, ways), stats["_leather"]["buy"] if "_leather" in stats else ())
            if scene:
                stats["making"]["printed"] = stats["prints"]
            if cut:
                if sawn := making.to_cut(ways, cut, told):
                    stats["_cut"] = sawn
                if routed := making.to_cut(ways, cut, told, "cnc"):
                    stats["_cnc"] = routed
                if beamed := making.to_cut(ways, cut, told, "laser"):
                    stats["_laser"] = beamed
                if bladed := making.to_cut(ways, cut, told, "cutter"):
                    stats["_cutter"] = bladed
                    # What the design draws it in, for a material whose name has no color.
                    from .color import placed_bodies

                    drawn = {one["piece"]: placed_bodies(one["solid"]) for one in ways if one["made"] and one["made"].how == "cutter"}
                    for row in bladed:
                        if (bodies := drawn[row["pieces"][0]]) and bodies[0][0]:
                            row["drawn"] = str(bodies[0][0])
            if order := ordered.survey(ways):
                stats["_order"] = ordered.rows(ways, order, told)
            stats["assembles"] = stats["assembles"] or len(ways) > 1
        from . import known_parts

        if mine := known_parts.drawn_by_hand(shape):
            stats["_drawn_by_hand"] = mine
        if scene and scene.circuit is not None:
            from .electronics import looks, unseen

            # Only the record. What it comes to is worked out outside the build, which can't be trusted to judge itself.
            stats["_circuit"] = {**scene.circuit, "looks": looks(scene)}
            if more := unseen(shape, hardware):
                stats.setdefault("making", {"printed": stats["prints"], "rows": []})["rows"] += [{"how": "bought", "name": name, "count": count} for name, count in more.items()]
        if snaps:
            stats["snaps"] = snap_fits.rows(shape, ctx.material)
        if bending:
            from .bending import report

            stats["bending"] = report(shape, ctx, bending, card_error=card_error)
        if springs:
            stats["springs"] = flat_springs.rows(shape, ctx.material)
        if pegboards:
            stats["pegboard"] = boards.rows(shape)
        if channels:
            stats["channel"] = channels
        if compartments:
            stats["compartments"] = compartments
        from .printsettings import lines

        asked = lines(shape)
        if asked:
            stats["print_settings"] = asked
        if polished:
            stats["polish"] = polished
        if by_hand:
            settings = {s["name"]: s["param"] for s in edit.hand_steps(path.read_text(encoding="utf-8"))}
            stats["hand_edits"] = [
                {**row, "param": settings.get(row["name"]), **({} if hand.still_there(shape, row) else {"gone": True})} for row in by_hand
            ]
        if used:
            stats["_measurements_read"] = sorted(used)
        if fit_steps:
            stats["fit_steps"] = fit_steps
    except Interrupted:
        return {**_empty_result(UNWANTED), "unwanted": True}
    except Exception as exc:
        result["error"] = f"{type(exc).__name__}: {exc}"
        result["traceback"] = _user_traceback(exc, path)
        return result
    from . import features

    # Unsupported topology must never block an otherwise printable build.
    flats = []
    try:
        from .orient import finished

        catalogue = features.catalogue(finished(shape), flats=flats)
    except Exception:
        catalogue = []
    if catalogue:
        stats["_features"] = catalogue
        from .dimensions import hole_controls

        try:
            controls = hole_controls(path, params, catalogue)
        except Exception:
            controls = []
        if controls:
            stats["hole_controls"] = controls
    if flats:
        from .dimensions import face_controls

        try:
            faces = face_controls(path, params, flats)
        except Exception:
            faces = []
        if faces:
            stats["face_controls"] = faces
    if measure:
        result["values"] = requirements.measure(shape)
        result["values"]["features"] = catalogue
        result["values"]["parameters"] = {p["name"]: p["value"] for p in params if type(p["value"]) in (int, float)}
    result["glb_bytes"] = glb
    result["stats"] = stats
    if early and _say_early:
        _say_early({"glb_bytes": glb, "stats": stats})

    # The rules and the measurements that pin their findings ask the same spans of the
    # same faces, so they share one memo for this unchanged shape.
    with checks.shared_spans():
        try:
            found = checks.run(shape, ctx, stop=_unwanted, triangles=triangles)
            found = unsaid.added(found, shape, path, ctx.bed, ctx.accepted.get("how_made", 0))
            if tuple(ctx.up) != orient.Z_UP and getattr(shape, "_nurb_scene", None) is None and not orient.fixed(shape):
                found = checks.propped(found, ctx)
            scene = getattr(shape, "_nurb_scene", None)
            tracks = scene.tracks if scene else getattr(shape, "_nurb_tracks", None)
            if tracks:
                stats["_motion"] = tracks
            still = scene.still if scene else getattr(shape, "_nurb_still", None)
            if still:
                stats["_still"] = still
            if rows := getattr(shape, "_nurb_fit_rows", None):
                stats["fits"] = rows
            fit_rooms.tell(stats, rooms)
            if joined := wood.for_serve(shape):
                stats["_joined"] = joined
            del triangles
            fit = getattr(shape, "_nurb_fit", None)
            scan = any(isinstance(item, Scan) and item.exact is None for item in getattr(shape, "_nurb_shown", None) or [])
            if (fit or scan) and not any(f.rule == "solids" for f in found):
                insert, access, _ = fit or (None, None, {})
                # None means the model has yet to consider access. An empty list is deliberate.
                stats["object_fit"] = {"insert": insert, "access": None if access is None else list(access)}
                if insert:
                    from . import pocket

                    spans, issues = pocket.assess(shape, insert, part_name, root, used)
                    if spans:
                        stats["object_fit"]["spans"] = spans
                        found.extend(issues)
            from .color import near_findings

            if making.of(shape) is None:
                found.extend(near_findings(shape, part_name, root))
            if not any(f.rule in ("solids", "tipping") for f in found):
                from . import standing

                try:
                    found.extend(standing.findings(shape, part_name, root, ctx.material))
                except Exception as exc:  # an estimate keeps nobody from the rest
                    reports.report("helper_failed", helper="nurb.standing", error=type(exc).__name__)
            if not any(f.rule == "solids" for f in found):
                from . import held

                try:
                    loose, names = held.findings(shape, part_name, root)
                    found.extend(loose)
                    if names:
                        stats["held"] = names
                except Exception as exc:
                    reports.report("helper_failed", helper="nurb.held", error=type(exc).__name__)
                from . import battery_room

                try:
                    found.extend(battery_room.findings(shape))
                except Exception as exc:
                    # Here silence would read as a yes, so the design says that nobody looked.
                    reports.report("helper_failed", helper="nurb.battery_room", error=type(exc).__name__)
                    found.append(checks.Finding("battery_room", checks.FAIL, "nurb couldn't measure the place of the battery. Build again, or give it a simpler place"))
            rows = probe.finding_faces(shape, ctx, found) if found else []
            if any(row is not None for row in rows):
                shape.mesh(tolerance)  # checks.run destroys the GLB's tessellation
            result["findings"] = [
                {
                    "rule": f.rule,
                    "label": f.label,
                    "severity": f.severity,
                    "message": f.said,
                    "where": list(f.where) if f.where else None,
                    "face": [round(v, 2) for v in builder.face_triangles(row["face"])] if row is not None else None,
                    **({"for_person": True} if f.for_person else {}),
                    **({"pieces": [list(some) for some in f.pieces]} if f.pieces else {}),
                }
                for f, row in zip(found, rows)
            ]
            try:
                result["inspect"] = probe.report(part_name, shape, ctx, [f for f in found if not f.for_person], limit=12)
                if tracks:
                    from .motion import said

                    result["inspect"] += ["", *(line for track in tracks for line in said(track))]
                if snaps and (old := snap_fits.said(shape, ctx.material)):
                    result["inspect"] += ["", *old]
            except Exception as exc:  # a measuring failure must not hide the build
                result["inspect"] = [f"  inspect failed: {type(exc).__name__}: {exc}"]
        except Interrupted:
            return {**_empty_result(UNWANTED), "unwanted": True}
        except Exception as exc:
            result["findings"] = [
                {
                    "rule": "check",
                    "label": "the check itself failed",
                    "severity": checks.FAIL,
                    "message": f"{type(exc).__name__}: {exc}",
                    "where": None,
                    "face": None,
                }
            ]
    if card_error:
        result["findings"].insert(
            0,
            {
                "rule": "card",
                "label": "the card could not be read",
                "severity": checks.FAIL,
                "message": card_error,
                "where": None,
                "face": None,
            },
        )

    if comparison:
        # Slice the checked solid itself. A second execution can return different geometry.
        result["material"] = ctx.material
        try:
            import tempfile

            from . import slicing
            from .printsettings import asked

            shape._nurb_side = ctx
            plate, ctx = builder.print_set(shape, ctx.bed), replace(ctx, up=orient.Z_UP)
            result["settings"] = slicing.tuned(plate, ctx, own=checks.presets(root)[0])[0]
            result["asked"] = [asked(piece) for piece in plate]
            if comparison == "fit" and len(plate) > 1:
                # The rules judge one part at a time, so nothing has looked at these walls yet.
                found = [*found, *(f for piece in plate for f in checks.RULES["min_wall"](piece, ctx))]
            fmt, bodies, result["colors"] = _to_slice(plate)
            with tempfile.TemporaryDirectory() as folder:
                target = pathlib.Path(folder) / f"trial.{fmt}"
                if fmt == "stl":
                    builder.write_stl(plate[0], target)
                else:
                    builder.write_3mf(bodies, target, result["colors"], [])
                result[fmt] = target.read_bytes()
        except Exception:
            pass  # Missing estimates never invalidate a checked construction.
        if comparison == "fit":
            result["thinnest"], result["holes"], result["surfaces"] = {}, None, None
            try:
                result["thinnest"] = {
                    rule: min(f.value for f in found if f.rule == rule)
                    for rule in ("min_wall", "sliver") if any(f.rule == rule for f in found)
                }
                result["holes"], result["surfaces"] = features.holes(shape), features.surfaces(shape)
            except Exception:
                pass  # Nothing measured means nothing can be called unchanged, so the search stops there.
        return result

    # The picture for an agent is drawn from the stored model, once one asks: see `mcp_server._render_of`.
    return result


def _to_slice(plate):
    """(format, pieces, filament colors) of the file a slicer prices this plate from.

    One filament slices from the STL, unless a region asks for more walls, which only a
    3MF carries. An assembly stays a 3MF of separate uncolored parts: one STL is one mesh,
    which the slicer cannot spread across plates when the parts outgrow one.
    """
    from .printsettings import regions

    pieces, colors = builder.by_filament(plate)
    if len(colors or []) > 1 or any(regions(p) for p in plate):
        return "3mf", pieces, colors
    return ("3mf" if len(plate) > 1 else "stl"), plate, None


def _context(root, path, profile, params=None):
    """The part's settings, as (ctx, error): the machine, then whatever its card says
    on top, and a card variant's own settings when the build landed exactly on it.

    A bad card is the check pass's finding to report, not a reason to refuse a
    download of geometry that built fine.
    """
    base = checks.Context()
    try:
        base = checks.printer(root, profile)
        # Copy the base because `_apply` mutates its Context as it reads a card and a
        # semantic error can arrive after an earlier setting landed.
        configs = checks.configurations(path, base=replace(base, accepted=dict(base.accepted)))
    except Exception as exc:
        return base, f"{type(exc).__name__}: {exc}"
    # The v1 watcher's rule: a variant is what the sliders show when every parameter
    # equals that variant's override, or its own default where the variant is silent.
    rows = {p["name"]: p for p in params or []}
    for _, overrides, variant_ctx in configs[1:]:
        if overrides and set(overrides) <= set(rows) and all(
            p["value"] == overrides.get(name, p["default"]) for name, p in rows.items()
        ):
            return variant_ctx, None
    return configs[0][2], None


# The last part built whole, with everything its build recorded on it. Print, the estimate and
# the file all start from this one shape rather than each running the part again, so the file
# is of the shape that was checked.
_whole = {}


def _whole_key(root, path, overrides):
    # The function `assembly` stands where the module would, so it is asked for by path.
    from .assembly import _stamp

    return str(path), _stamp(root), json.dumps(overrides or {}, sort_keys=True)


# What was built since the last answer, under the names that assemblies know their parts by: {key: (shape, measurements it
# read)}. Written to disk after the answer (`built_parts.keep`), so a plate and an assembly start from it in any worker.
_built_now = {}


def _part_key(root, path, overrides):
    """What `assembly._build` knows this part by: everything it can read and is made with."""
    from .assembly import _stamp

    return path.stem, _stamp(root, path), tuple((k, type(v).__name__, v) for k, v in sorted((overrides or {}).items())), False, None


def _looking_once(work):
    """For work on many parts of the folder: see `assembly.looking_once`."""

    @functools.wraps(work)
    def run(*args, **kwargs):
        with importlib.import_module("nurb.assembly").looking_once():
            return work(*args, **kwargs)

    return run


@_looking_once
def _keep(root, path, overrides, built, read=None):
    """`read` is for a build that others start from, and not for a size that is only tried."""
    _whole.clear()  # shapes are large, and the page shows one part at a time
    _whole[_whole_key(root, path, overrides)] = built
    shape = built[0]
    # An assembly names the files it placed and a scan is read from its file later, so those stay where they are. And a cut
    # for the bed is only made when something is laid on it.
    if read is not None and not any(getattr(shape, name, None) is not None for name in ("_nurb_scene", "_nurb_shown", "_nurb_split")):
        shape._nurb_params = built[1]
        _built_now[_part_key(root, path, overrides)] = shape, read


def _solid(scratch_root, part_name, overrides, profile, database_path, project_id, plate_bed=None, kept=False):
    """(root, shape, ctx) for the work that needs a shape rather than a picture.

    The shape never crosses the pipe, so anything made of one is made here. `kept` is for who can start from the solid as it
    was written down by its build: the same one with the same triangles, which a STEP file still puts into other words.
    """
    if not str(part_name).isidentifier() or str(part_name).startswith("_"):
        raise ValueError(f"not a part name: {part_name!r}")
    from . import built_parts

    root = _root_for(scratch_root, database_path, project_id)
    path = root / "parts" / f"{part_name}.py"
    # Always the polished build, whatever the page is showing: draft is a preview
    # economy, and a file somebody downloads is on its way to a slicer.
    held = _whole.get(_whole_key(root, path, overrides))
    if held is None and kept and (found := built_parts.find(_part_key(root, path, overrides), root)) and hasattr(found[0], "_nurb_params"):
        held = found[0], found[0]._nurb_params, 0
    if held is None:
        from . import measurements

        used = set()
        token = measurements.READ.set(used)
        try:
            held = builder.build(path, overrides=overrides)
        finally:
            measurements.READ.reset(token)
        if measurements.OUTSIDE not in used:
            _keep(root, path, overrides, held, used)
    shape, params, _ = held
    whole, shape = shape, copy.copy(shape)  # what is set on it below is about this use of it
    if hasattr(whole, "wrapped"):
        shape.wrapped = whole.wrapped  # a copy of several bodies is made of new ones, and its colors would no longer be about them
    ctx = _context(root, path, profile, params)[0]
    inplace.settle(shape, ctx, path)
    shape = pieces.apply(shape, plate_bed or ctx.bed)
    # `print_set` lays it on the side its card names.
    shape._nurb_side = ctx
    return root, shape, ctx


def _export_in_process(
    scratch_root,
    part_name,
    fmt,
    overrides=None,
    profile=None,
    tolerance=0.1,
    database_path=None,
    project_id=None,
    for_slice=False,
    batch=False,
    strict=False,
):
    """One downloadable file, as (bytes, filename, note).

    `note` is the sentence about what a 3MF carries besides geometry: what was
    embedded, or what a bare file is missing, because a download that quietly lost its
    print settings teaches nobody. A slice gets raw geometry and any filament presets.
    """
    from . import orient

    import tempfile

    from build123d import Compound

    from .stepfile import write
    from .text import lettering

    root, shape, ctx = _solid(
        scratch_root, part_name, overrides, profile, database_path, project_id
    )
    note = finish = colors = None
    # STEP is for CAD and keeps an assembly assembled; the print formats get the parts.
    plate = [shape]
    if fmt in ("3mf", "stl"):
        plate, ctx = builder.print_set(shape, ctx.bed), replace(ctx, up=orient.Z_UP)
        if not plate:
            raise ValueError(making.no_file(part_name, shape))
    if strict and any(a > b + 1e-6 for p in plate for a, b in zip(p.bounding_box().size, ctx.bed)):
        raise ValueError(f"{part_name} exceeds the selected build volume. Choose another printer or export geometry only.")
    laid_out = f"{len(plate)} parts laid out to print" if len(plate) > 1 else None
    off = builder.off_plate(plate, ctx.bed) if len(plate) > 1 else 0
    # Only a bare file keeps them there: with print settings the slicer arranges the
    # set onto as many plates as it needs (Bambu Studio, checked with 40 parts on a P1S).
    spill = (
        f"{off} {'is' if off == 1 else 'are'} past the edge of the {ctx.bed[0]:g} x {ctx.bed[1]:g}mm plate, "
        f"so {'it needs' if off == 1 else 'they need'} a second plate"
        if off else None
    )
    if for_slice and fmt == "3mf":
        fmt, plate_by_filament, colors = _to_slice(plate)
    elif for_slice and len(plate) > 1:
        fmt, plate_by_filament = "3mf", plate
    elif fmt == "3mf":
        # PrusaSlicer is only ever handed one filament, so a colored part there still
        # gets an estimate, one that leaves out the purge.
        plate_by_filament, colors = builder.by_filament(plate)
    # The estimate slices with what the 3MF download embeds, so the number on the
    # print time row is the number the file prints in.
    tuned = None
    if for_slice:
        from . import slicing

        tuned = dict(zip(("settings", "notes"), slicing.tuned(plate, ctx, own=checks.presets(root)[0])))
    with tempfile.TemporaryDirectory() as scratch:
        target = pathlib.Path(scratch) / f"{part_name}.{fmt}"
        if fmt == "3mf":
            from .magnets import pauses

            # The pieces before they were laid out, where their hardware still lines up. A part
            # with a pause is never laid on another side.
            heights = [] if for_slice else pauses(getattr(shape, "_nurb_pieces", None) or plate)
            builder.write_3mf(plate_by_filament, target, colors, heights)
            if for_slice:
                return {"bytes": target.read_bytes(), "filename": target.name, "colors": colors, "tuned": tuned}
            # Off the part as it lies: on another side the letters are not the last layers.
            lettered = lettering(plate[0] if len(plate) == 1 else shape)
            text_note = None
            if colors and len(colors) > 1:
                assignments = [
                    (slot, i > 0 and name == "text")
                    for entry in plate_by_filament if isinstance(entry, list)
                    for i, (slot, _, name) in enumerate(entry)
                ]
                only_text = len(colors) == 2 and (2, True) in assignments and all(
                    is_text == (slot == 2) for slot, is_text in assignments
                )
                text_note = "letters on filament 2" if only_text else f"{len(colors)} colors, one filament each"
                if only_text and lettered is not None and lettered.swap_mm is not None:
                    # One filament and no AMS still makes two colors: pause where the
                    # letters start and load the second one.
                    text_note += f" (with one filament, pause at {lettered.swap_mm:g}mm and swap)"
            if not batch or strict:
                finish, note = _print_finish(root, plate, ctx, colors, pauses=heights)
            note = ", ".join(n for n in (laid_out, None if finish else spill, text_note, note) if n)
        elif fmt == "stl":
            builder.write_stl(plate[0] if len(plate) == 1 else Compound(children=plate), target)
            # One STL is one mesh to a slicer, which cannot arrange it apart.
            if spill:
                spill += "; a 3MF keeps each part separate for the slicer to move"
            note = ", ".join(n for n in (laid_out, spill) if n) or None
        elif fmt == "glb":
            # The viewer's geometry for a picture, as the build would store it.
            target.write_bytes(builder.to_glb(shape, tolerance, up=ctx.up))
        elif fmt == "step":
            from .meshpart import Mesh

            if isinstance(shape, Mesh):
                raise ValueError(
                    f"{part_name} is a mesh, and STEP carries solids. Export it as STL or 3MF"
                )
            if shape.is_empty:
                raise builder.BuildError(f"{part_name} has no geometry to export; the build's findings say why")
            write(shape, str(target))
        else:
            raise ValueError(f"nurb does not export {fmt!r}")
        return {"bytes": target.read_bytes(), "filename": target.name, "note": note, "finish": finish, "colors": None, "tuned": tuned, "piece_count": len(plate)}


TREE_SUPPORT_NOTE = ", turn on tree supports from the build plate only in your slicer"


# In the worker, the way to ask the serve about the slicer. The walls keep its profiles, and
# the person's own presets, away from part code.
_ask = None


def _slicer(root, material=None, target=None, materials=None, nozzle=None):
    """What the project's slicer says about its printer, or (None, why not)."""
    if _ask is not None:
        return _ask({"material": material, "materials": materials, "nozzle": nozzle})
    return _slicer_here(root, material, target, materials, nozzle)


def _slicer_here(root, material=None, target=None, materials=None, nozzle=None):
    from . import slicing, tower

    kit, why = slicing.kit(root, material, target, nozzle)
    if kit is None:
        return None, why
    try:
        if materials:
            kit = (kit[0], kit[1], slicing.filaments(kit[0], materials), kit[3])
        machine = slicing._flatten(kit[0])
        said = {"kit": kit, "label": slicing.label(kit[3]), "front": slicing.front_band(kit[0])}
        said["tower"] = tower.facts(machine, slicing._flatten(kit[1]), [slicing._flatten(f) for f in ([kit[2]] if not isinstance(kit[2], list) else dict.fromkeys(kit[2]))])
    except slicing.Unavailable as exc:
        return None, str(exc).splitlines()[0]
    # What laying copies out reads of it, and nothing else.
    said["machine"] = {k: machine[k] for k in slicing.BED if k in machine}
    return said, None


def _print_finish(root, plate, machine, colors, materials=None, pauses=(), target=None, nozzle=None):
    """(finish, note): the print settings to embed in a 3MF of `plate`, or, when the
    project cannot have them, the note saying why the file is bare. `machine.material`
    is what the plate prints in; `materials`, one per filament slot, is a plate whose
    parts print in different ones. `pauses` are the heights embedded hardware asks for, and
    `nozzle` another one than the printer usually has on."""
    from . import slicing
    from .printsettings import carried

    kit, why = _slicer(root, machine.material, target, materials, nozzle)
    if kit:
        # The slicer runs outside the walls, on the file rather than the part's
        # code, so this hands over what it needs and `export_geometry` runs it.
        settings, notes = slicing.tuned(plate, machine, own=None if target or nozzle else checks.presets(root)[0])
        if materials:
            notes = [*notes, " and ".join(m.upper() for m in dict.fromkeys(materials)) + " on their own filaments"]
        if pauses:
            notes = [*notes, _paused(pauses)]
        return {"kit": kit["kit"], "settings": settings, "colors": colors, "notes": notes, "pauses": list(pauses)}, None
    if "printer.toml" in why:
        # The CLI's reason names a file; here the picker is on the page.
        why = "choose a printer to embed tuned settings"
    note = _fallback_note(why, colors, pauses)
    if materials:
        note += f", {' and '.join(m.upper() for m in dict.fromkeys(materials))} on their own filaments"
    vases = [getattr(carried(s), "vase", False) for s in plate]
    if all(vases):
        note += ", turn on spiral vase in your slicer"
    elif any(vases):
        note += ", vase mode off, since not every part on the plate asked for it"
    if not all(vases) and any(getattr(carried(s), "supports", False) for s in plate):
        note += TREE_SUPPORT_NOTE
    return None, note


def _paused(heights):
    return f"pauses at {' and '.join(f'{h:g}' for h in heights)} mm for the hardware"


def _part_material(root, part_name, machine):
    """What one part prints in: the material its card names, or the project's."""
    try:
        own = checks.part_material(pathlib.Path(root) / "parts" / f"{part_name}.py")
    except ValueError:
        own = None  # a card that does not parse is its build's finding to report
    # A material the checks do not know is the build's finding too, not the plate's.
    return own if own in checks.SHRINK else machine.material or "pla"


NOTHING_ON_PLATE ="Nothing is on the plate yet. Put a part on it first."
PLATE_TOO_FULL = (
    "Some parts run past the edge of the plate. Split them onto more plates, or keep "
    "what fits, and export again."
)

# Each part on the last plate, or why it did not build, so changing how many of each goes on
# it lays the plate out again and nothing else.
_plate_shapes = {}
# The part whose copies are being laid out, built once for the outline, file and price.
_copies = {}


def _by_filament(pieces, material_of):
    """`pieces`, (row, solid) pairs, with those that print in the same filaments next to
    each other, each set where it first appears. The rows fill plates in this order, so
    red bins and blue bins split onto a red plate and a blue plate rather than two plates
    that both need both colors. Colors one filament prints count as the same. And what each
    prints in, as {id(solid): filaments}."""
    from .color import bodies, slot, slots

    found = [[c for c, _ in bodies(solid) or [(None, solid)]] for _, solid in pieces]
    palette = slots([c for colors in found for c in colors])
    groups, used = {}, {}
    for (row, solid), colors in zip(pieces, found):
        material, its = material_of(row), frozenset(slot(palette, c) for c in colors)
        groups.setdefault((material, its), []).append((row, solid))
        used[id(solid)] = {(material, one) for one in its}
    return [piece for group in groups.values() for piece in group], used


def _purging(kit, bed, used, together=()):
    """How `builder.plates` lays pieces out around the tower their slicer makes: what it takes as
    `purging`, or None when none comes. `used` is what each solid prints in, as {id(solid): filaments}.

    `together` are solids that go to the slicer as one file, which keeps the same place free on every
    plate, big enough for all their filaments. When one of them leaves no room for it the whole file
    goes without a tower (see `slicing.write_project`), and "crowded" comes back.
    """
    from . import nest, tower
    from .printsettings import carried

    if not kit or not kit.get("tower"):
        return None

    # Asked again for every piece that goes on a plate, and measuring a detailed one takes milliseconds.
    boxes = {}

    def boxed(solid):
        if id(solid) not in boxes:
            boxes[id(solid)] = solid.bounding_box()
        return boxes[id(solid)]

    @functools.cache
    def around(filaments, height):
        size = tower.size(kit["tower"], filaments, height)
        return size, size and nest.bed_of(bed, kit["machine"], size)

    def takes(solids):
        filaments = len(set().union(*(used[id(s)] for s in solids)))
        return (filaments, max(boxed(s).size.Z for s in solids)) if filaments > 1 else None

    whole = together and takes(together)

    def purging(solids):
        its = takes(solids)
        size, own = around(*its) if its else (None, None)
        if size is None or all(getattr(carried(s), "vase", False) for s in solids):
            return None
        room = around(*whole)[1] if whole else own
        return room, (*tower.stands(room.corners[-1][:2], size), its[1])

    for solid in together:
        beside = len(used[id(solid)]) > 1 and purging([solid])
        if beside and builder._beside_tower([(None, solid, boxed(solid))], beside[0], 0.0, kit["front"] - bed[1] / 2, False) is None:
            return "crowded"
    return purging


def _plates(pieces, bed, split, kit, used, together=False):
    """`builder.plates`, around the tower."""
    purging = _purging(kit, bed, used, [solid for _, solid in pieces] if together else ())
    crowded = purging == "crowded"
    laid = builder.plates(pieces, bed, split=split, front=kit["front"] if kit else 0.0, purging=None if crowded else purging)
    if crowded:
        keys = {key: used[id(solid)] for key, solid in pieces}
        for plate in laid:
            plate.crowded = len(set().union(*(keys[key] for key, _ in plate))) > 1
    return laid


def _tower_said(plate):
    """The tower on a plate, for the page: where it stands, and whether one is missing for want of room."""
    return {"tower": [round(at, 2) for at in plate.tower] if plate.tower else None, "crowded": plate.crowded}


@_looking_once
def _plate_in_process(
    scratch_root,
    items,
    part_names=(),
    split=False,
    fmt="glb",
    plate=None,
    name="plate",
    profile=None,
    target=None,
    finer=None,
    nozzle=None,
    tolerance=0.1,
    database_path=None,
    project_id=None,
    strict=False,
):
    """A folder's print plate. `items` is (part name, how many, overrides, label) for
    each row on it, the overrides being a variant's values or None and the label what
    its pieces are called, so one part can go on at several variants. `part_names` is
    every part the folder has, which tells a part's source from a shared file it imports.

    As "glb", every plate with what is on it, for the page to show. As "3mf", the one
    plate numbered `plate`, as the file to print, which is refused while anything on
    it hangs off the bed: a slicer opens that as an error. `plate="all"` is the whole
    set for a slicer that takes print settings to arrange onto its own plates.

    `finer` is {"now", "size", "on"} from `plate.Plan.finer`, or None. On, the small pieces whose letters
    need it stand on plates of their own, after the others, for a finer nozzle (see `fine`).
    `nozzle` with `plate="all"` is the whole set of that one. "slice" and "closeup" are those small
    pieces alone, as in `_print_in_process`, for the offer to print them that way.
    """
    from . import orient

    import tempfile

    from . import fine, slicing
    from .grille import PLATE_WALL

    root = _root_for(scratch_root, database_path, project_id)
    machine = checks.printer(root, profile)
    if target:
        machine = replace(machine, bed=tuple(target["bed"]), min_wall=round(checks.WALL_LINES * float(target["nozzle"]), 3))
    bed = machine.bed
    # Only another printer than the project's makes other parts than their own builds.
    wall = None if machine.min_wall == checks.printer(root).min_wall else machine.min_wall
    shapes, pieces, oversize, broken, laying = {}, [], {}, [], {}
    for part_name, count, *rest in items:
        overrides = rest[0] if rest else None
        row = rest[1] if len(rest) > 1 else part_name
        token = PLATE_WALL.set(wall)
        try:
            key = profile, tuple(bed), *_part_key(root, root / "parts" / f"{part_name}.py", overrides)
            if key not in _plate_shapes:
                _plate_shapes[key] = builder.print_set(_solid(root, part_name, overrides, profile, None, None, bed, kept=True)[1], bed)
        except Exception as exc:
            _plate_shapes[key] = failures.said("".join(traceback.format_exception(exc)))
        finally:
            PLATE_WALL.reset(token)
        built = laying[key] = _plate_shapes[key]
        if isinstance(built, str):
            broken.append({"name": row, "error": built})
            continue
        shapes[row] = built
        # Splitting onto more plates cannot help a piece bigger than the bed itself;
        # its own checks already say so, so it stays off, and an assembly with such a
        # piece stays off whole rather than going on as a partial set.
        size = [max(axis) for axis in zip(*(tuple(p.bounding_box().size) for p in built))]
        if any(a > b + 1e-6 for a, b in zip(size, bed)):
            oversize[row] = size
            continue
        pieces += [(row, p) for _ in range(count) for p in built]
    # The next plate is mostly this one again. Any other part is read back from its build.
    _plate_shapes.clear()
    _plate_shapes.update(laying)
    if strict and (broken or oversize):
        raise ValueError("Cannot include " + ", ".join(list(oversize) + [b["name"] for b in broken]) + ". Check the build and printer size.")
    sources = {item[3] if len(item) > 3 else item[0]: item[0] for item in items}
    pieces, used = _by_filament(pieces, lambda row: _part_material(root, sources[row], machine))
    # The rows keep clear of where the printer draws its start lines, which only the
    # slicer's profile for it knows.
    kit, _ = _slicer(root, None, target)
    better = {
        i for i, (row, solid) in enumerate(pieces)
        if finer and fine.sharper(solid, _part_material(root, sources[row], machine), finer["now"], finer["size"])
    }
    if fmt in ("slice", "closeup"):
        return _one_nozzle(root, name, _through([p for _, p in pieces], better, fmt, nozzle, finer), replace(machine, up=orient.Z_UP), kit, fmt, nozzle, finer)
    sets = [(None, pieces)]
    if better and finer["on"]:
        rest = [p for i, p in enumerate(pieces) if i not in better]
        sets = ([(None, rest)] if rest else []) + [(finer["size"], [pieces[i] for i in sorted(better)])]
    both = len(sets) > 1
    if plate == "all" and both:
        sets = [s for s in sets if (s[0] or finer["now"]) == nozzle]
        if not sets:
            raise ValueError("These plates print with two nozzle sizes. Export them one nozzle at a time.")

    def rows(split):
        return [
            (nozzle, placed) for nozzle, group in sets
            for placed in _plates(group, bed, split, _slicer(root, None, target, nozzle=nozzle)[0] or kit if nozzle else kit, used)
        ]

    # The whole set goes to the slicer unsplit, for it to arrange onto its own plates.
    laid = rows(split and plate != "all")
    if fmt == "glb":
        return {
            "bed": [bed[0], bed[1]],
            # The slicer that can take the whole set and arrange it onto its own plates,
            # which packs tighter than rows; None when the plates go out one file each.
            "arranger": kit["label"] if kit else None,
            "oversize": oversize,
            "broken": broken,
            # How many plates splitting would take, which the overflow offer names.
            "needed": len(laid) if split else len(rows(True)),
            # What a finer nozzle would print sharper: how many pieces of each row.
            "finer": {"nozzle": finer["size"], "now": finer["now"], "pieces": dict(collections.Counter(pieces[i][0] for i in sorted(better)))} if better else None,
            # Pieces per part, so keeping what fits can count whole sets of an assembly.
            "pieces": {row: len(built) for row, built in shapes.items()},
            "plates": [
                {
                    "pieces": [{"name": k, "on": builder.on_plate(s, bed), **({"piece": s.label} if len(shapes[k]) > 1 and getattr(s, "label", "") else {})} for k, s in placed],
                    "glb": builder.plate_glb([s for _, s in placed], bed, tolerance) if placed else None,
                    "nozzle": nozzle or (finer["now"] if finer else None),
                    "finer": nozzle is not None,
                    **_tower_said(placed),
                }
                for nozzle, placed in laid
            ],
        }
    if plate == "all":
        # Hanging pieces and all: the slicer lays them onto as many plates as they need.
        nozzle, placed = laid[0]
        if not placed:
            raise ValueError(NOTHING_ON_PLATE)
    elif plate is None or not 0 <= plate < len(laid) or not laid[plate][1]:
        raise ValueError("That plate has nothing on it. Put a part on the plate first.")
    else:
        nozzle, placed = laid[plate]
        if not all(builder.on_plate(s, bed) for _, s in placed):
            raise ValueError(PLATE_TOO_FULL)
    chosen = [solid for _, solid in placed]
    for part_name, solid in placed:
        solid.label = part_name
    # A part whose card names its own material keeps it on the plate: each material
    # gets its own filament slots, the way colors do, and whether two plastics can share
    # a bed stays the slicer's call. The brim is the plate's, so the one that shrinks
    # most decides.
    # Variant labels identify rows, but the original part owns the material card.
    materials = [_part_material(root, sources[row], machine) for row, _ in placed]
    kinds = list(dict.fromkeys(materials))
    slot_materials = None
    if len(kinds) > 1:
        by_filament, colors, slot_materials = builder.by_material(chosen, materials)
    else:
        by_filament, colors = builder.by_filament(chosen)
    plate_machine = replace(machine, material=max(kinds, key=lambda m: checks.SHRINK[m]))
    from .magnets import pauses

    heights = pauses(chosen)
    with tempfile.TemporaryDirectory() as scratch:
        output = pathlib.Path(scratch) / (f"{name}_{nozzle or finer['now']}mm_nozzle.3mf" if both else f"{name}.3mf")
        builder.write_3mf(by_filament, output, colors, heights)
        finish, note = _print_finish(root, chosen, plate_machine, colors, slot_materials, pauses=heights, target=target, nozzle=nozzle)
        if both:
            note = ", ".join(n for n in (f"for the {nozzle or finer['now']} mm nozzle", note) if n)
        if plate == "all" and not finish:
            raise ValueError(
                "Only Bambu Studio or OrcaSlicer, with the project's printer chosen, can arrange "
                "the whole set. Export the plates one at a time instead."
            )
        where = "" if plate == "all" else " on this plate"
        count = f"{len(chosen)} {'part' if len(chosen) == 1 else 'parts'}{where}"
        note = ", ".join(n for n in (count, note) if n)
        return {"bytes": output.read_bytes(), "filename": output.name, "note": note, "finish": finish, "colors": None}


def _copies_in_process(
    scratch_root, part_name, overrides=None, database_path=None, project_id=None,
    want="outline", plate=(), tolerance=0.1,
):
    """One part for a plate of its copies: see `nest`. A copy is every piece the part
    prints as, each turned about its own middle and standing on the bed.

    As "outline", what the search needs and one copy's mesh for the page to draw. As
    "3mf" or "stl", `plate`, the positions found, as the file to print; as "slice", the
    same with what an estimate slices it with. Positions come in from the bed's middle
    and go out in the slicer's coordinates, because nothing may move them after this.
    """
    from . import orient

    import tempfile

    import trimesh
    from build123d import Compound, Pos, Rot

    from . import nest, slicing, tower
    from .color import bodies, moved, seen
    from .magnets import pauses
    from .meshpart import Mesh

    root = _root_for(scratch_root, database_path, project_id)
    key = *_whole_key(root, root / "parts" / f"{part_name}.py", overrides), repr(checks.printer(root))
    if key not in _copies:
        _, shape, ctx = _solid(root, part_name, overrides, None, None, None)
        whole = getattr(shape, "_nurb_pieces", None) or [shape]
        if making.leaves(shape) and not builder.print_set(shape, ctx.bed):
            raise ValueError(making.no_file(part_name, shape))
        pieces = []
        for solid in builder.print_set(shape, ctx.bed):
            box = solid.bounding_box()
            middle = box.center()
            pieces.append(moved(solid, Pos(-middle.X, -middle.Y, -box.min.Z)))
            pieces[-1].label = getattr(solid, "label", "") or part_name
        _copies.clear()  # only ever one part is being filled
        _copies[key] = (pieces, replace(ctx, up=orient.Z_UP), pauses(whole))
    pieces, ctx, heights = _copies[key]
    kit, _ = _slicer(root, ctx.material)
    purges = tower.size(kit["tower"], len(builder.by_filament(pieces)[1] or ()), max(p.bounding_box().size.Z for p in pieces)) if kit else None
    bed = nest.bed_of(ctx.bed, kit["machine"] if kit else None, purges)
    # With arranging off, nothing else moves the tower clear of the copies.
    stands = {f"wipe_tower_{axis}": [f"{at:g}"] for axis, at in zip("xy", bed.tower)}
    if want == "outline":
        scene, outlines = trimesh.Scene(), []
        for i, solid in enumerate(pieces):
            outlines.append(nest.shadow(builder.to_mesh(solid, tolerance)))
            # The viewer paints a mesh by its node's name, as `builder.plate_glb` does.
            for n, (color, body) in enumerate(seen(bodies(solid), solid) or [(None, solid)]):
                name = f"{i}:{builder.node_name(color, n)}"
                scene.add_geometry(builder.to_mesh(body, tolerance), node_name=name, geom_name=name)
        supported = any(getattr(getattr(p, "_nurb_print", None), "supports", False) for p in pieces)
        return {
            "outlines": outlines, "template": scene.export(file_type="glb"), "bed": bed,
            "gap": nest.SUPPORTED_GAP if supported else nest.GAP,
        }
    chosen = []
    for copy in plate:
        for i, degrees, x, y in copy:
            solid = moved(pieces[i], Pos(x + bed.origin[0], y + bed.origin[1], 0) * Rot(0, 0, degrees))
            solid.label = pieces[i].label
            chosen.append(solid)
    count = f"{len(plate)} {'copy' if len(plate) == 1 else 'copies'}"
    with tempfile.TemporaryDirectory() as scratch:
        output = pathlib.Path(scratch) / f"{part_name}_x{len(plate)}.{'stl' if want == 'stl' else '3mf'}"
        if want == "stl":
            if isinstance(chosen[0], Mesh):
                trimesh.util.concatenate([mesh.trimesh for mesh in chosen]).export(str(output), file_type="stl")
            else:
                builder.write_stl(Compound(children=chosen), output)
            return {"bytes": output.read_bytes(), "filename": output.name, "note": count, "finish": None}
        by_filament, colors = builder.by_filament(chosen)
        if want == "slice":
            builder.write_3mf(by_filament, output, colors)
            tuned = dict(zip(("settings", "notes"), slicing.tuned(chosen, ctx, own=checks.presets(root)[0])))
            tuned["settings"] = {**tuned["settings"], **stands}
            return {"bytes": output.read_bytes(), "filename": output.name, "colors": colors, "tuned": tuned}
        builder.write_3mf(by_filament, output, colors, heights)
        finish, note = _print_finish(root, chosen, ctx, colors, pauses=heights)
        if finish:
            finish.update(arrange=False, settings={**finish["settings"], **stands})
        return {"bytes": output.read_bytes(), "filename": output.name, "note": ", ".join(n for n in (count, note) if n), "finish": finish}


# The part whose Print view is open, built once however it is split.
_prints = {}

# What plastic weighs, in g/cm3, as the slicers' own stock filaments have it.
DENSITY = {"pla": 1.24, "petg": 1.27, "tpu": 1.21, "abs": 1.05, "asa": 1.07, "pc": 1.2, "pp": 0.9}


def _rough_grams(solid, material, nozzle):
    """A print's weight from its shape alone, for before a slicer has answered: the skin
    solid and the rest at the infill nurb sets. No supports, brim or purge."""
    from . import slicing
    from .printsettings import carried

    area = solid.trimesh.area if hasattr(solid, "trimesh") else solid.area
    if getattr(carried(solid), "vase", False):
        filled = area / 2 * nozzle
    else:
        # Walls, top and bottom come to about three lines of plastic round the outside.
        skin = min(solid.volume, area * int(slicing.TUNED["wall_loops"]) * nozzle * 0.9)
        filled = skin + (solid.volume - skin) * float(slicing.TUNED["sparse_infill_density"].rstrip("%")) / 100
    return filled / 1000 * DENSITY.get(material or "pla", 1.24)


def _beside(shape):
    """What else it takes, as [{name, count}]: what the part is made for and shown with, such
    as the batteries in a case, and what joins its pieces. A count of 0 is "some".
    Not a wall or a desk, which is where it goes. Something nobody named says its size.
    Also [(what the design calls it, its name here)] of what is only shown, for `without_last`."""
    from .instructions import PLACES
    from .objects import Scan

    scene = getattr(shape, "_nurb_scene", None)
    out, unnamed = {}, {}
    ways = making.leaves(shape)
    for row in making.summary(ways, making.told(ways), making.glue(shape, ways))["rows"] if ways else ():
        if row["how"] == "bought":
            out[row["name"]] = row["count"]
    if scene and scene.circuit is not None:
        from .electronics import unseen
        from .holes import bill

        out.update(unseen(shape, bill(builder.placed_hardware(shape))))
    # Glued prints have no list of their own to be on.
    out.update({group["glue"]: 0 for group in making.glue(shape, making.gluing(shape))} if not ways and making.gluing(shape) else {})
    # With made() in a design, that is how it says what to get, and what it only shows is already there.
    drawn = [one["solid"] for one in making.drawn(shape)] if scene and not ways else []
    shown = scene.obstacles if scene else getattr(shape, "_nurb_shown", None)
    named = []
    for item in [] if ways else [*(shown or []), *drawn]:
        called = (item.name if isinstance(item, Scan) else getattr(item, "label", "")) or ""
        name = " ".join(called.replace("_", " ").split())
        if PLACES.search(name.lower()) or getattr(item, "_nurb_nameless", False):
            continue
        if name in ("", "an obstacle"):
            # Two alike can measure a hair apart, and are still one kind of thing.
            size = sorted(item.bounding_box().size, reverse=True)
            name = unnamed.setdefault(round(item.volume), "Object " + " × ".join(f"{v:.0f}" for v in size) + " mm")
        name = name[:1].upper() + name[1:]
        out[name] = out.get(name, 0) + 1
        named.append((called, name))
    # What the steps for joining the pieces reach for, however much of it there is.
    joints = {solid._nurb_split["joint"] for solid in (i.solid for i in scene.instances) if id(solid) in scene.cut} if scene else {getattr(shape, "_nurb_joint", None)} - {None}
    out.update({"1.75 mm filament": 0} if "pins" in joints else {}, **({"Glue": 0} if joints else {}))
    return [{"name": name, "count": count} for name, count in out.items()], named


def without_last(beside, shown, last):
    """That list without what the last step puts on the finished thing, like the hammer on its hook: `last` is from `instructions.goes_on_last`."""
    left, last = {row["name"]: row["count"] for row in beside}, list(last)
    for called, name in shown:
        if called in last:
            last.remove(called)
            left[name] -= 1
            if not left[name]:
                del left[name]
    return [{"name": name, "count": count} for name, count in left.items()]


def _print_rows(root, part_name, overrides):
    """(its pieces as they lie on the bed with what the page says of each, the context, what goes along, the choice, their materials)."""
    from . import orient
    from .color import placed_bodies
    from .printsettings import carried

    _, shape, ctx = _solid(root, part_name, overrides, None, None, None, kept=True)
    scene = getattr(shape, "_nurb_scene", None)
    # The pieces as modeled, in the order `print_set` lays them out.
    split = getattr(shape, "_nurb_pieces", None)
    prints = builder.printing(scene) if scene else []
    modeled = [(i.solid, builder.lies(i)) for i, _ in prints] if scene else [(s, ctx) for s in split or [shape]]
    seen, rows, materials, wears = {}, [], [], builder.worn(shape)
    # Which of the pieces with its name each one is, counted the way the assembly steps count them.
    makes, made, sets = {}, {}, builder.in_place(scene) if scene else {}
    for place, name, leaf in builder.printed_parts(shape) if scene else ():
        at = next((at for at in sets if not at or place.startswith(f"{at}.")), None)
        key = (name, *builder.made_like(leaf, placed_bodies(leaf) or [(None, leaf)])) if at is None else id(sets[at].solid)
        made[place if at is None else at] = makes.setdefault(key, len(makes))
    # Pieces of one part are only numbered when there are steps that call them that. A set of bins never joins.
    joined = split and (getattr(shape, "_nurb_joint", None) or builder.placed_hardware(shape))
    for i, ((solid, its), flat) in enumerate(zip(modeled, builder.print_set(shape, ctx.bed)), 1):
        progress.say("laying", pathlib.Path(prints[i - 1][0].path).stem if scene else None, i, len(modeled))
        name = pathlib.Path(prints[i - 1][0].path).stem if scene else part_name
        size = [round(v, 2) for v in flat.bounding_box().size]
        # The same part at the same sizes is one shape, placed again. Two that only measure
        # the same can be cut differently, and need supports differently.
        alike = id(solid)
        if alike not in seen:
            kept = orient.fixed(shape if split else solid)
            its = replace(its, up=orient.Z_UP) if kept else its
            asks = bool(getattr(carried(flat), "supports", False))
            needs = asks or orient.needs_support(solid, its)
            seen[alike] = {
                "name": name, "up": list(its.up), "fixed": kept, "size": size,
                # Whether it needs supports, and whether the print file turns them on.
                "supports": "on" if asks else "off" if needs else None,
                "too_big": any(a > b + 1e-6 for a, b in zip(size, ctx.bed)),
                "grams": round(_rough_grams(flat, its.material or ctx.material, float(checks.nozzle(root))), 1),
            }
        if split:
            called = {"piece": f"Piece {i}" if joined else None}
        elif scene:
            (one, place) = prints[i - 1]
            called = {"make": made[place] if place in made else made.setdefault(alike, len(makes) + i), **({"piece": one.piece} if one.piece else {})}
        else:
            called = {"make": 0}
        flat._nurb_wears = wears.get(str(i - 1) if split else prints[i - 1][1].split(".")[0] if scene else None)
        rows.append((flat, {**seen[alike], **called}))
        materials.append(its.material or ctx.material)
    # Only said where the person can pick: whether the pieces print together, as assembled.
    choice = {"in_place": scene.whole is not None} if inplace.can_choose(shape) else {}
    return rows, replace(ctx, up=orient.Z_UP), _beside(shape), choice, materials


def _print_in_process(
    scratch_root, part_name, overrides=None, database_path=None, project_id=None,
    by_color=False, plate=None, want="glb", tolerance=0.1, finer=None, nozzle=None, beside=(),
):
    """One part's Print view: what goes on the bed, how each piece lies there and whether it
    needs supports, laid out in rows on as many plates as that takes.

    `by_color` gives each color plates of its own, and `finer`, as in `_plate_in_process`, small
    letters theirs. As "3mf", the one plate numbered `plate` as the file to print, or everything
    one `nozzle` prints ("all" for one nozzle for everything), for the slicer to arrange; as "slice", the same with what an estimate
    slices it with; as "closeup", one small piece for `toolpaths.picture`. Only plates split this
    way come out here: the whole part has its own export. As "files", every plate and every
    different piece at once, for somebody with another printer: see `_print_files`. `beside` is [(part, how many)] of other
    parts on the same plates, which this one can't be used without, or of more of itself: each at its own sizes.
    """
    from . import orient

    import tempfile

    from . import fine, slicing
    from .color import bodies, slot, slots

    root = _root_for(scratch_root, database_path, project_id)
    key = *_whole_key(root, root / "parts" / f"{part_name}.py", overrides), repr(checks.printer(root))
    if key not in _prints:
        made = _print_rows(root, part_name, overrides)
        _prints.clear()
        _prints[key] = made
    rows, ctx, others, choice, materials = _prints[key]
    for name, many in beside:
        own = _prints[key] if name == part_name and not overrides else _print_rows(root, name, None)
        rows, materials = rows + many * own[0], materials + many * own[4]
    solids = [solid for solid, _ in rows]
    found = [[c for c, _ in bodies(s) or [(None, s)]] for s in solids]
    palette = slots([c for colors in found for c in colors])
    groups = {}
    for i, colors in enumerate(found):
        groups.setdefault(frozenset(slot(palette, c) for c in colors), []).append(i)
    kit, _ = _slicer(root, ctx.material)
    used = {id(solid): {(material, slot(palette, c)) for c in colors} for solid, material, colors in zip(solids, materials, found)}
    better = [i for i, solid in enumerate(solids) if finer and fine.sharper(solid, materials[i], finer["now"], finer["size"])]
    if want == "closeup" or nozzle is not None:
        return _one_nozzle(root, part_name, _through(solids, better, want, nozzle, finer), ctx, kit, want, nozzle, finer)
    small = set(better) if finer and finer["on"] else set()
    laid = [
        (size, sorted(colored), placed)
        for size, own in ((None, [i for i in range(len(solids)) if i not in small]), (finer and finer["size"], sorted(small)))
        for colored, members in (groups.items() if by_color else [(frozenset().union(*groups), range(len(solids)))])
        for placed in _plates(
            [(i, solids[i]) for i in members if i in own], ctx.bed, True,
            _slicer(root, ctx.material, nozzle=size)[0] or kit if size and own else kit, used, together=not by_color,
        )
        if placed
    ]
    if want == "glb":
        laid = laid if rows else []
        return {
            "bed": [ctx.bed[0], ctx.bed[1]],
            # The slicer that writes print settings into the file, and arranges what is in it.
            "arranger": kit["label"] if kit else None,
            "pieces": [row for _, row in rows],
            "beside": others[0],
            "shown": others[1],
            **choice,
            # The pieces a finer nozzle prints sharper, and whether they have plates of their own for it.
            "finer": {"nozzle": finer["size"], "now": finer["now"], "on": finer["on"], "pieces": better} if better else None,
            # How many sets of plates one color each would give: 1 is nothing to split. A piece in
            # two colors needs both on its plate, so a part with one cannot be split at all.
            "colors": len(groups) if all(len(used) == 1 for used in groups) else 1,
            "plates": [
                {
                    "pieces": [i for i, _ in placed],
                    "colors": [palette[n - 1] for n in colored],
                    "nozzle": size or (finer["now"] if finer else None),
                    "glb": _bed_glb(placed, rows, tolerance),
                    **_tower_said(placed),
                }
                for size, colored, placed in laid
            ],
        }
    if want == "files":
        return _print_files(rows, laid, ctx, palette, materials, finer)
    if plate is None or not 0 <= plate < len(laid):
        raise ValueError("That plate is out of date. Open Print again.")
    size, _, placed = laid[plate]
    chosen = [solid for _, solid in placed]
    if not all(builder.on_plate(s, ctx.bed) for s in chosen):
        raise ValueError(PLATE_TOO_FULL)
    from .magnets import pauses

    heights = pauses(chosen)
    with tempfile.TemporaryDirectory() as scratch:
        output = pathlib.Path(scratch) / f"{part_name}_plate_{plate + 1}.3mf"
        by_filament, colors = builder.by_filament(chosen)
        if want == "slice":
            builder.write_3mf(by_filament, output, colors)
            tuned = dict(zip(("settings", "notes"), slicing.tuned(chosen, ctx, own=None if size else checks.presets(root)[0])))
            return {"bytes": output.read_bytes(), "filename": output.name, "colors": colors, "tuned": tuned}
        builder.write_3mf(by_filament, output, colors, heights)
        finish, note = _print_finish(root, chosen, ctx, colors, pauses=heights, nozzle=size)
        count = f"{len(chosen)} {'part' if len(chosen) == 1 else 'parts'} on this plate"
        return {"bytes": output.read_bytes(), "filename": output.name, "note": ", ".join(n for n in (count, note) if n), "finish": finish}


def _print_files(rows, laid, ctx, palette, materials, finer):
    """Every plate as a 3MF and every different piece as an STL, all of one build. They are for any printer, so
    they hold shapes and colors and no slicer's settings: those have one person's presets and start code in them."""
    import tempfile

    from build123d import Pos

    from .color import moved
    from .magnets import pauses

    out = {"bed": list(ctx.bed), "pieces": [{**row, "material": material} for (_, row), material in zip(rows, materials)], "plates": [], "solids": []}
    with tempfile.TemporaryDirectory() as scratch:
        scratch = pathlib.Path(scratch)
        for n, (size, colored, placed) in enumerate(laid):
            chosen = [solid for _, solid in placed]
            plate = {"pieces": [i for i, _ in placed], "colors": [palette[c - 1] for c in colored], "nozzle": size or (finer["now"] if finer else None), "pauses": pauses(chosen), "3mf": None}
            if all(builder.on_plate(solid, ctx.bed) for solid in chosen):
                target = scratch / f"{n}.3mf"
                by_filament, colors = builder.by_filament(chosen)
                builder.write_3mf(by_filament, target, colors, plate["pauses"])
                plate["3mf"] = target.read_bytes()
            out["plates"].append(plate)
        seen = {}
        for i, (solid, row) in enumerate(rows):
            alike = (row["make"], row["name"], row.get("piece")) if "make" in row else f"piece {i}"
            if alike in seen:
                seen[alike]["count"] += 1
                continue
            box = solid.bounding_box()
            middle = box.center()
            target = scratch / f"{i}.stl"
            builder.write_stl(moved(solid, Pos(-middle.X, -middle.Y, -box.min.Z)), target)
            seen[alike] = {"piece": i, "count": 1, "stl": target.read_bytes(), "glb": _bed_glb([(i, solid)], rows, 0.1)}
        out["solids"] = list(seen.values())
    return out


def _through(solids, better, want, nozzle, finer):
    """What one nozzle prints: the small letters for the finer one, the rest for the usual one, and
    "all" of it when there is only that."""
    small = want == "closeup" or nozzle == finer["size"]
    return [s for i, s in enumerate(solids) if nozzle == "all" or (i in better) == small]


def _one_nozzle(root, name, solids, machine, kit, want, nozzle, finer):
    """Everything one nozzle prints as one file, which the slicer lays out on as many plates as it
    needs, or one small piece in the middle of the bed for the picture of its letters."""
    import tempfile

    from build123d import Pos

    from . import fine, nest, slicing, tower
    from .color import moved
    from .magnets import pauses

    window = piece = None
    if want == "closeup":
        found = fine.closest(solids)
        if found is None:
            return {"window": None}
        i, window = found
        solids = [solids[i]]
    if not solids:
        if want == "slice":
            return {"bytes": None}
        raise ValueError(NOTHING_ON_PLATE)
    if window:
        purges = tower.size(kit["tower"], len(builder.by_filament(solids)[1] or ()), solids[0].bounding_box().size.Z) if kit else None
        bed = nest.bed_of(machine.bed, kit["machine"] if kit else None, purges)
        box = solids[0].bounding_box()
        step = (bed.origin[0] - box.center().X, bed.origin[1] - box.center().Y)
        solids = [moved(solids[0], Pos(*step, -box.min.Z))]
        window = tuple(round(at + step[n % 2], 3) for n, at in enumerate(window))
        piece = tuple(round(at + step[n % 2], 3) for n, at in enumerate((box.min.X, box.min.Y, box.max.X, box.max.Y)))
    else:
        (placed,) = builder.plates(list(enumerate(solids)), machine.bed, front=kit["front"] if kit else 0.0)
        labels = [getattr(s, "label", "") for s in solids]
        solids = [solid for _, solid in placed]
        for solid, label in zip(solids, labels):
            solid.label = label
    heights = pauses(solids)
    own = None if nozzle == finer["size"] else checks.presets(root)[0]
    with tempfile.TemporaryDirectory() as scratch:
        output = pathlib.Path(scratch) / f"{name}_{nozzle or finer['size']}mm_nozzle.3mf"
        by_filament, colors = builder.by_filament(solids)
        if want in ("slice", "closeup"):
            builder.write_3mf(by_filament, output, colors)
            settings, notes = slicing.tuned(solids, machine, own=own)
            if window:
                # A two-nozzle printer refuses two filaments from the command line unless the tower stands where both reach.
                settings = {**settings, **{f"wipe_tower_{axis}": [f"{at:g}"] for axis, at in zip("xy", bed.tower)}}
            return {"bytes": output.read_bytes(), "filename": output.name, "colors": colors, "tuned": {"settings": settings, "notes": notes}, "window": window, "piece": piece}
        builder.write_3mf(by_filament, output, colors, heights)
        finish, note = _print_finish(root, solids, machine, colors, pauses=heights, nozzle=nozzle if nozzle == finer["size"] else None)
        count = f"{len(solids)} {'part' if len(solids) == 1 else 'parts'} for the {nozzle} mm nozzle"
        return {"bytes": output.read_bytes(), "filename": output.name, "note": ", ".join(n for n in (count, note) if n), "finish": finish}


def _bed_glb(placed, rows, tolerance):
    """What stands on one plate, each piece with nodes of its own, so the page knows which
    piece a click is on. See `builder.to_glb` for what the names say."""
    from .color import bodies, seen

    alone = len(rows) == 1
    nodes = {}
    for i, solid in placed:
        progress.say("drawing", rows[i][1]["name"], i + 1, len(rows))
        split = seen(bodies(solid), solid)
        if alone and split is None and (getattr(solid, "_nurb_in_place", None) or inplace.pieces_of(solid)):
            for n, (tint, body) in enumerate(builder._tinted(solid)):
                nodes[f"body-{n}-{tint}"] = [builder.to_mesh(body, tolerance)]
            continue
        for n, (color, body) in enumerate(split or [(None, solid)]):
            # In the color it has in the design. Alone on its plate, it wouldn't know which.
            name = builder.node_name(color or getattr(solid, "_nurb_wears", None), n)
            nodes[name if alone else f"{name}@{rows[i][1]['name']}@{i}"] = [builder.to_mesh(body, tolerance)]
    return builder._nodes_glb(nodes)


def _project_file(**request):
    from . import project_export

    return project_export.build(**request)


def _shapes_in_process(scratch_root, **_):
    """What each fit of this project's system gives and takes, as triangles, for the picture of the whole."""
    from . import goes_on

    root, sources, numbers = systems._here(pathlib.Path(scratch_root))
    system = systems.find(sources, numbers)
    return {"shapes": {name: {side: [part.tolist() for part in found[side]] for side in ("gives", "takes")} for name, fit in (system or {"fits": {}})["fits"].items() for found in [goes_on.pair(fit, root, sources, numbers)]}}


def fit_shapes(database_path, project_id):
    result = _on_worker({"op": "fit_shapes", "scratch_root": None, "database_path": database_path, "project_id": project_id}, 60)
    if result.get("error"):
        raise ValueError(result["error"])
    return result["shapes"]


def _attached_in_process(**request):
    from . import attached

    return attached.run(**request)


def _hand_in_process(**request):
    """A change made by hand on the part. See `hand_plan`."""
    from . import hand_plan

    return hand_plan.run(**request, unwanted=_unwanted)


def _joint_in_process(scratch_root):
    """A way for the pieces of a new system to hold each other. See `pick_joint`."""
    from . import pick_joint

    return pick_joint.drawn(scratch_root)


def _fits_in_process(scratch_root):
    """The shapes of a system by themselves. See `goes_on`."""
    from . import goes_on

    return goes_on.together(scratch_root)


def _base_in_process(scratch_root):
    """A thing somebody has, for the system they want around it. See `around`."""
    from . import around

    return around.drawn(scratch_root)


def _refit_in_process(**request):
    """Prints that somebody has, held against the fit as it is now. See `refit`."""
    from . import refit

    return refit.in_process(**request)


OPS = {"base": _base_in_process, "joint": _joint_in_process, "fits": _fits_in_process, "refit": _refit_in_process, "project_file": _project_file, "build": _build_in_process, "export": _export_in_process, "plate": _plate_in_process, "copies": _copies_in_process, "print": _print_in_process, "hand": _hand_in_process, "attached": _attached_in_process, "fit_shapes": _shapes_in_process}


# In the worker, the way to hand over a shape whose checks have not run yet.
_say_early = None

# In the worker, whether somebody has moved on from the shape being checked. The motion
# check asks it between positions, because it is the one check that can run for seconds.
_unwanted = None

UNWANTED = "a newer size took this one's place"


class Unwanted(ValueError):
    """The build was called off, because a newer size is waiting or somebody stopped it. Nothing was recorded."""


class TooLong(Unwanted):
    """A helper with its one core needed longer than a build may take. Nothing was recorded, and it is for the project's own worker."""


# How long a build that was called off may take to notice, before its worker is stopped.
GRACE = 3


# What the checks of nearly every part load, while nobody asks for anything yet.
SOON = ("scipy.spatial", "nurb.walls", "nurb.skin", "nurb.probe", "nurb.standing", "nurb.reading", "nurb.dimensions", "nurb.known_parts")


def _worker_main(connection):
    """Keep OCCT warm while containing user exits, hangs and kernel crashes.

    The first message names the project this worker is for, and on macOS and Linux the walls
    go up around it before any part runs. Where there are none, the serve's health response
    says so.
    """
    global _say_early, _unwanted, _ask
    # All of it, before any part is known and before the walls go up.
    from . import answers, built_parts, vocabulary  # noqa: F401
    from .assembly import Interrupted, _built
    from nanocct.OSD import OSD_ThreadPool

    for more in SOON:
        if connection.poll():
            break
        importlib.import_module(more)
    gc.collect()
    gc.freeze()  # what was just loaded stays, so nobody looks through it again
    building = False  # only a build has an answer for being called off
    current = [None]  # the nonce of the request being served, stamped on every reply
    say = lambda value: connection.send_bytes(answers.write({**value, "n": current[0]}))  # noqa: E731
    _say_early = lambda shape: say({"early": shape})  # noqa: E731
    called_off = ticket = None

    def _unwanted():
        nonlocal called_off
        while connection.poll():  # nothing else is sent while a build runs
            called_off = connection.recv()["call_off"]
        return called_off == ticket

    def _ask(question):
        nonlocal called_off
        say({"ask": question})
        while "answer" not in (said := connection.recv()):
            called_off = said["call_off"]
        return said["answer"]

    def _heard(what):
        say({"progress": what})
        if building and _unwanted():
            raise Interrupted  # between two parts, so what is built by now is kept

    progress.listener = _heard
    if sandbox.INSIDE in os.environ:
        connection.send_bytes(b"here")
    refused = None
    reports.held = []
    while True:
        try:
            request = connection.recv()
        except EOFError:
            return
        if "room" in request:
            try:
                _move_in(**request["room"])
            except OSError as exc:
                refused = str(exc)
            continue
        if "call_off" in request:
            continue  # the build it was about had already finished
        ticket = request.pop("ticket", None)
        importlib.import_module("nurb.polish").SHARP = built_parts.passing = request.pop("sharp", False)
        current[0] = request.pop("nonce", None)
        op = request.pop("op", "build")
        building = op == "build"
        alone = request.pop("alone", False)  # one of many side by side
        if alone:
            OSD_ThreadPool.DefaultPool_s(1).Init(1)
        sys.modules["nurb.assembly"].share_out = _share_out if building and not alone else None
        try:
            if refused:
                # Fail closed: a worker that could not be walled in runs no part at all.
                raise RuntimeError(refused)
            result = OPS[op](**request)
        except BaseException as exc:
            # A ValueError here is already a sentence for whoever asked; everything
            # else is a fault and says what kind it was.
            said = str(exc) if isinstance(exc, ValueError) else f"{type(exc).__name__}: {exc}"
            if op != "build" and request.get("scratch_root") and reports.system_failed(
                exc, pathlib.Path(request["scratch_root"]) / "parts" / f"{request.get('part_name')}.py"
            ):
                said = failures.FAULT
            result = _empty_result(said if op != "build" else f"{type(exc).__name__}: {exc}")
            if op == "build" and request["scratch_root"] is not None:
                path = pathlib.Path(request["scratch_root"]) / "parts" / f"{request['part_name']}.py"
                result["traceback"] = _user_traceback(exc, path)
        finally:
            if request.get("check_mates"):
                # A disposable family directory is never reused by a later edit.
                for key in list(_built):
                    if key[-1] and pathlib.Path(key[-1]).is_relative_to(request["scratch_root"]):
                        del _built[key]
        if isinstance(result, dict) and reports.held:
            # A copy: a cached result would otherwise carry these into every later hit.
            result, reports.held = {**result, "reports": reports.held}, []
        try:
            say(result)
        except (BrokenPipeError, EOFError, OSError):
            return
        built_parts.keep(_built, _built_now)
        _built_now.clear()
        # A shape that nobody uses any more can be in a ring of Python's, which has no idea how much the kernel holds for it.
        result = request = None
        gc.collect()


def _share_out(root, rec):
    """In the worker: the parts this assembly misses, made by whoever has a hand free, this process included."""
    from . import built_parts
    from .assembly import Interrupted

    assemblies = sys.modules["nurb.assembly"]
    dry = assemblies._missing(rec)
    # What cannot be said in a request, or kept in a file, is made here in its turn.
    pieces = {built_parts.name(key): (key, where, values) for key, (where, values) in dry.missing.items() if built_parts._goes_on_disk(key)}
    hinged = bool(dry.hinges or dry.drive)
    _ask({"crew": [{"file": file, "part_name": where.stem, "overrides": values, "draft": key[3], "hinged": hinged} for file, (key, where, values) in pieces.items()]})
    while True:
        now = _ask({"crew": None})
        left = {pieces[file][1].stem for file in (*now["waiting"], *now["making"], now["take"]) if file in pieces}
        progress.say("updating", None, len(left), len(dry.names))  # which also hears of a build that is called off
        if now["take"] in pieces:
            _, where, values = pieces[now["take"]]
            try:
                _piece(root, where, values, rec.draft, hinged)
            except Interrupted:
                raise
            except Exception:
                break  # it breaks again in its turn, where it is said properly
        elif not left:
            break
        else:
            time.sleep(0.05)


def _piece(root, path, overrides, draft, hinged):
    """One part of an assembly, with everything about it that the assembly will ask for and that nothing around it changes."""
    from . import probe
    from . import features

    assemblies = sys.modules["nurb.assembly"]
    shape = assemblies._build(root, path, overrides, draft)
    if getattr(shape, "_nurb_scene", None) is None and hasattr(shape, "wrapped"):
        whole = assemblies.alone(shape, path, overrides)
        # The assembly asks all of it again, and says what is wrong and how far it is.
        with contextlib.suppress(Exception), progress.heard(lambda what: None), checks.shared_spans():
            builder.glb_with_mesh(whole, 0.1)
            builder.stats(whole)
            features.catalogue(whole)
            found = checks.run(whole, checks.Context())
            probe.report(path.stem, whole, checks.Context(), found)
            if hinged:
                assemblies._Meshes()(shape)
    return shape


def _piece_in_process(scratch_root, part_name, overrides, draft, hinged, **_):
    """In a helper: make one part and write it down. The answer only says that it is over."""
    from . import built_parts

    assemblies = sys.modules["nurb.assembly"]
    root = pathlib.Path(scratch_root).resolve()
    _piece(root, assemblies._sibling(root, part_name), overrides, draft, hinged)
    built_parts.keep(assemblies._built)
    return {"made": part_name, "kept": any(built_parts._file(key).exists() for key in assemblies._built if key[0] == part_name)}


def _job_in_process(**request):
    from . import job_runs

    return job_runs.run_in_process(**request)


OPS["piece"] = _piece_in_process
OPS["job"] = _job_in_process


def _move_in(root, room, fonts):
    """In the worker: settle in one project's folders, and put the walls up around them."""
    from . import built_parts, installed_fonts, measurements

    _engine()  # asks the system for a version, which in a build would count as reading something outside the project
    given = [root, room, f"{room}.trials", f"{room}.settings"]
    work = pathlib.Path(f"{room}.work")
    built_parts.folder = work / ".built"
    # The judgements are shared so the picker reads one per font; the faces drawn with are
    # kept in this worker's own folder, so no other project can plant one for it to draw from.
    installed_fonts.folder = pathlib.Path(fonts)
    installed_fonts.private = work / ".fonts"
    # Copies of nurb's settings, which the serve writes: see `_settings_for`.
    os.environ["XDG_CONFIG_HOME"] = f"{room}.settings"
    # The library itself is out of reach, so nothing here may take it for its home.
    os.environ["NURB_HOME"] = str(work)
    measurements.watch_files(*given, work, fonts, *sandbox.engine(), "/dev")
    sandbox.use_temp(work / ".tmp" / str(os.getpid()))
    os.chdir(work)
    # A kernel crash ends the worker with no traceback. This leaves its stack
    # where the serve reads it after, to say which function it died in.
    faulthandler.enable(open(work / f"{FAULTS}-{os.getpid()}", "w"))
    # Python's own folders are closed for writing, so it would try and fail for every module it loads later.
    sys.dont_write_bytecode = True
    sandbox.confine(read=given, write=[work, fonts])


def _room(root):
    """The scratch path a project's folders are named after, from the folder it builds in.

    Its files are at `<room>`, throwaway copies of them under `<room>.trials`, the settings
    it reads in `<room>.settings`, and what its worker writes in `<room>.work`.
    """
    scratch = pathlib.Path(os.path.realpath(db.home() / "scratch"))
    root = pathlib.Path(os.path.realpath(root))
    if root != scratch and root.is_relative_to(scratch):
        return scratch / root.relative_to(scratch).parts[0].partition(".")[0]
    return scratch / f"folder-{hashlib.sha256(str(root).encode()).hexdigest()[:16]}"


def _own_folder(path):
    """A folder nurb made, and never a link that something put in its place."""
    if path.is_symlink() or path.exists() and not path.is_dir():
        path.unlink()
    path.mkdir(parents=True, exist_ok=True, mode=PRIVATE)


def _settings_for(room):
    """Copy the settings builds are judged by to where the worker may read them. The
    printers' logins stay behind."""
    folder = pathlib.Path(f"{room}.settings") / "nurb"
    _own_folder(folder.parent)
    _own_folder(folder)
    have = {f.name: f for f in checks.global_file().parent.glob("*.toml") if f.name != checks.LOGINS}
    for old in folder.iterdir():
        if old.name not in have:
            patiently(lambda: old.unlink(missing_ok=True))
    for name, file in have.items():
        copy_ = folder / name
        try:
            said = file.read_bytes()
        except OSError:
            continue  # what reads it for the person says so
        if not copy_.is_file() or copy_.read_bytes() != said:
            part = copy_.with_suffix(f".{threading.get_ident()}")
            part.write_bytes(said)
            patiently(lambda: part.replace(copy_))


def _make_room(scratch):
    """Drop the kept parts used longest ago, over every project, and what older versions kept."""
    for old in (scratch / ".built", scratch / ".tmp"):
        if old.is_dir() and not old.is_symlink():
            shutil.rmtree(old, ignore_errors=True)
    kept = []
    for folder in scratch.glob("*.work/.built"):
        if folder.is_symlink() or folder.parent.is_symlink():
            continue
        with contextlib.suppress(OSError):
            kept += [(f.stat(follow_symlinks=False), f) for f in folder.iterdir()]
    left = KEPT_PARTS
    for info, file in sorted(kept, key=lambda k: -k[0].st_mtime):
        left -= info.st_size
        if left < 0:
            with contextlib.suppress(OSError):
                file.unlink()


KEPT_PARTS = 600_000_000  # bytes in all; the biggest assembly measured takes about 80 MB

# What a worker's environment may say. The rest can hold keys that are not a part's to read.
ENVIRONMENT = re.compile(r"HOME|USER|LOGNAME|PATH|LD_LIBRARY_PATH|LANG|LC_\w+|TZ|TMPDIR|VIRTUAL_ENV|PYTHON(?:UTF8|UNBUFFERED|HASHSEED|IOENCODING)|\w+_NUM_THREADS|NURB_SLICER_APPLICATIONS|NURB_SYSTEMS|__CF_USER_TEXT_ENCODING")

# On Linux walls hold no thread that was there before them. numpy starts some as it loads, which is all that a warm worker has.
ONE_THREAD = {"OPENBLAS_NUM_THREADS": "1"} if sys.platform == "linux" else {}


class _Alone:
    """A worker started with a clean environment, with what a `multiprocessing` one answers to.
    That module can only pass its own environment on."""

    def __init__(self, child):
        code = "import sys; from multiprocessing.connection import Connection; from nurb import engine_run; engine_run._worker_main(Connection(int(sys.argv[1])))"
        self.ran = with_engine.start(
            code, str(child.fileno()), alone="-P", pass_fds=(child.fileno(),), stdin=subprocess.DEVNULL, cwd="/",
            env={**{k: v for k, v in os.environ.items() if ENVIRONMENT.fullmatch(k)}, **ONE_THREAD},
        )
        self.pid, self.terminate, self.kill = self.ran.pid, self.ran.terminate, self.ran.kill

    exitcode = property(lambda self: self.ran.poll())

    def is_alive(self):
        return self.ran.poll() is None

    def join(self, timeout=None):
        with contextlib.suppress(subprocess.TimeoutExpired):
            self.ran.wait(timeout)


class _Walled(_Alone):
    """The same inside Windows' walls, which it is in from its first moment (see `appcontainer`)."""

    def __init__(self, child):
        from . import appcontainer

        scratch = pathlib.Path(os.path.realpath(db.home() / "scratch"))
        # Libraries want a home folder that they can look into, and it has no project yet.
        self.home = scratch / HOMES / f"{os.getpid()}-{secrets.token_hex(6)}"
        self.home.mkdir(parents=True)
        self.identity, self.shared = appcontainer.Identity(), []
        try:
            self._begin(child, scratch)
        except OSError:
            self.identity.forget()
            self.gone()
            raise

    def _begin(self, child, scratch):
        from . import appcontainer, installed_fonts

        appcontainer.share(self.home, self.identity, change=True)
        python, extra = appcontainer.python()
        code = "import sys; from multiprocessing.connection import PipeConnection; from nurb import engine_run; engine_run._worker_main(PipeConnection(int(sys.argv[1])))"
        self.ran = appcontainer.Program(
            [python, "-P", "-c", code, str(child.fileno())], self.identity,
            {**{k: v for k, v in os.environ.items() if ENVIRONMENT.fullmatch(k)}, **extra, "SYSTEMROOT": os.environ["SYSTEMROOT"], "USERPROFILE": str(self.home), sandbox.INSIDE: "1", installed_fonts.BROUGHT: str(scratch / BROUGHT)},
            os.environ["SYSTEMROOT"], handles=[child.fileno()], errors=2,
        )
        self.pid, self.terminate, self.kill = self.ran.pid, self.ran.terminate, self.ran.kill

    def settle(self, read, change):
        from . import appcontainer

        self.shared = [*read, *change]
        for folder in self.shared:
            appcontainer.share(folder, self.identity, change=folder in change)

    def gone(self):
        from . import appcontainer

        for folder in self.shared:
            with contextlib.suppress(OSError):
                appcontainer.unshare(folder, self.identity)
        shutil.rmtree(self.home, ignore_errors=True)


HOMES, BROUGHT = ".homes", ".brought-fonts"
WAKES = 60  # seconds a walled worker has to say that it is there, before nurb goes on without walls


def ready_walls():
    """On Windows, as the serve starts: whether there are walls, and what a worker inside them can't fetch itself."""
    if sys.platform != "win32" or not sandbox.walled(wait=True):
        return
    from . import appcontainer, installed_fonts

    scratch = pathlib.Path(os.path.realpath(db.home() / "scratch"))
    for home in (scratch / HOMES).glob("*"):
        if not home.name.startswith(f"{os.getpid()}-"):
            shutil.rmtree(home, ignore_errors=True)
    try:
        installed_fonts.bring(scratch / BROUGHT)
        appcontainer.open_engine([scratch / BROUGHT])
    except OSError as exc:
        print(f"walls: the person's own fonts stay out: {exc}", file=sys.stderr, flush=True)


# The serve is on its way out. The app ends the whole process group at once, workers too, and that is no crash.
CLOSING = threading.Event()


class _EngineWorker:
    """One process that builds one project. Another project gets another, because the walls go
    up once and a part can leave anything behind in memory."""

    def __init__(self, helper=False):
        self.helper = helper  # of another worker, or beside them all: see `crew`
        self.copy = None  # what a helper builds from: (what the project says, the folder)
        self.connection = None
        self.process = None
        self.room = None
        self.busy = False  # with a project's work, so it may not be stopped or given to another
        self.wanted = None  # that project, while this worker has not settled in it yet
        self.ending = False  # stopped on purpose, which is no crash
        self.crew = crew.Crew(lambda: _EngineWorker(helper=True))
        # Which attempt at a size is on the worker, and the ticket that names that run.
        self.trying = (None, 0)
        self.talking = threading.Lock()
        self.stop_by = math.inf  # when a build that was told to stop is stopped for it

    def call_off(self, attempt):
        """Tell the worker that the size it is checking is no longer wanted. A late call about
        a size that is over finds another attempt here, or none, and changes nothing."""
        with self.talking:
            running, ticket = self.trying
            if not attempt or running != attempt:
                return False
            self._call_off(ticket)
            return True

    def _call_off(self, ticket):
        with contextlib.suppress(OSError):
            self.connection.send({"call_off": ticket})

    def _start(self):
        context = multiprocessing.get_context("spawn")
        parent, child = context.Pipe()
        process = None
        if sys.platform != "win32":
            process = _Alone(child)
        elif sandbox.walled(wait=True):
            from . import appcontainer

            try:
                process = _Walled(child)
            except OSError as exc:
                appcontainer.give_up(exc)
        if process is None:
            process = context.Process(target=_worker_main, args=(child,), daemon=True)
            process.start()
            with_engine.hold(process.pid)
        child.close()
        self.connection = parent
        self.process = process

    def end(self):
        """Stop from another thread. Whoever waits for this worker's answer hears that it is gone."""
        self.ending = True
        if self.process is not None:
            self.process.kill()

    def _stop(self):
        self.crew.leave()
        connection, process, room = self.connection, self.process, self.room
        self.connection = self.process = self.room = None
        if connection is not None:
            connection.close()
        if process is None:
            return
        if process.is_alive():
            process.terminate()
            process.join(1)
        if process.is_alive():
            process.kill()
        process.join()
        if isinstance(process, _Walled):
            process.gone()
        if room is not None:
            shutil.rmtree(pathlib.Path(f"{room}.work") / ".tmp" / str(process.pid), ignore_errors=True)

    def _settle(self, root):
        """A worker for the project `root` belongs to, started if this one is another's."""
        room = _room(root)
        if self.process is None or not self.process.is_alive() or self.room not in (None, room):
            self._stop()
            self._start()
        if self.room is None and not self._awake():
            self._stop()
            self._start()
        if self.room is None and sys.platform == "win32" and not isinstance(self.process, _Walled):
            _ask_again(room.name)
        _settings_for(room)
        if self.room is None:
            fonts = room.parent / ".fonts"
            # All of them, because Linux opens a folder that is there and not a name.
            for folder in (room, fonts, pathlib.Path(f"{room}.work"), pathlib.Path(f"{room}.trials")):
                _own_folder(folder)
            _make_room(room.parent)
            if isinstance(self.process, _Walled):
                # A folder outside nurb's own, like the copy that a shared part is made from, has a room of its own beside it.
                own = [] if pathlib.Path(os.path.realpath(root)).is_relative_to(room.parent) else [pathlib.Path(root)]
                # A helper has its copy among the trials. To let it read the project's own folder too would only be in the way of
                # the next build, which writes that folder anew while helpers come and go.
                mine = [] if self.helper else [room]
                self.process.settle(read=[*own, *mine, pathlib.Path(f"{room}.trials"), pathlib.Path(f"{room}.settings")], change=[pathlib.Path(f"{room}.work"), fonts])
            self.connection.send({"room": {"root": str(root), "room": str(room), "fonts": str(fonts)}})
            self.room = room

    def _copy_of(self, database_path, project_id, revision_id):
        """A helper's own copy of the project, written anew only once something in it changed: for a hundred parts that
        takes as long as some of them take to build."""
        conn = db.connect(database_path)
        try:
            conn.execute("BEGIN")  # one look at all of it, whoever writes meanwhile
            if conn.execute("SELECT 1 FROM parts WHERE project_id = ? AND current_revision_id = ?", (project_id, revision_id)).fetchone() is None:
                raise Unwanted(ELSEWHERE)
            says = project_id, materialize.digest(conn, project_id)
            if self.copy is None or self.copy[0] != says:
                self._drop_copy()
                folder = materialize.trial_folder(project_id)
                self.copy = None, folder  # until all of it is there
                materialize.materialize(conn, project_id, into=folder.name)
                self.copy = says, folder
            return self.copy[1].name
        finally:
            conn.close()

    def _drop_copy(self):
        copied, self.copy = self.copy, None
        if copied:
            with contextlib.suppress(OSError):
                copied[1].cleanup()

    def _awake(self):
        """Whether a worker inside Windows' walls says that it is there, before it hears of any design. One that doesn't is the last."""
        if not isinstance(self.process, _Walled):
            return True
        from . import appcontainer

        try:
            if self.connection.poll(WAKES):
                self.connection.recv_bytes(100)
                return True
            why = "it never answered"
        except (EOFError, OSError) as exc:
            why = f"it ended: {type(exc).__name__}"
        if not self.ending:
            appcontainer.give_up(why)
        return False

    def _faults(self):
        """The stack a crashed worker left, if it left one."""
        try:
            path = pathlib.Path(f"{self.room}.work") / f"{FAULTS}-{self.process.pid}"
            with open(os.open(path, os.O_RDONLY | getattr(os, "O_NOFOLLOW", 0)), errors="replace") as said:
                return said.read(1_000_000)
        except (OSError, TypeError):
            return ""

    def run(self, request, timeout):
        # The parent materializes the project so the worker does not need a database
        # connection. OS restrictions on part code are reported by sandbox.capabilities.
        from . import answers

        revision_id = request.pop("revision_id", None)
        on_shape = request.pop("on_shape", None)
        on_progress = request.pop("on_progress", None)
        attempt = request.pop("attempt", None)
        hushed = request.pop("quiet", False)
        if request.get("database_path") is not None:
            try:
                database_path = request.pop("database_path")
                request["scratch_root"] = str(self._copy_of(database_path, request["project_id"], revision_id) if self.helper else _root_for(None, database_path, request["project_id"], revision_id))
                if revision_id and request.get("part_name"):
                    # It waited for its turn, and nurb or the person can have named the design meanwhile.
                    request["part_name"] = _name_now(database_path, request["project_id"], revision_id)
                    if request["part_name"] is None:
                        return {**_empty_result(ELSEWHERE), "unwanted": True}
                # Override only this fresh scratch copy. The worker may have read-only access.
                config = request.pop("export_config", None)
                if config is not None:
                    (pathlib.Path(request["scratch_root"]) / "printer.toml").write_text(config, encoding="utf-8")
            except HeldOpen:
                return _empty_result(failures.HELD)
            except Unwanted as exc:
                return {**_empty_result(str(exc)), "unwanted": True}
            except ValueError as exc:
                return _empty_result(str(exc))
            except Exception as exc:  # never the design's fault, so it must not read like one
                print(f"  could not write the project out: {type(exc).__name__}: {exc}", file=sys.stderr, flush=True)
                return _empty_result(f"{failures.OURS}\n{type(exc).__name__}: {exc}" if request.get("op", "build") == "build" else failures.FAULT)
        # Its real path: the walls know no other, and inside them a link above it, like somebody's own ~/.config, can't be read.
        root, kits = os.path.realpath(request["scratch_root"]), []
        request["scratch_root"] = root
        try:
            self._settle(root)
            if self.ending:  # told to stop while it started
                self._stop()
                return _empty_result(UNWANTED)
            if CLOSING.is_set():
                self._stop()
                return {**_empty_result(UNWANTED), "unwanted": True}
            if self.helper:
                crew.lower(self.process)
            else:
                self.hush(hushed)
            nonce = secrets.token_hex(8)
            with self.talking:
                self.trying, self.stop_by = (attempt, self.trying[1] + 1), math.inf
                if attempt and attempt in _STOPPED:  # while the worker was starting
                    return {**_empty_result(UNWANTED), "unwanted": True}
                self.connection.send({**request, "ticket": self.trying[1], "nonce": nonce})
            deadline = time.monotonic() + timeout
            late = _empty_result(f"build exceeded the {timeout:g} second deadline; simplify the part and try again", timed_out=True)
            asked = request.get("op", "build") != "build"
            while True:
                now = time.monotonic()
                if now >= self.stop_by:
                    self._stop()
                    return {**_empty_result(UNWANTED), "unwanted": True}
                if now >= deadline:
                    if asked:
                        self._stop()
                        return late
                    # Asked first: a worker that is stopped forgets every part it built.
                    asked, deadline = True, now + GRACE
                    with self.talking:
                        self._call_off(self.trying[1])
                if not self.connection.poll(max(0, min(deadline - now, self.stop_by - now, 0.5))):
                    # On Windows the pipe stays open when a process is ended before it took over its end of it.
                    if self.process is None or not self.process.is_alive() and not self.connection.poll(0):
                        raise EOFError
                    continue
                result = answers.read(self.connection.recv_bytes())
                if not isinstance(result, dict) or result.get("n") != nonce:
                    # Not this request's reply: a build tried to slip an extra one onto the
                    # pipe. Its nonce cannot match, so drop it and keep reading this one's.
                    continue
                if "ask" in result:
                    if "crew" in result["ask"]:
                        # Only a build has parts to give out, never a helper: a part's own code can ask here too.
                        said = request.get("op", "build") == "build" and not self.helper and self._crewed(root, result["ask"]["crew"])
                    else:
                        said = self._answer(root, request.get("target"), result["ask"], kits)
                    with self.talking:
                        self.connection.send({"answer": said})
                    continue
                if "progress" in result:
                    if on_progress:
                        on_progress(result["progress"])
                    continue
                if "early" in result:
                    if on_shape:
                        on_shape(result["early"])
                    continue
                break
            result.pop("n", None)
            if result.get("unwanted") and asked:
                return late
            answers.say_reports(result.pop("reports", []))
            if request.get("sharp"):
                self._stop()  # what it remembers has no edges done
            return answers.checked(result, kits)
        except answers.Garbled as exc:
            self._stop()
            return _empty_result(str(exc))
        except HeldOpen:  # the settings it reads, before it had anything to do
            self._stop()
            return _empty_result(failures.HELD)
        except (BrokenPipeError, EOFError, OSError):
            process, dump, exitcode = self.process, "", None
            if process is not None:
                process.join(1)
                dump = self._faults()
                # Before `_stop`, which ends one that still runs, and would make that its reason.
                exitcode = process.exitcode
            self._stop()
            # Somebody ended it. The word that the serve goes too can come a moment later, because both got the signal at once.
            told = exitcode == -signal.SIGTERM
            if self.helper and self.ending or CLOSING.wait(1 if told else 0):
                return {**_empty_result(UNWANTED), "unwanted": True}
            found = reports.crash_site(dump, _room(root).parent)
            if found["nurb"] == "nurb.polish.lands" and not request.get("sharp") and not self.ending:
                # polish() tries edges that may not work, and leaves out those that don't. This one took the process along.
                return self.run({**request, "sharp": True, "on_shape": on_shape, "on_progress": on_progress, "attempt": attempt, "quiet": hushed}, deadline - time.monotonic())
            if not self.ending and not told:
                reports.worker_crashed(found, exitcode)
            where = f" in {found['build123d']}, on {found['part']}. The kernel can't do what that line asks, so change its size or its edges" if found["build123d"] and found["part"] else ""
            return _empty_result(f"the CAD engine stopped during the build (exit code {exitcode}){where}")
        finally:
            self.crew.rest()
            with self.talking:
                self.trying = (None, self.trying[1])

    def hush(self, on):
        """Work only when nothing else on this computer wants to, or like anything else again."""
        crew.quiet(self.process, on)
        self.crew.hush(on)

    def _crewed(self, root, missing):
        """The parts the worker says it misses, for its helpers, or what is next for the worker itself."""
        from . import answers

        if missing is None:
            return self.crew.next()
        pieces = answers.pieces(missing, pathlib.Path(root))
        most = crew.size() if len(pieces) >= crew.FEWEST else 0
        # Without a helper the worker makes them all, from the folder it is in.
        folder = crew.Copy(root, f"{self.room}.trials", len(pieces)) if most or pieces and self.crew.helpers else None
        self.crew.want([{"op": "piece", "alone": True, "scratch_root": folder and folder.path, "folder": folder, **one} for one in pieces], most)
        return True

    def _answer(self, root, target, question, kits):
        """What the worker asked about the slicer. The profiles themselves stay here, and it
        gets a number to name them by."""
        from . import answers

        material, materials = question.get("material"), question.get("materials")
        for name in (material, *(materials or ())):
            if name is not None and not (isinstance(name, str) and answers.MATERIAL.fullmatch(name)):
                return None, f"{name!r} is not a material"
        nozzle = question.get("nozzle")
        if nozzle is not None and nozzle not in checks.NOZZLES:
            return None, "That is not a nozzle size."
        said, why = _slicer_here(root, material, target, materials, nozzle)
        if said is None:
            return None, why
        kits.append(said["kit"])
        return {**said, "kit": len(kits) - 1}, None


# The worker for the project in hand. A few others, for projects opened lately, stay warm
# in `_PARKED` (room -> worker) so going back to one does not pay to start it again. Each project has
# a line of its own (`_LINES`), so nothing in one ever waits for another. `_WORKER_LOCK` is held only
# to say which worker is whose.
_WORKER = _EngineWorker()
_WORKER_LOCK = threading.Lock()
_PARKED = collections.OrderedDict()  # room(str) -> _EngineWorker, least recent first
_USED = {}  # room(str) -> monotonic time last in hand, for the idle reaper

WARM_WORKERS = 3  # projects kept warm at once, counting the one in hand
# How long one waits for somebody to come back: two chats can build in two projects by turns. Longer buys little, because a
# page that opens starts a worker ahead, which is there in half a second and finds every solid on disk.
IDLE_SECONDS = 60


def _request_room(request):
    """Which project's worker a request wants, worked out without writing anything out."""
    scratch_root = request.get("scratch_root")
    if scratch_root is not None:
        return str(_room(scratch_root))
    project_id = request.get("project_id")
    if request.get("database_path") and project_id:
        # The build will materialize to scratch/<project_id>; name its room from that.
        return str(_room(db.home() / "scratch" / project_id))
    return None


def _drop_worker(room):
    worker = _PARKED.pop(room, None)
    _USED.pop(room, None)
    if worker is not None:
        worker._stop()


def _trim():
    """Drop the oldest of the warm ones, until at most WARM_WORKERS remain (the one in hand included)."""
    for room in [r for r in _PARKED if not _busy(_PARKED[r])][: max(0, len(_PARKED) + 1 - WARM_WORKERS)]:
        _drop_worker(room)


def _busy(worker):
    return getattr(worker, "busy", False)


def _activate(room):
    """Make `_WORKER` the worker for `room`, parking the one in hand so it stays warm, or goes on with
    what it is at. Called holding `_WORKER_LOCK`."""
    global _WORKER
    if room is None:
        return  # nothing to route by; the current worker will settle on whatever runs
    _start_reaper()
    _USED[room] = time.monotonic()
    current = _WORKER
    here = getattr(current, "room", None) or getattr(current, "wanted", None)
    if here is not None and str(here) == room:
        return  # already the project in hand
    if here is not None and (_busy(current) or getattr(current, "process", None) is not None and current.process.is_alive()):
        _PARKED[str(here)] = current
        _PARKED.move_to_end(str(here))
        _USED[str(here)] = time.monotonic()
    warm = _PARKED.pop(room, None)
    if warm is not None and warm.process is not None and warm.process.is_alive():
        # A spare the viewer warmed but never settled is no longer needed.
        if here is None and getattr(current, "process", None) is not None and current.process.is_alive() and current is not warm:
            current._stop()
        _WORKER = warm
    elif here is None and not _busy(current):
        _WORKER = current  # an unsettled worker (or a spare) takes this project
    else:
        if warm is not None:
            warm._stop()
        _WORKER = _EngineWorker()
    _trim()


def _stop_all():
    """Stop the worker in hand and every warm one. For shutdown and between tests."""
    global _WORKER
    for room in list(_PARKED):
        _drop_worker(room)
    for worker in list(_BESIDE):
        worker.end()
    stop = getattr(_WORKER, "_stop", None)
    if stop is not None:
        stop()


_REAPER = None
_REAPER_LOCK = threading.Lock()


def _start_reaper():
    global _REAPER
    if _REAPER is not None:
        return
    with _REAPER_LOCK:
        if _REAPER is None:
            _REAPER = threading.Thread(target=_reap_idle, name="worker-reaper", daemon=True)
            _REAPER.start()


def _reap_idle():
    while True:
        time.sleep(IDLE_SECONDS / 4)
        if not _WORKER_LOCK.acquire(blocking=False):
            continue  # a build holds it; the workers are not idle, try again later
        try:
            now = time.monotonic()
            for room in [r for r in _PARKED if not _busy(_PARKED[r]) and now - _USED.get(r, now) > IDLE_SECONDS]:
                _drop_worker(room)
        finally:
            _WORKER_LOCK.release()

# The serve's store lock, while this thread holds it. A build is a round trip to the
# worker that can take minutes, and held through it the lock froze every read the app
# makes: the rail, the part page, the chat. So the slow waits let it go, the way a
# slice and a download already do (issue #296), and take it back before touching the
# store again. Writes stay one at a time; only the wait is shared.
_store = threading.local()


@contextlib.contextmanager
def holding(lock):
    """Mark `lock`, already acquired by this thread, as the store lock that slow
    worker waits may release."""
    before, _store.lock = getattr(_store, "lock", None), lock
    try:
        yield
    finally:
        _store.lock = before


@contextlib.contextmanager
def store_released():
    """Let go of the store lock, when this thread holds one, for a wait that touches
    no connection. A wait for another build of the same revision counts: that build
    takes the lock back to record its run."""
    lock = getattr(_store, "lock", None)
    if lock is None:
        yield
        return
    _store.lock = None
    lock.release()
    try:
        yield
    finally:
        lock.acquire()
        _store.lock = lock


@contextlib.contextmanager
def _taken(lock):
    """`lock`, waited for with the store lock let go."""
    with store_released():
        lock.acquire()
    try:
        yield
    finally:
        lock.release()


class NeedsApproval(ValueError):
    """A build of someone else's code that the person has not said yes to yet."""


def ask_first():
    """The refusal, in words for an agent. Said anew each time, because walls can come and go."""
    reach = "where nurb keeps it away from the person's files and the internet" if sandbox.walled() else "with the person's access to their files"
    return NeedsApproval(f"this part came from someone else, and building it runs their code on this computer, {reach}. The person has to press Trust and build in the app first.")


def needs_approval(conn, project_id):
    """True while a project that arrived with someone else's code waits for the person
    to say yes. A part the person made, and anything their own agent writes, never waits:
    the flag is set only where someone else's code comes in (a shared link, an import, a
    published project). One opened with a click waits only where no walls stand around it."""
    row = conn.execute("SELECT needs_approval FROM projects WHERE id = ?", (project_id,)).fetchone()
    return bool(row and row[0]) and not (row[0] == db.ONLY_BEHIND_WALLS and sandbox.walled("part"))


def _ask_again(project_id):
    """On Windows the walls can go while a worker starts, under a build that was let through because of them."""
    conn = db.connect()
    try:
        if needs_approval(conn, project_id):
            raise ask_first()
    finally:
        conn.close()


def _check_approved(request):
    # Here because every way of running a part's code (build, export, slice, plate,
    # picture) passes through this one call.
    if not request.get("database_path") or not request.get("project_id"):
        return
    conn = sqlite3.connect(request["database_path"])
    try:
        if needs_approval(conn, request["project_id"]):
            raise ask_first()
    finally:
        conn.close()


def warm(project_id=None):
    """Start importing the kernel as the viewer opens a stored part. Never run
    part code or wait behind an active build just to show existing geometry.
    With `project_id`, a project that has no worker yet gets one to take even while the one in hand is another's."""
    global _WORKER
    if not _WORKER_LOCK.acquire(blocking=False):
        return
    try:
        here = getattr(_WORKER, "room", None) or getattr(_WORKER, "wanted", None)
        room = project_id and str(_room(db.home() / "scratch" / project_id))
        if room and here is not None and room not in (str(here), *_PARKED) and crew.memory()[1] >= crew.TIGHT:
            _PARKED[str(here)], _USED[str(here)] = _WORKER, time.monotonic()
            _WORKER = _EngineWorker()
        if _WORKER.process is None and not _busy(_WORKER):  # a busy one is about to start by itself
            _WORKER._start()
    except (OSError, RuntimeError) as exc:
        # The next build can retry. A failed start must not hide a saved model.
        print(f"  could not start the build worker early: {exc}", file=sys.stderr, flush=True)
    finally:
        _WORKER_LOCK.release()


# What the engine is doing for each part somebody waits on, by (project, part name), for
# the page: see `progress`. Gone when the work is.
PROGRESS = {}
# The name of the part each project's worker is on, for whoever waits behind it.
_ON_IT = {}


def _telling(request):
    """Tells the pages what this request's work is up to, no more often than an eye can follow."""
    who = request.get("project_id"), request.get("part_name")
    if not all(who):
        return lambda what: None
    said = [None, 0.0]

    def tell(what):
        now = time.monotonic()
        # A count that got to 0 is the last word on it, and nothing may come after it for a while.
        if what and what["done"] != 0 and said[0] == what["doing"] and now - said[1] < 0.1:
            return
        said[:] = what and what["doing"], now
        if what:
            PROGRESS[who] = what
        elif PROGRESS.pop(who, None) is None:
            return  # over before there was anything to say
        db.changed("progress", who[1], who[0])

    return tell


# Each project's line for its worker, by room. What people wait for goes before what nurb does by itself:
# `_ASKED` counts the first, `_OWN` has the attempt nurb is on by itself, and `own_work` marks its thread.
_LINES = collections.defaultdict(threading.Lock)
_ASKED = collections.Counter()
_ASKED_LOCK = threading.Lock()
_OWN = {}
_mine = threading.local()
# Attempts somebody stopped, for one that is still waiting in line.
_STOPPED = collections.deque(maxlen=64)


@contextlib.contextmanager
def own_work():
    """nurb builds something by itself on this thread, and steps aside when somebody asks for something."""
    _mine.on = True
    try:
        yield
    finally:
        _mine.on = False


# The workers that build whole parts ahead of time, beside the one that each project has.
_BESIDE = set()


@contextlib.contextmanager
def beside():
    """A worker for this thread alone, so what it builds waits for nobody and nobody waits for it. It has one core, goes
    after everybody else, and works in a copy of the project, because the next build writes the real folder anew."""
    worker = _mine.beside = _EngineWorker(helper=True)
    _BESIDE.add(worker)
    crew.hired(worker)
    try:
        yield
    finally:
        _mine.beside = None
        _BESIDE.discard(worker)
        worker._stop()
        worker._drop_copy()
        crew.gone(worker)


def asked():
    """Whether anybody waits for a build right now."""
    return any(_ASKED.values())


@contextlib.contextmanager
def _in_line(room, attempt=None, until=math.inf, wait=lambda: None, ahead=False):
    """The project's worker, held for its own use, or None when `until` came first. Raises Unwanted for an attempt
    that was stopped before its turn. `ahead` is work ahead of time: see `warm_open`."""
    own, line, worker = getattr(_mine, "on", False), _LINES[room], None
    if not own:
        with _ASKED_LOCK:
            _ASKED[room] += 1
    try:
        while worker is None:
            if attempt and attempt in _STOPPED:
                raise Unwanted(UNWANTED)
            left = until - time.monotonic()
            if left <= 0:
                break
            if own and _ASKED[room]:
                time.sleep(0.05)
                continue
            if not line.acquire(blocking=False):
                # Getting an assembly ready can wait for everything else, nurb's own work too.
                if room in _OWN and (not own or not ahead and _OWN[room][1]):
                    call_off(_OWN[room][0])
                wait()
                if not line.acquire(timeout=min(left, 0.1)):
                    continue
            if own:
                _OWN[room] = attempt, ahead
            if own and _ASKED[room] or not _WORKER_LOCK.acquire(timeout=max(0, min(left, 60))):  # somebody came in between
                _OWN.pop(room, None)
                line.release()
                continue
            try:
                _activate(room)
                worker = _WORKER
                worker.busy, worker.wanted = True, room
            finally:
                _WORKER_LOCK.release()
                if worker is None:
                    line.release()
        yield worker
    finally:
        if worker is not None:
            worker.busy, worker.wanted = False, None
            if own:
                _OWN.pop(room, None)
            line.release()
        if not own:
            with _ASKED_LOCK:
                _ASKED[room] -= 1


@contextlib.contextmanager
def _worker_for(request):
    """The worker, once it is free: `run` for this request, which tells the pages how it goes."""
    tell = _telling(request) if not request.get("quiet") else lambda what: None
    if worker := getattr(_mine, "beside", None):
        def run(timeout):
            result = worker.run({**request, "alone": True, "on_progress": tell}, timeout)
            if result.get("timed_out"):
                raise TooLong(result["error"])
            return result

        with store_released():
            try:
                yield run
            finally:
                tell(None)
        return
    room = _request_room(request)

    def wait():
        if (request.get("project_id"), request.get("part_name")) not in PROGRESS:  # or it is this part that is being worked on
            tell({"doing": "waiting", "name": _ON_IT.get(room), "done": None, "total": None})

    with store_released():
        try:
            with _in_line(room, request.get("attempt"), wait=wait, ahead=bool(request.get("quiet"))) as worker:
                _ON_IT[room] = request.get("part_name")
                try:
                    if getattr(worker, "process", None) is None or not worker.process.is_alive():
                        tell({"doing": "starting", "name": None, "done": None, "total": None})
                    yield lambda timeout: worker.run({**request, "on_progress": tell}, timeout)
                finally:
                    _ON_IT.pop(room, None)
        finally:
            tell(None)


def _on_worker(request, timeout):
    _check_approved(request)
    with _worker_for(request) as run:
        return run(timeout)


def call_off(attempt):
    """Nobody waits for this attempt any more. A share, a download or a saved build goes on."""
    return bool(_workers_on(attempt))


def _workers_on(attempt):
    """More than one for a change that many parts are checked for, see `family`."""
    with contextlib.suppress(RuntimeError):  # the parked ones changed under this, and whoever waits asks again
        found = [w for w in (_WORKER, *_PARKED.values(), *_BESIDE) if w.call_off(attempt)]
        for worker in found:
            worker.hush(False)  # somebody waits for it to end now
        return found
    return []


def stop(attempt):
    """Somebody stopped this attempt: it ends now, or before it begins."""
    _STOPPED.append(attempt)
    for worker in _workers_on(attempt):
        worker.stop_by = time.monotonic() + GRACE


def trial_build(root, name, values, measure, deadline, cancelled, *, check_mates=False, comparison=False, project_id=None,
                attempt=None, on_shape=None):
    """A pre-approved scratch copy. Time in the build queue counts against the trial. With `project_id` the page
    of that part hears how it goes. `attempt` and `on_shape` are as for a build. On a thread with a worker of its own
    (`beside`) it waits in no queue."""
    request = dict(scratch_root=str(root), part_name=name, overrides=values, measure=measure,
                   check_mates=check_mates, comparison=comparison, project_id=project_id, attempt=attempt,
                   early=on_shape is not None, on_shape=on_shape)
    tell = _telling(request)
    room = _request_room(request)
    own = getattr(_mine, "beside", None)
    with store_released(), contextlib.nullcontext(own) if own else _in_line(room, attempt, deadline) as worker:
        remaining = deadline - time.monotonic()
        if worker is None or remaining <= 0 or cancelled():
            return None
        try:
            if not own:
                _ON_IT[room] = name
            return worker.run({**request, "on_progress": tell, **({"alone": True} if own else {})}, remaining)
        finally:
            if not own:
                _ON_IT.pop(room, None)
            tell(None)


# How long nurb looks for a safe place for a change made by hand, and how long it then checks it.
HAND_SECONDS = 45


# Parts whose own source did not change but whose build is out of date, because a
# shared file they import did. The serve's background builder works through them.
_REBUILD = []
_REBUILD_LOCK = threading.Lock()


def by_hand(conn, part, step, seconds=HAND_SECONDS, attempt=None, **asked):
    """One step of a change made by hand on a part: see `hand_plan`. Its answer, or `refused` with why not."""
    if needs_approval(conn, part["project_id"]):
        raise ask_first()
    with materialize.trial_folder(part["project_id"]) as folder:
        root = materialize.materialize(conn, part["project_id"], into=folder)
        with _worker_for(dict(op="hand", scratch_root=str(root), step=step, seconds=seconds, attempt=attempt, **asked)) as run:
            # The worker keeps its own time. This only catches a kernel that hangs.
            result = run(seconds + 20)
    if "part" in result or "refused" in result:
        return result
    if result.get("timed_out"):
        return {"refused": "This part takes too long to build for nurb to find a safe place in its design."}
    return {"refused": "nurb could not work this one out."}


def want_rebuild(part_ids, project_id):
    """Queue parts for the background builder, and wake it."""
    with _REBUILD_LOCK:
        for part_id in part_ids:
            if part_id not in _REBUILD:
                _REBUILD.append(part_id)
    if part_ids:
        db.changed("part", part_ids[0], project_id)


def rebuild_fastened(conn):
    """Queue every part that has placed hardware, after the saved hardware changed: its
    pockets were cut for the old sizes, and a result that outlived them is worse than none."""
    rows = conn.execute(
        "SELECT DISTINCT p.id, p.project_id FROM parts p JOIN part_revisions r ON r.part_id = p.id"
        " JOIN build_runs b ON b.revision_id = r.id WHERE p.archived = 0 AND b.stats LIKE '%\"hardware\"%'"
    ).fetchall()
    for project_id in {row["project_id"] for row in rows}:
        want_rebuild([row["id"] for row in rows if row["project_id"] == project_id], project_id)


def rebuild_refused(conn):
    """Queue every part 1.43.0 could not build on a Mac with a connected printer: it asked for
    the printer's login, which the build worker may not read. And every one that was being built when
    nurb was closed, which counted as failed up to 1.55.0. Nothing was wrong with them."""
    rows = conn.execute(
        "SELECT p.id, p.project_id FROM parts p JOIN build_runs b ON b.id ="
        " (SELECT id FROM build_runs WHERE revision_id = p.current_revision_id ORDER BY started_at DESC LIMIT 1)"
        " WHERE p.archived = 0 AND b.status = 'error'"
        " AND (instr(b.error, 'PermissionError') AND instr(b.error, ?) OR instr(b.error, '(exit code -15)'))",
        (checks.LOGINS,),
    ).fetchall()
    for row in rows:
        want_rebuild([row["id"]], row["project_id"])


def rebuild_still(conn):
    """Queue every assembly whose drive() an older nurb dropped without a word: a stand-in that
    moved, or more than 4096 poses. A build from this one always has the motion or says why not."""
    rows = conn.execute(
        "SELECT p.id, p.project_id FROM parts p JOIN part_revisions r ON r.id = p.current_revision_id"
        " JOIN build_runs b ON b.id = (SELECT id FROM build_runs WHERE revision_id = r.id ORDER BY started_at DESC LIMIT 1)"
        " WHERE p.archived = 0 AND b.status = 'ok' AND instr(r.source, '@assembly') AND instr(r.source, 'drive(')"
        " AND NOT instr(b.stats, '\"_motion\"') AND NOT instr(b.stats, '\"_still\"')",
    ).fetchall()
    for row in rows:
        want_rebuild([row["id"]], row["project_id"])


# The assembly somebody has open, to have its parts at hand before the first change, and what was warmed last.
_open_part = None
_looked_at = None  # the part somebody opened last
_warmed = None
_missed = None  # the last one that came to nothing: (part, the key of its build, why)
_opened = threading.Event()


# What storing a build adds to it, and how long it took.
NOT_SAID = ("ms", "_build_key", "_shape", "_card", "_request", "_review", "render_error")


def _same(stored, result):
    """Whether two builds say the same of everything, but for how long they took and what storing one adds to it."""
    said = lambda one: json.dumps([  # noqa: E731
        one["findings"], one["params"], one["inspect"],
        {k: v for k, v in one["stats"].items() if k not in NOT_SAID}], sort_keys=True)
    return stored["glb_bytes"] == result["glb_bytes"] and said(stored) == said(result)


def want_warm(part_id):
    global _open_part, _looked_at
    _open_part = _looked_at = part_id
    _opened.set()


def keep_warm(stop):
    """Gets whatever assembly was opened last ready, on a thread of its own, so nothing nurb builds waits behind it."""
    conn = db.connect()
    try:
        while not stop.is_set():
            # One that waits for memory is tried again while nobody opens another.
            if not _opened.wait(20 if _open_part else 1) and not _open_part:
                continue
            _opened.clear()
            try:
                while warm_open(conn) and not stop.is_set():
                    pass
            except Exception as exc:
                print(f"  could not get the open part ready: {exc}", file=sys.stderr, flush=True)
    finally:
        conn.close()


def warm_open(conn):
    """Build the open assembly as it stands, for what the worker remembers of it. After an update or a start of the app
    that is all of its parts, and the first change waited for them. It takes only what nobody else wants of the
    computer and steps aside for whatever somebody asks. True when there may be more to do.

    What it comes to is also what this nurb says of the design. An older one may have known less, so when the two differ
    the new answer takes the place of the old one: see `_say_again`.

    A build that comes to nothing is tried once more. The design did build before, so the reason can be a passing one,
    and otherwise the older nurb's answer would stay on the page until something changes."""
    global _open_part, _warmed, _missed
    part_id, _open_part = _open_part, None
    row = part_id and conn.execute(
        "SELECT p.*, r.source FROM parts p JOIN part_revisions r ON r.id = p.current_revision_id WHERE p.id = ? AND p.archived = 0", (part_id,)).fetchone()
    if not row or "@assembly" not in (row["source"] or "") or needs_approval(conn, row["project_id"]):
        return False
    run = db.latest_run(conn, part_id, summary=True)
    if run is None or run["status"] != "ok":
        return False
    room = str(_room(db.home() / "scratch" / row["project_id"]))

    def there():
        worker = _WORKER if str(getattr(_WORKER, "room", None)) == room else _PARKED.get(room)
        return room, getattr(getattr(worker, "process", None), "pid", None), run["revision_id"], run["overrides"]

    if there() == _warmed:
        return False
    overrides = json.loads(run["overrides"]) or None
    key = _key_now(conn, row, overrides)
    if crew.memory()[1] < crew.TIGHT:
        if json.loads(run["stats"]).get("_build_key") != key:
            _open_part = _open_part or part_id
        return False
    with own_work():
        result, stands = _build_as_now(conn, row, run, overrides, key, quiet=True)
    if result.get("unwanted"):
        _open_part = _open_part or part_id  # again, once nobody waits
        return True
    if stands is None and not _imports_cad(conn, row["project_id"]) and (_missed or ())[:2] != (part_id, key):
        why = (result["error"] or "").strip().splitlines()[-1:] or [f["message"] for f in result["findings"] if f["rule"] == "check"]
        _missed = part_id, key, why[0] if why else "it read a file outside the project" if result.get("outside") else "the design changed meanwhile"
        print(f"  the open part came to nothing ahead of time, so once more: {_missed[2]}", file=sys.stderr, flush=True)
        _open_part = _open_part or part_id
        return True
    _warmed = there()
    return True


def as_now(conn, part_id, run):
    """(the build that stands for this one now, the error when there is none). An update of nurb, the printer's settings
    and another part in the project all make a build of the very same design count no more. So it is built again here, for
    somebody who waits for it. A design that changed itself is left as it is."""
    row = _part_row(conn, part_id)
    newest = db.latest_ok_run(conn, part_id)
    if newest is not None and (newest["revision_id"], newest["overrides"]) == (run["revision_id"], run["overrides"]):
        run = newest  # somebody else may have seen to it meanwhile
    overrides = json.loads(run["overrides"]) or None
    key = _key_now(conn, row, overrides)
    if run["revision_id"] != row["current_revision_id"] or json.loads(run["stats"]).get("_build_key", key) == key:
        return run, None
    result, stands = _build_as_now(conn, row, run, overrides, key)
    if result["glb_bytes"] is None:
        return None, result["error"]
    return conn.execute("SELECT * FROM build_runs WHERE id = ?", (stands or run["id"],)).fetchone(), None


def _build_as_now(conn, row, run, overrides, key, quiet=False):
    """Build what a stored run is of once more: (the result, the id of the run that stands for it now). No id when it
    doesn't build, or when something changed meanwhile."""
    plan = requirements.snapshot(conn, row, overrides)
    result = _on_worker(dict(op="build", scratch_root=None, database_path=conn.execute("PRAGMA database_list").fetchone()["file"],
                             project_id=row["project_id"], part_name=row["name"], revision_id=row["current_revision_id"], overrides=overrides,
                             measure=bool(plan and "revision" in plan), quiet=quiet, attempt=db.new_id()), BUILD_TIMEOUT_SECONDS)
    if result.get("unwanted") or result["glb_bytes"] is None:
        return result, None
    stored = conn.execute("SELECT * FROM build_runs WHERE id = ?", (run["id"],)).fetchone()
    # What somebody waits for can be the last one that built, with a failure after it.
    now = db.latest_run(conn, row["id"], summary=True) if quiet else db.latest_ok_run(conn, row["id"])
    if (stored is None or now["id"] != stored["id"] or stored["revision_id"] != _part_row(conn, row["id"])["current_revision_id"]
            or _key_now(conn, row, overrides) != key):
        return result, None
    if not _reusable(conn, row, result):
        # Nothing may stand in for it later, so it is only stored for somebody who waits.
        return result, None if quiet else _say_again(conn, row, stored, result, overrides, plan)
    if _same(_result_of(stored), result):
        # Another nurb stored it, and this one comes to the same. So it stands for a build of this one from now on.
        _name_build(conn, row, result, overrides, key)
        with db.transaction(conn):
            conn.execute("UPDATE build_runs SET stats=json_set(stats, '$._build_key', ?, '$._shape', ?, '$._card', ?) WHERE id=?", (key, result["stats"]["_shape"], result["stats"]["_card"], stored["id"]))
        return result, stored["id"]
    if json.loads(stored["stats"]).get("_build_key") != key:
        _name_build(conn, row, result, overrides, key)
        return result, _say_again(conn, row, stored, result, overrides, plan)
    return result, stored["id"]


def _say_again(conn, row, stored, result, overrides, plan):
    """Put what this nurb says of a design in the place of what an older one said, with nothing else looking changed: no
    new revision, the time it was built, and its price while the triangles are the same. Where the whole picture is the
    same the page goes on showing the one it has. The old answer stays, because a card in the chat can be about it."""
    was, stats = json.loads(stored["stats"]), result["stats"]
    stats["_again"] = [*was.get("_again", []), stored["id"]][-20:]
    if "_typed" in was:
        stats["_typed"] = was["_typed"]
    if stored["glb"] == result["glb_bytes"]:
        stats["_drawn_as"] = was.get("_drawn_as", stored["id"])
        result["render"] = stored["render"]
    if _triangles(stored["glb"]) == _triangles(result["glb_bytes"]):
        result["slice"] = stored["slice"]
    began, ended = stored["started_at"], stored["finished_at"]
    from . import mcp_server

    if mcp_server._measurement_stale(conn, row["project_id"], row, began):
        began, ended = db.now(), None  # it was out of date for another reason too, which this build has seen to
    else:
        began = (datetime.datetime.fromisoformat(began) + datetime.timedelta(microseconds=1)).isoformat(timespec="microseconds")
    tracked = [] if overrides else [r for r in db.labels_of(conn, row["id"]) if r["role"]]
    return record_build(conn, row, result, began, overrides, tracked, plan, _tracked_inputs(conn, row), finished=ended)


def _triangles(glb):
    """The part of a GLB with the geometry in it, without the names and notes beside it."""
    return bytes(glb or b"")[20 + int.from_bytes(bytes(glb or b"")[12:16], "little"):]


def take_rebuild(fits=lambda part_id: True, took={}):
    """The next queued part id that `fits`, or None: what somebody sees, and then what `took` longest. A long
    one begun last would keep everybody waiting with one core at work."""
    with _REBUILD_LOCK:
        found = next((one for one in sorted(_REBUILD, key=lambda one: (one != _looked_at, -took.get(one, 0))) if fits(one)), None)
        if found:
            _REBUILD.remove(found)
        return found


def queued():
    """Every queued part id."""
    with _REBUILD_LOCK:
        return list(_REBUILD)


atexit.register(_stop_all)


def build(
    scratch_root,
    part_name,
    overrides=None,
    profile=None,
    tolerance=0.1,
    timeout=BUILD_TIMEOUT_SECONDS,
):
    """Build in a persistent isolated process, killing it when its deadline expires."""
    if not str(part_name).isidentifier() or str(part_name).startswith("_"):
        raise ValueError(f"not a part name: {part_name!r}")
    request = {
        "scratch_root": str(scratch_root),
        "part_name": part_name,
        "overrides": overrides,
        "profile": profile,
        "tolerance": tolerance,
    }
    return _on_worker(request, timeout)


def _part_row(conn, part_id):
    row = conn.execute("SELECT * FROM parts WHERE id = ?", (part_id,)).fetchone()
    if row is None:
        raise ValueError(f"no part {part_id!r}")
    if row["kind"] != "part":
        raise ValueError(f"{row['name']} is a module, not a part")
    if row["current_revision_id"] is None:
        raise ValueError(f"{row['name']} has no revision to build")
    return row


def part_identity(conn, part_id):
    """The three values the worker needs to find a part again: (database, project, name).

    Read it under whatever lock guards the store, then hand it to `export_geometry`
    with the lock let go.
    """
    row = _part_row(conn, part_id)
    database_path = str(conn.execute("PRAGMA database_list").fetchone()["file"])
    return database_path, row["project_id"], row["name"]


def plate_geometry(database_path, project_id, items, part_names, *, split=False, fmt="glb", plate=None, name="plate", target=None, finer=None, nozzle=None):
    """A folder's print plate, laid out in the worker; see `_plate_in_process`.

    As "3mf", (bytes, filename, note) with print settings embedded when the project can
    have them. As "glb", the plates for the page. Raises ValueError with a sentence when
    there is nothing to hand over.
    """
    request = {
        "op": "plate",
        "profile": target["profile"] if target else None,
        "target": target,
        "finer": finer,
        "nozzle": nozzle,
        "scratch_root": None,
        "database_path": database_path,
        "project_id": project_id,
        "items": [list(item) for item in items],
        "part_names": list(part_names),
        "split": split,
        "fmt": fmt,
        "plate": plate,
        "name": name,
    }
    # A part that wasn't built yet, or can't be kept, is a build of its own here.
    timeout = BUILD_TIMEOUT_SECONDS * max(1, len(items))
    result = _on_worker(request, timeout)
    if result.get("error"):
        raise ValueError(result["error"])
    if fmt != "3mf":
        return result
    data, note = result["bytes"], result["note"]
    if result["finish"]:
        data, said = _with_settings(data, result["filename"], result["finish"], BUILD_TIMEOUT_SECONDS)
        note = ", ".join(n for n in (note, said) if n)
    arranged = _plates_in(data)
    if plate == "all" and arranged:
        note = f"{note}, arranged onto {arranged} {'plate' if arranged == 1 else 'plates'}"
    elif arranged and arranged > 1:
        # The rows here know the bed's size but not the corners and start lines a printer
        # keeps clear, so the slicer can need another plate for what fits on screen.
        note = f"{note}, the slicer needed {arranged} plates for it"
    return data, result["filename"], note


def copies_geometry(identity, want, *, overrides=None, plate=()):
    """One part's copies, from the worker: see `_copies_in_process`. A "3mf" comes back
    with its print settings embedded when the project can have them."""
    database_path, project_id, part_name = identity
    result = _on_worker({
        "op": "copies", "scratch_root": None, "database_path": database_path, "project_id": project_id,
        "part_name": part_name, "overrides": overrides, "want": want, "plate": [list(copy) for copy in plate],
    }, BUILD_TIMEOUT_SECONDS)
    if result.get("error"):
        raise ValueError(result["error"])
    if result.get("finish"):
        data, said = _with_settings(result["bytes"], result["filename"], result["finish"], BUILD_TIMEOUT_SECONDS)
        result.update(bytes=data, note=", ".join(n for n in (result["note"], said) if n))
    return result


def print_geometry(identity, *, overrides=None, by_color=False, want="glb", plate=None, finer=None, nozzle=None, beside=()):
    """One part's Print view, from the worker: see `_print_in_process`. A "3mf" comes back
    with its print settings embedded when the project can have them."""
    database_path, project_id, part_name = identity
    result = _on_worker({
        "op": "print", "scratch_root": None, "database_path": database_path, "project_id": project_id,
        "part_name": part_name, "overrides": overrides, "by_color": by_color, "want": want, "plate": plate,
        "finer": finer, "nozzle": nozzle, "beside": beside,
    }, BUILD_TIMEOUT_SECONDS)
    if result.get("error"):
        raise ValueError(result["error"])
    if result.get("finish"):
        data, said = _with_settings(result["bytes"], result["filename"], result["finish"], BUILD_TIMEOUT_SECONDS)
        result.update(bytes=data, note=", ".join(n for n in (result["note"], said) if n))
    return result


def _plates_in(data):
    """How many plates a slicer's project file holds, or None for a bare 3MF."""
    import io
    import zipfile

    try:
        settings = zipfile.ZipFile(io.BytesIO(data)).read("Metadata/model_settings.config").decode()
    except KeyError:
        return None
    return settings.count("<plate>") or None


def export_geometry(
    identity, fmt, overrides=None, profile=None, timeout=BUILD_TIMEOUT_SECONDS, deadline=None,
    *, scratch_root=None, include_piece_count=False,
):
    """One part as a downloadable file: (bytes, filename, note).

    Takes a `part_identity` rather than a connection, because the worker opens the
    database itself and the round trip is the slow part: a worker that is not warm yet
    imports the CAD kernel first, which is seconds. A caller holding a lock over the
    store can let go of it before calling this.

    Raises ValueError with a sentence when there is no file to hand over, because the
    caller has a download to answer and nothing to attach.
    """
    if fmt not in ("3mf", "stl", "step"):
        raise ValueError(f"nurb does not export {fmt!r}. Have: 3mf, stl, step.")
    result = _geometry_result(
        identity, fmt, overrides=overrides, profile=profile, timeout=timeout,
        deadline=deadline, scratch_root=scratch_root,
    )
    data, note = result["bytes"], result["note"]
    if result["finish"]:
        left = (deadline - time.monotonic()) if deadline is not None else timeout
        data, said = _with_settings(data, result["filename"], result["finish"], max(left, 1))
        note = ", ".join(n for n in (note, said) if n)
    if include_piece_count:
        return data, result["filename"], note, result["piece_count"]
    return data, result["filename"], note


def picture_geometry(identity, overrides=None, timeout=BUILD_TIMEOUT_SECONDS, deadline=None):
    """The part as the viewer's GLB at these values, built without recording a run: a
    picture for a page of instructions must not become the build the app shows."""
    return _geometry_result(identity, "glb", overrides=overrides, timeout=timeout, deadline=deadline)["bytes"]


def slice_geometry(identity, *, overrides=None, profile=None, multicolor=True):
    """The model, the filament colors to load with it, and the tuned settings the 3MF
    download would embed, as {"settings", "notes"}."""
    result = _geometry_result(
        identity, "3mf" if multicolor else "stl",
        overrides=overrides, profile=profile, for_slice=True,
    )
    return result["bytes"], result["filename"], result["colors"], result["tuned"]


def _geometry_result(
    identity, fmt, *, overrides=None, profile=None, timeout=BUILD_TIMEOUT_SECONDS,
    deadline=None, scratch_root=None, for_slice=False,
):
    database_path, project_id, part_name = identity
    remaining = (deadline - time.monotonic()) if deadline is not None else timeout
    if remaining <= 0:
        result = _empty_result(
            f"this took longer than the {timeout:g} second deadline", timed_out=True
        )
    else:
        request = {
            "op": "export",
            "scratch_root": str(scratch_root) if scratch_root is not None else None,
            "database_path": database_path if scratch_root is None else None,
            "project_id": project_id,
            "part_name": part_name,
            "overrides": overrides,
            "profile": profile,
            "tolerance": 0.1,
            "fmt": fmt,
            "for_slice": for_slice,
        }
        result = _on_worker(request, remaining)
    if result.get("error") or not result.get("bytes"):
        raise ValueError(result.get("error") or "the export came back empty")
    return result


def _fallback_note(reason, colors, pauses):
    note = f"geometry only: {reason}"
    if pauses:
        note = f"geometry with {_paused(pauses)} (PrusaSlicer only): {reason}"
    if colors:
        note += ", set the filament colors in your slicer"
    return note


def _with_settings(data, filename, finish, timeout, *, required=False):
    """A bare 3MF rewritten by the slicer to carry its print settings, and the note to
    show. Here rather than in the worker: the slicer cannot start inside the walls,
    and it only ever reads the file, never the part's code."""
    from . import slicing

    machine, process, filament, exe = finish["kit"]
    notes = list(finish["notes"])
    with temporary_folder() as scratch:
        target = pathlib.Path(scratch) / filename
        target.write_bytes(data)
        try:
            slicing.write_project(
                target, target, machine, process, filament, exe,
                settings=finish["settings"], colors=finish["colors"], timeout=timeout,
                pauses=finish.get("pauses"), arrange=finish.get("arrange", True), notes=notes,
            )
        except slicing.Unavailable as exc:
            if required:
                raise ValueError(f"Could not embed print settings. {exc}") from None
            note = _fallback_note(exc, finish["colors"], finish.get("pauses"))
            if finish["settings"].get("enable_support") == "1":
                note += TREE_SUPPORT_NOTE
            return data, note
        return target.read_bytes(), ", ".join(notes)


def export_part(conn, part_id, fmt, overrides=None, profile=None, timeout=BUILD_TIMEOUT_SECONDS, deadline=None):
    """One part as a downloadable file, read and exported in one call."""
    return export_geometry(
        part_identity(conn, part_id),
        fmt,
        overrides=overrides,
        profile=profile,
        timeout=timeout,
        deadline=deadline,
    )


def _build_project(database_path, project_id, part_name, overrides, profile, timeout, revision_id=None, measure=False, on_shape=None, attempt=None):
    request = {
        "op": "build",
        "scratch_root": None,
        "database_path": str(database_path),
        "project_id": project_id,
        # The store lock is let go while this waits for the worker, and an edit in
        # that window must not become the source this run is filed under.
        "revision_id": revision_id,
        "measure": measure,
        "part_name": part_name,
        "overrides": overrides,
        "profile": profile,
        "tolerance": 0.1,
        "early": on_shape is not None,
        "on_shape": on_shape,
        "attempt": attempt,
    }
    return _on_worker(request, timeout)


def prepare_fits(conn, part):
    """Resolve shared gaps before snapshotting a build or reviewing a write."""
    pid = part["project_id"]
    rows = conn.execute(
        "SELECT fit_origin FROM measurements WHERE project_id = ? AND provisional AND fit_family IS NOT NULL",
        (pid,),
    ).fetchall()
    if not rows:
        return False
    if any(row["fit_origin"] for row in rows):
        # The part can acquire its own material after the agent records the gap.
        with db.transaction(conn):
            reset = fit_tests.reset_suggestions(conn, pid, db.get_project(conn, pid)["printer_toml"])
        if reset:
            siblings = [p["id"] for p in db.parts_of(conn, pid)
                        if p["id"] != part["id"] and p["kind"] == "part" and not p["archived"]]
            want_rebuild(siblings, pid)
    return True


def _tracked_inputs(conn, row):
    track = prepare_fits(conn, row) or conn.execute(
        "SELECT 1 FROM parts p JOIN part_revisions r ON r.id=p.current_revision_id"
        " WHERE p.project_id=? AND (p.id=? OR p.kind NOT IN ('part', 'code')) AND instr(r.source, 'check_bending') LIMIT 1",
        (row["project_id"], row["id"]),
    ).fetchone()
    return requirements.input_digest(conn, row) if track else None


def _key_now(conn, row, overrides):
    return _build_key(conn, row, overrides, None, requirements.snapshot(conn, row, overrides), _tracked_inputs(conn, row))


def stored_build(conn, part, overrides=None):
    """What was stored of this part as it stands, at these sizes or its own, or None when it has to be built."""
    row = _part_row(conn, part["id"])
    stored = _stored(conn, row["current_revision_id"], _key_now(conn, row, overrides))
    return stored and _result_of(stored)


def stood(conn, part, params, overrides=None):
    """The newest build of this revision at these sizes, or its own, while every file it can read still says the same, and
    the card that its findings were judged by. A change to another part doesn't count, as it does in `stored_build`. None
    when it has to be built."""
    from . import saved_sizes

    stored = _stored(conn, part["current_revision_id"], saved_sizes.shape_key(conn, part, params, overrides or {}))
    result = stored and _result_of(stored)
    return result if result and result["stats"].get("_card") == _card_of(conn, part) else None


def _card_of(conn, row):
    card = conn.execute("SELECT card_md FROM part_revisions WHERE id = ?", (row["current_revision_id"],)).fetchone()["card_md"]
    return hashlib.blake2b((card or "").encode(), digest_size=8).hexdigest()


def announcing(conn, part, overrides):
    """(run id, `on_shape`) for a check whose build is the one that gets stored, so its shape is on the page at once."""
    run_id, started = db.new_id(), db.now()
    return run_id, functools.partial(_announce, run_id, _part_row(conn, part["id"]), started, overrides)


def store_checked(conn, part_id, result, overrides, run_id, again=True):
    """Store the build a check made as the part's own. Only for a check of exactly what the part says now, with the
    settings of now. `again` is whether it may stand in for the next build of the same. The caller lets go of its shape
    once this is written."""
    row = _part_row(conn, part_id)
    inputs, plan = _tracked_inputs(conn, row), requirements.snapshot(conn, row, overrides)
    tracked = [] if overrides else [r for r in db.labels_of(conn, part_id) if r["role"]]
    if again and _reusable(conn, row, result):
        _name_build(conn, row, result, overrides, _build_key(conn, row, overrides, None, plan, inputs))
    record_build(conn, row, result, db.now(), overrides, tracked, plan, inputs, run_id=run_id)
    if not overrides:
        _rebuild_cut_from(conn, row)


def _reusable(conn, row, result):
    """Whether this build can stand in for another one of the same design."""
    whole = result["glb_bytes"] is not None and not any(f["rule"] == "check" for f in result["findings"])
    return whole and not result.get("outside") and not _imports_cad(conn, row["project_id"])


def _name_build(conn, row, result, overrides, key=None):
    """Without a `key` it only says what it was built from, for `stood` and the small pictures."""
    from . import saved_sizes

    if key:
        result["stats"]["_build_key"] = key
    result["stats"]["_shape"] = saved_sizes.shape_key(conn, row, result["params"], overrides or {})
    result["stats"]["_card"] = _card_of(conn, row)  # an edit of the card takes its builds along (`db.edit_card`), with what the old one found


def run_build(
    conn,
    part_id,
    overrides=None,
    profile=None,
    timeout=BUILD_TIMEOUT_SECONDS,
    deadline=None,
    attempt=None,
    unbuilt=False,
):
    """Build a part and record the attempt. Returns (run_id, result).

    `attempt` names a size somebody is trying, for `call_off` to drop its checks by. Only a
    caller that catches `Unwanted` gives one. `unbuilt` is the background builder's: it returns (None, None) when
    somebody else got to the revision while it waited, because its build at the part's own sizes would land last and
    take away the sizes that person is trying.

    Two callers reach for the same revision whenever a request writes one: the request
    builds it, and the background builder wakes on that same change event and finds a
    current revision with no run. Both used to build, so "Building" lasted twice as
    long and the second result was thrown away (#334). The first caller through builds;
    the others wait on its gate and read its run back.
    """
    if deadline is None:
        deadline = time.monotonic() + timeout
    row = _part_row(conn, part_id)
    revision_id = row["current_revision_id"]
    inputs = _tracked_inputs(conn, row)
    plan = requirements.snapshot(conn, row, overrides)
    key = (revision_id, json.dumps(plan, sort_keys=True), str(profile), inputs)
    with _INFLIGHT_LOCK:
        gate = _INFLIGHT.setdefault(key, _Inflight())
        gate.waiters += 1
        if overrides:
            _AT_OWN_SIZES[revision_id] += 1
    if gate.aside and not getattr(_mine, "on", False):
        stop(gate.aside)  # a helper is on it, with one core and after everybody else. Somebody waits for it now
    try:
        with _taken(gate.lock):
            gate.aside = attempt if getattr(_mine, "beside", None) else None
            if unbuilt and (at_own_sizes(revision_id) or conn.execute("SELECT 1 FROM build_runs WHERE revision_id = ?", (revision_id,)).fetchone()):
                return None, None
            if gate.run_id is not None and gate.overrides == (overrides or {}):
                done = conn.execute(
                    "SELECT * FROM build_runs WHERE id = ?", (gate.run_id,)
                ).fetchone()
                if done is not None:
                    return gate.run_id, _result_of(done)
            run_id, result = _build_and_record(conn, row, overrides, profile, timeout, deadline, plan, inputs, attempt)
            gate.run_id, gate.overrides = run_id, overrides or {}
            return run_id, result
    finally:
        with _INFLIGHT_LOCK:
            gate.waiters -= 1
            if overrides:
                _AT_OWN_SIZES[revision_id] -= 1
            if gate.waiters == 0:
                _INFLIGHT.pop(key, None)


def building():
    """Whether any build is running or waiting for the worker."""
    return bool(_INFLIGHT) or any(line.locked() for line in list(_LINES.values()))


# Revisions being built at sizes the person is trying. A build at the saved sizes finishing
# after one of these would take those sizes off their page.
_AT_OWN_SIZES = collections.Counter()


def at_own_sizes(revision_id):
    return _AT_OWN_SIZES[revision_id] > 0


class _Inflight:
    """One revision's build, and the run it left behind for whoever waited."""

    def __init__(self):
        self.lock = threading.Lock()
        self.waiters = 0
        self.run_id = None
        self.overrides = None
        self.aside = None  # the attempt of a helper that is on it


_INFLIGHT = {}
_INFLIGHT_LOCK = threading.Lock()


def _result_of(row):
    """A stored run read back in the shape a fresh build returns."""
    return {
        "glb_bytes": row["glb"],
        "render": row["render"],
        "params": json.loads(row["params"]),
        "findings": json.loads(row["findings"]),
        "stats": json.loads(row["stats"]),
        "inspect": json.loads(row["inspect_report"]),
        "error": row["error"],
        "timed_out": False,
    }


# Shapes on the page whose checks are still running, by the id their run will have. Held
# here because a run is stored once, whole.
SHAPES = {}


# How long a shape whose checks were called off stays, for the newer size to take its place.
LINGER = 10


def drop_shape(run_id, project_id):
    if SHAPES.pop(run_id, None):
        db.changed("shape", run_id, project_id)


def _announce(run_id, row, started, overrides, result):
    """Put a shape on the page before its run is stored."""
    stats = {k: v for k, v in result["stats"].items() if not k.startswith("_")}
    SHAPES[run_id] = {
        "glb": result["glb_bytes"], "project_id": row["project_id"], "name": row["name"], "part_id": row["id"],
        "revision_id": row["current_revision_id"], "started_at": started, "overrides": overrides or {}, "stats": stats,
    }
    db.changed("shape", run_id, row["project_id"])


@functools.lru_cache(maxsize=1)
def _engine():
    """This nurb and its kernel, so an update never hands back what the last one built."""
    import importlib.metadata

    here = pathlib.Path(__file__).parent
    out = hashlib.blake2b(importlib.metadata.version("build123d").encode(), digest_size=16)
    for file in sorted([*here.glob("*.py"), *here.glob("*.toml")]):
        out.update(file.read_bytes())
    out.update(_native.SOURCES.encode())
    out.update(b"systems" if systems.OPEN else b"")
    return out.hexdigest()


def _build_key(conn, row, overrides, profile, plan, inputs):
    """Everything a build of this part reads and is judged by, said once. Contents, never
    times: two builds with one key are the same build."""
    out = hashlib.blake2b(digest_size=32)
    said = [_engine(), row["id"], row["current_revision_id"], sorted((overrides or {}).items()), str(profile), plan, inputs]
    out.update(json.dumps(said, sort_keys=True).encode())
    out.update(materialize.digest(conn, row["project_id"]).encode())
    # The printer's own settings and the hardware the person saved live outside the project.
    out.update(checks.settings_digest().encode())
    return out.hexdigest()


def _imports_cad(conn, project_id):
    """The kernel opens these files itself, where `measurements.watch_files` cannot see it."""
    return any(re.search(r"\bimport_(step|brep|svg)", r["source"] or "") for r in db.parts_of(conn, project_id))


def _stored(conn, revision_id, key):
    """The newest run built under this key, or None. A key is too long to turn up in the
    stats by accident, and `instr` does not read every run's JSON to find it."""
    return conn.execute(
        "SELECT * FROM build_runs WHERE id = ("
        "SELECT id FROM build_runs WHERE revision_id = ? AND status = 'ok' AND glb IS NOT NULL AND instr(stats, ?)"
        " ORDER BY started_at DESC LIMIT 1)",
        (revision_id, key),
    ).fetchone()


def _build_and_record(conn, row, overrides, profile, timeout, deadline, plan, inputs, attempt=None):
    started = db.now()
    run_id = db.new_id()
    tracked = [] if overrides else [r for r in db.labels_of(conn, row["id"]) if r["role"]]
    remaining = deadline - time.monotonic()
    key = _build_key(conn, row, overrides, profile, plan, inputs)
    stored = _stored(conn, row["current_revision_id"], key)
    announce = functools.partial(_announce, run_id, row, started, overrides)
    recorded = kept = False
    try:
        if stored is not None:
            result = _result_of(stored)
            result["stats"].pop("_review", None)  # an answer about that run, not about this one
            result["stats"].pop("_typed", None)
            result["slice"] = stored["slice"]
            announce(result)
        elif remaining <= 0:
            result = _empty_result(
                f"build exceeded the {timeout:g} second deadline; simplify the part and try again",
                timed_out=True,
            )
        else:
            database_path = conn.execute("PRAGMA database_list").fetchone()["file"]
            result = _build_project(
                database_path,
                row["project_id"],
                row["name"],
                overrides,
                profile,
                remaining,
                row["current_revision_id"],
                measure=bool(plan and "revision" in plan),
                on_shape=announce,
                attempt=attempt,
            )
            if result.get("unwanted"):
                kept = True
                timer = threading.Timer(LINGER, drop_shape, (run_id, row["project_id"]))
                timer.daemon = True  # it must not hold up a serve that is closing
                timer.start()
                raise Unwanted(result["error"] or UNWANTED)
            # The store was free while this built. Whatever moved in it may have reached the build.
            if _reusable(conn, row, result) and _build_key(conn, row, overrides, profile, plan, inputs) == key:
                _name_build(conn, row, result, overrides, key)

        record_build(conn, row, result, started, overrides, tracked, plan, inputs, run_id=run_id)
        recorded = True
    finally:
        if not kept and SHAPES.pop(run_id, None) and not recorded:
            db.changed("shape", run_id, row["project_id"])  # nothing is coming after it
    if not overrides:
        _rebuild_cut_from(conn, row)
    return run_id, result


def build_aside(conn, part, overrides, timeout=BUILD_TIMEOUT_SECONDS):
    """Build a part at other sizes and store it as older than its newest build, which stays the one on the page."""
    row = _part_row(conn, part["id"])
    plan = requirements.snapshot(conn, row, overrides)
    result = _build_project(conn.execute("PRAGMA database_list").fetchone()["file"], row["project_id"], row["name"], overrides, None,
                            timeout, row["current_revision_id"], measure=bool(plan and "revision" in plan))
    newest = db.latest_run(conn, row["id"], summary=True)
    started = (datetime.datetime.fromisoformat(newest["started_at"]) - datetime.timedelta(microseconds=1)).isoformat(timespec="microseconds")
    return record_build(conn, row, result, started, overrides, [], plan, None)


def record_build(conn, row, result, started, overrides, tracked, plan, inputs, *, run_id=None, finished=None):
    """Store a finished build, including a default promoted with its shared files."""
    if "bending" in result["stats"]:
        result["stats"]["_bending_inputs"] = inputs
    if inputs and result["stats"].get("_measurements_read"):
        result["stats"]["_fit_inputs"] = inputs
    else:
        result["stats"].pop("_measurements_read", None)
    if plan and "_request" not in result["stats"]:  # a stored run was judged by this same plan
        results = requirements.evaluate(plan, result.pop("values", {}), result["findings"])
        result["stats"]["_request"] = {"plan": plan, "results": results}
    if conn.execute("SELECT 1 FROM part_revisions WHERE id = ?", (row["current_revision_id"],)).fetchone() is None:
        raise ValueError(f"{row['name']} was deleted while it built")
    run_id = run_id or db.new_id()
    with db.transaction(conn):
        conn.execute(
            "INSERT INTO build_runs (id, revision_id, status, error, findings, inspect_report, stats,"
            " params, overrides, glb, render, slice, started_at, finished_at)"
            " VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (
                run_id,
                row["current_revision_id"],
                "ok" if result["glb_bytes"] is not None else "error",
                result.get("traceback") or result["error"],
                json.dumps(result["findings"]),
                json.dumps(result["inspect"]),
                json.dumps(result["stats"]),
                json.dumps(result["params"]),
                json.dumps(overrides or {}),
                result["glb_bytes"],
                result["render"],
                result.get("slice"),
                started,
                finished or db.now(),
            ),
        )
        if tracked and result["glb_bytes"] is not None and conn.execute(
            "SELECT 1 FROM parts WHERE id=? AND current_revision_id=?", (row["id"], row["current_revision_id"])
        ).fetchone():
            from . import labels

            labels.reconcile(conn, tracked, result["stats"].get("_features", []))
        if not overrides and not result.get("timed_out"):
            # This build judged the current defaults, which is all a source edit left owing.
            conn.execute(
                "DELETE FROM unfinished_checks WHERE part_id=? AND presets=0 AND EXISTS"
                " (SELECT 1 FROM parts WHERE id=? AND current_revision_id=?)",
                (row["id"], row["id"], row["current_revision_id"]),
            )
    db.changed("build", run_id, row["project_id"])
    return run_id


def _rebuild_cut_from(conn, row):
    """Queue the fit tests cut from a part that just built as saved, so a test never shows
    the part as it was, whether its source, a measurement or a shared file changed. One
    that has never built is the unbuilt pass's job."""
    from . import shared

    users = [
        other["id"]
        for other in db.parts_of(conn, row["project_id"])
        if other["kind"] == "part" and not other["archived"] and other["id"] != row["id"] and row["name"] in shared.cut(other["source"])
        and conn.execute(
            "SELECT 1 FROM build_runs WHERE revision_id = ?", (other["current_revision_id"],)
        ).fetchone()
    ]
    want_rebuild(users, row["project_id"])
