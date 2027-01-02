"""Whether a number stands where a design says it was read, and what nurb opens to find out."""

import ipaddress
import socket

import pytest

from nurb import pages, quotes
from nurb.electronics import component, ground, io, need


@pytest.mark.parametrize("quote, page, stands", [
    ("it draws 100mA", "Well, it draws 100 mA.", True), ("it draws 0.1 A", "it draws 100mA", True), ("VIN is 3.0 volts", "VIN is 3V", True),
    ("Operating 3.3 ~ 5.5 VDC", "operating\n3.3\u00a0~ 5.5 VDC output", True), ("load less than 300mA", "load less \r\nthan 300\u00a0mA).", True),
    ("a 10K pull-up", "a 10 k\u03a9 pull-up", True), ("a 1M\u03a9 resistor", "a 1 M\u2126 resistor", True),
    ("it draws 100mA", "it draws 100 \u00b5A", False), ("it draws 100mA", "it draws 100 A", False), ("runs on 3V", "runs on -3 V", False),
    ("up to 3V", "up to <3V", False), ("a 10K resistor", "a 20K resistor", False), ("a 1m\u03a9 resistor", "a 1M\u03a9 resistor", False),
    ("pin 3V3 is power", "pin 3 V is power", False), ("draws 1,000 mA", "draws 1 A", True), ("draws 1,5 A", "draws 1.5 A", True), ("draws 10 mA", "draws 10 mAh", False),
])
def test_the_same_words_and_numbers(quote, page, stands):
    assert quotes.stands(quote, page) is stands


@pytest.mark.parametrize("text, found", [
    ("3-5V DC", {"3 V", "5 V"}), ("3.3 ~ 5.5 VDC, 5mA", {"3.3 V", "5.5 V", "5 mA"}), ("150 to 370 mA", {"150 mA", "370 mA"}), ("150 and 370mA", {"150 mA", "370 mA"}),
    ("1.2V/1.8V/ 3.3V", {"1.2 V", "1.8 V", "3.3 V"}), ("4 pins, 5 V", {"5 V"}), ("pin 3V3 and 2 more", set()), ("from -3 V", {"-3 V"}), ("a 10K pull-up", {"10000 ohms"}), ("2 x 1.5V", {"1.5 V"}), ("Stall ≤（0.35）A", {"350 mA"}),
])
def test_numbers_and_the_range_they_are_in(text, found):
    assert {quotes.show(number) for number in quotes.numbers(text)} == found


def said(sources, unsure=(), looked=None):
    kind = component("Sensor", {"VCC": need(3.3, high=5.5, takes=5), "GND": ground(), "SDA": io(3.3, high=5.5)}, sources, unsure=unsure)
    return [(f["severity"], f["rule"]) for f in quotes.check({"devices": {"a": kind.record, "b": kind.record}}, looked)], quotes.check({"devices": {"a": kind.record}}, looked)


PAGE = "https://maker.example/sensor"
QUOTE = "Voltage 3.3 to 5.5 V, current 5 mA"


def test_every_number_is_quoted_or_in_doubt():
    assert said([("all of it", PAGE, QUOTE)])[0] == []
    # A link alone proves nothing, and the design's own words are not the page's.
    rows, [found] = said([("3.3 to 5.5 V, 5 mA", PAGE)])
    assert rows == [("warn", "no_quote")] and "3.3 V (VCC and 1 more), 5.5 V (VCC and 1 more), 5 mA (VCC)" in found["plain"]
    assert said([("3.3 to 5.5 V, 5 mA", "printed on it")])[0] == []
    assert "5 mA" in said([("volts", PAGE, "from 3.3 to 5.5 V")])[1][0]["plain"]
    assert said([("volts", PAGE, "from 3.3 to 5.5 V")], unsure=["What VCC draws"])[0] == said([("volts", PAGE, "from 3.3 to 5.5 V")], unsure=["nurb plans with 5 mA"])[0] == []


def test_what_the_page_answered():
    source = [("all of it", PAGE, QUOTE)]
    assert said(source, looked={(PAGE, QUOTE): "found"})[0] == []
    assert said(source, looked={(PAGE, QUOTE): "missing"})[0] == [("fail", "not_in_source")]
    assert said(source, looked={(PAGE, QUOTE): "closed"})[0] == [("warn", "source_closed")]
    assert said(source * 3, looked={(PAGE, QUOTE): "closed"})[0] == [("warn", "source_closed")], "said once for each page"


@pytest.mark.parametrize("quote, why", [("5 V", "too short"), ("x" * 500, "at most"), ("", "where its numbers"), (7, "where its numbers")])
def test_a_quote_that_proves_nothing_is_refused(quote, why):
    with pytest.raises(ValueError, match=why):
        component("Sensor", {"VCC": need(3.3)}, [("volts", PAGE, quote)])


# ---------------------------------------------------------------- opening pages


