"""When to water. Plain Python, so it runs on the board and in a test on a computer.

wet: how wet the soil is, 0 as in the air and 1 as in water, or None when the sensor doesn't answer.
"""

PULSE = 2.0            # seconds of pump each time, about 50 ml
SOAK = 10 * 60         # wait for the water to spread
TRIES = 3              # this many drinks without getting wetter: stop and ask
DAY = 24 * 3600
MAX_DAY = 6            # drinks in any 24 hours, whatever the sensor or the button says. The last is small, and only for after a power cut or a press
THIRSTY = 0.4          # drier than this: drink
HAPPY = 0.44           # and happy again from here, so its face doesn't change its mind all day
AIR = 0.06             # drier than any soil that was watered lately
TICK = 10 * 60         # it remembers when it drank in steps of this
EMPTY = "stopped: is the glass empty?"


class Plant:
    def __init__(self, ago=(), stopped=False, keep=lambda ago, stopped: None):
        """`ago` and `stopped` are what `keep` was last told: how many ticks ago each drink of the last day was. So a
        restart gives no new water. `now` starts at 0 then. How long the power was gone nobody knows, so it doesn't count."""
        self.keep = keep
        self.drinks = [-TICK * n for n in ago]      # when it drank, in the last day
        self.cut = bool(ago)                        # maybe the day is long over: rather a small drink than a day of thirst
        self.told = TICK                            # when to remember next
        self.next = SOAK               # never water right after power-on
        self.tries, self.before, self.stuck = 0, None, EMPTY if stopped else None
        self.dry = False

    def step(self, now, wet):
        """What to do now: (seconds of pump, face)."""
        self.drinks = [t for t in self.drinks if now - t < DAY]
        if len(self.drinks) > MAX_DAY // 2 and now >= self.told:    # with fewer, their time doesn't matter yet
            self._keep(now)
        if wet is None:
            return 0, "no answer: is the sensor's wire loose?"
        if self.stuck:                 # only a person's button press clears this
            return 0, self.stuck       # before the next question: with no water, the soil gets as dry as air
        if wet < AIR:
            return 0, "can't feel: is the sensor out of the soil?"
        self.dry = wet < (HAPPY if self.dry else THIRSTY)
        if not self.dry:
            self.tries, self.before = 0, None
            return 0, "happy"
        if now < self.next:
            return 0, "thirsty"
        if self.before is not None and wet - self.before < 0.02:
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
        self.before = wet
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
