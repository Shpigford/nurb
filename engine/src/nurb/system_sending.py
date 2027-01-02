"""A whole system on its way to nurb.app, project by project, after the one yes for all of it.

The yes is to exact lists. So those lists and every file in them lie on disk from the yes until each is at the site, and what goes up
later, after nurb was closed or the network was gone, is what was asked about. The app calls `go` again and again, and each call does a few
projects. Before anything is asked of the site it stands here which press it is, and the site knows a press, a project and a file
again, so nothing is ever there twice.

One that the site doesn't take is named with its reason, and the others go on. The session is the app's: without the app nothing is sent."""

import contextlib
import json
import shutil
import sqlite3
import threading
import time
import uuid
from concurrent.futures import wait

from . import db, engine_run, fit_versions, many_designs, others, packing, private_line, project_files, publish_desk, published, share, system_desk, system_joined, system_routes, system_texts, systems

_going = threading.Lock()
# What ends all of it for now, and not only one project. The next call tries again.
STOPS = ("offline", "paused", "stopped", "signed_out", "too_many", "no_name")
GONE = "It isn’t in this project any more."
AT_SITE = ("checking", "held", "public", "refused")
PAGE, PRESS = "page", "one-press"  # how somebody said yes to a part for another person's system
MOVED = "It has changed since you pressed that. Look at it, and press again."
UNKNOWN = "No answer came back, so nurb doesn’t know yet whether that worked. Try again."


# --- what is kept until all of it is there -------------------------------------


def _folder(project_id):
    return publish_desk._folder(project_id) / "going"


def _file(project_id, sha256):
    return _folder(project_id) / sha256


def _begin(project_id, said, rows, latest):
    """`latest` has the version of each that was public when they said yes. What another computer sends meanwhile stays."""
    shutil.rmtree(_folder(project_id), ignore_errors=True)
    _folder(project_id).mkdir(parents=True, mode=0o700)
    kept = []
    for row in rows:
        for data in (row.packed.raw, *row.packed.files.values()):
            if not (file := _file(project_id, published.fingerprint(data))).exists():
                file.write_bytes(data)
        kept.append({"part": row.part, "title": row.title, "mark": row.packed.mark, "bytes": sum(map(len, row.packed.files.values())), "state": "next", "latest": latest.get(row.part, 0)})
    # Last, so that a journal always has its files.
    _save(project_id, {**said, "rows": kept})


def _save(project_id, going):
    publish_desk._write(project_id, "going.json", going)


def of(project_id):
    return publish_desk._read(project_id, "going.json")


def _who():
    """Whose session this is, as the app says it: one word for each account, which is neither its address nor its name. The yes is one person's, and another one can sign in here
    before all of it is sent."""
    who = packing._asked(private_line.ask, "GET", "/me").get("who")
    if not who:
        raise private_line.No("nurb can’t tell who is signed in. Restart nurb and try again.", "other")
    return who


def _packed(project_id, mark):
    raw = _file(project_id, mark).read_bytes()
    return packing.Packed(raw, {one["path"]: _file(project_id, one["sha256"]).read_bytes() for one in json.loads(raw)["files"]})


def _told(going):
    rows = [{key: row.get(key) for key in ("part", "title", "state", "why")} for row in going.get("rows", ())]
    return {"rows": rows, "left": sum(row["state"] == "next" for row in rows), "checking": sum(row["state"] == "checking" for row in rows)} if rows else None


# --- its projects, several at a time ---------------------------------------------

AT_ONCE, HEAVY = 24, 24 * 1024 * 1024  # projects in one step, and bytes: on a slow line a step of big ones would stand still for minutes

# Files of something that somebody has said yes to already. The modal is just closing then, and the app ends the files of a question that is closed.
BEHIND = {"modal": False}


def _step(rows):
    """Those that go next, all at once: nearly all of the time is waiting for the site, and not the line."""
    step, heavy = [], 0
    for row in rows:
        heavy += row.get("bytes") or 0  # a journal from before 1.62 doesn't say
        if step and (len(step) >= AT_ONCE or heavy > HEAVY):
            break
        step.append(row)
    return step


def _place(conn, host, project_id, going, row):
    """The project at the site that this goes to. They are made one after the other, because in that order they stand on the page."""
    if row["part"] and not _here(conn, project_id, row["part"]):
        raise private_line.No(GONE, "gone")
    if not row.get("project"):
        row |= _sends_to(row, packing.project_id_of(conn, private_line.ask, host, row["part"]) if row["part"] else going["system"])
        _save(project_id, going)


def _here(conn, project_id, part_id):
    return conn.execute("SELECT 1 FROM parts WHERE id = ? AND project_id = ?", (part_id, project_id)).fetchone() is not None


def _sends_to(row, project):
    """What stands in the journal before anything is sent there."""
    return {"project": project, "after": row["latest"], "key": str(uuid.uuid4())}


