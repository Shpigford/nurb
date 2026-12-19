import React from "react";
import { Composition, staticFile } from "remotion";
import { CLIP, Clip, clipFrames, type Feature, type Take } from "./Clip";
import { FPS, Music, Scene, Video, frames } from "./Video";
import * as r125 from "../releases/1.25/video";
import m125 from "../releases/1.25/music.json";
import * as fillThePlate from "../clips/fill-the-plate/clip";
import mFillThePlate from "../clips/fill-the-plate/music.json";

// One entry per announced release: its scenes, and the music measured for it.
const RELEASES: Record<string, { scenes: Scene[]; music: Music }> = {
  "1-25": { scenes: r125.scenes, music: m125 },
};

// One entry per feature clip. Its cuts follow the take that was recorded last, and its music.
const CLIPS: Record<string, Feature> = { "fill-the-plate": { ...fillThePlate, music: mFillThePlate } };

const ClipOf: React.FC<{ name: string; take: Take | null }> = ({ name, take }) =>
  take && <Clip name={name} take={take} {...CLIPS[name]} />;

const cutToTake = async ({ props: { name } }: { props: { name: string } }) => {
  const take: Take = await fetch(staticFile(`clips/${name}/marks.json`)).then((r) => r.json());
  return { props: { name, take }, durationInFrames: clipFrames(CLIPS[name], take) };
};

export const Root = () => (
  <>
    {Object.entries(RELEASES).map(([id, { scenes, music }]) => (
      <Composition key={id} id={`nurb-${id}`} component={() => <Video scenes={scenes} music={music} />} fps={FPS} width={1920} height={1080} durationInFrames={frames(scenes, music.bpm)} />
    ))}
    {Object.keys(CLIPS).map((name) => (
      <Composition key={name} id={name} component={ClipOf} {...CLIP} durationInFrames={1} defaultProps={{ name, take: null as Take | null }} calculateMetadata={cutToTake} />
    ))}
  </>
);
