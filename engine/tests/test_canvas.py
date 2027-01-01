"""Letters as shapes, asked for by several pages at once."""

import concurrent.futures
import sys
import threading

from nurb import canvas, letterhead

LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"


def test_two_pages_can_ask_for_the_same_letter_at_once():
    """The files and the page of a published project draw side by side, and a font unpacks a letter once, when it is first asked for."""
    alone, often = [canvas._letter(letterhead.BOLD, ch) for ch in LETTERS], sys.getswitchinterval()
    sys.setswitchinterval(1e-5)
    try:
        for _ in range(8):
            canvas._font.cache_clear()
            canvas._letter.cache_clear()
            begin = threading.Barrier(6)

            def page(_):
                begin.wait(20)
                return [canvas._letter(letterhead.BOLD, ch) for ch in LETTERS]

            with concurrent.futures.ThreadPoolExecutor(6) as pool:
                assert all(one == alone for one in pool.map(page, range(6)))
    finally:
        sys.setswitchinterval(often)
