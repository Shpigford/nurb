# The pictures of bought things

Where the sizes of nurb's own drawings are from. The code is `part_pictures.py` (the drawings, and how big each is on the page) and `thing_names.py` (which one a name gets). Read on January 2, 2027. All sizes are in mm.

## In short

- **A picture is there so that somebody knows the thing in a drawer or a shop, and tells it from the one beside it.** A box with its name on it does neither, and a wrong picture is worse than none. So a thing nobody has a picture of stands there with its name alone.
- **The name decides, and only the end of its first phrase.** An LED holder is a holder.
- **What is longer is never drawn smaller.** Ten times as long is 1.6 times as big, so a nut can be seen beside a soldering iron.
- **What sets a thing apart is drawn from its name:** the stripes of a resistor, the color of an LED or a wire, how many cells, the number on a transistor, the plugs of a USB cable.
- **The recipes in `known_parts.py` stay what wires are drawn on.** Where one is only a body and a word, like a motor, the list takes a drawing from here (`KNOWN`).

## Sizes

"One common product" is a thing that many shops sell under the same name and that no standard describes.

| Part | Size | From |
|---|---|---|
| Resistor 1/4 W axial | body length 6.0 ± 0.3, body diameter 2.3 ± 0.3, lead 0.55 | [data sheet](https://www.seielect.com/catalog/sei-cf_cfm.pdf) |
| Electrolytic capacitor 470 uF 16 V radial | can 8 diameter x 11.5 high, lead spacing 3.5, lead 0.6 | [data sheet](https://www.nichicon.co.jp/english/series_items/catalog_pdf/e-uvr.pdf) |
| Ceramic disc capacitor 100 nF | disc diameter 9 max (no typical value given), lead spacing 5 ± 1, thickness 3 max | one common product |
| Diode 1N4001 DO-41 | body length 4.1 to 5.2, diameter 2.0 to 2.7 | [data sheet](https://www.vishay.com/docs/88503/1n4001.pdf) |
| TO-92 | width 4.45 to 5.20, height 4.32 to 5.33, depth 3.18 to 4.19, straight-lead pitch 1.15 to 1.39 (1.27 middle) | [data sheet](https://www.onsemi.com/pdf/datasheet/2n3903-d.pdf) |
| TO-220 | width 10.16, tab 6.10-6.60 plus body 8.38-8.89 (14.5 to 15.5 together), pitch 2.29-2.79, hole 3.78-3.89 | [data sheet](https://www.ti.com/lit/ds/symlink/lm340.pdf) |
| LED 5 mm | dome 5, flange 5.9, body 8.6 high, lead spacing 2.54, flange 1 thick | [data sheet](https://www.kingbrightusa.com/images/catalog/SPEC/WP7113ID.pdf) |
| Photoresistor GL55xx | 5.1 ± 0.2 across, 4.3 ± 0.2 across the flats, thickness 2.4 max, leads 3.4 apart | one common product |
| Potentiometer 16 mm single gang | body 16.5 diameter (17 over the face), lugs 5 apart, shaft 6.0, bushing M7 x 0.75 | one common product |
| Tactile switch 12 x 12 mm | body 12 x 12, 4.3 high with a flat 7.1 round plunger, 7.3 high with a projected plunger that takes a cap, pins 5 x 12.5 | [data sheet](https://omronfs.omron.com/en_US/ecb/products/pdf/en-b3f.pdf) |
| Panel push button, 16 mm hole | 18.06 x 18 across, 29.4 long in all, button 5 high | one common product |
| Slide switch SPDT, 11.6 x 4 mm breadboard type | body 11.6 ± 0.2 wide x 4.1 ± 0.2 deep x 6.0 high, pin pitch 2.5 | one common product |
| Mini toggle switch MTS-102 | body 13.2 wide x 7.9 deep x 9.5 high, bushing M6 x 0.75, 9 long, lug pitch 4.7, lever 3 thick | one common product |
| Rocker switch KCD1 | face 21 x 15 (KCD1-101). KCD11 is the smaller one: 15 x 10.5, 17.2 high | one common product |
| Buzzer 12 mm, body | 12 diameter, 9.5 high | one common product |
| Buzzer 12 mm, pin spacing | drawn as 7.6 (or 6.5) apart | not confirmed at a source |
| Speaker 40 mm round | 40.0 ± 0.2 diameter, 21 high | one common product |
| CR2032 cell | 20 diameter x 3.2 high | one common product |
| CR2032 holder | 28.6 long body (31.6 over the solder tabs) x 16.0 wide, pocket 22.4 round, 5.2 high | [data sheet](https://memoryprotectiondevices.com/datasheets/BU2032SM-G/BU2032SM-G-datasheet.pdf) |
| AA battery | diameter 13.5 to 14.5, length 49.5 to 50.5 | one common product |
| AAA battery | 10.5 diameter x 44.5 long | one common product |
| Lithium battery with a plug | 30.1 x 36 x 5.1 at most, drawn for the one of 500 mAh | [data sheet](https://cdn-shop.adafruit.com/product-files/1578/Datasheet.pdf) |
| 9 V block battery | width 24.5 to 26.5, height 46.5 to 48.5 with terminals (case 46.4 max), depth 15.5 to 17.5, terminals 12.45 to 12.95 apart | [data sheet](https://data.energizer.com/pdfs/522.pdf) |
| Holder for 2 AA | 57.81 long x 31.50 wide x 16.00 high, open type | [data sheet](https://memoryprotectiondevices.com/datasheets/BH2AAW/BH2AAW-datasheet.pdf) |
| Holder for 2 AAA | 51.21 long x 25.02 wide x 12.45 high, open type | [data sheet](https://memoryprotectiondevices.com/datasheets/BH2AAAW/BH2AAAW-datasheet.pdf) |
| 9 V battery clip | 29.0 ± 1 long x 13.5 ± 1 wide x 4.5 thick, snaps 12.9 apart | [data sheet](https://www.memoryprotectiondevices.com/datasheets/BS6I/BS6I-datasheet.pdf) |
| Barrel jack, 5.5/2.1 | 14.4 long x 9.0 wide x 11.0 high, opening 6.4, pin 2.0 | [data sheet](https://www.sameskydevices.com/product/resource/pj-102a.pdf) |
| Screw terminal, 2-way | 10.0 wide x 10.0 high x 7.6 deep at pitch 5.0 | [data sheet](https://www.sameskydevices.com/product/resource/tb002-500.pdf) |
| JST PH 2-pin plug housing and header | plug PHR-2: 5.8 wide, 6.85 long, 4.5 thick, pitch 2.0. Header B2B-PH-K-S: 5.9 wide, 6 high, 4.5 deep | [data sheet](https://www.jst-mfg.com/product/pdf/eng/ePH.pdf) |
| Pin header 2.54 | pin 6 above + plastic 2.5 + 3 below = 11.5, pin 0.65 square, pitch 2.54 | one common product |
| Female header 2.54 | plastic 8.50 high x 2.54 deep, pins 3.00 below | one common product |
| Dupont housing | 14.2 long (drawn on a servo plug), 2.54 wide for each way | one common product |
| STEMMA QT / Qwiic plug (JST SH 4-pin) | housing SHR-04V-S: 5.0 wide, SHR-04V-S-B with side lugs: 7.0 wide; 5 long, 2.8 thick, pitch 1.0 | [data sheet](https://www.jst-mfg.com/product/pdf/eng/eSH.pdf) |
| Perfboard 50 x 70 | 50 x 70 x 1.6, pitch 2.54 | one common product |
| Solder spool 100 g | 63 x 65 for a 100 g spool | one common product |
| Solder wick spool | drawn 34 across | not confirmed at a source |
| Hook-up wire spool, 25 ft | drawn 38 x 52 | not confirmed at a source |
| Flux pen | 132 long x 16 thick | one common product |
| Foam tape roll | drawn 48 across | not confirmed at a source |
| Zip tie 100 x 2.5 mm | drawn as 100 x 2.5 | not confirmed at a source |
| M2.5 pan head screw ISO 7045 | head diameter 5.0 max, head height 2.10 max | [standard](https://cdn.standards.iteh.ai/samples/57372/fafe91d8504049fc8953281401736c79/ISO-7045-2011.pdf) |
| M3 heat-set insert | head 4.6 across, lower end 3.9, length 5.7, hole 4.0 | one common product |
| M3 nut ISO 4032 | 5.5 across flats, 2.40 max high (2.15 min), 6.01 min across corners | ISO 4032 |
| M2.5 or M3 brass standoff | drawn as 5 to 5.5 flats | not confirmed at a source |
| SG90 servo | case 22.8 x 12.4, ears 32.0, 26.7 high as drawn without the horn | one common product |
| 28BYJ-48 stepper | 28 across, 19 deep, holes 35 apart, ear ends R3.5 (so 42 overall), shaft 5, offset 8, wire box 14.5 wide reaching 17.5 from the middle | one common product |
| 130-size DC motor | 20.1 wide, 15.1 over the flats, can 25.0 long, 38.0 over the shaft, shaft 2.0 | one common product |
| 30 mm fan, frame | 30 x 30 x 8 | one common product |
| 30 mm fan, hole spacing | drawn as 24 apart | not confirmed at a source |
| Magnetic door switch, one half | 34 x 14, as in `known_parts.py`. Another common one is 27 x 13.5 | one common product |
| 1-channel relay module | drawn as 50 x 26 | not confirmed at a source |
| Relay cube | 19.1 max x 15.5 max, 15.3 max high | one common product |
| Soldering iron | 217 long with the tip, without the cord | [data sheet](https://www.hakko.com/english/products/hakko_fx888d_spec.html) |
| Multimeter | 152 x 80 x 45 | one common product |
| Wire stripper | drawn 181 long | not confirmed at a source |
| Side cutter | about 138 long, head 13.5 wide | one common product |
| USB phone charger, US 20 W cube | 29.5 x 29.5 x 30 | one common product |
| Power bank 10000 mAh | about 149 x 68 x 14 | one common product |
| USB-A plug metal shell | 12 wide x 4.5 high, about 12.5 of its length seen | one common product |
| USB-C plug | 8.25 wide x 2.4 high x 6.51 long | one common product |
| Micro-B plug | 6.85 wide x 1.8 high x 5.4 long | one common product |
