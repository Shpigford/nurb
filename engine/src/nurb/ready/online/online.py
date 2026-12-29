"""Going online: fetch something, or tell the person's phone one of the design's sentences. The program goes on without it.

Call step() once in each round of the loop, and never while something moves: it can take some seconds. It connects, tries
again after longer and longer pauses, and sends what waits. Nothing in here stops the program when there is no internet.
"""
import json
import time

import microcontroller
import rtc
import socketpool
import ssl
import wifi

try:
    import nurb_private             # the Wi-Fi and what else is nobody's business. nurb writes it
except ImportError:                 # it was taken off this board, which does its work without
    nurb_private = None
try:
    import nurb_list                # which sentences this thing can send. nurb writes it
except ImportError:
    nurb_list = None

RELAY = "relay.nurb.app"
WAIT = 5                            # seconds for one step of an answer
LONG = 20000                        # and for all of it, in milliseconds, as everything below
HOUR = 3600000
LATELY = 600000
_DAYS = ("Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun")
_MONTHS = ("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec")
_again, _tries = [0, 0], [0, 0]      # for the Wi-Fi and for the relay: when it may try again, and how often it failed since
_shown = None                       # what it said last
_waiting, _sent = [], {}            # sentences that wait, as [number, since when], and when each went out last
_well, _beat = None, 0              # when the sensors were fine, and when to say so next
_kept = {}                          # what was fetched, by its address: [when, what, when to ask again]
_set = False                        # the board knows the time
_calm = nurb_list is not None and not nurb_list.MOVES   # nothing in the design moves or gets hot
if nurb_list is not None and nurb_list.LIST is None:    # and it sends no messages
    nurb_list = None


def _now():
    return time.monotonic_ns() // 1000000


def _show(word):
    global _shown
    if word != _shown:
        _shown = word
        print("nurb online", word)


def _feed():
    try:
        microcontroller.watchdog.feed()
    except (AttributeError, ValueError, RuntimeError):  # it has none, or none is on
        pass


def _pause(which, seconds=0):
    """Not again before that, and longer each time: half a minute, one, two, up to half an hour."""
    _again[which] = _now() + max(seconds * 1000, min(30000 << _tries[which], 1800000))
    _tries[which] = min(_tries[which] + 1, 6)


def _join():
    """Is it on the Wi-Fi? When it isn't, this tries once."""
    if nurb_private is None:
        return False
    if wifi.radio.connected:
        _tries[0] = 0
        return True
    if _now() < _again[0]:
        return False
    _feed()
    try:
        wifi.radio.connect(nurb_private.WIFI_NAME, nurb_private.WIFI_PASSWORD, timeout=WAIT)
        return True
    except ValueError:              # no password is that short, or that long
        _show("wrong_password")
    except (OSError, RuntimeError) as why:
        _show("wrong_password" if "Authentication" in str(why) else "not_found" if "No network" in str(why) else "no_wifi")
    finally:
        _feed()
    _pause(0)
    return False


def _unwatched(do, *what):
    """Does something that nobody can feed the watchdog in, and that always comes to an end by itself. The watchdog stands
    still for it. A Pico's can't wait longer than 8 seconds."""
    dog = mode = None
    try:
        dog = microcontroller.watchdog
        mode = dog.mode
        dog.mode = None
    except Exception:               # it has none, or one that can't be stopped
        pass
    try:
        return do(*what)
    finally:
        if mode is not None:
            dog.mode = mode
        _feed()


def _set_clock(date):
    """From what stands over every answer, like "Mon, 28 Dec 2026 13:57:19 GMT"."""
    global _set
    try:
        name, day, month, year, clock, _ = date.split(" ")
        hour, minute, second = clock.split(":")
        rtc.RTC().datetime = time.struct_time((int(year), _MONTHS.index(month) + 1, int(day), int(hour), int(minute), int(second), _DAYS.index(name[:3]), -1, -1))
        _set = True
    except Exception:               # the answer is good all the same
        pass


def _ask(host, path, body=None, most=0):
    """(the number of the answer, what stands over it, up to `most` bytes of it), or None."""
    line, got = None, b""
    try:
        pool = socketpool.SocketPool(wifi.radio)
        _unwatched(pool.getaddrinfo, host, 443)     # a router without internet takes 14 seconds to say so
        line = pool.socket()
        # It takes several waits to get through. Where something moves, the watchdog stays on, so each is a short one.
        line.settimeout(10 if _calm else 3)
        line = ssl.create_default_context().wrap_socket(line, server_hostname=host)
        if _calm:                   # it checks here that this is really the one
            _unwatched(line.connect, (host, 443))
        else:
            line.connect((host, 443))
        line.settimeout(WAIT)
        _feed()
        ends = _now() + LONG
        # The older way of asking: the answer comes in one piece, and the line is closed after it.
        text = ("GET " if body is None else "POST ") + path + " HTTP/1.0\r\nHost: " + host + "\r\nConnection: close\r\n"
        if body is not None:
            text += "Authorization: Bearer " + nurb_private.THING_KEY + "\r\nX-Nurb-Room: " + nurb_private.THING_ROOM + "\r\nContent-Type: application/json\r\nContent-Length: " + str(len(body)) + "\r\n"
        rest = (text + "\r\n" + (body or "")).encode()
        while rest and _now() < ends:
            rest = rest[line.send(rest):]
            _feed()
        some, said, need = bytearray(256), None, None
        while _now() < ends:
            n = line.recv_into(some)
            _feed()
            got += some[:n]
            if said is None and b"\r\n\r\n" in got:
                at = got.find(b"\r\n\r\n")
                rows, said = got[:at].decode().split("\r\n"), {}
                got = got[at + 4:]
                for row in rows[1:]:
                    name, what = row.split(":", 1)
                    said[name.lower()] = what.strip()
                if "transfer-encoding" in said:
                    return None     # an answer in pieces, which nobody asked for
                need = int(said["content-length"]) if "content-length" in said else None
            if said is None:
                if not n or len(got) > 4000:
                    return None
            elif len(got) > most or need is not None and len(got) >= need or not n and need is None:
                _set_clock(said.get("date", ""))
                return int(rows[0].split(" ")[1]), said, got
            elif not n:
                return None         # it isn't whole
    except Exception:               # no answer, nonsense, no memory, or somebody else's certificate. The program goes on
        pass
    finally:
        try:
            line.close()
        except Exception:
            pass
        _feed()
    return None                     # also when it takes for ever, one letter at a time


