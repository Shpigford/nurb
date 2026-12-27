"""When to water. Plain Python, so it runs on the CLUE and in a test on a computer.

The capacitive sensor gives MORE volts when the soil is DRY.
air, wet, thirsty: volts, measured once with the real sensor.
"""

PULSE = 2.0            # seconds of pump each time: a small drink
SOAK = 10 * 60         # wait for the water to spread
TRIES = 3              # this many drinks without getting wetter: stop and ask
DAY = 24 * 3600
MAX_DAY = 6            # drinks a day, whatever the sensor says


class Plant:
    def __init__(self, air, wet, thirsty):
        self.air, self.wet, self.thirsty = air, wet, thirsty
        self.drinks = []       # when it drank, in the last day
        self.next = SOAK       # never water right after power-on
        self.tries, self.before, self.stuck = 0, None, None

    def step(self, now, volts):
        """What to do now: (seconds of pump, face)."""
        self.drinks = [t for t in self.drinks if now - t < DAY]
        if volts < 0.5:                                     # the CLUE pulls a loose lead to 0 V
            return 0, "can't feel: is the sensor's wire loose?"
        if volts > self.air - 0.08:
            return 0, "can't feel: is the sensor out of the soil?"
        if self.stuck:                                      # only a person's button press clears this
            return 0, self.stuck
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
            self.stuck = "stopped: is the glass empty?"
            return 0, self.stuck
        if len(self.drinks) >= MAX_DAY:
            return 0, "stopped for today"
        self.before, self.next = volts, now + SOAK
        self.drinks.append(now)
        return PULSE, "drinking"

    def button(self):
        self.stuck, self.tries, self.before = None, 0, None
