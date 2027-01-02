"""What the pretend AI does in the trial of systems, out of the repository's own example. make_acts.py <checkout>. Writes acts.json."""
import json, pathlib, sys
R = pathlib.Path(sys.argv[1]); C = R / "engine/examples/cobble"; SYS = (C / "system.py").read_text(); part = lambda n: (C / f"parts/{n}.py").read_text()
one = """from build123d import *
from nurb.systems import fit_at
from system import HIGH, STEP, TILE, box, peg_hole, tab, tab_hole

def tile():
    body = box(0, 0, 0, TILE, TILE, HIGH) - [Pos((i + 0.5) * STEP, (j + 0.5) * STEP, HIGH) * peg_hole() for i in range(4) for j in range(4)]
    body -= [Pos(0, 20 + 40 * k, 0) * tab_hole() for k in range(2)]
    body += [Pos(TILE, 20 + 40 * k, 0) * tab() for k in range(2)]
    body = fit_at(body, "edge", "takes", (0, 20, 0), count=(1, 2))
    return fit_at(body, "edge", "gives", (TILE, 20, 0), count=(1, 2))

def pieces():
    return [tile(), Pos(TILE, 0, 0) * tile()]
"""
# The other two: the same edge as a slanted one and as a loose key, from the tests of a system of one's own.
T = (R / "engine/tests/test_own_system.py").read_text(); grab = lambda n: T.split(f"\n{n} = '''\n", 1)[1].split("'''", 1)[0]
two = grab("TILE") + "\ndef pieces():\n    return [tile(), Pos(SIDE, 0, 0) * tile()]\n"
Q = "How should the tiles hold together?"
ways = [("Puzzle edge", "Drops in from above and can't slide apart.", SYS, one), ("Small edge", "Small tiles that drop in from above.", grab("TILES"), two), ("Loose key", "Every tile is the same. A small key holds two.", grab("KEYS"), grab("KEYED"))]
names = [{"name": n, "says": s} for n, s, _, _ in ways]
write = lambda n: {"tool": "write_part_source", "args": {"project_id": "$P", "part_name": n, "source": part(n)}}
NEW = {}
acts = {
    "ways": {"calls": [{"tool": "create_project", "args": NEW}, {"tool": "offer_joints", "args": {"project_id": "$P", "question": Q, "ways": names}}, *({"tool": "offer_joints", "args": {"project_id": "$P", "ways": [{"name": n, "says": s, "source": a, "pieces": b}]}} for n, s, a, b in ways)], "say": "Pick the way you like best."},
    "first": {"calls": [{"tool": "name_system", "args": {"project_id": "$P", "name": "Trial tiles"}}, *(write(n) for n in ("fit_test", "tile", "pen_cup"))], "say": "Print the test first."},
    "ask": {"calls": [{"tool": "ask_fit", "args": {"project_id": "$P"}}], "say": "Which one fits?"},
    "change": {"calls": [{"tool": "mark_printed", "args": {"project_id": "$P", "parts": ["tile", "pen_cup"]}}, {"tool": "change_fit", "args": {"project_id": "$P", "settings": [{"name": "PEG", "value": 9.6}], "note": "The small holes are a bit wider."}}], "say": "All parts follow."},
    "found": {"calls": [{"tool": "ask_found", "args": {"project_id": "$P", "products": [{"name": "AA battery", "about": "The common round cell", "link": "https://en.wikipedia.org/wiki/AA_battery", "from": "other", "sizes": [{"name": "aa_length", "label": "Length", "measure": "From end to end.", "found": [{"value_mm": 50.5, "from": "other", "link": "https://en.wikipedia.org/wiki/AA_battery", "quote": "An AA cell measures 49.5–50.5 mm (1.95–1.99 in) in length"}]}, {"name": "aa_diameter", "label": "Diameter", "measure": "Across the round.", "found": [], "guess_mm": 14.2}]}]}}], "say": "Is this the one?"},
    "found2": {"calls": [{"tool": "ask_found", "args": {"project_id": "$P", "products": [{"name": "AA cell", "about": "The common round cell", "link": "https://en.wikipedia.org/wiki/AA_battery", "from": "other", "photo": "https://raw.githubusercontent.com/Shpigford/nurb/main/android/Play/1-make.jpg", "sizes": [{"name": "aa_length", "label": "Length", "measure": "From end to end.", "found": [{"value_mm": 50.5, "from": "other", "link": "https://en.wikipedia.org/wiki/AA_battery", "quote": "An AA cell measures 49.5–50.5 mm (1.95–1.99 in) in length"}]}, {"name": "aa_diameter", "label": "Diameter", "measure": "Across the round.", "found": [], "guess_mm": 14.2}]}]}}], "say": "Is this the one?"},
    "tray": {"calls": [write("tray")], "say": "There is your tray."},
}
json.dump(acts, open(pathlib.Path(__file__).with_name("acts.json"), "w"))
for n, _, a, b in ways:
    if len(sys.argv) > 2:
        import tempfile
        from nurb import pick_joint
        with tempfile.TemporaryDirectory() as d:
            d = pathlib.Path(d); (d / "parts").mkdir(); (d / "system.py").write_text(a); (d / "pieces.py").write_text(b); r = pick_joint.drawn(str(d)); print(n, r.get("wrong") or f"goes together, {len(r['pieces'])} pieces")
