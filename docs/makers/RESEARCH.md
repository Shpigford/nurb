# nurb for Makers Research

Written before the user decided. They chose to build every phase and not to hold plywood for a shop test: see Decisions in IMPLEMENTATION.md.

Read on 23 December 2026. "Read" means the page was opened. "Search" means only a search result said so.

## The judgment
**Do it, in small steps, and don't ship plywood until people have built from it.** Phase 1 is worth doing whatever happens next, because nurb is wrong today.

- **No plan like this has been built in a real shop yet.** The cart is arithmetic and a 3D model. It passed 27 checks. That isn't the same as standing up.
- **Biggest risk: a confident wrong number.** A bad print costs an hour and a dollar of plastic. A bad cut costs a $65 sheet, a Saturday, and the person's trust.
- **Second risk: doing too much.** Each way of making has its own words, checks and machines. The guard is the rule about modes, and that print-only people never see any of it.
- **What it reuses:** the chat, the sketch, assemblies, the overlap check, colors, plates as tabs, the Assemble view, the PDF writer, and the hardware list. All of these worked on plywood with no change.
- **What is truly new:** knowing how a piece is made (medium), a sheet layout a saw can follow (large), checks for wood (large), and flat files (small).

**What would make us stop**
- A panel in the shop test is cut wrong because of a number nurb printed, and the cause isn't something a check can catch.
- Two of five people give up, or say they would rather have sketched it themselves.
- Claude 3D Builds or AIWoodworker gets the same requests right, with checked sizes. Then we'd be second at something that isn't our strength.
- Print-only people start to see questions about saws.

## What nurb 1.43 does with plywood today
Scratch copy, GPT-6.3 Astra at Medium, one project.

| Turn | Asked for | Result |
|---|---|---|
| 1 | A rolling cart, in plain words | Under 3 minutes. 13 panels, 2 printed bins, a cut list and cutting order that fit one sheet |
| 2 | Our checked design, with sizes | About 2.5 minutes. 135 named solids, no overlaps. Its sheet layout matched ours |
| 3 | Our exact screws, and a build-step setting | About 1.5 minutes. Six correct step pictures |
| 4 | Four fixes to the prints | Done. It also found that the cap needed a wider notch |

**Works:** real thickness from a measurement, separate panels, overlaps, wood and orange telling the pieces apart, pull apart, and Print listing only printed parts.

**Broken or missing**
- Assemble calls every piece a print: "Print these first: 66 x Piece A." It loses the names the agent gave.
- Its order is wrong for this. It starts with a caster, then adds 66 screws in mid-air.
- Wood screws and casters aren't hardware, so "You'll also need" stays empty.
- The cut list is only words in the chat. Nothing checks it, draws it or prints it.
- Sizes are in mm only.
- The first cart had walls 25 in high, too low to hold a 5 ft board by our rule. nurb had no finding.
- The cart drawn with its load did not show in the browser page, though the agent said it passed. Not looked into.

## What our own checks caught
Each of these looked fine in the picture:
1. The first version tipped at a 10° lean with only sheets in it. A deeper base made that 15°.
2. Two base screws sat partly under the caster plates.
3. The drilling guide's holes were exactly the size of the bit, so the bit would have stuck.
4. The lip cap had no room for the plywood.
5. Our plan said the guide helps with every hole. It reaches 25 of 61.
6. "31 1/2" reads as 311/2 in nurb's font.

This list is the best argument for the feature, and the best argument for the shop test.

## The closest tools
| Tool | What it does today | Gap |
|---|---|---|
| [Claude 3D Builds](https://claude.com/blog/claude-3d-builds) (beta, 21 Dec 2026). Read | Describe an object, edit it, get parts and how they fit. A sample prompt asks for a bookshelf with "a saw and a drill". STL, 3MF and STEP | Its pages don't mention cut lists, blade width, grain, sheet layout, or keeping your tools |
| [AIWoodworker](https://apps.apple.com/us/app/id6753944995). Read | Keeps your tools, has a 3D printer switch, sheet layouts, a full plan from a description. $4.99 a month | Its web code asks the model itself to work out the cut list. We didn't test its sizes |
| [OpenCutList](https://docs.opencutlist.org/features/parts/parts-list/cutting-diagrams.md) for [SketchUp](https://sketchup.trimble.com/en/plans-and-pricing). Read | Cut lists, layouts with blade width and grain, labels | Needs a finished model |
| [CutList Optimizer](https://www.cutlistoptimizer.com/). Read | Typed parts become a layout and a cut order | Needs a parts list |
| [Fusion Arrange](https://help.autodesk.com/cloudhelp/ENU/Fusion-CAM/files/NST-ARR-ADV-SELECT.htm). Read | Places parts on sheets, with grain and spacing | Needs a model. Price page didn't load |
| [Shaper Studio](https://www.shapertools.com/en-us/studio). Read | Simple flat design for its handheld router | No plan from a description |

**So "nobody starts from your problem and your tools" is false.** Don't say it. What we found nobody documenting is one plan across plywood and prints with sizes that are worked out and checked in code.

**A guess, not a finding:** the others will add tool lists and layouts soon. Checked sizes, and a person who has built from them, are harder to copy.

## Ordering services
- SendCutSend takes .dxf (preferred), .dwg, .eps and .ai for flat parts, and .step or .stp for bent ones, one solid per file. Laser-cut holes: at least 50% of the thickness. [Sheet cutting guide](https://sendcutsend.com/guidelines/sheet-cutting/). Read, no date on the page.
- It bends 0.030 to 0.250 in. [Bending guide](https://sendcutsend.com/guidelines/bending/). Read.
- It lists 0.187 in mild steel, cut to ±0.005 in. [Mild steel](https://sendcutsend.com/materials/mild-steel/). Read. Its smallest-part chart is a separate page we didn't get.
- OSH Cut gives limits per material and thickness. For thin 304 stainless: smallest part 0.100 in, largest 119 x 47 in, smallest advised hole 0.020 in. [304 stainless](https://www.oshcut.com/materialdetails/stainless-steel-304-2b-finish). Read. It takes DXF, SVG and AI for flat parts. Search. We couldn't confirm STEP.
- Limits change by material and carry no date. That's why nurb should keep few of them, and always say that the service checks again.

## Laser and CNC files
- PVC and vinyl are on a [San Diego library's laser ban list](https://www.sandiego.gov/sites/default/files/2025-07/pr-glowforge-policy-072025.pdf), along with ABS, resin and fiberglass. Search. Read the laser maker's own list before Phase 5.
- SVG for hobby lasers and CNC routers comes from other people's guides. Search. Check both apps before Phase 5 and 6.
