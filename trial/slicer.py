"""#1529: a print time from the real OrcaSlicer Flatpak for a design that sets its walls, first with the published 1.55.0, then with the new nurb. slicer.py <the new nurb>"""
from common import *
login(); BASE = "from nurb import *\n\n@part\ndef base(size=30.0):\n    print_settings(walls=5, infill=40)\n    return Box(size, size, 12, align=(Align.CENTER, Align.CENTER, Align.MIN))\n"
def price(what):
    i = project("Base " + what); api(f"/api/projects/{i}/printer", {"profile": "bambu_a1_mini"}); save(i, "base", BASE); built(i); r = api(f"/api/parts/{part(i)['id']}/print/slice", {}, sec=600); say(what, "says:", json.dumps(r)[:600]); return r
urllib.request.urlretrieve(OLD + "nurb-linux-x86_64.AppImage", "old.AppImage"); put("old.AppImage"); start(); ready("1.55.0 runs", 1200, hooked=False); say([(s.get("name") or s.get("id"), s.get("exists")) for s in quietly(api, "/api/printers").get("slicers", [])] if quietly(api, "/api/printers") else "no list"); a = price("1.55.0"); close()
put(sys.argv[1]); start(); ready("the new nurb runs", 900); b = price("1.56.0"); say("PRINT TIME WITH ORCASLICER:", a.get("kind"), "->", b.get("kind"), "GOOD" if b.get("kind") == "slice" else "LOOK"); stop(); say("DONE")
