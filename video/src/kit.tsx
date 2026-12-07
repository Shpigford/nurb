import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, MONO } from "./theme";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const out = Easing.bezier(0.16, 1, 0.3, 1);

/** A line that rises out of its own mask, word by word. */
export const Rise: React.FC<{ text: string; at?: number; stagger?: number; style?: React.CSSProperties }> = ({ text, at = 0, stagger = 2, style }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", ...style }}>
      {text.split(" ").map((w, i) => {
        const t = interpolate(frame, [at + i * stagger, at + i * stagger + 14], [0, 1], { ...clamp, easing: out });
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", padding: "0.06em 0.06em 0.22em", margin: "-0.06em 0.18em -0.22em -0.06em" }}>
            <span style={{ display: "inline-block", transform: `translateY(${(1 - t) * 130}%)` }}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

export const Fade: React.FC<{ at?: number; dur?: number; y?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at = 0, dur = 12, y = 24, children, style }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [at, at + dur], [0, 1], { ...clamp, easing: out });
  return <div style={{ opacity: t, transform: `translateY(${(1 - t) * y}px)`, ...style }}>{children}</div>;
};

export const Tag: React.FC<{ children: React.ReactNode; at?: number; color?: string; bg?: string }> = ({ children, at = 0, color = C.accentInk, bg = C.wash }) => (
  <Fade at={at} y={12}>
    <span style={{ fontFamily: MONO, fontSize: 24, fontWeight: 600, letterSpacing: "0.09em", textTransform: "uppercase", color, background: bg, padding: "10px 16px", borderRadius: 6 }}>{children}</span>
  </Fade>
);

export const usePop = (at: number, config = { damping: 12, stiffness: 180, mass: 0.7 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config });
};

/** A block of color that crosses the frame over a cut. Mount it centered on the cut. */
export const Wipe: React.FC<{ color: string; dur?: number }> = ({ color, dur = 14 }) => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [0, dur], [-100, 100], { ...clamp, easing: Easing.bezier(0.7, 0, 0.3, 1) });
  return <div style={{ position: "absolute", inset: 0, background: color, transform: `translateX(${x}%) skewX(-8deg) scaleX(1.3)` }} />;
};
