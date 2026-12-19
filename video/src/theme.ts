import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const C = {
  white: "#FFFFFF", ink: "#121821", inkSoft: "#38424F", muted: "#64707F", line: "#DCE3ED",
  page: "#E5EEF7", // the app's own background, so a take runs into the words above it
  stage: "#E5F0FB", stageLine: "#C9DCEE", accent: "#FF5230", accentInk: "#D6380E", wash: "#FFEDE8",
  top: "#FF7050", front: "#F0421F", side: "#C42D12", cut: "#FF8A6B", pass: "#00A45A",
};
export const DISPLAY = "Satoshi";
export const SANS = "Instrument Sans";
export const MONO = "JetBrains Mono";

loadFont({ family: DISPLAY, url: staticFile("fonts/Satoshi-Variable.ttf"), weight: "300 900" });
loadFont({ family: SANS, url: staticFile("fonts/InstrumentSans-Variable.ttf"), weight: "400 700" });
loadFont({ family: MONO, url: staticFile("fonts/JetBrainsMono-Variable.ttf"), weight: "100 800" });
