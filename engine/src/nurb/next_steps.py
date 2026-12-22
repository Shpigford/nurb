"""What a person can do next with a part, picked from its build and never by the agent.

Every client shows these after a finished reply. `say` is what a step puts in the chat.
A step without one is something the client does itself, and a client leaves out the ids
it does not know.
"""

import re

MOST = 3
_HINGE = re.compile(r"\b(?:add_hinge|living_hinge)\s*\(")


def _spoken(part):
    words = part["title"] or part["name"].replace("_", " ")
    return words[:1].upper() + words[1:]


def _fix(part, revision, build, problems):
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
    return (f"{title} won't print as it is. {' '.join(said)} Read the findings from the latest build, fix them "
            "and rebuild.")


def offered(part, revision, build, uses, fit_test=False):
    """The steps for one part, the most useful first."""
    if build is None or not build["finished_at"] or part["source"] is None or part["archived"]:
        return []
    problems = [f for f in build["findings"] if f.get("severity") == "fail"]
    if build["status"] != "ok" or problems:
        steps = [{"id": "fix", "label": "Fix this", "say": _fix(part, revision, build, problems)}]
        if any(f.get("where") for f in problems):
            steps.append({"id": "show_problem", "label": "Show the problem"})
        elif build["status"] != "ok" and revision > 1:
            steps.append({"id": "history", "label": "See earlier versions"})
        return steps
    # The picture is of an older shape, so nothing about it is a step yet.
    if build["stale"]:
        return []
    steps = [{"id": "print_file", "label": "Get the print file"}]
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
    if len(steps) == 1 and not fit_test:
        steps.append({"id": "copies", "label": "Print several copies"})
    return steps[:MOST]
