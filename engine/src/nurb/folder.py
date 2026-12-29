"""The two doors between a v1 folder and the v2 store.

`import_folder` reads a project in; `checkout` writes one back out. Neither is a sync:
importing twice makes two projects, and a checkout wants an empty directory.
"""

import ast
import os
import pathlib
import re
import tomllib

from . import board_arduino, circuit, db, fit_tests, materialize, programs, sketches
from .platform_support import check_case_collisions, portable_component, relative_file


IGNORED_DIRECTORIES = {
    ".git",
    ".mypy_cache",
    ".pytest_cache",
    ".ruff_cache",
    ".tox",
    ".venv",
    "__pycache__",
    "build",
    "dist",
    "node_modules",
    "venv",
}
IGNORED_FILES = {".DS_Store"}

# Images under references/ are the project's reference photos, so they become
# attachments a model can look at rather than opaque project files.
REFERENCES = "references"
IMAGE_MIMES = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg"}


def import_folder(conn, directory):
    """Read a v1 project folder into the database. Returns (project_id, part_count)."""
    root = pathlib.Path(directory).resolve()
    parts_dir = root / "parts"
    if parts_dir.is_symlink():
        raise ValueError("parts/: symlinks are not allowed when importing a project")
    if not parts_dir.is_dir():
        raise ValueError(f"no parts/ in {root}")

    printer = root / "printer.toml"
    if printer.is_symlink():
        raise ValueError("printer.toml: symlinks are not allowed when importing a project")
    with db.transaction(conn):
        project_id = db.create_project(
            conn,
            root.name,
            printer.read_text(encoding="utf-8") if printer.is_file() else None,
            folder=True,
            needs_approval=True,
        )
        count = _read_into(conn, project_id, root, parts_dir)
    return project_id, count


def _programs(root, sources):
    """The programs in the folder's code/, as {path: source}, and what nurb wrote beside them itself.

    A folder that nurb did not write can have a code/ of its own, which its parts import or read. That
    one stays as it is, file by file, as it always has. So does anything in it that can't be a program."""
    home = root / programs.FOLDER
    if home.is_symlink() or not home.is_dir() or any(_reads_code(source) for source in sources):
        return {}, []
    found, ours = {}, []
    for path in [*sorted(home.glob("*.py")), *(sorted(home.glob("*.ino")) if board_arduino.OPEN else ())]:
        if path.is_symlink() or not path.is_file() or path.stat().st_mode & 0o111 and os.name != "nt":
            continue
        try:
            source = path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        if path.suffix == ".ino" and (not sketches.is_one(source) or any(one.stem == path.stem for one in found)):
            continue
        if source.startswith(programs.WIRING_MARK):
            ours.append(path)
        elif path.stem == programs.WIRING:
            return {}, []
        elif programs.name_problem(path.stem) is None and portable_component(path.stem) and len(source) <= programs.LIMIT:
            found[path] = source
    ours += [path for path in home.glob("wiring*.h") if board_arduino.OPEN and not path.is_symlink() and path.is_file() and path.read_bytes().startswith(sketches.WIRING_MARK.encode())]
    return found, ours


def _reads_code(source):
    """Does this design open the folder's code/ itself, by an import or a path?"""
    try:
        nodes = list(ast.walk(ast.parse(source)))
    except (SyntaxError, ValueError, RecursionError, MemoryError):
        return False
    return any(
        isinstance(n, ast.Import) and any(a.name.split(".")[0] == programs.FOLDER for a in n.names)
        or isinstance(n, ast.ImportFrom) and not n.level and (n.module or "").split(".")[0] == programs.FOLDER
        or isinstance(n, ast.Constant) and isinstance(n.value, str) and re.match(rf"{programs.FOLDER}(/|\Z)", n.value)
        for n in nodes
    )


