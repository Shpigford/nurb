import React, { createContext, useContext } from "react";
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { C, DISPLAY, MONO, SANS } from "./theme";
import { Fade, Rise, Tag, clamp, out, usePop } from "./kit";
import { Gearbox } from "./Gearbox";
import { useModels } from "./Model";
import { Part, Stage3D } from "./Stage3D";

export const BeatFrames = createContext(15);
/** Beats to frames, at whatever tempo the music turned out to be. */
export const useB = () => {
  const f = useContext(BeatFrames);
  return (beats: number) => Math.round(beats * f);
};

const Sfx: React.FC<{ at: number; name: string; volume?: number }> = ({ at, name, volume = 0.5 }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={30} layout="none"><Audio src={staticFile(`sfx/${name}.mp3`)} volume={volume} /></Sequence>
);

const H = { fontFamily: DISPLAY, fontWeight: 700, letterSpacing: "-0.035em", lineHeight: 1.0 } as const;
const LINE = { flexWrap: "nowrap", whiteSpace: "nowrap" } as const;
const SUB = { fontFamily: SANS, fontSize: 40, lineHeight: 1.35 } as const;

const Grid: React.FC<{ color?: string; opacity?: number }> = ({ color = C.stageLine, opacity = 0.55 }) => (
  <AbsoluteFill style={{ backgroundImage: `linear-gradient(${color} 1.5px, transparent 1.5px), linear-gradient(90deg, ${color} 1.5px, transparent 1.5px)`, backgroundSize: "60px 60px", opacity }} />
);

/** The left column every feature scene shares: a tag, two headline lines, one sentence. */
const Copy: React.FC<{ tag: string; lines: string[]; sub?: string; subAt?: number; color?: string; subColor?: string; tagColor?: string; tagBg?: string; size?: number; width?: number; children?: React.ReactNode }> = ({ tag, lines, sub, subAt, color = C.ink, subColor = C.inkSoft, tagColor, tagBg, size = 124, width = 1100, children }) => {
  const b = useB();
  return (
    <AbsoluteFill style={{ padding: "0 0 0 150px", justifyContent: "center", width }}>
      <Tag at={3} color={tagColor} bg={tagBg}>{tag}</Tag>
      <div style={{ height: 36 }} />
      {lines.map((l, i) => (
        <Rise key={l} text={l} at={6 + i * 6} style={{ ...H, ...LINE, fontSize: size, color }} />
      ))}
      {sub && <Fade at={subAt ?? b(1.5)} style={{ ...SUB, marginTop: 36, color: subColor, width: 660 }}>{sub}</Fade>}
      {children}
    </AbsoluteFill>
  );
};

/** The opening claim, with the version ticking up to the one being announced. */
export const Hook: React.FC<{ versions: string[]; lines: [string, string] }> = ({ versions: VERSIONS, lines }) => {
  const frame = useCurrentFrame();
  const b = useB();
  const pop = usePop(0);
  const end = b(2.3);
  const i = Math.min(VERSIONS.length - 1, Math.floor(interpolate(frame, [b(0.25), end], [0, VERSIONS.length - 1], clamp)));
  const landed = usePop(end, { damping: 9, stiffness: 220, mass: 0.6 });
  return (
    <AbsoluteFill style={{ background: C.white, padding: "0 150px", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 44 }}>
        <Img src={staticFile("brand/nurb-mark-16.svg")} style={{ width: 84, height: 84, transform: `scale(${pop}) rotate(${(1 - pop) * -40}deg)` }} />
        <div style={{ fontFamily: MONO, fontSize: 40, fontWeight: 600, color: i === VERSIONS.length - 1 ? C.accentInk : C.muted, transform: `scale(${1 + (frame >= end ? (1 - landed) * 0.25 : 0)})`, transformOrigin: "left center" }}>nurb {VERSIONS[i]}</div>
      </div>
      <Rise text={lines[0]} at={b(0.4)} style={{ ...H, fontSize: 250, color: C.ink }} />
      <Rise text={lines[1]} at={b(1.5)} style={{ ...H, fontSize: 250, color: C.accent }} />
    </AbsoluteFill>
  );
};

