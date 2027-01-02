"""A pretend nurb.app that follows docs/people/PROTOCOL.md and keeps everything in memory. It is there to replay the races in
docs/people/fixtures/races.json, and for the app's tests to talk to. It serves no pages and checks no pictures: a test says
what the look came to."""

import base64
import json
import re

from nurb import published


class Answer(Exception):
    def __init__(self, status, **said):
        self.status, self.said = status, said


def no(status, code, **more):
    raise Answer(status, code=code, **more)


def through_the_app(path, status, answer, account):
    """What the engine hears: the app keeps the name and the address of an account to itself, `relay` in desktop/src-tauri/src/people.rs."""
    if path != "/me" or status != 200:
        return status, answer
    return status, {key: answer.get(key) for key in ("about", "picture", "picture_waiting", "words_waiting", "follows", "one_press")} | {"who": f"account of {account}"}


class Site:
    def __init__(self):
        self.people, self.sessions, self.projects, self.links, self.builds, self.reports = {}, {}, {}, {}, {}, {}
        self.open = True
        self.made = 0
        self.off, self.a_time = {}, 100  # {a system: what its owner took off its page}, and how many parts or systems are in one answer

    # --- what a test sets up or lets happen ---

    def person(self, name, *sessions):
        self.people[name] = {"name": name, "state": "fine", "pictures": []}
        self.sessions |= dict.fromkeys(sessions, name)

    def link(self, id, token):
        self.links[id] = {"token": token, "state": "up", "project": None}

    def look(self, project, n, came_to, reason=None, look=None):
        """A look at one version is done: "fine", "hold" or "refuse". Each look has a number and counts once: an answer that
        comes twice, or after its version is gone, changes nothing."""
        project = self.projects[project]
        version = project["versions"].get(n)
        if not version or version["state"] not in ("checking", "held") or look not in (None, version["look"]):
            return
        version["look"] += 1
        version["reason"] = reason
        if came_to == "refuse":
            version["state"] = "refused"
        elif came_to == "hold" or project["state"] == "hidden" or self.people[project["by"]]["state"] != "fine":
            version["state"] = "held"
        else:
            version["state"] = "public"
            project |= {"state": "public", "public": n}
            self._forward(project)

    def _forward(self, project):
        link = self.links.get(project["old_link"])
        if project["public"] and link and link["state"] == "up":
            link |= {"state": "moved", "project": project["id"]}

    def look_at_build(self, build, edit, came_to, reason=None, look=None):
        """The same for what somebody says about having made it. `edit` is which of its wordings was looked at."""
        build = self.builds[build]
        waiting = build["waiting"]
        if build["state"] == "down" or not waiting or waiting["edit"] != edit or waiting["state"] not in ("checking", "held") or look not in (None, waiting["look"]):
            return
        waiting["look"] += 1
        if came_to == "fine" and self.people[build["by"]]["state"] == "fine":
            build |= {"state": "public", "shown": waiting, "waiting": None}
        else:
            waiting |= {"state": "refused" if came_to == "refuse" else "held", "reason": reason}

    def look_at_picture(self, name, sent, came_to, reason=None):
        """The same for the picture beside a name. `sent` counts what that person has sent."""
        pictures = self.people[name]["pictures"]
        one = pictures[sent - 1]
        if one["state"] not in ("checking", "held"):
            return
        one |= {"state": {"refuse": "refused", "hold": "held"}.get(came_to, "public" if self.people[name]["state"] == "fine" else "held"), "reason": reason}
        if one["state"] == "public":
            for old in pictures[: sent - 1]:
                old["state"] = "gone"

    def desk(self, project, does, reason=None):
        """"hide", "free" or "remove" a project."""
        project = self.projects[project]
        if project["state"] == "removed" or project["state"] == "down" and does != "remove":
            return
        if does == "remove":
            self._end(project, "removed")
            project["reason"] = reason
        elif does == "hide" and project["state"] == "public":
            project["state"] = "hidden"
        elif does == "free" and project["state"] == "hidden":
            project["state"] = "public"

    def hide_picture(self, project, sha256):
        self.projects[project]["hidden"].add(sha256)

    def stop(self, name, state="stopped"):
        self.people[name]["state"] = state

    def a_day_passes(self):
        for project in self.projects.values():
            for version in project["versions"].values():
                if version["state"] == "draft":
                    version["state"] = "gone"

    def _end(self, project, state):
        project["untold"] = state == "removed" or project["state"] == "hidden" or project.get("untold", False)  # taking it down doesn't bring back what was hidden
        project["state"] = state
        for version in project["versions"].values():
            if version["state"] in ("draft", "checking", "held"):
                version["state"] = "gone"
        if link := self.links.get(project["old_link"]):
            link |= {"state": "down", "project": project["id"]}  # also before the project was ever public

    # --- requests ---

    def ask(self, session, request, body=b""):
        """(status, answer) for "POST /projects" and the like. `body` is bytes, or something to send as JSON. What the real
        one gets as the header Idempotency-Key is `key` in the query here."""
        method, path = request.split(" ")
        path, _, query = path.partition("?")
        for (wanted, pattern), handle in ROUTES.items():
            if wanted == method and (found := re.fullmatch(pattern, path)):
                try:
                    who = self.sessions.get(session)
                    if who and self.people[who]["state"] == "deleted":
                        who = None
                    return handle(self, who, body, *found.groups(), **dict(one.split("=") for one in query.split("&") if one))
                except Answer as said:
                    return said.status, said.said
                except published.Refused as why:
                    return 422, {"code": why.code, "where": why.where, "error": str(why)}
        raise AssertionError(f"nothing answers {request}")

    def _own(self, who, id, *, change=True):
        if not who:
            no(401, "signed_out")
        project = self.projects.get(id) or no(404, "unknown")
        if project["by"] != who:
            no(403, "not_yours")
        if change:
            if project["state"] in ("down", "removed"):
                no(410, "gone", state=project["state"])
            self._may(who)
            if project["state"] == "hidden":
                no(409, "hidden")
        return project

    def _may(self, who):
        if self.people[who]["state"] != "fine":
            no(403, "stopped")
        if not self.open:
            no(503, "paused")

    def _waiting(self, project):
        return next((v for v in project["versions"].values() if v["state"] in ("draft", "checking", "held")), None)

    def _missing(self, project, version):
        return sorted({one["sha256"] for one in version["read"].said["files"]} - set(project["have"]))

    def _told(self, project, version):
        return {"news": version["read"].said.get("news"), "version": version["n"], "state": version["state"], "mark": version["read"].mark, "missing": self._missing(project, version) if version["state"] == "draft" else [], "ignored": list(version["read"].ignored), **({"reason": version["reason"]} if version.get("reason") else {})}

    def new_project(self, who, body):
        if not who:
            no(401, "signed_out")
        self._may(who)
        if "designs" in body:
            return 200, {"ids": [self.new_project(who, {"design": one})[1]["id"] for one in body["designs"]]}
        old = body.get("old_link")
        if old:
            link = self.links.get(old["id"])
            if not link or link["token"] != old["token"] or link["state"] == "down":
                no(403, "not_your_link")
        lives = [one for one in self.projects.values() if one["state"] not in ("down", "removed")]
        project = next((one for one in lives if one["by"] == who and one["design"] == body["design"]), None)
        if old:
            # One link, one project: whoever has it already keeps it, and a project never gets a second one.
            owner = next((one for one in lives if one["old_link"] == old["id"]), None)
            if owner and owner is not project or project and project["old_link"] not in (None, old["id"]):
                no(409, "link_taken")
        if project:
            if old:
                project["old_link"] = old["id"]
                self._forward(project)
            return 200, {"id": project["id"], "old_link": project["old_link"]}
        self.made += 1
        id = f"project{self.made:03}"
        self.projects[id] = {"id": id, "by": who, "design": body["design"], "state": "new", "public": 0, "versions": {}, "have": {}, "hidden": set(), "old_link": old and old["id"], "reason": None}
        return 201, {"id": id, "old_link": old and old["id"]}

    def new_version(self, who, body, id, after, key):
        project, after = self._own(who, id), int(after)
        for version in project["versions"].values():
            if version["key"] == key:
                if (version["raw"], version["after"]) != (body, after):
                    no(409, "key_used")
                return 200, self._told(project, version)  # also when it was called off meanwhile
        if waiting := self._waiting(project):
            no(409, "waiting", version=waiting["n"])
        if after != project["public"]:
            no(409, "changed", version=project["public"])
        read = published._read(body, sent=True)
        self._license(project, read.said)
        n = len(project["versions"]) + 1
        version = project["versions"][n] = {"n": n, "after": after, "key": key, "raw": body, "state": "draft", "read": read, "look": 1, "reason": None}
        return 201, self._told(project, version)

    def _license(self, project, said):
        nc = published.LICENSES[1]
        sources = {one["id"] for one in said["from"]}
        for one, n in ((one["id"], one["version"]) for one in said["from"]):
            found = self.projects.get(one)
            version = found and found["versions"].get(n)
            # Every version that was ever public counts, also of a project that is gone.
            if not version or version["state"] != "public" or one == project["id"]:
                no(422, "source", where="from")
            if version["read"].said["license"] == nc and said["license"] != nc:
                no(422, "source_license", where="license")
        if project["public"]:
            now = project["versions"][project["public"]]["read"].said
            if now["license"] != nc and said["license"] == nc:
                no(422, "license_kept", where="license")
            if not {one["id"] for one in now["from"]} <= sources:
                no(422, "credit_kept", where="from")

    def put_file(self, who, body, id, sha256):
        project = self._own(who, id)
        if sha256 in project["have"]:
            return 200, {}
        version = self._waiting(project)
        if not version or version["state"] != "draft":
            no(409, "no_draft")
        entry = next((one for one in version["read"].said["files"] if one["sha256"] == sha256), None) or no(409, "no_draft")
        published.same(entry, body)
        published.look(entry["kind"], entry["path"], body)
        project["have"][sha256] = body
        return 200, {}

    def publish(self, who, body, id, n):
        project = self._own(who, id)
        version = project["versions"].get(int(n)) or no(404, "unknown")
        if version["state"] in ("gone", "refused"):
            no(410, "gone", state=version["state"])
        if body["mark"] != version["read"].mark:
            no(409, "other_list")
        if body.get("yes") not in (None, "page", "one-press"):
            no(422, "field", where="yes")
        if version["state"] == "draft":
            said = version["read"].said
            if body.get("yes") == "one-press" and (not self._knows_the_page(who) or not (core := self._system(said.get("for", {}).get("system"))) or core["by"] == who or self._public_list(core)["license"] != said["license"] or any(one["kind"] == "photo" for one in said["files"])):
                no(409, "show_page")
            if missing := self._missing(project, version):
                no(409, "files_missing", missing=missing)
            # Everything again and together: a file from an earlier version can stand here under another name.
            published.check(version["raw"], {one["path"]: project["have"][one["sha256"]] for one in version["read"].said["files"]})
            version["state"] = "checking"
        return 200, self._told(project, version)

    def call_off(self, who, body, id, n):
        project = self._own(who, id, change=False)
        version = project["versions"].get(int(n)) or no(404, "unknown")
        if version["state"] == "public":
            no(409, "already_public")
        if version["state"] != "refused":
            version["state"] = "gone"
        return 200, {"state": version["state"]}

    def take_down(self, who, body, id):
        project = self._own(who, id, change=False)
        if project["state"] not in ("down", "removed"):
            core = self._system(self._public_list(project).get("for", {}).get("system")) if project["public"] else None
            self._end(project, "down")
            # The last of many designs takes the project along.
            if core and core["by"] == who and self._public_list(core)["system"]["whole"] == "set" and not self._parts(core["id"]):
                self._end(core, "down")
        return 200, {"state": project["state"]}

    def _public_list(self, project):
        return project["versions"][project["public"]]["read"].said

    def _seen(self, project):
        return project["state"] == "public" and self.people[project["by"]]["state"] == "fine"

    def _system(self, id):
        """A system that others can see, or None."""
        one = self.projects.get(id)
        return one if one and self._seen(one) and "system" in self._public_list(one) else None

    def _knows_the_page(self, who):
        """They put a part on somebody else's system before, so they have seen a whole page."""
        for one in self.projects.values():
            for version in one["versions"].values():
                core = self.projects.get(version["read"].said.get("for", {}).get("system"))
                if one["by"] == who and core and core["by"] != who and version["state"] not in ("draft", "gone"):
                    return True
        return False

    def _parts(self, id):
        many = (core := self._system(id)) and self._public_list(core)["system"]["whole"] == "set"  # only its owner adds to one of those
        return [one for one in self.projects.values() if (not many or one["by"] == core["by"]) and self._seen(one) and "system" not in (said := self._public_list(one)) and said.get("for", {}).get("system") == id and one["id"] not in self.off.get(id, ())]

    def _same(self, project):
        """The part of that system with the very same print files that was there first, or None."""
        said = self._public_list(project) if project["public"] else {}
        prints = lambda one: {file["sha256"] for file in one["files"] if file["kind"] in ("stl", "3mf")}  # noqa: E731
        for one in self._parts(said["for"]["system"]) if "for" in said else ():
            if one is project:
                return None
            if prints(said) and prints(self._public_list(one)) == prints(said):
                return {"id": one["id"], "address": f"https://nurb.app/@{one['by']}/{one['id']}", "title": self._public_list(one)["title"], "by": {"name": one["by"], "shown": one["by"]}}
        return None

    def show_system(self, who, body, id, next=None):
        """Which parts a system has right now, those of its owner and those of everybody else."""
        _, core = self.show(None, body, id)
        if "system" not in core["list"]:
            no(404, "unknown")

        def told(one):
            said = self._public_list(one)
            return {"id": one["id"], "address": f"https://nurb.app/@{one['by']}/{one['id']}", "title": said["title"], "version": one["public"], "at": f"2027-01-04T00:00:00.{self._when(one):03}Z", "say": said["for"].get("say"), "fits": said["for"]["fits"], "picture": None}

        parts, owner = self._parts(id), self.projects[id]["by"]
        others = [one for one in reversed(parts) if one["by"] != owner]
        at = next and [one["id"] for one in others].index(next) + 1 or 0
        now = others[at : at + self.a_time]
        return 200, {
            "id": id, "address": f"https://nurb.app/@{core['by']['name']}/{id}", "title": core["list"]["title"], "version": core["version"], "parts": [told(one) for one in parts if one["by"] == owner],
            "others": [{**told(one), "by": {"name": one["by"], "shown": one["by"]}} for one in now], "next": now[-1]["id"] if at + len(now) < len(others) else None,
        }

    def _when(self, one):
        """Which of all versions this one was, because nothing here has a clock."""
        return one["versions"][one["public"]].setdefault("nth", sum(len(project["versions"]) for project in self.projects.values()))

    def show_systems(self, who, body, page="1"):
        found = [one for one in self.projects.values() if self._system(one["id"]) and self._public_list(one)["system"]["whole"] != "set"]
        cards = []
        for one in found[(int(page) - 1) * self.a_time : int(page) * self.a_time]:
            said, parts = self._public_list(one), self._parts(one["id"])
            cards.append({
                "id": one["id"], "address": f"https://nurb.app/@{one['by']}/{one['id']}", "title": said["title"], "about": said.get("about") or "", "by": {"name": one["by"], "shown": one["by"]}, "license": said["license"],
                "whole": said["system"]["whole"], "facts": said["system"]["facts"], "fits": said["system"]["fits"], "parts": len(parts) + sum("file" in first and not first.get("test") for first in said["system"]["first"]), "people": len({one["by"], *(part["by"] for part in parts)}), "new": len(parts),
                "picture": None, "on": "2027-01-04",
            })
        return 200, {"all": len(found), "systems": cards}

    def hide_part(self, who, body, id, part, hide=True):
        self._own(who, id, change=False)
        if hide and not any(one["id"] == part and one["by"] != who and self._public_list(one).get("for", {}).get("system") == id for one in self.projects.values() if one["public"]):
            no(404, "unknown")
        (self.off.setdefault(id, set()).add if hide else self.off.get(id, set()).discard)(part)
        return 200, {"hidden": hide}

    def show_part(self, who, body, id, part):
        return self.hide_part(who, body, id, part, hide=False)

    def drop_system(self, who, body, id):
        project = self._own(who, id, change=False)
        if not project["public"]:
            no(404, "unknown")  # it is one only once it was public
        for one in [project, *self.projects.values()]:
            last = one["versions"].get(max(one["versions"], default=0))
            if one["by"] == who and one["state"] not in ("down", "removed") and (one is project or last and last["read"].said.get("for", {}).get("system") == id):
                self._end(one, "down")
        return 200, {"state": project["state"]}

    def own_picture(self, who, body, id, n):
        project = self._own(who, id, change=False)
        version = project["versions"].get(int(n)) or no(404, "unknown")
        sha256 = next(one["sha256"] for one in version["read"].said["files"] if one["kind"] == "picture")
        png = project["have"].get(sha256) if version["state"] != "gone" else None
        return 200, {"picture": png and f"data:image/png;base64,{base64.b64encode(png).decode()}"}

    def show(self, who, body, id, n=None):
        link = self.links.get(id)
        project = self.projects.get(link["project"] if link and link["state"] in ("moved", "down") and link["project"] else id) or no(404, "unknown")
        mine = project["by"] == who
        if not mine:
            if project["state"] == "new":
                no(404, "unknown")
            if project["state"] in ("down", "removed"):
                no(410, "gone")
            if project["state"] == "hidden" or self.people[project["by"]]["state"] != "fine":
                no(404, "hidden")
        out = {"id": project["id"], "state": project["state"], "by": {"name": project["by"], "shown": ""}, "latest": project["public"], "yours": mine, "shown": project["state"] == "public" and self.people[project["by"]]["state"] == "fine"}
        if mine:
            if (same := self._same(project)) is not None:
                out["same_as"] = same
            waiting = self._waiting(project)
            last = list(project["versions"].values())[-1:] if not waiting else []
            out |= {"waiting": self._told(project, waiting) if waiting else None, "refused": self._told(project, last[0]) if last and last[0]["state"] == "refused" else None}
            if project["reason"]:
                out["reason"] = project["reason"]
        wanted = int(n) if n else project["public"]
        if project["state"] in ("public", "hidden") and wanted:
            version = project["versions"].get(wanted)
            if not version or version["state"] != "public":
                no(404, "unknown")
            said = version["read"].said
            out["version"] = wanted
            out["list"] = {**said, "files": [one for one in said["files"] if one["sha256"] not in project["hidden"]]}
            out["credits"] = [self._credit(one) for one in said["from"]]
        return 200, out

    def _credit(self, source):
        """Name and address go with the account. The title stays."""
        project = self.projects[source["id"]]
        said, name = project["versions"][source["version"]]["read"].said, project["by"]
        ended = self.people[name]["state"] == "deleted"
        return {**source, "title": said["title"], "name": None if ended else name, "address": None if ended else f"https://nurb.app/@{name}/{project['id']}", "license": said["license"]}

    def file(self, who, body, id, sha256):
        """An address of a file, handed out earlier: it asks each time."""
        project = self.projects.get(id) or no(404, "unknown")
        shown = {one["sha256"] for version in project["versions"].values() if version["state"] == "public" for one in version["read"].said["files"]}
        if project["state"] != "public" or self.people[project["by"]]["state"] != "fine" or sha256 not in shown - project["hidden"]:
            no(404, "unknown")
        return 200, {}

    def new_build(self, who, body, id, key):
        if not who:
            no(401, "signed_out")
        words = self._words(body)
        for one in self.builds.values():
            if one["by"] == who and one["key"] == key:
                if one["asked"] != (id, body["version"], words):
                    no(409, "key_used")
                return 200, self._said(one)
        self._may(who)
        project = self.projects.get(id) or no(404, "unknown")
        version = project["versions"].get(body["version"])
        if project["state"] != "public" or not version or version["state"] != "public":
            no(410, "gone")
        name = f"build{len(self.builds) + 1:05}"
        one = self.builds[name] = {"id": name, "by": who, "key": key, "asked": (id, body["version"], words), "project": id, "version": body["version"], "state": "new", "edits": 0, "have": set(), "shown": None}
        self._reword(one, words)
        return 201, self._said(one)

    def _words(self, body):
        return {"how": body["how"], "note": body["note"], "photo": body.get("photo")}

    def _reword(self, one, words):
        one["edits"] += 1
        one["waiting"] = {"edit": one["edits"], "look": 1, "state": "draft" if self._photo_missing(one, words) else "checking", **words}

    def _photo_missing(self, one, words):
        return [words["photo"]["sha256"]] if words["photo"] and words["photo"]["sha256"] not in one["have"] else []

    def build_photo(self, who, body, id, sha256):
        one = self._build(who, id)
        if one["state"] == "down":
            no(410, "gone")
        if sha256 in one["have"]:
            return 200, self._said(one)
        waiting = one["waiting"]
        if not waiting or waiting["state"] != "draft" or waiting["photo"]["sha256"] != sha256:
            no(409, "no_draft")
        published.same({**waiting["photo"], "path": "photo"}, body)
        published.look("photo", "photo", body)
        one["have"].add(sha256)
        waiting["state"] = "checking"
        return 200, self._said(one)

    def _said(self, one):
        waiting = one["waiting"]
        return {"id": one["id"], "version": one["version"], "state": one["state"], "edit": one["edits"], "missing": self._photo_missing(one, waiting) if waiting else [], "waiting": waiting and {key: waiting.get(key) for key in ("edit", "state", "how", "note", "reason")}}

    def _build(self, who, id):
        if not who:
            no(401, "signed_out")
        one = self.builds.get(id) or no(404, "unknown")
        if one["by"] != who:
            no(403, "not_yours")
        return one

    def change_build(self, who, body, id, after):
        one = self._build(who, id)
        if one["state"] == "down":
            no(410, "gone")
        self._may(who)
        words = self._words(body)
        last = one["waiting"] or one["shown"]
        if last["edit"] == int(after) + 1 and {key: last[key] for key in words} == words:
            return 200, self._said(one)
        if int(after) != one["edits"]:
            no(409, "changed")
        self._reword(one, words)
        return 200, self._said(one)

    def drop_build(self, who, body, id):
        self._build(who, id)["state"] = "down"
        return 200, {"state": "down"}

    def show_builds(self, who, body, id):
        project = self.projects.get(id) or no(404, "unknown")
        if project["state"] != "public":
            no(410 if project["state"] in ("down", "removed") else 404, "gone" if project["state"] in ("down", "removed") else "hidden")
        if self.people[project["by"]]["state"] != "fine":
            no(404, "hidden")
        return 200, {"builds": [self._shown(one) for one in self._public() if one["project"] == id], "next": None}

    def my_builds(self, who, body):
        """What others made from all projects of one person."""
        if not who:
            no(401, "signed_out")
        own = {id: one for id, one in self.projects.items() if one["by"] == who and one["state"] == "public" and self.people[who]["state"] == "fine"}
        about = {id: {"id": id, "title": self._title(one), "address": f"https://nurb.app/@{who}/{id}"} for id, one in own.items()}
        return 200, {"builds": [{**self._shown(one), "project": about[one["project"]]} for one in self._public() if one["project"] in own and one["by"] != who], "next": None}

    def made(self, who, body):
        """What one person made, from anybody's projects, also what waits. Nobody else gets this."""
        if not who:
            no(401, "signed_out")
        out = []
        for one in reversed(self.builds.values()):
            project = self.projects[one["project"]]
            if one["by"] != who or one["state"] == "down":
                continue
            by, open = project["by"], project["state"] == "public" and self.people[project["by"]]["state"] == "fine"
            seen = self._shown({**one, "shown": one["shown"] or {**one["waiting"], "photo": None}})
            left = by != who and self.people[by]["state"] != "fine"
            out.append({**seen, "photo": seen["photo"] if open else None, **{key: self._said(one)[key] for key in ("state", "edit", "waiting")},
                "project": {"id": project["id"], "title": self._title_for(who, project), "address": f"https://nurb.app/@{by}/{project['id']}" if open else None, "by": {"name": None if left else by, "shown": ""}}})
        return 200, {"builds": out, "next": None}

    def everything(self, who, body):
        """Only the part that the races ask about."""
        if not who:
            no(401, "signed_out")
        return 200, {"made": [{"id": one["id"], "project": one["project"], "title": self._title_for(who, self.projects[one["project"]])} for one in self.builds.values() if one["by"] == who]}

    def _title_for(self, who, project):
        """Not to others, when it may have been why the project was hidden or removed."""
        untold = project["state"] == "hidden" or project.get("untold")
        return None if untold and project["by"] != who else self._title(project)

    def _title(self, project):
        return project["versions"][project["public"]]["read"].said["title"]

    def my_projects(self, who, body):
        if not who:
            no(401, "signed_out")
        return 200, {"projects": [self._listed(one) for one in reversed(self.projects.values()) if one["by"] == who]}

    def _listed(self, project):
        waiting, shown = self._waiting(project), project["state"] == "public" and self.people[project["by"]]["state"] == "fine"
        out = {"id": project["id"], "address": f"https://nurb.app/@{project['by']}/{project['id']}" if project["public"] else None, "state": project["state"], "shown": shown, "latest": project["public"], "waiting": waiting and {"version": waiting["n"], "state": waiting["state"], "reason": waiting["reason"], "title": waiting["read"].said["title"], **({"for": waiting["read"].said["for"]["system"]} if "for" in waiting["read"].said else {})}, "title": None, "picture": None, "is_photo": False, "on": None}
        if project["reason"]:
            out["reason"] = project["reason"]
        if self._system(project["id"]):
            many = self._public_list(project)["system"]["whole"] == "set"
            out |= {"set": {"designs": len(self._parts(project["id"]))}} if many else {}
            out |= {} if many else {"system": {"parts": len(parts := self._parts(project["id"])), "new": sum(one["by"] != project["by"] for one in parts)}}
        shown = out["shown"] = shown and out.get("set", {}).get("designs") != 0
        if shown:
            files = [one for one in project["versions"][project["public"]]["read"].said["files"] if one["kind"] in ("photo", "picture") and one["sha256"] not in project["hidden"]]
            first = min(files, key=lambda one: (one["kind"] != "photo", one["path"]), default=None)
            out |= {"title": self._title(project), "picture": first and f"https://files.example.com/p/{project['id']}/{first['sha256']}", "is_photo": bool(first) and first["kind"] == "photo", "on": "2027-01-04"}
            of = (self._public_list(project).get("for") or {}).get("system")
            if of in self.projects and self._seen(self.projects[of]) and self._public_list(self.projects[of]).get("system", {}).get("whole") == "set":
                out["of"] = of
        return out

    def _public(self):
        """What others can see of it, newest first."""
        return [one for one in reversed(self.builds.values()) if one["state"] == "public" and self.people[one["by"]]["state"] == "fine"]

    def _shown(self, one):
        said = one["shown"]
        return {"id": one["id"], "by": {"name": one["by"], "shown": ""}, "version": one["version"], "how": said["how"], "note": said["note"], "photo": said["photo"] and f"https://files.example.com/b/{one['id']}/{said['photo']['sha256']}", "on": "2027-01-04"}

    def report(self, who, body, key):
        """From anybody. What it does to a picture is the site's own business, and the answer says whether it can still be seen."""
        about, before = body["about"], self.reports.get(key)
        if before and before != body:
            no(409, "key_used")
        if body["why"] not in WHY or sum(one in about for one in ("project", "build", "person")) != 1:
            no(422, "field", where="why" if body["why"] not in WHY else "about")
        there = self.projects.get(about.get("project")) or self.builds.get(about.get("build")) or self.people.get(about.get("person"))
        if not there or there.get("state") == "new" and "project" in about:
            no(404, "unknown")
        self.reports[key] = body
        return 200 if before else 201, {"hidden": about.get("file") in there.get("hidden", ())}

    def older_nurb(self, who, body, id):
        """What a nurb from before projects asks for, for a link and for a project alike."""
        if (link := self.links.get(id)) and link["state"] == "up":
            return 200, {"opens": "link"}
        try:
            said = self.show(None, b"", id)[1]
            return 200, {"opens": said["id"], "project": f"{said['id']}/{said['version']}"}
        except Answer:
            no(404, "unknown")  # the one refusal an older nurb has a sentence for

    def change_link(self, who, body, id):
        link = self.links.get(id) or no(404, "unknown")
        if link["state"] == "moved":
            no(409, "moved")
        if link["state"] == "down":
            no(404, "unknown")
        return 200, {}

    def drop_link(self, who, body, id):
        self.change_link(who, body, id)
        self.links[id]["state"] = "down"
        return 200, {}

    def me(self, who, body):
        return 200, {"name": who or no(401, "signed_out"), "one_press": self._knows_the_page(who), **self.picture_of(who)}

    def picture_of(self, who):
        pictures = self.people[who]["pictures"] if who else []
        shown = next((one["address"] for one in pictures if one["state"] == "public"), None)
        waits = pictures and pictures[-1]["state"] in ("checking", "held", "refused")
        return {"picture": shown, "picture_waiting": {key: pictures[-1][key] for key in ("state", "reason")} if waits else None}

    def put_picture(self, who, body):
        self._may(who or no(401, "signed_out"))
        if len(body) > 15 * published.MB:
            no(422, "big", where="picture")
        if not re.match(rb"\xff\xd8\xff|\x89PNG|RIFF.{4}WEBP|.{4}ftyp(heic|heix|mif1|msf1)", body, re.DOTALL):
            no(422, "type", where="picture")
        pictures = self.people[who]["pictures"]
        for one in pictures:
            if one["state"] in ("checking", "held"):
                one["state"] = "gone"
        pictures.append({"state": "checking", "reason": None, "address": f"https://files.example.com/f/{who}/{len(pictures) + 1}"})
        return 200, self.picture_of(who)

    def drop_picture(self, who, body):
        for one in self.people[who or no(401, "signed_out")]["pictures"]:
            one["state"] = "gone"
        return 200, self.picture_of(who)

    def leave(self, who, body):
        if not who:
            no(401, "signed_out")
        for project in self.projects.values():
            if project["by"] == who and project["state"] not in ("down", "removed"):
                self._end(project, "down")
        for one in self.builds.values():
            if one["by"] == who:
                one["state"] = "down"
        self.people[who]["state"] = "deleted"
        return 200, {}


