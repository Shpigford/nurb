"""The text under each part of a system, all of them on one screen: what stands there, what the person's own AI gets to write them, and which
of them nobody has read yet.

A text is the part's own `about`, kept with everything else somebody says about it, so its own screen shows the same one. Here nothing
leaves the computer: the app asks the AI, and the screen puts what comes back into the boxes that are empty."""

import json

from . import db, goes_with, packing, project_files, publish_desk
from .project_files import Refused

PORTION = 60_000  # characters that the AI gets at once: then one answer that fails doesn't take all of them
TOGETHER = 8  # parts in it at most
LONGEST = 24_000  # of one design. Past that it is the code of a long shape, and its notes come first
UNSEEN = "unseen"


def _part(conn, project_id, part_id):
    row = conn.execute("SELECT * FROM parts WHERE id = ? AND project_id = ?", (part_id, project_id)).fetchone()
    if row is None:
        raise Refused("This part isn’t there any more.")
    return row


def _exposed(said):
    return [one for one in packing.exposed(said.get("about") or "", "about") if one["text"] not in said.get("left", ())]


def told(part_id):
    """What the screen gets of a part's text. `about` is None while nobody said anything here: then what is public stands."""
    said = publish_desk.draft(part_id)
    return {"about": said.get("about"), "unseen": said.get(UNSEEN) is True, "exposed": _exposed(said)}


def keep(conn, project_id, part_id, text, drafted=False):
    """Keeps the text of one part, and nothing else of what was said about it. `drafted` is one that the AI wrote and nobody has read."""
    part = _part(conn, project_id, part_id)
    said = publish_desk.draft(part["id"]) | {"about": text[:2000]}
    said.pop(UNSEEN, None)
    publish_desk._write(part["id"], "words.json", said | ({UNSEEN: True} if drafted else {}))
    return _exposed(said)


def seen(conn, project_id):
    """Somebody has the texts in front of them."""
    for row in db.parts_of(conn, project_id):
        if (said := publish_desk.draft(row["id"])).pop(UNSEEN, None):
            publish_desk._write(row["id"], "words.json", said)


def _without_private(text):
    """The same text without what nobody should read, also not an AI."""
    for one in sorted({one["text"] for one in packing.exposed(text, "")}, key=len, reverse=True):
        text = text.replace(one, "…")
    return text


def asked(conn, project_id, ids):
    """[{"parts": {name: id}, "input": text}]: what the AI gets for these parts, in portions. The design with its notes says best what a part
    holds and how it goes in, and its card names the sizes."""
    rows, needs = {row["id"]: row for row in db.parts_of(conn, project_id)}, goes_with.Needs(conn, project_id)
    out, long = [], 0
    for row in (rows[id] for id in ids if id in rows):
        said = {"title": project_files.titled(row), "design": _without_private(row["source"] or "")[:LONGEST], "card": _without_private(row["card_md"] or "")[:4000], "needs": needs.told(needs.of(row["name"]))}
        size = len(json.dumps(said, ensure_ascii=False))
        if not out or long + size > PORTION or len(out[-1]["parts"]) >= TOGETHER:
            out.append({"parts": {}, "input": {}})
            long = 0
        out[-1]["parts"][row["name"]], out[-1]["input"][row["name"]] = row["id"], said
        long += size
    return [one | {"input": json.dumps(one["input"], ensure_ascii=False)} for one in out]


def public(ask, part_id, told):
    """The text that everybody reads now, or None when the site can't be asked. `told` is what it says of this project. Each version is
    asked about once, because what is public doesn't change."""
    sent = publish_desk._read(part_id, "sent.json")
    known = sent if sent.get("project") == told["id"] and sent.get("version") == told["latest"] and "about" in sent else publish_desk._read(part_id, "text.json")
    if (known.get("project"), known.get("version")) != (told["id"], told["latest"]):
        try:
            its = packing._asked(ask, "GET", f"/projects/{told['id']}")
        except packing.No:
            return None
        known = {"project": told["id"], "version": told["latest"], "about": (its.get("list") or {}).get("about") or ""}
        publish_desk._write(part_id, "text.json", known)
    return known["about"] or ""


def another(part_id, now):
    """Did somebody change the text since it went up?"""
    said = publish_desk.draft(part_id).get("about")
    return now is not None and said is not None and said.strip() != now.strip()
