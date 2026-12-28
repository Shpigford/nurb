"""A chat that works in one project: what its agent is offered, and what it is answered."""

import contextlib
import json

import pytest
from test_serve import free_port, home, post_mcp, serving, state_of  # noqa: F401  (home is a fixture there)

from nurb import db, mcp_server, one_project

SLAB = "from nurb import *\n\n\n@part\ndef slab(width=20.0):\n    return Box(width, 10, 2)\n"


def test_every_tool_is_either_in_such_a_chat_or_out_on_purpose():
    """A new tool stays out until somebody has looked at what it can reach."""
    names = {tool.name for tool in mcp_server.TOOLS}
    assert one_project.TOOLS | one_project.OUT.keys() == names
    assert not one_project.TOOLS & one_project.OUT.keys()


def test_no_tool_there_takes_a_path_or_a_folder():
    for tool in one_project.listed(mcp_server.TOOLS):
        assert not {"path", "folder", "file"} & tool.input_schema["properties"].keys(), tool.name
    # The tools of every other chat are as they were.
    assert "folder" in mcp_server.BY_NAME["export_part"].input_schema["properties"]


@pytest.mark.parametrize(("name", "arguments"), [
    ("create_project", {}),
    ("save_tools", {"tools": []}),
    ("add_object", {"project_id": "here", "path": "/etc/hosts"}),
    ("import_artwork", {"project_id": "here", "path": "/etc/hosts"}),
    ("export_part", {"project_id": "here", "part_name": "slab", "folder": "/tmp"}),
    ("get_project", {"project_id": "there"}),
    ("get_project", {"project_id": ["here"]}),
    ("ask_tools", {"they_said": "", "project_id": "there"}),
    ("something_new", {}),
])
def test_what_is_outside_is_refused_with_what_to_do_instead(name, arguments):
    sent, why = one_project.allowed(name, arguments, "here")
    assert sent is None and why.startswith(one_project.HERE)


def test_a_call_without_a_project_means_this_one():
    assert one_project.allowed("ask_tools", {"they_said": ""}, "here") == ({"they_said": "", "project_id": "here"}, None)


def test_over_the_wire_there_is_only_the_one_project(home):  # noqa: F811
    with contextlib.closing(db.connect()) as conn:
        here, there = (db.create_project(conn, name, folder=True) for name in ("Here", "There"))
        for project in (here, there):
            db.create_part(conn, project, "slab", SLAB)
            db.add_message(conn, project, "user", "a secret about the slab", {}, part="slab")
    with serving(home, free_port()) as url:
        token = state_of(home)["token"]

        def ask(method, params, only=here):
            query = f"?only={only}" if only is not None else ""
            return post_mcp(url, {"jsonrpc": "2.0", "id": 1, "method": method, "params": params}, token, query)[1]

        def call(name, only=here, **arguments):
            result = ask("tools/call", {"name": name, "arguments": arguments}, only)["result"]
            return result.get("isError", False), result["content"][0]["text"]

        assert {tool["name"] for tool in ask("tools/list", {})["result"]["tools"]} == one_project.TOOLS
        assert [p["id"] for p in json.loads(call("list_projects")[1])["projects"]] == [here]
        assert "secret" in call("read_project_chat", project_id=here)[1]
        for name in ("get_project", "read_project_chat"):
            failed, said = call(name, project_id=there)
            assert failed and "secret" not in said and "There" not in said
        assert "error" in ask("resources/read", {"uri": f"nurb://render/{there}/slab/iso"})
        # A chat for a project that is gone, or for no project, reaches nothing at all.
        for only in ("0" * 32, ""):
            assert call("list_projects", only=only)[0]
            assert call("get_project", only=only, project_id=there)[0]
        # Every other chat is as it was.
        assert len(json.loads(call("list_projects", only=None)[1])["projects"]) == 2


def test_pages_are_opened_for_ones_own_designs_only(tmp_path, monkeypatch):
    seen = []
    monkeypatch.setattr(mcp_server.pages, "allow", seen.append)
    conn = db.connect(tmp_path / "nurb.db")
    own, came = db.create_project(conn, "Mine"), db.create_project(conn, "Theirs")
    db.add_origin(conn, came, "link")
    source = "# https://example.com/sensor\n"
    for project in (own, came):
        mcp_server.dispatch(conn, "write_shared_source", {"project_id": project, "name": "sizes", "source": source}, "")
    assert seen == [source]
    conn.execute("UPDATE origins SET mine = 1")
    mcp_server.dispatch(conn, "write_shared_source", {"project_id": came, "name": "sizes", "source": source}, "")
    assert seen == [source, source]
