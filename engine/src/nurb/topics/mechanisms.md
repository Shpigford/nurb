functions: gear, ring_gear, rack, planetary, center_distance, mesh_angle, pitch_radius, drive, print_in_place
covers: gears, racks, planetary sets and print-in-place mechanisms

## Mechanisms

Gears, racks and print-in-place sets are where a part stops being a shape and starts being a machine, and a machine fails in ways a picture cannot show: teeth that look right and grind, a pin that snaps on the first pull, two bodies that print fused. Each of those has a tool here, so use the tool and never draw the geometry by hand.

**Teeth come from `gear`, `ring_gear` and `rack`, never from a sketch.** Only an involute flank keeps the contact rolling at one ratio, and a trapezoid tooth renders exactly like one. Every gear sits on the bed with its axis on Z and tooth 0 along +X; a ring has a tooth space on +X; a rack runs along +X with its pitch line on Y=0 and its teeth up +Y. Two gears mesh at `center_distance(a, b, module)` apart, and `mesh_angle(driver, driven, turn, toward)` is how far to turn the driven gear so its teeth fall between the driver's at any `turn`. A pinion at the origin turned to `270 - 180 / teeth + turn` meshes a rack placed at `Pos(math.radians(turn) * pitch_radius(teeth, module), -pitch_radius(teeth, module), 0)`.

**Size teeth for a nozzle, not for a textbook.** Module 1.5 is the default, 1.25 the least for anything that carries load, and 0.8 the floor a 0.4mm nozzle can draw at all. A pinion under 12 teeth undercuts and points its tips; go up a tooth before going down a module. `backlash` is the total play between two gears along the pitch circle, 0.2 by default, and both gears of a pair take the same value. Less binds on a printer that lays a flank a tenth fat.

**Herringbone is the default for anything that carries load or prints in place.** A spur gear is loudest and weakest; a helical gear is quieter and stronger but pushes itself along its shaft; a herringbone cancels that thrust, centres itself, and keeps a print-in-place planet from walking out of its ring. Two gears meshing outside each other take opposite `helix` signs, and a gear inside a ring takes the ring's sign. 20 to 30 degrees is the range.

**A planetary set is `planetary(sun, planet, count, module)`, and it refuses what cannot assemble.** The ring has to be sun plus twice the planet, the sun plus the ring has to divide by the planet count, and the planets need room between their tips. When it refuses, it says which counts would work. With the ring held, `ratio` is sun turns per carrier turn and `poses(turn)` gives the placements of the sun, each planet, the carrier and the ring with the sun turned `turn` degrees, already in mesh.

**A gear train is the exception to extraction.** Gears that mesh share a module, and their tooth counts set where every shaft goes, so those numbers are chosen before the first gear exists, the way a published standard is. Put the module, the tooth counts and the shaft spacing in `system.py` from the start, and let every gear part and the housing read them.

**Key a gear that carries torque.** A round bore slips on a round shaft under load. Give the shaft a D-flat or a hex and cut the same shape, plus the snug fit, into the gear. A round bore is for an idler spinning free on its pin, at the moving fit.

**A printed pin is a weld waiting to break.** A pin standing upright is a stack of layer welds, and a pin that takes a shock across its axis snaps at the weld nearest its root on the first hard pull. Make a loaded pin 5mm or more across, print it lying down so the load runs along its strands, or replace it with a length of filament or a steel pin. A coupling that carries a sudden load wants a broad shape, lobes or a hex that seats by gravity, never a thin drive dog.

**`drive(param, through, step)` makes one slider move the whole mechanism.** A hinge moves one solid about one axis; a gear train moves every gear at once, each by its own rule, and the assembly already writes those rules when it poses each gear from the parameter. So the parameter is the joint:

```python
@assembly
def gearbox(turn=0.0):
    drive("turn", through=(0, 120), step=2)
    sun, planets, carrier, ring = planetary(12, 15, count=3).poses(turn)
    return [sun * use("sun"), ring * use("ring"), *[p * use("planet") for p in planets]]
```

The sweep calls the assembly again at every step of `through` and checks every pair whose placement relative to each other changed, so it finds the angle where two teeth clash and names the pair. The slider spans exactly `through`. Return the same solids in the same order at every value. A step bigger than a tooth can jump a clash, so keep it under a third of a tooth on the fastest gear: `360 / teeth / 3` degrees.

**`print_in_place(*bodies, gap=0.3)` is several bodies on purpose.** A gear cartridge, a captive hinge or a chain prints already assembled, and that is a set of bodies the one-piece rule would otherwise refuse. The declaration names the gap, and the check holds every pair to it and puts every body on the bed. The gap is measured square to the surfaces, and a helical flank leans away from the pitch circle, so meshing teeth need three times the gap as `backlash`: 0.9 for the 0.3 default. If a pair still comes up short, the check names it and the distance. Herringbone teeth are what hold a planet captive in its ring, top and bottom, with nothing else. To show the set turning, or to print it in several colors, place each gear as its own part in an assembly and return them through the same call: see `read_guide(topic="assemblies")`.
