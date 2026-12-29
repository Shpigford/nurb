# nurb

Agentic CAD for 3D printing. A part is a Python function; a long-lived process rebuilds it on save and pushes geometry to a browser without moving the camera.

Built on build123d (OCCT), so parts are real B-rep solids.

## Long runs

- Done means the checks for what you touched pass, you saw the changed path work (see "Verify before claiming"), and the summary states the desktop pass. Stop there.
- Stop and ask only when you are blocked, or before something outside this worktree: `desktop/scripts/release.sh` outside a `/release` run (it publishes a GitHub release), a merge, a force-push, or deleting data.
- Run the full suite once. After it is green, verify later patches with focused tests. One adversarial review pass per task.
- Watch processes, not agents. A subagent with no command running is stuck, so stop it.
- Linux and Windows changes are testable: `ssh linux-dev` (Ubuntu, logged-in GNOME session) and `ssh win-dev` (Windows 11) are real machines with the toolchain installed. Build and run a platform-specific change there before calling it done, and never report it as unverifiable from the Mac. Work in a worktree of your own on the box, not in its `~/code/nurb` checkout.
- When a run has more than a few steps, keep the checklist in `.context/TASKS.md` and tick items as they land. It survives the context summary; your memory of the plan does not.

## Work in progress: the iOS app

An iPhone and iPad companion is being built in phases. The plan, the decisions already made and where it stands are in `docs/ios-app/`; start with `PROGRESS.md`. A phase's PR updates that file, so a new worktree always starts from the current state.

## Work in progress: nurb for makers

nurb is growing from 3D printing to making things with every tool a person owns, in six phases. The plan and where it stands are in `docs/makers/`; start with `PROGRESS.md`. It was announced with 1.44.0.

## Work in progress: published projects

Soon a person can publish a project on purpose. `docs/people/PROTOCOL.md` says what a published project is, what is refused, and who wins when two things happen at once. The site is another repository and follows the same page and the same `docs/people/fixtures/`, so a change to one of them is a change to `published.py`, the page and the fixtures together. People see it once the site says that it is open.

## The part contract

One convention carries the whole system:

```python
from nurb import *

@part
def dispenser(width=80.0, height=120.0, wall=2.0, draft=False):
    body = Box(width, height, wall)
    if draft:
        return body
    bed = body.bounding_box().min.Z
    keep = body.edges().filter_by(lambda e: e.bounding_box().min.Z > bed)
    return polish(body, keep, 1.0)
```

**Keyword defaults are the parameters.** That single declaration feeds the agent, the viewer's sizes, the tests, and any future configurator. Never add a parallel `PARAMS` dict; the two would drift.

`draft` is optional and injected by the runtime, never passed by callers. When true, skip the polish pass. Worth 20% on a real part, not the 18x a cube suggested: chamfers are 23% of the gridfinity shelf's build.

