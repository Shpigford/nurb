"""The list of what nurb can do, on nurb.app/can-do and in the app, keeps up with the guides."""

import json
import pathlib

from nurb import guide

REPO = pathlib.Path(__file__).parents[2]
LIST = json.loads((REPO / "site" / "can-do.json").read_text(encoding="utf-8"))
NEXT = json.loads((REPO / "desktop" / "src" / "canDoElectronics.json").read_text(encoding="utf-8"))  # see canDoList.ts
LIST["sections"].append(NEXT["section"])
LIST["items"] += NEXT["items"]


def test_every_guide_has_a_place_on_the_list():
    """A feature that gets a guide is a feature people should be able to find."""
    listed = {item.get("topic") for item in LIST["items"]}
    missing = sorted(set(guide.topics()) - listed)
    assert not missing, f"add an item to site/can-do.json with \"topic\" set for: {', '.join(missing)}"


def test_every_topic_on_the_list_is_a_real_guide():
    topics = set(guide.topics())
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
