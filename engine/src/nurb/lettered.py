"""What tells two pieces with one name apart. Print and Assemble both ask here, so "Shelf B"
on the bed is "Shelf B" in the steps. Plain, for the serve, which never loads the kernel."""

import itertools


def letter(every, alike):
    """Adds "A", "B" to the labels of what shares one and is not `alike`, in the order given."""
    labels = {}
    for one in every:
        labels.setdefault(one["label"], []).append(one)
    for label, same in labels.items():
        makes = []
        for one in same:
            make = next((make for make in makes if alike(make[0], one)), None)
            if make:
                make.append(one)
            else:
                makes.append([one])
        # Somebody can have called another piece "Shelf A" already.
        marks = (mark for mark in (f"{label} {chr(65 + n) if n < 26 else n + 1}" for n in itertools.count()) if mark not in labels)
        for make, mark in zip(makes if len(makes) > 1 else (), marks):
            for one in make:
                one["label"] = mark
