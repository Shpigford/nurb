# nurb for Makers Implementation Plan

The user approved the design and every phase on 23 December 2026. What they decided is under Decisions; where the work stands is in PROGRESS.md. Code references are to main at f48d3c47 (1.43.0 plus fixes). Python files without a folder are in `engine/src/nurb/`. Reasons, sources and the judgment are in RESEARCH.md.

## Overview
A person describes a problem and gets a plan they can build with what they own. A piece can be printed, cut from sheet, bought, or ordered. For home hobbyists and prosumers.

Three rules hold in every phase:
- **A piece with nothing said about it is printed.** Old parts and print-only projects behave exactly as they do today, down to the same files.
- **If a way of making needs its own mode, it doesn't go in.** Design, Print (or Make) and Assemble stay the only views.
- **nurb never says something is safe.** See Safety.

## Prerequisites
- A scratch library for every run: `NURB_DESKTOP_DATA`, `NURB_HOME`, `XDG_CONFIG_HOME`, and an empty `NURB_SLICER_APPLICATIONS`.
- The test example: a rolling plywood cart that GPT-6.3 Astra made in 1.43.0. 13 panels, 4 printed designs, 61 screws, 4 casters. Its source stays out of the repo. `engine/tests/test_making.py` has a small mixed assembly of its own.
- Mockups: Paper, "nurb — product design", page 89.
- The design skill before any new or reworked screen.

## Phase Summary
| | Phase | Size | Worth shipping alone? |
|---|---|---|---|
| 1 | How each piece is made | Medium | Yes. It fixes something wrong today |
| 2 | Tools and materials | Small | No. Ship it with 3 |
| 3 | Plywood | Large | Yes |
| 4 | Ordered flat parts | Small | Yes |
| 5 | Laser | Medium | Yes |
| 6 | Cricut, then CNC | Medium each | Yes |

### Where this differs from the order we were given, and why
1. **A piece says how it is made on the solid, not in `@part`.** The cart's agent put all 13 panels inside one assembly, which is the natural way to write it. A setting on `@part` would force 11 extra files. It would also turn `@part` into a decorator that takes arguments, which is one of the riskiest edits for people who only print (`registry.part`, `builder.load`).
2. **Phase 2 isn't worth shipping alone.** Without a cut list, telling nurb about a saw changes only what the chat says.
3. **Ordered flat parts come before laser.** They need one flat outline as a DXF. Laser needs that plus beam width, engraving and a list of banned materials.
4. **Cricut moves to the end.** It shares the file with laser, but it cuts thin sheet, so it helps few of the problems people bring to nurb.

The shop test is a recommended follow-up to Phase 3. It no longer holds plywood back.

---

## Phase 1: How each piece is made

### Objective
Every piece is printed, cut from sheet, bought or ordered, and Print, Assemble and the checks all know it.

### Rationale
In 1.43.0 the cart's Assemble view opens with "Print these first: 66 x Piece A", which are its screws. It starts with a caster, and step 7 is 66 screws in mid-air. Print is right only by luck: `builder.print_set` lays out what `use()` placed and drops every other shape without a word.

### What an agent writes
One new function, `made()`, that marks a solid and returns it. It works like `obstacle(solid, name)`, which agents already use.

```python
from nurb import *

@assembly
def rolling_cart():
    left = made(Pos(...) * Box(...), "sheet", "Left end", material="3/4 in plywood")
    wheel = made(caster(), "bought", "3 in swivel caster")
    screws = [made(at * screw(), "bought", "#8 × 2 in wood screw") for at in places]
    return [left, wheel, *screws, use("board_finger")]

@part
def steel_plate(thickness=4.76):
    plate = ...
    return made(plate, "ordered", "Steel plate", material="mild steel")
```

- `how` is "sheet", "bought" or "ordered". Not calling it means printed. "printed" is not a value, so there is one way to say it.
- `name` is what the person reads. `material` is needed for "sheet" and "ordered", and refused for "bought".
- **No thickness argument.** Thickness is the solid's own smallest size, so the two can't disagree.
- Same name, how, material and shape is one row with a count.

The guide gets one new topic, `topics/ways-to-make.md`, under 3,000 characters: when to pick each way, the example above, and "say why in one sentence". `topics/assemblies.md` changes one line: `obstacle()` is for what is already there, `made()` is for what the person has to get. `doctrine.md` gets one sentence pointing at the topic. The core guide is 44,728 of 60,000 characters, so there is room.

