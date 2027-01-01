"""A system of one's own on somebody else's: a holder for bits that stands on Cobble, and the blocks that go into it.

Their shared file lies in the project as `base_cobble.py`, which nobody edits, and their base and test print come along. It is a project of
its own, because parts that were made for their system belong on their page and not on this one. The base stays what it was when somebody
began, also when theirs changes or is taken down."""

import ast
import re

from . import db, fit_versions, shared, systems

NAME = re.compile(r"[a-z][a-z0-9_]{0,20}")


def short(title):
    """What their system is called in a file name and in front of its fits."""
    said = re.sub(r"[^a-z0-9]+", "_", title.lower()).strip("_")[:20].strip("_")
    return said if NAME.fullmatch(said) else f"s{said}"[:20].strip("_")


def under(design, title):
    """Their design as something to stand on: the file with their SYSTEM under its new name, and every import of it. Its test print has their
    name, because this system gets one of its own."""
    (file,) = systems.files_with({one["name"]: one["source"] for one in design["modules"]})
    name, test = f"base_{short(title)}", f"{short(title)}_fit_test"
    out = {**design, "modules": [{**one, "name": name if one["name"] == file else one["name"], "source": _imports(one["source"], file, name)} for one in design["modules"]]}
    out["source"] = _imports(design["source"], file, name)
    out["parts"] = [{**one, "source": _imports(one["source"], file, name)} for one in design["parts"]]
    for one in (out, *out["parts"]):
        if one["name"] == "fit_test":
            one |= {"name": test, "title": f"{title} fit test"[: db.NAME_LIMIT], "source": re.sub(r"(?m)^def fit_test\(", f"def {test}(", one["source"])}
    return out


def _imports(source, was, name):
    """The same code with this file under another name."""
    if was not in shared.imported(source):
        return source
    lines = source.splitlines(keepends=True)
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.ImportFrom) and node.module == was and not node.level:
            lines[node.lineno - 1] = re.sub(rf"\bfrom(\s+){was}\b", rf"from\g<1>{name}", lines[node.lineno - 1], count=1)
        elif isinstance(node, ast.Import) and any(one.name == was for one in node.names):
            lines[node.lineno - 1] = re.sub(rf"\b{was}\b(?!\s+as\b)", f"{name} as {was}", lines[node.lineno - 1], count=1) if any(one.name == was and not one.asname for one in node.names) else re.sub(rf"\b{was}\b", name, lines[node.lineno - 1], count=1)
    return "".join(lines)


def below(conn, project_id):
    """The link to the system that this one stands on, or None."""
    return conn.execute("SELECT * FROM system_links WHERE project_id = ? AND made = 'base'", (project_id,)).fetchone()


def based(conn, project_id, source):
    """The shared file of a new system, saying what it stands on. nurb writes that and no agent, because the credit goes by it."""
    link = below(conn, project_id)
    said = systems._line(source) if link else None
    if not isinstance(said, ast.Dict):
        return source
    base = {"name": link["title"], "how": "system", "id": link["system"], "version": link["version"]}
    return fit_versions.replaced(source, said, "base", repr(base))
