"""Every page on nurb.app shares one header and one footer, so a new page cannot drift from the rest."""

import json
import pathlib
import re

SITE = pathlib.Path(__file__).parents[2] / "site"
PAGES = ["index", "3d-printing", "woodworking", "laser-cutting", "electronics", "can-do", "changelog", "ios", "windows", "linux", "privacy", "made/desk-lamp", "404"]


# Profiles, projects and accounts are pages of another program, and these addresses are handed to it.
HOSTED = {path for path in json.loads((SITE / "_routes.json").read_text(encoding="utf-8"))["include"] if "*" not in path and not path.startswith("/api")} | {"/projects/systems"}


def _block(page, pattern):
    html = (SITE / f"{page}.html").read_text(encoding="utf-8")
    found = re.findall(pattern, html, flags=re.S)
    assert len(found) == 1, f"{page}.html should have exactly one match for {pattern}"
    return found[0].replace(' aria-current="page"', "").replace(' aria-current="true"', "")


def test_every_page_has_the_same_header():
    header = _block("index", r'<header class="site-head">.*?</header>')
    for page in PAGES:
        assert _block(page, r'<header class="site-head">.*?</header>') == header, f"site/{page}.html: copy the header from site/index.html"


def test_every_page_has_the_same_footer():
    footer = _block("index", r'<footer class="site-foot">.*?</footer>')
    for page in PAGES:
        assert _block(page, r'<footer class="site-foot">.*?</footer>') == footer, f"site/{page}.html: copy the footer from site/index.html"


def test_every_page_is_checked():
    pages = {p.relative_to(SITE).with_suffix("").as_posix() for p in [*SITE.glob("*.html"), *SITE.glob("made/*.html")]} - {"pair"}
    assert pages == set(PAGES), "a new page needs the shared header and footer, and a place in PAGES here"


def test_every_page_is_on_the_sitemap():
    listed = set(re.findall(r"<loc>https://nurb\.app/(.*?)</loc>", (SITE / "sitemap.xml").read_text(encoding="utf-8")))
    assert listed == {"" if page == "index" else page for page in PAGES if page != "404"} | {"projects", "projects/systems"}


def test_the_changelog_goes_from_new_to_improved_to_fixed():
    html = (SITE / "changelog.html").read_text(encoding="utf-8")
    for version, entry in re.findall(r'<article class="release" id="([^"]+)">(.*?)</article>', html, flags=re.S):
        tags = re.findall(r'<li><b class="tag[^"]*">(\w+)</b>', entry)
        assert len(tags) == entry.count("<li>") and tags == sorted(tags, key=["new", "improved", "fixed"].index), f"{version}: new first, then improved, then fixed"


def test_every_local_file_and_anchor_a_page_names_is_there():
    # "Get the plans" goes to /plans/hall-bench, and _redirects says which project that is.
    sent_on = {line.split()[0] for line in (SITE / "_redirects").read_text(encoding="utf-8").splitlines() if line.startswith("/plans/")}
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
            path = path.partition("?")[0]
            target = path.strip("/") or ("index" if path else page)
            if path in HOSTED or path in sent_on:
                continue
            if target in ids:
                assert not anchor or anchor in ids[target], f"site/{page}.html: nothing is called {link}"
            elif path:
                assert (SITE / path.lstrip("/")).is_file(), f"site/{page}.html: {link} is missing"


def test_a_wrong_address_gets_a_page_that_works_at_any_depth():
    """Without 404.html, Cloudflare answers every wrong address with the home page and a 200."""
    html = (SITE / "404.html").read_text(encoding="utf-8")
    assert not [link for link in re.findall(r'\b(?:href|src|srcset)="([^"]+)"', html) if not re.match(r"/|https:", link)]


def test_the_addresses_other_places_link_to_stay():
    """Google shows the first four, and released apps open the last one."""
    home = (SITE / "index.html").read_text(encoding="utf-8")
    for name in ("how", "details", "phone", "start"):
        assert f'id="{name}"' in home
    # The page makes these nine from the list.
    sections = {one["id"] for one in json.loads((SITE / "can-do.json").read_text(encoding="utf-8"))["sections"]}
    assert sections == {"move", "hold", "words", "real", "print", "act", "make", "set", "share"}
    assert 'id="antivirus"' in (SITE / "windows.html").read_text(encoding="utf-8")


def test_every_starter_on_the_shelves_is_in_the_app():
    """The page sends people to New part for these, so a starter that is renamed or gone has to change here too."""
    from nurb import starters

    named = set()
    for page in ("can-do", "made/desk-lamp"):
        named |= set(re.findall(r'data-starter="([^"]+)"', (SITE / f"{page}.html").read_text(encoding="utf-8")))
    assert named and named <= {one["name"] for one in starters.listed(everything=True)}


def test_the_tool_buttons_count_what_needs_that_tool_alone():
    html = (SITE / "can-do.html").read_text(encoding="utf-8")
    things = re.findall(r'<li[^>]* data-tools="([^"]+)"', html)
    for tool, count in re.findall(r'data-tool="([^"]*)".*?(\d+) things</span>', html):
        assert int(count) == (things.count(tool) if tool else len(things)), tool or "Any tool"


def test_the_site_offers_no_design_to_download():
    """People look at the designs here and make their own in nurb. The only thing to download is nurb."""
    design = {".pdf", ".dxf", ".3mf", ".stl", ".step", ".stp", ".glb", ".zip"}
    files = [p for p in SITE.rglob("*") if p.suffix.lower() in design or (p.suffix == ".svg" and "vendor" not in p.relative_to(SITE).parts)]
    assert not files, f"take these out of site/: {files}"
    for page in PAGES:
        html = (SITE / f"{page}.html").read_text(encoding="utf-8")
        assert not re.search(r"<a [^>]*\bdownload\b[ =>]", html.replace("/latest/download/", "")), f"site/{page}.html offers a file"
