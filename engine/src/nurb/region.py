"""The country this computer is set to, and the money there. nurb asks nobody where they live: the system already knows.

It goes to the person's own AI with a list of things to buy, so that it looks in shops that deliver there, and to no shop.
"""

import ctypes
import ctypes.util
import functools
import os
import re
import sys

MONEY = {
    **dict.fromkeys("AD AT BE BG CY DE EE ES FI FR GR HR IE IT LT LU LV MC ME MT NL PT SI SK SM VA XK".split(), "EUR"), **dict.fromkeys("US PR GU VI EC SV".split(), "USD"),
    **dict.fromkeys("GB GG IM JE".split(), "GBP"), "CH": "CHF", "LI": "CHF", "SE": "SEK", "NO": "NOK", "DK": "DKK", "PL": "PLN", "CZ": "CZK", "HU": "HUF", "RO": "RON", "IS": "ISK",
    "UA": "UAH", "TR": "TRY", "CA": "CAD", "AU": "AUD", "NZ": "NZD", "JP": "JPY", "CN": "CNY", "HK": "HKD", "TW": "TWD", "KR": "KRW", "IN": "INR", "SG": "SGD", "MY": "MYR",
    "TH": "THB", "ID": "IDR", "PH": "PHP", "VN": "VND", "BR": "BRL", "MX": "MXN", "AR": "ARS", "CL": "CLP", "CO": "COP", "PE": "PEN", "ZA": "ZAR", "IL": "ILS", "AE": "AED", "SA": "SAR",
}


def _mac():
    core = ctypes.CDLL(ctypes.util.find_library("CoreFoundation"))
    core.CFLocaleCopyCurrent.restype = core.CFLocaleGetValue.restype = ctypes.c_void_p
    core.CFLocaleGetValue.argtypes = [ctypes.c_void_p, ctypes.c_void_p]
    core.CFStringGetCString.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_long, ctypes.c_uint32]
    core.CFRelease.argtypes = [ctypes.c_void_p]
    here, said = core.CFLocaleCopyCurrent(), ctypes.create_string_buffer(16)
    value = core.CFLocaleGetValue(here, ctypes.c_void_p.in_dll(core, "kCFLocaleCountryCode"))
    there = value and core.CFStringGetCString(value, said, 16, 0x08000100)
    core.CFRelease(here)
    return said.value.decode() if there else None


def _windows():
    said = ctypes.create_unicode_buffer(16)
    return said.value if ctypes.windll.kernel32.GetUserDefaultGeoName(said, 16) else None


def _linux():
    """The region of its formats, and not of its language: "en_US" with German formats is somebody in Germany."""
    said = next(filter(None, map(os.environ.get, ("LC_ALL", "LC_MONETARY", "LANG"))), "")
    found = re.match(r"[a-z]{2,3}_([A-Z]{2})\b", said)
    return found[1] if found else None


@functools.cache
def country():
    """"DE", or None when the system doesn't say."""
    try:
        said = {"darwin": _mac, "win32": _windows}.get(sys.platform, _linux)()
    except (OSError, AttributeError, TypeError, ValueError):
        return None
    return said if said and re.fullmatch(r"[A-Z]{2}", said) else None


def currency():
    """"EUR", or None."""
    return MONEY.get(country())
