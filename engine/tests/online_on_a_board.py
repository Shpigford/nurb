"""Tries nurb's ready piece `online` against a pretend network, in ordinary Python and in CircuitPython's interpreter.

It isn't a test itself: test_ready_online.py starts it with `<interpreter> online_on_a_board.py <folder of the piece> <case>`.
The pretend network has what CircuitPython 11.0.1 has of `wifi`, `socketpool` and `ssl`, and no more.
"""
import json
import sys
import time

FOLDER, CASE = sys.argv[1:3]


class Module:
    def __init__(self, name, **has):
        for key in has:
            setattr(self, key, has[key])
        sys.modules[name] = self


clock = [0]
dog = [0, 0]                        # when it was fed last, and the longest it had to wait
fed = [0]


def later(seconds):
    clock[0] += int(seconds * 1000)


struct_time = getattr(time, "struct_time", tuple)  # a board has it, and this interpreter on a computer not
Module("time", monotonic_ns=lambda: clock[0] * 1000000, struct_time=struct_time, localtime=lambda: real.datetime)


class Dog:
    mode = "reset"

    def feed(self):
        dog[1] = max(dog[1], clock[0] - dog[0])
        dog[0] = clock[0]


class Clock:
    datetime = None


real = Clock()
Module("rtc", RTC=lambda: real)
dog_there = None if CASE == "no_dog" else Dog()
Module("microcontroller", watchdog=dog_there)
SECRET = "correct horse"
if CASE != "taken_off":
    Module("nurb_private", WIFI_NAME="Home", WIFI_PASSWORD=SECRET, THING_KEY="K" * 43, THING_ROOM="ab" * 16)
if not CASE.startswith("get"):
    Module("nurb_list", LIST="c" * 32, SAYS=("too warm", "wire loose"), MOVES=CASE != "calm")
elif CASE == "get_calm":
    Module("nurb_list", LIST=None, SAYS=(), MOVES=False)


class Net:
    """How the world is. Each case changes it."""
    wifi = None                     # what connect() raises
    answer = b"HTTP/1.1 200 OK\r\nDate: Mon, 28 Dec 2026 13:57:19 GMT\r\nContent-Type: application/json\r\nContent-Length: 27\r\n\r\n{\"every\": 3600, \"phones\": 1}"[:-1]
    connect = None                  # what the line raises
    slow = 0                        # seconds for each piece of an answer
    piece = 100
    open = False                    # it leaves the line open after its answer
    shake = 2                       # seconds until the other side has shown its certificate
    lookup = 0                      # seconds until a name is found
    asked = []
    opened = 0
    hosts = []
    broken = ()


class Radio:
    connected = False
    tries = 0

    def connect(self, ssid, password=b"", timeout=None):
        assert (ssid, password) == ("Home", SECRET) and timeout == 5
        self.tries += 1
        later(1)
        if Net.wifi:
            raise Net.wifi
        self.connected = True


radio = Radio()
Module("wifi", radio=radio)


class Plain:
    def close(self):
        pass

    def settimeout(self, seconds):
        assert 0 < seconds <= (10 if "calm" in CASE else 5)
        self.wait = seconds


class Line:
    def __init__(self, plain, host):
        self.plain, self.host, self.sent, self.rest = plain, host, b"", None

    def connect(self, address):
        assert address == (self.host, 443)
        Net.hosts.append(self.host)
        later(Net.shake)
        if "calm" in CASE:
            assert dog_there.mode is None, "it takes longer than a watchdog waits"
            dog[0] = clock[0]
        if self.host in Net.broken:
            raise OSError(116)
        if Net.connect:
            raise Net.connect
        Net.opened += 1

    def settimeout(self, seconds):
        self.plain.settimeout(seconds)

    def send(self, data):
        self.sent += bytes(data[:300])
        return min(len(data), 300)

    def recv_into(self, into):
        if self.rest is None:
            Net.asked.append(self.sent)
            self.rest = Net.answer
        if Net.slow > self.plain.wait:
            later(self.plain.wait)
            raise OSError(116)      # ETIMEDOUT
        later(Net.slow)
        some = self.rest[: min(Net.piece, len(into))]
        if not some and Net.open:
            later(self.plain.wait)
            raise OSError(116)
        self.rest = self.rest[len(some):]
        into[: len(some)] = some
        return len(some)

    def close(self):
        Net.opened -= self.rest is not None or not Net.connect and self.sent == b"" and 0


class Context:
    def wrap_socket(self, plain, server_hostname=None):
        assert server_hostname, "without a name nobody checks whose certificate it is"
        return Line(plain, server_hostname)


def find(host, port):
    if CASE != "no_dog":
        assert dog_there.mode is None, "nothing feeds it while a name is looked up"
    later(Net.lookup)
    dog[0] = clock[0]


Module("ssl", create_default_context=Context)
Module("socketpool", SocketPool=lambda it: Named(socket=Plain, getaddrinfo=find))


class Named:
    def __init__(self, **has):
        for key in has:
            setattr(self, key, has[key])


