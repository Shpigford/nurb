# nurb

Describe a part. Watch it build. Print it.

nurb is a free app for making 3D-printable parts by talking to the AI you already use. You say what you need in plain words. The part shows up in 3D, checked for your printer, and you change it by asking or by hand. Then you print it. You don't need to know any CAD.

<img width="2880" height="1768" alt="The nurb app: a birdhouse shaped like a cottage, beside the chat that asked for it" src="https://raw.githubusercontent.com/Shpigford/nurb/main/.github/app.png" />

**[Download for Mac](https://github.com/Shpigford/nurb/releases/latest/download/nurb.dmg)** ([Intel Macs](https://github.com/Shpigford/nurb/releases/latest/download/nurb-intel.dmg)) · **[Download for Windows](https://github.com/Shpigford/nurb/releases/latest/download/nurb-windows-x64-setup.exe)** (beta) · **[Download for Linux](https://github.com/Shpigford/nurb/releases/latest/download/nurb-linux-x86_64.AppImage)** (beta) · [iPhone and iPad](https://apps.apple.com/app/id6842592369)

[What it can do](https://nurb.app/can-do) · [What's new](https://nurb.app/changelog) · [nurb.app](https://nurb.app) · [Working on nurb](CONTRIBUTING.md)

## Make your first part

1. **Open the app.** It sets itself up the first time.
2. **Pick your AI.** nurb works with Claude, Codex, Antigravity, Cursor or Grok, on the plan you already pay for. The app shows which ones are ready and how to sign in.
3. **Say what you need.** For example:

   > Make an adapter that connects my shop vac hose to the dust port on my table saw

4. **Change it until it's right, then click Print this part.** Download the 3MF, or open it in your slicer.

## How it works

### Describe it

Type it, or attach a photo, a PDF, a 3D scan or a file from your slicer. A see-through sketch shows up while your AI is still planning, so you can redirect it early. When a size matters and you haven't given it, your AI asks. A size it had to guess stays marked as a guess until somebody measures it.

<img width="2068" height="1376" alt="A see-through blue sketch of the birdhouse with its roof, entrance, walls and floor labeled" src="https://raw.githubusercontent.com/Shpigford/nurb/main/.github/sketch.webp" />

### Change it

- **By talking.** Click a face, an edge or a hole and it goes in your message, so "make this thicker" means that spot.
- **By hand.** Click an outside edge to round it, or a flat face to add a hole. **Part settings** has the choices the part offers, such as words, counts and colors, with every size as a number you can type.
- **By asking.** Ask "how does the roof stay on?" and your AI turns the part to the spot, points at it, and cuts the part open if the answer is inside.

Measure, cut a section, pull an assembly apart or swing a hinge from the bar under the part. Every version is kept, and **History** brings any of them back.

### Print it

**Print** shows the part on your printer's bed, with how many to make and what else to have ready. Pick another side to print on, or fill the bed with copies. nurb knows 125 printers and sizes its checks to yours. The print time and filament come from the slicer you have: Bambu Studio, OrcaSlicer, Flash Studio or PrusaSlicer.

<img width="2068" height="1376" alt="The birdhouse walls on a printer’s bed, with the print time, the filament and the screws they need" src="https://raw.githubusercontent.com/Shpigford/nurb/main/.github/print.webp" />

### Put it together

**Assemble** walks through the steps one at a time, with the piece that goes on next and the screws that hold it. Save them as a PDF if you'd rather have paper.

<img width="2068" height="1422" alt="Step 3 of the birdhouse: the chimney above the hole it pushes into, beside the list of pieces and screws" src="https://raw.githubusercontent.com/Shpigford/nurb/main/.github/assemble.webp" />

## What else it does

- **Your other tools.** nurb also designs for a saw, a laser, a Cricut and a CNC router, and makes the cut list or the file. Flat metal parts come as a DXF to order. These files are new, so check the size in your machine's program and try scrap first.
- **Big assemblies.** Drawers, frames, hinges and hardware in one project. A change rebuilds only the pieces it touched, and the print plate spreads the set over as many beds as it needs.
- **Moving parts.** Drag a lid through its swing. nurb marks where a latch catches or where the pieces hit.
- **Fit tests.** Before a long print, make a small piece of just the spots that have to fit, print it, and say how it went.
- **Text and colors.** Names, labels and logos, raised, engraved or flush. Each color gets its own filament in the 3MF.
- **Parts bigger than the bed.** They print in pieces that line up again.
- **Links.** **Share** makes a page anyone can open in a browser, with the part in 3D and its files.
- **Your files.** 3MF, STL, STEP and GLB. Parts are real solids, so the STEP file opens in Fusion or FreeCAD.

[The full list is at nurb.app/can-do.](https://nurb.app/can-do)

## The checks

Every version is checked before you print it, and a problem shows up on the spot it's about. Nothing is blocked: the checks are there so your AI can fix a problem while it's still on the screen.

```
solids            more than one body, or none: a part that came apart
sealed_cavity     a hollow with no way out, and what's meant to be in it
object            the part cutting into the thing it's built to hold
text              letters too small for their strokes to print
mesh              a surface that doesn't close, as the slicer would see it
overhang          downward faces past 45 degrees, and gaps too wide to bridge
floating          a region whose first layer would be laid on air
hole_ceiling      a blind hole's flat ceiling, the counterbore case
min_wall          walls thinner than the nozzle can print
sliver            faces too small to print as anything but a smear
concave_cosmetic  an edge finish laid into an inside corner
bed_bevel         an edge finish on the edges that meet the bed
warp_risk         large first layers with corners likely to lift as they cool
pin               a free-standing pin too thin to be more than its outline
stability         a part that tips over while it prints
projection_ratio  how far a part reaches off a wall for its height
build_volume      does it fit the printer at all
```

Assemblies add `motion`, which swings each joint through its range and names the position where something hits.

A clean result means no problem was found. `min_wall` checks sample points, so it can miss a pinch between them.

## Platforms

| | Needs | Updates |
| --- | --- | --- |
| **Mac** | Apple silicon or Intel | Updates itself |
| **[Windows](https://nurb.app/windows)** (beta) | 64-bit Windows 10 or 11 | Updates itself |
| **[Linux](https://nurb.app/linux)** (beta) | 64-bit Ubuntu 22.04 or newer, or a system like it | The AppImage updates itself. Install each new [.deb](https://github.com/Shpigford/nurb/releases/latest/download/nurb-linux-amd64.deb) by hand |
| **[iPhone and iPad](https://nurb.app/ios)** | iOS 18, and nurb on a computer | App Store |
| **[Android](android/README.md)** | Android 9, and nurb on a computer | No public download yet. You can build it from this repository |

**If Windows says it protected your PC,** click **More info**, check that the publisher is Josh Pigford, then **Run anyway**.

**The phone apps** ask for parts, show them in 3D and send them to the slicer on your computer. The computer does the designing. Connect one in **Settings > Devices**.

**Your parts stay on your computer,** and there's no nurb account. The AI you talk to runs in the cloud, so designing a part needs an internet connection.

**Where a part's code runs.** Your AI writes each part as a small program. Building the part runs that program on your computer. On a Mac, it can open only its own project, nurb itself, and your computer's fonts and system files. It can't use the internet, change your files or start other programs. On Windows and Linux nothing is blocked yet, so it can do anything you can, and what it reads can reach your AI. On every computer, a part someone shares with you asks before it builds the first time. Only open parts from people you trust.

## Use your own terminal

**Settings > Connect another agent** has one command each for Claude Code, Codex, Antigravity and Cursor. Paste it once and that tool works on the same parts, with the app showing what it does.

For the curious, a part is a small Python function, and its defaults are the sizes you see in Part settings:

```python
from nurb import *

@part
def hose_adapter(vac_end=57.6, tool_end=35.0, wall=2.4):
    ...
```

## Troubleshooting

**The first build takes about 45 seconds.** The CAD engine is loading. It stays loaded, and changes after that are much faster.

**There's no print time.** Install a slicer that has a profile for your printer and nozzle. If you have several, choose one in Settings. For a Flashforge Creator 5 Pro, choose Flash Studio. On Linux, put the unpacked app's `bin` folder on your `PATH` so nurb can find `flash studio`. You can download the 3MF either way.

**You're coming from nurb 0.x.** Your projects come across the first time the new version opens, and **Import folder** brings over any that don't. Old chats stay behind. The `nurb` command line and the PyPI package are gone.

## Work on nurb

Setup, tests and how the pieces fit together are in [CONTRIBUTING.md](CONTRIBUTING.md). In short, with [uv](https://docs.astral.sh/uv/) and Node 22 or newer:

```bash
git clone https://github.com/Shpigford/nurb.git
cd nurb
npm ci
npm run build --workspace packages/workbench
npm run dev
```

That serves the part page and the engine in your browser with an empty scratch library, away from your real one.

## License

[FSL-1.1-MIT](LICENSE). Source-available for any purpose except building a competing product, and converts to plain MIT two years after each release.

Copyright 2026 Ordinary Systems LLC.

### Third-party notices

nurb uses **Open CASCADE Technology** (OCCT) for all B-rep geometry, reached through [build123d](https://github.com/gumyr/build123d) (Apache-2.0) and the `nanocct` bindings (Apache-2.0). OCCT is licensed under [LGPL-2.1 with an additional exception](https://dev.opencascade.org/resources/licensing). The Windows runtime archive includes OCCT as separate, dynamically linked libraries alongside the LGPL and exception texts. Other platforms install OCCT as a dependency. You can replace the libraries and find the license and kernel sources in Settings > About.

nurb **does** redistribute [three.js](https://threejs.org) (MIT), bundled into the workbench page so it works with no network. Same for the workbench's fonts, [JetBrains Mono](https://www.jetbrains.com/lp/mono/) and [Instrument Sans](https://github.com/Instrument/instrument-sans), both SIL OFL 1.1.

nurb also redistributes the fonts it draws text on parts with, each under the SIL OFL 1.1 with its license beside it in `engine/src/nurb/fonts/`: [Liberation Sans](https://github.com/liberationfonts/liberation-fonts) Bold, [Archivo Black](https://github.com/Omnibus-Type/ArchivoBlack), [Stardos Stencil](https://fonts.google.com/specimen/Stardos+Stencil) Bold, and 40 families from [Google Fonts](https://github.com/google/fonts/tree/main/ofl), listed with their files in `engine/src/nurb/text.py`. Caveat, Nunito, DynaPuff, Baloo 2, Fredoka, Big Shoulders Stencil Display, Cinzel and Rubik are published only as variable fonts; nurb ships one static weight of each, cut with fontTools' instancer with overlaps removed, which their licenses allow since none reserves a font name. The pages nurb prints use two small static weights of Instrument Sans, cut the same way by `scripts/page_fonts.py`, with the license beside them in `engine/src/nurb/brand/`.

Other dependencies: trimesh (MIT), manifold3d (Apache-2.0) for the mesh booleans behind `load_mesh`, websockets (BSD-3-Clause), numpy (BSD-3-Clause), and the official MCP SDK `mcp` (MIT), which brings starlette, uvicorn, httpx2, pydantic and jsonschema with it: 27 packages and about 27 MB in a bare venv, measured on mcp 2.2.0. Pillow (MIT-CMU) downscales reference photos before a model reads them.

The drawing reader renders PDFs with [pypdfium2](https://github.com/pypdfium2-team/pypdfium2) (Apache-2.0 or BSD-3-Clause). Its wheels include PDFium and the accompanying third-party licenses.

Fill the plate nests copies with [spyrrow](https://github.com/PaulDL-RS/spyrrow) (MIT), which wraps the [sparrow](https://github.com/JeroenGar/sparrow) solver (MIT) and its collision engine [jagua-rs](https://github.com/JeroenGar/jagua-rs) (MPL-2.0). The Windows runtime archive includes the published wheel unmodified, and other platforms install it. The links above have the source.