@pytest.fixture
def names(monkeypatch):
    """What each name leads to. Nothing in these tests reaches the internet."""
    book = {"nurb.app": ["104.16.0.1"], "maker.example": ["104.16.0.2"]}

    def lookup(host, port, **_):
        if host not in book:
            raise socket.gaierror(8, "unknown")
        return [(socket.AF_INET6 if ":" in a else socket.AF_INET, socket.SOCK_STREAM, 6, "", (a, port)) for a in book[host]]

    monkeypatch.setattr(socket, "getaddrinfo", lookup)
    monkeypatch.setattr(socket, "create_connection", lambda *_, **__: pytest.fail("a real connection"))
    return book


class Answer:
    def __init__(self, status, headers, body):
        self.status, self.headers, self.body, self.length = status, headers, body, 0

    def getheader(self, name, otherwise=None):
        return self.headers.get(name, otherwise)

    def read(self, most):
        piece, self.body = self.body[:most], self.body[most:]
        return piece


@pytest.fixture
def web(names, monkeypatch):
    """{(host, path): (status, headers, body)}, and who was asked at which address."""
    held, asked = {}, []

    def request(line, method, path, headers):
        asked.append((line.host, line.address, path))
        assert set(headers) == {"User-Agent", "Accept", "Accept-Encoding"}
        line.answer = Answer(*held[line.host, path])

    monkeypatch.setattr(pages._Line, "request", request)
    monkeypatch.setattr(pages._Line, "getresponse", lambda line: line.answer)
    held["asked"] = asked
    return held


@pytest.mark.parametrize("address", ["127.0.0.1", "10.0.0.7", "192.168.1.1", "169.254.169.254", "100.64.0.1", "0.0.0.0", "224.0.0.1", "::1", "fe80::1", "fd00::1", "::ffff:192.168.1.1", "2002:c0a8:0101::1", "64:ff9b::c0a8:101"])
def test_an_address_at_home_is_never_reached(web, names, address):
    names["trick.example"] = ["104.16.0.9", address]  # one public address beside it doesn't help
    with pytest.raises(pages.Closed, match="public"):
        pages._bytes("https://trick.example/")
    web["maker.example", "/"] = 302, {"Location": "https://trick.example/x"}, b""
    with pytest.raises(pages.Closed, match="public"):
        pages._bytes("https://maker.example/")
    assert [host for host, *_ in web["asked"]] == ["maker.example"]


@pytest.mark.parametrize("url", ["http://maker.example/", "https://maker.example:8443/", "https://me:secret@maker.example/", "file:///etc/passwd", "ftp://maker.example/"])
def test_only_ordinary_https_pages_are_opened(web, url):
    with pytest.raises(pages.Closed, match="https"):
        pages._bytes(url)
    web["maker.example", "/go"] = 301, {"Location": url}, b""
    with pytest.raises(pages.Closed, match="https"):
        pages._bytes("https://maker.example/go")


def test_a_page_that_never_ends_or_only_sends_on(web, monkeypatch):
    web["maker.example", "/"] = 302, {"Location": "/"}, b""
    with pytest.raises(pages.Closed, match="on and on"):
        pages._bytes("https://maker.example/")
    assert len(web["asked"]) == pages.MOVES + 1
    monkeypatch.setattr(pages, "MOST_BYTES", 1000)
    web["maker.example", "/big"] = 200, {}, b"x" * 200_000
    with pytest.raises(pages.Closed, match="too big"):
        pages._bytes("https://maker.example/big")
    web["maker.example", "/no"] = 403, {}, b"go away"
    with pytest.raises(pages.Closed, match="403"):
        pages._bytes("https://maker.example/no")


def test_no_internet_is_not_a_missing_page(web, names):
    with pytest.raises(pages.Closed, match="no such site"):
        pages.read("https://nobody.example/")
    names.clear()
    with pytest.raises(pages.Later):
        pages.read("https://maker.example/")


def test_what_a_page_and_a_pdf_say(web):
    from nurb import cutlist

    words = " ".join(["filler"] * 50)
    page = f"<!doctype html><html><head><style>.a{{}}</style><script>var a = 'takes 9 V'</script></head><body><table><tr><td>Current</td><td>5&nbsp;mA</td></tr></table>{words}<script type='application/ld+json'>{{\"d\": \"runs on 3 V\"}}</script></body></html>"
    web["maker.example", "/a?b=1"] = 200, {}, page.encode()
    text = pages.read("https://maker.example/a?b=1")["text"]
    assert quotes.stands("Current 5 mA filler", text) and quotes.stands("d runs on 3V", text) and "9 V" not in text
    web["maker.example", "/empty"] = 200, {}, b"<html><body><div id=root></div><script src=x></script></body></html>"
    with pytest.raises(pages.Closed, match="can't be read"):
        pages.read("https://maker.example/empty")
    assert cutlist  # the PDF library is the one nurb already has
    web["maker.example", "/broken.pdf"] = 200, {}, b"%PDF-1.7 nothing"
    with pytest.raises(pages.Closed, match="can't be read"):
        pages.read("https://maker.example/broken.pdf")


def test_every_address_checked_is_one_python_calls_public():
    assert ipaddress.ip_address("104.16.0.1").is_global