said = []
import builtins  # noqa: E402

show = print


def keep(*words):
    said.append(" ".join([str(word) for word in words]))


sys.path.insert(0, FOLDER)
import online  # noqa: E402

try:
    online.print = keep
except AttributeError:
    builtins.print = keep


def rounds(minutes, warm=False, fine=True, each=10):
    """The loop of a program. It has to come round again soon, whatever the network does."""
    longest = 0
    for _ in range(int(minutes * 60 / each)):
        at = clock[0]
        if warm:
            online.tell("too_warm")
        if fine:
            online.fine()
        online.step()
        longest = max(longest, clock[0] - at)
        rest(each)
    return longest


def rest(seconds):
    """The program does something else for so long, and feeds the watchdog itself."""
    later(seconds)
    dog[0] = clock[0]


def bodies():
    return [json.loads(str(one, "utf-8").split("\r\n\r\n", 1)[1]) for one in Net.asked]


def answer(number, more="", text=""):
    return ("HTTP/1.1 " + number + "\r\n" + more + "Content-Length: " + str(len(text)) + "\r\n\r\n" + text).encode()


def sends():
    rounds(30)
    assert said == ["nurb online yes"] and bodies() == [{}], (said, Net.asked)
    top = str(Net.asked[0], "utf-8").split("\r\n")
    assert top[0] == "POST /v1/thing HTTP/1.0" and "Host: relay.nurb.app" in top and "Authorization: Bearer " + "K" * 43 in top and "X-Nurb-Room: " + "ab" * 16 in top and "Content-Length: 2" in top
    rounds(10, warm=True)
    assert bodies()[1:] == [{"say": 1, "list": "c" * 32}]
    rounds(180, warm=True)
    assert 3 <= sum([one != {} for one in bodies()]) <= 4, "once an hour while it is so"
    assert tuple(online.utc()[:6]) == (2026, 12, 28, 13, 57, 19)
    online.tell("something the design has no sentence for")
    assert not online._waiting


def silent():
    rounds(300, fine=False)
    assert Net.asked == [] and radio.tries == 0, "a thing whose sensor is broken doesn't say that all is well"


def fails(word, most_tries):
    longest = rounds(600, warm=True)
    assert longest <= 30000, longest
    assert said == ["nurb online " + word], said
    assert max(radio.tries, len(Net.hosts)) <= most_tries, (radio.tries, len(Net.hosts))


def wrong_password():
    Net.wifi = OSError("Authentication failure")
    fails("wrong_password", 26)


def not_found():
    Net.wifi = OSError("No network with that ssid")
    fails("not_found", 26)
    Net.wifi = None
    rounds(40, warm=True)
    assert said[-1] == "nurb online yes", "it comes back by itself"


def no_wifi():
    Net.wifi = OSError("Unknown failure 205")
    fails("no_wifi", 26)


def short_password():
    Net.wifi = ValueError("password length must be 8-63")
    fails("wrong_password", 26)


def certificate():
    Net.connect = OSError("Failed SSL handshake")
    fails("no_answer", 26)


def no_answer():
    Net.slow = 6
    fails("no_answer", 26)


def letters():
    Net.slow, Net.piece = 4, 1
    fails("no_answer", 26)
    assert dog[1] <= 8000, "a Pico's watchdog bites after 8 seconds"


def endless():
    Net.answer = b"HTTP/1.1 200 OK\r\n\r\n" + b"x" * 100000
    rounds(60, warm=True)
    assert len(Net.asked) < 6


def nonsense():
    Net.answer = b"\xff\x00 what?\r\n\r\n{"
    fails("no_answer", 26)


def cut_off():
    Net.answer = answer("200 OK", text='{"every": 3600}')[:-5]
    fails("no_answer", 26)


def too_often():
    Net.answer = answer("429 Too Many Requests", "Retry-After: 900\r\n")
    rounds(59, warm=True)
    assert len(Net.asked) <= 8, "it waits as long as the relay says"
    Net.answer = answer("200 OK", text='{"every": 3600}')
    rounds(35, warm=True)
    assert {"say": 1, "list": "c" * 32} in bodies()


def unknown():
    Net.answer = answer("401 Unauthorized")
    fails("refused", 21)


def no_dog():
    sends()


def get():
    Net.answer = answer("200 OK", "Content-Type: application/json; charset=utf-8\r\n", '{"current": {"temperature_2m": 7.5}}')
    where, got = "https://api.open-meteo.com/v1/forecast?latitude=52.5", None
    for _ in range(360):
        got = online.get(where)
        online.step()
        rest(10)
    assert got == {"current": {"temperature_2m": 7.5}} and len(Net.asked) == 2 and said == ["nurb online yes"], (got, len(Net.asked), said)
    top = str(Net.asked[0], "utf-8")
    assert top.startswith("GET /v1/forecast?latitude=52.5 HTTP/1.0\r\nHost: api.open-meteo.com\r\n") and "Bearer" not in top and SECRET not in top
    assert online.get("http://api.open-meteo.com/") is None and len(Net.asked) == 2, "never without a certificate"


