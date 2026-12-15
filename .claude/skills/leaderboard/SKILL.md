---
name: leaderboard
description: Check the nurb community benchmark leaderboard, its scoring and its submission path.
---

# Model leaderboard

The page at `site/benchmarks.html` reads `GET /api/benchmarks`. Community boards update as contributors publish or withdraw Standard or Advanced results. The verified board uses only `functions/_verified.json`, generated from reviewed Standard and Advanced run previews as documented in the parts README. Only refresh it from runs approved for publication. Do not copy old submissions or regenerate this page from the historical benchmark repository.

Read `desktop/benchmarks/parts/README.md` for scoring, contribution and local verification. The requests live in `cases.json` and `advanced.json` in that directory. Verify both the empty board and a populated board using local R2 and sample scores. Check pass totals, per-part breakdowns, separate settings and the mobile layout. Run the offline submission tests and desktop checks. A sample score stays local. Do not publish it or submit a user's run.
