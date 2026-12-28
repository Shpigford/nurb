"""The text of a page or a PDF from the internet, in a process of its own.

Anybody can have written it, so this process reads nothing else, reaches no network on a Mac or on Linux,
and is ended when it takes too long. It loads nothing of nurb's but the walls, because the kernel takes
seconds. `pages.py` starts it, hands it the bytes and reads the text back.
"""

import html
import importlib.util
import pathlib
import re
import sys

MOST_PAGES = 400
MOST_TEXT = 4_000_000


def text(data):
    if data[:1024].lstrip().startswith(b"%PDF-"):
        import pypdfium2

        out, size = [], 0
        with pypdfium2.PdfDocument(data) as pdf:
            for n in range(min(len(pdf), MOST_PAGES)):
                said = pdf[n].get_textpage().get_text_range()
                out.append(said)
                if (size := size + len(said)) > MOST_TEXT:
                    break
        return "\n".join(out)
    said = data.decode("utf-8", "replace")
    if re.search(r"<(!doctype html|html|body|head)\b", said[:5000], re.I):
        said = re.sub(r"(?is)<(style|noscript|template)\b.*?</\1\s*>", " ", said)
        # What a shop writes for search engines holds the numbers too. Its programs don't.
        said = re.sub(r"(?is)<script\b(?![^>]*json)[^>]*>.*?</script\s*>", " ", said)
        said = html.unescape(html.unescape(re.sub(r"(?s)<[^>]*>", " ", said)))
    return said


if __name__ == "__main__":
    spec = importlib.util.spec_from_file_location("sandbox", pathlib.Path(__file__).with_name("sandbox.py"))
    walls = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(walls)
    import pypdfium2  # noqa: F401  before the walls, because it looks for its library

    walls.confine(read=[], write=[])
    sys.stdout.buffer.write(text(sys.stdin.buffer.read())[:MOST_TEXT].encode("utf-8", "replace"))
