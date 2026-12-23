# nurb for Makers Progress

## Status: Phase 1 - In Progress

## Quick Reference
- Research: `docs/makers/RESEARCH.md`
- Implementation: `docs/makers/IMPLEMENTATION.md`

---

## Phase Progress

### Phase 1: How each piece is made
**Status:** In Progress
**Verified:** No

#### Tasks Completed
- [x] `made(solid, how, name, material=None)` in `making.py`. The mark rides on a copy of the solid, so it can't leak onto a print made from the same blank.
- [x] `builder.printing` is the one list of what prints. The bed, the project's print plate, copies, price, 3MF, STL and the print checks all start from it. STEP keeps the whole design.
- [x] `stats.making` tells the page how many prints there are and lists every other piece with its material, size and thickness. It is missing when nothing calls `made()`.
- [x] Assemble starts with what to cut, print, order and buy. A screw goes in once both pieces it holds are there, a caster goes on with the piece it is fixed to, and a nut comes off the end of its bolt.
- [x] The PDF has a page for each way of making, with every piece and its size.
- [x] The middle view is Make in a project with a piece that isn't printed.
- [x] `how_made`, a warning for a piece drawn in a mixed assembly that nobody will print, cut or buy.
- [x] Sharing: a part that calls `made()` is format 2. nurb before this one answers "Update nurb, then open it again."
- [x] The shared page lists what to cut, order and buy, and has no print downloads when nothing prints.
- [x] The guide's topic `ways-to-make`, with one line in the core pointing at it.
- [x] `first_part.py`, which `release.sh` runs on the signed app, makes a mixed assembly too.

#### Evidence
- **Print-only work is unchanged.** All 84 example and starter parts were built on main and on this branch: findings, stats, inspect report, pictures, 3MF, STL, STEP, bed, print plate and steps. 82 are identical byte for byte. The two with text, `name_sign` and `name_tag`, come out one of two ways from run to run on main alone, with the same triangle counts and areas. Building all 84 took 155.0 s on main and 153.2 s here.
- **The test cart.** Assemble opens with "Cut 13 panels", "Print 10 parts" and "Buy these", then 16 steps. Before, it opened with "Print these first: 66 x Piece A".
- **Real agents**, GPT-6.3 Astra at Medium and Claude Opus 5.6. "Make a cable clip for a 6 mm cable" gave a print from both, with no word about wood. "Make me a small plywood step stool with printed feet" made both read the topic and use `made()`, and both sets of steps can be followed.
- **The signed app** opened a library made by 1.43.1 with a connected printer (a made-up address and code), and showed the cart in Design, Make and Assemble.
- A second agent with no context reviewed the change and found seven bugs, all fixed with tests.

#### Decisions Made
- **Changing a piece after `made()` is refused.** The kernel keeps a piece's name on every shape made from it, so guessing took a printed cap shaped round a panel for the panel.
- **Material is said, thickness is measured.** `made()` takes no thickness, so the two can't disagree. The size is read across the biggest flat face, squared to the piece's own edges.
- **A bought piece that touches two others waits for the last one, unless its name says it sits in one** (caster, battery, hinge). See `FASTENS` and `SITS` in `instructions.py`.
- **A fixed-size copy can't be shared from a mixed part.** It would be the prints alone, without a word about the rest.
- **The topic is not in `site/can-do.json`.** `UNANNOUNCED` in `test_can_do.py` holds it back until plywood ships. Remove it there then.

#### For the next phases
- Phase 2: the guide says "use it only when the job needs it". It should turn into "use what the person has".
- Phase 3: `making.size` gives length, width and thickness, and leaves the thickness out for a piece that isn't flat. It doesn't refuse one. Sizes are in mm. Panels have names, not letters.
- Phase 3: Make already lists the panels, so the sheet is one more tab beside the plates.
- Clicking a panel in Design doesn't name it, and the strip has no tile for the panels.
- The phones show cut, ordered and bought pieces in their Hardware list, with how to get each. An iPhone still offers its share button on a part with nothing to print, and the computer answers that there is no print file.

---

### Phase 2: Tools and materials
**Status:** Not Started

### Phase 3: Plywood
**Status:** Not Started

### Phase 4: Ordered flat parts
**Status:** Not Started

### Phase 5: Laser
**Status:** Not Started

### Phase 6: Cricut, then CNC
**Status:** Not Started
