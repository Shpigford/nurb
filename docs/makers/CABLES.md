# Plugs and cables, and where their sizes are from

`engine/src/nurb/cords.py` draws the cable that feeds a gadget. What stands there was read on December 29, 2026.

| What | nurb uses | Source |
| --- | --- | --- |
| USB-C, the handle | 12.35 x 6.5 mm | The largest the USB-IF allows, dimensions 1 and 12 of table B-2 in its [Type-C compliance document, revision 2.0](https://www.usb.org/sites/default/files/USB%20Type-C_Compliance%20Document_rev_2_0_April_29_2020.pdf). The metal is 8.25 x 2.4 x 6.65 mm there, dimensions 5, 14 and 13. |
| USB-C, how long the handle is | 35 mm with its soft end | The USB-IF sets no limit. 35 mm is the one in the heat study of its [Type-C specification, release 2.0](https://www.usb.org/sites/default/files/USB%20Type-C%20Spec%20R2.0%20-%20August%202019.pdf), appendix D. Many are shorter. |
| Micro-USB, the handle | 10.8 x 6.4 x 25.6 mm | Molex names these for its own at [Mouser](https://www.mouser.in/molexmicrousb). Seen in a search result only: the page didn't open. |
| Barrel plug, 5.5 x 2.1 mm | 12 mm of metal, a handle of 9.1 x 16 mm and 10 mm of soft end | [Tensility CA-2185](http://www.northstardatasheet.com/datasheet/CA-2185.pdf). The metal and the cable, 3.6 mm, are numbers on its drawing. The handle has none there and was measured on the drawing, so take it as about that. |
| USB-B, like on an Uno | 12 x 11 x 36 mm | No source yet. nurb plans with it. |
| Weight | 30 to 37 g a meter | Amphenol weighs a USB 2.0 cable of 3.38 mm at 28.3 g a meter and one of 5.1 mm at 43.2, in its [table](https://www.amphenol-cit.com/prod-info/usb-cable-offerings/). nurb's are 3.6 to 4.4 mm thick and lie between the two. A cable with a braid can weigh more. |
| Smallest bend | 22 mm, and 36 mm where there is room | Cicoil allows [6 times the thickness](https://media.digikey.com/pdf/Data%20Sheets/CICOIL%20PDFs/USB_Cable.pdf) for a cable that is bent now and then, and Amphenol 10 times, 33 mm for its 3.38 mm. Of a cable of 3.6 mm that is 22 and 36. |

The battery holders are described in `known_parts.py`. Where their switches, lids and wires are was read off the photos of their makers: [Adafruit 4779](https://www.adafruit.com/product/4779), [Adafruit 771](https://www.adafruit.com/product/771), [Pololu 1159](https://www.pololu.com/product/1159).
