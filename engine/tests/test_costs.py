"""What a list costs: from the pages of shops, each of the very thing, in the money of where somebody lives, and never on anything that goes up."""

import json
import time

import pytest

from nurb import costs, db, known_parts, needed, products, region
from test_needed import basil, call, conn, thing  # noqa: F401

real_read = products._read  # conftest puts one in its place that is never online
DRIVER, OTHER, TAPE = "https://shop.example/5648", "https://other.example/switch", "https://shop.example/tape"


def page(link, amount, name="Debug probe", currency="USD", stock="in", many=1, **more):
    """The record of a page as if nurb had just read it."""
    return products.change(link, **{"name": name, "numbers": [], "price": {"amount": amount, "currency": currency, "for": many, "stock": stock}, "read": time.time(), **more})


def own(**prices):
    for name, amount in prices.items():
        page(known_parts.PAGES[name], amount, known_parts.known(name).record["name"])


def things(conn, project):  # noqa: F811
    return {one["name"]: one for group in needed.of(conn, db.draft_of(conn, project))["groups"] for one in group["things"]}


def live(where):
    def country():
        return where

    return country


@pytest.fixture
def listed(conn, basil):  # noqa: F811
    """The list of the trial with its one wrong price."""
    call(conn, "show_things_needed", project_id=basil, things=[thing("Motor driver, Adafruit 5648"), thing("Double-sided foam tape"), thing("Raspberry Pi Pico H", known="pico"), thing("A glass", "house")])
    return basil


def test_the_list_stands_first_and_says_that_prices_are_coming(conn, listed):  # noqa: F811
    shown = needed.of(conn, db.draft_of(conn, listed))
    assert shown["looking"] and not any("to buy" in line for line in shown["words"])
    assert {name: one.get("price", "nothing") for name, one in things(conn, listed).items()} == {"Motor driver, Adafruit 5648": None, "Double-sided foam tape": None, "Raspberry Pi Pico H": None, "A glass": "nothing"}


def test_an_agent_names_pages_and_the_price_of_another_product_never_counts(conn, listed):  # noqa: F811
    page(DRIVER, 3.95, "Adafruit MOSFET Driver", stock="out", numbers=["5648"])
    page(OTHER, 16.5, "MOSFET Power Switch")
    page(TAPE, 0.75, "Foam tape, 2 pieces", many=2)
    own(pico=5)
    _, said = call(conn, "look_up_prices", project_id=listed, things=[{"name": "Motor driver, Adafruit 5648", "pages": [DRIVER, OTHER]}, {"name": "double-sided foam tape", "pages": [TAPE]}])
    assert said["prices"]["Motor driver, Adafruit 5648"] == '$3.95, not in stock there, for "Adafruit MOSFET Driver"'
    assert said["prices"]["Double-sided foam tape"].startswith("$0.75 for 2") and "without_a_price" not in said
    shown = needed.of(conn, db.draft_of(conn, listed))
    assert not shown["looking"] and shown["words"][-1] == "About $9.70 to buy, without shipping. Prices from today."
    row = things(conn, listed)["Motor driver, Adafruit 5648"]["price"]
    assert (row["says"], row["sold_out"], row["link"], row["read"]) == ("$3.95", True, DRIVER, "today")


def test_with_only_another_product_it_has_no_price(conn, listed):  # noqa: F811
    page(OTHER, 16.5, "MOSFET Power Switch")
    own(pico=5)
    _, said = call(conn, "look_up_prices", project_id=listed, things=[{"name": "Motor driver, Adafruit 5648", "pages": [OTHER]}])
    assert "never names 5648" in said["without_a_price"]["Motor driver, Adafruit 5648"]
    assert said["under_it"][-1].endswith("Not counted: Motor driver, Adafruit 5648 and Double-sided foam tape.")


def test_the_same_list_again_keeps_the_pages_of_what_is_still_on_it(conn, listed):  # noqa: F811
    page(TAPE, 0.75, "Foam tape")
    call(conn, "look_up_prices", project_id=listed, things=[{"name": "Double-sided foam tape", "pages": [TAPE]}])
    _, said = call(conn, "show_things_needed", project_id=listed, things=[thing("Double-sided foam tape"), thing("Small bell")])
    assert said["look_up"] == ["Small bell"] and things(conn, listed)["Double-sided foam tape"]["price"]["says"] == "$0.75"


