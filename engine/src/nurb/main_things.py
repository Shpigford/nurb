"""What a project makes, the main thing first, for the card of a phone. The page has the same rule in `mainThings` of
packages/workbench/src/whole.ts, which says why it is as it is, and `tests/main_things.json` holds the two together, so change both."""

import math
import re

MOST = 4  # as many things as a card has room for


def _pieces(part, by_name):
    """What an assembly is put together from, all the way down."""
    pieces, left = set(), list(part.get("uses") or ())
    while left:
        name = left.pop()
        if name != part["name"] and name not in pieces:
            pieces.add(name)
            left += by_name.get(name, {}).get("uses") or ()
    return pieces


def _words(name):
    return set(re.findall(r"[^\W_]+", name.lower()))


def _namesake(part, project):
    """How much a design is called what its project is, up to 1."""
    wanted = _words(project)

    def like(name):
        words = _words(name)
        same = len(words & wanted)
        besides = len(words) - same
        return same / (len(wanted) + besides) if besides < same else 0

    return max(like(part["name"]), like(part.get("title") or ""))


def _room(part):
    return math.prod(((part.get("build") or {}).get("stats") or {}).get("bbox") or [0])


def of(parts, project):
    """The parts that a project's card shows, four at most. `parts` are as the library lists them."""
    active = [part for part in parts if not part.get("archived") and not part["name"].endswith("_fit_test")]
    by_name = {part["name"]: part for part in active}
    known = [part for part in active if (build := part.get("build")) and (build.get("glb_url") or build.get("thumbnail_url"))] or active
    pieces = {part["name"]: _pieces(part, by_name) for part in known}
    inside = set().union(*pieces.values())
    tops = [part for part in known if part["name"] not in inside]
    most = max((len(pieces[part["name"]]) for part in tops), default=0)
    large = [part for part in tops if len(pieces[part["name"]]) * 2 >= most]
    seen = [part for part in large if part.get("published")]
    order = sorted(seen or large, key=lambda part: part.get("created_at") or "", reverse=True)
    order.sort(key=lambda part: (_namesake(part, project), len(pieces[part["name"]]), _room(part)), reverse=True)
    if not most and not seen:
        return order[:1] if order and _namesake(order[0], project) else tops[:MOST]
    shown, used = [], set()
    for part in order:
        own = pieces[part["name"]]
        if len(shown) < MOST and len(own & used) * 2 <= len(own):
            shown.append(part)
            used |= own
    return shown
