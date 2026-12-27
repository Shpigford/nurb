"""Two pages at the same moment. Without the lock the whole process dies, so it runs in one of its own."""

import subprocess
import sys

CODE = """
import sys, threading
import pypdfium2
from nurb import pdfium
if sys.argv[1] == "locked":
    pdfium.one_at_a_time()
    pdfium.one_at_a_time()
def work():
    for _ in range(40):
        doc = pypdfium2.PdfDocument.new()
        for n in range(6):
            page = doc.new_page(400, 400)
            shape = pypdfium2.raw.FPDFPageObj_CreateNewRect(10, 10, 50 + n, 50)
            pypdfium2.raw.FPDFPageObj_SetFillColor(shape, n, 20, 30, 255)
            pypdfium2.raw.FPDFPage_InsertObject(page.raw, shape)
            page.gen_content()
            page.render(scale=1).to_numpy()
threads = [threading.Thread(target=work) for _ in range(4)]
[t.start() for t in threads]
[t.join() for t in threads]
print("alive")
"""


def test_two_threads_can_draw_at_once():
    done = subprocess.run([sys.executable, "-c", CODE, "locked"], capture_output=True, text=True, timeout=120)
    assert done.stdout.strip() == "alive", (done.returncode, done.stderr[-500:])


def test_the_serve_asks_for_it():
    import inspect

    from nurb import serve

    assert "pdfium.one_at_a_time()" in inspect.getsource(serve._routes)