def _send(project_id, project, mark, after, key, yes):
    """(the version as the site has it, what went up), without the library, so several go at once."""
    try:
        ask, packed = private_line.ask, _packed(project_id, mark)
    except FileNotFoundError:
        raise private_line.No("Its files aren’t here any more. Publish it again.", "gone") from None
    offer = lambda: packing._asked(ask, "POST", f"/projects/{project}/versions?after={after}", packed.raw, key)  # noqa: E731
    try:
        version = offer()
    except packing.No as why:
        waits = packing._asked(ask, "GET", f"/projects/{project}").get("waiting") if why.code == "waiting" else None
        if not waits or waits["state"] != "draft" or waits["mark"] == mark:
            raise
        packing._asked(ask, "DELETE", f"/projects/{project}/versions/{waits['version']}")  # nobody said yes to that one
        version = offer()
    if version["state"] == "draft":
        packing.send(ask, packed, project, version["version"], threading.Event(), version["missing"], BEHIND)
        version = packing._asked(ask, "POST", f"/projects/{project}/versions/{version['version']}/publish", {"mark": mark, **({"yes": yes} if yes else {})})
    return version, packed


def _sent(conn, host, project_id, going, row, version, packed):
    row |= {"version": version["version"], "state": version["state"] if version["state"] in AT_SITE else "failed"}
    if row["state"] == "failed":
        row["why"] = "This was called off on another computer."
    _save(project_id, going)
    _is_there(conn, host, project_id, going, row, packed)


def _next(conn, host, project_id, going, rows):
    """Sends these. The parts whose page has to be seen first."""
    stops, page, on_their_way = None, [], []

    def tried(row, work):
        """One that the site doesn't take is named, and the others go on. What ends all of it is raised once they are through."""
        nonlocal stops
        try:
            with publish_desk._said():
                return work()
        except private_line.No as why:
            if why.code in STOPS:
                stops = stops or why
                return None
            if row is None:
                return None  # then each is made by itself, and says what is wrong with it
            if why.code == "show_page":  # it is still theirs to say yes to, once they have seen the page
                going["rows"].remove(row)
                page.append(row["part"])
            else:
                row |= {"state": "failed", "why": str(why)}
        except sqlite3.IntegrityError:  # it was deleted in this very moment
            if row is None:
                return None
            row |= {"state": "failed", "why": GONE}
        _save(project_id, going)
        return None

    def places():
        made = dict(packing.make_places(conn, private_line.ask, host, [row["part"] for row in rows if row["part"] and not row.get("project") and _here(conn, project_id, row["part"])]))
        for row in rows:
            if row["part"] in made:
                row |= _sends_to(row, made[row["part"]])
        _save(project_id, going)

    with private_line.hands(AT_ONCE, BEHIND) as do:
        tried(None, places)
        for row in rows if not stops else ():
            tried(row, lambda row=row: _place(conn, host, project_id, going, row))
            if stops:
                break
            if row["state"] == "next":
                on_their_way.append((row, do(_send, project_id, row["project"], row["mark"], row["after"], row["key"], going.get("yes"))))
        for row, one in on_their_way:
            with engine_run.store_released():
                wait([one])
            tried(row, lambda row=row, one=one: _sent(conn, host, project_id, going, row, *one.result()))
    if stops:
        raise stops
    return page


def _is_there(conn, host, project_id, going, row, packed):
    """What this computer remembers of it, as after publishing any design."""
    if row["part"] is None:
        system = system_desk._of(conn, project_id)
        publish_desk._write(project_id, "sent.json", {"host": host, "project": row["project"], "version": row["version"], "design": system and system_desk.sent_digest(conn, project_id, system), "drawn": going.get("drawn", [])})
        folder = publish_desk._folder(project_id)
    else:
        part = conn.execute("SELECT * FROM parts WHERE id = ?", (row["part"],)).fetchone()
        if part is None:
            return
        publish_desk._write(row["part"], "sent.json", {"host": host, "project": row["project"], "version": row["version"], "design": going["designs"].get(row["part"]), "comes": going.get("comes", {}).get(row["part"]), "about": json.loads(packed.raw).get("about") or "", "tools": json.loads(packed.raw)["tools"], **({"film": True} if "film.mp4" in packed.files else {})})
        fit_versions.handed_out(conn, project_id, [row["part"]])
        folder = publish_desk._folder(row["part"])
    (folder / "sent.png").write_bytes(packed.files["picture.png"])


def _look(conn, going):
    """How those that are being looked at came out."""
    states = {one["id"]: one for one in packing._asked(private_line.ask, "GET", "/me/projects")["projects"]}
    for row in going["rows"]:
        if row["state"] not in ("checking", "held") or not (one := states.get(row["project"])):
            continue
        if one["latest"] >= row["version"]:
            row["state"] = "public"
        elif waits := one.get("waiting"):
            row["state"] = waits["state"] if waits["state"] in AT_SITE else row["state"]
        else:
            told = packing._asked(private_line.ask, "GET", f"/projects/{row['project']}")
            if told["latest"] >= row["version"]:
                row["state"] = "public"  # it became that while the site was putting its list together
                continue
            row["state"] = "refused"
            row["why"] = ((told.get("refused") or {}).get("reason") or told.get("reason") or {}).get("say")


