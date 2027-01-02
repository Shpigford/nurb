"""The guide is the whole briefing, so it has to stay complete and stay small."""

import pathlib
import re
import tomllib

import pytest

from nurb import __version__, api, db, guide, mcp_server

BASE = "http://127.0.0.1:7373"
PYPROJECT = pathlib.Path(__file__).parents[1] / "pyproject.toml"


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(tmp_path / "x.db")
    yield conn
    conn.close()


def test_everything_fits_into_one_answer():
    """ChatGPT's own program cuts an answer at 40,000 letters. How long a text should be is another question, which only the pull request
    that changes it has to answer (scripts/guide_room.py): a limit here would stop everybody once two of them were merged."""
    for slug in guide.topics():
        assert len(guide.topic_text(slug)) < 39000, slug


def test_a_new_topic_costs_every_design_one_short_line():
    for slug, (_, covers, _) in guide.topics().items():
        assert len(covers) <= 190, f"{slug}: every design reads this line, so say only when to open the topic"


def test_every_topic_is_in_the_index():
    index = guide.index()
    for slug, (_, covers, _) in guide.topics().items():
        assert re.search(rf"(?m)^- {slug}( \([^)]+\))?: {re.escape(covers)}$", index)


def test_every_function_a_topic_names_is_exported():
    import nurb
    from nurb import electronics

    for slug, (functions, _, _) in guide.topics().items():
        for name in functions:
            assert name in nurb.__all__ or name in electronics.__all__, f"topic {slug} names {name}, which nurb does not export"


def test_every_rule_a_topic_answers_is_a_check():
    from nurb.checks import LABELS

    for rule, slugs in guide.answers().items():
        assert rule in LABELS, f"{slugs} answer {rule!r}, which no check reports"


def test_a_finding_names_the_topic_that_answers_it():
    """A remedy lives in a topic and is read when its finding fires, so the core does
    not carry it on every call. One line per topic, each rule named once."""
    found = [{"rule": "warp_risk"}, {"rule": "warp_risk"}, {"rule": "min_wall"}]
    assert guide.for_findings(found) == ['read_guide(topic="warping") for warp_risk']
    assert guide.for_findings([{"rule": "min_wall"}]) == []


def test_nothing_ships_undocumented():
    """Every name nurb adds is named in the core or claimed by a topic."""
    core = guide.condensed_doctrine()
    claimed = guide.claimed()
    loose = [n for n in api.own_names() if n not in claimed and n not in api.SAID and not re.search(rf"\b{n}\b", core)]
    assert not loose, f"document these in the doctrine or claim them in a topic: {loose}"


def test_the_vocabulary_points_at_the_topic_first():
    report = "\n".join(api.report())
    assert "list of topics" in report and "\n- magnets (magnet, weight): " in guide.index()
    assert "magnet(at" not in report
    assert "magnet(at" in guide.topic_text("magnets")


def test_first_line_names_the_shipped_version():
    version = tomllib.loads(PYPROJECT.read_text(encoding="utf-8"))["project"]["version"]
    assert __version__ == version
    assert guide.text().splitlines()[0] == f"# nurb {version} guide"


def test_sections_without_a_tool_are_dropped():
    text = guide.text()
    assert "## Cards" not in text
    assert "## Printability" in text


def test_the_guide_teaches_assemblies():
    assert "- assemblies (assembly, use, hinge, obstacle): " in guide.text()
    assert "## Assemblies" in guide.topic_text("assemblies")


def test_the_vocabulary_rides_along():
    text = guide.text()
    assert "# nurb vocabulary" in text
    assert api.report()[0] in text


def test_the_build123d_reference_rides_along():
    assert "# build123d reference" in guide.text()


def test_guide_documents_the_sandboxed_runtime_packages():
    text = guide.text()
    assert "no package installer" in text
    assert "trimesh" in text
    assert "external third-party packages" in text


