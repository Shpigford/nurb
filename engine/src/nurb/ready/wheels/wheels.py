"""The wheels of something that drives. Nothing else turns its motors, and nobody changes this piece, because it keeps these:

- Still until somebody presses its button, each time it gets power. Another press stops it.
- Still while the USB cable goes to a computer, and until the next press once it is out.
- Never longer than about 3 seconds without 1 second of rest: a motor that is stuck gets hot, and nothing on it notices.
- When the program hangs, the watchdog ends it within a second, and then it stands still.
- The first run of new code goes at half speed and is over after 20 seconds. The press after that is for full speed.
"""
import time

import board
import digitalio
import microcontroller
import pwmio
import supervisor
import watchdog

import wiring

MOST = 0.6                      # of the power there is
LONGEST, REST = 1.9, 1.1        # seconds. With the watchdog's one it is never more than 3
SOFT = 0.3                      # seconds from still to full
FIRST, SLOW = 20, 0.5           # seconds of the first run, and how much of its speed
NEW = getattr(wiring, "NEW", None)              # four bytes from nurb: which code this is
_PLACE = slice(len(microcontroller.nvm) - 20, len(microcontroller.nvm) - 16)    # and here stays which one had its first run


def _ends(side):
    names = [name[:-2] for name in dir(wiring) if side in name.split("_") and name.endswith("_A")]
    # Slow enough that a motor feels each push, or it only hums at half speed.
    return [[pwmio.PWMOut(getattr(wiring, name + end), frequency=500, duty_cycle=0) for end in ("_A", "_B")] for name in names]


_sides = _ends("LEFT"), _ends("RIGHT")
_button = digitalio.DigitalInOut(getattr(wiring, "BUTTON", None) or board.GP20)
_button.switch_to_input(digitalio.Pull.UP)
_dog = microcontroller.watchdog
_now = [0.0, 0.0]               # how fast each side turns now, from -1 to 1
_awake, _up, _seen = False, False, 0
_on, _last, _worked, _rests = False, 0, 0, 0
_first = None                   # when the first run began to move


def _new():
    return NEW is not None and bytes(microcontroller.nvm[_PLACE]) != NEW


_slow = _new()


def _turn(side, speed):
    _now[side] = speed
    power = int(65535 * MOST * (SLOW if _slow else 1) * abs(speed))
    for ahead, back in _sides[side]:
        on, off = (ahead, back) if speed > 0 else (back, ahead)
        off.duty_cycle = 0
        on.duty_cycle = power


def stop():
    """Both sides stand still, at once."""
    global _on, _last
    _turn(0, 0)
    _turn(1, 0)
    if _on:
        _on, _last = False, time.monotonic()
        _dog.mode = None


def sleep():
    """It stands still until somebody presses the button again."""
    global _awake
    stop()
    _awake = False


def awake():
    """Whether somebody woke it with its button. Ask often: a press is short."""
    global _awake, _up, _seen, _slow, _first
    now, up = time.monotonic(), _button.value
    if up != _up and now - _seen > 0.03:        # a button chatters as it goes down
        _up, _seen = up, now
        if not up:
            if _awake:
                sleep()
                _first = None                   # cut short, so the first run is still to come
            else:
                _awake = True
    if _slow and _first is not None and now - _first >= FIRST:
        sleep()
        microcontroller.nvm[_PLACE] = NEW
        _slow, _first = False, None
    if _awake and supervisor.runtime.usb_connected:
        sleep()
    return _awake


def first_run():
    """Whether this is the slow run after new code."""
    return _slow


def _step(left, right):
    global _on, _last, _worked, _rests, _first
    now = time.monotonic()
    if not awake() or now < _rests:
        stop()
        return False
    if not left and not right:
        stop()
        return True
    if _on:
        _worked += now - _last
        if _worked >= LONGEST:
            stop()
            _rests = now + REST
            return False
        more = (now - _last) / SOFT
    else:
        if now - _last >= REST:
            _worked = 0
        if _slow and _first is None:
            _first = now
        _dog.timeout = 1
        _dog.mode = watchdog.WatchDogMode.RESET
        _on, more = True, 0.1
    _dog.feed()
    _last = now
    for side, wanted in enumerate((left, right)):
        wanted = max(-1, min(1, wanted))
        _turn(side, max(_now[side] - more, min(_now[side] + more, wanted)))
    return True


def go(left, right, seconds=0):
    """Turn each side, from -1 for backward to 1 for forward. Call it again and again, or say for how many seconds. False: it
    may not drive now, because it sleeps, rests or is on the cable. Then do something else and ask again."""
    until = time.monotonic() + seconds
    while _step(left, right):
        if time.monotonic() >= until:
            return True
        time.sleep(0.01)
    return False
