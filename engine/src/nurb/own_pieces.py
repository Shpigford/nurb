"""Is this program one that nurb wrote itself, to the letter? Some may do what nobody else's may: go online, or turn wheels.

It goes by what the text does and not by its comments, because publishing takes those out, and a project that somebody opens
from nurb.app holds the piece without them. So a mark is of `published.quiet`, and one for each version is enough."""

import functools
import hashlib


@functools.lru_cache(maxsize=256)
def mark(source):
    """What a version of a piece is known by, or None for a text that can't be read."""
    from . import published

    try:
        return hashlib.sha256(published.quiet(source).encode()).hexdigest()
    except published.Refused:
        return None


def same(one, other):
    return one == other or mark(one) is not None and mark(one) == mark(other)
