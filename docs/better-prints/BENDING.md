# Bending validation protocol, version 1

Frozen before testing. Scope is one plain 120 × 20 × 5 mm rectangular PLA strip, rigidly clamped over the first 20 mm across its full width. Free span 100 mm along X, width along Y, bending through the 5 mm thickness along Z. Apply a centered, static transverse force at the free end equivalent to 250 or 500 g including the attachment. Exclude impact, sustained loads, safety-critical uses and every other support or shape. This measures incremental flex only. It cannot establish a safe load.

## Numerical check

Use 100 midpoint slices to integrate curvature times remaining distance to the tip. Compare both loads at a synthetic 2,000 MPa with the [closed form](https://web.physics.ucsb.edu/~lecturedemonstrations/Composer/Pages/32.30.html) F L³ / (3 E I), I = width × thickness³ / 12. Require relative error below 0.01% before scoring prints. A numerical pass says nothing about printed stiffness.

## Physical check

Freeze one printer, PLA spool, slicer profile and fixture for the entire run. Use a 0.4 mm nozzle, 0.2 mm layers, three walls and 100% infill. Confirm the actual toolpaths. Print flat (+Z up) and on edge (+Y up), keeping X along the bed. Rotate into the same test frame. Use a shielded bench fixture, zero displacement with the strip clamped and unloaded, read the tip after 10 seconds at room temperature (21 ± 2 °C) to 0.01 mm. Record slip, fracture or displacement above 5 mm as a failed study. Never remove a failed sample or substitute a second reading of the same print.

For each orientation, first print five independent calibration pieces at 500 g. Freeze the median effective modulus from their measured deflections. Predict both weights with that modulus. Then print ten new pieces per weight and orientation in randomized order, blinding the reader to the predictions. Total 10 calibration and 40 held out. Record time, cost, settings, unique specimen IDs and raw readings privately. Require at least 9 of 10 in each group inside the predeclared interval of ±20% around the prediction, no miss beyond ±30%, and all intervals within the small-deflection range (0 to 5 mm). No pooling, interpolation, retuning or certification. These are experimental thresholds, not a statistical coverage guarantee. A failed study requires a new holdout.

A passing score requires independent review of the physical records before publishing any matching setup. Neither a file from a user nor synthetic results can enable an app estimate.

## Scoring

From `engine/`, run `uv run python tests/evaluate_bending.py <private-file.json>`. Use arrays `calibration` and `holdout`. Every row has a unique string `id`, one common string `setup` identifying the frozen study record, `orientation` (`flat` or `edge`), `grams`, measured `mm` and `outcome` (`measured`, `slip` or `fracture`). Keep the setup record and raw data outside Git. A score checks the counts, identities and errors. It cannot verify the actual printer settings, independence or physical provenance. A malformed or failed run exits nonzero.
