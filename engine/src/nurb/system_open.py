"""Somebody's published system in this library: all of its parts, or only what a part of one's own for it stands on.

Its own project has everything its parts share, so each part adds only itself, with the credit to its own page. In both cases the project
remembers whose system it is (`system_desk.link`), so a part made there can go on that system's page with one press."""

import json
import urllib.parse

from . import db, others, pages, plain, private_line, published, published_system, raster, share, system_desk, system_on, systems

MAKE, ALL, BASE = "make", "all", "base"
MOST = 500


def _fetched(host, id, version, here):
    """(what the site tells of it, its list, its design with everything in it), each file held against the list."""
    said, listed = others._project(host, id, version)
    files = {}
    for one in listed["files"]:
        if one["kind"] in ("design", "mesh"):
            files[one["path"]] = data = others._file(host, said, one, lambda bytes: here.update(got=here["got"] + bytes))
            published.look(one["kind"], one["path"], data)
    design = published.whole(files)
    if (design.get("fixed") is True) != (listed["kind"] == "fixed"):
        raise published.Refused("design", "kind")
    return said, listed, design


def _tried(host, row, here):
    """The same for one part, or why it can't be had."""
    try:
        return _fetched(host, others._id(row["id"]), row["version"], here)
    except (private_line.No, published.Refused) as why:
        return why
    finally:
        here["parts"] += 1


def _by_itself(design):
    """A design that is only a shape, with a name of its own for the file it loads: in every such design it has the same."""
    if design.get("fixed") is not True:
        return design
    (file,), path = design["files"], f"meshes/{design['name']}.stl"
    return {key: value for key, value in design.items() if key != "fixed"} | {"source": design["source"].replace(file["path"], path), "files": [file | {"path": path}]}


def _all_in_one(found):
    """([(when it went up, a design, whose it is)] as one design, {part: whose}, the titles of those whose name another one has). They went up
    at different times, and a file they share can have grown since, so the newest one counts."""
    whole = found[0][1] | {"parts": []}
    for key, by in (("modules", "name"), ("files", "path"), ("measurements", "name"), ("programs", "name")):
        rows = {}
        for _, design, _ in sorted(found, key=lambda one: one[0], reverse=True):
            for row in design.get(key) or ():
                rows.setdefault(str(row[by]).casefold(), row)
        whole[key] = list(rows.values())
    origins, left, there = {}, [], {}
    for _, design, origin in found:
        for one in [{key: design.get(key) for key in ("name", "title", "source", "card_md")}, *(design.get("parts") or ())]:
            if one["name"] not in there:
                there[one["name"]], origins[one["name"]] = one["source"], origin
                whole["parts"] += [one] if one["name"] != whole["name"] else []
            elif there[one["name"]] != one["source"] and one["name"] == design["name"]:
                left.append(design["title"])
        whole["format"] = max(whole["format"], design["format"])
    return whole, origins, left


def _origin(host, said, listed):
    by = said.get("by") if isinstance(said.get("by"), dict) else {}
    return {"host": urllib.parse.urlsplit(host).netloc.lower(), "id": said["id"], "version": said["version"], "title": listed["title"], "name": by.get("shown") or by.get("name"), "license": listed["license"]}


def _join(whole, design, listed):
    """One more part in a system's design. What the system has already counts, because it is what all its parts share. The names of
    what it brought, or None when another part has its name."""
    known = {whole["name"], *(one["name"] for one in whole["parts"])}
    if design["name"] in known:
        there = next(one["source"] for one in (whole, *whole["parts"]) if one["name"] == design["name"])
        return [] if there == design["source"] else None
    own = [{key: design.get(key) for key in ("name", "source", "card_md")} | {"title": listed["title"]}, *(one for one in design.get("parts") or () if one["name"] not in known)]
    whole["parts"] += own
    for key, by in (("modules", "name"), ("files", "path"), ("measurements", "name"), ("programs", "name")):
        there = {str(one[by]).casefold() for one in whole.get(key) or ()}
        if more := [one for one in design.get(key) or () if str(one[by]).casefold() not in there]:
            whole[key] = [*(whole.get(key) or ()), *more]
    whole["format"] = max(whole["format"], design["format"])
    return [one["name"] for one in own]


def numbers(design):
    """{measurement: value} of those that say how this system holds, because its SYSTEM names them."""
    every = {row["name"]: float(row["value"]) for row in design.get("measurements") or ()}
    system = systems.find({one["name"]: one["source"] for one in design["modules"]}, every)
    return {name: every[name] for name in system["measured"]} if system else {}


def kept_numbers(design):
    """The same as a link remembers it, beside the shared files."""
    return {system_desk.NUMBERS: json.dumps(found, sort_keys=True)} if (found := numbers(design)) else {}


def parts_at(host, id):
    """The parts that stand on a system's page: [{"id", "title", "version", "say"}]."""
    rows = others._ask(host, f"/systems/{others._id(id)}").get("parts")
    return [one for one in rows or () if isinstance(one, dict) and isinstance(one.get("id"), str) and type(one.get("version")) is int][:MOST]


