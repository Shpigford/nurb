"""The record of a product in a shop: one opening of its page, what counts as its price, and what becomes of it later."""

import json
import os
import socket
import time

import pytest

from nurb import pages, product_reader, products

SHOP, OTHER = "https://shop.example/probe", "https://other.example/probe"


def page(*blocks, seen="Debug probe $12.00 In stock", title="Debug probe", more=""):
    return f"<!doctype html><html><head>{''.join(f'<script type="application/ld+json">{json.dumps(one)}</script>' for one in blocks)}{more}</head><body><h1>{title}</h1><p>{seen}</p></body></html>".encode()


def product(price="12.00", name="Debug probe", **more):
    offer = {"@type": "Offer", "price": price, "priceCurrency": "USD", "availability": "https://schema.org/InStock"}
    return {"@type": "Product", "name": name, "image": ["/one.jpg", "https://cdn.example/two.jpg"], "offers": {**offer, **more}}


def price(*blocks, url=SHOP, **kind):
    said = product_reader.read(page(*blocks, **kind), url)
    return said["price"] or said["why"]


@pytest.fixture
def shops(monkeypatch):
    """Pretend shops: {link: its page, or why it can't be opened}, and what was opened."""
    there, opened = {}, []

    def fetched(link, *_):
        opened.append(link)
        if isinstance(there[link], Exception):
            raise there[link]
        return there[link]

    monkeypatch.setattr(pages, "fetched", fetched)
    monkeypatch.setattr(pages, "apart", lambda _, data, __: json.dumps(product_reader.read(data.partition(b"\n")[2], data.partition(b"\n")[0].decode())).encode())
    monkeypatch.setattr(products, "_held_back", {})
    pages.allow(f"{SHOP} {OTHER}")
    there["opened"] = opened
    return there


def look(*links):
    heard = []
    many = products.look(links, lambda: heard.append(1))
    until = time.monotonic() + 20
    while len(heard) < many and time.monotonic() < until:
        time.sleep(0.005)
    assert len(heard) == many
    return many


def older(link, days):
    """As if it had been read and last looked at so long ago."""
    products.change(link, read=time.time() - days * 86400, tried=None)
    os.utime(products._file(link), (time.time() - days * 86400,) * 2)


def test_the_price_and_everything_else_come_from_the_one_product():
    said = product_reader.read(page(product(), more='<meta property="og:image" content="/logo.png">'), SHOP)
    assert said.pop("numbers") == []
    assert said == {"name": "Debug probe", "pictures": ["/one.jpg", "https://cdn.example/two.jpg"], "price": {"amount": 12.0, "currency": "USD", "for": 1, "stock": "in"}, "why": None}


def test_the_name_is_the_whole_one():
    assert product_reader.read(page(product(), title="Debug probe kit, pack of 3"), SHOP)["name"] == "Debug probe kit, pack of 3"
    assert price(product(), title="Debug probe kit, pack of 3")["for"] == 3
    marked = b"""<h1>Level shifter 74AHCT125N</h1><div itemscope itemtype="https://schema.org/Product"><span itemprop="name">Texas Instruments</span>
    <meta itemprop="price" content="9.50"><meta itemprop="priceCurrency" content="SEK">9,50 kr</div>"""
    assert product_reader.read(marked)["name"] == "Level shifter 74AHCT125N"
    assert product_reader.read(marked)["price"] == {"amount": 9.5, "currency": "SEK", "for": 1, "stock": None}


@pytest.mark.parametrize(("blocks", "kind", "why"), [
    ([product()], {"seen": "Debug probe $14.00"}, "nobody sees that price"),
    ([product()], {"seen": "Debug probe from $12.00. Others: $12.00"}, "only says from which price"),
    ([product()], {"title": "Debug probe, cut to size"}, "sold by its size"),
    ([product(priceCurrency=None)], {}, "in which money"),
    ([{**product(), "offers": {"@type": "AggregateOffer", "lowPrice": 12, "highPrice": 30, "priceCurrency": "USD"}}], {}, "cost differently"),
    ([{**product(), "offers": [product()["offers"], product("15.00")["offers"]]}], {"seen": "$12.00 or $15.00"}, "cost differently"),
    ([product(name="Tape"), product(name="Wire")], {"title": "Everything for your desk"}, "more than one product"),
    ([], {"seen": "Access denied"}, "names no price"),
])
def test_with_any_doubt_there_is_no_price(blocks, kind, why):
    assert why in price(*blocks, **kind)


def test_one_of_several_versions_is_taken_when_the_page_says_which():
    both = {**product(), "offers": [{**product()["offers"], "url": "/probe?variant=1"}, {**product("15.00")["offers"], "url": "/probe?variant=2"}]}
    assert price(both, seen="$12.00 or $15.00", url=SHOP + "?variant=2")["amount"] == 15
    packs = {**product(), "offers": [product("9.00", name="x")["offers"] | {"name": "10 pack"}, product("1.00")["offers"] | {"name": "1 pack"}]}
    assert price(packs, seen="1 pack $1.00, 10 pack $9.00") == {"amount": 1.0, "currency": "USD", "for": 1, "stock": "in"}


