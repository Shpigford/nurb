"""How files get onto a board without a drive: over its serial line, held in its raw REPL. What goes on, and in which
order, is board_copy.py's. `Files` has the same methods as `board_drive.Drive`.

- The board does everything itself, with a few lines of nurb's for each step, so it is never held besides.
- A board behind a USB chip has room for 64 to 129 bytes that it hasn't read yet, and nothing tells the computer to wait.
  So any byte can get lost. Each piece of a file comes with its checksum and its place in the file, the board writes it only
  when it is whole, and every step may be asked for twice.
- Only the board's own storage is read. A card in it is somebody's own, and can hold 32 GB.
"""

import ast
import base64
import errno
import re
import time
import zlib

from .board_copy import STOPPED, ask
from .board_drive import full
from .board_finding import Trouble, by_hand

PIECE = 512  # bytes of a file sent at once
READ = 3072  # and asked for at once
TRIES = 4

# It says itself how a step ended: how a version words its errors differs.
STEP = """\
import gc, os
from binascii import a2b_base64, b2a_base64, crc32
try:
 import microcontroller
 microcontroller.watchdog.feed()
except Exception:
 pass
def there(n):
 try:
  return os.stat(n)
 except OSError:
  return None
def go():
{}
try:
 go()
 print('nurb-done')
except OSError as e:
 print('nurb-wrong', e.errno)
gc.collect()
"""

# A card has a size of its own. How much is free says nothing: it can change between two questions, and then a folder of the board
# would look like a card, stay out of the copy that is kept, and never be cleaned up.
LIST = """\
f = {!a}
for n in os.listdir(f):
 p = f.rstrip('/') + '/' + n
 s = os.stat(p)
 if s[0] & 0x4000 and os.statvfs(p)[:3] != os.statvfs('/')[:3]:
  continue
 print('nurb-file', -1 if s[0] & 0x4000 else s[6], repr(n))
"""

GIVE = """\
s = there({0!a})
if s is None or s[0] & 0x4000:
 print('nurb-none')
 return
with open({0!a}, 'rb') as f:
 f.seek({1})
 d = f.read({2})
print('nurb-size', s[6], crc32(d) & 0xffffffff)
for i in range(0, len(d), 384):
 print('nurb-data', str(b2a_base64(d[i:i + 384]), 'ascii').strip())
"""

TAKE = """\
d = a2b_base64({3!r})
if crc32(d) & 0xffffffff != {4}:
 raise ValueError
with open({0!a}, {1!r}) as f:
 f.seek({2})
 f.write(d)
"""

DROP = """\
def drop(p):
 for n in os.listdir(p):
  q = p + '/' + n
  if os.stat(q)[0] & 0x4000:
   drop(q)
  else:
   os.remove(q)
 os.rmdir(p)
if there({0!a}):
 drop({0!a})
os.sync()
"""


class Files:
    alone = True  # the board writes, so nobody has to hold it

    def __init__(self, wire, board=None):
        self.wire, self.board = wire, board

    def says(self):
        """There is no drive that could be another board's: the line is all there is, and `who` asks it."""
        return None

    def list(self, folder=""):
        """{name: size} of what is in a folder, with None for a folder."""
        said = self._do(LIST.format(f"/{folder}"), 20)
        return {ast.literal_eval(name): None if size == "-1" else int(size) for size, name in re.findall(r"^nurb-file (-?\d+) (.+)$", said, re.M)}

    def read(self, name):
        """What is in a file, or None when there is none."""
        data = b""
        while True:
            for _ in range(TRIES):
                said = self._do(GIVE.format(f"/{name}", len(data), READ))
                if "nurb-none\n" in said:
                    return None
                piece = b"".join(base64.b64decode(p) for p in re.findall(r"^nurb-data ([A-Za-z0-9+/]+=*)$", said, re.M) if len(p) % 4 == 0)
                if (found := re.search(r"^nurb-size (\d+) (\d+)$", said, re.M)) and zlib.crc32(piece) == int(found[2]):
                    break
            else:
                raise Trouble("damaged", "The board can't read its own files back. Try once more.")
            data += piece
            if len(data) >= int(found[1]) or not piece:
                return data

    def free(self):
        return int(self._do("s = os.statvfs('/')\nprint(s[1] * s[3])\n", 20).split()[0])

    def make(self, folder):
        self._do("if not there({0!a}):\n os.mkdir({0!a})\n".format(f"/{folder}"))

    def write(self, name, data):
        for at in range(0, max(1, len(data)), PIECE):
            piece = data[at:at + PIECE]
            self._do(TAKE.format(f"/{name}", "r+b" if at else "wb", at, base64.b64encode(piece).decode(), zlib.crc32(piece)))

    def rename(self, name, to):
        """`to` is replaced when it is there. The board removes that one first, so for a moment there is neither."""
        self._do("if there({0!a}):\n os.rename({0!a}, {1!a})\nos.sync()\n".format(f"/{name}", f"/{to}"))

    def remove(self, name):
        self._do("if there({0!a}):\n os.remove({0!a})\nos.sync()\n".format(f"/{name}"))

    def drop(self, folder):
        """Remove a folder and what is in it."""
        self._do(DROP.format(f"/{folder}"), 20)

    def settle(self, folder=""):
        """Have the board write down what it still holds in its memory."""
        self._do("os.sync()\n")

    def _do(self, lines, seconds=5):
        """Have the board do one step, again when a part of it got lost on the way. Returns what it printed."""
        code = STEP.format("".join(f" {line}\n" for line in lines.splitlines()))
        for _ in range(TRIES):
            try:
                said, _wrong = ask(self.wire, code, seconds)
            except Trouble as wrong:
                if wrong.why != "busy":
                    raise
            else:
                if found := re.search(r"^nurb-wrong (\d+)$", said, re.M):
                    raise self._trouble(int(found[1]))
                if said.endswith("nurb-done\n"):
                    return said.removesuffix("nurb-done\n")
            self.wire.write(b"\x03")  # forget what it has of these lines
            end = time.monotonic() + 0.2
            while time.monotonic() < end:
                self.wire.read(0.05)
        raise Trouble("busy", STOPPED)

    def _trouble(self, code):
        if code == errno.ENOENT:
            return FileNotFoundError(code, "not on the board")
        if code == errno.EROFS:
            return Trouble("read_only", f"The board has locked its files, so nurb can't put code on it. {by_hand(self.board, 'to_safe')}")
        if code == errno.ENOSPC:
            return full()
        return Trouble("damaged", "The board couldn't store its files. Unplug it, plug it in again and try once more.")
