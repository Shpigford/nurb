"""The photo on "Is this the one?", and where it gets lost when there is none. photo.py <the new nurb>"""
from common import *
import pretend
HERE = pathlib.Path("trial").resolve(); target = HERE / "target.txt"; bad = []
def told(name, ok, *more): ok or bad.append(name); say("GOOD" if ok else "LOOK", "|", name, "|", *more); ok or shot("look-" + "".join(c if c.isalnum() else "-" for c in name)[:40])
pretend.login(); pretend.server(str(OUT / "server.log")); W and pretend.engine(os.environ["RUNTIME"], str(OUT / "engine.log")); ENV.update(pretend.ENV)
put(sys.argv[1]); start(); ready("nurb runs"); say(version())
py = pathlib.Path(ps(f"(Get-Process -Id {pid()}).Path")) if W else DATA / "env/bin/python"
(HERE / "diag.py").write_text('''
import sys, time
from nurb import pages, found_photo
for u in sys.argv[1:]:
    t = time.time()
    try: b = pages.fetched(u, found_photo.MOST_BYTES, 12); print(u, "fetched", len(b), f"{time.time()-t:.1f} s")
    except Exception as e: print(u, "FETCH", type(e).__name__, e); continue
    try: j, w, more = found_photo._drawn(b); print("   drawn", j and len(j), w, more)
    except Exception as e: print("   DRAWN", type(e).__name__, e)
''')
d = subprocess.run([str(py), "-P", str(HERE / "diag.py"), "https://en.wikipedia.org/wiki/AA_battery", "https://upload.wikimedia.org/wikipedia/commons/5/5c/AA_matchstick-1.jpg", "https://raw.githubusercontent.com/Shpigford/nurb/main/android/Play/1-make.jpg"], capture_output=True, text=True, errors="replace", timeout=120); [say("  engine:", l[:300]) for l in (d.stdout + d.stderr[-1500:]).splitlines()]
for key, name in (("found2", "AA cell"), ("found", "AA battery")):
    title = "Battery box" if key == "found" else "Cell box"; j = project(title); target.write_text(j); save(j, "hook", box(60.0)); built(j); opened(title, "hook")
    say("say:", page("(()=>{const b=[...document.querySelectorAll('form textarea')].filter(t=>t.offsetParent).at(-1);if(!b)return 'no box';Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(b,'It is for AA batteries. TRY:%s');b.dispatchEvent(new Event('input',{bubbles:true}));b.form.requestSubmit();return 'sent'})()" % key))
    card = wait("  the card asks", lambda: page("[...document.querySelectorAll('button')].some(b=>b.offsetParent&&/^Yes/.test(b.innerText.trim()))"), 90, 1); photo = wait("  its photo", lambda: page("[...document.querySelectorAll('img')].filter(i=>i.offsetParent&&i.naturalWidth>50&&/\\/found\\//.test(i.src)).map(i=>[i.naturalWidth,i.naturalHeight])[0]"), 25, 1); shot("card-" + key); told(f"Is this the one? with its photo, {key}", card and photo, photo, [l[:700] for l in (OUT / "server.log").read_text(errors="replace").splitlines() if l.startswith("ANSWER found")][-1:])
say("RESULT:", "all good" if not bad else bad); stop()