A change to an assembly costs only what it changed. The worker keeps each piece's triangles, its print findings and what each hinge met, keyed by the OCCT shape itself, which a change replaces (`builder._facets`, `checks.kept`, `checks.once`, `assembly._walked`), and Print, estimates and files start from the build that was checked (`engine_run._whole`). `tests/test_big_assembly.py` holds that what is kept answers exactly as starting over does, so a new cache goes in that test's `forget`. `built_parts` writes the pieces to disk after each build, so none of this is lost when the app restarts. A piece is known by what it says and never by the folder it was built in, so the copy of a project that a size is checked in starts from the same pieces; only what names its files, a nested assembly or a scan, stays with its folder. Each project has its own worker and its own line for it (`engine_run._in_line`), so nothing in one project waits for another, and what nurb builds by itself (`own_work`) steps aside for what somebody asked for. Several missing parts of one assembly are made side by side: a dry run of the assembly lists them (`assembly._missing`), and a few helper processes and the worker take one at a time (`crew.py`), each written to `built_parts` and read back, so a helper that dies costs time and never changes a result. A helper works in a copy of the folder (`crew.Copy`), because the next build writes the real one anew while it may still read it. A computer with 8 GB gets no helpers, and nothing is got ready ahead of time when memory is tight (`crew.size`, `crew.TIGHT`). An assembly somebody opens is got ready ahead of time at the lowest priority (`engine_run.warm_open`; on Linux only the helpers are lowered, because an ordinary user can't raise a process again), because after an update nothing that an older nurb kept counts. What that build finds is also shown, when an older nurb had said something else of the same design (`engine_run._say_again`): as a build of its own with the old one's time, price and picture, so nothing looks changed but the findings. Work that can take over a second says what it is on with `progress.say`, one piece at a time, and the page shows it.

The build is nearly all of the loop. Tessellation used to look like the larger half at 620ms, and almost all of that was one pathological iterator in build123d rather than any geometry; `builder._triangulate` reads the same triangles by index in 30ms. Write a continuous dimension as a float (`chamfer_size=1.0`) and a count as an int (`bracket_count=4`): the viewer reads the type of the default to decide whether that parameter is a size a person types over (`isLength` in `paramsState.ts`, `units.is_size` in the engine) or something they ask for in the chat.

## Repo layout

One repo, one engine, one UI, one route for building: the agent drives the local MCP tools, whether it runs inside the app or connects from outside.

```
engine/     the Python engine and the local serve process (uv project; run everything here with `cd engine`)
packages/   @nurb/ui (tokens, viewer, panels, cards) and @nurb/workbench (the part page the engine serves and the app embeds)
desktop/    the Tauri app: Rust core, React shell, bundles the engine wheel
site/       nurb.app marketing pages
study/      study.nurb.app, the blind design vote, results, Worker and research tools. See study/README.md for the private data store and backups. Never put research records or answer keys in Git or rely on a workspace for storage.
relay/      the Cloudflare Worker a phone and a computer meet at; its own lockfile and wrangler.jsonc, outside the npm workspace
ios/        the iPhone and iPad app: SwiftUI, RealityKit, no packages (ios/README.md)
android/    the Android phone app: Kotlin, Jetpack Compose, its own Gradle build (docs/android-app/PROGRESS.md)
functions/  nurb.app's Pages Functions: shared-part links at /s/<id>, stored in the R2 bucket bound as SHARES, and the door to people's pages, closed without its binding (_door.js says how to close it)
video/      the launch video for a release: Remotion scenes cut to music, one scene list per version, outside the npm workspace (`/launch-video`), and short clips of one feature cut from recordings of the real app (`/feature-clip`)
```

## Running it

```
cd engine
uv run python -m nurb.serve   serve the workbench, the API and the MCP endpoint on :7373 or the next free port
uv run pytest                 run the suite
```

The default suite skips integrations that launch installed slicers. Use `uv run pytest --installed-slicers` only for an intentional slicer integration run. On macOS, point `NURB_SLICER_APPLICATIONS` at an empty directory when exercising the desktop or serve with scratch data so automatic estimates do not launch Bambu Studio.

The suite includes the parts in `engine/examples/`. `engine/examples/electronics/robot` is the first robot of nurb's own, three bodies on the same insides (`tests/test_robot_example.py`). The programs for boards in `engine/examples/electronics/` also run in CircuitPython's own interpreter, against a pretend board (`tests/on_a_board.py`): the workflow `boards` builds it, and without `NURB_CIRCUITPYTHON` those tests are skipped. The npm workspace (`desktop/`, `packages/*`) is rooted at the repo root: `npm ci` there, then `npm run build --workspace packages/workbench` writes the page into `engine/src/nurb/workbench/`.

Run `sh .claude/scripts/session-setup.sh` once in a fresh checkout. It runs in the foreground, installs missing dependencies and builds the missing workbench. A failed step exits nonzero. The install log at `.claude/session-setup.log` ends with `SESSION_SETUP_DONE` on success. A warm run needs no log. Use `--sync` to fetch and fast-forward a clean branch with no local commits or `--json` for Claude Code SessionStart output.

### Local dev loop

Run from the repo root after setup. The check and dev scripts require a POSIX shell. See [CONTRIBUTING.md](CONTRIBUTING.md#local-development-commands) for prerequisites and native Windows alternatives. Keep one check running per worktree.

- During edits, use `npm run check:fast` (desktop), `npm run check:fast -- ui` or `npm run check:fast -- workbench` for one type check and that area's tests. Append a package-relative test path to focus it. For Python use `npm run check:fast -- engine tests/test_serve_read_only.py` or another engine-relative pytest target. Without a target the engine smoke check covers the public API. Rebuild changed UI exports with `npm run build -w packages/ui` before checking a consumer.
- GitHub's machines are shared with the owner's other projects, so a pull request from this repository runs only quick checks, and main runs the same few after the merge. The complete round (the whole engine suite, Windows, the Macs, iOS) runs only with the label, and right before each release. Set the label `full-round` (`gh pr edit <number> --add-label full-round`) and wait for green when a change could break where quick checks don't look: the sandbox, processes, files and paths, Windows or Mac code, the iOS app, the kernel or other dependencies, the workflows, or a release. For everything else run the tests of what you touched on this computer, merge when the quick checks are green, and leave the label off. `npm run land -- <number>` waits for the checks, names the tests that failed and why, and says whether main has to come in (only on a conflict; `--update` takes it in and pushes). `--merge` also merges. Use it in place of `gh` loops of your own.
- A complete round takes less than five minutes, and stays there only if tests stay cheap. `engine/tests/shares.py` splits the suite over GitHub's machines by what each test took (`times.json`, written anew with `python3 .github/scripts/test_times.py <run id>` when the parts have grown uneven), and says which files Windows leaves out because they only draw and calculate. In a test, take a design of this repository from `once.build`, which makes it once for all test processes and keeps it for the next run while nothing it used changes, and never wait in real time for something a constant can shorten. A test that takes four minutes is ended and named.
- Before committing, run `npm run check` once. It checks the root npm workspaces, builds the gallery and bundles, stages the host sidecar, runs desktop Rust tests and runs the normal engine suite. The desktop build includes type checking. Run separate platform or service checks for changes outside these workspaces (mobile apps, relay, study and video). Installed slicer integrations remain opt-in.
- To see a page or engine change, run `npm run look -- plant --click Assemble`: no build, a scratch library with every example and starter, and one picture in light and dark, with the page's errors. It takes `design/part`, more `--click` and `--eval`, `--size`, `--phone`, and stays warm until `npm run look -- stop` or 20 idle minutes.
- `npm run dev` serves the built workbench and engine with a scratch library under `.nurb-dev/home`. Rebuild the page after source changes. Use `NURB_PORT` and `NURB_HOME` for explicit overrides. On macOS, `sh desktop/scripts/dev.sh` builds and launches the debug bundle with `NURB_DESKTOP_DATA` or `~/.nurb-dev`, `dev.sh --page` then shows a change to the page in it within seconds and without a Rust build, and `npm run stop` stops this checkout's dev servers and debug app. Elsewhere stop foreground commands with Ctrl+C.
- Conductor supplies `CONDUCTOR_PORT` and defaults both scratch locations to separate directories under `.context/tmp/dev`. Its local checks use three workers unless overridden. Run pytest with `-n auto`: it takes the processes this computer has free, six at most and always at least one, and shares them with every other checkout. Elsewhere and in CI, tool defaults apply. Use `NURB_WORKERS` and optionally `NURB_PYTEST_WORKERS` to set limits for these scripts. Direct workspace commands and Cargo keep their worker defaults.
- TypeScript caches each workspace separately. Cargo keeps incremental builds and full debug info for nurb. Dependency debug symbols are off in the dev profile. On a Mac the first debug build of a worktree starts from a copy of the newest other worktree's (`scripts/rust-start.sh`). The full check and desktop debug script use `sccache` when installed unless you already set `RUSTC_WRAPPER`.

A project is rows in the local SQLite database, owned by the one serve process. A folder containing `parts/` is how a project comes in (Import) and goes back out (checkout), and there is no init step, and there never should be.

A release is a version bump merged to main: `python3 scripts/release_version.py X.Y.Z` writes it in all seven files (a test enforces that they agree), and `--probe X.Y.Z` says what of a release is live. `desktop/scripts/release.sh` builds the signed desktop app, uploads it to the `vX.Y.Z` GitHub release, and refreshes the updater feed the installed apps poll. The `/release` skill runs the whole ceremony end to end, changelog included.

## Layout

```
engine/src/nurb/registry.py      @part, signature introspection
engine/src/nurb/builder.py       load, build, tessellate, GLB
engine/src/nurb/sandbox.py       the walls around the build worker on macOS, Linux and Windows: closed by default, so a part reads nurb, the system and its own project, and nothing else. `walled()` is the one place that says whether there are any, `walled("program")` for the second kind (`behind`), around programs that build code for an Uno or Nano
engine/src/nurb/appcontainer.py  Windows' walls: starts a process inside them, with an identity of its own that a project's folders name while it works on it, and says once at each start whether they hold
engine/src/nurb/answers.py       what the serve takes from that worker, which part code may be speaking for: plain values, never objects, programs or paths
engine/src/nurb/checks.py        printability rules, convexity, Finding/Context, variants
engine/src/nurb/compare.py       deviation from a target mesh, the ghost's numbers
engine/src/nurb/polish.py        the bisecting polish pass, and chamfer with real errors
engine/src/nurb/springs.py       serpentine, leaf, spiral and centering springs, laid out from their travel and judged by strain
engine/src/nurb/making.py        made(), which marks a piece as cut from sheet, bought or ordered, and what the page and the steps are told about it
engine/src/nurb/panels.py        what to cut for a flat piece, read off its solid and made again from what was read, or why nurb can't say
engine/src/nurb/wood.py          the checks for wood: panels that meet and never overlap, screws that hold, edges that don't split, and tipping
engine/src/nurb/sheets.py        the panels laid out on real sheets in cuts a saw can make, how a size is rounded and said, and `check`, which works every number out again from the model
engine/src/nurb/cutlist.py       that plan as the page for the saw, opened again and compared before anybody gets it, and as what Make shows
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
engine/src/nurb/cutter_read.py   a piece for the person's cutting machine (a Cricut) read off its solid, letters and all, its front worked out from what it is stuck to; and score(), the folds of a card box
engine/src/nurb/cutter.py        what each material needs, the pieces on the mat, one SVG for each mat, that file read back and held against the design, and where a second color goes on the first
engine/src/nurb/cutters.json     what makers of cutting machines publish: mats, thickness, blades, and the materials nurb knows; sources in docs/makers/CUTTERS.md; nurb never fetches them
engine/src/nurb/owned.py         the tools and sheet materials a person has, asked for once and handed to an agent only by ask_tools, and the one list of common tools and known models that the library, Settings and the chat card pick from; a build never reads it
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
engine/src/nurb/board_solder.py  the steps after the mail: the Pico into its sockets, the joints, the pins and the plugs, on pictures of that board in its company's color
engine/src/nurb/footprints.py    where each pin of a module sits on a circuit board of the person's own, from above, with its source. Never take a place from a picture in known_parts: the Pico is drawn from below there
engine/src/nurb/moving.py        things that drive: a motor between the two ends of a bridge, what may not be joined to it, and a supply that holds out when every motor is stuck. OPEN is the one switch for all of it, and only this file has it
engine/src/nurb/first_moves.py   nurb's own test for the wheels, which goes on a board before any other code of a thing that drives, and what a person saw then: kept for this board and these wires, and it changes only the names of the pins in wiring.py
engine/src/nurb/robot_stand.py   the stand such a thing gets by itself, off the underside of its finished design: printed first, and none where it could tip
engine/src/nurb/first_steps.py   the four steps of that first try in Assemble, and where on each picture its switch, its button and its wheels are; `FirstTry.tsx` goes through them, and nurb sees only the cable
engine/src/nurb/programs.py      the programs a project keeps for its boards: their names, a check of their text against the wires, and the wiring.py nurb writes; it never runs one, and `db.parts_of` never returns one
engine/src/nurb/going_online.py  what a board's program may do on the internet, by its text: only through the ready piece `online`, only to addresses the design names, and never a fetch where something moves. OPEN is the one switch for all of it, and it is closed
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
engine/src/nurb/reach.py         whether a screwdriver gets to every screw and something holds each board, beside the build: what changed last comes first, what is outdated is dropped, and `read_findings` waits for the answer. It asks the steps without their pictures (`Table(drawn=False)`), and `instructions.once` keeps what two pieces are to each other until one of them changes
engine/src/nurb/seat.py          where a board goes in its box: the look into it with the empty spot marked, the same look with the board in its place, and what holds it, measured by how far it can still move
engine/src/nurb/canvas.py        flat drawings as one PDF page that PDFium draws at any size
engine/src/nurb/quotes.py        every number of a bought thing against the words its source quotes, and those words against the page
engine/src/nurb/pages.py         opens those pages after a build: only links written or approved on this computer, only public https; page_text.py reads what came back in a process of its own
engine/src/nurb/weeks.py         a pretend week for a board's program: what is on its pins, whose program may run, the cases in the background, and the sentence, which only says what happened. A thing that goes online also gets each kind of network trouble, and has to do its own work just as in the ordinary week
engine/src/nurb/rooms.py         a pretend room for a program that drives: ten minutes on a floor with a wall, a hand, stuck wheels, a sensor that goes silent, weak batteries and claps, and the sentence, which only says what its motors did. `week_run.Room` is the floor
engine/src/nurb/week_run.py      one such week, in a process of its own with nothing of nurb's in it: the pretend board, the soil and the power cuts. `sandbox.confine_alone` is its wall on macOS and Linux, and on Windows it is started inside one
engine/src/nurb/board_uno.py     a program onto an Uno or Nano over its serial line: the first page last, so a cable that comes out leaves a chip that does nothing, and a note beside it by which nurb knows the board and its version again. One that runs a motor goes on only after a pretend week without a mistake (`board_link._built`)
engine/src/nurb/week_uno.cjs     the same week for an Arduino: the very bytes that go on its chip, on a pretend chip (`avr8js/`, copied unchanged) under the app's own Node, which gets no files, network or programs. It skips waiting the way the chip counts time; an engine without the app says that nobody tried the code
engine/src/nurb/week_watch.py    the eye on that process's memory, in a process of its own, for a Mac whose system holds no limit itself; only this computer's own programs run there
engine/src/nurb/motion.py        what moves and what it meets on the way: the positions checked, the marks, the size at each and the room it needs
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
engine/src/nurb/meshpart.py      load_mesh() and Mesh, a part that stays triangles and is cut and joined with mesh booleans
engine/src/nurb/attached_pdf.py  a PDF from the chat: its words, and pictures of the pages with drawings. A plain dimensioned drawing stays with the reader in callouts.py; a datasheet goes to the agent, with the sizes that reader found in it
engine/src/nurb/scan.py          a mesh file measured, and described as words plus a picture for a chat attachment
engine/src/nurb/threemf.py       the 3MF reader, standard library only, Bambu multi-file layout included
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
engine/src/nurb/raster.py        GLB in, flat-shaded PNG out: the four views, the composite, and the PNG encoder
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
engine/src/nurb/progress.py      what the engine is busy with, piece by piece, for a page that waits
engine/src/nurb/built_parts.py   the parts an assembly places, kept on disk as built with their triangles and findings, so a cold engine starts warm
engine/src/nurb/crew.py          the helper processes that make an assembly's missing parts side by side, and how little of the computer they take
engine/src/nurb/saved_beds.py    a part's Print view kept on disk, so a second visit is instant after a restart too
engine/src/nurb/slicing.py       the handoff to an installed slicer, and the two numbers back
engine/src/nurb/fine.py          the small pieces whose letters a finer nozzle draws cleanly, on a plate of their own with that nozzle's presets
engine/src/nurb/toolpaths.py     a small picture of what a nozzle will really draw, from a slicer's own file, for the offer of a finer nozzle
engine/src/nurb/nest.py          as many copies of one part as a bed holds: the outline, the bed's usable area, the search and its plates; and different flat pieces on as few sheets as it finds
engine/src/nurb/tower.py         how big the tower gets that a slicer purges the last color into, off its own presets, so its place is off the bed before anything is laid out
engine/src/nurb/nest_search.py   the nesting solver in a process of its own, because nothing else can stop it
engine/src/nurb/opc.py           OrcaSlicer 2.5's packed vendor profiles, unpacked into scratch as the JSON tree slicing reads
engine/src/nurb/project_files.py every file of a design from one build, each saying what it is for and what it assumes, and what has none with its reason; Make, Assemble and Export save theirs through the same functions
engine/src/nurb/project_pages.py the shopping list and the whole wiring as pages to print, and as plain data for a page on a screen
engine/src/nurb/project_plan.py  the same plan for a page on a screen: what it takes, cuts, prints, steps and wires as words and numbers, with a clear picture beside each
engine/src/nurb/share.py         a part as a public link on nurb.app (NURB_SHARE_HOST overrides it), and a shared link back into the library. What a part was opened from is in the table `origins`, one record for each part (`db.origin_of`), for the credit
engine/src/nurb/published.py     a published project as a list and its files: written, read, and refused with a reason; docs/people/PROTOCOL.md is its contract with the site
engine/src/nurb/publish_desk.py  what the publish screen works with: the files kept while somebody types, their words and photos on disk, and the last question over the private line
engine/src/nurb/finished.py      what somebody made for real, all steps done or its print finished, and that nurb asks about it once for a project
engine/src/nurb/others.py        other people's published projects: finding one by the tools and words that never leave this computer, its plan and pictures, and the copy that Open makes
engine/src/nurb/plain.py         which code of a published design is plain, so that it can open with one click, and on which systems it does: a list of what is allowed, read off the code without running it; when something common and harmless asks, widen it here
engine/src/nurb/published_plan.py  its plan.json, how to make the thing as words, numbers and pictures for the project page: what may be in it, and that the pictures fit
engine/src/nurb/packing.py       a design packed as that: every file, what goes along and what stays at home, photos made small and without a place, and the way to the site and back through whoever holds the session
engine/src/nurb/og.py            the link card a shared part shows when its link is pasted somewhere
engine/src/nurb/starters.py      the finished parts New part offers, from starter_parts/, each with its picture, and the ones for other tools with what each needs
engine/src/nurb/pdfium.py        one thread at a time in the library that draws and reads pages, because two at once end the whole process
engine/src/nurb/letterhead.py    what every printed page has in common: its type, and nurb's mark with a link to nurb.app; a new kind of page takes both from here
engine/src/nurb/document.py      pages with pictures of parts as a PDF, for export_document and for instructions.py
engine/src/nurb/lettered.py      "Shelf A" and "Shelf B" for two prints with one name, the same in Print and Assemble
engine/src/nurb/instructions.py  assembly steps from a build alone, for the Assemble view and its PDF: the order, the way each part goes on, what holds it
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
engine/tests/test_notch_fit.py   the hanging interface, asserted for every configuration
engine/tests/                    rules and examples, both cases per rule
```

The phone's side of the desktop is `desktop/src-tauri/src/phone/`, in Rust with no window involved, and `relay/PROTOCOL.md` is the contract it shares with `relay/` and `ios/`. A phone may ask only for what `ops.rs` lists, and no operation takes a path. A paired computer may also ask for `http` and `ws.open`, which reach the whole engine: that is how one computer uses another one's engine (`phone/client.rs`, `docs/remote-engine/`). `ios/bin/e2e` runs all three together against a scratch library, and `/release-ios` ships the phone app on its own version.

What only a person may say yes to, or may type without anybody else reading it, goes through nurb's modal with a web view of its own (`private_window.rs`, `private.html`; `PrivateScrim.tsx` dims the page behind it) and over the private line (`private_line.rs`, `private_line.py`) to the engine this app started. The modal shows what the engine says a press would do, never what a page says, and its page imports nothing of the app's page. A new one is a pair of functions in `serve.PRIVATE`. Signing in at nurb.app uses the same modal, with screens from `people.rs`: that file alone holds the session, in the system's keychain, and neither the page nor the engine ever gets it. `OPEN` there is the switch for all of it, and it is on: from then on the site's own `open` decides, and without a clear yes from it nothing is shown. The app people download knows only nurb.app, and a debug build only what `NURB_PEOPLE_HOST` says, for example against `uv run python tests/people_server.py <port>` in `engine/`, a pretend site that prints its codes. In a browser, on a phone and with another computer's engine there is no such line, so there the page says where to do it.

Publishing is a screen of its own (`PublishScreen.tsx`, `PublishedPage.tsx`) behind one button (`PublishButton.tsx`), and only the desktop hands them to `PartView` (`usePublishing.tsx`). The routes under `/publishing` keep a draft and show what would go along; none of them reaches the site. That goes over the private line: `publish_desk.questions` for the modal and `publish_desk.answers` for what makes nothing public, and there `private_line.ask` has the app make the request with its session. The yes is to the list that was on the screen, by its fingerprint. Nothing leaves the computer before "Publish…" is pressed. Then the site gets only the list, and the files go up while the person reads the question (`files` in `publish_desk.questions`, the third of its functions). A yes waits for them, and "Not now" ends the sending. What the button says comes from the site's answer (`standing` in `publishing.ts`) and never from what nurb remembers. It has the last place in the top bar, where Share stands as long as publishing is closed, and its menu then opens Share's panel (`from` in `Share.tsx`). It is offered only while the site says that it is open and takes this version of nurb (`min_app`); without that, only a page that is up still has the button, to look at it and take it down (`onlyDown`).

Find (`Find.tsx`, `OtherProjectPage.tsx`) shows other people's projects while there is a site to publish on, signed in or not. It asks through `people_now` too, and `others.py` in the engine reads the site without a session. Which projects fit somebody's tools and words is worked out here, and the site is never told either. While there is less than a page of them, all are shown without a search. Whoever made a project can be followed from its page (`people_follow`), and "Say how it went" asks in nurb's modal (`others.windows`), because that makes something public. Whom somebody follows comes from the site (`follows` in `GET /me`). Open makes a copy in the library that is the person's own: a plain design builds at once (`plain.one_click`), and any other asks "Trust and build" first, like a link.

Profile (`Profile.tsx`) shows a person's own projects and what others built from them. Before that it is the way to one (`ProfileStart.tsx`): an example, then email, code and name in nurb's modal, then the design they finished last. Creating a profile makes nothing public. Its sentence, name and picture are changed right there (`people_say`, `people_picture` in `people.rs`), which only the page may ask for. A card in the library says "Public" by the same rule (`mine.ts` in the workbench). All of it comes from the site through `people_now` (`mine`, `page`, `builds` and `me` in `publish_desk.answers`), never from what nurb remembers, and `may_ask` in `people.rs` is the list of what the engine may ask for with the session: it can read an account's page and never change the account. An empty library shows other people's projects while there is a site, and the finished parts that come with nurb when there is none, it doesn't answer or nothing fits.

After the last step in Assemble, or once a printer says that a print is finished, nurb asks "Publish it?", or "Tell Maya how it went?" for a project somebody else published (`AfterMade.tsx`, `AskOnce.tsx`). It asks once for a project, never while something is being worked on, and leaving counts as "Not now". "Don't ask me again" ends both questions for good. What counts as made is strict, because it is also said on Profile: the steps only for somebody who stayed on half of them (`stepsBuilt`), and a print only when nurb handed out that file, for one design, all of it, with nothing left to put together.

A SpaceMouse is read by the desktop shell (`desktop/src-tauri/src/spacemouse.rs`) as plain HID, and on a Mac also from 3Dconnexion's own software over its local socket (`spacemouse/driver.rs`), because that software keeps the device to itself. Nothing of the maker's ships, and the app takes no entitlement for it. What the cap does to the camera is in one place, `packages/ui/src/viewer/spaceMouse.ts`, through the same `PartControls` as the mouse. Without a device, `front:true` on the debug hook has nurb listen from the background, `eval:` can emit `spacemouse`, and `NURB_SPACEMOUSE_HOST` points a debug build at a stand-in server.

Linux and Windows have test machines: `ssh linux-dev` (Ubuntu with a logged-in GNOME session; `~/run-nurb.sh <cmd>` starts a GUI program in it from SSH, `~/shot.py <out.png>` screenshots it while an RDP client is connected, a non-interactive shell needs `. ~/.nvm/nvm.sh` and `~/.cargo/bin` on PATH, and a Tauri build needs `TMPDIR` in the home folder because the `/tmp` tmpfs fills up) and `ssh win-dev`. A Linux or Windows change is verified there, not reasoned about from the Mac. Build from a copy of the worktree in its own folder, never the box's own checkout, which other sessions use.

Models are compared in the blind design vote in `study/` ([study.nurb.app](https://study.nurb.app)), and `study/README.md` is the guide to it. A new version of a model gets its own key and replaces the version it supersedes on the ballot, whose designs are retired rather than deleted. The older leaderboard repo, Shpigford/nurb-benchmarks, is no longer updated.

The desktop app shows nothing from the study for now, because nurb makes more than prints and the vote only covers prints. Commit `a874292d` is the last one with the study in the app, in `desktop/src/study/`.

## Rules

### This file is for developing nurb, not for using it

The part-design workflow (open the workbench first thing, end every reply with its URL, model while the user watches) is the agent-facing guidance the MCP server ships: its `instructions` and the `read_guide` tool. It applies in a user's parts project, never in this repo. Here you are building the tool. Verify workbench and serve changes with `npm run look`, which also prints the page's address; `?part=<name>&variant=<name>` deep-links to the exact configuration you want looked at. Never run a serve, a test probe or a review against the default home: that is the user's real library, and a dev import or a junk project left there shows up in their sidebar.

### Every feature gets a surface in the app

The desktop app is the primary entry point, and it is what to optimize for. A capability that exists only as a tool the agent can call, or only as a serve route, does not exist for the person who downloaded the app: they will never see it and never learn it is there. "The agent can run it when asked" is not a surface either, because it requires the user to already know the feature exists in order to ask for it.

So a feature is not done when the command works. It is done when someone looking at their part can see it and use it without being told. Ship the command and the surface in the same change, and if the surface is genuinely wrong for the feature, say why out loud rather than deferring it.

Nearly always that surface belongs in `packages/workbench`, not in `desktop/src`. The app embeds the workbench, so one control there reaches both the app and the served page in a browser. React shell work is for what only the shell can do: the window, the rail, projects, chat, updates. Anything about the part itself goes in the workbench.

Two things a surface owes the user that a command does not. It must not dead-end: when a feature needs something the project has not chosen yet, offer the choice in place rather than printing what the user should have configured. And a result that outlived its geometry is worse than no result, so anything cached from a build clears when that part rebuilds.

### No change is done until the desktop is accounted for

The recurring failure mode in this repo: a change lands in the Python engine or the viewer, works in a browser, and ships with the desktop app never considered. That is backwards. The desktop app is the primary UI, so every change ends with an explicit desktop pass: what does `desktop/src` need for this, and if the honest answer is nothing, say that in the summary rather than leaving it unexamined.

The shell renders the part surface in-process from `packages/workbench` (`PartView`, `useProject`, `api.ts`, `live.ts`) and reads projects and parts straight from the serve over `fetch` and the `/ws` change bus; there is no iframe, no `postMessage`, and no polling. Geometry comes before its checks: a `shape` event carries it, `useProject` merges it into the part as `build.checking`, and the stored build that follows has the same id. Selection is local state in `desktop/src/App.tsx`. So check each seam: a new server field reaches the app only through the workbench's `api.ts` types and whichever of `ProjectsRail.tsx` or `PartView` shows it; anything the rail summarises (part counts, last built) comes from `GET /api/projects`, so a new summary field needs that route; a change to a `packages/workbench` module is a change to the app, so run the desktop checks after it too. The page origin is `tauri://localhost` in the bundle and `http://localhost:1420` under `tauri dev`: the serve's CORS allowlist and its same-origin write guard name both, and a secure context refuses `ws://localhost` (loopback by IP is exempt), so verify transport changes in a `tauri build --debug` bundle, never only in dev. Labels: embed mode no longer exists, and the app speaks to hobbyists, so no user-facing string names a `.py` or `.md` file.

A chat turn belongs to `desktop/src-tauri/src/turns.rs`, not to the chat column. The runner owns the session, the queue, and writing both sides into the project's transcript, for every agent; `desktop/src/turns.ts` and `Chat.tsx` only subscribe and draw. Anything a turn has to do goes in the runner, because the column can close mid-turn and the turn must not notice. Its rules are tested against a fake agent in `turns_tests.rs`. A project has one turn at a time, and `App.tsx` reads who is working from it once: the frame, the bar with Stop, the line in the chat and the Queue button all come from there. A turn keeps the chat id it started under while its own work moves the conversation (a second part makes a project, an assembly takes parts in), so compare chats through `turnChat`, never by the raw id.

The check is cheap: grep `desktop/src` for the concept you touched, and run `npm run typecheck` plus `npm test` in `desktop/` whenever it or `packages/workbench` changed. Debug builds listen on `127.0.0.1:7399` for `create:`, `open:`, `import:`, `part:`, `param:`, `send:`, `front:`, `eval:` and plain composer text, so a WKWebView can be driven and probed without touching the keyboard; `eval:` results land on the app's stderr. Build it with `npm run tauri -- build --debug --bundles app` in `desktop/`, never with `npx tauri`: that gives it an identifier of its own (`desktop/scripts/tauri.mjs`), and one with the installed app's would write over that app's tabs, so it refuses to start. Point a debug bundle at a scratch data home with `NURB_DESKTOP_DATA=<dir>` (provisioning happens once per home, so reuse it); and activate the window before `screencapture -l<id>`, because an occluded WKWebView paints blank. The composer hooks (`send:` and plain text) work only under `tauri dev`, because their page side is gated on `import.meta.env.DEV`, which a `tauri build --debug` bundle does not set; in a debug bundle, fill the visible textarea and call its form's `requestSubmit()` through `eval:`. Either way only the visible chat sends, so enter the workspace with `part:` first.

### The part is the unit, the project is a folder

Most people make one part at a time. So creation, chat, the workspace header and the library all speak in parts: "New part" opens the workspace in one click, a part on its own owns its conversation, and nothing may say "project" where the person is looking at a part.

A project is a folder. Someone who knows several parts are coming can make one empty from the library and fill it, or add a part to one later. Either way the folder carries no code: a system, like a storage set whose bins and rails must agree, is still extracted from parts that already exist (see "Systems are extracted, never scaffolded"), never set up ahead of them.

People only ever see the word "project". "Folder" is the code's name for a project someone named (`folder = true`), and it stays in the code: in a desktop app it reads as a folder in Finder, which is a different thing, the one Import reads and checkout writes.

A folder has one tab. On desktop each part has its own conversation, the pieces of an assembly share the assembly's conversation, and Overview has the project conversation for shared changes. The runner serializes turns across the project and resumes each conversation by stable part id. The folder's tab opens on its overview, and clicking the tab again goes back to it.

The bar on the left (`SideBar.tsx`) is the way to every place in the app that isn't something open: Library, Find, Profile and Settings, with room for more. A place that has nothing to show yet is left out of its list. It is slim and quiet, 40 points of small icons and names straight on the ground, and never a card. It is in `App.tsx` once, over every screen, and `Stage` leaves room for it through `--side-bar`, which only the app sets, so a page in a browser has none. The header is the same on every screen: what is open, then what the open design can do, in the order Add to project, History, Design/Make/Assemble, and last the place for what gives a design to other people.

The strip at the top of the stage (`ProjectStrip.tsx`) is the one place to move about inside a project, and the header holds only tabs. It starts with All parts, which never moves and lists everything. Then comes the way down to the open part, one step per assembly it is inside, and the parts beside it. What can be done to the open part is behind the ⋯ on its own tile. A part's saved sizes stand right after it, each with its own picture, and a click goes there; the part's own tile is its own sizes. They are what the code calls variants, and the person never sees that word. A part that is alone in its project has no strip, and its tab names it, unless it has saved sizes: then the strip holds only those. Assemble and the overview have none either.

The print plate lays the parts out in rows on the project's bed, one 3MF per plate when they need more than one. Rows rather than a tighter packing, because the slicer's own arrange packs better and rows are what a person can predict. A plate in several colors keeps a back corner free for the slicer's purge tower, in the preview (`builder.plates`), for copies (`nest.bed_of`) and in the file, where `slicing.write_project` has the slicer arrange around it and writes its place once for every plate; a plate in one color gives nothing away. Copies of one part are the exception: a print plate of one part nests them by their real outline, and the slicer gets that file with its own arranging off. It is the Copies count in a part's Print view, which Fill with one part on the project's print plate opens too.

The overview's panel, Make this project (`MakeProject.tsx`), says what the whole project takes: a row for each tool, one shopping list and Export. Its numbers come from `useMade` (`made.ts`), which asks for one checked plan at a time, only for a design built as it is saved now, and keeps each until that design or the person's tools change. What isn't built, saved or checked is said and never counted, and neither the panel nor Export may start a build, because that would replace the sizes somebody is trying. The list goes by the designs and never by their pieces (`shopping.ts`), because an assembly's build already has all of them. Export (`MakeExport.tsx`) saves through the same functions as Make and Assemble, so a file has one way to be made. A project that is only printed keeps the export dialog it had.

The part's page is the model with panels over it. The viewer fills the window and centers the part in the space the panels leave (`free` on `ViewerIsland`), so a new panel must sit inside the stage's column or beside it, never on a corner of its own. The card beside it holds the size and the print button, on every design, and above them only a message that needs an answer: a problem, a size that isn't saved, Undo. What a design keeps as values (words, fonts, colors, counts, kinds, what is there or not) is for the agent, and the person asks for it in the chat. So nothing may show, list or count those values again, as rows, a panel, a view menu or a number of settings, and no text may call them parameters, settings, options or variants. `SMALL_CHANGE` in `acp.rs` and the tools' own words keep the chat quick at it: one read, one edit of one default, one sentence. While somebody is on a saved size, `edit_part_source` refuses an edit of values alone and names `save_variant`, because that size has its own. A next step can carry `start`, which waits in the message box for the person to finish. What is wrong with the part stands at the top of that card (`Trouble.tsx`), and a size that does not build opens it by itself. Asking for colors is a next step in the chat. The chat folds too. One tool is on at a time (`Tool` in `StageTools.tsx`), its controls take the bar's place, and Done or Escape puts the part back. A tool shows only when the part on the stage can use it.

The size over the print button is typed into (`SizeLine.tsx`), and what is typed is saved at once: no preview to save later. `sizeHandles` says which size a number is, and never by a guess: any other number goes to the agent as a message, "Make it 40 mm wide.", through `onSay`. Tab goes along the line and then through every other size in its place. Clicking an edge to type its size was measured and dropped: `docs/sizes/pointing-at-a-size.md` has the numbers. "What sizes can I change?" is the tool `show_sizes`, whose card (`SizesCard.tsx`) has the sizes in mm or inches and nothing else, stores only the part and reads the numbers live, names the part when it isn't the open one, since pieces of an assembly share a chat, and as a next step the page puts up that card itself, without the agent; its text is what a phone shows. A size the plan fixed has a lock there and says where it comes from. `useTypedSizes.ts` sends one size at a time with what it was, never a revision, so a change the agent makes meanwhile stays (`typed.py`). A save is one build: the one that is checked is on the page as soon as it has a shape and is the one that is stored, so the page never sends a build of its own beside it (`builtOnce`). Stop ends it and puts the old value back, and the same size typed again takes the place of the one before. Undo writes the old number back the same way and never restores a revision, and where somebody else has set that size since it changes nothing and says so. On a saved variant the change goes into that variant. Every change to one is a revision with the same source and a new card (`db.edit_card`), which takes the last builds along, so nothing goes stale and no price is lost. Its row in History shows that size, and brings back only that one. A size whose default is a shared setting (`shared.linked`: `height=HEIGHT` and nothing else) says so before it is typed, "Changes all 4 trays", and is saved in the shared file: every part that uses the file is checked, and all of them change or none does (`typed._save_shared`, `family.save`). A setting that no size stands for is in the chat's list, under Shared by several parts. A failure that was there before refuses nothing; one the new size brings is said at the number, with the nearest size that was built and works. A size nurb refused stays on screen only while somebody looks at that part: the build remembers which sizes were just typed (`_typed`, `typed.not_saved`), and leaving the part, opening it or a restart takes it back to what is saved (`typed.let_go`). Meanwhile everything made from it says so (`NotSaved.tsx`), a phone gets no file, and an agent is told. So whatever makes something from a build asks `typed.not_saved` or `typed.only_tried` first. A size nobody typed and nobody saved, left by an older nurb or tried by an agent, stays, and the card says "Not saved yet" with Save and Undo.

A click on an outside edge or a flat face offers one thing to do by hand, beside the click: round it, or add a hole. The size goes in the card on the right, never beside the click. It becomes a named step at the end of the part's source (`hand.py`), built and checked before it is saved. An agent's write that drops a step is refused. Where nurb is not sure of the place it says why and offers the chat, because an edit in a wrong place is worse than none.

The agent speaks as nurb. Its messages, and every line about its work, say "nurb" (`SPEAKER` in `packages/workbench/src/notes.ts`), whichever model runs. The phone apps do the same themselves (`Agent.speaker` on iOS, `SPEAKER` in `PartScreen.kt` on Android), because the computer keeps sending them the model's real name for the question before the first send. The model's own name stays where it matters: picking and starting it, signing in, plan limits and errors of that service, approvals and where data goes. Who wrote a reply is on hover over the name and in a right-click on the message. So a sentence must never use "nurb" for the app and the speaker at once.

The last thing the agent says in a turn is its reply. What it says on the way is a note: small while it works, then folded into one line. `tell` in `notes.ts` decides that from the order of a turn's rows and from the tool call that wrote a line. An earlier message that is long, laid out or asks something stays open too. The agents are told the same in `IN_CHAT` (`acp.rs`), so a warning or a question belongs in the last message.

What a person does on the part is a chat message with the role `event`. Nobody signs it, and the agent hears of it with the next message.

Every part has a Print view beside its design (`PrintView.tsx`), and what it takes to make the part is there and nowhere else: the bed, copies, the printer and what a slicer says it costs, what else to have ready and the file. It stays quiet: a new print setting goes behind the printer's one row, and what there is to know about the part itself (its snaps, springs, bending, pegboard, cable channel, fit gaps and sharp edges) is one closed row each under About this part (`AboutPart.tsx`), which a design without prints has in Make. What is wrong with a part is a finding, so Design says it too. A closed row whose snap or spring needs a look is marked, because its warnings are shown nowhere else. A number nurb worked out itself is called rough, and one from a slicer names the slicer. Which side goes on the bed is `up` in the part's card, the direction the checks already judge along, and `orient.laid` turns the part to it in every print file. The design never turns, and STEP keeps it as drawn.

Small letters that the nozzle on the printer can't draw get one offer in Print and on the project's plate: a plate of their own for a finer nozzle (`FinerNozzle.tsx`, `fine.py`). It appears once the slicer has said how much longer the whole print takes, its room is kept so nothing moves, and one No thanks counts for that printer in every project. Without a time from a slicer there is no offer. A yes belongs to the project (`finer` in the plate's settings), and Print then makes one file for each nozzle. `docs/finer-nozzle.md` has the facts about nozzles and filaments, and what printing with both nozzles at once needs.

An assembly can print as assembled instead of in separate pieces. Its source says so with `print_in_place()`, the Print as assembled box in Print writes `in_place` to its card, and the card wins (`inplace.settle`). `builder.printing` then hands out one object in place of the pieces, so everything that lays out, counts, prices or writes prints follows without knowing. That object stays as drawn unless another side needs no support at all, because support between moving pieces never comes out. Nothing may tell somebody to turn supports on for it.

A part with something to put together also has an Assemble view (`AssembleView.tsx`): the steps one at a time, beside the pieces and hardware the job takes. The switch in the header reads Design, Print, Assemble, and it decides on the third from `stats.assembles`, which comes with the shape and never from the steps, so the header never shifts. That stat has to answer what `assembly_plan` would: several pieces, a joint, or hardware. The person's place is kept per part on this computer, and holds only while that step still says the same. Use the name Assemble for it everywhere.

Every design with electronics is planned soldered: nurb takes it that somebody who builds such things has an iron, so nothing asks about one, lists it as a tool to add or depends on it. Only the person's own words in the project turn that round, "no soldering" or "on a breadboard" (`owned.solders`, which reads the chat and stores nothing), and the agent goes by the guide page `no_solder` then. The design says which joints are soldered, a bare hole or `wire(..., solder=True)`, and only the warning `needs_soldering` depends on what they said. The wire's length comes from `inside.lengths`, never from the agent.

A design with electronics can be looked into (`useInside.tsx`, `inside.ts` in the viewer): its case turns see-through and only what is in it stays, with up to three distances. It opens when somebody asks whether it all fits or clicks a board, and Done, Escape or a tool closes it. Every number comes from `inside.py`, which measures the finished shape. Where a design doesn't say which way a board looks (`front`), or its shape isn't the size of its face, nothing is drawn, because a guess there would be believed.

What is only shown beside a design can say what it is made of: `add_color(glass, "#9cc3dc", clear=True)` before `obstacle()`. It is for looks alone, in the viewer, on the share page and in the card picture (`look` in a node's extras), and such a scene opens from the front and fills the stage.

A piece is printed unless its solid went through `made()`. A project with a piece that isn't printed calls the middle view Make, and that view lists what to cut, order and buy beside the prints (`Making.tsx`, from `stats.making`). A panel cut from sheet shows on a Sheet tab in front of the plates (`SheetView.tsx`). A size somebody cuts to comes only from `sheets.made`, which works it out twice, from the solid and from the finished model with the sheet cut up again, and refuses the whole plan when two differ or a wood check fails. So never show a panel's size from anywhere else, in the page, on a phone or in the chat. An ordered piece's file comes only from `ordered.drawn`, which reads the finished DXF back and holds it against the model's triangles (`Order.tsx` shows it, with its checks). A piece cut on the person's own laser has a Laser tab (`LaserView.tsx`), and its file comes only from `laser.made`: the SVG is read back, the width of the cut is taken off it again, and what is left has to be the design, or there is no file. That width belongs to a material, is measured with nurb's fit test, and is called a guess until then. `laser.judge` gives no file for a material laser makers ban and none for one it doesn't recognize; never loosen that to a guess. The page gives no power or speed. A piece cut on a CNC router has a CNC tab (`CncView.tsx`), and its file comes only from `cnc.made`: it holds the finished outline, because the person's CAM program moves the toolpath by half the bit, and never a line moved for the bit. nurb clears the inside corners that something in the model fits into, so nobody draws dogbones. Never add G-code, feeds, speeds or depths per pass. A piece for the person's cutting machine has a Mat tab (`CutterView.tsx`), and its file comes only from `cutter.made`. That file is never mirrored, because Design Space turns iron-on over by itself, and a file already turned over would come out backward: the page shows the mat mirrored, says the file isn't, and asks the person to check Mirror. A blade takes nothing away, so no line is moved. A material nurb can't place is a question, since iron-on cut the wrong way round is waste. Those three share one panel, `MakePanel.tsx`, and with the saw and what is ordered (an Order tab, `Order.tsx`) the pieces in `MakeParts.tsx`: a known size is text that turns into a field when clicked, a missing one is a question, one at a time, and there is no file while the machine is unknown. The saw is the exception: its page prints anyway, and says itself what to measure first. What the checks on an ordered piece say in bold never says more than `services.judge` checked, and what nobody checked is as loud as a check. It names the other program only where the maker's own page does. nurb never contacts a service, shows a price or says that one will take a part. A print-only project keeps Print and never sees any of it: `stats.making` is missing there, and its files, findings and steps are byte for byte what they were. Whatever lays out, prices or judges prints asks `builder.printing` or `making.of`, never `scene.instances`.

The light in `packages/ui/src/viewer/light.ts` is set by measurement so a face that looks up shows its material's own color. A material's color is therefore the color it is seen in, and nothing is dimmed to suit the light. A material that is not lit takes `toneMapped: false`. The share page repeats the light and the body colors, so change both together.

Every modal opens and fades through `useModal` (`packages/ui/src/motion/useModal.ts`) and the class `modal`, or `modal-over` for an overlay that isn't a `<dialog>`. Mount it to open it, unmount it to close it, and never call `showModal` yourself.

### Tool names stay boring

The tools' user is a language model, while the app's user is a person; both surfaces are real and neither substitutes for the other. An agent that has never seen this server can guess `run_build`, `read_findings`, `write_part_source`. It cannot guess a themed alias. Every clever name is an indirection that degrades in a fresh context. The brand can be distinctive; the interface cannot.

A new tool's name must sort before `sketch_part`. Codex sorts the tools by name and reads only the first and last 20,000 characters of the list, so each tool behind `sketch_part` pushes its text out of what is read, and two of them made every first sketch 1.9 seconds slower. `test_contract.py` guards the order.

### Never port Fusion scaffolding

Notch's Fusion timelines contain constructions that exist only to work around a stateful CAD kernel: `ChannelTool`, the 16-lobe comb, `CombWeb`, `JoinComb`, fixed over-counts, derive links. In code these are a `for` loop and an `import`. Porting them imports accidental complexity into a system that never had the problem.

What does survive is physics: the print doctrine, sliver thresholds, chamfer sizing limits, and chamfer ordering effects.

### Prefer `new_edges` over geometric selectors for chamfers

Each chamfer changes topology, so selectors resolved against pristine geometry drift once an earlier chamfer runs. `new_edges(before, combined=after)` returns exactly the edges an operation created and sidesteps the problem. It is the algebra-mode equivalent of a builder's `Select.LAST`. Reach for it before falling back on strict operation ordering.

### Two chamfered edges need room between them

More than `2 * chamfer_size` of face, or OCCT fails with `BRep_API: command not done`. This is the analogue of Fusion's `ASM_BL_NO_MATE` and it is the single most common way a part stops building. The trap: every edge chamfers fine on its own and only the batch fails, so testing them one at a time reports that nothing is wrong. Bisect the set.

### Systems are extracted, never scaffolded

Notch did not begin as a system; `block_width = 25.16` exists because a real wall got measured after parts existed. Guessing what is shared before you know propagates the wrong abstraction. The tool is `extract`, not `new system`.

It reports and does not rewrite, because choosing which free names become parameters and what the function is called are judgements about what the thing *is*, and noticing is the only mechanical part. Run over the finished port it found `system.slab()` in six files at once. **The test of a real extraction is what does not use it**: three parts still build their own plate, because they genuinely differ, and a helper with a flag for each of them would have been the wrong abstraction wearing the right name.

### Generated files stay nearly empty

Scaffolders traditionally emit commented placeholder blocks. That is fine for humans skimming and actively bad for an agent, where it is context to read past. A new part is a working part and a card with headings only.

### Verify before claiming

Untested code is a guess. Before saying something works: run it, trigger the exact path changed, and observe the result. For viewer changes that means a screenshot, not a DOM query. Two traps already hit here, both of which produced confident wrong conclusions:

- `elementFromPoint` skips `pointer-events: none` elements, so it reports the canvas covering an overlay when painting is fine.
- A repro that starts at equilibrium proves nothing. The ResizeObserver loop needs an initial size mismatch to ratchet against.

Also: `print(..., flush=True)` in the server. Python buffers stdout when it is not a tty, and buffered output makes debugging the watcher blind.

## Engine conventions

This is source-available under FSL-1.1-MIT, which converts each release to MIT two years after it ships. Build as though every file will be read by a stranger.

- **No secrets, ever.** No API keys, no absolute paths pointing into a home directory, no personal data in committed files or test fixtures.
- **Public API is `engine/src/nurb/__init__.py`.** Anything exported there is a promise. Everything else is internal and free to change. Keep the surface small.
- **Dependencies are a cost.** Nine right now: build123d, manifold3d, mcp, pillow, pypdfium2, pyserial, spyrrow, trimesh, websockets. manifold3d is there because editing a downloaded mesh as it is needs mesh booleans, and converting a dense mesh to a solid costs a minute a save. spyrrow is there because filling a plate with nested copies is a research-grade packing problem, and its solver is compiled Rust. pyserial is there because talking to a board over USB differs on each system, and it is pure Python with nothing to compile. Adding a tenth needs a reason that survives being asked out loud.
- **Watch the transitive license surface.** build123d is Apache-2.0, but it pulls nanocct, whose wheel bundles OCCT native libraries under LGPL-2.1-with-exception. That is fine while we dynamically link and do not redistribute them. It stops being automatic if nurb is ever bundled into a single-file binary, which would require shipping the OCCT license and keeping the library replaceable. Attribution lives in `THIRD-PARTY.md`.
- **Never commit Satoshi.** Its Fontshare license allows embedding it in the app and serving it on nurb.app, and forbids a public repository. `packages/ui/scripts/fetch-satoshi.sh` downloads it before the workbench and desktop builds (strict under `NURB_REQUIRE_FONTS=1`, which the release sets), and the site loads it from Fontshare's servers. The Nucleo icons in `Icon.tsx` are capped at 100 in public source by their license, and `@nurb/ui` stays private, because publishing it would make it an icon library.
- **Errors are the interface.** Most users will meet this tool through a failure. Tracebacks get trimmed to the user's own file; messages say what went wrong and what to do, never just "invalid input".
- **The doctrine ships in the package**, reached by an agent through the `read_guide` tool. One source of truth, assembled at call time so an upgrade cannot leave a stale copy teaching the wrong rules.
- **A new feature's how-to goes in a topic file, not doctrine.md.** `doctrine.md` is the core: only what every part needs before its first build, under 60k characters. Everything else is a topic in `engine/src/nurb/topics/<slug>.md`, claimed one of two ways. Its `functions:` line names the helpers it documents, so the vocabulary points the agent there before it writes a part. Its `rules:` line names the checks whose findings it answers, so a build that reports one returns `guides` pointing at the topic. A new print rule ships as a check plus the topic that answers it, and the core does not grow.
- **The workbench works offline.** Everything it *needs* is local: three.js and the fonts are bundled into `engine/src/nurb/workbench/` by the workbench build, because a CAD tool that needs a CDN is broken on a plane. Anything new the workbench imports is bundled too, and `pyproject.toml`'s `source-include` has to carry the output. Network is allowed for nudges that degrade silently, like the daily update check, which also stays out of headless renders.
- **Examples are tests.** `engine/examples/` holds real parts that the suite builds, so a broken example is a red build rather than a stale README.

## Style

- Match the surrounding code. Comments explain *why*, and only where the reason is not obvious from the code.
- No em-dashes in user-facing copy, docs, or comments.
- Commit messages describe what changed and why, in plain sentences.
- **Never hard-wrap prose. Ever.** One paragraph is one line; editors soft-wrap. This applies to every markdown and text file, and it applies even when the surrounding file is already wrapped: fix the paragraph you touch instead of matching the wrapping. Code, tables, and fenced blocks keep their formatting.
