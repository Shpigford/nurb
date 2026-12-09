functions: add_color, FilamentColor
covers: a part in more than one filament color: inlays, colored features, choosing a scheme

## Colors

This is step 7 of the polish pass.

**Color goes on with `add_color`, one region at a time.** A multi-color printer puts a filament on a body, never on a face, so a region in its own color is a solid: an inlay cut level into a face (a screen, a dial), or a feature that stands on the part (knobs, trim). `add_color(part, screen_color, screen)` cuts `screen` out of the part where they overlap, adds it where it stands outside, and keeps it as its own body, which the viewer shows in that color and the 3MF puts on its own filament; `add_color(part, body_color)` with no region colors everything no region claims. Declare each adjustable color as `screen_color: FilamentColor = "#1a1a1a"` so the panel shows it as swatches, and regions in the same color share one filament. Call it after the polish pass and before `add_text`, in one chain at the end of the part. An assembly shows every part it places in that part's own colors, so color the parts, not the assembly. Choose regions a person would name, and make an inlay at least 0.6mm deep, three layers, or the color shows through thin. Every extra color costs purge and time on the printer, so suggest the fewest that make the design read: two or three, and four only when the person asks. When asked to suggest colors, use what the part looks like (a retro TV reads as a cream body, dark screen, warm knobs) and name the filaments the scheme needs.