def test_read_guide_returns_the_markdown_itself(conn):
    result = mcp_server.dispatch(conn, "read_guide", {}, BASE)
    assert result.is_error is False
    assert len(result.content) == 1
    assert result.content[0].text.startswith("# nurb ")


def test_read_guide_returns_a_topic(conn):
    result = mcp_server.dispatch(conn, "read_guide", {"topic": "magnets"}, BASE)
    assert result.is_error is False
    assert result.content[0].text.startswith(f"# nurb {__version__} guide: magnets")
    assert "method=\"embed\"" in result.content[0].text


def test_an_unknown_topic_is_refused_with_the_real_ones(conn):
    result = mcp_server.dispatch(conn, "read_guide", {"topic": "magnet"}, BASE)
    assert result.is_error is True
    assert "magnets" in result.content[0].text and "hinges" in result.content[0].text


THIN_PIN = """from nurb import *

@part
def peg():
    return Box(30, 30, 4) + Pos(0, 0, 12) * Cylinder(1.5, 20)
"""


def test_a_build_hands_the_agent_the_topic_for_its_findings(conn):
    import json

    pid = db.create_project(conn, "pegs")
    args = dict(project_id=pid, part_name="peg", source=THIN_PIN)
    result = mcp_server.dispatch(conn, "write_part_source", args, BASE)
    assert not result.is_error, result.content[0].text
    built = json.loads(result.content[0].text)
    assert "pin" in [f["rule"] for f in built["findings"]]
    assert 'read_guide(topic="bearings-and-pins") for pin' in built["guides"]
    read = json.loads(mcp_server.dispatch(conn, "read_findings", dict(project_id=pid, part_name="peg"), BASE).content[0].text)
    assert read["guides"] == built["guides"]


def test_a_refusal_comes_before_every_call_for_a_sketch():
    """An agent told to sketch before it reads anything did, and drew a baby's crib it then refused."""
    told = mcp_server.INSTRUCTIONS
    assert 0 <= told.index(mcp_server.NEVER) < told.index("call sketch_part")
    acp = (pathlib.Path(__file__).parents[2] / "desktop/src-tauri/src/acp.rs").read_text(encoding="utf-8")
    first = next(line for line in acp.splitlines() if "const FIRST_WORD" in line)
    assert 0 <= first.index("baby's bed") < first.index("call sketch_part")


def test_the_buttons_an_agent_sends_somebody_to_are_there():
    """Two people looked for a "camera menu". A button that is renamed or gone has to change in the topic too."""
    root = pathlib.Path(guide.__file__).parents[3]
    pages = " ".join(p.read_text(encoding="utf-8") for folder in ("packages/ui/src", "packages/workbench/src", "desktop/src") for p in (root / folder).rglob("*.ts*") if ".test." not in p.name)
    said = re.findall(r"\*\*([^*]+)\*\*", (guide.TOPICS / "in-the-app.md").read_text(encoding="utf-8"))
    names = {name for name in said if len(name) < 20}
    assert {"Assemble", "Home", "Add a printer"} <= names
    # The cube writes its sides in capitals by its style.
    assert [name for name in sorted(names) if not re.search(rf"[\">`]{re.escape(name.capitalize() if name.isupper() else name)}[\"<`.… ]", pages)] == []



def test_chatgpts_own_program_gets_the_guide_in_parts_that_come_whole():
    """It cuts an answer at 40,000 letters. Inside the app the guide has an entry of its own there, and everybody else gets it in one."""
    parts = guide.parts_of(guide.text())
    assert "".join(parts) == guide.text() and len(parts) > 1
    for n in range(1, len(parts) + 1):
        assert len(guide.part(n)) < 39000 and parts[n - 1].strip() in guide.part(n)
    assert "part=2" in guide.part(1)[:600] and "part=2" in guide.part(1)[-200:] and "part=" not in guide.part(len(parts))[:600]