def go(conn, host, project_id):
    """The next step of what is on its way: some projects sent, or a look at how they came out. What `of` this is now."""
    if not _going.acquire(blocking=False):
        return _told(of(project_id))  # another page does it
    try:
        going = of(project_id)
        if not going.get("rows") or going["host"] != host:
            return None
        with publish_desk._said():
            if going["who"] != _who():
                return None  # it goes on once whoever said yes is back
        if db.get_project(conn, project_id) is None:
            publish_desk.forget(project_id)
            return None
        rows = _step(one for one in going["rows"] if one["state"] == "next")
        if not rows:
            with publish_desk._said():
                _look(conn, going)
            _save(project_id, going)
            shutil.rmtree(_folder(project_id), ignore_errors=True)
            return _told(going)
        if page := _next(conn, host, project_id, going, rows):
            return (_told(going) or {"rows": [], "left": 0, "checking": 0}) | {"page": page}
        # How the ones before it came out, so that somebody watching sees it move. Nothing depends on it.
        if any(one["state"] == "checking" for one in going["rows"]):
            with contextlib.suppress(packing.No, OSError):
                _look(conn, going)
                _save(project_id, going)
        return _told(going)
    finally:
        _going.release()


def end(project_id):
    """Nothing more is sent. What is at the site already stays there."""
    with _going:
        going = of(project_id)
        if going.get("rows"):
            going["rows"] = [row for row in going["rows"] if row["state"] != "next"]
            _save(project_id, going)
        shutil.rmtree(_folder(project_id), ignore_errors=True)
        return _told(going)


# --- what the app asks ----------------------------------------------------------


def _project(conn, about):
    row = db.get_project(conn, about["project"]) if isinstance(about.get("project"), str) else None
    system = row and system_desk._of(conn, row["id"])
    if not system:
        raise private_line.No("This isn’t a project with several designs any more.", "gone")
    return row, system


def _site_system(conn, host, project_id):
    """The id of this system at the site. A new one when there is none, or it was taken down."""
    known = system_desk.link_of(conn, project_id, host)
    if known is not None:
        if known["made"] == "other":
            return known["system"]
        try:
            told = packing._asked(private_line.ask, "GET", f"/projects/{known['system']}")
            if told["state"] not in ("down", "removed") and told["yours"]:
                return known["system"]
        except packing.No as why:
            if why.status not in (404, 410):
                raise
    made = packing._asked(private_line.ask, "POST", "/projects", {"design": system_desk.fingerprint(project_id)})
    system_desk.link(conn, project_id, host, made["id"], "own")
    return made["id"]


