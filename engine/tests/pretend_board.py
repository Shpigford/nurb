"""A pretend CircuitPython board, as difficult as a real one.

It behaves as CircuitPython 11.0.1's source says (main.c, pyexec.c, reload.c, the nordic watchdog):
it stops on Ctrl-C, holds a raw REPL, waits in safe mode after its watchdog has bitten, starts again 0.75 s after a write unless a REPL holds it, and
has a watchdog that a soft restart doesn't clear. It starts what code.py says. The lines nurb sends really run, in Python, against
pretend modules. And it has what makes a real one hard: `late` seconds until a write of the
computer's reaches it, a cable that can be pulled at any file operation, and a deaf program.

With `serial` it is one behind a USB chip: no drive, so only the board itself writes, a restart leaves the line open and
says a few words of its own, and bytes get `lost` on the way in.
"""

import binascii
import builtins
import contextlib
import io
import os
import pathlib
import shutil
import threading
import time
import types

from nurb.board_copy import IS_STARTER
from nurb.board_finding import Port, Trouble

UID = "4C5E1A2B3D4F6071"
# What a CLUE has besides the modules below, as far as the programs here use it.
BUILT_IN = {"_bleio", "busio", "math", "struct", "displayio", "i2cdisplaybus", "busdisplay", "neopixel_write", "terminalio", "vectorio", "watchdog"}
PRESS = b"\r\nPress any key to enter the REPL. Use CTRL-D to reload.\r\n"
OUT = "Adafruit CircuitPython {} on 2026-11-30; Adafruit CLUE nRF52840 Express with nRF52840\r\nBoard ID:{}\r\nUID:{}\r\n"


def fill(folder, version="11.0.1", board="clue_nrf52840_express", uid=UID, **files):
    folder.mkdir(parents=True, exist_ok=True)
    text = OUT.format(version, board, uid) if uid else OUT.partition("UID")[0].format(version, board)
    (folder / "boot_out.txt").write_text(text, newline="")
    for name, said in files.items():
        (folder / f"{name}.py").write_text(said)
    return folder


RUNNING = []  # every thread that a pretend board has started since the last `end`, with its board


def end():
    """Take the power from every pretend board, and wait for what ran on it. Returns the threads that run on all the same."""
    for board, _ in RUNNING:
        board.over = True
    for _, thread in RUNNING:
        thread.join(5)
    left = [thread for _, thread in RUNNING if thread.is_alive()]
    RUNNING.clear()
    return left


class Reset(BaseException):
    pass


class Cut(BaseException):
    """The power went."""


