"""The pretend nurb.app of people_site.py over HTTP, with signing in and names, for trying the app by hand:

    uv run python tests/people_server.py 7399

With `full` behind the port it starts with the projects of docs/people/fixtures, by a few made-up people. With `mine` too, some
are by maya@example.com, and others have built them.

With `closed` behind the port it is nurb.app before the hosted part is there: every address answers 200 with the home page.

A version that got its yes is public three seconds later. A project called "Hold …" waits for a person, one called "Refuse …" is
refused, both for its photo when it has one, and GET /look/<project>/<fine|hold|refuse|hide|free|remove> decides by hand. GET /pause
and /open are the switch.

Codes don't go out by email. They are printed, and a mailbox's newest is at GET /codes/<email>."""

import json
import pathlib
import re
import time
import secrets
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Lock
from urllib.parse import parse_qs, urlsplit

from people_site import Answer, Site, listed, no

from nurb import published, share

FIXTURES = pathlib.Path(__file__).parents[2] / "docs" / "people" / "fixtures"
PAGE = 24  # projects in one answer

NAME = re.compile(r"(?=.{3,20}$)[a-z][a-z0-9]*(-[a-z0-9]+)*")
# An address that starts like this gets that answer instead of a code.
NOT_SENT = {
    "listed": (403, "not_listed", "This is a test site. It only knows a few addresses."),
    "sent": (503, "not_sent", "The email couldn't be sent. Please try again in a few minutes."),
    "many": (429, "too_many", "That's a lot of codes over one connection. It works again at 3:40 PM."),
}
HELD = {"nasa", "nurb", "admin"}


