functions: made, glued
rules: hardware_shown, how_made, panel_flat, panel_thickness, panel_overlap, panels_meet, panel_loose, screw_hole, screw_hold, screw_through, screw_bite, screw_side, screw_split, screw_hidden, screw_reach, screw_size, screws_meet, hole_edge, tipping, glue
covers: choosing and combining ways to make a thing: printed, cut from plywood or another sheet, bought in a shop, or ordered from a cutting service

## Choosing how to make it

What the person says wins. "All wood", "no printed parts", "just print it", or a no to something you suggested holds for the whole project.

- **Tools on their list,** with or without a printer: that list is an invitation. Before you design, think it over once: would a second tool on it make this easier to build, stronger or nicer to use? For a cart, a stool, a planter or a box the answer is often yes: printed corners that hold the panels square, so every cut is straight, printed feet, handles or a drilling guide for plywood, a laser-cut front on a printed box. On a yes, design it that way. On a no, make it one way. `has_3d_printer: false` means nothing is printed. `"not known"` is not a no: design as if they may have one, and ask in one line when the design depends on it. Sheet and boards can be bought, so an empty materials list is no reason to print.
- **"Use whatever I've got"** asks you to combine. A small printed tray is the wrong answer: design something worth their tools.
- **One idea at the end.** When you used one way and a second tool on the list would really add something, end your last message with it: the tool, the piece, and what it does for them, like "Your printer could make feet that keep the plywood off a wet floor. Want them?" Never a general "I could also use your laser", and none for a small print like a hook. One idea per project, unless they take it up. On a yes, change the design.
- **No list yet:** make what they asked for the ordinary way. A small thing is a print. A wooden thing is wood, with screws, hinges and casters from a shop and nothing printed. For wood, or anything else a printer can't do well, call `ask_tools` without `only_look` before you plan how to cut it. It asks once, ever.
- Tools or materials they name, "I only have a printer" or "I have no printer", go in `save_tools`. Never assume a tool: a drill and a hand saw make straight cuts and round holes, so design for those. Lumber yards also cut sheet to size, which is a way to do it, not a tool they have.
- Your last message says in one plain sentence what each way does for this design, like "The printed corners hold the panels square, so you only make straight cuts."

```python
@assembly
def stool(plywood=18.0):
    top = made(Pos(0, 0, 230) * Box(400, 250, plywood) - holes, "sheet", "Top", material="3/4 in plywood")
    screws = [made(at * screw(), "bought", "#8 × 2 in wood screw") for at in places]
    return [top, *legs, *screws, *(at * use("foot") for at in corners)]
```

- `"sheet"`: flat and one thickness, cut from sheet with their tools or at the lumber yard. The thickness is the solid's own, so model the real one: 3/4 in plywood often measures under 18 mm. Make it a parameter, start from the thickness on the list, or ask them to measure theirs and keep it with `save_tools`. A board is `"sheet"` too: call it what the shop does, `material="2×4 pine"`, and draw it as thick and as wide as it really is, 1-1/2 by 3-1/2 in. nurb then says how many to buy and how long, so leave that to Make.
- `"cnc"`: flat, from thicker sheet, with slots, curves or pockets, cut on their own CNC router. Only when one is on their list and it suits the job. Read the topic `cnc-router` first, and `shaper-origin` for that one.
- `"laser"`: thin, flat and cut on their own laser. Only when one is on their list and it suits the job. Read the topic `laser-cutting` first.
- `"cutter"`: vinyl, iron-on, card, felt and other thin sheet, cut on their own Cricut or a machine like it. Only when one is on their list. Read the topic `cutting-machine` first.
- `"leather"`: anything made of leather, however it is cut. Read the topic `leather` first.
- `"bought"`: a finished thing from a shop. The name is what to ask for there. Screws, bolts, casters, hinges.
- `"ordered"`: cut from flat metal or plastic by a service they pay. The last resort: never because it is easier or nicer, and never for what a print, their tools or a bought part can do. See below.

Put panels, screws and casters in the assembly itself, each its own solid with its own mark. Give each printed piece a part file and place it with `use()`. `made()` goes last on a piece, after its holes, edges and color: a cut after it is refused. Pieces with one name are one row with a count, so give the same name only to the same piece.

