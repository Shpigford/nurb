functions: made
rules: how_made
covers: pieces that are not printed: cut from plywood or another sheet, bought in a shop, or ordered from a cutting service

## Pieces that are not printed

A piece is printed unless `made()` says otherwise. Use it only when the job needs it: the thing is too big, too heavily loaded or too plain a shape to be worth printing, or the person asked for wood or metal. When a print does the job, print it and leave this out.

```python
@assembly
def stool(plywood=18.0):
    top = made(Pos(0, 0, 230) * Box(400, 250, plywood), "sheet", "Top", material="3/4 in plywood")
    screws = [made(at * screw(), "bought", "#8 × 2 in wood screw") for at in places]
    return [top, *legs, *screws, *(at * use("foot") for at in corners)]
```

- `"sheet"`: flat and one thickness, cut from sheet. The thickness is the solid's own, so model the real one: 3/4 in plywood often measures under 18 mm. Make it a parameter and ask the person to measure theirs.
- `"bought"`: a finished thing from a shop. The name is what to ask for there. Screws, bolts, casters, hinges.
- `"ordered"`: cut by a service, like a steel plate. A last resort, for when nothing the person has can do it. Say why, and give the best way to do it at home.

Put panels, screws and casters in the assembly itself, each its own solid with its own mark. Give each printed piece a part file and place it with `use()`. `made()` goes last on a piece, after its holes, edges and color: a cut after it is refused. Pieces with one name are one row with a count, so give the same name only to the same piece.

Draw each screw where it goes, through one piece and into the next: Assemble works out the order from what touches, and adds a screw once every piece it holds is there. Cut its hole in the pieces, so nothing overlaps: a panel's in the assembly, a printed piece's in its own file.

Say in one sentence what is not printed and why. Never call the design safe or strong enough. Make shows what to cut, print and buy, and Assemble the steps. nurb has no cut layout for the sheet yet, so do not offer one.
