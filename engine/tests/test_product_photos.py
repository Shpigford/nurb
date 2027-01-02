"""The photo of a certain product on the first list: only of this very product, in a place that was kept for it, and never off this computer."""

import io
import json
import pathlib
import re
import sys
import threading

import once
import pytest
from PIL import Image, ImageDraw
from test_needed import call, conn, shown, thing  # noqa: F401
from test_packing import SAID, hook
from test_sync import both_ways, computers, folder, pair  # noqa: F401

from nurb import circuit, db, document, instructions, needed, packing, pages, phone_steps, product_photos, products, share, wiring_steps
from nurb import folder as folders

LINK = "https://shop.example/debug-probe"
SRC = pathlib.Path(needed.__file__).parent


def jpeg(size=(900, 700), ground="white", body=(300, 250, 600, 450), color="#d000d0"):
    image = Image.new("RGB", size, ground)
    if body:
        ImageDraw.Draw(image).rectangle(body, fill=color)
    image.save(out := io.BytesIO(), "JPEG", quality=95)
    return out.getvalue()


def kept(link=LINK, name="Raspberry Pi Debug Probe", photo=True, pictures=("https://shop.example/a.jpg",)):
    products.change(link, name=name, pictures=list(pictures), read=1.0)
    if photo:
        products.keep_photo(link, product_photos.tiled(jpeg()))
        products.change(link, photo={"link": pictures[0], "width": product_photos.WIDE, "height": product_photos.HIGH})


@pytest.mark.parametrize("name, called", [
    ("Raspberry Pi Debug Probe", "Raspberry Pi Debug Probe"), ("Seeed XIAO ESP32C3", "Seeed Studio XIAO ESP32C3 - Tiny MCU Board with Wi-Fi and BLE"), ("SCD41 CO2 sensor", "SCD-41 - True CO2 Temperature and Humidity Sensor"),
    ("MS50SFB1 Bluetooth module", "MinewSemi MS50SFB1 nRF52832 Bluetooth 5.0 Module"), ("Raspberry Pi Pico 2 W", "Raspberry Pi Pico 2 W"), ("Debug Probe Kit", "Raspberry Pi Debug Probe Kit for Pico and RP2040"),
])
def test_a_page_about_this_very_thing_is_known(name, called):
    assert product_photos.same(name, called)


@pytest.mark.parametrize("name, called, sure", [
    ("Seeed XIAO ESP32C3", "Cost Effective RISC-V MCU with Wi-Fi, BLE - XIAO ESP32C3", True), ("Seeed Studio XIAO ESP32C3", "XIAO ESP32-C3", True), ("MinewSemi MS50SFB1 module", "nRF52832-MS50SFB1", True),
    ("Seeed XIAO ESP32C3", "ESP32C3 development board", False), ("Seeed XIAO ESP32C3", "XIAO ESP32S3", False), ("Seeed XIAO ESP32C3", "XIAO ESP32C3 and XIAO ESP32S3", False),
    ("Seeed XIAO ESP32C3", "Grove shield for XIAO ESP32C3", False), ("Seeed XIAO ESP32C3", "XIAO ESP32C3 starter kit", False), ("Seeed XIAO ESP32C3", "XIAO ESP32C3, 3 pcs", False),
    ("Raspberry Pi Debug Probe", "Debug Probe", False),
])
def test_a_shop_may_leave_out_the_maker_and_nothing_else(name, called, sure):
    assert product_photos.same(name, called) == sure


@pytest.mark.parametrize("name, called", [
    ("Raspberry Pi Debug Probe", "Raspberry Pi Debug Probe Kit for Pico and RP2040"), ("Raspberry Pi Pico", "Raspberry Pi Pico 2"), ("Raspberry Pi Pico", "Raspberry Pi Pico W"), ("Raspberry Pi Pico", "Raspberry Pi Pico H"),
    ("Seeed XIAO ESP32C3", "Seeed Studio XIAO ESP32C3 (3 pcs)"), ("Seeed XIAO ESP32C3", "Seeed Studio XIAO ESP32S3"), ("Seeed XIAO ESP32C3", "Seeed Studio XIAO ESP32C3 Pre-Soldered"), ("SCD41 CO2 sensor", "SCD40 CO2 sensor"),
    ("Program loader", "The Example Shop"), ("MP3 module", None), ("Radio module", "Case for the Radio module, pack of 2"),
])
def test_a_kit_a_pack_or_another_version_is_not_this_thing(name, called):
    assert not product_photos.same(name, called)


