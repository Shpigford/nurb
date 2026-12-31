"""A part of one's own for somebody else's system: whether one press is enough to put it on their page, and taking over a fit they changed.

One press is a yes without the whole page before it (docs/people/PROTOCOL.md, One press as the yes). The site holds what it can see to
that: the first time, the terms, a photo. What is private only this computer can know, and `stands_out` is the one place that says so.
Where it isn't sure, somebody looks at the page first, because that costs one press more and a mistake can't be taken back."""

import ast
import base64
import contextlib
import getpass
import io
import json
import pathlib
import re
import tokenize

from . import db, engine_run, others, packing, pages, plain, private_line, published, system_desk, system_open, systems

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
    r"\b\d{1,5}\s?[A-Za-z]?,?\s+(?:[\w'’.-]+\s+){1,4}?(?:(?i:street|road|avenue|boulevard|blvd|rd|ave|terrace)|St|Dr|Drive|Lane|Ln|Court|Ct|Way|Place|Pl|Close|Square)\b"
    r"|\b[^\W\d_]{3,}(?i:straße|strasse|straat|gasse|gatan|gade|laan|plein|allee|platz|veien|vägen)\s*\d{1,4}\b|\b(?i:rue|avenue|via|calle|rua|ulica)\s+[^\W\d_][\w'’-]+(?:\s+[\w'’-]+){0,3}?,?\s+\d{1,4}\b|\b\d{1,4},?\s+(?i:rue)\s+\w+"
)
WORD = re.compile(r"[^\W\d_]+(?:[’'][sS]?(?![^\W\d_]))?")
QUOTED = 5  # words in a row that are also in somebody's own message
# Words with a capital that name nobody. Whatever is missing here costs a look at the page and nothing else.
THINGS = set("""aa aaa abs bin box bracket cable card case charger clip cm coaster cup cutter desk dock drawer drill fit fits foot frame grid hdmi hex hold holder holds hook in it its key keys
    kit led lid light mm mount nut nuts nurb of on organizer pad panel part peg pen pens petg phone pin pins pla plate rack rail rest round screw screws sd shelf small stand stands station stick sticks strip
    tall test the tile tiles tool tools tpu tray tube usb wall wide""".split())
# A first name at the beginning of a title looks like any other word, so the common ones are here. Names that are words too, like Rose, are left out.
FIRST_NAMES = set("""aaron abdul abigail adam ahmed aiko aisha alan albert alejandro alex alexander alexandra alfred ali alice alina alison amanda amelia amir amy ana anders andrea andreas andrew andy angela anita anja ann anna anne annette annie anthony
    antonio ariana arthur ashley astrid audrey barbara beatrice ben benjamin bernd bernard beth bettina betty bill billy birgit bjorn björn bob bobby brandon brenda brian bruno camille carla carlos carol caroline catherine cathy charles charlie charlotte
    chloe chris christian christina christine christoph christopher claire clara claudia clemens connor craig cynthia dan daniel daniela danny dave david deborah debra denise dennis diana diane diego dieter dirk dominik donald donna doris dorothy
    edward eileen elena elias elisabeth elizabeth ella ellen emil emilia emily emma eric erik erika ernst ethan eva evelyn fatima felix fernando finn florian francesca francesco francisco frank franz fred frederik fritz gabriel gabriela
    gary george georg gerd gerhard gertrud giovanni giulia gloria greg gregory günter guenter gustav hanna hannah hannes hans harald harry heather heidi heike heinrich heinz helen helena helga henrik henry hiroshi hugo ian ibrahim ines ingrid irene isaac
    isabel isabella ivan jack jacob jakob james jamie jan jane janet jasmin jason javier jean jeff jeffrey jennifer jenny jens jeremy jerry jesse jessica jesus jim jimmy joan joanna joe joel johan johanna johannes john johnny jonas jonathan jordan jorge jose
    josé josef joseph josh joshua juan judith judy julia julian julie jürgen juergen justin karen karin karl karsten katharina katherine kathleen kathrin katie katja keith kelly ken kenneth kenji kerstin kevin kim klaus kristina kurt kyle lars laura lauren
    lea lena leo leon leonie lieselotte linda lisa logan louis louise luca lucas lucia lucy luis luisa lukas luke madison manfred manuel manuela marcel marco marcus margaret maria marie mariam marion mario marlene marta martha martin martina mary
    mathias matt matteo matthew matthias max maximilian maya megan mehmet melanie melissa mia michael michaela michelle miguel mike mila mohamed mohammed monica monika muhammad nadia nadine nancy natalie nathan nicholas nick nicolas nicole nikolaus nils nina
    noah nora olaf oliver olivia omar oscar oskar otto pamela patricia patrick paul paula pedro peggy peter petra philip philipp pierre rachel rafael rainer ralf ralph raymond rebecca renate ricardo richard rita robert roberto robin roger roland ronald rosa
    russell ruth ryan sabine sabrina sally sam samantha samuel sandra sara sarah scott sean sebastian sergio sharon silke silvia simon simone sofia sonja sophia sophie stefan stefanie stephanie stephen steve steven stuart susan susanne svetlana sven sylvia
    tamara tanja tara tatjana teresa theo theresa thomas thorsten tim timothy tina tobias tom tommy tony torsten tyler ulrich ulrike ursula uta uwe valentina vanessa vera veronica veronika victor victoria viktor vincent virginia walter wanda wendy werner
    wilhelm william willy wolfgang yannick yuki yusuf yvonne zachary zoe""".split())


