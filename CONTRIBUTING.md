# Contributing to nurb

The [README](README.md) is about using nurb. This file is about hacking on it.

## What you agree to

By opening a pull request you say that you wrote the change, or have the right to submit it. You give Ordinary Systems LLC a permanent, worldwide, royalty-free, irrevocable and non-exclusive right to use, change, distribute and sublicense it as part of nurb, under the current license or another one, including through app stores. You keep the copyright, and you can use your work anywhere else.

## How it works

### The build loop

`uv run python -m nurb.serve` (from `engine/`) starts one long-lived process: an SQLite database of projects and parts, the MCP tool surface an agent drives, and an HTTP plus websocket server on one port (7373 by default, or the next free one; `--port` pins it). Builds run in a spawned worker that stays warm, because importing the OCCT kernel costs about 45 seconds cold. After that, rebuilds run 30 to 400ms depending on the part, which matters because an agent iterates in build-check cycles, dozens per part.

A build flows like this:

```
an agent calls run_build
  -> the project is materialized out of the database into a scratch folder
  -> @part functions rebuild with the requested overrides
  -> the B-rep is tessellated (a direct indexed read of OCCT's triangles, ~30ms)
  -> the GLB and the findings land in a build_runs row
  -> the workbench is told over the websocket and swaps the mesh
```

A build error takes the same path: the traceback is trimmed to the user's own part file, the run row says `error`, and the last good geometry stays on screen. A fault that kills the kernel outright is contained too, because the worker is a separate process; the run row says the engine stopped and the next build starts a new worker.

### The workbench

`packages/workbench` is a React page built into `engine/src/nurb/workbench/`: three.js, Z-up, camera persistence across rebuilds, sizes from the keyword parameters, tools for measuring, cutting and pulling apart, check findings pinned to the faces they fired on, and a Print and an Assemble view beside the design. The desktop app embeds the same page, so a browser tab and the app show the same thing.

### The modules

| Module | What it owns |
|--------|--------------|
| `engine/src/nurb/registry.py` | `@part`, signature introspection: keyword defaults become parameters |
| `engine/src/nurb/builder.py` | load, build, tessellate, GLB |
| `engine/src/nurb/checks.py` | the printability rules, convexity, `Finding`/`Context`, variants |
| `engine/src/nurb/probe.py` | what the inspect tool measures, in the rules' own units |
| `engine/src/nurb/polish.py` | the bisecting polish pass, and chamfer with real errors |
| `engine/src/nurb/crown.py` | `crown()`, a rounded bead on a rim, on request |
| `engine/src/nurb/orient.py` | `stand()`, the diagonal print stance with its bed facet |
| `engine/src/nurb/holes.py` | `hole()` and `counterbore()`, screw holes from the ISO tables |
| `engine/src/nurb/hinges.py` | `add_hinge()` and `living_hinge()`, hinges between two bodies |
| `engine/src/nurb/grip.py` | `knurl()` and `grip_pattern()`, grip textures built as a mesh |
| `engine/src/nurb/threads.py` | `thread()`, a matched outside and inside thread that prints upright |
| `engine/src/nurb/snaps.py` | `snap_arm()` and `snap_ring()`, snap fits sized from the strain the plastic takes |
| `engine/src/nurb/bearings.py` | `bearing()` and `pin()`, pockets for ball and linear bearings, steel pins, rods and screw axles |
| `engine/src/nurb/joints.py` | `dovetail()`, `puzzle()` and `sliding_lid()`, printed pieces that lock by shape |
| `engine/src/nurb/assembly.py` | `assembly`, `use`, `hinge`, `obstacle` |
| `engine/src/nurb/mesh.py` | `import_stl()`, flat-faced meshes that can become a solid |
| `engine/src/nurb/scan.py` | measuring a foreign mesh in mm, a phone scan or a download |
| `engine/src/nurb/compare.py` | deviation from a target mesh, in both directions |
| `engine/src/nurb/measurements.py` | `measured()`, and the refusal to guess |
| `engine/src/nurb/card.py` | the card's AUTO block |
| `engine/src/nurb/edit.py` | the keyword-default rewrite behind Apply |
| `engine/src/nurb/extract.py` | duplication across sibling parts, up to alpha-equivalence |
| `engine/src/nurb/slicing.py` | the handoff to an installed slicer, and the two numbers back |
| `engine/src/nurb/render.py` | headless PNG through the numpy rasterizer in `raster.py`, no browser |
| `engine/src/nurb/db.py` | the SQLite schema: projects, parts, revisions, build runs |
| `engine/src/nurb/engine_run.py` | one build, from rows to a `build_runs` row, in a warm worker |
| `engine/src/nurb/materialize.py` | rows written back out as the folder the engine builds |
| `engine/src/nurb/folder.py` | `import_folder` and `checkout`, the doors between a folder and the store |
| `engine/src/nurb/spec.py` | the pinned build spec, and how an amendment merges into it |
| `engine/src/nurb/mcp_server.py` | the agent tool surface, defined by `tools.json` |
| `engine/src/nurb/toolschema.py` | `tools.json` rewritten for the Anthropic Messages API |
| `engine/src/nurb/guide.py` | doctrine, vocabulary and kernel notes as one document for a model |
| `engine/src/nurb/serve.py` | HTTP + websocket + MCP on one port |
| `engine/src/nurb/api.py` | the vocabulary, derived from `__all__` so it cannot drift |
| `engine/src/nurb/doctrine.md` | the design doctrine, shipped in the package, read by agents through the `read_guide` tool |
| `engine/src/nurb/topics/` | one feature's how-to per file, read through `read_guide(topic=...)`; a new feature's guidance, or a check's remedy, goes here, not in `doctrine.md`. `functions:` claims helpers and `rules:` claims checks |
| `engine/src/nurb/printers.toml` | shipped printer profiles |