/** The planetary gearbox from engine/examples/gearbox: dropped in on the beat, then driven. */
export const Gears: React.FC = () => {
  const frame = useCurrentFrame();
  const b = useB();
  const push = interpolate(frame, [0, b(8)], [1, 1.06]);
  return (
    <AbsoluteFill style={{ background: C.stage }}>
      <Grid />
      <AbsoluteFill style={{ left: 760, width: 1300, transform: `scale(${push})` }}>
        <Gearbox width={1300} height={1080} drops={[2, b(1), b(2), b(3)]} spinAt={b(4)} zoom={11.5} />
      </AbsoluteFill>
      {[2, b(1), b(2), b(3)].map((d) => <Sfx key={d} at={d + 5} name="thunk" volume={0.5} />)}
      <Copy tag="New · Mechanisms" lines={["Gears that", "actually mesh."]} sub="Ask for a gearbox. nurb checks every tooth clears before you print." subAt={b(4)} />
    </AbsoluteFill>
  );
};

/** The gearbox pulled apart, then the instruction pages the engine wrote for it. */
export const Assembly: React.FC<{ pages: string[] }> = ({ pages: PAGES }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = useB();
  const explode = interpolate(frame, [b(1), b(3)], [0, 1], { ...clamp, easing: out });
  const second = frame >= b(4);
  const shift = spring({ frame: frame - b(4), fps, config: { damping: 18, stiffness: 120 } });
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <Grid color="#2A3442" opacity={0.5} />
      <AbsoluteFill style={{ left: 700 - shift * 120, width: 1300, top: 40, transform: `scale(${1 - shift * 0.12})`, opacity: 1 - shift * 0.55 }}>
        <Gearbox width={1300} height={1080} drops={[-200, -200, -200, -200]} spinAt={-200} rate={2.5} zoom={10.5} explode={explode} />
      </AbsoluteFill>
      {PAGES.map((p, i) => {
        const inn = spring({ frame: frame - b(4.3) - i * b(0.5), fps, config: { damping: 15, stiffness: 130, mass: 0.8 } });
        const W = 700;
        return (
          <Img key={p} src={staticFile(`screens/${p}.png`)} style={{ position: "absolute", left: 1010 + i * 90, top: 180 + i * 70, width: W, height: (W * 1275) / 1650, borderRadius: 10, boxShadow: "0 40px 90px rgba(0,0,0,0.5)", transform: `translateY(${(1 - inn) * 1000}px) rotate(${(i - 1) * 5 - (1 - inn) * 14}deg)` }} />
        );
      })}
      <Sequence durationInFrames={b(4)} layout="none">
        <Copy tag="New · Assemblies" lines={["Pull it", "apart."]} color={C.white} tagColor={C.white} tagBg="#2A3442" width={900}>
          <Fade at={b(0.75)} style={{ marginTop: 48, display: "flex", alignItems: "center", gap: 24, border: "1.5px solid #3A4656", borderRadius: 8, padding: "22px 28px", width: 560, background: "#1A222D" }}>
            <span style={{ fontFamily: MONO, fontSize: 26, fontWeight: 600, letterSpacing: "0.09em", color: C.white }}>PULL APART</span>
            <div style={{ position: "relative", flex: 1, height: 3, background: "#3A4656" }}>
              <div style={{ position: "absolute", left: 0, top: 0, height: 3, width: `${explode * 100}%`, background: C.accent }} />
              <div style={{ position: "absolute", left: `${explode * 100}%`, top: -11, width: 22, height: 22, marginLeft: -11, borderRadius: 11, background: "#1A222D", border: `4px solid ${C.accent}`, boxSizing: "border-box" }} />
            </div>
          </Fade>
        </Copy>
      </Sequence>
      {second && (
        <Sequence from={b(4)} layout="none">
          <Copy tag="New · Instructions" lines={["Then print", "the manual."]} sub="One button makes a step-by-step PDF of how it goes together." subAt={b(1.5)} color={C.white} subColor="#B8C2CF" tagColor={C.white} tagBg="#2A3442" width={900} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

export type PhoneStep = { screen: string; tag: string; lines: string[]; sub: string };

/** A phone that stays put while its screen and the headline change, one bar a step. */
export const Phone: React.FC<{ steps: PhoneStep[] }> = ({ steps: PHONE }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = useB();
  const up = spring({ frame: frame - 2, fps, config: { damping: 15, stiffness: 110, mass: 0.9 } });
  const drift = interpolate(frame, [0, b(PHONE.length * 4)], [0, 1]);
  const W = 400;
  const HGT = (W * 2532) / 1170;
  return (
    <AbsoluteFill style={{ background: C.accent }}>
      {PHONE.map((p, i) => (
        <Sequence key={p.screen} from={b(i * 4)} durationInFrames={b(4)} layout="none">
          <Copy tag={p.tag} lines={p.lines} sub={p.sub} color={C.white} subColor={C.white} tagColor={C.accentInk} tagBg={C.white} size={138} width={1150} />
        </Sequence>
      ))}
      <AbsoluteFill style={{ perspective: 2400 }}>
        <div style={{ position: "absolute", left: 1260, top: 540 - HGT / 2 - 14, width: W + 28, height: HGT + 28, borderRadius: 68, background: C.ink, padding: 14, boxShadow: "0 60px 120px rgba(120,20,0,0.45)", transform: `translateY(${(1 - up) * 1100}px) rotateY(${-22 + drift * 16}deg) rotateX(${8 - drift * 5}deg) rotateZ(${4 - drift * 3}deg)` }}>
          <div style={{ position: "relative", width: W, height: HGT, borderRadius: 55, overflow: "hidden", background: C.stage }}>
            {PHONE.map((p, i) => {
              const inn = i === 0 ? 1 : spring({ frame: frame - b(i * 4) + 3, fps, config: { damping: 18, stiffness: 140 } });
              return <Img key={p.screen} src={staticFile(`screens/${p.screen}.png`)} style={{ position: "absolute", left: 0, top: 0, width: W, height: HGT, transform: `translateY(${(1 - inn) * 100}%)` }} />;
            })}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** A row of choices with one picked, the control a part's options get in the app. */
const Choices: React.FC<{ items: string[]; active: number; at?: number; dark?: boolean }> = ({ items, active, at = 0, dark }) => (
  <Fade at={at} style={{ marginTop: 48, display: "inline-flex", alignSelf: "flex-start", border: `1.5px solid ${dark ? "#3A4656" : C.stageLine}`, borderRadius: 8, padding: 6, gap: 6, background: dark ? "#1A222D" : C.white }}>
    {items.map((it, i) => (
      <span key={it} style={{ fontFamily: MONO, fontSize: 26, fontWeight: 600, letterSpacing: "0.09em", textTransform: "uppercase", padding: "14px 22px", borderRadius: 5, color: i === active ? C.white : dark ? "#8A96A6" : C.muted, background: i === active ? (dark ? C.accent : C.ink) : "transparent" }}>{it}</span>
    ))}
  </Fade>
);

/** Which of several things is showing, and how far its entrance has sprung. */
const useSwap = (starts: number[]) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  let active = 0;
  starts.forEach((s, i) => {
    if (frame >= s) active = i;
  });
  const pop = spring({ frame: frame - starts[active], fps, config: { damping: 11, stiffness: 190, mass: 0.6 } });
  const sfx = starts.slice(1).map((s) => <Sfx key={s} at={s - 1} name="pop" volume={0.4} />);
  return { active, pop, sfx };
};

export type Shown = { file: string; label?: string; position?: [number, number, number]; rotation?: [number, number, number]; textColor?: string };
const GROUND = { stage: C.stage, white: C.white, ink: C.ink } as const;

/**
 * One engine-built part on the stage beside the copy. Several `models` swap in at the
 * beats in `at`, and their labels become the row of choices under the copy. `chips`
 * are names that pop in under the part, one after another.
 */
export const Turntable: React.FC<{
  bg: keyof typeof GROUND; tag: string; lines: string[]; sub: string; models: Shown[]; at?: number[]; chips?: string[];
  zoom: number; yaw: [number, number]; cam?: [number, number, number]; floor?: number; ambient?: number; left?: number; top?: number; lift?: number;
}> = ({ bg, tag, lines, sub, models: shown, at, chips, zoom, yaw, cam, floor, ambient, left = 640, top = 0, lift = 20 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = useB();
  const models = useModels(shown.map((m) => m.file));
  const starts = (at ?? [0, 3, 5.5].slice(0, shown.length)).map(b);
  const { active, pop, sfx } = useSwap(starts);
  const dark = bg === "ink";
  const m = shown[active];
  const p = m.position ?? [0, 0, 0];
  const labels = shown.map((x) => x.label).filter(Boolean) as string[];
  return (
    <AbsoluteFill style={{ background: GROUND[bg] }}>
      {bg !== "white" && <Grid color={dark ? "#2A3442" : undefined} opacity={dark ? 0.5 : undefined} />}
      <AbsoluteFill style={{ left, top, width: 1300 }}>
        <Stage3D width={1300} height={1080} zoom={zoom} yaw={interpolate(frame, [0, b(8)], yaw)} cam={cam} floor={floor} ambient={ambient}>
          {models && <Part nodes={models[m.file]} textColor={m.textColor} rotation={m.rotation} position={[p[0], p[1], p[2] + (1 - pop) * lift]} scale={0.92 + 0.08 * pop} />}
        </Stage3D>
      </AbsoluteFill>
      {chips && (
        <div style={{ position: "absolute", left: 900, right: 0, top: 730, display: "flex", gap: 14, justifyContent: "center" }}>
          {chips.map((h, i) => {
            const s = spring({ frame: frame - b(1.5 + i * 0.75), fps, config: { damping: 12, stiffness: 200, mass: 0.6 } });
            return <span key={h} style={{ fontFamily: MONO, fontSize: 24, fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase", whiteSpace: "nowrap", color: dark ? C.white : C.ink, border: `1.5px solid ${dark ? "#3A4656" : C.stageLine}`, background: dark ? "#1A222D" : C.white, borderRadius: 6, padding: "14px 18px", transform: `scale(${s})`, opacity: Math.min(1, s * 2) }}>{h}</span>;
          })}
        </div>
      )}
      {sfx}
      <Copy tag={tag} lines={lines} sub={sub} width={dark ? 900 : 1100} {...(dark ? { color: C.white, subColor: "#B8C2CF", tagColor: C.white, tagBg: "#2A3442" } : {})}>
        {labels.length > 1 && <Choices items={labels} active={active} at={b(1)} dark={dark} />}
      </Copy>
    </AbsoluteFill>
  );
};

/** Everything else in the release, one name every half beat. Give it 16 for two bars. */
export const More: React.FC<{ items: string[] }> = ({ items: MORE }) => {
  const frame = useCurrentFrame();
  const f = useContext(BeatFrames);
  const raw = frame / (f / 2);
  const idx = Math.min(MORE.length - 1, Math.floor(raw));
  const within = interpolate(raw - Math.floor(raw), [0, 0.45], [0, 1], { ...clamp, easing: out });
  const pos = Math.min(MORE.length - 1, Math.floor(raw) - 1 + within);
  const ROW = 170;
  return (
    <AbsoluteFill style={{ background: C.ink, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 150, top: 540 - ROW / 2, transform: `translateY(${-pos * ROW}px)` }}>
        {MORE.map((m, i) => (
          <div key={m} style={{ ...H, height: ROW, fontSize: 150, whiteSpace: "nowrap", color: C.white, opacity: i === idx ? 1 : Math.max(0.08, 0.3 - Math.abs(i - pos) * 0.08) }}>
            {i === idx && <span style={{ color: C.accent }}>+ </span>}
            {m}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 250, background: `linear-gradient(${C.ink} 30%, transparent)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 250, background: `linear-gradient(transparent, ${C.ink} 70%)` }} />
      <div style={{ position: "absolute", left: 150, top: 110, fontFamily: MONO, fontSize: 26, fontWeight: 600, letterSpacing: "0.09em", color: C.top }}>ALSO NEW THIS WEEK</div>
      <div style={{ position: "absolute", right: 150, top: 110, fontFamily: MONO, fontSize: 26, fontWeight: 600, color: "#8A96A6" }}>{String(idx + 1).padStart(2, "0")} / {MORE.length}</div>
    </AbsoluteFill>
  );
};

export const End: React.FC<{ line: string; small?: string }> = ({ line, small = "nurb.app · free for Mac" }) => {
  const pop = usePop(3, { damping: 11, stiffness: 160, mass: 0.8 });
  const b = useB();
  return (
    <AbsoluteFill style={{ background: C.white, alignItems: "center", justifyContent: "center" }}>
      <Img src={staticFile("brand/nurb-lockup.svg")} style={{ height: 240, transform: `scale(${0.7 + 0.3 * pop})`, opacity: Math.min(1, pop * 2) }} />
      <Rise text={line} at={b(0.8)} style={{ ...H, fontSize: 84, color: C.ink, marginTop: 56, justifyContent: "center" }} />
      <Fade at={b(1.6)} style={{ marginTop: 28, fontFamily: MONO, fontSize: 34, fontWeight: 600, color: C.accentInk, letterSpacing: "0.04em" }}>{small}</Fade>
    </AbsoluteFill>
  );
};
