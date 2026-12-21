# Which would you print?

[Vote on study.nurb.app](https://study.nurb.app/) · [Community results](https://study.nurb.app/results)

This directory owns the deployed application, including the public images, voting page, results, Worker, D1 schema, tally and renderer. Only `public/` is served as static assets. Live games and votes persist in Cloudflare D1 (`nurb-drawer-votes`, binding `POLL`). The Worker is `nurb-print-study`.

## Run a checkout

Use Node 26, Python 3 and the private research archive below. Run `npm ci` at the repo root for the rotation tests and mesh builder. No model calls or rebuild of the CAD files needed. From this directory run

```sh
python3 prepare.py
npx --yes wrangler@4.170.0 d1 execute nurb-drawer-votes --local --file=schema.sql
npx --yes wrangler@4.170.0 dev --local --port 8846
```

Open http://localhost:8846/ and /results. In a second terminal in this directory run

```sh
node --test *.test.mjs
python3 -m unittest test_backup
node results.mjs --local
npx --yes wrangler@4.170.0 deploy --dry-run
```

If the port is taken, change the dev port and set `STUDY_PORT` to the same number for the tests. Use a separate local database in each checkout. Never run the voting tests against production. Keep design IDs stable for existing votes.

## Deploy on merge

Use Cloudflare Workers Builds for `nurb-print-study`. The marketing site has its own Pages deployment. Connect the Worker to `Shpigford/nurb` with these settings.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Non-production branch builds | Disabled |
| Root directory | `study` |
| Include paths | `study/*`, `package.json`, `package-lock.json` |
| Build command | `bash ci.sh` |
| Deploy command | `npx --yes wrangler@4.170.0 deploy` |
| Build variables | `NODE_VERSION=26`, `SKIP_DEPENDENCY_INSTALL=true` |
| Build secret | `STUDY_CATALOG_BR` |

The build checks the catalog digest, installs the root dependencies and tests against a temporary local D1 database. Cloudflare runs the deploy command only after a successful build. The production database schema is managed separately. Never apply the test setup to production.

Use the Worker’s build secrets for the compressed blind catalog. To update it, run `node study/build-secret.mjs | pbcopy` on the Mac after preparing the correct catalog. Save the value as an encrypted build secret just before merging the matching checksums and assets. The source ledger, voter data and R2 archive stay outside CI. Keep previews disabled so branch code cannot read the key.

## Private research and recovery

Use `$HOME/Development/nurb-study-data` outside Conductor or set `NURB_STUDY_DATA` to an absolute path outside the checkout. Keep new study runs here from the start. Never commit raw logs, ballots or the answer key. This repository is public.

- `print-preference/` holds briefs, submissions, source designs, exports, run logs, slice measurements, ledgers and approval lists. Start at `gauntlet/results.md` inside it. The files in `vote/` are historical. Only the private answer key files `catalog.mjs` and `sources.json` are needed for normal development. `prepare.py` verifies their SHA-256 digests and image set before copying them into ignored paths in this checkout.
- `tmp/runs/` inside the private data directory holds the original build evidence and completion markers. Despite the historical name, keep it. Other directories under `tmp/` contain the original experiment scripts. `artifacts/` contains earlier reports.
- `snapshots/` holds dated archives and ticket-free SQLite copies of the ballots. The research archive contains the answer key. Keep the matching archive with each catalog release.

Run `python3 backup.py --remote --upload` for a production vote snapshot on disk and in the private R2 bucket. With no flags it backs up the local dev database to disk. This exports the full database to a temporary private directory, removes session tickets and verifies the saved copy. Snapshots preserve raw choices, skips, test editions, order and game links for analysis. They cannot resume live sessions. Read one with `sqlite3 -readonly /path/to/votes.sqlite < tally.sql`. The live database remains authoritative.

After each new batch, run `python3 backup.py --research --upload` from this directory. Wait for the runs to finish writing first. This archives the private research tree, run evidence, experiment scripts and reports. To retry a transfer use `python3 storage.py put FILENAME`. Use only new, dated filenames. Uploads check that the R2 bucket has no custom domain or public dev URL. Each file gets its own prefix of numbered chunks and a final SHA-256 manifest. Never bind the backup bucket to the public Worker.

### Restore from private R2

Sign into the Cloudflare account that owns the study. Pick matching snapshot names from `nurb-study-private`. The initial recovery set for this catalog is below. Run from `study/` with an empty destination outside any checkout. The download verifies each file before installing it and refuses to replace an existing file.

```sh
export NURB_STUDY_DATA="$HOME/Development/nurb-study-restore"
python3 storage.py get research-20261216T190635Z.tar.gz evidence-20261216T191147Z.tar.gz votes-remote-20261216T190838Z.sqlite
tar -xzf "$NURB_STUDY_DATA/snapshots/research-20261216T190635Z.tar.gz" -C "$NURB_STUDY_DATA"
tar -xzf "$NURB_STUDY_DATA/snapshots/evidence-20261216T191147Z.tar.gz" -C "$NURB_STUDY_DATA"
python3 prepare.py
```

For application development only the research archive is necessary. For a full audit also restore the evidence. Open the vote snapshot separately for analysis. Never load it into the live database.

## Rebuild the ballot

Use the engine environment, a scratch Nurb home and a working copy of the private data. The audit rewrites ledgers and rendering writes images into this checkout. From the repo root run

```sh
export NURB_HOME="$(mktemp -d)"
engine/.venv/bin/python study/render/levels.py
engine/.venv/bin/python study/render/makevote.py
engine/.venv/bin/python study/render/makevote.py publish
node study/build.mjs .context/tmp/study/raw study/public
engine/.venv/bin/python study/render/verify-vote.py
```

The publish argument assembles files locally. Review all changed images and ledger entries. When the catalog changes, preserve the previous private snapshot, copy the verified key files into the private `print-preference/vote/` directory, then refresh `study/catalog.sha256` with `(cd study && shasum -a 256 catalog.mjs sources.json > catalog.sha256)`. Back up the new records before deploying.

Source codes in the private mapping use D for the drawer design ID, E and R for one-based expansion and rapid key rows, H for thinking, L for levels, C for community and G for the remaining six objects. The reviewed lists in `levels/` select checked meshes. Each views.json lists printable parts and two views. Some builds fit on separate plates. A few assemblies use rigid positioning for the camera. All comparisons share scale, camera, lighting and material per job and view.

## Rotate a design

The preview renderer saves lossless WebPs with antialiased transparency. The rotating canvas also clears to transparent so the website can use a white background and desktop can use either theme. The voting page shows both WebPs as soon as they decode. It starts loading the current pair's geometry after 900 ms, or immediately for a design someone drags. With data saver enabled it waits for a drag. Each side creates a WebGL canvas on first use and draws only when the angle changes. Reset view restores the original images. Switching views replaces both scenes, including props and moving parts.

### Preview without the private data

From the repo root with the usual npm and engine dependencies installed, run these commands with Node 26.

```sh
node --test study/rotate.test.mjs
NURB_HOME="$PWD/.context/tmp/study-home" engine/.venv/bin/python study/preview.py
```

Open [the local preview](http://127.0.0.1:8847/). It builds two sample napkin rings, swaps sides on the second matchup and discards votes. Results and history require the study Worker.

1. Drag a design sideways and vertically. Drag back to the starting point. The design should turn without adding a vote.
2. Rotate the other design, reset both and switch to the other view.
3. Tap a rotated design. The count should advance once and the new matchup should start at its original angle.
4. Block requests to `/rotation/*` and reload. The original images, alternate views, clicks and arrow keys should still work.

The renderer passes each assembled mesh to `study/export.py` with the same camera, scale and padding as the WebP. The mesh builder simplifies printed and reference geometry separately, then writes gzip-compressed bytes under `public/rotation/`. Serve these files as binary assets without a gzip content-encoding header. The client decodes them itself.

## Voting

The public game has no finish screen. Each decision immediately advances to another blind pair. A visitor can stop, return in the same browser and keep voting. Every 12 comparisons the server automatically deals another set, preserving the results, recent picks and pairs already seen. An anonymous ticket lasts up to 30 days from the start of its set. Clearing site storage or switching browsers starts a new history. No email, sign-in, tracking pixel, public leaderboard or stored IP in the application.

## What people see

- At 12 A or B picks, My results shows pick rates and identifies both designs in the last 12 picks.
- At 25 picks, Thinking levels compares Medium, High and XHigh using only pairs from the same model. Only settings seen in these comparisons are displayed. Each has its own denominator.
- At 50 picks, Top prints shows the designs chosen most often. The site highlights the model and thinking level combination with the highest pick rate among combinations with at least two decided appearances. More appearances break equal rates. Exact ties stay tied. Further goals are at 100 picks and every 100 thereafter.
- Neither and Skip are recorded separately. Neither says the visitor would print neither, while Skip supplies no preference. Both advance the matchup. Neither contributes to the private tally's pick rate. Neither and Skip leave personal totals and unlock progress unchanged.
- Share on X opens a composer with the personal result and the common link. Copy link copies just the public URL. No automatic posts or personal tokens in URLs.

## Community results

The results page is public without a vote. Visitors can share filtered views, compare all seven models, see individual model and level combinations, or isolate matches between two settings of one model. Object filters narrow every table. Each row gives wins and decided appearances. Win rate excludes Neither and Skip. Entries with 20 or more decided appearances sort by observed win rate. Others follow alphabetically. The display threshold limits early ranking swings. It does not establish statistical significance.

The public aggregate includes all public picks, including the original Medium game. It counts votes, which can include several from one visitor. /api/community excludes all test editions and returns only totals by setting and object. Cached for 60 seconds at each edge, the report refreshes on visible pages and when a tab is revisited. There are no session IDs, design IDs, individual votes or winners by user in the response. The ordinary ballot stays blind.

## Sampling and analysis

Every design pair is from the same job and two different model or level combinations. A reversed pair is the same comparison. When both sides are from one model, the requested effort differs. All offers including skipped matchups count toward exhausting the pool. The next cycle reshuffles it. Sides are randomized. Each fresh set visits all 12 objects while every object still has an unseen pair. When an object runs out of unique pairs, the next set uses the remaining objects. The opening set covers all seven models and three levels. The opening set uses eight combinations three times each. One randomly chosen model appears at two levels and faces itself once. Subsequent sets favor configurations seen less often and spread comparisons between levels over the first 25 decisions. Existing hands stay intact. Choice of design, surviving models, repeats and object availability all affect results.

Run the private tally from the owner's Mac with the existing Cloudflare login. `node study/results.mjs` reads anonymized aggregates. It reports original Medium sessions separately, the full continuous game, the first 12 exposures including partial sets, and later exposures. Votes count immediately. The same person can submit many decisions. The model-only table excludes comparisons of a model against itself. The thinking-only table uses only those comparisons. Opus, Fable and Sol have separate keys. The original keys claude and gpt always mean Sonnet 5.5 and GPT-6.3 Astra, and opus always means Opus 5.5. Opus 5.6 and Sonnet 5.6 replaced Opus 5.5 and Sonnet 5.5 on December 21, 2026 as opus56 and sonnet56. A replaced model's designs move to `retired` in the catalog: new deals skip them, the private tally keeps every vote, and public and personal win rates count a vote against a retired design only for the current design it faced. Never reuse a key for a new version. The model and setting table counts all matchups. Check per-job results and denominators before comparing win rates. Test tickets have negative editions throughout their successor chain and are excluded.

The game measures visual preferences among available outputs. Comparisons do not establish physical printability, buying behavior, relative completion rates or equal computation. We requested all three levels for all 12 jobs. The catalog includes only designs that passed review. The agents had different time budgets across batches. Claude accepted the effort flag without echoing its applied value. Other providers confirmed selections. Participants can recognize designs as they vote more or look at earlier results.

## Desktop study

The desktop app imports only the public model names, version IDs and rotation viewer. It uses the same anonymous deals and immutable ballots as the website. The Library invitation can be dismissed permanently on that device. The agent menu still opens voting and results. No account, chat, prompt or part data goes to the study. A local ticket resumes a deal for up to 30 days. The last personal report and public results are cached locally. The app refreshes public data once a minute while visible.

The public site keeps its raw totals. Desktop uses the extra aggregates on `/api/community`. Each linked voting history contributes one win rate per model or setting it saw in the selected group. Only A and B picks count. Model comparisons omit pairs from the same model. Direct thinking comparisons include only pairs from the same model. Personal breakdowns require the current ticket and 12 picks. Direct personal comparisons unlock at 25 picks, and desktop shows the top prints at 50. Desktop recommends a personal favorite only after 50 picks, with at least five appearances, a win rate of at least 60% and a lead of at least ten percentage points over the runner-up among models seen at least twice.

Desktop shows a community favorite only after 50 comparisons from at least 20 histories, a win rate of at least 55% and a lead of at least five percentage points. Onboarding labels that leader, while highlighting a sign-in button based on the results needs 200 histories. Claude’s model menu names the version tested alongside each family because the version a plan provides can change. These display rules do not change a selected provider, model or thinking level. They are not confidence estimates. Different tickets can belong to the same person.

`desktop/src/study/reliability.json` contains only aggregate counts. Its study column counts eligible runs across the four versioned audits, including held and missing runs in the denominator. The independent technical benchmark counts first-attempt passes across tasks and harness revisions from Shpigford/nurb-benchmarks at `5cce80a4ae6e42f90525da6ee853f4090d6d2a0d`. Do not transfer a result between model versions. From the repository root, regenerate with the corresponding private audits and public report.

```sh
python3 study/reliability.py "$NURB_STUDY_DATA/print-preference/levels/private" "$BENCHMARKS/REPORT.md" > desktop/src/study/reliability.json
```
