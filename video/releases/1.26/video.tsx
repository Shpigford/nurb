import React from "react";
import { C } from "../../src/theme";
import { End, Hook, More, Turntable } from "../../src/scenes";
import type { Scene } from "../../src/Video";

export const scenes: Scene[] = [
  { bars: 1, el: <Hook lines={["Hello,", "Windows."]} versions={["1.26"]} /> },
  {
    bars: 2,
    el: (
      <Turntable bg="stage" tag="New · Windows" lines={["Now on", "your PC."]} sub="The whole app runs on Windows 10 and 11, and updates itself." zoom={6.8} yaw={[Math.PI + 0.75, Math.PI + 0.4]} floor={-23} lift={14}
        models={[{ file: "shelf-3", position: [53, -38, 22] }]} />
    ),
  },
  {
    bars: 2,
    wipe: C.white,
    el: (
      <Turntable bg="white" tag="Windows · Shared parts" lines={["Shared parts", "ask first."]} sub="A part someone sent you waits for your yes before it builds." zoom={11.5} yaw={[0.75, 0.35]} cam={[60, 95, 60]} left={780} lift={16}
        models={[{ file: "tag", textColor: C.white }]} />
    ),
  },
  { bars: 1, wipe: C.ink, el: <More items={["Windows title bar", "Signed installer", "Plainer setup", "Clearer start errors"]} /> },
  { bars: 2.5, el: <End line="1.26 is out now." small="nurb.app · free for Mac and Windows" /> },
];
