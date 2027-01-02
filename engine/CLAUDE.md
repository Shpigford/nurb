# The engine

What every task needs is in the `CLAUDE.md` one folder up. Run everything here with `cd engine`.

## Which file does what

```
engine/src/nurb/registry.py      @part, signature introspection
engine/src/nurb/builder.py       load, build, tessellate, GLB
engine/src/nurb/sandbox.py       the walls around the build worker on macOS, Linux and Windows: closed by default, so a part reads nurb, the system and its own project, and nothing else. `walled()` is the one place that says whether there are any, `walled("program")` for the second kind (`behind`), around programs that build code for an Uno or Nano
engine/src/nurb/appcontainer.py  Windows' walls: starts a process inside them, with an identity of its own that a project's folders name while it works on it, and says once at each start whether they hold
engine/src/nurb/answers.py       what the serve takes from that worker, which part code may be speaking for: plain values, never objects, programs or paths
engine/src/nurb/checks.py        printability rules, convexity, Finding/Context, variants
engine/src/nurb/turning.py       at which turns of a hinge two bodies could meet, for its whole travel at once; motion.py cuts them with each other only there
engine/src/nurb/skin.py          a solid by the triangles of its skin, for many questions at once: whether points are inside (`checks._within`), and the base of walls.py. Never ask the kernel about one point after the other, because it goes through every face each time
engine/src/nurb/walls.py         the thinnest wall of a solid: each probe on its skin against the few triangles near it, all at once, which says what no wall there is thinner than, and only the thinnest of those measured on the exact faces. The kernel looks at every face for every question, so asking it about each probe took half a minute on a board of 1,200 faces
engine/src/nurb/compare.py       deviation from a target mesh, the ghost's numbers
engine/src/nurb/polish.py        the bisecting polish pass, and chamfer with real errors
engine/src/nurb/pegboards.py     hooks and slots for SKÅDIS, openGrid and Multiboard: the board's lattice laid over a face, and the record of what went where
engine/src/nurb/tclips.py        T-clips for SKÅDIS on that same lattice: the seats, the clip, both on the board for an assembly, and their checks. The shapes are somebody else's, to a hundredth of a mm: docs/makers/PEGBOARDS.md
engine/src/nurb/systems.py       systems, parts that share one way to fit together: `SYSTEM` in a shared file read without running it, the words `fit_at`, `room` and `room_steps`, which are an import of their own, and the switch OPEN, in systems.json, open since 1.58.0
engine/src/nurb/goes_on.py       whether a part of a system really goes on where it says, in every build: the other side at each place, on the way there and held, on triangles in some milliseconds. Its mark says which version of a fit something was made with
engine/src/nurb/fit_versions.py  which version of a fit something was made with, worked out from what went out (a file to print, a link, a published project), so nothing is counted while somebody designs and nurb never rewrites their shared file
engine/src/nurb/system_tools.py  what an agent gets for systems while they are open: check_fit, the refusal of a SYSTEM that can't be used, and the fits in get_project
engine/src/nurb/arrange.py       the picture of a whole system: one of each part on its steps, in rows on a wall, a desk, in a drawer or on a rail, or in piles. A wall has rules of its own (`_wall`): one free place at every edge, rows that hang at one height, and even gaps, with the things in the holders counted in. What a part is shown with, like the hammer in its holder, hangs there too and gets its room (`beside`), also in the public file, where the page can take it away; while only some are printed, the others are pale and empty. A bought base shows its places, and on a wall that a part only knows by its bracket those are slots. From finished builds alone, it never runs a design, stores no place and says nothing about somebody's wall. `glb` is the same for other people's eyes
engine/src/nurb/wholes.py        what the page and the agent get of it while systems are open: the picture, kept on disk, which part is where on it, what is printed, what is left to print with what it hangs on (`rest`), which pieces come with a part that is put together (`inside`, the one rule for list, plate and page), and the tool mark_printed. `public` never says what is printed
engine/src/nurb/main_things.py   what a project makes, the main thing first, for a phone's card: the page's rule (`mainThings` in whole.ts), held to it by tests/main_things.json
engine/src/nurb/goes_with.py     what a part of a system can't be used without, for everything that says it: the numbers of each saved size, `NEEDS` and the fits as `arrange.needs` reads them, the sentence, and the print file with exactly those parts
engine/src/nurb/system_start.py  the tools for somebody who starts a system of their own: offer_joints, name_system and ask_fit, there only while systems are open
engine/src/nurb/pick_joint.py    ways the pieces of a new system could hold each other, invented by the agent: built, held against each other, and drawn a little apart for the page. Only one that goes together is ever shown, and nothing is saved until somebody picks
engine/src/nurb/around.py        a thing somebody has and wants their own system around: drawn with the places where something can hold on (the tool show_base), from its sizes as they are now, measured, found or guessed. `BASE` in the shared file base.py is read without running it, nurb cuts the holes and says the numbers itself, and the hooks take their shapes from that file, so they are checked against what is on the stage
engine/src/nurb/around_ready.py  the things nurb draws from a few sizes, a panel, a bar, a rod, an edge, a crate and a drawer, so there is a picture within seconds, with the questions about each. Its hooks are in topics/around-something.md and take from it by name
engine/src/nurb/first_set.py     the first parts of such a system together, placed by what the parts say of their fits, until its test print is answered
engine/src/nurb/from_parts.py    a system out of parts that exist: nurb's one offer in a project, let through only when the marked place is the same shape on both builds, and make_system, which builds every part as it was and as it would be, saves those that keep their shape as one change with one Undo, and names the ones that don't fit
engine/src/nurb/fit_rooms.py     how much room each fit gets on somebody's own printer and in their filament, in the table `rooms` and as rooms.toml in a build; what a test print's numbers mean, held against its shape; and `as_designed`, inside which nobody's own fit exists. Whatever leaves this computer is made in there
engine/src/nurb/springs.py       serpentine, leaf, spiral and centering springs, laid out from their travel and judged by strain
engine/src/nurb/changed.py       a part that an assembly cut, joined or took apart after use(): which part it was, by the surfaces its faces still lie on, so it prints in its changed shape on its own side
engine/src/nurb/making.py        made(), which marks a piece as cut from sheet, bought or ordered, and what the page and the steps are told about it
engine/src/nurb/inches.py        which unit a person reads a project in, by their own words, and nurb's sentences said in inches on their way out: `written_in` is the one place that decides, and everything else in the engine stays in mm
engine/src/nurb/panels.py        what to cut for a flat piece, read off its solid and made again from what was read, or why nurb can't say
engine/src/nurb/buildable.py     pieces that can't be put together in any order, and one that hangs in the air: the finished thing taken apart, in each build of an assembly. It always looks at the whole design, and what it finds belongs to the design and never to how fast the computer is: no clock in it, and no number of pieces. What doesn't come off straight is told only when `native/src/locked.rs` proves that it never leaves another piece. Nobody looks for a way here, and what is neither straight nor proven isn't told. What gives way is never told, unlike `step_moves`, which says "blocked" when it only found no way
engine/src/nurb/shadows.py       whether one piece stands in another's way when it goes straight out: two depth pictures along the way answer that for the whole way at once, in microseconds (`native/src/shadows.rs`). An answer is about two pieces alone, so nobody asks twice as others come off. `tests/test_shadows.py` holds it against the exact solid
engine/src/nurb/unsaid.py        wood and bought things in a design that never calls made(), which would count as prints: a warning only when a piece also looks like a board, or is a screw that nothing prints
engine/src/nurb/wood.py          the checks for wood: panels that meet and never overlap, screws that hold, edges that don't split, and tipping
engine/src/nurb/sheets.py        the panels laid out on real sheets in cuts a saw can make, how a size is rounded and said, and `check`, which works every number out again from the model
engine/src/nurb/cutlist.py       that plan as the page for the saw, opened again and compared before anybody gets it, and as what Make shows. What is better known before the first cut (`sheets.BEFORE`) stands under the piece it is about, by the `pieces` of the finding
engine/src/nurb/outlines.py      closed loops of lines and round arcs: area, gaps, widths, and a free curve as arcs, for whatever cuts along a line
engine/src/nurb/dxf.py           those loops as a DXF, and a reader of our own that says what a finished file holds
engine/src/nurb/ordered.py       a flat piece a cutting service makes: its outline from the build, its file held against the model, and why there is none
engine/src/nurb/services.py      that piece against the limits services publish, in services.json with the day somebody read them; nurb never fetches them
engine/src/nurb/true_size.py     that piece on paper at true size, to lay on the real thing first
engine/src/nurb/fingers.py       interlock(): finger joints, tabs in slots and crossed dividers, cut from two pieces drawn at full size
engine/src/nurb/laser_read.py    a piece for the person's laser or CNC router read off its solid: what is cut through, and what is engraved or a pocket
engine/src/nurb/laser.py         which materials get no laser file, the pieces nested on the sheet, the SVG with the width of the cut allowed for, that file cut in code and held against the design, and the fit test
engine/src/nurb/lasers.json      what laser makers publish: banned materials, colors and cutting areas, with sources and the day somebody read them; nurb never fetches them
engine/src/nurb/cnc.py           pieces for a CNC router: the corners cleared for a round bit, the pieces on the sheet, the SVG of finished outlines, and that file cut in code with the bit and put together again
engine/src/nurb/cnc.json         what makers of CNC routers publish: cutting areas and what they advise against; sources in docs/makers/CNC.md; nurb never fetches them
engine/src/nurb/origin.py        the same pieces for a Shaper Origin, the router held in the hand: one SVG for each different piece, with the kind and depth of every cut, and the steps at the wood; sources in docs/makers/ORIGIN.md
engine/src/nurb/sticks.py        the USB sticks that are plugged in, and files saved on one; nothing on a stick is read to list it
engine/src/nurb/hides.py         leather: pieces drawn as they are when finished (folded, formed, sewn), one description for the picture and for the flat piece, seams with the same holes in every piece, and what goes wrong
engine/src/nurb/leather_known.py what is published about leather and its hardware; sources and what nobody publishes in docs/makers/LEATHER.md
engine/src/nurb/leather_files.py the flat pieces as a paper pattern, laser and cutting machine files (through laser.py and cutter.py) and outlines for a die maker
engine/src/nurb/leather_steps.py the steps for leather, in the order it is worked in
engine/src/nurb/cutter_read.py   a piece for the person's cutting machine (a Cricut) read off its solid, letters and all, its front worked out from what it is stuck to; and score(), the folds of a card box
engine/src/nurb/cutter.py        what each material needs, the pieces on the mat, one SVG for each mat, that file read back and held against the design, and where a second color goes on the first
engine/src/nurb/cutters.json     what makers of cutting machines publish: mats, thickness, blades, and the materials nurb knows; sources in docs/makers/CUTTERS.md; nurb never fetches them
engine/src/nurb/owned.py         the tools and sheet materials a person has, asked for once and handed to an agent only by ask_tools, and the one list of common tools and known models that the library, Settings and the chat card pick from; a build never reads it
engine/src/nurb/on_hand.py       what somebody owns, the one place that answers it: nurb's own list, or the one of another app that took its place, asked only through the app that started the engine. Its table `on_hand` never leaves this computer. The switch for all of it is in on_hand.json, which the desktop app reads too, and it is open since 1.52.0
engine/src/nurb/electronics.py   the words for electronics, an import of their own (`from nurb.electronics import *`): what a bought thing's pins are and can take, and what is wired to what
engine/src/nurb/known_parts.py   the bought parts nurb knows by name, `known("motion")`: numbers in their makers' words, pictures, true shapes and the one cable most of them share; each has a page in topics/parts and a tried program in ready/ under the same name
engine/src/nurb/circuit.py       that record read, checked and told, outside the build and without the kernel
engine/src/nurb/own_board.py     a circuit board of the person's own in a design: own_board() moves the wires between a Pico and what plugs in onto it, and the record then has it like a screw board that was bought, so every check, step and picture works as it is
engine/src/nurb/board_traces.py  its traces, found by itself on two layers: as wide as their current asks, a pump's ground never a sensor's, or an honest no with the size that would do
engine/src/nurb/board_files.py   the ZIP a manufacturer makes that board from: Gerber and holes. `saved` is the only way to it, and gives none with a fault
engine/src/nurb/board_read.py    that ZIP opened again and held against the design. It never sees how the board was laid out, and has its own geometry and its own table of the Pico, so never share one with it
engine/src/nurb/board_picture.py that board from the front and the back, drawn from its finished ZIP and from nothing else
engine/src/nurb/board_makers.py  who can make it: side by side and none marked best, a price only where a maker publishes a rule, in board_makers.json with the day somebody read it; nurb never contacts one
engine/src/nurb/board_orders.py  which of its boards somebody has a file of and which one they ordered, by revision, in the table `own_boards`
engine/src/nurb/board_page.py    what the step "Order your board" of Assemble says and shows, for `OwnBoard.tsx`: the board, its numbers to compare on a company's page, the file of an older one, and why there is none
engine/src/nurb/board_offer.py   the one time nurb offers such a board by itself: to somebody who makes several, with its price, its wait and its joints
engine/src/nurb/message_offer.py  how somebody hears that a thing can message their phone: nurb's offer in the first answer with its two buttons, the step on a thing they have, and the sentences the design and its page show. All of it goes by going_online.OPEN
engine/src/nurb/board_solder.py  the steps after the mail: the Pico into its sockets, the joints, the pins and the plugs, on pictures of that board in its company's color
engine/src/nurb/footprints.py    where each pin of a module sits on a circuit board of the person's own, from above, with its source. Never take a place from a picture in known_parts: the Pico is drawn from below there
engine/src/nurb/moving.py        things that drive: a motor between the two ends of a bridge, what may not be joined to it, and a supply that holds out when every motor is stuck. OPEN is the one switch for all of it, and only this file has it
engine/src/nurb/first_moves.py   nurb's own test for the wheels, which goes on a board before any other code of a thing that drives, and what a person saw then: kept for this board and these wires, and it changes only the names of the pins in wiring.py
engine/src/nurb/robot_stand.py   the stand such a thing gets by itself, off the underside of its finished design: printed first, and none where it could tip
engine/src/nurb/first_steps.py   the four steps of that first try in Assemble, and where on each picture its switch, its button and its wheels are; `FirstTry.tsx` goes through them, and nurb sees only the cable
engine/src/nurb/programs.py      the programs a project keeps for its boards: their names, a check of their text against the wires, and the wiring.py nurb writes; it never runs one, and `db.parts_of` never returns one
engine/src/nurb/going_online.py  what a board's program may do on the internet, by its text: only through the ready piece `online`, only to addresses the design names, and never a fetch where something moves. OPEN is the one switch for all of it, on since 1.53.1
engine/src/nurb/own_pieces.py   whether a program is one nurb wrote itself, by what it does and not by its comments, because publishing takes those out. Ask it, and never compare the texts
engine/src/nurb/consent.py       the person's yes before somebody else's program goes on a board, by hash, for every file that runs; what loads a board uses only what `consent.bundle` hands out
engine/src/nurb/part_face.py     what a bought part looks like from the front, drawn from a recipe of facts an agent writes (topics/part-faces.md), or a plain board with its names; never a maker's logo or artwork
engine/src/nurb/needed.py        what an electronics project takes, on the stage with the first answer: what they have, only when something says so, what to get, and what is in every house, each with its picture
engine/src/nurb/inside.py        the look inside a case, measured on the build's triangles: the room beside a board, where its face lies, and a way for each cable that a real one could take
engine/src/nurb/wiring_map.py    where the parts of a circuit lie on the wiring picture, and the way each wire finds, off names and holes
engine/src/nurb/wiring_picture.py  the picture of one wire: the map, and two close-ups of where it goes and where it comes from
engine/src/nurb/wiring_words.py  what a wire's step says, only in names that are printed on the parts
engine/src/nurb/wiring_desk.py   the wired boards cut out of that picture, for the step that puts the code on
engine/src/nurb/wiring_steps.py  the wires as steps of Assemble: the table before the case, cables through first, each wire checked on the real board where `board_bench` can, USB out before the next wire, water before the plug; also the picture for a wire that may be loose
engine/src/nurb/wiring_case.py   the steps once the wires are in: the box shut round its boards, then each piece where it hangs, lies or stands at the pot and the glass, in the words somebody would use
engine/src/nurb/ropes.py         how a wire lies: from its contact, as long and as thick as it is, down on what is below it, with its middle in nothing. `inside.lying` asks it for the finished thing and `wiring_case` for each step, and only once a picture is drawn, because it takes seconds. One that can't lie anywhere is left out. `lie` is kept on disk
engine/src/nurb/phone_steps.py   the steps of Assemble as a phone keeps them for the bench: one sentence, a picture, what to pick up, under names that never mean other bytes
engine/src/nurb/places.py        where somebody is in those steps, the same on this computer and on their phone: whoever moved last is right, also one who had no signal
engine/src/nurb/reach.py         whether a screwdriver gets to every screw, beside the build: what changed last comes first, what is outdated is dropped, and `read_findings` waits for the answer. It asks the steps without their pictures (`Table(drawn=False)`), and `instructions.once` keeps what two pieces are to each other until one of them changes
engine/src/nurb/seat.py          where a board goes in its box: the look into it with the empty spot marked, the same look with the board in its place, and what holds it, measured by how far it can still move
engine/src/nurb/canvas.py        flat drawings as one PDF page that PDFium draws at any size
engine/src/nurb/quotes.py        every number of a bought thing against the words its source quotes, and those words against the page
engine/src/nurb/found.py         a real product an agent looked up: the card "Is this the one?" (the tool ask_found), each size held against the words quoted for it and those against the page, what a yes writes down and what it asks to measure. A size from a page is found and provisional until somebody confirms, measures or tests it, and `unlock` keeps it from fixing a plan. Its state is in the table `found`, which is never synced
engine/src/nurb/found_photo.py   the photo on that card: fetched by nurb with pages.py's guard, drawn anew in found_reader.py, a process of its own without network and files, and kept in `found/` in nurb's home. It is somebody else's, so nothing that shares, exports, publishes or syncs may read it
engine/src/nurb/pages.py         opens those pages after a build: only links written or approved on this computer, only public https; page_text.py reads what came back in a process of its own
engine/src/nurb/weeks.py         a pretend week for a board's program: what is on its pins, whose program may run, the cases in the background, and the sentence, which only says what happened. A thing that goes online also gets each kind of network trouble, and has to do its own work just as in the ordinary week
engine/src/nurb/rooms.py         a pretend room for a program that drives: ten minutes on a floor with a wall, a hand, stuck wheels, a sensor that goes silent, weak batteries and claps, and the sentence, which only says what its motors did. `week_run.Room` is the floor
engine/src/nurb/week_run.py      one such week, in a process of its own with nothing of nurb's in it: the pretend board, the soil and the power cuts. `sandbox.confine_alone` is its wall on macOS and Linux, and on Windows it is started inside one
engine/src/nurb/board_uno.py     a program onto an Uno or Nano over its serial line: the first page last, so a cable that comes out leaves a chip that does nothing, and a note beside it by which nurb knows the board and its version again. One that runs a motor goes on only after a pretend week without a mistake (`board_link._built`)
engine/src/nurb/week_uno.cjs     the same week for an Arduino: the very bytes that go on its chip, on a pretend chip (`avr8js/`, copied unchanged) under the app's own Node, which gets no files, network or programs. It skips waiting the way the chip counts time; an engine without the app says that nobody tried the code
engine/src/nurb/week_watch.py    the eye on that process's memory, in a process of its own, for a Mac whose system holds no limit itself; only this computer's own programs run there
engine/src/nurb/motion.py        what moves and what it meets on the way: the positions checked, the marks, the size at each and the room it needs
engine/src/nurb/gaps.py          how two rigid shapes are to each other wherever one of them is moved to: overlapping, touching, close, or how far apart. Each keeps its mesh and its tree for life. Distances are measured by the compiled part (`native/src/apart.rs`), for many positions in one call on several cores, so whoever knows where things will go asks for all of it at once (`_Travel.ahead`)
engine/src/nurb/recall.py        what the kernel made once in a build, for the runs of an assembly that only say where its pieces are at another position. What only moves comes back as the same shape, and what changes is another one, so nobody has to say which is which
engine/src/nurb/held.py          what holds each bought thing and a phone in its stand: pushed in six directions and tipped round three axes against everything that is there, all of it in one finding; rests() says that something only lies there
engine/src/nurb/seats.py         ready-made holders for the boards nurb knows, both sides from one call: snap_frame() from the front, slide_in() with a stopper, snap_cover() from behind, and hold_board(), posts and a rim inside. Whatever springs in them lies in the layers of its print
engine/src/nurb/standing.py      whether the finished thing stays up where it stands, and with its arm or drawer all the way out: every piece at the least and the most it can weigh, and a finding only when it tips over with all of them
engine/src/nurb/inplace.py       print_in_place(), for the bodies of a part and for a whole assembly: the one object it prints as, and the checks for that print
engine/src/nurb/orient.py        stand(), the diagonal print stance with its bed facet, and laid(), a part turned to the side its card names
engine/src/nurb/sides.py         that side as plain vectors, for the serve, which never loads the kernel
engine/src/nurb/probe.py         what the inspect tool measures, in the rules' own units
engine/src/nurb/api.py           the vocabulary, derived from __all__ so it cannot drift
engine/src/nurb/printers.toml    shipped printer profiles, named by a project's printer.toml
engine/src/nurb/card.py          the card's AUTO block
engine/src/nurb/extract.py       duplication across sibling parts, up to alpha-equivalence
engine/src/nurb/mesh.py          import_stl(), the flat-faced meshes that can be a solid
engine/src/nurb/stepfile.py      import_step(), a STEP file as its exact solids in the file's own colors. The colors are for looks: `LOOKS` and `seen` in color.py show them, and nothing that prints asks for them
engine/src/nurb/meshpart.py      load_mesh() and Mesh, a part that stays triangles and is cut and joined with mesh booleans
engine/src/nurb/mend.py          small faults of a mesh fixed as it opens, and what may be meant left alone and said: `mended` gives back the same object for a sound mesh, and raises `Broken` with where and whether a yes would do. scans in objects.py go without it
engine/src/nurb/attached_pdf.py  a PDF from the chat: its words, and pictures of the pages with drawings. A plain dimensioned drawing stays with the reader in callouts.py; a datasheet goes to the agent, with the sizes that reader found in it
engine/src/nurb/scan.py          a mesh file measured, and described as words plus a picture for a chat attachment
engine/src/nurb/step_parts.py    a STEP file with several bodies as a part for each and an assembly that places them, made by the tool import_step_file: which bodies are exact copies, what each is called, and how many are too many
engine/src/nurb/attached.py      STEP models and SVG artwork a person brought in, read by a build worker of their own that ends after the file. The serve never opens one with the CAD kernel itself
engine/src/nurb/threemf.py       the 3MF reader, standard library only, Bambu multi-file layout included
engine/src/nurb/refit.py         one change of a system's fit for all parts (the tool change_fit), and which prints still go on, from where their places were when they were printed (`printed_fits`) and the room the fit has; what nurb doesn't know is said as that
engine/src/nurb/follow.py        a changed measurement, from the agent, a size card or "Yes, that's it": every part that reads it is built again in the background, the open one first, with one line in the chat and Undo
engine/src/nurb/measurements.py  measured(), and the refusal to guess
engine/src/nurb/failures.py      why a part did not build, in one sentence for the person; the traceback stays with the agent
engine/src/nurb/reports.py       faults in nurb or the kernel during a build, handed to the desktop's crash reports; never the person's own mistakes
engine/src/nurb/edit.py          the keyword-default rewrite behind Apply
engine/src/nurb/typed.py         a size typed on the page, saved at once on top of whatever the part is by then, and put back the same way
engine/src/nurb/saved_sizes.py   a part's saved sizes by name: made, renamed, deleted, and the small picture each has in the strip
engine/src/nurb/labels.py        a person's names for spots on a part, snapped to the surface and checked against each build
engine/src/nurb/hand.py          hand_round() and hand_hole(), what a person changed on the part by hand, and the refusal when its place is gone
engine/src/nurb/hand_plan.py     from a click to that step in the source: how the spot moves with each size, and the builds that prove it before it is saved
engine/src/nurb/text.py          add_text(), lettering in the bundled fonts in engine/src/nurb/fonts/, carried as its own body for colour
engine/src/nurb/reading.py       words that stand on their head or are mirrored once the thing is together, said only when the design shows which way is up
engine/src/nurb/installed_fonts.py  the fonts installed on this computer: found by family, one face copied out, judged before use
engine/src/nurb/drawings.py      add_artwork() and artwork(), a logo or drawing kept with the project: SVG read, PNG traced
engine/src/nurb/render.py        headless PNG through the numpy rasterizer in raster.py
engine/src/nurb/raster.py        GLB in, flat-shaded PNG out: the four views, the composite, and the PNG encoder. What is there many times is a `Repeated`: a few shapes and where each of them stands, whose corners are joined once. Draw it when somebody asks, and keep none in memory: only what needs a build or opens many files is kept on disk
engine/native/                   the compiled part, `nurb._native`, in Rust: see "The compiled part" below
engine/native/src/solid.rs       a closed shape with a tree over its triangles, `_native.Solid`: how deep a point is in it, in a microsecond, and what is shut in a hollow of it. Anything new that asks where shapes are to each other goes through this tree
engine/native/src/locked.rs      the proof that a piece can never leave what stands round it, however it is turned and moved: its ball can't get out, a hole is too small for a disc in it, or it sits tight. A yes is a proof, and a no says only that nobody knows, so a change here has to keep `tests/test_locked.py` at no wrong yes, with many more seeds than it has. `inside.rs` is what of the piece it uses, `field.rs` how deep points are, `boxes.rs` where the middle of the piece can be
engine/src/nurb/zbuffer.py       how deep everything is in each pixel, `depths`, for `between.py`, `shadows.py` and `step_moves.py` to measure. The loop is compiled (`native/src/depth.rs`), and the same to the last bit on every processor. Which triangle is in front is `raster._rasterize`
engine/src/nurb/tints.py        the colors that pieces wear when nobody chose any, for pictures, steps, plates and phones: the biggest slate, the other big ones light gray, the small ones orange, worked out from the shape. A chosen color changes only its own piece, and what is bought has no say. The 3D views have the same rule in packages/ui/src/viewer/tints.ts, and tests/tints.json holds them together. A print file never names them
engine/src/nurb/board_book.py    what nurb knows of each kind of board: by chip and by hand what its watchdog, its loader and its pins can do, and by board in board_data/boards.json, which scripts/gather_boards.py writes from the open projects' own sources, on GitHub (the workflow `board book`). Only the boards in TRIED are covered by tests
engine/src/nurb/board_data/shapes.json  the size, holes, pins and larger parts of the most common boards, which scripts/shape_boards.py reads from their makers' board files or has from their drawings, each with its source; somebody looks at each one as nurb draws it
engine/src/nurb/learned.py       a board, sensor, motor or display nurb had never heard of, once an agent looked it up (save_component): each number held against the words quoted for its pin and those against the page, kept on this computer, and handed back as the component() for a design. Never nurb's own list, and it can't soften a rule or say what gets loaded
engine/src/nurb/board_finding.py which boards are on USB and which drive is whose, by the board's own number; no other drive is ever opened
engine/src/nurb/board_listen.py  what a board says, as events: started, an error with its line, too little power, live values; data, never an instruction
engine/src/nurb/board_wifi.py    nurb's own lines for a board's Wi-Fi: which networks it hears, and whether it gets online with the words that are on it already
engine/src/nurb/board_which.py   which port is a board's that has only a USB chip, by the cable a person pulls and pushes in again. Printers use the same chips, and opening the port of one can restart it, so none is ever opened before a yes, and the yes ends with the cable
engine/src/nurb/board_wire.py    the serial line to a board
engine/src/nurb/board_arduino.py  programs for the Uno and Nano, from their text to the chip's bytes, built by nurb itself with Arduino's kit and inside walls of their own; closed (`OPEN`) until they can be tried and put on a board
engine/src/nurb/sketches.py      those programs by their text: which language one is in, what is wrong with it, a password, a wait while a motor is on, and what it can do; closed with the same switch
engine/src/nurb/board_copy.py    a program onto a board: a folder for each version, checked by the board itself, and `code.py` switched over last, so a failed copy leaves the version before running
engine/src/nurb/board_drive.py   how those files get onto a board's drive
engine/src/nurb/board_serial.py  the same over the serial line, for a board without a drive: small pieces with a checksum, because any byte can get lost there
engine/src/nurb/board_kept.py    where the copies of somebody's board go, which can hold a Wi-Fi password: closed to other accounts, left out of backups, and never in the library
engine/src/nurb/board_update.py  CircuitPython onto a board that has none or an old one, through its loader, with a copy of what was there; the maker's files by hash
engine/src/nurb/board_esp.py     CircuitPython onto an ESP32 over its serial line, with espflash: the chip has to fit and not be locked, and all of its memory is kept first
engine/src/nurb/board_press.py   hold BOOT, press RST: sees on the list of ports when somebody did that on an ESP32-S2 or S3, and what to say when it only started again. It opens only a port that came while they pressed
engine/src/nurb/board_drivers.py CircuitPython's own drivers, which a program just imports: which others each needs and what it may do, from board_data/drivers.json, and its files out of the maker's bundle, known by hash. They lie in a folder of their own on the board
engine/src/nurb/board_tools.py   what nurb fetches for a board from its maker, files and programs, each by its hash, and how it runs such a program
engine/src/nurb/board_link.py    the board on the desk: its state for the page, live values, and the one way code gets onto it, from `consent.bundle` alone
engine/src/nurb/board_story.py   what a board told lately: the curve, the last things that happened, and the two that nurb writes in the chat
engine/src/nurb/board_versions.py  which versions of its code a board has had, and which really ran there: for the one press back to the one that worked, in History and on the board at once
engine/src/nurb/own_words.py     a project's own sentences for what its board says, from runs(): what they may be, and their numbers filled in; shown as the project's words and never as nurb's
engine/src/nurb/board_bench.py   testing one wire on the real board: nurb's own lines, a motor for a second at most, a servo held at its arm's angle while a person puts the arm on, and what a reading means
engine/src/nurb/private_line.py  the line from the app to the engine it started, for what only a person may do: what a press would do, a ticket for exactly that, and the words somebody typed for it; no route, tool or page has another way to it
engine/src/nurb/wifi_words.py    what nurb's modal says when a thing goes on somebody's Wi-Fi, one screen for each case, and only what a board can know
engine/src/nurb/board_online.py  those screens in their turn, from the window onto the board and off it again: what a press is for as one whole, and the only way to a program with private words
engine/src/nurb/when_used.py     what build123d and trimesh load that hardly a build needs, kept out of the start: a stand-in for scipy, IPython, ezdxf and the kernel's file formats, which fetches the real one the first time it is used. A new one goes in its two lists
engine/src/nurb/progress.py      what the engine is busy with, piece by piece, for a page that waits
engine/src/nurb/built_parts.py   every part as its build left it, kept on disk with its triangles and findings, so a cold engine starts warm and a plate or an assembly begins with solids that are there
engine/src/nurb/crew.py          the helper processes that make an assembly's missing parts side by side, and how many of them, and of those that build whole parts, this computer has room for
engine/src/nurb/with_engine.py   how every such process of nurb's own is started, so that it ends when the engine does, also in the middle of a cut that holds Python up. `start` or `run` it there, and never with `subprocess` alone. No process only draws: a picture takes some hundredths of a second, and a process longer than that to start
engine/src/nurb/saved_beds.py    a part's Print view kept on disk, so a second visit is instant after a restart too
engine/src/nurb/slicing.py       the handoff to an installed slicer, and the two numbers back
engine/src/nurb/fine.py          the small pieces whose letters a finer nozzle draws cleanly, on a plate of their own with that nozzle's presets
engine/src/nurb/toolpaths.py     a small picture of what a nozzle will really draw, from a slicer's own file, for the offer of a finer nozzle
engine/src/nurb/nest.py          as many copies of one part as a bed holds: the outline, the bed's usable area, the search and its plates; and different flat pieces on as few sheets as it finds
engine/src/nurb/tower.py         how big the tower gets that a slicer purges the last color into, off its own presets, so its place is off the bed before anything is laid out
engine/src/nurb/nest_search.py   the nesting solver in a process of its own, because nothing else can stop it
engine/src/nurb/only_a_test.py   what a test may never touch, refused by nurb itself however the test was started: somebody's own settings folder, a printer on the network, an installed slicer
engine/src/nurb/opc.py           OrcaSlicer 2.5's packed vendor profiles, unpacked into scratch as the JSON tree slicing reads
engine/src/nurb/project_files.py every file of a design from one build, each saying what it is for and what it assumes, and what has none with its reason; Make, Assemble and Export save theirs through the same functions
engine/src/nurb/project_pages.py the shopping list and the whole wiring as pages to print, and as plain data for a page on a screen
engine/src/nurb/project_plan.py  the same plan for a page on a screen: what it takes, cuts, prints, steps and wires as words and numbers, with a clear picture beside each
engine/src/nurb/share.py         a part as a public link on nurb.app (NURB_SHARE_HOST overrides it), and a shared link back into the library. What a part was opened from is in the table `origins`, one record for each part (`db.origin_of`), for the credit
engine/src/nurb/published.py     a published project as a list and its files: written, read, and refused with a reason; docs/people/PROTOCOL.md is its contract with the site
engine/src/nurb/publish_desk.py  what the publish screen works with: the files kept while somebody types, their words and photos on disk, and the last question over the private line
engine/src/nurb/finished.py      what somebody made for real, all steps done or its print finished, and that nurb asks about it once for a project
engine/src/nurb/others.py        other people's published projects: finding one by the tools and words that never leave this computer, its plan and pictures, and the copy that Open makes
engine/src/nurb/plain.py         which code of a published design is plain, so that it can open with one click, and on which systems it does: a list of what is allowed, read off the code without running it; when something common and harmless asks, widen it here The names a star import brings are in plain_words.json, because asking nurb itself loads the CAD kernel, and the serve never does; after a new word run `npm run py -- scripts/plain_words.py`
engine/src/nurb/published_plan.py  its plan.json, how to make the thing as words, numbers and pictures for the project page: what may be in it, and that the pictures fit
engine/src/nurb/system_desk.py   a whole system on its way out: which parts go and why one can't, what somebody needs first, the words, each part made ready, and `system_links`, which remembers whose system a project is or makes parts for
engine/src/nurb/system_texts.py  the text under each part of a system: the part's own `about`, which of them nurb wrote and nobody has read (`unseen`), what the person's AI gets to write them, in portions and without addresses, and what is public now, so that another text alone counts as changed
engine/src/nurb/stand_ins.py     what goes in the parts of a system, drawn for the pictures: which are shown empty, and the tool draw_in_use, which saves all of them as one change with one Undo and nothing while one would print differently. Its line in the chat is the one of `from_parts`
engine/src/nurb/system_sending.py  the one yes for all of it, and sending it project by project from what the yes wrote to disk, so it goes on after nurb was closed and nothing is there twice
engine/src/nurb/system_open.py   somebody's published system in the library: all of it, or only what a part of one's own for it needs
engine/src/nurb/system_routes.py  what the screen that publishes a system asks for, under `/api/projects/{id}/publishing`
engine/src/nurb/joining.py       public systems where somebody makes something: the list of them, which one they seem to have by what they say ("42 mm squares"), and what others made already. All of it is compared here, so the site never hears a word of a chat, and `joining.json` remembers what was answered
engine/src/nurb/system_joined.py a part for somebody else's system: `stands_out`, the one place that says when its page has to be seen before the yes, and `renew`, which takes over a fit they changed
engine/src/nurb/system_on.py     a system of one's own that stands on somebody else's: their shared file as base_cobble.py, what nurb writes into `base`, and the credit
engine/src/nurb/published_system.py  what that list says of systems: `system`, with what somebody needs first, and `for` in the list of a part
engine/src/nurb/packing.py       a design packed as that: every file, what goes along and what stays at home, photos made small and without a place, and the way to the site and back through whoever holds the session
engine/src/nurb/print_sizes.py   the saved sizes of a part of a system as print files of their own, each built and judged like the part, ten at most
engine/src/nurb/back.py          which side of a design is against the wall, off its screws, its slots or hooks, or a flat back, for `in_use`; None when nothing is sure. Some ms, so nobody keeps it, and the picture of a whole system never asks
engine/src/nurb/part_names.py    what a part is called where a person reads it: the title they typed, or the line `TITLE` in its design, or its file name in plain words and never in another order
engine/src/nurb/in_use.py        a design the way it is used: the line `IN_USE` in its code, which way that stands it up, its bit of wall or desk, what is gray, cut off or see-through. Every picture, the project page and the app's 3D view go by it, and no print does; view/model.js of the site draws what it writes into the GLB
engine/src/nurb/light_view.py    the 3D view of a published project made lighter when a mesh of a million triangles would make it too large for a phone
engine/src/nurb/og.py            the link card a shared part shows when its link is pasted somewhere
engine/src/nurb/starters.py      the finished parts New part offers, from starter_parts/, each with its picture, and the ones for other tools with what each needs
engine/src/nurb/pdfium.py        one thread at a time in the library that draws and reads pages, because two at once end the whole process
engine/src/nurb/letterhead.py    what every printed page has in common: its type, and nurb's mark with a link to nurb.app; a new kind of page takes both from here
engine/src/nurb/document.py      pages with pictures of parts as a PDF, for export_document and for instructions.py
engine/src/nurb/lettered.py      "Shelf A" and "Shelf B" for two prints with one name, the same in Print and Assemble
engine/src/nurb/instructions.py  assembly steps from a build alone, for the Assemble view and its PDF: the order, the way each part goes on, what holds it. Nothing goes into empty air (`_held`): a piece waits until something is there that it touches, and what holds pieces together comes right after them. A design from before `made()` doesn't say what is bought, so its screws, nuts and dowels are known by their shape (`_holds_by_shape`), keep the names of pieces, and follow the same rules. Pieces that are glued or screwed to each other and to nothing else, like a lid and its lip, are built by themselves and go on last (`_by_itself`), what is shut in goes in before that (`_shut_in`), and when something has no way in or lies on a screw too early, `_order` asks again with each piece by itself. What the steps measure goes through `once`, and the serve keeps those answers on disk (`recall`, `remembered`), because a design of forty pieces took half a minute after each restart; anything new that takes long there goes through it too, with plain values. In a large design a process of its own does the measuring (`step_moves.measured`), so the engine stays free for the chat
engine/src/nurb/step_moves.py    how the pieces of each step move, for a page to play: which one, on which way, from which side to look, and what goes pale meanwhile. Worked out in a process of its own that goes before nobody (`beside`), with two cores and only once a page asks, because Python stands still while solids are cut, and kept on disk; a step nurb isn't sure of says why, and its pieces appear in their places, and so does one at whose end something hangs in the air (`_hanging`). A page hears of all steps at once and then of each way as it is found (`so_far`). The step somebody is at is looked at first (`open_at`). nurb's own wires never move: each step says which lie there meanwhile and which afterwards (`_Lines`)
engine/src/nurb/between.py       what two pieces are to each other, which takes most of the time of a large design's steps: its answers are kept on disk over an update, for as long as this file and `zbuffer.py` stay as they are, so nothing else of nurb's is used in either
engine/src/nurb/kept_answers.py  those answers on disk, and how wires lie and pieces get in, each named by the files that work it out (`code`) and by all it is asked with (`named`), never by nurb's version: people get an update nearly every day. A file that gets a say in one of them is named there too, and `tests/test_kept_answers.py` says when one is missing
engine/src/nurb/way_in.py        the way a piece gets into its place without going through anything: found backward from its place, straight, round a corner, turned or tilted, with real solids, springs that bend and threads at their pitch. What is refused here is never shown
engine/src/nurb/alike.py         alike pieces of those steps in one step, and small assemblies built alike told once; which steps somebody would do in one go is decided there and nowhere else
engine/src/nurb/doctrine.md      the doctrine itself, shipped in the package
engine/src/nurb/topics/          one feature's how-to per file, read with read_guide(topic=...)
engine/src/nurb/serve.py         HTTP, websocket and MCP on one port, the one process that owns the database
engine/src/nurb/mcp_server.py    the tool dispatcher: tools.json is the contract, this is its only implementation
engine/src/nurb/tools.json       the tool contract an agent sees
engine/src/nurb/db.py            the SQLite store: projects, parts, revisions, build runs
engine/src/nurb/sync.py          the library kept the same across a person's computers, through a folder they already sync
engine/src/nurb/materialize.py   rows written back out as the folder the engine can build
engine/src/nurb/folder.py        import_folder and checkout, the two doors between a folder and the store
engine/src/nurb/chat_repair.py   chats that 1.34 to 1.43.1 split in two: the reply moved back to its part, and which old session the app gives back
engine/src/nurb/library_story.py  the library chat's words about a part, copied into that part's own chat
engine/src/nurb/sketch.py        the rough shape an agent draws while it plans: checked, held in memory, and a still picture for the phones
engine/src/nurb/showing.py       what an agent points at on the stage: held against the build on screen, sent to the open pages, never stored
engine/src/nurb/next_steps.py    what to do next with a part, picked from its build for the chat and the phones
engine/src/nurb/guide.py         doctrine, vocabulary and kernel notes as the one document a model reads
engine/src/nurb/workbench/       the built workbench page, from packages/workbench
engine/examples/notch/           the real parts, which are also the calibration set
engine/examples/cobble/          an invented system: tiles that lock, and things that stand in them. Every fit in it is checked, and it prints without support
engine/tests/test_notch_fit.py   the hanging interface, asserted for every configuration
engine/tests/                    rules and examples, both cases per rule
```

