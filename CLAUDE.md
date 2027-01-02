# nurb

Agentic CAD for 3D printing. A part is a Python function; a long-lived process rebuilds it on save and pushes geometry to a browser without moving the camera.

Built on build123d (OCCT), so parts are real B-rep solids.

## Long runs

- Done means the checks for what you touched pass, you saw the changed path work (see "Verify before claiming"), and the summary states the desktop pass. Stop there.
- Stop and ask only when you are blocked, or before something outside this worktree: `desktop/scripts/release.sh` outside a `/release` run (it publishes a GitHub release), a merge, a force-push, or deleting data.
- Test as much as the change is risky. Copy, docs and styling: one look at the result. Most changes: the tests of the files you changed, then the changed path once. Sign-in, privacy, or moving and deleting people's data: focused tests, then the complete round once on GitHub before the merge. A release: one complete round, on the final commit. Retry a failure once, then report it. When main moves, check again only if the same files changed. One adversarial review pass per task.
- Watch processes, not agents. A subagent with no command running is stuck, so stop it.
- Linux and Windows changes are testable, on GitHub's machines: see "Other systems and the study". Try a platform-specific change there before calling it done, and never report it as unverifiable from the Mac. Never build or run tests on `linux-dev` or `win-dev`.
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

## Repo layout

One repo, one engine, one UI, one route for building: the agent drives the local MCP tools, whether it runs inside the app or connects from outside.

