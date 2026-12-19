import React from "react";
import { AbsoluteFill, Easing, Freeze, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, DISPLAY, MONO, SANS } from "./theme";
import { Fade, Rise, Wipe, clamp } from "./kit";

export const CLIP = { fps: 30, width: 1080, height: 1350 };
const BAND = 300; // the words' share of the frame; the app gets the rest
const H = { fontFamily: DISPLAY, fontWeight: 700, letterSpacing: "-0.035em", lineHeight: 1 } as const;
const move = Easing.bezier(0.65, 0, 0.35, 1);

/** What bin/capture.py wrote beside the take: when each step happened, and every value a watched control had. */
export type Take = { marks: Record<string, number>; watched: Record<string, [number, string][]> };
/** Where to look, in the window's own points: the middle of the view and how much of the window's width it covers. */
export type View = { at: number; x: number; y: number; w: number };

export type Shot = {
  seconds: number;
  /** [second of the shot, second of the take], straight lines between. A long wait squeezes, and two at the same take second hold. */
  time: [number, number][];
  view: View[];
  /** One or two short lines. */
  lines?: string[];
  /** In place of `lines`: a watched value, large, as the app shows it at that moment, with words beside it. */
  count?: { of: string; lines: string[] };
  /** Small print on the picture. Say so here whenever the take is sped up. */
  note?: string;
};

export const clipFrames = (shots: Shot[], end: number) => shots.reduce((n, s) => n + Math.round(s.seconds * CLIP.fps), 0) + Math.round(end * CLIP.fps);

const along = (points: [number, number][], at: number, easing?: (t: number) => number) =>
  points.length === 1 ? points[0][1] : interpolate(at, points.map((p) => p[0]), points.map((p) => p[1]), { ...clamp, easing });

const valueAt = (log: [number, string][], at: number) => (log.filter(([t]) => t <= at).pop() ?? log[0])[1];

const ShotView: React.FC<{ name: string; take: Take; size: [number, number]; shot: Shot; first: boolean }> = ({ name, take, size, shot, first }) => {
  const second = useCurrentFrame() / CLIP.fps;
  const at = along(shot.time, second);
  const [x, y, w] = (["x", "y", "w"] as const).map((k) => along(shot.view.map((v) => [v.at, v[k]]), second, move));
  const scale = CLIP.width / w;
  const height = CLIP.height - BAND;
  // The first words are there from the first frame, because a feed may show that one still.
  const start = first ? -60 : 0;
  return (
    <AbsoluteFill style={{ background: C.page }}>
      <div style={{ position: "absolute", top: BAND, width: CLIP.width, height, overflow: "hidden" }}>
        {/* Trimmed to the moment rather than frozen at it: a frame past the clip's own length is cut back to its last one. */}
        <Freeze frame={0}>
          <OffthreadVideo muted trimBefore={Math.round(at * CLIP.fps)} src={staticFile(`clips/${name}/take.mp4`)} style={{ position: "absolute", width: size[0] * scale, height: size[1] * scale, maxWidth: "none", left: CLIP.width / 2 - x * scale, top: height / 2 - y * scale }} />
        </Freeze>
      </div>
      {shot.note && (
        <div style={{ position: "absolute", right: 36, bottom: 32, fontFamily: SANS, fontSize: 28, fontWeight: 500, color: C.inkSoft, background: C.white, border: `1px solid ${C.line}`, borderRadius: 6, padding: "10px 18px" }}>{shot.note}</div>
      )}
      <div style={{ position: "absolute", top: 0, left: 60, right: 60, height: BAND, display: "flex", alignItems: "center", gap: 40, color: C.ink }}>
        {shot.count ? (
          <>
            <span style={{ ...H, fontSize: 224, color: C.accent, fontVariantNumeric: "tabular-nums" }}>{valueAt(take.watched[shot.count.of], at)}</span>
            <div style={{ ...H, fontSize: 68, lineHeight: 1.08 }}>{shot.count.lines.map((l, i) => <Rise key={l} text={l} at={start + i * 3} />)}</div>
          </>
        ) : (
          <div style={{ ...H, fontSize: 104 }}>{shot.lines?.map((l, i) => <Rise key={l} text={l} at={start + i * 3} style={{ flexWrap: "nowrap", whiteSpace: "nowrap" }} />)}</div>
        )}
      </div>
    </AbsoluteFill>
  );
};

const End: React.FC<{ feature: string; line: string }> = ({ feature, line }) => (
  <AbsoluteFill style={{ background: C.white, alignItems: "center", justifyContent: "center", textAlign: "center" }}>
    <Rise text={feature} at={4} style={{ ...H, fontSize: 132, color: C.ink, justifyContent: "center" }} />
    <Fade at={10} style={{ marginTop: 12, fontFamily: SANS, fontSize: 46, color: C.inkSoft }}>{line}</Fade>
    <Fade at={16} style={{ marginTop: 130 }}><Img src={staticFile("brand/nurb-lockup.svg")} style={{ height: 130 }} /></Fade>
    <Fade at={20} style={{ marginTop: 30, fontFamily: MONO, fontSize: 40, fontWeight: 600, color: C.accentInk }}>nurb.app</Fade>
  </AbsoluteFill>
);

/** One feature, shown with a take of the real app. */
export const Clip: React.FC<{ name: string; take: Take; size: [number, number]; shots: Shot[]; end: { feature: string; line: string; seconds: number } }> = ({ name, take, size, shots, end }) => {
  let from = 0;
  const cuts = shots.map((shot) => {
    const cut = { shot, from, frames: Math.round(shot.seconds * CLIP.fps) };
    from += cut.frames;
    return cut;
  });
  return (
    <AbsoluteFill>
      {cuts.map((c, i) => (
        <Sequence key={i} from={c.from} durationInFrames={c.frames}><ShotView name={name} take={take} size={size} shot={c.shot} first={i === 0} /></Sequence>
      ))}
      <Sequence from={from}><End {...end} /></Sequence>
      <Sequence from={from - 7} durationInFrames={14}><Wipe color={C.accent} /></Sequence>
    </AbsoluteFill>
  );
};
