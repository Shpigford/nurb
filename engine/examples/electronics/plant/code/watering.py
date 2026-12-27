"""When to water. Plain Python, so it runs on the CLUE and in a test on a computer.

The capacitive sensor gives MORE volts when the soil is DRY.
air, wet, thirsty: volts, measured once with the real sensor.
"""

PULSE = 2.0            # seconds of pump each time: a small drink
SOAK = 10 * 60         # wait for the water to spread
TRIES = 3              # this many drinks without getting wetter: stop and ask
DAY = 24 * 3600
MAX_DAY = 6            # drinks a day, whatever the sensor or the button says
EMPTY = "stopped: is the glass empty?"


class Plant:
    def __init__(self, air, wet, thirsty, used=0, stopped=False, keep=lambda used, stopped: None):
        """`used` and `stopped` are what `keep` was last told, so a restart gives no new water."""
        self.air, self.wet, self.thirsty, self.keep = air, wet, thirsty, keep
        self.drinks = [0] * used       # when it drank, in the last day. After a restart: as if just now
        self.next = SOAK       # never water right after power-on
        self.tries, self.before, self.stuck = 0, None, EMPTY if stopped else None

    def step(self, now, volts):
        """What to do now: (seconds of pump, face)."""
        self.drinks = [t for t in self.drinks if now - t < DAY]
        if volts < 0.5:                                     # the CLUE pulls a loose lead to 0 V
            return 0, "can't feel: is the sensor's wire loose?"
        if self.stuck:                                      # only a person's button press clears this
            return 0, self.stuck                            # before the next question: with no water, the soil gets as dry as air
        if volts > self.air - 0.08:
            return 0, "can't feel: is the sensor out of the soil?"
        if volts < self.thirsty:
            self.tries, self.before = 0, None
            return 0, "happy"
        if now < self.next:
            return 0, "thirsty"
        if self.before is not None and self.before - volts < 0.03:
            self.tries += 1
        elif self.before is not None:
            self.tries = 0
        if self.tries >= TRIES:
            self.stuck = EMPTY
            self.keep(len(self.drinks), True)
            return 0, self.stuck
        if len(self.drinks) >= MAX_DAY:
            return 0, "stopped for today"
        self.before, self.next = volts, now + SOAK
        self._drink(now)
        return PULSE, "drinking"

    def _drink(self, now):
        self.drinks.append(now)
        self.keep(len(self.drinks), False)      # before the pump runs, so a power cut can't forget it

    def press(self, now):
        """One press is one small drink, out of the same daily allowance. Seconds of pump."""
        self.stuck, self.tries, self.before, self.next = None, 0, None, now + SOAK
        self.drinks = [t for t in self.drinks if now - t < DAY]
        if len(self.drinks) >= MAX_DAY:
            return 0
        self._drink(now)
        return PULSE / 2
