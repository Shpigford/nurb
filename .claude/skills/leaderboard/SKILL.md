---
name: leaderboard
description: Check the nurb community benchmark leaderboard, its scoring and its submission path.
---

# Model leaderboard

The page at `site/benchmarks.html` reads `GET /api/benchmarks`. The board updates as contributors publish or withdraw Standard results. There is no regeneration step. Do not copy old submissions or regenerate this page from the historical benchmark repository.

Read `desktop/benchmarks/parts/README.md` for scoring, contribution and local verification. The shared suite lives in `desktop/benchmarks/parts/cases.json`. Verify both the empty board and a populated board using local R2 and sample scores. Check pass totals, per-part breakdowns, separate settings and the mobile layout. Run the offline submission tests and desktop checks. A sample score stays local. Do not publish it or submit a user's run.
