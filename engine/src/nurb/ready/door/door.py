"""The magnetic door switch. Its two wires go to a pin and to GND, either way round."""
import time

import digitalio

import wiring

_switch = digitalio.DigitalInOut(wiring.DOOR)
_switch.switch_to_input(digitalio.Pull.UP)


def closed():
    """Is the magnet beside it? A wire that came off looks like an open door."""
    votes = 0
    for _ in range(5):                          # it trembles for a moment as it closes
        votes += not _switch.value
        time.sleep(0.004)
    return votes > 2
