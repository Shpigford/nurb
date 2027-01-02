"""The tools for somebody who starts a system of their own: the ways its pieces could hold each other, and its name. An agent is
told of them only while `systems.OPEN`."""

import json

import mcp_types as types

from . import db, fit_rooms, pick_joint, system_on, systems

_PROJECT = {"type": "string", "description": "From list_projects or create_project."}


def _tool(name, title, description, required, properties):
    return types.Tool.model_validate({
        "name": name, "title": title, "description": description,
        "inputSchema": {"type": "object", "additionalProperties": False, "required": ["project_id", *required], "properties": {"project_id": _PROJECT, **properties}},
        "annotations": {"readOnlyHint": False, "destructiveHint": False},
    })


TOOLS = [
    _tool(
        "offer_joints", "Offer ways to hold together",
        "For somebody who wants a system of their own, parts that go together in a way that doesn't exist yet: tiles that lock, boxes that stack, a grid, a rail. Puts two or three ways on their screen as pictures, each with a button to pick it. "
        "When they already have the thing they build around, a bought panel, a rail or a drawer, and there is a tool show_base, that comes first, and then this. Otherwise this is your first call. "
        "Begin with the names and sentences of all of them and no source, before you read any guide, so they see at once what is coming. The answer has the guide page for it. Then send one way in each call with its source and pieces: nurb builds the pieces, checks that they go together, and shows the picture. "
        "Invent them for what this person wants: three different principles, like dropping in, a loose key, a snap or a magnet, and never three sizes of one. When they say in the chat which one they want, send picked with its name.",
        [],
        {
            "question": {"type": "string", "minLength": 1, "maxLength": 80, "description": "What they choose, in their words: How should the tiles hold together?"},
            "ways": {
                "type": "array", "minItems": 1, "maxItems": pick_joint.MOST,
                "items": {
                    "type": "object", "additionalProperties": False, "required": ["name", "says"], "dependentRequired": {"source": ["pieces"], "pieces": ["source"]},
                    "properties": {
                        "name": {"type": "string", "minLength": 1, "maxLength": 24, "description": "Two or three plain words: Puzzle edge, Loose key."},
                        "says": {"type": "string", "minLength": 1, "maxLength": 200, "description": "One or two short sentences, about 90 characters together, on what it is good at and what it isn't, for somebody who has never designed anything: Drops in from above and can't slide apart. The easiest to rearrange."},
                        "tried": {
                            "type": "string", "enum": list(pick_joint.tried()),
                            "description": "Only in the first call, and for one way at most: one that nurb has tried, so its picture is there at once. puzzle_edge, side_click and loose_key join flat tiles, peg_grid stands bins on a plate, click_stack stacks boxes, rail_clip and slide_down hang a holder on a wall, side_magnets joins open bins. Around what show_base drew with ready: slot_hook for a panel, bar_hook, rod_hook, rim_saddle for a crate, edge_clamp, and peg_grid for a drawer. Only when it is one of the best for this wish and those are the pieces they mean. Invent the others.",
                        },
                        "sizes": {"type": "object", "additionalProperties": {"type": "number", "exclusiveMinimum": 1, "maximum": 400}, "description": "With tried, other sizes in mm: SIDE and HIGH for tiles, STEP for bins, UNIT for boxes, HIGH for a rail, DROP for slot_hook."},
                        "source": {"type": "string", "minLength": 1, "maxLength": 50000, "description": "The whole shared file as it will be kept when they pick this one: sizes, SYSTEM and the functions it names."},
                        "pieces": {"type": "string", "minLength": 1, "maxLength": 50000, "description": "Python that is only for the picture: from system import *, and a function pieces() that returns 2 to 8 small pieces, each where it is when they are together."},
                    },
                },
            },
            "picked": {"type": "string", "maxLength": 24, "description": "The name of the way they chose in the chat. Only with project_id."},
        },
    ),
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
    _tool(
        "name_system", "Name a system",
        "Give a new system the name the person chose. Call it as soon as they said one, before you write the first part.",
        ["name"],
        {"name": {"type": "string", "minLength": 1, "maxLength": db.NAME_LIMIT, "description": "Their name for it, as they wrote it: Cobble."}},
    ),
]

AFTER = (
    "nurb has saved its source as the shared file `system`. If the system has no name yet, ask in one short question what to call it, and end your turn. "
    "With a name, call name_system, and then write the first small set, as read_guide(topic=\"own-system\") says."
)


