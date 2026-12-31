"""The tools for somebody's own system beside `system_tools.py`. An agent is told of them only while `systems.OPEN`."""

import json

import mcp_types as types

from . import fit_rooms, systems

_PROJECT = {"type": "string", "description": "From list_projects or create_project."}


def _tool(name, title, description, required, properties):
    return types.Tool.model_validate({
        "name": name, "title": title, "description": description,
        "inputSchema": {"type": "object", "additionalProperties": False, "required": ["project_id", *required], "properties": {"project_id": _PROJECT, **properties}},
        "annotations": {"readOnlyHint": False, "destructiveHint": False},
    })


TOOLS = [
    _tool(
        "ask_fit", "Ask which one fits",
        "The test print of a system: which of its numbered places is right on this printer, in this filament. Every part of the system follows the answer, and another printer or filament gets one of its own. "
        "Call it with only project_id to put the question on their screen, when they printed the test, or when parts are too tight or too loose on a printer or filament that has no answer yet. "
        "Call it with number or all_are when they told you in the chat. Never change room in SYSTEM for that.",
        [],
        {
            "fit": {"type": "string", "description": "Which fit, when the test print has several."},
            "number": {"type": "integer", "minimum": 1, "maximum": 99, "description": "The number on the print that they said is right."},
            "all_are": {"type": "string", "enum": ["too_tight", "too_loose"], "description": "None of them is right. For a snap, too_loose means that none of them holds, and too_tight that none goes on. The next test print goes on where this one ended."},
        },
    ),
]


def ask_fit(conn, args, base_url):
    from . import mcp_server

    project = mcp_server._project(conn, args["project_id"])
    found = fit_rooms.test_of(conn, project["id"])
    if found is None:
        raise mcp_server.Refused("This project has no test print yet. Write the part fit_test first, as read_guide(topic=\"systems\") says.")
    part, stats = found
    said = args.get("number") or {"too_tight": "tight", "too_loose": "loose"}.get(args.get("all_are"))
    if said is None:
        mcp_server._record(conn, project["id"], "ask_fit", None, "the test print", {"asks": part["name"]})
        printed = any(one["export_id"] for one in fit_rooms.question(conn, part, stats)["fits"])
        return mcp_server._ok({
            "asked": part["name"], "printed": printed,
            "next": "The question is on their screen, with a button for each number. Say in one or two sentences how to try the places by hand, and end your turn." if printed else
                    "The test print is on their screen and wasn't saved for this printer yet. Ask them to print it first, and say how to try it, then end your turn.",
        })
    try:
        kept = fit_rooms.answer(conn, part, stats, args.get("fit"), said)
    except fit_rooms.Refused as refused:
        raise mcp_server.Refused(str(refused)) from None
    mcp_server._record(conn, project["id"], "ask_fit", None, kept["event"], {"answered": True})
    return mcp_server._ok({
        "kept": {"fit": kept["fit"], "room_mm": kept["value_mm"], "parts": kept["parts"]},
        "next": "nurb builds those parts again by itself. Tell them that every part follows, for this printer and filament." if kept["outcome"] == "fits" else
                "nurb makes the test print anew, with the next five. Ask them to print it once more.",
    })


def asks(conn, project_id):
    """The test print that nurb asked about last, for the page to go there once, or None."""
    row = conn.execute(
        "SELECT id, payload FROM messages WHERE project_id = ? AND json_extract(payload, '$.tool') = 'ask_fit' ORDER BY sequence_number DESC LIMIT 1", (project_id,)
    ).fetchone() if systems.OPEN else None
    part = json.loads(row["payload"]).get("asks") if row else None
    return {"id": row["id"], "part": part} if part else None


HANDLERS = {"ask_fit": ask_fit}
