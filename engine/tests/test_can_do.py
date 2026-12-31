"""The list of what nurb can do, on nurb.app/can-do and in the app, keeps up with the guides."""

import json
import pathlib

from nurb import __version__, guide

REPO = pathlib.Path(__file__).parents[2]
LIST = json.loads((REPO / "site" / "can-do.json").read_text(encoding="utf-8"))


# Guides of features that are on main and in no release yet. The list is on nurb.app as soon as it is on main, and nobody could
# use them there. {guide: the newest release, which doesn't have it}. The next version turns the test below red until each has
# its item in site/can-do.json and this is empty again.
NOT_ANNOUNCED = {}


def test_what_is_not_announced_is_announced_with_the_release():
    late = [topic for topic, without in NOT_ANNOUNCED.items() if without != __version__]
    assert not late, f"nurb {__version__} has these now: add an item to site/can-do.json for {', '.join(late)}, and take them out of NOT_ANNOUNCED"
    assert not NOT_ANNOUNCED.keys() & {item.get("topic") for item in LIST["items"]}


def test_every_guide_has_a_place_on_the_list():
    """A feature that gets a guide is a feature people should be able to find."""
    listed = {item.get("topic") for item in LIST["items"]}
    missing = sorted(set(guide.topics()) - listed - NOT_ANNOUNCED.keys())
    assert not missing, f"add an item to site/can-do.json with \"topic\" set for: {', '.join(missing)}"


def test_every_topic_on_the_list_is_a_real_guide():
    # Also those of systems while they are closed: the list and the switch come out in one release.
    topics = set(guide.topics()) | {"systems", "own-system", "ways-to-hold", "from-parts", *guide.FOR_SYSTEMS}
    for item in LIST["items"]:
        assert item.get("topic") in topics | {None}, item["name"]


def test_items_are_whole():
    sections = {section["id"] for section in LIST["sections"]}
    names = [item["name"] for item in LIST["items"]]
    assert len(names) == len(set(names))
    for item in LIST["items"]:
        assert item["section"] in sections, item["name"]
        assert item["line"].endswith("."), item["name"]
        assert item["words"] and all(word == word.lower() for word in item["words"]), item["name"]


def test_featured_parts_are_on_the_list_with_their_pictures():
    names = {item["name"] for item in LIST["items"]}
    for featured in LIST["featured"]:
        assert featured["item"] in names
        for picture in (featured["picture"], featured["picture"].replace(".png", "-dark.png")):
            assert (REPO / "site" / picture).is_file(), picture