FIRST = (
    " A system of their own, several things that go together in a way that is new, like tiles that lock, boxes that stack, a grid for a drawer or a rail with holders, "
    "starts another way too, whatever else you were told about a first sketch: one short sentence and offer_joints, with no sketch, no guide and no question before it. "
    "When they have the thing already that it goes on or into, a panel, a rail, a table, a crate or a drawer that they name, show or link, that call is show_base with ready in place of offer_joints, also before you search or open their link."
)
SIZE = "with their word as the name. "
ANOTHER = "But another box, bin, hook or holder like one that is there, only lower or wider and for other things, like \"another box like that for paper clips\", is a new part and no saved size: more may follow, and they can fit together. "


def instructions(text):
    """What an agent reads at connect, with systems in it while they are open."""
    return text.replace(SIZE, SIZE + ANOTHER) + FIRST if systems.OPEN else text


def offer_joints(conn, args, base_url):
    from . import mcp_server

    project = mcp_server._project(conn, args["project_id"])
    try:
        if name := args.get("picked"):
            if "ways" in args:
                raise pick_joint.Refused("Send either ways to show or the one they picked.")
            return mcp_server._ok({"picked": pick(conn, project["id"], name, base_url)["name"], "next": AFTER})
        if not args.get("ways"):
            raise pick_joint.Refused("Send the ways to show, or picked with the one they chose.")
        if "question" not in args and any("source" not in one for one in args["ways"]):
            raise pick_joint.Refused("Say what they choose, as a question: How should the tiles hold together?")
        part = mcp_server._to_sketch(conn, project, None)
        start = lambda payload: mcp_server._record(conn, project["id"], pick_joint.TOOL, None, payload["question"], payload)  # noqa: E731
        return mcp_server._ok(pick_joint.offer(conn, project["id"], part, args.get("question", ""), args["ways"], start))
    except pick_joint.Refused as refused:
        raise mcp_server.Refused(str(refused)) from None


def pick(conn, project_id, name, base_url):
    """Keep the shared file of the way somebody picked."""
    from . import mcp_server

    return pick_joint.pick(conn, project_id, name, lambda source: mcp_server.write_shared_source(
        conn, {"project_id": project_id, "name": pick_joint.FILE, "source": source}, base_url))


def told(conn, project):
    """What get_project says while a new system has no name: a person can answer in another chat than the one that asked."""
    ways, picked = pick_joint.told(conn, project["id"])
    if (base := system_on.below(conn, project["id"])) is not None and not (ways or picked):
        return {"new_system": {"on": base["title"], "file": f"base_{system_on.short(base['title'])}.py", "next": (
            f"They want a system of their own that stands on {base['title']}, by {base['name'] or 'somebody else'}. That is here already, and never changed. "
            "Its parts are not the new system: ask in one short question what should go on or into the new thing when they haven't said it, then call offer_joints. read_guide(topic=\"systems\") says how a part stands on it.")}}
    if project["folder"] or not (ways or picked):
        return {}
    if picked:
        return {"new_system": {"picked": picked, "next": AFTER}}
    return {"new_system": {"on_their_screen": ways, "next": "They choose with a button, or say it in the chat: then call offer_joints with picked. When they have something else in mind, offer that."}}


def name_system(conn, args, base_url):
    from . import mcp_server

    project = mcp_server._project(conn, args["project_id"])
    name = " ".join(args["name"].split())
    if not name:
        raise mcp_server.Refused("A system needs a name.")
    if project["folder"]:
        db.rename_project(conn, project["id"], name)
    else:
        db.make_system(conn, project["id"], name)
    mcp_server._record(conn, project["id"], "name_system", None, name)
    return mcp_server._ok({"name": name, "next": "Now write the first small set, as read_guide(topic=\"own-system\") says."})


def in_words(payload):
    """What the page asks with pictures and buttons, for a phone, which has neither: as a question to answer in the chat."""
    if payload.get("tool") == pick_joint.TOOL and payload.get("ways"):
        return "\n\n".join([f"**{payload['question']}**", *(f"**{way['name']}:** {way['says']}" for way in payload["ways"]), "Say the name of the one you like. The pictures are in nurb on your computer."])
    if payload.get("tool") == "ask_fit" and payload.get("asks"):
        return "Which number on the test print fits? You can also say that all of them are too tight or too loose."
    return None


def ask_fit(conn, args, base_url):
    from . import mcp_server

    project = mcp_server._project(conn, args["project_id"])
    found = fit_rooms.test_of(conn, project["id"])
    if found is None:
        raise mcp_server.Refused("This project has no test print yet. Write the part fit_test first, as read_guide(topic=\"own-system\") says.")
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


HANDLERS = {"offer_joints": offer_joints, "ask_fit": ask_fit, "name_system": name_system}