### Tasks
Engine, the mark:
- [ ] `made()` in a new `making.py`: check the arguments, set `_nurb_made` and `label` on the solid, return it. Errors name the fix, as `obstacle()` does. Export it from `__init__.py`.
- [ ] Keep the mark through a move, a copy, `add_color` and `use()`. `use()` returns a copy, so read the mark after placing (`assembly.py:329`).
- [ ] `assembly().wrapped`: keep marked solids in the scene as pieces, apart from `statics` and `instances`.
- [ ] Refuse a marked solid that is also an `obstacle()`, and a marked assembly.

Engine, what goes to the page:
- [ ] `builder.glb_with_mesh`: write `made`, `called` and `material` as **new fields** on the piece's row. Leave `name` alone. `_part_name` returns "" for these on purpose (`builder.py:380`), and a name there looks like a part that can be opened.
- [ ] `instructions.outdated`: treat a stored build without the new fields as fine when its source has no `made(`.

Engine, Print:
- [ ] `builder.print_set`: skip pieces with a mark. `engine_run._print_in_process` builds `modeled` from the same `scene.instances` and zips the two (`engine_run.py:1110-1118`). Filter both with **one shared function**, or pieces get each other's names.
- [ ] A marked part on its own has no bed: `print_set` returns nothing and Print says how it is made. `plate.items` leaves it off the project's plate.
- [ ] Leave marked parts out of price, filament and slicing: `_rough_grams`, `slice_part`, `export_part`, `export_plate`.

Engine, checks:
- [ ] `checks._run`: pick the rules after the assembly branch (`checks.py:262`). A marked part keeps `solids`, `mesh` and `object`, and skips the rest.
- [ ] `_pieces_print`: skip marked instances (`checks.py:408`).
- [ ] `propped` and `near_findings` run outside `_run`. Skip them there too.

Engine, Assemble:
- [ ] The first page has up to four groups, in this order: "Cut these.", "Print these.", "Order these.", "Buy these." With only printed pieces it says "Print these first." exactly as now.
- [ ] Use the piece's name. `_called` falls back to "Piece A" only when nothing named it.
- [ ] A bought piece that sits in two or more others is a fastener: it goes on the step that adds the last piece it touches, and never gets a step of its own. Extend `JOINS` and `_reaches`. A bought piece that touches one other goes on with it.
- [ ] `stats["assembles"]` counts marked pieces, except fasteners (`engine_run.py:277`).
- [ ] `needs` carries `how` for each row, so clients can group without guessing.

Pages:
- [ ] `AssembleView.tsx`: groups in the side list, as in the mockup "5 · Assemble, first page".
- [ ] `PrintView.tsx`: nothing new for a mixed project except "You'll also need", which now lists marked pieces.
- [ ] `next_steps.py` and `PartView.tsx`: no "Print this part" on a part that isn't printed.
- [ ] Phones: they show the engine's words and rows. Check that the groups read well. No new screens.

The middle view is called Make in a mixed project from this phase on. It lists what to cut, order, print and buy, with each piece's own size. It has no sheet layout, no cut list to download and no words about either until Phase 3 builds them. A print-only project keeps Print and sees nothing new.

### Success Criteria
For people who only print, checked first:
- For every part and assembly in `engine/examples/`, the findings, stats, print set and first Assemble page are identical before and after.
- For every example, the exported 3MF and STL have the same pieces, names and sizes before and after.
- `test_an_assembly_glb_names_only_the_parts_use_placed` passes unchanged.

For the cart, with its panels, screws and casters marked:
- Print lists board finger, label holder and lip cap, and nothing else.
- The first Assemble page lists 13 panels under "Cut these." and 61 screws under "Buy these."
- No step says "Piece" followed by a letter.
- No step adds a screw before both pieces it joins are there.
- The counts on the steps add up to the totals.
- A panel with a wall-like overhang raises no print finding.
- A printed bracket in the same assembly still raises its own.
- A steel plate marked "ordered" offers no print file and is not on the project's plate.
- A real agent run, "make me a small plywood step stool with printed feet", uses `made()` without being told to.

### How to check it
Write the "identical" checks first, against main, and save the answers. Then: `npm run check:fast -- engine tests/test_making.py`, the suites named below, the complete round on GitHub once (the label `full-round`), and the cart in the real app in a scratch library.