def _seconds(said, otherwise):
    try:
        return min(max(int(said.get("retry-after", otherwise)), 1), 86400)
    except (ValueError, OverflowError):
        return otherwise


def _send():
    """One sentence that waits, or that this thing is still there."""
    global _beat, _well
    say = _waiting[0][0] if _waiting else 0
    came = _ask(RELAY, "/v1/thing", json.dumps({"say": say, "list": nurb_list.LIST}) if say else "{}", 400)
    if came is None or came[0] >= 500 and came[0] != 503:
        _show("no_answer")
        return _pause(1)
    number, said, text = came
    if number == 200:
        try:
            every = min(max(int(json.loads(text)["every"]), 600), 86400)
        except Exception:
            every = 3600
        _show("yes")
        _tries[1], _beat, _well = 0, _now() + every * 1000, None
    elif number in (429, 503):
        wait = _seconds(said, 60)
        if number == 503 or not say or wait <= 120:
            return _pause(1, wait)
        _sent[say] = _now() + wait * 1000 - HOUR    # only this sentence went out too often. The others still may
        _waiting.pop(0)
        return
    else:                           # the relay doesn't know this thing, or not this sentence
        _show("refused")
        _pause(1, 1800)
        if number == 401:
            return
    if say:
        _sent[say] = _now()
        _waiting.pop(0)


def step():
    """Once in each round of the loop, while nothing moves."""
    while _waiting and _now() - _waiting[0][1] > HOUR:  # nobody needs it any more
        _waiting.pop(0)
    if nurb_list is None:
        if _join() and _shown != "no_answer":   # an address that doesn't answer says so until it does
            _show("yes")
    elif _now() >= _again[1] and (_waiting or _well is not None and _now() - _well < LATELY and _now() >= _beat) and _join():
        _send()


def tell(state):
    """Have the phone say the design's sentence for this state. Call it as long as it is so: it goes out once an hour at most."""
    state = state.replace("_", " ").strip(" ?!.").lower()
    if nurb_list is None or state not in nurb_list.SAYS:
        return
    say = nurb_list.SAYS.index(state) + 1
    if say not in [one[0] for one in _waiting] and (say not in _sent or _now() - _sent[say] > HOUR):
        _waiting.append([say, _now()])


def fine():
    """The sensors give sensible values. Only then does the phone hear nothing: a thing that stops saying this is asked after."""
    global _well
    _well = _now()


def get(address, every=1800, most=4000):
    """What is at this address, as json or text, or None while there is none. It is fetched again after `every` seconds, and
    until then this gives the same, so a loop may ask as often as it likes. What is older than a day is forgotten. It keeps
    four addresses at most: a fifth waits until one of them is due."""
    now = _now()
    kept = _kept.get(address)
    if kept is None:
        if len(_kept) > 3:
            old = min(_kept, key=lambda one: _kept[one][2])
            if now < _kept[old][2]:
                return None
            del _kept[old]
        kept = _kept[address] = [now, None, now]
    if now - kept[0] > 24 * HOUR:
        kept[1] = None
    if now < kept[2] or not address.startswith("https://") or not _join():
        return kept[1]
    host, path = (address[8:] + "/").split("/", 1)
    # A town can have a space or an accent in it, and an address can't.
    path = "".join([chr(b) if 32 < b < 127 else "%%%02X" % b for b in path.encode()])
    came = _ask(host, "/" + path[:-1], most=most)
    if came is None:                # only this address waits, and never what goes to the phone
        kept[2] = _now() + 300000
        if nurb_list is None:
            _show("no_answer")
        return kept[1]
    number, said, text = came
    kept[2] = _now() + max(every, 60, _seconds(said, 60) if number in (429, 503) else 0) * 1000
    if number == 200 and len(text) <= most:
        try:
            kept[1] = json.loads(text) if "json" in said.get("content-type", "") else str(text, "utf-8")
            kept[0] = _now()
            if nurb_list is None:
                _show("yes")
        except Exception:           # it isn't what it says it is, or too much for this board
            pass
    return kept[1]


def utc():
    """The time in Greenwich as time.localtime() gives it, or None until an answer has told it."""
    return time.localtime() if _set else None
