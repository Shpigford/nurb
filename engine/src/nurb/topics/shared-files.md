functions:
covers: parts meant to match: the shared file every part imports, its sliders, and when to extract one

## Shared files

When parts are meant to match, the geometry they must agree on lives in one shared file, imported by every part that uses it: a wall, a chamfer size, a mounting profile, the label recess. `write_shared_source` with the name `system` makes `system.py`, and a part reads it with `from system import WALL`. Before connecting repeated geometry, name the physical feature and ask the person to confirm which parts must match. Equal numbers alone mean nothing.

For existing settings, read `get_project` and send its system version and all changes together to `apply_shared_settings`. Each change has a file, a setting name and a value. Use the same tool with the current version and the returned undo ID to undo the group. Every dependent default, saved variant, fit test and assembly must build and pass its checks first. Report the specific blocker on failure. These are model checks only. They cannot prove a printed fit.

The person tunes a shared file from the project panel, so write it for them. Give each adjustable size an UPPER_CASE name bound once to a plain number at the top of the file (`CLEARANCE = 0.2  # slide fit, depth`). The panel only shows settings with an inline comment. Explain what the dimension changes in plain words. Leave EPS, EPSILON and OVERSHOOT out of the controls. A number that is the file's own business, a boolean overshoot or a tolerance, starts with an underscore (`_EPS = 1e-4`) and stays out of the panel. A name derived from others (`CHANNEL_WIDTH = POCKET_WIDTH + 2 * SIDE_CLEARANCE`) is not a slider either, because moving it would only fight the numbers it comes from.

A system is extracted, never scaffolded. Build the first two or three parts plainly, then lift what they genuinely say twice. You do not have to hunt for it: a build in a project with siblings comes back with `repeats` when this part says what another already says, naming the parts and the lines. Two parts that happen to share a number are not yet a system; two parts that would both have to change when the number changes are. The test of a real extraction is what does not use it: a part that genuinely differs keeps its own geometry, and a helper with a flag for each exception is the wrong abstraction wearing the right name.