## How builds are kept

A change to an assembly costs only what it changed. Its positions cost little too: its own lines run again for each one, and `recall` hands back every cut and round edge that was made from the same things, moved where they moved. A run that looks at which object is which, or that fails, is done again without that, so a new step of the kernel may be added there only if it is told everything its result depends on (`recall._told`). The worker keeps each piece's triangles, its print findings and what each hinge met, keyed by the OCCT shape itself, which a change replaces (`builder._facets`, `checks.kept`, `checks.once`, `assembly._walked`), and Print, estimates and files start from the build that was checked (`engine_run._whole`). Every build of a part at its own sizes also writes its solid down (`engine_run._built_now`), and the plate and the assemblies start from that in any worker, so their code never runs twice for the same design. Files for CAD don't: the kernel moves a number in its last place as it reads, and a STEP file would say the same shape in other words. So the triangles of the print file are written along with the solid, made from the original. `tests/test_big_assembly.py` holds that what is kept answers exactly as starting over does, so a new cache goes in that test's `forget`. `built_parts` writes the pieces to disk after each build, so none of this is lost when the app restarts. A piece is known by what it says, by every file its code can read (`assembly._unread`; work on many parts reads the folder once, `assembly.looking_once`), and never by the folder it was built in, so the copy of a project that a size is checked in starts from the same pieces; only what names its files, a nested assembly or a scan, stays with its folder. Each project has its own worker and its own line for it (`engine_run._in_line`), so nothing in one project waits for another, and what nurb builds by itself (`own_work`) steps aside for what somebody asked for. Several missing parts of one assembly are made side by side: a dry run of the assembly lists them (`assembly._missing`), and a few helper processes and the worker take one at a time (`crew.py`), each written to `built_parts` and read back, so a helper that dies costs time and never changes a result. A helper works in a copy of the folder (`crew.Copy`), because the next build writes the real one anew while it may still read it. On Windows it isn't even let into the real one (`_EngineWorker.helper`): to change who may read a folder opens every folder in it, and Windows then deletes none of them. So the folders that are needed again stay when a project is written out, and whatever nurb replaces, renames or deletes goes through `platform_support.patiently`, because a virus scanner holds things for a moment too. How many there are follows from the cores and the memory that is free at that moment (`crew.size`), and nothing is got ready ahead of time when memory is tight (`crew.TIGHT`). Many parts that nurb builds by itself, like after an update or a change to a shared file, are built side by side too, whole and one core each (`serve.Ahead`, `engine_run.beside`): a cut on all cores takes a third more of the processor and comes back little sooner. Those helpers never touch a project's own worker, so what somebody asks for doesn't wait for them, and each keeps its own copy of the project until something in it changes. An assembly somebody opens is got ready ahead of time at the lowest priority (`engine_run.warm_open`; on Linux only the helpers are lowered, because an ordinary user can't raise a process again), because after an update nothing that an older nurb kept counts. What that build finds is also shown, when an older nurb had said something else of the same design (`engine_run._say_again`): as a build of its own with the old one's time, price and picture, so nothing looks changed but the findings. Work that can take over a second says what it is on with `progress.say`, one piece at a time, and the page shows it.

The build is nearly all of the loop. Tessellation used to look like the larger half at 620ms, and almost all of that was one pathological iterator in build123d rather than any geometry; `builder._triangulate` reads the same triangles by index in 30ms. Write a continuous dimension as a float (`chamfer_size=1.0`) and a count as an int (`bracket_count=4`): the viewer reads the type of the default to decide whether that parameter is a size a person types over (`isLength` in `paramsState.ts`, `units.is_size` in the engine) or something they ask for in the chat.

## Rules

### Never port Fusion scaffolding

Notch's Fusion timelines contain constructions that exist only to work around a stateful CAD kernel: `ChannelTool`, the 16-lobe comb, `CombWeb`, `JoinComb`, fixed over-counts, derive links. In code these are a `for` loop and an `import`. Porting them imports accidental complexity into a system that never had the problem.

What does survive is physics: the print doctrine, sliver thresholds, chamfer sizing limits, and chamfer ordering effects.

### Prefer `new_edges` over geometric selectors for chamfers

Each chamfer changes topology, so selectors resolved against pristine geometry drift once an earlier chamfer runs. `new_edges(before, combined=after)` returns exactly the edges an operation created and sidesteps the problem. It is the algebra-mode equivalent of a builder's `Select.LAST`. Reach for it before falling back on strict operation ordering.

### Two chamfered edges need room between them

More than `2 * chamfer_size` of face, or OCCT fails with `BRep_API: command not done`. This is the analogue of Fusion's `ASM_BL_NO_MATE` and it is the single most common way a part stops building. The trap: every edge chamfers fine on its own and only the batch fails, so testing them one at a time reports that nothing is wrong. Bisect the set.

### Nobody has to start with a system, and somebody may

Notch did not begin as a system; `block_width = 25.4` exists because a real wall got measured after parts existed. Guessing what is shared before you know propagates the wrong abstraction. So for parts that came first the tool is `extract`. Somebody who wants a system of their own from the start writes down only how it goes together (`SYSTEM`), and the parts say where they use it.

It reports and does not rewrite, because choosing which free names become parameters and what the function is called are judgements about what the thing *is*, and noticing is the only mechanical part. Run over the finished port it found `system.slab()` in six files at once. **The test of a real extraction is what does not use it**: three parts still build their own plate, because they genuinely differ, and a helper with a flag for each of them would have been the wrong abstraction wearing the right name.

### Generated files stay nearly empty

Scaffolders traditionally emit commented placeholder blocks. That is fine for humans skimming and actively bad for an agent, where it is context to read past. A new part is a working part and a card with headings only.

## The compiled part

`engine/native/` is one small Rust library, `nurb._native`, for loops over pixels, triangles and points that numpy can't do fast. There is no second version of them in Python, because two versions drift apart.

`uv sync` and `uv run` build it into `src/nurb/`, the first time in 15 seconds, and again only after a change to its files. Somebody without Rust gets it for the build, from maturin. `npm run py`, `npm run look` and `check:changed` look after it too, but the Python in `.venv` started by hand takes what is there. The wheel in the app holds the finished library for one system, made by `desktop/scripts/stage.mjs`, and on a Mac release `sign_wheel.py` signs it.

To add a function:

1. Write the loop in a file of its own in `native/src/`, as plain safe Rust on slices. The file can't have the name of a Python function or class (`depths` is in `depth.rs`). An index past the end stops with an error in Python, so it can't read beside an array.
2. Add it to `native/src/lib.rs`, a few lines: `border::shape` checks the sides, the types are in its signature, and the loop runs without the GIL, so threads of Python run side by side. All `unsafe` stays in `border.rs`. Check every index that comes from Python once against the length it points into, and say in the error which argument is wrong.
3. Call it as `_native.<name>` from the module that needs it, with arrays in one piece (`np.ascontiguousarray`).
4. Put what it must refuse into `tests/test_native.py`, and what it must answer beside the tests of that module.

An answer of it that is kept on disk has to know which version it came from: `_native.SOURCES` names that, and `kept_answers.code` takes it in for every file that uses `_native`. It runs on each 64-bit processor nurb does, so anything beyond the basic instructions is chosen at run time (`is_x86_feature_detected!`). Everybody gets the same numbers: additions, multiplications, divisions, roots and roundings of 64-bit numbers are the same to the last bit on every processor as long as their order is written down, and Rust never changes it. Sines, arc cosines and powers come from the system and aren't, so keep them out of what is compared or kept. Where an edge lies exactly between two pixels the last digit would decide, so `scene.rs` puts every corner on a fine grid. Long work on one picture goes through `hands::share`, which gives the same answer with any number of cores. A test can hold a checksum of the answer, as `test_native.py` does for `depths`. A new crate is a new dependency, with the same question as one of Python's.

## What the package promises

- **Public API is `engine/src/nurb/__init__.py`.** Anything exported there is a promise. Everything else is internal and free to change. Keep the surface small.
- **Dependencies are a cost.** Nine right now: build123d, manifold3d, mcp, pillow, pypdfium2, pyserial, spyrrow, trimesh, websockets. manifold3d is there because editing a downloaded mesh as it is needs mesh booleans, and converting a dense mesh to a solid costs a minute a save. spyrrow is there because filling a plate with nested copies is a research-grade packing problem, and its solver is compiled Rust. pyserial is there because talking to a board over USB differs on each system, and it is pure Python with nothing to compile. Adding a tenth needs a reason that survives being asked out loud.
- **Watch the transitive license surface.** build123d is Apache-2.0, but it pulls nanocct, whose wheel bundles OCCT native libraries under LGPL-2.1-with-exception. That is fine while we dynamically link and do not redistribute them. It stops being automatic if nurb is ever bundled into a single-file binary, which would require shipping the OCCT license and keeping the library replaceable. Attribution lives in `THIRD-PARTY.md`.
- **Errors are the interface.** Most users will meet this tool through a failure. Tracebacks get trimmed to the user's own file; messages say what went wrong and what to do, never just "invalid input".
- **The doctrine ships in the package**, reached by an agent through the `read_guide` tool. One source of truth, assembled at call time so an upgrade cannot leave a stale copy teaching the wrong rules.
- **A new feature's how-to goes in a topic file, not doctrine.md.** `doctrine.md` is the core: only what every part needs before its first build, under 60k characters. Everything else is a topic in `engine/src/nurb/topics/<slug>.md`, claimed one of two ways. Its `functions:` line names the helpers it documents, so the vocabulary points the agent there before it writes a part. Its `rules:` line names the checks whose findings it answers, so a build that reports one returns `guides` pointing at the topic. A new print rule ships as a check plus the topic that answers it, and the core does not grow.
- **The workbench works offline.** Everything it *needs* is local: three.js and the fonts are bundled into `engine/src/nurb/workbench/` by the workbench build, because a CAD tool that needs a CDN is broken on a plane. Anything new the workbench imports is bundled too, and `include` in `pyproject.toml` has to carry the output. Network is allowed for nudges that degrade silently, like the daily update check, which also stays out of headless renders.
- **Examples are tests.** `engine/examples/` holds real parts that the suite builds, so a broken example is a red build rather than a stale README.
