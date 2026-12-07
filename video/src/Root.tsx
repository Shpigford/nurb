import React from "react";
import { Composition } from "remotion";
import { FPS, Music, Scene, Video, frames } from "./Video";
import * as r125 from "../releases/1.25/video";
import m125 from "../releases/1.25/music.json";
import * as r126 from "../releases/1.26/video";
import m126 from "../releases/1.26/music.json";

// One entry per announced release: its scenes, and the music measured for it.
const RELEASES: Record<string, { scenes: Scene[]; music: Music }> = {
  "1-25": { scenes: r125.scenes, music: m125 },
  "1-26": { scenes: r126.scenes, music: m126 },
};

export const Root = () => (
  <>
    {Object.entries(RELEASES).map(([id, { scenes, music }]) => (
      <Composition key={id} id={`nurb-${id}`} component={() => <Video scenes={scenes} music={music} />} fps={FPS} width={1920} height={1080} durationInFrames={frames(scenes, music.bpm)} />
    ))}
  </>
);