def test_a_price_that_stands_is_not_swapped_when_an_agent_names_another_shop(conn, listed):  # noqa: F811
    own(pico=5)
    page(OTHER, 4.2, "Raspberry Pi Pico H")
    assert things(conn, listed)["Raspberry Pi Pico H"]["price"]["says"] == "$5.00"
    _, said = call(conn, "look_up_prices", project_id=listed, things=[{"name": "Raspberry Pi Pico H", "pages": [OTHER]}])
    assert said["prices"]["Raspberry Pi Pico H"].startswith("$5.00")


def test_what_isnt_on_the_list_is_refused(conn, listed):  # noqa: F811
    assert "isn't among the things to get" in call(conn, "look_up_prices", project_id=listed, things=[{"name": "A glass", "pages": [TAPE]}])[0]
    assert "https" in call(conn, "look_up_prices", project_id=listed, things=[{"name": "Double-sided foam tape", "pages": ["http://shop.example/tape"]}])[0]


def test_a_list_without_a_list_is_refused(conn, basil):  # noqa: F811
    assert "no list" in call(conn, "look_up_prices", project_id=basil, things=[])[0]


@pytest.mark.parametrize("how", ["it says so", "its turn is over", "it says nothing"])
def test_an_agent_that_cant_search_leaves_no_list_that_looks_as_if_it_still_did(conn, basil, monkeypatch, how):  # noqa: F811
    if how == "it says nothing":
        monkeypatch.setattr(costs, "WAIT", 0.3)
    own(pico=5)
    _, said = call(conn, "show_things_needed", project_id=basil, things=[thing("Double-sided foam tape"), thing("Raspberry Pi Pico H", known="pico")])
    assert said["look_up"] == ["Double-sided foam tape"] and "US, in USD" in said["where_they_buy"]
    look = lambda: needed.of(conn, db.draft_of(conn, basil))  # noqa: E731
    assert look()["looking"] and things(conn, basil)["Raspberry Pi Pico H"]["price"]["says"] == "$5.00", "what nurb knows itself waits for nobody"
    if how == "it says so":
        call(conn, "look_up_prices", project_id=basil, things=[])
    elif how == "its turn is over":
        costs.turn_over("another project")
        assert look()["looking"]
        costs.turn_over(basil)
    until = time.monotonic() + 5
    while look()["looking"] and time.monotonic() < until:
        time.sleep(0.02)
    assert not look()["looking"] and look()["words"][-1] == "About $5.00 to buy, without shipping. Prices from today. Not counted: Double-sided foam tape."


def test_with_only_parts_nurb_knows_nobody_has_to_search(conn, basil):  # noqa: F811
    own(pico=5, air=4.5)
    _, said = call(conn, "show_things_needed", project_id=basil, things=[thing("Raspberry Pi Pico H", known="pico"), thing("2 sensors", known="air")])
    assert "look_up" not in said and "About $14 to buy" in said["under_it"][-1]


def test_their_own_money_comes_first_and_a_foreign_shop_only_when_no_other_has_it(conn, basil, monkeypatch):  # noqa: F811
    monkeypatch.setattr(region, "country", live("DE"))
    own(pico=5, air=4.5)
    here = "https://laden.example/pico"
    _, said = call(conn, "show_things_needed", project_id=basil, things=[thing("Raspberry Pi Pico H", known="pico"), thing("Sensor", known="air")])
    assert said["look_up"] == ["Raspberry Pi Pico H", "Sensor"] and "DE, in EUR" in said["where_they_buy"]
    assert things(conn, basil)["Sensor"]["price"] is None, "a price in dollars would be swapped a minute later"
    page(here, 5.9, "Raspberry Pi Pico H mit Stiftleisten", "EUR")
    _, said = call(conn, "look_up_prices", project_id=basil, things=[{"name": "Raspberry Pi Pico H", "pages": [here]}])
    assert said["under_it"][-1] == "About €5.90 and $4.50 to buy, without shipping. Prices from today."


