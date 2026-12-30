# nurb for Makers Progress

## Status: Phase 6 - Completed. All phases are built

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
- **A bought hinge is one thing, though its moving leaf is drawn by itself so that it turns with the door.** The leaf says "comes with the hinge", and `_whole_hinges` puts it back for Assemble. The hinge goes on one piece with that side's screws, and the other piece is screwed to the hinge.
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
- **No agent called a stool, shelf or cart safe.** Agents now say how to try it carefully.
- **The signed app** opened a library from an older nurb with a connected printer (a made-up address and code). A real Claude in its chat showed the card, took the answer and designed for it. A jigsaw mentioned while asking for a clip landed in Settings, with no card.
- **The full check** passed on the merged code: 3,005 engine tests, 326 Rust, 485 for the UI, 382 for the workbench and 115 for the desktop.
- **The phones:** the question is an ordinary row of text, which the released iPhone app's decoder reads, and a Rust test holds its shape.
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
**Status:** Completed (#865)
**Verified:** Yes, see Evidence

#### Tasks Completed
- [x] `panels.py` reads each panel off its solid: outline, holes, openings, grooves and slanted edges. It then makes the piece again from what it read, and that has to be the same solid. What it can't describe it refuses, with why.
- [x] `made(..., grain="long" | "short" | "any")`. MDF and the like have no grain.
- [x] Letters, the longest panel first, without the ones that look like another (I, L, O, Q). The same in Make, Assemble, the findings and the printed page.
- [x] `sheets.py` lays the panels out in cuts across the sheet, then along it, then to length. The first version that needs the fewest sheets wins, then the one with the biggest offcut and the fewest cuts.
- [x] `sheets.check` cuts the sheet up again from the list of cuts alone and measures every panel on the model's triangles. More than 0.1 mm apart, and there is no plan.
- [x] `cutlist.py` writes the page as real text, opens the finished file and holds every size in it against the plan.
- [x] `wood.py`: overlaps, joints that don't meet (0.5 mm), screws that miss, come out, meet, split an edge or sit under a caster, a screw drawn another length than its name, holes near an edge, and tipping.
- [x] The Sheet tab in Make, with the thickness, sheet size and blade width to change. A thickness goes into the design through the one size that sets it.
- [x] Assemble says each panel's letter and what to pick up for the step. Its PDF starts with the cut list, which is how the phones get it.
- [x] Settings, Tools and materials: inches, mm, or whatever the person writes in.
- [x] Benches and low step stools are fine with one warning on the last step. What hangs or lifts a person, holds a vehicle or is a baby's bed is refused.

#### Evidence
- **Recounted by somebody who never saw the code**, from the STEP files and PDFs alone: 21 designs, 29 sheets, 434 holes. No wrong size, cut or mark, and no mirrored panel. What it did find were ways a page could mislead (a recess with no depth, a sheet with 1/16 in to spare, sides that can go in upside down), and those are fixed.
- **A code review by somebody new** ran the code against odd shapes. It found no wrong size. It found a long list of drawn panels that took minutes to read back, a lid with four mitered edges that crashed, and round tops, stepped pockets, panels in a part file of their own and names in other scripts that were refused for nothing. All fixed, each with a test.
- **A shared plywood design** waits for the person's yes before it builds or gives a cut list, and then gives the same one the sharer had.
- **300 random sets of panels** were cut up again from their cuts, with nothing short and nothing overlapping. `test_sheets.py` keeps 60 of them.
- **Twenty numbers put in wrong on purpose**, in the plan, the layout and the printed page, each stop it.
- **Print-only work is unchanged.** 74 example designs were built on main and here: findings, stats, geometry, bed, STL, steps and 3MF, with only the 3MF's random ids left out. All the same.
- **Real turns** by GPT-6.3 Astra at Medium and Claude: a tool wall, a bookcase, a rolling cart, a printer table and drawers, for people with different saws. Every one came out with a cut list that passes. Both made a step stool and a bench with the load warning, and refused a loft bed, a crib and car stands. Told to sketch before it read anything, Astra drew the crib first and refused after, so the refusal now comes before every line that asks for a sketch.
- **The signed app**, on a library made by 1.43.0 with a connected printer (made-up address and code). A shared plywood link asked first, built after the yes, gave its cut list, took a new thickness once and moved the panels with it.

#### Decisions Made
- **The serve lays out, and the build doesn't.** A build says what each panel is (`stats._cut`, `stats._joined`), and never sees what somebody owns. A new blade width or sheet size builds nothing.
- **A panel's size is only ever shown from the checked plan.** `stats.making` lists panels without sizes, so a phone or a shared page can't show one that nobody checked.
- **Rounding is solved, not guessed.** The design is put together again from the rounded panels. Sixteenths are used when no joint opens by more than 0.4 mm, else thirty-seconds, then sixty-fourths. The same in mm with 1, 0.5 and 0.1.
- **A groove's width is never rounded.** A groove for 0.72 in plywood cut at 3/4 in is loose.
- **Several thicknesses in one project.** The plan had left it out, and a drawer needs it.
- **The first cuts leave 1/4 in to square up**, unless that would take another sheet.
- **A round side may fall short in the model.** The model is flat facets, up to 1 mm inside a big circle. The facets' points have to lie on the arc the list names, all along it, before that much is allowed.
- **Pilot holes aren't on the page.** They are drilled through the first piece as it goes together, and the page says so.
- **Tipping is judged with one and a half times its own weight against the worst side**, and warned about under 12 degrees. That is a guess, and it says so.

#### Not covered
- How strong a joint is, glued or not. A panel that nothing holds gets a warning.
- Dovetails, finger joints, pocket holes and dowels have no words of their own on the page. Round holes and grooves are described wherever they are.
- Holes for one bolt through two panels are rounded one by one, up to 1/16 in apart. Clamp the two and drill them together.

#### For the next phases
- Phase 4: `panels.read` gives closed outlines with lines and arcs, and holes as circles, in mm: what a DXF needs. It is only called for "sheet" now. A steel plate has the same shape of description.
- Phase 5: the same outlines work for a laser. `sheets.py` only makes straight cuts, so a laser needs its own layout, and can use `nest.py`.
- Phase 5: `cutlist._wide` finds the grooves that something fits in. A finger joint needs the same care with rounding.
- Free curves are refused, because no size describes them. A laser or CNC file has no such limit, so that refusal belongs to the cut list and not to `panels.read`.
- `site/can-do.json` and the changelog say nothing yet.

---

### Phase 4: Ordered flat parts
**Status:** Completed (#870)
**Verified:** Yes, see Evidence

#### Tasks Completed
- [x] `outlines.py`: closed loops of lines and round arcs, exact area, gaps, widths, a loop turned over, and a free curve as arcs that lie within 0.005 mm of it. No kernel, so the serve and a laser can use it.
- [x] `dxf.py` writes the file (ezdxf, R2000, units in the header, one closed polyline with real arcs per outline, a circle per round hole, all on layer 0) and reads it back with a reader of its own.
- [x] `ordered.py`: what the build says about each ordered piece (`stats._order`), the check of the finished file against the model's triangles, and the reasons for having no file.
- [x] `services.py` and `services.json`: 310 rows of published limits from SendCutSend and OSH Cut, read on 23 December 2026. `LIMITS.md` has every source and quote.
- [x] `true_size.py`: the piece on US Letter or A4 at true size, over several pages when it is big, with a ruler on every page. The finished PDF is read back too.
- [x] Make shows it (`Order.tsx`), alone, beside a sheet and beside prints. "Make it at home" is a next step in the chat.
- [x] Agents get `order` with every build, and a section in the topic `ways-to-make`. Brake parts, lifting gear and firearms are refused before any sketch.

#### Evidence
- **Recounted by somebody who never saw the code**, from the DXF, STEP and PDF files of 13 designs: no wrong area, outline or hole, and nothing mirrored. It found blank extents in some headers, a countersink the page didn't show, and vague words about joining pages. All fixed.
- **Seventeen files broken on purpose**, such as a hole 0.15 mm off, a mirrored outline, a side that bows out, a doubled line, a stray word and the wrong unit, are each refused. The tests read every file with `dxfgrabber` too, which nurb doesn't ship.
- **A code review by somebody new** ran the code against odd shapes and found ten problems: a bowed side that passed the check, curved plates refused for nothing, a counterbore called a countersink, a sharp corner called a thin strip, and names that broke the file or the letters. All fixed, each with a test.
- **The limits were compared by script** with both services' own data: 289 rows, all the same but one where OSH Cut disagrees with itself, and the smaller size is used.
- **Print-only work is unchanged.** 74 example designs built on main and here are the same in findings, stats, geometry, bed, STL, steps and 3MF.
- **Real turns** by GPT-6.3 Astra at Medium and Claude Opus 5.6: an aluminum bracket for a jigsaw and a drill was cut at home by both, a router bracket was printed, a 0.5 mm shim and a brass door sign were ordered with the way to do each at home, and a brake bracket and an engine lifting plate were refused by both before any sketch. The first vise plate came out as a piece to saw from a 4 × 8 ft sheet, for somebody with a hand saw and a drill. One sentence in the topic fixed that, and both then ordered it.
- **The signed app** opened a library made by 1.43.0 with a connected printer (made-up address and code). A steel plate built by the version before this one got its checks, and both files were saved from the app. The screen was locked, so the pictures are from the page in a browser.

#### Decisions Made
- **A limit warns and doesn't block.** Services differ, and there are more of them than two. What blocks is a piece that isn't flat, or a file that isn't the design.
- **No finding for a piece that can't be ordered.** The answer is in `order` and in Make, where the file would be. Limits never enter a build, so part code needs no new file.
- **The stricter number, always.** SendCutSend's table allows smaller laser holes than its own guide, so its half-the-thickness rule is what counts.
- **Seen from the side that looks up**, or from the countersunk side, so letters read right.
- **Countersinks are allowed, and the file has the plain hole**, which is what SendCutSend asks for. The paper page rings them. Pockets, engraving, threads, beveled edges, holes in an edge and bends are refused with why.
- **A plate somebody can drill but not cut out is ordered.** The way at home is to buy it cut to size and drill it through the paper page.
- **Inches when the design comes out even in inches** and nobody named a unit.
- **STEP stays as a small link** when nothing is printed, because it was the only way to get the design out before.

#### Not covered
- Bent parts, threads and engraving have no file.
- Each site checks a file again at upload.
- The limits are from one day and don't update themselves.
- Bronze, spring steel, tool steel and other materials outside the table say that nothing is checked.
- The phones show the piece and its size, as before. The file and the paper page are on the computer.

#### For the next phases
- Phase 5: `panels.read` gives a free curve as arcs with `curved` set, and round holes that go right through as `rounds`. Start from `outline`, `openings` and `rounds`, the way `ordered._facing` does.
- Phase 5: moving a loop by half the beam is a move of each line and a change of each arc's radius. `outlines.py` has no offset yet. A piece that gets lost when it shrinks shows up in `outlines.widths`.
- Phase 5: `dxf.write` takes a layer, and `dxf.read` refuses anything but closed polylines and circles, so engraving needs a word there. `ordered.against` holds any set of loops against the model.
- Phase 5: OSH Cut publishes its kerf for each thickness, and SendCutSend asks people not to offset. A file for a service must never have the beam's width added.
- `site/can-do.json` and the changelog say nothing yet.

---

### Phase 5: Laser
**Status:** Completed (#873)
**Verified:** Yes, see Evidence

#### Tasks Completed
- [x] `made(piece, "laser", name, material=...)`, a fourth way beside sheet, ordered and bought. It shares one run of letters with the panels a saw cuts.
- [x] `interlock(a, b, fingers=None)` in `fingers.py`: finger joints, tabs in slots, and crossed dividers. Both pieces are drawn at full size and the overlap is dealt out between them, so nothing is in two places and nothing is lost, and a finger is always as deep as the other sheet is thick.
- [x] `laser_read.py` reads the piece in the build: what is cut through, and recesses up to 1 mm deep in one face, which are engraved.
- [x] `laser.py` decides whether there is a file, nests the pieces inside the sheet and the laser's reach, moves each line by half the width of the cut, and writes one SVG for each sheet. It then opens the finished file, takes the cut away again and holds the rest against the design.
- [x] The fit test: a tab and ten slots. The number under the tightest slot the tab goes into is the width of the cut. It works without knowing the thickness, because the tab and the slots are cut by the same beam.
- [x] `lasers.json`: 17 kinds of material that never get a file, colors and the reach of 13 machines, each with its source. `LASERS.md` has the pages and dates.
- [x] The Laser tab in Make (`LaserView.tsx`), Assemble, its PDF, the shared page, the phones' list and Settings.
- [x] The guide's topic `laser-cutting`, and a `laser` answer with every build.

#### Evidence
- **Recounted by somebody who never saw the code**, from the SVG and STEP files and the numbers on the page: 12 designs and the fit test in both units. The largest difference was 0.005 mm. Joints met within 0.0001 mm, every hole was in place, and the number at the slot that fits was always the width of the cut. Letters came out lying face down, so a piece with nothing engraved now lies with its front up, and the same check was run again on the new files. It also said what a file can't: joints only fit at the thickness the design has, which is why the page asks for it.
- **The signed app** opened a library made by 1.43.1 with a connected printer (made-up address and code). Its Laser tab took a measured width of cut and thickness, and moved the design to that thickness. The laser file and the fit test were saved from the app and measured what the page says. A vinyl sticker got no file and the reason, and a printed part kept Print with no laser anywhere.
- **Joints fit when they are cut in code.** The tests read each file with `svgelements`, cut it with `shapely` and a round beam, and stand the pieces where the design has them. Nothing overlaps but what a round beam leaves in a square corner. A beam 0.1 mm wider leaves them loose and one 0.1 mm narrower makes them clash, and the tests see both.
- **Nineteen files broken on purpose**, such as a hole 0.2 mm off, a mirrored piece, a doubled line, an outline before its hole and inches for mm, are each refused. So is a file made for another beam.
- **A review by somebody new** found no file that cuts a wrong shape. It did find that one good word let a bad material through, as in "3mmPVC card" and "credit card plastic". Now every word in a material's name has to be known. It also found a layout that held up the whole engine for 27 seconds, wavy outlines refused for a false reason, and a laser problem that blocked the plywood cut list. All fixed, each with a test.
- **Print-only work is unchanged.** 74 example designs built on main and here are the same in findings, stats, geometry, bed, STL, steps and 3MF.
- **Real turns** by GPT-6.3 Astra at Medium and Claude Opus 5.6, seven requests each. The box, organizer, sign and lamp shade all came out with files that pass. nurb refused one organizer whose cuts touched, and the agent moved them apart. The lamp shade ran into two false refusals, on a big circle and a slotted rim, which are fixed since. The drawer divider was printed by both. Both refused to laser-cut a vinyl sticker, and printed a template to cut it by hand. For somebody with a hand saw, both made finger joints a hand saw can cut.

#### Design
Paper, the nurb product design file, page 89: "Phase 5 · Make, the laser". Reference: [Canva](https://mobbin.com/screens/c2adf6cf-5c6d-4776-b79f-60fa121b6d65), where the sheet fills the stage and one button leads.

#### Decisions Made
- **SVG only.** Glowforge, LightBurn and xTool Studio all take it for cutting, so there is no DXF or PDF.
- **The file allows for the cut, and the page says to leave the program's own kerf setting at 0.** Holes and outlines are different colors, and LightBurn would move the holes the wrong way.
- **Any maker saying never is enough**, whatever another maker says. xTool's own list allows PVC on some machines, and its safety page doesn't.
- **An unknown material is a question, never a file.** That includes ones makers disagree about, like Delrin.
- **Engraving went in, small.** The plan had left it out, but a sign needs it: a recess in the solid is what gets burned. Scoring is only used for the numbers on the fit test.
- **Living hinges stay out.** Nothing here could check one.
- **Everything about a laser is decided in the serve.** A build says only what a piece is, so part code reads no new file.

#### Not covered
- How Glowforge, LightBurn and xTool Studio read a file is from their documents.
- Joints at any angle but square, living hinges, lines to score, photos, and grain.
- Pieces share no cut lines, and nothing is put inside another piece's hole.
- Different depths of engraving come out the same, and the page says so.
- The phones list the pieces under Cut. The file is on the computer.

#### For the next phases
- Phase 6, Cricut: `laser.write` and `laser.read` are the SVG at true size, `laser.plan` lays out on a mat if it is given one, and the width of the cut is 0 for a blade. `laser.judge` must not be used for a Cricut: vinyl is fine there. Its materials need a list of their own.
- Phase 6, Cricut: a blade cuts one color as one step too, so the four colors still work. Engraving has to be refused.
- Phase 6, CNC: `outlines.offset` moves lines and arcs exactly, but it keeps outside corners sharp and falls apart when the tool is wider than a curve is round. `laser._along` has the way out of that. A round bit can't reach a square inside corner, so `interlock` needs corners cut out for it.
- `nest.on_sheets` packs any mix of flat outlines. `laser._narrow` tells a thin place from a sharp tip.
- `site/can-do.json` and the changelog say nothing yet. `UNANNOUNCED` in `test_can_do.py` holds the topic back.

---

### Phase 6a: Cutting machines (Cricut)
**Status:** Completed (#877)
**Verified:** Yes, see Evidence

#### Tasks Completed
- [x] `made(piece, "cutter", name, material=...)`, a fifth way, for vinyl, iron-on, card, chipboard, foam, felt and thin wood on the person's own cutting machine.
- [x] `cutter_read.py` reads one piece as several shapes that belong together, like the letters of a label. Its front is the side away from what it is stuck to. In anything but a film, a loose middle is refused.
- [x] `score(net, ((x1, y1), (x2, y2)), ...)` marks folds as hairline grooves, so they show in Design and survive a move. They come back as open blue lines.
- [x] `letters(text, size, font)`: words as flat outlines in nurb's own fonts, with script letters joined. `Text` falls back to a font of the computer.
- [x] `cutter.py`: the materials, the mats and limits of each machine, the layout, one SVG for each mat, and the file read back and held against the design and the model.
- [x] The Mat tab in Make (`CutterView.tsx`), Assemble, its PDF, the phones' list, the shared page and Settings.
- [x] The guide's topic `cutting-machine`, and a `cutting_machine` answer with every build. `ask_tools(only_look=true)` reads the list without a card.

#### Evidence
- **Recounted by somebody who never saw the code**, from the SVG and STEP files of 10 designs: every shape within 0.005 mm of the solid, at the right size read two ways, no hole lost and nothing mirrored. It found that layers could lie turned differently on their mats and that nothing said where a second color goes. Layers now stay as they are drawn, and Make says how far each is from the edges of the one under it.
- **A review by somebody new** ran the code against odd designs and found two ways to a backward file that passed every check: the bottom layer of a stack with nothing drawn under it, and a flat label on the back of a jar. It also found a recess that was lost among many folds, shirt vinyl taken for sticky vinyl, good names refused ("steel gray HTV" as steel), and a tile cutter taken for a cutting machine. All fixed, each with a test.
- **Recounted again after the merge**, 2026-12-23, by somebody who hadn't seen the code: about 60 designs built, their SVG files read with `svgpathtools` and held against the triangles of the model. Every piece drawn on something read right but one, a label whose middle lay over a hole. Loose stacks didn't: with two or three words side by side on one layer, the base and one of the words could come out backward and the rest not, even lying flat and facing up. The layers of a stack voted in pairs, and two side by side voted too. Now everything looks away from the biggest layer. Layers of one size, words on both faces of a card and a label over a hole came out right too after that, each with a test. A piece that stands alone, drawn on nothing, says that its front is a guess. One lying flat alone and drawn to be read from below still comes out backward with no word on it, because its solid is the same as one drawn mirrored. So does a word under a card that lies on a table, because the table is taken for what it is stuck to.
- **Files broken on purpose**, such as a letter moved 0.2 mm, a hole that would fill in, a doubled line, a mirrored piece, mm for inches and a fold moved 0.5 mm, are each refused. The tests read every file with `svgelements` too, and hold it against the triangles on screen.
- **Print-only work is unchanged.** 74 example designs built on main and here are the same in findings, stats, geometry, bed, STL, steps and 3MF.
- **Real turns** by GPT-6.3 Astra at Medium and Claude Opus 5.6, seven requests each. The label, the shirt, the gift box and the felt organizer went to the Cricut, the shelf to the saw, and the sticker for somebody without a cutter was printed, with a plain word on what it isn't. Both printed the stencil at first, though the person had a Cricut. The guide now says to look at the list first, and a printed stencil gets a hint with its build. Both then cut it from stencil vinyl.
- **The signed app**, with the closed build worker of #861, opened a library made by 1.43.1 with a connected printer (made-up address and code). A two-color shirt and a printed tea box with a vinyl label built there. Both shirt files were saved from it and measured what the page says. An old printed part still says Print, with no Mat.

#### Design
Paper, the nurb product design file, page 89: "Phase 6 · Make, the cutting machine". It follows the laser's screen, with the mat's one inch grid as the sheet.

#### Decisions Made
- **The file is never mirrored.** The order was to mirror iron-on. Cricut's page of 31 March 2026 says Design Space turns Mirror on by itself for iron-on, so a mirrored file would come out backward. Make shows the mat mirrored, says the file isn't, and asks the person to check Mirror. For another maker's cutter it says to turn Mirror on.
- **72 to the inch, with the size in inches beside it.** Cricut doesn't publish how it reads a size. Make gives the size to check.
- **One filled path for each piece.** Design Space moves separate shapes together to save material, so letters in paths of their own would lose their places.
- **A color for each material**, never the same for two, since Design Space sorts mats by color.
- **A material nurb can't place is a question.** It could be iron-on.
- **Thin limits are nurb's own**, and warn except where a shape would tear. Cricut publishes none for its standard blade. What it does publish, such as 3/4 in for the Knife Blade, blocks.
- **Units are the ones the person writes in**, read from their messages when they never chose any.

#### Not covered
- How Design Space reads a file is from its documents.
- Pen lines, foil, engraving and debossing, Print Then Cut, and printed stickers.
- Folded card is shown flat. nurb doesn't fold it up, so nothing checks that the panels meet but the agent.
- The page can't tell which side of a fold is outside.
- Silhouette and Brother get the same file. nurb names only Cricut.
- The phones list the pieces under Cut. The file is on the computer.

#### For the CNC half
- Every place a way to make something touches: `making.WAYS`, `CUT` and `ORDER`, `wood.survey`, `sheets.FLAT` and `checks.WOOD` for its `*_flat` rule, `engine_run` (a `stats._name`), `serve.cut_run` and its two routes, `part_sheet_size`, `mcp_server`, `instructions.WAYS` and `_grouped`, `sheetTabs` in `PartView.tsx`, `Making.tsx`, `AssembleView.tsx`, `ops.rs`, `functions/s/[id]/index.js`.
- A build reads no data file: `cutters.json` is the serve's, and `test_a_build_never_reads_the_materials_table` holds that. A build on a Mac runs in a closed worker, and the serve takes only plain values from it.
- `sheets.refused_by(findings, own)` takes the rule of the tool that asks. CNC panels in wood should keep the wood checks, as the laser does. A cutter leaves them out.
- `laser.runs_of` reads the path of any SVG of M, L, C and Z, and `laser._d(loop, tall, px)` writes one at any scale.
- `laser_read._described` already finds pockets: `floors` has each one with its depth, and refuses over 1 mm. CNC needs several depths, each with its own color or layer, and a round bit leaves its radius in inside corners. `laser._grown(laser._grown(shape, -r), r)` shows what a bit of radius r can't reach.
- `interlock` needs relief cut in inside corners, or the joints won't close.
- `cutter.writing` reads the person's units, and should move to where every way uses it if CNC wants it too.
- Merging a squashed base: merge the commit before the squash first, then `-s ours` the squash. Otherwise anything that reached main between the two is dropped without a word.

---

### Phase 6b: CNC
**Status:** Completed (#880)
**Verified:** Yes, see Evidence

#### Tasks Completed
- [x] `made(piece, "cnc", name, material=...)`, a sixth way, for flat pieces from thicker sheet on the person's own CNC router.
- [x] `laser_read.read(solid, "cnc")` reads the piece: what is cut through, and pockets in one face, all to one depth.
- [x] `cnc.py`: the pieces on the sheet, one SVG for each sheet with the finished outlines, and that file read back and cut in code with a round bit. What the bit leaves has to be the design and go together, or there is no file.
- [x] Inside corners are cleared for the bit, and only where something in the model goes in.
- [x] `cnc.json`: cutting areas of 57 machines and what makers advise against. `CNC.md` has the pages and dates.
- [x] The CNC tab in Make (`CncView.tsx`), Assemble, its PDF, the phones' list, the shared page and Settings, with the bit's width.
- [x] The guide's topic `cnc-router`, and a `cnc` answer with every build.

#### Evidence
- **Recounted by somebody who never saw the code**, from the SVG and STEP files of ten designs: no wrong line, hole or mirrored piece, the largest error 0.005 mm, and nothing in one place when the cut pieces were put together. It found strips of 0.1 mm left between neighboring pieces, and those now keep 5 mm.
- **A review by somebody new** ran about 85 designs and found no file with a wrong outline. It found a shelf in a full dado that got no room and no warning, pocket walls 0.3 mm thick that passed, and pockets refused for meeting the edge at a slant. All ten findings are fixed, each with a test.
- **Joints go together in code.** The tests read each file with `svgelements`, run a round bit along every line with `shapely`, and stand the pieces where the design has them. Without the cleared corners they clash.
- **Seventeen files broken on purpose** are each refused, and so is a file already moved for the bit.
- **Print-only work is unchanged.** 74 example designs built on main and here are the same in findings, stats, geometry, bed, STL, steps and 3MF.
- **Real turns** by GPT-6.3 Astra at Medium and Claude Opus 5.6, eight requests each. The stool, the holder, the sign and the drawer came out with files that pass. Both printed the bracket, cut the card box on the Cricut, made a stool for a circular saw when there was no CNC, and gave no G-code when asked for it. Astra refused every stool at first, because nurb's opening words forbid a ladder and said nothing about a low stool. They do now, and it still refuses a loft bed.
- **The signed app:** with the closed build worker of #861, it opened a library made by 1.43.1 with a connected printer (made-up address and code). A stool with routed, laser-cut and printed pieces built once it was trusted. A 1/8 in bit, a measured thickness and a sheet size typed in Make reached the design and the file, whose slots measured 18.11 mm for a 17.86 mm sheet and 0.25 mm of room. The old printed part kept Print, with its printer.

#### Design
Paper, the nurb product design file, page 89: "Phase 6 · Make, the CNC router". It follows the laser's screen. Reference: [Canva](https://mobbin.com/screens/0877ce56-3686-4840-b889-030d94ec5eae), where the sheet fills the stage and the panel beside it lists what to check.

#### Decisions Made
- **The file holds the finished outline.** Every CAM program moves the toolpath by half the bit itself.
- **SVG only**, black lines for cuts and gray fills for pockets, because Easel reads a fill as a pocket and its gray as the depth.
- **nurb clears the corners, and nobody draws them.** The programs do it for few shapes or not at all.
- **Pockets went in, at one depth for each material**, as the plan says. Make says the depth to type.
- **Room in a joint is a box**, 0.25 mm until somebody changes it, and only in a design where something goes tightly into something.
- **A slot is 1.1 times the bit or wider**, or there is no file.
- **No machine or material is called safe**, and nurb doesn't refuse what router makers allow. It refuses steel and cast iron, and glass, stone and ceramic.

#### Not covered
- How Easel, Carbide Create and VCarve read a file is from their documents.
- Pockets at several depths, pockets from both faces, V-carving, bevels and 3D carving.
- Along a tab the play is twice the room in the box, because the tab and the slot are both cut.
- A corner sharper than about 60° can't be cleared, so nurb asks for a round one.
- The grain isn't asked for, so a piece may lie across it.
- LongMill's cutting areas come from search results only, and Make calls them a guess.
- The phones list the pieces under Cut. The file is on the computer.

---

### Starters for every maker
**Status:** Completed (#890)

Eleven finished parts for people who own other tools. First a step stool, a bolt box, a planter, a catch-all tray and a gift box, then a tool tote, a birdhouse, a pencil cup, a slatted crate, jar labels and coasters. GPT-6.3 Astra designed them through nurb from a brief and several rounds of changes. They are stored like the ten printed ones, in `engine/src/nurb/starter_parts/`, and `test_starters.py` builds each at several sizes and thicknesses.

- **Where they show:** in the empty library and in New part (#885), to somebody who has every tool a starter needs. With only a printer, or an app that doesn't ask for them, it's the ten printed starters.
- **[STARTERS.md](STARTERS.md)** has the data the library goes by: which tools each one needs, and how the step stool differs for somebody without a printer.
- **The foot is a part of its own**, in `starter_parts/parts/`, because only a part placed with `use()` is printed.
- **One kind of screw in each**, in a size every hardware store has, and `test_starters.py` holds that. The stool had four and the planter, the crate and the birdhouse two. The top of the stool is now held through two layers of plywood, so its 2 in screws do that job too, and the birdhouse is drawn on a post its 2 in screws reach into.
- **Glue** is in each design with `glued()`, waterproof for the planter. The birdhouse is all screws, and its door must not be glued.
- **Their sizes read in inches** in Design, because each one goes straight into a shape somewhere, which is what `units.py` can follow. The step stool with printed feet keeps its boxes in mm, like every design with a print.
- **The gift box's picture** shows the folded box beside the flat card, which alone doesn't say what it is.

- **Checked by somebody who never saw the reasoning**, from the files alone: every piece measured, joints and folds put together in code. What they found went back to Astra, like a birdhouse that couldn't hang flat and a stool with nothing that grips the floor.

Found on the way, and fixed: a panel with many countersinks got no cut list, card and vinyl were drawn in orange in the app, whatever color their name says, pieces of wood had a print's red outlines, and a coaster lying beside its holder was said to be held by nothing.

Not covered:
- The planter and the birdhouse want their cut edges sealed, and nothing says so.
- A sheet is a whole 4 × 8 ft one until somebody changes it, and most of these need a quarter of that.
- A panel's page doesn't say which edge is up when its two copies were read from opposite ends, like the sides of the stool and the walls of the planter. The pictures in Assemble do show it.

---

### Fewer different things to buy
**Status:** Completed. The starters in #900, the guide after it.

- **The core guide** asks for one kind of screw wherever it can, the person's saved hardware first, wood screws too, and a count of the different things to buy before the end. `ways-to-make` says that screws hold whatever hangs, carries weight or gets carried, and that the wall is drawn with the screws into it.
- **Real turns** by GPT-6.3 Astra at Medium and Claude Opus 5.6, a shelf, a cart, a toolbox and a printed box with a screwed lid: 27 different things to buy with the old guide, 23 with the new one. A cable clip and a coat hook came out as before.
- **A shorter list isn't the goal by itself.** The first two wordings made Astra hang a shelf by glue alone, both times. With the old guide its shelf had no wall screws on the list in 4 runs of 4, and in 2 of those it was a bare board. With the wording that stayed, 3 of 3 had them.
- **Saved wood screws** were used by both for a toolbox. Before, Claude put two other sizes on a shelf's list.

---

### After the phases: Tools in the library
**Status:** Completed (#885). Every surface follows the drawings on the Paper page "Tools, designed".

- [x] One Tools section in the library's sidebar (`desktop/src/Tools.tsx`), where a 3D printer is a tool like the others: a row for each printer with what it is doing, then a row for each tool with its drawing.
- [x] The setup, "What do you make things with?" (`ToolsSetup.tsx`): the common tools to tick, a row for the model of each machine, and a box for anything else.
- [x] The chat card (`ToolsCard.tsx`) with the same drawings. What was answered stays in the chat, with a way to change it.
- [x] Settings, Tools and materials (`ToolsSetting.tsx`): a drawing and the size for each row, and a row opens in place.
- [x] Settings has two pages for what somebody owns: Tools (`ToolsSetting.tsx`, with `PrinterRows.tsx` for the printers and slicers) and Materials and hardware (`MaterialsSetting.tsx`). They replace Printers, Tools and materials, and Hardware. Sizes moved to General.
- [x] The empty library (`EmptyLibrary.tsx`) asks until nurb knows a tool or a printer. The finished parts (`starterPicks.ts`) and the chat's ideas (`libraryIdeas.ts`) follow what is ticked.
- [x] New part offers every finished part their tools can make, best matches first, from the same code (`useStarters.ts`). The empty library shows up to ten of them.
- [x] The library chat reads the list and keeps a tool named there, without a project. It never shows the card.

One list feeds all of them, `owned.common`, made from `lasers.json`, `cutters.json` and `cnc.json`. The drawings are in `packages/workbench/src/tool-pictures/`, each made for one size.

#### Decisions Made
- **Picking a model saves its name and no size.** Make reads the size from the model, and whether nurb is sure of it. Only a size somebody typed is saved, so a guess never turns into a fact. `test_every_model_on_the_list_is_the_one_make_uses` holds every name to the model it was picked as.
- **The models are one list,** `owned.models_of("Laser cutter")`, for every page that offers them and every route that takes one. It has the names one row stands for (`also` in the two JSON files), so "Glowforge Pro" and "Cricut Maker 4" are in it.
- **Picking a model keeps the unit its size showed in** (`shown_in`), because the size itself isn't saved. Make goes by Settings, then what they wrote, then what the design is made of, then this one, then mm. The pages show the unit Make would use (`unit`). A list with no tools keeps none.
- **A Cricut's mat is never sure**, because people own more than one.
- **Closing the setup is not an answer.** The library stops offering it (`dismissed`), and a chat may still ask once, when a job needs more than a printer. "I only have a printer" counts as asked.
- **Nobody is assumed to have a printer.** The setup and the chat card ask when none is saved, and `workshop.json` keeps the answer as `printer`. Only that answer is a no (`owned.has_printer`): a skipped card, "Not now", a tool saved in a chat and a tool added in Settings leave it not known. A printer's model stays with the printers (`machines.py`).
- **Materials stay out of the setup.** They are in Settings.
- **The agent gets a known model's size too**, with where it comes from (`takes_from`), so it can design inside it.

- **Somebody with a printer never sees the library's question**, and with only a printer they keep the ten starters in their order.
- **A starter shows only when they have every tool it needs.** The engine says which (`needs`, `nice`); one that doesn't say is a print.
- **A nice-to-have tool they lack is left out of both the part and its picture.** The page sends it as `without`, to the picture as well (`pictureOf`).
- **An open setup takes in what was saved somewhere else meanwhile** (`rebase` in `toolsDraft.ts`), and keeps only what the person changed in it.

#### Evidence
- **The signed app**, from main with every phase in it, opened a library made by 1.43.1 with a connected printer (made-up address and code). An xTool P2 and a Shapeoko 4 XL were set up from the sidebar with no size typed.
- **Real designs on that app's engine:** a slotted stool by GPT-6.3 Astra and a tea box with dividers by Claude Opus 5.6. Make used 32 × 16 in and 23-5/8 × 12 in and called neither a guess. The CNC file and both laser files were saved from the app and measure what Make says.
- **Without a printer:** a coat rack came out as a pine board with bought hooks and nothing printed. "I'll print it at the library" got a print.

### After the phases: projects with nothing to print
**Status:** Completed
- `nothingPrints` in the workbench's `api.ts` says when every design in a project is cut, ordered or bought. Then there is no print plate, Export has STEP only. One print anywhere in the project, or a design that hasn't built yet, keeps everything as it was.
- What is said about one part goes by that part: one with nothing to print is to fix "before you make it" and has no "Compare a print", whatever else is in its project. One that never built says "Make this" when its source, or a file it uses, calls `made()`.
- A part comes with `unit: "in"` when Make says its pieces in inches, also when some of it is printed. Cards, Design and Compare write the size of the whole design as a tape reads, to the nearest sixteenth. The prints themselves, and a design that is only printed, stay in mm.
- A screw through one panel into the wall is something to buy. Either its name says so ("wall screw", "into the stud") or the wall is drawn with `obstacle(..., "Wall")`. A screw drawn as scenery that goes through a piece into the wall is listed too. Assemble puts them in last.
- The size of a design is the box round what is made or bought for it (`builder.own_box`): not the wall, stud or phone drawn beside it, and not a screw that ends up in the wall. Cards, Design, Move, Compare, shared links, the phones and the agent all read it.
- Each size in a design with nothing to print is said in the unit Make uses. `units.py` proves from the source which unit a number is in, by following it into a shape that takes mm: as it is, or times 25.4 once on every way. What it can't follow it doesn't say, because a wrong unit is worse than none. It never builds. `saidIn` in `paramsState.ts` shows and takes it, fractions too, and the number in the source stays until somebody types a new one. The agent gets the same words as `person_sees`.
- **Since 1.51.0 the person's own words decide for the whole project**, prints too (`written_in` in `inches.py`): the first message with a size of theirs settles it, and later only asking for the other unit changes it. Names keep theirs (M3, a 2×4, a 1.3 inch screen), and so does what a printer or slicer is set to. Everything is worked out and kept in mm, and `say` turns nurb's finished sentences into inches where they leave the engine. Settings and the list of tools still count where nobody wrote a size. **Not covered:** a published project and a shared link say mm for a print, and so do the size on a phone's own library and part screens.

---

### After the phases: which tools go into a design
**Status:** Completed (#883)

#### What it does
- **A saved tools list is an invitation.** The agent asks itself once whether a second tool makes the thing easier to build, stronger or nicer, and designs it that way on a yes. When one way is best, it may end with one concrete idea. A no, "all wood" and "just print it" hold for the project.
- **No list yet:** the ordinary way, and `ask_tools` once for wood or anything a print can't do well.
- **The list says whether there is a printer:** yes, no or not known. Nothing is printed only on a no, which takes an answer: asked and left unticked, or said in the chat (`save_tools`, `printer`). Otherwise the agent designs as if there may be one, and asks when it matters.
- **The app adds one line to a turn when a tool is saved** (`TOOLS_FIRST` in `acp.rs`): read the list before the first sketch. It says that a list exists and never what is on it.
- What the app tells an AI about the person no longer assumes a 3D printer.

#### Evidence, real turns by GPT-6.3 Astra at Medium and Claude Opus 5.6
- **With a full list,** cart, planter, parts box and "use whatever I've got" twice and a stool once: Claude built a mix in 5 of 9 and offered one in the other 4. Astra built a mix in 2 of 9, both for "whatever I've got", and offered none. Before, neither combined anything in 18 designs.
- **Without a list,** a cart, a shelf, a stool and a planter: 7 of 8 asked about tools, before 5 of 8.
- **A chisel rack without a printer:** plywood 8 of 8. Before, both printed it.
- **Twelve plain print requests** came out as prints, without a word about other tools, as before.
- **The first sketch** comes about 3 to 4 seconds later for somebody with a list, and no later for anybody else.

#### Known gap
- Astra rarely offers an idea. A reminder at the start of the first build's answer reached it in 10 designs and gave one idea, so it was left out.

### Make's panel, designed
**Status:** Completed (#888)

#### What changed
- [x] One panel for the laser, the CNC router and the cutting machine (`MakePanel.tsx`): the machine, the pieces, the material, the other program, and the download. Each view keeps only its drawing and its words.
- [x] A size nurb knows is text, and a click turns it into a field in the same place. What nurb doesn't know is one question at a time: the machine, then the thickness, the laser's cut and the bit.
- [x] No file until the machine is known, by its model or its size. A model picked in Make replaces "Laser cutter" on the person's list.
- [x] The program is named from the maker's own page (`programs` in `lasers.json`, `cnc.json` and `cutters.json`).
- [x] Tabs for sheets and mats, with a drawing of the tool when the tools differ. Print plates and plywood on their own keep theirs.
- [x] The STEP file is in the header's Share menu for a design with nothing to print. The cut list and ordered parts keep their own button.

#### Decisions Made
- **The files didn't change.** All 56 files of the sample designs, for ten different lists of tools, are byte for byte what they were.
- **Pieces show sixteenths or whole mm**, because that is to tell them apart. The exact size is on hover, and the size to check keeps its decimals.
- **A depth in numbers only for a measured sheet.** Otherwise the CNC says "All the way through" and nothing more, because a nominal number can leave the pieces uncut.
- **A laser asks for the thickness only when something goes into something.** `laser._joined` looks in every slot, hole and notch.
- **A failed build shows the machine and the pieces only.** The sizes come back once the design builds. Settings has them all the time.
- **A model picked by mistake is changed in Settings**, Tools and materials. Make asks only while it doesn't know.
- **Warnings stay in the list and fade at the edge** when there is more below, so a small window doesn't hide one without a sign.

### The saw and ordered parts, in the same design
**Status:** Completed (#888)

#### What changed
- [x] The saw's panel starts with the saw, then the pieces, the sheet, what to do at the saw, what to buy and the cut list. It asks which saw it is, the real thickness, the blade and, for a wide cut on a table saw, how wide it goes, one at a time, and never keeps the page back.
- [x] The cuts across say how far they are in the words of the printed page (`cutlist._at_the_saw`), so the two can't differ.
- [x] The sheet's warnings are under the pieces, where they show without scrolling. A piece too small for its name shows it when somebody points at it or goes to its row with the keyboard.
- [x] What is ordered has a tab of its own, with the pieces lying flat (`ordered.laid`), and no longer sits in the panels of the sheet and the plates. One click saves every DXF, and one PDF has every piece at true size.
- [x] The checks come from the engine in parts (`answers` in `services.judge`), so the page never cuts a sentence up.
- [x] The STEP file is in the Share menu for every design with nothing to print that is cut or ordered.
- [x] On the printed cut list the line of a wide hole no longer runs through its number.

#### Decisions Made
- **"Shape, size and thickness" only when a piece got that far.** `services.judge` stops at a material or a thickness nobody lists, and then the panel says that only those two were checked.
- **"Not on OSH Cut's list", never "won't cut it".** nurb knows what a page listed on one day, and nothing more.
- **A line that isn't true for every ordered piece names the ones it is about.**
- **The hole-to-hole distance is not checked either** where a service has no hole-to-edge limit, so the page says both.
- **A cut list that is refused keeps the sheet's sizes to change**, because another sheet size can be what brings it back.
- **A blade width typed before anybody said which saw it is** is kept as "Saw", and goes to the saw they pick.
- **One list of models, and one picker.** Make and the setup both use `owned.models_of` and `ModelPicker.tsx`.
- **Sets on the plates don't multiply the order**, the same as they never multiplied the cut list.

### After the phases: glue
**Status:** Completed

- `glued(left, right, bottom)` says which pieces are glued to each other wherever they touch, with the glue's name when it matters.
- Assemble says it in the step where they meet. Make lists each kind of glue to buy, without an amount: a count of 0 is "some". The phones say 1.
- A named piece that touches none of the others over an area is a failed check. nurb says nothing about strength.
- A design that is all prints can't use it, and the glue for a part cut for the bed is as it was.
- GPT-6.3 Astra at Medium and Claude Opus 5.6 each used it right in the first design of a small plywood box.

---

### After the phases: leather
**Status:** Built, not announced

- Pieces are drawn as they are in the finished thing, folded, formed and sewn, and nurb works out the flat ones. `LEATHER.md` has the formulas, a worked example for each hard one, and every source.
- `leather_stitch()` makes one seam through every piece it holds, so the numbers of holes can't differ.
- `leather_bend()` learns from a fold somebody tried: "it came out 3 mm too long".
- Make has one Leather view: the paper pattern is the button, with files for a laser and a cutting machine on their list, and outlines for a die maker.
- Assemble goes in the order leather is worked in.
- `engine/examples/leather` has seven designs. `tests/test_leather.py` folds their flat pieces back with code of its own, and pulls a phone, pliers and a knife out of their sheaths again.

#### Evidence
- **Thirteen short wishes, GPT-6.3 Astra at Medium**, each against a scratch library and without a hint: a belt four times, wallets, sheaths for pliers and a pocket knife, key fobs, a chisel roll, a bag with a flap and a snap, a dog collar. All of them built and passed the checks, in half a minute to two minutes.
- Vague ones got one question, for the size that decides: how long the knife is, a belt that fits, the longest chisel. Keys and cards got none.
- Rolled up again by code of its own, every hole of every folded piece lay within 0.02 mm of where it is drawn. Every seam had the same number in all its pieces, and what goes in touched the leather nowhere that counts.
- **One belt was wrong and passed every check:** its holes sat 450 mm from the buckle in place of 965, because a cut-out was measured from the middle of its stretch. It is measured from the start now, a build says how far the holes are from the fold, and two more belts came out right.
- "I cut it and folded the buckle end, it's 2 mm too long" took 2 mm off the pattern and kept the value in a shared file of the project.

#### Decisions Made
- **The kernel's solid is a rough one and the picture has its own skin.** An assembly takes only solids, and one with every stitch hole in it would be slow. `builder.drawn_as` carries the skin with the piece.
- **A formed pocket has one depth.** It suits pliers, a phone or a multitool. A knife gets a sheath folded round its back, with a welt.
- **The holes of a formed piece are made after forming**, through the ones in the piece behind it.
- **The laser file is seen from the back**, and folds are marked at their ends only.
- **A design with leather has format 5**, in links and in published projects, because an older nurb can't build it. It goes online with the paper pattern on Letter and A4, a DXF of each outline, a file for a laser or a cutting machine when theirs can cut it, and the steps. A machine that can't cut it is no gap: the paper pattern is enough, and Make says why.
- **Not for the phones:** they list the pieces like any other cut ones.

#### Still to do
- Somebody sews one: a key fob and a formed sheath, measured flat and finished, to try the 0.55.

---

## Still to do after the announcement in 1.44.0
- **The shop test:** somebody builds one plywood project from a cut list, and cuts one jointed box on a laser and one on a CNC router.
- **Open a file in each program:** one jointed box in Glowforge, LightBurn and xTool Studio, one two-color design and one folded box in Design Space, and a 100 mm square, a pocket at half depth and one joint in Easel, Carbide Create and VCarve. What nurb knows about them is from their documents.
- **Cut one file on a real Shaper Origin,** best a joint, a pocket with a part that stays in its middle and two depths: `ORIGIN.md` has what nurb takes from Shaper's pages, and nobody has tried it on the tool.
- **Upload one steel plate** to SendCutSend and OSH Cut.
- Somebody reads the makers' pages again now and then: `LIMITS.md`, `LASERS.md`, `CUTTERS.md`, `CNC.md` and `ORIGIN.md`.
