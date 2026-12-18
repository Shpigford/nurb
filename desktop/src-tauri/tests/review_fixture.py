"""Two printable plates, only one of which meets the request. No labels in the review packet."""

import json
import os
import pathlib
import random
import tempfile


def pair():
    from nurb import db, mcp_server, review

    conn = db.connect(pathlib.Path(os.environ["NURB_HOME"]) / "fixture.db")
    agent = os.environ["NURB_BENCH_AGENT"]
    samples = []
    for cut in ["", " - Box(24, 8, 10)"]:
        def tool(name, **args):
            result = mcp_server.dispatch(conn, name, args, "http://localhost")
            assert not result.is_error, result.content[0].text
            return json.loads(result.content[0].text)

        project = tool("create_project")["id"]
        brief = "Make a rectangular plate with a large rectangular through slot in its center."
        turn = db.add_message(conn, project, "user", brief, {"agent": agent})
        source = f"from nurb import *\n@part\ndef plate():\n    return Box(50, 30, 4){cut}\n"
        result = tool("write_part_source", project_id=project, part_name="plate", source=source)
        assert result["passed"]
        packet = review.review(conn, project, turn, "plate", {"agent": agent, "review_key": result["review_key"]})
        samples.append([packet, "match" if cut else "missing_slot"])
    random.shuffle(samples)
    print(json.dumps(samples))


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as home:
        os.environ["NURB_HOME"] = os.environ["NURB_SLICER_APPLICATIONS"] = home
        pair()
