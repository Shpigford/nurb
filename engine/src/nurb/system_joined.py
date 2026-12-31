"""A part of one's own for somebody else's system: whether one press is enough to put it on their page, and taking over a fit they changed.

One press is a yes without the whole page before it (docs/people/PROTOCOL.md, One press as the yes). The site holds what it can see to
that: the first time, the terms, a photo. What is private only this computer can know, and `stands_out` is the one place that says so.
Where it isn't sure, somebody looks at the page first, because that costs one press more and a mistake can't be taken back."""

import ast
import getpass
import json
import pathlib
import re

from . import db, engine_run, others, pages, plain, private_line, system_desk, system_open, systems

# Why the page comes first, as it is said on it.
WHY = {
    "first": "This is your first part for somebody else’s system, so look at its page once.",
    "exposed": "nurb found something in it that you may not want to show.",
    "name": "There may be somebody’s name in it.",
    "address": "There may be an address in it.",
    "letters": "There are letters on it that everybody could read.",
    "chat": "Some of its text is from your chat.",
    "file": "A file of yours is in it.",
    "scan": "A scan of yours is in it.",
    "photo": "There’s a photo with it.",
    "shape": "Others could print it, but not change it.",
    "terms": "Others may do something else with it than with the rest of the system.",
}
STREET = re.compile(
    r"\b\d{1,5}[a-z]?,?\s+(?:[A-Z][\w'’.-]*\s+){1,4}(?i:street|st|road|rd|avenue|ave|lane|ln|drive|dr|boulevard|blvd|court|ct|way|place|terrace)\b"
    r"|\b[A-ZÄÖÜ][\wäöüß-]*(?:straße|strasse|str\.|weg|gasse|platz|allee)\s*\d{1,4}\b|\b(?:rue|avenue|via|calle|rua)\s+[A-Z][\w'’-]+(?:\s+[A-Z][\w'’-]+)*,?\s+\d{1,4}\b|\b\d{1,4},?\s+rue\s+\w+"
)
WHOSE = re.compile(r"\b([A-Z][a-z]{1,20})[’'](?:s\b|(?=\s|$))|\b(?:for|by|from|to)\s+(?:Mr\.?|Mrs\.?|Ms\.?|Dr\.?\s+)?([A-Z][a-z]{2,20})\b")
QUOTED = 5  # words in a row that are also in somebody's own message


def stands_out(conn, had, link, shown, words=None):
    """What in this part, or in the words that go with it, somebody should see on its page first: a key of WHY, or None. `shown` is the
    name that will stand under it."""
    words, left = words or {}, set((words or {}).get("left", ()))
    if had.fixed:
        return "shape"
    if had.scan:
        return "scan"
    if words.get("photos"):
        return "photo"
    if any(one["license"] != link["license"] for one in had.sources) or words.get("license") not in (None, link["license"]):
        return "terms"
    typed = [words.get(key) or "" for key in ("title", "about", "news")]
    if [one for one in had.exposed if one["text"] not in left] or any(system_desk.packing.exposed(text, "title") for text in typed):
        return "exposed"
    came = json.loads(link["files"] or "{}")
    design = system_desk._design(had)
    if any(not one["path"].endswith(".py") for one in design.get("files") or ()) or design.get("programs"):
        return "file"
    own = [design, *(one for one in design.get("parts") or ()), *(one for one in design.get("modules") or () if one["name"] not in came)]
    said, letters = [], False
    for one in own:
        strings, lettered = _texts(one["source"])
        said += [one.get("title") or "", one["name"].replace("_", " "), *strings]
        letters = letters or lettered
    said += [design.get("title") or "", *typed, *(row["name"].replace("_", " ") for row in design.get("measurements") or ())]
    text = "\n".join(filter(None, said))
    if STREET.search(text):
        return "address"
    if _names(text, link, shown):
        return "name"
    if letters:
        return "letters"
    if _from_chat(conn, had.key.part["project_id"], said):
        return "chat"
    return None


def _texts(source):
    """(every text in this code that goes along, whether some of it ends up as letters on the part)."""
    found, letters = [], False
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.Constant) and isinstance(node.value, str):
            found.append(node.value)
        elif isinstance(node, ast.Call):
            called = getattr(node.func, "id", None) or getattr(node.func, "attr", None)
            letters = letters or called in ("add_text", "Text", "add_artwork", "artwork")
        elif isinstance(node, ast.arg) or isinstance(node, ast.FunctionDef):
            found.append((node.arg if isinstance(node, ast.arg) else node.name).replace("_", " "))
    return found, letters


def _names(text, link, shown):
    """Is somebody named here? Whoever is signed in, whoever uses this computer, or anybody as "Anna's" or "for Tom"."""
    theirs = {word.casefold() for word in re.findall(r"\w+", f"{link['title']} {link['name'] or ''}")}
    own = {word.casefold() for word in (*re.findall(r"[^\W\d_]{3,}", shown or ""), *re.findall(r"[^\W\d_]{4,}", _account()))} - theirs
    if own & {word.casefold() for word in re.findall(r"[^\W\d_]{3,}", text)}:
        return True
    return any((m[1] or m[2]).casefold() not in theirs | THINGS for m in WHOSE.finditer(text))


