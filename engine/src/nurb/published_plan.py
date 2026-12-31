"""`plan.json` of a published project: how to make it, as words, numbers and names of pictures for the project's page.

`project_plan.plan` writes it, and `check` says whether it is what docs/people/PROTOCOL.md allows. The page shows it as it is:
nobody computes a size from it or draws a cut, so a mistake here can't become one in wood.
"""

import re

from . import published, published_system

VERSION = 1
STEPS = 500
MOST = published.MB  # bytes of plan.json
PICTURE, PICTURES, ALL = 300 * 1024, 500, 60 * published.MB  # bytes of one, how many files, dark ones too, bytes of all
SIDE = 1000  # points
SHARP = 3  # pixels a point
KINDS = ("saw", "drill", "printer", "laser", "cnc", "cutter", "computer")
CUTS = ("saw", "cnc", "laser", "cutter")
NAME = re.compile(r"[a-z0-9][a-z0-9-]{0,59}")
COLOR = re.compile(r"#[0-9A-Fa-f]{6}")
# What a picture is made of. Anything else in the file is something nobody sees.
CHUNKS = {b"IHDR", b"PLTE", b"tRNS", b"IDAT", b"IEND"}

NAMED, SAID = 200, 2000  # characters


class _Reader:
    """Takes a plan apart, says where something isn't right, and collects the pictures it names."""

    def __init__(self, strict):
        self.strict, self.used = strict, set()

    def no(self, at):
        raise published.Refused("plan", at)

    def object(self, value, at, fields):
        if not isinstance(value, dict):
            self.no(at)
        if self.strict:
            for key in value:
                if key not in fields:
                    self.no(f"{at}/{key}")
        return {key: read(value[key], f"{at}/{key}") for key, read in fields.items() if value.get(key) is not None}

    def rows(self, read, most):
        def rows(value, at):
            if not isinstance(value, list):
                self.no(at)
            if len(value) > most:
                raise published.Refused("many", at)
            return [read(one, f"{at}/{n}") for n, one in enumerate(value)]

        return rows

    def of(self, needed=(), **fields):
        def one(value, at):
            out = self.object(value, at, fields)
            for key in needed:
                if key not in out:
                    self.no(f"{at}/{key}")
            return out

        return one

    def text(self, most=NAMED):
        return lambda value, at: published._text(value, at, most, code="plan")

    def one_of(self, words):
        def one(value, at):
            if not isinstance(value, str) or value not in words:
                self.no(at)
            return value

        return one

    def like(self, pattern):
        def one(value, at):
            if not isinstance(value, str) or not pattern.fullmatch(value):
                self.no(at)
            return value

        return one

    def yes(self, value, at):
        if not isinstance(value, bool):
            self.no(at)
        return value

    def number(self, low, high, whole=True):
        def one(value, at):
            try:
                return published._number(value, at, low, high, whole=whole)
            except published.Refused:
                self.no(at)

        return one

    def picture(self, value, at):
        self.like(NAME)(value, at)
        if value.endswith("-dark"):
            self.no(at)
        self.used.add(value)
        return value


def _fields(r):
    text, say, count, picture = r.text(), r.text(SAID), r.number(0, 10_000), r.picture
    return {
        "nurb": r.number(1, 2**31),
        "need": r.rows(r.of(("name",), name=text, why=text, kind=r.one_of(KINDS)), 60),
        "home": r.rows(text, 60),
        "cuts": r.rows(r.of(
            ("tool", "rows"), tool=r.one_of(CUTS), unit=r.one_of(("in", "mm")), say=say,
            sheets=r.rows(r.of(("picture",), picture=picture, material=text, size=text, left=text, mirrored=r.yes, notes=r.rows(say, 20)), 300),
            rows=r.rows(r.of(("name", "count"), letter=r.text(4), name=text, count=count, size=text, drawing=r.yes), 1000),
        ), len(CUTS)),
        "order": r.rows(r.of(("name", "count"), name=text, count=count, say=say, picture=picture), 1000),
        "prints": r.of(("rows",), bed=r.rows(r.number(1, 100_000, whole=False), 3), rows=r.rows(r.of(("name", "count"), name=text, count=count, say=say, picture=picture), 1000)),
        "steps": r.rows(r.of(("title",), title=text, say=say, picture=picture, takes=r.rows(r.of(("name", "count"), name=text, count=count), 200), use=text, careful=r.yes, notes=r.rows(r.of(("title", "text"), title=text, text=say), 10)), STEPS),
        "chapters": r.rows(r.of(("title", "from"), **{"title": r.text(60), "from": r.number(1, STEPS)}), 100),
        "wiring": r.of(("rows",), picture=picture, closer=picture, rows=r.rows(r.of(("text",), text=text, where=text, color=r.like(COLOR)), 1000)),
    }


