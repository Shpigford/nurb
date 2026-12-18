"""Every page on nurb.app shares one header and one footer, so a new page cannot drift from the rest."""

import pathlib
import re

SITE = pathlib.Path(__file__).parents[2] / "site"
PAGES = ["index", "can-do", "changelog", "ios", "windows", "linux", "privacy"]


def _block(page, pattern):
    html = (SITE / f"{page}.html").read_text(encoding="utf-8")
    found = re.findall(pattern, html, flags=re.S)
    assert len(found) == 1, f"{page}.html should have exactly one match for {pattern}"
    return found[0].replace(' aria-current="page"', "")


def test_every_page_has_the_same_header():
    header = _block("index", r'<header class="site-head">.*?</header>')
    for page in PAGES:
        assert _block(page, r'<header class="site-head">.*?</header>') == header, f"site/{page}.html: copy the header from site/index.html"


def test_every_page_has_the_same_footer():
    footer = _block("index", r'<footer class="site-foot">.*?</footer>')
    for page in PAGES:
        assert _block(page, r'<footer class="site-foot">.*?</footer>') == footer, f"site/{page}.html: copy the footer from site/index.html"


def test_every_page_is_checked():
    # Both open from a link someone was sent, and neither is a page of the site to read.
    pages = {p.stem for p in SITE.glob("*.html")} - {"pair", "look"}
    assert pages == set(PAGES), "a new page needs the shared header and footer, and a place in PAGES here"
