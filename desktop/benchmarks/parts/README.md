# Part benchmarks

Open **Benchmarks** in the desktop toolbar with a local engine and a signed-in agent. Choose a limit and press **Run**. The benchmark stops at the first limit it reaches. Every finished part counts, including failed designs.

| Time limit | Maximum agent turns |
| --- | --- |
| 5 minutes | 3 |
| 15 minutes | 6 |
| 30 minutes | 18 |

**Most needed** picks an available model with the fewest published attempts, then its least-tested thinking level. Nurb uses the same counts as the leaderboard across app versions and breaks ties at random. The server prioritizes parts with the fewest attempts for those settings and mixes difficulties among ties. ChatGPT offers versioned IDs. The picker shows the newest available version of each named family, and only runs of that version count toward its coverage. Claude offers family aliases. Nurb matches its reported IDs to the corresponding families. The leaderboard keeps each reported version separate. With no counts, it picks from the available models at random. You can change the selection without changing chat. **Benchmark** in Settings → Agents starts with that agent. Read all the requests in Settings → Benchmarks. Your provider can charge or count each turn against your quota.

Keep working in the app during a run. Each challenge has its own local engine, temporary library, working directory and fresh conversation using the desktop agent and nurb tools. Each gets one turn and up to ten minutes including setup and grading. The agent can build and revise during that turn. Stop cancels the active request and skips the remaining parts. The time estimates use the first 96 attempts. Turn limits bound requests, and token usage varies by request. Quitting interrupts the run. No run restarts automatically.

**History** shows the checks, previews, timings and reported model settings. Compare completed runs on the same set of parts in any order without using any more turns. Times include local setup and grading and will vary by computer. One run is a small sample. Nurb keeps reports under `benchmarks/reports` in its app data directory, outside your projects. The agent uses its usual provider and may keep a history of its own.

## Community leaderboard

