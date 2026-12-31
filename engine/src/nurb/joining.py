"""Public systems where somebody makes something: the ones they can join, the one they already have at home, and the parts others made.

What a chat is about stays on this computer. The site only hands out its list of systems, and what is in one, and here it is held
against somebody's words. nurb asks about each thing once: `_asked` remembers what was answered or seen.

Without an answer from the site there is nothing to offer, and the chat goes on as if nobody had asked."""

import json
import re
import threading
import time

from . import db, others, private_line, published, system_on, systems

KEPT = 600  # seconds that the list of systems counts as new
PAGES = 10  # of a hundred systems, or of a hundred parts in one
FEW = 3
BEGINS = "This is for a system of your own."
SAME = 0.15  # mm between two numbers that mean one step

_lists, _parts, _lock = {}, {}, threading.Lock()


# --- what the site has --------------------------------------------------------


def _kept(held, key, make):
    with _lock:
        had = held.get(key)
    if had and time.monotonic() - had[0] < KEPT:
        return had[1]
    made = make()
    with _lock:
        held.clear()
        held[key] = time.monotonic(), made
    return made


def _system(host, one):
    if not isinstance(one, dict) or not re.fullmatch(r"[A-Za-z0-9]{10}", str(one.get("id"))) or not others._text(one.get("title")) or one.get("whole") not in systems.WHOLES:
        return None
    many = lambda key: one[key] if type(one.get(key)) is int and one[key] >= 0 else 0  # noqa: E731
    return {
        "id": one["id"], "title": others._text(one["title"], 80), "about": others._text(one.get("about"), 300), "by": others._maker(host, one["id"], one.get("by")), "whole": one["whole"], "license": others._text(one.get("license")),
        "facts": [{"name": others._text(row.get("name"), 20), "say": others._text(row.get("say"))} for row in one.get("facts") or () if isinstance(row, dict)][:8],
        "fits": {name: n for name, n in (one.get("fits") or {}).items() if type(n) is int} if isinstance(one.get("fits"), dict) else {},
        "parts": many("parts"), "people": many("people"), "new": many("new"), "picture": others.named(host, one["id"], one["picture"]) if isinstance(one.get("picture"), str) else None,
    }


def listed(host):
    """Every public system, where most is happening first."""

    def ask():
        found, page = {}, 1
        while page <= PAGES:
            said = others._ask(host, f"/systems?page={page}")
            rows = said.get("systems") if isinstance(said.get("systems"), list) else []
            found |= {one["id"]: one for row in rows if (one := _system(host, row))}
            if not rows or len(found) >= (said.get("all") if type(said.get("all")) is int else 0):
                break
            page += 1
        return list(found.values())

    return _kept(_lists, host, ask)


def everybodys(host, id):
    """The parts of a system by everybody, its owner's first. Only for looking at: opening a system takes along what its owner made."""

    def ask():
        found, following, first = [], None, True
        for _ in range(PAGES):
            if not first and not following:
                break
            said = others._ask(host, f"/systems/{others._id(id)}" + (f"?next={others.urllib.parse.quote(following, safe='')}" if following else ""))
            found += [(row, None) for row in (said.get("parts") or () if first else ())] + [(row, row.get("by")) for row in said.get("others") or () if isinstance(row, dict)]
            following, first = said.get("next") if isinstance(said.get("next"), str) else None, False
        return [_part(host, row, by) for row, by in found if isinstance(row, dict) and re.fullmatch(r"[A-Za-z0-9]{10}", str(row.get("id")))]

    return _kept(_parts, (host, id), ask)


def _part(host, row, by):
    return {
        "id": row["id"], "title": others._text(row.get("title"), 80), "say": others._text(row.get("say"), 60) or None, "by": others._maker(host, row["id"], by) if by else None,
        "picture": others.named(host, row["id"], row["picture"]) if isinstance(row.get("picture"), str) else None,
        "fits": {name: n for name, n in (row.get("fits") or {}).items() if type(n) is int} if isinstance(row.get("fits"), dict) else {},
    }


# --- words --------------------------------------------------------------------

