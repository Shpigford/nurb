"""The steps of Assemble for a phone at the workbench: the same steps, cut into one bold sentence, a few more words, one
large picture and what to pick up for it.

A phone keeps all of it, because there may be no signal where somebody builds. So a picture has a name that never means
other bytes: the name of the set it is in, which is made of everything the set is drawn from, and its place there. An
engine that restarted makes the same set again under the same name.

What only this computer can do, like putting the code on a board, is a step here too. It says "computer" or "code" for
`where`, and a phone that doesn't know a word there says that this one is done at the computer.
"""

import hashlib
import json
import re

from . import __version__, canvas, inches, instructions, places, project_plan, raster, wiring_steps, wiring_words

ROOM = 360, 380  # points, for a picture that has the step for itself
SHARED = 360, 240  # one of several
SMALL = 80, 60  # a screw or a tool beside its name
# What nurb does with a board that hangs on this computer, or shows only there.
AT_THE_COMPUTER = "turn", "watch", "try", "feels", "first", "board", "arrived"


def told(steps, title, glb, look, unit=None):
    """What a phone gets, and its pictures as {name: what draws it}. `look` is how a board of their own is painted."""
    draws, out, ids = {}, [], places.ids(steps)
    of = sum(step["heading"].isdigit() for step in steps)
    # What a step takes some of, like glue, is in no count and in no list of tools.
    some = {row["name"] for row in (steps[0].get("needs") or {}).get("things", ()) if not row["count"]}
    for n, (id_, step) in enumerate(zip(ids, steps)):
        if step.get("paper"):
            continue
        out.append(_step(step, id_, _Pictures(draws, n, look), some))
    for step, after in zip(out, out[1:]):
        if step["where"] == "code" and after["where"] != "here":
            step["done"]["say"] = "Leave the cable in. The next step is at your computer too."
    said = {"title": title, "of": of, "steps": inches.told(out, unit, titles=True)}
    name = hashlib.sha256(json.dumps([__version__, said, look], sort_keys=True, default=str).encode() + glb).hexdigest()[:32]
    return {"set": name, **said}, draws


class _Pictures:
    """Names the pictures of one step and remembers what draws each."""

    def __init__(self, draws, n, look):
        self.draws, self.n, self.look = draws, n, look

    def add(self, shot, view, label="", room=ROOM):
        name = f"{self.n}-{sum(key.startswith(f'{self.n}-') for key in self.draws)}"
        if hasattr(shot, "painted"):
            shot = shot.painted(*self.look)
        shot = getattr(shot, "on_a_phone", None) or shot
        self.draws[name] = lambda dark: project_plan.seen(shot, view, dark, room, room, raster.PAGE[dark])
        return {"name": name, "size": list(room), **({"label": label} if label else {})}


def _step(step, id_, pictures, some):
    title, rest = (re.split(r"(?<=[.!?]) (?=[A-Z])", step["text"], maxsplit=1) + [""])[:2]
    say, shots, check = " ".join(filter(None, [step.get("wrong"), rest, step.get("more")])), list(step["pictures"]), step.get("check")
    # That the cable comes out is something to do, and what nurb sees of it is only a help.
    where = "code" if step.get("code") else "computer" if check and check["test"] != "unplug" or any(step.get(key) for key in AT_THE_COMPUTER) else "here"
    if check:
        shots = shots[:1]
    if shots and isinstance(shots[0][0], wiring_steps.Drawn):
        say = project_plan.once(say, wiring_words.captions(shots[0][0].table.map, shots[0][0].n)[0])
    out = {"id": id_, "where": where, "title": title, "say": say}
    if step["heading"].isdigit():
        out["n"] = int(step["heading"])
    if where == "code":
        return {**out, **_code(shots[0][0], pictures)}
    compare = shots.pop() if step.get("compare") and len(shots) > 1 else None
    groups, things = step.get("groups"), step.get("things") or ()
    if groups:
        out["groups"] = [
            {"title": group["title"], "say": group["text"],
             **({"things": [_thing(pictures, *thing) for thing in things]} if group.get("each") and things else {"picture": pictures.add(*shots[n], room=SHARED)} if n < len(shots) else {})}
            for n, group in enumerate(groups)
        ]
    else:
        out["pictures"] = [pictures.add(shot, view, label, ROOM if len(shots) == 1 else SHARED) for shot, view, label in shots]
    if compare:
        out["compare"] = {"title": step["compare"]["text"], "say": step["compare"]["more"], "picture": pictures.add(*compare)}
    if step["hardware"]:
        out["takes"] = [{"count": count, "name": name} for _, count, name in step["hardware"]]
    if use := ", ".join(filter(None, [*(name for name in step["uses"] if name in some), step.get("use")])):
        out["use"] = use
    if step.get("joints"):
        out["joints"] = step["joints"]
    if step.get("notes"):
        out["notes"] = [{"title": note["title"], "say": note["text"]} for note in step["notes"]]
    return out


