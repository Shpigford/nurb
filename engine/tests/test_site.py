"""Every page on nurb.app shares one header and one footer, so a new page cannot drift from the rest."""

import pathlib
import re

SITE = pathlib.Path(__file__).parents[2] / "site"
PAGES = ["index", "3d-printing", "woodworking", "laser-cutting", "can-do", "changelog", "ios", "windows", "linux", "privacy"]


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
    pages = {p.stem for p in SITE.glob("*.html")} - {"pair"}
    assert pages == set(PAGES), "a new page needs the shared header and footer, and a place in PAGES here"


def test_every_page_is_on_the_sitemap():
    listed = set(re.findall(r"<loc>https://nurb\.app/(.*?)</loc>", (SITE / "sitemap.xml").read_text(encoding="utf-8")))
    assert listed == {"" if page == "index" else page for page in PAGES}


def test_every_local_file_and_anchor_a_page_names_is_there():
    ids = {page: set(re.findall(r'\bid="([^"]+)"', (SITE / f"{page}.html").read_text(encoding="utf-8"))) for page in PAGES}
    for page in PAGES:
        html = (SITE / f"{page}.html").read_text(encoding="utf-8")
        html = re.sub(r"<script>.*?</script>", "", html, flags=re.S)
        named = re.findall(r'\b(?:href|src|poster)="([^"]+)"', html)
        named += [part.split()[0] for found in re.findall(r'\bsrcset="(?!data:)([^"]+)"', html) for part in found.split(", ")]
        for link in named:
            if re.match(r"[a-z]+:", link):
                continue
            path, _, anchor = link.partition("#")
            target = path.strip("/") or ("index" if path else page)
            if target in ids:
                assert not anchor or anchor in ids[target], f"site/{page}.html: nothing is called {link}"
            elif path:
                assert (SITE / path.lstrip("/")).is_file(), f"site/{page}.html: {link} is missing"


def test_the_addresses_other_places_link_to_stay():
    """Google shows the first four, and released apps open the last one."""
    home = (SITE / "index.html").read_text(encoding="utf-8")
    for name in ("how", "details", "phone", "start"):
        assert f'id="{name}"' in home
    assert 'id="antivirus"' in (SITE / "windows.html").read_text(encoding="utf-8")


def test_the_site_offers_no_design_to_download():
    """People look at the designs here and make their own in nurb. The only thing to download is nurb."""
    design = {".pdf", ".dxf", ".3mf", ".stl", ".step", ".stp", ".glb", ".zip"}
    files = [p for p in SITE.rglob("*") if p.suffix.lower() in design or (p.suffix == ".svg" and "vendor" not in p.relative_to(SITE).parts)]
    assert not files, f"take these out of site/: {files}"
    for page in PAGES:
        html = (SITE / f"{page}.html").read_text(encoding="utf-8")
        assert not re.search(r"<a [^>]*\bdownload\b[ =>]", html.replace("/latest/download/", "")), f"site/{page}.html offers a file"