def questions(library):
    """`library` gives the connection, with the store's lock held."""

    def publish(about):
        project_id, host = about["project"], about["host"]
        pressed = about.get("short") is True
        with library() as conn, publish_desk._said():
            _, system = _project(conn, about)
            words, link = system_desk.draft(project_id), system_desk.link_of(conn, project_id, host)
            theirs = link is not None and link["made"] == "other"
            wanted, whole = [id for id in about["parts"] if isinstance(id, str)], about.get("whole") is True and not theirs
            stamp = system_desk.stamp(conn, project_id, [*wanted, *([one.row["id"] for one in system_desk.parts_of(conn, project_id, system)[1]] if whole else [])], words)
            if stamp != about["stamp"]:
                raise private_line.No("Something has changed since you saw this. Close this and look again.", "stale")
            if theirs and not system_desk.as_it_came(conn, link):
                raise private_line.No(f"How things hold here isn’t the same any more as in {link['title']}, so these parts can’t go on its page.", "refused")
            if theirs:
                _as_it_is(link, system)
            if theirs and pressed:
                _one_press(conn, link, project_id, wanted, about["shown"])
            who = _who()
            if (sent := of(project_id)).get("rows") and sent["who"] == who and any(row["state"] == "next" for row in sent["rows"]):
                raise private_line.No("The last time isn’t finished yet. Wait for it, or stop it first.", "waiting")
            id = _site_system(conn, host, project_id)
            public = _public(conn, host, project_id, wanted)
            had = _videos(conn, host, project_id, public)
            lost = [title for part, title in had.items() if not system_desk.films_of(project_id, part, title)]
            held = system_desk._asked.get(project_id)
            # The videos come from the site or the page meanwhile, and are no change of what somebody saw.
            stays = _up(conn, host, project_id) if whole else set()
            films = sorted((part, published.fingerprint(data)) for part, title in had.items() for data in system_desk.films_of(project_id, part, title).values())
            if not held or held[:2] != ((stamp, films), id):
                rows = system_desk.rows(conn, project_id, system, id, words, wanted, link=link, whole=whole, public=public, stays=stays)
                held = system_desk._asked[project_id] = (stamp, films), id, rows
            rows = held[2]
            told = packing._asked(private_line.ask, "GET", f"/projects/{id}") if not theirs else {}
            address = publish_desk._plain(told.get("address"))
        many = many_designs.is_many(system)
        word = "design" if many else "part"
        parts, title = [row for row in rows if row.part], link["title"] if theirs else (words.get("title") if whole else None) or (told.get("list") or {}).get("title") or json.loads(rows[0].packed.raw)["title"]
        count = f"{len(parts)} {word}{'' if len(parts) == 1 else 's'}"
        first = not told.get("latest") and not theirs
        with library() as conn:
            was = ((told.get("list") or {}).get("system") or {}).get("fits") or {}
            refit = whole and any(was.get(name, version) != version for name, version in system_desk._versions(conn, project_id, system).items())
        new = [row for row in parts if "for" not in (public.get(row.part, {}).get("list") or {})]  # not on this page yet, also with one of its own
        shows = {
            "account": True,
            "title": f"Publish {title} {'with' if many else 'and'} {count}?" if first and parts else f"Publish {title}?" if first else f"Update {publish_desk.named(title)} page?" if whole or not new else f"Add {count} to {publish_desk.named(title)} page?" if len(parts) != 1 else f"Add “{parts[0].title}” to {publish_desk.named(title)} page?",
            "about": publish_desk._card(title if whole else ", ".join(row.title for row in parts[:3]) + (f" and {len(parts) - 3} more" if len(parts) > 3 else ""), address or about["page"], rows[0].packed.files["picture.png"]),
            "after": None,
            "before": [
                [["A program checks each one first.", True], [" If it isn’t sure about one, a person looks at it, and the others go up.", False]],
                [["Then everybody can see them,", True], [f" with your name, {about['shown']}.", False]],
                [[f"You can take down one {word} or all of it any time.", True], [" Copies people already have stay with them.", False]],
            ] if first else [
                [["New parts don’t go on what people printed before,", True], [" so everything goes up together. A program checks it first.", False]] if refit else [["Everything else stays as it is.", True], [f" A program checks {'it' if len(parts) == 1 and not whole else 'these'} first, and then everybody can see {'it' if len(parts) == 1 and not whole else 'them'}.", False]],
                *([[[f"{'It stands' if len(parts) == 1 else 'They stand'} on {publish_desk.named(link['name'])} page with your name, {about['shown']}.", True]]] if theirs and link["name"] else []),
            ],
            "buttons": [{"act": "look", "label": "Look first", "look": "plain", "empty": True} if about.get("short") is True else {"act": "leave", "label": "Not now", "look": "plain"}, {"act": "yes", "label": "Publish all of it" if first and parts else "Publish it" if first else "Update it" if whole or not new else "Add it" if len(parts) == 1 else "Add them", "busy": "One moment…", "look": "accent", "empty": True}],
        }
        # They leave every list, and somebody who shared an address wants to know what becomes of it.
        if many and (alone := [row for row in new if row.part in public]):
            shows["before"].insert(0, [[f"“{alone[0].title}” is public already." if len(alone) == 1 else f"{len(alone)} of them are public already.", True], [f" {'Its address stays. It stands' if len(alone) == 1 else 'Their addresses stay. They stand'} on this page then, and no longer by {'itself' if len(alone) == 1 else 'themselves'}.", False]])
        if lost:
            shows["before"].append([[f"The video of “{lost[0]}” doesn’t go along." if len(lost) == 1 else f"{len(lost)} videos don’t go along.", True], [" nurb couldn’t make it for how the part is now. Its page shows the picture." if len(lost) == 1 else " nurb couldn’t make them for how the parts are now. Their pages show the pictures.", False]])
        return shows, {"project": project_id, "host": host, "system": id, "who": who, **({"yes": PRESS if pressed else PAGE} if theirs else {}), "latest": [[None, told.get("latest") or 0], *([part, one["latest"]] for part, one in public.items())], "marks": [[row.part, row.packed.mark] for row in rows], "stays": list(stays)}

    def said_yes(that, act, words, stop, thing):
        project_id = that["project"]
        with library() as conn:
            held = system_desk._asked.pop(project_id, None)
            if not held or [[row.part, row.packed.mark] for row in held[2]] != that["marks"]:
                raise private_line.No("Something has changed since you saw this. Close this and look again.", "stale")
            parts = {row["id"]: row for row in db.parts_of(conn, project_id)}
            designs = {row.part: publish_desk.design_of(conn, parts[row.part]) for row in held[2] if row.part}
            comes = {id: publish_desk.comes(conn, parts[id]) for id in designs}
            system = system_desk._of(conn, project_id)
            drawn = system_desk.drawn(system_desk.parts_of(conn, project_id, system)[0], {*designs, *that["stays"]}) if system and many_designs.is_many(system) else []
        with _going:
            _begin(project_id, {**{key: that[key] for key in ("host", "system", "who", "yes") if key in that}, "designs": designs, "comes": comes, "drawn": drawn}, held[2], dict(map(tuple, that["latest"])))
        publish_desk._write(project_id, "words.json", {key: value for key, value in system_desk.draft(project_id).items() if key != "news"})
        system_desk.stays(project_id, list(designs), False)
        db.changed("project", project_id, project_id)

    def down(about):
        project_id, host = about["project"], about["host"]
        with library() as conn, publish_desk._said():
            link = system_desk.link_of(conn, project_id, host)
            if link is None or link["made"] != "own":
                raise private_line.No("It isn’t public any more.", "gone")
            told = packing._asked(private_line.ask, "GET", f"/projects/{link['system']}")
            if told["state"] in ("down", "removed"):
                raise private_line.No("It isn’t public any more.", "gone")
            if not told.get("latest"):
                return _call_off(conn, project_id, host, link["system"])
        try:
            png = publish_desk.public_picture(project_id)
        except ValueError:
            png = None
        its = told.get("list") or {}
        title, one = its.get("title") or "this", "design" if (its.get("system") or {}).get("whole") == "set" else "part"
        shows = {
            "account": True, "title": f"Take {title} and its {one}s down?",
            "about": publish_desk._card(title, publish_desk._plain(told.get("address")) or about["page"], png) if png else None,
            "before": [
                [[f"Its page and the pages of the {one}s on it are gone at once.", True], [" Copies people already have stay with them.", False]],
                [["Nothing changes on this computer.", True], [" You can publish it again later.", False]],
            ],
            "buttons": [{"act": "leave", "label": "Leave it up", "look": "plain"}, {"act": "yes", "label": "Take all of it down", "look": "ink", "empty": True}],
        }
        return shows, {"project": project_id, "host": host, "system": link["system"]}

    def taken_down(that, act, words, stop, thing):
        end(that["project"])
        with library() as conn, publish_desk._said(UNKNOWN):
            if that.get("waits"):
                _called_off(that)
            else:
                packing._asked(private_line.ask, "DELETE", f"/systems/{that['system']}")
            # A part with a page of its own that never stood on this one stays up.
            gone = {one["id"] for one in packing._asked(private_line.ask, "GET", "/me/projects")["projects"] if one["state"] in ("down", "removed")}
            for part, there in _ours(conn, that["project"], that["host"]).items():
                if there not in gone:
                    continue
                db.drop_publication(conn, part, that["host"])
                publish_desk._write(part, "sent.json", {"host": that["host"], "down": True})
            system_desk.unlink(conn, that["project"], that["host"])
        publish_desk._write(that["project"], "sent.json", {"host": that["host"], "down": True})
        publish_desk._write(that["project"], "going.json", {})

    return {"publish-system": (publish, said_yes), "take-down-system": (down, taken_down)}