def get_a_town():
    Net.answer = answer("200 OK", "Content-Type: application/json\r\n", "{}")
    assert online.get("https://a.example.com/v1/search?name=" + "San José del Cabo") == {}
    assert Net.asked[0].startswith(b"GET /v1/search?name=San%20Jos%C3%A9%20del%20Cabo HTTP/1.0\r\n"), Net.asked


def get_day():
    Net.answer = answer("200 OK", "Content-Type: text/plain\r\n", "rain")
    assert online.get("https://a.example.com") == "rain" and Net.asked[0].startswith(b"GET / HTTP")
    radio.connected, Net.wifi = False, OSError("No network with that ssid")
    rest(20 * 3600)
    assert online.get("https://a.example.com") == "rain", "what it knew a while ago"
    rest(5 * 3600)
    assert online.get("https://a.example.com") is None, "and not yesterday's"


def get_big():
    Net.answer = b"HTTP/1.1 200 OK\r\nContent-Type: text/plain\r\n\r\n" + b"x" * 100000
    assert online.get("https://a.example.com/x") is None and online.get("https://a.example.com/x") is None and len(Net.asked) == 1
    Net.answer = b"HTTP/1.1 200 OK\r\nTransfer-Encoding: chunked\r\n\r\n4\r\nrain\r\n0\r\n\r\n"
    rest(3600)
    assert online.get("https://a.example.com/x") is None
    Net.answer = answer("200 OK", "Content-Type: application/json\r\n", "{nonsense")
    rest(3600)
    assert online.get("https://a.example.com/x") is None
    for n in range(9):
        rest(3600)
        online.get("https://a.example.com/" + str(n))
    assert len(online._kept) <= 4


def a_dead_address():
    Net.broken = ("a.example.com",)
    for n in range(3 * 360):
        assert online.get("https://a.example.com/x") is None
        online.tell("too_warm")
        online.fine()
        online.step()
        rest(10)
    assert 3 <= sum([one != {} for one in bodies()]) <= 4, "the phone hears it whatever else fails"
    assert Net.hosts.count("a.example.com") <= 36 and said == ["nurb online yes"], said


def broken_sensor():
    rounds(1)
    assert len(Net.asked) == 1
    rounds(600, fine=False)
    assert len(Net.asked) == 1, "it was fine once, and that says nothing about now"


def not_so():
    Net.answer = answer("400 Bad Request")
    rounds(120)
    assert len(Net.asked) <= 5 and said == ["nurb online refused"], (len(Net.asked), said)
    rounds(120, warm=True)
    assert len(Net.asked) <= 9


def enough_for_today():
    Net.answer = answer("429 Too Many Requests", "Retry-After: 40000\r\n")
    online.tell("too_warm")
    online.step()
    Net.answer = answer("200 OK", text='{"every": 3600}')
    rounds(300, warm=True)
    assert [one for one in bodies()[1:] if one] == [] and len(bodies()) >= 5, "it still says that it is there"
    online.tell("wire_loose")
    online.step()
    assert bodies()[-1]["say"] == 2, "and another sentence goes out"
    rounds(420, warm=True)
    assert bodies()[-1] == {"say": 1, "list": "c" * 32} or {"say": 1, "list": "c" * 32} in bodies()[1:]


def server_trouble():
    Net.answer = answer("502 Bad Gateway", text="<html>")
    rounds(20, warm=True)
    Net.answer = answer("200 OK", text='{"every": 3600}')
    rounds(35, warm=True)
    assert bodies()[-1] != {} and said == ["nurb online no_answer", "nurb online yes"], said


def calm():
    """Nothing in the design moves, so a server may take its time."""
    Net.shake = 25
    rounds(30, warm=True)
    assert said == ["nurb online yes"] and dog_there.mode == "reset" and online._calm


def get_calm():
    Net.shake = 25
    get()
    assert not online._waiting and online.nurb_list is None


def left_open():
    Net.open = True
    Net.answer = Net.answer.replace(b"Mon, 28", b"Someday, 99")
    rounds(30, warm=True)
    assert len(Net.asked) == 1 and said == ["nurb online yes"] and online.utc() is None, (len(Net.asked), said)


def slow_names():
    Net.lookup = 14
    rounds(30)
    assert said == ["nurb online yes"] and dog_there.mode == "reset"


def taken_off():
    rounds(300, warm=True)
    assert online.get("https://a.example.com") is None and said == [] and radio.tries == 0 and Net.asked == []


def get_many():
    Net.answer = answer("200 OK", "Content-Type: text/plain\r\n", "rain")
    for _ in range(170):
        for n in range(6):
            online.get("https://a.example.com/" + str(n))
        rest(10)
    assert len(Net.asked) == 4, "too many addresses don't make it ask all the time"


globals()[CASE]()
assert dog[1] <= 8000, dog
assert not [one for one in said if SECRET in one or "K" * 43 in one], "it prints nothing private"
show("good")
