"""Compare physical evidence to one local download without recording a fit."""

import base64
import hashlib
import json
import math
import pathlib
import re
import tempfile

from . import checks, db, fit_rooms, fit_tests, machines, requirements


def printed(conn, project_id):
    """Whether a print file of anything in this project was made here."""
    return conn.execute("SELECT 1 FROM print_exports JOIN parts ON parts.id = print_exports.part_id WHERE parts.project_id = ? LIMIT 1", (project_id,)).fetchone() is not None


def setup(conn, part):
    printer = db.get_project(conn, part["project_id"])["printer_toml"]
    return list(fit_tests.print_machine(conn, part, printer))


def snapshot(conn, part, fmt, values):
    machine = setup(conn, part)
    key = machine[0]
    try:
        name = machines.read().get(key, {}).get("name") or checks.profiles().get(key, {}).get("label")
    except ValueError:
        name = None
    return dict(id=db.new_id(), format=fmt, revision_id=part["current_revision_id"],
                overrides=values, machine=machine, printer_name=name or key,
                inputs=requirements.input_digest(conn, part), **fit_rooms.printed(conn, part))


def remember(conn, part_id, record, data):
    part = conn.execute("SELECT * FROM parts WHERE id=?", (part_id,)).fetchone()
    if not part or part["current_revision_id"] != record["revision_id"]:
        return
    if requirements.input_digest(conn, part) != record["inputs"] or setup(conn, part) != record["machine"]:
        return
    metadata = dict(record, created_at=db.now())
    inputs = metadata.pop("inputs")
    with db.transaction(conn):
        conn.execute("INSERT INTO print_exports VALUES (?, ?, ?, ?, ?, ?)",
                     (record["id"], part_id, record["revision_id"], inputs, json.dumps(metadata), data))
        conn.execute("DELETE FROM print_exports WHERE rowid IN (SELECT rowid FROM print_exports "
                     "WHERE part_id=? ORDER BY rowid DESC LIMIT -1 OFFSET 10)", (part_id,))
    if metadata.get("room_steps"):
        # From now on the page asks which of its numbers fits.
        db.changed("part", part_id, part["project_id"])


def downloads(conn, part):
    rows = conn.execute("SELECT inputs, metadata FROM print_exports WHERE part_id=? ORDER BY rowid DESC",
                        (part["id"],)).fetchall()
    if not rows:
        return []
    inputs = requirements.input_digest(conn, part)
    machine = setup(conn, part)
    run = db.latest_run(conn, part["id"], summary=True)
    values = json.loads(run["overrides"]) if run else {}
    defaults = {p["name"]: p["default"] for p in db.params_of(conn, part["id"])}
    result = []
    for row in rows:
        item = json.loads(row["metadata"])
        item["revision"] = db.revision_ordinal(conn, item["revision_id"])
        item["changed"] = (row["inputs"] != inputs or machine != item["machine"]
                           or (defaults | values) != (defaults | item["overrides"]))
        result.append(item)
    return result


def photo(digest):
    return dict(photo_sha256=digest, message="A photo can show rubbing, but it has no reliable scale. "
                "If the outside catches, measure just the full span across that contact in mm. "
                "Otherwise leave the size alone.")


def prepare(conn, part, args):
    """Resolve identity under the lock. Do mesh work only after releasing it."""
    item = next((d for d in downloads(conn, part) if d["id"] == args.get("export_id")), None)
    if item is None:
        raise ValueError("Choose a recent STL or 3MF download of this part.")
    kinds = {"photo", "photo_sha256", "mesh", "scan_bytes", "axis"} & args.keys()
    if len(kinds) != 1 or ("measured_mm" in args and "axis" not in kinds):
        raise ValueError("Choose one photo, scan or outside measurement.")
    project = part["project_id"]
    if "photo" in kinds:
        matches = [r for r in db.attachments_of(conn, project) if r["name"] == args["photo"] and r["mime"].startswith("image/")]
        if len(matches) != 1:
            raise ValueError("Choose a unique image from find_photos.")
        digest = hashlib.sha256(matches[0]["bytes"]).hexdigest()
        return lambda: dict(download=item, **photo(digest))

    geometry = conn.execute("SELECT geometry FROM print_exports WHERE id=?", (item["id"],)).fetchone()[0]
    if "photo_sha256" in kinds:
        digest = args["photo_sha256"]
        if not isinstance(digest, str) or not re.fullmatch("[0-9a-f]{64}", digest):
            raise ValueError("Choose a photo of your print.")

        def side_by_side():
            from . import raster, scan

            mesh = scan._thinned(download_mesh(geometry, item["format"]), scan.PICTURED)
            png = raster.render(mesh.export(file_type="glb"), width=588, height=352, shadow=None)
            return dict(download=item, **photo(digest), reference_png=base64.b64encode(png).decode())

        return side_by_side
    if "axis" in kinds:
        axis, actual = args["axis"], args.get("measured_mm")
        if axis not in ("X", "Y", "Z") or type(actual) not in (int, float) or not 0 < actual < 1e6:
            raise ValueError("Choose X, Y or Z and enter a positive measurement in mm.")
        return lambda: dict(download=item, **measure(geometry, item["format"], axis, actual))

    if "mesh" in kinds:
        path = args["mesh"]
        suffix = pathlib.PurePosixPath(path).suffix.lower()
        if suffix not in (".stl", ".ply", ".glb", ".obj") or path not in db.mesh_paths(conn, project):
            raise ValueError("Choose a kept scan from this project.")
        data = bytes(db.project_file(conn, project, path)["content"])
    else:
        data, suffix = args["scan_bytes"], ".stl"
    units = args.get("units")
    if units not in (None, "mm", "cm", "m", "in"):
        raise ValueError("Confirm the scan units first.")
    return lambda: dict(download=item, scan_sha256=hashlib.sha256(data).hexdigest(),
                        **compare_scan(geometry, item["format"], data, suffix, units))


