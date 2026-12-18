functions: add_qr
covers: QR codes a phone can scan: Wi-Fi logins, web links, menus and contact cards printed on a plate, sign or tag

## QR codes

**A QR code goes on with `add_qr(body, text)`, never as boxes you lay out yourself.** It encodes the text in the package, puts the dark squares on a flat face the way `add_text` puts letters, and keeps them as their own body, so the viewer shows them in their color and the 3MF hands them to a second filament. Take what it says as a parameter, `text="https://nurb.app"`, so the person types a new address in the panel and the code rebuilds. Call it last, after the polish pass, like `add_text`.

```python
@part
def qr_sign(
    text="https://nurb.app",
    style: Literal["raised", "engraved", "flush"] = "raised",
    error_correction: Literal["L", "M", "Q", "H"] = "M",
    square_color: FilamentColor = "#000000",
    plate_color: FilamentColor = "#f4f4f2",
    width=60.0,
    thickness=3.0,
):
    plate = add_color(extrude(RectangleRounded(width, width, 4), thickness), plate_color)
    return add_qr(plate, text, style=style, error_correction=error_correction, color=square_color)
```

**What scans.** A phone reads dark squares on a light ground, so print the part in a light filament and the squares in a dark one: `color` is black by default, and `add_color` on the plate shows the light filament in the viewer instead of nurb's orange. A light square color on a dark part reads on some phones and not others. Raised squares 0.6mm proud are three 0.2mm layers, where a one-filament printer pauses for the swap. Flush squares are cut in and filled level, for a face that must stay flat. Engraved squares are cut in with a floor in `color`, so they scan too. With `color=None` they are the part's own color and read only when light rakes across them, so do that only for a person who asks for one filament. The code needs a clear border four squares wide, and `add_qr` keeps it: left without `size`, the code fills the face inside that border; a `size` too big for the face is refused with the largest that fits.

**Square size is the printability answer.** Every character makes the code denser, and a denser code on the same face has smaller squares. `add_qr` refuses a code whose squares are thinner than this printer's `min_wall` (1.0mm on a 0.4 nozzle) and says the three ways out: a bigger code, shorter text, or a lower `error_correction`. A short link scans from a 30mm tag; a long one with tracking parameters needs 50mm or more, so say so when the person pastes one. `error_correction` is how much of the code can be scuffed or covered and still scan: "L" 7%, "M" 15% (default), "Q" 25%, "H" 30%. Raise it only for a code that will be scratched or that gets a small logo over its middle; each step adds squares.

**What to encode.** A web address scans as a link. A Wi-Fi login is `WIFI:T:WPA;S:<network>;P:<password>;;`, with `\`, `;`, `,`, `:` and `"` in the name or password escaped with a backslash; build it from `network` and `password` parameters so neither is typed twice. A phone number is `tel:+15551234567`, an email `mailto:name@example.com`. A contact card is a vCard, `BEGIN:VCARD\nVERSION:3.0\nFN:<name>\nTEL:<number>\nEND:VCARD`, which grows the code quickly, so keep it to the fields the person asked for. Any text works and is read as UTF-8.

**Placement.** `face` works as in `add_text`: the highest upward face by default, or any flat face, or a `Rectangle` placed on one to keep the code to part of it, beside a label or away from a hanging hole. On a round face pass a square region inside the circle, because the code fits the face's bounding box. A label under the code is `add_text` on its own region with the same `color`, since all the text and codes on a part print in one second color.