def _call_off(conn, project_id, host, id):
    """The question for one that nobody has seen yet, because its first look isn't over. The site knows it as a system only once it is public, so each thing is called off by itself."""
    system = system_desk._of(conn, project_id)
    title, one = system_desk.draft(project_id).get("title") or db.get_project(conn, project_id)["name"], "design" if system and many_designs.is_many(system) else "part"
    shows = {
        "account": True, "title": f"Don’t publish {title}?", "about": None,
        "before": [[[f"It never goes public, and neither do the {one}s that go with it.", True], [f" A {one} that was public before stays up as it was.", False]], [["Nothing changes on this computer.", True], [" You can publish it again later.", False]]],
        "buttons": [{"act": "leave", "label": "Keep waiting", "look": "plain"}, {"act": "yes", "label": "Don’t publish it", "look": "ink", "empty": True}],
    }
    return shows, {"project": project_id, "host": host, "system": id, "waits": sorted(_ours(conn, project_id, host).values()), "new": sorted(row["project"] for row in of(project_id).get("rows", ()) if row.get("project") and not row["latest"])}


def _called_off(that):
    known = {one["id"]: one for one in packing._asked(private_line.ask, "GET", "/me/projects")["projects"]}
    for id in (that["system"], *that["waits"]):
        if (one := known.get(id)) is None or one["state"] in ("down", "removed"):
            continue
        if one["latest"] and id not in that["new"]:  # public by itself before: only what waits goes
            if waits := one.get("waiting"):
                packing._asked(private_line.ask, "DELETE", f"/projects/{id}/versions/{waits['version']}")
        else:
            packing._asked(private_line.ask, "DELETE", f"/projects/{id}")


