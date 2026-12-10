import * as di from "react";
import { useSyncExternalStore as Bd, useState as F, useRef as L, useEffect as B, useCallback as ee, createContext as Ut, useLayoutEffect as Wt, useId as Re, useContext as pe, useInsertionEffect as jr, useMemo as le, Children as $d, isValidElement as jd, Fragment as zr, createElement as zd, forwardRef as _r, Component as _d } from "react";
import { jsx as u, jsxs as y, Fragment as W } from "react/jsx-runtime";
import V from "clsx";
import Ud from "react-markdown";
import { DirectionalLight as Wd, HemisphereLight as Hd, Mesh as qe, PlaneGeometry as Gd, MeshStandardMaterial as Ur, ReplaceStencilOp as Ti, NotEqualStencilFunc as qd, DoubleSide as Wr, Group as $t, LineSegments as vt, EdgesGeometry as tr, LineBasicMaterial as We, MeshBasicMaterial as at, GreaterDepth as Kd, BufferGeometry as gn, BufferAttribute as yn, SphereGeometry as Hr, Box3 as jt, Vector3 as Z, Quaternion as Js, IncrementWrapStencilOp as Si, BackSide as Yd, AlwaysStencilFunc as Xd, DecrementWrapStencilOp as Ni, FrontSide as Qd, Frustum as Zd, Matrix4 as Jd, BoxGeometry as ef, Scene as tf, Color as eo, PerspectiveCamera as nf, Plane as rf, WebGLRenderer as sf, Raycaster as of, Vector2 as af, Sphere as lf } from "three";
import { OrbitControls as cf } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader as to } from "three/addons/loaders/GLTFLoader.js";
import { createPortal as El } from "react-dom";
const Dl = {
  /** A soft two-note ascending bell, like an iOS/macOS confirmation tink. */
  chime: {
    masterGain: 0.5,
    layers: [
      { kind: "tone", waveform: "sine", frequency: 1046.5, attack: 6e-3, decay: 0.22, peak: 0.09 },
      { kind: "tone", waveform: "sine", frequency: 1568, offset: 0.09, attack: 6e-3, decay: 0.26, peak: 0.08 }
    ],
    shimmer: { delay: 0.12, feedback: 0.25, wet: 0.18, lowpass: 4e3 }
  },
  /** A quick ascending twinkle of four notes — bright and playful. */
  sparkle: {
    masterGain: 0.5,
    layers: [
      { kind: "tone", waveform: "sine", frequency: 1760, offset: 0, attack: 3e-3, decay: 0.09, peak: 0.045 },
      { kind: "tone", waveform: "sine", frequency: 2217, offset: 0.045, attack: 3e-3, decay: 0.09, peak: 0.04 },
      { kind: "tone", waveform: "sine", frequency: 2637, offset: 0.09, attack: 3e-3, decay: 0.1, peak: 0.038 },
      { kind: "tone", waveform: "sine", frequency: 3520, offset: 0.135, attack: 3e-3, decay: 0.12, peak: 0.032 }
    ],
    shimmer: { delay: 0.07, feedback: 0.35, wet: 0.22, lowpass: 6e3 }
  },
  /** A single note gliding smoothly downward, like a drop of water. */
  droplet: {
    masterGain: 0.55,
    layers: [
      { kind: "tone", waveform: "sine", frequency: 1200, glideTo: 550, glideTime: 0.14, attack: 4e-3, decay: 0.2, peak: 0.075 }
    ],
    shimmer: { delay: 0.09, feedback: 0.2, wet: 0.15, lowpass: 3e3 }
  },
  /** A warm, slow-swelling pad from two gently detuned sines. */
  bloom: {
    masterGain: 0.5,
    layers: [
      { kind: "tone", waveform: "sine", frequency: 528, attack: 0.06, decay: 0.32, peak: 0.06 },
      { kind: "tone", waveform: "sine", frequency: 528, detune: 12, attack: 0.06, decay: 0.34, peak: 0.05 }
    ],
    shimmer: { delay: 0.15, feedback: 0.2, wet: 0.12, lowpass: 2500 }
  },
  /** A soft hush with a falling tone — for tooltips and low-priority previews. */
  whisper: {
    masterGain: 0.48,
    layers: [
      { kind: "noise", filterType: "lowpass", filterFrequency: 1600, filterQ: 0.7, attack: 0.025, decay: 0.13, peak: 0.04 },
      { kind: "tone", waveform: "sine", frequency: 880, glideTo: 660, glideTime: 0.14, offset: 0.01, attack: 0.012, decay: 0.14, peak: 0.025 }
    ]
  },
  /** A focused, bandpass-filtered tick with a bright sine ping on top — crisp and instant. */
  tick: {
    masterGain: 0.4,
    layers: [
      { kind: "noise", filterType: "bandpass", filterFrequency: 5400, filterQ: 1.8, attack: 1e-3, decay: 0.018, peak: 0.14 },
      { kind: "tone", waveform: "sine", frequency: 2600, attack: 1e-3, decay: 0.012, peak: 0.018 }
    ]
  },
  /** A dull, muted knock — the "down" half of a press/release pair, like a key bottoming out. */
  press: {
    masterGain: 0.4,
    layers: [
      { kind: "noise", filterType: "bandpass", filterFrequency: 1700, filterQ: 1.4, attack: 1e-3, decay: 0.02, peak: 0.13 }
    ]
  },
  /** A brighter, springier tick — the "up" half of a press/release pair, like a key returning. */
  release: {
    masterGain: 0.4,
    layers: [
      { kind: "noise", filterType: "bandpass", filterFrequency: 4600, filterQ: 1.8, attack: 1e-3, decay: 0.016, peak: 0.12 },
      { kind: "tone", waveform: "sine", frequency: 3200, offset: 6e-3, attack: 1e-3, decay: 0.05, peak: 0.02 }
    ]
  },
  /** A two-part click-clack, like a mechanical switch flipping between states. */
  toggle: {
    masterGain: 0.4,
    layers: [
      { kind: "noise", filterType: "bandpass", filterFrequency: 2200, filterQ: 1.6, attack: 1e-3, decay: 0.016, peak: 0.12 },
      { kind: "noise", filterType: "bandpass", filterFrequency: 3800, filterQ: 1.6, offset: 0.024, attack: 1e-3, decay: 0.02, peak: 0.1 }
    ]
  },
  /** A short, warm three-note ascending confirmation — "done", not a fanfare. */
  success: {
    masterGain: 0.5,
    layers: [
      { kind: "tone", waveform: "sine", frequency: 880, attack: 4e-3, decay: 0.09, peak: 0.06 },
      { kind: "tone", waveform: "sine", frequency: 1108.73, offset: 0.06, attack: 4e-3, decay: 0.1, peak: 0.06 },
      { kind: "tone", waveform: "sine", frequency: 1318.51, offset: 0.12, attack: 4e-3, decay: 0.18, peak: 0.07 }
    ],
    shimmer: { delay: 0.1, feedback: 0.22, wet: 0.16, lowpass: 4500 }
  },
  /** A muted knock followed by two descending tones — a calm, recoverable refusal. */
  error: {
    masterGain: 0.42,
    layers: [
      { kind: "noise", filterType: "bandpass", filterFrequency: 850, filterQ: 1.1, attack: 1e-3, decay: 0.035, peak: 0.13 },
      { kind: "tone", waveform: "triangle", frequency: 440, offset: 0.025, attack: 4e-3, decay: 0.09, peak: 0.045 },
      { kind: "tone", waveform: "triangle", frequency: 349.23, offset: 0.1, attack: 4e-3, decay: 0.14, peak: 0.04 }
    ]
  },
  /** A papery filtered flick with a tiny glass tick — for pages, galleries, and carousels. */
  page: {
    masterGain: 0.38,
    layers: [
      { kind: "noise", filterType: "lowpass", filterFrequency: 1800, filterQ: 0.7, attack: 6e-3, decay: 0.08, peak: 0.11 },
      { kind: "noise", filterType: "bandpass", filterFrequency: 4200, filterQ: 1.2, offset: 0.04, attack: 4e-3, decay: 0.065, peak: 0.08 },
      { kind: "tone", waveform: "sine", frequency: 2400, offset: 0.075, attack: 2e-3, decay: 0.045, peak: 0.02 }
    ]
  },
  /** A brief unresolved lift — signals that user-initiated work has started. */
  loading: {
    masterGain: 0.42,
    layers: [
      { kind: "noise", filterType: "lowpass", filterFrequency: 1400, filterQ: 0.6, attack: 0.035, decay: 0.14, peak: 0.035 },
      { kind: "tone", waveform: "sine", frequency: 420, glideTo: 630, glideTime: 0.18, attack: 0.025, decay: 0.18, peak: 0.05 }
    ],
    shimmer: { delay: 0.11, feedback: 0.18, wet: 0.12, lowpass: 2800 }
  },
  /** A quick lock-on sweep resolving to a clear tone — the system is ready. */
  ready: {
    masterGain: 0.48,
    layers: [
      { kind: "noise", filterType: "bandpass", filterFrequency: 3600, filterQ: 1.8, attack: 1e-3, decay: 0.02, peak: 0.11 },
      { kind: "tone", waveform: "triangle", frequency: 330, glideTo: 660, glideTime: 0.12, offset: 0.012, attack: 4e-3, decay: 0.16, peak: 0.055 },
      { kind: "tone", waveform: "sine", frequency: 990, offset: 0.13, attack: 4e-3, decay: 0.22, peak: 0.06 }
    ],
    shimmer: { delay: 0.1, feedback: 0.16, wet: 0.1, lowpass: 4200 }
  },
  /** A compact synthetic chirp — crisp feedback for primary buttons and controls. */
  pulse: {
    masterGain: 0.42,
    layers: [
      { kind: "noise", filterType: "bandpass", filterFrequency: 2600, filterQ: 2.4, attack: 1e-3, decay: 0.022, peak: 0.08 },
      { kind: "tone", waveform: "triangle", frequency: 620, glideTo: 1240, glideTime: 0.07, attack: 2e-3, decay: 0.085, peak: 0.055 }
    ]
  },
  /** A fast three-step locator signal — playful feedback for menus and secondary buttons. */
  scan: {
    masterGain: 0.4,
    layers: [
      { kind: "tone", waveform: "sine", frequency: 740, attack: 2e-3, decay: 0.055, peak: 0.05 },
      { kind: "tone", waveform: "sine", frequency: 1110, offset: 0.045, attack: 2e-3, decay: 0.055, peak: 0.045 },
      { kind: "tone", waveform: "sine", frequency: 1665, offset: 0.09, attack: 2e-3, decay: 0.07, peak: 0.04 }
    ],
    shimmer: { delay: 0.065, feedback: 0.16, wet: 0.1, lowpass: 4200 }
  },
  /** A rising harmonic portal with a soft tail — for client-side page arrivals. */
  arrival: {
    masterGain: 0.44,
    layers: [
      { kind: "noise", filterType: "lowpass", filterFrequency: 900, filterQ: 0.8, attack: 0.05, decay: 0.24, peak: 0.035 },
      { kind: "tone", waveform: "sine", frequency: 220, glideTo: 440, glideTime: 0.32, attack: 0.04, decay: 0.34, peak: 0.055 },
      { kind: "tone", waveform: "sine", frequency: 659.25, offset: 0.12, attack: 0.045, decay: 0.32, peak: 0.04 },
      { kind: "tone", waveform: "sine", frequency: 987.77, offset: 0.19, attack: 0.045, decay: 0.34, peak: 0.032 }
    ],
    shimmer: { delay: 0.16, feedback: 0.28, wet: 0.18, lowpass: 3200 }
  }
};
function uf(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(Dl, e);
}
const Gr = 0.05, df = 0.05, ff = 1e-3, hf = 4;
function pf(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const s = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + s);
  }
  const o = e.createGain();
  o.gain.setValueAtTime(1e-4, i), o.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), o.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(o).connect(t), r.start(i), r.stop(i + n.attack + n.decay + Gr);
}
function mf(e, t, n, i) {
  const r = n.attack + n.decay + Gr, o = Math.max(1, Math.floor(r * e.sampleRate)), s = e.createBuffer(1, o, e.sampleRate), a = s.getChannelData(0);
  for (let f = 0; f < o; f++)
    a[f] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = s;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const d = e.createGain();
  d.gain.setValueAtTime(1e-4, i), d.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), d.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(d).connect(t), l.start(i), l.stop(i + r);
}
function gf(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const o = e.createBiquadFilter();
  o.type = "lowpass", o.frequency.value = i.lowpass;
  const s = e.createGain();
  s.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(o), o.connect(s), s.connect(r), o.connect(a), a.connect(n), [r, o, s, a];
}
function yf(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + Gr));
}
function xf(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(ff) / Math.log(e.feedback)));
}
let Ai = null;
function bf(e) {
  if (Ai)
    return Ai;
  const t = e.createGain();
  t.gain.value = hf;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), Ai = t, t;
}
function no(e, t, n) {
  const i = e.currentTime, r = bf(e), o = e.createGain();
  o.gain.value = t.masterGain * n, o.connect(r);
  const s = t.shimmer ? gf(e, o, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? pf(e, o, l, c) : mf(e, o, l, c);
  }
  const a = (yf(t) + xf(t.shimmer) + df) * 1e3;
  setTimeout(() => {
    o.disconnect();
    for (const l of s)
      l.disconnect();
  }, a);
}
let Cn = null, nr = !0, ir = 1;
function Rl(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function vf(e) {
  typeof e == "boolean" && (nr = e);
}
function wf(e) {
  ir = Rl(e, ir);
}
function kf() {
  if (Cn)
    return Cn;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    Cn = new e();
  } catch {
    return null;
  }
  return Cn;
}
function Tf(e = "chime", t) {
  if (!nr || !uf(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = ir * Rl(t?.volume, 1);
  if (n === 0)
    return;
  const i = kf();
  if (!i)
    return;
  const r = Dl[e];
  if (i.state === "running")
    no(i, r, n);
  else
    try {
      i.resume().then(() => {
        nr && i.state === "running" && no(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const It = "nurb-sound-enabled", qr = "nurb-sound-volume", io = "nurb-completion-sound", Kr = 0.6;
function pt(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function Xn(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function Yr(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : Kr;
}
function z2() {
  const e = pt(io);
  e !== null && (e === "off" && pt(It) === null && Xn(It, "off"), Xn(io, null));
  const t = pt(It) !== "off", n = pt(qr), i = n === null ? Kr : Yr(Number(n));
  return Xr(t, i), { enabled: t, volume: i };
}
function _2(e) {
  Xn(It, e ? null : "off"), Xr(e, Sf());
}
function U2(e) {
  const t = Yr(e);
  Xn(qr, String(t)), Xr(pt(It) !== "off", t);
}
function Sf() {
  const e = pt(qr);
  return e === null ? Kr : Yr(Number(e));
}
function Xr(e, t) {
  try {
    vf(e), wf(t);
  } catch {
  }
}
function lt(e, t) {
  if (!(typeof window > "u") && pt(It) !== "off")
    try {
      Tf(e, t);
    } catch {
    }
}
const rr = "nurb-theme", Ll = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function Nf() {
  let e = null;
  try {
    e = localStorage.getItem(rr);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function sr() {
  const e = Nf(), t = e === "dark" || e === "system" && !!Ll?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function W2(e) {
  try {
    e === "system" ? localStorage.removeItem(rr) : localStorage.setItem(rr, e);
  } catch {
  }
  sr();
}
function H2() {
  sr(), Ll?.addEventListener("change", sr);
}
const Vl = () => document.documentElement.dataset.theme === "dark", Af = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, Fl = () => Bd(Af, Vl, () => !1), H = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, te = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function G2({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = F("idle"), o = L(null);
  B(() => () => {
    o.current && clearTimeout(o.current);
  }, []);
  const s = ee(
    (l) => {
      r(l), o.current && clearTimeout(o.current), o.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = ee(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!Cf(l)) throw new Error("clipboard unavailable");
        lt("success"), t?.(l), s("copied");
      } catch (c) {
        lt("error"), n?.(c), s("error");
      }
    },
    [t, n, s]
  );
  return { status: i, copy: a };
}
function Cf(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const Pf = {
  microphone: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("path", { d: "m10.75,5c0,2.619-2.131,4.75-4.75,4.75S1.25,7.619,1.25,5" }),
    /* @__PURE__ */ u("rect", { x: "3.75", y: ".75", width: "4.5", height: "6.5", rx: "2.25", ry: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "9.75", x2: "6", y2: "11.25" })
  ] }),
  // Drawn here, not from the Nucleo set: a board with four holes.
  pegboard: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("rect", { x: ".75", y: ".75", width: "10.5", height: "10.5", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "3.5", x2: "4", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "3.5", x2: "8", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "7.5", x2: "4", y2: "8.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "7.5", x2: "8", y2: "8.5" })
  ] }),
  share: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ u("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ u("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ u("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ u("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ u("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ u("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ u("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ u("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ u("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ u("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ u("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ u("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ u("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ u("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ u("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ u("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("path", { d: "M7 7C7.97631 6.02369 7.97631 4.44078 7 3.46447L5.55292 2.01788C4.57661 1.04157 2.9937 1.04157 2.01739 2.01788C1.05869 2.97658 1.0414 4.5202 1.96552 5.5" }),
    /* @__PURE__ */ u("path", { d: "M5 5C4.02369 5.97631 4.02369 7.55922 5 8.53553L6.44197 9.97758C7.41828 10.9539 9.00119 10.9539 9.9775 9.97758C10.9347 9.02036 10.9534 7.48002 10.0336 6.5" })
  ] }),
  stop: /* @__PURE__ */ u(
    "path",
    {
      d: "M3.75 11C2.23122 11 1 9.76878 1 8.25V3.75C1 2.23122 2.23122 1 3.75 1L8.25 1C9.76878 1 11 2.23122 11 3.75V8.25C11 9.76878 9.76878 11 8.25 11H3.75Z",
      fill: "currentColor",
      stroke: "none"
    }
  ),
  chat: /* @__PURE__ */ u("path", { d: "m8.75,8.75h-4.75l-2.75,2.5V3.25c0-1.105.895-2,2-2h5.5c1.105,0,2,.895,2,2v3.5c0,1.105-.895,2-2,2Z" }),
  loader: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ u("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ u("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ u("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ u("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ u("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ u("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ u("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ u("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: ".75", fill: "currentColor" }),
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "4" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: ".75", x2: "6", y2: "2" }),
    /* @__PURE__ */ u("line", { x1: "9.086", y1: "1.753", x2: "8.351", y2: "2.764" }),
    /* @__PURE__ */ u("line", { x1: "10.993", y1: "4.378", x2: "9.804", y2: "4.764" }),
    /* @__PURE__ */ u("line", { x1: "10.993", y1: "7.622", x2: "9.804", y2: "7.236" }),
    /* @__PURE__ */ u("line", { x1: "9.086", y1: "10.247", x2: "8.351", y2: "9.236" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "11.25", x2: "6", y2: "10" }),
    /* @__PURE__ */ u("line", { x1: "2.914", y1: "10.247", x2: "3.649", y2: "9.236" }),
    /* @__PURE__ */ u("line", { x1: "1.007", y1: "7.622", x2: "2.196", y2: "7.236" }),
    /* @__PURE__ */ u("line", { x1: "1.007", y1: "4.378", x2: "2.196", y2: "4.764" }),
    /* @__PURE__ */ u("line", { x1: "2.914", y1: "1.753", x2: "3.649", y2: "2.764" })
  ] }),
  user: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ u("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ u("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ u("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ u("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ u("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ u("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("path", { d: "m6.75,4.25h3.5c0-.321-.127-.627-.353-.853l-2.295-2.295c-.226-.226-.532-.353-.851-.353v3.5Z", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("polyline", { points: "6.75 .75 6.75 4.25 10.25 4.25" }),
    /* @__PURE__ */ u("path", { d: "m7.603,1.103l2.294,2.294c.226.226.353.532.353.852v5.001c0,1.105-.895,2-2,2H3.75c-1.105,0-2-.895-2-2V2.75C1.75,1.645,2.645.75,3.75.75h3.001c.32,0,.626.127.852.353Z" })
  ] }),
  pointer: /* @__PURE__ */ u("path", { d: "m1.455.814l9.367,3.422c.447.163.434.801-.019.946l-4.258,1.363-1.363,4.258c-.145.454-.782.467-.946.019L.814,1.455c-.146-.399.242-.787.641-.641Z" })
};
function j({ name: e, className: t, ...n }) {
  return /* @__PURE__ */ u(
    "svg",
    {
      viewBox: "0 0 12 12",
      width: "12",
      height: "12",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.5",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
      className: t ? `size-3 shrink-0 ${t}` : "size-3 shrink-0",
      ...n,
      children: Pf[e]
    }
  );
}
const Qr = Ut({});
function xn(e) {
  const t = L(null);
  return t.current === null && (t.current = e()), t.current;
}
const Mf = typeof window < "u", on = Mf ? Wt : B, bn = /* @__PURE__ */ Ut(null);
function Zr(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function wt(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const $e = (e, t, n) => n > t ? t : n < e ? e : n;
function or(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let Tt = () => {
}, De = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (Tt = (e, t, n) => {
  !e && typeof console < "u" && console.warn(or(t, n));
}, De = (e, t, n) => {
  if (!e)
    throw new Error(or(t, n));
});
const Je = {}, Jr = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), es = (e) => typeof e == "object" && e !== null, ts = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function Il(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const Be = /* @__NO_SIDE_EFFECTS__ */ (e) => e, vn = (...e) => e.reduce((t, n) => (i) => n(t(i))), zt = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class Qn {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return Zr(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    wt(this.subscriptions, t);
  }
  notify(t, n, i) {
    const r = this.subscriptions.length;
    if (r)
      if (r === 1)
        this.subscriptions[0](t, n, i);
      else
        for (let o = 0; o < r; o++) {
          const s = this.subscriptions[o];
          s && s(t, n, i);
        }
  }
  getSize() {
    return this.subscriptions.length;
  }
  clear() {
    this.subscriptions.length = 0;
  }
}
const Ae = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, Me = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, Ol = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, ro = /* @__PURE__ */ new Set();
function fi(e, t, n) {
  e || ro.has(t) || (console.warn(or(t, n)), ro.add(t));
}
const Ef = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, Bl = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, Df = 1e-7, Rf = 12;
function Lf(e, t, n, i, r) {
  let o, s, a = 0;
  do
    s = t + (n - t) / 2, o = Bl(s, i, r) - e, o > 0 ? n = s : t = s;
  while (Math.abs(o) > Df && ++a < Rf);
  return s;
}
// @__NO_SIDE_EFFECTS__
function wn(e, t, n, i) {
  if (e === t && n === i)
    return Be;
  const r = (o) => Lf(o, 0, 1, e, n);
  return (o) => o === 0 || o === 1 ? o : Bl(r(o), t, i);
}
const $l = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, ns = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), jl = /* @__PURE__ */ wn(0.33, 1.53, 0.69, 0.99), is = /* @__PURE__ */ ns(jl), zl = /* @__PURE__ */ $l(is), _l = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * is(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), rs = (e) => 1 - Math.sin(Math.acos(e)), Ul = /* @__PURE__ */ ns(rs), Wl = /* @__PURE__ */ $l(rs), Vf = /* @__PURE__ */ wn(0.42, 0, 1, 1), Ff = /* @__PURE__ */ wn(0, 0, 0.58, 1), Hl = /* @__PURE__ */ wn(0.42, 0, 0.58, 1), Gl = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function ql(e, t) {
  return /* @__PURE__ */ Gl(e) ? e[Ef(0, e.length, t)] : e;
}
const Kl = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", so = {
  linear: Be,
  easeIn: Vf,
  easeInOut: Hl,
  easeOut: Ff,
  circIn: rs,
  circInOut: Wl,
  circOut: Ul,
  backIn: is,
  backInOut: zl,
  backOut: jl,
  anticipate: _l
}, If = (e) => typeof e == "string", oo = (e) => {
  if (/* @__PURE__ */ Kl(e)) {
    De(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ wn(t, n, i, r);
  } else if (If(e))
    return De(so[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), so[e];
  return e;
}, Pn = [
  "setup",
  // Compute
  "read",
  // Read
  "resolveKeyframes",
  // Write/Read/Write/Read
  "preUpdate",
  // Compute
  "update",
  // Compute
  "preRender",
  // Compute
  "render",
  // Write
  "postRender"
  // Compute
];
function Of(e) {
  let t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set(), i = !1, r = !1;
  const o = /* @__PURE__ */ new Set();
  let s = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  };
  function a(c) {
    o.has(c) && (n.add(c), e()), c(s);
  }
  const l = {
    /**
     * Schedule a process to run on the next frame.
     */
    schedule: (c, d = !1, f = !1) => {
      const m = f && i ? t : n;
      return d && o.add(c), m.add(c), c;
    },
    /**
     * Cancel the provided callback from running on the next frame.
     */
    cancel: (c) => {
      n.delete(c), o.delete(c);
    },
    /**
     * Execute all schedule callbacks.
     */
    process: (c) => {
      if (s = c, i) {
        r = !0;
        return;
      }
      i = !0;
      const d = t;
      t = n, n = d, t.forEach(a), t.clear(), i = !1, r && (r = !1, l.process(c));
    }
  };
  return l;
}
const Bf = 40;
function Yl(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, o = () => n = !0, s = Pn.reduce((v, T) => (v[T] = Of(o), v), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: d, update: f, preRender: h, render: m, postRender: p } = s, g = () => {
    const v = Je.useManualTiming, T = v ? r.timestamp : performance.now();
    n = !1, v || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(T - r.timestamp, Bf), 1)), r.timestamp = T, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), d.process(r), f.process(r), h.process(r), m.process(r), p.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, x = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: Pn.reduce((v, T) => {
    const D = s[T];
    return v[T] = (P, N = !1, C = !1) => (n || x(), D.schedule(P, N, C)), v;
  }, {}), cancel: (v) => {
    for (let T = 0; T < Pn.length; T++)
      s[Pn[T]].cancel(v);
  }, state: r, steps: s };
}
const { schedule: Y, cancel: et, state: ue, steps: Ci } = /* @__PURE__ */ Yl(typeof requestAnimationFrame < "u" ? requestAnimationFrame : Be, !0);
let jn;
function $f() {
  jn = void 0;
}
const me = {
  now: () => (jn === void 0 && me.set(ue.isProcessing || Je.useManualTiming ? ue.timestamp : performance.now()), jn),
  set: (e) => {
    jn = e, queueMicrotask($f);
  }
}, Ot = (e) => Math.round(e * 1e5) / 1e5, Xl = (e) => (t) => typeof t == "string" && t.startsWith(e), Ql = /* @__PURE__ */ Xl("--"), jf = /* @__PURE__ */ Xl("var(--"), ss = (e) => jf(e) ? zf.test(e.split("/*")[0].trim()) : !1, zf = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function ao(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const Ht = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, an = {
  ...Ht,
  transform: (e) => $e(0, 1, e)
}, Mn = {
  ...Ht,
  default: 1
}, os = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function _f(e) {
  return e == null;
}
const Uf = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, as = (e, t) => (n) => !!(typeof n == "string" && Uf.test(n) && n.startsWith(e) || t && !_f(n) && Object.prototype.hasOwnProperty.call(n, t)), Zl = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, o, s, a] = i.match(os);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(o),
    [n]: parseFloat(s),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, Wf = (e) => $e(0, 255, e), Pi = {
  ...Ht,
  transform: (e) => Math.round(Wf(e))
}, mt = {
  test: /* @__PURE__ */ as("rgb", "red"),
  parse: /* @__PURE__ */ Zl("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + Pi.transform(e) + ", " + Pi.transform(t) + ", " + Pi.transform(n) + ", " + Ot(an.transform(i)) + ")"
};
function Hf(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const ar = {
  test: /* @__PURE__ */ as("#"),
  parse: Hf,
  transform: mt.transform
}, kn = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Xe = /* @__PURE__ */ kn("deg"), He = /* @__PURE__ */ kn("%"), O = /* @__PURE__ */ kn("px"), Gf = /* @__PURE__ */ kn("vh"), qf = /* @__PURE__ */ kn("vw"), lo = {
  ...He,
  parse: (e) => He.parse(e) / 100,
  transform: (e) => He.transform(e * 100)
}, Dt = {
  test: /* @__PURE__ */ as("hsl", "hue"),
  parse: /* @__PURE__ */ Zl("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + He.transform(Ot(t)) + ", " + He.transform(Ot(n)) + ", " + Ot(an.transform(i)) + ")"
}, de = {
  test: (e) => mt.test(e) || ar.test(e) || Dt.test(e),
  parse: (e) => mt.test(e) ? mt.parse(e) : Dt.test(e) ? Dt.parse(e) : ar.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? mt.transform(e) : Dt.transform(e),
  getAnimatableNone: (e) => {
    const t = de.parse(e);
    return t.alpha = 0, de.transform(t);
  }
}, Kf = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, Jl = /* @__PURE__ */ new RegExp(os.source), ec = /* @__PURE__ */ new RegExp(Kf.source, "i");
function Yf(e) {
  return isNaN(e) && typeof e == "string" && (Jl.test(e) || ec.test(e));
}
const tc = "number", nc = "color", Xf = "var", Qf = "var(", co = "${}", Zf = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function Jf(e) {
  const t = e.toString();
  return Jl.test(t) || ec.test(t);
}
function ln(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let o = 0;
  const a = t.replace(Zf, (l) => (de.test(l) ? (i.color.push(o), r.push(nc), n.push(de.parse(l))) : l.startsWith(Qf) ? (i.var.push(o), r.push(Xf), n.push(l)) : (i.number.push(o), r.push(tc), n.push(parseFloat(l))), ++o, co)).split(co);
  return { values: n, split: a, indexes: i, types: r };
}
function eh(e) {
  return ln(e).values;
}
function ic({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let o = 0; o < n; o++)
      if (r += e[o], i[o] !== void 0) {
        const s = t[o];
        s === tc ? r += Ot(i[o]) : s === nc ? r += de.transform(i[o]) : r += i[o];
      }
    return r;
  };
}
function th(e) {
  return ic(ln(e));
}
const nh = (e) => typeof e == "number" ? 0 : de.test(e) ? de.getAnimatableNone(e) : e, ih = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : nh(e);
function rh(e) {
  const t = ln(e);
  return ic(t)(t.values.map((i, r) => ih(i, t.split[r])));
}
const Ee = {
  test: Yf,
  parse: eh,
  createTransformer: th,
  getAnimatableNone: rh
};
function Mi(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function sh({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, o = 0, s = 0;
  if (!t)
    r = o = s = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = Mi(l, a, e + 1 / 3), o = Mi(l, a, e), s = Mi(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(o * 255),
    blue: Math.round(s * 255),
    alpha: i
  };
}
function Zn(e, t) {
  return (n) => n > 0 ? t : e;
}
const X = (e, t, n) => e + (t - e) * n, Ei = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, oh = [ar, mt, Dt], ah = (e) => oh.find((t) => t.test(e));
function uo(e) {
  const t = ah(e);
  if (!t)
    return Tt(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === Dt && (n = sh(n)), n;
}
const fo = (e, t) => {
  const n = uo(e), i = uo(t);
  if (!n || !i)
    return Zn(e, t);
  const r = { ...n };
  return (o) => (r.red = Ei(n.red, i.red, o), r.green = Ei(n.green, i.green, o), r.blue = Ei(n.blue, i.blue, o), r.alpha = X(n.alpha, i.alpha, o), mt.transform(r));
}, lr = /* @__PURE__ */ new Set(["none", "hidden"]);
function lh(e, t) {
  return lr.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function ch(e, t) {
  return (n) => X(e, t, n);
}
function ls(e) {
  return typeof e == "number" ? ch : typeof e == "string" ? ss(e) ? Zn : de.test(e) ? fo : fh : Array.isArray(e) ? rc : typeof e == "object" ? de.test(e) ? fo : uh : Zn;
}
function rc(e, t) {
  const n = [...e], i = n.length, r = e.map((o, s) => ls(o)(o, t[s]));
  return (o) => {
    for (let s = 0; s < i; s++)
      n[s] = r[s](o);
    return n;
  };
}
function uh(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = ls(e[r])(e[r], t[r]));
  return (r) => {
    for (const o in i)
      n[o] = i[o](r);
    return n;
  };
}
function dh(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const o = t.types[r], s = e.indexes[o][i[o]], a = e.values[s] ?? 0;
    n[r] = a, i[o]++;
  }
  return n;
}
const fh = (e, t) => {
  const n = Ee.createTransformer(t), i = ln(e), r = ln(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? lr.has(e) && !r.values.length || lr.has(t) && !i.values.length ? lh(e, t) : vn(rc(dh(i, r), r.values), n) : (Tt(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), Zn(e, t));
}, ho = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function hh(e, t) {
  const n = ho.exec(e);
  if (!n)
    return;
  const i = ho.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], o = parseFloat(n[1]), s = parseFloat(i[1]);
  return (a) => Ot(X(o, s, a)) + r;
}
function cs(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return X(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = hh(e, t);
    if (r)
      return r;
  }
  return ls(e)(e, t);
}
const ph = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => Y.update(t, n),
    stop: () => et(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => ue.isProcessing ? ue.timestamp : me.now()
  };
}, sc = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let o = 0; o < r; o++)
    i += Math.round(e(o / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, us = 2e4;
function ds(e, t = 50, n = us, i) {
  let r = 0, o = e.next(r);
  for (; !o.done && r < n; )
    r += t, o = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function oc(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(ds(i), us);
  return {
    type: "keyframes",
    ease: (o) => i.next(r * o).value / t,
    duration: /* @__PURE__ */ Me(r)
  };
}
const ie = {
  // Default spring physics
  stiffness: 100,
  damping: 10,
  mass: 1,
  velocity: 0,
  // Default duration/bounce-based options
  duration: 800,
  // in ms
  bounce: 0.3,
  visualDuration: 0.3,
  // in seconds
  // Rest thresholds
  restSpeed: {
    granular: 0.01,
    default: 2
  },
  restDelta: {
    granular: 5e-3,
    default: 0.5
  },
  // Limits
  minDuration: 0.01,
  // in seconds
  maxDuration: 10,
  // in seconds
  minDamping: 0.05,
  maxDamping: 1
};
function cr(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const mh = 12;
function gh(e, t, n) {
  let i = n;
  for (let r = 1; r < mh; r++)
    i = i - e(i) / t(i);
  return i;
}
const Di = 1e-3;
function yh({ duration: e = ie.duration, bounce: t = ie.bounce, velocity: n = ie.velocity, mass: i = ie.mass }) {
  let r, o;
  Tt(e <= /* @__PURE__ */ Ae(ie.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let s = 1 - t;
  s = $e(ie.minDamping, ie.maxDamping, s), e = $e(ie.minDuration, ie.maxDuration, /* @__PURE__ */ Me(e)), s < 1 ? (r = (c) => {
    const d = c * s, f = d * e, h = d - n, m = cr(c, s), p = Math.exp(-f);
    return Di - h / m * p;
  }, o = (c) => {
    const f = c * s * e, h = f * n + n, m = s * s * c * c * e, p = Math.exp(-f), g = cr(c * c, s);
    return (-r(c) + Di > 0 ? -1 : 1) * ((h - m) * p) / g;
  }) : (r = (c) => {
    const d = Math.exp(-c * e), f = (c - n) * e + 1;
    return -Di + d * f;
  }, o = (c) => {
    const d = Math.exp(-c * e), f = (n - c) * (e * e);
    return d * f;
  });
  const a = 5 / e, l = gh(r, o, a);
  if (e = /* @__PURE__ */ Ae(e), isNaN(l))
    return {
      stiffness: ie.stiffness,
      damping: ie.damping,
      duration: e
    };
  {
    const c = l * l * i;
    return {
      stiffness: c,
      damping: s * 2 * Math.sqrt(i * c),
      duration: e
    };
  }
}
const ac = ["duration", "bounce"], lc = ["stiffness", "damping", "mass"];
function Jn(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function xh(e) {
  let t = {
    velocity: ie.velocity,
    stiffness: ie.stiffness,
    damping: ie.damping,
    mass: ie.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!Jn(e, lc) && Jn(e, ac))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, o = 2 * $e(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: ie.mass,
        stiffness: r,
        damping: o
      };
    } else {
      const n = yh({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: ie.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function cn(e = ie.visualDuration, t = ie.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], o = { done: !1, value: i }, { stiffness: s, damping: a, mass: l, duration: c, velocity: d, isResolvedFromDuration: f } = xh({
    ...n,
    velocity: -/* @__PURE__ */ Me(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(s * l)), m = /* @__PURE__ */ Me(Math.sqrt(s / l)), p = h * m, g = {
    target: r,
    delta: r - i,
    velocity: d || 0,
    restSpeed: 0,
    restDelta: 0
  }, x = () => {
    const N = Math.abs(g.delta) < 5;
    g.restSpeed = n.restSpeed || (N ? ie.restSpeed.granular : ie.restSpeed.default), g.restDelta = n.restDelta || (N ? ie.restDelta.granular : ie.restDelta.default);
  };
  x();
  let b, w, v;
  if (h < 1) {
    const N = cr(m, h), C = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    v = () => {
      C.A = (g.velocity + p * g.delta) / N, C.sinC = p * C.A + g.delta * N, C.cosC = p * g.delta - C.A * N;
    };
    const M = (k) => {
      k !== C.t && (C.t = k, C.env = Math.exp(-p * k), C.sin = Math.sin(N * k), C.cos = Math.cos(N * k));
    };
    b = (k) => (M(k), g.target - C.env * (C.A * C.sin + g.delta * C.cos)), w = (k) => (M(k), C.env * (C.sinC * C.sin + C.cosC * C.cos));
  } else if (h === 1) {
    b = (C) => g.target - Math.exp(-m * C) * (g.delta + (g.velocity + m * g.delta) * C);
    const N = { C: 0 };
    v = () => {
      N.C = g.velocity + m * g.delta;
    }, w = (C) => Math.exp(-m * C) * (m * N.C * C - g.velocity);
  } else {
    const N = m * Math.sqrt(h * h - 1);
    b = (M) => {
      const k = Math.exp(-p * M), $ = Math.min(N * M, 300);
      return g.target - k * ((g.velocity + p * g.delta) * Math.sinh($) + N * g.delta * Math.cosh($)) / N;
    };
    const C = { P: 0, sinh: 0, cosh: 0 };
    v = () => {
      C.P = (g.velocity + p * g.delta) / N, C.sinh = p * C.P - g.delta * N, C.cosh = p * g.delta - C.P * N;
    }, w = (M) => {
      const k = Math.exp(-p * M), $ = Math.min(N * M, 300);
      return k * (C.sinh * Math.sinh($) + C.cosh * Math.cosh($));
    };
  }
  v();
  const T = !Jn(n, lc) && Jn(n, ac), D = f && c || null, P = {
    calculatedDuration: D,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (N, C) => {
      g.target = N[N.length - 1], g.delta = g.target - N[0], g.velocity = T ? 0 : -/* @__PURE__ */ Me(C), n.restSpeed && n.restDelta || x(), P.calculatedDuration = D, o.done = !1, v();
    },
    velocity: (N) => /* @__PURE__ */ Ae(w(N)),
    next: (N) => {
      const C = b(N);
      if (f)
        o.done = N >= c;
      else {
        const M = /* @__PURE__ */ Ae(w(N));
        o.done = Math.abs(M) <= g.restSpeed && Math.abs(g.target - C) <= g.restDelta;
      }
      return o.value = o.done ? g.target : C, o;
    },
    toString: () => {
      const N = Math.min(ds(P), us), C = sc((M) => P.next(N * M).value, N, 30);
      return N + "ms " + C;
    },
    toTransition: () => {
    }
  };
  return P;
}
cn.applyToOptions = (e) => {
  const t = oc(e, 100, cn);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ Ae(t.duration), e.type = "keyframes", e;
};
function ur({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: o = 500, modifyTarget: s, min: a, max: l, restDelta: c = 0.5, restSpeed: d }) {
  const f = e[0], h = {
    done: !1,
    value: f
  }, m = (N) => N < a || N > l, p = (N) => a === void 0 ? l : l === void 0 || Math.abs(a - N) < Math.abs(l - N) ? a : l;
  let g = n * t;
  const x = f + g, b = s === void 0 ? x : s(x);
  b !== x && (g = b - f);
  const w = (N) => -g * Math.exp(-N / i), v = (N) => {
    const C = w(N);
    h.done = Math.abs(C) <= c, h.value = h.done ? b : b + C;
  };
  let T, D;
  const P = (N) => {
    m(h.value) && (T = N, D = cn({
      keyframes: [h.value, p(h.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -w(N) / i * 1e3,
      damping: r,
      stiffness: o,
      restDelta: c,
      restSpeed: d
    }));
  };
  return P(0), {
    calculatedDuration: null,
    next: (N) => {
      let C = !1;
      return !D && T === void 0 && (C = !0, v(N), P(N)), T !== void 0 && N >= T ? D.next(N - T) : (!C && v(N), h);
    }
  };
}
function bh(e, t, n) {
  const i = [], r = n || Je.mix || cs, o = e.length - 1;
  for (let s = 0; s < o; s++) {
    let a = r(e[s], e[s + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[s] || Be : t;
      a = vn(l, a);
    }
    i.push(a);
  }
  return i;
}
function cc(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const o = e.length;
  if (De(o === t.length, "Both input and output ranges must be the same length", "range-length"), o === 1)
    return () => t[0];
  if (o === 2 && t[0] === t[1])
    return () => t[1];
  const s = e[0] === e[1];
  e[0] > e[o - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = bh(t, i, r), l = a.length, c = (d) => {
    if (s && d < e[0])
      return t[0];
    let f = 0;
    if (l > 1)
      for (; f < e.length - 2 && !(d < e[f + 1]); f++)
        ;
    const h = /* @__PURE__ */ zt(e[f], e[f + 1], d);
    return a[f](h);
  };
  return n ? (d) => c($e(e[0], e[o - 1], d)) : c;
}
function uc(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ zt(0, t, i);
    e.push(X(n, 1, r));
  }
}
function dc(e) {
  const t = [0];
  return uc(t, e.length - 1), t;
}
function vh(e, t) {
  return e.map((n) => n * t);
}
function wh(e, t) {
  return e.map(() => t || Hl).splice(0, e.length - 1);
}
function Rt({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ Gl(i) ? i.map(oo) : oo(i), o = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, d = l === c ? void 0 : (Je.mix || cs)(l, c);
    return {
      calculatedDuration: e,
      next: (f) => (o.value = d ? d(r(e > 0 ? $e(0, 1, f / e) : 1)) : c, o.done = f >= e, o)
    };
  }
  const s = vh(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : dc(t),
    e
  ), a = cc(s, t, {
    ease: Array.isArray(r) ? r : wh(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (o.value = a(l), o.done = l >= e, o)
  };
}
const kh = 5;
function Th(e, t, n) {
  const i = Math.max(t - kh, 0);
  return /* @__PURE__ */ Ol(n - e(i), t - i);
}
function Sh(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : Th((i) => e.next(i).value, t, e.next(t).value);
}
const Nh = (e) => e !== null;
function hi(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const o = e.filter(Nh), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : o.length - 1;
  return !a || i === void 0 ? o[a] : i;
}
const Ah = {
  decay: ur,
  inertia: ur,
  tween: Rt,
  keyframes: Rt,
  spring: cn
};
function fc(e) {
  typeof e.type == "string" && (e.type = Ah[e.type]);
}
function hc(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: me.now(),
    frameTimestamp: ue.timestamp,
    frameIsProcessing: ue.isProcessing
  };
}
function pc(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...hc("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function Ch(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...hc("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class fs {
  constructor() {
    this.isResolved = !1;
  }
  get finished() {
    return this._finished || (this._finished = this.isResolved ? Promise.resolve() : new Promise((t) => {
      this._resolve = t;
    })), this._finished;
  }
  updateFinished() {
    this._finished = this._resolve = void 0, this.isResolved = !1;
  }
  notifyFinished() {
    this.isResolved = !0, this._resolve?.();
  }
  /**
   * Allows the animation to be awaited.
   *
   * @deprecated Use `finished` instead.
   */
  then(t, n) {
    return this.finished.then(t, n);
  }
}
const Ph = (e) => e / 100;
class ei extends fs {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== me.now() && this.tick(me.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), pc(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    fc(t);
    const { type: n = Rt, repeat: i = 0, repeatDelay: r = 0, repeatType: o, velocity: s = 0 } = t;
    let { keyframes: a } = t;
    const l = n || Rt;
    process.env.NODE_ENV !== "production" && l !== Rt && De(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== Rt && typeof a[0] != "number" && (this.mixKeyframes = vn(Ph, cs(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    o === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -s
    })), c.calculatedDuration === null && (c.calculatedDuration = ds(c));
    const { calculatedDuration: d } = c;
    this.calculatedDuration = d, this.resolvedDuration = d + r, this.totalDuration = this.resolvedDuration * (i + 1) - r, this.generator = c;
  }
  updateTime(t) {
    const n = Math.round(t - this.startTime) * this.playbackSpeed;
    this.holdTime !== null ? this.currentTime = this.holdTime : this.currentTime = n;
  }
  tick(t, n = !1) {
    const { generator: i, totalDuration: r, mixKeyframes: o, mirroredGenerator: s, resolvedDuration: a, calculatedDuration: l } = this;
    if (this.startTime === null)
      return i.next(0);
    const { delay: c = 0, keyframes: d, repeat: f, repeatType: h, repeatDelay: m, type: p, onUpdate: g, finalKeyframe: x } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const b = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), w = this.playbackSpeed >= 0 ? b < 0 : b > r;
    this.currentTime = Math.max(b, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let v = this.currentTime, T = i;
    if (f) {
      const C = Math.min(this.currentTime, r) / a;
      let M = Math.floor(C), k = C % 1;
      !k && C >= 1 && (k = 1), k === 1 && M--, M = Math.min(M, f + 1), M % 2 && (h === "reverse" ? (k = 1 - k, m && (k -= m / a)) : h === "mirror" && (T = s)), v = $e(0, 1, k) * a;
    }
    let D;
    w ? (this.delayState.value = d[0], D = this.delayState) : D = T.next(v), o && !w && (D.value = o(D.value));
    let { done: P } = D;
    !w && l !== null && (P = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const N = this.holdTime === null && (this.state === "finished" || this.state === "running" && P);
    return N && p !== ur && (D.value = hi(d, this.options, x, this.speed)), g && g(D.value), N && this.finish(), D;
  }
  /**
   * Allows the returned animation to be awaited or promise-chained. Currently
   * resolves when the animation finishes at all but in a future update could/should
   * reject if its cancels.
   */
  then(t, n) {
    return this.finished.then(t, n);
  }
  get duration() {
    return /* @__PURE__ */ Me(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Me(t);
  }
  get time() {
    return /* @__PURE__ */ Me(this.currentTime);
  }
  set time(t) {
    t = /* @__PURE__ */ Ae(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return Sh(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(me.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ Me(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = ph, startTime: n } = this.options;
    this.driver || (this.driver = t((r) => this.tick(r))), this.options.onPlay?.();
    const i = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = i) : this.holdTime !== null ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = n ?? i), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(me.now()), this.holdTime = this.currentTime;
  }
  complete() {
    this.state !== "running" && this.play(), this.state = "finished", this.holdTime = null;
  }
  finish() {
    this.notifyFinished(), this.teardown(), this.state = "finished", this.options.onComplete?.();
  }
  cancel() {
    this.holdTime = null, this.startTime = 0, this.tick(0), this.teardown(), this.options.onCancel?.();
  }
  teardown() {
    this.state = "idle", this.stopDriver(), this.startTime = this.holdTime = null;
  }
  stopDriver() {
    this.driver && (this.driver.stop(), this.driver = void 0);
  }
  sample(t) {
    return this.startTime = 0, this.tick(t, !0);
  }
  attachTimeline(t) {
    return this.options.allowFlatten && (this.options.type = "keyframes", this.options.ease = "linear", this.initAnimation()), this.driver?.stop(), t.observe(this);
  }
}
const Mh = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function Eh(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(os) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let o = Mh.has(t) ? 1 : 0;
  return i !== n && (o *= 100), t + "(" + o + r + ")";
}
const Dh = /\b([a-z-]*)\(.*?\)/gu, dr = {
  ...Ee,
  getAnimatableNone: (e) => {
    const t = e.match(Dh);
    return t ? t.map(Eh).join(" ") : e;
  }
}, fr = {
  ...Ee,
  getAnimatableNone: (e) => {
    const t = Ee.parse(e);
    return Ee.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, po = {
  ...Ht,
  transform: Math.round
}, hr = {
  rotate: Xe,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: Xe,
  rotateX: Xe,
  rotateY: Xe,
  rotateZ: Xe,
  scale: Mn,
  scaleX: Mn,
  scaleY: Mn,
  scaleZ: Mn,
  skew: Xe,
  skewX: Xe,
  skewY: Xe,
  distance: O,
  translateX: O,
  translateY: O,
  translateZ: O,
  x: O,
  y: O,
  z: O,
  perspective: O,
  transformPerspective: O,
  opacity: an,
  originX: lo,
  originY: lo,
  originZ: O
}, Ge = {
  // Border props
  borderWidth: O,
  borderTopWidth: O,
  borderRightWidth: O,
  borderBottomWidth: O,
  borderLeftWidth: O,
  borderRadius: O,
  borderTopLeftRadius: O,
  borderTopRightRadius: O,
  borderBottomRightRadius: O,
  borderBottomLeftRadius: O,
  // Positioning props
  width: O,
  maxWidth: O,
  height: O,
  maxHeight: O,
  top: O,
  right: O,
  bottom: O,
  left: O,
  inset: O,
  insetBlock: O,
  insetBlockStart: O,
  insetBlockEnd: O,
  insetInline: O,
  insetInlineStart: O,
  insetInlineEnd: O,
  // Spacing props
  padding: O,
  paddingTop: O,
  paddingRight: O,
  paddingBottom: O,
  paddingLeft: O,
  paddingBlock: O,
  paddingBlockStart: O,
  paddingBlockEnd: O,
  paddingInline: O,
  paddingInlineStart: O,
  paddingInlineEnd: O,
  margin: O,
  marginTop: O,
  marginRight: O,
  marginBottom: O,
  marginLeft: O,
  marginBlock: O,
  marginBlockStart: O,
  marginBlockEnd: O,
  marginInline: O,
  marginInlineStart: O,
  marginInlineEnd: O,
  // Typography
  fontSize: O,
  // Misc
  backgroundPositionX: O,
  backgroundPositionY: O,
  ...hr,
  zIndex: po,
  // SVG
  fillOpacity: an,
  strokeOpacity: an,
  numOctaves: po
}, Rh = {
  ...Ge,
  // Color props
  color: de,
  backgroundColor: de,
  outlineColor: de,
  fill: de,
  stroke: de,
  // Border props
  borderColor: de,
  borderTopColor: de,
  borderRightColor: de,
  borderBottomColor: de,
  borderLeftColor: de,
  filter: dr,
  WebkitFilter: dr,
  mask: fr,
  WebkitMask: fr
}, mc = (e) => Rh[e], Lh = /* @__PURE__ */ new Set([dr, fr]);
function hs(e, t) {
  let n = mc(e);
  return Lh.has(n) || (n = Ee), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function Vh(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const gt = (e) => e * 180 / Math.PI, pr = (e) => {
  const t = gt(Math.atan2(e[1], e[0]));
  return mr(t);
}, Fh = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: pr,
  rotateZ: pr,
  skewX: (e) => gt(Math.atan(e[1])),
  skewY: (e) => gt(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, mr = (e) => (e = e % 360, e < 0 && (e += 360), e), mo = pr, go = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), yo = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), Ih = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: go,
  scaleY: yo,
  scale: (e) => (go(e) + yo(e)) / 2,
  rotateX: (e) => mr(gt(Math.atan2(e[6], e[5]))),
  rotateY: (e) => mr(gt(Math.atan2(-e[2], e[0]))),
  rotateZ: mo,
  rotate: mo,
  skewX: (e) => gt(Math.atan(e[4])),
  skewY: (e) => gt(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function gr(e) {
  return e.includes("scale") ? 1 : 0;
}
function yr(e, t) {
  if (!e || e === "none")
    return gr(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = Ih, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = Fh, r = a;
  }
  if (!r)
    return gr(t);
  const o = i[t], s = r[1].split(",").map(Oh);
  return typeof o == "function" ? o(s) : s[o];
}
const gc = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return yr(n, t);
};
function Oh(e) {
  return parseFloat(e.trim());
}
const ct = [
  "transformPerspective",
  "x",
  "y",
  "z",
  "translateX",
  "translateY",
  "translateZ",
  "scale",
  "scaleX",
  "scaleY",
  "rotate",
  "rotateX",
  "rotateY",
  "rotateZ",
  "skew",
  "skewX",
  "skewY"
], it = /* @__PURE__ */ new Set([...ct, "pathRotation"]), xo = (e) => e === Ht || e === O, Bh = /* @__PURE__ */ new Set(["x", "y", "z"]), $h = ct.filter((e) => !Bh.has(e));
function jh(e) {
  const t = [];
  return $h.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), o = n.startsWith("scale") ? 1 : 0;
      if (r === o)
        return;
      t.push([n, r]), i.set(o);
    }
  }), t;
}
const zh = /* @__PURE__ */ new Set(["bottom", "right"]);
function bo(e, t, n, i, r, o) {
  const s = parseFloat(e);
  if (!isNaN(s))
    return s;
  const { min: a, max: l } = t()[n], c = l - a;
  return o === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const yt = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => bo(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => bo(e, r, "y", t, n, i),
  top: ({ top: e }) => parseFloat(e),
  left: ({ left: e }) => parseFloat(e),
  bottom: ({ top: e }, t) => {
    const { y: n } = t();
    return parseFloat(e) + (n.max - n.min);
  },
  right: ({ left: e }, t) => {
    const { x: n } = t();
    return parseFloat(e) + (n.max - n.min);
  },
  // Transform
  x: ({ transform: e }) => yr(e, "x"),
  y: ({ transform: e }) => yr(e, "y")
};
yt.translateX = yt.x;
yt.translateY = yt.y;
const xt = /* @__PURE__ */ new Set();
let xr = !1, br = !1, vr = !1;
function yc() {
  if (br) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    xt.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), zh.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const o = jh(r);
      o.length && (i.set(r, o), r.render());
    }), e.forEach((r) => r.measureInitialState()), t.forEach((r) => {
      r.render();
      const o = i.get(r);
      o && o.forEach(([s, a]) => {
        r.getValue(s)?.set(a);
      });
    }), e.forEach((r) => r.measureEndState()), e.forEach((r) => {
      r.suspendedScrollY !== void 0 && window.scrollTo(0, r.suspendedScrollY);
    });
  }
  br = !1, xr = !1, xt.forEach((e) => e.complete(vr)), xt.clear();
}
function xc() {
  xt.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (br = !0);
  });
}
function _h() {
  vr = !0, xc(), yc(), vr = !1;
}
function Uh(e, t, n) {
  if (typeof e == "string") {
    if (Jr(e) || ts(e))
      return parseFloat(e);
    if (!Ee.test(e) && Ee.test(n))
      return hs(t, n);
  }
  return e ?? void 0;
}
class ps {
  constructor(t, n, i, r, o, s = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = o, this.isAsync = s;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (xt.add(this), xr || (xr = !0, Y.read(xc), Y.resolveKeyframes(yc))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const o = r?.get(), s = t[t.length - 1];
      if (o !== void 0)
        t[0] = o;
      else if (i && n) {
        const a = Uh(i.readValue(n, s), n, s);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = s), r && o === void 0 && r.set(t[0]);
    }
    Vh(t);
  }
  setFinalKeyframe() {
  }
  measureInitialState() {
  }
  renderEndStyles() {
  }
  measureEndState() {
  }
  complete(t = !1) {
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), xt.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (xt.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const ms = (e) => e.startsWith("--");
function bc(e, t, n) {
  ms(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const Wh = {};
function vc(e, t) {
  const n = /* @__PURE__ */ Il(e);
  return () => Wh[t] ?? n();
}
const Hh = /* @__PURE__ */ vc(() => window.ScrollTimeline !== void 0, "scrollTimeline"), wc = /* @__PURE__ */ vc(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), Jt = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, vo = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ Jt([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ Jt([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ Jt([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ Jt([0.33, 1.53, 0.69, 0.99])
};
function kc(e, t) {
  if (e)
    return typeof e == "function" ? wc() ? sc(e, t) : "ease-out" : /* @__PURE__ */ Kl(e) ? Jt(e) : Array.isArray(e) ? e.map((n) => kc(n, t) || vo.easeOut) : vo[e];
}
function Gh(e, t, n, { delay: i = 0, duration: r = 300, repeat: o = 0, repeatType: s = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const d = {
    [t]: n
  };
  l && (d.offset = l);
  const f = kc(a, r);
  Array.isArray(f) && (d.easing = f);
  const h = {
    delay: i,
    duration: r,
    easing: Array.isArray(f) ? "linear" : f,
    fill: "both",
    iterations: o + 1,
    direction: s === "reverse" ? "alternate" : "normal"
  };
  return c && (h.pseudoElement = c), e.animate(d, h);
}
function gs(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function qh({ type: e, ...t }) {
  return gs(e) && wc() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class Tc extends fs {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: o, allowFlatten: s = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!o, this.allowFlatten = s, this.options = t, De(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = qh(t);
    this.animation = Gh(n, i, r, c, o), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !o) {
        const d = hi(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(d), bc(n, i, d), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, pc(this, t, c);
  }
  play() {
    this.isStopped || (this.manualStartTime = null, this.animation.play(), this.state === "finished" && this.updateFinished());
  }
  pause() {
    this.animation.pause();
  }
  complete() {
    this.animation.finish?.();
  }
  cancel() {
    try {
      this.animation.cancel();
    } catch {
    }
  }
  stop() {
    if (this.isStopped)
      return;
    this.isStopped = !0;
    const { state: t } = this;
    t === "idle" || t === "finished" || (this.updateMotionValue ? this.updateMotionValue() : this.commitStyles(), this.isPseudoElement || this.cancel());
  }
  /**
   * WAAPI doesn't natively have any interruption capabilities.
   *
   * In this method, we commit styles back to the DOM before cancelling
   * the animation.
   *
   * This is designed to be overridden by NativeAnimationExtended, which
   * will create a renderless JS animation and sample it twice to calculate
   * its current value, "previous" value, and therefore allow
   * Motion to also correctly calculate velocity for any subsequent animation
   * while deferring the commit until the next animation frame.
   */
  commitStyles() {
    const t = this.options?.element;
    !this.isPseudoElement && t?.isConnected && this.animation.commitStyles?.();
  }
  get duration() {
    const t = this.animation.effect?.getComputedTiming?.().duration || 0;
    return /* @__PURE__ */ Me(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Me(t);
  }
  get time() {
    return /* @__PURE__ */ Me(Number(this.animation.currentTime) || 0);
  }
  set time(t) {
    const n = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ Ae(t), n && this.animation.pause();
  }
  /**
   * The playback speed of the animation.
   * 1 = normal speed, 2 = double speed, 0.5 = half speed.
   */
  get speed() {
    return this.animation.playbackRate;
  }
  set speed(t) {
    t < 0 && (this.finishedTime = null), this.animation.playbackRate = t;
  }
  get state() {
    return this.finishedTime !== null ? "finished" : this.animation.playState;
  }
  get startTime() {
    return this.manualStartTime ?? Number(this.animation.startTime);
  }
  set startTime(t) {
    this.manualStartTime = this.animation.startTime = t;
  }
  /**
   * Attaches a timeline to the animation, for instance the `ScrollTimeline`.
   */
  attachTimeline({ timeline: t, rangeStart: n, rangeEnd: i, observe: r }) {
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && Hh() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), Be) : r(this);
  }
}
const Sc = {
  anticipate: _l,
  backInOut: zl,
  circInOut: Wl
};
function Kh(e) {
  return e in Sc;
}
function Yh(e) {
  typeof e.ease == "string" && Kh(e.ease) && (e.ease = Sc[e.ease]);
}
const Ri = 10;
class Xh extends Tc {
  constructor(t) {
    Yh(t), fc(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
  }
  /**
   * WAAPI doesn't natively have any interruption capabilities.
   *
   * Rather than read committed styles back out of the DOM, we can
   * create a renderless JS animation and sample it twice to calculate
   * its current value, "previous" value, and therefore allow
   * Motion to calculate velocity for any subsequent animation.
   */
  updateMotionValue(t) {
    const { motionValue: n, onUpdate: i, onComplete: r, element: o, ...s } = this.options;
    if (!n)
      return;
    if (t !== void 0) {
      n.set(t);
      return;
    }
    const a = new ei({
      ...s,
      autoplay: !1
    }), l = Math.max(Ri, me.now() - this.startTime), c = $e(0, Ri, l - Ri), d = a.sample(l).value, { name: f } = this.options;
    o && f && bc(o, f, d), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, d, c), a.stop();
  }
}
const wo = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(Ee.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function Qh(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function Zh(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const o = e[e.length - 1], s = wo(r, t), a = wo(o, t);
  return !s || !a ? (s !== a && Tt(!1, `You are trying to animate ${t} from "${r}" to "${o}". "${s ? o : r}" is not an animatable value.`, "value-not-animatable"), !1) : Qh(e) || (n === "spring" || gs(n)) && i;
}
function wr(e) {
  e.duration = 0, e.type = "keyframes";
}
const kr = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), Jh = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function ep(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && Jh.test(e[t]))
      return !0;
  return !1;
}
const ko = /* @__PURE__ */ new Set([
  "color",
  "backgroundColor",
  "outlineColor",
  "fill",
  "stroke",
  "borderColor",
  "borderTopColor",
  "borderRightColor",
  "borderBottomColor",
  "borderLeftColor"
]), tp = /* @__PURE__ */ Il(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function np(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: o, type: s, keyframes: a } = e;
  if (!n || !(kr.has(n) || ko.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: d } = t.owner.getProps();
  return tp() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (kr.has(n) || ko.has(n) && ep(a)) && (n !== "transform" || !d) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && o !== 0 && s !== "inertia";
}
const ip = 40;
class rp extends fs {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = me.now();
    const { keyframes: n, name: i, motionValue: r, element: o } = t, s = t;
    s.autoplay ?? (s.autoplay = !0), s.delay ?? (s.delay = 0), s.type ?? (s.type = "keyframes"), s.repeat ?? (s.repeat = 0), s.repeatDelay ?? (s.repeatDelay = 0), s.repeatType ?? (s.repeatType = "loop");
    const a = o?.KeyframeResolver || ps;
    this.keyframeResolver = new a(n, (l, c, d) => this.onKeyframesResolved(l, c, s, !d), i, r, o), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: o, type: s, velocity: a, delay: l, isHandoff: c, onUpdate: d } = i;
    this.resolvedAt = me.now();
    let f = !0;
    Zh(t, o, s, a) || (f = !1, (Je.instantAnimations || !l) && d?.(hi(t, i, n)), t[0] = t[t.length - 1], wr(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > ip ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: m } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      m?.(), this.notifyFinished();
    };
    const p = f && !c && np(i);
    let g;
    if (p) {
      i.element = i.motionValue?.owner?.current;
      try {
        g = new Xh(i);
      } catch {
        g = new ei(i);
      }
    } else
      g = new ei(i);
    this.pendingTimeline && (this.stopTimeline = g.attachTimeline(this.pendingTimeline), this.pendingTimeline = void 0), this._animation = g;
  }
  get finished() {
    return this._animation ? this._animation.finished : super.finished;
  }
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
  get animation() {
    return this._animation || (this.keyframeResolver?.resume(), _h()), this._animation;
  }
  get duration() {
    return this.animation.duration;
  }
  get iterationDuration() {
    return this.animation.iterationDuration;
  }
  get time() {
    return this.animation.time;
  }
  set time(t) {
    this.animation.time = t;
  }
  get speed() {
    return this.animation.speed;
  }
  get state() {
    return this.animation.state;
  }
  set speed(t) {
    this.animation.speed = t;
  }
  get startTime() {
    return this.animation.startTime;
  }
  attachTimeline(t) {
    return this._animation ? this.stopTimeline = this.animation.attachTimeline(t) : this.pendingTimeline = t, () => this.stop();
  }
  play() {
    this.animation.play();
  }
  pause() {
    this.animation.pause();
  }
  complete() {
    this.animation.complete();
  }
  cancel() {
    this._animation && this.animation.cancel(), this.keyframeResolver?.cancel();
  }
}
class sp {
  constructor(t) {
    this.stop = () => this.runAll("stop"), this.animations = t.filter(Boolean);
  }
  get finished() {
    return Promise.all(this.animations.map((t) => t.finished));
  }
  /**
   * TODO: Filter out cancelled or stopped animations before returning
   */
  getAll(t) {
    return this.animations[0][t];
  }
  setAll(t, n) {
    for (let i = 0; i < this.animations.length; i++)
      this.animations[i][t] = n;
  }
  attachTimeline(t) {
    const n = this.animations.map((i) => i.attachTimeline(t));
    return () => {
      n.forEach((i, r) => {
        i && i(), this.animations[r].stop();
      });
    };
  }
  get time() {
    return this.getAll("time");
  }
  set time(t) {
    this.setAll("time", t);
  }
  get speed() {
    return this.getAll("speed");
  }
  set speed(t) {
    this.setAll("speed", t);
  }
  get state() {
    return this.getAll("state");
  }
  get startTime() {
    return this.getAll("startTime");
  }
  get duration() {
    return To(this.animations, "duration");
  }
  get iterationDuration() {
    return To(this.animations, "iterationDuration");
  }
  runAll(t) {
    this.animations.forEach((n) => n[t]());
  }
  play() {
    this.runAll("play");
  }
  pause() {
    this.runAll("pause");
  }
  cancel() {
    this.runAll("cancel");
  }
  complete() {
    this.runAll("complete");
  }
}
function To(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class op extends sp {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function Nc(e, t, n, i = 0, r = 1) {
  const o = Array.from(e).sort((c, d) => c.sortNodePosition(d)).indexOf(t), s = e.size, a = (s - 1) * i;
  return typeof n == "function" ? n(o, s) : r === 1 ? o * i : a - o * i;
}
const So = 30, ap = (e) => !isNaN(parseFloat(e)), en = {
  current: void 0
};
class tn {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(t, n = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (i) => {
      const r = me.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const o of this.dependents)
          o.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = me.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = ap(this.current));
  }
  setPrevFrameValue(t = this.current) {
    this.prevFrameValue = t, this.prevUpdatedAt = this.updatedAt;
  }
  /**
   * Adds a function that will be notified when the `MotionValue` is updated.
   *
   * It returns a function that, when called, will cancel the subscription.
   *
   * When calling `onChange` inside a React component, it should be wrapped with the
   * `useEffect` hook. As it returns an unsubscribe function, this should be returned
   * from the `useEffect` function to ensure you don't add duplicate subscribers..
   *
   * ```jsx
   * export const MyComponent = () => {
   *   const x = useMotionValue(0)
   *   const y = useMotionValue(0)
   *   const opacity = useMotionValue(1)
   *
   *   useEffect(() => {
   *     function updateOpacity() {
   *       const maxXY = Math.max(x.get(), y.get())
   *       const newOpacity = transform(maxXY, [0, 100], [1, 0])
   *       opacity.set(newOpacity)
   *     }
   *
   *     const unsubscribeX = x.on("change", updateOpacity)
   *     const unsubscribeY = y.on("change", updateOpacity)
   *
   *     return () => {
   *       unsubscribeX()
   *       unsubscribeY()
   *     }
   *   }, [])
   *
   *   return <motion.div style={{ x }} />
   * }
   * ```
   *
   * @param subscriber - A function that receives the latest value.
   * @returns A function that, when called, will cancel this subscription.
   *
   * @deprecated
   */
  onChange(t) {
    return process.env.NODE_ENV !== "production" && fi(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new Qn())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new Qn(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
      this.changeSubscriber === t ? this.changeSubscriber = void 0 : n.change?.remove(t), this.stopIfUnobserved();
    };
  }
  /**
   * If we have no more change listeners by the start
   * of the next frame, stop active animations.
   */
  stopIfUnobserved() {
    Y.read(() => {
      !this.changeSubscriber && !this.events.change?.getSize() && this.stop();
    });
  }
  clearListeners() {
    this.changeSubscriber = void 0;
    for (const t in this.events)
      this.events[t].clear();
  }
  /**
   * Attaches a passive effect to the `MotionValue`.
   */
  attach(t, n) {
    this.passiveEffect = t, this.stopPassiveEffect = n;
  }
  /**
   * Sets the state of the `MotionValue`.
   *
   * @remarks
   *
   * ```jsx
   * const x = useMotionValue(0)
   * x.set(10)
   * ```
   *
   * @param latest - Latest value to set.
   * @param render - Whether to notify render subscribers. Defaults to `true`
   *
   * @public
   */
  set(t) {
    this.passiveEffect ? this.passiveEffect(t, this.updateAndNotify) : this.updateAndNotify(t);
  }
  setWithVelocity(t, n, i) {
    this.set(n), this.prev = void 0, this.prevFrameValue = t, this.prevUpdatedAt = this.updatedAt - i;
  }
  /**
   * Set the state of the `MotionValue`, stopping any active animations,
   * effects, and resets velocity to `0`.
   */
  jump(t, n = !0) {
    this.updateAndNotify(t), this.prev = t, this.prevUpdatedAt = this.prevFrameValue = void 0, n && this.stop(), this.stopPassiveEffect && this.stopPassiveEffect();
  }
  dirty() {
    this.notifyChange();
  }
  notifyChange() {
    const { current: t, changeSubscriber: n } = this;
    n ? n(t) : this.events.change?.notify(t);
  }
  addDependent(t) {
    this.dependents || (this.dependents = /* @__PURE__ */ new Set()), this.dependents.add(t);
  }
  removeDependent(t) {
    this.dependents && this.dependents.delete(t);
  }
  /**
   * Returns the latest state of `MotionValue`
   *
   * @returns - The latest state of `MotionValue`
   *
   * @public
   */
  get() {
    return en.current && en.current.push(this), this.current;
  }
  /**
   * @public
   */
  getPrevious() {
    return this.prev;
  }
  /**
   * Returns the latest velocity of `MotionValue`
   *
   * @returns - The latest velocity of `MotionValue`. Returns `0` if the state is non-numerical.
   *
   * @public
   */
  getVelocity() {
    const t = me.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > So)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, So);
    return /* @__PURE__ */ Ol(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
  }
  /**
   * Registers a new animation to control this `MotionValue`. Only one
   * animation can drive a `MotionValue` at one time.
   *
   * ```jsx
   * value.start()
   * ```
   *
   * @param animation - A function that starts the provided animation
   */
  start(t) {
    return this.stop(), new Promise((n) => {
      this.hasAnimated = !0;
      let i = !1, r;
      r = t(() => {
        i = !0, this.events.animationComplete?.notify(), this.animation === r && this.clearAnimation(), n();
      }), i || (this.animation = r), this.events.animationStart?.notify();
    });
  }
  /**
   * Stop the currently active animation.
   *
   * @public
   */
  stop() {
    this.animation && (this.animation.stop(), this.events.animationCancel && this.events.animationCancel.notify()), this.clearAnimation();
  }
  /**
   * Returns `true` if this value is currently animating.
   *
   * @public
   */
  isAnimating() {
    return !!this.animation;
  }
  clearAnimation() {
    this.animation = void 0;
  }
  /**
   * Destroy and clean up subscribers to this `MotionValue`.
   *
   * The `MotionValue` hooks like `useMotionValue` and `useTransform` automatically
   * handle the lifecycle of the returned `MotionValue`, so this method is only necessary if you've manually
   * created a `MotionValue` via the `motionValue` function.
   *
   * @public
   */
  destroy() {
    this.dependents?.clear(), this.events.destroy?.notify(), this.clearListeners(), this.stop(), this.stopPassiveEffect && this.stopPassiveEffect();
  }
}
function tt(e, t) {
  return new tn(e, t);
}
function Ac(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function ys(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Ac(n, e) : n;
}
const lp = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, cp = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), up = {
  type: "keyframes",
  duration: 0.8
}, dp = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, fp = (e, { keyframes: t }) => t.length > 2 ? up : it.has(e) ? e.startsWith("scale") ? cp(t[1]) : lp : dp, hp = /* @__PURE__ */ new Set([
  "when",
  "delay",
  "delayChildren",
  "staggerChildren",
  "staggerDirection",
  "repeat",
  "repeatType",
  "repeatDelay",
  "from",
  "elapsed"
]);
function pp(e) {
  for (const t in e)
    if (!hp.has(t))
      return !0;
  return !1;
}
const pi = (e, t, n, i = {}, r, o) => (s) => {
  const a = ys(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ Ae(l);
  const d = {
    keyframes: Array.isArray(n) ? n : [null, n],
    ease: "easeOut",
    velocity: t.getVelocity(),
    ...a,
    delay: -c,
    onUpdate: (h) => {
      t.set(h), a.onUpdate && a.onUpdate(h);
    },
    onComplete: () => {
      s(), a.onComplete && a.onComplete();
    },
    name: e,
    motionValue: t,
    element: o ? void 0 : r
  };
  pp(a) || Object.assign(d, fp(e, d)), d.duration && (d.duration = /* @__PURE__ */ Ae(d.duration)), d.repeatDelay && (d.repeatDelay = /* @__PURE__ */ Ae(d.repeatDelay)), d.from !== void 0 && (d.keyframes[0] = d.from);
  let f = !1;
  if ((d.type === !1 || d.duration === 0 && !d.repeatDelay) && (wr(d), d.delay === 0 && (f = !0)), (Je.instantAnimations || Je.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (f = !0, wr(d), d.delay = 0), d.allowFlatten = !a.type && !a.ease, f && !o && t.get() !== void 0) {
    const h = hi(d.keyframes, a);
    if (h !== void 0) {
      Y.update(() => {
        d.onUpdate(h), d.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new ei(d) : new rp(d);
}, mp = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function gp(e) {
  const t = mp.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const yp = 4;
function Cc(e, t, n = 1) {
  De(n <= yp, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = gp(e);
  if (!i)
    return;
  const o = window.getComputedStyle(t).getPropertyValue(i);
  if (o) {
    const s = o.trim();
    return Jr(s) ? parseFloat(s) : s;
  }
  return ss(r) ? Cc(r, t, n + 1) : r;
}
function No(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function xs(e, t, n, i) {
  if (typeof t == "function") {
    const [r, o] = No(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, o] = No(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  return t;
}
function bt(e, t, n) {
  const i = e.getProps();
  return xs(i, t, n !== void 0 ? n : i.custom, e);
}
const bs = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...ct
]), Tr = (e) => Array.isArray(e);
function xp(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, tt(n));
}
function bp(e) {
  return Tr(e) ? e[e.length - 1] || 0 : e;
}
function vp(e, t) {
  const n = bt(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...o } = n || {};
  o = { ...o, ...i };
  for (const s in o) {
    const a = bp(o[s]);
    xp(e, s, a);
  }
}
const fe = (e) => !!(e && e.getVelocity);
function wp(e) {
  return !!(fe(e) && e.add);
}
function Sr(e, t) {
  const n = e.getValue("willChange");
  if (wp(n))
    return n.add(t);
  if (!n && Je.WillChange) {
    const i = new Je.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function Tn(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const kp = "framerAppearId", Pc = "data-" + Tn(kp);
function Mc(e) {
  return e.props[Pc];
}
const Tp = typeof window < "u";
function Sp({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function Ec(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: o, transitionEnd: s, ...a } = t;
  const l = e.getDefaultTransition();
  o = o ? Ac(o, l) : l;
  const c = o?.reduceMotion, d = o?.skipAnimations;
  i && (o = i);
  const f = [], h = r && e.animationState && e.animationState.getState()[r], m = o?.path;
  m && m.animateVisualElement(e, a, o, n, f);
  for (const p in a) {
    const g = e.getValue(p, e.latestValues[p] ?? null), x = a[p];
    if (x === void 0 || h && Sp(h, p))
      continue;
    const b = {
      delay: n,
      ...ys(o || {}, p)
    };
    d && (b.skipAnimations = !0);
    const w = g.get();
    if (w !== void 0 && !g.isAnimating() && !Array.isArray(x) && x === w && !b.velocity) {
      Y.update(() => g.set(x));
      continue;
    }
    let v = !1;
    if (Tp && window.MotionHandoffAnimation) {
      const P = Mc(e);
      if (P) {
        const N = window.MotionHandoffAnimation(P, p, Y);
        N !== null && (b.startTime = N, v = !0);
      }
    }
    Sr(e, p);
    const T = c ?? e.shouldReduceMotion;
    g.start(pi(p, g, x, T && bs.has(p) ? { type: !1 } : b, e, v));
    const D = g.animation;
    D && f.push(D);
  }
  if (s) {
    const p = () => Y.update(() => {
      s && vp(e, s);
    });
    f.length ? Promise.all(f).then(p) : p();
  }
  return f;
}
function Nr(e, t, n = {}) {
  const i = bt(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const o = i ? () => Promise.all(Ec(e, i, n)) : () => Promise.resolve(), s = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: d, staggerDirection: f } = r;
    return Np(e, t, l, c, d, f, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [o, s] : [s, o];
    return l().then(() => c());
  } else
    return Promise.all([o(), s(n.delay)]);
}
function Np(e, t, n = 0, i = 0, r = 0, o = 1, s) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(Nr(l, t, {
      ...s,
      delay: n + (typeof i == "function" ? 0 : i) + Nc(e.variantChildren, l, i, r, o)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function Ap(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((o) => Nr(e, o, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = Nr(e, t, n);
  else {
    const r = typeof t == "function" ? bt(e, t, n.custom) : t;
    i = Promise.all(Ec(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const Cp = {
  test: (e) => e === "auto",
  parse: (e) => e
}, Pp = (e) => (t) => t.test(e), Mp = [Ht, O, He, Xe, qf, Gf, Cp], Ao = (e) => Mp.find(Pp(e));
function Ep(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || ts(e) : !0;
}
const Dp = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function Rp(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const o = e[i];
    typeof o == "string" && !Dp.has(o) && Jf(o) && (r = e[i]), i++;
  }
  if (r && n)
    for (const o of t)
      e[o] !== r && (e[o] = hs(n, r));
}
class Dc extends ps {
  constructor(t, n, i, r, o) {
    super(t, n, i, r, o, !0);
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, element: n, name: i } = this;
    if (!n || !n.current)
      return;
    super.readKeyframes();
    for (let d = 0; d < t.length; d++) {
      let f = t[d];
      if (typeof f == "string" && (f = f.trim(), ss(f))) {
        const h = Cc(f, n.current);
        h !== void 0 && (t[d] = h), d === t.length - 1 && (this.finalKeyframe = f);
      }
    }
    if (this.resolveNoneKeyframes(), !bs.has(i) || t.length !== 2)
      return;
    const [r, o] = t;
    if (typeof r == "number" && typeof o == "number")
      return;
    const s = Ao(r), a = Ao(o), l = ao(r), c = ao(o);
    if (l !== c && yt[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (s !== a)
      if (xo(s) && xo(a))
        for (let d = 0; d < t.length; d++) {
          const f = t[d];
          typeof f == "string" && (t[d] = parseFloat(f));
        }
      else yt[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || Ep(t[r])) && i.push(r);
    i.length && Rp(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return yt[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
  }
  measureInitialState() {
    const { element: t, unresolvedKeyframes: n, name: i } = this;
    if (!t || !t.current)
      return;
    i === "height" && (this.suspendedScrollY = window.pageYOffset), this.measuredOrigin = this.measure(), n[0] = this.measuredOrigin;
    const r = n[n.length - 1];
    r !== void 0 && this.motionValue?.jump(r, !1);
  }
  measureEndState() {
    const { element: t, unresolvedKeyframes: n } = this;
    if (!t || !t.current)
      return;
    this.motionValue?.jump(this.measuredOrigin, !1);
    const i = n.length - 1, r = n[i];
    n[i] = this.measure(), r !== null && this.finalKeyframe === void 0 && (this.finalKeyframe = r), this.removedTransforms?.length && this.removedTransforms.forEach(([o, s]) => {
      t.getValue(o).set(s);
    }), this.resolveNoneKeyframes();
  }
}
const vs = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], ws = [];
function Lp(e) {
  De(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), Rc(e), ws.unshift(e);
}
function Rc(e) {
  wt(ws, e);
}
function Vp(e) {
  return ws.find((t) => t.test(e));
}
function Lc(e, t, n = {}, i) {
  const r = [], { velocity: o } = n, s = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const d = e(l), f = d.get();
    if (f !== void 0 && !d.isAnimating() && !Array.isArray(c) && c === f && !o) {
      Y.update(() => d.set(c));
      continue;
    }
    d.start(pi(l, d, c, s && bs.has(l) ? { type: !1 } : n, i)), d.animation && r.push(d.animation);
  }
  const { transitionEnd: a } = t;
  if (a) {
    const l = () => Y.update(() => {
      for (const c in a)
        e(c).set(a[c]);
    });
    r.length ? Promise.all(r).then(l) : l();
  }
  return r;
}
function Vc(e, t, n, i, r) {
  return Lc((o) => {
    let s = e.get(t, o);
    if (!s) {
      let a;
      if (!r) {
        const l = n[o];
        a = Fp(l) ?? e.read(t, o, l), De(a !== void 0, `"${o}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      s = tt(a, { owner: r }), e(t, { [o]: s });
    }
    return s;
  }, n, i, r);
}
function Fp(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function Bt(e) {
  return es(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function Gt(e) {
  return es(e) && "ownerSVGElement" in e;
}
const nt = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function ks(e, t, n) {
  if (e == null)
    return [];
  if (e instanceof EventTarget)
    return [e];
  if (typeof e == "string") {
    let i = document;
    t && (i = t.current);
    const r = n?.[e] ?? i.querySelectorAll(e);
    return r ? Array.from(r) : [];
  }
  return Array.from(e).filter((i) => i != null);
}
class Ip {
  /**
   * @param step - The frameloop step renders are scheduled in. Defaults
   * to `frame.render`. Effects that feed a render loop running in
   * `frame.render` (GPU scenes) should write in `frame.preRender`.
   */
  constructor(t = Y.render) {
    this.step = t, this.values = /* @__PURE__ */ new Map(), this.pending = [], this.numPending = 0, this.flush = () => {
      const { pending: n, numPending: i } = this;
      this.numPending = 0;
      for (let r = 0; r < i; r++)
        n[r]();
    };
  }
  /**
   * @param render - Writes the value to the subject. Renders read the
   * motion value directly rather than a cached copy, so there is one
   * place a value lives.
   * @param computed - A value already in this state (e.g. `transform`)
   * whose render should run whenever `value` changes.
   */
  set(t, n, i, r) {
    if (this.values.get(t)?.onRemove(), r)
      for (const l of this.values.values())
        l.value === r && (i = l.render);
    const o = () => i && this.schedule(i);
    n.get() !== void 0 && o();
    const s = n.on("change", o), a = () => {
      s(), i && !r && this.cancel(i), this.values.delete(t);
    };
    return this.values.set(t, {
      value: n,
      render: r ? void 0 : i,
      onRemove: a
    }), a;
  }
  get(t) {
    return this.values.get(t)?.value;
  }
  /**
   * Detach every value from this state and return them, so another
   * renderer can take them over. The state stays cached by its effect,
   * so the bound transforms are reset too rather than leaking into
   * values bound later.
   */
  release() {
    const t = /* @__PURE__ */ new Map();
    return this.values.forEach((n, i) => {
      t.set(i, n.value), n.onRemove();
    }), this.transformKeys = this.transformValues = void 0, t;
  }
  schedule(t) {
    const { pending: n, numPending: i } = this;
    for (let r = 0; r < i; r++)
      if (n[r] === t)
        return;
    i || this.step(this.flush), n[this.numPending++] = t;
  }
  cancel(t) {
    const { pending: n } = this;
    for (let i = 0; i < this.numPending; i++)
      if (n[i] === t) {
        n[i] = n[--this.numPending];
        return;
      }
  }
}
function Ts(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((o, s) => {
    const a = i.get(o) ?? new Ip(t);
    i.set(o, a);
    const l = [];
    for (const c in s) {
      const d = s[c], f = e(o, a, c, d);
      l.push(f);
    }
    return () => {
      for (const c of l)
        c();
    };
  }, n, {
    get: (o, s) => i.get(o)?.get(s),
    flush: (o) => i.get(o)?.flush(),
    state: (o) => i.get(o)
  });
}
const Op = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Co = {};
function Bp(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let o = 0; o < n.length; o++) {
    const s = n[o], a = i[s].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (s.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (Co[s] || (Co[s] = (Op[s] || s) + "(")) + nt(a, hr[s]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + nt(r, hr.pathRotation) + ")"), t || "none";
}
const $p = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), Li = (e, t) => nt(e.get(t)?.get(), Ge[t]), Ss = (e, t, n, i) => {
  let r, o;
  if (it.has(n)) {
    if (n !== "pathRotation") {
      const s = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, s.includes(n) || (s.push(n), s.sort((a, l) => ct.indexOf(a) - ct.indexOf(l)));
    }
    t.get("transform") || (!Bt(e) && !t.get("transformBox") && Ss(e, t, "transformBox", new tn("fill-box")), t.set("transform", new tn("none"), () => {
      e.style.transform = Bp(t);
    })), o = t.get("transform");
  } else $p.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new tn(""), () => {
    const s = Li(t, "originX") ?? "50%", a = Li(t, "originY") ?? "50%", l = Li(t, "originZ") ?? 0;
    e.style.transformOrigin = `${s} ${a} ${l}`;
  }), o = t.get("transformOrigin")) : ms(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = nt(i.get(), Ge[n]);
  };
  return t.set(n, i, r, o);
}, jp = (e) => Bt(e) || Gt(e), Fc = (e, t) => {
  if (it.has(t))
    return gc(e, t);
  const n = getComputedStyle(e), i = ms(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, zp = /* @__PURE__ */ Ts(Ss, {
  test: jp,
  read: Fc
}), _p = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Up = ct.length;
function Wp(e, t, n) {
  let i = "", r = !0;
  for (let s = 0; s < Up; s++) {
    const a = ct[s], l = e[a];
    if (l === void 0)
      continue;
    let c = !0;
    if (typeof l == "number")
      c = l === (a.startsWith("scale") ? 1 : 0);
    else {
      const d = parseFloat(l);
      c = a.startsWith("scale") ? d === 1 : d === 0;
    }
    if (!c || n) {
      const d = nt(l, Ge[a]);
      if (!c) {
        r = !1;
        const f = _p[a] || a;
        i += `${f}(${d}) `;
      }
      n && (t[a] = d);
    }
  }
  const o = e.pathRotation;
  return o && (r = !1, i += `rotate(${nt(o, Ge.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function Ns(e, t, n) {
  const { style: i, vars: r, transformOrigin: o } = e;
  let s = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (it.has(l)) {
      s = !0;
      continue;
    } else if (Ql(l)) {
      r[l] = c;
      continue;
    } else {
      const d = nt(c, Ge[l]);
      l.startsWith("origin") ? (a = !0, o[l] = d) : i[l] = d;
    }
  }
  if (t.transform || (s || n ? i.transform = Wp(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: d = 0 } = o;
    i.transformOrigin = `${l} ${c} ${d}`;
  }
}
const Hp = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, Gp = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function qp(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const o = r ? Hp : Gp;
  e[o.offset] = `${-i}`, e[o.array] = `${t} ${n}`;
}
const As = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function Ic(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: o = 1,
  pathOffset: s = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, d) {
  if (Ns(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: f, style: h } = e;
  for (const m of As)
    f[m] !== void 0 && (h[m] = f[m], delete f[m]);
  (h.transform || f.transformOrigin) && (h.transformOrigin = f.transformOrigin ?? "50% 50%", delete f.transformOrigin), h.transform && (h.transformBox = d?.transformBox ?? "fill-box", delete f.transformBox), t !== void 0 && (f.x = t), n !== void 0 && (f.y = n), i !== void 0 && (f.scale = i), r !== void 0 && qp(f, r, o, s, !1);
}
function Kp(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const Po = (e, t, n, i, r = n) => {
  const o = Kp(e, r);
  !o && (r.startsWith("data") || r.startsWith("aria")) && (r = Tn(r));
  const s = Ge[n] || Ge[r], a = o ? () => {
    e[r] = nt(i.get(), Ge[n]);
  } : () => {
    const l = nt(i.get(), s);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function Yp(e, t, n, i) {
  return Y.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new tn("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, o = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${o ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const Xp = (e, t, n, i) => n.startsWith("path") ? Yp(e, t, n, i) : n.startsWith("attr") ? Po(e, t, n, i, Oc(n)) : (n in e.style ? Ss : Po)(e, t, n, i), Qp = (e, t) => it.has(t) ? Ge[t]?.default || 0 : As.includes(t) ? Fc(e, t) : (t = Oc(t), e.getAttribute(Tn(t)) ?? e.getAttribute(t) ?? void 0), Zp = /* @__PURE__ */ Ts(Xp, {
  test: Gt,
  read: Qp
});
function Oc(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function Bc({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function Jp({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function em(e, t) {
  if (!t)
    return e;
  const n = t({ x: e.left, y: e.top }), i = t({ x: e.right, y: e.bottom });
  return {
    top: n.y,
    left: n.x,
    bottom: i.y,
    right: i.x
  };
}
function Vi(e) {
  return e === void 0 || e === 1;
}
function Ar({ scale: e, scaleX: t, scaleY: n }) {
  return !Vi(e) || !Vi(t) || !Vi(n);
}
function ht(e) {
  return Ar(e) || $c(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function $c(e) {
  return Mo(e.x) || Mo(e.y);
}
function Mo(e) {
  return e && e !== "0%";
}
function ti(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function Eo(e, t, n, i, r) {
  return r !== void 0 && (e = ti(e, r, i)), ti(e, n, i) + t;
}
function Cr(e, t = 0, n = 1, i, r) {
  e.min = Eo(e.min, t, n, i, r), e.max = Eo(e.max, t, n, i, r);
}
function jc(e, { x: t, y: n }) {
  Cr(e.x, t.translate, t.scale, t.originPoint), Cr(e.y, n.translate, n.scale, n.originPoint);
}
const Do = 0.999999999999, Ro = 1.0000000000001;
function tm(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let o, s;
  for (let a = 0; a < r; a++) {
    o = n[a], s = o.projectionDelta;
    const { visualElement: l } = o.options;
    l && l.props.style && l.props.style.display === "contents" || (i && o.options.layoutScroll && o.scroll && o !== o.root && (_e(e.x, -o.scroll.offset.x), _e(e.y, -o.scroll.offset.y)), s && (t.x *= s.x.scale, t.y *= s.y.scale, jc(e, s)), i && ht(o.latestValues) && zn(e, o.latestValues, o.layout?.layoutBox));
  }
  t.x < Ro && t.x > Do && (t.x = 1), t.y < Ro && t.y > Do && (t.y = 1);
}
function _e(e, t) {
  e.min += t, e.max += t;
}
function Lo(e, t, n, i, r = 0.5) {
  const o = X(e.min, e.max, r);
  Cr(e, t, n, o, i);
}
function Vo(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function zn(e, t, n) {
  const i = n ?? e;
  Lo(e.x, Vo(t.x, i.x), t.scaleX, t.scale, t.originX), Lo(e.y, Vo(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function Cs(e, t) {
  return Bc(em(e.getBoundingClientRect(), t));
}
function nm(e, t, n) {
  const i = Cs(e, n), { scroll: r } = t;
  return r && (_e(i.x, r.offset.x), _e(i.y, r.offset.y)), i;
}
const im = {}, rm = (e) => Gt(e) ? Zp : zp;
class sm {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = Dc;
  }
  getValue(t) {
    return this.effect.get(this.current, t);
  }
  readValue(t, n) {
    return this.effect.read(this.current, t, n);
  }
  render() {
    this.effect.flush(this.current);
  }
  measureViewportBox() {
    return Cs(this.current);
  }
  getProps() {
    return im;
  }
}
function om(e, t, n, i) {
  if (i)
    return Lc((o) => i.getValue(o, null), t, n, i);
  const r = rm(e);
  return Vc(r, e, t, n, new sm(r, e));
}
const am = /* @__PURE__ */ Ts((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => es(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: Ps } = /* @__PURE__ */ Yl(queueMicrotask, !1), Oe = {
  x: !1,
  y: !1
};
function zc() {
  return Oe.x || Oe.y;
}
function lm(e) {
  return e === "x" || e === "y" ? Oe[e] ? null : (Oe[e] = !0, () => {
    Oe[e] = !1;
  }) : Oe.x || Oe.y ? null : (Oe.x = Oe.y = !0, () => {
    Oe.x = Oe.y = !1;
  });
}
function _c(e, t) {
  const n = ks(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function cm(e) {
  return !(e.pointerType === "touch" || zc());
}
function um(e, t, n = {}) {
  const [i, r, o] = _c(e, n);
  return i.forEach((s) => {
    let a = !1, l = !1, c;
    const d = () => {
      s.removeEventListener("pointerleave", p);
    }, f = (x) => {
      c && (c(x), c = void 0), d();
    }, h = (x) => {
      a = !1, window.removeEventListener("pointerup", h), window.removeEventListener("pointercancel", h), l && (l = !1, f(x));
    }, m = () => {
      a = !0, window.addEventListener("pointerup", h, r), window.addEventListener("pointercancel", h, r);
    }, p = (x) => {
      if (x.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        f(x);
      }
    }, g = (x) => {
      if (!cm(x))
        return;
      l = !1;
      const b = t(s, x);
      typeof b == "function" && (c = b, s.addEventListener("pointerleave", p, r));
    };
    s.addEventListener("pointerenter", g, r), s.addEventListener("pointerdown", m, r);
  }), o;
}
const Uc = (e, t) => t ? e === t ? !0 : Uc(e, t.parentElement) : !1, Ms = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, dm = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function fm(e) {
  return dm.has(e.tagName) || e.isContentEditable === !0;
}
const hm = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function pm(e) {
  return hm.has(e.tagName) || e.isContentEditable === !0;
}
const _n = /* @__PURE__ */ new WeakSet();
function Fo(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function Fi(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const mm = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = Fo(() => {
    if (_n.has(n))
      return;
    Fi(n, "down");
    const r = Fo(() => {
      Fi(n, "up");
    }), o = () => Fi(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", o, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function Io(e) {
  return Ms(e) && !zc();
}
const Oo = /* @__PURE__ */ new WeakSet();
function gm(e, t, n = {}) {
  const [i, r, o] = _c(e, n), s = (a) => {
    const l = a.currentTarget;
    if (!Io(a) || Oo.has(a))
      return;
    _n.add(l), n.stopPropagation && Oo.add(a);
    const c = t(l, a), d = { ...r, capture: !0 }, f = (p, g) => {
      window.removeEventListener("pointerup", h, d), window.removeEventListener("pointercancel", m, d), _n.has(l) && _n.delete(l), Io(p) && typeof c == "function" && c(p, { success: g });
    }, h = (p) => {
      f(p, l === window || l === document || n.useGlobalTarget || Uc(l, p.target));
    }, m = (p) => {
      f(p, !1);
    };
    window.addEventListener("pointerup", h, d), window.addEventListener("pointercancel", m, d);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", s, r), Bt(a) && (a.addEventListener("focus", (c) => mm(c, r)), !fm(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), o;
}
const Un = /* @__PURE__ */ new WeakMap();
let Wn;
const Wc = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : Gt(i) && "getBBox" in i ? i.getBBox()[t] : i[n], ym = /* @__PURE__ */ Wc("inline", "width", "offsetWidth"), xm = /* @__PURE__ */ Wc("block", "height", "offsetHeight");
function bm({ target: e, borderBoxSize: t }) {
  Un.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return ym(e, t);
      },
      get height() {
        return xm(e, t);
      }
    });
  });
}
function vm(e) {
  e.forEach(bm);
}
function wm() {
  typeof ResizeObserver > "u" || (Wn = new ResizeObserver(vm));
}
function km(e, t) {
  Wn || wm();
  const n = ks(e);
  return n.forEach((i) => {
    let r = Un.get(i);
    r || (r = /* @__PURE__ */ new Set(), Un.set(i, r)), r.add(t), Wn?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = Un.get(i);
      r?.delete(t), r?.size || Wn?.unobserve(i);
    });
  };
}
const Hn = /* @__PURE__ */ new Set();
let Lt;
function Tm() {
  Lt = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    Hn.forEach((t) => t(e));
  }, window.addEventListener("resize", Lt);
}
function Sm(e) {
  return Hn.add(e), Lt || Tm(), () => {
    Hn.delete(e), !Hn.size && typeof Lt == "function" && (window.removeEventListener("resize", Lt), Lt = void 0);
  };
}
function Bo(e, t) {
  return typeof e == "function" ? Sm(e) : km(e, t);
}
function Nm(e) {
  return Gt(e) && e.tagName === "svg";
}
function Am(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], o = e[2 + n], s = e[3 + n], a = cc(r, o, s);
  return t ? a(i) : a;
}
const $o = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), Vt = () => ({
  x: $o(),
  y: $o()
}), jo = () => ({ min: 0, max: 0 }), ce = () => ({
  x: jo(),
  y: jo()
}), Hc = /* @__PURE__ */ new WeakMap();
function mi(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function un(e) {
  return typeof e == "string" || Array.isArray(e);
}
const Es = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], ni = ["initial", ...Es];
function gi(e) {
  if (mi(e.animate))
    return !0;
  for (let t = 0; t < ni.length; t++)
    if (un(e[ni[t]]))
      return !0;
  return !1;
}
function Gc(e) {
  return !!(gi(e) || e.variants);
}
function Cm(e, t, n) {
  for (const i in t) {
    const r = t[i], o = n[i];
    if (fe(r))
      e.addValue(i, r);
    else if (fe(o))
      e.addValue(i, tt(r, { owner: e }));
    else if (o !== r)
      if (e.hasValue(i)) {
        const s = e.getValue(i);
        s.liveStyle === !0 ? s.jump(r) : s.hasAnimated || s.set(r);
      } else {
        const s = e.getStaticValue(i);
        e.addValue(i, tt(s !== void 0 ? s : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const ii = { current: null }, Ds = { current: !1 }, Pm = typeof window < "u";
function qc() {
  if (Ds.current = !0, !!Pm)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => ii.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      ii.current = !1;
}
const zo = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let ri = {};
function Kc(e) {
  ri = e;
}
function Mm() {
  return ri;
}
class Em {
  /**
   * This method takes React props and returns found MotionValues. For example, HTML
   * MotionValues will be found within the style prop, whereas for Three.js within attribute arrays.
   *
   * This isn't an abstract method as it needs calling in the constructor, but it is
   * intended to be one.
   */
  scrapeMotionValuesFromProps(t, n, i) {
    return {};
  }
  constructor({ parent: t, props: n, presenceContext: i, reducedMotionConfig: r, skipAnimations: o, blockInitialAnimation: s, visualState: a }, l = {}) {
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = ps, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const m = me.now();
      this.renderScheduledAt < m && (this.renderScheduledAt = m, Y.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: d } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = d, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = o, this.options = l, this.blockInitialAnimation = !!s, this.isControllingVariants = gi(n), this.isVariantNode = Gc(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: f, ...h } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const m in h) {
      const p = h[m];
      c[m] !== void 0 && fe(p) && p.set(c[m]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, Hc.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Ds.current || qc(), this.shouldReduceMotion = ii.current), process.env.NODE_ENV !== "production" && fi(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), et(this.notifyUpdate), et(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
    for (const t in this.events)
      this.events[t].clear();
    for (const t in this.features) {
      const n = this.features[t];
      n && (n.unmount(), n.isMounted = !1);
    }
    this.current = null;
  }
  addChild(t) {
    this.children.add(t), this.enteringChildren ?? (this.enteringChildren = /* @__PURE__ */ new Set()), this.enteringChildren.add(t);
  }
  removeChild(t) {
    this.children.delete(t), this.enteringChildren && this.enteringChildren.delete(t);
  }
  bindToMotionValue(t, n) {
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && kr.has(t) && this.current instanceof HTMLElement) {
      const { factory: s, keyframes: a, times: l, ease: c, duration: d } = n.accelerate, f = new Tc({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ Ae(d)
      }), h = s(f);
      this.valueSubscriptions.set(t, () => {
        h(), f.cancel();
      });
      return;
    }
    const i = it.has(t);
    i && this.onBindTransform && this.onBindTransform();
    const r = n.on("change", (s) => {
      this.latestValues[t] = s, this.props.onUpdate && Y.preRender(this.notifyUpdate), i && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
    });
    let o;
    typeof window < "u" && window.MotionCheckAppearSync && (o = window.MotionCheckAppearSync(this, t, n)), this.valueSubscriptions.set(t, () => {
      r(), o && o();
    });
  }
  sortNodePosition(t) {
    return !this.current || !this.sortInstanceNodePosition || this.type !== t.type ? 0 : this.sortInstanceNodePosition(this.current, t.current);
  }
  updateFeatures() {
    let t = "animation";
    for (t in ri) {
      const n = ri[t];
      if (!n)
        continue;
      const { isEnabled: i, Feature: r } = n;
      if (!this.features[t] && r && i(this.props) && (this.features[t] = new r(this)), this.features[t]) {
        const o = this.features[t];
        o.isMounted ? o.update() : (o.mount(), o.isMounted = !0);
      }
    }
  }
  triggerBuild() {
    this.build(this.renderState, this.latestValues, this.props);
  }
  /**
   * Measure the current viewport box with or without transforms.
   * Only measures axis-aligned boxes, rotate and skew must be manually
   * removed with a re-render to work.
   */
  measureViewportBox() {
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : ce();
  }
  getStaticValue(t) {
    return this.latestValues[t];
  }
  setStaticValue(t, n) {
    this.latestValues[t] = n;
  }
  /**
   * Update the provided props. Ensure any newly-added motion values are
   * added to our map, old ones removed, and listeners updated.
   */
  update(t, n) {
    (t.transformTemplate || this.props.transformTemplate) && this.scheduleRender(), this.prevProps = this.props, this.props = t, this.prevPresenceContext = this.presenceContext, this.presenceContext = n;
    for (let i = 0; i < zo.length; i++) {
      const r = zo[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const o = "on" + r, s = t[o];
      s && (this.propEventSubscriptions[r] = this.on(r, s));
    }
    this.prevMotionValues = Cm(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
  }
  getProps() {
    return this.props;
  }
  /**
   * Returns the variant definition with a given name.
   */
  getVariant(t) {
    return this.props.variants ? this.props.variants[t] : void 0;
  }
  /**
   * Returns the defined default transition on this component.
   */
  getDefaultTransition() {
    return this.props.transition;
  }
  getTransformPagePoint() {
    return this.props.transformPagePoint;
  }
  getClosestVariantNode() {
    return this.isVariantNode ? this : this.parent ? this.parent.getClosestVariantNode() : void 0;
  }
  /**
   * Add a child visual element to our set of children.
   */
  addVariantChild(t) {
    const n = this.getClosestVariantNode();
    if (n)
      return n.variantChildren && n.variantChildren.add(t), () => n.variantChildren.delete(t);
  }
  /**
   * Add a motion value and bind it to this visual element.
   */
  addValue(t, n) {
    const i = this.values.get(t);
    n !== i && (i && this.removeValue(t), this.bindToMotionValue(t, n), this.values.set(t, n), this.latestValues[t] = n.get());
  }
  /**
   * Remove a motion value and unbind any active subscriptions.
   */
  removeValue(t) {
    this.values.delete(t);
    const n = this.valueSubscriptions.get(t);
    n && (n(), this.valueSubscriptions.delete(t)), delete this.latestValues[t], this.removeValueFromRenderState(t, this.renderState);
  }
  /**
   * Check whether we have a motion value for this key
   */
  hasValue(t) {
    return this.values.has(t);
  }
  getValue(t, n) {
    if (this.props.values && this.props.values[t])
      return this.props.values[t];
    let i = this.values.get(t);
    return i === void 0 && n !== void 0 && (i = tt(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (Jr(i) || ts(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !Ee.test(i) && Ee.test(n) && (i = hs(t, n))
    ), this.setBaseTarget(t, fe(i) ? i.get() : i)), fe(i) ? i.get() : i;
  }
  /**
   * Set the base target to later animate back to. This is currently
   * only hydrated on creation and when we first read a value.
   */
  setBaseTarget(t, n) {
    this.baseTarget[t] = n;
  }
  /**
   * Find the base target for a value thats been removed from all animation
   * props.
   */
  getBaseTarget(t) {
    const { initial: n } = this.props;
    let i;
    if (typeof n == "string" || typeof n == "object") {
      const o = xs(this.props, n, this.presenceContext?.custom);
      o && (i = o[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !fe(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new Qn()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    Ps.render(this.render);
  }
}
class Yc extends Em {
  constructor() {
    super(...arguments), this.KeyframeResolver = Dc;
  }
  sortInstanceNodePosition(t, n) {
    return t.compareDocumentPosition(n) & 2 ? 1 : -1;
  }
  getBaseTargetFromProps(t, n) {
    const i = t.style;
    return i ? i[n] : void 0;
  }
  removeValueFromRenderState(t, { vars: n, style: i }) {
    delete n[t], delete i[t];
  }
  handleChildMotionValue() {
    this.childSubscription && (this.childSubscription(), delete this.childSubscription);
    const { children: t } = this.props;
    fe(t) && (this.childSubscription = t.on("change", (n) => {
      this.current && (this.current.textContent = `${n}`);
    }));
  }
}
class ut {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function Xc(e, { style: t, vars: n }, i, r) {
  const o = e.style;
  let s;
  for (s in t)
    o[s] = t[s];
  r?.applyProjectionStyles(o, i);
  for (s in n)
    o.setProperty(s, n[s]);
}
function _o(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const Kt = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (O.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = _o(e, t.target.x), i = _o(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, Dm = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = Ee.parse(e);
    if (r.length > 5)
      return i;
    const o = Ee.createTransformer(e), s = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + s] /= a, r[1 + s] /= l;
    const c = X(a, l, 0.5);
    return typeof r[2 + s] == "number" && (r[2 + s] /= c), typeof r[3 + s] == "number" && (r[3 + s] /= c), o(r);
  }
}, Pr = {
  borderRadius: {
    ...Kt,
    applyTo: [...vs]
  },
  borderTopLeftRadius: Kt,
  borderTopRightRadius: Kt,
  borderBottomLeftRadius: Kt,
  borderBottomRightRadius: Kt,
  boxShadow: Dm
};
function Qc(e, { layout: t, layoutId: n }) {
  return it.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Pr[e] || e === "opacity");
}
function Rs(e, t, n) {
  const i = e.style, r = t?.style, o = {};
  if (!i)
    return o;
  for (const s in i)
    (fe(i[s]) || r && fe(r[s]) || Qc(s, e) || n?.getValue(s)?.liveStyle !== void 0) && (o[s] = i[s]);
  return o;
}
function Rm(e) {
  return window.getComputedStyle(e);
}
class Lm extends Yc {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = Xc;
  }
  mount(t) {
    De(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (it.has(n))
      return this.projection?.isProjecting ? gr(n) : gc(t, n);
    {
      const i = Rm(t), r = (Ql(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return Cs(t, n);
  }
  build(t, n, i) {
    Ns(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Rs(t, n, i);
  }
}
const Zc = /* @__PURE__ */ new Set([
  "baseFrequency",
  "diffuseConstant",
  "kernelMatrix",
  "kernelUnitLength",
  "keySplines",
  "keyTimes",
  "limitingConeAngle",
  "markerHeight",
  "markerWidth",
  "numOctaves",
  "targetX",
  "targetY",
  "surfaceScale",
  "specularConstant",
  "specularExponent",
  "stdDeviation",
  "tableValues",
  "viewBox",
  "gradientTransform",
  "pathLength",
  "startOffset",
  "textLength",
  "lengthAdjust"
]), Jc = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function Vm(e, t, n, i) {
  Xc(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(Zc.has(r) ? r : Tn(r), t.attrs[r]);
}
function eu(e, t, n) {
  const i = Rs(e, t, n);
  for (const r in e)
    if (fe(e[r]) || fe(t[r])) {
      const o = ct.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[o] = e[r];
    }
  return i;
}
class Fm extends Yc {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = ce;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (it.has(n)) {
      const i = mc(n);
      return i && i.default || 0;
    }
    if (As.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = Zc.has(n) ? n : Tn(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return eu(t, n, i);
  }
  build(t, n, i) {
    Ic(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    Vm(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = Jc(t.tagName), super.mount(t);
  }
}
const Im = ni.length;
function tu(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? tu(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < Im; n++) {
    const i = ni[n], r = e.props[i];
    (un(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function nu(e, t) {
  if (!Array.isArray(t))
    return !1;
  const n = t.length;
  if (n !== e.length)
    return !1;
  for (let i = 0; i < n; i++)
    if (t[i] !== e[i])
      return !1;
  return !0;
}
const Om = [...Es].reverse(), Bm = Es.length;
function $m(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => Ap(e, n, i)));
}
function jm(e) {
  let t = $m(e), n = Uo(), i = !0, r = !1;
  const o = (c) => (d, f) => {
    const h = bt(e, f, c === "exit" ? e.presenceContext?.custom : void 0);
    if (h) {
      const { transition: m, transitionEnd: p, ...g } = h;
      d = { ...d, ...g, ...p };
    }
    return d;
  };
  function s(c) {
    t = c(e);
  }
  function a(c) {
    const { props: d } = e, f = tu(e.parent) || {}, h = [], m = /* @__PURE__ */ new Set();
    let p = {}, g = 1 / 0;
    for (let b = 0; b < Bm; b++) {
      const w = Om[b], v = n[w], T = d[w] !== void 0 ? d[w] : f[w], D = un(T), P = w === c ? v.isActive : null;
      P === !1 && (g = b);
      let N = T === f[w] && T !== d[w] && D;
      if (N && (i || r) && e.manuallyAnimateOnMount && (N = !1), v.protectedKeys = { ...p }, // If it isn't active and hasn't *just* been set as inactive
      !v.isActive && P === null || // If we didn't and don't have any defined prop for this animation type
      !T && !v.prevProp || // Or if the prop doesn't define an animation
      mi(T) || typeof T == "boolean")
        continue;
      if (w === "exit" && v.isActive && P !== !0) {
        v.prevResolvedValues && (p = {
          ...p,
          ...v.prevResolvedValues
        });
        continue;
      }
      const C = zm(v.prevProp, T);
      let M = C || // If we're making this variant active, we want to always make it active
      w === c && v.isActive && !N && D || // If we removed a higher-priority variant (i is in reverse order)
      b > g && D, k = !1;
      const $ = Array.isArray(T) ? T : [T];
      let U = $.reduce(o(w), {});
      P === !1 && (U = {});
      const { prevResolvedValues: K = {} } = v, ye = {
        ...K,
        ...U
      }, ae = (G) => {
        M = !0, m.has(G) && (k = !0, m.delete(G)), v.needsAnimating[G] = !0;
        const se = e.getValue(G);
        se && (se.liveStyle = !1);
      };
      for (const G in ye) {
        const se = U[G], J = K[G];
        if (p.hasOwnProperty(G))
          continue;
        let S = !1;
        Tr(se) && Tr(J) ? S = !nu(se, J) || C : S = se !== J, S ? se != null ? ae(G) : m.add(G) : se !== void 0 && m.has(G) ? ae(G) : v.protectedKeys[G] = !0;
      }
      v.prevProp = T, v.prevResolvedValues = U, v.isActive && (p = { ...p, ...U }), (i || r) && e.blockInitialAnimation && (M = !1);
      const xe = N && C;
      M && (!xe || k) && h.push(...$.map((G) => {
        const se = { type: w };
        if (typeof G == "string" && (i || r) && !xe && e.manuallyAnimateOnMount && e.parent) {
          const { parent: J } = e, S = bt(J, G);
          if (J.enteringChildren && S) {
            const { delayChildren: E } = S.transition || {};
            se.delay = Nc(J.enteringChildren, e, E);
          }
        }
        return {
          animation: G,
          options: se
        };
      }));
    }
    if (m.size) {
      const b = {};
      if (typeof d.initial != "boolean") {
        const w = bt(e, Array.isArray(d.initial) ? d.initial[0] : d.initial);
        w && w.transition && (b.transition = w.transition);
      }
      m.forEach((w) => {
        const v = e.getBaseTarget(w), T = e.getValue(w);
        T && (T.liveStyle = !0), b[w] = v ?? null;
      }), h.push({ animation: b });
    }
    let x = !!h.length;
    return i && (d.initial === !1 || d.initial === d.animate) && !e.manuallyAnimateOnMount && (x = !1), i = !1, r = !1, x ? t(h) : Promise.resolve();
  }
  function l(c, d) {
    if (n[c].isActive === d)
      return Promise.resolve();
    e.variantChildren?.forEach((h) => h.animationState?.setActive(c, d)), n[c].isActive = d;
    const f = a(c);
    for (const h in n)
      n[h].protectedKeys = {};
    return f;
  }
  return {
    animateChanges: a,
    setActive: l,
    setAnimateFunction: s,
    getState: () => n,
    reset: () => {
      n = Uo(), r = !0;
    }
  };
}
function zm(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !nu(t, e) : !1;
}
function dt(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function Uo() {
  return {
    animate: dt(!0),
    whileInView: dt(),
    whileHover: dt(),
    whileTap: dt(),
    whileDrag: dt(),
    whileFocus: dt(),
    exit: dt()
  };
}
function Mr(e, t) {
  e.min = t.min, e.max = t.max;
}
function Ie(e, t) {
  Mr(e.x, t.x), Mr(e.y, t.y);
}
function Wo(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const iu = 1e-4, _m = 1 - iu, Um = 1 + iu, ru = 0.01, Wm = 0 - ru, Hm = 0 + ru;
function we(e) {
  return e.max - e.min;
}
function Gm(e, t, n) {
  return Math.abs(e - t) <= n;
}
function Ho(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = X(t.min, t.max, e.origin), e.scale = we(n) / we(t), e.translate = X(n.min, n.max, e.origin) - e.originPoint, (e.scale >= _m && e.scale <= Um || isNaN(e.scale)) && (e.scale = 1), (e.translate >= Wm && e.translate <= Hm || isNaN(e.translate)) && (e.translate = 0);
}
function nn(e, t, n, i) {
  Ho(e.x, t.x, n.x, i ? i.originX : void 0), Ho(e.y, t.y, n.y, i ? i.originY : void 0);
}
function Go(e, t, n, i = 0) {
  const r = i ? X(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + we(t);
}
function qm(e, t, n, i) {
  Go(e.x, t.x, n.x, i?.x), Go(e.y, t.y, n.y, i?.y);
}
function qo(e, t, n, i = 0) {
  const r = i ? X(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + we(t);
}
function si(e, t, n, i) {
  qo(e.x, t.x, n.x, i?.x), qo(e.y, t.y, n.y, i?.y);
}
function Ko(e, t, n, i, r) {
  return e -= t, e = ti(e, 1 / n, i), r !== void 0 && (e = ti(e, 1 / r, i)), e;
}
function Km(e, t = 0, n = 1, i = 0.5, r, o = e, s = e) {
  if (He.test(t) && (t = parseFloat(t), t = X(s.min, s.max, t / 100) - s.min), typeof t != "number")
    return;
  let a = X(o.min, o.max, i);
  e === o && (a -= t), e.min = Ko(e.min, t, n, a, r), e.max = Ko(e.max, t, n, a, r);
}
function Yo(e, t, [n, i, r], o, s) {
  Km(e, t[n], t[i], t[r], t.scale, o, s);
}
const Ym = ["x", "scaleX", "originX"], Xm = ["y", "scaleY", "originY"];
function Xo(e, t, n, i) {
  Yo(e.x, t, Ym, n ? n.x : void 0, i ? i.x : void 0), Yo(e.y, t, Xm, n ? n.y : void 0, i ? i.y : void 0);
}
function Qo(e) {
  return e.translate === 0 && e.scale === 1;
}
function su(e) {
  return Qo(e.x) && Qo(e.y);
}
function Zo(e, t) {
  return e.min === t.min && e.max === t.max;
}
function Qm(e, t) {
  return Zo(e.x, t.x) && Zo(e.y, t.y);
}
function Jo(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function ou(e, t) {
  return Jo(e.x, t.x) && Jo(e.y, t.y);
}
function ea(e) {
  return we(e.x) / we(e.y);
}
function ta(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function ze(e) {
  return [e("x"), e("y")];
}
function Zm(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, o = e.y.translate / t.y, s = n?.z || 0;
  if ((r || o || s) && (i = `translate3d(${r}px, ${o}px, ${s}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: d, pathRotation: f, rotateX: h, rotateY: m, skewX: p, skewY: g } = n;
    c && (i = `perspective(${c}px) ${i}`), d && (i += `rotate(${d}deg) `), f && (i += `rotate(${f}deg) `), h && (i += `rotateX(${h}deg) `), m && (i += `rotateY(${m}deg) `), p && (i += `skewX(${p}deg) `), g && (i += `skewY(${g}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const Jm = vs.length, na = (e) => typeof e == "string" ? parseFloat(e) : e, ia = (e) => typeof e == "number" || O.test(e);
function eg(e, t, n, i, r, o) {
  r ? (e.opacity = X(0, n.opacity ?? 1, tg(i)), e.opacityExit = X(t.opacity ?? 1, 0, ng(i))) : o && (e.opacity = X(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let s = 0; s < Jm; s++) {
    const a = vs[s];
    let l = ra(t, a), c = ra(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || ia(l) === ia(c) ? (e[a] = Math.max(X(na(l), na(c), i), 0), (He.test(c) || He.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = X(t.rotate || 0, n.rotate || 0, i));
}
function ra(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const tg = /* @__PURE__ */ au(0, 0.5, Ul), ng = /* @__PURE__ */ au(0.5, 0.95, Be);
function au(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ zt(e, t, i));
}
function lu(e, t, n) {
  const i = fe(e) ? e : tt(e);
  return i.start(pi("", i, t, n)), i.animation;
}
function dn(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const ig = (e, t) => e.depth - t.depth;
class rg {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    Zr(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    wt(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(ig), this.isDirty = !1, this.children.forEach(t);
  }
}
function sg(e, t) {
  const n = me.now(), i = ({ timestamp: r }) => {
    const o = r - n;
    o >= t && (et(i), e(o - t));
  };
  return Y.setup(i, !0), () => et(i);
}
function Gn(e) {
  return fe(e) ? e.get() : e;
}
class og {
  constructor() {
    this.members = [];
  }
  add(t) {
    Zr(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (wt(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (wt(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
      const n = this.members[this.members.length - 1];
      n && this.promote(n);
    }
  }
  relegate(t) {
    for (let n = this.members.indexOf(t) - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i.isPresent !== !1 && i.instance?.isConnected !== !1)
        return this.promote(i), !0;
    }
    return !1;
  }
  promote(t, n) {
    const i = this.lead;
    if (t !== i && (this.prevLead = i, this.lead = t, t.show(), i)) {
      i.updateSnapshot(), t.scheduleRender();
      const { layoutDependency: r } = i.options, { layoutDependency: o } = t.options;
      (r === void 0 || r !== o) && (t.resumeFrom = i, n && (i.preserveOpacity = !0), i.snapshot && (t.snapshot = i.snapshot, t.snapshot.latestValues = i.animationValues || i.latestValues), t.root?.isUpdating && (t.isLayoutDirty = !0)), t.options.crossfade === !1 && i.hide();
    }
  }
  exitAnimationComplete() {
    this.members.forEach((t) => {
      t.options.onExitComplete?.(), t.resumingFrom?.options.onExitComplete?.();
    });
  }
  scheduleRender() {
    this.members.forEach((t) => t.instance && t.scheduleRender(!1));
  }
  removeLeadSnapshot() {
    this.lead?.snapshot && (this.lead.snapshot = void 0);
  }
}
const qn = {
  /**
   * Global flag as to whether the tree has animated since the last time
   * we resized the window
   */
  hasAnimatedSinceResize: !0,
  /**
   * We set this to true once, on the first update. Any nodes added to the tree beyond that
   * update will be given a `data-projection-id` attribute.
   */
  hasEverUpdated: !1
}, Ii = ["", "X", "Y", "Z"], ag = 1e3;
let lg = 0;
function Oi(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function cu(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = Mc(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: o } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", Y, !(r || o));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && cu(i);
}
function uu({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(s = {}, a = t?.()) {
      this.id = lg++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(dg), this.nodes.forEach(yg), this.nodes.forEach(xg), this.nodes.forEach(fg);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = s, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new rg());
    }
    addEventListener(s, a) {
      return this.eventHandlers.has(s) || this.eventHandlers.set(s, new Qn()), this.eventHandlers.get(s).add(a);
    }
    notifyListeners(s, ...a) {
      const l = this.eventHandlers.get(s);
      l && l.notify(...a);
    }
    hasListeners(s) {
      return this.eventHandlers.has(s);
    }
    /**
     * Lifecycles
     */
    mount(s) {
      if (this.instance)
        return;
      this.isSVG = Gt(s) && !Nm(s), this.instance = s;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(s), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let d, f = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        Y.read(() => {
          f = window.innerWidth;
        }), e(s, () => {
          const m = window.innerWidth;
          m !== f && (f = m, this.root.updateBlockedByResize = !0, d && d(), d = sg(h, 250), qn.hasAnimatedSinceResize && (qn.hasAnimatedSinceResize = !1, this.nodes.forEach(aa)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: d, hasLayoutChanged: f, hasRelativeLayoutChanged: h, layout: m }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const p = this.options.transition || c.getDefaultTransition() || Tg, { onLayoutAnimationStart: g, onLayoutAnimationComplete: x } = c.getProps(), b = !this.targetLayout || !ou(this.targetLayout, m), w = !f && h;
        if (this.options.layoutRoot || this.resumeFrom || w || f && (b || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const v = {
            ...ys(p, "layout"),
            onPlay: g,
            onComplete: x
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (v.delay = 0, v.type = !1), this.startAnimation(v), this.setAnimationOrigin(d, w, v.path);
        } else
          f || aa(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = m;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const s = this.getStack();
      s && s.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), et(this.updateProjection);
    }
    // only on the root
    blockUpdate() {
      this.updateManuallyBlocked = !0;
    }
    unblockUpdate() {
      this.updateManuallyBlocked = !1;
    }
    isUpdateBlocked() {
      return this.updateManuallyBlocked || this.updateBlockedByResize;
    }
    isTreeAnimationBlocked() {
      return this.isAnimationBlocked || this.parent && this.parent.isTreeAnimationBlocked() || !1;
    }
    // Note: currently only running on root node
    startUpdate() {
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(bg), this.animationId++);
    }
    getTransformTemplate() {
      const { visualElement: s } = this.options;
      return s && s.getProps().transformTemplate;
    }
    willUpdate(s = !0) {
      if (this.root.hasTreeAnimated = !0, this.root.isUpdateBlocked()) {
        this.options.onExitComplete && this.options.onExitComplete();
        return;
      }
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && cu(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
        return;
      this.isLayoutDirty = !0;
      for (let d = 0; d < this.path.length; d++) {
        const f = this.path[d];
        f.shouldResetTransform = !0, (typeof f.latestValues.x == "string" || typeof f.latestValues.y == "string") && (f.isLayoutDirty = !0), f.updateScroll("snapshot"), f.options.layoutRoot && f.willUpdate(!1);
      }
      const { layoutId: a, layout: l } = this.options;
      if (a === void 0 && !l)
        return;
      const c = this.getTransformTemplate();
      this.prevTransformTemplateValue = c ? c(this.latestValues, "") : void 0, this.updateSnapshot(), s && this.notifyListeners("willUpdate");
    }
    update() {
      if (this.updateScheduled = !1, this.isUpdateBlocked()) {
        const l = this.updateBlockedByResize;
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(pg), this.nodes.forEach(sa);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(oa);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(mg), this.nodes.forEach(gg), this.nodes.forEach(cg), this.nodes.forEach(ug)) : this.nodes.forEach(oa), this.clearAllSnapshots();
      const a = me.now();
      ue.delta = $e(0, 1e3 / 60, a - ue.timestamp), ue.timestamp = a, ue.isProcessing = !0, Ci.update.process(ue), Ci.preRender.process(ue), Ci.render.process(ue), ue.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Ps.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(hg), this.sharedNodes.forEach(vg);
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, Y.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      Y.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    /**
     * Update measurements
     */
    updateSnapshot() {
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !we(this.snapshot.measuredBox.x) && !we(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const s = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = ce()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
      const { visualElement: a } = this.options;
      a && a.notify("LayoutMeasure", this.layout.layoutBox, s ? s.layoutBox : void 0);
    }
    updateScroll(s = "measure") {
      let a = !!(this.options.layoutScroll && this.instance);
      if (this.scroll && this.scroll.animationId === this.root.animationId && this.scroll.phase === s && (a = !1), a && this.instance) {
        const l = i(this.instance);
        this.scroll = {
          animationId: this.root.animationId,
          phase: s,
          isRoot: l,
          offset: n(this.instance),
          wasRoot: this.scroll ? this.scroll.isRoot : l
        };
      }
    }
    resetTransform() {
      if (!r)
        return;
      const s = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !su(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, d = c !== this.prevTransformTemplateValue;
      s && this.instance && (a || ht(this.latestValues) || d) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(s = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return s && (l = this.removeTransform(l)), Sg(l), {
        animationId: this.root.animationId,
        measuredBox: a,
        layoutBox: l,
        latestValues: {},
        source: this.id
      };
    }
    measurePageBox() {
      const { visualElement: s } = this.options;
      if (!s)
        return ce();
      const a = s.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(Ng))) {
        const { scroll: c } = this.root;
        c && (_e(a.x, c.offset.x), _e(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(s) {
      const a = ce();
      if (Ie(a, s), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: d, options: f } = c;
        c !== this.root && d && f.layoutScroll && (d.wasRoot && Ie(a, s), _e(a.x, d.offset.x), _e(a.y, d.offset.y));
      }
      return a;
    }
    applyTransform(s, a = !1, l) {
      const c = l || ce();
      Ie(c, s);
      for (let d = 0; d < this.path.length; d++) {
        const f = this.path[d];
        !a && f.options.layoutScroll && f.scroll && f !== f.root && (_e(c.x, -f.scroll.offset.x), _e(c.y, -f.scroll.offset.y)), ht(f.latestValues) && zn(c, f.latestValues, f.layout?.layoutBox);
      }
      return ht(this.latestValues) && zn(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(s) {
      const a = ce();
      Ie(a, s);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!ht(c.latestValues))
          continue;
        let d;
        c.instance && (Ar(c.latestValues) && c.updateSnapshot(), d = ce(), Ie(d, c.measurePageBox())), Xo(a, c.latestValues, c.snapshot?.layoutBox, d);
      }
      return ht(this.latestValues) && Xo(a, this.latestValues), a;
    }
    setTargetDelta(s) {
      this.targetDelta = s, this.root.scheduleUpdateProjection(), this.isProjectionDirty = !0;
    }
    setOptions(s) {
      this.options = {
        ...this.options,
        ...s,
        crossfade: s.crossfade !== void 0 ? s.crossfade : !0
      };
    }
    clearMeasurements() {
      this.scroll = void 0, this.layout = void 0, this.snapshot = void 0, this.prevTransformTemplateValue = void 0, this.targetDelta = void 0, this.target = void 0, this.isLayoutDirty = !1;
    }
    forceRelativeParentToResolveTarget() {
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== ue.timestamp && this.relativeParent.resolveTargetDelta(!0);
    }
    resolveTargetDelta(s = !1) {
      const a = this.getLead();
      this.isProjectionDirty || (this.isProjectionDirty = a.isProjectionDirty), this.isTransformDirty || (this.isTransformDirty = a.isTransformDirty), this.isSharedProjectionDirty || (this.isSharedProjectionDirty = a.isSharedProjectionDirty);
      const l = !!this.resumingFrom || this !== a;
      if (!(s || l && this.isSharedProjectionDirty || this.isProjectionDirty || this.parent?.isProjectionDirty || this.attemptToResolveRelativeTarget || this.root.updateBlockedByResize))
        return;
      const { layout: d, layoutId: f } = this.options;
      if (!this.layout || !(d || f))
        return;
      this.resolvedRelativeTargetAt = ue.timestamp;
      const h = this.getClosestProjectingParent();
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = ce(), this.targetWithTransforms = ce()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), qm(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : Ie(this.target, this.layout.layoutBox), jc(this.target, this.targetDelta)) : Ie(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Ar(this.parent.latestValues) || $c(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(s, a, l) {
      this.relativeParent = s, this.linkedParentVersion = s.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = ce(), this.relativeTargetOrigin = ce(), si(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), Ie(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const s = this.getLead(), a = !!this.resumingFrom || this !== s;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === ue.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: d } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || d))
        return;
      Ie(this.layoutCorrected, this.layout.layoutBox);
      const f = this.treeScale.x, h = this.treeScale.y;
      tm(this.layoutCorrected, this.treeScale, this.path, a), s.layout && !s.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (s.target = s.layout.layoutBox, s.targetWithTransforms = ce());
      const { target: m } = s;
      if (!m) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (Wo(this.prevProjectionDelta.x, this.projectionDelta.x), Wo(this.prevProjectionDelta.y, this.projectionDelta.y)), nn(this.projectionDelta, this.layoutCorrected, m, this.latestValues), (this.treeScale.x !== f || this.treeScale.y !== h || !ta(this.projectionDelta.x, this.prevProjectionDelta.x) || !ta(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", m));
    }
    hide() {
      this.isVisible = !1;
    }
    show() {
      this.isVisible = !0;
    }
    scheduleRender(s = !0) {
      if (this.options.visualElement?.scheduleRender(), s) {
        const a = this.getStack();
        a && a.scheduleRender();
      }
      this.resumingFrom && !this.resumingFrom.instance && (this.resumingFrom = void 0);
    }
    createProjectionDeltas() {
      this.prevProjectionDelta = Vt(), this.projectionDelta = Vt(), this.projectionDeltaWithTransform = Vt();
    }
    setAnimationOrigin(s, a = !1, l) {
      const c = this.snapshot, d = c ? c.latestValues : {}, f = { ...this.latestValues }, h = Vt();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const m = ce(), p = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, x = p !== g, b = this.getStack(), w = !b || b.members.length <= 1, v = !!(x && !w && this.options.crossfade === !0 && !this.path.some(kg));
      this.animationProgress = 0;
      let T;
      const D = l?.interpolateProjection(s);
      this.mixTargetDelta = (P) => {
        const N = P / 1e3, C = D?.(N);
        C ? (h.x.translate = C.x, h.x.scale = X(s.x.scale, 1, N), h.x.origin = s.x.origin, h.x.originPoint = s.x.originPoint, h.y.translate = C.y, h.y.scale = X(s.y.scale, 1, N), h.y.origin = s.y.origin, h.y.originPoint = s.y.originPoint) : (la(h.x, s.x, N), la(h.y, s.y, N)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (si(m, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), wg(this.relativeTarget, this.relativeTargetOrigin, m, N), T && Qm(this.relativeTarget, T) && (this.isProjectionDirty = !1), T || (T = ce()), Ie(T, this.relativeTarget)), x && (this.animationValues = f, eg(f, d, this.latestValues, N, v, w)), C && C.rotate !== void 0 && (this.animationValues || (this.animationValues = f), this.animationValues.pathRotation = C.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = N;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(s) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (et(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = Y.update(() => {
        qn.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = tt(0)), this.motionValue.jump(0, !1), this.currentAnimation = lu(this.motionValue, [0, 1e3], {
          ...s,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), s.onUpdate && s.onUpdate(a);
          },
          onComplete: () => {
            s.onComplete && s.onComplete(), this.completeAnimation();
          }
        }), Ch(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const s = this.getStack();
      s && s.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(ag), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const s = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = s;
      let { target: d } = s;
      if (!(!a || !d || !l)) {
        if (this !== s && this.layout && l && du(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          d = this.target || ce();
          const f = we(this.layout.layoutBox.x);
          d.x.min = s.target.x.min, d.x.max = d.x.min + f;
          const h = we(this.layout.layoutBox.y);
          d.y.min = s.target.y.min, d.y.max = d.y.min + h;
        }
        Ie(a, d), zn(a, c), nn(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(s, a) {
      this.sharedNodes.has(s) || this.sharedNodes.set(s, new og()), this.sharedNodes.get(s).add(a);
      const c = a.options.initialPromotionConfig;
      a.promote({
        transition: c ? c.transition : void 0,
        preserveFollowOpacity: c && c.shouldPreserveFollowOpacity ? c.shouldPreserveFollowOpacity(a) : void 0
      });
    }
    isLead() {
      const s = this.getStack();
      return s ? s.lead === this : !0;
    }
    getLead() {
      const { layoutId: s } = this.options;
      return s ? this.getStack()?.lead || this : this;
    }
    getPrevLead() {
      const { layoutId: s } = this.options;
      return s ? this.getStack()?.prevLead : void 0;
    }
    getStack() {
      const { layoutId: s } = this.options;
      if (s)
        return this.root.sharedNodes.get(s);
    }
    promote({ needsReset: s, transition: a, preserveFollowOpacity: l } = {}) {
      const c = this.getStack();
      c && c.promote(this, l), s && (this.projectionDelta = void 0, this.needsReset = !0), a && this.setOptions({ transition: a });
    }
    relegate() {
      const s = this.getStack();
      return s ? s.relegate(this) : !1;
    }
    resetSkewAndRotation() {
      const { visualElement: s } = this.options;
      if (!s)
        return;
      let a = !1;
      const { latestValues: l } = s;
      if ((l.z || l.rotate || l.rotateX || l.rotateY || l.rotateZ || l.skewX || l.skewY) && (a = !0), !a)
        return;
      const c = {};
      l.z && Oi("z", s, c, this.animationValues);
      for (let d = 0; d < Ii.length; d++)
        Oi(`rotate${Ii[d]}`, s, c, this.animationValues), Oi(`skew${Ii[d]}`, s, c, this.animationValues);
      s.render();
      for (const d in c)
        s.setStaticValue(d, c[d]), this.animationValues && (this.animationValues[d] = c[d]);
      s.scheduleRender();
    }
    applyProjectionStyles(s, a) {
      if (!this.instance || this.isSVG)
        return;
      if (!this.isVisible) {
        s.visibility = "hidden";
        return;
      }
      const l = this.getTransformTemplate();
      if (this.needsReset) {
        this.needsReset = !1, s.visibility = "", s.opacity = "", s.pointerEvents = Gn(a?.pointerEvents) || "", s.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (s.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, s.pointerEvents = Gn(a?.pointerEvents) || ""), this.hasProjected && !ht(this.latestValues) && (s.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      s.visibility = "";
      const d = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let f = Zm(this.projectionDeltaWithTransform, this.treeScale, d);
      l && (f = l(d, f)), s.transform = f;
      const { x: h, y: m } = this.projectionDelta;
      s.transformOrigin = `${h.origin * 100}% ${m.origin * 100}% 0`, c.animationValues ? s.opacity = c === this ? d.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : d.opacityExit : s.opacity = c === this ? d.opacity !== void 0 ? d.opacity : "" : d.opacityExit !== void 0 ? d.opacityExit : 0;
      for (const p in Pr) {
        if (d[p] === void 0)
          continue;
        const { correct: g, applyTo: x, isCSSVariable: b } = Pr[p], w = f === "none" ? d[p] : g(d[p], c);
        if (x) {
          const v = x.length;
          for (let T = 0; T < v; T++)
            s[x[T]] = w;
        } else
          b ? this.options.visualElement.renderState.vars[p] = w : s[p] = w;
      }
      this.options.layoutId && (s.pointerEvents = c === this ? Gn(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((s) => s.currentAnimation?.stop()), this.root.nodes.forEach(sa), this.root.sharedNodes.clear();
    }
  };
}
function cg(e) {
  e.updateLayout();
}
function ug(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, o = t.source !== e.layout.source;
    if (r === "size")
      ze((d) => {
        const f = o ? t.measuredBox[d] : t.layoutBox[d], h = we(f);
        f.min = n[d].min, f.max = f.min + h;
      });
    else if (r === "x" || r === "y") {
      const d = r === "x" ? "y" : "x";
      Mr(o ? t.measuredBox[d] : t.layoutBox[d], n[d]);
    } else du(r, t.layoutBox, n) && ze((d) => {
      const f = o ? t.measuredBox[d] : t.layoutBox[d], h = we(n[d]);
      f.max = f.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[d].max = e.relativeTarget[d].min + h);
    });
    const s = Vt();
    nn(s, n, t.layoutBox);
    const a = Vt();
    o ? nn(a, e.applyTransform(i, !0), t.measuredBox) : nn(a, n, t.layoutBox);
    const l = !su(s);
    let c = !1;
    if (!e.resumeFrom) {
      const d = e.getClosestProjectingParent();
      if (d && !d.resumeFrom) {
        const { snapshot: f, layout: h } = d;
        if (f && h) {
          const m = e.options.layoutAnchor || void 0, p = ce();
          si(p, t.layoutBox, f.layoutBox, m);
          const g = ce();
          si(g, n, h.layoutBox, m), ou(p, g) || (c = !0), d.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = p, e.relativeParent = d);
        }
      }
    }
    e.notifyListeners("didUpdate", {
      layout: n,
      snapshot: t,
      delta: a,
      layoutDelta: s,
      hasLayoutChanged: l,
      hasRelativeLayoutChanged: c
    });
  } else if (e.isLead()) {
    const { onExitComplete: n } = e.options;
    n && n();
  }
  e.options.transition = void 0;
}
function dg(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function fg(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function hg(e) {
  e.clearSnapshot();
}
function sa(e) {
  e.clearMeasurements();
}
function pg(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function oa(e) {
  e.isLayoutDirty = !1;
}
function mg(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function gg(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function aa(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function yg(e) {
  e.resolveTargetDelta();
}
function xg(e) {
  e.calcProjection();
}
function bg(e) {
  e.resetSkewAndRotation();
}
function vg(e) {
  e.removeLeadSnapshot();
}
function la(e, t, n) {
  e.translate = X(t.translate, 0, n), e.scale = X(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function ca(e, t, n, i) {
  e.min = X(t.min, n.min, i), e.max = X(t.max, n.max, i);
}
function wg(e, t, n, i) {
  ca(e.x, t.x, n.x, i), ca(e.y, t.y, n.y, i);
}
function kg(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const Tg = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, ua = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), da = ua("applewebkit/") && !ua("chrome/") ? Math.round : Be;
function fa(e) {
  e.min = da(e.min), e.max = da(e.max);
}
function Sg(e) {
  fa(e.x), fa(e.y);
}
function du(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !Gm(ea(t), ea(n), 0.2);
}
function Ng(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const Ag = uu({
  attachResizeListener: (e, t) => dn(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), Bi = {
  current: void 0
}, fu = uu({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!Bi.current) {
      const e = new Ag({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), Bi.current = e;
    }
    return Bi.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), yi = Ut({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function ha(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function Cg(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const o = ha(r, t);
      return !n && typeof o == "function" && (n = !0), o;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const o = i[r];
          typeof o == "function" ? o() : ha(e[r], null);
        }
      };
  };
}
function Pg(...e) {
  return di.useCallback(Cg(...e), e);
}
class Mg extends di.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (Bt(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = Bt(i) && i.offsetWidth || 0, o = Bt(i) && i.offsetHeight || 0, s = getComputedStyle(n), a = this.props.sizeRef.current;
      a.height = parseFloat(s.height), a.width = parseFloat(s.width), a.top = n.offsetTop, a.left = n.offsetLeft, a.right = r - a.width - a.left, a.bottom = o - a.height - a.top, a.direction = s.direction;
    }
    return null;
  }
  /**
   * Required with getSnapshotBeforeUpdate to stop React complaining.
   */
  componentDidUpdate() {
  }
  render() {
    return this.props.children;
  }
}
function Eg({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: o }) {
  const s = Re(), a = L(null), l = L({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = pe(yi), d = o !== !1 ? e.props?.ref ?? e?.ref : void 0, f = Pg(a, d);
  return jr(() => {
    const { width: h, height: m, top: p, left: g, right: x, bottom: b, direction: w } = l.current;
    if (t || o === !1 || !a.current || !h || !m)
      return;
    const v = w === "rtl", T = n === "left" ? v ? `right: ${x}` : `left: ${g}` : v ? `left: ${g}` : `right: ${x}`, D = i === "bottom" ? `bottom: ${b}` : `top: ${p}`;
    a.current.dataset.motionPopId = s;
    const P = document.createElement("style");
    c && (P.nonce = c);
    const N = r ?? document.head;
    return N.appendChild(P), P.sheet && P.sheet.insertRule(`
          [data-motion-pop-id="${s}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${m}px !important;
            ${T}px !important;
            ${D}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), N.contains(P) && N.removeChild(P);
    };
  }, [t]), u(Mg, { isPresent: t, childRef: a, sizeRef: l, pop: o, children: o === !1 ? e : di.cloneElement(e, { ref: f }) });
}
const Dg = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: o, mode: s, anchorX: a, anchorY: l, root: c }) => {
  const d = xn(Rg), f = Re(), h = L(n), m = L(i);
  on(() => {
    h.current = n, m.current = i;
  });
  let p = !0, g = le(() => (p = !1, {
    id: f,
    initial: t,
    isPresent: n,
    custom: r,
    onExitComplete: (x) => {
      d.set(x, !0);
      for (const b of d.values())
        if (!b)
          return;
      i && i();
    },
    register: (x) => (d.set(x, !1), () => {
      d.delete(x), !h.current && !d.size && m.current?.();
    })
  }), [n, d, i]);
  return o && p && (g = { ...g }), le(() => {
    d.forEach((x, b) => d.set(b, !1));
  }, [n]), di.useEffect(() => {
    !n && !d.size && i && i();
  }, [n]), e = u(Eg, { pop: s === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), u(bn.Provider, { value: g, children: e });
};
function Rg() {
  return /* @__PURE__ */ new Map();
}
function hu(e = !0) {
  const t = pe(bn);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, o = Re();
  B(() => {
    if (e)
      return r(o);
  }, [e]);
  const s = ee(() => e && i && i(o), [o, i, e]);
  return !n && i ? [!1, s] : [!0];
}
function Lg() {
  return Vg(pe(bn));
}
function Vg(e) {
  return e === null ? !0 : e.isPresent;
}
const En = (e) => e.key || "";
function pa(e) {
  const t = [];
  return $d.forEach(e, (n) => {
    jd(n) && t.push(n);
  }), t;
}
const ge = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: o = "sync", propagate: s = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [d, f] = hu(s), h = le(() => pa(e), [e]), m = s && !d ? [] : h.map(En), p = L(!0), g = L(h), x = xn(() => /* @__PURE__ */ new Map()), b = L(/* @__PURE__ */ new Set()), [w, v] = F(h), [T, D] = F(h);
  on(() => {
    s && !d && !T.length && f?.();
  }, [d, s, T.length, f]), on(() => {
    p.current = !1, g.current = h;
    for (let C = 0; C < T.length; C++) {
      const M = En(T[C]);
      m.includes(M) ? (x.delete(M), b.current.delete(M)) : x.get(M) !== !0 && x.set(M, !1);
    }
  }, [T, m.length, m.join("-")]);
  const P = [];
  if (h !== w) {
    let C = [...h], M = 0;
    for (const k of T) {
      const $ = m.indexOf(En(k));
      $ === -1 ? (C.splice(M++, 0, k), P.push(k)) : M = $ + P.length + 1;
    }
    return o === "wait" && P.length && (C = P), D(pa(C)), v(h), null;
  }
  process.env.NODE_ENV !== "production" && o === "wait" && T.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: N } = pe(Qr);
  return u(W, { children: T.map((C) => {
    const M = En(C), k = s && !d ? !1 : h === T || m.includes(M), $ = () => {
      if (b.current.has(M))
        return;
      if (x.has(M))
        b.current.add(M), x.set(M, !0);
      else
        return;
      let U = !0;
      x.forEach((K) => {
        K || (U = !1);
      }), U && (N?.(), D(g.current), s && f?.(), i && i());
    };
    return u(Dg, { isPresent: k, initial: !p.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: o, root: c, onExitComplete: k ? void 0 : $, anchorX: a, anchorY: l, children: C }, M);
  }) });
}, pu = Ut({ strict: !1 }), ma = {
  animation: [
    "animate",
    "variants",
    "whileHover",
    "whileTap",
    "exit",
    "whileInView",
    "whileFocus",
    "whileDrag"
  ],
  exit: ["exit"],
  drag: ["drag", "dragControls"],
  focus: ["whileFocus"],
  hover: ["whileHover", "onHoverStart", "onHoverEnd"],
  tap: ["whileTap", "onTap", "onTapStart", "onTapCancel"],
  pan: ["onPan", "onPanStart", "onPanSessionStart", "onPanEnd"],
  inView: ["whileInView", "onViewportEnter", "onViewportLeave"],
  layout: ["layout", "layoutId"]
};
let ga = !1;
function Fg() {
  if (ga)
    return;
  const e = {};
  for (const t in ma)
    e[t] = {
      isEnabled: (n) => ma[t].some((i) => !!n[i])
    };
  Kc(e), ga = !0;
}
function mu() {
  return Fg(), Mm();
}
function Ig(e) {
  const t = mu();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  Kc(t);
}
const xi = /* @__PURE__ */ Ut({});
function Og(e, t) {
  if (gi(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || un(n) ? n : void 0,
      animate: un(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function Bg(e) {
  const { initial: t, animate: n } = Og(e, pe(xi));
  return le(() => ({ initial: t, animate: n }), [ya(t), ya(n)]);
}
function ya(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const Ls = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function gu(e, t, n) {
  for (const i in t)
    !fe(t[i]) && !Qc(i, n) && (e[i] = t[i]);
}
function $g({ transformTemplate: e }, t) {
  return le(() => {
    const n = Ls();
    return Ns(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function jg(e, t) {
  const n = e.style || {}, i = {};
  return gu(i, n, e), Object.assign(i, $g(e, t)), i;
}
function zg(e, t) {
  const n = {}, i = jg(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const yu = () => ({
  ...Ls(),
  attrs: {}
});
function _g(e, t, n, i) {
  const r = le(() => {
    const o = yu();
    return Ic(o, t, Jc(i), e.transformTemplate, e.style), {
      ...o.attrs,
      style: { ...o.style }
    };
  }, [t]);
  if (e.style) {
    const o = {};
    gu(o, e.style, e), r.style = { ...o, ...r.style };
  }
  return r;
}
const Ug = /* @__PURE__ */ new Set([
  "animate",
  "exit",
  "variants",
  "initial",
  "style",
  "values",
  "variants",
  "transition",
  "transformTemplate",
  "custom",
  "inherit",
  "onBeforeLayoutMeasure",
  "onAnimationStart",
  "onAnimationComplete",
  "onUpdate",
  "onDragStart",
  "onDrag",
  "onDragEnd",
  "onMeasureDragConstraints",
  "onDirectionLock",
  "onDragTransitionEnd",
  "_dragX",
  "_dragY",
  "onHoverStart",
  "onHoverEnd",
  "onViewportEnter",
  "onViewportLeave",
  "globalTapTarget",
  "propagate",
  "ignoreStrict",
  "viewport"
]);
function oi(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || Ug.has(e);
}
function Wg(e, t) {
  return e.startsWith("on") ? !oi(e) : t?.(e) ?? !oi(e);
}
function Hg(e, t, n, i) {
  const r = {};
  for (const o in e)
    o === "values" && typeof e.values == "object" || fe(e[o]) || (Wg(o, i) || n === !0 && oi(o) || !t && !oi(o) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && o.startsWith("onDrag")) && (r[o] = e[o]);
  return r;
}
const Gg = [
  "animate",
  "circle",
  "defs",
  "desc",
  "ellipse",
  "g",
  "image",
  "line",
  "filter",
  "marker",
  "mask",
  "metadata",
  "path",
  "pattern",
  "polygon",
  "polyline",
  "rect",
  "stop",
  "switch",
  "symbol",
  "svg",
  "text",
  "tspan",
  "use",
  "view"
];
function Vs(e) {
  return (
    /**
     * If it's not a string, it's a custom React component. Currently we only support
     * HTML custom React components.
     */
    typeof e != "string" || /**
     * If it contains a dash, the element is a custom HTML webcomponent.
     */
    e.includes("-") ? !1 : (
      /**
       * If it's in our list of lowercase SVG tags, it's an SVG component
       */
      !!(Gg.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function qg(e, t, n, { latestValues: i }, r, o = !1, s, a) {
  const c = (s ?? Vs(e) ? _g : zg)(t, i, r, e), d = Hg(t, typeof e == "string", o, a), f = e !== zr ? { ...d, ...c, ref: n } : {}, { children: h } = t, m = le(() => fe(h) ? h.get() : h, [h]);
  return zd(e, {
    ...f,
    children: m
  });
}
function Kg({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: Yg(n, i, r, e),
    renderState: t()
  };
}
function Yg(e, t, n, i) {
  const r = {}, o = i(e, {});
  for (const h in o)
    r[h] = Gn(o[h]);
  let { initial: s, animate: a } = e;
  const l = gi(e), c = Gc(e);
  t && c && !l && e.inherit !== !1 && (s === void 0 && (s = t.initial), a === void 0 && (a = t.animate));
  let d = n ? n.initial === !1 : !1;
  d = d || s === !1;
  const f = d ? a : s;
  if (f && typeof f != "boolean" && !mi(f)) {
    const h = Array.isArray(f) ? f : [f];
    for (let m = 0; m < h.length; m++) {
      const p = xs(e, h[m]);
      if (p) {
        const { transitionEnd: g, transition: x, ...b } = p;
        for (const w in b) {
          let v = b[w];
          if (Array.isArray(v)) {
            const T = d ? v.length - 1 : 0;
            v = v[T];
          }
          v !== null && (r[w] = v);
        }
        for (const w in g)
          r[w] = g[w];
      }
    }
  }
  return r;
}
const xu = (e) => (t, n) => {
  const i = pe(xi), r = pe(bn), o = () => Kg(e, t, i, r);
  return n ? o() : xn(o);
}, Xg = /* @__PURE__ */ xu({
  scrapeMotionValuesFromProps: Rs,
  createRenderState: Ls
}), Qg = /* @__PURE__ */ xu({
  scrapeMotionValuesFromProps: eu,
  createRenderState: yu
}), Zg = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function Jg(e, t, n) {
  const i = L(n);
  jr(() => {
    i.current = n;
  });
  const r = L(null);
  return ee((o) => {
    o && e.onMount?.(o), t && (o ? t.mount(o) : t.unmount());
    const s = i.current;
    if (typeof s == "function")
      if (o) {
        const a = s(o);
        typeof a == "function" && (r.current = a);
      } else r.current ? (r.current(), r.current = null) : s(o);
    else s && (s.current = o);
  }, [t]);
}
const bu = Ut({});
function Pt(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function e0(e, t, n, i, r, o) {
  const { visualElement: s } = pe(xi), a = pe(pu), l = pe(bn), c = pe(yi), d = c.reducedMotion, f = c.skipAnimations, h = L(null), m = L(!1);
  i = i || a.renderer, !h.current && i && (h.current = i(e, {
    visualState: t,
    parent: s,
    props: n,
    presenceContext: l,
    blockInitialAnimation: l ? l.initial === !1 : !1,
    reducedMotionConfig: d,
    skipAnimations: f,
    isSVG: o
  }), m.current && h.current && (h.current.manuallyAnimateOnMount = !0));
  const p = h.current, g = pe(bu);
  p && !p.projection && r && (p.type === "html" || p.type === "svg") && t0(h.current, n, r, g);
  const x = L(!1);
  jr(() => {
    p && x.current && p.update(n, l);
  });
  const b = n[Pc], w = L(!!b && typeof window < "u" && !window.MotionHandoffIsComplete?.(b) && window.MotionHasOptimisedAnimation?.(b));
  return on(() => {
    m.current = !0, p && (x.current = !0, window.MotionIsMounted = !0, p.updateFeatures(), p.scheduleRenderMicrotask(), w.current && p.animationState && p.animationState.animateChanges());
  }), B(() => {
    p && (!w.current && p.animationState && p.animationState.animateChanges(), w.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(b);
    }), w.current = !1), p.enteringChildren = void 0);
  }), p;
}
function t0(e, t, n, i) {
  const { layoutId: r, layout: o, drag: s, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: d, layoutCrossfade: f } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : vu(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: o,
    alwaysMeasureLayout: !!s || a && Pt(a),
    visualElement: e,
    /**
     * TODO: Update options in an effect. This could be tricky as it'll be too late
     * to update by the time layout animations run.
     * We also need to fix this safeToRemove by linking it up to the one returned by usePresence,
     * ensuring it gets called if there's no potential layout animations.
     *
     */
    animationType: typeof o == "string" ? o : "both",
    initialPromotionConfig: i,
    crossfade: f,
    layoutScroll: l,
    layoutRoot: c,
    layoutAnchor: d
  });
}
function vu(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : vu(e.parent);
}
function $i(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && Ig(i);
  const o = n ? n === "svg" : Vs(e), s = o ? Qg : Xg;
  function a(c, d) {
    let f;
    const h = {
      ...pe(yi),
      ...c,
      layoutId: n0(c)
    }, { isStatic: m, isValidProp: p } = h, g = Bg(c), x = s(c, m);
    if (!m && typeof window < "u") {
      i0(h, i);
      const b = r0(h);
      f = b.MeasureLayout, g.visualElement = e0(e, x, h, r, b.ProjectionNode, o);
    }
    return y(xi.Provider, { value: g, children: [f && g.visualElement ? u(f, { visualElement: g.visualElement, ...h }) : null, qg(e, c, Jg(x, g.visualElement, d), x, m, t, o, p)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = _r(a);
  return l[Zg] = e, l;
}
function n0({ layoutId: e }) {
  const t = pe(Qr).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function i0(e, t) {
  const n = pe(pu).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? Tt(!1, i, "lazy-strict-mode") : De(!1, i, "lazy-strict-mode");
  }
}
function r0(e) {
  const t = mu(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function s0(e, t) {
  if (typeof Proxy > "u")
    return $i;
  const n = /* @__PURE__ */ new Map(), i = (o, s) => $i(o, s, e, t), r = (o, s) => (process.env.NODE_ENV !== "production" && fi(!1, "motion() is deprecated. Use motion.create() instead."), i(o, s));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (o, s) => s === "create" ? i : (n.has(s) || n.set(s, $i(s, void 0, e, t)), n.get(s))
  });
}
const o0 = (e, t) => t.isSVG ?? Vs(e) ? new Fm(t) : new Lm(t, {
  allowProjection: e !== zr
});
class a0 extends ut {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = jm(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    mi(t) && (this.unmountControls = t.subscribe(this.node));
  }
  /**
   * Subscribe any provided AnimationControls to the component's VisualElement
   */
  mount() {
    this.updateAnimationControlsSubscription();
  }
  update() {
    const { animate: t } = this.node.getProps(), { animate: n } = this.node.prevProps || {};
    t !== n && this.updateAnimationControlsSubscription();
  }
  unmount() {
    this.node.animationState.reset(), this.unmountControls?.();
  }
}
let l0 = 0;
class c0 extends ut {
  constructor() {
    super(...arguments), this.id = l0++, this.isExitComplete = !1;
  }
  update() {
    if (!this.node.presenceContext)
      return;
    const { isPresent: t, onExitComplete: n } = this.node.presenceContext, { isPresent: i } = this.node.prevPresenceContext || {};
    if (!this.node.animationState || t === i)
      return;
    if (t && i === !1) {
      if (this.isExitComplete) {
        const { initial: o, custom: s } = this.node.getProps();
        if (typeof o == "string" || typeof o == "object" && o !== null && !Array.isArray(o)) {
          const a = bt(this.node, o, s);
          if (a) {
            const { transition: l, transitionEnd: c, ...d } = a;
            for (const f in d)
              this.node.getValue(f)?.jump(d[f]);
          }
        }
        this.node.animationState.reset(), this.node.animationState.animateChanges();
      } else
        this.node.animationState.setActive("exit", !1);
      this.isExitComplete = !1;
      return;
    }
    const r = this.node.animationState.setActive("exit", !t);
    n && !t && r.then(() => {
      this.isExitComplete = !0, n(this.id);
    });
  }
  mount() {
    const { register: t, onExitComplete: n } = this.node.presenceContext || {};
    n && n(this.id), t && (this.unmount = t(this.id));
  }
  unmount() {
  }
}
const u0 = {
  animation: {
    Feature: a0
  },
  exit: {
    Feature: c0
  }
};
function Sn(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const d0 = (e) => (t) => Ms(t) && e(t, Sn(t));
function rn(e, t, n, i) {
  return dn(e, t, d0(n), i);
}
const wu = ({ current: e }) => e ? e.ownerDocument.defaultView : null, xa = (e, t) => Math.abs(e - t);
function f0(e, t) {
  const n = xa(e.x, t.x), i = xa(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const ba = /* @__PURE__ */ new Set(["auto", "scroll"]);
class ku {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: o = !1, distanceThreshold: s = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (p) => {
      this.handleScroll(p.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = Dn(this.lastRawMoveEventInfo, this.transformPagePoint));
      const p = ji(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, x = f0(p.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !x)
        return;
      const { point: b } = p, { timestamp: w } = ue;
      this.history.push({ ...b, timestamp: w });
      const { onStart: v, onMove: T } = this.handlers;
      g || (v && v(this.lastMoveEvent, p), this.startEvent = this.lastMoveEvent), T && T(this.lastMoveEvent, p);
    }, this.handlePointerMove = (p, g) => {
      this.lastMoveEvent = p, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = Dn(g, this.transformPagePoint), Y.update(this.updatePoint, !0);
    }, this.handlePointerUp = (p, g) => {
      this.end();
      const { onEnd: x, onSessionEnd: b, resumeAnimation: w } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && w && w(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const v = ji(p.type === "pointercancel" ? this.lastMoveEventInfo : Dn(g, this.transformPagePoint), this.history);
      this.startEvent && x && x(p, v), b && b(p, v);
    }, !Ms(t))
      return;
    this.dragSnapToOrigin = o, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = s, this.contextWindow = r || window;
    const l = Sn(t), c = Dn(l, this.transformPagePoint), { point: d } = c, { timestamp: f } = ue;
    this.history = [{ ...d, timestamp: f }];
    const { onSessionStart: h } = n;
    h && h(t, ji(c, this.history));
    const m = { passive: !0, capture: !0 };
    this.removeListeners = vn(rn(this.contextWindow, "pointermove", this.handlePointerMove, m), rn(this.contextWindow, "pointerup", this.handlePointerUp, m), rn(this.contextWindow, "pointercancel", this.handlePointerUp, m)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (ba.has(i.overflowX) || ba.has(i.overflowY)) && this.scrollPositions.set(n, {
        x: n.scrollLeft,
        y: n.scrollTop
      }), n = n.parentElement;
    }
    this.scrollPositions.set(window, {
      x: window.scrollX,
      y: window.scrollY
    }), window.addEventListener("scroll", this.onElementScroll, {
      capture: !0
    }), window.addEventListener("scroll", this.onWindowScroll), this.removeScrollListeners = () => {
      window.removeEventListener("scroll", this.onElementScroll, {
        capture: !0
      }), window.removeEventListener("scroll", this.onWindowScroll);
    };
  }
  /**
   * Handle scroll compensation during drag.
   *
   * For element scroll: adjusts history origin since pageX/pageY doesn't change.
   * For window scroll: adjusts lastMoveEventInfo since pageX/pageY would change.
   */
  handleScroll(t) {
    const n = this.scrollPositions.get(t);
    if (!n)
      return;
    const i = t === window, r = i ? { x: window.scrollX, y: window.scrollY } : {
      x: t.scrollLeft,
      y: t.scrollTop
    }, o = { x: r.x - n.x, y: r.y - n.y };
    o.x === 0 && o.y === 0 || (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += o.x, this.lastMoveEventInfo.point.y += o.y) : this.history.length > 0 && (this.history[0].x -= o.x, this.history[0].y -= o.y), this.scrollPositions.set(t, r), Y.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), et(this.updatePoint);
  }
}
function Dn(e, t) {
  return t ? { point: t(e.point) } : e;
}
function va(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function ji({ point: e }, t) {
  return {
    point: e,
    delta: va(e, Tu(t)),
    offset: va(e, h0(t)),
    velocity: p0(t, 0.1)
  };
}
function h0(e) {
  return e[0];
}
function Tu(e) {
  return e[e.length - 1];
}
function p0(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = Tu(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ Ae(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ Ae(t) * 2 && (i = e[1]);
  const o = /* @__PURE__ */ Me(r.timestamp - i.timestamp);
  if (o === 0)
    return { x: 0, y: 0 };
  const s = {
    x: (r.x - i.x) / o,
    y: (r.y - i.y) / o
  };
  return s.x === 1 / 0 && (s.x = 0), s.y === 1 / 0 && (s.y = 0), s;
}
function m0(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? X(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? X(n, e, i.max) : Math.min(e, n)), e;
}
function wa(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function g0(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: wa(e.x, n, r),
    y: wa(e.y, t, i)
  };
}
function ka(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function y0(e, t) {
  return {
    x: ka(e.x, t.x),
    y: ka(e.y, t.y)
  };
}
function x0(e, t) {
  let n = 0.5;
  const i = we(e), r = we(t);
  return r > i ? n = /* @__PURE__ */ zt(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ zt(e.min, e.max - r, t.min)), $e(0, 1, n);
}
function b0(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Er = 0.35;
function v0(e = Er) {
  return e === !1 ? e = 0 : e === !0 && (e = Er), {
    x: Ta(e, "left", "right"),
    y: Ta(e, "top", "bottom")
  };
}
function Ta(e, t, n) {
  return {
    min: Sa(e, t),
    max: Sa(e, n)
  };
}
function Sa(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const w0 = /* @__PURE__ */ new WeakMap();
class k0 {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = ce(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const o = (f) => {
      n && this.snapToCursor(Sn(f).point), this.stopAnimation();
    }, s = (f, h) => {
      const { drag: m, dragPropagation: p, onDragStart: g } = this.getProps();
      if (m && !p && (this.openDragLock && this.openDragLock(), this.openDragLock = lm(m), !this.openDragLock))
        return;
      this.latestPointerEvent = f, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), ze((b) => {
        let w = this.getAxisMotionValue(b).get() || 0;
        if (He.test(w)) {
          const { projection: v } = this.visualElement;
          if (v && v.layout) {
            const T = v.layout.layoutBox[b];
            T && (w = we(T) * (parseFloat(w) / 100));
          }
        }
        this.originPoint[b] = w;
      }), g && Y.update(() => g(f, h), !1, !0), Sr(this.visualElement, "transform");
      const { animationState: x } = this.visualElement;
      x && x.setActive("whileDrag", !0);
    }, a = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h;
      const { dragPropagation: m, dragDirectionLock: p, onDirectionLock: g, onDrag: x } = this.getProps();
      if (!m && !this.openDragLock)
        return;
      const { offset: b } = h;
      if (p && this.currentDirection === null) {
        this.currentDirection = S0(b), this.currentDirection !== null && g && g(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, b), this.updateAxis("y", h.point, b), this.visualElement.render(), x && Y.update(() => x(f, h), !1, !0);
    }, l = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h, this.stop(f, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: f } = this.getProps();
      (f || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: d } = this.getProps();
    this.panSession = new ku(t, {
      onSessionStart: o,
      onStart: s,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: d,
      distanceThreshold: i,
      contextWindow: wu(this.visualElement),
      element: this.visualElement.current
    });
  }
  /**
   * @internal
   */
  stop(t, n) {
    const i = t || this.latestPointerEvent, r = n || this.latestPanInfo, o = this.isDragging;
    if (this.cancel(), !o || !r || !i)
      return;
    const { velocity: s } = r;
    this.startAnimation(s);
    const { onDragEnd: a } = this.getProps();
    a && Y.postRender(() => a(i, r));
  }
  /**
   * @internal
   */
  cancel() {
    this.isDragging = !1;
    const { projection: t, animationState: n } = this.visualElement;
    t && (t.isAnimationBlocked = !1), this.endPanSession();
    const { dragPropagation: i } = this.getProps();
    !i && this.openDragLock && (this.openDragLock(), this.openDragLock = null), n && n.setActive("whileDrag", !1);
  }
  /**
   * Clean up the pan session without modifying other drag state.
   * This is used during unmount to ensure event listeners are removed
   * without affecting projection animations or drag locks.
   * @internal
   */
  endPanSession() {
    this.panSession && this.panSession.end(), this.panSession = void 0;
  }
  updateAxis(t, n, i) {
    const { drag: r } = this.getProps();
    if (!i || !Rn(t, r, this.currentDirection))
      return;
    const o = this.getAxisMotionValue(t);
    let s = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (s = m0(s, this.constraints[t], this.elastic[t])), o.set(s);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && Pt(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = g0(i.layoutBox, t) : this.constraints = !1, this.elastic = v0(n), r !== this.constraints && !Pt(t) && i && this.constraints && !this.hasMutatedConstraints && ze((o) => {
      this.constraints !== !1 && this.getAxisMotionValue(o) && (this.constraints[o] = b0(i.layoutBox[o], this.constraints[o]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !Pt(t))
      return !1;
    const i = t.current;
    De(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const o = nm(i, r.root, this.visualElement.getTransformPagePoint());
    let s = y0(r.layout.layoutBox, o);
    if (n) {
      const a = n(Jp(s));
      this.hasMutatedConstraints = !!a, a && (s = Bc(a));
    }
    return s;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: o, dragSnapToOrigin: s, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = ze((d) => {
      if (!Rn(d, n, this.currentDirection))
        return;
      let f = l && l[d] || {};
      (s === !0 || s === d) && (f = { min: 0, max: 0 });
      const h = r ? 200 : 1e6, m = r ? 40 : 1e7, p = {
        type: "inertia",
        velocity: i ? t[d] : 0,
        bounceStiffness: h,
        bounceDamping: m,
        timeConstant: 750,
        restDelta: 1,
        restSpeed: 10,
        ...o,
        ...f
      };
      return this.startAxisValueAnimation(d, p);
    });
    return Promise.all(c).then(a);
  }
  startAxisValueAnimation(t, n) {
    const i = this.getAxisMotionValue(t);
    return Sr(this.visualElement, t), i.start(pi(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    ze((t) => this.getAxisMotionValue(t).stop());
  }
  /**
   * Drag works differently depending on which props are provided.
   *
   * - If _dragX and _dragY are provided, we output the gesture delta directly to those motion values.
   * - Otherwise, we apply the delta to the x/y motion values.
   */
  getAxisMotionValue(t) {
    const n = `_drag${t.toUpperCase()}`, r = this.visualElement.getProps()[n];
    return r || this.visualElement.getValue(t, this.visualElement.latestValues[t] ?? 0);
  }
  snapToCursor(t) {
    ze((n) => {
      const { drag: i } = this.getProps();
      if (!Rn(n, i, this.currentDirection))
        return;
      const { projection: r } = this.visualElement, o = this.getAxisMotionValue(n);
      if (r && r.layout) {
        const { min: s, max: a } = r.layout.layoutBox[n], l = o.get() || 0;
        o.set(t[n] - X(s, a, 0.5) + l);
      }
    });
  }
  /**
   * When the viewport resizes we want to check if the measured constraints
   * have changed and, if so, reposition the element within those new constraints
   * relative to where it was before the resize.
   */
  scalePositionWithinConstraints() {
    if (!this.visualElement.current)
      return;
    const { drag: t, dragConstraints: n } = this.getProps(), { projection: i } = this.visualElement;
    if (!Pt(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    ze((s) => {
      const a = this.getAxisMotionValue(s);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[s] = x0({ min: l, max: l }, this.constraints[s]);
      }
    });
    const { transformTemplate: o } = this.visualElement.getProps();
    this.visualElement.current.style.transform = o ? o({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), ze((s) => {
      if (!Rn(s, t, null))
        return;
      const a = this.getAxisMotionValue(s), { min: l, max: c } = this.constraints[s];
      a.set(X(l, c, r[s]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    w0.set(this.visualElement, this);
    const t = this.visualElement.current, n = rn(t, "pointerdown", (c) => {
      const { drag: d, dragListener: f = !0 } = this.getProps(), h = c.target, m = h !== t && pm(h);
      d && f && !m && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      Pt(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = T0(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: o } = this.visualElement, s = o.addEventListener("measure", r);
    o && !o.layout && (o.root && o.root.updateScroll(), o.updateLayout()), Y.read(r);
    const a = dn(window, "resize", () => this.scalePositionWithinConstraints()), l = o.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: d }) => {
      this.isDragging && d && (ze((f) => {
        const h = this.getAxisMotionValue(f);
        h && (this.originPoint[f] += c[f].translate, h.set(h.get() + c[f].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), s(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: o = !1, dragElastic: s = Er, dragMomentum: a = !0 } = t;
    return {
      ...t,
      drag: n,
      dragDirectionLock: i,
      dragPropagation: r,
      dragConstraints: o,
      dragElastic: s,
      dragMomentum: a
    };
  }
}
function Na(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function T0(e, t, n) {
  const i = Bo(e, Na(n)), r = Bo(t, Na(n));
  return () => {
    i(), r();
  };
}
function Rn(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function S0(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class N0 extends ut {
  constructor(t) {
    super(t), this.removeGroupControls = Be, this.removeListeners = Be, this.controls = new k0(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || Be;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const zi = (e) => (t, n) => {
  e && Y.update(() => e(t, n), !1, !0);
};
class A0 extends ut {
  constructor() {
    super(...arguments), this.removePointerDownListener = Be;
  }
  onPointerDown(t) {
    this.session = new ku(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: wu(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: zi(t),
      onStart: zi(n),
      onMove: zi(i),
      onEnd: (o, s) => {
        delete this.session, r && Y.postRender(() => r(o, s));
      }
    };
  }
  mount() {
    this.removePointerDownListener = rn(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let _i = !1;
class C0 extends _d {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: o } = t;
    o && (n.group && n.group.add(o), i && i.register && r && i.register(o), _i && o.root.didUpdate(), o.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), o.setOptions({
      ...o.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), qn.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: o } = this.props, { projection: s } = i;
    return s && (s.isPresent = o, t.layoutDependency !== n && s.setOptions({
      ...s.options,
      layoutDependency: n
    }), _i = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== o ? s.willUpdate() : this.safeToRemove(), t.isPresent !== o && (o ? s.promote() : s.relegate() || Y.postRender(() => {
      const a = s.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), Ps.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    _i = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function Su(e) {
  const [t, n] = hu(), i = pe(Qr);
  return u(C0, { ...e, layoutGroup: i, switchLayoutGroup: pe(bu), isPresent: t, safeToRemove: n });
}
const P0 = {
  pan: {
    Feature: A0
  },
  drag: {
    Feature: N0,
    ProjectionNode: fu,
    MeasureLayout: Su
  }
};
function Aa(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, o = i[r];
  o && Y.postRender(() => o(t, Sn(t)));
}
class M0 extends ut {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = um(t, (n, i) => (Aa(this.node, i, "Start"), (r) => Aa(this.node, r, "End"))));
  }
  unmount() {
  }
}
class E0 extends ut {
  constructor() {
    super(...arguments), this.isActive = !1;
  }
  onFocus() {
    let t = !1;
    try {
      t = this.node.current.matches(":focus-visible");
    } catch {
      t = !0;
    }
    !t || !this.node.animationState || (this.node.animationState.setActive("whileFocus", !0), this.isActive = !0);
  }
  onBlur() {
    !this.isActive || !this.node.animationState || (this.node.animationState.setActive("whileFocus", !1), this.isActive = !1);
  }
  mount() {
    this.unmount = vn(dn(this.node.current, "focus", () => this.onFocus()), dn(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function Ca(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), o = i[r];
  o && Y.postRender(() => o(t, Sn(t)));
}
class D0 extends ut {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = gm(t, (r, o) => (Ca(this.node, o, "Start"), (s, { success: a }) => Ca(this.node, s, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Dr = /* @__PURE__ */ new WeakMap(), Ui = /* @__PURE__ */ new WeakMap(), R0 = (e) => {
  const t = Dr.get(e.target);
  t && t(e);
}, L0 = (e) => {
  e.forEach(R0);
};
function V0({ root: e, ...t }) {
  const n = e || document;
  Ui.has(n) || Ui.set(n, {});
  const i = Ui.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(L0, { root: e, ...t })), i[r];
}
function F0(e, t, n) {
  const i = V0(t);
  return Dr.set(e, n), i.observe(e), () => {
    Dr.delete(e), i.unobserve(e);
  };
}
const I0 = {
  some: 0,
  all: 1
};
class O0 extends ut {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: o } = t, s = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : I0[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, o && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: d, onViewportLeave: f } = this.node.getProps(), h = c ? d : f;
      h && h(l);
    };
    this.stopObserver = F0(this.node.current, s, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(B0(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function B0({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const $0 = {
  inView: {
    Feature: O0
  },
  tap: {
    Feature: D0
  },
  focus: {
    Feature: E0
  },
  hover: {
    Feature: M0
  }
}, j0 = {
  layout: {
    ProjectionNode: fu,
    MeasureLayout: Su
  }
}, z0 = {
  ...u0,
  ...$0,
  ...P0,
  ...j0
}, _0 = /* @__PURE__ */ s0(z0, o0);
function Nu(e) {
  const t = xn(() => tt(e)), { isStatic: n } = pe(yi);
  if (n) {
    const [, i] = F(e);
    B(() => t.on("change", i), []);
  }
  return t;
}
function Au(e, t) {
  const n = Nu(t()), i = () => n.set(t());
  return i(), on(() => {
    const r = () => Y.preRender(i, !1, !0), o = e.map((s) => s.on("change", r));
    return () => {
      o.forEach((s) => s()), et(i);
    };
  }), n;
}
function U0(e) {
  en.current = [], e();
  const t = Au(en.current, e);
  return en.current = void 0, t;
}
function W0(e, t, n, i) {
  if (typeof e == "function")
    return U0(e);
  const o = typeof t == "function" ? t : Am(t, n, i), s = Array.isArray(e) ? Pa(e, o) : Pa([e], ([l]) => o(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (s.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), s;
}
function Pa(e, t) {
  const n = xn(() => []);
  return Au(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function re() {
  !Ds.current && qc();
  const [e] = F(ii.current);
  return process.env.NODE_ENV !== "production" && fi(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function Fs(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function Cu(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && Fs(t) ? ks(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function H0(e, t, n) {
  return e * (t + 1) + n * t;
}
function Ma(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function G0(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (wt(e, r), i--);
  }
}
function q0(e, t, n, i, r, o) {
  G0(e, r, o);
  for (let s = 0; s < t.length; s++)
    e.push({
      value: t[s],
      at: X(r, o, i[s]),
      easing: /* @__PURE__ */ ql(n, s)
    });
}
function K0(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function Y0(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const X0 = "easeInOut", Wi = 20;
function Q0(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const o = t.duration || 0.3, s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let d = 0, f = 0, h = 0;
  for (let m = 0; m < e.length; m++) {
    const p = e[m];
    if (typeof p == "string") {
      c.set(p, f);
      continue;
    } else if (!Array.isArray(p)) {
      c.set(p.name, Ma(f, p.at, d, c));
      continue;
    }
    let [g, x, b = {}] = p;
    b.at !== void 0 && (f = Ma(f, b.at, d, c));
    let w = 0;
    const v = (T, D, P, N = 0, C = 0) => {
      const M = Z0(T), { delay: k = 0, times: $ = dc(M), type: U = t.type || "keyframes", repeat: K, repeatType: ye, repeatDelay: ae = 0, ...xe } = D;
      let { ease: ne = t.ease || "easeOut", duration: G } = D;
      const se = typeof k == "function" ? k(N, C) : k, J = M.length, S = gs(U) ? U : r?.[U || "keyframes"];
      if (J <= 2 && S) {
        let z = 100;
        if (J === 2 && t1(M)) {
          const Ve = M[1] - M[0];
          z = Math.abs(Ve);
        }
        const q = {
          ...t,
          ...xe
        };
        G !== void 0 && (q.duration = /* @__PURE__ */ Ae(G));
        const R = oc(q, z, S);
        ne = R.ease, G = R.duration;
      }
      G ?? (G = o);
      const E = f + se;
      $.length === 1 && $[0] === 0 && ($[1] = 1);
      const A = $.length - M.length;
      if (A > 0 && uc($, A), M.length === 1 && M.unshift(null), K && Tt(K < Wi, `Sequence segments can't repeat ${K} times — ignoring repeat option. Use a value below ${Wi} or apply repeat at the sequence level instead.`), K && K < Wi) {
        const z = G > 0 ? ae / G : 0;
        G = H0(G, K, ae);
        const q = [...M], R = [...$];
        ne = Array.isArray(ne) ? [...ne] : [ne];
        const Ve = [...ne], Fe = ye === "reverse" || ye === "mirror";
        let Ye = q, st = Ve;
        Fe && (Ye = [...q].reverse(), ye === "reverse" && (st = [...Ve].reverse().map((ke) => typeof ke == "function" ? /* @__PURE__ */ ns(ke) : ke)));
        for (let ke = 0; ke < K; ke++) {
          const je = Fe && ke % 2 === 0, he = je ? Ye : q, Q = je ? st : Ve, Te = (ke + 1) * (1 + z);
          z > 0 && (M.push(M[M.length - 1]), $.push(Te), ne.push("linear")), M.push(...he);
          for (let be = 0; be < he.length; be++)
            $.push(R[be] + Te), ne.push(be === 0 ? "linear" : /* @__PURE__ */ ql(Q, be - 1));
        }
        K0($, K, z);
      }
      const I = E + G;
      q0(P, M, ne, $, E, I), w = Math.max(se + G, w), h = Math.max(I, h);
    };
    if (fe(g)) {
      const T = Ea(g, a);
      v(x, b, Da("default", T));
    } else {
      const T = Cu(g, x, i, l), D = T.length;
      for (let P = 0; P < D; P++) {
        x = x, b = b;
        const N = T[P], C = Ea(N, a);
        for (const M in x)
          v(x[M], J0(b, M), Da(M, C), P, D);
      }
    }
    d = f, f += w;
  }
  return a.forEach((m, p) => {
    for (const g in m) {
      const x = m[g];
      x.sort(Y0);
      const b = [], w = [], v = [];
      for (let N = 0; N < x.length; N++) {
        const { at: C, value: M, easing: k } = x[N];
        b.push(M), w.push(/* @__PURE__ */ zt(0, h, C)), v.push(k || "easeOut");
      }
      w[0] !== 0 && (w.unshift(0), b.unshift(b[0]), v.unshift(X0)), w[w.length - 1] !== 1 && (w.push(1), b.push(null)), s.has(p) || s.set(p, {
        keyframes: {},
        transition: {}
      });
      const T = s.get(p);
      T.keyframes[g] = b;
      const { type: D, ...P } = t;
      T.transition[g] = {
        ...P,
        duration: h,
        ease: v,
        times: w,
        ...n
      };
    }
  }), s;
}
function Ea(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function Da(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function Z0(e) {
  return Array.isArray(e) ? e : [e];
}
function J0(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const e1 = (e) => typeof e == "number", t1 = (e) => e.every(e1);
function n1(e, t) {
  return fe(e) || typeof e == "number" || typeof e == "string" && !Fs(t);
}
function Pu(e, t, n, i) {
  const r = [];
  if (n1(e, t))
    r.push(lu(e, Fs(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const o = Cu(e, t, i), s = o.length;
    De(!!s, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < s; a++) {
      const l = o[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, s)), l instanceof Element ? r.push(...om(l, t, c, Hc.get(l))) : r.push(...Vc(Vp(l) ?? am, l, t, c));
    }
  }
  return r;
}
function i1(e, t, n) {
  const i = [], r = e.map((s) => {
    if (Array.isArray(s) && typeof s[0] == "function") {
      const a = s[0], l = tt(0);
      return l.on("change", a), s.length === 1 ? [l, [0, 1]] : s.length === 2 ? [l, [0, 1], s[1]] : [l, s[1], s[2]];
    }
    return s;
  });
  return Q0(r, t, n, { spring: cn }).forEach(({ keyframes: s, transition: a }, l) => {
    i.push(...Pu(l, s, a));
  }), i;
}
function r1(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function s1(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(o, s, a) {
    let l = [], c;
    const d = {};
    if (n !== void 0 && (d.reduceMotion = n), i !== void 0 && (d.skipAnimations = i), r1(o)) {
      const { onComplete: h, ...m } = s || {};
      typeof h == "function" && (c = h), l = i1(o, { ...d, ...m }, t);
    } else {
      const { onComplete: h, ...m } = a || {};
      typeof h == "function" && (c = h), l = Pu(o, s, { ...d, ...m }, t);
    }
    const f = new op(l);
    return c && f.finished.then(c), t && (t.animations.push(f), f.finished.then(() => {
      wt(t.animations, f);
    })), f;
  }
  return r;
}
const Hi = Object.assign(s1(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: Lp,
  removeEffect: Rc
}), _ = _0;
function fn(e) {
  return `REV ${String(Math.max(0, e ?? 0)).padStart(2, "0")}`;
}
function K2(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function Mu(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Nn(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : Mu(t);
}
function Eu(e, t = Date.now()) {
  if (!e) return null;
  const n = Math.max(0, Math.round((t - new Date(e).getTime()) / 1e3));
  if (n < 60) return "just now";
  const i = Math.round(n / 60);
  if (i < 60) return `${i}m ago`;
  const r = Math.round(i / 60);
  if (r < 24) return `${r}h ago`;
  const o = Math.round(r / 24);
  if (o < 7) return `${o}d ago`;
  const s = Math.round(o / 7);
  return s < 8 ? `${s}w ago` : `${Math.round(o / 30)}mo ago`;
}
function o1(e) {
  return !e || e.length !== 3 ? null : e.map((t) => Math.round(t * 10) / 10).join(" × ");
}
function Y2(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function Ue(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const a1 = typeof window > "u" ? B : Wt, l1 = te.out;
function Is(e) {
  const t = L(null), [n, i] = F(0), [r, o] = F(!1), [s, a] = F(e), l = L(e);
  l.current !== e && (l.current = e, s && a(!1)), a1(() => {
    const d = t.current;
    if (!d) return;
    const f = () => {
      const m = d.getBoundingClientRect().height;
      i((p) => Math.abs(p - m) < 0.5 ? p : m);
    };
    if (f(), o(!0), typeof ResizeObserver > "u") return;
    const h = new ResizeObserver(f);
    return h.observe(d), () => h.disconnect();
  }, []);
  const c = re();
  return {
    ref: t,
    height: n,
    animate: { height: e ? s || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : H.settle, ease: l1 },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const c1 = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function ai(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function u1({ startedAt: e, className: t }) {
  const [n, i] = F(() => Date.now());
  B(() => {
    const o = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(o);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ u("span", { "aria-hidden": "true", className: t, children: Nn(r) });
}
function Du({ open: e }) {
  const t = re() === !0;
  return /* @__PURE__ */ u(
    _.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : H.tick, ease: te.out },
      children: /* @__PURE__ */ u(j, { name: "chevron-down" })
    }
  );
}
function Ru({ open: e, id: t, className: n, children: i }) {
  const r = Is(e);
  return /* @__PURE__ */ u(_.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function d1(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(ai(e, Date.now()))} seconds`;
  const n = ai(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function Lu({ step: e, defaultOpen: t }) {
  const [n, i] = F(t ?? e.status === "failed");
  B(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = Re(), o = e.status === "running", s = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
  return /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ y(
      "button",
      {
        type: "button",
        onClick: c ? () => i((d) => !d) : void 0,
        "aria-expanded": c ? n : void 0,
        "aria-controls": c ? r : void 0,
        className: V(
          "flex min-h-[28px] w-full items-center gap-2 rounded-[3px] px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          s ? "bg-fail-wash" : o ? "bg-accent-wash" : "bg-transparent",
          c && !s && !o && "hover:bg-raised",
          !c && "cursor-default"
        ),
        children: [
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: V("flex shrink-0 items-center", s ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ u(j, { name: c1[e.status] }) }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: V("mono-label shrink-0", s ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          o ? /* @__PURE__ */ u(u1, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: Nn(ai(e, Date.now())) }),
          c ? /* @__PURE__ */ u(Du, { open: n }) : null,
          /* @__PURE__ */ u("span", { className: "sr-only", children: d1(e) })
        ]
      }
    ),
    /* @__PURE__ */ y(Ru, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
      /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "absolute top-0 bottom-0 left-[13px] w-px bg-line-soft" }),
      a ? /* @__PURE__ */ y("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ u("span", { className: "mono-label text-muted", children: "INPUT" }),
        /* @__PURE__ */ u("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: a })
      ] }) : null,
      l ? /* @__PURE__ */ y("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ u("span", { className: "mono-label text-muted", children: "OUTPUT" }),
        /* @__PURE__ */ u("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: l })
      ] }) : null
    ] })
  ] });
}
function f1(e) {
  const t = [];
  let n = [];
  const i = () => {
    n.length >= 3 ? t.push({ kind: "group", steps: n }) : n.forEach((r) => t.push({ kind: "step", step: r })), n = [];
  };
  for (const r of e) {
    if (r.status === "done") {
      n.push(r);
      continue;
    }
    i(), t.push({ kind: "step", step: r });
  }
  return i(), t;
}
function h1({ steps: e, defaultCollapsed: t }) {
  const [n, i] = F(!t), r = Re();
  B(() => {
    t && i(!1);
  }, [t]);
  const o = e.reduce((s, a) => s + ai(a, Date.now()), 0);
  return /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ y(
      "button",
      {
        type: "button",
        onClick: () => i((s) => !s),
        "aria-expanded": n,
        "aria-controls": r,
        className: "flex min-h-[28px] items-center gap-2 self-start rounded-[3px] px-2 hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
        children: [
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ u(j, { name: "dots" }) }),
          /* @__PURE__ */ y("span", { className: "mono-label text-muted", children: [
            e.length,
            " STEPS"
          ] }),
          /* @__PURE__ */ y("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ u("span", { "aria-hidden": "true", children: "· " }),
            Nn(o)
          ] }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ u(Du, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ u(Ru, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((s) => /* @__PURE__ */ u(Lu, { step: s }, s.id)) })
  ] });
}
function p1({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ u("div", { className: "flex flex-col gap-[2px]", children: f1(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ u(h1, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ u(Lu, { step: n.step }, n.step.id)
  ) });
}
function m1({ findings: e, passed: t }) {
  const n = e.filter((o) => o.severity === "fail"), i = e.filter((o) => o.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ y("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ y("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(j, { name: "check" }) }),
      /* @__PURE__ */ u("span", { className: "mono-id text-ink-soft uppercase [letter-spacing:0.06em]", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ y("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(j, { name: "xmark" }) }),
      /* @__PURE__ */ y("span", { className: "mono-id text-ink-soft uppercase [letter-spacing:0.06em]", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((o, s) => /* @__PURE__ */ y("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ u("span", { className: V("flex h-[14px] items-center", o.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(j, { name: "warning" }) }),
      /* @__PURE__ */ u("span", { className: "mono-id shrink-0 text-ink-soft uppercase [letter-spacing:0.06em]", children: o.label || o.rule }),
      /* @__PURE__ */ u("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: o.message })
    ] }, `${o.rule}-${s}`))
  ] });
}
function g1({ startedAt: e }) {
  const [t, n] = F(() => Date.now());
  return B(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ u(W, { children: Nn(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function X2({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", o = e.status === "error" ? e.error?.trim().split(`
`).pop() || "Something broke on my end." : null, s = [
    e.revision != null ? fn(e.revision) : null,
    n ? /* @__PURE__ */ u(g1, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? Mu(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ y("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ y("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ y("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(j, { name: "check" }) }) : n ? null : /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(j, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ u("span", { className: "mono-caption text-muted [letter-spacing:0.06em]", children: s.map((a, l) => /* @__PURE__ */ y("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ y("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ u(p1, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ u(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ u(m1, { findings: e.findings, passed: i }) : null,
      o ? /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: o }) : null
    ] })
  ] });
}
function Ra(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const hn = vi(/[A-Za-z]/), Os = vi(/[\dA-Za-z]/);
function y1(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function Ft(e) {
  return e !== null && e < -2;
}
function Pe(e) {
  return e !== null && (e < 0 || e === 32);
}
function Qe(e) {
  return e === -2 || e === -1 || e === 32;
}
const bi = vi(new RegExp("\\p{P}|\\p{S}", "u")), kt = vi(/\s/);
function vi(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function x1(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const wi = (
  // Note: overloads in JSDoc can’t yet use different `@template`s.
  /**
   * @type {(
   *   (<Condition extends string>(test: Condition) => (node: unknown, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node & {type: Condition}) &
   *   (<Condition extends Props>(test: Condition) => (node: unknown, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node & Condition) &
   *   (<Condition extends TestFunction>(test: Condition) => (node: unknown, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node & Predicate<Condition, Node>) &
   *   ((test?: null | undefined) => (node?: unknown, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node) &
   *   ((test?: Test) => Check)
   * )}
   */
  /**
   * @param {Test} [test]
   * @returns {Check}
   */
  (function(e) {
    if (e == null)
      return k1;
    if (typeof e == "function")
      return ki(e);
    if (typeof e == "object")
      return Array.isArray(e) ? b1(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        v1(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return w1(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function b1(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = wi(e[n]);
  return ki(i);
  function i(...r) {
    let o = -1;
    for (; ++o < t.length; )
      if (t[o].apply(this, r)) return !0;
    return !1;
  }
}
function v1(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return ki(n);
  function n(i) {
    const r = (
      /** @type {Record<string, unknown>} */
      /** @type {unknown} */
      i
    );
    let o;
    for (o in e)
      if (r[o] !== t[o]) return !1;
    return !0;
  }
}
function w1(e) {
  return ki(t);
  function t(n) {
    return n && n.type === e;
  }
}
function ki(e) {
  return t;
  function t(n, i, r) {
    return !!(T1(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function k1() {
  return !0;
}
function T1(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const Vu = [], S1 = !0, sn = !1, Rr = "skip";
function Fu(e, t, n, i) {
  if (!e || typeof e != "object")
    throw new Error("Unexpected value `" + e + "` for `tree`, expected node");
  let r = !0, o, s, a, l;
  if (typeof n == "function" || n && typeof n == "object" ? (o = /** @type {Test} */
  t, s = n, i && (r = !1)) : (s = /** @type {Visitors | Visitor} */
  t, n && (r = !1)), typeof s == "function")
    a = s;
  else if (s && typeof s == "object") {
    if (!(s.enter === null || s.enter === void 0)) if (typeof s.enter == "function")
      a = s.enter;
    else
      throw new Error(
        "Unexpected value `" + s.enter + "` for `visitors.enter`, expected optional visitor"
      );
    if (typeof s.exit == "function")
      l = s.exit;
    else
      throw new Error(
        "Unexpected value `" + s.exit + "` for `visitors.exit`, expected visitor (pass a visitor directly if you only want an enter visitor)"
      );
  } else
    throw new Error(
      "Unexpected value `" + s + "` for `enter` or `visitors`, expected visitor or object with visitors"
    );
  const c = wi(o), d = r ? 1 : -1;
  f(e, void 0, [])();
  function f(h, m, p) {
    const g = (
      /** @type {Record<string, unknown>} */
      h && typeof h == "object" ? h : {}
    );
    if (typeof g.type == "string") {
      const b = (
        // `hast`
        typeof g.tagName == "string" ? g.tagName : (
          // `xast`
          typeof g.name == "string" ? g.name : void 0
        )
      );
      Object.defineProperty(x, "name", {
        value: "node (" + (h.type + (b ? "<" + b + ">" : "")) + ")"
      });
    }
    return x;
    function x() {
      const b = !o || c(h, m, p[p.length - 1] || void 0);
      let w = Vu;
      if (a && b && (w = La(a(h, p, m)), w[0] === sn))
        return w;
      if ("children" in h && h.children) {
        const v = (
          /** @type {UnistParent} */
          h
        );
        if (v.children && w[0] !== Rr) {
          let T = (r ? -1 : v.children.length) + d;
          const D = [...p, v];
          for (; T > -1 && T < v.children.length; ) {
            const P = v.children[T], N = f(P, T, D)();
            if (N[0] === sn)
              return N;
            T = typeof N[1] == "number" ? N[1] : T + d;
          }
        }
      }
      if (l && b) {
        const v = La(l(h, p, m));
        if (v[0] === Rr)
          throw new Error(
            "Unexpected value `" + v[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (v[0] === sn || typeof v[1] == "number")
          return v;
      }
      return w;
    }
  }
}
function La(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [S1, e] : e == null ? Vu : [e];
}
function N1(e, t, n) {
  const r = wi((n || {}).ignore || []), o = A1(t);
  let s = -1;
  for (; ++s < o.length; )
    Fu(e, a);
  function a(c, d, f) {
    if (c.type === "text" && typeof f == "number")
      return l(c, d, f);
    if (r(c, f, d[d.length - 1])) return Rr;
  }
  function l(c, d, f) {
    const h = d[d.length - 1], m = o[s][0], p = o[s][1];
    let g = 0, x = !1, b = [];
    m.lastIndex = 0;
    let w = m.exec(c.value);
    for (; w; ) {
      const T = w.index, D = {
        index: w.index,
        input: w.input,
        stack: [...d, c]
      };
      let P = p(...w, D);
      if (typeof P == "string" && (P = P.length > 0 ? { type: "text", value: P } : void 0), P === !1)
        m.lastIndex = T + 1;
      else {
        if (g !== T && v({ type: "text", value: c.value.slice(g, T) }), Array.isArray(P))
          for (const N of P) v(N);
        else P && v(P);
        g = T + w[0].length, x = !0;
      }
      if (!m.global)
        break;
      w = m.exec(c.value);
    }
    return x ? (g < c.value.length && v({ type: "text", value: c.value.slice(g) }), h.children.splice(f, 1, ...b)) : b = [c], f + b.length;
    function v(T) {
      const D = b[b.length - 1];
      D && D.type === "text" && T.type === "text" ? D.value += T.value : b.push(T);
    }
  }
}
function A1(e) {
  if (!Array.isArray(e))
    throw new TypeError("Expected find and replace tuple or list of tuples");
  const t = [], n = !e[0] || Array.isArray(e[0]) ? (
    /** @type {FindAndReplaceList} */
    e
  ) : [
    /** @type {FindAndReplaceTuple} */
    e
  ];
  let i = -1;
  for (; ++i < n.length; ) {
    const r = n[i];
    t.push([C1(r[0]), P1(r[1])]);
  }
  return t;
}
function C1(e) {
  return typeof e == "string" ? new RegExp(x1(e), "g") : e;
}
function P1(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const Gi = "phrasing", qi = ["autolink", "link", "image", "label"];
function M1() {
  return {
    transforms: [I1],
    enter: {
      literalAutolink: D1,
      literalAutolinkEmail: Ki,
      literalAutolinkHttp: Ki,
      literalAutolinkWww: Ki
    },
    exit: {
      literalAutolink: F1,
      literalAutolinkEmail: V1,
      literalAutolinkHttp: R1,
      literalAutolinkWww: L1
    }
  };
}
function E1() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: Gi,
        notInConstruct: qi
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: Gi,
        notInConstruct: qi
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: Gi,
        notInConstruct: qi
      }
    ]
  };
}
function D1(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function Ki(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function R1(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function L1(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function V1(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function F1(e) {
  this.exit(e);
}
function I1(e) {
  N1(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, O1],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, B1]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function O1(e, t, n, i, r) {
  let o = "";
  if (!Iu(r) || (/^w/i.test(t) && (n = t + n, t = "", o = "http://"), !$1(n)))
    return !1;
  const s = j1(n + i);
  if (!s[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: o + t + s[0],
    children: [{ type: "text", value: t + s[0] }]
  };
  return s[1] ? [a, { type: "text", value: s[1] }] : a;
}
function B1(e, t, n, i) {
  return (
    // Not an expected previous character.
    !Iu(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function $1(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function j1(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = Ra(e, "(");
  let o = Ra(e, ")");
  for (; i !== -1 && r > o; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), o++;
  return [e, n];
}
function Iu(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || kt(n) || bi(n)) && (!t || n !== 47);
}
function An(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
Ou.peek = Y1;
function z1() {
  this.buffer();
}
function _1(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function U1() {
  this.buffer();
}
function W1(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function H1(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = An(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function G1(e) {
  this.exit(e);
}
function q1(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = An(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function K1(e) {
  this.exit(e);
}
function Y1() {
  return "[";
}
function Ou(e, t, n, i) {
  const r = n.createTracker(i);
  let o = r.move("[^");
  const s = n.enter("footnoteReference"), a = n.enter("reference");
  return o += r.move(
    n.safe(n.associationId(e), { after: "]", before: o })
  ), a(), s(), o += r.move("]"), o;
}
function X1() {
  return {
    enter: {
      gfmFootnoteCallString: z1,
      gfmFootnoteCall: _1,
      gfmFootnoteDefinitionLabelString: U1,
      gfmFootnoteDefinition: W1
    },
    exit: {
      gfmFootnoteCallString: H1,
      gfmFootnoteCall: G1,
      gfmFootnoteDefinitionLabelString: q1,
      gfmFootnoteDefinition: K1
    }
  };
}
function Q1(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: Ou },
    // This is on by default already.
    unsafe: [{ character: "[", inConstruct: ["label", "phrasing", "reference"] }]
  };
  function n(i, r, o, s) {
    const a = o.createTracker(s);
    let l = a.move("[^");
    const c = o.enter("footnoteDefinition"), d = o.enter("label");
    return l += a.move(
      o.safe(o.associationId(i), { before: l, after: "]" })
    ), d(), l += a.move("]:"), i.children && i.children.length > 0 && (a.shift(4), l += a.move(
      (t ? `
` : " ") + o.indentLines(
        o.containerFlow(i, a.current()),
        t ? Bu : Z1
      )
    )), c(), l;
  }
}
function Z1(e, t, n) {
  return t === 0 ? e : Bu(e, t, n);
}
function Bu(e, t, n) {
  return (n ? "" : "    ") + e;
}
const J1 = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
Bs.attention = ry;
Bs.peek = sy;
function ey() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: ny },
    exit: { strikethrough: iy }
  };
}
function ty() {
  return {
    handlers: { delete: Bs },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: J1
      }
    ]
  };
}
function ny(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function iy(e) {
  this.exit(e);
}
function Bs(e, t, n, i) {
  const r = n.createTracker(i), o = n.stack.includes("strikethrough") ? "~" : "~~", s = n.enter("strikethrough");
  let a = r.move(o);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(o), s(), a;
}
function ry() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function sy() {
  return "~";
}
function oy(e) {
  return e.length;
}
function ay(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || oy, o = [], s = [], a = [], l = [];
  let c = 0, d = -1;
  for (; ++d < e.length; ) {
    const g = [], x = [];
    let b = -1;
    for (e[d].length > c && (c = e[d].length); ++b < e[d].length; ) {
      const w = ly(e[d][b]);
      if (n.alignDelimiters !== !1) {
        const v = r(w);
        x[b] = v, (l[b] === void 0 || v > l[b]) && (l[b] = v);
      }
      g.push(w);
    }
    s[d] = g, a[d] = x;
  }
  let f = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++f < c; )
      o[f] = Va(i[f]);
  else {
    const g = Va(i);
    for (; ++f < c; )
      o[f] = g;
  }
  f = -1;
  const h = [], m = [];
  for (; ++f < c; ) {
    const g = o[f];
    let x = "", b = "";
    g === 99 ? (x = ":", b = ":") : g === 108 ? x = ":" : g === 114 && (b = ":");
    let w = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[f] - x.length - b.length
    );
    const v = x + "-".repeat(w) + b;
    n.alignDelimiters !== !1 && (w = x.length + w + b.length, w > l[f] && (l[f] = w), m[f] = w), h[f] = v;
  }
  s.splice(1, 0, h), a.splice(1, 0, m), d = -1;
  const p = [];
  for (; ++d < s.length; ) {
    const g = s[d], x = a[d], b = n.fillRows === !1 ? Math.max(1, s[d === 1 ? 0 : d].length) : c;
    f = -1;
    const w = [];
    for (; ++f < b; ) {
      const v = g[f] || "";
      let T = "", D = "";
      if (n.alignDelimiters !== !1) {
        const P = l[f] - (x[f] || 0), N = o[f];
        if (N === 114)
          T = " ".repeat(P);
        else if (N === 99) {
          const C = P / 2;
          P % 2 ? (T = " ".repeat(C + 0.5), D = " ".repeat(C - 0.5)) : (T = " ".repeat(C), D = T);
        } else
          D = " ".repeat(P);
      }
      n.delimiterStart !== !1 && !f && w.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && v === "") && (n.delimiterStart !== !1 || f) && w.push(" "), n.alignDelimiters !== !1 && w.push(T), w.push(v), n.alignDelimiters !== !1 && w.push(D), n.padding !== !1 && w.push(" "), (n.delimiterEnd !== !1 || f !== b - 1) && w.push("|");
    }
    p.push(
      n.delimiterEnd === !1 ? w.join("").replace(/ +$/, "") : w.join("")
    );
  }
  return p.join(`
`);
}
function ly(e) {
  return e == null ? "" : String(e);
}
function Va(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function cy(e, t, n, i) {
  const r = n.enter("blockquote"), o = n.createTracker(i);
  o.move("> "), o.shift(2);
  const s = n.indentLines(
    n.containerFlow(e, o.current()),
    uy
  );
  return r(), s;
}
function uy(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function dy(e, t) {
  return Fa(e, t.inConstruct, !0) && !Fa(e, t.notInConstruct, !1);
}
function Fa(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function Ia(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && dy(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function fy(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, o = 0, s = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++o > s && (s = o) : o = 1, r = i + t.length, i = n.indexOf(t, r);
  return s;
}
function hy(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function py(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function my(e, t, n, i) {
  const r = py(n), o = e.value || "", s = r === "`" ? "GraveAccent" : "Tilde";
  if (hy(e, n)) {
    const f = n.enter("codeIndented"), h = n.indentLines(o, gy);
    return f(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(fy(o, r) + 1, 3)), c = n.enter("codeFenced");
  let d = a.move(l);
  if (e.lang) {
    const f = n.enter(`codeFencedLang${s}`);
    d += a.move(
      n.safe(e.lang, {
        before: d,
        after: " ",
        encode: ["`"],
        ...a.current()
      })
    ), f();
  }
  if (e.lang && e.meta) {
    const f = n.enter(`codeFencedMeta${s}`);
    d += a.move(" "), d += a.move(
      n.safe(e.meta, {
        before: d,
        after: `
`,
        encode: ["`"],
        ...a.current()
      })
    ), f();
  }
  return d += a.move(`
`), o && (d += a.move(o + `
`)), d += a.move(l), c(), d;
}
function gy(e, t, n) {
  return (n ? "" : "    ") + e;
}
function $s(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function yy(e, t, n, i) {
  const r = $s(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("definition");
  let a = n.enter("label");
  const l = n.createTracker(i);
  let c = l.move("[");
  return c += l.move(
    n.safe(n.associationId(e), {
      before: c,
      after: "]",
      ...l.current()
    })
  ), c += l.move("]: "), a(), // If there’s no url, or…
  !e.url || // If there are control characters or whitespace.
  /[\0- \u007F]/.test(e.url) ? (a = n.enter("destinationLiteral"), c += l.move("<"), c += l.move(
    n.safe(e.url, { before: c, after: ">", ...l.current() })
  ), c += l.move(">")) : (a = n.enter("destinationRaw"), c += l.move(
    n.safe(e.url, {
      before: c,
      after: e.title ? " " : `
`,
      ...l.current()
    })
  )), a(), e.title && (a = n.enter(`title${o}`), c += l.move(" " + r), c += l.move(
    n.safe(e.title, {
      before: c,
      after: r,
      ...l.current()
    })
  ), c += l.move(r), a()), s(), c;
}
function xy(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function pn(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function li(e) {
  if (e === null || Pe(e) || kt(e))
    return 1;
  if (bi(e))
    return 2;
}
function ci(e, t, n) {
  const i = li(e), r = li(t);
  return i === void 0 ? r === void 0 ? (
    // Letter inside:
    // we have to encode *both* letters for `_` as it is looser.
    // it already forms for `*` (and GFMs `~`).
    n === "_" ? { inside: !0, outside: !0 } : { inside: !1, outside: !1 }
  ) : r === 1 ? (
    // Whitespace inside: encode both (letter, whitespace).
    { inside: !0, outside: !0 }
  ) : (
    // Punctuation inside: encode outer (letter)
    { inside: !1, outside: !0 }
  ) : i === 1 ? r === void 0 ? (
    // Letter inside: already forms.
    { inside: !1, outside: !1 }
  ) : r === 1 ? (
    // Whitespace inside: encode both (whitespace).
    { inside: !0, outside: !0 }
  ) : (
    // Punctuation inside: already forms.
    { inside: !1, outside: !1 }
  ) : r === void 0 ? (
    // Letter inside: already forms.
    { inside: !1, outside: !1 }
  ) : r === 1 ? (
    // Whitespace inside: encode inner (whitespace).
    { inside: !0, outside: !1 }
  ) : (
    // Punctuation inside: already forms.
    { inside: !1, outside: !1 }
  );
}
$u.peek = by;
function $u(e, t, n, i) {
  const r = xy(n), o = n.enter("emphasis"), s = n.createTracker(i), a = s.move(r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), d = ci(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = pn(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = ci(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + pn(f));
  const m = s.move(r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + m;
}
function by(e, t, n) {
  return n.options.emphasis || "*";
}
function ju(e, t, n, i) {
  let r, o, s;
  typeof t == "function" && typeof n != "function" ? (o = void 0, s = t, r = n) : (o = t, s = n, r = i), Fu(e, o, a, r);
  function a(l, c) {
    const d = c[c.length - 1], f = d ? d.children.indexOf(l) : void 0;
    return s(l, f, d);
  }
}
const vy = {};
function js(e, t) {
  const n = vy, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return zu(e, i, r);
}
function zu(e, t, n) {
  if (wy(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return Oa(e.children, t, n);
  }
  return Array.isArray(e) ? Oa(e, t, n) : "";
}
function Oa(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = zu(e[r], t, n);
  return i.join("");
}
function wy(e) {
  return !!(e && typeof e == "object");
}
function ky(e, t) {
  let n = !1;
  return ju(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, sn;
  }), !!((!e.depth || e.depth < 3) && js(e) && (t.options.setext || n));
}
function Ty(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), o = n.createTracker(i);
  if (ky(e, n)) {
    const d = n.enter("headingSetext"), f = n.enter("phrasing"), h = n.containerPhrasing(e, {
      ...o.current(),
      before: `
`,
      after: `
`
    });
    return f(), d(), h + `
` + (r === 1 ? "=" : "-").repeat(
      // The whole size…
      h.length - // Minus the position of the character after the last EOL (or
      // 0 if there is none)…
      (Math.max(h.lastIndexOf("\r"), h.lastIndexOf(`
`)) + 1)
    );
  }
  const s = "#".repeat(r), a = n.enter("headingAtx"), l = n.enter("phrasing");
  o.move(s + " ");
  let c = n.containerPhrasing(e, {
    before: "# ",
    after: `
`,
    ...o.current()
  });
  return /^[\t ]/.test(c) && (c = pn(c.charCodeAt(0)) + c.slice(1)), c = c ? s + " " + c : s, n.options.closeAtx && (c += " " + s), l(), a(), c;
}
_u.peek = Sy;
function _u(e) {
  return e.value || "";
}
function Sy() {
  return "<";
}
Uu.peek = Ny;
function Uu(e, t, n, i) {
  const r = $s(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("image");
  let a = n.enter("label");
  const l = n.createTracker(i);
  let c = l.move("![");
  return c += l.move(
    n.safe(e.alt, { before: c, after: "]", ...l.current() })
  ), c += l.move("]("), a(), // If there’s no url but there is a title…
  !e.url && e.title || // If there are control characters or whitespace.
  /[\0- \u007F]/.test(e.url) ? (a = n.enter("destinationLiteral"), c += l.move("<"), c += l.move(
    n.safe(e.url, { before: c, after: ">", ...l.current() })
  ), c += l.move(">")) : (a = n.enter("destinationRaw"), c += l.move(
    n.safe(e.url, {
      before: c,
      after: e.title ? " " : ")",
      ...l.current()
    })
  )), a(), e.title && (a = n.enter(`title${o}`), c += l.move(" " + r), c += l.move(
    n.safe(e.title, {
      before: c,
      after: r,
      ...l.current()
    })
  ), c += l.move(r), a()), c += l.move(")"), s(), c;
}
function Ny() {
  return "!";
}
Wu.peek = Ay;
function Wu(e, t, n, i) {
  const r = e.referenceType, o = n.enter("imageReference");
  let s = n.enter("label");
  const a = n.createTracker(i);
  let l = a.move("![");
  const c = n.safe(e.alt, {
    before: l,
    after: "]",
    ...a.current()
  });
  l += a.move(c + "]["), s();
  const d = n.stack;
  n.stack = [], s = n.enter("reference");
  const f = n.safe(n.associationId(e), {
    before: l,
    after: "]",
    ...a.current()
  });
  return s(), n.stack = d, o(), r === "full" || !c || c !== f ? l += a.move(f + "]") : r === "shortcut" ? l = l.slice(0, -1) : l += a.move("]"), l;
}
function Ay() {
  return "!";
}
Hu.peek = Cy;
function Hu(e, t, n) {
  let i = e.value || "", r = "`", o = -1;
  for (; new RegExp("(^|[^`])" + r + "([^`]|$)").test(i); )
    r += "`";
  for (/[^ \r\n]/.test(i) && (/^[ \r\n]/.test(i) && /[ \r\n]$/.test(i) || /^`|`$/.test(i)) && (i = " " + i + " "); ++o < n.unsafe.length; ) {
    const s = n.unsafe[o], a = n.compilePattern(s);
    let l;
    if (s.atBreak)
      for (; l = a.exec(i); ) {
        let c = l.index;
        i.charCodeAt(c) === 10 && i.charCodeAt(c - 1) === 13 && c--, i = i.slice(0, c) + " " + i.slice(l.index + 1);
      }
  }
  return r + i + r;
}
function Cy() {
  return "`";
}
function Gu(e, t) {
  const n = js(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
qu.peek = Py;
function qu(e, t, n, i) {
  const r = $s(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.createTracker(i);
  let a, l;
  if (Gu(e, n)) {
    const d = n.stack;
    n.stack = [], a = n.enter("autolink");
    let f = s.move("<");
    return f += s.move(
      n.containerPhrasing(e, {
        before: f,
        after: ">",
        ...s.current()
      })
    ), f += s.move(">"), a(), n.stack = d, f;
  }
  a = n.enter("link"), l = n.enter("label");
  let c = s.move("[");
  return c += s.move(
    n.containerPhrasing(e, {
      before: c,
      after: "](",
      ...s.current()
    })
  ), c += s.move("]("), l(), // If there’s no url but there is a title…
  !e.url && e.title || // If there are control characters or whitespace.
  /[\0- \u007F]/.test(e.url) ? (l = n.enter("destinationLiteral"), c += s.move("<"), c += s.move(
    n.safe(e.url, { before: c, after: ">", ...s.current() })
  ), c += s.move(">")) : (l = n.enter("destinationRaw"), c += s.move(
    n.safe(e.url, {
      before: c,
      after: e.title ? " " : ")",
      ...s.current()
    })
  )), l(), e.title && (l = n.enter(`title${o}`), c += s.move(" " + r), c += s.move(
    n.safe(e.title, {
      before: c,
      after: r,
      ...s.current()
    })
  ), c += s.move(r), l()), c += s.move(")"), a(), c;
}
function Py(e, t, n) {
  return Gu(e, n) ? "<" : "[";
}
Ku.peek = My;
function Ku(e, t, n, i) {
  const r = e.referenceType, o = n.enter("linkReference");
  let s = n.enter("label");
  const a = n.createTracker(i);
  let l = a.move("[");
  const c = n.containerPhrasing(e, {
    before: l,
    after: "]",
    ...a.current()
  });
  l += a.move(c + "]["), s();
  const d = n.stack;
  n.stack = [], s = n.enter("reference");
  const f = n.safe(n.associationId(e), {
    before: l,
    after: "]",
    ...a.current()
  });
  return s(), n.stack = d, o(), r === "full" || !c || c !== f ? l += a.move(f + "]") : r === "shortcut" ? l = l.slice(0, -1) : l += a.move("]"), l;
}
function My() {
  return "[";
}
function zs(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function Ey(e) {
  const t = zs(e), n = e.options.bulletOther;
  if (!n)
    return t === "*" ? "-" : "*";
  if (n !== "*" && n !== "+" && n !== "-")
    throw new Error(
      "Cannot serialize items with `" + n + "` for `options.bulletOther`, expected `*`, `+`, or `-`"
    );
  if (n === t)
    throw new Error(
      "Expected `bullet` (`" + t + "`) and `bulletOther` (`" + n + "`) to be different"
    );
  return n;
}
function Dy(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function Yu(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function Ry(e, t, n, i) {
  const r = n.enter("list"), o = n.bulletCurrent;
  let s = e.ordered ? Dy(n) : zs(n);
  const a = e.ordered ? s === "." ? ")" : "." : Ey(n);
  let l = t && n.bulletLastUsed ? s === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const d = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (s === "*" || s === "-") && // Empty first list item:
      d && (!d.children || !d.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), Yu(n) === s && d
    ) {
      let f = -1;
      for (; ++f < e.children.length; ) {
        const h = e.children[f];
        if (h && h.type === "listItem" && h.children && h.children[0] && h.children[0].type === "thematicBreak") {
          l = !0;
          break;
        }
      }
    }
  }
  l && (s = a), n.bulletCurrent = s;
  const c = n.containerFlow(e, i);
  return n.bulletLastUsed = s, n.bulletCurrent = o, r(), c;
}
function Ly(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function Vy(e, t, n, i) {
  const r = Ly(n);
  let o = n.bulletCurrent || zs(n);
  t && t.type === "list" && t.ordered && (o = (typeof t.start == "number" && t.start > -1 ? t.start : 1) + (n.options.incrementListMarker === !1 ? 0 : t.children.indexOf(e)) + o);
  let s = o.length + 1;
  (r === "tab" || r === "mixed" && (t && t.type === "list" && t.spread || e.spread)) && (s = Math.ceil(s / 4) * 4);
  const a = n.createTracker(i);
  a.move(o + " ".repeat(s - o.length)), a.shift(s);
  const l = n.enter("listItem"), c = n.indentLines(
    n.containerFlow(e, a.current()),
    d
  );
  return l(), c;
  function d(f, h, m) {
    return h ? (m ? "" : " ".repeat(s)) + f : (m ? o : o + " ".repeat(s - o.length)) + f;
  }
}
function Fy(e, t, n, i) {
  const r = n.enter("paragraph"), o = n.enter("phrasing"), s = n.containerPhrasing(e, i);
  return o(), r(), s;
}
const Iy = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  wi([
    "break",
    "delete",
    "emphasis",
    // To do: next major: removed since footnotes were added to GFM.
    "footnote",
    "footnoteReference",
    "image",
    "imageReference",
    "inlineCode",
    // Enabled by `mdast-util-math`:
    "inlineMath",
    "link",
    "linkReference",
    // Enabled by `mdast-util-mdx`:
    "mdxJsxTextElement",
    // Enabled by `mdast-util-mdx`:
    "mdxTextExpression",
    "strong",
    "text",
    // Enabled by `mdast-util-directive`:
    "textDirective"
  ])
);
function Oy(e, t, n, i) {
  return (e.children.some(function(s) {
    return Iy(s);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function By(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
Xu.peek = $y;
function Xu(e, t, n, i) {
  const r = By(n), o = n.enter("strong"), s = n.createTracker(i), a = s.move(r + r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), d = ci(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = pn(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = ci(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + pn(f));
  const m = s.move(r + r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + m;
}
function $y(e, t, n) {
  return n.options.strong || "*";
}
function jy(e, t, n, i) {
  return n.safe(e.value, i);
}
function zy(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function _y(e, t, n) {
  const i = (Yu(n) + (n.options.ruleSpaces ? " " : "")).repeat(zy(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Lr = {
  blockquote: cy,
  break: Ia,
  code: my,
  definition: yy,
  emphasis: $u,
  hardBreak: Ia,
  heading: Ty,
  html: _u,
  image: Uu,
  imageReference: Wu,
  inlineCode: Hu,
  link: qu,
  linkReference: Ku,
  list: Ry,
  listItem: Vy,
  paragraph: Fy,
  root: Oy,
  strong: Xu,
  text: jy,
  thematicBreak: _y
};
function Uy() {
  return {
    enter: {
      table: Wy,
      tableData: Ba,
      tableHeader: Ba,
      tableRow: Gy
    },
    exit: {
      codeText: qy,
      table: Hy,
      tableData: Yi,
      tableHeader: Yi,
      tableRow: Yi
    }
  };
}
function Wy(e) {
  const t = e._align;
  this.enter(
    {
      type: "table",
      align: t.map(function(n) {
        return n === "none" ? null : n;
      }),
      children: [],
      position: void 0
    },
    e
  ), this.data.inTable = !0;
}
function Hy(e) {
  this.exit(e), this.data.inTable = void 0;
}
function Gy(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function Yi(e) {
  this.exit(e);
}
function Ba(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function qy(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, Ky));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function Ky(e, t) {
  return t === "|" ? t : e;
}
function Yy(e) {
  const t = e || {}, {
    tableCellPadding: n,
    tablePipeAlign: i,
    stringLength: r
  } = t, o = n ? " " : "|";
  return {
    handlers: {
      inlineCode: h,
      table: s,
      tableCell: l,
      tableRow: a
    },
    join: [Xy],
    unsafe: [
      { character: "\r", inConstruct: "tableCell" },
      { character: `
`, inConstruct: "tableCell" },
      // A pipe, when followed by a tab or space (padding), or a dash or colon
      // (unpadded delimiter row), could result in a table.
      { atBreak: !0, character: "|", after: "[	 :-]" },
      // A pipe in a cell must be encoded.
      { character: "|", inConstruct: "tableCell" },
      // A colon must be followed by a dash, in which case it could start a
      // delimiter row.
      { atBreak: !0, character: ":", after: "-" },
      // A delimiter row can also start with a dash, when followed by more
      // dashes, a colon, or a pipe.
      // This is a stricter version than the built in check for lists, thematic
      // breaks, and setex heading underlines though:
      // <https://github.com/syntax-tree/mdast-util-to-markdown/blob/51a2038/lib/unsafe.js#L57>
      { atBreak: !0, character: "-", after: "[:|-]" }
    ]
  };
  function s(m, p, g, x) {
    const b = d(m, g, x), w = b[0];
    if (w) {
      let v = m.align ? m.align.length : 0, T = -1;
      if (!v)
        for (; ++T < b.length; )
          b[T].length > v && (v = b[T].length);
      for (; w.length < v; ) w.push("");
    }
    return c(b, m.align);
  }
  function a(m, p, g, x) {
    const b = f(m, g, x), w = c([b]);
    return w.slice(0, w.indexOf(`
`));
  }
  function l(m, p, g, x) {
    const b = g.enter("tableCell"), w = g.enter("phrasing"), v = g.containerPhrasing(m, {
      ...x,
      before: o,
      after: o
    });
    return w(), b(), v;
  }
  function c(m, p) {
    return ay(m, {
      align: p,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function d(m, p, g) {
    const { children: x } = m;
    let b = -1;
    const w = [], v = p.enter("table");
    for (; ++b < x.length; )
      w[b] = f(x[b], p, g);
    return v(), w;
  }
  function f(m, p, g) {
    const { children: x } = m;
    let b = -1;
    const w = [], v = p.enter("tableRow");
    for (; ++b < x.length; )
      w[b] = l(x[b], m, p, g);
    return v(), w;
  }
  function h(m, p, g) {
    const x = Lr.inlineCode(m, p, g);
    if (!g.stack.includes("tableCell")) return x;
    const b = [];
    let w = 0, v = x.indexOf("|");
    for (; v !== -1; ) {
      let T = v;
      for (; T > w && x.charCodeAt(T - 1) === 92; )
        T--;
      b.push(x.slice(w, v)), (v - T) % 2 === 0 && b.push("\\"), w = v, v = x.indexOf("|", v + 1);
    }
    return b.push(x.slice(w)), b.join("");
  }
}
function Xy(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && Qy(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function Qy(e, t) {
  let n = !1;
  return ju(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, sn;
  }), !!((!e.depth || e.depth < 3) && js(e) && (t.options.setext || n));
}
function Zy() {
  return {
    exit: {
      taskListCheckValueChecked: $a,
      taskListCheckValueUnchecked: $a,
      paragraph: ex
    }
  };
}
function Jy() {
  return {
    handlers: { paragraph: tx },
    join: [nx]
  };
}
function $a(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function ex(e) {
  const t = this.stack[this.stack.length - 2];
  if (t && t.type === "listItem" && typeof t.checked == "boolean") {
    const n = this.stack[this.stack.length - 1];
    n.type;
    const i = n.children[0];
    if (i && i.type === "text") {
      const r = t.children;
      let o = -1, s;
      for (; ++o < r.length; ) {
        const a = r[o];
        if (a.type === "paragraph") {
          s = a;
          break;
        }
      }
      s === n && (i.value = i.value.slice(1), i.value.length === 0 ? n.children.shift() : n.position && i.position && typeof i.position.start.offset == "number" && (i.position.start.column++, i.position.start.offset++, n.position.start = { ...i.position.start }));
    }
  }
  this.exit(e);
}
function tx(e, t, n, i) {
  if (!t || t.type !== "listItem" || Qu(t) !== e)
    return Lr.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", o = n.createTracker(i);
  o.move(r);
  const s = Lr.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...o.current() }
  );
  return r + s;
}
function nx(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = Qu(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function Qu(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function ix() {
  return [
    M1(),
    X1(),
    ey(),
    Uy(),
    Zy()
  ];
}
function rx(e) {
  return {
    extensions: [
      E1(),
      Q1(e),
      ty(),
      Yy(e),
      Jy()
    ]
  };
}
function Kn(e, t, n, i) {
  const r = e.length;
  let o = 0, s;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    s = Array.from(i), s.unshift(t, n), e.splice(...s);
  else
    for (n && e.splice(t, n); o < i.length; )
      s = i.slice(o, o + 1e4), s.unshift(t, 0), e.splice(...s), o += 1e4, t += 1e4;
}
const ja = {}.hasOwnProperty;
function sx(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    ox(t, e[n]);
  return t;
}
function ox(e, t) {
  let n;
  for (n in t) {
    const r = (ja.call(e, n) ? e[n] : void 0) || (e[n] = {}), o = t[n];
    let s;
    if (o)
      for (s in o) {
        ja.call(r, s) || (r[s] = []);
        const a = o[s];
        ax(
          // @ts-expect-error Looks like a list.
          r[s],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function ax(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  Kn(e, 0, 0, i);
}
const lx = {
  tokenize: px,
  partial: !0
}, Zu = {
  tokenize: mx,
  partial: !0
}, Ju = {
  tokenize: gx,
  partial: !0
}, ed = {
  tokenize: yx,
  partial: !0
}, cx = {
  tokenize: xx,
  partial: !0
}, td = {
  name: "wwwAutolink",
  tokenize: fx,
  previous: id
}, nd = {
  name: "protocolAutolink",
  tokenize: hx,
  previous: rd
}, rt = {
  name: "emailAutolink",
  tokenize: dx,
  previous: sd
}, Ke = {};
function ux() {
  return {
    text: Ke
  };
}
let ft = 48;
for (; ft < 123; )
  Ke[ft] = rt, ft++, ft === 58 ? ft = 65 : ft === 91 && (ft = 97);
Ke[43] = rt;
Ke[45] = rt;
Ke[46] = rt;
Ke[95] = rt;
Ke[72] = [rt, nd];
Ke[104] = [rt, nd];
Ke[87] = [rt, td];
Ke[119] = [rt, td];
function dx(e, t, n) {
  const i = this;
  let r, o;
  return s;
  function s(f) {
    return !Vr(f) || !sd.call(i, i.previous) || _s(i.events) ? n(f) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(f));
  }
  function a(f) {
    return Vr(f) ? (e.consume(f), a) : f === 64 ? (e.consume(f), l) : n(f);
  }
  function l(f) {
    return f === 46 ? e.check(cx, d, c)(f) : f === 45 || f === 95 || Os(f) ? (o = !0, e.consume(f), l) : d(f);
  }
  function c(f) {
    return e.consume(f), r = !0, l;
  }
  function d(f) {
    return o && r && hn(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(f)) : n(f);
  }
}
function fx(e, t, n) {
  const i = this;
  return r;
  function r(s) {
    return s !== 87 && s !== 119 || !id.call(i, i.previous) || _s(i.events) ? n(s) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(lx, e.attempt(Zu, e.attempt(Ju, o), n), n)(s));
  }
  function o(s) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(s);
  }
}
function hx(e, t, n) {
  const i = this;
  let r = "", o = !1;
  return s;
  function s(f) {
    return (f === 72 || f === 104) && rd.call(i, i.previous) && !_s(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(f), e.consume(f), a) : n(f);
  }
  function a(f) {
    if (hn(f) && r.length < 5)
      return r += String.fromCodePoint(f), e.consume(f), a;
    if (f === 58) {
      const h = r.toLowerCase();
      if (h === "http" || h === "https")
        return e.consume(f), l;
    }
    return n(f);
  }
  function l(f) {
    return f === 47 ? (e.consume(f), o ? c : (o = !0, l)) : n(f);
  }
  function c(f) {
    return f === null || y1(f) || Pe(f) || kt(f) || bi(f) ? n(f) : e.attempt(Zu, e.attempt(Ju, d), n)(f);
  }
  function d(f) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(f);
  }
}
function px(e, t, n) {
  let i = 0;
  return r;
  function r(s) {
    return (s === 87 || s === 119) && i < 3 ? (i++, e.consume(s), r) : s === 46 && i === 3 ? (e.consume(s), o) : n(s);
  }
  function o(s) {
    return s === null ? n(s) : t(s);
  }
}
function mx(e, t, n) {
  let i, r, o;
  return s;
  function s(c) {
    return c === 46 || c === 95 ? e.check(ed, l, a)(c) : c === null || Pe(c) || kt(c) || c !== 45 && bi(c) ? l(c) : (o = !0, e.consume(c), s);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), s;
  }
  function l(c) {
    return r || i || !o ? n(c) : t(c);
  }
}
function gx(e, t) {
  let n = 0, i = 0;
  return r;
  function r(s) {
    return s === 40 ? (n++, e.consume(s), r) : s === 41 && i < n ? o(s) : s === 33 || s === 34 || s === 38 || s === 39 || s === 41 || s === 42 || s === 44 || s === 46 || s === 58 || s === 59 || s === 60 || s === 63 || s === 93 || s === 95 || s === 126 ? e.check(ed, t, o)(s) : s === null || Pe(s) || kt(s) ? t(s) : (e.consume(s), r);
  }
  function o(s) {
    return s === 41 && i++, e.consume(s), r;
  }
}
function yx(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), o) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || Pe(a) || kt(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || Pe(a) || kt(a) ? t(a) : i(a);
  }
  function o(a) {
    return hn(a) ? s(a) : n(a);
  }
  function s(a) {
    return a === 59 ? (e.consume(a), i) : hn(a) ? (e.consume(a), s) : n(a);
  }
}
function xx(e, t, n) {
  return i;
  function i(o) {
    return e.consume(o), r;
  }
  function r(o) {
    return Os(o) ? n(o) : t(o);
  }
}
function id(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || Pe(e);
}
function rd(e) {
  return !hn(e);
}
function sd(e) {
  return !(e === 47 || Vr(e));
}
function Vr(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || Os(e);
}
function _s(e) {
  let t = e.length, n = !1;
  for (; t--; ) {
    const i = e[t][1];
    if ((i.type === "labelLink" || i.type === "labelImage") && !i._balanced) {
      n = !0;
      break;
    }
    if (i._gfmAutolinkLiteralWalkedInto) {
      n = !1;
      break;
    }
  }
  return e.length > 0 && !n && (e[e.length - 1][1]._gfmAutolinkLiteralWalkedInto = !0), n;
}
function bx(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const o = e[r].resolveAll;
    o && !i.includes(o) && (t = o(t, n), i.push(o));
  }
  return t;
}
function Ze(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let o = 0;
  return s;
  function s(l) {
    return Qe(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return Qe(l) && o++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const vx = {
  partial: !0,
  tokenize: wx
};
function wx(e, t, n) {
  return i;
  function i(o) {
    return Qe(o) ? Ze(e, r, "linePrefix")(o) : r(o);
  }
  function r(o) {
    return o === null || Ft(o) ? t(o) : n(o);
  }
}
const kx = {
  tokenize: Ex,
  partial: !0
};
function Tx() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: Cx,
        continuation: {
          tokenize: Px
        },
        exit: Mx
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: Ax
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: Sx,
        resolveTo: Nx
      }
    }
  };
}
function Sx(e, t, n) {
  const i = this;
  let r = i.events.length;
  const o = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let s;
  for (; r--; ) {
    const l = i.events[r][1];
    if (l.type === "labelImage") {
      s = l;
      break;
    }
    if (l.type === "gfmFootnoteCall" || l.type === "labelLink" || l.type === "label" || l.type === "image" || l.type === "link")
      break;
  }
  return a;
  function a(l) {
    if (!s || !s._balanced)
      return n(l);
    const c = An(i.sliceSerialize({
      start: s.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !o.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function Nx(e, t) {
  let n = e.length;
  for (; n--; )
    if (e[n][1].type === "labelImage" && e[n][0] === "enter") {
      e[n][1];
      break;
    }
  e[n + 1][1].type = "data", e[n + 3][1].type = "gfmFootnoteCallLabelMarker";
  const i = {
    type: "gfmFootnoteCall",
    start: Object.assign({}, e[n + 3][1].start),
    end: Object.assign({}, e[e.length - 1][1].end)
  }, r = {
    type: "gfmFootnoteCallMarker",
    start: Object.assign({}, e[n + 3][1].end),
    end: Object.assign({}, e[n + 3][1].end)
  };
  r.end.column++, r.end.offset++, r.end._bufferIndex++;
  const o = {
    type: "gfmFootnoteCallString",
    start: Object.assign({}, r.end),
    end: Object.assign({}, e[e.length - 1][1].start)
  }, s = {
    type: "chunkString",
    contentType: "string",
    start: Object.assign({}, o.start),
    end: Object.assign({}, o.end)
  }, a = [
    // Take the `labelImageMarker` (now `data`, the `!`)
    e[n + 1],
    e[n + 2],
    ["enter", i, t],
    // The `[`
    e[n + 3],
    e[n + 4],
    // The `^`.
    ["enter", r, t],
    ["exit", r, t],
    // Everything in between.
    ["enter", o, t],
    ["enter", s, t],
    ["exit", s, t],
    ["exit", o, t],
    // The ending (`]`, properly parsed and labelled).
    e[e.length - 2],
    e[e.length - 1],
    ["exit", i, t]
  ];
  return e.splice(n, e.length - n + 1, ...a), e;
}
function Ax(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let o = 0, s;
  return a;
  function a(f) {
    return e.enter("gfmFootnoteCall"), e.enter("gfmFootnoteCallLabelMarker"), e.consume(f), e.exit("gfmFootnoteCallLabelMarker"), l;
  }
  function l(f) {
    return f !== 94 ? n(f) : (e.enter("gfmFootnoteCallMarker"), e.consume(f), e.exit("gfmFootnoteCallMarker"), e.enter("gfmFootnoteCallString"), e.enter("chunkString").contentType = "string", c);
  }
  function c(f) {
    if (
      // Too long.
      o > 999 || // Closing brace with nothing.
      f === 93 && !s || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      f === null || f === 91 || Pe(f)
    )
      return n(f);
    if (f === 93) {
      e.exit("chunkString");
      const h = e.exit("gfmFootnoteCallString");
      return r.includes(An(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(f), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(f);
    }
    return Pe(f) || (s = !0), o++, e.consume(f), f === 92 ? d : c;
  }
  function d(f) {
    return f === 91 || f === 92 || f === 93 ? (e.consume(f), o++, c) : c(f);
  }
}
function Cx(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let o, s = 0, a;
  return l;
  function l(p) {
    return e.enter("gfmFootnoteDefinition")._container = !0, e.enter("gfmFootnoteDefinitionLabel"), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(p), e.exit("gfmFootnoteDefinitionLabelMarker"), c;
  }
  function c(p) {
    return p === 94 ? (e.enter("gfmFootnoteDefinitionMarker"), e.consume(p), e.exit("gfmFootnoteDefinitionMarker"), e.enter("gfmFootnoteDefinitionLabelString"), e.enter("chunkString").contentType = "string", d) : n(p);
  }
  function d(p) {
    if (
      // Too long.
      s > 999 || // Closing brace with nothing.
      p === 93 && !a || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      p === null || p === 91 || Pe(p)
    )
      return n(p);
    if (p === 93) {
      e.exit("chunkString");
      const g = e.exit("gfmFootnoteDefinitionLabelString");
      return o = An(i.sliceSerialize(g)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(p), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return Pe(p) || (a = !0), s++, e.consume(p), p === 92 ? f : d;
  }
  function f(p) {
    return p === 91 || p === 92 || p === 93 ? (e.consume(p), s++, d) : d(p);
  }
  function h(p) {
    return p === 58 ? (e.enter("definitionMarker"), e.consume(p), e.exit("definitionMarker"), r.includes(o) || r.push(o), Ze(e, m, "gfmFootnoteDefinitionWhitespace")) : n(p);
  }
  function m(p) {
    return t(p);
  }
}
function Px(e, t, n) {
  return e.check(vx, t, e.attempt(kx, t, n));
}
function Mx(e) {
  e.exit("gfmFootnoteDefinition");
}
function Ex(e, t, n) {
  const i = this;
  return Ze(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(o) {
    const s = i.events[i.events.length - 1];
    return s && s[1].type === "gfmFootnoteDefinitionIndent" && s[2].sliceSerialize(s[1], !0).length === 4 ? t(o) : n(o);
  }
}
function Dx(e) {
  let n = (e || {}).singleTilde;
  const i = {
    name: "strikethrough",
    tokenize: o,
    resolveAll: r
  };
  return n == null && (n = !0), {
    text: {
      126: i
    },
    insideSpan: {
      null: [i]
    },
    attentionMarkers: {
      null: [126]
    }
  };
  function r(s, a) {
    let l = -1;
    for (; ++l < s.length; )
      if (s[l][0] === "enter" && s[l][1].type === "strikethroughSequenceTemporary" && s[l][1]._close) {
        let c = l;
        for (; c--; )
          if (s[c][0] === "exit" && s[c][1].type === "strikethroughSequenceTemporary" && s[c][1]._open && // If the sizes are the same:
          s[l][1].end.offset - s[l][1].start.offset === s[c][1].end.offset - s[c][1].start.offset) {
            s[l][1].type = "strikethroughSequence", s[c][1].type = "strikethroughSequence";
            const d = {
              type: "strikethrough",
              start: Object.assign({}, s[c][1].start),
              end: Object.assign({}, s[l][1].end)
            }, f = {
              type: "strikethroughText",
              start: Object.assign({}, s[c][1].end),
              end: Object.assign({}, s[l][1].start)
            }, h = [["enter", d, a], ["enter", s[c][1], a], ["exit", s[c][1], a], ["enter", f, a]], m = a.parser.constructs.insideSpan.null;
            m && Kn(h, h.length, 0, bx(m, s.slice(c + 1, l), a)), Kn(h, h.length, 0, [["exit", f, a], ["enter", s[l][1], a], ["exit", s[l][1], a], ["exit", d, a]]), Kn(s, c - 1, l - c + 3, h), l = c + h.length - 2;
            break;
          }
      }
    for (l = -1; ++l < s.length; )
      s[l][1].type === "strikethroughSequenceTemporary" && (s[l][1].type = "data");
    return s;
  }
  function o(s, a, l) {
    const c = this.previous, d = this.events;
    let f = 0;
    return h;
    function h(p) {
      return c === 126 && d[d.length - 1][1].type !== "characterEscape" ? l(p) : (s.enter("strikethroughSequenceTemporary"), m(p));
    }
    function m(p) {
      const g = li(c);
      if (p === 126)
        return f > 1 ? l(p) : (s.consume(p), f++, m);
      if (f < 2 && !n) return l(p);
      const x = s.exit("strikethroughSequenceTemporary"), b = li(p);
      return x._open = !b || b === 2 && !!g, x._close = !g || g === 2 && !!b, a(p);
    }
  }
}
class Rx {
  /**
   * Create a new edit map.
   */
  constructor() {
    this.map = [], this.index = /* @__PURE__ */ new Map();
  }
  /**
   * Create an edit: a remove and/or add at a certain place.
   *
   * @param {number} index
   *   Index at which to apply the edit.
   * @param {number} remove
   *   Count of items to remove at the index.
   * @param {Array<Event>} add
   *   Items to add at the index.
   * @returns {undefined}
   *   Nothing.
   */
  add(t, n, i) {
    Lx(this, t, n, i);
  }
  // To do: add this when moving to `micromark`.
  // /**
  //  * Create an edit: but insert `add` before existing additions.
  //  *
  //  * @param {number} index
  //  * @param {number} remove
  //  * @param {Array<Event>} add
  //  * @returns {undefined}
  //  */
  // addBefore(index, remove, add) {
  //   addImplementation(this, index, remove, add, true)
  // }
  /**
   * Done, change the events.
   *
   * @param {Array<Event>} events
   *   List of events to apply the edits to.
   * @returns {undefined}
   *   Nothing.
   */
  consume(t) {
    if (this.map.sort(function(o, s) {
      return o[0] - s[0];
    }), this.map.length === 0)
      return;
    let n = this.map.length;
    const i = [];
    for (; n > 0; )
      n -= 1, i.push(t.slice(this.map[n][0] + this.map[n][1]), this.map[n][2]), t.length = this.map[n][0];
    i.push(t.slice()), t.length = 0;
    let r = i.pop();
    for (; r; ) {
      for (const o of r)
        t.push(o);
      r = i.pop();
    }
    this.map.length = 0, this.index.clear();
  }
}
function Lx(e, t, n, i) {
  if (n === 0 && i.length === 0)
    return;
  const r = e.index.get(t);
  if (r) {
    r[1] += n, r[2].push(...i);
    return;
  }
  const o = [t, n, i];
  e.map.push(o), e.index.set(t, o);
}
function Vx(e, t) {
  let n = !1;
  const i = [];
  for (; t < e.length; ) {
    const r = e[t];
    if (n) {
      if (r[0] === "enter")
        r[1].type === "tableContent" && i.push(e[t + 1][1].type === "tableDelimiterMarker" ? "left" : "none");
      else if (r[1].type === "tableContent") {
        if (e[t - 1][1].type === "tableDelimiterMarker") {
          const o = i.length - 1;
          i[o] = i[o] === "left" ? "center" : "right";
        }
      } else if (r[1].type === "tableDelimiterRow")
        break;
    } else r[0] === "enter" && r[1].type === "tableDelimiterRow" && (n = !0);
    t += 1;
  }
  return i;
}
function Fx() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: Ix,
        resolveAll: Ox
      }
    }
  };
}
function Ix(e, t, n) {
  const i = this;
  let r = 0, o = 0, s;
  return a;
  function a(k) {
    let $ = i.events.length - 1;
    for (; $ > -1; ) {
      const {
        type: ye
      } = i.events[$][1];
      if (ye === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      ye === "linePrefix")
        $--;
      else
        break;
    }
    const U = $ > -1 ? i.events[$][1].type : null, K = U === "tableHead" || U === "tableRow" ? P : l;
    return K === P && i.parser.lazy[i.now().line] ? n(k) : K(k);
  }
  function l(k) {
    return e.enter("tableHead"), e.enter("tableRow"), c(k);
  }
  function c(k) {
    return k === 124 || (s = !0, o += 1), d(k);
  }
  function d(k) {
    return k === null ? n(k) : Ft(k) ? o > 1 ? (o = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(k), e.exit("lineEnding"), m) : n(k) : Qe(k) ? Ze(e, d, "whitespace")(k) : (o += 1, s && (s = !1, r += 1), k === 124 ? (e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), s = !0, d) : (e.enter("data"), f(k)));
  }
  function f(k) {
    return k === null || k === 124 || Pe(k) ? (e.exit("data"), d(k)) : (e.consume(k), k === 92 ? h : f);
  }
  function h(k) {
    return k === 92 || k === 124 ? (e.consume(k), f) : f(k);
  }
  function m(k) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(k) : (e.enter("tableDelimiterRow"), s = !1, Qe(k) ? Ze(e, p, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(k) : p(k));
  }
  function p(k) {
    return k === 45 || k === 58 ? x(k) : k === 124 ? (s = !0, e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), g) : D(k);
  }
  function g(k) {
    return Qe(k) ? Ze(e, x, "whitespace")(k) : x(k);
  }
  function x(k) {
    return k === 58 ? (o += 1, s = !0, e.enter("tableDelimiterMarker"), e.consume(k), e.exit("tableDelimiterMarker"), b) : k === 45 ? (o += 1, b(k)) : k === null || Ft(k) ? T(k) : D(k);
  }
  function b(k) {
    return k === 45 ? (e.enter("tableDelimiterFiller"), w(k)) : D(k);
  }
  function w(k) {
    return k === 45 ? (e.consume(k), w) : k === 58 ? (s = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(k), e.exit("tableDelimiterMarker"), v) : (e.exit("tableDelimiterFiller"), v(k));
  }
  function v(k) {
    return Qe(k) ? Ze(e, T, "whitespace")(k) : T(k);
  }
  function T(k) {
    return k === 124 ? p(k) : k === null || Ft(k) ? !s || r !== o ? D(k) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(k)) : D(k);
  }
  function D(k) {
    return n(k);
  }
  function P(k) {
    return e.enter("tableRow"), N(k);
  }
  function N(k) {
    return k === 124 ? (e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), N) : k === null || Ft(k) ? (e.exit("tableRow"), t(k)) : Qe(k) ? Ze(e, N, "whitespace")(k) : (e.enter("data"), C(k));
  }
  function C(k) {
    return k === null || k === 124 || Pe(k) ? (e.exit("data"), N(k)) : (e.consume(k), k === 92 ? M : C);
  }
  function M(k) {
    return k === 92 || k === 124 ? (e.consume(k), C) : C(k);
  }
}
function Ox(e, t) {
  let n = -1, i = !0, r = 0, o = [0, 0, 0, 0], s = [0, 0, 0, 0], a = !1, l = 0, c, d, f;
  const h = new Rx();
  for (; ++n < e.length; ) {
    const m = e[n], p = m[1];
    m[0] === "enter" ? p.type === "tableHead" ? (a = !1, l !== 0 && (za(h, t, l, c, d), d = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, h.add(n, 0, [["enter", c, t]])) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (i = !0, f = void 0, o = [0, 0, 0, 0], s = [0, n + 1, 0, 0], a && (a = !1, d = {
      type: "tableBody",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, h.add(n, 0, [["enter", d, t]])), r = p.type === "tableDelimiterRow" ? 2 : d ? 3 : 1) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") ? (i = !1, s[2] === 0 && (o[1] !== 0 && (s[0] = s[1], f = Ln(h, t, o, r, void 0, f), o = [0, 0, 0, 0]), s[2] = n)) : p.type === "tableCellDivider" && (i ? i = !1 : (o[1] !== 0 && (s[0] = s[1], f = Ln(h, t, o, r, void 0, f)), o = s, s = [o[1], n, 0, 0])) : p.type === "tableHead" ? (a = !0, l = n) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (l = n, o[1] !== 0 ? (s[0] = s[1], f = Ln(h, t, o, r, n, f)) : s[1] !== 0 && (f = Ln(h, t, s, r, n, f)), r = 0) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") && (s[3] = n);
  }
  for (l !== 0 && za(h, t, l, c, d), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const m = t.events[n];
    m[0] === "enter" && m[1].type === "table" && (m[1]._align = Vx(t.events, n));
  }
  return e;
}
function Ln(e, t, n, i, r, o) {
  const s = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (o.end = Object.assign({}, Mt(t.events, n[0])), e.add(n[0], 0, [["exit", o, t]]));
  const l = Mt(t.events, n[1]);
  if (o = {
    type: s,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", o, t]]), n[2] !== 0) {
    const c = Mt(t.events, n[2]), d = Mt(t.events, n[3]), f = {
      type: a,
      start: Object.assign({}, c),
      end: Object.assign({}, d)
    };
    if (e.add(n[2], 0, [["enter", f, t]]), i !== 2) {
      const h = t.events[n[2]], m = t.events[n[3]];
      if (h[1].end = Object.assign({}, m[1].end), h[1].type = "chunkText", h[1].contentType = "text", n[3] > n[2] + 1) {
        const p = n[2] + 1, g = n[3] - n[2] - 1;
        e.add(p, g, []);
      }
    }
    e.add(n[3] + 1, 0, [["exit", f, t]]);
  }
  return r !== void 0 && (o.end = Object.assign({}, Mt(t.events, r)), e.add(r, 0, [["exit", o, t]]), o = void 0), o;
}
function za(e, t, n, i, r) {
  const o = [], s = Mt(t.events, n);
  r && (r.end = Object.assign({}, s), o.push(["exit", r, t])), i.end = Object.assign({}, s), o.push(["exit", i, t]), e.add(n + 1, 0, o);
}
function Mt(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const Bx = {
  name: "tasklistCheck",
  tokenize: jx
};
function $x() {
  return {
    text: {
      91: Bx
    }
  };
}
function jx(e, t, n) {
  const i = this;
  return r;
  function r(l) {
    return (
      // Exit if there’s stuff before.
      i.previous !== null || // Exit if not in the first content that is the first child of a list
      // item.
      !i._gfmTasklistFirstContentOfListItem ? n(l) : (e.enter("taskListCheck"), e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), o)
    );
  }
  function o(l) {
    return Pe(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), s) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), s) : n(l);
  }
  function s(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return Ft(l) ? t(l) : Qe(l) ? e.check({
      tokenize: zx
    }, t, n)(l) : n(l);
  }
}
function zx(e, t, n) {
  return Ze(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function _x(e) {
  return sx([
    ux(),
    Tx(),
    Dx(e),
    Fx(),
    $x()
  ]);
}
const Ux = {};
function Wx(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || Ux, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), o = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), s = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(_x(n)), o.push(ix()), s.push(rx(n));
}
const Hx = ["img"], Gx = {
  p: ({ node: e, ...t }) => /* @__PURE__ */ u("p", { className: "text-pretty [&:not(:first-child)]:mt-2", ...t }),
  ol: ({ node: e, ...t }) => /* @__PURE__ */ u("ol", { className: "mt-2 list-decimal space-y-2 pl-7 marker:font-mono marker:text-[11px] marker:text-accent-ink", ...t }),
  ul: ({ node: e, ...t }) => /* @__PURE__ */ u("ul", { className: "mt-2 list-disc space-y-2 pl-7 marker:text-faint", ...t }),
  strong: ({ node: e, ...t }) => /* @__PURE__ */ u("strong", { className: "font-semibold text-ink", ...t }),
  // A fenced block is a <pre> around a <code>; the pre resets the pill so the
  // block reads as one surface. The className merge keeps react-markdown's
  // language-* class, which it sets on fenced code only.
  pre: ({ node: e, ...t }) => /* @__PURE__ */ u("pre", { className: "mt-2 overflow-x-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] text-ink-soft [&_code]:rounded-none [&_code]:bg-transparent [&_code]:px-0 [&_code]:text-[inherit]", ...t }),
  code: ({ node: e, className: t, ...n }) => /* @__PURE__ */ u("code", { className: V("rounded-[3px] bg-raised px-1 font-mono text-[0.85em] text-ink", t), ...n }),
  // Replies compare sizes in tables. The wrapper scrolls a wide one sideways
  // instead of letting it push the chat column wider.
  table: ({ node: e, ...t }) => /* @__PURE__ */ u("div", { className: "mt-2 overflow-x-auto", children: /* @__PURE__ */ u("table", { className: "w-full border-collapse text-left text-[12.5px] leading-[18px]", ...t }) }),
  th: ({ node: e, ...t }) => /* @__PURE__ */ u("th", { className: "border-b border-line px-2 py-1.5 align-bottom font-semibold text-ink first:pl-0", ...t }),
  td: ({ node: e, ...t }) => /* @__PURE__ */ u("td", { className: "border-b border-line px-2 py-1.5 align-top first:pl-0", ...t }),
  a: ({ node: e, ...t }) => /* @__PURE__ */ u("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t })
}, qx = [Wx];
function Q2({ content: e, streaming: t = !1 }) {
  return /* @__PURE__ */ u("div", { className: V(t && "md-streaming"), children: /* @__PURE__ */ u(
    Ud,
    {
      skipHtml: !0,
      remarkPlugins: qx,
      disallowedElements: Hx,
      components: Gx,
      children: e
    }
  ) });
}
const Kx = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function Yx(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(caliper|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function _a({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption shrink-0 text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function Z2({ spec: e }) {
  return /* @__PURE__ */ y("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ u("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ y("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ u(j, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ y("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ u("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((t) => {
        const n = Yx(t);
        return /* @__PURE__ */ y(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: t.provisional ? `${t.how} · a best guess until it is measured` : t.how,
            children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Ue(t.name) }),
              /* @__PURE__ */ y("dd", { className: "mono-value text-ink", children: [
                t.provisional ? "~" : "",
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ u("dd", { className: n === "measured" ? "mono-caption w-24 shrink-0 text-right text-accent-ink [letter-spacing:0.06em]" : "mono-caption w-24 shrink-0 text-right text-muted [letter-spacing:0.06em]", children: Kx[n] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(_a, { children: "Done when" }),
        /* @__PURE__ */ u("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ u("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(_a, { children: `${e.params.length} slider${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ u("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ u("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: Ue(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function Xx(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function J2({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: o
}) {
  const s = e.stale_parts ?? [], a = t ? s.filter((d) => t.includes(d)) : s, l = Xx(e), c = e.provisional && n;
  return /* @__PURE__ */ y("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ y("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ y("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ u(j, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ u("span", { className: "mono-caption text-warn [letter-spacing:0.1em]", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ y("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Ue(e.name) }),
        l ? /* @__PURE__ */ y("span", { className: "mono-value text-muted line-through", children: [
          e.previous_value_mm,
          " mm"
        ] }) : null,
        /* @__PURE__ */ y("span", { className: "mono-value text-ink", children: [
          e.value_mm,
          " mm"
        ] })
      ] }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: e.how }),
      c || i ? /* @__PURE__ */ y("div", { className: "mt-0.5 flex items-center gap-1.5", children: [
        c ? /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            onClick: () => n(e.name),
            className: "btn-label chrome rounded-control focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent bg-ink px-2 py-1 text-ground transition-colors hover:bg-ink-soft",
            children: "Accept"
          }
        ) : null,
        i ? /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            onClick: () => i(e.name),
            className: "btn-label chrome rounded-control focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent border border-line px-2 py-1 text-ink-soft transition-colors hover:bg-raised",
            children: "Edit"
          }
        ) : null
      ] }) : null,
      a.length > 0 ? /* @__PURE__ */ y("div", { className: "mt-1 flex items-center gap-2 rounded-[6px] bg-warn-wash px-2.5 py-1.5", children: [
        /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-warn" }),
        /* @__PURE__ */ u("span", { className: "mono-caption min-w-0 flex-1 truncate text-warn [letter-spacing:0.08em]", children: a.length === 1 ? `${a[0]} is stale` : `${a.length} parts stale · ${a.join(", ")}` }),
        r ? /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            onClick: () => r(a),
            disabled: o,
            className: "btn-label chrome rounded-control focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent bg-ink px-2 py-1 text-ground transition-colors hover:bg-ink-soft disabled:opacity-60",
            children: o ? "Rebuilding…" : "Rebuild"
          }
        ) : null
      ] }) : null
    ] })
  ] });
}
const Qx = {
  accent: "bg-accent text-white hover:bg-accent-hover",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, Zx = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, Ce = _r(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: o, children: s, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ y(
    "button",
    {
      ref: c,
      type: a,
      className: V(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
        Qx[t],
        Zx[n],
        i && "pl-2.5",
        r && "pr-2.5",
        o
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ u(j, { name: i }) : null,
        s,
        r ? /* @__PURE__ */ u(j, { name: r }) : null
      ]
    }
  );
});
function Us({
  icon: e,
  label: t,
  active: n = !1,
  className: i,
  ...r
}) {
  return /* @__PURE__ */ y(
    "button",
    {
      type: "button",
      "aria-label": t,
      title: t,
      className: V(
        "chrome relative inline-flex size-7 shrink-0 items-center justify-center rounded-[4px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:opacity-40",
        n ? "bg-accent-wash text-accent-ink" : "text-ink-soft hover:bg-raised hover:text-ink",
        i
      ),
      ...r,
      children: [
        /* @__PURE__ */ u(j, { name: e }),
        /* @__PURE__ */ u("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const Jx = te.out;
function Ua({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  className: r
}) {
  const o = Re(), s = re(), a = L([]), [l, c] = F(null), d = e.findIndex((g) => g.value === n), f = d < 0 && n ? 0 : d, h = l ?? Math.max(f, 0), m = (g) => {
    const x = (g + e.length) % e.length;
    a.current[x]?.focus();
  }, p = (g) => {
    g !== n && (lt("toggle"), i(g));
  };
  return /* @__PURE__ */ u(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (g) => {
        g.currentTarget.contains(g.relatedTarget) || c(null);
      },
      className: V(
        "chrome grid auto-cols-fr grid-flow-col gap-px rounded-[3px] border border-line bg-raised p-[2px]",
        r
      ),
      children: e.map((g, x) => /* @__PURE__ */ y(
        "button",
        {
          ref: (b) => {
            a.current[x] = b;
          },
          type: "button",
          role: "radio",
          "aria-checked": x === f,
          tabIndex: x === h ? 0 : -1,
          onFocus: () => c(x),
          onClick: () => p(g.value),
          onKeyDown: (b) => {
            if (b.key === "ArrowRight" || b.key === "ArrowDown") m(x + 1);
            else if (b.key === "ArrowLeft" || b.key === "ArrowUp") m(x - 1);
            else if (b.key === "Home") m(0);
            else if (b.key === "End") m(e.length - 1);
            else if (b.key === "Enter" || b.key === " ") p(g.value);
            else return;
            b.preventDefault();
          },
          className: V(
            "mono-label relative flex h-6 items-center justify-center rounded-[3px] px-2.5 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            x === f ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            x === f ? /* @__PURE__ */ u(
              _.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: s ? 0 : H.settle, ease: Jx },
                className: "absolute inset-0 rounded-[3px] bg-ground"
              }
            ) : null,
            /* @__PURE__ */ u("span", { className: "relative", children: g.label })
          ]
        },
        g.value
      ))
    }
  );
}
const eb = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], tb = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function ew(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function tw({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, o] = F(""), [s, a] = F(null), [l, c] = F(""), [d, f] = F(null), [h, m] = F(null), p = e.filter((P) => P.state !== "open"), g = e.find((P) => P.state === "open"), [x, b] = F(g?.id);
  if (g && x !== g.id && (b(g.id), o(""), f(null)), !g) return null;
  const w = s ?? g.unit, v = h === g.id || !!i, T = async (P) => {
    if (!(!t || v)) {
      m(g.id), f(null);
      try {
        await t(g, P);
      } catch (N) {
        f(N instanceof Error ? N.message : String(N));
      } finally {
        m(null);
      }
    }
  }, D = (P) => {
    P.preventDefault(), r.trim() && T({ size: r.trim(), unit: w, how: l || void 0 });
  };
  return /* @__PURE__ */ y("section", { "aria-label": `Size needed: ${Ue(g.name)}`, className: "flex flex-col gap-3", children: [
    p.length > 0 ? /* @__PURE__ */ u("dl", { className: "flex flex-col gap-1.5", children: p.map((P) => /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: Ue(P.name) }),
      /* @__PURE__ */ y("dd", { className: "mono-value text-ink", children: [
        P.state === "guessed" ? "~" : "",
        P.value_mm,
        " mm"
      ] })
    ] }, P.id)) }) : null,
    /* @__PURE__ */ y("form", { onSubmit: D, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ y("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ u("span", { className: "mono-label truncate text-ink", children: Ue(g.name) }),
        /* @__PURE__ */ y("span", { className: "flex shrink-0 items-center gap-2.5", children: [
          e.length > 1 ? /* @__PURE__ */ y("span", { className: "mono-caption text-muted", children: [
            p.length + 1,
            " of ",
            e.length
          ] }) : null,
          t ? /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              "aria-label": `Skip ${Ue(g.name)}`,
              disabled: v,
              onClick: () => {
                T({ skip: !0 });
              },
              className: "mono-caption rounded-[2px] text-ink-soft underline decoration-line underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50",
              children: "Skip"
            }
          ) : null
        ] })
      ] }),
      /* @__PURE__ */ y("div", { className: "flex flex-col gap-3 p-3", children: [
        /* @__PURE__ */ y("div", { className: "flex flex-col gap-[3px]", children: [
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: g.measure }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: g.why })
        ] }),
        t ? /* @__PURE__ */ y(W, { children: [
          /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ y("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ u(
                "input",
                {
                  "aria-label": `${Ue(g.name)} in ${w === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": d ? !0 : void 0,
                  "aria-describedby": d ? `${g.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: w === "in" ? "5/16" : "0",
                  maxLength: 40,
                  value: r,
                  onChange: (P) => {
                    o(P.target.value), f(null);
                  },
                  className: V(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    d ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ u(Ua, { label: "Unit", options: eb, value: w, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ u("p", { id: `${g.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ u(Ua, { label: "Measured with", options: tb, value: l, onValueChange: c }),
          /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ u(Ce, { type: "submit", variant: "accent", size: "md", disabled: v || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ y("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ y(Ce, { className: "grow whitespace-nowrap", disabled: v, onClick: () => {
                T({ guess: !0 });
              }, children: [
                "I don't know, use ",
                g.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ u(Ce, { className: "grow whitespace-nowrap", disabled: v, onClick: () => n(g), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, g.id)
  ] });
}
const ve = {
  stage: 15069435,
  part: 16732720,
  // Scenery stays neutral, and its albedo is pre-darkened because the key is bright enough
  // to clip the part's red: 0x78818d lit from above reads as the grey-blue token, 0xaab6c6.
  context: 7897485,
  // Text is the second filament. Off-white, pre-darkened like the rest so the key does
  // not clip it to paper, with a grey outline because the red one reads as a smudge.
  text: 14278116,
  textEdge: 9147814,
  edge: 10691593,
  gridMinor: 13623537,
  gridMajor: 12374760,
  gridBorder: 10467021,
  accent: 16732720,
  fail: 13570600,
  warn: 14714624,
  // Amber and violet are lit by the same key, so both are pre-darkened the same way.
  ghost: 8608554,
  cap: 7169436,
  // Every other piece of a part cut to fit the bed: the accent's darker neighbour, so the
  // cuts read without any piece looking like a second filament.
  pieceAlt: 9382418,
  // An edge polish left sharp: the one cool color on the stage, so it reads against the
  // red part, the amber and red findings, and both stage grounds.
  sharp: 5088255,
  // Hardware is metal, pre-darkened like the rest: brass inserts and dark steel screws,
  // and an O-ring's black rubber.
  brass: 10120994,
  steel: 4146252,
  rubber: 1842465
}, Fr = () => Vl() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: ve.stage, gridMinor: ve.gridMinor, gridMajor: ve.gridMajor, gridBorder: ve.gridBorder }, nb = { fail: 0.4, warn: 0.38 }, ib = 0.62, Wa = 25, od = (e, t) => e === "fail" ? t.fail : t.warn;
function rb() {
  const e = new Wd(16777215, 6);
  e.position.set(0.4, -0.9, 2.9);
  const t = new Hd(16777215, ve.gridMajor, 1);
  return t.position.set(0, 0, 1), [t, e];
}
const Vn = (e, t) => {
  const n = new gn();
  return n.setAttribute("position", new yn(new Float32Array(e), 3)), new vt(n, t);
};
function sb([e, t], n = 10) {
  const i = e / 2, r = t / 2, o = n > 0 ? n : 10, s = o * 5, a = [], l = [];
  for (let m = o; m < i; m += o)
    (m % s === 0 ? l : a).push(m, -r, 0, m, r, 0, -m, -r, 0, -m, r, 0);
  for (let m = o; m < r; m += o)
    (m % s === 0 ? l : a).push(-i, m, 0, i, m, 0, -i, -m, 0, i, -m, 0);
  const c = [0, -r, 0, 0, r, 0, -i, 0, 0, i, 0, 0], d = [
    -i,
    -r,
    0,
    i,
    -r,
    0,
    i,
    -r,
    0,
    i,
    r,
    0,
    i,
    r,
    0,
    -i,
    r,
    0,
    -i,
    r,
    0,
    -i,
    -r,
    0
  ], f = Fr(), h = new $t();
  return h.add(
    Vn(a, new We({ color: f.gridMinor })),
    Vn(l, new We({ color: f.gridMajor })),
    Vn(d, new We({ color: f.gridBorder })),
    Vn(c, new We({ color: ve.accent, transparent: !0, opacity: 0.35 }))
  ), h;
}
const Fn = 1.2;
function ob(e) {
  const t = new qe(
    new ef(1, Fn, Fn),
    new at({ color: ve.accent, transparent: !0, opacity: 0.9 })
  );
  return t.position.set(0, -e / 2 + Fn * 2, Fn / 2), t;
}
const ad = (e) => {
  const t = e.getSize(new Z());
  return Math.max(t.x, t.y, t.z) || 10;
};
function ab(e, t, n) {
  const i = n.getCenter(new Z()), r = ad(n), o = r / (2 * Math.tan(e.fov * Math.PI / 180 / 2)) * 2.1, s = [0.7, -0.75, 0.6];
  e.up.set(0, 0, 1), e.position.set(i.x + o * s[0], i.y + o * s[1], i.z + o * s[2]), t.target.copy(i), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function ld(e, t, n) {
  const i = ad(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function cd(e, t) {
  return e.updateMatrixWorld(), new Zd().setFromProjectionMatrix(
    new Jd().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const lb = /^color-([0-9a-f]{6})-/, cb = /^piece-\d+-1$/, ub = /^hardware-(brass|steel|rubber)$/, Ws = (e) => ub.test(e), mn = (e) => e === "context" || Ws(e);
function db(e) {
  const t = lb.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const fb = 0.4, Ha = (e) => {
  const t = e >> 16 & 255, n = e >> 8 & 255, i = e & 255;
  return Math.round(t * 0.5) << 16 | Math.round(n * 0.5) << 8 | Math.round(i * 0.5);
};
function hb(e, t, n) {
  const i = [];
  e.traverse((o) => {
    o.isMesh && i.push(o);
  });
  const r = new $t();
  for (const o of i) {
    const s = o.geometry;
    s.attributes.normal || s.computeVertexNormals();
    const a = new Ur({
      color: n.part,
      // Flat and matte: printed plastic, no specular sheen over the accent.
      metalness: 0,
      roughness: 0.85,
      // Pushed back a hair so the edge overlay draws without z-fighting the surface.
      polygonOffset: !0,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
      clippingPlanes: [t]
    });
    s.attributes.color && (a.vertexColors = !0);
    const l = new qe(s, a);
    for (const h of [].concat(o.material)) h.dispose();
    const [c, d, f] = (o.name || o.parent?.name || "").split("@");
    if (l.name = c, f !== void 0 && (l.userData.piece = { part: d, index: Number(f) }), Ws(l.name)) {
      const h = l.name === "hardware-brass" ? n.brass : l.name === "hardware-rubber" ? n.rubber : n.steel;
      a.color.setHex(h), a.roughness = l.name === "hardware-rubber" ? 0.8 : 0.45, l.add(
        new vt(
          new tr(s, Wa),
          new We({ color: Ha(h), transparent: !0, opacity: Ir, clippingPlanes: [t] })
        )
      );
      const m = new qe(
        s,
        new at({ color: h, transparent: !0, opacity: 0.35, depthFunc: Kd, depthWrite: !1, clippingPlanes: [t] })
      );
      m.renderOrder = 2, l.add(m);
    } else if (l.name === "context")
      a.color.setHex(n.context), a.transparent = !0, a.opacity = 0.3;
    else {
      const h = db(l.name);
      l.name === "text" && a.color.setHex(n.text), cb.test(l.name) && a.color.setHex(n.pieceAlt), h !== null && a.color.setHex(h).multiplyScalar(fb);
      const m = new vt(
        new tr(s, Wa),
        new We({
          color: h !== null ? Ha(h) : l.name === "text" ? n.textEdge : n.edge,
          transparent: !0,
          opacity: Ir,
          clippingPlanes: [t]
        })
      );
      l.add(m);
    }
    r.add(l);
  }
  return r;
}
const Hs = (e) => e.children.filter((t) => t.isMesh && t.userData.piece);
function pb(e) {
  return new Set(Hs(e).map((t) => t.userData.piece.index)).size;
}
const mb = 0.06, gb = 0.25, In = 1e-3;
function yb(e, t) {
  const n = /* @__PURE__ */ new Map(), i = new Z();
  for (const r of e) {
    r.geometry.boundingBox || r.geometry.computeBoundingBox();
    const { min: o, max: s } = r.geometry.boundingBox, a = r.userData.piece.index, l = n.get(a) ?? { lo: [1 / 0, 1 / 0, 1 / 0], hi: [-1 / 0, -1 / 0, -1 / 0] };
    for (let c = 0; c < 8; c++)
      i.set(c & 1 ? s.x : o.x, c & 2 ? s.y : o.y, c & 4 ? s.z : o.z), t.forEach((d, f) => {
        const h = i.dot(d);
        l.lo[f] = Math.min(l.lo[f], h), l.hi[f] = Math.max(l.hi[f], h);
      });
    n.set(a, l);
  }
  return n;
}
const xb = (e, t) => e.lo[0] < t.hi[0] - In && t.lo[0] < e.hi[0] - In && e.lo[1] < t.hi[1] - In && t.lo[1] < e.hi[1] - In, Ga = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function ud(e, t, n = [0, 0, 1]) {
  const i = Hs(e), r = new Z(...n).normalize(), o = new Z().crossVectors(r, Math.abs(r.z) < 0.9 ? new Z(0, 0, 1) : new Z(1, 0, 0)).normalize(), s = [o, new Z().crossVectors(r, o), r], a = yb(i, s), l = [...a.values()], c = [0, 1, 2].map((g) => Math.min(...l.map((x) => x.lo[g]))), d = [0, 1, 2].map((g) => Math.max(...l.map((x) => x.hi[g]))), f = mb * Math.hypot(d[0] - c[0], d[1] - c[1], d[2] - c[2]), h = [...a].sort(
    ([g, x], [b, w]) => x.lo[2] - w.lo[2] || Ga(w) - Ga(x) || g - b
  ), m = /* @__PURE__ */ new Map();
  for (const [g, x] of h) {
    let b = 0;
    for (const [w, v] of m) {
      const T = a.get(w);
      xb(x, T) && (b = Math.max(b, T.hi[2] + v + f - x.lo[2]));
    }
    m.set(g, b);
  }
  const p = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
  for (const g of i) {
    const x = g.userData.piece.index, b = a.get(x), w = [0, 1].map((v) => ((b.lo[v] + b.hi[v]) / 2 - p[v]) * gb);
    g.position.copy(s[0]).multiplyScalar(w[0]).addScaledVector(s[1], w[1]).addScaledVector(r, m.get(x)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function qa(e, t, n, i) {
  return t.intersectObjects(Gs(e), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece?.part || null;
}
const bb = 5592405, Ir = 0.35, vb = 1;
function wb(e, t) {
  for (const n of Hs(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? bb : 0);
    for (const r of n.children) r.material.opacity = i ? vb : Ir;
  }
}
const Gs = (e) => e.children.filter((t) => t.isMesh && !mn(t.name) && t.name !== "target");
function kb(e) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const t = new jt();
  for (const s of e.children) s.name !== "target" && t.expandByObject(s);
  const n = new jt();
  for (const s of Gs(e)) n.expandByObject(s);
  n.isEmpty() && n.copy(t);
  const i = n.getCenter(new Z()), r = new Z(-i.x, -i.y, -n.min.z), o = e.parent ? e.parent.getWorldQuaternion(new Js()) : new Js();
  return e.position.copy(r).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), t.translate(r);
}
function dd(e) {
  const t = new jt();
  for (const n of Gs(e)) t.expandByObject(n);
  return t;
}
const Ka = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: Xd
};
function Tb(e, t) {
  const n = new at({
    ...Ka,
    clippingPlanes: [t],
    side: Yd,
    stencilFail: Si,
    stencilZFail: Si,
    stencilZPass: Si
  }), i = new at({
    ...Ka,
    clippingPlanes: [t],
    side: Qd,
    stencilFail: Ni,
    stencilZFail: Ni,
    stencilZPass: Ni
  });
  return [n, i].map((r) => {
    const o = new qe(e.geometry, r);
    return o.matrixAutoUpdate = !1, o.matrix = e.matrixWorld, o.renderOrder = 1, o;
  });
}
function Sb() {
  const e = new qe(
    new Gd(1, 1),
    new Ur({
      // Violet, because the cap is the one surface that is not part material and must not
      // impersonate a signal: amber is a warn, red a fail, orange the part itself.
      color: ve.cap,
      metalness: 0,
      roughness: 0.85,
      side: Wr,
      stencilWrite: !0,
      stencilRef: 0,
      stencilFunc: qd,
      stencilFail: Ti,
      stencilZFail: Ti,
      stencilZPass: Ti
    })
  );
  return e.renderOrder = 1.1, e.visible = !1, e.onAfterRender = (t) => t.clearStencil(), e;
}
function Nb(e, t, n, i) {
  const r = new gn();
  r.setAttribute("position", new yn(new Float32Array(e), 3));
  const o = new at({
    color: od(t, i),
    transparent: !0,
    opacity: nb[t],
    side: Wr,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n]
  });
  return new qe(r, o);
}
function Ab(e, t, n) {
  const i = new gn();
  i.setAttribute("position", new yn(new Float32Array(e), 3));
  const r = new vt(
    new tr(i, 1),
    new We({ color: n.accent, depthTest: !1, clippingPlanes: [t] })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function Cb(e, t, n, i, r) {
  const o = [];
  for (let f = 0; f + 5 < e.length; f += 3) o.push(...e.slice(f, f + 6));
  const s = new gn();
  s.setAttribute("position", new yn(new Float32Array(o), 3));
  const a = new $t(), l = new vt(s, new We({ color: r.sharp, clippingPlanes: [i] })), c = new vt(
    s,
    new We({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i] })
  );
  c.renderOrder = 997;
  const d = new qe(new Hr(1, 12, 8), new at({ color: r.sharp, depthTest: !1, depthWrite: !1 }));
  return d.position.set(t[0], t[1], t[2]), d.scale.setScalar(n * 0.8), d.renderOrder = 999, a.add(l, c, d), a;
}
function Pb(e, t, n, i) {
  const r = new $t();
  if (e.length === 0) return r;
  const o = new Hr(1, 12, 8), s = new at({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] });
  for (const a of e) {
    const l = new qe(o, s);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new gn();
    c.setAttribute("position", new yn(new Float32Array([...a, ...l]), 3));
    const d = new vt(
      c,
      new We({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] })
    );
    d.renderOrder = 998, r.add(d);
  }
  return r;
}
function Mb(e, t, n, i) {
  const r = new at({ color: od(t, i), depthTest: !1, depthWrite: !1 }), o = new qe(new Hr(1, 12, 8), r);
  return o.position.set(e[0], e[1], e[2]), o.scale.setScalar(n), o.renderOrder = 999, o;
}
const Eb = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function Se(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), Eb(n.material));
  });
}
const Or = 1e6, Db = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, Ya = 10, Rb = 42, Lb = 4e3, Vb = Math.PI / 12, Xa = 1.8, Fb = 2, Qa = 0.9, Ib = 320, qs = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function fd(e, t) {
  if (e <= 0) return 0;
  if (e >= 1) return 1;
  const [n, i, r, o] = t, s = (l, c, d) => 3 * (1 - l) ** 2 * l * c + 3 * (1 - l) * l ** 2 * d + l ** 3;
  let a = e;
  for (let l = 0; l < 8; l++) {
    const c = s(a, n, r) - e;
    if (Math.abs(c) < 1e-4) break;
    const d = 3 * (1 - a) ** 2 * n + 6 * (1 - a) * a * (r - n) + 3 * a ** 2 * (1 - r);
    if (Math.abs(d) < 1e-6) break;
    a -= c / d;
  }
  return s(a, i, o);
}
const Za = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, Ja = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function Ob(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((m) => requestAnimationFrame(() => m())), o = n.unschedule ?? ((m) => cancelAnimationFrame(m)), s = t ? Za(t) : [], a = e ? Za(e) : [];
  for (const m of s)
    m.material.transparent = !0, m.material.opacity = 0;
  for (const m of a)
    m.material.transparent = !0, m.material.depthWrite = !1;
  const l = i(), c = Math.max(1, n.seconds * 1e3);
  let d = 0, f = !0;
  const h = () => {
    if (d = 0, !f) return;
    const m = Math.min(1, (i() - l) / c);
    for (const p of s) p.material.opacity = p.opacity * m;
    for (const p of a) p.material.opacity = p.opacity * (1 - m);
    if (n.render(), m < 1) {
      d = r(h);
      return;
    }
    f = !1, Ja(s), n.onDone();
  };
  return d = r(h), () => {
    f && (f = !1, d && o(d), Ja(s));
  };
}
const Bb = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), $b = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function hd(e, t, n) {
  if (!e.controls) return !1;
  const i = new Z().fromArray(t.position), r = new Z().fromArray(t.target);
  if (!ld(i, r, n)) return !1;
  e.camera.position.copy(i), e.controls.target.copy(r);
  const o = n.getSize(new Z()), s = Math.max(o.x, o.y, o.z) || 10;
  return e.camera.near = s / 100, e.camera.far = s * 100, e.camera.updateProjectionMatrix(), e.controls.update(), cd(e.camera, n);
}
function jb(e, t) {
  return !e.controls || !ld(e.camera.position, e.controls.target, t) ? !1 : cd(e.camera, t);
}
function zb(e) {
  const t = e.controls;
  t && (t._sphericalDelta?.set(0, 0, 0), t._panOffset?.set(0, 0, 0), t._scale = 1);
}
function At(e, t) {
  e.plate && (e.scene.remove(e.plate), Se(e.plate), e.plate = null);
  const n = t ?? _b(e);
  e.plateSize = n, n && (e.plate = sb(n, e.pitch), e.scene.add(e.plate));
}
function _b(e) {
  if (!e.part) return null;
  const t = new jt().setFromObject(e.part).getSize(new Z()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function Xi(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && ud(e.part, e.explode, n), e.marks.visible = e.explode === 0, gd(e), Wb(e);
}
const Ub = 1.1;
function pd(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new Z(), added: 0 };
}
function Wb(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, pd(e), e.explode) {
    const t = dd(e.part), n = t.getCenter(new Z()).sub(e.box.getCenter(new Z())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), o = (c) => c.getBoundingSphere(new lf()).radius / Math.sin(r) * Ub, s = e.camera.position.clone().sub(e.controls.target), a = s.length(), l = Math.max(0, o(t) - Math.max(a, o(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(s.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function el(e, t) {
  if (!e.part) return;
  pd(e), e.explode && ud(e.part, 0), e.box = kb(e.part), e.size = e.box.getSize(new Z()).length(), e.quiet = !0, !(e.framed ? jb(e, e.box) : t && hd(e, t, e.box)) && e.controls && ab(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0;
}
function tl(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), Se(t.group));
}
function Hb(e) {
  const t = e.controls;
  if (!t || qs()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = e.camera.up.clone().normalize(), o = performance.now(), s = H.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / s);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, Vb * fd(l, te.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function md(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), Se(e.purge), e.purge = null);
}
function Gb(e) {
  if (!e.plate || !e.plateSize || qs()) return !1;
  const [t, n] = e.plateSize, i = ob(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, o = performance.now(), s = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - o) / 1e3, l = Math.max(1e-3, t * fd(a / Xa, te.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - Xa - Fb;
    if (r.opacity = c <= 0 ? Qa : Qa * (1 - Math.min(1, c / H.settle)), e.render(), c < H.settle) {
      e.purgeRaf = requestAnimationFrame(s);
      return;
    }
    md(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(s), !0;
}
function nl(e, t, n) {
  !t || n.current || (n.current = Gb(e));
}
function Yn(e) {
  for (const t of e.writers)
    e.scene.remove(t), t.material.dispose();
  e.writers = [];
}
function qb(e) {
  if (Yn(e), !!e.part) {
    e.part.updateMatrixWorld(!0);
    for (const t of e.part.children)
      if (!(!t.isMesh || mn(t.name) || t.name === "target"))
        for (const n of Tb(t, e.plane))
          n.visible = e.cutting, e.scene.add(n), e.writers.push(n);
  }
}
function Yt(e, t) {
  if (!t || t.hidden) {
    e.cutting = !1, e.cutHeld = !!t, t || (e.cutSign = 0), e.cap.visible = !1;
    for (const d of e.writers) d.visible = !1;
    e.plane.constant = Or, e.render();
    return;
  }
  if ((!(e.cutting || e.cutHeld) || e.cutAxis !== t.axis) && (e.cutAxis = t.axis, e.cutSign = 0), e.cutting = !0, e.cutHeld = !1, !e.part) {
    e.cap.visible = !1, e.plane.constant = Or, e.render();
    return;
  }
  const n = dd(e.part), i = t.axis, r = n.min[i], o = n.max[i];
  e.cutSign || (e.cutSign = e.camera.position[i] >= (r + o) / 2 ? 1 : -1);
  const s = e.cutSign === 1 ? t.t : 1 - t.t, a = r + (o - r) * (0.02 + 0.96 * s), l = Db[i];
  e.plane.normal.set(-e.cutSign * l[0], -e.cutSign * l[1], -e.cutSign * l[2]), e.plane.constant = e.cutSign * a, e.cap.visible = !0;
  for (const d of e.writers) d.visible = !0;
  const c = n.getSize(new Z()).length();
  e.cap.scale.set(c, c, 1), e.plane.projectPoint(n.getCenter(new Z()), e.cap.position), e.cap.lookAt(
    e.cap.position.x - e.plane.normal.x,
    e.cap.position.y - e.plane.normal.y,
    e.cap.position.z - e.plane.normal.z
  ), e.render();
}
function Xt(e, t, n, i, r) {
  for (const a of e.marks.children) Se(a);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const o = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((a, l) => {
    if (a.face && a.face.length) {
      const d = Nb(a.face, a.severity, e.plane, ve);
      d.position.copy(o), d.userData.finding = l, l === n && (d.material.opacity = ib, d.add(Ab(a.face, e.plane, ve))), e.marks.add(d), e.glows.push(d);
    }
    if (!a.where) return;
    const c = Mb(
      [a.where[0] + o.x, a.where[1] + o.y, a.where[2] + o.z],
      a.severity,
      s,
      ve
    );
    e.marks.add(c);
  });
  for (const a of i ?? []) {
    const l = Cb(a.line, a.at, s, e.plane, ve);
    l.position.copy(o), e.marks.add(l);
  }
  if (r && r.length > 0) {
    const a = Pb(r, s, e.plane, ve);
    a.position.copy(o), e.marks.add(a);
  }
  e.render();
}
function il(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function gd(e) {
  const t = e.hardware && e.explode === 0;
  for (const n of e.part?.children ?? []) Ws(n.name) && (n.visible = t);
}
function Kb(e) {
  const t = new jt();
  for (const n of e.children) {
    if (!n.isMesh || mn(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const Yb = 10;
function Xb(e, t, n, i, r, o) {
  const s = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((T) => T !== s), l = t.min.toArray(), c = t.max.toArray(), d = (T) => {
    const D = e.localToWorld(new Z(T[0], T[1], T[2])).project(i);
    return { x: (D.x + 1) / 2 * r, y: (1 - D.y) / 2 * o, z: D.z, world: e.localToWorld(new Z(T[0], T[1], T[2])) };
  }, f = d([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let h = null;
  for (const T of [l, c])
    for (const D of [l, c]) {
      const P = ($) => {
        const U = [0, 0, 0];
        return U[s] = $[s], U[a[0]] = T[a[0]], U[a[1]] = D[a[1]], U;
      }, N = d(P(l)), C = d(P(c)), M = d(P(l.map(($, U) => ($ + c[U]) / 2)));
      if (M.z > 1) continue;
      const k = n === "z" ? M.x : D === l ? -M.world.distanceTo(i.position) : -1 / 0;
      (!h || k > h.score) && (h = { a: N, b: C, mid: M, score: k });
    }
  if (!h) return null;
  const m = c[s] - l[s];
  let p = h.b.x - h.a.x, g = h.b.y - h.a.y;
  const x = Math.hypot(p, g);
  if (!m || x < 1) return null;
  p /= x, g /= x, (p < -0.2 || Math.abs(p) <= 0.2 && g > 0) && (p = -p, g = -g);
  let b = h.mid.x - f.x, w = h.mid.y - f.y;
  const v = Math.hypot(b, w) || 1;
  return b /= v, w /= v, {
    edge: [h.mid.x, h.mid.y],
    out: [b, w],
    dir: [p, g],
    pxPerMm: x / m
  };
}
function nw(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: o, sharpEdges: s, measure: a, bed: l, up: c, section: d, camera: f, settleKey: h, purge: m, explode: p, className: g } = e, [x, b] = F(!1), w = x || !!e.gridfinity, v = L(null), T = L(null), D = L(null), P = L(null), N = L(e);
  N.current = e;
  const C = L(!1), M = L([]), k = L([]), $ = L(null), U = e.anchors ?? [], K = e.sizes ?? [], ye = [...U.map((S) => `${S.key}@${S.point.join(",")}`), ...K.map((S) => `${S.key}@${S.axis}`)].join("|");
  B(() => {
    T.current?.render();
  }, [ye]), B(() => {
    const S = v.current;
    if (!S) return;
    const E = new tf();
    E.background = new eo(Fr().stage);
    const A = new nf(45, 1, 0.1, 1e4);
    A.up.set(0, 0, 1);
    const I = new $t(), z = new $t();
    I.add(z), E.add(I);
    for (const Q of rb()) E.add(Q);
    const q = Sb();
    E.add(q);
    const R = {
      renderer: null,
      scene: E,
      camera: A,
      controls: null,
      plane: new rf(new Z(0, 0, -1), Or),
      root: I,
      marks: z,
      cap: q,
      part: null,
      fading: null,
      ghost: null,
      plate: null,
      plateSize: null,
      pitch: Ya,
      purge: null,
      writers: [],
      glows: [],
      explode: 0,
      hardware: !0,
      lit: null,
      pieces: 0,
      eased: { shift: new Z(), added: 0 },
      box: new jt(),
      size: 0,
      cutting: !1,
      cutAxis: "z",
      cutSign: 0,
      cutHeld: !1,
      framed: !1,
      generation: 0,
      loaded: 0,
      targetGeneration: 0,
      quiet: !1,
      lastW: 0,
      lastH: 0,
      raf: 0,
      nudgeRaf: 0,
      purgeRaf: 0,
      camTimer: null,
      render: () => {
      },
      place: () => {
      },
      localBox: null
    };
    T.current = R, S.__nurbViewer = R;
    const Ve = document.createElement("canvas");
    Ve.addEventListener("webglcontextrestored", (Q) => {
      R.renderer?.getContext().isContextLost() ? Q.stopImmediatePropagation() : R.render();
    });
    try {
      R.renderer = new sf({ canvas: Ve, antialias: !0, stencil: !0 });
    } catch {
      S.setAttribute("data-nogl", "");
    }
    const Fe = R.renderer?.domElement ?? null;
    R.renderer && Fe && (R.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), R.renderer.localClippingEnabled = !0, Fe.className = "block h-full w-full", S.appendChild(Fe), R.controls = new cf(A, Fe), R.controls.enableDamping = !0, R.controls.dampingFactor = 0.0533);
    const Ye = () => {
      if (R.raf = 0, !R.renderer || !R.controls) return;
      const Q = R.controls.update();
      Q || zb(R), R.renderer.render(E, A), R.place(), Q && R.render();
    };
    R.place = () => {
      const Q = R.part?.children.find((Te) => Te.isMesh && !mn(Te.name));
      for (const [Te, be] of (N.current.anchors ?? []).entries()) {
        const oe = M.current[Te];
        if (!oe) continue;
        const Le = Q ? Q.localToWorld(new Z(...be.point)).project(A) : null;
        if (!Le || Le.z > 1 || R.explode) {
          oe.style.visibility = "hidden";
          continue;
        }
        const St = (Le.x + 1) / 2 * R.lastW, Nt = St > R.lastW - Ib;
        oe.toggleAttribute("data-flip", Nt), oe.style.visibility = "visible", oe.style.transform = `translate(${St}px, ${(1 - Le.y) / 2 * R.lastH}px)${Nt ? " translateX(-100%)" : ""}`;
      }
      for (const [Te, be] of (N.current.sizes ?? []).entries()) {
        const oe = k.current[Te];
        if (!oe) continue;
        const Le = Q && R.localBox && !R.explode ? Xb(Q, R.localBox, be.axis, A, R.lastW, R.lastH) : null;
        if (!Le) {
          oe.style.visibility = "hidden";
          continue;
        }
        oe.style.visibility = "visible", oe.dataset.dx = String(Le.dir[0]), oe.dataset.dy = String(Le.dir[1]), oe.dataset.pxMm = String(Le.pxPerMm);
        const [St, Nt] = Le.out, Xs = oe.offsetWidth / 2, Qs = oe.offsetHeight / 2, Zs = Yb + Math.min(St ? Xs / Math.abs(St) : 1 / 0, Nt ? Qs / Math.abs(Nt) : 1 / 0);
        oe.style.transform = `translate(${Le.edge[0] + St * Zs - Xs}px, ${Le.edge[1] + Nt * Zs - Qs}px)`;
      }
    }, R.render = () => {
      !R.renderer || R.raf || (R.raf = requestAnimationFrame(Ye));
    };
    const st = (Q, Te) => {
      const be = Math.floor(Q), oe = Math.floor(Te);
      !be || !oe || be === R.lastW && oe === R.lastH || (R.lastW = be, R.lastH = oe, R.renderer?.setSize(be, oe, !1), A.aspect = be / oe, A.updateProjectionMatrix(), R.render());
    }, ke = new ResizeObserver((Q) => {
      const Te = Q[Q.length - 1].contentRect;
      st(Te.width, Te.height);
    });
    ke.observe(S), st(S.clientWidth, S.clientHeight);
    const je = () => {
      R.render(), !R.quiet && (R.camTimer && clearTimeout(R.camTimer), R.camTimer = setTimeout(() => {
        const Q = N.current.onCamera;
        !Q || !R.controls || Q({
          position: R.camera.position.toArray(),
          target: R.controls.target.toArray()
        });
      }, 250));
    };
    R.controls?.addEventListener("change", je);
    const he = new MutationObserver(() => {
      E.background = new eo(Fr().stage), R.plateSize && At(R, R.plateSize), R.render();
    });
    return he.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      he.disconnect(), ke.disconnect(), R.raf && cancelAnimationFrame(R.raf), R.nudgeRaf && cancelAnimationFrame(R.nudgeRaf), R.camTimer && clearTimeout(R.camTimer), R.generation++, R.targetGeneration++, R.controls?.removeEventListener("change", je), R.controls?.dispose(), Yn(R), md(R);
      for (const Q of z.children) Se(Q);
      tl(R), R.part && Se(R.part), R.ghost && (R.ghost.geometry.dispose(), R.ghost.material.dispose()), R.plate && Se(R.plate), Se(q), R.renderer?.setAnimationLoop(null), R.renderer?.forceContextLoss(), R.renderer?.dispose(), Fe?.remove(), delete S.__nurbViewer, T.current = null;
    };
  }, []), B(() => {
    const S = T.current;
    if (!S || !S.controls) return;
    const E = ++S.generation;
    tl(S);
    const A = () => {
      S.part && (S.root.remove(S.part), S.ghost && S.part.remove(S.ghost), Se(S.part), S.part = null, S.localBox = null);
    };
    if (!t) {
      A(), J(S, null), S.pieces = 0, N.current.onPieces?.(0), At(S, N.current.bed), Yn(S), Xt(S, [], null, null), Yt(S, N.current.section);
      return;
    }
    new to().loadAsync(t).then((I) => {
      if (E !== S.generation) {
        Se(I.scene);
        return;
      }
      const z = hb(I.scene, S.plane, ve);
      if (S.loaded = E, !z.children.length) {
        A(), Se(z), Yn(S), Xt(S, [], null, null), Yt(S, N.current.section);
        return;
      }
      const q = S.part;
      q && S.ghost && q.remove(S.ghost), S.ghost && z.add(S.ghost), il(z, N.current.scenery ?? !0), S.hardware = N.current.hardware ?? !0, S.root.add(z), S.part = z, S.localBox = Kb(z), J(S, null), S.pieces = pb(z), el(S, N.current.camera), Xi(S, N.current.explode ?? 0, N.current.up), N.current.onPieces?.(S.pieces), At(S, N.current.bed), nl(S, N.current.purge, C), P.current = N.current.camera ?? null, qb(S), Yt(S, N.current.section), Xt(S, N.current.findings ?? [], N.current.highlight, N.current.sharpEdges, N.current.measure), q && qs() ? (S.root.remove(q), Se(q)) : q && (S.fading = {
        group: q,
        cancel: Ob(q, z, {
          seconds: H.settle,
          render: S.render,
          onDone: () => {
            S.fading = null, S.root.remove(q), Se(q), S.render();
          }
        })
      }), S.render();
    }).catch((I) => {
      E === S.generation && console.warn(`ViewerIsland: could not load ${t}`, I);
    });
  }, [t]);
  const ae = (i ?? [0, 0, 0]).join(",");
  B(() => {
    const S = T.current;
    if (!S || !S.controls) return;
    const E = ++S.targetGeneration;
    if (S.ghost && (S.ghost.parent?.remove(S.ghost), S.ghost.geometry.dispose(), S.ghost.material.dispose(), S.ghost = null), !n) {
      S.render();
      return;
    }
    new to().loadAsync(n).then((A) => {
      if (E !== S.targetGeneration) {
        Se(A.scene);
        return;
      }
      const I = $b(A.scene);
      if (!I) return;
      I.attributes.normal || I.computeVertexNormals();
      const z = new qe(
        I,
        new Ur({
          color: ve.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: Wr,
          clippingPlanes: [S.plane]
        })
      );
      z.name = "target";
      const q = ae.split(",").map(Number);
      z.position.set(q[0], q[1], q[2]), S.ghost = z, S.part?.add(z), S.render();
    }).catch(() => {
    });
  }, [n, ae]), B(() => {
    const S = T.current;
    !S || S.loaded !== S.generation || Xt(S, r ?? [], o, s, a);
  }, [r, o, s, a]), B(() => {
    const S = T.current;
    S && (il(S.part, e.scenery ?? !0), S.render());
  }, [e.scenery]), B(() => {
    const S = T.current;
    S && (S.hardware = e.hardware ?? !0, gd(S), S.render());
  }, [e.hardware]), B(() => {
    const S = T.current;
    S && (At(S, l), S.render());
  }, [l?.[0], l?.[1], !l]);
  const xe = L(h);
  B(() => {
    const S = T.current, E = xe.current;
    xe.current = h, !(!S || h === void 0 || h === E) && Hb(S);
  }, [h]), B(() => {
    const S = T.current;
    S && nl(S, m, C);
  }, [m, l?.[0], l?.[1]]), B(() => {
    let S = null;
    const E = () => {
      b(!0), S && clearTimeout(S), S = setTimeout(() => b(!1), Lb);
    };
    return window.addEventListener("nurb:gridfinity", E), () => {
      window.removeEventListener("nurb:gridfinity", E), S && clearTimeout(S);
    };
  }, []), B(() => {
    const S = T.current;
    S && (S.pitch = w ? Rb : Ya, At(S, N.current.bed), S.render());
  }, [w]);
  const ne = (c ?? [0, 0, 1]).join(",");
  B(() => {
    const S = T.current;
    if (!S) return;
    const E = new Z(...ne.split(",").map(Number)).normalize();
    S.root.quaternion.setFromUnitVectors(E, new Z(0, 0, 1)), S.root.updateMatrixWorld(!0), S.part && (el(S, N.current.camera), Xi(S, S.explode, N.current.up), At(S, N.current.bed), Yt(S, N.current.section), Xt(S, N.current.findings ?? [], N.current.highlight, N.current.sharpEdges, N.current.measure)), S.render();
  }, [ne]), B(() => {
    const S = T.current;
    S && Yt(S, d);
  }, [d]), B(() => {
    const S = T.current;
    S && Xi(S, p ?? 0, N.current.up);
  }, [p]);
  const G = !!e.onPick;
  B(() => {
    const S = T.current;
    S && G && J(S, null);
  }, [G]), B(() => {
    const S = T.current;
    if (!S || !S.part || !f || Bb(f, P.current)) return;
    P.current = f, S.quiet = !0;
    const E = hd(S, f, S.box);
    S.quiet = !1, E && S.render();
  }, [f]);
  const se = (S, E) => {
    const A = v.current?.getBoundingClientRect();
    if (!A?.width || !A.height) return null;
    const I = new of();
    return I.setFromCamera(
      new af((S.clientX - A.left) / A.width * 2 - 1, -((S.clientY - A.top) / A.height) * 2 + 1),
      E.camera
    ), I;
  }, J = (S, E, A) => {
    const I = $.current, z = v.current?.getBoundingClientRect();
    I && z && E && A ? (I.textContent = `Open ${Ue(E)}`, I.style.transform = `translate(${A.clientX - z.left + 14}px, ${A.clientY - z.top + 14}px)`, I.style.visibility = "visible") : I && (I.style.visibility = "hidden"), v.current && (v.current.style.cursor = E ? "pointer" : ""), !(E === S.lit || !S.part) && (S.lit = E, wb(S.part, E), S.render());
  };
  return /* @__PURE__ */ y(
    "div",
    {
      ref: v,
      className: V("relative block h-full w-full", e.onPick && "cursor-crosshair", g),
      onPointerDown: (S) => {
        D.current = [S.clientX, S.clientY];
      },
      onPointerMove: (S) => {
        const E = T.current, { onPiece: A, onPick: I } = N.current;
        if (!E?.part || !E.pieces || !A || I || S.buttons) return;
        const z = se(S, E);
        J(E, z ? qa(E.part, z, E.plane, E.cutting) : null, S);
      },
      onPointerLeave: () => {
        const S = T.current;
        S && J(S, null);
      },
      onPointerUp: (S) => {
        const E = D.current;
        D.current = null;
        const A = T.current, { onHighlight: I, onPick: z, onPiece: q } = N.current;
        if (!E || !A || !I && !z && !q || Math.hypot(S.clientX - E[0], S.clientY - E[1]) > 5) return;
        const R = se(S, A);
        if (!R) return;
        if (z) {
          const Ye = (A.part?.children ?? []).filter((he) => he.isMesh), st = (he) => !A.cutting || A.plane.distanceToPoint(he.point) >= 0, ke = R.intersectObjects(Ye.filter((he) => !mn(he.name)), !1).find(st), je = ke ?? R.intersectObjects(Ye.filter((he) => he.name === "context" && he.visible), !1).find(st);
          if (je?.face) {
            const he = je.object.worldToLocal(je.point.clone()), Q = je.face.normal;
            z({ point: [he.x, he.y, he.z], normal: [Q.x, Q.y, Q.z], on: ke ? "part" : "object" });
          }
          return;
        }
        const Ve = A.marks.visible ? R.intersectObjects(A.glows, !1).find((Ye) => !A.cutting || A.plane.distanceToPoint(Ye.point) >= 0) : void 0;
        if (Ve) {
          I?.(Ve.object.userData.finding);
          return;
        }
        const Fe = q && A.part ? qa(A.part, R, A.plane, A.cutting) : null;
        if (Fe && q) {
          J(A, null), q(Fe);
          return;
        }
        I?.(null);
      },
      children: [
        U.map((S, E) => /* @__PURE__ */ u(
          "div",
          {
            ref: (A) => {
              M.current[E] = A;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (A) => A.stopPropagation(),
            onPointerUp: (A) => A.stopPropagation(),
            children: S.node
          },
          S.key
        )),
        K.map((S, E) => /* @__PURE__ */ u(
          "div",
          {
            ref: (A) => {
              k.current[E] = A;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (A) => A.stopPropagation(),
            onPointerUp: (A) => A.stopPropagation(),
            onWheel: (A) => v.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", A.nativeEvent)),
            children: S.node
          },
          S.key
        )),
        /* @__PURE__ */ u(
          "div",
          {
            ref: $,
            className: "mono-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink",
            style: { visibility: "hidden" }
          }
        ),
        w && /* @__PURE__ */ u("div", { className: "mono-caption pointer-events-none absolute bottom-3 left-3 text-faint [letter-spacing:0.12em]", children: "GRID 42.0 MM" })
      ]
    }
  );
}
const Qb = te.out, Zb = { duration: H.settle, ease: Qb }, Jb = { duration: 0 };
function ev({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = F("idle"), r = L("idle"), o = L(0), s = L(null), a = L(!0), l = L(e);
  l.current = e;
  const c = ee(() => {
    s.current && clearTimeout(s.current), s.current = null;
  }, []), d = ee(() => {
    if (r.current === "pending") return;
    c();
    const f = ++o.current;
    r.current = "pending", i("pending");
    const h = (m) => {
      !a.current || f !== o.current || (r.current = m, i(m), s.current = setTimeout(() => {
        !a.current || f !== o.current || (r.current = "idle", i("idle"));
      }, t));
    };
    Promise.resolve().then(() => l.current()).then(
      () => h("success"),
      () => h("error")
    );
  }, [c, t]);
  return B(() => (a.current = !0, () => {
    a.current = !1, c();
  }), [c]), { status: n, run: d, pending: n === "pending" };
}
function tv({ still: e }) {
  return /* @__PURE__ */ y(
    _.svg,
    {
      width: "11",
      height: "11",
      viewBox: "0 0 12 12",
      fill: "none",
      "aria-hidden": "true",
      className: "shrink-0",
      animate: e ? void 0 : { rotate: 360 },
      transition: e ? void 0 : { duration: H.coast * 0.6, repeat: 1 / 0, ease: "linear" },
      children: [
        /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ u("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function rl({ d: e, extra: t }) {
  return /* @__PURE__ */ y(
    "svg",
    {
      width: "11",
      height: "11",
      viewBox: "0 0 12 12",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.7",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
      className: "shrink-0",
      children: [
        /* @__PURE__ */ u("path", { d: e }),
        t ? /* @__PURE__ */ u("path", { d: t }) : null
      ]
    }
  );
}
function nv({
  label: e,
  pendingLabel: t = e,
  successLabel: n = "Done",
  errorLabel: i = "Try again",
  onAction: r,
  resetAfter: o = 1400,
  variant: s = "outline",
  disabled: a = !1,
  className: l
}) {
  const c = re(), { status: d, run: f, pending: h } = ev({ action: r, resetAfter: o }), m = c ? Jb : Zb, p = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ u(tv, { still: c === !0 || d !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ u(rl, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ u(rl, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], g = p.find((x) => x.key === d) ?? p[0];
  return /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u(
      Ce,
      {
        variant: s,
        disabled: a,
        "aria-label": g.text,
        "aria-busy": h || void 0,
        "aria-disabled": h || void 0,
        className: l,
        onClick: () => {
          h || (lt("press"), f());
        },
        children: /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: p.map((x) => /* @__PURE__ */ y(
          _.span,
          {
            initial: !1,
            animate: x.key === d ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 },
            transition: m,
            style: { color: x.color },
            className: "col-start-1 row-start-1 flex items-center justify-center gap-1.5 whitespace-nowrap",
            children: [
              x.icon,
              x.text
            ]
          },
          x.key
        )) })
      }
    ),
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: d === "success" ? n : d === "error" ? i : "" })
  ] });
}
function Qt(e) {
  return Math.round(e * 1e6) / 1e6;
}
function iv({
  value: e,
  onValueChange: t,
  min: n,
  max: i,
  step: r,
  detents: o,
  pull: s
}) {
  const a = le(() => o.map((x) => typeof x == "number" ? { value: x } : x), [o]), l = s ?? (i - n) * 0.045, c = L(t);
  c.current = t;
  const d = le(() => a.findIndex((x) => Qt(x.value) === Qt(e)), [a, e]), f = L(d);
  f.current = d;
  const h = L(!1), m = ee(
    (x) => {
      let b = -1, w = l;
      for (let v = 0; v < a.length; v += 1) {
        const T = Math.abs(x - a[v].value);
        T <= w && (w = T, b = v);
      }
      return b >= 0 ? a[b].value : n + Math.round((x - n) / r) * r;
    },
    [l, a, n, r]
  ), p = ee(
    (x) => {
      const b = Number(x.target.value);
      if (!Number.isFinite(b)) return;
      const w = h.current;
      h.current = !1;
      const v = Qt(Math.min(i, Math.max(n, w ? b : m(b)))), T = a.findIndex((D) => Qt(D.value) === v);
      T >= 0 && T !== f.current && lt("tick"), v !== Qt(e) && c.current(v);
    },
    [a, i, n, m, e]
  ), g = ee((x) => {
    (x.key.startsWith("Arrow") || x.key === "PageUp" || x.key === "PageDown") && (h.current = !0);
  }, []);
  return { onChange: p, onKeyDown: g, activeDetent: d, detents: a, activeLabel: a[d]?.label };
}
function rv({
  detents: e,
  min: t,
  max: n,
  activeDetent: i,
  className: r
}) {
  const o = n - t;
  return (
    // Inset by half the 12px thumb, because that is the width the thumb's centre actually travels.
    /* @__PURE__ */ u("div", { "aria-hidden": !0, className: V("pointer-events-none absolute inset-x-[6px] bottom-0", r), children: e.map((s, a) => /* @__PURE__ */ u(
      "span",
      {
        title: s.label,
        className: V(
          "absolute bottom-0 block h-[3px] w-px -translate-x-1/2",
          a === i ? "bg-accent" : "bg-line"
        ),
        style: { left: o > 0 ? `${(s.value - t) / o * 100}%` : "0%" }
      },
      s.value
    )) })
  );
}
const sv = 9, Qi = /* @__PURE__ */ new Set();
function yd(e) {
  return `"nurb ${e.replace(/["\\]/g, "")}"`;
}
function xd(e, t) {
  return t?.kind === "installed" ? { fontFamily: `"${e.replace(/["\\]/g, "")}"`, fontWeight: t.weight } : { fontFamily: yd(e) };
}
function ov({ name: e, font: t, className: n, children: i }) {
  const r = L(null), [o, s] = F(t?.kind !== "installed" || typeof IntersectionObserver > "u");
  return B(() => {
    if (o || !r.current) return;
    const a = new IntersectionObserver((l) => {
      l.some((c) => c.isIntersecting) && s(!0);
    });
    return a.observe(r.current), () => a.disconnect();
  }, [o]), /* @__PURE__ */ u("span", { ref: r, className: n, style: o ? xd(e, t) : void 0, children: i });
}
function av(e) {
  if (!(typeof FontFace > "u" || typeof document > "u" || !document.fonts))
    for (const t of e)
      !t.url || Qi.has(t.name) || (Qi.add(t.name), fetch(t.url).then((n) => {
        if (!n.ok) throw new Error(`${t.url} answered ${n.status}`);
        return n.arrayBuffer();
      }).then((n) => new FontFace(yd(t.name).slice(1, -1), n).load()).then((n) => document.fonts.add(n)).catch(() => Qi.delete(t.name)));
}
function lv({
  id: e,
  options: t,
  fonts: n,
  value: i,
  sample: r,
  onValue: o
}) {
  const [s, a] = F(!1), [l, c] = F(null), [d, f] = F(""), h = L(null), m = L(null), p = le(() => n.filter((C) => t.includes(C.name) || C.kind === "installed"), [n, t]), g = le(() => [...new Set(p.map((C) => C.kind))], [p]), x = p.length >= sv && g.length > 1, b = d.trim().toLowerCase(), w = p.filter((C) => (!x || !l || C.kind === l) && (!b || C.name.toLowerCase().includes(b))), v = n.find((C) => C.name === i), T = n.length > 0 && !v;
  B(() => av(p), [p]), B(() => {
    if (!s) return;
    h.current?.scrollIntoView?.({ block: "nearest" }), m.current?.querySelector('[aria-selected="true"]')?.focus({ preventScroll: !0 });
    const C = (M) => {
      h.current?.contains(M.target) || a(!1);
    };
    return document.addEventListener("pointerdown", C), () => document.removeEventListener("pointerdown", C);
  }, [s]);
  const D = (C) => r.trim() || C, P = (C) => {
    C.error || (o(C.name), a(!1), h.current?.querySelector("button")?.focus());
  }, N = (C) => {
    const M = [...m.current?.querySelectorAll('[role="option"]') ?? []], k = M.indexOf(document.activeElement);
    if (C.key === "ArrowDown" || C.key === "ArrowUp") {
      C.preventDefault();
      const $ = C.key === "ArrowDown" ? Math.min(k + 1, M.length - 1) : Math.max(k - 1, 0);
      M[$]?.focus();
    } else C.key === "Escape" && (C.preventDefault(), a(!1), h.current?.querySelector("button")?.focus());
  };
  return /* @__PURE__ */ y("div", { ref: h, className: "flex flex-col gap-1.5", children: [
    /* @__PURE__ */ y(
      "button",
      {
        id: e,
        type: "button",
        "aria-haspopup": "listbox",
        "aria-expanded": s,
        onClick: () => a((C) => !C),
        className: V(
          "flex w-full items-center gap-2 rounded-control border bg-raised px-2 py-1 text-left outline-none transition-colors focus-visible:border-accent",
          s ? "border-accent" : "border-line hover:border-ink-soft"
        ),
        children: [
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-lg leading-7 text-ink", style: xd(T ? "Standard" : i, v), children: D(i) }),
          /* @__PURE__ */ u("span", { className: "max-w-[60%] shrink-0 truncate text-xs text-muted", children: T ? `Not installed: ${i}` : i }),
          /* @__PURE__ */ u(j, { name: s ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ]
      }
    ),
    s ? /* @__PURE__ */ y("div", { className: "flex flex-col overflow-hidden rounded-control border border-line bg-ground", onKeyDown: N, children: [
      x ? /* @__PURE__ */ u(
        "input",
        {
          type: "search",
          value: d,
          onChange: (C) => f(C.target.value),
          placeholder: "Find a font",
          "aria-label": "Find a font",
          className: "border-b border-line-soft bg-transparent px-3 py-2 text-sm text-ink outline-none placeholder:text-muted"
        }
      ) : null,
      x ? /* @__PURE__ */ u("div", { role: "group", "aria-label": "Kind of lettering", className: "flex flex-wrap gap-0.5 border-b border-line-soft p-1.5", children: [null, ...g].map((C) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          "aria-pressed": l === C,
          onClick: () => c(C),
          className: V(
            "rounded-control px-2 py-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent",
            l === C ? "bg-ink font-medium text-ground" : "text-ink-soft hover:bg-raised hover:text-ink"
          ),
          children: C ? C[0].toUpperCase() + C.slice(1) : "All"
        },
        C ?? "all"
      )) }) : null,
      /* @__PURE__ */ y("div", { ref: m, role: "listbox", "aria-labelledby": `${e}-label`, className: "flex max-h-72 flex-col overflow-y-auto p-1", children: [
        w.length === 0 ? /* @__PURE__ */ u("p", { className: "px-2 py-3 text-sm text-muted", children: "No font is called that." }) : null,
        w.map((C, M) => {
          const k = C.name === i, $ = C.kind === "installed" && w[M - 1]?.kind !== "installed" && M > 0;
          return /* @__PURE__ */ y("div", { role: "presentation", className: "flex flex-col", children: [
            $ ? /* @__PURE__ */ u("p", { role: "presentation", className: "border-t border-line-soft px-2 pb-1 pt-2.5 text-xs text-muted", children: "Installed on this computer" }) : null,
            /* @__PURE__ */ y(
              "div",
              {
                role: "option",
                "aria-selected": k,
                "aria-disabled": C.error ? !0 : void 0,
                tabIndex: -1,
                onClick: () => P(C),
                onKeyDown: (U) => {
                  (U.key === "Enter" || U.key === " ") && (U.preventDefault(), P(C));
                },
                className: V(
                  "flex items-center gap-2 rounded-control px-2 py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  C.error ? "cursor-default" : "cursor-pointer",
                  k ? "bg-raised" : !C.error && "hover:bg-raised"
                ),
                children: [
                  /* @__PURE__ */ y("span", { className: "flex min-w-0 flex-1 flex-col", children: [
                    /* @__PURE__ */ u(ov, { name: C.name, font: C, className: V("truncate text-xl leading-8", C.error ? "text-muted" : "text-ink"), children: D(C.name) }),
                    /* @__PURE__ */ u("span", { className: V("text-xs leading-4", k ? "font-medium text-ink-soft" : "text-muted"), children: C.error ? `${C.name} · can't be used: ${C.error}` : C.name })
                  ] }),
                  /* @__PURE__ */ u("span", { className: "flex w-3.5 shrink-0 justify-center text-accent", children: k ? /* @__PURE__ */ u(j, { name: "check" }) : null })
                ]
              }
            )
          ] }, C.name);
        })
      ] })
    ] }) : null
  ] });
}
const bd = te.out, vd = 2.5, On = 20, cv = 10;
function uv({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = F(0), [o, s] = F("idle"), a = L("idle"), l = L(!1), c = L(0), d = L(0), f = L(0), h = L(null), m = L(e);
  m.current = e;
  const p = ee((v) => {
    a.current = v, s(v);
  }, []), g = ee(() => {
    cancelAnimationFrame(f.current), f.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), p("idle");
  }, [p]), x = ee(
    (v) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = v ?? null, l.current = !0, p("holding"), lt("press"), f.current)) return;
      d.current = performance.now();
      const T = (D) => {
        const P = Math.min(64, D - d.current);
        if (d.current = D, c.current += l.current ? P : -P * vd, c.current >= t) {
          f.current = 0, c.current = t, l.current = !1, h.current = null, r(On), p("committed"), m.current();
          return;
        }
        if (c.current <= 0) {
          f.current = 0, c.current = 0, h.current = null, r(0), p("idle");
          return;
        }
        const N = Math.min(On, Math.floor(c.current / t * On));
        r((C) => C === N ? C : N), f.current = requestAnimationFrame(T);
      };
      f.current = requestAnimationFrame(T);
    },
    [n, t, p]
  ), b = ee(() => {
    a.current === "holding" && (l.current = !1, h.current = null, p("releasing"));
  }, [p]);
  return B(() => {
    const v = () => b(), T = () => {
      document.hidden && b();
    };
    return window.addEventListener("blur", v), document.addEventListener("visibilitychange", T), () => {
      window.removeEventListener("blur", v), document.removeEventListener("visibilitychange", T), cancelAnimationFrame(f.current), f.current = 0;
    };
  }, [b]), { bind: {
    onPointerDown: (v) => {
      v.pointerType === "mouse" && v.button !== 0 || (v.currentTarget.setPointerCapture?.(v.pointerId), x({ x: v.clientX, y: v.clientY }));
    },
    onPointerMove: (v) => {
      const T = h.current;
      a.current !== "holding" || !T || Math.hypot(v.clientX - T.x, v.clientY - T.y) > cv && b();
    },
    onPointerUp: b,
    onPointerCancel: b,
    onPointerLeave: b,
    onKeyDown: (v) => {
      if (v.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (v.preventDefault(), g());
        return;
      }
      v.repeat || (v.key === " " || v.key === "Enter") && (v.preventDefault(), x());
    },
    onKeyUp: (v) => {
      (v.key === " " || v.key === "Enter") && b();
    },
    onBlur: b,
    onClick: (v) => v.preventDefault(),
    onContextMenu: (v) => v.preventDefault()
  }, phase: o, progress: i / On, reset: g };
}
function dv({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: o = !1,
  className: s
}) {
  const { bind: a, phase: l, reset: c } = uv({ onConfirm: i, holdMs: n, disabled: o }), d = re(), f = Re(), h = l === "committed", m = Math.round(n / 100) / 10, p = Nu(0), g = W0(p, (x) => `inset(0 ${(1 - x) * 100}% 0 0)`);
  return B(() => {
    if (!h) return;
    const x = setTimeout(c, 1600);
    return () => clearTimeout(x);
  }, [h, c]), B(() => {
    if (d) {
      p.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const w = Hi(p, 1, { duration: H.tick, ease: "linear" });
      return () => w.stop();
    }
    const x = p.get();
    if (l === "holding") {
      const w = Hi(p, 1, { duration: n * (1 - x) / 1e3, ease: "linear" });
      return () => w.stop();
    }
    const b = Hi(p, 0, { duration: n * x / vd / 1e3, ease: bd });
    return () => b.stop();
  }, [l, n, d, p]), /* @__PURE__ */ y(
    Ce,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": o || h,
      "aria-describedby": f,
      className: `relative isolate select-none overflow-hidden ${s ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ u(sl, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ u(
          _.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ u(sl, { committed: h, label: e, confirmLabel: t })
          }
        ),
        /* @__PURE__ */ y("span", { id: f, className: "sr-only", children: [
          "Press and hold for ",
          m,
          " seconds to confirm. Let go early and nothing happens."
        ] }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: h ? t : "" })
      ]
    }
  );
}
function sl({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: H.settle, ease: bd };
  return /* @__PURE__ */ y("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
    /* @__PURE__ */ u(
      _.span,
      {
        initial: !1,
        animate: { opacity: e ? 0 : 1 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center whitespace-nowrap",
        children: t
      }
    ),
    /* @__PURE__ */ y(
      _.span,
      {
        initial: !1,
        animate: { opacity: e ? 1 : 0 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center gap-1.5 whitespace-nowrap",
        children: [
          /* @__PURE__ */ u(
            "svg",
            {
              width: "11",
              height: "11",
              viewBox: "0 0 12 12",
              fill: "none",
              stroke: "currentColor",
              strokeWidth: "1.7",
              strokeLinecap: "round",
              strokeLinejoin: "round",
              "aria-hidden": "true",
              children: /* @__PURE__ */ u("path", { d: "M2.5 6.4 4.7 8.6 9.5 3.5" })
            }
          ),
          n
        ]
      }
    )
  ] });
}
const fv = te.out;
function hv({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: o
}) {
  const s = L(null), a = L(null);
  return B(() => {
    s.current?.showModal(), a.current?.focus();
  }, []), /* @__PURE__ */ y(
    _.dialog,
    {
      ref: s,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: H.settle, ease: fv },
      onCancel: (l) => {
        l.preventDefault(), o();
      },
      onClick: (l) => {
        l.target === l.currentTarget && o();
      },
      className: "panel m-auto w-[320px] max-w-[calc(100vw-32px)] p-0 text-ink backdrop:bg-scrim/30 backdrop:transition-colors backdrop:duration-[240ms] starting:backdrop:bg-scrim/0",
      children: [
        /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-4 pt-4 pb-3.5", children: [
          /* @__PURE__ */ u("h2", { id: "confirm-title", className: "font-display text-[16px] leading-5 font-bold tracking-[-0.02em] text-ink", children: e }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: t })
        ] }),
        /* @__PURE__ */ y("div", { className: "flex justify-end gap-1.5 border-t border-line-soft px-4 py-3", children: [
          /* @__PURE__ */ u(Ce, { ref: a, variant: "outline", onClick: o, children: "Cancel" }),
          i ? /* @__PURE__ */ u(dv, { label: n, confirmLabel: "Done", holdMs: 1200, onConfirm: r }) : /* @__PURE__ */ u(Ce, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
const pv = te.out;
function Ks({
  label: e,
  items: t,
  align: n = "right",
  above: i,
  className: r,
  menuClassName: o,
  trigger: s,
  footer: a,
  portal: l,
  disabled: c,
  triggerClassName: d,
  onOpenChange: f,
  filter: h
}) {
  const [m, p] = F(!1), [g, x] = F(""), [b, w] = F(), v = L(null), T = L(null), D = L(null), P = Re(), N = L(f);
  N.current = f, B(() => {
    N.current?.(m), m || x("");
  }, [m]);
  const C = g.trim().toLowerCase(), M = C ? t.filter((k) => typeof k.label == "string" && k.label.toLowerCase().includes(C)) : t;
  return Wt(() => {
    if (!m || !l) return;
    const k = D.current?.getBoundingClientRect();
    k && w({
      position: "fixed",
      ...i ? { bottom: window.innerHeight - k.top + 4 } : { top: k.bottom + 4 },
      ...n === "right" ? { right: window.innerWidth - k.right } : { left: k.left }
    });
  }, [m, l, n, i]), B(() => {
    if (!m) return;
    const k = (U) => {
      const K = U.target;
      !v.current?.contains(K) && !T.current?.contains(K) && p(!1);
    }, $ = (U) => {
      U.key === "Escape" && (p(!1), D.current?.focus());
    };
    return document.addEventListener("pointerdown", k), document.addEventListener("keydown", $), () => {
      document.removeEventListener("pointerdown", k), document.removeEventListener("keydown", $);
    };
  }, [m]), /* @__PURE__ */ y("div", { ref: v, className: V("relative", r), children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: D,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": m,
        "aria-controls": P,
        disabled: c,
        onClick: (k) => {
          k.preventDefault(), k.stopPropagation(), p(($) => !$);
        },
        onKeyDown: (k) => k.stopPropagation(),
        className: V(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (s ? "rounded-full" : "size-5"),
          !s && (m ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: s ? s(m) : /* @__PURE__ */ u(j, { name: "dots" })
      }
    ),
    Sd(
      l,
      /* @__PURE__ */ u(ge, { children: m ? /* @__PURE__ */ y(
        Td,
        {
          id: P,
          ref: T,
          style: l ? b ?? { position: "fixed", top: 0, left: 0, visibility: "hidden" } : void 0,
          className: V(
            "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
            // A sticky find field sits flush with the top, so nothing scrolls past above it.
            h ? a ? null : "pb-1" : a ? "pt-1" : "py-1",
            !l && (i ? "absolute bottom-full mb-1" : "absolute top-full mt-1"),
            !l && (n === "right" ? "right-0" : "left-0"),
            o
          ),
          children: [
            h ? /* @__PURE__ */ y("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ u(j, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ u(
                "input",
                {
                  ref: mv,
                  value: g,
                  onChange: (k) => x(k.target.value),
                  onKeyDown: (k) => {
                    k.key === "Enter" && M[0] && (M[0].onSelect(), p(!1));
                  },
                  placeholder: h,
                  "aria-label": h,
                  className: "mono-id min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            h && M.length === 0 ? /* @__PURE__ */ u("div", { className: "mono-id flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ u(
              kd,
              {
                items: M,
                onPick: (k) => {
                  k.onSelect(), k.keepOpen || p(!1);
                }
              }
            ),
            a ? /* @__PURE__ */ u("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-raised px-3 py-2 font-mono text-[9.5px] leading-3 tracking-[0.08em] text-muted uppercase", children: a }) : null
          ]
        }
      ) : null })
    )
  ] });
}
function wd() {
  const [e, t] = F(null), [n, i] = F(), r = L(null), o = Re();
  Wt(() => {
    if (!e || !r.current) return;
    const { width: l, height: c } = r.current.getBoundingClientRect();
    i({
      position: "fixed",
      left: Math.max(8, Math.min(e.x, window.innerWidth - l - 8)),
      top: Math.max(8, Math.min(e.y, window.innerHeight - c - 8))
    });
  }, [e]), B(() => {
    if (!e) return;
    const l = (f) => {
      r.current?.contains(f.target) || t(null);
    }, c = (f) => f.key === "Escape" && t(null), d = () => t(null);
    return document.addEventListener("pointerdown", l, !0), document.addEventListener("keydown", c), window.addEventListener("blur", d), window.addEventListener("scroll", d, !0), () => {
      document.removeEventListener("pointerdown", l, !0), document.removeEventListener("keydown", c), window.removeEventListener("blur", d), window.removeEventListener("scroll", d, !0);
    };
  }, [e]);
  const s = (l, c) => {
    c?.length && (l.preventDefault(), l.stopPropagation(), i({ position: "fixed", left: l.clientX, top: l.clientY, visibility: "hidden" }), t({ x: l.clientX, y: l.clientY, items: c }));
  }, a = Sd(
    !0,
    /* @__PURE__ */ u(ge, { children: e ? /* @__PURE__ */ u(
      Td,
      {
        id: o,
        ref: r,
        style: n,
        className: "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ u(
          kd,
          {
            items: e.items,
            onPick: (l) => {
              l.onSelect(), l.keepOpen || t(null);
            }
          }
        )
      }
    ) : null })
  );
  return { open: s, menu: a };
}
function kd({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ u(W, { children: e.map((i, r) => /* @__PURE__ */ y(zr, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ y(W, { children: [
      r > 0 ? /* @__PURE__ */ u("div", { className: "my-1 border-t border-line-soft", role: "separator" }) : null,
      /* @__PURE__ */ u("div", { className: "flex h-6 items-center px-3 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: i.section })
    ] }) : null,
    /* @__PURE__ */ y(
      "button",
      {
        type: "button",
        role: i.checkbox ? "menuitemcheckbox" : n ? "menuitemradio" : "menuitem",
        "aria-checked": n ? !!i.checked : void 0,
        disabled: i.disabled,
        title: i.title,
        onClick: (o) => {
          o.preventDefault(), o.stopPropagation(), t(i);
        },
        className: V(
          "chrome mono-id flex h-7 w-full items-center gap-2 px-3 text-left transition-colors focus-visible:bg-raised focus-visible:outline-none disabled:text-faint disabled:hover:bg-transparent",
          i.separated && "mt-1 border-t border-line-soft pt-px",
          i.tone === "danger" ? "text-fail hover:bg-fail-wash" : i.checked ? "text-ink hover:bg-raised" : "text-ink-soft hover:bg-raised hover:text-ink"
        ),
        children: [
          n ? /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ u(j, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ u(j, { name: i.icon }) : null,
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ u("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function Td({
  id: e,
  ref: t,
  style: n,
  className: i,
  children: r
}) {
  const o = Lg();
  return /* @__PURE__ */ u(
    _.div,
    {
      id: e,
      ref: t,
      role: o ? "menu" : "presentation",
      "aria-hidden": o ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: H.tick, ease: pv },
      style: n,
      className: i,
      children: r
    }
  );
}
function mv(e) {
  e?.focus({ preventScroll: !0 });
}
function Sd(e, t) {
  return e && typeof document < "u" ? El(t, document.body) : t;
}
const ol = "chrome flex h-[30px] items-center rounded-[3px] border border-line transition-colors focus-visible:outline-2 focus-visible:outline-accent";
function gv({ variants: e, current: t, dirty: n, onPick: i, onSave: r, onDelete: o }) {
  const [s, a] = F(!1), [l, c] = F(""), [d, f] = F(!1), [h, m] = F(null), [p, g] = F(null), x = l.trim(), b = e.some((P) => P.name === x), w = () => {
    c(t?.name ?? ""), m(null), a(!0);
  }, v = async (P) => {
    if (P.preventDefault(), !(!x || d)) {
      f(!0), m(null);
      try {
        await r(x), a(!1);
      } catch (N) {
        m(N instanceof Error ? N.message : "That variant did not save.");
      } finally {
        f(!1);
      }
    }
  };
  if (s)
    return /* @__PURE__ */ y("form", { className: "flex flex-col gap-1.5 pb-3", onSubmit: (P) => {
      v(P);
    }, children: [
      /* @__PURE__ */ u(al, { htmlFor: "variant-name", children: "Save these values as" }),
      /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-4", children: [
        /* @__PURE__ */ y("div", { className: "flex items-center gap-1.5", children: [
          /* @__PURE__ */ u(
            "input",
            {
              id: "variant-name",
              autoFocus: !0,
              value: l,
              maxLength: 40,
              placeholder: "0.6 nozzle, Large, PETG",
              onChange: (P) => c(P.target.value),
              onKeyDown: (P) => {
                P.key === "Escape" && a(!1);
              },
              className: "h-[30px] min-w-0 flex-1 rounded-[3px] border border-accent bg-transparent px-2.5 text-[13px] text-ink outline-none placeholder:text-faint"
            }
          ),
          /* @__PURE__ */ u(
            "button",
            {
              type: "submit",
              disabled: !x || d,
              className: "mono-label h-[30px] shrink-0 rounded-[3px] bg-ink px-3 text-ground transition-opacity disabled:opacity-40",
              children: d ? "Saving" : b ? "Replace" : "Save"
            }
          ),
          /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              onClick: () => a(!1),
              className: "mono-label h-[30px] shrink-0 px-1.5 text-ink-soft hover:text-ink",
              children: "Cancel"
            }
          )
        ] }),
        /* @__PURE__ */ u("p", { className: V("text-xs leading-4", h ? "text-fail" : "text-muted"), children: h ?? (b ? `${x} gets these values in place of the ones it has.` : "Pick it here later. The part's defaults stay as they are.") })
      ] })
    ] });
  const T = t?.name ?? (n ? "Not saved" : "Defaults"), D = [
    { label: "Defaults", checked: !t && !n, onSelect: () => i(null) },
    ...e.map((P) => ({
      label: P.name,
      checked: t?.name === P.name,
      title: P.dropped.length ? `Saved with ${P.dropped.join(", ")}, which this part no longer has` : void 0,
      onSelect: () => i(P)
    })),
    ...t ? [{ label: `Delete ${t.name}`, tone: "danger", separated: !0, onSelect: () => g(t.name) }] : []
  ];
  return /* @__PURE__ */ y("div", { className: "flex flex-col pb-3", children: [
    p ? /* @__PURE__ */ u(
      hv,
      {
        title: `Delete ${p}?`,
        onCancel: () => g(null),
        onConfirm: () => {
          o(p), g(null);
        },
        children: "Its saved values are gone for good. The part and its other variants stay as they are."
      }
    ) : null,
    /* @__PURE__ */ u(al, { children: "Variant" }),
    /* @__PURE__ */ y("div", { className: "flex items-center gap-1.5 px-4", children: [
      e.length > 0 ? /* @__PURE__ */ u(
        Ks,
        {
          label: "Pick a variant",
          items: D,
          align: "left",
          className: "min-w-0 flex-1",
          menuClassName: "min-w-[200px]",
          triggerClassName: V(ol, "w-full gap-2 px-2.5"),
          trigger: (P) => /* @__PURE__ */ y(W, { children: [
            /* @__PURE__ */ u("span", { className: V("min-w-0 flex-1 truncate text-left text-[13px] font-medium", t ? "text-ink" : "text-ink-soft"), children: T }),
            /* @__PURE__ */ u(j, { name: P ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
          ] })
        }
      ) : /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 text-xs leading-4 text-muted", children: "Save these values under a name to come back to them." }),
      /* @__PURE__ */ u("button", { type: "button", onClick: w, className: V(ol, "mono-label shrink-0 px-2.5 text-ink-soft hover:border-accent hover:text-ink"), children: "Save as new" })
    ] })
  ] });
}
function al({ children: e, htmlFor: t }) {
  return /* @__PURE__ */ y("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("label", { htmlFor: t, className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function yv(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -Ad(e));
  return { lo: _t(Math.floor(n / r) * r, r), hi: _t(Math.ceil(i / r) * r, r), step: r };
}
function Nd(e, t) {
  const n = yv(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function Ad(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function _t(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const xv = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork"]);
function ui(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : xv.has(e.kind);
}
const Zi = 200;
function bv(e, t) {
  const n = {};
  for (const i of e) {
    if (!ui(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function vv(e, t, n, i) {
  const r = e.filter(ui), o = n.filter((s) => r.every((a) => (t[a.name] ?? a.default) === (s.values[a.name] ?? a.default)));
  return o.find((s) => s.name === i) ?? o[0] ?? null;
}
const wv = /wall|thickness|lip|rim|shell/;
function kv(e, t, n = 0.4, i = "default") {
  if (e.kind !== "float" || typeof e.default != "number") return [];
  const { lo: r, hi: o, step: s } = Nd(e, !1), a = (d) => Number.isFinite(d) && d >= r && d <= o, l = [{ value: e.default, label: i }];
  for (const d of t ?? [])
    a(d.value_mm) && l.push({ value: d.value_mm, label: "measured" });
  if (wv.test(e.name.toLowerCase()) && n > 0)
    for (let d = 2; d * n <= o; d += 1) {
      const f = _t(d * n, 1e-3);
      a(f) && l.push({ value: f, label: `${d} lines` });
    }
  const c = /* @__PURE__ */ new Map();
  for (const d of l) {
    const f = _t(d.value, s);
    c.has(f) || c.set(f, d);
  }
  return [...c.values()].sort((d, f) => d.value - f.value);
}
const ll = "More";
function Tv(e) {
  if (!e.some((i) => i.group || i.main)) return { lead: e, folds: [] };
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const i of e)
    i.main || (i.group ? t.set(i.group, [...t.get(i.group) ?? [], i]) : n.push(i));
  return n.length && t.set(ll, [...t.get(ll) ?? [], ...n]), { lead: e.filter((i) => i.main), folds: [...t].map(([i, r]) => ({ name: i, params: r })) };
}
const Br = te.out, cl = "mm", ul = 4, Sv = 60, dl = 6;
function Ct(e, t, n) {
  return String(t ? Math.round(e) : _t(e, n));
}
function Nv(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function Ne(e) {
  return e.replace(/_/g, " ");
}
function Bn({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function Av({
  fold: e,
  open: t,
  changed: n,
  onToggle: i,
  children: r
}) {
  const o = re(), s = Re();
  return /* @__PURE__ */ y("div", { className: "border-t border-line-soft last:border-b", children: [
    /* @__PURE__ */ y(
      "button",
      {
        type: "button",
        "aria-expanded": t,
        "aria-controls": s,
        onClick: i,
        className: "chrome flex h-9 w-full items-center gap-2 px-4 text-left transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
        children: [
          /* @__PURE__ */ u("span", { className: "mono-caption min-w-0 truncate text-ink-soft [letter-spacing:0.12em]", children: e.name }),
          n && !t ? /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-accent", children: /* @__PURE__ */ u("span", { className: "sr-only", children: ", has changes" }) }) : null,
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          /* @__PURE__ */ u("span", { className: "mono-caption text-faint tabular-nums", children: e.params.length }),
          /* @__PURE__ */ u("span", { className: V("text-faint transition-transform", !t && "-rotate-90"), children: /* @__PURE__ */ u(j, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u(ge, { initial: !1, children: t ? /* @__PURE__ */ u(
      _.div,
      {
        id: s,
        initial: { height: 0, opacity: 0 },
        animate: { height: "auto", opacity: 1 },
        exit: { height: 0, opacity: 0 },
        transition: { duration: o ? 0 : H.settle, ease: Br },
        className: "overflow-hidden",
        children: /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pt-1 pb-3", children: r })
      }
    ) : null })
  ] });
}
function qt({ param: e, onReset: t }) {
  return /* @__PURE__ */ u(
    "button",
    {
      type: "button",
      title: `Default ${e.default}`,
      onClick: t,
      "aria-label": `Reset ${e.name} to default`,
      className: "size-1.5 shrink-0 rounded-full bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    }
  );
}
function fl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  measurements: r,
  nozzle: o,
  restLabel: s,
  onValue: a
}) {
  const l = t.kind === "int", c = Nd(t, l), d = Math.min(c.lo, n), f = Math.max(c.hi, n), h = l ? 1 : Math.min(c.step, 10 ** -Ad(n)), [m, p] = F(() => Ct(n, l, h)), g = L(!1);
  if (!g.current) {
    const E = Ct(n, l, h);
    E !== m && p(E);
  }
  const x = re(), b = le(
    () => kv(t, r, o, s),
    [t, r, o, s]
  ), w = iv({
    value: n,
    onValueChange: a,
    min: d,
    max: f,
    step: h,
    detents: b,
    pull: (f - d) * 0.045
  }), [v, T] = F(null), [D, P] = F(0);
  B(() => {
    if (!v) return;
    P(v.end === "max" ? 3 : -3);
    const E = setTimeout(() => P(0), x ? 0 : H.tick * 1e3), A = setTimeout(() => T(null), 1200);
    return () => {
      clearTimeout(E), clearTimeout(A);
    };
  }, [v, x]);
  const N = (E) => T({ end: E }), C = (E) => {
    if (l) {
      a(Math.round(Number(E.target.value)));
      return;
    }
    w.onChange(E);
  }, M = L(!1), k = L(!1), $ = (E) => {
    E.button === 0 && (M.current = !0, k.current = !1);
  }, U = (E) => {
    if (!M.current) return;
    const A = E.currentTarget.getBoundingClientRect(), I = E.clientX > A.right + dl ? "max" : E.clientX < A.left - dl ? "min" : null;
    if (!I) {
      k.current = !1;
      return;
    }
    k.current || (I === "max" && n >= f ? (k.current = !0, N("max")) : I === "min" && n <= d && (k.current = !0, N("min")));
  }, K = () => {
    M.current = !1, k.current = !1;
  }, ye = (E) => {
    const A = E.key === "ArrowRight" || E.key === "ArrowUp" || E.key === "PageUp", I = E.key === "ArrowLeft" || E.key === "ArrowDown" || E.key === "PageDown";
    A && n >= f ? N("max") : I && n <= d && N("min"), w.onKeyDown(E);
  }, ae = () => {
    g.current = !1;
    const E = Number(m), A = l ? Math.round(E) : E;
    if (m.trim() === "" || !Number.isFinite(E) || A === n) {
      p(Ct(n, l, h));
      return;
    }
    a(A);
  }, xe = (E, A, I) => {
    const z = l ? Math.round(E + A * I) : _t(E + A * I, I);
    return z !== n && a(z), z;
  }, ne = L(null), G = L(0), se = (E) => {
    E.button === 0 && (ne.current = { x: E.clientX, from: n, step: h, scrubbing: !1 });
  }, J = (E) => {
    const A = ne.current;
    if (!A) return;
    const I = E.clientX - A.x;
    if (!A.scrubbing) {
      if (Math.abs(I) < ul) return;
      A.scrubbing = !0, E.currentTarget.setPointerCapture?.(E.pointerId);
    }
    const z = n;
    if (xe(A.from, Math.round(I / ul), A.step) === z) return;
    const R = Date.now();
    R - G.current >= Sv && (G.current = R, lt("tick"));
  }, S = (E) => {
    const A = ne.current;
    ne.current = null, A?.scrubbing && E.currentTarget.hasPointerCapture?.(E.pointerId) && E.currentTarget.releasePointerCapture(E.pointerId);
  };
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1 px-4", children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "label",
          {
            htmlFor: e,
            title: t.description,
            className: V("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Ne(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(qt, { param: t, onReset: () => a(t.default) }) : null
      ] }),
      /* @__PURE__ */ y("div", { className: "flex shrink-0 items-baseline gap-1.5", children: [
        w.activeLabel ? /* @__PURE__ */ u("span", { className: "mono-caption text-faint", children: w.activeLabel }) : null,
        /* @__PURE__ */ u(
          "input",
          {
            value: m,
            onChange: (E) => {
              g.current = !0, p(E.target.value);
            },
            onBlur: ae,
            onPointerDown: se,
            onPointerMove: J,
            onPointerUp: S,
            onPointerCancel: S,
            onKeyDown: (E) => {
              if (E.key === "Enter" && ae(), E.key === "Escape") {
                const A = ne.current;
                ne.current = null, g.current = !1, A?.scrubbing ? a(A.from) : p(Ct(n, l, h));
              }
              (E.key === "ArrowUp" || E.key === "ArrowDown") && (E.preventDefault(), xe(n, (E.key === "ArrowUp" ? 1 : -1) * (E.shiftKey ? 10 : 1), h));
            },
            inputMode: l ? "numeric" : "decimal",
            "aria-label": `${t.name} value`,
            className: V(
              "mono-value w-16 cursor-ew-resize rounded-control border-0 bg-transparent p-0 text-right focus:bg-raised focus:outline-1 focus:outline-accent",
              i ? "text-accent-ink" : "text-ink"
            )
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ y(
      _.div,
      {
        className: "relative",
        animate: { x: D },
        transition: { duration: x ? 0 : H.tick, ease: Br },
        children: [
          /* @__PURE__ */ u(
            "input",
            {
              id: e,
              type: "range",
              min: d,
              max: f,
              step: h,
              value: n,
              onChange: C,
              onKeyDown: ye,
              onPointerDown: $,
              onPointerMove: U,
              onPointerUp: K,
              onPointerCancel: K,
              onLostPointerCapture: K,
              "aria-label": Ne(t.name),
              "aria-valuetext": `${n}`,
              className: "param-slider w-full",
              style: { "--pct": f === d ? 0 : (n - d) / (f - d) }
            }
          ),
          /* @__PURE__ */ u(rv, { detents: w.detents, min: d, max: f, activeDetent: w.activeDetent })
        ]
      }
    ),
    /* @__PURE__ */ u(ge, { children: v ? /* @__PURE__ */ u(
      _.p,
      {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: x ? 0 : H.settle, ease: Br },
        className: "mono-caption text-accent-ink",
        children: v.end === "max" ? `${Ct(f, l, h)} ${cl} · widest this will go` : `${Ct(d, l, h)} ${cl} · thinnest this will go`
      }
    ) : null })
  ] });
}
function hl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  return /* @__PURE__ */ y("div", { className: "flex items-center gap-2 px-4 py-1", children: [
    /* @__PURE__ */ u(
      "label",
      {
        htmlFor: e,
        title: t.description,
        className: V("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
        children: Ne(t.name)
      }
    ),
    i ? /* @__PURE__ */ u(qt, { param: t, onReset: () => r(t.default) }) : null,
    /* @__PURE__ */ u("span", { className: "flex-1" }),
    /* @__PURE__ */ u(
      "button",
      {
        id: e,
        type: "button",
        role: "switch",
        "aria-checked": n,
        "aria-label": Ne(t.name),
        onClick: () => r(!n),
        className: V(
          "relative h-4 w-7 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          n ? "bg-accent" : "bg-line"
        ),
        children: /* @__PURE__ */ u(
          "span",
          {
            className: V(
              "absolute top-0.5 size-3 rounded-full bg-ground transition-[left]",
              n ? "left-3.5" : "left-0.5"
            )
          }
        )
      }
    )
  ] });
}
function pl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = L(n);
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "label",
          {
            htmlFor: e,
            title: t.description,
            className: V("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Ne(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(qt, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      n.length > Zi * 0.8 ? /* @__PURE__ */ y("span", { className: "mono-caption shrink-0 text-faint tabular-nums", children: [
        n.length,
        " / ",
        Zi
      ] }) : null
    ] }),
    /* @__PURE__ */ u(
      "input",
      {
        id: e,
        type: "text",
        value: n,
        maxLength: Zi,
        spellCheck: !1,
        autoComplete: "off",
        onFocus: () => {
          o.current = n;
        },
        onChange: (s) => r(s.target.value),
        onKeyDown: (s) => {
          s.key === "Escape" && r(o.current);
        },
        className: V(
          "w-full rounded-control border bg-raised px-2.5 py-1.5 text-sm text-ink outline-none transition-colors focus:border-accent",
          i ? "border-accent/60" : "border-line"
        )
      }
    )
  ] });
}
function ml({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r,
  fonts: o,
  sample: s = ""
}) {
  const a = t.options ?? [], l = !!(t.font && o?.length), c = a.length <= 3 && a.every((d) => d.length <= 10);
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
      /* @__PURE__ */ u(
        "label",
        {
          htmlFor: e,
          id: `${e}-label`,
          title: t.description,
          className: V("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
          children: Ne(t.name)
        }
      ),
      i ? /* @__PURE__ */ u(qt, { param: t, onReset: () => r(t.default) }) : null
    ] }),
    l ? /* @__PURE__ */ u(lv, { id: e, options: a, fonts: o ?? [], value: n, sample: s, onValue: r }) : c ? /* @__PURE__ */ u(
      "div",
      {
        id: e,
        role: "radiogroup",
        "aria-labelledby": `${e}-label`,
        className: "grid overflow-hidden rounded-control border border-line",
        style: { gridTemplateColumns: `repeat(${a.length}, minmax(0, 1fr))` },
        children: a.map((d, f) => /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            role: "radio",
            "aria-checked": d === n,
            onClick: () => r(d),
            className: V(
              "truncate px-2 py-1.5 text-xs capitalize transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
              f > 0 && "border-l border-line",
              d === n ? "bg-raised font-medium text-ink" : "text-muted hover:text-ink"
            ),
            children: d
          },
          d
        ))
      }
    ) : /* @__PURE__ */ u(
      "select",
      {
        id: e,
        value: n,
        onChange: (d) => r(d.target.value),
        className: "w-full rounded-control border border-line bg-raised px-2 py-1.5 text-sm text-ink outline-none focus:border-accent",
        children: a.map((d) => /* @__PURE__ */ u("option", { value: d, children: d }, d))
      }
    )
  ] });
}
const gl = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
];
function yl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = n.toLowerCase(), s = gl.some((a) => a.hex === o);
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: V("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Ne(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(qt, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: V("mono-value shrink-0 uppercase", i ? "text-accent-ink" : "text-ink"), children: o })
    ] }),
    /* @__PURE__ */ y("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex items-center gap-1.5", children: [
      gl.map((a) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": a.hex === o,
          "aria-label": a.name,
          title: a.name,
          onClick: () => r(a.hex),
          className: V(
            "size-5 shrink-0 rounded-control border border-line transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            a.hex === o && "ring-2 ring-ink ring-offset-2 ring-offset-ground"
          ),
          style: { background: a.hex }
        },
        a.hex
      )),
      /* @__PURE__ */ u(
        "label",
        {
          title: "Any other color",
          className: V(
            "relative size-5 shrink-0 cursor-pointer overflow-hidden rounded-control border border-line focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
            !s && "ring-2 ring-ink ring-offset-2 ring-offset-ground"
          ),
          style: {
            background: s ? "conic-gradient(#e53935, #fdd835, #43a047, #1e88e5, #8e24aa, #e53935)" : o
          },
          children: /* @__PURE__ */ u(
            "input",
            {
              id: e,
              type: "color",
              value: o,
              onChange: (a) => r(a.target.value),
              "aria-label": `${Ne(t.name)}, any other color`,
              className: "absolute inset-0 cursor-pointer opacity-0"
            }
          )
        }
      )
    ] })
  ] });
}
function xl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  source: r,
  onValue: o
}) {
  const [s, a] = F(!1), [l, c] = F(null), d = r?.kept ?? [], f = L(o);
  f.current = o;
  const h = L(!0);
  B(() => (h.current = !0, () => {
    h.current = !1;
  }), []);
  const m = async (g) => {
    const x = g.target.files?.[0];
    if (g.target.value = "", !(!x || !r)) {
      a(!0), c(null);
      try {
        const b = await r.onAdd(x);
        h.current && f.current(b);
      } catch (b) {
        h.current && c(`${x.name} was not added: ${b instanceof Error ? b.message : String(b)}`);
      } finally {
        h.current && a(!1);
      }
    }
  }, p = "flex size-12 shrink-0 items-center justify-center rounded-control border transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: V("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Ne(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(qt, { param: t, onReset: () => o(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: V("mono-value min-w-0 truncate", i ? "text-accent-ink" : "text-ink"), children: Ne(n) })
    ] }),
    /* @__PURE__ */ y("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex flex-wrap items-center gap-2", children: [
      d.map((g) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": g.name === n,
          "aria-label": Ne(g.name),
          title: Ne(g.name),
          onClick: () => {
            c(null), o(g.name);
          },
          className: V(
            p,
            // The outlines are black on white paper in either theme, like a printout.
            "border-line bg-white p-1.5",
            g.name === n && "ring-2 ring-ink ring-offset-2 ring-offset-ground"
          ),
          children: /* @__PURE__ */ u("img", { src: g.picture, alt: "", className: "size-full object-contain", draggable: !1 })
        },
        g.name
      )),
      r ? /* @__PURE__ */ y(
        "label",
        {
          title: "Add a logo or drawing: an SVG, PNG or JPG",
          className: V(
            p,
            "cursor-pointer border-dashed border-panel-edge text-muted hover:border-accent hover:text-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
            s && "animate-pulse cursor-progress"
          ),
          children: [
            /* @__PURE__ */ u(j, { name: "plus" }),
            /* @__PURE__ */ u(
              "input",
              {
                id: e,
                type: "file",
                accept: ".svg,.png,.jpg,.jpeg,image/svg+xml,image/png,image/jpeg",
                disabled: s,
                onChange: (g) => {
                  m(g);
                },
                "aria-label": `${Ne(t.name)}, add a logo or drawing`,
                className: "sr-only"
              }
            )
          ]
        }
      ) : null
    ] }),
    l ? /* @__PURE__ */ u("p", { role: "alert", className: "text-xs leading-4 text-fail", children: l }) : null
  ] });
}
const Cv = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function iw({
  params: e,
  measurements: t,
  nozzle: n,
  values: i,
  onChange: r,
  onApply: o,
  building: s,
  applying: a,
  stats: l,
  error: c,
  note: d,
  artwork: f,
  onSuggestColors: h,
  onChooseJoint: m,
  variants: p = [],
  onSaveVariant: g,
  onDeleteVariant: x,
  fonts: b
}) {
  const w = le(() => e.filter(ui), [e]), v = le(() => e.filter((A) => !ui(A)), [e]), { lead: T, folds: D } = le(() => Tv(w), [w]), P = T.filter((A) => A.kind === "bool"), N = T.filter((A) => A.kind === "int" || A.kind === "float"), C = [
    ...T.filter((A) => A.kind === "artwork"),
    ...T.filter((A) => A.kind === "str"),
    ...T.filter((A) => A.kind === "choice")
  ], M = T.filter((A) => A.kind === "color"), [k, $] = F({}), U = (A) => k[A] ?? T.length === 0, K = w.find((A) => A.kind === "str" && A.name === "text") ?? w.find((A) => A.kind === "str"), ye = K ? String(i[K.name] ?? K.default) : "", ae = le(() => bv(e, i), [e, i]), xe = Object.keys(ae).length, [ne, G] = F(null), se = le(() => vv(e, i, p, ne), [e, i, p, ne]), J = Re(), S = (A, I) => {
    r({ ...i, [A]: I });
  }, E = (A) => {
    const I = { id: `${J}${A.name}`, param: A, dirty: A.name in ae }, z = i[A.name] ?? A.default;
    if (A.kind === "bool") return /* @__PURE__ */ u(hl, { ...I, value: z, onValue: (R) => S(A.name, R) }, A.name);
    if (A.kind === "int" || A.kind === "float")
      return /* @__PURE__ */ u(
        fl,
        {
          ...I,
          value: z,
          measurements: t,
          nozzle: n,
          onValue: (R) => S(A.name, R)
        },
        A.name
      );
    if (A.kind === "choice")
      return /* @__PURE__ */ u(ml, { ...I, value: String(z), onValue: (R) => S(A.name, R), fonts: b, sample: ye }, A.name);
    if (A.kind === "artwork")
      return /* @__PURE__ */ u(xl, { ...I, value: String(z), source: f, onValue: (R) => S(A.name, R) }, A.name);
    const q = A.kind === "str" ? pl : yl;
    return /* @__PURE__ */ u(q, { ...I, value: String(z), onValue: (R) => S(A.name, R) }, A.name);
  };
  return w.length === 0 && !h ? null : /* @__PURE__ */ y("div", { className: "flex min-h-0 flex-1 flex-col", role: "group", "aria-label": "Part parameters", children: [
    c ? /* @__PURE__ */ y("div", { className: "border-b border-line-soft bg-fail-wash px-4 py-2.5", children: [
      /* @__PURE__ */ y("p", { className: "mono-label flex items-center gap-2 text-fail", children: [
        /* @__PURE__ */ u(j, { name: "warning" }),
        "Build failed at these values"
      ] }),
      /* @__PURE__ */ u("p", { className: "mt-1 text-xs leading-4 text-ink-soft", children: c }),
      /* @__PURE__ */ u("p", { className: "mt-0.5 text-xs leading-4 text-muted", children: "Showing the last part that built." })
    ] }) : null,
    /* @__PURE__ */ y("div", { className: "flex min-h-0 flex-1 flex-col overflow-y-auto pb-3", children: [
      g && w.length > 0 ? /* @__PURE__ */ u(
        gv,
        {
          variants: p,
          current: se,
          dirty: xe > 0,
          onPick: (A) => {
            G(A?.name ?? null), r(A ? { ...A.values } : {});
          },
          onSave: async (A) => {
            await g(A), G(A);
          },
          onDelete: (A) => x?.(A)
        }
      ) : null,
      v.length > 0 ? /* @__PURE__ */ y(W, { children: [
        /* @__PURE__ */ u(Bn, { children: "Set by the plan" }),
        /* @__PURE__ */ u("dl", { className: "flex flex-col", children: v.map((A) => /* @__PURE__ */ y("div", { className: "flex items-center gap-[9px] px-4 py-1.5", title: A.description, children: [
          /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(j, { name: "lock" }) }),
          /* @__PURE__ */ u("dt", { className: "mono-id min-w-0 flex-1 truncate uppercase text-muted [letter-spacing:0.06em]", children: Ne(A.name) }),
          /* @__PURE__ */ u("dd", { className: "mono-value text-muted", children: String(i[A.name] ?? A.default) })
        ] }, A.name)) })
      ] }) : null,
      C.length > 0 ? /* @__PURE__ */ y(W, { children: [
        /* @__PURE__ */ u(Bn, { children: "Yours to set" }),
        /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pb-2", children: C.map((A) => {
          const I = {
            id: `${J}${A.name}`,
            param: A,
            value: String(i[A.name] ?? A.default),
            dirty: A.name in ae,
            onValue: (z) => S(A.name, z)
          };
          return A.kind === "artwork" ? /* @__PURE__ */ u(xl, { ...I, source: f }, A.name) : A.kind === "str" ? /* @__PURE__ */ u(pl, { ...I }, A.name) : /* @__PURE__ */ u(ml, { ...I, fonts: b, sample: ye }, A.name);
        }) })
      ] }) : null,
      M.length > 0 || h ? /* @__PURE__ */ y(W, { children: [
        /* @__PURE__ */ u(Bn, { children: "Colors" }),
        /* @__PURE__ */ y("div", { className: "flex flex-col gap-3 pb-2", children: [
          M.map((A) => /* @__PURE__ */ u(
            yl,
            {
              id: `${J}${A.name}`,
              param: A,
              value: String(i[A.name] ?? A.default),
              dirty: A.name in ae,
              onValue: (I) => S(A.name, I)
            },
            A.name
          )),
          h ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-1 px-4", children: /* @__PURE__ */ y(
            "button",
            {
              type: "button",
              title: "Writes the request in the chat for you to send",
              onClick: () => h(M.length > 0),
              className: "mono-label flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
              children: [
                /* @__PURE__ */ u(j, { name: "chat" }),
                M.length > 0 ? "Suggest other colors" : "Suggest colors"
              ]
            }
          ) }) : null
        ] })
      ] }) : null,
      P.length + N.length > 0 ? /* @__PURE__ */ u(Bn, { children: "Yours to drag" }) : null,
      /* @__PURE__ */ y("div", { className: "flex flex-col gap-3", children: [
        P.map((A) => /* @__PURE__ */ u(
          hl,
          {
            id: `${J}${A.name}`,
            param: A,
            value: i[A.name] ?? A.default,
            dirty: A.name in ae,
            onValue: (I) => S(A.name, I)
          },
          A.name
        )),
        N.map((A) => /* @__PURE__ */ u(
          fl,
          {
            id: `${J}${A.name}`,
            param: A,
            value: i[A.name] ?? A.default,
            dirty: A.name in ae,
            measurements: t,
            nozzle: n,
            onValue: (I) => S(A.name, I)
          },
          A.name
        ))
      ] }),
      D.length > 0 ? /* @__PURE__ */ u("div", { className: V(T.length > 0 || v.length > 0 ? "mt-4" : "mt-1"), children: D.map((A) => /* @__PURE__ */ u(
        Av,
        {
          fold: A,
          open: U(A.name),
          changed: A.params.some((I) => I.name in ae),
          onToggle: () => $((I) => ({ ...I, [A.name]: !U(A.name) })),
          children: A.params.map(E)
        },
        A.name
      )) }) : null
    ] }),
    l?.size_mm ? /* @__PURE__ */ y("div", { className: "chrome flex shrink-0 flex-col gap-0.5 border-t border-line-soft px-4 py-2", children: [
      /* @__PURE__ */ y("span", { className: "mono-caption text-muted", children: [
        l.size_mm.map((A) => Math.round(A * 10) / 10).join(" × "),
        " mm",
        l.pieces && l.pieces > 1 ? ` · prints in ${l.pieces} pieces` : null,
        l.pieces && l.pieces > 1 && l.joint ? `, ${Cv[l.joint]}` : null,
        s ? " · rebuilding" : null
      ] }),
      l.pieces && l.pieces > 1 && m && !e.some((A) => A.name === "joint") ? (
        // A part that already offers the joint has its picker above; this is for one that does not.
        /* @__PURE__ */ y(
          "button",
          {
            type: "button",
            title: "Writes the request in the chat for you to send",
            onClick: m,
            className: "mono-label mt-1 flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u(j, { name: "chat" }),
              "Choose how the pieces join"
            ]
          }
        )
      ) : null,
      l.meshes?.length ? (
        // A part cut from an attached file is triangles, not a solid: say which
        // files, so the missing chamfers and STEP export have a visible reason.
        /* @__PURE__ */ y("span", { className: "text-xs leading-4 text-ink-soft", "data-testid": "mesh-sources", children: [
          "Made from ",
          Nv(l.meshes)
        ] })
      ) : null
    ] }) : null,
    /* @__PURE__ */ u(
      "p",
      {
        role: "status",
        className: d ? "mx-4 mb-3 rounded-content bg-raised px-3 py-2 text-xs leading-4 text-ink-soft" : "sr-only",
        children: d
      }
    ),
    xe > 0 ? /* @__PURE__ */ y("div", { className: "chrome mx-4 mb-3 flex flex-col gap-2 rounded-content bg-accent-wash p-2 pl-3", children: [
      /* @__PURE__ */ y("div", { className: "flex h-6 items-center gap-2", children: [
        /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-accent" }),
        /* @__PURE__ */ y("span", { className: "mono-id flex-1 whitespace-nowrap uppercase text-accent-ink tabular-nums [letter-spacing:0.08em]", children: [
          xe,
          " ",
          xe === 1 ? "change" : "changes"
        ] }),
        /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            onClick: () => r({}),
            className: "mono-label shrink-0 rounded-control px-2 py-1 text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
            children: "Reset"
          }
        )
      ] }),
      /* @__PURE__ */ u("span", { className: "flex [&>*]:w-full", title: "Make these values the part's defaults, so it opens and downloads this way.", children: /* @__PURE__ */ u(
        nv,
        {
          label: "Save as default",
          pendingLabel: "Saving",
          successLabel: "Saved",
          errorLabel: "Try again",
          resetAfter: 1400,
          variant: "ink",
          disabled: a,
          onAction: () => o(ae)
        }
      ) })
    ] }) : null
  ] });
}
const Cd = _r(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: o, children: s, ...a }, l) {
  const [c, d] = F(null), f = ee(() => {
    const h = t.current?.getBoundingClientRect();
    if (!h) return;
    const m = i === "right" ? h.right - n : h.left;
    d({
      left: Math.max(8, Math.min(m, window.innerWidth - n - 8)),
      bottom: Math.max(8, window.innerHeight - h.top + r)
    });
  }, [t, n, i, r]);
  return Wt(f, [f]), B(() => (window.addEventListener("resize", f), window.addEventListener("scroll", f, !0), () => {
    window.removeEventListener("resize", f), window.removeEventListener("scroll", f, !0);
  }), [f]), typeof document > "u" ? null : El(
    /* @__PURE__ */ u(
      "div",
      {
        ref: l,
        style: { position: "fixed", left: c?.left ?? 0, bottom: c?.bottom ?? 0, width: n },
        className: o,
        ...a,
        children: s
      }
    ),
    document.body
  );
}), Pd = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
];
function Pv(e) {
  if (e.state === "queued") return "Estimate · slicing…";
  if (e.state === "failed") return `Estimate · ${e.error ?? "unavailable"}`;
  const t = [
    e.grams ? `${Math.round(e.grams)} g` : null,
    e.seconds ? `${(e.seconds / 3600).toFixed(1)} hr` : null
  ].filter(Boolean);
  return `Estimate · ${t.length ? t.join(" · ") : "unavailable"}`;
}
const Md = "nurb.exportFormat";
function Mv() {
  try {
    const e = localStorage.getItem(Md);
    if (Pd.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function rw({ partId: e, export: t, status: n, revision: i, runId: r, openIn: o }) {
  const [s, a] = F(Mv), [l, c] = F(!1), [d, f] = F(null), [h, m] = F(null), p = L(null), g = L(null), x = L(null), b = L(null), w = L(0), v = L({ partId: e, revision: i, runId: r });
  B(() => {
    const N = v.current;
    N.partId === e && Object.is(N.revision, i) && Object.is(N.runId, r) || (v.current = { partId: e, revision: i, runId: r }, w.current += 1, f(null), m(null));
  }, [e, i, r]), B(() => {
    if (!l) return;
    const N = (M) => {
      const k = M.target;
      p.current?.contains(k) || b.current?.contains(k) || c(!1);
    }, C = (M) => {
      if (M.key === "Escape") {
        c(!1), g.current?.focus();
        return;
      }
      if (M.key !== "ArrowDown" && M.key !== "ArrowUp") return;
      const k = Array.from(x.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (k.length === 0) return;
      M.preventDefault();
      const $ = M.key === "ArrowDown" ? 1 : -1, U = k.indexOf(document.activeElement), K = U === -1 ? $ === 1 ? 0 : k.length - 1 : (U + $ + k.length) % k.length;
      k[K].focus();
    };
    return document.addEventListener("pointerdown", N), document.addEventListener("keydown", C), () => {
      document.removeEventListener("pointerdown", N), document.removeEventListener("keydown", C);
    };
  }, [l]);
  const T = async (N, C) => {
    const M = ++w.current;
    f(N), m(null);
    try {
      await C(), M === w.current && c(!1);
    } catch (k) {
      if (M !== w.current) return;
      m(k instanceof Error ? k.message : "The export did not finish."), c(!0);
    } finally {
      M === w.current && f(null);
    }
  }, D = (N) => T(N, () => t(N)), P = (N) => {
    a(N);
    try {
      localStorage.setItem(Md, N);
    } catch {
    }
    D(N);
  };
  return /* @__PURE__ */ y("div", { ref: p, className: "relative flex-1", children: [
    /* @__PURE__ */ y("div", { className: "flex h-9 w-full overflow-hidden rounded-control bg-accent text-white", children: [
      /* @__PURE__ */ y(
        "button",
        {
          type: "button",
          disabled: d !== null,
          onClick: () => {
            D(s);
          },
          className: "chrome btn-label inline-flex flex-1 items-center justify-center gap-2 px-3 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white disabled:hover:bg-transparent",
          children: [
            /* @__PURE__ */ u(j, { name: "download" }),
            d ? "Preparing…" : `Download ${s.toUpperCase()}`
          ]
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          ref: g,
          type: "button",
          "aria-haspopup": "menu",
          "aria-expanded": l,
          "aria-label": "Choose file type",
          title: "Choose file type",
          onClick: () => c((N) => !N),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-white/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white",
          children: /* @__PURE__ */ u(j, { name: "chevron-down" })
        }
      )
    ] }),
    l ? /* @__PURE__ */ y(
      Cd,
      {
        ref: b,
        anchor: g,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 overflow-hidden rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ y("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ u("span", { className: "mono-label text-muted", children: "File type" }),
            i != null ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: fn(i) }) : null
          ] }),
          h ? /* @__PURE__ */ y("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ u("p", { className: "mono-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ u("p", { className: "mt-0.5", children: h })
          ] }) : null,
          /* @__PURE__ */ y(
            "div",
            {
              ref: x,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                Pd.map((N) => {
                  const C = d === N.format, M = s === N.format;
                  return /* @__PURE__ */ y(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: d !== null,
                      "aria-current": M || void 0,
                      onClick: () => P(N.format),
                      className: V(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        M && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ y("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ u("span", { className: "mono-value uppercase text-ink", children: N.format }),
                          M ? /* @__PURE__ */ u(j, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          C ? /* @__PURE__ */ y("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                            /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                            "preparing"
                          ] }) : N.recommended ? /* @__PURE__ */ u("span", { className: "mono-caption ml-auto text-accent-ink", children: "Recommended" }) : null
                        ] }),
                        /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: N.caption })
                      ]
                    },
                    N.format
                  );
                }),
                o ? /* @__PURE__ */ y(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: d !== null,
                    onClick: () => {
                      T("slicer", o.open);
                    },
                    className: "mt-1 flex w-full flex-col gap-0.5 border-t border-line-soft px-3 pt-2.5 pb-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                    children: [
                      /* @__PURE__ */ y("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ y("span", { className: "mono-value uppercase text-ink", children: [
                          "Open in ",
                          o.name
                        ] }),
                        d === "slicer" ? /* @__PURE__ */ y("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                          /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                          "preparing"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: "Saves a 3MF and opens it there." })
                    ]
                  }
                ) : null,
                /* @__PURE__ */ y(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: d !== null,
                    onClick: () => {
                      D("gif");
                    },
                    className: "mt-1 flex w-full flex-col gap-0.5 border-t border-line-soft px-3 pt-2.5 pb-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                    children: [
                      /* @__PURE__ */ y("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ u("span", { className: "mono-value uppercase text-ink", children: "Turntable GIF" }),
                        d === "gif" ? /* @__PURE__ */ y("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                          /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                          "preparing"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: "The part turning on a loop, to post with your print." })
                    ]
                  }
                )
              ]
            }
          ),
          n ? /* @__PURE__ */ u("div", { className: "chrome border-t border-line-soft bg-raised px-3 py-2", children: /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: Pv(n) }) }) : null
        ]
      }
    ) : null
  ] });
}
function sw({
  printers: e,
  current: t,
  defaultName: n,
  onPick: i,
  onAdd: r,
  onManage: o,
  triggerRef: s,
  onClose: a
}) {
  const l = L(null);
  return B(() => {
    const c = (f) => {
      const h = f.target;
      l.current?.contains(h) || s.current?.contains(h) || a();
    }, d = (f) => {
      f.key === "Escape" && a();
    };
    return document.addEventListener("pointerdown", c), document.addEventListener("keydown", d), () => {
      document.removeEventListener("pointerdown", c), document.removeEventListener("keydown", d);
    };
  }, [a, s]), /* @__PURE__ */ y(
    Cd,
    {
      ref: l,
      anchor: s,
      width: 254,
      align: "right",
      gap: 6,
      role: "menu",
      "aria-label": "Print on",
      className: "z-30 overflow-hidden rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
      children: [
        /* @__PURE__ */ y("div", { className: "flex h-6 items-center justify-between px-3 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: [
          /* @__PURE__ */ u("span", { children: "Print on" }),
          /* @__PURE__ */ u("span", { children: "This part" })
        ] }),
        e.map((c) => {
          const d = c.name === t;
          return /* @__PURE__ */ y(
            "button",
            {
              type: "button",
              role: "menuitemradio",
              "aria-checked": d,
              onClick: () => i(c.name),
              className: V(
                "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
                d ? "text-ink" : "text-ink-soft hover:text-ink"
              ),
              children: [
                /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: d ? /* @__PURE__ */ u(j, { name: "check" }) : null }),
                /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: c.label }),
                c.name === n ? /* @__PURE__ */ u("span", { className: "shrink-0 rounded-[2px] border border-line px-1 font-mono text-[9px] leading-[14px] tracking-[0.08em] text-muted uppercase", children: "Default" }) : null
              ]
            },
            c.name
          );
        }),
        /* @__PURE__ */ u("div", { className: "border-t border-line-soft", role: "separator" }),
        /* @__PURE__ */ y(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: r,
            className: "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 text-accent-ink transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
            children: [
              /* @__PURE__ */ u("span", { className: "size-3 shrink-0" }),
              /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: "+ Add a printer" })
            ]
          }
        ),
        o ? /* @__PURE__ */ y(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: o,
            className: "chrome flex w-full items-center gap-2 border-t border-line-soft bg-raised px-3 py-2 text-left font-mono text-[9.5px] leading-3 tracking-[0.08em] text-muted uppercase transition-colors hover:text-ink focus-visible:outline-none",
            children: [
              /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: "Manage printers in Settings" }),
              /* @__PURE__ */ u("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ u(j, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function Ys({
  label: e,
  trailing: t,
  inset: n = 18
}) {
  return /* @__PURE__ */ y(
    "div",
    {
      className: `chrome flex h-[30px] shrink-0 items-center justify-between border-b border-line-soft ${n === 16 ? "px-4" : "px-[18px]"}`,
      children: [
        /* @__PURE__ */ u("div", { className: "mono-label shrink-0 text-muted", children: e }),
        t ? /* @__PURE__ */ u("div", { className: "mono-caption min-w-0 text-muted tabular-nums [letter-spacing:0.1em]", children: t }) : null
      ]
    }
  );
}
const Ev = (e) => e && e.length === 3 ? e.map((t) => Math.round(t)).join(" × ") : "";
function ow({
  catalogue: e,
  owned: t,
  busy: n,
  error: i,
  onAdd: r,
  onClose: o
}) {
  const [s, a] = F(""), [l, c] = F(null), d = le(() => new Set(t), [t]);
  B(() => {
    const h = (m) => {
      m.key === "Escape" && o();
    };
    return window.addEventListener("keydown", h), () => window.removeEventListener("keydown", h);
  }, [o]);
  const f = le(() => {
    const h = s.trim().toLowerCase(), m = h ? e.filter((x) => x.label.toLowerCase().includes(h)) : e, p = [], g = /* @__PURE__ */ new Map();
    for (const x of m)
      g.has(x.brand) || (g.set(x.brand, []), p.push(x.brand)), g.get(x.brand).push(x);
    return p.map((x) => ({ brand: x, rows: g.get(x) }));
  }, [e, s]);
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (h) => h.target === h.currentTarget && o(),
      children: /* @__PURE__ */ y(
        "div",
        {
          className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Add a printer",
          children: [
            /* @__PURE__ */ u(
              Ys,
              {
                label: "Add a printer",
                inset: 16,
                trailing: /* @__PURE__ */ u(Us, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ y("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ u("p", { className: "text-[13.5px] leading-[18px] text-ink-soft", children: "Pick the machine on your bench. Checks use its bed size; the slicer brings its own profile." }),
              /* @__PURE__ */ y("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
                /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(j, { name: "search" }) }),
                /* @__PURE__ */ u(
                  "input",
                  {
                    name: "printer-search",
                    "aria-label": "Search printers",
                    placeholder: "SEARCH PRINTERS",
                    value: s,
                    onChange: (h) => a(h.target.value),
                    autoFocus: !0,
                    className: "min-w-0 flex-1 bg-transparent font-mono text-[10.5px] tracking-[0.08em] text-ink uppercase placeholder:text-faint focus:outline-none"
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ u("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: f.length === 0 ? /* @__PURE__ */ u("p", { className: "px-5 py-4 text-[13px] leading-[18px] text-muted", children: "No printer matches that." }) : f.map((h) => /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
              /* @__PURE__ */ u("div", { className: "flex h-6 items-center bg-raised px-5 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: h.brand }),
              h.rows.map((m) => {
                const p = d.has(m.name), g = l === m.name;
                return /* @__PURE__ */ y(
                  "button",
                  {
                    type: "button",
                    disabled: p,
                    "aria-pressed": g,
                    onClick: () => c(m.name),
                    className: V(
                      "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left transition-colors focus-visible:outline-none",
                      p ? "cursor-default text-faint" : g ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                    ),
                    children: [
                      /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: g ? /* @__PURE__ */ u(j, { name: "check" }) : null }),
                      /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: m.label }),
                      /* @__PURE__ */ u("span", { className: "shrink-0 font-mono text-[10px] leading-4 tracking-[0.08em] text-muted tabular-nums", children: p ? "On your bench" : Ev(m.bed) })
                    ]
                  },
                  m.name
                );
              })
            ] }, h.brand)) }),
            i ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: i }) : null,
            /* @__PURE__ */ y("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
              /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: "Not listed? Pick the one with the closest bed size. That is all the checks use." }),
              /* @__PURE__ */ u(Ce, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
              /* @__PURE__ */ u(
                Ce,
                {
                  variant: "accent",
                  size: "md",
                  className: "px-3.5",
                  disabled: !l || n,
                  onClick: () => l && r(l),
                  children: n ? "Adding" : "Add printer"
                }
              )
            ] })
          ]
        }
      )
    }
  );
}
const Dv = "" + new URL("nurb-lockup.svg", import.meta.url).href, Rv = "" + new URL("nurb-mark-16.svg", import.meta.url).href, Lv = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, Vv = "" + new URL("nurb-mark-small.svg", import.meta.url).href, Fv = "" + new URL("favicon.svg", import.meta.url).href, Iv = "" + new URL("auth-plane.svg", import.meta.url).href, Ov = "" + new URL("ghost-bracket.svg", import.meta.url).href, Bv = "" + new URL("404-squiggle.svg", import.meta.url).href, Ed = { lockup: Dv, mark: Rv, markOutline: Lv, markSmall: Vv, favicon: Fv, authPlane: Iv, ghostBracket: Ov, squiggle: Bv }, Dd = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), Zt = 240, $n = 148;
function ot(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function Rd({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((k) => k > 0) ? e : null, r = i ?? [1, 1, 1], o = Math.max(...r), [s, a, l] = r.map((k) => k / o), c = [
    ot(0, 0, 0),
    ot(s, 0, 0),
    ot(s, a, 0),
    ot(0, a, 0),
    ot(0, 0, l),
    ot(s, 0, l),
    ot(s, a, l),
    ot(0, a, l)
  ], d = c.map((k) => k[0]), f = c.map((k) => k[1]), h = Math.min(...d), m = Math.max(...d), p = Math.min(...f), g = Math.max(...f), x = Math.min((Zt - 60) / (m - h), ($n - 40) / (g - p)), b = Zt / 2 - (h + m) / 2 * x, w = $n / 2 - (p + g) / 2 * x, v = (k) => `${(c[k][0] * x + b).toFixed(1)},${(c[k][1] * x + w).toFixed(1)}`, T = `${v(4)} ${v(5)} ${v(6)} ${v(7)}`, D = `${v(3)} ${v(2)} ${v(6)} ${v(7)}`, P = `${v(1)} ${v(2)} ${v(6)} ${v(5)}`, N = Zt / 2, C = Math.max(...c.map((k) => k[1])) * x + w + 6, M = (m - h) * x / 2 + 8;
  return t || !i ? /* @__PURE__ */ u("svg", { viewBox: `0 0 ${Zt} ${$n}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ y("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ u("polygon", { points: T }),
    /* @__PURE__ */ u("polygon", { points: D }),
    /* @__PURE__ */ u("polygon", { points: P })
  ] }) }) : /* @__PURE__ */ y("svg", { viewBox: `0 0 ${Zt} ${$n}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ u("ellipse", { cx: N, cy: C, rx: M, ry: M * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ y("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("polygon", { points: T, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ u("polygon", { points: D, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ u("polygon", { points: P, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const $v = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', jv = $v.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function aw({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-9 w-[130px]" }[e], i = /* @__PURE__ */ u(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: jv }
    }
  );
  return t ? /* @__PURE__ */ u(
    "button",
    {
      type: "button",
      onClick: t,
      className: "inline-flex rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent",
      children: i
    }
  ) : /* @__PURE__ */ u("div", { className: "inline-flex", children: i });
}
const zv = te.out, _v = { duration: 0 }, Uv = typeof window > "u" ? B : Wt;
function Wv({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = L(null), [r, o] = F({ status: "loading", instant: !1 }), s = L(t);
  s.current = t;
  const a = L(n);
  return a.current = n, Uv(() => {
    const l = i.current, c = (p, g) => o((x) => x.status === p && x.instant === g ? x : { status: p, instant: g });
    if (!l || !e) {
      c("loading", !1);
      return;
    }
    let d = !0;
    const f = l.complete && l.naturalWidth > 0, h = () => {
      d && (c("ready", f), s.current?.());
    }, m = () => {
      d && (c("error", f), a.current?.());
    };
    return l.complete ? (f ? h() : m(), () => {
      d = !1;
    }) : (c("loading", !1), l.addEventListener("load", h), l.addEventListener("error", m), () => {
      d = !1, l.removeEventListener("load", h), l.removeEventListener("error", m);
    });
  }, [e]), { ref: i, status: r.status, instant: r.instant, loaded: r.status === "ready" };
}
function Hv({
  src: e,
  alt: t,
  width: n,
  height: i,
  placeholder: r = "var(--color-accent-wash)",
  blur: o = 14,
  sizes: s,
  loading: a = "lazy",
  onReady: l,
  onError: c,
  className: d
}) {
  const f = re() === !0, { ref: h, status: m, instant: p } = Wv({ src: e, onReady: l, onError: c }), g = m === "ready", x = f || p, b = x ? _v : { duration: H.arrive, ease: zv };
  return /* @__PURE__ */ y(
    "div",
    {
      "aria-busy": m === "loading",
      "data-status": m,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: V("relative w-full overflow-hidden rounded-[6px]", d),
      children: [
        /* @__PURE__ */ u(
          _.img,
          {
            ref: h,
            src: e,
            sizes: s,
            alt: t,
            width: n,
            height: i,
            loading: a,
            decoding: "async",
            draggable: !1,
            className: "absolute inset-0 size-full object-cover",
            initial: !1,
            animate: (
              // The instant path clears the blur too: a src swapped back to a cached image
              // lands here straight from the loading pose, and would otherwise keep it.
              x ? { opacity: g ? 1 : 0, filter: "blur(0px)", scale: 1 } : g ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: `blur(${o}px)`, scale: 1.06 }
            ),
            transition: b
          }
        ),
        m === "error" ? /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ u(j, { name: "image" }) }) : null
      ]
    }
  );
}
const bl = 3e4;
function Gv(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = F(() => Date.now());
  return B(() => {
    if (!e || Number.isNaN(n)) return;
    const o = n + bl - Date.now();
    if (o <= 0) return;
    const s = setTimeout(() => r(Date.now()), o);
    return () => clearTimeout(s);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < bl : !1;
}
function lw({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const o = o1(e.bbox), s = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Eu(e.builtAt), l = e.status === "failed", c = e.status === "building", d = e.status === "draft", f = Gv(c, e.buildingSince), h = wd(), m = Fl(), p = e.thumbnailUrl && m ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
  return /* @__PURE__ */ y(
    "div",
    {
      onContextMenu: (g) => h.open(g, i ? void 0 : n),
      className: "group relative flex flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]",
      children: [
        h.menu,
        /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            onClick: t,
            "aria-label": `Open ${e.name}`,
            className: "absolute inset-0 z-10 rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          }
        ),
        /* @__PURE__ */ u(
          "div",
          {
            className: `relative h-[148px] overflow-hidden rounded-t-[6px] border-b border-line-soft ${d ? "bg-raised/60" : "bg-ground"}`,
            children: d ? null : e.thumbnailUrl ? (
              // The card owns the box, so the frame fills it instead of its own ratio,
              // and the whole part stays in frame rather than being cropped to it.
              /* @__PURE__ */ u(
                Hv,
                {
                  src: p,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ u(Rd, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
          Ks,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ y("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ u(qv, { name: e.name, onDone: (g) => r?.(g) }) : /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ u("span", { className: "text-warn", children: /* @__PURE__ */ u(j, { name: "warning" }) }) : c ? /* @__PURE__ */ u(
              "span",
              {
                "data-build": f ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${f ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "built" ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(j, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ u("p", { className: "mono-caption truncate text-muted normal-case [letter-spacing:0.08em]", children: [o ? `${o} mm` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ y("div", { className: "mono-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted [letter-spacing:0.08em]", children: [
          d ? /* @__PURE__ */ y("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ u("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ u("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : s ?? (d ? "" : fn(e.revision)) })
        ] })
      ]
    }
  );
}
function qv({ name: e, onDone: t }) {
  const [n, i] = F(e), r = L(!1), o = (s) => {
    r.current || (r.current = !0, t(s && s.trim() && s.trim() !== e ? s.trim() : null));
  };
  return /* @__PURE__ */ u(
    "input",
    {
      autoFocus: !0,
      "aria-label": `Rename ${e}`,
      value: n,
      onFocus: (s) => s.currentTarget.select(),
      onChange: (s) => i(s.target.value),
      onBlur: () => o(n),
      onKeyDown: (s) => {
        s.key === "Enter" ? o(n) : s.key === "Escape" && o(null);
      },
      className: "relative z-20 h-[22px] min-w-0 flex-1 rounded-[2px] border border-accent bg-ground px-1 text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink focus:outline-none"
    }
  );
}
function cw({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = wd(), r = Fl(), o = Eu(e.builtAt), s = e.pictures.slice(0, 4);
  return /* @__PURE__ */ y("div", { onContextMenu: (a) => i.open(a, n), className: "group relative", children: [
    i.menu,
    /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-x-4 -top-2 h-6 rounded-t-[6px] border border-line bg-raised" }),
    /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-x-2 -top-1 h-6 rounded-t-[6px] border border-panel-edge bg-ground" }),
    /* @__PURE__ */ y("div", { className: "relative flex flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]", children: [
      /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          onClick: t,
          "aria-label": `Open ${e.name}`,
          className: "absolute inset-0 z-10 rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        }
      ),
      /* @__PURE__ */ u(
        "div",
        {
          className: V(
            "grid h-[148px] gap-px overflow-hidden rounded-t-[6px] border-b border-line-soft bg-line-soft",
            s.length > 1 ? "grid-cols-2" : "grid-cols-1",
            s.length > 2 ? "grid-rows-2" : "grid-rows-1"
          ),
          children: s.length === 0 ? /* @__PURE__ */ u("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ u(j, { name: "folder" }) }) : (
            // Three pictures leave the fourth cell, which stays the card's own ground.
            [...s, ...s.length === 3 ? [null] : []].map((a, l) => /* @__PURE__ */ u("div", { className: "min-h-0 bg-ground", children: a ? a.thumbnailUrl ? /* @__PURE__ */ u(
              "img",
              {
                src: r ? `${a.thumbnailUrl}&theme=dark` : a.thumbnailUrl,
                alt: "",
                className: "size-full object-contain p-1.5"
              }
            ) : /* @__PURE__ */ u(Rd, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
        Ks,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ y("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(j, { name: "folder" }) }),
          /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name })
        ] }),
        /* @__PURE__ */ y("p", { className: "mono-caption truncate text-muted normal-case [letter-spacing:0.08em]", children: [
          e.parts,
          " ",
          e.parts === 1 ? "part" : "parts"
        ] })
      ] }),
      /* @__PURE__ */ y("div", { className: "mono-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted [letter-spacing:0.08em]", children: [
        /* @__PURE__ */ y("span", { className: "flex items-center gap-2", children: [
          e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
          e.designing ? "Being designed" : o ? `Built ${o}` : e.parts ? "Not built yet" : "No parts yet"
        ] }),
        /* @__PURE__ */ u("span", { children: "Project" })
      ] })
    ] })
  ] });
}
function uw({
  caption: e = "Describe a part and it builds here, live.",
  firstRun: t = !1,
  primary: n,
  secondary: i,
  children: r
}) {
  return /* @__PURE__ */ y("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    r ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", style: Dd(Ed.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ y("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: "Empty shelf. What’s rattling around your bench?" }),
      /* @__PURE__ */ u("p", { className: "mono-caption text-on-stage-muted [letter-spacing:0.11em]", children: e }),
      t ? /* @__PURE__ */ u("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    n || i ? /* @__PURE__ */ y("div", { className: "flex flex-col items-center gap-3", children: [
      n ? /* @__PURE__ */ u(Ce, { variant: "accent", size: "lg", icon: n.icon, onClick: n.onClick, children: n.label }) : null,
      i ? /* @__PURE__ */ u(Ce, { variant: "outline", size: "md", icon: i.icon, onClick: i.onClick, disabled: i.disabled, children: i.label }) : null
    ] }) : null,
    r
  ] });
}
function dw({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ y("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: Dd(Ed.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ y("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "mono-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
function fw({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: o }) {
  return /* @__PURE__ */ y(
    "div",
    {
      className: V("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
      style: r == null ? i : { ...i, paddingTop: r },
      ...o ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        /* @__PURE__ */ u("div", { className: "flex min-h-0 flex-1 gap-4", children: t })
      ]
    }
  );
}
function Kv({
  children: e,
  className: t,
  onContextMenu: n
}) {
  return /* @__PURE__ */ u(
    "div",
    {
      onContextMenu: n,
      className: V("relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden", t),
      children: e
    }
  );
}
function hw({ children: e, className: t }) {
  return /* @__PURE__ */ u(Kv, { className: V("items-center justify-center", t), children: e });
}
const vl = { insert: "#B5893B", screw: "#5A5E66", nut: "#5A5E66", magnet: "#5A5E66", weight: "#5A5E66", nfc_tag: "#5A5E66", bumper: "#5A5E66", zip_tie: "#5A5E66", oring: "#5A5E66", board: "#78818D", wall_screw: "#5A5E66", strip: "#5A5E66", bearing: "#5A5E66", pin: "#5A5E66" }, Yv = /* @__PURE__ */ new Set(["screw", "insert", "nut", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function Xv(e, t) {
  return Yv.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
function pw({ items: e, saved: t, onManage: n }) {
  return /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((i) => {
      const r = !!t?.length && !Xv(i, t);
      return /* @__PURE__ */ y("li", { className: "flex items-start gap-2 border-t border-line-soft px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ u(
          "span",
          {
            className: "size-2 rounded-full",
            style: i.kind === "oring" ? { border: `2px solid ${vl.oring}` } : { backgroundColor: vl[i.kind] }
          }
        ) }),
        /* @__PURE__ */ y("span", { className: "flex min-w-0 flex-1 flex-col gap-0.5", children: [
          /* @__PURE__ */ u("span", { className: "text-[13px] leading-[18px] text-ink-soft", children: i.name }),
          i.note ? /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: i.note }) : null,
          r ? /* @__PURE__ */ u("span", { className: "mono-caption text-warn", children: "Not in your hardware" }) : null
        ] }),
        /* @__PURE__ */ y("span", { className: "w-8 shrink-0 text-right font-mono text-[11px] leading-[18px] text-ink", children: [
          "×",
          i.count
        ] })
      ] }, i.name);
    }) }),
    n ? /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        className: "chrome mono-caption border-t border-line-soft px-4 py-2 text-left text-accent-ink transition-colors hover:text-accent",
        onClick: n,
        children: t?.length ? "Edit your hardware" : "Add the hardware you own"
      }
    ) : null
  ] });
}
function mw(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const o = t.get(r.name);
      t.set(r.name, o ? { ...o, count: o.count + r.count } : { ...r, note: void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11 };
  return [...t.values()].sort((i, r) => n[i.kind] - n[r.kind] || i.name.localeCompare(r.name));
}
function gw({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ y(
    "header",
    {
      className: "panel chrome flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        t,
        i,
        n ? /* @__PURE__ */ y(W, { children: [
          /* @__PURE__ */ u("div", { className: "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function yw() {
  return /* @__PURE__ */ u("div", { className: "h-full w-px bg-line" });
}
function Qv({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: V("flex h-full items-center px-4", t), children: e });
}
function xw({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ u(Qv, { className: n, children: /* @__PURE__ */ y("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ u("span", { className: "mono-label text-[9px] leading-[10px] text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: t })
  ] }) });
}
function bw({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: V("flex h-full items-center gap-1 px-3", t), children: e });
}
function vw({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: o }) {
  return /* @__PURE__ */ y("section", { className: "panel flex w-[372px] shrink-0 flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ u("div", { ...o ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ u(
      Ys,
      {
        label: e.label,
        inset: 16,
        trailing: t || e.trailing ? /* @__PURE__ */ y("span", { className: "flex items-center gap-2", children: [
          e.trailing,
          t
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ u("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ u("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
function Zv(e) {
  const t = Math.max(0, Math.round(e / 60));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Ji({ value: e, unit: t }) {
  return /* @__PURE__ */ y("span", { className: "flex items-baseline gap-1", children: [
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t })
  ] });
}
function Jv({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function ww({
  count: e,
  pinned: t,
  params: n,
  readouts: i,
  warnCount: r = 0,
  failCount: o = 0,
  disclosures: s,
  actions: a
}) {
  const l = o > 0 ? o : r;
  return /* @__PURE__ */ y("aside", { className: "panel flex w-[288px] shrink-0 flex-col overflow-hidden", children: [
    /* @__PURE__ */ u(Ys, { label: "Parameters", inset: 16, trailing: e }),
    /* @__PURE__ */ y("div", { className: "flex min-h-0 flex-1 flex-col overflow-y-auto", children: [
      t && t.length > 0 ? /* @__PURE__ */ y(W, { children: [
        /* @__PURE__ */ u(Jv, { children: "Set by the plan" }),
        /* @__PURE__ */ u("ul", { className: "flex flex-col gap-1.5 px-4 pb-1", children: t.map((c) => /* @__PURE__ */ y("li", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(j, { name: "lock" }) }),
          /* @__PURE__ */ u("span", { className: "mono-label truncate text-muted", children: Ue(c.name) }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          /* @__PURE__ */ u("span", { className: "mono-value text-right text-ink", children: c.value })
        ] }, c.name)) })
      ] }) : null,
      n
    ] }),
    /* @__PURE__ */ y("div", { className: "min-h-0 overflow-y-auto border-t border-line bg-ground", children: [
      i ? /* @__PURE__ */ y("div", { className: "chrome flex items-center justify-between px-4 py-2.5", children: [
        /* @__PURE__ */ u(Ji, { value: i.grams == null ? "-" : String(Math.round(i.grams)), unit: "g" }),
        /* @__PURE__ */ u(Ji, { value: i.seconds == null ? "-" : Zv(i.seconds), unit: "hr" }),
        /* @__PURE__ */ u(Ji, { value: i.heightMm == null ? "-" : String(Math.round(i.heightMm)), unit: "mm" })
      ] }) : null,
      /* @__PURE__ */ u("div", { className: "h-px bg-line-soft" }),
      l > 0 && !s ? /* @__PURE__ */ y("div", { className: "flex items-center gap-2 px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: o > 0 ? "text-fail" : "text-warn", children: /* @__PURE__ */ u(j, { name: o > 0 ? "xmark" : "warning" }) }),
        /* @__PURE__ */ y("span", { className: "mono-label text-ink", children: [
          l,
          " ",
          o > 0 ? l === 1 ? "fail" : "fails" : l === 1 ? "warn" : "warns"
        ] })
      ] }) : null,
      s,
      /* @__PURE__ */ u("div", { className: "flex gap-2 p-4", children: a })
    ] })
  ] });
}
const e2 = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, t2 = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function kw({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: o }) {
  const s = e2[n];
  return /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ y(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-8 w-full items-center gap-2 px-4 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          s ? /* @__PURE__ */ u("span", { className: V("shrink-0", t2[n]), children: /* @__PURE__ */ u(j, { name: s }) }) : null,
          /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          t ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t }) : null,
          /* @__PURE__ */ u("span", { className: V("shrink-0 text-muted transition-transform", i && "rotate-180"), children: /* @__PURE__ */ u(j, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u("div", { hidden: !i, className: "max-h-48 overflow-y-auto border-t border-line-soft", children: o })
  ] });
}
const wl = te.out;
function Ld(e, t = 900) {
  const [n, i] = F({ direction: null, from: e, changeId: 0, flashing: !1 }), r = L(e), o = L(null);
  return B(() => {
    const s = r.current;
    Object.is(s, e) || (r.current = e, e - s !== 0 && (i((a) => ({
      direction: e > s ? "up" : "down",
      from: s,
      changeId: a.changeId + 1,
      flashing: !0
    })), o.current && clearTimeout(o.current), o.current = setTimeout(() => {
      o.current = null, i((a) => a.flashing ? { ...a, flashing: !1 } : a);
    }, t)));
  }, [e, t]), B(() => () => o.current ? clearTimeout(o.current) : void 0, []), n;
}
function Tw({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: o, flashing: s, changeId: a } = Ld(e, i), l = re(), c = t ? t(e) : String(e), [d, f] = F(c);
  B(() => {
    const p = setTimeout(() => f(c), 700);
    return () => clearTimeout(p);
  }, [c]);
  const h = { duration: l ? 0 : H.settle, ease: wl }, m = { duration: l ? 0 : H.tick * 2, ease: wl };
  return /* @__PURE__ */ y(
    "span",
    {
      "data-direction": s ? o : void 0,
      className: V(
        "mono-value relative inline-grid grid-flow-col items-center gap-1 rounded-[3px] px-1 py-px transition-colors",
        s ? o === "up" ? "text-pass" : "text-fail" : "text-ink",
        r
      ),
      children: [
        o ? /* @__PURE__ */ u(
          _.span,
          {
            "aria-hidden": !0,
            initial: { opacity: 0 },
            animate: { opacity: s ? 1 : 0 },
            transition: h,
            className: V(
              "pointer-events-none absolute inset-0 rounded-[3px]",
              o === "up" ? "bg-pass-wash" : "bg-fail-wash"
            )
          }
        ) : null,
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ u(ge, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
          _.span,
          {
            initial: l ? { opacity: 0 } : { opacity: 0, y: o === "down" ? "-0.85em" : "0.85em" },
            animate: { opacity: 1, y: "0em" },
            exit: { opacity: 0, y: o === "down" ? "0.7em" : "-0.7em", transition: m },
            transition: m,
            className: "col-start-1 row-start-1",
            children: c
          },
          a
        ) }) }),
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ u(ge, { initial: !1, children: s && o ? /* @__PURE__ */ u(
          _.svg,
          {
            viewBox: "0 0 256 256",
            fill: "currentColor",
            initial: l ? { opacity: 0 } : { opacity: 0, scale: 0.4 },
            animate: { opacity: 1, scale: 1 },
            exit: { opacity: 0, transition: h },
            transition: h,
            className: "col-start-1 row-start-1 block size-[0.68em]",
            children: o === "up" ? /* @__PURE__ */ u("path", { d: "M128 68 L210 180 H46 Z" }) : /* @__PURE__ */ u("path", { d: "M128 188 L46 76 H210 Z" })
          },
          `${a}-${o}`
        ) : null }) }),
        /* @__PURE__ */ u("span", { className: "sr-only", "aria-live": "polite", children: n ? `${n}: ${d}` : d })
      ]
    }
  );
}
const n2 = te.out;
function Sw({ findings: e, verdict: t, highlight: n, onHighlight: i }) {
  const r = re(), o = e.length, { direction: s, flashing: a } = Ld(o), l = a && !r, c = s === "up", d = o > 0 ? `${o} ${o === 1 ? "finding" : "findings"} to fix.` : t === "none" ? "Nothing checked yet" : t === "fail" ? "The build stopped before the checks ran" : "Nothing to fix. Checks pass at these numbers.", f = /* @__PURE__ */ u(
    "p",
    {
      "aria-live": "polite",
      className: V(
        "mono-caption py-1 text-center transition-colors duration-(--duration-settle) ease-out-strong",
        l ? c ? "bg-fail-wash text-fail" : "bg-pass-wash text-pass" : "text-muted"
      ),
      children: d
    }
  );
  return o === 0 ? f : /* @__PURE__ */ y(W, { children: [
    f,
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((h, m) => (
      // Keyed by what the finding says, not by where it sits, so a rebuild that
      // changes nothing leaves the rows alone instead of replaying the entrance.
      /* @__PURE__ */ u(
        _.li,
        {
          initial: { opacity: 0, y: 4 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: r ? 0 : H.settle, ease: n2, delay: r ? 0 : m * 0.06 },
          children: /* @__PURE__ */ y(
            "button",
            {
              type: "button",
              "aria-pressed": n === m,
              onMouseEnter: () => i?.(m),
              onClick: () => i?.(n === m ? null : m),
              className: V(
                "flex w-full items-start gap-2 px-4 py-2 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
                n === m && "bg-raised"
              ),
              children: [
                /* @__PURE__ */ u("span", { className: V("mt-0.5 shrink-0", h.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(j, { name: h.severity === "fail" ? "xmark" : "warning" }) }),
                /* @__PURE__ */ y("span", { className: "flex min-w-0 flex-col gap-1", children: [
                  /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: h.label || h.rule }),
                  /* @__PURE__ */ u("span", { className: "text-chat text-ink-soft", children: h.message })
                ] })
              ]
            }
          )
        },
        `${h.rule}:${h.message}`
      )
    )) })
  ] });
}
function Nw({ asked: e, kept: t, placed: n, shown: i, onToggle: r }) {
  const o = e - t;
  return o <= 0 ? null : /* @__PURE__ */ y(
    "button",
    {
      type: "button",
      "aria-pressed": i,
      onClick: r,
      className: V(
        "flex w-full items-start gap-2 border-t border-line-soft px-4 py-2 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        i && "bg-raised"
      ),
      children: [
        /* @__PURE__ */ u("span", { className: V("mt-0.5 shrink-0", i ? "text-sharp" : "text-muted"), children: /* @__PURE__ */ u(j, { name: "eye" }) }),
        /* @__PURE__ */ y("span", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ y("span", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ y("span", { className: "mono-label text-ink", children: [
              o,
              " sharp ",
              o === 1 ? "edge" : "edges"
            ] }),
            /* @__PURE__ */ u("span", { className: "flex-1" }),
            /* @__PURE__ */ u("span", { className: "mono-caption text-accent-ink", children: i ? "Hide" : "Show" })
          ] }),
          /* @__PURE__ */ y("span", { className: "text-chat text-ink-soft", children: [
            "The chamfer landed on ",
            t,
            " of ",
            e,
            " edges. ",
            o === 1 ? "This one had" : `These ${o} had`,
            " no room for it, so",
            " ",
            o === 1 ? "it prints" : "they print",
            " sharp.",
            n < o ? ` ${o - n} of them moved with the part afterwards, so the view can't mark ${o - n === 1 ? "it" : "them"}.` : null
          ] })
        ] })
      ]
    }
  );
}
const i2 = te.out;
function Aw({
  open: e = !0,
  revision: t,
  shownRevision: n,
  error: i
}) {
  const r = re();
  return /* @__PURE__ */ u(ge, { children: e ? /* @__PURE__ */ y(
    _.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: r ? 0 : H.settle, ease: i2 },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(j, { name: "warning" }) }),
        /* @__PURE__ */ y("span", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ y("span", { className: "mono-label text-fail", children: [
            fn(t),
            " failed at these values"
          ] }),
          i ? /* @__PURE__ */ u("span", { className: "text-chat text-ink", children: i }) : null,
          n != null ? /* @__PURE__ */ y("span", { className: "text-chat text-ink-soft", children: [
            "Showing ",
            fn(n).toLowerCase(),
            ", the last one that built."
          ] }) : null
        ] })
      ]
    }
  ) : null });
}
function Cw({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "panel chrome absolute top-4 left-4 flex h-7 items-center gap-2 rounded-full px-3", children: [
    /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e })
  ] });
}
const r2 = te.out;
function Pw({ open: e, expected: t }) {
  return /* @__PURE__ */ u(ge, { children: e ? /* @__PURE__ */ u(s2, { expected: t ?? null }, "building") : null });
}
function s2({ expected: e }) {
  const t = re(), [n] = F(() => performance.now()), [i, r] = F(0), [o, s] = F(!1);
  return B(() => {
    const a = setInterval(() => r((performance.now() - n) / 1e3), 100), l = requestAnimationFrame(() => s(!0));
    return () => {
      clearInterval(a), cancelAnimationFrame(l);
    };
  }, [n]), /* @__PURE__ */ y(
    _.div,
    {
      role: "status",
      initial: { opacity: 0, y: t ? 0 : -6 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: t ? 0 : -6 },
      transition: { duration: H.settle, ease: r2 },
      className: "panel chrome pointer-events-none absolute top-4 left-1/2 z-10 flex h-8 -translate-x-1/2 items-center gap-2.5 overflow-hidden rounded-full pr-3.5 pl-3",
      children: [
        /* @__PURE__ */ u(
          "span",
          {
            "aria-hidden": !0,
            className: "size-3 shrink-0 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin"
          }
        ),
        /* @__PURE__ */ u("span", { className: "mono-label whitespace-nowrap text-ink", children: "Rebuilding" }),
        /* @__PURE__ */ u("span", { className: "mono-label w-9 text-right whitespace-nowrap text-muted tabular-nums", children: Nn(i) }),
        e ? /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "absolute inset-x-0 bottom-0 h-0.5 bg-accent/15", children: /* @__PURE__ */ u(
          "span",
          {
            className: "block h-full origin-left bg-accent ease-out",
            style: {
              transform: `scaleX(${o ? 0.92 : 0})`,
              transitionProperty: "transform",
              transitionDuration: t ? "0ms" : `${Math.max(0.3, e) * 1e3}ms`
            }
          }
        ) }) : null
      ]
    }
  );
}
const o2 = te.out;
function Mw({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const o = re() === !0, s = o ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ y(
    _.div,
    {
      ...s,
      transition: { duration: o ? 0 : H.settle, ease: o2 },
      className: V("panel flex w-[260px] flex-col gap-2 p-4", r),
      role: "status",
      children: [
        /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: "Update" }),
        /* @__PURE__ */ y("div", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ y("h2", { className: "font-display text-[15px] leading-5 tracking-[-0.02em] text-ink", children: [
            "nurb ",
            e,
            " is ready"
          ] }),
          /* @__PURE__ */ u("p", { className: "text-[13px] leading-[18px] text-muted", children: t ? "Closing and reopening nurb." : "Downloaded. Restart to finish." })
        ] }),
        /* @__PURE__ */ y("div", { className: "mt-1 flex items-center gap-2", children: [
          t || !n ? null : /* @__PURE__ */ u(Ce, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ u(Ce, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const a2 = te.out, kl = [100, 93, 97, 88, 95, 91];
function l2(e, t) {
  return t > 1 && e === t - 1 ? 62 : kl[(e * 7 + 3) % kl.length];
}
function c2({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = F(!1), o = L(0);
  return B(() => {
    if (e) {
      if (i) return;
      const l = setTimeout(() => {
        o.current = performance.now(), r(!0);
      }, t);
      return () => clearTimeout(l);
    }
    if (!i) return;
    const s = Math.max(0, n - (performance.now() - o.current)), a = setTimeout(() => r(!1), s);
    return () => clearTimeout(a);
  }, [e, i, t, n]), { showSkeleton: i };
}
function Ew({
  loading: e,
  children: t,
  lines: n = 3,
  lineHeight: i = 21,
  reserve: r,
  delay: o = 120,
  minVisible: s = 380,
  label: a,
  className: l
}) {
  const { showSkeleton: c } = c2({ loading: e, delay: o, minVisible: s }), d = re(), f = L(null), h = L(null), [m, p] = F(!1), g = r ?? n * i, x = { duration: d ? 0 : H.settle, ease: a2 };
  return B(() => {
    const b = f.current;
    if (!b || typeof ResizeObserver > "u") return;
    const w = () => p(b.scrollHeight - b.clientHeight > 1);
    w();
    const v = new ResizeObserver(w);
    return v.observe(b), h.current && v.observe(h.current), () => v.disconnect();
  }, []), /* @__PURE__ */ y(
    "div",
    {
      ref: f,
      "aria-busy": e,
      "aria-label": a,
      tabIndex: m ? 0 : void 0,
      style: { height: g },
      className: V("relative grid overflow-y-auto overscroll-contain text-ink-soft", l),
      children: [
        /* @__PURE__ */ u(
          _.div,
          {
            ref: h,
            className: "col-start-1 row-start-1 min-w-0",
            initial: !1,
            animate: { opacity: c ? 0 : 1 },
            transition: x,
            style: { pointerEvents: c ? "none" : void 0 },
            children: t
          }
        ),
        /* @__PURE__ */ u(ge, { initial: !1, children: c ? /* @__PURE__ */ u(
          _.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: x,
            children: Array.from({ length: n }, (b, w) => /* @__PURE__ */ u("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ u("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${l2(w, n)}%` } }) }, w))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ u("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const Tl = te.out, Sl = 0.35, u2 = 2200;
function Dw({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: o = "Complete",
  className: s
}) {
  const a = re(), l = Re(), [c, d] = F(0), f = e === null;
  B(() => {
    if (!f || a) return;
    const v = performance.now();
    let T = requestAnimationFrame(function D() {
      const P = Sl * (1 - Math.exp(-(performance.now() - v) / u2));
      d((N) => Math.max(N, P)), Sl - P > 2e-3 && (T = requestAnimationFrame(D));
    });
    return () => cancelAnimationFrame(T);
  }, [f, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), m = Math.max(f ? c : 0, h), p = n ? Math.round(m * n) / n : m, g = Math.round(p * 100), x = !f && p >= 1, b = f ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${g}%` }, w = { duration: a ? 0 : H.settle, ease: Tl };
  return /* @__PURE__ */ y("div", { className: V("w-full", s), children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ u("span", { id: l, className: "mono-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ y("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ u(
          _.span,
          {
            className: "mono-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: f ? 1 : 0 },
            transition: w,
            children: r
          }
        ),
        /* @__PURE__ */ y(
          _.span,
          {
            className: "mono-value col-start-1 row-start-1 whitespace-nowrap text-ink",
            initial: !1,
            animate: { opacity: f ? 0 : 1 },
            transition: w,
            children: [
              g,
              "%"
            ]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ u(
      "div",
      {
        role: "progressbar",
        "aria-labelledby": l,
        "aria-valuemin": 0,
        "aria-valuemax": t,
        ...b,
        className: "mt-2 h-[8px] overflow-hidden rounded-[3px] bg-raised",
        children: n ? /* @__PURE__ */ u("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (v, T) => /* @__PURE__ */ u(
          _.span,
          {
            "data-lit": T < Math.round(p * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: T < Math.round(p * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : H.tick, ease: Tl }
          },
          T
        )) }) : /* @__PURE__ */ u(
          _.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: p },
            transition: w
          }
        )
      }
    ),
    /* @__PURE__ */ u("span", { "aria-live": "polite", className: "sr-only", children: x ? o : f ? r : "" })
  ] });
}
const er = te.out, Nl = { duration: 0 }, Al = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function d2({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, o] = F(t), s = e ?? r, a = L(n);
  a.current = n;
  const l = L(i);
  l.current = i;
  const c = ee((p) => {
    o(p), a.current?.(p);
  }, []), d = ee(() => c("folded"), [c]), f = ee(() => c("open"), [c]), h = ee(() => c(s === "open" ? "folded" : "open"), [c, s]), m = ee(() => {
    c("dismissed"), l.current?.();
  }, [c]);
  return {
    state: s,
    open: s === "open",
    folded: s === "folded",
    dismissed: s === "dismissed",
    fold: d,
    expand: f,
    toggle: h,
    dismiss: m
  };
}
function Rw({
  title: e,
  description: t,
  children: n,
  action: i,
  tone: r = "neutral",
  dismissible: o = !0,
  state: s,
  defaultState: a = "open",
  onStateChange: l,
  onDismiss: c,
  dismissLabel: d = "Dismiss notice",
  className: f
}) {
  const h = re() === !0, m = Re(), p = `${m}-body`, g = `${m}-title`, { state: x, open: b, dismissed: w, toggle: v, fold: T, dismiss: D } = d2({
    state: s,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), P = !!(t || n || i), N = { duration: h ? 0 : H.settle, ease: er };
  return /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u(
      _.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: w ? 0 : "auto", opacity: w ? 0 : 1 },
        transition: N,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ y(
          "div",
          {
            role: "region",
            "aria-labelledby": g,
            className: V("rounded-[12px] border", Al[r].surface, f),
            children: [
              /* @__PURE__ */ y("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: V("flex shrink-0", Al[r].mark), children: /* @__PURE__ */ u(j, { name: r === "neutral" ? "box" : "warning" }) }),
                P ? /* @__PURE__ */ y(
                  "button",
                  {
                    type: "button",
                    onClick: v,
                    onKeyDown: (C) => {
                      C.key !== "Escape" || !b || (C.stopPropagation(), T());
                    },
                    "aria-expanded": b,
                    "aria-controls": p,
                    className: "chrome group flex min-w-0 flex-1 items-center gap-2 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    children: [
                      /* @__PURE__ */ u("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ u(
                        _.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: b ? 180 : 0 },
                          transition: h ? Nl : { duration: H.tick, ease: er },
                          children: /* @__PURE__ */ u(j, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ u("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                o ? /* @__PURE__ */ u(Us, { icon: "xmark", label: d, onClick: D }) : null
              ] }),
              P ? /* @__PURE__ */ u(
                _.div,
                {
                  id: p,
                  inert: !b,
                  initial: !1,
                  animate: { height: b ? "auto" : 0, opacity: b ? 1 : 0 },
                  transition: h ? Nl : { height: N, opacity: { duration: H.tick, ease: er, delay: b ? 0.05 : 0 } },
                  style: { overflow: "hidden" },
                  children: /* @__PURE__ */ y("div", { className: "pr-2.5 pb-2.5 pl-[30px]", children: [
                    t ? /* @__PURE__ */ u("p", { className: "text-[12.5px] leading-relaxed text-muted", children: t }) : null,
                    n,
                    i ? /* @__PURE__ */ u("div", { className: "mt-2", children: i }) : null
                  ] })
                }
              ) : null
            ]
          }
        )
      }
    ),
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: x === "dismissed" ? "Notice dismissed." : "" })
  ] });
}
const f2 = te.out, $r = { duration: 0 }, h2 = { duration: H.coast, ease: "linear", repeat: 1 / 0 };
function Lw({ linger: e = 2e3 } = {}) {
  const [t, n] = F(null), i = L(0), r = L(null), o = ee(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), s = ee(
    (f) => {
      o(), i.current += 1;
      const h = `activity-${i.current}`;
      return n({ ...f, id: h, tone: "working" }), h;
    },
    [o]
  ), a = ee((f) => {
    n((h) => h && { ...h, ...f });
  }, []), l = ee(() => {
    o(), n(null);
  }, [o]), c = ee(
    (f) => {
      n((h) => h && { ...h, ...f, tone: "done" }), o(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [o, e]
  ), d = ee(
    (f) => {
      o(), n((h) => h && { ...h, ...f, tone: "fail" });
    },
    [o]
  );
  return B(() => o, [o]), { activity: t, start: s, update: a, succeed: c, fail: d, dismiss: l };
}
function Vw({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = re() === !0, [o, s] = F(""), a = L(/* @__PURE__ */ new Set()), l = e?.tone ?? "working";
  return B(() => {
    if (!e) return;
    const c = `${e.id}:${l}`;
    a.current.has(c) || (a.current.add(c), s(
      l === "working" ? `${e.title} started.` : l === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, l]), /* @__PURE__ */ y("div", { role: "region", "aria-label": n, className: V("pointer-events-none flex justify-center", i), children: [
    /* @__PURE__ */ u(ge, { initial: !1, mode: "wait", children: e ? /* @__PURE__ */ y(
      _.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: r ? { opacity: 0, transition: $r } : { opacity: 0, y: -8, scale: 0.97 },
        transition: r ? $r : { duration: H.settle, ease: f2 },
        style: { transformOrigin: "50% 0%" },
        className: V(
          "pointer-events-auto flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          l === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ u(p2, { tone: l, reduced: r }),
          /* @__PURE__ */ y("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ u("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: e.title }),
            e.detail ? /* @__PURE__ */ u(
              "span",
              {
                className: V(
                  "block",
                  l === "fail" ? "text-[12px] leading-4 break-words text-ink-soft select-text" : "mono-caption truncate text-muted"
                ),
                children: e.detail
              }
            ) : null
          ] }),
          t && l !== "working" ? /* @__PURE__ */ u(Us, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      e.id
    ) : null }),
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o })
  ] });
}
function p2({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ u(j, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ u(j, { name: "warning" }) }) : /* @__PURE__ */ u(
    _.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? $r : h2,
      children: /* @__PURE__ */ u(j, { name: "loader" })
    }
  );
}
const m2 = te.out, Cl = { duration: 0 }, g2 = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function Fw({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = g2,
  className: r
}) {
  const o = re() === !0, [s, a] = F(0);
  B(() => {
    if (e === 0) {
      a(0);
      return;
    }
    const d = setTimeout(() => a(e), 700);
    return () => clearTimeout(d);
  }, [e]);
  const l = i(e), c = n === "bottom" ? 10 : -10;
  return /* @__PURE__ */ y(
    "div",
    {
      className: V(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ u(ge, { initial: !1, children: e > 0 ? /* @__PURE__ */ y(
          _.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: o ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: o ? { opacity: 0, transition: Cl } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: o ? Cl : { duration: H.settle, ease: m2 },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { "aria-hidden": "true", className: V("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ u(j, { name: "arrow-up" }) }),
              /* @__PURE__ */ u("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: s > 0 ? i(s) : "" })
      ]
    }
  );
}
const Vd = te.out, Et = { duration: 0 };
function y2({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), o = r.find((a) => a.status === "active"), s = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : o ? `${o.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: s };
}
function x2({ reduced: e }) {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "11", height: "11", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u(
    _.polyline,
    {
      points: "216 72 104 184 48 128",
      stroke: "currentColor",
      strokeWidth: "26",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: e ? 0 : H.settle, ease: Vd }
    }
  ) });
}
function b2() {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function v2({ reduced: e }) {
  return /* @__PURE__ */ y(
    _.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? Et : { duration: H.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ u("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ u("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const w2 = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function Iw({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: o, complete: s, sentence: a } = y2({ steps: e, current: t, failed: n }), l = re() === !0, [c, d] = F("");
  B(() => {
    if (!a) return;
    const h = setTimeout(() => d(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const f = { duration: l ? 0 : H.settle, ease: Vd };
  return /* @__PURE__ */ y("div", { className: V("w-full", r), children: [
    /* @__PURE__ */ u("ol", { "aria-label": i, className: "space-y-0.5", children: o.map((h) => /* @__PURE__ */ y(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ u("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ u(ge, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ u(
            _.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Et },
              transition: f,
              children: /* @__PURE__ */ u(x2, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ u(
            _.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Et },
              transition: f,
              children: /* @__PURE__ */ u(b2, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ u(
            _.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Et },
              transition: f,
              children: /* @__PURE__ */ u(v2, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ u(
            _.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Et },
              transition: Et
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ u("span", { className: V("mono-id min-w-0 flex-1 truncate transition-colors", w2[h.status]), children: h.label }),
          h.meta ? /* @__PURE__ */ u(
            "span",
            {
              "aria-hidden": h.status !== "done",
              className: V(
                "mono-caption shrink-0 text-faint transition-opacity",
                h.status === "done" ? "opacity-100" : "opacity-0"
              ),
              children: h.meta
            }
          ) : null
        ]
      },
      h.id
    )) }),
    /* @__PURE__ */ u("span", { role: "status", className: "sr-only", children: c }),
    /* @__PURE__ */ u("span", { className: "sr-only", "aria-live": s || n ? "polite" : "off", children: s ? "Run complete" : n ? "Run failed" : "" })
  ] });
}
const k2 = te.out, Fd = /-?\d*\.?\d+/g, T2 = "12", S2 = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function N2(e) {
  const t = e.match(Fd);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function A2(e, t) {
  const n = e.reduce((r, o) => Math.max(r, o.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, o) => {
    const s = i[o], a = e.find((c) => c[o] !== void 0)?.[o] ?? "", l = s ?? a.replace(Fd, T2);
    return { key: o, d: l, visible: !N2(l) };
  });
}
function Ow({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: o
}) {
  const s = S2[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = le(() => A2(s, a), [s, a]), d = re() ? { duration: 0 } : { duration: H.settle, ease: k2 };
  return /* @__PURE__ */ u(
    "svg",
    {
      viewBox: "0 0 24 24",
      width: n,
      height: n,
      focusable: "false",
      role: r ? "img" : void 0,
      "aria-label": r,
      "aria-hidden": r ? void 0 : !0,
      fill: "none",
      stroke: "currentColor",
      strokeWidth: i,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      className: o,
      style: { display: "block" },
      children: l.map((f) => /* @__PURE__ */ u(
        _.path,
        {
          initial: !1,
          animate: { d: f.d, opacity: f.visible ? 1 : 0 },
          transition: d
        },
        f.key
      ))
    }
  );
}
const Id = te.out;
function C2({ value: e }) {
  const t = re() === !0;
  return /* @__PURE__ */ u("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ u(ge, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
    _.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : H.tick, ease: Id },
      children: e
    },
    e
  ) }) });
}
function Bw({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = F(0), o = L(!1), s = e.length;
  B(() => {
    if (s === 0) {
      o.current = !1, r(0);
      return;
    }
    o.current || (o.current = !0, lt("scan"));
  }, [s]);
  const a = Is(!0), l = e[0];
  if (!l) return null;
  const c = i + s, d = Math.min(i + 1, c), f = (h) => {
    r((m) => m + 1), t(l.id, h);
  };
  return /* @__PURE__ */ y("div", { className: V("flex flex-col gap-2.5 rounded-[6px] bg-raised p-3", n), children: [
    c > 1 ? /* @__PURE__ */ y("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ y("span", { "aria-hidden": "true", className: "mono-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ u(C2, { value: d }),
        "of ",
        c
      ] }),
      /* @__PURE__ */ y("span", { className: "sr-only", children: [
        "Question ",
        d,
        " of ",
        c
      ] })
    ] }) : null,
    /* @__PURE__ */ u(_.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: a.ref, children: /* @__PURE__ */ u(ge, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ y(
      _.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: H.settle, ease: Id },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ u("p", { className: "mono-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((h) => /* @__PURE__ */ u(Ce, { variant: h.variant ?? "outline", onClick: () => f(h.id), children: h.label }, h.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const P2 = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function M2(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const o = e[r];
    o === "(" || o === "[" || o === "{" ? n++ : o === ")" || o === "]" || o === "}" ? n-- : o === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function Pl(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(P2);
  if (!n) return t;
  for (const i of M2(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const o = i.slice(0, r).split(":")[0].trim(), s = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(o) || !s || t.set(o, s);
  }
  return t;
}
function E2(e, t) {
  const n = Pl(e), i = Pl(t), r = [];
  for (const [o, s] of i) {
    const a = n.get(o);
    a === void 0 ? r.push(`added ${o}`) : a !== s && r.push(`${o} ${a} to ${s}`);
  }
  for (const o of n.keys())
    i.has(o) || r.push(`removed ${o}`);
  return r;
}
function D2(e, t) {
  const n = e ? e.split(`
`) : [], i = t ? t.split(`
`) : [];
  let r = 0;
  for (; r < n.length && r < i.length && n[r] === i[r]; ) r++;
  let o = 0;
  for (; o < n.length - r && o < i.length - r && n[n.length - 1 - o] === i[i.length - 1 - o]; ) o++;
  const s = n.slice(r, n.length - o).map((l) => ({ sign: "-", text: l })), a = i.slice(r, i.length - o).map((l) => ({ sign: "+", text: l }));
  return [...s, ...a];
}
function R2(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const Ml = 12;
function $w({ input: e, className: t }) {
  const [n, i] = F(null), [r, o] = F(!1), s = Is(n !== null), a = R2(e), l = a?.before !== void 0 ? E2(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], d = D2(a.before ?? "", a.after), f = r ? d : d.slice(0, Ml);
  return /* @__PURE__ */ y("div", { className: V("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1", children: c.map((h) => /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-expanded": n === h,
        onClick: () => i((m) => m === h ? null : h),
        className: V(
          "mono-caption rounded-[3px] bg-raised px-1.5 py-0.5 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          n === h && "text-ink"
        ),
        children: h
      },
      h
    )) }),
    /* @__PURE__ */ u(_.div, { style: s.style, animate: s.animate, transition: s.transition, onAnimationComplete: s.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: s.ref, children: n !== null && d.length > 0 ? /* @__PURE__ */ y("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      f.map((h, m) => /* @__PURE__ */ y(
        "span",
        {
          className: V(
            "px-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap",
            h.sign === "+" ? "bg-pass-wash text-ink-soft" : "bg-fail-wash text-ink-soft"
          ),
          children: [
            h.sign,
            " ",
            h.text
          ]
        },
        m
      )),
      !r && d.length > Ml ? /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          onClick: () => o(!0),
          className: "mono-caption self-start px-2 pt-1 text-faint hover:text-ink",
          children: "show more"
        }
      ) : null
    ] }) : null }) })
  ] });
}
const Od = te.out;
function jw({ active: e, label: t = "Drop the photo here" }) {
  const n = re() === !0;
  return /* @__PURE__ */ u(ge, { initial: !1, children: e ? /* @__PURE__ */ u(
    _.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : H.tick, ease: Od },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ u("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function zw({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, o] = F(0), s = re() === !0;
  return B(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => o((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: V("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ u(ge, { initial: !1, children: /* @__PURE__ */ u(
    _.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: s ? 0 : H.settle, ease: Od },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
export {
  Hx as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  ow as AddPrinterDialog,
  Bw as ApprovalCard,
  Q2 as AssistantMarkdown,
  Hv as BlurUpImage,
  X2 as BuildCard,
  Aw as BuildFailedBanner,
  Ce as Button,
  vw as ChatPanel,
  Rw as CollapsibleBanner,
  hv as ConfirmDialog,
  zw as CyclingPlaceholder,
  rv as DetentMarks,
  jw as DropHint,
  $w as EditChips,
  dw as EmptyProject,
  uw as EmptyShelf,
  rw as ExportMenu,
  Sw as FindingsList,
  Cd as Floating,
  gw as FloatingHeader,
  pw as HardwareList,
  Qv as HeaderCell,
  yw as HeaderDivider,
  bw as HeaderIcons,
  xw as HeaderStack,
  dv as HoldToConfirm,
  j as Icon,
  Us as IconButton,
  Ow as IconMorph,
  Rd as IsoBox,
  Vw as LiveActivity,
  nv as LoadingButton,
  aw as Lockup,
  J2 as MeasurementCard,
  Ks as Menu,
  Fw as NewItemsPill,
  Ys as PanelStrip,
  ww as ParamRail,
  fl as ParamSlider,
  iw as ParamsPanel,
  lw as PartCard,
  sw as PrinterMenu,
  Dw as ProgressBar,
  cw as ProjectCard,
  kw as RailDisclosure,
  Ua as SegmentedControl,
  Nw as SharpEdges,
  tw as SizeCard,
  Ew as SkeletonSwap,
  Z2 as SpecCard,
  fw as Stage,
  Pw as StageBuilding,
  Kv as StageColumn,
  hw as StageEmpty,
  Cw as StageNotice,
  Iw as TaskSteps,
  Lu as ToolStepCard,
  p1 as ToolStepGroup,
  Mw as UpdateCard,
  Tw as ValueFlash,
  nw as ViewerIsland,
  ui as adjustable,
  ew as askedSizes,
  Ev as bedLine,
  Ed as brand,
  D2 as changedLines,
  Xx as changedSize,
  Mu as clock,
  lt as cue,
  vv as currentVariant,
  Ad as decimals,
  E2 as diffDefaults,
  bv as dirtyValues,
  H as duration,
  te as ease,
  Nn as elapsedLabel,
  o1 as formatBbox,
  Y2 as initials,
  Vl as isDark,
  Pl as keywordDefaults,
  Nd as rangeFor,
  z2 as readSoundPrefs,
  Nf as readThemeChoice,
  Eu as relativeTime,
  fn as rev,
  _2 as setSoundEnabled,
  U2 as setSoundVolume,
  W2 as setThemeChoice,
  yv as sliderRange,
  R2 as sourceEdit,
  K2 as stackLabel,
  H2 as startTheme,
  _t as tidy,
  mw as totalHardware,
  ev as useAsyncAction,
  Is as useAutoHeight,
  Wv as useBlurUpImage,
  d2 as useCollapsibleBanner,
  wd as useContextMenu,
  G2 as useCopyToClipboard,
  uv as useHoldToConfirm,
  Fl as useIsDark,
  Lw as useLiveActivity,
  c2 as useSkeletonSwap,
  iv as useSliderDetents,
  y2 as useTaskSteps,
  Ld as useValueFlash,
  Ue as words
};
