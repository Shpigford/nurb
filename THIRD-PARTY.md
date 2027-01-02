# Third-party notices

nurb uses **Open CASCADE Technology** (OCCT) for all B-rep geometry, reached through [build123d](https://github.com/gumyr/build123d) (Apache-2.0) and the `nanocct` bindings (Apache-2.0). OCCT is licensed under [LGPL-2.1 with an additional exception](https://dev.opencascade.org/resources/licensing). The Windows runtime archive includes OCCT as separate, dynamically linked libraries alongside the LGPL and exception texts. Other platforms install OCCT as a dependency. You can replace the libraries and find the license and kernel sources in Settings > About.

nurb **does** redistribute [three.js](https://threejs.org) (MIT), bundled into the workbench page so it works with no network, and into `site/shared-view.js`, which draws the parts behind shared links. Same for the workbench's fonts, [JetBrains Mono](https://www.jetbrains.com/lp/mono/) and [Instrument Sans](https://github.com/Instrument/instrument-sans), both SIL OFL 1.1.

nurb also redistributes the fonts it draws text on parts with, each under the SIL OFL 1.1 with its license beside it in `engine/src/nurb/fonts/`: [Liberation Sans](https://github.com/liberationfonts/liberation-fonts) Bold, [Archivo Black](https://github.com/Omnibus-Type/ArchivoBlack), [Stardos Stencil](https://fonts.google.com/specimen/Stardos+Stencil) Bold, and 40 families from [Google Fonts](https://github.com/google/fonts/tree/main/ofl), listed with their files in `engine/src/nurb/text.py`. Caveat, Nunito, DynaPuff, Baloo 2, Fredoka, Big Shoulders Stencil Display, Cinzel and Rubik are published only as variable fonts; nurb ships one static weight of each, cut with fontTools' instancer with overlaps removed, which their licenses allow since none reserves a font name. The pages nurb prints use two small static weights of Instrument Sans, cut the same way by `scripts/page_fonts.py`, with the license beside them in `engine/src/nurb/brand/`.

Other dependencies: trimesh (MIT), manifold3d (Apache-2.0) for the mesh booleans behind `load_mesh`, websockets (BSD-3-Clause), numpy (BSD-3-Clause), and the official MCP SDK `mcp` (MIT), which brings starlette, uvicorn, httpx2, pydantic and jsonschema with it: 27 packages and about 27 MB in a bare venv, measured on mcp 2.2.0. Pillow (MIT-CMU) downscales reference photos before a model reads them.

The compiled part of nurb's engine, `engine/native/`, is built with [PyO3](https://github.com/PyO3/pyo3) (MIT or Apache-2.0) and contains parts of it, of [once_cell](https://github.com/matklad/once_cell) (MIT or Apache-2.0) and of Rust's standard library (MIT or Apache-2.0).

The drawing reader renders PDFs with [pypdfium2](https://github.com/pypdfium2-team/pypdfium2) (Apache-2.0 or BSD-3-Clause). Its wheels include PDFium and the accompanying third-party licenses.

What nurb knows of each board is in `engine/src/nurb/board_data/boards.json`. Its names, USB numbers, pins and built-in modules are read from the sources of [CircuitPython](https://github.com/adafruit/circuitpython), [TinyUF2](https://github.com/adafruit/tinyuf2), the [Adafruit nRF52 Bootloader](https://github.com/adafruit/Adafruit_nRF52_Bootloader) and [uf2-samdx1](https://github.com/adafruit/uf2-samdx1), all MIT, by `scripts/gather_boards.py`. No file of theirs is copied, and CircuitPython itself comes from its maker when somebody puts it on a board.

What nurb knows of CircuitPython's drivers is in `engine/src/nurb/board_data/drivers.json`: names, one sentence each and what they import, read from the [Adafruit CircuitPython Bundle](https://github.com/adafruit/Adafruit_CircuitPython_Bundle) by `scripts/gather_drivers.py`. The bundle's own license is MIT, and each driver names its license in its own repository. No driver is copied here or shipped with nurb: the bundle comes from its maker when a program that needs one goes on a board.

The ready program for the small screen, `engine/src/nurb/ready/screen/screen.py`, sets the screen up the way [Adafruit's driver](https://github.com/adafruit/Adafruit_CircuitPython_DisplayIO_SSD1306) does: the start bytes and the call that uses them are from there, under the MIT license, which stands beside it in `engine/src/nurb/ready/screen/LICENSE`.

The pretend chip on which nurb tries an Arduino's program, `engine/src/nurb/avr8js/`, is eight files of [avr8js](https://github.com/wokwi/avr8js) 0.21.2 by Uri Shaked and contributors, copied unchanged from its npm package, under the MIT license, which stands beside them.

nurb talks to boards on USB with [pyserial](https://github.com/pyserial/pyserial) (BSD-3-Clause).

Fill the plate nests copies with [spyrrow](https://github.com/PaulDL-RS/spyrrow) (MIT), which wraps the [sparrow](https://github.com/JeroenGar/sparrow) solver (MIT) and its collision engine [jagua-rs](https://github.com/JeroenGar/jagua-rs) (MPL-2.0). The Windows runtime archive includes the published wheel unmodified, and other platforms install it. The links above have the source.

The T-clips for IKEA SKÅDIS and their seats, `engine/src/nurb/tclips.py`, are the [Skadis T-Clip System](https://www.printables.com/model/256896-skadis-t-clip-system) by Line Arc Line, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). nurb draws both anew from the measurements of its files, for any board thickness, and adds a clip without a handle. None of its files is shipped. [docs/makers/PEGBOARDS.md](docs/makers/PEGBOARDS.md) has the details.

The Android app has [its own notices](android/NOTICE.md).
