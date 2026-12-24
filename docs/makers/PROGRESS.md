# nurb for Makers Progress

## Status: Phase 2 - Completed. Next: Phase 3

## Quick Reference
- Research: `docs/makers/RESEARCH.md`
- Implementation: `docs/makers/IMPLEMENTATION.md`

---

## Phase Progress

### Phase 1: How each piece is made
**Status:** Completed (#860)
**Verified:** Yes, see Evidence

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
**Status:** Completed (#864)
**Verified:** Yes, see Evidence

#### Tasks Completed
- [x] `owned.py` keeps the list in `workshop.json`, beside `config.toml` and readable only by its owner. Sizes are kept as the person wrote them ("1/8 in") and handed out in mm too.
- [x] `ask_tools` for the agent. It answers with the list, or puts the card on the screen the first time and never again. `save_tools` adds, changes and removes, from what people say in any chat.
- [x] The card, `ToolsCard.tsx`: eight common tools, a text box, Skip, and one button that reads "Just my printer" until something is ticked. The answer goes to the agent the way a size does, through `turn_size`.
- [x] Settings, Tools and materials, between Printers and Hardware (`ToolsSetting.tsx`).
- [x] The topic `ways-to-make` says to use what the person has. The core guide grew by 30 characters.
- [x] The phones show the question as words, and the answer is an ordinary message. The released apps need no update.

#### Evidence
- **Real agents**, GPT-6.3 Astra at Medium and Claude Opus 5.6, each against a scratch library. A cable clip and a box with a lid: neither asked. A plywood stool: both asked once and planned straight cuts for the drill and circular saw that came back. A shelf with a hand saw, and with a table saw: one straight-cut board. "I only have a printer": no card, bought boards or printed parts. A steel plate: cut by a supplier, with the holes drilled at home. "I have a sheet of 3/4 in plywood": still asked about tools.
- **No agent called a stool, shelf or cart safe.** Astra often said only that the load isn't tested, without how to try it carefully.
- **The signed app** opened a library from an older nurb with a connected printer (a made-up address and code). A real Claude in its chat showed the card, took the answer and designed for it. A jigsaw mentioned while asking for a clip landed in Settings, with no card.
- **The full check** passed on the merged code: 3,005 engine tests, 326 Rust, 485 for the UI, 382 for the workbench and 115 for the desktop.
- **The phones** were not tried. The question is an ordinary row of text, which the released iPhone app's decoder reads, and a Rust test holds its shape.
- A second agent with no context found six problems. Five are fixed; the sixth is the chat text below.

#### Design
Paper, the nurb product design file, page 89: "Phase 2 · What can you use? (as built)" and "Phase 2 · Tools and materials, changing one". References: [Unify](https://mobbin.com/screens/ca1f0060-e1ab-4ba2-98f9-6a9789f2afc4) for a question card with Skip and a text box, [QuickBooks](https://mobbin.com/screens/4f52e7e2-dedc-4e05-88ac-32f8dac30c63) for a settings row that opens in place.

#### Decisions Made
- **The list is not in `get_project`.** Hardware is, but that goes to the AI in every chat. This list goes only when the agent calls `ask_tools`.
- **Asked means shown.** Skip, an answer, words in the chat, or walking away all count, so nobody sees the card twice. Naming a material alone doesn't count: nurb still doesn't know about a saw.
- **The agent passes on what the person already said, and nurb refuses the card when there is anything.** Words in the guide weren't enough: Astra still showed it to somebody who had just written "I only have a printer".
- **One kind of card at a time.** Tools first, because they change which sizes matter.
- **What people say about their tools in a chat is in that chat.** Like the rest of the chat, it is in `nurb.db`, which a part's code can read today. So don't write anywhere that a design can't read what a person says about their tools.
- **A file, and not a `.toml`.** Builds get nurb's `.toml` settings to judge a part by, and this list isn't one. On macOS the sandbox refuses the file to a part's code.
- **A blade width over 10 mm is refused**, because people type the blade's diameter.
- **Saving the list builds nothing.** Its event is `tools`, not `workshop`, which reprices plates.

#### For the next phases
- Phase 3: the list never reaches the build worker. A check that compares a design with somebody's sheet has to get the numbers from the serve with the job, the way `answers.py` on the sandbox branch does. `owned.sizes` gives the mm.
- Phase 3: a material's `thickness` is only ever a measured one, with the day in `measured`. Missing means nobody measured it, so warn before the first cut. `blade` is the width of the cut for the layout.
- Phase 3: put its number boxes for thickness and blade width through `owned.add`, so Make, Settings and the agent agree.
- Phases 5 and 6: a laser, a Cricut and a CNC machine are already on the card, with their biggest sheet as `takes`.
- The list doesn't sync to a second computer. Hardware and printers don't either.

### Phase 3: Plywood
**Status:** Not Started

### Phase 4: Ordered flat parts
**Status:** Not Started

### Phase 5: Laser
**Status:** Not Started

### Phase 6: Cricut, then CNC
**Status:** Not Started
