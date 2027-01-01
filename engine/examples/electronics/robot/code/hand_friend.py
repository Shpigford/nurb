"""A small robot that naps on the floor. A hand near its face wakes it: it looks for the hand, wiggles and rolls over to it.
When nobody plays, it looks around and falls asleep again."""
import time

import distance
import look
import wheels

NEAR = 60           # cm. A hand this close wakes it
CLOSER = 8          # cm. It has to be this much closer than what was there when it fell asleep
STOP = 9            # cm. It stops this far from the hand
FAR = 70            # cm. Farther than this is not a hand
BORED = 20          # seconds without a hand before it looks around and falls asleep

state = "waiting"
cm = None
said = 0


def say(new=None):
    """One line for nurb: at once when something changed, and every ten seconds."""
    global state, said
    now = time.monotonic()
    if (new and new != state) or now - said >= 10:
        state = new or state
        said = now
        print("nurb cm={} state={}".format(-1 if cm is None else int(cm), state))


def measure():
    """How far the next thing is. None: the eyes don't answer, and then nothing moves."""
    global cm
    cm = distance.cm()
    if cm is None:
        wheels.stop()
        say("check_distance_plug")
    return cm


def drive(left, right, seconds):
    """A short move, and then it stands still. When the wheels need their rest, it waits for them."""
    until = time.monotonic() + 1.5
    while wheels.awake():
        if wheels.go(left, right, seconds=seconds):
            wheels.stop()
            return True
        if time.monotonic() > until:
            break
        time.sleep(0.05)
    wheels.stop()
    return False


def find():
    """Look ahead and to both sides. The side with the nearest thing, or None."""
    best, where = FAR, None
    for side in (90, 125, 55):
        if not look.to(side, 0.25):
            return None
        time.sleep(0.05)
        here = measure()
        if here is None:
            return None
        if here < best:
            best, where = here, side
    return where


def wiggle():
    for way in (1, -1, 1, -1):
        if not drive(0.4 * way, -0.4 * way, 0.15):
            return


def turn_to(side):
    """Turn the body to where the head looks, and the head straight again."""
    if side != 90:
        way = 1 if side > 90 else -1            # more than 90 is its own left
        drive(-0.3 * way, 0.3 * way, 0.22)
    look.to(90, 0.4)


def come():
    """Roll to the hand in short moves, and look before each one. True when it got there."""
    mark = None
    for step in range(25):
        if not wheels.awake():
            return False
        here = measure()
        if here is None or here > FAR:
            return False
        if here <= STOP:
            return True
        if step % 5 == 0:
            if mark is not None and here > mark - 2:
                return None                     # it drives and gets no closer: something holds it, or the hand moves away
            mark = here
        say("coming")
        if not drive(0.3, 0.3, min(0.4, max(0.12, (here - STOP) / 45))):
            return False
    return False


def play():
    """Awake, until nobody held a hand out for a while."""
    last = time.monotonic()
    greeted = False
    while wheels.awake() and time.monotonic() - last < BORED:
        say("looking")
        side = find()
        if cm is None:
            return
        if side is None:
            look.to(90, 0.4)
            look.rest()
            pause(1.5)
            continue
        look.to(side, 0.3)
        if not greeted:
            say("wiggling")
            wiggle()
            greeted = True
        turn_to(side)
        there = come()
        if there is None:
            return
        if there:
            say("with_you")
            wiggle()
            # it stays with the hand until that goes away
            while wheels.awake() and time.monotonic() - last < 120:
                here = measure()
                if here is None:
                    return
                if here > STOP + 8:
                    last = time.monotonic()
                    break
                say()
                time.sleep(0.2)
            else:
                return


def pause(seconds):
    until = time.monotonic() + seconds
    while time.monotonic() < until and wheels.awake():
        say()
        time.sleep(0.05)


def fall_asleep():
    """One slow look around, and then the head drops back to the middle. What is ahead now is not a hand."""
    say("getting_sleepy")
    for side in (130, 50, 90):
        if not look.to(side, 1.5):
            return None
        pause(0.5)
    look.rest()
    return measure()


def nap(before):
    """Still, until something comes close in front of it. Two readings in a row, so an echo doesn't wake it."""
    close = 0
    while wheels.awake():
        say("napping")
        here = measure()
        if here is None:
            return False
        close = close + 1 if here < NEAR and here < before - CLOSER else 0
        if close >= 2:
            return True
        if here > before + CLOSER:
            before = here                       # what stood there has gone
        time.sleep(0.15)
    return False


played = False
while True:
    if not wheels.awake():
        wheels.stop()
        look.rest()
        say("waiting")
        time.sleep(0.02)
        continue
    # right after the press, whatever is close counts as the hand
    before = fall_asleep() if played else distance.FAR
    played = False
    if before is None:
        time.sleep(0.5)
        continue
    if nap(before):
        play()
        played = True