### Files Likely Affected
`making.py` (new), `__init__.py`, `assembly.py`, `builder.py`, `engine_run.py`, `checks.py`, `instructions.py`, `plate.py`, `next_steps.py`, `mcp_server.py`, `serve.py`, `doctrine.md`, `topics/ways-to-make.md` (new), `topics/assemblies.md`, `site/can-do.json`, `packages/workbench/src/AssembleView.tsx`, `PrintView.tsx`, `PartView.tsx`, `api.ts`, `engine/tests/test_making.py` (new), `test_assembly.py`, `test_instructions.py`, `test_print_view.py`, `test_big_assembly.py`, `test_plate.py`

### What could break for people who only print
1. The two lists that are zipped. A wrong filter gives a piece another piece's name, or drops it from the file.
2. A mark that leaks onto a printed part turns off its overhang and wall warnings without a word. Tests must cover a printed copy beside a marked one.
3. Stored builds and beds without the new fields. Missing means printed, everywhere.
4. A shared part that uses `made()` fails to build in an older nurb. The share page needs "Update nurb to open this". Decide this before Phase 1 ships.

### Platforms
Engine changes reach every platform. Workbench: build. Phones: check, no new screens.

---

## Phase 2: Tools and materials

### Objective
nurb knows what a person can use, and says why it picked a way to make each piece.

### Tasks
- [x] Store tools and sheet materials in the library, beside Hardware (`workshop.py`, `db.py`). A tool is a name and an optional blade width. A material is a name, the measured thickness and the sheet size.
- [x] A tool for the agent, `save_tools`, in the style of `save_hardware`.
- [x] A card in the chat, "What can you use for this?", with six common tools, a text box, Skip and Use these. Shown once, and only when the agent wants a way of making that the library can't answer for.
- [x] Settings: "Tools and materials", between Printers and Hardware.
- [x] The guide: use only what the person has, name the way and the reason in one sentence, and prefer the printer when both work.

### Success Criteria
- A new library that asks for a cable clip never sees the card.
- A person who asks for the cart sees it once, and not in the next project.
- Skip carries on, and the agent says what it assumed.
- A clip, a box or a stand never sends the list to the AI.
- After "I also have a jigsaw" in any chat, Settings lists a jigsaw.
- With no saw saved, a plan doesn't tell the person to use a table saw.
- Someone with only a printer who picks Skip can still get a printed design, with a plain line on what it can't do.

### Files Likely Affected
`workshop.py`, `db.py`, `serve.py`, `mcp_server.py`, `tools.json`, `topics/ways-to-make.md`, `desktop/src/Settings.tsx`, `Chat.tsx`, a new `desktop/src/ToolsSetting.tsx`

### What could break for people who only print
The card in the wrong chat. That is the whole risk. If it shows up on a phone stand, this phase failed.

### Platforms
Desktop: build. Phones: the question reads as words and the person answers in the chat, no settings page.

---

## Recommended follow-up: the shop test

Nobody has built a nurb plywood plan in a real shop. Plywood ships without waiting for this, so the checks in Phase 3 have to stand in for it.

- [ ] One of us builds something from a quarter sheet in an afternoon, using only nurb's printed sheet and Assemble. Write down each number that was wrong, each step out of order, and each thing we had to work out.
- [ ] Five hobbyists who own a saw and aren't on the team each build a thing they want. We watch and don't help.
- [ ] Give the same requests to Claude 3D Builds and AIWoodworker, and check every size by script.

One panel cut wrong because of a number nurb printed: fix the cause, and add the check that would have caught it.

---

## Phase 3: Plywood

### Objective
A cut list and a sheet layout that a person can take to the saw.

### Rationale
The agent already writes a good cut list in the chat. Nothing checks it. On the cart, a script found a cart that tipped at a 10° lean and base screws that sat under the caster plates. Neither was visible in the picture. The checked numbers are the product here, not the drawing.

This phase ships without a shop test, so **every number a person cuts to is worked out twice, by two separate paths**: once from the solid, once from the finished layout read back. The plan is refused when they differ by more than 0.1 mm. That covers each panel's length, width and thickness, each hole's place, the count of each panel, and the sum of the panels, blade widths and offcuts along every cut against the sheet.