@pytest.mark.parametrize(("where", "amount", "currency", "says"), [("US", 4.5, "USD", "$4.50"), ("DE", 9.5, "SEK", "9.50 SEK"), ("CA", 4, "CAD", "$4.00"), ("CA", 4, "USD", "US$4.00"), ("JP", 1122, "JPY", "1,122 JPY"), (None, 4, "EUR", "€4.00"), ("US", 0.015, "USD", "$0.015")])
def test_money_as_somebody_there_reads_it(monkeypatch, where, amount, currency, says):
    monkeypatch.setattr(region, "country", live(where))
    assert costs.money(amount, currency) == says


@pytest.mark.parametrize(("name", "many"), [
    ("470 ohm resistor", 1), ("1000 µF 10 V electrolytic capacitor", 1), ("5 V 5 A regulated power adapter", 1), ("9 volt battery", 1), ("60 LED strip, 1 m", 1), ("400 hole breadboard", 1), ("100 nF capacitor", 1),
    ("10 kohm resistor", 1), ("4 channel level shifter", 1), ("3 AA batteries", 3), ("2 small cables", 2), ("4 magnets, 10 mm", 4), ("10 resistors, 470 ohm", 10), ("2 LEDs", 2), ("3 lights", 3), ("0.1 µF ceramic capacitor", 1),
])
def test_a_value_is_no_count(name, many):
    """A real run read "470 ohm resistor" as 470 of them and "1000 µF" as a thousand capacitors, and the sum was $2,588."""
    page(TAPE, 2, "It")
    assert costs.shown({"name": name, "note": "", "where": "get", "pages": [TAPE]})["price"]["says"] == f"${2 * many}.00"


def test_better_pages_come_before_the_ones_named_earlier(conn, listed):  # noqa: F811
    page(DRIVER, 3.95, "Driver", stock="out", numbers=["5648"])
    name = "Motor driver, Adafruit 5648"
    call(conn, "look_up_prices", project_id=listed, things=[{"name": name, "pages": [DRIVER]}])
    products.change(OTHER, name=None, price=None, why="it answered 403", tried=time.time())
    _, said = call(conn, "look_up_prices", project_id=listed, things=[{"name": name, "pages": [OTHER]}])
    assert said["prices"][name].startswith("$3.95"), "a page that can't be opened takes no price away"


def test_a_pack_is_bought_as_often_as_it_takes():
    page(TAPE, 2, "Clip, 4 pack", many=4)
    one = {"name": "6 clips", "note": "", "where": "get", "pages": [TAPE]}
    assert costs.shown(one)["price"]["says"] == "$4.00" and costs.shown(one)["price"]["for"] == "for 8"


def test_weeks_later_the_old_price_stands_with_its_day_until_the_new_one_is_there():
    then = time.mktime((2026, 12, 9, 12, 0, 0, 0, 0, -1))
    page(TAPE, 2, "Foam tape", read=then)
    assert "Prices from December 9" in costs.told([{"name": "Foam tape", "note": "", "where": "get", "pages": [TAPE]}])


def test_every_part_nurb_knows_has_a_page_and_no_price():
    assert set(known_parts.KNOWN) - set(known_parts.PAGES) == {"motor", "clue", "charger", "uno", "nano"}, "no certain product, sold out, from the house, and only for who has one"
    assert not hasattr(known_parts, "PRICES")
    assert known_parts.called(known_parts.known("soil").record["name"]) == "soil" and known_parts.called("Raspberry Pi Pico, without pins (4864)") == "pico_bare"


def test_the_list_of_the_finished_design_has_the_same_prices():
    own(pico=5)
    page(TAPE, 0.75, "Foam tape, 2 pieces", many=2)
    first = [{"name": "Double-sided foam tape", "note": "", "where": "get", "pages": [TAPE]}]
    rows = [{"how": "bought", "name": known_parts.known("pico").record["name"], "count": 1}, {"how": "bought", "name": "Double-sided foam tape", "count": 3}, {"how": "bought", "name": "M3 × 10 mm screw, Phillips", "count": 4}, {"how": "sheet", "name": "Side", "count": 2}]
    found, looking = costs.of_rows(rows, first)
    assert [(row.get("price") or {}).get("amount") for row in found] == [5, 0.75, None, None] and not looking
    paper = costs.on_paper(found)
    assert paper["text"].startswith("About $6.50 to buy, without shipping. Prices from today. Not counted: M3 × 10 mm screw, Phillips.") and "Double-sided foam tape: $1.50" in paper["text"]
    assert json.dumps(rows).count("price") == 0, "what the design keeps has none"