The public API is `engine/src/nurb/__init__.py`: everything exported there is a promise, everything else is internal and free to change.

## Setup

Prerequisites:

- [uv](https://docs.astral.sh/uv/). It fetches the right Python (3.13+) on its own.
- A C compiler's linker, because a small part of the engine is compiled Rust (`engine/native/`): Xcode command line tools on macOS, `build-essential` on Linux, Visual Studio Build Tools on Windows. `uv sync` builds it, and fetches Rust for that when you don't have it.
- Node 22.18+ and npm for the workbench and desktop. The desktop tests are TypeScript files that an older Node 22 can't open.
- Python 3.10+ as `python3` for the scripts behind `npm run`. The one that comes with Apple's command line tools is 3.9 and too old for `npm run check:changed`.
- For the desktop app only, a Rust toolchain. On macOS, install Xcode command line tools. On Windows x64, install Visual Studio Build Tools with Desktop development with C++ and the Windows SDK, plus WebView2. See [the Windows build guide](desktop/WINDOWS.md). On Linux, install the [Tauri Linux prerequisites](https://v2.tauri.app/start/prerequisites/#linux) (WebKitGTK 4.1 and friends); `sh desktop/scripts/release-linux.sh` builds a .deb and an AppImage locally.

```bash
git clone https://github.com/Shpigford/nurb.git
cd nurb
npm ci                                      # the npm workspace: desktop/ and packages/*
npm run build --workspace packages/workbench  # the page the engine serves
cd engine
uv sync --locked --all-extras --dev
```

## Local development commands

Run these from the repository root after setup. Conductor is optional.

| Command | Purpose | Requirements |
| --- | --- | --- |
| `npm run check:fast` | Type check and test the desktop frontend. Pass `-- ui` or `-- workbench` to select a different workspace. | POSIX shell and Node |
| `npm run check:fast -- engine tests/test_api.py` | Run an engine-relative pytest target. | POSIX shell, Node and uv |
| `npm run check` | Run the full desktop, UI, workbench and engine checks, including Rust tests and host staging. | POSIX shell, Python 3.10+, uv, Node and the desktop build prerequisites |
| `npm run dev` | Serve the built workbench with a scratch engine library. | POSIX shell, Node and uv |
| `npm run py -- <script.py>` | Run a Python script of your own with the engine, away from your own settings and library. | Python 3 and uv |
| `npm run stop` | Stop this checkout's dev servers and desktop debug app. | macOS and Python 3 |
| `sh desktop/scripts/dev.sh` | Build and launch the Mac debug bundle in the foreground. | macOS and the desktop build prerequisites |
| `sh desktop/scripts/dev.sh --page` | Build only the page and show it in the debug app that is running, without a Rust build. | A running `dev.sh` |

Use Ctrl+C to stop a foreground process on other platforms. On native Windows use the [PowerShell build guide](desktop/WINDOWS.md), workspace commands such as `npm test -w desktop`, and `uv run pytest` from `engine/`.

The root checks and Mac launcher leave worker counts to the tools by default. On shared machines, use `NURB_WORKERS=3 npm run check` to limit frontend tests, Rust builds and tests, and the full pytest run. Set `NURB_PYTEST_WORKERS` separately for memory-heavy engine tests; `auto` takes as many processes as the computer has free. Existing `CARGO_BUILD_JOBS` and `RUST_TEST_THREADS` take precedence. The full check and Mac launcher use an installed `sccache` unless `RUSTC_WRAPPER` is already set.

Scripts that build or test a lot start through `scripts/queue.sh`. If your computer has a queue for heavy jobs, `~/.local/bin/slot` or the program that `NURB_QUEUE` names, they take their turn in it. Without one, which is the normal case, they simply run. `NURB_QUEUE=` with nothing after it leaves the queue out.

The server uses `.nurb-dev/home` in this checkout and chooses a free port. Override these with `NURB_HOME` and `NURB_PORT`. The Mac debug launcher uses `~/.nurb-dev` unless you set `NURB_DESKTOP_DATA`. Both, and `npm run tauri dev`, also keep their settings there, so they don't see your printers, and the first two take a scratch home folder, so no AI is signed in. Add `--own-settings` to use your own (`npm run dev -- --own-settings`); the library stays a scratch one, except with `npm run tauri dev`.

With `CONDUCTOR_PORT` set, the server defaults to that port and both launchers use separate scratch directories under `.context/tmp/dev`. Outside CI, this also defaults the local scripts to three workers and two pytest workers. Explicit settings still win. Direct workspace commands and Cargo retain their own worker defaults.

## Run it against a real project

`engine/examples/notch` and `engine/examples/demo` are real projects. Serve the checkout from `engine/` and bring one in:

```bash
uv run python -m nurb.serve
```

Import `engine/examples/notch` from the app, or from any agent connected to that server, and the parts show up in the workbench.

The workbench URL takes `?part=<name>&variant=<name>` to deep-link the exact configuration you want looked at.

## Dependencies are a cost

Runtime dependencies: build123d, manifold3d, mcp, pillow, pypdfium2, pyserial, spyrrow, trimesh, websockets. Adding another dependency needs a strong, stated reason. Anything new the workbench imports is bundled into `engine/src/nurb/workbench/` by its own build, because the workbench must keep working with no network.

## Testing

```bash
uv run pytest           # the suite
uv run pytest -n 2 --dist loadfile  # keep shared fixtures together and leave room for other worktrees
```

The parts in `engine/examples/` are the calibration set, asserted against dimensions from really-printed parts, so a broken example is a red build rather than a stale README. Fit tests use literal numbers, never the part's own constants, because a test that reads the same constant as the code cannot catch that constant being wrong.

Models are compared in the blind design vote in `study/` ([study.nurb.app](https://study.nurb.app)). See `study/README.md`.

CI runs the whole pytest suite (`.github/workflows/engine.yml`) on every PR from a fork, on a PR from a branch of this repository with the label `full-round`, and by hand. Other PRs from here and each push to main run the tests of what changed. The package and desktop tests (`.github/workflows/ui.yml`) run on main and on every PR. The engine job builds every part in `engine/examples/`, which exercises the rules against the real library on a machine they were not calibrated on. The Windows workflow (`.github/workflows/windows.yml`) checks native locks, CAD builds and export, desktop Rust tests, isolated Credential Manager storage, and the NSIS installer on Windows x64. The Linux workflow (`.github/workflows/linux.yml`) runs the desktop Rust tests on Ubuntu 22.04 and, while main's version isn't released yet, builds the AppImage and .deb the release ships.

## The desktop app

`desktop/` is a Tauri shell around nurb: project rail, agent chat column, and the live viewer in one window. The app embeds the workbench page, so features about the part itself land in `packages/workbench` and reach both the app and the served page in a browser; React shell work is only for what the shell alone can do.

```bash
npm install
npm run tauri dev --workspace desktop
```

The repo root is an npm workspace holding `desktop/`, `packages/ui` (the React design package) and `packages/workbench` (the part page), so one `npm install` at the root serves both and the only lockfile is the root one. Debug builds run nurb out of the checkout and need no provisioning. Release builds provision a managed CPython and venv with the bundled nurb wheel, a pinned Node, and the agent ACP adapters into the platform's app data directory. `desktop/README.md` has the provisioning and macOS signing story; `desktop/WINDOWS.md` covers native Windows builds.

The page the server shows at `/` is the built output of `packages/workbench`: `npm run build --workspace packages/workbench` writes it into `engine/src/nurb/workbench/`, which is gitignored and carried in the wheel. So `uv build` and `desktop/scripts/release.sh` both need that build to have run first, and a server with no bundle answers `/` with the npm command to run.

## The phone app

`ios/` is the iPhone and iPad app, `relay/` is the Cloudflare Worker that connects it to a computer, and `desktop/src-tauri/src/phone/` is the computer's side. `relay/PROTOCOL.md` is what all three follow, so read it before you change one of them. Each folder has its own README, its own tests and its own CI job, and neither is part of the npm workspace.

```
cd relay && npm ci && npm test
xcodebuild test -project ios/nurb.xcodeproj -scheme nurb -destination "platform=iOS Simulator,name=iPhone 17"
ios/bin/e2e
```

The last one runs all three together on one Mac with a scratch library. Never commit signing files, keys or a team id; `.gitignore` covers the usual names.

## Debugging the workbench

The URL takes `?part=<name>`, `?view=iso|front|back|left|right|top`, and `?bare`. three.js is bundled into `engine/src/nurb/workbench/` by the workbench build, so the page needs no network.

A geometry trap worth knowing: `BRep_API: command not done` from a chamfer means two chamfered edges have less than `2 * chamfer_size` of face between them. Every edge chamfers fine on its own and only the batch fails, so testing one at a time reports nothing wrong. Bisect the set; `polish()` does this bisection for you.

## Releasing

A release is one version across the engine and the app:

1. Bump the version with `python3 scripts/release_version.py X.Y.Z`. It writes the engine's, the app's and `packages/ui`'s version, the exact `@nurb/ui` pins and both lockfiles, and a test enforces that they agree.
2. Merge to main.
3. Run `desktop/scripts/release.sh` from a Mac with the Developer ID certificate in the keychain and a `gh` login that can write to this repo. It builds the workbench and the wheel, bundles them into the app, builds, signs and notarizes it for Apple silicon and Intel, tags `vX.Y.Z`, uploads `nurb.dmg`, `nurb-intel.dmg` and the updater archives to that GitHub release, and refreshes `latest.json` on the rolling `desktop-latest` prerelease that installed apps poll for self-updates. It refuses to upload twice for one version.

There is no PyPI package and no command line: the app bundles its own engine, and agents outside the app connect to it over MCP.

The release date matters beyond shipping: FSL-1.1-MIT converts each version to MIT two years after its release, and the GitHub release is that date, published.
