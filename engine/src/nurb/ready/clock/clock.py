"""The clock with a coin battery, on the cable. It keeps the time without power, and nurb sets it as it puts the code on."""
import microcontroller

from chain import talk

CLOCK = 0x68
PLACE = "/nurb_time.txt"        # nurb writes the time of the person's computer there, as it puts the code on
_memory = microcontroller.nvm
_AT = len(_memory) - 14         # the last bytes: when nurb set it, and the day each thing was done last
_shown = None                   # the minute it said last
_BEFORE = (0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334)


def _told():
    """The time that nurb left on the board with the code, or None."""
    try:
        with open(PLACE) as file:
            year, month, day, hour, minute, second = [int(word) for word in file.read().split()]
    except (OSError, ValueError):
        return None
    return bytes((year - 2000, month, day, hour, minute, second))


def _bcd(number):
    return number // 10 << 4 | number % 10


def _number(bcd):
    return (bcd >> 4) * 10 + (bcd & 15)


def _day(year, month, day):
    """Days since the year 2000 began."""
    past = year - 2000
    return past * 365 + (past + 3) // 4 + _BEFORE[month - 1] + (month > 2 and year % 4 == 0) + day - 1


def now():
    """(year, month, day, hour, minute, second). None: its plug is loose, or it was without power and battery and lost the time."""
    said = talk(CLOCK, b"\x00", 10)
    if said is None:
        return None
    told = _told()
    if told and bytes(_memory[_AT:_AT + 6]) != told:            # the code is new on the board, and so is this time
        year, month, day, hour, minute, second = told
        if talk(CLOCK, bytes((0, said[0] & 0x80))) is None or talk(CLOCK, bytes((3, _bcd(second), _bcd(minute), _bcd(hour), _bcd(day), (_day(2000 + year, month, day) + 5) % 7, _bcd(month), _bcd(year)))) is None:
            return None
        _memory[_AT:_AT + 14] = told + b"\xff" * 8
        said = talk(CLOCK, b"\x00", 10)
        if said is None:
            return None
    if said[2] & 0xE0:                                          # new from its maker it doesn't use its battery
        talk(CLOCK, b"\x02\x00")
    if said[3] & 0x80:
        return None
    second, minute, hour, day, _, month, year = [_number(byte & mask) for byte, mask in zip(said[3:10], (0x7F, 0x7F, 0x3F, 0x3F, 7, 0x1F, 0xFF))]
    if not (month and day):
        return None
    global _shown
    if _shown != minute:                                        # nurb shows it at the last step, so somebody sees that it is right
        _shown = minute
        print("nurb clock %02d:%02d" % (hour, minute))
    return 2000 + year, month, day, hour, minute, second


def weekday():
    """0 on Monday to 6 on Sunday, or None when it doesn't know the time."""
    time = now()
    return None if time is None else (_day(*time[:3]) + 5) % 7


def battery():
    """Is its coin battery there, and not empty? None: its plug is loose. Ask a second after `now()`."""
    said = talk(CLOCK, b"\x02", 1)
    return None if said is None else not said[0] & 4


def due(hour, minute=0, late=720, which=0):
    """True once a day, at this time. After a power cut also up to `late` minutes later, and never twice on one day.
    `which` is 0 to 3, another one for each time of the day."""
    time = now()
    if time is None:
        return False
    today, at, target = _day(*time[:3]), time[3] * 60 + time[4], hour * 60 + minute
    if at < target:                                             # maybe it is still yesterday's
        today, at = today - 1, at + 1440
    if at - target > late:
        return False
    year, month, day, h, m, _ = _memory[_AT:_AT + 6]
    if month and month < 13 and today * 1440 + target < _day(2000 + year, month, day) * 1440 + h * 60 + m:
        return False                                            # it was past already when the clock was set
    mark, place = bytes((today >> 8, today & 255)), _AT + 6 + 2 * which
    if bytes(_memory[place:place + 2]) == mark:
        return False
    _memory[place:place + 2] = mark                             # before it is done, so a power cut never does it twice
    return True
