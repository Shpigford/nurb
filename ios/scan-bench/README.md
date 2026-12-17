# Scan photo experiments

Run from the repo root on macOS with Xcode and uv. The public, round, spacing and box replays need h5dump and network access on first run. Allow about 18 GB for their combined cache. All downloads, binaries, generated images and per-trial JSON stay under `.context/tmp/scan-bench/`. The runner uses a scratch Nurb home.

```sh
ios/scan-bench/run --dev
ios/scan-bench/run
ios/scan-bench/run --public
ios/scan-bench/run --boxes
ios/scan-bench/run --scale
ios/scan-bench/run --round
ios/scan-bench/run --height
ios/scan-bench/run --spacing
```

The first command exercises four development shapes and checks that the diameter fit rejects blank images and repeat views. The second includes eight additional shapes reserved for evaluation. The third replays individual public captures. The remaining commands exercise the full box estimator, single-measurement calibration, round body measurements, height recovery, center spacing and visible mark size. Run one at a time. Each run replaces its own results file (`dev.json`, `synthetic.json`, `public.json`, `boxes.json`, `scale.json`, `round.json`, `height.json` or `spacing.json`). Frame indices refer to the input order in the generators. Synthetic JPEGs are reused between trials.

## Rectangular center spacing

`--spacing` uses [Hodaň et al., T-LESS](https://cmp.felk.cvut.cz/t-less/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [BOP archives](https://huggingface.co/datasets/bop-benchmark/tless/tree/main)) and the YCB nine-hole peg test. The phone code receives calibrated photographs and reconstructed triangles. It gets no corner labels, hole counts or CAD dimensions. It searches for dark centers forming a rectangle near a face parallel to the aligned scan axes. Each corner must match another photograph at a consistent depth. Two other distinct viewing directions must each support at least two corners. Report the largest qualifying rectangle, longer dimension first. The four circles in the phone preview identify the actual measurements. A printed pattern can produce a result. Verify what the marks represent.

The first pass over 30 T-LESS objects produced rectangles on objects 8 and 21. Object 8 showed four marks on the back, with no corresponding reference verified. The similar object 22 returned no estimate on that pass. This is selective detection, with no claim that the other objects lack mounting holes. For the rectangle comparison we used six disjoint photo groups drawn from even elevation rings and every sixth turntable position. The YCB replay used ten groups with three cameras at twelve angles each. Groups for the same object share a single mesh and supplied poses.

| Object | Reference across outside centers | Mean over all groups | Additional angle groups from offset 4 | Mean absolute difference on additional groups |
| --- | ---: | ---: | ---: | ---: |
| T-LESS 21 | 40.00 × 32.60 mm | 40.02 × 32.31 mm | 2/2 | 0.15 mm |
| YCB pegboard | 65.49 × 65.41 mm | 65.84 × 65.38 mm | 6/6 | 0.18 mm |

For reference, rasterize the separate T-LESS CAD model and YCB Google 64k laser mesh from above at five pixels per mm. Take centroids of the four outer corner recesses below the top by 4 mm and 1.1 mm respectively. Average the vectors of opposite sides and use their lengths, sorted longest first. For the pegboard these are the full spans across the outer holes, twice the adjacent pitch. The first four photo groups were used to develop the method. The additional groups are a repeatability check. Across the groups in this table on the two scored objects the largest discrepancy was 0.76 mm. These are comparisons to reference geometry on two objects. Phone pose errors, scale drift, tilt and mismatched marks can change the result. The check cannot establish hole depth, diameter or physical tolerances.

## Neighbor spacing

The four outer centers of a pegboard give its full span. A matching part also needs the number of marks and spacing between neighbors. After finding a rectangle, project the remaining marks onto its plane. Require every position in a complete rectangular grid to have its own detected mark in the photo and a depth match in another view. Check for similar radii and equal intervals along each axis. Fall back to the outer span if the evidence is incomplete. One missing mark can spoil a grid, and an entire hidden row can be impossible to detect.

The first grid count and the first pitch follow the longer outside span, even when that pitch is smaller. Average all adjacent distances in each direction separately. The replay checks the counts before scoring distances. On the YCB nine-hole board the separate Google laser mesh has mean adjacent distances of 32.66 and 32.74 mm. These are the six neighbor distances per direction between the nine recess centroids, measured with the same raster as the rectangle check. Sort the two directions for scoring because this board is nearly square.

All ten groups showed a 3 × 3 grid. None of the 440 T-LESS groups triggered the grid detector. The original outer measurements and skips were unchanged across all 450 groups. Mean absolute pitch difference was 0.12 mm over twenty axis estimates, with a maximum of 0.30 mm. These are repeated photos of one board with the same camera calibration and reconstructed mesh. The result measures repeatability and agreement with the reference mesh. It does not establish physical accuracy on a phone.

## Two centers

When no rectangle qualifies, look for a pair of similar-sized marks centered on the part. Use the most direct view of the face, require both marks to agree at a common depth in another view and check at least one again from a third direction. Skip busy faces, competing pairs and similar marks on the same plane. This avoids reporting two shadows on T-LESS 23 as a 65.2 mm span. The preview circles the marks. A resize suppresses the estimate, which never changes the STL.

The full T-LESS replay divides each object's photos into twelve groups by elevation parity and azimuth index modulo six. Even rings were used for development. Odd rings use different photos of the same objects with the same meshes. Each group is processed separately. The first sweep below is a subset of the even rings.

| Photo groups | Rectangles | New pairs | Mean absolute pair difference from CAD | Largest |
| --- | ---: | ---: | ---: | ---: |
| First sweep, 30 | 2 | 6 | 0.89 mm | 1.60 mm |
| Even rings, 180 | 11 | 19 | 0.93 mm | 1.68 mm |
| Odd rings, 180 | 13 | 11 | 0.90 mm | 2.21 mm |

Adding pairs took the first sweep from 2 to 8 objects with spacing. Across 360 groups there were 30 pair estimates on 11 objects and 24 rectangles on six other objects. The pair differences averaged 0.92 mm in absolute value. Only 17 of 30 were under 1 mm. On object 17 the estimate was 69.28 mm against 69.50 mm, but only one of twelve groups yielded that pair. The largest discrepancy was on object 13, 17.84 mm against 20.05 mm. These are errors conditional on getting a pair. A missing estimate counts only toward coverage. The rectangle totals include unscored detections.

To score pairs, identify the circled marks on the separate CAD models after replay. Use the same five-pixel-per-mm raster as above and measure between centroids of the matching recesses. On objects 12, 13, 15, 25, 26 and 30 look at the negative Z face, 6 mm in from its outermost surface. Use the outer pair on 13, the pair along X on 15 and the diagonal pair on the others. On 17 and 18 use the two small through openings along Z. On 19 and 20 look from positive Y and threshold at Y = 0. On 24 look from negative Z and threshold at Z = −20 mm. Reference distances in `spacing.py` are rounded to 0.01 mm for scoring. These checks use calibrated turntable photos and supplied camera poses. They do not establish iPhone accuracy or identify which marks are actual holes.

## Visible mark size

Once a pair or rectangle has a depth, look for opposing edges through each mark along eight directions in that plane. Each mark needs seven widths within 15% of its mean. The means must agree within 15% and 0.7 mm across marks. Otherwise keep just the spacing. The width describes the visible dark area. A screw head, shadow, countersink or printed pattern can look like an opening.

`--spacing` also replays cluttered scenes from the [T-LESS BOP19 test archive](https://huggingface.co/datasets/bop-benchmark/tless/tree/main). Group the photos by scene and object ID, skipping duplicate instances within one photo. Keep groups with at least 12 views. Pass the full images and supplied poses to the same scanner without object masks. The isolated objects and pegboard were used in development. The cluttered scenes were new images of familiar objects.

| Replay | Groups with spacing | Groups with a width | Scored widths | Mean absolute difference | Largest |
| --- | ---: | ---: | ---: | ---: | ---: |
| Isolated T-LESS | 54/360 | 23/360 | 18 | 0.24 mm | 0.50 mm |
| Cluttered T-LESS | 5/80 | 1/80 | 1 | 0.31 mm | 0.31 mm |
| YCB pegboard | 10/10 | 9/10 | 9 | 0.11 mm | 0.18 mm |

For each reference, use the area of the matching recess at ten pixels per mm and take the diameter of a circle of equal area. Use the same cuts as for spacing, plus a 2 mm cut from positive Z on object 29. Average the matched diameters and round to 0.01 mm. The 18 isolated comparisons cover ten objects. Five more estimates on object 8 have no verified CAD reference. The pegboard repeats one object. Requiring agreement across all nine marks instead of just the four corners suppressed one diameter estimate. On object 29 in scene 1, the visible marks measured 7.67 mm across. Checking the camera direction corrected the reference from 9.03 mm on the opposite side to 7.98 mm on the photographed side. Verify the physical opening before choosing a fastener. These comparisons cannot establish drilling tolerances.

## Mark positions

For each measured pattern, intersect its photo rays with the estimated plane. The report gives the facing side and center offsets from the low ends of the aligned scan bounds, using the two remaining axes in XYZ order. This matches `access_box` on the desktop. Opposite faces keep the same coordinates. The phone flips the drawing when needed to show the outside of that face and says which edge starts the distances. If a center falls outside the scan bounds, omit the positions. Resizing the scan also clears them.

The industrial replay found positions in 59 of 440 groups. Of those, 49 groups across 14 parts had identified CAD landmarks. Use the same recess centers as the spacing comparison, with additional positive Z cuts of 6 mm on 22 and 2 mm on 29. Compare in the [shared T-LESS model frame](https://dspace.cvut.cz/bitstream/handle/10467/93910/F3-D-2021-Hodan-Tomas-thesis_02-25-2021_final.pdf#page=91). Apply the scan's yaw to the CAD points and use the same translation for both. Pair points one to one by minimum total distance in the two face axes. Average distances within each group. The comparison baseline moves the same detected pattern to the center of the scan bounds, preserving orientation and spacing. This is a hypothetical placement, not a measurement of past app behavior.

| Mean position error | Centered pattern | Photo positions |
| --- | ---: | ---: |
| Equal weight per part | 2.59 mm | 0.95 mm |
| Equal weight per photo group | 3.37 mm | 1.00 mm |

Photo positions were closer in 28 of 49 groups. Most of the gain came from off-center patterns on objects 21, 22, 25 and 26. If the pattern really is centered, moving it to the middle can reduce noise. These are positions on the reconstructed scan. On object 21, the low Y boundary of the scan is about 18 mm inside the corresponding CAD boundary. An offset that places a mark correctly on this scan would be wrong if measured from the physical edge. The benchmark uses supplied poses and shared model alignment. Confirm critical physical dimensions independently.

## Missing tips

The same `--spacing` replay checks each aligned scan against the photographs for thin features beyond the mesh. Trace the end of a narrow silhouette with clear background on three sides. Triangulate candidate endpoints from separated views and require three directions to agree within 2 mm and four pixels. Check for a continuous path back to the projected end plane. Report one candidate, favoring the most supporting views. It must exceed both 5 mm and 6% of the scan span, and stay under half that span. A photo warning never adds triangles.

Score only after the replay. Rotate each T-LESS CAD model by the scan's alignment angle and compare signed bounds in their shared coordinate frame. Count a missing end when CAD extends over 5 mm beyond the mesh. The largest discrepancy identifies the reference face. Objects 19 through 23 have missing pins and object 11 has a missing tab. Compare the estimate with that one end, since the opposite end also has reconstruction error.

If the original sheet yields candidates but no confirmed endpoint, check up to eight unused photos locally. Favor views nearly perpendicular to the suspected extension and spread them around the object. Require a matching ray from the original sheet so the phone can highlight the evidence without changing the shared photos. The first pass takes priority.

| Photo groups | Original sheet only | With extra side views | Other alerts | Mean absolute error when flagged |
| --- | ---: | ---: | ---: | ---: |
| Isolated | 55/72 | 70/72 | 0/288 controls | 0.47 mm |
| Cluttered | 3/16 | 8/16 | 0/64 controls | 0.77 mm |

Counting each miss as zero estimated extension, the mean absolute difference from the CAD end fell from 3.38 to 0.72 mm for isolated objects and from 13.69 to 8.28 mm in clutter. Isolated detections increased from 53 to 60 of 60 pin groups and from two to ten of 12 tab groups. The largest error among isolated warnings was 2.10 mm. No wrong ends were flagged. The YCB pegboard produced no warnings in ten groups.

As a sensitivity check, split each crowded group into two by alternating frames in input order. The same detector found 10 of 32 missing ends with the original sheets and 20 of 32 with the extra views, with no alerts on the other 128 groups. These are development replays of repeated objects using dataset poses. They measure agreement with CAD. They cannot establish physical accuracy on a phone. Nearby objects can still resemble attached features, and an unflagged scan can still omit them.

## Round bodies

`--round` replays [YCB](https://ycb-benchmarks.s3.amazonaws.com/index.html) Berkeley TSDF meshes and photographs through the phone's ScanModel. Each round object gets ten groups of 36 photos from separate angles, sharing one mesh. The Swift estimator gets no object label or reference dimensions. It checks opposite sides of the mesh at 30%, 50% and 70% of the height, then looks for both silhouette edges near the middle at five heights. It keeps the mesh section if fewer than six distinct views agree or the photo fit differs from the section by more than 8%.

Compare with a second reconstruction from YCB's Google 16k collection. Slice that mesh halfway up, project its outline onto 180 horizontal axes and use the 25th percentile of widths to reduce the influence of the mug handle. The baseline is the smaller of the phone's aligned width and depth, a proxy for someone sizing a holder from overall dimensions. Use that same baseline for scoring whenever the app gives no diameter. All numbers in millimetres, averaged across groups.

| Object | Smaller span | Mesh section | With photos | Google reference |
| --- | ---: | ---: | ---: | ---: |
| Master Chef can | 107.63 | 101.57 | 98.04 | 98.96 |
| Tomato soup can | 73.61 | 69.36 | 64.49 | 65.62 |
| Mug | 92.44 | 84.73 | 79.21 | 81.73 |
| Tuna can | 91.14 | No estimate | No estimate | 83.91 |
| Mean absolute difference including fallback | 8.65 | 4.15 | 2.95 | |

The three accepted objects averaged 9.12 mm difference using spans, 3.12 mm using the section and 1.52 mm after photographic refinement. All three photo estimates ran small. On the chips can, five of ten groups kept the mesh estimate and no Google comparison was used. The four boxes and oblong meat can produced no diameter in one group each.

These are development examples. The comparison covers four objects, with repeated photo groups per object. Scan alignment, the reference width convention and differences between specimens can affect the result. This gives no physical tolerance guarantee. Check the grip with a real measurement before printing a close fit. The diameter excludes obstacles such as handles and is unsuitable for deciding if an object will slide through an opening.

### Height and diameter

A short mesh can come from missing geometry at the base. Using its height as the scale reference would carry that error into a holder. For a body with a photo diameter, look along the projected top and bottom arcs for edges. Require five of nine samples to agree at each end, with a height consensus across at least four side views and two thirds of usable readings. Reject a height more than 12% away from the mesh. A single entered height can correct the photo diameter by the ratio of measured to photo height. Skip corrections within 1 mm or 1% and anything over 5%. The height field changes the height of the exported scan. The corrected diameter is an estimate in the conversation.

`--height` uses 36 development cylinders and 48 new cylinders. The new set simulates an entered height with uniform error up to 0.5 mm. Each trial uses a rendered CAD cylinder and a separate rough mesh missing up to 9% of its base, with width error from −2 to +3 mm. All trials use the mixed visibility and camera jitter conditions below. Half have a common scale error of 1.5% to 4% in either direction. The app gets the entered height only after the automatic estimates. Height scores use the automatic estimate before entry. Diameter scores compare the same estimate before and after entry, including unchanged values on rejection.

| New CAD cases | Automatic height MAE before and after photos | Diameter MAE before and after height entry | Diameters adjusted |
| --- | ---: | ---: | ---: |
| No scale error | 5.642 → 0.711 mm | 0.181 → 0.181 mm | 0/24 |
| Common scale error | 7.954 → 4.235 mm | 1.919 → 0.345 mm | 22/24 |
| All | 6.798 → 2.473 mm | 1.050 → 0.263 mm | 22/48 |

Photo height was available in 45 of 48 cases. Diameters within 0.5 mm rose from 23 to 42 of 48. Worst remaining diameter error was 1.16 mm. These synthetic cases use plain cylinders. A rolled rim, a label edge, a hidden base or a wrong measurement can bias the result.

`--round` also replays the YCB comparison with the Google mesh height standing in for a ruler reading. Over ten photo groups per object, the soup can's mean absolute diameter difference fell from 1.13 to 0.13 mm and the mug's from 2.52 to 0.14 mm. Neither the coffee can nor the tuna can qualified for height calibration. The height and comparison diameter come from the same reference mesh, so any common scale error in that mesh can cancel. These numbers cannot establish physical accuracy.

### Raw image check

[YCB's authors](https://personalrobotics.cs.washington.edu/publications/calli2017ycb-data.pdf) generated the supplied masks by projecting Poisson meshes. They are useful for checking agreement with another reconstruction. For a separate check on three cans, hold out the twelve side images at the 15° offset and compare the projected mean estimate from the other nine groups with the photographed width. The mesh may include the held-out images. Use the mask to locate a strip 31 rows high at mid-height. From 40 pixels outside each mask edge, find the first pixel that differs from the local background by more than 35 RGB units in Euclidean distance. Use the median position across rows on each side. This check relies on the plain backdrop and is sensitive to lighting and shadows.

| Mean absolute width difference | Smaller span | Mesh section | With photos |
| --- | ---: | ---: | ---: |
| Master Chef can, raw image | 13.55 px | 4.30 px | 1.09 px |
| Tomato soup can, raw image | 12.29 px | 5.84 px | 1.53 px |
| Chips can, raw image | 14.25 px | 3.95 px | 1.76 px |
| All three, projected masks | 8.70 px | 0.98 px | 5.18 px |

The mesh section was closest to the supplied masks. Photo refinement was closest to the raw silhouettes on all three cans. The raw image test and the photo estimator both use colour changes, so a shared edge bias is possible.

## Box measurements

`--boxes` sends the original Berkeley TSDF meshes in millimetres and raw camera poses through ScanViews and ScanModel, including alignment, flatness screening, the broad-face retry and photo estimation. For each of four YCB boxes, split photos from three cameras into nine disjoint 36-frame sets at 30° intervals. Use offsets 0°, 6°, 12°, 18° and 24° for development and reserve 3°, 9°, 21° and 27° for evaluation. Use the remaining offset of 15° for twelve held-out side-view masks per object. The masks are reused across runs. The photos used for fitting and scoring differ, but all sets for an object share a mesh that can include both. These are four objects, not 36 independent scans.

Mean absolute horizontal width error at the midpoint of the masks, in pixels, including the mesh fallback on every rejection. Baseline from 76c5d731 accepted zero photo fits on these sets. All four use the same input position and orientation for projecting the raw and estimated sizes of each box.

| Fresh camera angles | Baseline | Updated | Photo fits |
| --- | ---: | ---: | ---: |
| Cracker | 22.93 | 17.90 | 1/4 |
| Sugar | 36.94 | 4.09 | 4/4 |
| Pudding | 27.18 | 8.29 | 3/4 |
| Gelatin | 32.81 | 25.87 | 1/4 |
| All | 29.96 | 14.04 | 9/16 |

The reduction in silhouette error was 53% on fresh angles. The development result was 29.96 to 13.62 pixels with 12/20 photo fits. Masks, pinhole calibration and the noisy mesh limit this check. It cannot establish absolute accuracy on a phone.

## One measured side

`--scale` renders 25 additional boxes with mixed visibility and camera jitter. It adds up to 4% common camera and scan scale drift on alternating trials, plus independent initial span errors between -3 and +4 mm. It supplies the exact longest CAD dimension to ScanCheck after fitting and scores only the two other dimensions. A rejected fit keeps the input dimensions. No measured dimension contributes to the score.

| Other dimensions | Photo MAE | After reference | Within 0.5 mm before | After |
| --- | ---: | ---: | ---: | ---: |
| No common drift | 0.268 mm | 0.312 mm | 24/26 | 24/26 |
| Common drift | 1.537 mm | 0.309 mm | 0/24 | 22/24 |
| All | 0.877 mm | 0.310 mm | 24/50 | 46/50 |

Worst remaining error was 3.45 mm. The calibration transfers error from the reference if a discrepancy is local. The CAD experiment assumes an exact reference. As a separate check, applying the known 76.2 mm height to the four rounded photo estimates in the [rigid block experiment](../../docs/ios-app/PROGRESS.md#rigid-block-experiment) reduced the average discrepancy on width and depth from 0.70 to 0.27 mm against nominal dimensions. Those were earlier readings on one block. No new phone captures were made.

## Earlier selection and diameter experiments

The following sections record the original experiments before the box changes. The current default run uses the updated phone estimator. On the same mixed box trials the update accepted 8/12 fits with 0.575 mm MAE using the original selection. The alternative selection accepted 10/12 with 0.340 mm MAE. Ranking remains experimental. The current runner uses the same five-height diameter refinement as the phone. The historical results below used the earlier three-height experiment. The five-height version achieved 0.162 mm MAE on the twelve mixed synthetic cylinder trials and 2.532 mm with common scale error. In the current `--public` experiment the crude overall spans put both cans outside the refinement limits. The `--round` experiment uses the actual scan section as the starting width.

### What the selection experiments measure

This starts with camera poses and a rough bounding box. It compiles the phone's ScanViews and ScanPhotoBox directly. It bypasses capture, Apple reconstruction, shape recognition and the app's flatness gate. A known shape label selects the experiment. No caliper values or target dimensions enter Swift.

- **current** uses the phone's 12 directional views and box fit. For cylinders the reference is the mean of the two horizontal mesh spans, a proxy for an unrefined diameter. This preserves the baseline before the phone gained diameter estimates.
- **fit** tries a diameter from opposing silhouette edges at three heights with the same directional selection. At least six views must agree and cover different directions. It measures the straight body of an upright can, which can be narrower than the rim.
- **rank+fit** scores all views for usable box edges or consistent cylinder widths, then balances that score against angular spread. It decodes extra images. Device latency and memory remain untested.

Every rejected measurement falls back to the input span for scoring. MAE is mean absolute error per dimension. Boxes contribute three dimensions and cylinders one. Conditions stay separate because the scale experiment intentionally violates the metric pose assumption.

### First run, 2026-12-17

Nurb boxes and cylinders supply exact dimensions. Each trial renders 36 perspective silhouettes with blur and JPEG compression. The starting spans have imposed errors of 1 to 2 mm. Mixed trials add low contrast or partial obstruction to about 30% of views and Gaussian camera position errors of 0.35 mm per axis. Three seeds per shape change the views. The scale trials instead multiply both camera positions and starting dimensions by 1.03.

| Held-out trials | Current MAE | Fit MAE | Ranked fit MAE | Ranked dimensions within 0.5 mm |
| --- | ---: | ---: | ---: | ---: |
| Clean boxes | 0.089 mm | Same | 0.090 mm | 12/12 |
| Mixed boxes | 1.039 mm | Same | 1.042 mm | 12/36 |
| Clean cylinders | 2.000 mm | 0.129 mm | 0.129 mm | 4/4 |
| Mixed cylinders | 2.000 mm | 0.170 mm | 0.172 mm | 12/12 |
| Scale error, boxes | 2.542 mm | Same | 2.542 mm | 0/12 |
| Scale error, cylinders | 2.400 mm | 2.528 mm | 2.528 mm | 0/4 |

The 2 mm starting cylinder error is synthetic. These numbers do not measure iPhone accuracy. Ranking improved mixed box acceptance on the development cases from 4/6 to 6/6, but both methods accepted only 4/12 on the held-out cases. Keep the existing box selector. A shared scale error survived even when every image agreed.

### Public photos

[Google NAVI v1.0](https://github.com/google/navi) provides 32 Pixel 4 XL views and a scan of a toy rhino. Both box methods declined to estimate it. [Calli et al., YCB Object and Model Set](https://ycb-benchmarks.s3.amazonaws.com/index.html) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) provides Berkeley RGBD photos, calibration, TSDF meshes and masks. The replay uses 36 photos per object from three cameras and approximates each lens as a pinhole. Both box methods declined the cracker and sugar boxes.

The standard selection gave insufficient agreement for both cans. With ranking, the diameter fit produced estimates for both. To evaluate these, project the cylinder into 12 additional side views per can, offset 15 degrees from the input views. Compare its width at the middle mask row with the foreground width. These masks were excluded from photo selection and fitting. The supplied mesh can incorporate those views, so this checks silhouette agreement only.

| Object | Mesh span | Ranked body diameter | Mean absolute width error before | After |
| --- | ---: | ---: | ---: | ---: |
| Master Chef can | 108.29 mm | 98.35 mm | 9.81 px | 5.36 px |
| Tomato soup can | 75.66 mm | 64.76 mm | 9.65 px | 6.89 px |

Physical accuracy remains unknown. The [YCB catalog](https://www.eng.yale.edu/grablab/pubs/calli_icar2015.pdf) and [another study](https://www.eng.yale.edu/grablab/pubs/Liarokapis_IROS2015.pdf) even list different heights for the cracker box. Independent measurements of the actual scanned specimens are needed to establish accuracy. Check straight bodies separately from rims and test tapered, reflective and partially occluded objects.