class Accounts(Site):
    """`users` is {email: {name, shown}}. Somebody has a row in `people` only once they have a name."""

    def __init__(self):
        super().__init__()
        self.users, self.codes, self.tokens, self.photos = {}, {}, {}, {}

    def account(self, method, path, query, token, body):
        """(status, answer), or None when it isn't about accounts."""
        email = self.tokens.get(token)
        match method, path:
            case "GET", "/hello":
                return 200, {"open": True, "publish": self.open, "min_app": "1.0.0", "say": None, "systems": not (pathlib.Path(__file__).parents[2] / "trial/closed").exists()}
            case "GET", "/projects":
                return 200, self.newest(query.get("next"))
            case "POST", "/sign-in/code":
                if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[a-z]{2,}", to := body["email"].lower()):
                    no(400, "email", error="That doesn't look like an email address.")
                for name, (status, code, says) in NOT_SENT.items():
                    if to.startswith(name + "@"):
                        no(status, code, error=says)
                self.codes[to] = {"code": f"{secrets.randbelow(10**6):06}", "tries": 5}
                print(f"code for {to}: {self.codes[to]['code']}", flush=True)
                return 200, {"ok": True}
            case "POST", "/sign-in":
                made = self.codes.get(to := body["email"].lower(), {"code": None, "tries": 0})
                if not made["tries"] or made["code"] != body["code"]:
                    made["tries"] = max(0, made["tries"] - 1)
                    no(403, "wrong_code", error="That's not the code, or it's too old.", tries=made["tries"])
                del self.codes[to]
                user = self.users.setdefault(to, {"name": None, "shown": ""})
                self.tokens[new := secrets.token_urlsafe(24)] = to
                if user["name"]:
                    self.sessions[new] = user["name"]
                return 200, {"session": new, "name": user["name"]}
        if not path.startswith(("/sign-out", "/names/", "/me", "/people/")):
            return None
        if not email:
            no(401, "signed_out", error="You're signed out.")
        user = self.users[email]
        if method == "POST" and path == "/sign-out":
            for one in [t for t, whose in self.tokens.items() if t == token or body.get("everywhere") and whose == email]:
                self.tokens.pop(one)
                self.sessions.pop(one, None)
            return 200, {"ok": True}
        if method == "GET" and path.startswith("/names/"):
            return 200, self._name(path.removeprefix("/names/"), query.get("shown", ""))
        if (one := re.fullmatch(r"/people/([a-z0-9-]+)/follow", path)) and method in ("PUT", "DELETE"):
            if not user["name"]:
                no(403, "no_name", error="Please pick a name first.")
            if one[1] not in self.people:
                no(404, "unknown", error="There's no such person.")
            others = [name for name in user.get("follows", ()) if name != one[1]]
            user["follows"] = [*others, one[1]] if method == "PUT" else others
            return 200, {"name": one[1], "following": method == "PUT"}
        if path == "/me/picture" and method in ("PUT", "DELETE"):
            if not user["name"] and method == "PUT":
                no(403, "no_name", error="Please pick a name first.")
            return self.ask(token, f"{method} {path}", body) if user["name"] else (200, self.picture_of(None))
        if path in ("/me/projects", "/me/builds", "/me/made"):
            nothing = {"projects": []} if path == "/me/projects" else {"builds": [], "next": None}
            return 200, self.here(self.ask(token, f"{method} {path}")[1]) if user["name"] else nothing
        if path == "/me" and method == "PATCH":
            self._change(user, email, body)
        if path == "/me" and method == "DELETE":
            if user["name"]:
                self.leave(user["name"], b"")
            del self.users[email]
            self.tokens = {t: whose for t, whose in self.tokens.items() if whose != email}
            return 200, {}
        return 200, {"email": email, "email_change": None, "follows": [], **user, "one_press": self._knows_the_page(user["name"]), **self.picture_of(user["name"])}

    def newest(self, before):
        """The projects others can see, newest first, a page at a time, as the real one lists them."""
        found = [one for one in reversed(self.projects.values()) if one["state"] == "public" and self.people[one["by"]]["state"] == "fine"]
        at = next((n + 1 for n, one in enumerate(found) if one["id"] == before), 0)
        cards = []
        for one in found[at : at + PAGE]:
            said = self.told(self.show(None, b"", one["id"])[1])
            files = {kind: file["sha256"] for file in reversed(said["list"]["files"]) if (kind := file["kind"]) in ("photo", "picture")}
            cards.append({
                "id": one["id"], "address": said["address"], "title": said["list"]["title"], "by": said["by"], "tools": said["list"].get("tools") or [], "made_with": ", ".join(said["list"].get("tools") or []),
                "picture": said["addresses"].get(files.get("photo") or files.get("picture")), "is_photo": "photo" in files, "on": "2026-12-28",
            })
        return {"projects": cards, "next": cards[-1]["id"] if at + PAGE < len(found) else None}

    def put_up(self, folder, by, shown, clear=False, **changes):
        """A test project, public at once. Returns its id. With `clear` its picture has no ground, as nurb sends it today."""
        self.users.setdefault(f"{by}@example.com", {"name": by, "shown": shown})
        self.person(by, by)
        raw, files = listed(FIXTURES, folder, **{"from": [], **changes})  # what they name as a source isn't here
        if clear:
            said, drawn = json.loads(raw), share.cutout((FIXTURES / folder / "view.glb").read_bytes())
            entry = next(one for one in said["files"] if one["kind"] == "picture")
            entry |= {"sha256": published.fingerprint(drawn), "bytes": len(drawn)}
            raw, files = json.dumps(said, ensure_ascii=False).encode(), files | {entry["sha256"]: drawn}
        id = self.ask(by, "POST /projects", {"design": f"{folder}-{len(self.projects)}"})[1]["id"]
        # What the new version is checked for as it comes in is not what this is about.
        self.projects[id]["versions"][1] = {"n": 1, "after": 0, "key": "1", "raw": raw, "state": "checking", "read": published.read(raw), "look": 1, "reason": None}
        self.projects[id]["have"] = files
        self.look(id, 1, "fine")
        return id

    def here(self, told):
        """The names, addresses and pictures of these lists as this server has them."""
        shown, seen = {one["name"]: one["shown"] for one in self.users.values()}, {}
        for one in told.get("projects", ()):
            if one["shown"]:
                one |= {"address": self.told(self.show(None, b"", one["id"])[1])["address"], "picture": one["picture"] and one["picture"].replace("https://files.example.com", f"http://127.0.0.1:{self.port}")}
        for one in told.get("builds", ()):
            one["photo"] = one["photo"] and f"http://127.0.0.1:{self.port}/b/{one['id']}"
            project = one["project"]
            if project["address"]:
                project["address"] = seen.setdefault(project["id"], self.told(self.show(None, b"", project["id"])[1])["address"])
            for by in (one["by"], project.get("by", {})):
                by["shown"] = shown.get(by.get("name"), "")
        return told

    def say_built(self, by, id, how, note, photo=None, came_to="fine"):
        """Somebody says "I made this", and the look at it is over at once."""
        self.asked = getattr(self, "asked", 0) + 1
        about = {"bytes": len(photo), "sha256": published.fingerprint(photo)} if photo else None
        one = self.ask(by, f"POST /projects/{id}/builds?key={self.asked}", {"version": 1, "how": how, "note": note, "photo": about})[1]["id"]
        if photo:
            self.photos[one] = photo
            self.ask(by, f"PUT /builds/{one}/files/{about['sha256']}", photo)
        self.look_at_build(one, 1, came_to)

    def told(self, said):
        """A project as the real one tells it: with an address, the days, and who made it."""
        if not isinstance(said, dict) or "latest" not in said:
            return said
        project = self.projects[said["id"]]
        first = next((v["read"].said["title"] for v in project["versions"].values() if v["state"] == "public"), None)
        slug = first and "-".join(re.findall("[a-z0-9]+", first.lower()))
        shown = next((user["shown"] for user in self.users.values() if user["name"] == project["by"]), "")
        days = [{"version": n, "news": v["read"].said.get("news"), "on": time.strftime("%Y-%m-%d", time.gmtime())} for n, v in project["versions"].items() if v["state"] == "public"]
        return {**said, **({"by": {"name": project["by"], "shown": shown, "picture": self.picture_of(project["by"])["picture"]}} if "by" in said else {}), **({"addresses": {one["sha256"]: f"http://127.0.0.1:{self.port}/p/{project['id']}/{one['sha256']}" for one in said["list"]["files"]}} if "list" in said else {}), "address": slug and f"http://127.0.0.1:{self.port}/@{project['by']}/{slug}", **({"versions": days} if "list" in said else {})}

    def give_photo(self, who, photo):
        """Somebody's photo beside their name, which everybody can see."""
        self.photos[f"f/{who}"] = photo
        self.people[who]["pictures"].append({"state": "public", "reason": None, "address": f"http://127.0.0.1:{self.port}/b/f/{who}"})

    def look_alone(self):
        """What the machine's look would come to."""
        for project in self.projects.values():
            for n, version in project["versions"].items():
                if version["state"] == "checking" and time.monotonic() > version.setdefault("until", time.monotonic() + 3):
                    title = version["read"].said["title"]
                    photo = any(one["kind"] == "photo" for one in version["read"].said["files"])
                    came_to = "hold" if title.startswith("Hold") else "refuse" if title.startswith("Refuse") else "fine"
                    self.look(project["id"], n, came_to, None if came_to == "fine" else {"code": "child" if photo else "unsure", **({"where": "photos/1.jpg"} if photo else {}), "say": "The program wasn't sure."})

    def decide(self, what):
        if what in ("pause", "open"):
            self.open = what == "open"
            return self.open
        _, project, does = what.split("/")
        if does in ("hide", "free", "remove"):
            self.desk(project, does, {"code": "child", "where": "photos/1.jpg", "say": "The photo shows a child's face."})
        elif waits := self._waiting(self.projects[project]):
            self.look(project, waits["n"], does, {"code": "unsure", "say": "A person wasn't sure."})
        return self.projects[project]["state"]

    def _name(self, name, shown):
        if not NAME.fullmatch(name):
            no(422, "name", error="A name has 3 to 20 small letters, digits and single hyphens, and starts with a letter.")
        if name in HELD:
            return {"name": name, "state": "held", "write_to": "hello@example.com"}
        if name not in self.people:
            return {"name": name, "state": "free"}
        ideas = ["-".join(re.findall("[a-z0-9]+", shown.lower())), f"{name}makes", f"{name}-o", f"{name}builds"]
        return {"name": name, "state": "taken", "free": [one for one in dict.fromkeys(ideas) if NAME.fullmatch(one) and one not in self.people][:3]}

    def _change(self, user, email, body):
        if (name := body.get("name")) and name != user["name"]:
            known = self._name(name, body.get("shown", ""))
            if known["state"] == "held":
                no(422, "name", error="We hold this name.", state="held", write_to=known["write_to"])
            if not user["name"] and body.get("agree") is not True:
                no(422, "agree", error="Please agree to the rules first.")
            if known["state"] == "taken":
                no(409, "name_taken", error="Somebody has this name.", free=known["free"])
            user["name"] = name
            self.person(name, *(t for t, whose in self.tokens.items() if whose == email))
        user["shown"] = body.get("shown", user["shown"])
        user["about"] = body.get("about", user.get("about", ""))