Use an [official download](https://nurb.app/#start) to contribute from the app or its bundled command line. Source builds, including optimized builds, use the [local leaderboard](#local-leaderboard-verification) only.

Before spending any turns, the downloaded app or CLI requests an assignment from `POST /api/benchmarks` on nurb.app. It sends the challenge set, agent, selected model, thinking level and time limit. Request headers include the app version, build key, request time and signature. The response contains a one-use token and an ordered list of part IDs. The desktop accepts only known IDs within the chosen limit and runs its bundled prompts and graders. Starting a run requires a connection. Each network bucket can start six runs per hour.

When the run finishes or stops early, the desktop sends the token and a small summary to `PUT /api/benchmarks`. The summary includes the challenge set and app versions, agent, reported model, thinking level and fast mode when available, elapsed time for each graded part and pass or fail results. No part source, previews, messages, local paths, timestamps or account details are included. The agent must report the same specific model and settings on every graded part.

If the connection fails after the run starts, choose **Retry submission** in History within 24 hours of starting. It sends the saved score without running the benchmark again. Retries count once. **Withdraw** deletes a submission using a key stored separately in the app data directory on that computer.

The [leaderboard](https://nurb.app/benchmarks) groups results by exact model, agent and settings across app versions. Each part gets one vote. The score is the mean of the per-part pass rates. Until the model has attempted every active part, the board displays coverage and individual results without a rank. The board combines the initial calibration and accepted submissions. Faster estimated time breaks an accuracy tie only when all tied models have passed every part at least once. Each part contributes its median successful time, including local setup, revisions and grading. Summing those medians estimates a full set without over-weighting frequently tested parts. The desktop uses that pace for a rough estimate when it has an unambiguous model and effort match. The server checks the run token, settings, assigned parts and timing. Stopped runs can report only consecutive parts starting with the first assignment. Atomic writes prevent duplicate scores on retries. The server cannot independently verify the model or geometry reported by a contributor’s computer.

## Command line

Use the same desktop executable after first-run setup. No separate checkout, server or developer dependencies are needed for the installed app. On macOS, for example,

```sh
nurb=/Applications/nurb.app/Contents/MacOS/nurb
"$nurb" bench list
"$nurb" bench run claude --model sonnet --effort high --minutes 5 > report.json
"$nurb" bench history
"$nurb" bench show "RUN_ID"
"$nurb" bench summary "RUN_ID"
```

The last command shows the submission status and public fields. Use `"$nurb" bench retry "RUN_ID"` after a connection failure and `"$nurb" bench withdraw "RUN_ID"` to remove a score.

Replace `RUN_ID` with the id from history. Run `nurb bench --help` for agent names and flags. The CLI shares the app’s local reports and one-run limit. Only `run` spends provider quota. Specify the model ID and, when available, its thinking level. The CLI uses a local engine even if the app is connected to another computer. Each run writes one JSON report to stdout. Exit status 0 means every part passed. Status 1 means a completed run had a failed design. Status 2 means a setup or runtime problem, stop, timeout, unsaved report or submission error. Ctrl+C stops a run.

## Scoring and development

The prompts live in `cases.json` and `advanced.json`. Four edits use small starting parts from this folder. The engine exports the saved design as STEP in its build worker. A separate process in `engine/src/nurb/benchmark.py` compares the solid with a reference, checking both missing and extra material. Edits and the three designs in `advanced.json` must stay in place. The six parameterized designs must work at the specified default and at two more values. Tolerances are 0.01 mm on bounding corners and 0.01 cubic mm on material differences. The checks measure geometry alone.

A part passes only if every check passes. A failed design leaves the next task independent. A provider error, timeout or cancellation ends the run and leaves untested parts unscored. The desktop and site share one revision catalog. The two prompt files form a single pool. Keep generated reports out of source control. Scores from the historical leaderboard used a different runner and are separate.

### Updating the parts

Keep every previous entry in `catalog.json` unchanged. Add a new set with the next ID and point `current` to it. Use the same generation and `incremental: true`. Run `node desktop/benchmarks/parts/revisions.mjs` for its ordered `parts` map. A digest covers the request, starter source and grading revision. When the reference solid, tolerance or other scoring logic changes, increment the affected challenge’s `grading` number in its prompt file (initial value 1). Add new challenges to a difficulty group in `mix`. App releases, display labels and scheduling changes need no new set.

The leaderboard reuses each attempt with a matching challenge ID, digest and generation. Adding or changing one part leaves a single gap to fill. Retired parts disappear from the score. Increment the generation only for runner changes that make all older measurements incomparable. A run already assigned can finish against its original set. New assignments require the current set. Withdrawal works across revisions.

Offline checks require no agent credentials. Run `uv run pytest tests/test_benchmark.py` in `engine`, `cargo test benchmarks` in `desktop/src-tauri` and `npm test` in `desktop`.

## Candidate challenges

The [calibration requests](calibration/cases.json) are separate from the scored set. Ten compare geometry with exact references, including assemblies, repairs and unannounced parameter changes within the requested ranges. Three allow multiple correct designs. The candidate requests and graders stay out of the distributed app and the engine wheel.

- `sockets` asks for maximum capacity around mounting holes. An exhaustive grid search in the tests proves that ten sockets fit in nine distinct layouts. The grader checks the actual cuts and accepts all nine.
- `linkage` checks a moving pin against both the required opening and the material that must remain throughout its stroke at three crank radii. The sampled boundaries allow 0.01 mm for the curves.
- `pencup` leaves the exterior open to interpretation. The checks cover the usable well, wall, base and envelope. For a design comparison, show only passing work under identical lighting, scale and viewpoint. Hide model names and settings until after the choice and allow a tie. Preferences are separate from the geometry score.

The moving plate and pen cup use native CAD solids from an isolated build worker because STEP conversion can lose curved walls. When a result seems surprising, inspect the saved geometry, check the grader against independent examples and repeat the comparison in fresh sessions before drawing conclusions.

From a source checkout with the desktop staged, run `cargo build --locked` in `desktop/src-tauri`. From the repository root, use the debug executable with scratch `NURB_DESKTOP_DATA` and `NURB_HOME` directories. Each invocation uses one signed-in agent turn with a ten-minute limit. For example, `desktop/src-tauri/target/debug/nurb bench calibrate dovetail claude --model sonnet --effort low` tests the sliding pair. The CLI writes the report to stdout and saves a copy visible in the debug app’s History using that same data directory. This maintainer check has no assignment or submission. Run `uv run pytest tests/test_benchmark_calibration.py` in `engine` for controls requiring no model calls.

Compare identical requests across settings on the same computer. Inspect failures for ambiguity or grader errors before promoting any design. Keep the unrounded pass counts and per-part times, and check slow cases independently of failures to start. A single pass through the pilot measures the difficulty of the requests and cannot establish a reliable model ranking.

## Initial calibration

We tested fifteen parts three times and three harder designs once per model on a Mac. Trials shared the computer with each other and other work. Use the timings as context. A starter part timed out before Claude received its final request in a fifteen-part run. We restored the 14 completed results from the checkpoint, ran only the missing challenge and included the setup delay. Each model received exactly 48 turns. Both passed every part, so these runs cannot tell us which model is more accurate on more complex designs.

## Checking the build

The distribution process sets `NURB_DISTRIBUTION=1` at compile time and publishes `benchmark-keys.json` alongside the downloads. Each key comes from a final executable, including both Mac architectures and the separate Windows, AppImage and Debian binaries. The app derives an Ed25519 key from a domain-separated SHA-256 hash of its executable once, when a benchmark starts. No updater keys are used.

The server checks the start signature and request time, then looks up the public key in the release for that version. It caches the file for an hour. If verification fails, the benchmark stops before using any agent turns. The same build signs the result together with its assignment token. History retries the original signature, including after an app update. Anyone with a copy of the distributed executable can reproduce its signing key. This check filters ordinary custom builds. It cannot prove which code ran or what a model produced.

## Local leaderboard verification

The Pages Function stores assignments and accepted scores in the existing `SHARES` R2 bucket under `benchmarks/published/` in production and `benchmarks/local/` in development, separate from shared parts. A score replaces its assignment. The server associates each duration with its assigned part before storage. Only successful attempts enter the timing medians. Withdrawal removes those measurements along with the score. The leaderboard and desktop recommendations both read aggregates from `GET /api/benchmarks`, cached for up to a minute. Raw reports and individual submissions stay outside the site build.

To reproduce the initial calibration, review each local report, its agent settings, builds and any failures. Include only measurements that have never been submitted to the live board. Export a separate local preview with `bench summary RUN_ID` for each reviewed run. From the root, run `node desktop/benchmarks/parts/verified.mjs YYYY-MM-DD reviewed-previews/*.json > functions/_verified.json`. Check the totals and date before committing the aggregate.

Run `npm run bench:local` from the repo root. It starts Pages with local R2 storage and a test binding that permits unsigned requests only on `127.0.0.1`. Run a source build with scratch `NURB_DESKTOP_DATA` and `NURB_HOME` directories. The toolbar and CLI both use `http://127.0.0.1:8788/benchmarks`. Set `NURB_BENCHMARK_PORT` to match a different local server port if needed. Source builds have no public fallback. Official downloads ignore the port override.
