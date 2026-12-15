# Part benchmarks

In the desktop library, open **Benchmarks**. You can also choose **Test this model** in Settings → Agents. Use a local engine and a signed-in agent. **Quick** runs three challenges. **Standard** runs the same three plus twelve more. **Advanced** tests a controller enclosure, an adjustable hinge mount and a hollow hose elbow. Review the requests, choose a model or keep your chat settings, then start. A model override applies only to the benchmark and uses the model's default effort. **Compare models** runs two selections in sequence, so Standard asks for 30 turns. Your provider can charge or count each turn against your quota.

Keep working in the app during a run. Each challenge has its own local engine, temporary library, working directory and fresh conversation using the desktop agent and nurb tools. Each gets one turn and up to ten minutes including setup and grading. The agent can build and revise during that turn. Stop ends the run and cancels any remaining work. Quitting interrupts the run. No run restarts automatically.

**History** shows the checks, previews, timings and reported model settings. Compare completed runs from the same suite revision. Times include local setup and grading and will vary by computer. One run is a small sample. Nurb keeps reports under `benchmarks/reports` in its app data directory, outside your projects. Publishing is optional. The agent uses its usual provider and may keep a history of its own.

## Community leaderboard

Open a finished Standard or Advanced run in History. **Review submission** shows the fields that would leave your computer. Check the model ID for private information. **Publish result** sends the suite and nurb versions, agent, model, effort and fast mode settings when available, total seconds and every part’s pass or fail result to nurb.app. No part source, previews, messages, local paths, timestamps or account details are included. Quick, incomplete and mixed-model runs stay local. The agent must report a specific model ID on every part.

**Withdraw** deletes a submission using a private key stored separately in the app data directory. Keep that directory until you withdraw. If a connection breaks after a submission, retry or withdraw from the same computer. Repeated submissions of the same run from the same installation count once.

The [leaderboard](https://nurb.app/benchmarks) groups results by exact model, agent, settings and nurb version. It displays the fraction of all parts that passed, average elapsed time and pass counts for each request. Verified results come from reviewed local runs by nurb. Community submissions are self-reported and ranked separately for each suite. Each network bucket can submit six new results per hour. Retries and withdrawals remain available. The server checks shape and completeness of the summary. It cannot verify which model produced a design or independently grade the part.

## Command line

Use the same desktop executable after first-run setup. No separate checkout, server or developer dependencies are needed for the installed app. For example, on macOS:

```sh
nurb=/Applications/nurb.app/Contents/MacOS/nurb
"$nurb" bench list standard
"$nurb" bench run standard claude --model sonnet > report.json
"$nurb" bench history
"$nurb" bench show "RUN_ID"
"$nurb" bench share "RUN_ID"
```

The last command previews the public fields locally. To submit, add `--publish` to that command. To remove the submission later, use `"$nurb" bench withdraw "RUN_ID"`.

Replace `RUN_ID` with the id from history. Run `nurb bench --help` for agent names and flags. The CLI shares the app's settings, local reports and one-run limit. Only `run` spends provider quota. It uses a local engine even if the app is connected to another computer. Each run writes one JSON report to stdout. Exit status 0 means every part passed. Status 1 means a completed run had a failed design. Status 2 means a setup or runtime problem, stop, timeout or unsaved report. Ctrl+C stops a run.

## Scoring and development

The prompts live in `cases.json` and `advanced.json`. Four edits use small starting parts from this folder. The engine exports the saved design as STEP in its build worker. A separate process in `engine/src/nurb/benchmark.py` compares the solid with a reference, checking both missing and extra material. Edits and Advanced designs must stay in place. The six parameterized designs must work at the specified default and at two more values. Tolerances are 0.01 mm on bounding corners and 0.01 cubic mm on material differences. The checks measure geometry alone.

A part passes only if every check passes. A failed design leaves the next task independent. A provider error, timeout or cancellation ends the run and leaves untested parts unscored. Increment the affected suite revision in `benchmarks.rs` and the matching public revision in `functions/_benchmarks.js` when changing requests, fixtures or scoring. Keep generated reports out of source control. Scores from the historical leaderboard used a different runner and are separate.

Offline checks require no agent credentials. Run `uv run pytest tests/test_benchmark.py` in `engine`, `cargo test benchmarks` in `desktop/src-tauri` and `npm test` in `desktop`.

## Initial calibration

On December 15, 2026 we ran Standard three times and Advanced once per model on a Mac using development builds reporting 1.36.0. Trials shared the computer with each other and other work. Use the timings as context. A starter part timed out before Claude received its final Standard request. We restored the 14 completed results from the checkpoint, ran only the missing challenge and included the setup delay. Each model received exactly 48 turns. Both passed every part, so these runs cannot tell us which model is more accurate on more complex designs.

## Local leaderboard verification

The existing Pages `SHARES` binding stores scores under `benchmarks/results/`, separate from shared parts. Raw reports and community results stay outside the site build. The public route returns aggregates only. For the verified boards, review each local report, its agent settings, builds and any failures. Export a separate local preview with `bench share RUN_ID` for each reviewed run. From the root, run `node desktop/benchmarks/parts/verified.mjs YYYY-MM-DD standard-previews/*.json advanced-previews/*.json > functions/_verified.json`. Check the totals and date before committing the aggregate. Each edge location can cache them for up to a minute.

From the repo root, run `wrangler pages dev site --r2 SHARES --port 8788` with the repository's Wrangler version. Use a debug desktop build with `NURB_BENCHMARK_PORT=8788` and scratch `NURB_DESKTOP_DATA` and `NURB_HOME` directories. This routes publication and withdrawal to loopback. Without the port override, the desktop sends explicitly published results to nurb.app. Verify the scores at `http://127.0.0.1:8788/benchmarks`.