def _as_it_is(link, system):
    """Refuses parts for a system that nobody can see any more, or that holds in another way by now."""
    now = _theirs(link, system)
    if now["gone"]:
        raise private_line.No(f"{link['title']} isn’t public any more.", "gone")
    if now["behind"]:
        raise private_line.No(f"{link['title']} has changed how its parts hold. Check yours again first.", "behind")


def _one_press(conn, link, project_id, ids, shown):
    """Refuses a yes without the page wherever somebody should see it first."""
    if packing._asked(private_line.ask, "GET", "/me").get("one_press") is not True:
        raise private_line.No(system_joined.WHY["first"], "show_page")
    for id in ids:
        words, had = publish_desk.draft(id), system_desk._ready.get(project_id, {}).get(id)
        if had is None:
            raise private_line.No("Something has changed since you saw this. Look again.", "stale")
        if why := system_joined.stands_out(conn, had, link, shown, words):
            raise private_line.No(system_joined.WHY[why], "show_page")


def _public(conn, host, project_id, ids):
    """{part: what the site tells of it} for those of these parts that are public already, with a page of their own or on this one."""
    ours = _ours(conn, project_id, host)
    known = {one["id"]: one for one in packing._asked(private_line.ask, "GET", "/me/projects")["projects"]} if ours else {}
    there = {id: known[ours[id]] for id in ids if id in ours and ours[id] in known}
    return {id: packing._asked(private_line.ask, "GET", f"/projects/{one['id']}") for id, one in there.items() if one["latest"] and one["state"] not in ("down", "removed")}


def _up(conn, host, project_id):
    """The parts of this project that others can see now."""
    ours = _ours(conn, project_id, host)
    known = {one["id"] for one in packing._asked(private_line.ask, "GET", "/me/projects")["projects"] if one["state"] == "public"} if ours else ()
    return {part for part, there in ours.items() if there in known}


def _videos(conn, host, project_id, public):
    """{part: the name on its page} of those whose page has a video, or may have one: the site leaves long ones out of what it tells. A part
    that joined a system has one only when nurb remembers it. What still shows the part as it is comes from the site and is kept."""
    out = {}
    for id, told in public.items():
        had, was, sent = system_desk._ready.get(project_id, {}).get(id), told.get("list") or {}, publish_desk._read(id, "sent.json")
        if had is None or not (had.plan or {}).get("steps") or publish_desk.draft(id).get("video") is False:
            continue
        row = conn.execute("SELECT * FROM parts WHERE id = ?", (id,)).fetchone()
        entries = [one for one in was.get("files") or () if one["kind"] == "film"]
        knows = sent.get("project") == told["id"] and sent.get("version") == told["latest"]
        if not entries and not (sent.get("film") is True if knows else "for" not in was):
            continue
        title = out[id] = system_desk.called(row, was)
        if len(entries) == 2 and title == was["title"] and not system_desk.films_of(project_id, id, title) and not publish_desk._changed(conn, id, host, told):
            with contextlib.suppress(private_line.No, published.Refused):  # without it, the page makes it anew
                for entry in entries:
                    with engine_run.store_released():
                        data = others._file(host, told, entry)
                    system_desk.add_film(project_id, id, entry["path"], title, data)
    return out


def _ours(conn, project_id, host):
    """{part: its project there} of this library's project."""
    return {row["part_id"]: row["project"] for row in conn.execute("SELECT p.part_id, p.project FROM publications p JOIN parts ON parts.id = p.part_id WHERE parts.project_id = ? AND p.host = ?", (project_id, host))}