class Board:
    """`wire()` gives the line to it. `plugged` goes False when somebody pulls the cable."""

    def __init__(self, folder, dog=None, dog_goes=False, late=0.0, deaf=False, safe=False, board="clue_nrf52840_express", uid=UID, speaks=b"nurb soil=1.42 state=happy\r\n", serial=False, lost=(), card=False):
        self.folder, self.board, self.uid = pathlib.Path(folder), board, uid
        self.late, self.deaf, self.safe, self.speaks = late, deaf, safe, speaks
        self.dog_goes = dog_goes  # a Pico's watchdog can be switched off
        self.arms = dog  # seconds of the RESET watchdog the old program sets
        self.dog, self.fed = dog, time.monotonic()
        self.out, self.mode, self.line, self.job, self.stop = b"", "running", b"", None, False
        self.restarts, self.ran, self.plugged, self.life = 0, [], True, 0
        self.size = None  # of its storage: the same as the drive's, when not set
        self.volts, self.motor, self.motor_ran = lambda: 1.42, 0, 0.0  # what its pins read, and the motor on one
        # Networks and their passwords, the one it is on, whether nurb.app answers, what a router says to everybody, and the day.
        self.air, self.joined, self.answers, self.router, self.day = {"Home": "right horse", "Next door": "theirs"}, None, True, None, None
        self.knows = None  # the key and the room of a thing that nurb.app knows
        self.turned = []  # every pulse a servo on one of them got, in millionths of a second, and 0 when it was let go
        self.serial, self.lost, self.came = serial, set(lost), 0  # which bytes of all that are sent to it get lost
        self.card = card  # somebody's own, in /sd
        self.steps, self.cut, self.locked, self.room = 0, None, False, None  # its power goes at change number `cut` of its storage
        self.over = False  # its test is over
        self.lock = threading.RLock()
        self.seen = [(0.0, self._disk())]
        self.first = self._program()[1]
        self.ran += [self.first] if self.first else []  # what runs as nurb arrives
        self.port = Port("/dev/pretend", (0x239A, 0x8072), uid, "CLUE nRF52840 Express")

    # ---- its storage: what has reached it, not what the computer believes

    def _disk(self):
        out = {}
        for p in self.folder.rglob("*"):
            with contextlib.suppress(OSError):
                if p.is_file():
                    out[p.relative_to(self.folder).as_posix()] = p.read_bytes()
        return out

    def look(self):
        """Called often: notes what the computer wrote, and starts again after a write as a real board does."""
        with self.lock:
            now = self._disk()
            if now != self.seen[-1][1]:
                self.seen.append((time.monotonic(), now))
                if self.mode in ("running", "ended") and not self.safe and not self.serial:
                    self._start()
            if self.dog and time.monotonic() - self.fed > self.dog:
                self.restarts += 1
                self.dog = None
                self._reset(safe=True)  # with USB plugged in it runs nothing after that: port.c

    def has(self):
        until = time.monotonic() - self.late
        return next(files for at, files in reversed(self.seen) if at <= until or at == self.seen[0][0])

    # ---- starting

    def _program(self):
        """(the file it starts, what that comes to): a version of nurb's by its folder, and anything else by its text."""
        files = self.has()
        name = next((n for n in ("code.txt", "code.py", "main.py", "main.txt") if n in files), None)
        if name is None:
            return None, None
        text = files[name].decode(errors="replace")
        if found := IS_STARTER.fullmatch(text):
            entry = text.split()[-1]
            return name, found[1] if f"{found[1]}/{entry}.py" in files else "nothing: the program isn't there"
        return name, text

    def _start(self):
        name, what = self._program()
        self.line = b""
        if self.safe or name is None:
            self.mode, self.out = "ended", self.out + PRESS
            return
        self.mode = "running"
        self.ran.append(what)
        if self.arms and what == self.first:
            self.dog, self.fed = self.dog or self.arms, time.monotonic()
        self.out += b"\x1b]0;\xf0\x9f\x90\x8dcode.py | 11.0.1\x1b\\\r\n" + name.encode() + b" output:\r\n"
        if what.startswith("nurb_"):
            self.out += f"nurb rev={what[5:13]}\r\n".encode() + self.speaks

    def _reset(self, safe=False):
        """A hard restart: the line is cut, and what it says before somebody listens again is lost."""
        if self.serial:
            self.job, self.safe, self.line = None, safe, b""
            self.out += b"ets Jul 29 2019 12:21:46\r\n\r\nrst:0xc (SW_CPU_RESET),boot:0x13 (SPI_FAST_FLASH_BOOT)\r\n\xf0\x80"
            return self._start()
        self.life += 1
        self.stop, self.job, self.safe = True, None, safe
        self.out = b""
        self._start()
        self.out = b""

    # ---- the line

    def wire(self):
        return Line(self)

    def get(self):
        with self.lock:
            got, self.out = self.out[:37], self.out[37:]  # in odd pieces, as USB gives them
            return got

    def put(self, data):
        if self.deaf:
            return
        for b in (data[i:i + 1] for i in range(len(data))):
            self.came += 1
            if self.came in self.lost:
                continue
            with self.lock:
                self._key(b)

    def _key(self, b):
        if self.job is not None:
            if b == b"\x03":
                self.stop = True
                job = self.job
                self.lock.release()
                try:
                    job.join(5)
                finally:
                    self.lock.acquire()
        elif self.mode == "raw":
            if b == b"\x04":
                code, self.line = self.line, b""
                self.out += b"OK"
                self.stop = False
                self.job = threading.Thread(target=self._run, args=(code.decode(), self.life), name="pretend-board", daemon=True)
                RUNNING.append((self, self.job))
                self.job.start()
                if b"while True:\n try:" not in code and b"nurb-there" not in code:  # those go on until somebody stops them
                    job = self.job
                    self.lock.release()
                    try:
                        job.join(10)
                    finally:
                        self.lock.acquire()
            elif b == b"\x02":
                self.mode, self.out = "repl", self.out + b"\r\nAdafruit CircuitPython 11.0.1\r\n>>> "
            elif b == b"\x03":
                self.line = b""
            else:
                self.line += b
        elif self.mode == "running":
            if b == b"\x03":
                self.mode = "ended"
                self.out += b'Traceback (most recent call last):\r\n  File "code.py", line 178, in <module>\r\nKeyboardInterrupt: \r\n\r\nCode done running.\r\n' + PRESS
        elif self.mode == "ended":
            if b == b"\x04":
                self._start()
            else:
                self.mode, self.out = "repl", self.out + b"\r\nAdafruit CircuitPython 11.0.1\r\n>>> "
        elif self.mode == "repl":
            if b == b"\x01":
                self.mode, self.out = "raw", self.out + b"raw REPL; CTRL-B to exit\r\n>"
            elif b in (b"\x03", b"\x02"):
                self.out += b"\r\n>>> "
            elif b == b"\x04":
                self.out += b"soft reboot\r\n"
                self._start()

    # ---- the lines nurb sends, run for real

    def modules(self, life):
        def feed():
            self.fed = time.monotonic()

        def nap(seconds):
            end = time.monotonic() + seconds
            self.motor_ran += seconds if self.motor else 0
            while time.monotonic() < end:
                if self.stop or self.over or not self.plugged or self.life != life:
                    raise KeyboardInterrupt
                time.sleep(0.002)

        def reset():
            raise Reset

        disk = Storage(self)

        def opened(name, mode="r"):
            if mode in ("wb", "r+b"):
                return disk.open(name, mode)
            data = self.has().get(name.strip("/"))
            if data is None:
                raise OSError(2, name)
            return io.BytesIO(data) if "b" in mode else io.StringIO(data.decode())

        board = self

        class PWM:
            def __init__(self, pin, frequency, duty_cycle):
                vars(self)["servo"] = frequency == 50
                self.duty_cycle = duty_cycle

            def __setattr__(self, name, value):
                board.motor = value
                if self.servo:
                    board.turned.append(round(value * 20000 / 65535))

            def deinit(self):
                board.motor = 0

        class Analog:
            reference_voltage = 3.3
            value = property(lambda self: int(board.volts() / 3.3 * 65535))

            def __init__(self, pin):
                pass

            def deinit(self):
                pass

        class Digital:
            value = property(lambda self: not board.volts() < 0.5)
            switch_to_input = deinit = lambda self, *_: None

            def __init__(self, pin):
                pass

        class Dog:
            timeout = self.dog

            def feed(self):
                feed()

            @property
            def mode(self):
                return "watchdog.WatchDogMode.RESET" if board.dog else None

            @mode.setter
            def mode(self, value):
                if board.dog and not board.dog_goes:
                    raise RuntimeError("WatchDogTimer cannot be deinitialized once mode is set to RESET")
                board.dog = None

        class Radio:
            enabled = True

            def start_scanning_networks(self):
                return [types.SimpleNamespace(ssid=name, rssi=-40 - 10 * n) for n, name in enumerate(["", *board.air])]

            def stop_scanning_networks(self):
                pass

            start_station = stop_scanning_networks

            def stop_station(self):
                board.joined = None

            def connect(self, ssid, password=b"", *, timeout=0):
                assert 0 < timeout <= 5, "longer than a watchdog waits"
                if board.joined == ssid:
                    return  # as a real one: the password isn't looked at
                if board.router:
                    raise ConnectionError(board.router)
                if ssid not in board.air:
                    raise ConnectionError("No network with that ssid")
                if board.air[ssid] != password:
                    raise ConnectionError("Authentication failure")
                board.joined = ssid

        class Socket:
            def settimeout(self, seconds):
                assert seconds <= 5

            def connect(self, where):
                assert board.joined and board.day, "a certificate can't be judged without the day"
                if not board.answers:
                    raise OSError(116)

            said = b""

            def send(self, part):  # it takes what it has room for
                self.asked = getattr(self, "asked", b"") + part[:50]
                return len(part[:50])

            def answer(self):
                asked = self.asked.decode()
                return b"HTTP/1.1 " + (b"200" if asked.startswith("POST /v1/thing ") and board.knows and f"Bearer {board.knows[0]}\r\n" in asked and f"X-Nurb-Room: {board.knows[1]}\r\n" in asked and asked.endswith("\r\n\r\n{}") else b"404" if asked.startswith("HEAD") else b"401")

            def close(self):
                pass

            def recv_into(self, into):
                self.said = self.said or self.answer()
                n = min(9, len(into))  # and gives what has come so far
                into[:n], self.said = self.said[:n], self.said[n:]
                return n

        class Clock:
            def __setattr__(self, name, value):
                board.day = value

        radio, dog = Radio(), Dog()
        reason = "supervisor.SafeModeReason." + ("USER" if self.safe else "NONE")
        made = {
            "microcontroller": dict(watchdog=dog, reset=reset, cpu=types.SimpleNamespace(uid=bytes.fromhex(self.uid))),
            "board": dict(board_id=self.board, P0=0, P1=1, P2=2),
            "pwmio": dict(PWMOut=PWM), "analogio": dict(AnalogIn=Analog), "digitalio": dict(DigitalInOut=Digital, Pull=types.SimpleNamespace(UP=1)),
            "supervisor": dict(runtime=types.SimpleNamespace(safe_mode_reason=reason)),
            "binascii": dict(crc32=binascii.crc32, a2b_base64=binascii.a2b_base64, b2a_base64=binascii.b2a_base64),
            "sys": dict(path=["", "/", ".frozen", "/lib"], modules={}),
            "wifi": dict(radio=radio), "rtc": dict(RTC=Clock), "socketpool": dict(SocketPool=lambda radio: types.SimpleNamespace(socket=Socket)),
            "ssl": dict(create_default_context=lambda: types.SimpleNamespace(wrap_socket=lambda socket, server_hostname: socket)),
            "gc": dict(collect=lambda: None),
            "os": {n: getattr(disk, n) for n in ("stat", "statvfs", "listdir", "mkdir", "remove", "rename", "rmdir", "sync")} | {"uname": lambda: types.SimpleNamespace(release="11.0.1")},
            "time": dict(sleep=nap, monotonic=time.monotonic, struct_time=tuple),
        }
        return {k: types.SimpleNamespace(**v) for k, v in made.items()}, opened

    def _run(self, code, life):
        have, opened = self.modules(life)
        wrong = b""

        def tell(*words):
            with self.lock:
                if self.life == life:
                    self.out += " ".join(map(str, words)).encode() + b"\r\n"

        def bring(name, *_, **__):
            if name in BUILT_IN and name not in have:
                return types.SimpleNamespace()
            if name == "nurb_private" and "nurb_private.py" in self.has():
                words = {}
                exec(self.has()["nurb_private.py"].decode(), {}, words)
                return types.SimpleNamespace(**words)
            if name not in have:
                raise ImportError(name)
            return have[name]

        own = {**vars(builtins), "__import__": bring, "open": opened, "print": tell}
        try:
            exec(compile(code, "<stdin>", "exec"), {"__builtins__": own})
        except Reset:
            with self.lock:
                self.restarts += 1
                self._reset()
            return
        except Cut:
            self.plugged = False
            return
        except KeyboardInterrupt:
            wrong = b'Traceback (most recent call last):\r\n  File "<stdin>", line 7, in <module>\r\nKeyboardInterrupt: \r\n'
        except SyntaxError as exc:
            wrong = f'Traceback (most recent call last):\r\n  File "<stdin>", line 9, in <module>\r\n  File "{exc.filename}", line {exc.lineno}\r\nSyntaxError: invalid syntax\r\n'.encode()
        except Exception as exc:
            wrong = f"Traceback (most recent call last):\r\n{type(exc).__name__}: {exc}\r\n".encode()
        with self.lock:
            if self.life == life:
                self.out += b"\x04" + wrong + b"\x04>"
                self.job = None