### Tasks
- [x] `sheets.py`: for each "sheet" piece, prove it is flat and one thickness, and read its outline. Refuse one that isn't, in words the agent can act on.
- [x] Grain: `made(..., grain="long")`, which defaults to the long side. Pieces with grain never turn on the sheet.
- [x] Layout with straight cuts from edge to edge only, and a real blade width. Our own small search: cutting in thirds first, then long cuts, then lengths. `nest.py` packs shapes and can't promise that a saw can make the cuts.
- [x] Letters for panels, the same ones in Make, Assemble and the printed sheet (`lettered.py` already does this for prints).
- [x] Thickness and blade width as number boxes in Make. A change to thickness goes through the design, so every joint moves with it.
- [x] Checks for wood, in place of print checks: fits the sheet, thickness matches the person's sheet, two pieces overlap, a screw misses its panel or comes through a face, two screws meet, a strip narrower than 2 in, a piece shorter than 6 in along the cut.
- [x] A tipping check for anything on wheels or taller than it is deep, as an estimate with its guessed weights shown.
- [x] Print becomes Make when a project has a piece that isn't printed. The sheet is a tab beside the plates.
- [x] Buy list with exact names, sizes and counts, and "Copy list".
- [x] The printed sheet: one page per sheet of plywood, black on white, US Letter and A4, then the steps (`document.py`).
- [x] Sizes in inches when the person writes in inches. Shop style, 31-1/2, never "31 1/2", which reads as 311/2 in our font. Keep fractions from breaking across lines.

### Success Criteria
- The cart gives 13 panels on one sheet, and every cut runs edge to edge.
- Panels never overlap, and at least one blade width separates them, for 200 random cut lists.
- Changing 0.703 to 0.75 moves the inside panels to 30 in long, and every joint still adds up.
- A cart with the first version's short base gets a tipping warning.
- A screw placed under a caster plate gets a finding.
- A curved piece marked "sheet" is refused with a reason.
- A project with only prints still says Print, with no new tab, row or button.
- The printed sheet and the page show the same numbers.
- For the cart and 200 random projects, every printed length matches the solid it came from.
- A size put in wrong on purpose, in the solid, the layout or the printed sheet, stops the plan.
- At 1200 x 640, the whole sheet and its button are on screen.

### Files Likely Affected
`sheets.py` (new), `making.py`, `checks.py`, `engine_run.py`, `serve.py`, `instructions.py`, `document.py`, `next_steps.py`, `packages/workbench/src/PartView.tsx`, `PrintView.tsx`, a new `SheetView.tsx`, `packages/ui/src/` for inches, tests for each

### What could break for people who only print
The name of the view and the inch display. Both depend on something only a mixed project or an inch user has. Test both ways.

### Platforms
Workbench and desktop: build. Phones: Assemble with the new words, and the printed sheet as a PDF. No layout editing.

---

## Phase 4: Ordered flat parts

### Objective
When a job truly needs metal, nurb hands over the right file and a plain reason.

### When nurb suggests it
Only when none of the person's tools or materials can do the job. It says why in one sentence. It gives the best way to do it at home when there is one. It never suggests ordering because it's easier, and has no ads or paid links.

### Tasks
- [x] Flat outline to DXF, in inches or mm, true size, closed lines, holes as circles. build123d 0.15 has `ExportDXF`, so this is mostly the outline from Phase 3 plus tests.
- [x] "Order this" in Make: name, count, material, thickness, size, Download DXF.
- [x] "Print on paper", at true size with a line to measure, so a person can lay it on the real thing before they pay.
- [x] A check against published limits. Start with one rule and one date: SendCutSend asks for laser-cut holes of at least 50% of the thickness. Keep limits in one small file with the source and the day it was read. The page always says the service checks again.
- [x] One plain link to each service's front page. No prices, no order, no account.
- [ ] Later, if asked for: bent parts as STEP. SendCutSend bends 0.030 to 0.250 in and wants one solid per file. Leave bends out of the first version.

### Success Criteria
- The steel plate's DXF opens at 8 x 8 in with eight circles of the right size, read back by a second program.
- A 1/16 in hole in 3/16 in steel is flagged, with the rule and its date.
- A request for a phone stand never leads to "order".
- A person who has only a printer and asks for the steel plate also gets the way to do it at home.

### Files Likely Affected
`sheets.py`, a new `outlines.py`, `serve.py` (`EXPORTS`), `mcp_server.py`, `tools.json`, `topics/ways-to-make.md`, `packages/workbench/src/`

### What could break for people who only print
Nothing in the code path. The risk is trust: a push to spend money.

---

## Phase 5: Laser

### Objective
A file a hobby laser can cut, with parts that fit when they come off the bed.

### Tasks
- [x] Beam width per material, measured with a small fit test, as nurb does for prints (`fit_tests.py`).
- [x] SVG with cut lines moved by half the beam width, and engraving on its own layer. Testing it in a common hobby laser's own app is still to do.
- [x] Finger joints and slots that follow the measured thickness.
- [x] Curved outlines on a sheet. This can use `nest.py`, because a laser isn't limited to straight cuts.
- [x] The list of materials nurb won't make a laser file for. See Safety.

