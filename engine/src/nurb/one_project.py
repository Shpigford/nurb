"""A chat that works in one project and nowhere else, for a project that came from somebody else.

The desktop starts such a chat with `/mcp?only=<project id>`, and everything the chat's agent can ask for goes
through `allowed` first. It holds for every agent alike, whatever its own program can be told to leave out.
A tool belongs here only when it stays inside the project: a new one is out until somebody puts it in (a test asks).
"""

import copy

# What the agent may call. None of it takes a path, reads another project or changes what every project shares.
TOOLS = frozenset("""
    list_projects get_project read_guide read_project_chat find_photos
    sketch_part show_things_needed compare_designs pin_spec amend_spec
    read_measurements record_measurement ask_measurement ask_tools
    write_part_source edit_part_source write_shared_source edit_shared_source apply_shared_settings
    save_code edit_code rename_code delete_code choose_code look_at_board check_wire load_board
    run_build read_findings look reduce_filament recover_part compare_print import_artwork profile_object measure_object
    list_revisions restore_revision restore_to_message list_variants save_variant rename_variant delete_variant
    set_label delete_label show show_inside show_sizes save_view delete_view
    list_printers read_printer_status set_printer read_plate set_plate slice_part
    propose_export export_part export_plate export_document
""".split())

# Why the others are missing, and what the person can do instead. In words the agent can pass on.
OUT = {
    "create_project": "A new project starts from the library. Ask the person to start it there.",
    "add_object": "Ask the person to attach the file to this chat, which keeps it with the project.",
    "save_tools": "Ask the person to add it under Settings, Tools.",
    "save_hardware": "Ask the person to add it under Settings, Materials and hardware.",
}

# Arguments that name something on the computer: what to say when one is sent anyway.
PATHS = {
    ("import_artwork", "path"): "Ask the person to attach the file to this chat, and pass photo.",
    ("export_part", "folder"): "Leave out folder: the file goes to the person's Downloads.",
    ("export_plate", "folder"): "Leave out folder: the files go to the person's Downloads.",
    ("export_document", "folder"): "Leave out folder: the file goes to the person's Downloads.",
}

HERE = "This chat works only in this project, because the project came from somebody else."


def listed(tools):
    """The tools as this chat's agent sees them."""
    out = []
    for tool in tools:
        if tool.name not in TOOLS:
            continue
        paths = [key for name, key in PATHS if name == tool.name]
        if paths:
            tool = tool.model_copy(update={"input_schema": copy.deepcopy(tool.input_schema)})
            for key in paths:
                del tool.input_schema["properties"][key]
        out.append(tool)
    return out


def allowed(name, arguments, only):
    """(the arguments to call it with, None), or (None, why not)."""
    if name not in TOOLS:
        return None, f"{HERE} {OUT.get(name, f'{name} is not part of it.')}"
    for (tool, key), instead in PATHS.items():
        if name == tool and key in arguments:
            return None, f"{HERE} {instead}"
    if name in ("list_projects", "read_guide"):
        return arguments, None
    # `ask_tools` can do without a project. Here there is always one.
    if arguments.get("project_id", only) != only:
        return None, f"{HERE} Its id is {only}."
    return {**arguments, "project_id": only}, None