class Storage:
    """What the lines on the board see of its files. Only a board without a drive may change them, one step at a time."""

    def __init__(self, board):
        self.board = board

    def _names(self):
        out = {n: len(data) for n, data in self.board.has().items()}
        for n in list(out):
            out |= dict.fromkeys(map(str, pathlib.PurePosixPath(n).parents))
        if self.board.serial:
            out |= {p.relative_to(self.board.folder).as_posix(): None for p in self.board.folder.rglob("*") if p.is_dir()}
        if self.board.card:
            out |= {"sd": None, "sd/film.mov": 32_000_000_000}
        return out

    def stat(self, path):
        name = path.strip("/") or "."
        if name not in (names := {".": None, **self._names()}):
            raise OSError(2, path)
        return (0x4000 if names[name] is None else 0x8000, 0, 0, 0, 0, 0, names[name] or 0, 0, 0, 0)

    def listdir(self, path):
        if not self.stat(path)[0] & 0x4000:
            raise OSError(2, path)
        at = path.strip("/")
        return [n.rpartition("/")[2] for n in self._names() if n != "." and n.rpartition("/")[0] == at]

    def statvfs(self, path):
        if self.board.card and path.strip("/").startswith("sd"):
            return 512, 512, 62_500_000, 1, 1
        use = shutil.disk_usage(self.board.folder)
        return 1, 1, self.board.size or use.total, use.free if self.board.room is None else self.board.room, 0

    def _step(self, half=lambda: None):
        """One change. At number `cut` the power goes, with half of it done."""
        if not self.board.serial or self.board.locked:
            raise OSError(30, "locked")
        self.board.steps += 1
        if self.board.steps == self.board.cut:
            half()
            raise Cut

    def open(self, name, mode):
        path, board, step = self.board.folder / name.strip("/"), self.board, self._step
        if mode == "r+b":
            self.stat(name)

        class File:
            def __enter__(self):
                step()
                self.file = open(path, mode)
                return self

            def __exit__(self, *_):
                self.file.close()
                board.look()

            def seek(self, at):
                self.file.seek(at)

            def write(self, data):
                if board.room is not None and board.room < len(data):
                    raise OSError(28, "full")
                step(lambda: self.file.write(data[:len(data) // 2]))
                self.file.write(data)
                if board.room is not None:
                    board.room -= len(data)

        return File()

    def _change(self, act):
        self._step()
        act()
        self.board.look()

    def mkdir(self, path):
        self._change((self.board.folder / path.strip("/")).mkdir)

    def rmdir(self, path):
        self._change((self.board.folder / path.strip("/")).rmdir)

    def remove(self, path):
        self.stat(path)
        self._change((self.board.folder / path.strip("/")).unlink)

    def rename(self, path, to):
        """As CircuitPython's: the one that is there goes first, so for a moment there is neither."""
        with contextlib.suppress(OSError):
            self.stat(to)
            self.remove(to)
        self._change(lambda: os.rename(self.board.folder / path.strip("/"), self.board.folder / to.strip("/")))

    def sync(self):
        pass


class Line:
    """A `board_wire.Wire` to a pretend board. A restart cuts it, as on USB."""

    def __init__(self, board):
        self.board, self.life = board, board.life

    def _here(self):
        self.board.look()
        if not self.board.plugged or self.life != self.board.life:
            raise Trouble("gone", "The board went away.")

    def read(self, seconds=0.05):
        end = time.monotonic() + seconds
        while True:
            self._here()
            if got := self.board.get():
                return got
            if time.monotonic() >= end:
                return b""
            time.sleep(0.002)

    def write(self, data):
        self._here()
        self.board.put(data)

    def close(self):
        pass


def again(board):
    """`reopen` for board_copy: wait until the board has restarted, and take the line up again."""

    def reopen(wire, seconds):
        if board.serial:
            time.sleep(0.05)
            return wire
        end = time.monotonic() + seconds
        with contextlib.suppress(Trouble):
            while time.monotonic() < end:
                wire.read(0.01)
        return board.wire()

    return reopen


def pull(monkeypatch, board, after):
    """Pull the cable at the `after`-th change the computer makes on the drive. Returns the count."""
    import errno

    count = {"n": 0}
    real_open, real_replace, real_unlink = builtins.open, os.replace, pathlib.Path.unlink
    root = str(board.folder)

    def step(path):
        if str(path).startswith(root) and "._" not in str(path):
            count["n"] += 1
            if count["n"] >= after:
                board.plugged = False
                raise OSError(errno.EIO, "gone")

    def opening(path, mode="r", *a, **k):
        if "w" in mode:
            if str(path).startswith(root) and count["n"] + 1 == after:
                with real_open(path, mode, *a, **k) as f:  # half of it was written already
                    f.write(b"import boa")
            step(path)
        return real_open(path, mode, *a, **k)

    real_mkdir, real_rmtree = pathlib.Path.mkdir, shutil.rmtree
    monkeypatch.setattr(builtins, "open", opening)
    monkeypatch.setattr(os, "replace", lambda a, b: (step(a), real_replace(a, b))[1])
    monkeypatch.setattr(pathlib.Path, "unlink", lambda self, *a, **k: (step(self), real_unlink(self, *a, **k))[1])
    monkeypatch.setattr(pathlib.Path, "mkdir", lambda self, *a, **k: (step(self), real_mkdir(self, *a, **k))[1])
    monkeypatch.setattr(shutil, "rmtree", lambda path, *a, **k: (step(path), real_rmtree(path, *a, **k))[1])
    return count
