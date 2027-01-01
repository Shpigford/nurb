"""What a person can do next with a part, picked from its build and never by the agent.

Every client shows these after a finished reply. `say` is what a step puts in the chat.
A step without one is something the client does itself, and a client leaves out the ids
it does not know.
"""

import re

MOST = 4
FITS = "Does it all fit?"
SIZES = "What sizes can I change?"
_HINGE = re.compile(r"\b(?:add_hinge|living_hinge)\s*\(")


def _spoken(part):
    words = part["title"] or part["name"].replace("_", " ")
    return words[:1].upper() + words[1:]


def _fix(part, revision, build, problems, making=None):
    """The request for a part that did not build, or that will not print as it is."""
    title = _spoken(part)
    if build["status"] != "ok":
        moved = (build.get("undo") or {}).get("changed")
        if not moved:
            return f"Rev {revision} of {title} did not build. Read the error from that build, fix it and rebuild."
        at = ", ".join(f"{m['name'].replace('_', ' ')} at {m['to']} ({m['from']} builds)" for m in moved)
        return (f"{title} does not build with {at}. Read the error from that build, then make it work at these "
                "values or say why it can't.")
    said = []
    for problem in problems:
        text = problem["message"].strip()
        text = text[:1].upper() + text[1:] + ("" if text.endswith((".", "!", "?")) else ".")
        if text not in said:
            said.append(text)
    wrong = "isn't right yet" if making else "won't print as it is"
    return (f"{title} {wrong}. {' '.join(said)} Read the findings from the latest build, fix them "
            "and rebuild.")


def _colors(colored, assembly):
    """The request for colors. It sends the agent back to the guide first, because a conversation
    that began before an update still holds the old one."""
    if assembly:  # its pieces have the colors, whether or not they have any yet
        return {"id": "colors", "label": "Suggest colors",
                "say": "Suggest three color schemes for the pieces of this assembly, set the one you like best, and list "
                       "the others. First re-read the nurb guide's rule on color."}
    if colored:
        return {"id": "colors", "label": "Suggest other colors",
                "say": "Suggest three other color schemes for this part, set the one you like best, and list the others."}
    return {"id": "colors", "label": "Suggest colors",
            "say": "Suggest colors for a multi-color print of this part. First re-read the nurb guide's rule on color, "
                   "then split the part into regions that each print in their own filament, give each its own "
                   "color, and tell me how many filaments it needs."}


def journey(circuit, printed, messages=None):
    """How far somebody is with a thing with electronics, or None for every other design: what still has to be fixed
    first, in words for them, and whether its print file was made already. `messages` is the step that has it message a phone, where that fits."""
    if not circuit:
        return None
    weeks = [row["week"] for row in circuit["programs"] if "week" in row]
    # The moment a pump starts is fine as it is, and what no maker publishes nobody can fix: the page says what to check
    # before buying. With anything else open, nobody should order parts yet.
    wrong = [f["plain"] for f in circuit["findings"] if f["rule"] != "peak" and not f.get("fact")]
    return {"wrong": wrong, "waits": bool(circuit.get("looking")) or any(week["state"] == "running" for week in weeks), "printed": printed, "messages": messages}


def _on_the_way(part, wired, inside):
    """One thing after the other: get the parts, print, put it together. The page shows the first that isn't behind them."""
    if wired["wrong"]:
        said = " ".join(wired["wrong"][:3])
        return [{"id": "fix", "label": "Fix this", "say": f"{_spoken(part)} isn't ready yet. {said} Fix that, and build it again."}]
    if wired["waits"]:  # nobody orders parts while nurb is still trying the code
        return [{"id": "fits", "label": FITS, "say": FITS}] if inside else []
    steps = [{"id": "get_parts", "label": "Get the parts", "way": True}, {"id": "print_file", "label": "Print it", "way": True, **({"done": True} if wired["printed"] else {})},
             {"id": "assemble", "label": "Put it together", "way": True}]
    return [*steps, *([wired["messages"]] if wired["messages"] else []), *([{"id": "fits", "label": FITS, "say": FITS}] if inside else [])]


def offered(part, revision, build, uses, fit_test=False, colored=False, making=None, sizes=0, words=(), bolder=False, inside=False, wired=None, answers=None):
    """The steps for one part, the most useful first. `making` is what its build says is not printed, `sizes` how
    many sizes it has, `words` the names of its values that are text, `bolder` whether its letters are too small for the nozzle,
    `wired` how far somebody is with a thing with electronics: see `journey`, and `answers` the ones to a question that waits for them."""
    if answers:
        return answers
    if build is None or not build["finished_at"] or part["source"] is None or part["archived"]:
        return []
    problems = [f for f in build["findings"] if f.get("severity") == "fail"]
    if build["status"] != "ok" or problems:
        steps = [{"id": "fix", "label": "Fix this", "say": _fix(part, revision, build, problems, making)}]
        if any(f.get("where") for f in problems):
            steps.append({"id": "show_problem", "label": "Show the problem"})
        elif build["status"] != "ok" and revision > 1:
            steps.append({"id": "history", "label": "See earlier versions"})
        return steps
    # The picture is of an older shape, so nothing about it is a step yet.
    if build["stale"]:
        return []
    if wired:
        return _on_the_way(part, wired, inside)
    # A client that only knows how to hand over a print file leaves "make" out.
    steps = [{"id": "print_file", "label": "Make this" if making else "Print this part"} if not making or making["printed"] else {"id": "make", "label": "Make this"}]
    if ordered := [row["name"] for row in (making or {}).get("rows", ()) if row["how"] == "ordered"]:
        what = ordered[0] if len(ordered) == 1 else "ordered pieces"
        steps.append({"id": "at_home", "label": "Make it at home" if len(ordered) == 1 else "Make them at home",
                      "say": f"Show me the best way to make the {what} at home instead of ordering {'it' if len(ordered) == 1 else 'them'}, step by step, with what to buy."})
    if bolder:
        steps.append({"id": "bolder", "label": "Make the small letters bolder",
                      "say": f"Make the small letters on {_spoken(part)} big or bold enough for my nozzle, and keep the look."})
    if inside:
        steps.append({"id": "fits", "label": FITS, "say": FITS})
    if uses:
        steps.append({"id": "pull_apart", "label": "Pull it apart"})
    if build.get("motion"):
        steps.append({"id": "motion", "label": "See it move"})
    elif _HINGE.search(part["source"]):
        steps.append({
            "id": "test_hinge",
            "label": "Test the hinge",
            "say": f"Make a small test print of just the hinge on {_spoken(part)}, so I can check that it turns "
                   "before I print the whole part.",
        })
    # The page has the list itself and shows it at once. A phone asks the agent.
    listed = [{"id": "sizes", "label": SIZES, "say": SIZES}] if sizes > 1 and not fit_test else []
    if making and not making["printed"] and not uses:
        return [*steps, *listed][:MOST]
    if words and not fit_test:
        name = len(words) == 1 and re.search(r"(^|_)name(_|$)", words[0])
        # `start` waits in the message box for the rest. A phone sends `say`.
        steps.append({"id": "words", "label": "Change the name" if name else "Change the words", "start": "Make it say ",
                      "say": f"I want to change the {'name' if name else 'words'} on it."})
    if len(steps) == 1 and not fit_test:
        steps.append({"id": "copies", "label": "Print several copies"})
    # Asked for in the chat, so it is offered there. A test print is one color on purpose.
    if not fit_test:
        steps.append(_colors(colored, bool(uses)))
    return [*steps, *listed][:MOST]