class Handler(BaseHTTPRequestHandler):
    site, lock, closed = Accounts(), Lock(), False

    def answer(self):
        url = urlsplit(self.path)
        body = self.rfile.read(int(self.headers.get("Content-Length") or 0))
        if self.closed:
            return self.send(200, "text/html", b"<!doctype html><title>nurb</title>")
        if url.path.startswith("/codes/"):
            return self.say(200, {"code": self.site.codes.get(url.path.removeprefix("/codes/"), {}).get("code")})
        if url.path.startswith("/p/"):
            _, _, project, sha256 = url.path.split("/")
            with self.lock:
                fine = project in self.site.projects and self.site.ask(None, f"GET /files/{project}/{sha256}")[0] == 200
                data = self.site.projects[project]["have"].get(sha256) if fine else None
            return self.send(200, "application/octet-stream", data) if data else self.send(404, "text/plain", b"")
        if url.path.startswith("/b/"):
            data = self.site.photos.get(url.path.removeprefix("/b/"))
            return self.send(200, "application/octet-stream", data) if data else self.send(404, "text/plain", b"")
        if url.path in ("/pause", "/open") or url.path.startswith("/look/"):
            with self.lock:
                return self.say(200, {"now": self.site.decide(url.path[1:])})
        path, query = url.path.removeprefix("/api/v1"), {key: all[0] for key, all in parse_qs(url.query).items()}
        token = (self.headers.get("Authorization") or "").removeprefix("Bearer ")
        plain = self.headers.get("Content-Type", "").startswith("application/json") and not path.endswith("/versions")
        body = json.loads(body) if plain and body else body
        try:
            with self.lock:
                self.site.look_alone()
                said = self.site.account(self.command, path, query, token, body)
                if said is None:
                    if key := self.headers.get("Idempotency-Key"):
                        query["key"] = key
                    said = self.site.ask(token, f"{self.command} {path}?" + "&".join(f"{k}={v}" for k, v in query.items()), body)
        except Answer as answer:
            said = answer.status, answer.said
        except AssertionError as why:
            said = 404, {"code": "not_found", "error": str(why)}
        else:
            said = said[0], self.site.told(said[1])
        self.say(*said)

    do_GET = do_POST = do_PUT = do_PATCH = do_DELETE = answer

    def say(self, status, body):
        out = json.dumps({"error": f"The pretend site says {body['code']}.", **body} if status > 399 else body).encode()
        self.send(status, "application/json", out)

    def send(self, status, kind, out):
        self.send_response(status)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(out)))
        self.end_headers()
        self.wfile.write(out)

    def log_message(self, *said):
        pass


