"""Boards that hear each other over Bluetooth, through a room or two. No Wi-Fi, no password and no pairing.

Each board has a name and says one short word, again and again, until it says another. So what gets lost comes a second later,
and a board that was off hears what counts now. Anybody close by can hear it, and could speak in another's name: say nothing
private, and start no motor because of it.
"""
import binascii
import time

import _bleio
import microcontroller

EVERY, SAYS, LISTENS = 1000, 250, 400   # milliseconds: how often it speaks, how long, and how long it listens in one go
NAME, WORD = 8, 13                      # letters. All of it has to fit into one short message of 31 bytes
_radio = _bleio.adapter
_start = _me = _word = _results = None
_speaks, _since, _next = False, None, 0
_heard = {}                             # who: [what, when]


def _now():
    return time.monotonic_ns() // 1000000


def own_name():
    """A name no other board has, made of the chip's own number. So the same program goes on a dozen of them."""
    return "t" + str(binascii.hexlify(microcontroller.cpu.uid), "ascii")[-6:]


def join(group, me):
    """Once, at the start. Only boards with the same word for `group` hear each other."""
    global _start, _me
    if not 0 < len(me) <= NAME or ":" in me:
        raise ValueError("a board's name has 1 to 8 letters and no colon")
    # Bluetooth's number for "no company", and three bytes that stand for the group.
    _start, _me = b"\xff\xff\xffnb" + binascii.crc32(group.encode()).to_bytes(4, "big")[1:], me


def say(word):
    """What this board says from now on, up to 13 letters. None: it only listens."""
    global _word, _next
    if word is not None and not 0 < len(word) <= WORD:
        raise ValueError("a word has 1 to 13 letters")
    if word != _word:
        _word, _next = word, 0


def heard(who, within=5):
    """What this one says, or None when nothing came from it for so many seconds."""
    what = _heard.get(who)
    return what[0] if what and _now() - what[1] < within * 1000 else None


def others(within=5):
    """The names of all that were heard in so many seconds, in order."""
    return sorted([who for who in _heard if heard(who, within) is not None])


def _listen(now):
    global _results, _speaks, _since
    _radio.enabled = True
    _results = _radio.start_scan(prefixes=bytes([len(_start)]) + _start, buffer_size=2048, minimum_rssi=-100, active=False)
    _speaks, _since = False, now


def _stop_listening(now):
    """Only now it looks at what came, because asking while the radio listens would wait for the next one."""
    global _results
    _radio.stop_scan()
    came, _results = _results, None
    for one in came or ():
        data = one.advertisement_bytes
        try:
            who, what = str(data[1 + len(_start):1 + data[0]], "utf-8").split(":", 1)
        except ValueError:                  # not one of ours
            continue
        if who != _me:
            _heard[who] = [what, now]
    while len(_heard) > 100:                # somebody makes names up
        _heard.pop(min(_heard, key=lambda who: _heard[who][1]))


def step():
    """Once in each round of the loop, at least ten times a second. It never waits."""
    global _speaks, _since, _next, _results
    now = _now()
    try:
        if _since is None:
            if now >= _next:
                _listen(now)
        elif _speaks:
            if now - _since >= SAYS:
                _radio.stop_advertising()
                _listen(now)
        elif _word is not None and now >= _next:
            _stop_listening(now)
            said = _start + (_me + ":" + _word).encode()
            _radio.start_advertising(bytes([len(said)]) + said, connectable=False, interval=0.1)
            # Each has a pause of its own, or two could speak at the same moment for ever.
            _speaks, _since, _next = True, now, now + EVERY + binascii.crc32(_me.encode()) % 200
        elif now - _since >= LISTENS:
            _stop_listening(now)
            _listen(now)
    except Exception:                       # the radio is busy or has no memory. It starts over in a second
        for stop in (_radio.stop_scan, _radio.stop_advertising):
            try:
                stop()
            except Exception:
                pass
        _results, _speaks, _since, _next = None, False, None, now + EVERY