def test_every_photo_lies_on_the_same_tile_and_a_logo_on_none():
    for one in (jpeg(), jpeg((400, 1000)), jpeg(ground="#808080"), jpeg((1000, 420), "#404040")):
        image = Image.open(io.BytesIO(product_photos.tiled(one)))
        assert image.size == (product_photos.WIDE * product_photos.SHARP, product_photos.HIGH * product_photos.SHARP)
    white, gray = (Image.open(io.BytesIO(product_photos.tiled(jpeg(ground=ground)))).getpixel((3, 3)) for ground in ("white", "#808080"))
    assert min(white) > 250 and max(gray) < 140
    for bad in (jpeg((900, 200)), jpeg((150, 150), body=(20, 20, 100, 100)), jpeg(body=None)):
        assert product_photos.tiled(bad) is None


def test_it_is_fetched_once_and_a_shops_own_picture_is_passed_over(conn, monkeypatch):  # noqa: F811
    asked = []
    monkeypatch.setattr(product_photos.pages, "fetched", lambda link, *_: asked.append(link) or b"x")
    monkeypatch.setattr(product_photos.pages, "apart", lambda *_: jpeg())
    done = lambda: [one.join(20) for one in threading.enumerate() if one.name == "photos"]  # noqa: E731
    pages.allow(LINK)
    kept(photo=False, pictures=("https://shop.example/logo.png", "https://shop.example/all.jpg", "https://shop.example//a.jpg"))
    kept("https://shop.example/other", "Another thing", photo=False, pictures=("https://shop.example/all.jpg",))
    told = []
    assert product_photos.look([LINK, "https://stranger.example/x"], lambda: told.append(1)) == 1
    done()
    assert asked == ["https://shop.example//a.jpg"] and told == [1] and products.photo_file(LINK).is_file()
    assert product_photos.look([LINK]) == 0
    products.change(LINK, photo=None)
    monkeypatch.setattr(product_photos.pages, "apart", lambda *_: b"")
    assert product_photos.look([LINK]) == 1
    done()
    assert product_photos.look([LINK]) == 0, "a page without one is left alone for a day"


def test_the_list_stands_at_once_and_the_photo_comes_into_its_place(conn, monkeypatch):  # noqa: F811
    _, made = call(conn, "create_project", name="Tag")
    face = {"size": [27, 27], "color": "blue", "pieces": [{"piece": "pins", "names": ["GND", "VCC"], "from": [10, 2], "to": [17, 2]}, {"piece": "screen", "at": [1, 8], "size": [25, 16]}]}
    call(conn, "show_things_needed", project_id=made["id"], things=[thing("Raspberry Pi Debug Probe"), thing("Resistor, 220 ohm"), thing("Tiny radio", face=face), thing("Odd thing")])
    links = [LINK, LINK, "https://shop.example/radio", "https://shop.example/odd"]
    row = conn.execute("SELECT id, payload FROM messages WHERE json_extract(payload, '$.things') IS NOT NULL").fetchone()
    payload = json.loads(row["payload"])
    for one, link in zip(payload["things"], links):
        one["pages"] = [link]
    conn.execute("UPDATE messages SET payload = ? WHERE id = ?", (json.dumps(payload), row["id"]))
    reading = set(links)
    monkeypatch.setattr(products, "looking", reading.__contains__)
    things = lambda: shown(conn, made["id"])["groups"][0]["things"]  # noqa: E731
    probe, resistor, radio, odd = things()
    assert probe["photo"] is None and "url" not in probe and "photo" not in resistor and radio["photo"] is None and "url" in radio, "a place, and a drawing where there is a good one"
    products.change(links[2], name="Tiny radio, pack of 5", pictures=["https://shop.example/b.jpg"], read=1.0)
    assert "photo" not in things()[2], "no place is kept once its page is about something else"
    reading.clear()
    kept()
    kept("https://shop.example/radio", "Tiny radio, pack of 5")
    probe, resistor, radio, odd = things()
    assert re.fullmatch(r"/api/products/[0-9a-f]{32}\.jpg\?v=\w+", probe["photo"]["url"]) and (probe["photo"]["width"], probe["photo"]["height"]) == (124, 88)
    assert "photo" not in resistor and "photo" not in radio and "photo" not in odd
    assert products.photo_named(probe["photo"]["url"].split("/")[-1].split(".")[0]) == products.photo_file(LINK).read_bytes()