```
engine/     the Python engine and the local serve process (uv project; run everything here with `cd engine`), with a small compiled part in Rust (`engine/native/`, which `uv sync` builds)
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

### Read before you change something there

This page holds what every task needs. The rest lies beside the code, and an agent that reads files with `cat` or `sed` isn't shown it by itself, so open it first:

- `engine/CLAUDE.md`: which of the engine's files does what, how builds are kept, the rules for geometry, and what the package promises. Look a file up there before you search.
- `packages/CLAUDE.md`: every screen, what it may say and what it may never show. Read it before you touch anything a person sees, in `packages/` or in `desktop/src`.
- `desktop/CLAUDE.md`: how the shell, the page and the engine meet, chat turns, the phone's side, nurb's own window, and how to drive a debug app.

## Running it

```
cd engine
uv run python -m nurb.serve   what the app runs, with your real library: use npm run dev or npm run look instead
uv run pytest tests/<file>    run the tests of one file; the whole suite runs on GitHub, never here
```

The default suite skips integrations that launch installed slicers. Use `uv run pytest --installed-slicers` only for an intentional slicer integration run. On macOS, point `NURB_SLICER_APPLICATIONS` at an empty directory when exercising the desktop or serve with scratch data so automatic estimates do not launch Bambu Studio.

nurb itself refuses the usual settings folder, a printer on the network and an installed slicer while pytest runs a test, however it was started (`engine/src/nurb/only_a_test.py`): a test that needs one uses a scratch `XDG_CONFIG_HOME`, a pretend printer at 127.0.0.1 or a stand-in slicer in `tmp_path`, and only a test with the `installed_slicer` fixture, run with `--installed-slicers`, gets a real slicer.

The suite includes the parts in `engine/examples/`. `engine/examples/electronics/robot` is the first robot of nurb's own, three bodies on the same insides (`tests/test_robot_example.py`). The programs for boards in `engine/examples/electronics/` also run in CircuitPython's own interpreter, against a pretend board (`tests/on_a_board.py`): the workflow `boards` builds it, and without `NURB_CIRCUITPYTHON` those tests are skipped. The npm workspace (`desktop/`, `packages/*`) is rooted at the repo root: `npm ci` there, then `npm run build --workspace packages/workbench` writes the page into `engine/src/nurb/workbench/`.

Run `sh .claude/scripts/session-setup.sh` once in a fresh checkout. It runs in the foreground, installs missing dependencies and builds the missing workbench. A failed step exits nonzero. The install log at `.claude/session-setup.log` ends with `SESSION_SETUP_DONE` on success. A warm run needs no log. Use `--sync` to fetch and fast-forward a clean branch with no local commits or `--json` for Claude Code SessionStart output.

### Local dev loop

Run from the repo root after setup. The check and dev scripts require a POSIX shell. See [CONTRIBUTING.md](CONTRIBUTING.md#local-development-commands) for prerequisites and native Windows alternatives. Keep one check running per worktree.

- Heavy work takes turns, because several checkouts share a computer. The scripts here do that by themselves through `scripts/queue.sh`: `dev.sh`, `npm run check`, `check:changed`, `ios/bin/e2e`, `npm run look` while it builds, the release scripts, and those that build or draw many designs (`scripts/queued.py`). It uses the queue of the computer if there is one, and otherwise just runs the command. Put it before heavy commands of your own: `scripts/queue.sh build <command>` for Xcode, Gradle, Cargo and Tauri, `scripts/queue.sh test <command>` for a big test run, and `scripts/queue.sh test --sim "<name or id>" <command>` for one that needs an iPhone simulator, which is then turned on for it and off again after. Build first, without a simulator. Aim for 5 minutes. A job is ended after 10, because others wait: split longer work into parts that carry on where the last one stopped, or cut it to the cases that matter. `NURB_QUEUE_MINUTES=40` is only for right before a release. Exit code 75 means that no place got free, 124 that the time was up: report it, don't loop. Never put `release.sh` itself in the queue, because it waits for Apple and for approval.
- Start every Python script you write for yourself with `npm run py -- .context/today.py`: it takes its turn in the queue, gives a pool four processes, has the engine's environment, and sets `HOME`, `XDG_CONFIG_HOME` and `NURB_HOME` to a scratch folder that is gone afterwards. To measure or compare many designs or cases, write a function for one of them and call `queued.results(look, names)` (`scripts/queued.py` has an example): that is one job for the whole round and not one for each case, four at a time, with each result kept as it comes in a `.jsonl` beside the script. One that hangs is ended after a minute and the others go on, and a long round lets others have a turn every four minutes. `npm run py -- -m pytest tests/<file>` from `engine/` runs tests that way.
- The Python of `engine/.venv` keeps to the queue by itself, however it is started (`scripts/turn.py`, which `session-setup.sh` puts in place): a script that loads the CAD kernel outside of the queue ends after a minute of processor time and says how to start it, and four of them run at once on the whole computer. More than a minute of tests joins the queue by itself. A second copy of the repository that you make yourself has this only after its own `session-setup.sh`.
- Use a simulator only when a phone screen or phone behavior changed, one for each worktree. To use an app by hand, `scripts/queue.sh sim "<name or id>"` turns one on and leaves it on: shut down the one you started, and only that one.
- After an edit and before a pull request, run `npm run check:changed`. It runs the type checks and tests that the change touches, the likeliest first, and about two minutes of engine tests; the next run only looks at what changed since the last green one. It says how many tests it left out, and a change that many tests use belongs in a complete round on GitHub. To pick by hand, use `npm run check:fast` (desktop), `npm run check:fast -- ui` or `npm run check:fast -- workbench` for one type check and that area's tests. Append a package-relative test path to focus it. For Python use `npm run check:fast -- engine tests/test_serve_read_only.py` or another engine-relative pytest target. Without a target the engine smoke check covers the public API.
- GitHub's machines are shared with the owner's other projects, so a pull request from this repository runs only quick checks, and main runs the same few after the merge. The complete round (the whole engine suite, Windows, the Macs, iOS) runs only with the label, and right before each release. Set the label `full-round` (`gh pr edit <number> --add-label full-round`) and wait for green when a change could break where quick checks don't look: the sandbox, processes, files and paths, Windows or Mac code, the iOS app, the kernel or other dependencies, the workflows, or a release. For everything else run the tests of what you touched on this computer, merge when the quick checks are green, and leave the label off. `npm run land -- <number>` waits for the checks, names the tests that failed and why, and says whether main has to come in (only on a conflict; `--update` takes it in and pushes). `--merge` also merges. Use it in place of `gh` loops of your own.
- A complete round takes less than five minutes, and stays there only if tests stay cheap. `engine/tests/shares.py` splits the suite over GitHub's machines by what each test took (`times.json`, written anew with `python3 .github/scripts/test_times.py <run id>` when the parts have grown uneven), and says which files Windows leaves out because they only draw and calculate. In a test, take a design of this repository from `once.build`, which makes it once for all test processes and keeps it for the next run while nothing it used changes, and never wait in real time for something a constant can shorten. A test that takes four minutes is ended and named.
- Never run the whole engine suite on this computer: it takes 25 minutes here and under five on GitHub, with the label `full-round`. `npm run check` runs it only on a computer without a queue. It checks the root npm workspaces, builds the gallery and bundles, stages the host sidecar, runs desktop Rust tests and runs the normal engine suite. The desktop build includes type checking. Run separate platform or service checks for changes outside these workspaces (mobile apps, relay, study and video). Installed slicer integrations remain opt-in.
- To see a page or engine change, run `npm run look -- plant --click Assemble`: no build, a scratch library with every example and starter, and one picture in light and dark, with the page's errors. `--board empty|running|error` puts a pretend board on the desk, `--cable out|in` pulls it, `--says "soil=2.20 state=thirsty"` changes what it says, and `--site maya|out` shows the desktop app's own page with a pretend nurb.app (Library, Find, Profile, Publish, all but nurb's modal). It takes `design/part`, more `--click` and `--eval`, `--size`, `--phone`, and stays warm until `npm run look -- stop` or 20 idle minutes.
- Start nurb only through `npm run look`, `npm run dev`, `npm run tauri dev` or `sh desktop/scripts/dev.sh`, which keep the person's settings, printers and library out of reach and say which folder they use, and never add `--own-settings` unless the person asked for it.
- `npm run dev` serves the built workbench and engine with a scratch library under `.nurb-dev/home`. Rebuild the page after source changes. Use `NURB_PORT` and `NURB_HOME` for explicit overrides. On macOS, `sh desktop/scripts/dev.sh` builds and launches the debug bundle with everything in `NURB_DESKTOP_DATA` or `~/.nurb-dev`, `dev.sh --page` then shows a change to the page in it within seconds and without a Rust build, and `npm run stop` stops this checkout's dev servers and debug app. Elsewhere stop foreground commands with Ctrl+C.
- Conductor supplies `CONDUCTOR_PORT` and defaults both scratch locations to separate directories under `.context/tmp/dev`. Its local checks use three workers unless overridden. Run pytest with `-n auto`: four processes in the queue, and outside of it those this computer has free, four at most and always at least one, shared with every other checkout. Elsewhere and in CI, tool defaults apply. Use `NURB_WORKERS` and optionally `NURB_PYTEST_WORKERS` to set limits for these scripts. Direct workspace commands and Cargo keep their worker defaults.
- TypeScript caches each workspace separately. Cargo keeps incremental builds and full debug info for nurb. Dependency debug symbols are off in the dev profile. On a Mac the first debug build of a worktree starts from a copy of the newest other worktree's (`scripts/rust-start.sh`). The full check and desktop debug script use `sccache` when installed unless you already set `RUSTC_WRAPPER`.

A project is rows in the local SQLite database, owned by the one serve process. A folder containing `parts/` is how a project comes in (Import) and goes back out (checkout), and there is no init step, and there never should be.

A release is a version bump merged to main: `python3 scripts/release_version.py X.Y.Z` writes it in all seven files (a test enforces that they agree), and `--probe X.Y.Z` says what of a release is live. `desktop/scripts/release.sh` builds the signed desktop app, uploads it to the `vX.Y.Z` GitHub release, and refreshes the updater feed the installed apps poll. The `/release` skill runs the whole ceremony end to end, changelog included.

### Other systems and the study

A Linux or Windows change is tried on GitHub's machines, not reasoned about from the Mac. For the tests, set the label: `gh pr edit <number> --add-label full-round`. For anything else, like repeating one test or starting the real app and taking pictures of it, push a throwaway branch with a small workflow of its own (`on: {push: {branches: [<your branch>]}}`, `runs-on: windows-2022` or `ubuntu-22.04`), read it with `gh run view <id> --log`, fetch its pictures with `gh run download <id>`, and delete the branch afterwards. Pull request #1350 has one to copy that builds the app, clicks through it and takes pictures on Windows and a Mac: `git fetch origin refs/pull/1350/head`, then `git show FETCH_HEAD:.github/workflows/rehearsal.yml` and `.github/rehearsal/way.py` beside it. A trial that starts a published nurb first puts an empty file `crash-reports-off` in the app's data folder (`dev.nurb.desktop`), or its faults reach Sentry as if a person had met them: nurb since 1.62 keeps quiet there by itself, but not on a Mac when `open` starts it, and older ones never do.

`ssh linux-dev` (Ubuntu with a GNOME session) and `ssh win-dev` (Windows 11) are the owner's own, with sessions of theirs on them. They are only for a short look that GitHub's machines can't give, never for a build or a round of tests, and only after you asked and got a yes.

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

The seams to check, and how to drive a debug app, are in `desktop/CLAUDE.md`.

### Tool names stay boring

The tools' user is a language model, while the app's user is a person; both surfaces are real and neither substitutes for the other. An agent that has never seen this server can guess `run_build`, `read_findings`, `write_part_source`. It cannot guess a themed alias. Every clever name is an indirection that degrades in a fresh context. The brand can be distinctive; the interface cannot.

A new tool's name must sort before `sketch_part`. Codex sorts the tools by name and reads only the first and last 20,000 characters of the list, so each tool behind `sketch_part` pushes its text out of what is read, and two of them made every first sketch 1.9 seconds slower. `test_contract.py` guards the order.

### Verify before claiming

Untested code is a guess. Before saying something works: run it, trigger the exact path changed, and observe the result. For viewer changes that means a screenshot, not a DOM query. Two traps already hit here, both of which produced confident wrong conclusions:

- `elementFromPoint` skips `pointer-events: none` elements, so it reports the canvas covering an overlay when painting is fine.
- A repro that starts at equilibrium proves nothing. The ResizeObserver loop needs an initial size mismatch to ratchet against.

Also: `print(..., flush=True)` in the server. Python buffers stdout when it is not a tty, and buffered output makes debugging the watcher blind.

## Public code

This is source-available under FSL-1.1-MIT, which converts each release to MIT two years after it ships. Build as though every file will be read by a stranger.

- **No secrets, ever.** No API keys, no absolute paths pointing into a home directory, no personal data in committed files or test fixtures.
- **Never commit Satoshi.** Its Fontshare license allows embedding it in the app and serving it on nurb.app, and forbids a public repository. `packages/ui/scripts/fetch-satoshi.sh` downloads it before the workbench and desktop builds (strict under `NURB_REQUIRE_FONTS=1`, which the release sets), and the site loads it from Fontshare's servers. The Nucleo icons in `Icon.tsx` are capped at 100 in public source by their license, and `@nurb/ui` stays private, because publishing it would make it an icon library.

## Style

- Match the surrounding code. Comments explain *why*, and only where the reason is not obvious from the code.
- No em-dashes in user-facing copy, docs, or comments.
- Commit messages describe what changed and why, in plain sentences.
- **Never hard-wrap prose. Ever.** One paragraph is one line; editors soft-wrap. This applies to every markdown and text file, and it applies even when the surrounding file is already wrapped: fix the paragraph you touch instead of matching the wrapping. Code, tables, and fenced blocks keep their formatting.
