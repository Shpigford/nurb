"""When to water. Plain Python, so it runs on the CLUE and in a test on a computer.

The capacitive sensor gives MORE volts when the soil is DRY.
air, wet, thirsty: volts, measured once with the real sensor.
"""

PULSE = 2.0            # seconds of pump each time: a small drink
SOAK = 10 * 60         # wait for the water to spread
TRIES = 3              # this many drinks without getting wetter: stop and ask
DAY = 24 * 3600
MAX_DAY = 6            # drinks in any 24 hours, whatever the sensor or the button says. The last is small, and only for after a power cut or a press
TICK = 10 * 60         # it remembers when it drank in steps of this
EMPTY = "stopped: is the glass empty?"


class Plant:
    def __init__(self, air, wet, thirsty, ago=(), stopped=False, keep=lambda ago, stopped: None):
        """`ago` and `stopped` are what `keep` was last told: how many ticks ago each drink of the last day was. So a
        restart gives no new water. `now` starts at 0 then. How long the power was gone nobody knows, so it doesn't count."""
        self.air, self.wet, self.thirsty, self.keep = air, wet, thirsty, keep
        self.drinks = [-TICK * n for n in ago]      # when it drank, in the last day
        self.cut = bool(ago)                        # maybe the day is long over: rather a small drink than a day of thirst
        self.told = TICK                            # when to remember next
        self.next = SOAK       # never water right after power-on
        self.tries, self.before, self.stuck = 0, None, EMPTY if stopped else None

    def step(self, now, volts):
        """What to do now: (seconds of pump, face)."""
        self.drinks = [t for t in self.drinks if now - t < DAY]
        if len(self.drinks) > MAX_DAY // 2 and now >= self.told:    # with fewer, their time doesn't matter yet
            self._keep(now)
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
        self.before = None                          # each drink is judged once, also while it waits for the next day
        if self.tries >= TRIES:
            self.stuck = EMPTY
            self._keep(now)
            return 0, self.stuck
        if len(self.drinks) >= (MAX_DAY if self.cut else MAX_DAY - 1):
            return 0, "stopped for today"
        small = len(self.drinks) >= MAX_DAY - 1
        self.next = now + SOAK
        self._drink(now)
        if small:                                   # one after a power cut, and too little to judge the glass by
            self.cut = False
            return PULSE / 2, "drinking"
        self.before = volts
        return PULSE, "drinking"

    def _drink(self, now):
        self.drinks.append(now)
        self._keep(now)                             # before the pump runs, so a power cut can't forget it

    def _keep(self, now):
        """Often at first, so that the day goes on through many power cuts, and then every 4 hours: writing wears out the board's memory."""
        self.told = now + min(max(now, TICK), 4 * 3600)
        self.keep([int((now - t) // TICK) for t in self.drinks], self.stuck is not None)

    def press(self, now):
        """One press is one small drink, out of the same daily allowance. Seconds of pump."""
        self.stuck, self.tries, self.before, self.next = None, 0, None, now + SOAK
        self.drinks = [t for t in self.drinks if now - t < DAY]
        if len(self.drinks) >= MAX_DAY:
            return 0
        self._drink(now)
        return PULSE / 2