def difference(label, nominal, actual, *, opening=False):
    delta = round(actual - nominal, 4)
    material = -delta if opening else delta
    direction = "extra" if material > 0 else "missing" if material < 0 else "even"
    return dict(feature=label, design_mm=nominal, measured_mm=actual, difference_mm=delta,
                material=direction, correction_mm=-delta)


def message(row):
    amount = abs(row["difference_mm"])
    if not amount:
        return "The measured span matches this download. Leave it unchanged."
    change = "reducing" if row["correction_mm"] < 0 else "increasing"
    return (f"{amount:g} mm {row['material']} material across {row['feature']}. "
            f"The download was {row['design_mm']:g} mm. Try {change} that span by {amount:g} mm "
            "on a small fit test first.")


def download_mesh(geometry, fmt):
    from . import attached, scan

    if fmt == "step":
        import trimesh

        return trimesh.Trimesh(*attached.read("mesh", geometry, "download.step"), process=False)
    with tempfile.TemporaryDirectory() as folder:
        path = pathlib.Path(folder) / ("download." + fmt)
        path.write_bytes(geometry)
        return scan.load(path, units="mm")[0]


def measure(geometry, fmt, axis, actual):
    mesh = download_mesh(geometry, fmt)
    row = difference(axis, round(float(mesh.extents["XYZ".index(axis)]), 4), actual)
    if abs(row["difference_mm"]) >= row["design_mm"]:
        raise ValueError("Check the download, axis and units. Measure the full outside span in millimeters.")
    return dict(result=row, message=message(row))


def compare_scan(geometry, fmt, data, suffix, units):
    from . import recovery, scan
    from .scan_recovery import LIMIT

    if suffix == ".stl" and data[:80].strip() == scan.PHONE_HEADER.encode() and units == "mm":
        units = None
    actual = recovery.from_bytes(data, suffix, units, capture=True, inspect_print=True)
    if "reason" in actual:
        if "ask_measurement" in actual:
            return dict(unseen=True, message="Confirm the scan file units before comparing. Never guess the scale.")
        return dict(unseen=True, message=actual["reason"])
    design = recovery.from_bytes(geometry, "." + fmt, "mm" if fmt == "stl" else None,
                                 capture=True, inspect_print=True)
    if ("reason" in design or (design["pocket_depth"] is None) != (actual["pocket_depth"] is None)
            or math.dist(actual["center"], design["center"]) > LIMIT):
        return dict(unseen=True, message="Could not match this scan to the download. Check the hole position and units, or measure an outside dimension instead.")
    rows = [difference(label, d, a) for label, d, a in zip(
        ("length", "width", "thickness"), design["size"], actual["size"])]
    for key, label in (("diameter", "hole diameter"), ("pocket_depth", "pocket depth")):
        if design[key] is not None:
            rows.append(difference(label, design[key], actual[key], opening=True))
    if any(abs(r["difference_mm"]) > 2 or abs(r["difference_mm"]) >= r["design_mm"] for r in rows):
        return dict(unseen=True, message="The sizes are too different. Check the download and scan units.")
    evidence = actual["evidence"]
    # Do not turn surface noise or gaps into a printer adjustment.
    threshold = max(0.05, evidence["max_mm"], design["evidence"]["max_mm"])
    significant = [r for r in rows if abs(r["difference_mm"]) > threshold]
    return dict(evidence=evidence, differences=significant,
                message="Scan estimate. " + (" ".join(message(r) for r in significant)
                                              or "No clear difference above the scan noise."))