@pytest.mark.parametrize(("written", "seen", "amount"), [("1.234,50", "1.234,50 €", 1234.5), ("1,234.50", "$1,234.50", 1234.5), ("6,80", "6,80 €", 6.8), (5, "$5", 5)])
def test_numbers_as_shops_write_them(written, seen, amount):
    assert price(product(written), seen=seen)["amount"] == amount


def test_a_page_is_opened_once_a_day_and_what_others_keep_in_the_record_stays(shops):
    shops[SHOP] = page(product())
    assert look(SHOP, SHOP) == 1 and look(SHOP) == 0
    assert products.kept(SHOP)["pictures"] == ["https://shop.example/one.jpg", "https://cdn.example/two.jpg"]
    photo = {"link": "https://cdn.example/two.jpg", "width": 1000, "height": 750}
    products.change(SHOP, photo=photo)
    older(SHOP, 20)
    shops[SHOP] = page(product("10.00"), seen="$10.00")
    assert look(SHOP) == 1
    now = products.kept(SHOP)
    assert (now["price"]["amount"], now["photo"]) == (10.0, photo)
    assert shops["opened"] == [SHOP, SHOP]


def test_a_price_goes_when_its_page_has_none_and_stays_with_its_day_when_the_page_cant_be_opened(shops):
    shops[SHOP] = page(product())
    look(SHOP)
    older(SHOP, 20)
    read = products.kept(SHOP)["read"]
    shops[SHOP] = pages.Closed("it answered 403")
    look(SHOP)
    assert products.kept(SHOP)["price"]["amount"] == 12 and products.kept(SHOP)["read"] == read
    assert look(SHOP) == 0, "one that says no is not asked again today"
    older(SHOP, 20)
    shops[SHOP] = page(seen="No longer sold")
    look(SHOP)
    assert products.kept(SHOP)["price"] is None


def test_without_internet_nothing_is_known(shops):
    shops[SHOP] = pages.Later("shop.example")
    look(SHOP)
    assert products.kept(SHOP) is None and look(SHOP) == 0, "it is tried again in ten minutes"


def test_only_links_from_here_and_only_the_public_internet(shops, monkeypatch):
    assert look("https://stranger.example/probe") == 0 and shops["opened"] == []
    monkeypatch.undo()
    monkeypatch.setattr(products, "_held_back", {})
    monkeypatch.setattr(socket, "getaddrinfo", lambda *_, **__: [(0, 0, 0, "", ("192.168.1.4", 443))])
    for link in ("https://router.example/a", "http://plain.example/a"):
        pages.allow(link)
        look(link)
        assert not (products.kept(link) or {}).get("price")


def test_which_price_and_which_photo_count(shops):
    shops[SHOP], shops[OTHER] = page(product(availability="https://schema.org/SoldOut")), page(product("15.00"), seen="$15.00")
    look(SHOP, OTHER)
    assert products.best([SHOP, OTHER], "USD")["link"] == OTHER, "one that has it there"
    products.change(OTHER, price={"amount": 9.0, "currency": "GBP", "for": 1, "stock": "in"})
    assert products.best([SHOP, OTHER], "USD")["link"] == SHOP, "and their own money before that"
    assert products.pictured([SHOP, OTHER], "USD") is None
    products.change(OTHER, photo={"link": "https://cdn.example/two.jpg", "width": 9, "height": 9})
    assert products.pictured([SHOP, OTHER], "USD")["link"] == OTHER
    products.change(SHOP, photo={"link": "https://cdn.example/one.jpg", "width": 9, "height": 9})
    assert products.pictured([OTHER, SHOP], "USD")["link"] == SHOP, "the one of the price"


def test_no_price_is_shown_that_a_better_page_would_replace(shops, monkeypatch):
    shops[OTHER] = page(product())
    look(OTHER)
    monkeypatch.setattr(products, "_asked", {SHOP})
    assert products.best([SHOP, OTHER]) is None and products.best([OTHER, SHOP])["link"] == OTHER


def test_what_nobody_asks_for_goes_with_its_photo(shops):
    shops[SHOP] = shops[OTHER] = page(product())
    look(SHOP)
    products.photo_file(SHOP).write_bytes(b"photo")
    older(SHOP, 50)
    look(OTHER)
    assert products.kept(SHOP) is not None
    older(SHOP, 61)
    products._make_room()
    assert products.kept(SHOP) is None and not products.photo_file(SHOP).exists() and products.kept(OTHER)


def test_the_page_is_read_behind_walls():
    said = json.loads(pages.apart(products.READER, SHOP.encode() + b"\n" + page(product()), 20))
    assert said["price"]["amount"] == 12


def sells(name, *numbers):
    return {"name": name, "numbers": list(numbers)}


