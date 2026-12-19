import time

NOTE = "document.querySelector('#copies').closest('.gap-3').innerText"


def run(app):
    app.open("s_hook")
    app.record()
    app.watch("copies", "#copies")
    app.mark("part")
    time.sleep(2.5)
    app.pointer()
    app.mark("reach")
    app.click("Fill the plate")
    app.mark("fill")
    app.pointer(False)
    # The search looks for up to 90 seconds.
    app.wait(f"/no room found for more|most on one plate/i.test({NOTE})", 120)
    app.mark("full")
    time.sleep(3)
    app.pointer()
    app.mark("resize")
    app.drag("height", 40, 1.4)
    app.mark("resized")
    app.pointer(False)
    time.sleep(2)
    app.wait(f"/more than at/i.test({NOTE})", 120)
    app.mark("refilled")
    time.sleep(4)
