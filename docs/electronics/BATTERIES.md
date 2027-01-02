# Batteries: what nurb knows, and who says so

Read on January 2, 2027. `engine/src/nurb/battery_kinds.py` has the numbers of each kind, `board_data/battery_pins.json` what USB does on a battery pin of a board, and `battery_room.py` the place in a case. Nobody measured a board: what stands there is from the makers' drawings.

## The volts of one cell

| Kind | Full | In the middle | Empty | From |
|---|---|---|---|---|
| Lithium | 4.2 | 3.7 | 3.0 | The sheet of Adafruit's 1578, https://cdn-shop.adafruit.com/product-files/1578/Datasheet.pdf: "Charging voltage 4.2V", "Nominal voltage 3.7V", "Voltage at end of discharge 3.0V" |
| Ordinary AA and AAA | 1.6 | 1.25 | 0.8 | Energizer, https://data.energizer.com/pdfs/alkaline_appman.pdf: "Open circuit voltage = 1.6 Volts". Its sheet of the E91 empties it to 0.8 volts |
| NiMH AA and AAA | 1.4 | 1.2 | 1.0 | Energizer's handbook for them: "an open-circuit voltage of approximately 1.4 volts to the 1.2 volt plateau". Panasonic's sheet of the BK-3MCC, https://farnell.com/datasheets/3684493.pdf, ends at 1.0 V |
| Coin cell | 3.3 | 2.9 | 2.0 | Duracell says 3.0 V for a new CR2032 and Energizer empties it to 2.0 volts. 3.3 is nurb's own margin, and no maker's number |

The middle of an ordinary AA and of a coin cell is read off the makers' curves. It only decides when nurb says that something stops with half of the battery still in it.

## What may never be charged

- Ordinary AA and AAA: "Charging of primary batteries may cause explosion or leakage which may result in bodily injury", Energizer, https://data.energizer.com/pdfs/alkaline_appman.pdf.
- Coin cells: Maxell, https://maxell.com.tw/assets/download/Coin-Type%20Lithium%20Manganese%20Dioxide%20Battery/CR_Warnings_12e.pdf, lists leakage, overheating, explosion and fire.
- NiMH cells are charged in a charger from the shop, outside of the gadget. nurb found no simple board for it from a maker.

## A lithium battery in a case

- It is charged with no more than its own sheet allows, and from 0 to 45 °C. The boards in `battery_pins.json` don't measure its temperature, so they charge indoors.
- It takes up to 15 % more room as it is charged and gets older: "During charging, the electrodes become thicker, so the cell takes up to 15% more space overall", Jauch, https://www.jauch.com/blog/en/what-special-features-are-there-to-consider-when-designing-in-a-lithium-polymer-cell/. nurb adds that to the thickest its sheet allows.
- Its plug is wired the other way round by some: "other brands may have reverse polarity and can destroy your battery", Adafruit, https://www.adafruit.com/product/1578. So a battery and a board have to be of the same maker, or nurb says no.

## A board's battery pin

Each pin in `battery_pins.json` was read in its maker's own circuit file. `charges` is the most mA that the charger there gives, its tolerance counted in, or 0 where its maker says or draws that USB pushes nothing into the battery. A pin that isn't there, or that has no such number, is one nobody knows, and no battery goes on it.