def answers(library):
    """What the app asks without the modal. `system-add` alone makes something public, and only the app's own button may ask for it."""

    def add(about):
        """The button beside a finished part is the yes: one part of one's own, for somebody else's system, on its terms."""
        project_id, host, part_id = about["project"], about["host"], about["part"]
        with library() as conn, publish_desk._said():
            _, system = _project(conn, about)
            link = system_desk.other(conn, project_id)
            if link is None or link["host"] != host:
                raise private_line.No("This isn’t for somebody else’s system any more.", "gone")
            if not system_desk.as_it_came(conn, link):
                raise private_line.No(f"How things hold here isn’t the same any more as in {link['title']}, so this can’t go on its page.", "refused")
            # The yes is to what was on the screen, and an agent can be at work on it.
            now = lambda: conn.execute("SELECT current_revision_id FROM parts WHERE id = ?", (part_id,)).fetchone()  # noqa: E731
            if (run := db.latest_ok_run(conn, part_id)) is None or run["id"] != about.get("build") or now()[0] != run["revision_id"]:
                raise private_line.No(MOVED, "changed")
            system_desk.ready(conn, project_id, part_id)
            one = next((one for one in system_desk.parts_of(conn, project_id, system, "other")[0] if one.row["id"] == part_id), None)
            if one is None or one.why or not one.fits:
                raise private_line.No(one.why if one and one.why else "It doesn’t go on yet.", "fit")
            _as_it_is(link, system)
            # The yes is of whoever pressed, and another one can have signed in since.
            if (who := _who()) != about["who"]:
                raise private_line.No("Somebody else is signed in now. Look at it, and press again.", "changed")
            _one_press(conn, link, project_id, [part_id], about["shown"])
            if (sent := of(project_id)).get("rows") and sent["who"] == who and any(row["state"] == "next" for row in sent["rows"]):
                raise private_line.No("The last time isn’t finished yet. Wait for it, or stop it first.", "waiting")
            public = _public(conn, host, project_id, [part_id])
            had = _videos(conn, host, project_id, public)
            if any(not system_desk.films_of(project_id, part, title) for part, title in had.items()):
                raise private_line.No("nurb couldn’t make its video for how it is now, so it would lose it.", "show_page")
            rows = system_desk.rows(conn, project_id, system, link["system"], {"license": link["license"]}, [part_id], link=link, whole=False, public=public)
            if json.loads(rows[0].packed.raw)["license"] != link["license"]:
                raise private_line.No(system_joined.WHY["terms"], "show_page")
            design = publish_desk.design_of(conn, one.row)
            if now()[0] != run["revision_id"] or not packing.unchanged(conn, system_desk._ready[project_id][part_id]):
                raise private_line.No(MOVED, "changed")
        with _going:
            _begin(project_id, {"host": host, "system": link["system"], "who": who, "yes": PRESS, "designs": {part_id: design}}, rows, {id: told["latest"] for id, told in public.items()})
        system_desk.stays(project_id, [part_id], False)
        db.changed("project", project_id, project_id)
        return _told(of(project_id))

    def state(about):
        """Where all of it stands: the system at the site, each part, what is new since, and what is on its way."""
        project_id, host = about["project"], about["host"]
        with library() as conn, publish_desk._said():
            _, system = _project(conn, about)
            link, ours = system_desk.link_of(conn, project_id, host), _ours(conn, project_id, host)
            sent = of(project_id)
            going = _told(sent) if sent.get("rows") and sent["who"] == _who() else None
            own = link is None or link["made"] == "own"
            theirs = None if own else _theirs(link, system)
            parts, first = system_desk.parts_of(conn, project_id, system, "own" if own else "other")
            words = system_desk.draft(project_id)
            if link is None and not ours:
                return {"project": None, "parts": {}, "apart": [], "new": [], "rest": [], "changed": [], "whole": False, "fits": [], "texts": {}, "theirs": None, "going": going, "others": 0, "down": publish_desk._read(project_id, "sent.json").get("down") is True}
            known = {one["id"]: one for one in packing._asked(private_line.ask, "GET", "/me/projects")["projects"]}
            told = None
            if own and link is not None:
                with contextlib.suppress(packing.No):
                    told = packing._asked(private_line.ask, "GET", f"/projects/{link['system']}")
                if told and not told["yours"]:
                    told = None  # somebody else who uses this computer published it
                if told and told["state"] in ("down", "removed", "new") and not told.get("waiting"):
                    told = None if told["state"] != "removed" else told
            its = {part: known[there] for part, there in ours.items() if there in known and known[there]["state"] not in ("down", "removed")}
            here = {one.row["id"] for one in parts}
            texts = {part: text for part, one in its.items() if part in here and one["latest"] and (text := system_texts.public(private_line.ask, part, one)) is not None}
            apart = []
            if own and told and told.get("latest"):
                # A page of one's own is not this page. What was sent and isn't through yet is on its way here.
                here = {row["project"] for row in of(project_id).get("rows", ()) if row["state"] in ("checking", "held")}
                with contextlib.suppress(packing.No):
                    here |= {one["id"] for one in packing._asked(private_line.ask, "GET", f"/systems/{told['id']}")["parts"]}
                    apart = [part for part, one in its.items() if one["id"] not in here and one["state"] == "public" and not one.get("waiting")]
                its = {part: one for part, one in its.items() if part not in apart}
            if not own:
                its = {part: one | _same_as(host, one) for part, one in its.items()}
            # Parts by other people since they last looked at the page.
            many = many_designs.is_many(system)
            others = ((known.get(told["id"]) or {}).get("system") or {}).get("new") or 0 if told else 0
            up = bool(told and told.get("latest")) or not own and not theirs["gone"] and not theirs["behind"]  # first with how it holds now
            listed = ((told or {}).get("list") or {}).get("system") or {}
            now = {name: version for one in (*parts, *first) for name, version in (one.fits or {}).items()}
            # A fit that no longer goes together with what is public: everything that uses it goes up together.
            fits = sorted(name for name, version in now.items() if listed.get("fits", {}).get(name, version) != version)
            stale = lambda one: bool(set(one.fits or ()) & set(fits))  # noqa: E731
            new = [one.row["id"] for one in parts if one.row["id"] not in its and system_desk.chosen(one, words)] if up else []
            rest = [one.row["id"] for one in parts if one.row["id"] not in its and one.row["id"] not in new and not one.why and (one.fits or many)] if up else []
            changed = [one.row["id"] for one in parts if one.row["id"] in its and not one.why and (stale(one) or publish_desk._changed(conn, one.row["id"], host, its[one.row["id"]]) or system_texts.another(one.row["id"], texts.get(one.row["id"])))] if up else []
            sent = publish_desk._read(project_id, "sent.json")
            # Its picture still shows one that was taken down or is another now. A new one is on the page by itself.
            stale_picture = many and any(id not in its or id in changed for id in sent.get("drawn", ()))
            whole = bool(told and told.get("latest")) and (bool(fits) or stale_picture or sent.get("project") == told["id"] and sent.get("version") == told["latest"] and sent.get("design") != system_desk.sent_digest(conn, project_id, system))
        return {"project": told, "parts": its, "apart": apart, "new": new, "rest": rest, "changed": changed, "whole": whole, "fits": fits, "texts": texts, "theirs": theirs, "going": going, "down": told is None and sent.get("down") is True, "others": others, "wrong": {one.row["id"]: {"why": one.why, "ask": one.ask} for one in parts if one.broken}}

    def videos(about):
        """[{"part", "title"}] of the videos that the page has to make anew, because these parts would lose theirs."""
        project_id, host = about["project"], about["host"]
        with library() as conn, publish_desk._said():
            _project(conn, about)
            held = system_desk._ready.get(project_id, {})
            wanted = [id for id in about["parts"] if id in held and (held[id].plan or {}).get("steps")]
            found = _videos(conn, host, project_id, _public(conn, host, project_id, wanted)) if wanted else {}
            return [{"part": part, "title": title} for part, title in found.items() if not system_desk.films_of(project_id, part, title)]

    def on(about):
        with library() as conn:
            return go(conn, about["host"], about["project"])

    def stop(about):
        return end(about["project"])

    def waits(about):
        """The projects of this library with something on its way, for a nurb that was just opened."""
        with library() as conn:
            return [row["id"] for row in conn.execute("SELECT id FROM projects") if row["id"].isalnum() and any(one["state"] in ("next", "checking") for one in of(row["id"]).get("rows", ()))] if systems.OPEN else []

    def card(about):
        """What waits to be published, for somebody who creates their profile first."""
        with library() as conn:
            _, system = _project(conn, about)
            if many_designs.is_many(system):
                title, drawn = system_desk.draft(about["project"]).get("title") or db.get_project(conn, about["project"])["name"], system_routes.picture(conn, about["project"], about["parts"])
                return publish_desk._card(title, None, drawn) if drawn else None
            first = [one.row["id"] for one in system_desk.parts_of(conn, about["project"], system)[1]]
            glb, _ = system_desk.picture(conn, about["project"], [*first, *about["parts"]])
            row = conn.execute("SELECT * FROM parts WHERE id = ?", (about["parts"][0],)).fetchone() if len(about["parts"]) == 1 and about.get("whole") is not True else None
            title = project_files.titled(row) if row else system_desk.draft(about["project"]).get("title") or db.get_project(conn, about["project"])["name"]
        return publish_desk._card(title, None, share.cutout(glb)) if glb else None

    return {"system-card": card, "system-videos": videos, "system": state, "system-go": on, "system-stop": stop, "systems-going": waits, "system-add": add, "system-renew": lambda about: system_joined.renew(library, about)}