def _read(raw, strict):
    if len(raw) > MOST:
        raise published.Refused("big", "plan.json")
    data = published._json(raw, "plan", "plan.json")
    r = _Reader(strict)
    if not isinstance(data, dict):
        r.no("plan.json")
    if type(data.get("nurb")) not in (int, float) or data["nurb"] < 1 or data["nurb"] != int(data["nurb"]):
        r.no("/nurb")
    if data["nurb"] > VERSION:
        raise published.Refused("newer", "plan.json")
    pictures = data.pop("pictures", None)
    out = r.object(data, "", _fields(r))
    if pictures is None:
        pictures = {}
    if not isinstance(pictures, dict):
        r.no("/pictures")
    if len(pictures) > PICTURES:
        raise published.Refused("many", "/pictures")
    # Where each chapter of the steps begins: the first at the first step, and each after the one before.
    starts = [one["from"] for one in out.get("chapters", ())]
    for n, start in enumerate(starts):
        if start > len(out.get("steps", ())) or (start <= starts[n - 1] if n else start != 1):
            r.no(f"/chapters/{n}/from")
    size = r.rows(r.number(1, SIDE), 2)
    out["pictures"] = {}
    for name, one in pictures.items():
        at = f"/pictures/{name}"
        if not NAME.fullmatch(name) or name.endswith("-dark"):
            r.no(at)
        out["pictures"][name] = r.of(("size",), size=size, dark=r.yes)(one, at)
        if len(out["pictures"][name]["size"]) != 2:
            r.no(f"{at}/size")
    if r.used != set(out["pictures"]):
        r.no(f"/pictures/{min(r.used ^ set(out['pictures']))}")
    return out


def read(raw):
    """A plan the site hands out, with only what this nurb knows."""
    return _read(raw, strict=False)


def check(raw):
    """The plan by itself, as it is sent: nothing in it that the page doesn't know, so nothing that nobody would see."""
    return _read(raw, strict=True)


def files(plan):
    """The paths of all pictures a plan needs."""
    return {f"steps/{name}{end}.png" for name, one in plan["pictures"].items() for end in (("", "-dark") if one.get("dark") else ("",))}


def named(plan):
    """The names of the pictures that are shown somewhere in it."""
    r = _Reader(strict=False)
    r.object({key: value for key, value in plan.items() if key != "pictures"}, "", _fields(r))
    return r.used


def picture(data, path):
    """A picture of the plan by itself. It is handed out as it was sent, so there is nothing in it but the picture."""
    if len(data) > PICTURE:
        raise published.Refused("big", path)
    if published._png(data, path) - CHUNKS:
        raise published.Refused("type", path)


def agree(said, plan, sizes):
    """The plan with the list it belongs to. `sizes` is {path: (wide, high)} in pixels for the pictures that came along."""
    # A system names some of them itself, for what somebody needs first.
    sizes = {path: size for path, size in sizes.items() if path in files(plan) or path not in published_system.pictures(said)}
    if files(plan) != set(sizes):
        raise published.Refused("plan", min(files(plan) ^ set(sizes)))
    for name, one in plan["pictures"].items():
        for path in (f"steps/{name}.png", f"steps/{name}-dark.png"):
            if path in sizes and any(abs(pixels - SHARP * points) > 1 for pixels, points in zip(sizes[path], one["size"])):
                raise published.Refused("plan", path)
    # A project is found by its tools, so they are ones the page says.
    needed = {one["name"] for one in plan.get("need", ())}
    for n, tool in enumerate(said["tools"]):
        if tool not in needed:
            raise published.Refused("plan", f"tools[{n}]")
    if said["kind"] == "fixed" and "wiring" in plan:
        raise published.Refused("plan", "/wiring")