def stands_out(conn, had, link, shown, words=None):
    """What in this part, or in the words that go with it, somebody should see on its page first: a key of WHY, or None. `shown` is the
    name that will stand under it. It goes by what is really sent: the design as it was packed, with every file and every comment left in it."""
    words, left = words or {}, set((words or {}).get("left", ()))
    if had.fixed:
        return "shape"
    if had.scan:
        return "scan"
    if words.get("photos"):
        return "photo"
    if any(one["license"] != link["license"] for one in had.sources) or words.get("license") not in (None, link["license"]):
        return "terms"
    came = json.loads(link["files"] or "{}")
    design = system_desk._design(had)
    if any(not one["path"].endswith(".py") for one in design.get("files") or ()) or design.get("programs"):
        return "file"
    helpers = [base64.b64decode(one["content"]).decode() for one in design.get("files") or ()]
    sources = [one["source"] for one in (design, *(design.get("parts") or ()))] + helpers + [_added(came.get(one["name"]), one["source"]) for one in design.get("modules") or ()]
    typed = [words.get(key) or "" for key in ("title", "about", "news")]
    if any(one["text"] not in left for one in (*had.exposed, *(one for text in typed for one in packing.exposed(text, "title")), *(one for text in sources for one in packing.exposed(text, "design", prose=False)))):
        return "exposed"
    titles, said, letters = [design.get("title") or "", *(one.get("title") or "" for one in design.get("parts") or ()), *typed], [], False
    for source in sources:
        strings, names, lettered = _texts(source)
        said += strings
        titles += names
        letters = letters or lettered
    titles += [row["name"].replace("_", " ") for row in design.get("measurements") or ()]
    titles += [str(one["name"]) for one in (*had.pieces, *had.buy)]
    if any(STREET.search(text) for text in (*titles, *said)):
        return "address"
    if any(_named(text, link, shown) for text in (*titles, *said)):
        return "name"
    if letters:
        return "letters"
    if _from_chat(conn, had.key.part["project_id"], [*titles, *said]):
        return "chat"
    return None


def _added(came, source):
    """What of a shared file didn't come from their system, with every comment that they didn't write."""
    if came is None:
        return source
    notes = set(_comments(came))
    with contextlib.suppress(published.Refused):
        came = published.quiet(came)  # as it is sent
    known = {ast.dump(node) for node in ast.parse(came).body}
    return "\n\n".join([*(one for one in _comments(source) if one not in notes), *(_segment(source, node) for node in ast.parse(source).body if ast.dump(node) not in known)])


def _comments(source):
    return [one.string for one in tokenize.generate_tokens(io.StringIO(source).readline) if one.type == tokenize.COMMENT]


def _texts(source):
    """(its texts and comments, its names in words, whether something in it ends up as letters on the part)."""
    texts, names, letters = _comments(source), set(), False
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.Constant) and isinstance(node.value, str):
            texts.append(node.value)
            continue
        found = [getattr(node, key, None) for key in ("id", "attr", "arg", "name", "asname")]
        names |= {one for one in found if isinstance(one, str)}
    letters = any(re.search(r"text|artwork|font|letter", one, re.IGNORECASE) for one in names)
    return texts, [re.sub(r"(?<=[a-z])(?=[A-Z])|_+", " ", one).strip() for one in sorted(names)], letters


def _named(text, link, shown):
    """Could this name somebody? Whoever is signed in or uses this computer, a common first name, or any word with a capital in the middle of
    a sentence that isn't known to be a thing."""
    theirs = {word.casefold() for word in re.findall(r"[^\W\d_]+", f"{link['title']} {link['name'] or ''}")}
    own = {word.casefold() for word in (*re.findall(r"[^\W\d_]{3,}", shown or ""), *re.findall(r"[^\W\d_]{4,}", _account()))} - theirs
    for m in WORD.finditer(text):
        bare = re.split("[’']", m[0])[0]
        word = bare.casefold()
        if word in theirs:
            continue
        if word in own or word in FIRST_NAMES:
            return True
        if not bare[:1].isupper() or len(bare) < 2 or word in THINGS or bare.isupper() and len(bare) < 4:
            continue
        starts = not re.search(r"[^\s\"'“‘(\[#*-]", re.split(r"[.!?:\n;]", text[: m.start()])[-1])
        if not starts or m[0] != bare:
            return True
    return False


def _account():
    try:
        said = f"{getpass.getuser()} {pathlib.Path.home().name}"
    except (OSError, KeyError, ImportError):
        said = pathlib.Path.home().name
    return " ".join(word for word in said.split() if word.casefold() not in ("admin", "administrator", "home", "nurb", "root", "runner", "user", "users"))


def _from_chat(conn, project_id, said):
    """Does a longer text of the part stand in what somebody wrote?"""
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
    added = [_segment(here, node) for node in ast.parse(here).body if ast.dump(node) not in known and not _is_words(node)]
    return new if not added else new.rstrip() + "\n\n\n" + "\n\n\n".join(added) + "\n"


def _segment(source, node):
    """A piece of code as it stands there, with what decorates it."""
    first = min([node.lineno, *(one.lineno for one in getattr(node, "decorator_list", ()))])
    return "\n".join(source.split("\n")[first - 1 : node.end_lineno])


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
        if not system_desk.as_it_came(conn, link):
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
            own = {row["name"] for row in db.measurements_of(conn, project_id)}
            theirs = system_open.numbers(design)
            for row in design.get("measurements") or ():
                if row["name"] in own and row["name"] not in theirs:
                    continue  # one that a part here is measured by, and not how things hold
                db.set_measurement(conn, project_id, row["name"], float(row["value"]), row.get("how") or "", unit=str(row.get("unit") or "mm"))
            system_desk.link(conn, project_id, host, link["system"], "other", title=listed["title"], name=link["name"], version=said["version"], license=listed["license"], address=link["address"], files=new | system_open.kept_numbers(design))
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
