import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { C } from "./theme";
import { Wipe, clamp } from "./kit";
import { BeatFrames } from "./scenes";

export type Scene = { el: React.ReactNode; bars: number; wipe?: string };
/** What bin/music.py measured: the track, its tempo, and where its first beat falls. */
export type Music = { file: string | null; bpm: number; offset: number };

export const FPS = 30;
export const frames = (scenes: Scene[], bpm: number) => Math.round(scenes.reduce((n, s) => n + s.bars, 0) * 4 * (60 / bpm) * FPS);

/** The music under a video, from its first beat, faded out over the last second and a half. */
export const Track: React.FC<{ music: Music }> = ({ music }) => {
  const { fps, durationInFrames } = useVideoConfig();
  return music.file && <Audio src={staticFile(`music/${music.file}`)} trimBefore={Math.round(music.offset * fps)} volume={(f) => interpolate(f, [0, durationInFrames - 45, durationInFrames - 2], [0.9, 0.9, 0], clamp)} />;
};

/** A release's scenes cut to the music: every scene starts on a bar, whatever the tempo. */
export const Video: React.FC<{ scenes: Scene[]; music: Music }> = ({ scenes, music }) => {
  const { fps } = useVideoConfig();
  const beat = (60 / music.bpm) * fps;
  let bar = 0;
  const cuts = scenes.map((s) => {
    const from = Math.round(bar * 4 * beat);
    bar += s.bars;
    return { ...s, from, dur: Math.round(bar * 4 * beat) - from };
  });
  return (
    <BeatFrames.Provider value={beat}>
      <AbsoluteFill style={{ background: C.white }}>
        {cuts.map((c, i) => (
          <Sequence key={i} from={c.from} durationInFrames={c.dur}>{c.el}</Sequence>
        ))}
        {cuts.slice(1).map((c, i) => (
          <Sequence key={i} from={c.from - 7} durationInFrames={14}><Wipe color={cuts[i].wipe ?? C.accent} /></Sequence>
        ))}
        <Track music={music} />
      </AbsoluteFill>
    </BeatFrames.Provider>
  );
};