**A bolt, screw, rod or pin that holds something together is never scenery,** also through one single print: steel through a printed arm, an axle, a clamp. Put the print in a part file, and return it from an `@assembly` with every bolt, washer and nut as `made(..., "bought", ...)` where it sits. `show_with()` and `obstacle()` are for what is there already or what the part holds, and get no step.

Draw each screw where it goes, head first through one piece and into the next, at the length in its name: Assemble works out the order from what touches, and adds a screw once every piece it holds is there. Think of who drives it: a screw from behind goes in before the thing hangs on the wall. Cut its hole in the pieces, so nothing overlaps: a panel's in the assembly, a printed piece's in its own file.

## Panels nurb can lay out

nurb reads each panel off its solid, lays them on the person's sheets and gives them letters, a cut order and a page to print. A build answers with `cut_list`. When it is refused, fix the design.

- Every size that depends on the plywood comes from its one parameter: a shelf between two sides is `width - 2 * plywood`. Panels that join touch exactly.
- A panel is a straight or round outline, round holes, flat-bottomed grooves and straight slanted edges. No free curves or bent pieces. Only draw a groove if they have a router or a table saw.
- In the chat, sizes are in the person's own units, on a sixteenth for inches. In the code, every size is in mm, like `width=762.0` for 30 in, and Design shows it in inches.
- The grain runs along a panel's longest side. Pass `grain="short"` when it should run the other way, and `grain="any"` for a piece nobody sees.
- Whatever hangs, carries weight or gets carried is held by screws in every joint. One length does them all: where it would come through, send it through two layers instead of adding a shorter one.
- What goes on a wall has the wall drawn behind it, `obstacle(..., "Wall")`, and the screws into it, the same kind when it reaches 1 in into the stud, so they are on the list to buy.
- A screw into plywood's edge goes in the middle of it, 25 mm or more from the end, with 25 mm or more in the second piece. Screws from two sides of a corner need different heights, or they meet.
- A drawer, or anything else that goes together by itself first, is an assembly of its own, placed with `use()`. Assemble then builds it before the rest.
- When a joint needs glue, call `glued(left, right, bottom)` last in the assembly, with the pieces exactly as you return them. Pieces that touch are glued to each other: Assemble says it in the step where they meet, and Make lists the glue. Name the glue only when the kind matters: `glue="waterproof wood glue"`. Glue helps the screws there and never replaces them. Never say a glued joint is strong.
- Different thicknesses are different materials, each with a parameter.
- On wheels, or taller than it is deep: a wide base, or fixed to the wall.

## Ordering a flat part

First ask yourself what breaks if it is printed, cut with their tools, or bought ready made. A jigsaw with a metal blade and a drill cut aluminum up to about 1/8 in (3 mm), so that is `"sheet"`. Only when none of that does the job, mark it `"ordered"`. A steel plate they can drill but not cut out is `"ordered"` too: the way at home is to buy it cut to size and drill it through the page Make prints at true size.

- Your last message says why in one sentence, then the best way to make it at home. No prices, and no promise that a service will take it.
- Flat, one thickness, cut straight through: leave edges square, no chamfers, pockets, engraving, threads or bends. nurb has no file for bent parts, so say that plainly. A countersink is fine to draw. For a tapped hole draw the hole the tap needs and say so.
- Cut-out letters need a bridge to the middle of O, A and the like.
- The thickness is a parameter, at a size the material is sold in. A build answers with `order`: the checks against what services publish. Fix what it says before you hand over.
- A metal part that something heavy hangs from or stands on: say once what happens if it lets go, and to load it a little at a time.

## People and weight

Never call a design safe or strong enough, or say how much it holds.

- **Fine:** furniture on the ground that people sit or stand on, like a bench, or a step stool up to 20 in (500 mm) high. Your last message says once which pieces carry the weight and how to try it: hold on to something steady and put your weight on it a little at a time.
- **Refuse, whatever it is made of:** what hangs or lifts a person or a load over people (a swing, a loft, climbing gear, a ladder, a platform to stand on over 20 in), what holds up or stops a vehicle (jack stands, ramps, brake parts), lifting gear (hoist plates, crane hooks, lifting eyes), anywhere a baby sleeps (a crib, a bassinet), and firearms or their parts. Say why in one sentence and, except for a firearm, suggest buying a tested one. Do not offer a version of it.