_same = {}  # {(a project, its version): (when, what the site said)}


def _same_as(host, one):
    """{"same_as": the part that the system's page shows in place of this very same one}, or {}. Only the project itself says it, not the
    list of one's own, and it isn't asked again for a while."""
    key = one["id"], one.get("latest")
    if not one.get("latest") or one["state"] != "public":
        return {}
    if key not in _same or time.monotonic() - _same[key][0] > 300:
        try:
            said = packing._asked(private_line.ask, "GET", f"/projects/{one['id']}").get("same_as")
        except packing.No:
            return {}
        _same[key] = time.monotonic(), said if isinstance(said, dict) and str(said.get("address", "")).startswith(("https://", host)) else None
    there = _same[key][1]
    return {"same_as": {field: there.get(field) for field in ("id", "address", "title", "by")}} if there else {}


def _theirs(link, system):
    """Somebody else's system as it is on the site now. `behind` are the fits that are newer there than here."""
    out = {key: link[key] for key in ("title", "name", "system", "license")} | {"gone": False, "behind": [], "one_press": packing._asked(private_line.ask, "GET", "/me").get("one_press") is True}
    try:
        told = packing._asked(private_line.ask, "GET", f"/projects/{link['system']}")
    except packing.No as why:
        if why.status not in (404, 410):
            raise
        return out | {"gone": True}
    return out | {"gone": told.get("shown") is not True, "behind": system_joined.behind(system, told.get("list"))}
