"""nurb's own lines for a board's Wi-Fi: which networks it hears, and whether it gets online with the words on it.

They run while nurb holds the board (`board_copy.ask`). The password is in none of them: they read it from the file that is
on the board already. What a board can tell apart is little, and `wifi_words.py` says no more than that.

Two traps in CircuitPython, on the Pico W and the ESP32 alike. A board that is connected says yes to the same name without
looking at the password, so it is always taken off first. And being on the Wi-Fi isn't being online: that counts only once
nurb.app has answered over a connection whose certificate was checked, for which the board needs to know the day.
"""

import base64
import json
import re
import time

from . import board_copy, going_online
from .board_bench import FEED

HOST = "relay.nurb.app"
LONGEST = 32, 63  # bytes of a name, and characters of a password; a key of 64 is written in hex
SAID = "nurb-wifi"

HEAR = FEED + f"""import wifi, binascii
r = wifi.radio
r.enabled = True
heard = {{}}
try:
 for n in r.start_scanning_networks():
  fed()
  if n.ssid:
   heard[n.ssid] = max(n.rssi, heard.get(n.ssid, -200))
finally:
 r.stop_scanning_networks()
for name in heard:
 print('{SAID} hears', heard[name], binascii.b2a_base64(name.encode()).decode().strip())
"""

# Each wait is under five seconds, because a Pico's watchdog bites after eight.
JOIN = FEED + """import rtc, time, wifi, socketpool, ssl
import sys
sys.modules.pop('nurb_private', None)
import nurb_private as p
rtc.RTC().datetime = time.struct_time(({now}, -1, -1))
r = wifi.radio
r.enabled = True
r.stop_station()
fed()
r.start_station()
said = 'other'
for n in range({tries}):
 try:
  fed()
  r.connect(p.WIFI_NAME, p.WIFI_PASSWORD, timeout=5)
  said = 'joined'
  break
 except ConnectionError as wrong:
  s = str(wrong)
  said = 'refused' if s == 'Authentication failure' else 'missing' if s == 'No network with that ssid' else 'other'
fed()
if said == 'joined':
 for n in range({tries}):
  s = None
  try:
   s = ssl.create_default_context().wrap_socket(socketpool.SocketPool(r).socket(), server_hostname='{host}')
   s.settimeout(5)
   fed()
   s.connect(('{host}', 443))
   fed()
   a = {asks}
   while a:
    a = a[s.send(a):]
   b, n = bytearray(12), 0
   while n < 12:
    fed()
    got = s.recv_into(memoryview(b)[n:])
    if not got:
     break
    n += got
   if {good}:
    said = 'online'
    break
  except Exception:
   pass
  finally:
   s and s.close()
   fed()
print('{word}', said)
"""


def private(name, password, thing=None, own=()):
    """What `nurb_private.py` holds for a Wi-Fi, for a thing that sends messages (a `private_line.Thing`), and the words of the design's own, as [(name, word)]. Raises ValueError with a sentence for words that no Wi-Fi has."""
    if not 0 < len(name.encode()) <= LONGEST[0]:
        raise ValueError("A Wi-Fi name has up to 32 letters.")
    if password and not (8 <= len(password.encode()) <= LONGEST[1] or re.fullmatch(r"[0-9a-fA-F]{64}", password)):
        raise ValueError("A Wi-Fi password has 8 to 63 letters.")
    if any(ord(c) < 32 for c in name + password):
        raise ValueError("There is a character in it that can't be typed.")
    for _, word in own:
        if wrong := fault(word):
            raise ValueError(wrong)
    return "".join(f"{key} = {json.dumps(word, ensure_ascii=False)}\n" for key, word in (("WIFI_NAME", name), ("WIFI_PASSWORD", password), *((("THING_KEY", thing.key), ("THING_ROOM", thing.room)) if thing else ()), *own)).encode()


def fault(word):
    """Why somebody can't have typed this for a word of a design's own, or None."""
    if not word.strip() or len(word) > 200:
        return "This needs 1 to 200 letters."
    return None if word.isprintable() else "There is a character in it that can't be typed."


def renamed(words, name):
    """The same words for another network. The password in them is neither looked at nor kept."""
    return re.sub(rb"^WIFI_NAME = .*$", lambda _: private(name, "").splitlines()[0], words, count=1, flags=re.M)


def hear(wire, seconds=12):
    """The names a board hears, the strongest first. One that is missing says nothing: a board can miss some. They are the
    neighbors' too, so they are for the person's own window and for nothing that is kept, logged or sent."""
    said, wrong = board_copy.ask(wire, HEAR, seconds)
    if wrong:
        return []
    found = []
    for strong, name in re.findall(rf"^{SAID} hears (-?\d+) ([A-Za-z0-9+/=]+)$", said, re.M):
        try:
            found.append((-int(strong), base64.b64decode(name).decode()))
        except ValueError:
            continue
    return [name for _, name in sorted(found) if name.isprintable()]


def sentences(which, tells, moves=True):
    """{name: content} of the file that comes with a program and says which list of sentences it speaks from, and the states that
    have one: `tells` is what `circuit.told` says of the program. It is no secret, and it is with the
    program and not with the password, so that new sentences reach a board whose password stays."""
    return {f"{going_online.LIST}.py": going_online.list_py(which, tells, moves).encode()}


# Any answer of nurb.app's will do for a thing without messages. One with messages has to be known there.
HELLO = "b'HEAD / HTTP/1.1\\r\\nHost: " + HOST + "\\r\\nConnection: close\\r\\n\\r\\n'", "bytes(b[:7]) == b'HTTP/1.'"
HERE = "('POST /v1/thing HTTP/1.1\\r\\nHost: " + HOST + "\\r\\nAuthorization: Bearer ' + p.THING_KEY + '\\r\\nX-Nurb-Room: ' + p.THING_ROOM + '\\r\\nContent-Type: application/json\\r\\nContent-Length: 2\\r\\nConnection: close\\r\\n\\r\\n{}').encode()", "bytes(b[:7]) == b'HTTP/1.' and bytes(b[9:12]) == b'200'"


def join(wire, messages=False, tries=2):
    """Try the words that are on the board: "online", "joined" for a Wi-Fi where nurb.app doesn't answer, "refused", "missing",
    or "other" when the board gives no reason."""
    now, (asks, good) = ", ".join(map(str, time.gmtime()[:7])), HERE if messages else HELLO
    said, wrong = board_copy.ask(wire, JOIN.format(now=now, tries=int(tries), host=HOST, word=SAID, asks=asks, good=good), 30 * tries)
    found = re.search(rf"^{SAID} (online|joined|refused|missing|other)$", said, re.M)
    return found[1] if found and not wrong else "other"