# Words that begin like a name behind "for" in a title.
THINGS = set("it he she that let there here what who usb aa aaa sd hdmi the a an all any two three four five six my your small large tall wide pens keys phone phones tools printing desk wall drawer".split())


def _account():
    try:
        said = f"{getpass.getuser()} {pathlib.Path.home().name}"
    except (OSError, KeyError, ImportError):
        said = pathlib.Path.home().name
    return " ".join(word for word in said.split() if word.casefold() not in ("admin", "administrator", "home", "root", "user", "users"))


def _from_chat(conn, project_id, said):
    """Does a longer text of the part stand in what somebody wrote, or in what nurb answered?"""
    runs = lambda text: {tuple(words[n : n + QUOTED]) for words in [re.findall(r"\w+", text.casefold())] for n in range(len(words) - QUOTED + 1)}  # noqa: E731
    own = set().union(*map(runs, said)) if said else set()
    return bool(own) and any(own & runs(row["content"] or "") for row in conn.execute("SELECT content FROM messages WHERE project_id = ? AND role = 'user'", (project_id,)))


# --- a fit that changed -------------------------------------------------------


def behind(system, listed):
    """The fits that somebody's system has in a newer version than this project does. `listed` is its list on the site."""
    now = ((listed or {}).get("system") or {}).get("fits") or {}
    return sorted(name for name, fit in system["fits"].items() if now.get(name, 0) > fit["version"])


def merged(old, new, here):
    """Their new shared file with whatever stands beside the old one here."""
    known = {ast.dump(node) for node in ast.parse(old).body}
    added = [ast.get_source_segment(here, node) for node in ast.parse(here).body if ast.dump(node) not in known and not _is_words(node)]
    return new if not added else new.rstrip() + "\n\n\n" + "\n\n\n".join(added) + "\n"


def _is_words(node):
    return isinstance(node, ast.Expr) and isinstance(node.value, ast.Constant)


def renew(library, about):
    """Takes over what somebody's system is now, and builds the parts here with it. `part` is the one that is looked at, and is built
    before the answer. Nothing is sent, and none of one's own parts is changed: whether they still go on is what the build says."""
    project_id, host = about["project"], about["host"]
    with library() as conn:
        link = system_desk.other(conn, project_id)
    if link is None or not systems.OPEN:
        raise private_line.No("This isn’t a system any more.", "gone")
    here = {"got": 0}
    try:
        said, listed, design = system_open._fetched(host, others._id(link["system"]), None, here)
    except others.published.Refused as why:
        raise private_line.No(others.NEWER if why.code in others.LARGER else others.BROKEN, why.code) from None
    if "system" not in listed or design.get("fixed"):
        raise private_line.No(others.GONE, "gone")
    new = {one["name"]: one["source"] for one in design["modules"]}
    with library() as conn:
        came, now = json.loads(link["files"] or "{}"), system_desk._shared(conn, project_id)
        if not system_desk.still_theirs(came, now):
            raise private_line.No(f"You changed how things hold here, so nurb can’t bring in the new {link['title']} by itself. Start again with “Make a part” on its page.", "refused")
        rows = {row["name"]: row for row in db.parts_of(conn, project_id)}
        its = {one["name"]: one["source"] for one in (design, *design["parts"])}
        at_once = plain.one_click(design)
        with db.transaction(conn):
            for name, source in new.items():
                if name not in rows:
                    db.create_part(conn, project_id, name, source, kind="module")
                elif (source := merged(came.get(name, ""), source, now[name]) if name in now else source) != rows[name]["source"]:
                    db.add_revision(conn, rows[name]["id"], source, note=f"{link['title']} as it is now")
            for name, source in its.items():
                # The base and the test print are theirs as long as nobody touched them.
                if name in rows and rows[name]["source"] != source and _untouched(conn, rows[name]["id"]):
                    db.add_revision(conn, rows[name]["id"], source, note=f"{link['title']} as it is now")
            for row in design.get("measurements") or ():
                db.set_measurement(conn, project_id, row["name"], float(row["value"]), row.get("how") or "", unit=str(row.get("unit") or "mm"))
            system_desk.link(conn, project_id, host, link["system"], "other", title=listed["title"], name=link["name"], version=said["version"], license=listed["license"], address=link["address"], files=new)
            if at_once:
                db.open_behind_walls(conn, project_id)
                pages.allow_project(conn, project_id)
            else:  # it is somebody else's code, and another one than they said yes to
                conn.execute("UPDATE projects SET needs_approval = 1 WHERE id = ?", (project_id,))
        db.changed("project", project_id, project_id)
        if engine_run.needs_approval(conn, project_id):
            return {"asks": True}
        parts = [row["id"] for row in db.parts_of(conn, project_id) if row["kind"] == "part" and not row["archived"] and row["current_revision_id"]]
        first = about.get("part")
        if first in parts:
            engine_run.run_build(conn, first)
        engine_run.want_rebuild([id for id in parts if id != first], project_id)
    return {"asks": False}


def _untouched(conn, part_id):
    """Every revision of it came from the system itself."""
    return conn.execute("SELECT count(*) FROM part_revisions WHERE part_id = ? AND (note IS NULL OR note NOT LIKE '% as it is now')", (part_id,)).fetchone()[0] <= 1 and db.origin_of(conn, part_id) is not None
