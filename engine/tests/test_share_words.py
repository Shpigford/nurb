"""A design with words that only a newer nurb knows says so, and an older one asks for an update in place of failing."""

import json

import pytest

from nurb import db, engine_run, share

CLIP = "from nurb import *\n\n\n@part\ndef clip():\n    arm, _ = snap_arm(30{})\n    return Box(10, 20, 6, align=(Align.MAX, Align.CENTER, Align.MIN)) + arm\n"


@pytest.mark.parametrize(
    "source, new",
    [
        (CLIP.format(', opens="pull"'), True),
        (CLIP.format(", often=True, release=True"), False),
        ("from nurb.electronics import *\ncover = snap_cover(40, 50, often=True)\n", True),
        ("from nurb.electronics import *\ncover = snap_cover(40, 50)\n", False),
        ("from nurb.jobs import *\n", True),
        ("def snap_arm(opens):\n    return opens\n\n\nsnap_arm(opens=3)\n", False),
        ('"""It opens= like snap_arm."""\nsnap_arm(30)\n', False),
    ],
)
def test_only_a_word_an_older_nurb_fails_on_counts(source, new):
    assert share._has_new_words(source) is new


def test_an_older_nurb_asks_for_an_update(tmp_path, monkeypatch):
    conn = db.connect(tmp_path / "nurb.db")
    project = db.create_project(conn, "Clips")
    part = db.create_part(conn, project, "clip", CLIP.format(', opens="pull"'))
    run, told = engine_run.run_build(conn, part)
    assert told["error"] is None, told["error"]
    sent = json.loads(json.dumps(share.bundle(conn, db.parts_of(conn, project)[0], conn.execute("SELECT * FROM build_runs WHERE id = ?", (run,)).fetchone(), {})))
    assert sent["format"] == 8 == share.NEWEST and share.WORDS_62 in share.WITH_MESHES
    assert share.checked(sent)[0] == "clip"
    # What 1.61 knows are formats 1 to 6.
    monkeypatch.setattr(share, "WORDS_62", 99)
    with pytest.raises(share.ShareError, match="Update nurb"):
        share.checked(sent)
    conn.close()