if __name__ == "__main__":
    Handler.site.port = int(sys.argv[1])
    Handler.site.person("maya")
    Handler.closed = "closed" in sys.argv[2:]
    if "full" in sys.argv[2:]:
        for folder, by, shown in (("plate", "sam", "Sam Whitlock"), ("tiles", "ruth", "Ruth Adair"), ("fixed", "tom", "Tom Brandt"), ("riser", "ruth", "Ruth Adair"), ("box", "ines", "Ines Moreau"), ("gadget", "sam", "Sam Whitlock"), ("hook", "tom", "Tom Brandt"), ("bench", "ruth", "Ruth Adair")):
            Handler.site.put_up(folder, by, shown, clear=True)
    if "mine" in sys.argv[2:]:
        bench, box, hook = (Handler.site.put_up(folder, "maya", "Maya Okafor", clear=True, **more) for folder, more in (("bench", {}), ("box", {"title": "Tea chest"}), ("hook", {"title": "Bag hooks"})))
        Handler.site.users["maya@example.com"]["about"] = "I make things for our small apartment, mostly from one sheet of plywood."
        photo = (FIXTURES / "bench" / "photos" / "1.jpg").read_bytes()
        for who in ("maya", "sam"):  # and nobody else has one
            Handler.site.give_photo(who, photo)
        Handler.site.say_built("sam", box, "worked", "The second drawer sticks a little.")
        Handler.site.say_built("tom", hook, "didnt", "It broke at the bend.")
        Handler.site.say_built("ruth", bench, "changed", "One shelf instead of two, so the boots fit.", photo)
        ids = {one["design"]: id for id, one in Handler.site.projects.items()}
        Handler.site.say_built("maya", bench, "worked", "It stands in our hallway.", photo)
        Handler.site.say_built("maya", next(id for design, id in ids.items() if design.startswith("hook")), "changed", "In yellow, for the bags.")
        Handler.site.say_built("maya", next(id for design, id in ids.items() if design.startswith("gadget")), "worked", "It says when to open a window.", came_to="hold")
    print(f"the pretend nurb.app is at http://127.0.0.1:{sys.argv[1]}", flush=True)
    ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), Handler).serve_forever()
