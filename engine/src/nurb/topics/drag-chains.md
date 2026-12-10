functions: drag_chain, bend_chain
covers: cable drag chains (energy chains) for a printer bed, a laser or CNC gantry, a desk that rises; chains of links that print joined and bend one way

## Drag chains

A cable chain is `drag_chain(links, width, height, bend_radius)`, never links drawn by hand. It returns the whole chain as a print-in-place part, straight along +x on the bed with the fixed end at the origin, so return it as it is: `return drag_chain(12, 12, 10, 40)`. `width` and `height` are the space inside for the cables, so ask what runs through it and add a few mm to the widest plug that has to pass, because the cables are threaded through after printing. Hand-drawn links fail in ways that render fine: a round pin lying down droops into its bore and fuses, links with no stops sag below straight and kink the cables, and a plate drawn without the other link's swing in mind jams on the first bend.

**How it works, so you can explain it.** Each link's side walls are narrow at the front and wide at the back, so every link sits inside the one before it. The pivot is the in-place hinge's 45 degree cone in a socket, which prints with nothing in the air and also snaps in by hand. Under the pivot the link ends are square, so the chain stops a degree or two past straight and never sags. Over it they are cut back along the line the next link sweeps through, so the links meet at the most bend `bend_radius` allows and the chain never curls tighter. It bends upward only, roof on the inside.

**`bend_radius` is to the pins, along the chain's middle.** It sets how far each joint turns: `pitch / (2 sin(turn / 2)) = bend_radius`. A cable's own minimum bend radius, usually 7 to 10 times its diameter for a flexible cable, is the floor; ask, or use 40mm for printer wiring. `pitch` defaults to the shortest the link's height allows, which bends smoothest; it is refused below that. A turn past 45 degrees a joint is refused, since past that the next link swings over the top of the stop and catches only on a corner, so the tightest radius is about 1.3 times the pitch.

**Rows, and joining them.** Links past `row_length` (200mm by default, so it fits most beds) start a new row beside the last, and the fixed end, the links and the moving end stay one print. Tell the person each row's last link snaps onto the next row's first: push the narrow front into the wide back until both pins click. The same joint comes apart again, so a chain can be lengthened with another print.

**The ends mount.** Each end carries a flat tab on the bed. `mount="screws"` puts two countersunk `screw` holes in it (M3 by default, M4 offered). `mount="multiconnect"` thickens the tab to 6.5mm and cuts Multiconnect slots in its underside, so the end hangs on an openGrid wall like anything from `read_guide(topic="pegboards")`. Offer both as a `Literal` parameter.

**Show it running with `bend_chain`.** A drag chain's whole point is the U-turn that rolls as the moving end travels, and a straight chain on the bed shows none of that. Make a second part, an assembly, that places the chain running and drives it:

```python
@assembly
def cable_chain_running(travel=0.0):
    return bend_chain(use("cable_chain"), travel)
```

Name the parameter `travel`: `bend_chain` declares it as the drive, so the slider spans the whole travel the chain reaches and rolls the turn along it, and the sweep checks every pair of links at every step, naming the links and the travel of any jam. The travel is about twice the chain's length less the turn, so size `links` from the axis the chain follows: an axis of 220mm wants a chain a little over 110mm plus half a circle at the bend radius.

**The gap is a fit to test, not a guess.** Read it with `gap=measured("chain_gap")`, written provisional at 0.3 (the fits table's moving pair). When the person asks for a fit test, `examples/chains` has one: two links at each of `fit_steps("chain_gap", floor=0.3)`, each labelled, so the one that turns freely names the gap. A chain whose links fuse only at the bed is elephant's foot, the slicer's compensation setting, not a wider gap.
