functions:
rules: overhang, floating, orientation
covers: which side of a part goes on the bed: the turn an orientation finding names, and reshaping a part so some side prints without support

## Print orientation

- **Model the part lying the way it prints.** The largest flat face goes down. A round thing lies on a flat side, never on its rim or a point, because a rim meets the bed along one line and everything above it hangs.
- **An `orientation` finding names a turn that needs less support.** It tries the part upside down and on each side, and gives the rotation, for example `part.rotate(Axis.Y, 90)`. Apply it before the polish pass, which leaves the edges on the bed sharp, then build again and read the findings: snaps, springs and lettering have orientations of their own.
- **When no side prints clean, shape the part so one does.** Cut a flat on a round so it lies still and starts on a face. Chamfer an edge that would otherwise leave a lip over air. Give a pin or a key that prints lying down a pointed or diamond section, so its top closes at 45 degrees instead of spanning flat. Build again, and the `orientation` finding says whether a turn now prints clean.
- **A corbel or a tilt is the remedy for what is left.** Reach for the corbel first, as the core says. A tilt is `stand()`, in `read_guide(topic="diagonal-printing")`.
- **An assembly repeats each part's support findings**, named for the part. Fix them in that part's source, in the pose the part prints in, not in the assembly.