def _read_into(conn, project_id, root, parts_dir):
    count = 0
    part_files = sorted(parts_dir.glob("*.py"))
    root_modules = [py for py in sorted(root.glob("*.py")) if py.stem.isidentifier()]
    cards = [py.with_suffix(".md") for py in part_files if not py.stem.startswith("_")]
    book = root / "measurements.toml"
    for path in [*part_files, *root_modules, *cards, book]:
        if path.is_symlink():
            relative = path.relative_to(root).as_posix()
            raise ValueError(f"{relative}: symlinks are not allowed when importing a project")

    for py in part_files:
        if py.stem.startswith("_"):
            continue
        # v1 builds parts/Bracket.py happily; v2 cannot, because the name is also a
        # tool argument and a slug.
        if not db.PART_NAME.match(py.stem):
            raise ValueError(
                f"{py.name}: a part name is lowercase snake_case, so rename the file and import again"
            )
        card = py.with_suffix(".md")
        db.create_part(
            conn,
            project_id,
            py.stem,
            py.read_text(encoding="utf-8"),
            card_md=card.read_text(encoding="utf-8") if card.is_file() else None,
        )
        count += 1

    # A project's shared code: root modules the parts import, plus the underscored
    # files in parts/ that `nurb build` already skips.
    for py in root_modules:
        db.create_part(
            conn, project_id, py.stem, py.read_text(encoding="utf-8"), kind="module"
        )
    for py in (path for path in part_files if path.stem.startswith("_")):
        db.create_part(
            conn,
            project_id,
            py.stem,
            py.read_text(encoding="utf-8"),
            kind=db.PARTS_MODULE_KIND,
        )

    if book.is_file():
        for name, entry in tomllib.loads(book.read_text(encoding="utf-8")).items():
            if not isinstance(entry, dict) or not isinstance(entry.get("value"), (int, float)):
                raise ValueError(
                    f"{book.name}: {name} has no value, so add the number you measured and import again"
                )
            if "how" not in entry:
                raise ValueError(
                    f"{book.name}: {name} does not say how it was measured, so add a how line and import again"
                )
            how, provisional = fit_tests.portable(entry)
            db.set_measurement(
                conn,
                project_id,
                name,
                float(entry["value"]),
                how,
                unit=entry.get("unit", "mm"),
                provisional=provisional,
            )

    kept, ours = _programs(root, [py.read_text(encoding="utf-8") for py in [*part_files, *root_modules]])
    for path, source in kept.items():
        db.create_part(conn, project_id, path.stem, source, kind=db.CODE_KIND, note=db.CAME_IN)

    modeled = {*root_modules, *part_files, *cards, book, root / "printer.toml", *kept, *ours}
    for directory, names, filenames in os.walk(root, followlinks=False):
        names[:] = sorted(
            name
            for name in names
            if name not in IGNORED_DIRECTORIES and not (pathlib.Path(directory) / name).is_symlink()
        )
        for filename in sorted(filenames):
            path = pathlib.Path(directory) / filename
            if (
                path.is_symlink()
                or filename in IGNORED_FILES
                or path.resolve() in modeled
                or path.suffix in {".pyc", ".pyo"}
            ):
                continue
            relative = path.relative_to(root)
            mime = IMAGE_MIMES.get(path.suffix.lower())
            if mime and relative.parts[0] == REFERENCES:
                # The path below references/ is the name, so two photos in sibling
                # folders with one basename stay two photos.
                name = pathlib.PurePosixPath(*relative.parts[1:]).as_posix()
                db.add_attachment(conn, project_id, name, mime, path.read_bytes())
                continue
            db.add_project_file(
                conn,
                project_id,
                relative.as_posix(),
                path.read_bytes(),
                executable=bool(path.stat().st_mode & 0o111),
            )

    return count


def _wiring(conn, project_id, code):
    """{file: text} of what the programs take their pins from, from the wires as last built. Two boards wired
    differently each need their own, so those say in their name which board they are for."""
    out = {}
    for arduino in (False, True):
        out |= _wiring_of(conn, project_id, {name: source for name, source in code.items() if sketches.is_one(source) == arduino})
    return out


