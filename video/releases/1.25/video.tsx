import React from "react";
import { C } from "../../src/theme";
import { Assembly, End, Gears, Hook, More, Phone, Turntable } from "../../src/scenes";
import type { Scene } from "../../src/Video";

// The shelf's corner is at the origin, so move its middle there.
const shelf = (file: string, label: string) => ({ file, label, position: [53, -38, 22] as [number, number, number] });

export const scenes: Scene[] = [
  { bars: 1, el: <Hook lines={["11 releases.", "5 days."]} versions={["1.17", "1.18", "1.18.1", "1.19", "1.20", "1.21", "1.22", "1.23", "1.24", "1.24.1", "1.25"]} /> },
  { bars: 2, el: <Gears /> },
  { bars: 2, wipe: C.ink, el: <Assembly pages={["pdf-3", "pdf-4", "pdf-5"]} /> },
  {
    bars: 3,
    wipe: C.white,
    el: (
      <Phone
        steps={[
          { screen: "phone-ready", tag: "New · iPhone and iPad", lines: ["Now in", "your pocket."], sub: "Describe a part from the couch. Your Mac builds it and hands it to the printer." },
          { screen: "phone-spot", tag: "On the phone", lines: ["Point at what", "to change."], sub: "Touch a spot on the part and say what should be different there." },
          { screen: "phone-tap", tag: "On the phone", lines: ["Measure with", "the camera."], sub: "No calipers nearby? Tap both ends and nurb reads the size." },
        ]}
      />
    ),
  },
  {
    bars: 2,
    el: (
      <Turntable bg="stage" tag="New · Vents" lines={["Vents that", "print clean."]} sub="Fill any area with whole cells. No slivers at the edges." zoom={8.6} yaw={[-0.9, -0.3]} lift={26}
        models={["Hex", "Round", "Slot"].map((label) => ({ file: `lid-${label.toLowerCase()}`, label, rotation: [Math.PI, 0, 0], position: [0, 0, 7.5] }))} />
    ),
  },
  {
    bars: 2,
    wipe: C.ink,
    el: (
      <Turntable bg="white" tag="New · Text and logos" lines={["Put your", "name on it."]} sub="Lettering or your own logo, on any flat face." zoom={11.5} yaw={[0.75, 0.35]} cam={[60, 95, 60]} left={620} at={[0, 4]} lift={16}
        models={[{ file: "tag-raised", label: "Raised", textColor: C.side }, { file: "tag", label: "Second color", textColor: C.white }]} />
    ),
  },
  {
    bars: 2,
    el: (
      <Turntable bg="ink" tag="New · Screw holes" lines={["Screw holes", "that fit."]} sub="Sized from the ISO tables, with pockets for heads, nuts and inserts." zoom={9.6} yaw={[-0.3, 0]} cam={[18, 22, 90]} ambient={0.35} left={760} top={30} lift={60}
        models={[{ file: "holes" }]} chips={["M3 clearance", "M4 countersink", "M5 counterbore", "M5 nut pocket"]} />
    ),
  },
  {
    bars: 2,
    wipe: C.ink,
    el: (
      <Turntable bg="stage" tag="New · Variants" lines={["Save your", "sizes."]} sub="Name a set of slider values, then print whichever one you need." zoom={6.8} yaw={[Math.PI + 0.75, Math.PI + 0.4]} floor={-23} lift={14}
        models={[shelf("shelf-2", "Small"), shelf("shelf-3", "Medium"), shelf("shelf-4", "Wide")]} />
    ),
  },
  {
    bars: 2,
    wipe: C.white,
    el: <More items={["3D scans", "Edits to downloaded models", "Photo to part", "Fit tests", "Measure tool", "Section cuts", "Turntable GIFs", "STEP models", "Per-part materials", "Your slicer presets", "Ready alerts", "Moving-part checks", "Sharp-edge warnings", "Antigravity", "Print plates", "iPad app"]} />,
  },
  { bars: 2.5, el: <End line="1.25 is out now." /> },
];
