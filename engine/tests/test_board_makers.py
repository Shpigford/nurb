"""Who makes a board, and a price that is gone before it can be wrong."""

import datetime

from nurb import board_makers

READ = datetime.date.fromisoformat(board_makers.table()["read"])


def test_the_plants_board_side_by_side():
    rows = board_makers.told((60, 46), today=READ)
    assert [(row["name"], row["us"]["time"], row["us"]["price"]) for row in rows] == [
        ("PCBWay", "About 1 week", "Price on its page"), ("JLCPCB", "About 2 weeks", "Price on its page"), ("OSH Park", "2 to 3 weeks", "About $21 for 3")]
    assert rows[2]["count"] == "3 boards, or 6, or 9" and rows[0]["count"] == "5 boards or more"


def test_a_price_goes_by_the_size_and_by_how_many():
    park = board_makers.table()["makers"][2]
    assert board_makers.about(park, (60, 46), 5, READ) == ("About $43 for 6", 42.78, 6)
    assert board_makers.about(park, (75, 46), 1, READ)[0] == "About $27 for 3"


def test_an_old_price_is_gone_and_the_rest_stays():
    for day, there in ((READ + datetime.timedelta(days=183), True), (READ + datetime.timedelta(days=184), False), (READ - datetime.timedelta(days=1), False)):
        row = board_makers.told((60, 46), today=day)[2]
        assert (row["us"]["price"] != "Price on its page") is there
        assert row["us"]["time"] == "2 to 3 weeks"


def test_nobody_is_paid_for_a_link():
    for maker in board_makers.table()["makers"]:
        assert maker["url"].startswith("https://") and not any(sign in maker["url"] for sign in "?#&")
        assert maker["sources"]
