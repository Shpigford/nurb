# Part benchmarks

Open **Benchmarks** in the desktop library with a local engine and a signed-in agent. **Standard** runs 15 everyday design, edit and repair requests. **Advanced** tests three more difficult designs, a controller enclosure, an adjustable hinge mount and a hollow hose elbow. Each completed run contributes its score to the community leaderboard.

**Most needed** picks an available model with the fewest published runs for that suite, then its least-tested thinking level. Nurb combines verified and community counts across app versions and breaks ties at random. ChatGPT offers versioned IDs. The picker shows the newest available version of each named family, and only runs of that version count toward its coverage. Claude offers family aliases. Nurb matches its reported IDs to the corresponding families. The leaderboard keeps each reported version separate. With no counts, it picks from the available models at random. You can change the selection without changing chat. **Benchmark** in Settings → Agents starts with that agent. Preview the requests before starting. Your provider can charge or count each turn against your quota.

Keep working in the app during a run. Each challenge has its own local engine, temporary library, working directory and fresh conversation using the desktop agent and nurb tools. Each gets one turn and up to ten minutes including setup and grading. The agent can build and revise during that turn. Stop ends the run and cancels any remaining work. Quitting interrupts the run. No run restarts automatically.

**History** shows the checks, previews, timings and reported model settings. Compare completed runs from the same suite revision without using any more turns. Times include local setup and grading and will vary by computer. One run is a small sample. Nurb keeps reports under `benchmarks/reports` in its app data directory, outside your projects. The agent uses its usual provider and may keep a history of its own.

## Community leaderboard

When a run finishes, nurb automatically sends the suite and nurb versions, agent, model, thinking level and fast mode when available, total seconds and every part’s pass or fail result to nurb.app. No part source, previews, messages, local paths, timestamps or account details are included. Incomplete runs cannot be scored. The agent must report the same specific model and settings on every part.

If the connection fails, choose **Retry submission** in History. It sends the saved score without running the benchmark again. Retries count once. **Withdraw** deletes a submission using a key stored separately in the app data directory on that computer.

The [leaderboard](https://nurb.app/benchmarks) groups results by exact model, agent, settings and nurb version. It displays the fraction of all parts that passed, average elapsed time and pass counts for each request. Verified results come from reviewed local runs by nurb. Community submissions are self-reported and ranked separately for each suite. Each network bucket can submit six new results per hour. Retries and withdrawals remain available. The server checks shape and completeness of the summary. It cannot verify which model produced a design or independently grade the part.

## Command line

Use the same desktop executable after first-run setup. No separate checkout, server or developer dependencies are needed for the installed app. On macOS, for example,

```sh
nurb=/Applications/nurb.app/Contents/MacOS/nurb
"$nurb" bench list standard
"$nurb" bench run standard claude --model sonnet --effort high > report.json
"$nurb" bench history
"$nurb" bench show "RUN_ID"
"$nurb" bench summary "RUN_ID"
```

The last command shows the submission status and public fields. Use `"$nurb" bench retry "RUN_ID"` after a connection failure and `"$nurb" bench withdraw "RUN_ID"` to remove a score.

Replace `RUN_ID` with the id from history. Run `nurb bench --help` for agent names and flags. The CLI shares the app’s local reports and one-run limit. Only `run` spends provider quota. Specify the model ID and, when available, its thinking level. The CLI uses a local engine even if the app is connected to another computer. Each run writes one JSON report to stdout. Exit status 0 means every part passed. Status 1 means a completed run had a failed design. Status 2 means a setup or runtime problem, stop, timeout, unsaved report or submission error. Ctrl+C stops a run.

## Scoring and development

The prompts live in `cases.json` and `advanced.json`. Four edits use small starting parts from this folder. The engine exports the saved design as STEP in its build worker. A separate process in `engine/src/nurb/benchmark.py` compares the solid with a reference, checking both missing and extra material. Edits and Advanced designs must stay in place. The six parameterized designs must work at the specified default and at two more values. Tolerances are 0.01 mm on bounding corners and 0.01 cubic mm on material differences. The checks measure geometry alone.

A part passes only if every check passes. A failed design leaves the next task independent. A provider error, timeout or cancellation ends the run and leaves untested parts unscored. Increment the affected suite revision in `benchmarks.rs` and the matching public revision in `functions/_benchmarks.js` when changing requests, fixtures or scoring. Keep generated reports out of source control. Scores from the historical leaderboard used a different runner and are separate.

Offline checks require no agent credentials. Run `uv run pytest tests/test_benchmark.py` in `engine`, `cargo test benchmarks` in `desktop/src-tauri` and `npm test` in `desktop`.

## Initial calibration

On December 15, 2026 we ran Standard three times and Advanced once per model on a Mac using development builds reporting 1.36.0. Trials shared the computer with each other and other work. Use the timings as context. A starter part timed out before Claude received its final Standard request. We restored the 14 completed results from the checkpoint, ran only the missing challenge and included the setup delay. Each model received exactly 48 turns. Both passed every part, so these runs cannot tell us which model is more accurate on more complex designs.

## Local leaderboard verification

The existing Pages `SHARES` binding stores scores under `benchmarks/results/`, separate from shared parts. Raw reports and community results stay outside the site build. The public route returns aggregates only. For the verified boards, review each local report, its agent settings, builds and any failures. Export a separate local preview with `bench summary RUN_ID` for each reviewed run. From the root, run `node desktop/benchmarks/parts/verified.mjs YYYY-MM-DD standard-previews/*.json advanced-previews/*.json > functions/_verified.json`. Check the totals and date before committing the aggregate. Each edge location can cache them for up to a minute.

From the repo root, run `wrangler pages dev site --r2 SHARES --port 8788` with the repository's Wrangler version. Use a debug desktop build with `NURB_BENCHMARK_PORT=8788` and scratch `NURB_DESKTOP_DATA` and `NURB_HOME` directories. This routes publication and withdrawal to loopback. Without the port override, the desktop automatically sends completed scores to nurb.app. Verify the scores at `http://127.0.0.1:8788/benchmarks`.
