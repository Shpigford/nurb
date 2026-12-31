"""The tools for somebody who starts a system of their own: the ways its pieces could hold each other, and its name. An agent is
told of them only while `systems.OPEN`."""

import mcp_types as types

from . import db, pick_joint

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
        "Call it first with the names and sentences of all of them and no source, before you read any guide, so they see at once what is coming. The answer has the guide page for it. Then send one way in each call with its source and pieces: nurb builds the pieces, checks that they go together, and shows the picture. "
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
                        "says": {"type": "string", "minLength": 1, "maxLength": 110, "description": "One or two short sentences on what it is good at and what it isn't, for somebody who has never designed anything: Drops in from above and can't slide apart. The easiest to rearrange."},
                        "source": {"type": "string", "minLength": 1, "maxLength": 50000, "description": "The whole shared file as it will be kept when they pick this one: sizes, SYSTEM and the functions it names."},
                        "pieces": {"type": "string", "minLength": 1, "maxLength": 50000, "description": "Python that is only for the picture: from system import *, and a function pieces() that returns 2 to 8 small pieces, each where it is when they are together."},
                    },
                },
            },
            "picked": {"type": "string", "maxLength": 24, "description": "The name of the way they chose in the chat. Only with project_id."},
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
    "starts another way too, whatever else you were told about a first sketch: one short sentence and offer_joints, with no sketch, no guide and no question before it."
)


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
        conn, {"project_id": project_id, "name": pick_joint.FILE, "source": source, "note": f"{name} picked"}, base_url))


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


HANDLERS = {"offer_joints": offer_joints, "name_system": name_system}
