"""Files a person brought in that the CAD kernel opens: STEP models, and SVG artwork.

The kernel is C++, and a damaged file can end the process that reads it. So the serve never opens one itself. A build
worker does, behind the walls a part gets, started for this one file and stopped after it. It reads the file and
nothing else of the person's, and the serve gets plain values back.
"""

import json
import pathlib
import shutil

# The app waits 90 seconds for a file it sent, and should hear why it can't be used before that.
SECONDS = 75
STEP_HINT = "so download it again or look for the same model as STL"


def read(work, source, name, *, hint=STEP_HINT, seconds=SECONDS, **options):
    """What `WORK[work]` says about a file, given as a path or as bytes. Raises ValueError with a sentence for the person."""
    from . import engine_run, materialize

    name = pathlib.PureWindowsPath(name).name  # one from another computer can hold a path of its kind
    with materialize.trial_folder("attached") as folder:
        copy = pathlib.Path(folder) / name
        if isinstance(source, (bytes, bytearray)):
            copy.write_bytes(source)
        elif pathlib.Path(source).is_file():
            shutil.copyfile(source, copy)
        else:
            raise ValueError(f"no file at {source}")
        worker = engine_run._EngineWorker()
        try:
            with engine_run.store_released():
                said = worker.run({"op": "attached", "scratch_root": str(folder), "work": work, "name": name, "options": options}, seconds)
        finally:
            worker._stop()
    if "said" in said:
        return said["said"]
    raise ValueError(said["refused"] if "refused" in said else f"{name} couldn't be read, {hint}")


def describe(path, kept=None):
    """`scan.describe` for a file attached in the chat."""
    from . import scan

    path = pathlib.Path(path)
    return read("describe", path, path.name, kept=kept) if path.suffix.lower() in scan.STEP else scan.describe(path, kept)


# --- in the worker ------------------------------------------------------------


def run(scratch_root, work, name, options):
    from . import drawings, objects

    try:
        return {"said": WORK[work](pathlib.Path(scratch_root) / name, **options)}
    except (ValueError, objects.ObjectError, drawings.ArtworkError) as exc:
        return {"refused": str(exc)}


def _describe(path, kept):
    from . import scan

    return scan.describe(path, kept)


def _mesh(path):
    import numpy as np

    from . import scan

    mesh, _, _ = scan.load(path)
    return np.array(mesh.vertices), np.array(mesh.faces)


def _object(path):
    from . import objects

    mesh, _, _ = objects.prepare(path)
    return mesh.export(file_type="stl"), mesh.metadata["step"]


def _spot(path, stl, called, **where):
    from . import objects

    return objects.spot(called, objects._mesh_from_bytes(stl), **where, exact=lambda: objects._step_from_bytes(path.read_bytes()))


def _recover(path, units, options):
    from . import recovery

    try:
        said = recovery.recover(path, units, **options)
    except recovery.Unsupported as exc:
        said = {"reason": str(exc)}
    return json.loads(json.dumps(said, allow_nan=False))


def _drawing(path):
    from . import drawings

    drawing = drawings.drawing_of(path.read_bytes(), "svg")
    return drawing.loops, drawing.holes, drawing.thin


def _parts(path):
    from . import step_parts, stepfile

    return step_parts.plan(stepfile.unplaced(path)[0])


WORK = {"describe": _describe, "mesh": _mesh, "object": _object, "spot": _spot, "recover": _recover, "drawing": _drawing, "parts": _parts}
