"""A pretend list of parts that somebody owns, for the tests and for `npm run look -- --parts`. It answers the calls that read as
on_hand.py expects them, and matches just well enough for its own made-up parts."""

import re


def part(id, name, amount="counted", count=None, free=None, place=None, held=(), hardware=None, sure=True):
    return {"id": id, "name": name, "part_number": None, "hardware": hardware, "amount": amount, "count": count, "free": count if free is None else free,
            "held_for": list(held), "certainty": "confirmed" if sure else "guess", "mixed": False, "place": place}


def screw(id, size, length, head="socket", **more):
    return part(id, f"{size}x{length} {head} head screws", hardware={"kind": "screw", "size": size, "length": length, "head": head}, **more)


PARTS = [
    screw("s8", "M3", 8, amount="a_few", place="A-1-1"),
    screw("s12", "M3", 12, count=40, free=36, held=["Bird feeder"], place="A-1-2"),
    screw("s16", "M3", 16, amount="plenty", place="A-1-3"),
    screw("s25", "M2.5", 8, amount="plenty", place="A-1-4"),
    part("wood", "#8 x 2 in wood screws", count=50, place="A-3-1", hardware={"kind": "screw", "size": "#8", "length": 50.8, "head": "wood"}),
    part("nut", "M3 nuts", count=60, place="A-2-1", hardware={"kind": "nut", "size": "M3", "style": "hex"}),
    part("magnet", "6x3 mm magnets", count=3, place="B-1-1", hardware={"kind": "magnet", "shape": "round", "sizes": [6, 3]}),
    part("pico", "Raspberry Pi Pico H", count=3, place="C-1-1"),
    part("clue", "Adafruit CLUE", count=1, free=0, held=["Kitchen timer"], place="C-1-2"),
    part("soil", "Soil sensor, capacitive", count=2, place="C-2-1"),
    part("jumper", "Jumper wires", amount="a_few", place="C-3-1"),
    part("tube", "Clear silicone tube", amount="unknown", place="Pump box"),
    part("charger", "USB charger, 20 W", count=2, place="D-1-1"),
    part("cable", "Micro USB cable", amount="unknown", place="Cable box", sure=False),
]
WORD = re.compile(r"[a-z]{3,}|clue")
COMMON = {"with", "its", "for", "the", "and", "board", "adafruit", "small", "raspberry", "already", "pins", "screw", "screws", "head", "clear", "micro", "usb"}


def words(name):
    return {word.removesuffix("s") for word in WORD.findall(name.lower())} - COMMON


def same(want, have):
    return all(want.get(key) == have.get(key) for key in ("kind", "size", "length", "head", "style", "shape", "sizes", "number"))


class Pretend:
    """`parts` can be changed, `status` is what it answers instead, and `asked` is what came in."""

    def __init__(self, parts=PARTS):
        self.parts, self.status, self.asked = [dict(one) for one in parts], 200, []

    def __call__(self, method, path, body=None):
        self.asked.append((method, path, body))
        if self.status is None:
            raise OSError("no answer")
        if self.status != 200:
            return self.status, {"error": "no", **({"retry_after": 90} if self.status == 429 else {})}
        if (method, path) == ("GET", "/hardware"):
            return 200, {"parts": [one for one in self.parts if one["hardware"]], "more": 0, "total": len(self.parts)}
        assert (method, path) == ("POST", "/match")
        if "look_for" in body:
            return 200, {"results": [{"query": query, **self.loose(query)} for query in body["look_for"]]}
        if gone := [need["part_id"] for need in body["needs"] if need.get("part_id") and not any(one["id"] == need["part_id"] for one in self.parts)]:
            return 404, {"error": "not_found", "part_ids": gone}
        return 200, {"results": [{"key": need["key"], **self.need(need)} for need in body["needs"]]}

    def loose(self, query):
        found = [one for one in self.parts if words(query) & words(one["name"])]
        return {"state": "have" if found else "not_on_list", "why": None, "more": 0, "parts": found}

    def need(self, need):
        none = {"state": "not_on_list", "enough": None, "take": None, "short_by": None, "why": None, "more": 0, "parts": []}
        if need.get("part_id"):
            one = next(one for one in self.parts if one["id"] == need["part_id"])
        elif need.get("hardware"):
            one = next((one for one in self.parts if one["hardware"] and same(need["hardware"], one["hardware"])), None)
        else:
            one = next((one for one in self.parts if words(need["name"]) & words(one["name"])), None)
        if one is None:
            return none
        if one["certainty"] != "confirmed":
            return none | {"state": "maybe", "why": "It doesn't say how long it is", "parts": [one]}
        many = need["quantity"]
        enough = one["free"] >= many if one["amount"] == "counted" else True if one["amount"] == "plenty" else None
        return none | {"state": "have", "enough": enough, "take": None if enough is None else min(many, one["free"] or many), "short_by": None if enough is None else 0 if enough else many - one["free"], "parts": [one]}
