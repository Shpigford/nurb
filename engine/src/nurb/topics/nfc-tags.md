functions: nfc_tag
covers: NFC tags closed into a print so a phone can tap the part: tag sizes, where the print pauses, and keeping metal away

## NFC tags

**Close an NFC tag into a part with `nfc_tag`.** `body - nfc_tag(at, "25x1")` cuts a closed cavity 1.0mm under the face a phone taps and records the tag in the part's hardware list, with `at` placed like a magnet's: `Pos(x, y, top) * Rot(180, 0, 0)` for a top face, a bare point for the bottom. A size is written as sold: `"25x1"` is the common round coin tag, 25mm across and about 1mm thick, and `"85x54x0.8"` a card. Ask which tags the person has when they have not said, and design for 25x1 until they do. The pocket has to face straight up or down: the 3MF pauses the print at the layer that closes it, and the hardware list says the height, so the person drops the tag in and resumes. A sticker tag works too; give its thickness, and it can be stuck to the cavity floor so the nozzle cannot drag it.

A phone reads a tag through a few mm of plastic, so `cover=1.0` is the default; raise it toward 2mm for a stronger bridge over a big card, never lower it below three layers. Metal detunes a tag's antenna, and a phone stops reading it, so keep magnets, screws, nuts, inserts and weights at least 10mm from its edge; the `nfc_metal` check warns when they are closer. When the person will not know where to tap, mark the spot over the tag with a small raised or sunken icon, using `add_artwork`.