STOP = set("a an and are as at be by can could do for from has have he her his i in into is it its like make me my need of off on one onto or our please she so some than that the their them then they this to too us want we what where which with would you your mm cm inch".split())
# What nearly everything here is called. They say how near two names are, and never that they are.
COMMON = set("bin block box bracket case clip cup dock hanger holder hook insert mount organizer part piece rack rest shelf slot stand station storage support thing tile tray unit small big large long short tall new wide deep mini".split())
NUMBER = r"\d+(?:[.,]\d+)?"
SIZE = re.compile(rf"(?<![\w.,])({NUMBER})\s*(?:[x×]\s*({NUMBER})\s*)?(mm|millimet(?:er|re)s?|cm|centimet(?:er|re)s?|inch(?:es)?|in(?=\s+(?:apart|grid|squares?|tiles?|spacing))|\")(?![a-z])", re.IGNORECASE)
STEPS = set("apart between every grid hole holes peg pegs pegboard pitch slot slots spaced spacing square squares stud studs tile tiles".split())
LONG = {"m": 1.0, "c": 10.0, "i": 25.4, '"': 25.4}


def words(text):
    """The words of a text that say what it is about, each without its plural."""
    out = []
    for word in re.findall(r"[^\W\d_]{2,}", text.casefold()):
        if word in STOP:
            continue
        for end, instead in (("ies", "y"), ("ches", "ch"), ("shes", "sh"), ("xes", "x"), ("s", "")):
            if len(word) > 3 and word.endswith(end) and not word.endswith("ss"):
                word = word[: -len(end)] + instead
                break
        out.append(word)
    return out


def steps(text):
    """{mm: the words that said so} for each length that says how far apart things are: "42 mm squares", "a hole every 20 mm". A length that
    only says how large something is stays out."""
    out = {}
    for m in SIZE.finditer(text):
        before = re.findall(r"[a-z]+", re.split(r"[,.;:!?]\s", text[: m.start()].casefold())[-1])[-3:]
        after = re.findall(r"[a-z]+", re.split(r"[,.;:!?](?:\s|$)", text[m.end() :].casefold())[0])[:2]
        # "a 20 mm hole for a cable" is one hole.
        near = [one for one in (*before, *after) if one in STEPS and (one != "hole" or "every" in before)]
        if near:
            what = next((one for one in after[:2] if one in STEPS), None)
            said = f"{m[0].strip()} {what}" if what else m[0].strip()
            if not what and before[-1:] == ["every"]:  # "a hole every 20 mm"
                of = before[-2] if len(before) > 1 and before[-2] in STEPS else None
                said = f"{'' if of is None else f'{of} ' if of.endswith('s') else f'a {of} '}every {said}"
            for number in filter(None, (m[1], m[2])):
                out[float(number.replace(",", ".")) * LONG[m[3][0].lower()]] = said
    return out


def grid(text, found):
    """(the system somebody seems to have at home, how they said so) or None. Each step they name has to be one of its own, and
    one more word has to agree, because many things repeat every 20 mm. Its name alone is enough when it is said like one."""
    said, about = steps(text), set(words(text))
    best = None
    for n, one in enumerate(found):
        its = {*words(one["title"]), *words(one["about"]), *(word for row in one["facts"] for word in words(f"{row['name']} {row['say']}"))}
        named = re.search(rf"\b(?:my|for|on|onto|into|fits?|in)\s+(?:the\s+|my\s+)?{re.escape(one['title'])}(?!\w)", text, re.IGNORECASE) and (one["title"] in text or about & (its - set(words(one["title"]))))
        own = {mm for row in one["facts"] for mm in steps(f"{row['name']} {row['say']}")}
        fits = said and all(any(abs(mm - other) <= SAME for other in own) for mm in said) and about & its - {"every"}
        if named or fits:
            score = bool(named), len(said) if fits else 0, len(about & its), -n
            if best is None or score > best[0]:
                best = score, one, one["title"] if named else " and ".join(dict.fromkeys(said.values()))
    return best and (best[1], None if best[0][0] else best[2])