def _wiring_of(conn, project_id, code):
    boards = [(told["part"], row["device"], programs.wiring_file(row["signals"], code[row["code"]])) for told in circuit.of_project(conn, project_id) for row in told["programs"] if row["code"] in code]
    if boards and all(its == boards[0][2] for _, _, its in boards):
        return dict([boards[0][2]])
    out = {}
    for part, board, (called, text) in boards:
        ends = called.rpartition(".")[2]
        name = f"{programs.WIRING}_{board}"
        # Two designs can both call their board "clue".
        out[f"{name if f'{name}.{ends}' not in out and name not in code else f'{programs.WIRING}_{part}_{board}'}.{ends}"] = text
    return {name: text for name, text in out.items() if name.rpartition(".")[0] not in code}


def checkout(conn, project_id, directory):
    """Write a project out as a v1 folder, into a directory that is empty or absent."""
    root = pathlib.Path(directory)
    if root.exists() and any(root.iterdir()):
        raise ValueError(f"{root.name} already has files in it, so export to a new folder")
    parts = root / "parts"
    parts.mkdir(parents=True, exist_ok=True)

    code = {row["name"]: row["source"] for row in db.programs_of(conn, project_id) if row["source"] is not None}
    texts = {programs.file_name(name, source): source for name, source in code.items()}
    texts |= _wiring(conn, project_id, code) if code else {}
    materialize.write_project_files(conn, project_id, root, [f"{programs.FOLDER}/{file}" for file in texts])
    for file, source in texts.items():
        name = file.rpartition(".")[0]
        if not programs.NAME.match(name) or not portable_component(name):
            raise ValueError(f"not a program's name: {name!r}")
        target = root / programs.FOLDER / file
        target.parent.mkdir(exist_ok=True)
        if target.exists():
            raise ValueError(f"this project has a program called {name} and a file code/{file}, so one of them would be lost")
        target.write_text(source, encoding="utf-8", newline="\n")

    attachments = db.attachments_of(conn, project_id)
    if attachments:
        check_case_collisions([row["path"] for row in db.project_files_of(conn, project_id)] + [f"{REFERENCES}/{row['name']}" for row in attachments])
        (root / REFERENCES).mkdir(parents=True, exist_ok=True)
        for row in attachments:
            try:
                name = relative_file(row["name"])
                target = materialize._project_file_path(root / REFERENCES, name.as_posix())
            except ValueError:
                raise ValueError(f"not an attachment name: {row['name']!r}") from None
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(row["bytes"])

    for row in db.parts_of(conn, project_id):
        if row["source"] is None:
            continue
        name = row["name"]
        if row["kind"] == "part":
            if not db.PART_NAME.match(name) or not portable_component(name):
                raise ValueError(f"not a part name: {name!r}")
            (parts / f"{name}.py").write_text(row["source"], encoding="utf-8", newline="\n")
            if row["card_md"]:
                (parts / f"{name}.md").write_text(row["card_md"], encoding="utf-8", newline="\n")
        elif row["kind"] == "module":
            if not name.isidentifier() or not portable_component(name):
                raise ValueError(f"not a part name: {name!r}")
            (root / f"{name}.py").write_text(row["source"], encoding="utf-8", newline="\n")
        elif row["kind"] == db.PARTS_MODULE_KIND:
            if not name.isidentifier() or not name.startswith("_") or not portable_component(name):
                raise ValueError(f"not a parts module name: {name!r}")
            (parts / f"{name}.py").write_text(row["source"], encoding="utf-8", newline="\n")
        else:
            raise ValueError(f"not a part kind: {row['kind']!r}")

    rows = db.measurements_of(conn, project_id)
    if rows:
        portable = []
        for row in rows:
            how, provisional = fit_tests.portable(dict(row))
            portable.append({**row, "how": how, "provisional": provisional})
        (root / "measurements.toml").write_text(
            materialize.measurements_toml(portable), encoding="utf-8"
        )
    project = db.get_project(conn, project_id)
    if project and project["printer_toml"]:
        (root / "printer.toml").write_text(project["printer_toml"], encoding="utf-8", newline="\n")
    return root
