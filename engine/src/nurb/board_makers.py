"""Who makes a circuit board from nurb's ZIP, side by side: how long it takes, how many come at least, and what it costs about.

The facts are in board_makers.json, read by hand on the day it says. nurb never fetches them, recommends none and earns nothing.

A price grows old in an app that nobody updates, and a wrong one is worse than none. So there is one only where the company
publishes a rule for it, it says "about", and it is gone by itself half a year after somebody read it.
"""

import datetime
import functools
import json
import pathlib

FRESH = 183  # days that a price counts
INCH = 25.4


@functools.cache
def table():
    return json.loads((pathlib.Path(__file__).parent / "board_makers.json").read_text(encoding="utf-8"))


def fresh(today=None):
    return 0 <= ((today or datetime.date.today()) - datetime.date.fromisoformat(table()["read"])).days <= FRESH


def about(maker, size, many=1, today=None):
    """("About $21 for 3", 21.4 as a number, 3) for at least this many boards of this size in mm, or None without a rule that still counts."""
    rule = maker["price"]
    if not rule or not fresh(today):
        return None
    sets = -(-max(many, maker["least"]) // rule["for"])
    usd, boards = size[0] * size[1] / INCH**2 * rule["usd_per_in2"] * sets, sets * rule["for"]
    return f"About ${round(usd)} for {boards}", round(usd, 2), boards


def told(size, many=1, today=None):
    """The companies for the page, soonest first. What only holds in the US is in `us`, and no other country gets it."""
    out = []
    for maker in table()["makers"]:
        price, steps = about(maker, size, many, today), maker["steps"]
        out.append({
            "name": maker["name"], "url": maker["url"], "color": maker["color"],
            "count": f"{steps} boards, or {2 * steps}, or {3 * steps}" if steps else f"{maker['least']} boards or more",
            "choose": f"It makes them in {_word(steps)}s: {steps}, {2 * steps} or {3 * steps}." if steps else f"It makes {maker['least']} or more.",
            "us": {**maker["us"], "price": price[0] if price else "Price on its page"},
        })
    return out


def _word(n):
    return {2: "two", 3: "three", 4: "four", 5: "five", 10: "ten"}.get(n, str(n))