OPENED = []
sys.addaudithook(lambda event, args: OPENED.append(str(args[0])) if event == "open" and args and isinstance(args[0], (str, pathlib.Path)) and re.search(r"[/\\]products[/\\]", str(args[0])) else None)


def test_a_photo_never_leaves_this_computer(pair, tmp_path):  # noqa: F811
    """It is somebody else's. Whatever is printed, shared, exported, published, synced or sent to a phone is made here with a photo lying ready, and
    none of it may even open its folder. A new way out of nurb belongs in here."""
    studio, laptop, synced = pair
    conn = studio.conn  # noqa: F811
    studio.__enter__()
    kept()
    photo = products.photo_file(LINK).read_bytes()
    part, run = hook(conn)
    things = [{"name": "Raspberry Pi Debug Probe", "note": "Loads it", "where": "get", "pages": [LINK]}]
    db.add_message(conn, part["project_id"], "assistant", "", {"tool": needed.TOOL, "things": things, "for_part": part["id"]})
    assert needed._photo(things[0])["photo"], "it lies ready"
    OPENED.clear()

    out = {}
    # The pictures that every other place takes of a thing.
    assert needed.picture(things[0]) is None and needed.shown(things[0]) is None and not needed.Named(things[0]["name"]).what
    # Assemble and its PDF, the shopping list and the phones, of a design that has this thing on its list.
    found = once.build(pathlib.Path(__file__).parents[1] / "examples/electronics/plant", "thirsty_plant")
    record = json.loads(json.dumps(found["stats"]["_circuit"]))
    wired = wiring_steps.of(circuit.clean(record))
    steps = instructions.assembly_plan(found["glb_bytes"], "Plant", str.capitalize, hardware=found["stats"].get("hardware") or [], wired=wired)
    steps[0]["things"].append((needed.Named(things[0]["name"]), 1, things[0]["name"]))
    out["pdf"] = document.pdf(list(instructions.drawn(steps[:1], "Plant")))
    told, draws = phone_steps.told(steps, "Plant", found["glb_bytes"], ("green", "Plant", 1))
    out["phone"] = json.dumps(told).encode()
    for name in [name for name in draws if name.startswith("0-")]:
        draws[name](False)
    # A link, a published project, a folder on disk, and the other computer.
    out["link"] = json.dumps(share.bundle(conn, db.parts_of(conn, part["project_id"])[0], run, {})).encode()
    packed = packing.pack(packing.gather(conn, part, run), SAID, app="1.62.0")
    out |= {f"published {path}": data for path, data in packed.files.items()} | {"published": json.dumps(packed.raw, default=str).encode()}
    folders.checkout(conn, part["project_id"], tmp_path / "out")
    both_ways(studio, laptop)
    out |= {str(file): file.read_bytes() for place in (tmp_path / "out", synced) for file in place.rglob("*") if file.is_file()}

    assert OPENED == [], "somebody's photo was opened for something that leaves this computer"
    assert not [name for name, data in out.items() if photo[:200] in data or b"/api/products/" in data or products.photo_file(LINK).stem.encode() in data]
    laptop.__enter__()
    assert products.kept(LINK) is None


def test_only_the_list_on_the_screen_knows_the_photos():
    """The other half of the promise, for the ways out that the test above doesn't walk."""
    asks = {file.stem for file in SRC.glob("*.py") if re.search(r"product_photos|photo_named|photo_file|keep_photo|/ \"products\"", file.read_text(encoding="utf-8"))}
    assert asks == {"products", "product_photos", "needed", "serve"}
    assert len(re.findall(r"product_photos\.|_photo\(", (SRC / "needed.py").read_text(encoding="utf-8"))) == 8, "look, of, address, coming, hoped twice, the function and its one call"