WHY = {"intimate", "me_or_child", "dangerous", "private", "hateful", "copied", "spam", "other"}
ID = "([A-Za-z0-9]{10})"
ROUTES = {
    ("GET", "/systems"): Site.show_systems,
    ("PUT", rf"/systems/{ID}/hidden/{ID}"): Site.hide_part,
    ("DELETE", rf"/systems/{ID}/hidden/{ID}"): Site.show_part,
    ("GET", r"/systems/(\w+)"): Site.show_system,
    ("DELETE", r"/systems/(\w+)"): Site.drop_system,
    ("POST", "/projects"): Site.new_project,
    ("POST", f"/projects/{ID}/versions"): Site.new_version,
    ("PUT", f"/projects/{ID}/files/([0-9a-f]{{64}})"): Site.put_file,
    ("POST", f"/projects/{ID}/versions/([0-9]+)/publish"): Site.publish,
    ("DELETE", f"/projects/{ID}/versions/([0-9]+)"): Site.call_off,
    ("GET", f"/projects/{ID}/versions/([0-9]+)/picture"): Site.own_picture,
    ("DELETE", f"/projects/{ID}"): Site.take_down,
    ("GET", f"/projects/{ID}"): Site.show,
    ("GET", f"/projects/{ID}/versions/([0-9]+)"): Site.show,
    ("GET", f"/files/{ID}/([0-9a-f]{{64}})"): Site.file,
    ("POST", f"/projects/{ID}/builds"): Site.new_build,
    ("GET", f"/projects/{ID}/builds"): Site.show_builds,
    ("PUT", f"/builds/{ID}"): Site.change_build,
    ("PUT", f"/builds/{ID}/files/([0-9a-f]{{64}})"): Site.build_photo,
    ("DELETE", f"/builds/{ID}"): Site.drop_build,
    ("GET", f"/s/{ID}/part.json"): Site.older_nurb,
    ("PUT", f"/api/shares/{ID}"): Site.change_link,
    ("DELETE", f"/api/shares/{ID}"): Site.drop_link,
    ("POST", "/reports"): Site.report,
    ("GET", "/me"): Site.me,
    ("DELETE", "/me"): Site.leave,
    ("GET", "/me/builds"): Site.my_builds,
    ("GET", "/me/made"): Site.made,
    ("GET", "/me/everything"): Site.everything,
    ("GET", "/me/projects"): Site.my_projects,
    ("PUT", "/me/picture"): Site.put_picture,
    ("DELETE", "/me/picture"): Site.drop_picture,
}


def listed(folder, name, **changes):
    """The list of a test project as it is sent, with some of its fields changed, and its files by fingerprint."""
    said = json.loads((folder / name / "list.json").read_bytes()) | changes
    return json.dumps(said, ensure_ascii=False, separators=(",", ":")).encode(), {one["sha256"]: (folder / name / one["path"]).read_bytes() for one in said["files"]}
