# nurb

Tell your AI what you need printed. Watch the part take shape live. Print it.

nurb turns the AI you already pay for into a CAD partner for 3D printing. You describe the part in plain words, the AI models it, and every version is measured against print physics and shown to you in a live viewer. You judge, change a size if you like, click `3mf`, print.

<img width="1600" height="1000" alt="The nurb app: a floppy drive phone stand built as an assembly of two parts, with SAVE added to the disk label from the conversation" src="https://raw.githubusercontent.com/Shpigford/nurb/main/.github/app.png" />

## Get it

[**Download for Mac**](https://github.com/Shpigford/nurb/releases/latest/download/nurb.dmg) on Apple silicon ([Intel Macs here](https://github.com/Shpigford/nurb/releases/latest/download/nurb-intel.dmg)), [**download for Windows**](https://github.com/Shpigford/nurb/releases/latest/download/nurb-windows-x64-setup.exe) on 64-bit Windows 10 and 11, or [**download for Linux**](https://github.com/Shpigford/nurb/releases/latest/download/nurb-linux-x86_64.AppImage) (an AppImage, for 64-bit Ubuntu 22.04 or newer and systems like it; there is also a [.deb](https://github.com/Shpigford/nurb/releases/latest/download/nurb-linux-amd64.deb)). Open it and describe what you want to print. Everything is in that one window: your projects, the conversation, and the live viewer. It sets itself up the first time you open it and updates itself after that.

Windows is in beta. Because nurb is new there, Windows may say it protected your PC the first time you run the installer: click **More info**, check that the publisher is Josh Pigford, then **Run anyway**. [nurb.app/windows](https://nurb.app/windows) has the rest, including what differs from the Mac. Linux is in beta too. [nurb.app/linux](https://nurb.app/linux) has the install steps: the AppImage updates itself, and the .deb is updated by installing the next one.

Then say something like:

> Make an adapter that connects my shop vac hose to the dust port on my table saw

The part appears while you read the reply. When it looks right: change a size if you want, click `3mf`, print.

## On your iPhone and iPad

[nurb for iPhone and iPad](https://nurb.app/ios) puts the conversation in your pocket. Ask for a part by typing, dictating or sending a photo, turn it around in 3D, and open it in your slicer on the Mac. Your Mac does the designing, so connect the phone from **Settings > Phones** in the app. It's free on the [App Store](https://apps.apple.com/app/id6842592369).

## On Android

The [Android companion](android/README.md) brings the part library, an interactive 3D view, and the conversation to Android 9 and later. Build an installable APK with the included Gradle wrapper, then paste a pairing link from Settings > Phones on your computer. Your computer runs the CAD engine and your chosen AI. The bundled example parts work without pairing.

## Bring your own AI

The chat inside the app runs the agent you already have: Claude Code, Codex, Antigravity, Cursor or Grok, on your own subscription. Prefer your own terminal? **Settings > Connect** has one copyable command each for Claude Code, the Codex CLI, Antigravity, and Cursor. Paste it once and that tool designs parts in your projects through the same tools the app uses, with the same live viewer showing you what it does.

**Coming from nurb 0.x?** The update brings your projects across on its own the first time 1.0 opens, parts, notes, measurements and all. A folder that doesn't make it says so, and **Import folder** brings it over by hand.

**Your parts stay on your computer.** Modeling, checking, the viewer, and export all run locally, with no nurb account. The AI you talk to runs in the cloud, so designing a part needs an internet connection.

## What you get

**A live view of every change.** Every edit updates the viewer without moving your camera. Orbit it and watch it evolve as you talk, and a build that fails leaves the last good version on screen.

**Every dimension is yours to change.** Set any count, option or size of the part by hand. Words on the part get a text box, and choices like a font get a picker. Change them until it looks right, click `Save as default`, and the change is saved where the AI sees it too.

**Point at it, name it.** Click the model, and the face, edge, hole or spot you clicked goes into your message, so "make this thicker" means exactly there. Shift-click to add more places. **Label a spot** gives a place a lasting name like "hinge pin" or "cable exit", and the label says so if a change moves the surface out from under it.

**Text on parts.** Name tags, bin labels, filament swatches, a part number on an enclosure. Change the words by typing, and the part rebuilds as you type. Letters can stand up, be engraved, or sit flush in a second color, and the 3MF puts them on their own filament so your slicer opens it two-color. Text is drawn in fonts nurb ships, so a part builds the same on every computer, and a check warns when letters are too small for your nozzle.

**Multi-color parts.** A dark screen inlay, red knobs, a white key on a black pad: each region of a part can have its own color. Pick from filament swatches or any color you like, or press **Suggest colors** in the chat and your AI picks a scheme. The 3MF gives each color its own filament, already loaded in the slicer project, and the print estimate includes the purge between colors.

**Fit tests before long prints.** Before your AI calls a part that takes over an hour to print ready, it makes a small test piece of just the spots that have to fit. The long part shows **Fit not tested** until you print the test and answer **Did it fit?**, and **Too loose** or **Too tight** tells your AI what to change. When the fit is a gap, the test can print it at a few sizes side by side, each labeled, so you answer **Which one fit?** and nurb keeps that number. The next project on the same printer and material is offered it as its starting point.

**Fill the plate with copies.** Set **Copies** in a part's Print view, or use **Fill with one part** on a project's print plate. nurb turns and nests as many as it can find room for on your printer's bed, or lays out the number you type. The count climbs as it searches, and you can stop at any point. Change the part and the plate fills again. The download keeps every copy where you see it, and your slicer gives the print time for the whole plate and for each copy.

**Projects and the print plate.** Parts that belong together, like bins and the rail they hang on, live in one project with one tab. Each part has its own chat, and the pieces of an assembly share a chat. Use the project chat on Overview for changes across the set. The overview shows every part and what printing one of each takes. The print plate lays the set out in rows on your printer's bed: set how many of each, leave one off, or ask your AI to set it up. A set too big for one bed splits across plates, one 3MF each, and Bambu Studio or OrcaSlicer can take the whole set and pack it onto their own plates.

<img width="1600" height="1000" alt="A project's print plate: thirteen parts laid out in rows across two plates, with a count for each part and the print time" src="https://raw.githubusercontent.com/Shpigford/nurb/main/.github/plate.png" />

**Assemblies.** A part built from other parts shows them in place and moves between the assembled model and each piece you print. Downloading it gives each part in its print orientation, side by side on the bed. A moving joint is swung through its travel and checked for collisions, and a stand-in object shows the thing a part holds, like the phone on a phone stand, without ever printing.

**Every version kept.** Each save of a part is kept, grouped by the chat message that asked for it. Open **History** to look at an earlier version and restore it. Nothing saved after it is lost, and your AI can do the same when you ask it to go back.

**Share a link.** **Share** makes a public link anyone can open in a browser, no account needed: the part in 3D, its size, and 3MF and STL downloads. **Open in nurb** on a shared link adds a copy to the other person's library at the settings it was shared with. To post a part somewhere else, **Turntable GIF** in the download menu saves a short loop of it turning, in its colors. On macOS, model code builds in a locked-down space with no internet access and no access to the rest of the Mac. On Windows and Linux, model code runs with your account's access to files and the network, so build models from sources you trust.

**Print problems caught before the printer.** Fifteen printability rules run against the exact solid, not an approximation: overhangs, thin walls, floating islands, warp-prone first layers, parts that tip over. Findings pin themselves to the exact faces they fired on, so a "wall too thin" warning points at the exact spot on the model.

**Print time and filament cost up front.** The viewer's print time row drives the slicer you already have (Bambu Studio, OrcaSlicer, Flash Studio or PrusaSlicer) and answers with minutes and grams, so a design change that doubles the print time is caught while the design can still move.

**A 3MF that opens ready to print.** Exports default to 3MF with the print settings the part justifies already embedded: infill, walls, and a brim when the checks say the corners will lift. Your slicer opens it tuned, or **Open in** sends it straight to Bambu Studio, OrcaSlicer, Flash Studio or PrusaSlicer. STL, STEP, and GLB are one click away.

**Parts that fit the real world.** The dimensions that matter are recorded with how they were measured, and nurb refuses to let the AI guess them. A guess has to be marked as one, and stays marked until somebody picks up a caliper. Paste a photo into the chat and the AI can look at it to recognize the product or standard it has to fit. Attach a PDF, or a 3MF or STL from your slicer, and the AI sees that too.

**Real CAD underneath.** Parts are true B-rep solids on the OCCT kernel, the same math as commercial CAD, not meshes. Chamfers and fillets are real operations, and STEP export means the part opens in Fusion or FreeCAD.

## The checks

The AI cannot see, so the checks are its eyes. Rules run against the exact solid and findings come back with coordinates:

```
solids            more than one body, or none: a part that came apart
text              letters too small for their strokes to print
mesh              a valid solid whose triangles do not close, as the slicer would see it
overhang          downward faces past 45 degrees, bridges told from cantilevers
floating          a region whose first layer would be laid on air
hole_ceiling      a blind hole's flat ceiling, the counterbore case
min_wall          thinnest section, ray cast corrected by an inscribed sphere
sliver            faces too small to print as anything but a smear
concave_cosmetic  polish laid into an inside corner
bed_bevel         polish laid on the edges that meet the build plate
warp_risk         large first layers with corners likely to lift as they cool
pin               a free-standing pin too thin to be more than perimeters
stability         center of mass outside the footprint
projection_ratio  reach over height, for a part cantilevered off a wall
build_volume      does it fit the printer at all
```

Assemblies add one more: `motion` swings each joint through its declared range and names the angle where a part hits something.

Findings never block the work. They are there so the AI can fix a problem before you meet it on the bed.

## Your printer

nurb ships 27 printer profiles across Bambu Lab, Prusa, Voron, Creality and Anycubic. Name your machine once and every project on this computer knows the bed: the checks size themselves to it, the viewer labels the plate with it, and slicing and export use it. The first time the viewer needs to know which printer this is for, it asks, and that answer is remembered.

## Around the app

Open several parts in tabs and keep working in each while your AI works in another. Queue your next message while your AI is still on the last one. The app follows your computer's light or dark setting, has keyboard shortcuts for the library and the part (⌘N, ⌘O, ⌘F on macOS; Ctrl+N, Ctrl+O, Ctrl+F on Windows and Linux; L and P everywhere), and plays a chime when a long job finishes. The app updates itself on Mac and Windows, and as an AppImage on Linux.

## Memory between sessions

AIs forget everything between sessions, so each part keeps its own history: every revision of its source, every build, and the conversation that made it. Dimensions that came from the real world are recorded with how they were obtained, and asking for one that was never measured raises an error instead of letting the model guess. No geometry check can catch a wrong guess; that failure only shows up when the printed part meets the real object.

## How parts are described

You never have to read this, but for the curious: a part is a small Python function the AI writes, and its keyword defaults are the parameters. That one line is where the viewer's controls and the tests both come from.

```python
from nurb import *

@part
def hose_adapter(vac_end=57.6, tool_end=35.0, wall=2.4):
    ...
```

## Troubleshooting

**The first build takes about 45 seconds.** That is the CAD kernel loading cold. It stays loaded, and every change after that lands in well under a second.

**Print time says no slicer.** Install a slicer that has a profile for your printer and nozzle. For a Flashforge Creator 5 Pro, choose Flash Studio in Settings if you have several slicers. On Linux, put the unpacked app's `bin` folder on your `PATH` so nurb can find `flash studio` and its bundled profiles. Export still writes the 3MF either way.

**A check passed but the print failed on a thin wall.** `min_wall` samples faces, so a pinch nothing lands near can be missed. A clean result means "no thin walls found", not "no thin walls".

## Coming from 0.x

1.0 is the app. The `nurb` command line, the skill file and the PyPI package are gone: a project now lives in a database on your computer instead of a folder of files, which is what gives every part its revision history and keeps the app and the agent from overwriting each other. Your old projects come across on their own the first time 1.0 opens (**Import folder** brings over any that don't), and an agent in your terminal reaches the same parts through **Settings > Connect**.

Two things don't carry over. Conversations from 0.x stay behind, so each part starts a fresh chat. And the app no longer brings its own copy of Claude Code: to chat with Claude, install Claude Code once (the app shows how) and sign in.

Some 0.x tools are not in 1.0 yet: the stress button, reading phone scans and target meshes, card variants and the hinge slider for assemblies.

## Contributing

Architecture, dev setup, testing, and the release process live in [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[FSL-1.1-MIT](LICENSE). Source-available for any purpose except building a competing product, and converts to plain MIT two years after each release.

Copyright 2026 Ordinary Systems LLC.

### Third-party notices

nurb uses **Open CASCADE Technology** (OCCT) for all B-rep geometry, reached through [build123d](https://github.com/gumyr/build123d) (Apache-2.0) and the `nanocct` bindings (Apache-2.0). OCCT is licensed under [LGPL-2.1 with an additional exception](https://dev.opencascade.org/resources/licensing). The Windows runtime archive includes OCCT as separate, dynamically linked libraries alongside the LGPL and exception texts. Other platforms install OCCT as a dependency. You can replace the libraries and find the license and kernel sources in Settings > About.

nurb **does** redistribute [three.js](https://threejs.org) (MIT), bundled into the workbench page so it works with no network. Same for the workbench's fonts, [JetBrains Mono](https://www.jetbrains.com/lp/mono/) and [Instrument Sans](https://github.com/Instrument/instrument-sans), both SIL OFL 1.1.

nurb also redistributes the fonts it draws text on parts with, each under the SIL OFL 1.1 with its license beside it in `engine/src/nurb/fonts/`: [Liberation Sans](https://github.com/liberationfonts/liberation-fonts) Bold, [Archivo Black](https://github.com/Omnibus-Type/ArchivoBlack), [Stardos Stencil](https://fonts.google.com/specimen/Stardos+Stencil) Bold, and 40 families from [Google Fonts](https://github.com/google/fonts/tree/main/ofl), listed with their files in `engine/src/nurb/text.py`. Caveat, Nunito, DynaPuff, Baloo 2, Fredoka, Big Shoulders Stencil Display, Cinzel and Rubik are published only as variable fonts; nurb ships one static weight of each, cut with fontTools' instancer with overlaps removed, which their licenses allow since none reserves a font name.

Other dependencies: trimesh (MIT), manifold3d (Apache-2.0) for the mesh booleans behind `load_mesh`, websockets (BSD-3-Clause), numpy (BSD-3-Clause), and the official MCP SDK `mcp` (MIT), which brings starlette, uvicorn, httpx2, pydantic and jsonschema with it: 27 packages and about 27 MB in a bare venv, measured on mcp 2.2.0. Pillow (MIT-CMU) downscales reference photos before a model reads them.

The drawing reader renders PDFs with [pypdfium2](https://github.com/pypdfium2-team/pypdfium2) (Apache-2.0 or BSD-3-Clause). Its wheels include PDFium and the accompanying third-party licenses.

Fill the plate nests copies with [spyrrow](https://github.com/PaulDL-RS/spyrrow) (MIT), which wraps the [sparrow](https://github.com/JeroenGar/sparrow) solver (MIT) and its collision engine [jagua-rs](https://github.com/JeroenGar/jagua-rs) (MPL-2.0). The Windows runtime archive includes the published wheel unmodified, and other platforms install it. The links above have the source.
