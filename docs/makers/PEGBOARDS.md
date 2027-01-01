# T-clips for IKEA SKÅDIS

`engine/src/nurb/tclips.py` draws the seat and the clip of somebody else's system, so that nurb's parts and the clips people already have fit each other. Read on 30 December 2026.

## Whose work it is

| What | By | License | In nurb |
|---|---|---|---|
| [Skadis T-Clip System](https://www.printables.com/model/256896-skadis-t-clip-system): the seat and the clip with a handle | Line Arc Line | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Both, exactly, for any board thickness |
| [Skadis T-Clip mini - parametric](https://www.printables.com/model/540362-skadis-t-clip-mini-parametric) | capze | CC BY-SA | No |
| [Low Profile Flush Mount Clips](https://www.printables.com/model/472294-skadis-t-clip-system-low-profile-flush-mount-clips) | tchoupshop | CC BY-SA | No. nurb's "flush" clip is Line Arc Line's without its handle, ended level with the seat, and takes no number from this one |

The licenses are what Printables says for each model. It names no version. 4.0 for the first is how issue #1426 and teyd/cads read it.

**Why not the two others:** CC BY-SA asks that whatever is made from it is shared under CC BY-SA again. nurb's source is under FSL-1.1-MIT, and a project on nurb.app is CC BY or CC BY-NC, so neither could hold them. With a yes from capze or tchoupshop they could come in. Don't copy their numbers from issue #1426.

## What CC BY asks for

- **Whoever shares it** names the author, links to the source and the license, and says that it was changed. That goes for the design, a print file or a picture of it, and for prints somebody gives away or sells. Selling is allowed.
- **Printing it for oneself** asks for nothing.
- **A published project** can have either of nurb.app's licenses. The clip and the seat in it stay CC BY for everybody, also in a CC BY-NC project.
- **How nurb does it:** the two comment lines that the guide gives stand in every part file with a seat or a clip. Publishing takes comments out, but keeps lines at the edge of a file that name a copyright and a license (`published._notices`). They are in the design somebody opens. They aren't on the project's page or in an STL, so the guide has the agent say it to the person too.

## The numbers

They are from [issue #1426](https://github.com/Shpigford/nurb/issues/1426), which read them off the surfaces of the STEP files. Printables gives those files only to a person in a browser. Two of them, the clip for painted boards and the seat, are also in [teyd/cads](https://github.com/teyd/cads/tree/main/parts/skadis-t-clip) under the same license, and nurb was measured against those: at most 0.013 mm between the surfaces of the clip, both ways, and 0.002 mm for the seat. The clip for raw boards is the same shape with its bar 0.43 mm nearer, and was only held against the issue's model: 0.001 mm.

- The seat's cone opens 40 degrees from its axis. Every edge in it is rounded by 1 mm.
- The neck is 4.8 mm round, with two corners that reach 2.5 mm out. They stop it after a quarter turn. The bar has a ramp under each arm, on the side that leads.
- The bar's underside is the board's thickness less 0.1 mm from the part's back. The published clips are for 5.25 mm (painted) and 4.82 mm (raw).
- Lying on its side, the bar's round ends hang over a little. The original prints like that without supports, so the checks leave a clip's overhangs alone.

## Parts from nurb 1.53

1.53.0 and 1.53.1 drew both from rougher numbers. What was printed then:

| | Seat from 1.53 | Seat since |
|---|---|---|
| **Clip from 1.53** | fits | fits |
| **Clip since, or an original one** | stays 0.55 mm off the floor and won't turn, because the rounded neck meets a sharp edge | fits |

So a holder printed with 1.53 needs its own clips, or ones that are 0.55 mm longer: `skadis_clip(board_thickness=measured("skadis_thickness") + 0.55)` clamps with the same 0.1 mm there.
