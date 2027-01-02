"""Which model the first message goes to, when the setting of Codex names one the account doesn't have. Again and again, each time as new. model.py <the new nurb>"""
from common import *
import pretend
pretend.login(); pretend.server(str(OUT / "server.log")); ENV.update(pretend.ENV); put(sys.argv[1]); start(); ready("nurb runs"); say(version()); got = []
BOX = "[...document.querySelectorAll('form textarea')].filter(t=>t.offsetParent&&!t.closest('[hidden]')).at(-1)"
shown = lambda: page("[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&/^ChatGPT/.test(b.innerText.trim())).map(b=>b.innerText.replace(/\\n/g,' ')).join()")
for n in range(10):
    pretend.login(); press("Library"); time.sleep(2); press("New system"); time.sleep([1, 3, 5][n % 3]); had = len((OUT / "server.log").read_text().splitlines()); before = quietly(shown)
    page("(()=>{const b=%s;if(!b)return 'no box';Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(b,%s);b.dispatchEvent(new Event('input',{bubbles:true}));b.form.requestSubmit();return 'sent'})()" % (BOX, json.dumps("Hello there.")))
    def asked():
        return [l.split()[-1] for l in (OUT / "server.log").read_text().splitlines()[had:] if l.startswith("POST") and l.split()[1].endswith("/responses") and l.split()[-1] in ("gpt-5.5", "gpt-6.3-astra")]
    it = wait("  asked", asked, 60, .5); got.append((it or ["none"])[0]); say("MODEL", n, "shown:", before, "asked:", (it or ["none"])[0], "then shown:", quietly(shown)); close()
    home = pathlib.Path.home() / ".codex"; [f.unlink() for f in home.glob("models_cache*")]; [f.unlink() for f in DATA.glob("agent-config*")]; start(); ready("again", 120)
say("RESULT:", {m: got.count(m) for m in set(got)}); stop()