@pytest.mark.parametrize(("name", "page", "why"), [
    # The one wrong price of the trial: the named driver was sold out, and the next link was another maker's board.
    ("Motor driver, Adafruit 5648", sells("SparkFun MOSFET Power Switch and Buck Regulator (Low-Side)", "com23979", "12v", "10a"), "never names 5648"),
    ("MinewSemi MS50SFB1 module", sells("MinewSemi MS50SFB2 nRF52832 Nordic Ble 5 RF Module", "ms50sfb2", "nrf52832"), "never names MS50SFB1"),
    ("Raspberry Pi Debug Probe", sells("Raspberry Pi Debug Probe Kit for Pico and RP2040", "rp2040"), "a kit"),
    ("CR2032 coin cell", sells("CR2032 Coin Cell Battery Holder", "cr2032"), "a holder"), ("CR2032 coin cell", sells("Coin cell, 20 mm", "20mm"), "never names CR2032"), ("CR1220 holder", sells("Coin Cell Battery Holder - 20mm", "20mm"), "never names CR1220"),
    ("Seeed XIAO ESP32C3", sells("Grove Shield for Seeed XIAO ESP32C3", "esp32c3"), "something for the ESP32C3"), ("Seeed XIAO ESP32C3", sells("XIAO ESP32C3 and XIAO ESP32S3", "esp32c3", "esp32s3"), "also names esp32s3"),
    ("Seeed XIAO ESP32C3", sells("XIAO ESP32C3 case", "esp32c3"), "a case"),
    ("Raspberry Pi Pico 2 W", sells("Raspberry Pi Pico W"), "another Pico"),
    ("Raspberry Pi Pico 2 W with pins", sells("Raspberry Pi Pico 2 W"), "without its pins"),
    ("Raspberry Pi Pico W, without pins", sells("Raspberry Pi Pico W with Headers"), "pins on"),
])
def test_another_product_is_never_the_thing(name, page, why):
    assert why in products.another({"name": name}, page)


@pytest.mark.parametrize(("name", "page"), [
    ("CR2032 holder, low profile", sells("Coin Cell Battery Holder - 20mm (SMD)", "20mm")), ("Motor driver, Adafruit 5648", sells("Adafruit MOSFET Driver - For Motors, Solenoids, LEDs, etc - STEMMA JST PH 2mm", "5648")),
    ("Rotary encoder KY-040", sells("Drehregler / Rotary Encoder mit Breakoutboard", "ky040")),
    ("Level shifter 74AHCT125", sells("74AHCT125N DIP-14 Quad Level-Shifter (3V to 5V)", "74ahct125n", "dip14")),
    ("Seeed XIAO ESP32C3", sells("Cost Effective RISC-V MCU with Wi-Fi, BLE - XIAO ESP32C3", "esp32c3")),
    ("USB-C cable, 1 m", sells("USB 2.0 Type-C Cable - 1 Meter")), ("Toggle switch", sells("Kippschalter MTS-101-A1, 10 Stück", "mts101a1")),
    ("Hook-up wire, six colors", sells("Plusivo AWG22 Hook Up Wire Kit")), ("Resistor, 220 ohm", sells("Through-Hole Resistors - 220 ohm 5% 1/4W - Pack of 25", "220")),
    ("USB power supply, 5 V 2.5 A", sells("5V 2.5A Switching Power Supply with 20AWG MicroUSB Cable")), ("Light strip, 1 m, 60 LEDs", sells("LED-Streifen, 60 LEDs, 1M")),
    ("Raspberry Pi Pico 2 W with pins", sells("Raspberry Pi Pico 2W with Header")), ("Raspberry Pi Pico 2 W", sells("Raspberry Pi Pico 2 W with Headers")), ("Breadboard with 400 holes", sells("Half Sized Premium Breadboard - 400 Tie Points")),
])
def test_the_thing_itself_is(name, page):
    assert products.another({"name": name}, page) is None


def test_the_price_of_another_product_never_counts_however_few_pages_there_are(shops):
    """The motor driver's own page says "out of stock", and that stays its price."""
    driver = {"name": "Motor driver, Adafruit 5648", "note": "Switches the pump"}
    shops[SHOP] = page(product("3.95", name="MOSFET driver 5648", availability="https://schema.org/OutOfStock"), seen="MOSFET driver 5648 $3.95", title="MOSFET driver 5648")
    shops[OTHER] = page(product("16.50", name="MOSFET power switch"), seen="MOSFET power switch $16.50", title="MOSFET power switch")
    look(SHOP, OTHER)
    assert products.best([SHOP, OTHER], "USD")["price"]["amount"] == 16.5, "which is what went wrong"
    assert products.best([SHOP, OTHER], "USD", driver)["price"] == {"amount": 3.95, "currency": "USD", "for": 1, "stock": "out"}
    assert products.best([OTHER], "USD", driver) is None and products.best([OTHER], "USD", driver, own=[OTHER])