def test_one_opening_of_a_page_serves_the_price_and_the_photo(conn, basil, monkeypatch):  # noqa: F811
    """And the thing has its place for both from the first moment: one without a drawing would jump up when its page is named."""
    from test_product_photos import jpeg

    from nurb import pages, product_photos, product_reader

    link, opened = "https://shop.example/probe", []
    html = ('<h1>Raspberry Pi Debug Probe</h1><p>$12.00</p><script type="application/ld+json">' + json.dumps({"@type": "Product", "name": "Raspberry Pi Debug Probe", "image": "https://cdn.example/probe.jpg", "offers": {"@type": "Offer", "price": "12.00", "priceCurrency": "USD"}}) + "</script>").encode()

    def fetched(address, *_):
        opened.append(address)
        return html if address == link else jpeg()

    monkeypatch.setattr(pages, "fetched", fetched)
    monkeypatch.setattr(products, "_read", real_read)
    monkeypatch.setattr(pages, "apart", lambda reader, data, _: json.dumps(product_reader.read(data.partition(b"\n")[2], link)).encode() if reader == products.READER else data)
    call(conn, "show_things_needed", project_id=basil, things=[thing("Raspberry Pi Debug Probe"), thing("Double-sided foam tape")])
    before = things(conn, basil)
    assert before["Raspberry Pi Debug Probe"]["photo"] is None and before["Raspberry Pi Debug Probe"]["price"] is None, "room for both"
    assert "photo" not in before["Double-sided foam tape"], "nurb draws that one"
    call(conn, "look_up_prices", project_id=basil, things=[{"name": "Raspberry Pi Debug Probe", "pages": [link]}])
    until = time.monotonic() + 10
    while not things(conn, basil)["Raspberry Pi Debug Probe"].get("photo") and time.monotonic() < until:
        time.sleep(0.02)
    after = things(conn, basil)["Raspberry Pi Debug Probe"]
    assert after["price"]["says"] == "$12.00" and after["photo"]["width"] == product_photos.WIDE
    for _ in range(3):
        needed.of(conn, db.draft_of(conn, basil))
    assert opened == [link, "https://cdn.example/probe.jpg"]


@pytest.mark.parametrize(("name", "note", "number"), [
    ("Jumper wires", "Socket to socket", 1950), ("3 jumper wires, pin to socket", "For the sensor", 1954), ("Jumper wires", "Pins at both ends", None), ("Solder, lead-free", "A small tube", 2473), ("Solder", "Lead-free", 2473),
    ("Solder, 0.8 mm", "With a rosin core", 1886), ("Hook-up wire, six colors", "22 AWG, solid", 1311), ("Soft tube", "6 mm inside", 4545), ("Soft tube", "4 mm inside", None), ("Breadboard", "For the jumper wires", None), ("Small flat screwdriver", "For the screws that hold the wires", 3284),
])
def test_the_line_below_a_supply_says_which_one_and_never_what_it_is(name, note, number):
    assert costs.own_page(thing(name, note=note)) == (number and f"https://www.adafruit.com/product/{number}")


@pytest.mark.parametrize(("name", "number"), [("Lithium battery, 2500 mAh, with a plug (328)", 328), ("Lithium battery 1,200 mAh", 258), ("Lithium battery", 1578)])
def test_a_lithium_battery_costs_what_its_own_size_does(name, number):
    assert costs.own_page({**thing(name), "known": "lithium"}) == f"https://www.adafruit.com/product/{number}"


def test_one_pack_covers_the_next_thing_of_it_and_not_another_of_the_same_name():
    wires = [{"name": "Jumper wires", "note": note, "where": "get"} for note in ("Socket to socket", "Pin to socket", "Pin to socket, for the lamp")]
    for number, amount in ((1950, 1.95), (1954, 2.5)):
        page(f"https://www.adafruit.com/product/{number}", amount, "Jumper wires")
    assert [costs.shown(one, None, wires)["price"]["with"] for one in wires] == [None, None, "Jumper wires"]
    assert costs.told(wires).startswith("About $4.45 to buy")
