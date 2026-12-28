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

from . import board_copy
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
   s.send(b'HEAD / HTTP/1.1\\r\\nHost: {host}\\r\\nConnection: close\\r\\n\\r\\n')
   b = bytearray(12)
   if s.recv_into(b) and bytes(b[:7]) == b'HTTP/1.':
    said = 'online'
    break
  except Exception:
   pass
  finally:
   s and s.close()
   fed()
print('{word}', said)
"""


def private(name, password):
    """What `nurb_private.py` holds for a Wi-Fi. Raises ValueError with a sentence for words that no Wi-Fi has."""
    if not 0 < len(name.encode()) <= LONGEST[0]:
        raise ValueError("A Wi-Fi name has up to 32 letters.")
    if password and not (8 <= len(password.encode()) <= LONGEST[1] or re.fullmatch(r"[0-9a-fA-F]{64}", password)):
        raise ValueError("A Wi-Fi password has 8 to 63 letters.")
    if any(ord(c) < 32 for c in name + password):
        raise ValueError("There is a character in it that can't be typed.")
    return "".join(f"{key} = {json.dumps(word, ensure_ascii=False)}\n" for key, word in (("WIFI_NAME", name), ("WIFI_PASSWORD", password))).encode()


def hear(wire):
    """The names a board hears, the strongest first. One that is missing says nothing: a board can miss some. They are the
    neighbors' too, so they are for the person's own window and for nothing that is kept, logged or sent."""
    said, wrong = board_copy.ask(wire, HEAR, 25)
    if wrong:
        return []
    found = []
    for strong, name in re.findall(rf"^{SAID} hears (-?\d+) ([A-Za-z0-9+/=]+)$", said, re.M):
        try:
            found.append((-int(strong), base64.b64decode(name).decode()))
        except ValueError:
            continue
    return [name for _, name in sorted(found) if name.isprintable()]


def join(wire, tries=2):
    """Try the words that are on the board: "online", "joined" for a Wi-Fi where nurb.app doesn't answer, "refused", "missing",
    or "other" when the board gives no reason."""
    now = ", ".join(map(str, time.gmtime()[:7]))
    said, wrong = board_copy.ask(wire, JOIN.format(now=now, tries=int(tries), host=HOST, word=SAID), 30 * tries)
    found = re.search(rf"^{SAID} (online|joined|refused|missing|other)$", said, re.M)
    return found[1] if found and not wrong else "other"
