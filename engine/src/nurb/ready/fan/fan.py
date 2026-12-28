"""The small fan behind the motor driver. It knows on and off, no speeds."""
import digitalio

import wiring

_out = digitalio.DigitalInOut(wiring.FAN)
_out.switch_to_output(False)


def on():
    _out.value = True


def off():
    _out.value = False


def runs():
    return _out.value
