functions: fasten
rules: nut_slot
covers: M3 captive nuts that slide in from an edge after printing, screw access and anti-rotation

## Load a nut from the side

Use an ordinary open pocket when you can reach the back. When that face must stay closed around the screw hole, leave an edge accessible for a sliding nut. This M3 example prints on its bottom face without a pause.

```python
body = Pos(0, 0, 5) * Box(20, 20, 10)
body -= fasten((0, 0, 0), "M3", "nut", depth=10, side_entry=10)
```

The screw enters from below along +Z. Measure `side_entry` in mm from its axis to the open edge along local -Y. Rotate the placement around Z for another edge. Allow at least 4 mm of reach and 8 mm of depth. Keep the pocket floor, roof, stop and side walls intact. Leave a clear path for the nut, screw head and driver in the final assembly. Check the slot for bridging and stress where it interrupts the wall. Use `embed=True` instead only for a pause and drop-in nut.

Slide the nut flat against the stop after printing. The flats resist turning, but it can slide back out. Hold it there while starting the screw. Print a sample to test insertion and torque before relying on it.