def _thing(pictures, shot, count, name):
    return {"count": count, "name": name, "picture": pictures.add(shot, None, room=SMALL)}


# ---- the code goes on at the computer ----


def _code(boards, pictures):
    one = len(boards.table.map.places) < 2
    them = "it" if one else "them"
    return {
        "title": f"Take the board{'' if one else 's'} to your computer.",
        "say": f"Plug {them} in there and press “Put it on the board”. nurb is already at this step.",
        "use": "A USB cable",
        "pictures": [pictures.add(_Desk(boards.table, False), None)],
        "done": {"title": "The code is on it.", "say": "Pull the cable out and come back to the bench.", "picture": pictures.add(_Desk(boards.table, True), None)},
    }


class _Desk:
    """This computer and the boards on its cable, before the code is on and after."""

    def __init__(self, table, done):
        self.table, self.done = table, done

    def pixels(self, width, height, dark=False, scale=2.0):
        from PIL import Image

        from . import wiring_desk

        map_ = self.table.map
        told, boards = wiring_desk.told(map_, map_.hub), Image.fromarray(wiring_desk.pixels(map_, dark))
        c = canvas.Canvas(width, height)
        side, base, stage, ink = ("#3b4654", "#2a3340", "#0f151d", "#e8edf4") if dark else ("#aab7c6", "#c6d0dc", "#e5f0fb", "#121821")
        line, x, wide, tall = "#6b7684" if dark else "#15181c", 104, 206, 138
        c.fill(canvas.box(x, 6, wide, tall, 7), side)
        c.fill(canvas.box(x + 7, 13, wide - 14, tall - 16, 3), stage)
        c.fill(canvas.poly([(x - 18, 6 + tall), (x + wide + 18, 6 + tall), (x + wide + 6, 22 + tall), (x - 6, 22 + tall)]), base)
        middle = x + wide / 2, 6 + tall / 2
        if self.done:
            c.line(canvas.poly([(middle[0] - 24, middle[1] + 2), (middle[0] - 7, middle[1] + 18), (middle[0] + 25, middle[1] - 18)], False), ink, 8)
        else:
            c.fill(canvas.box(middle[0] - 79, middle[1] - 18, 158, 36, 3), "#ff5230")
            c.text(middle[0], middle[1] + 5, "Put it on the board", 15, "#ffffff")
        # The boards take the room below, with the plug right under the end of the cable.
        room, (w, h) = (width - 24, height - 206), told["size"]
        k = min(room[0] / w, room[1] / h, 3.4)
        left = min(max(96 - told["plug"][0] * k, 0), width - w * k)
        plug = left + told["plug"][0] * k, 206 + told["plug"][1] * k
        c.line([("m", (x - 4, 92)), ("c", (x - 60, 92, x - 66, 168, plug[0] - 14, 168)), ("c", (plug[0], 168, plug[0], 172, plug[0], plug[1] - 34))], line, 5)
        c.fill(canvas.box(x - 14, 86, 16, 12, 2), line)
        c.fill(canvas.box(plug[0] - 11, plug[1] - 36, 22, 28, 4), line)
        c.fill(canvas.box(plug[0] - 7, plug[1] - 8, 14, 10, 1), "#b7bfc7")
        out = Image.fromarray(c.pixels(scale))
        boards = boards.resize((round(w * k * scale), round(h * k * scale)), Image.LANCZOS)
        under = Image.new("RGBA", out.size, (0, 0, 0, 0))
        under.paste(boards, (round(left * scale), round(206 * scale)))
        return project_plan.np.asarray(Image.alpha_composite(under, out))


def drawn(make, dark):
    """The PNG of one picture."""
    return project_plan.png(make(dark))