def near(text, rows):
    """Up to three parts that are what somebody asks for, the nearest first. What only shares a word like "holder" is not."""
    about = set(words(text))
    found = []
    for n, one in enumerate(rows):
        its = set(words(one["title"]))
        rare = {word for word in about & its if word not in COMMON}
        # "AA and AAA" shares its one word with every wish for a battery, and "Pen and paper tray" only half of what it is.
        if rare and len(rare) * 2 >= len(its - COMMON):
            found.append((-len(rare), -len(about & its), n, one))
    return [one for *_, one in sorted(found, key=lambda row: row[:3])[:FEW]]


# --- once ---------------------------------------------------------------------


def _file():
    return db.home() / "joining.json"


def _asked():
    try:
        said = json.loads(_file().read_text("utf-8"))
        return said if isinstance(said, dict) else {}
    except (OSError, ValueError):
        return {}


def _remember(project_id, kind, ids):
    """What was answered with no, or seen, in the chats of this project."""
    with _lock:
        said = _asked()
        mine = said.setdefault(project_id, {})
        mine[kind] = [*dict.fromkeys([*mine.get(kind, ()), *ids])][-500:]
        _file().parent.mkdir(parents=True, exist_ok=True)
        _file().write_text(json.dumps(said), "utf-8")


# --- what the app asks --------------------------------------------------------


def answers(library):
    """`library` gives the connection, with the store's lock held."""

    def all_(about):
        """The systems somebody could join: `words` looks for some of them here, and `few` is for only the first."""
        if not systems.OPEN:
            return {"systems": [], "all": 0}
        found = listed(about["host"])
        wanted = others._text(about.get("words")).casefold().split()
        fit = [one for one in found if all(word in " ".join([one["title"], one["about"], one["by"]["shown"], *(row["say"] for row in one["facts"])]).casefold() for word in wanted)]
        return {"systems": fit[:FEW] if about.get("few") is True else fit, "all": len(found)}

    def asks(about):
        """Is there something to ask before this message goes to the agent? Then what, and None for most."""
        text, project_id = others._text(about.get("text"), 4000), about.get("project")
        if not systems.OPEN or not text.strip() or not isinstance(project_id, str):
            return None
        with library() as conn:
            link = conn.execute("SELECT * FROM system_links WHERE project_id = ? AND host = ? AND made = 'other'", (project_id, about["host"])).fetchone()
            begun = conn.execute("SELECT 1 FROM parts WHERE project_id = ? AND current_revision_id IS NOT NULL LIMIT 1", (project_id,)).fetchone() is not None
        had = _asked().get(project_id, {})
        try:
            if link is not None:
                return _already(about["host"], link, text, set(had.get("seen", ())))
            if begun or had.get("no") and project_id != db.LIBRARY_CHAT:
                return None
            if not (match := grid(text, [one for one in listed(about["host"]) if one["id"] not in had.get("no", ())])):
                return None
        except private_line.No:
            return None  # it is only a question, and the design matters
        system, because = match
        return {"kind": "grid", "system": system, "because": because}

    def _already(host, link, text, seen):
        now = next((one["fits"] for one in listed(host) if one["id"] == link["system"]), {})
        there = [one for one in everybodys(host, link["system"]) if one["id"] not in seen and all(now.get(name, 0) <= n for name, n in one["fits"].items())]
        found = near(text, there)
        for one in found:
            one["by"] = one["by"] or {"name": "", "shown": link["name"] or "", "picture": None}
        return {"kind": "made", "title": link["title"], "parts": found} if found else None

    def answered(about):
        """nurb never asks that again: `no` has the systems it isn't, `seen` the parts they looked at."""
        project_id = about.get("project")
        if about.get("begins") is True and systems.OPEN:
            with library() as conn:
                if db.get_project(conn, project_id) is not None and not conn.execute("SELECT 1 FROM messages WHERE project_id = ? LIMIT 1", (project_id,)).fetchone():
                    under = system_on.below(conn, project_id)
                    db.add_message(conn, project_id, "event", f"This is for a system of your own that stands on {under['title']}." if under else BEGINS, {"scoped": True} if under else {})  # the agent hears of it with their first message
        for kind in ("no", "seen"):
            if ids := [one for one in about.get(kind) or () if isinstance(one, str) and published.ID.fullmatch(one)]:
                _remember(project_id, kind, ids)

    return {"systems": all_, "joining": asks, "joined": answered}
