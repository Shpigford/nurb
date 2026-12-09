functions: oring_groove
covers: sealing a container or lid watertight with an O-ring in a groove: face, piston and bore seals, ring sizes, print orientation

## Seals

**Seal a container or a lid with an O-ring in a groove, never with a printed lip.** Two printed faces pressed together leak along every layer line they cross; a rubber ring squeezed between them fills those lines. `body - oring_groove(at, diameter, seal)` cuts the groove from the published static gland tables and records the ring the way `fasten` records a screw, so the hardware list names the one to buy and the viewer draws it. Write `diameter` as the number the part already has, and the ring is picked to fit it:

- `seal="face"`, the default: a ring groove in a flat face, squeezed against the face that closes on it. `at` is the groove's centre on the face, going in, like `fasten`; `diameter` is the groove's inside wall, which the ring is stretched onto. For a cap screwed down, a flange, a lid's rim.
- `seal="piston"`: a groove around a plug, squeezed against the bore the plug goes into. `at` is on the plug's axis at the groove's middle; `diameter` is the bore. For a push-in lid or stopper. Make the plug 0.4mm under the bore: the ring seals, the plug only centres.
- `seal="bore"`: a groove inside a bore, squeezed against the plug that goes in. `diameter` is the plug, and the bore is cut 0.4mm over it.

Prefer a piston seal to a bore seal: the groove is on the outside where it prints cleanly and the ring goes on by hand. A radial groove gets a 45 degree roof on its upper wall so it prints without support, with the ring's full width at the floor.

**Sizes come from AS568, the inch standard every O-ring kit is sold by, or from a metric ring as sold.** With no `size`, a ring saved in Settings that fits is used first, then the AS568 ring that fits best: stretched 0 to 5% onto the floor it sits on, 2% aimed for, or squeezed 0 to 3% into a bore groove, 1% aimed for. When none fits, the error names the nearest diameters that take one, and moving the diameter there is nearly always free on a printed part. `size="AS568-030"` or `size="20x2"` (20mm inside, 2mm cord) asks for one ring, and is refused with one that fits when it would be stretched out of range. Ask in one line whether the person has an O-ring kit before designing around one, and save what they tell you with `save_hardware`.

| Cord | Face groove depth | Face groove width | Squeeze | Radial gland depth | Radial groove width | Squeeze |
| --- | --- | --- | --- | --- | --- | --- |
| 1.78 | 1.32 | 2.64 | 26% | 1.30 | 2.43 | 27% |
| 2.62 | 1.96 | 3.53 | 25% | 2.08 | 3.62 | 21% |
| 3.53 | 2.64 | 4.62 | 25% | 2.84 | 4.81 | 20% |
| 5.33 | 3.99 | 7.11 | 25% | 4.36 | 7.20 | 18% |
| 6.99 | 5.23 | 8.94 | 25% | 5.78 | 9.59 | 17% |

Parker O-Ring Handbook (ORD 5700) Design Charts 4-3 (face, holding liquid) and 4-2 (static radial), the middle of each range, in mm. A radial gland depth is measured from the surface the ring seals against, so it includes the gap. A metric cord between two rows takes its neighbours' proportions. `oring_groove` reads this same table; read it here for the wall a groove needs, which is at least 1.2mm past its width on every side.

**Use a 2.62mm cord or thicker in a printed groove.** A printed dimension is good to about 0.15mm. The face table lets a 2.62 cord's squeeze, 0.66mm, vary by 0.15mm either way and a 1.78's, 0.46mm, by only 0.13mm, so a printer's error alone can take the thin cord from sealing to weeping. The pick uses 2.62 under 60mm and 3.53 above, and `oring` warns on anything under 2.5mm.

**Print a groove with its axis vertical.** Layer lines are the leak path, so they must run around the seal, parallel to the ring, never across it. A face groove then lies in a horizontal face, and a radial groove's walls are stacked circles. A groove whose axis lies sideways has every layer line crossing the sealing surface, and the `oring` rule warns.

**Print a face groove facing up.** Its floor is then a top surface, solid and smooth, the best surface the printer makes; facing down it is a bridge, sagging and rough exactly where the ring bears, and `oring` warns. The face the ring presses against does best printed on the bed or as a top surface too, never as a wall or a sloped face. Turn on ironing for a top surface that seals, and ask for at least 3 perimeters so the wall behind the seal does not weep on its own.

**The seam is the one leak left on a radial seal.** Every layer starts and ends somewhere on a round wall, and that bump crosses the ring. The squeeze above covers it on a 2.62mm cord and up, which is another reason not to go thinner; tell the person to set the slicer's seam to aligned, not random.

**Say what the ring is made of.** Nitrile (NBR), the common black kit ring, for water and oil; silicone for food and anything warm; neither for solvents. A smear of silicone grease seats the ring and stops it rolling as the lid goes on. PETG and ASA seal better than PLA, which creeps under a squeezed ring over months.