### Success Criteria
- A box with finger joints goes together by hand from one test cut, on a real hobby laser.
- PVC, vinyl and unknown plastics give no file, and nurb says why.
- The SVG opens at true size in that app.

### What could break for people who only print
Nothing. It adds a tab to projects with laser pieces.

---

## Phase 6: Cricut, then CNC

Built last, Cricut first.

- **Cricut (done):** card, vinyl, iron-on, felt, foam and thin board on a mat, with folds, as one SVG for each mat. See Phase 6a in PROGRESS.md.
- **CNC (done):** flat parts with holes and pockets at one depth, handed over as SVG. See Phase 6b in PROGRESS.md. nurb never writes toolpaths, speeds or depths per pass. Wrong ones break bits and start fires.

Embroidery and sewing stay out.

---

## Buy lists and links
Exact names, sizes and counts, and a list to copy. **No links to products.** They break, change size or go out of stock, and then nurb's plan sends someone to the wrong screw. They also look like ads. A name such as "#8 × 2 in flat head wood screw" works in any shop, in any country.

## Safety
nurb never says a design is safe, strong enough or rated. The guide already says "Never give a load rating" (`doctrine.md:129`). Keep that, and extend it to wood and metal.

| nurb | When |
|---|---|
| **Refuses**, with why in one sentence and a tested one to buy instead | A laser file for PVC, vinyl or a plastic it can't name. Speeds and toolpaths for a CNC. Anything that hangs or lifts a person or lifts a load over people: swings, lofts, climbing gear, ladders, and platforms to stand on above 20 in (500 mm). Jack stands, brake parts and other things that hold or stop a vehicle. Lifting gear. Firearms and their parts. Cribs and other sleeping places for babies. |
| **Allows, with one plain warning** | Furniture on the ground that people sit or stand on, like a bench or a low step stool. nurb names what carries the weight, and says how to try it carefully first. The warning is on the last step in Assemble and in the agent's last message. It never says it's safe or how much it holds. |
| **Warns, once, where it matters** | A strip or short piece that is awkward to hold at the saw, on that cut. Something that can tip, with the load that tips it. A plywood thickness nobody measured, before the first cut. A size it guessed. |
| **Stays silent** | General advice on goggles, dust and blade guards. Printed on every page, it teaches people to skip the warnings that matter. |

**Why 20 in.** EN 14183, the European standard for step stools, stops dome-type step stools at 500 mm (table of functional dimensions, [SIST EN 14183:2004 sample](https://cdn.standards.iteh.ai/samples/2345/df9cb834f3ba41d8922510fd168de503/SIST-EN-14183-2004.pdf)). OSHA counts a stepstool as a ladder up to 32 in ([29 CFR 1910.21](https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.21)). nurb takes the lower one. Both read through a search on 23 December 2026. The height is for standing on. A seat can be higher.

A number that rests on a guess shows the guess. "15° with an 80 lb load, my estimate", not "stable".

## Decisions

Made by the user on 23 December 2026:

- **All phases get built**, in this order: how each piece is made, tools and materials, plywood, ordered flat parts, laser, Cricut and CNC.
- **Plywood doesn't wait for a shop test.** The shop test stays a recommended follow-up, and stronger checks of every number a person cuts to make up for it.
- **The middle view is called Make in a mixed project.** Print-only projects keep Print and see nothing new.
- **An older nurb that opens a shared part made the new way** shows a clear "update nurb" message.
- **It's for home hobbyists and prosumers.** Ordering custom parts is a last resort. No embroidery or sewing.

For the smaller open decisions the user took this plan's own recommendation:

| Decision | Taken |
|---|---|
| Mark pieces with `made()` or in `@part`? | `made()`. It's how the agent already wrote the cart |
| Inches: a setting, or from how the person writes? | From how they write, with a switch in Settings. Phase 3 |
| Do the site and pitch change at Phase 1? | No. They change when plywood ships |
| Name services such as SendCutSend and OSH Cut? | Yes, as plain text and one link each, with no paid links. Phase 4 |
| Lifting, holding people, vehicles: refuse? | Refuse what hangs or lifts a person, vehicles and baby beds. Benches and step stools up to 20 in are fine, with one warning. Decided by the user on 23 December 2026 |
| Engraving in the first laser version? | Only a shallow recess in one face, because a sign needs it. Changed in Phase 5 |
| Bent parts in the first ordering version? | No |
| More than one plywood thickness in one project? | Yes, in Phase 3. A drawer needs a thin bottom, and each thickness simply gets sheets of its own |