def shown(host, id):
    """Its parts for the page somebody looks at before they open it."""
    try:
        rows = parts_at(host, id)
    except private_line.No:
        return []
    return [{"id": row["id"], "title": others._text(row.get("title")), "say": others._text(row.get("say")) or None, "picture": others.named(host, id, row["picture"]) if isinstance(row.get("picture"), str) else None} for row in rows]


def _have(conn, host, id):
    """The project here that makes parts for this system already, and what it opens on. Pressing twice makes no second one."""
    row = conn.execute("SELECT l.project_id, l.title, p.name FROM system_links l JOIN parts p ON p.project_id = l.project_id AND p.kind = 'part' WHERE l.host = ? AND l.system = ? AND l.made = 'other' ORDER BY p.created_at LIMIT 1", (host, id)).fetchone()
    return {"project_id": row["project_id"], "part": row["name"], "left": [], "title": row["title"]} if row else None


def take(library, about, coming):
    """A copy of a system in the library. `how` is "all", "make" for only what a part of one's own needs, or "base" for a system of one's own
    that stands on it. A part that can't be had
    just now is left out and named, because the others are good without it."""
    host, id, how = about["host"], others._id(about.get("id")), about.get("how")
    if not systems.OPEN or how not in (MAKE, ALL, BASE):
        raise private_line.No("This nurb can’t open systems yet.", "newer")
    if how == MAKE:
        with library() as conn:
            if there := _have(conn, host, id):
                return there
    coming[id] = here = {"got": 0, "all": 0, "parts": 0, "of": 0}
    try:
        core, listed = others._project(host, id, about.get("version") if type(about.get("version")) is int else None)
        if "system" not in listed:
            raise private_line.No(others.GONE, "gone")
        rows = parts_at(host, id) if how == ALL else []
        here["of"] = len(rows)
        if many := listed["system"]["whole"] == published_system.SET:
            if how != ALL:
                raise private_line.No("This project isn’t a system, so nothing can be made for it. Open it instead.", "refused")
            said, whole = core, None  # its own file has none of the designs
        else:
            said, listed, whole = _fetched(host, id, core["version"], here)
        if whole and whole.get("fixed"):
            raise private_line.No("Whoever made this system shares only its shapes, so nothing can be made for it in nurb.", "refused")
        origins, left, found = {}, [], []
        for row, got in zip(rows, raster.side_by_side(lambda row: _tried(host, row, here), rows)):
            try:
                if isinstance(got, Exception):
                    raise got
                its, about_it, design = got
                if many:
                    found.append((str(row.get("at") or ""), _by_itself(design) | {"title": about_it["title"]}, _origin(host, its, about_it)))
                    continue
                if (brought := _join(whole, design, about_it)) is None:
                    left.append(about_it["title"])  # another one has its name here
                    continue
                origins |= dict.fromkeys(brought, _origin(host, its, about_it))
            except (private_line.No, published.Refused) as why:
                if getattr(why, "code", None) == "offline":
                    raise
                left.append(others._text(row.get("title")) or "A part")
        if many:
            if not found:
                raise private_line.No("None of these designs could be opened. Try again later.", "gone")
            whole, origins, lost = _all_in_one(found)
            left += lost
        theirs = _origin(host, said, listed)
        # The words in the title are somebody else's, and a name for a project of one's own is made of them.
        called = {ALL: listed["title"], MAKE: f"My {listed['title']} parts", BASE: f"My system on {listed['title']}"}[how]
        at_once = plain.one_click(whole)
        if how == BASE and any(one["name"].startswith("base_") for one in whole["modules"]):
            raise private_line.No(f"{listed['title']} stands on another system itself, and nurb can’t put a third one on top.", "refused")
        if how == BASE:
            whole = system_on.under(whole, listed["title"])
        with library() as conn, db.transaction(conn):
            project_id, name = share.land(conn, whole, theirs, origins)
            db.promote_to_folder(conn, project_id, called[: db.NAME_LIMIT])
            if not many:  # nobody but its owner adds to one with many designs, so there is no page to remember
                system_desk.link(conn, project_id, host, id, "base" if how == BASE else "other", title=listed["title"], name=theirs["name"], version=said["version"], license=listed["license"], address=said.get("address") if isinstance(said.get("address"), str) and said["address"].startswith("https://") else None, files={one["name"]: one["source"] for one in whole["modules"]} | kept_numbers(whole))
            if at_once:
                db.open_behind_walls(conn, project_id)
                pages.allow_project(conn, project_id)
    except published.Refused as why:
        raise private_line.No(others.NEWER if why.code in others.LARGER else others.BROKEN, why.code) from None
    except share.ShareError as why:
        raise private_line.No(str(why), "refused") from None
    finally:
        coming.pop(id, None)
    return {"project_id": project_id, "part": name, "left": left, "title": listed["title"]}
