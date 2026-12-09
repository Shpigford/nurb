import * as di from "react";
import { useSyncExternalStore as Od, useState as F, useRef as L, useEffect as B, useCallback as ee, createContext as Ut, useLayoutEffect as Wt, useId as Re, useContext as pe, useInsertionEffect as zr, useMemo as le, Children as Bd, isValidElement as $d, Fragment as _r, createElement as jd, forwardRef as Ur, Component as zd } from "react";
import { jsx as u, jsxs as x, Fragment as W } from "react/jsx-runtime";
import V from "clsx";
import _d from "react-markdown";
import { DirectionalLight as Ud, HemisphereLight as Wd, Mesh as qe, PlaneGeometry as Hd, MeshStandardMaterial as Wr, ReplaceStencilOp as Ti, NotEqualStencilFunc as Gd, DoubleSide as Hr, Group as $t, LineSegments as vt, EdgesGeometry as tr, LineBasicMaterial as We, MeshBasicMaterial as at, GreaterDepth as qd, BufferGeometry as gn, BufferAttribute as yn, SphereGeometry as Gr, Box3 as jt, Vector3 as Z, Quaternion as eo, IncrementWrapStencilOp as Si, BackSide as Kd, AlwaysStencilFunc as Yd, DecrementWrapStencilOp as Ni, FrontSide as Xd, Frustum as Qd, Matrix4 as Zd, BoxGeometry as Jd, Scene as ef, Color as to, PerspectiveCamera as tf, Plane as nf, WebGLRenderer as rf, Raycaster as sf, Vector2 as of, Sphere as af } from "three";
import { OrbitControls as lf } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader as no } from "three/addons/loaders/GLTFLoader.js";
import { createPortal as Dl } from "react-dom";
const Rl = {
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
function cf(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(Rl, e);
}
const qr = 0.05, uf = 0.05, df = 1e-3, ff = 4;
function hf(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const s = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + s);
  }
  const o = e.createGain();
  o.gain.setValueAtTime(1e-4, i), o.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), o.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(o).connect(t), r.start(i), r.stop(i + n.attack + n.decay + qr);
}
function pf(e, t, n, i) {
  const r = n.attack + n.decay + qr, o = Math.max(1, Math.floor(r * e.sampleRate)), s = e.createBuffer(1, o, e.sampleRate), a = s.getChannelData(0);
  for (let f = 0; f < o; f++)
    a[f] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = s;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const d = e.createGain();
  d.gain.setValueAtTime(1e-4, i), d.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), d.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(d).connect(t), l.start(i), l.stop(i + r);
}
function mf(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const o = e.createBiquadFilter();
  o.type = "lowpass", o.frequency.value = i.lowpass;
  const s = e.createGain();
  s.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(o), o.connect(s), s.connect(r), o.connect(a), a.connect(n), [r, o, s, a];
}
function gf(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + qr));
}
function yf(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(df) / Math.log(e.feedback)));
}
let Ai = null;
function xf(e) {
  if (Ai)
    return Ai;
  const t = e.createGain();
  t.gain.value = ff;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), Ai = t, t;
}
function io(e, t, n) {
  const i = e.currentTime, r = xf(e), o = e.createGain();
  o.gain.value = t.masterGain * n, o.connect(r);
  const s = t.shimmer ? mf(e, o, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? hf(e, o, l, c) : pf(e, o, l, c);
  }
  const a = (gf(t) + yf(t.shimmer) + uf) * 1e3;
  setTimeout(() => {
    o.disconnect();
    for (const l of s)
      l.disconnect();
  }, a);
}
let Cn = null, nr = !0, ir = 1;
function Ll(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function bf(e) {
  typeof e == "boolean" && (nr = e);
}
function vf(e) {
  ir = Ll(e, ir);
}
function wf() {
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
function kf(e = "chime", t) {
  if (!nr || !cf(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = ir * Ll(t?.volume, 1);
  if (n === 0)
    return;
  const i = wf();
  if (!i)
    return;
  const r = Rl[e];
  if (i.state === "running")
    io(i, r, n);
  else
    try {
      i.resume().then(() => {
        nr && i.state === "running" && io(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const It = "nurb-sound-enabled", Kr = "nurb-sound-volume", ro = "nurb-completion-sound", Yr = 0.6;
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
function Xr(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : Yr;
}
function $2() {
  const e = pt(ro);
  e !== null && (e === "off" && pt(It) === null && Xn(It, "off"), Xn(ro, null));
  const t = pt(It) !== "off", n = pt(Kr), i = n === null ? Yr : Xr(Number(n));
  return Qr(t, i), { enabled: t, volume: i };
}
function j2(e) {
  Xn(It, e ? null : "off"), Qr(e, Tf());
}
function z2(e) {
  const t = Xr(e);
  Xn(Kr, String(t)), Qr(pt(It) !== "off", t);
}
function Tf() {
  const e = pt(Kr);
  return e === null ? Yr : Xr(Number(e));
}
function Qr(e, t) {
  try {
    bf(e), vf(t);
  } catch {
  }
}
function lt(e, t) {
  if (!(typeof window > "u") && pt(It) !== "off")
    try {
      kf(e, t);
    } catch {
    }
}
const rr = "nurb-theme", Vl = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function Sf() {
  let e = null;
  try {
    e = localStorage.getItem(rr);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function sr() {
  const e = Sf(), t = e === "dark" || e === "system" && !!Vl?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function _2(e) {
  try {
    e === "system" ? localStorage.removeItem(rr) : localStorage.setItem(rr, e);
  } catch {
  }
  sr();
}
function U2() {
  sr(), Vl?.addEventListener("change", sr);
}
const Fl = () => document.documentElement.dataset.theme === "dark", Nf = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, Il = () => Od(Nf, Fl, () => !1), U = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, te = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function W2({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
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
        else if (!Af(l)) throw new Error("clipboard unavailable");
        lt("success"), t?.(l), s("copied");
      } catch (c) {
        lt("error"), n?.(c), s("error");
      }
    },
    [t, n, s]
  );
  return { status: i, copy: a };
}
function Af(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const Cf = {
  // Drawn here, not from the Nucleo set: a board with four holes.
  pegboard: /* @__PURE__ */ x(W, { children: [
    /* @__PURE__ */ u("rect", { x: ".75", y: ".75", width: "10.5", height: "10.5", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "3.5", x2: "4", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "3.5", x2: "8", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "7.5", x2: "4", y2: "8.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "7.5", x2: "8", y2: "8.5" })
  ] }),
  share: /* @__PURE__ */ x(W, { children: [
    /* @__PURE__ */ u("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ u("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ u("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ u("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ u("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ u("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ u("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ x(W, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ u("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ x(W, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ u("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ x(W, { children: [
    /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ x(W, { children: [
    /* @__PURE__ */ u("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ u("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ x(W, { children: [
    /* @__PURE__ */ u("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ u("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ x(W, { children: [
    /* @__PURE__ */ u("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ x(W, { children: [
    /* @__PURE__ */ u("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ x(W, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ u("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ u("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ x(W, { children: [
    /* @__PURE__ */ u("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ u("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ u("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ u("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ x(W, { children: [
    /* @__PURE__ */ u("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ x(W, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ u("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ x(W, { children: [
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
  loader: /* @__PURE__ */ x(W, { children: [
    /* @__PURE__ */ u("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ u("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ u("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ u("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ x(W, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ x(W, { children: [
    /* @__PURE__ */ u("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ u("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ u("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ x(W, { children: [
    /* @__PURE__ */ u("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ u("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ u("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ u("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ x(W, { children: [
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
  user: /* @__PURE__ */ x(W, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ u("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ x(W, { children: [
    /* @__PURE__ */ u("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ u("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ u("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ x(W, { children: [
    /* @__PURE__ */ u("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ u("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ x(W, { children: [
    /* @__PURE__ */ u("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ u("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ x(W, { children: [
    /* @__PURE__ */ u("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ u("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ x(W, { children: [
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ x(W, { children: [
    /* @__PURE__ */ u("path", { d: "m6.75,4.25h3.5c0-.321-.127-.627-.353-.853l-2.295-2.295c-.226-.226-.532-.353-.851-.353v3.5Z", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("polyline", { points: "6.75 .75 6.75 4.25 10.25 4.25" }),
    /* @__PURE__ */ u("path", { d: "m7.603,1.103l2.294,2.294c.226.226.353.532.353.852v5.001c0,1.105-.895,2-2,2H3.75c-1.105,0-2-.895-2-2V2.75C1.75,1.645,2.645.75,3.75.75h3.001c.32,0,.626.127.852.353Z" })
  ] }),
  pointer: /* @__PURE__ */ u("path", { d: "m1.455.814l9.367,3.422c.447.163.434.801-.019.946l-4.258,1.363-1.363,4.258c-.145.454-.782.467-.946.019L.814,1.455c-.146-.399.242-.787.641-.641Z" })
};
function $({ name: e, className: t, ...n }) {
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
      children: Cf[e]
    }
  );
}
const Zr = Ut({});
function xn(e) {
  const t = L(null);
  return t.current === null && (t.current = e()), t.current;
}
const Pf = typeof window < "u", on = Pf ? Wt : B, bn = /* @__PURE__ */ Ut(null);
function Jr(e, t) {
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
const Je = {}, es = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), ts = (e) => typeof e == "object" && e !== null, ns = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function Ol(e) {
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
    return Jr(this.subscriptions, t), () => this.remove(t);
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
const Ae = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, Me = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, Bl = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, so = /* @__PURE__ */ new Set();
function fi(e, t, n) {
  e || so.has(t) || (console.warn(or(t, n)), so.add(t));
}
const Mf = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, $l = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, Ef = 1e-7, Df = 12;
function Rf(e, t, n, i, r) {
  let o, s, a = 0;
  do
    s = t + (n - t) / 2, o = $l(s, i, r) - e, o > 0 ? n = s : t = s;
  while (Math.abs(o) > Ef && ++a < Df);
  return s;
}
// @__NO_SIDE_EFFECTS__
function wn(e, t, n, i) {
  if (e === t && n === i)
    return Be;
  const r = (o) => Rf(o, 0, 1, e, n);
  return (o) => o === 0 || o === 1 ? o : $l(r(o), t, i);
}
const jl = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, is = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), zl = /* @__PURE__ */ wn(0.33, 1.53, 0.69, 0.99), rs = /* @__PURE__ */ is(zl), _l = /* @__PURE__ */ jl(rs), Ul = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * rs(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), ss = (e) => 1 - Math.sin(Math.acos(e)), Wl = /* @__PURE__ */ is(ss), Hl = /* @__PURE__ */ jl(ss), Lf = /* @__PURE__ */ wn(0.42, 0, 1, 1), Vf = /* @__PURE__ */ wn(0, 0, 0.58, 1), Gl = /* @__PURE__ */ wn(0.42, 0, 0.58, 1), ql = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function Kl(e, t) {
  return /* @__PURE__ */ ql(e) ? e[Mf(0, e.length, t)] : e;
}
const Yl = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", oo = {
  linear: Be,
  easeIn: Lf,
  easeInOut: Gl,
  easeOut: Vf,
  circIn: ss,
  circInOut: Hl,
  circOut: Wl,
  backIn: rs,
  backInOut: _l,
  backOut: zl,
  anticipate: Ul
}, Ff = (e) => typeof e == "string", ao = (e) => {
  if (/* @__PURE__ */ Yl(e)) {
    De(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ wn(t, n, i, r);
  } else if (Ff(e))
    return De(oo[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), oo[e];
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
function If(e) {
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
const Of = 40;
function Xl(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, o = () => n = !0, s = Pn.reduce((y, k) => (y[k] = If(o), y), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: d, update: f, preRender: h, render: m, postRender: p } = s, g = () => {
    const y = Je.useManualTiming, k = y ? r.timestamp : performance.now();
    n = !1, y || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(k - r.timestamp, Of), 1)), r.timestamp = k, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), d.process(r), f.process(r), h.process(r), m.process(r), p.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, b = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: Pn.reduce((y, k) => {
    const E = s[k];
    return y[k] = (C, N = !1, P = !1) => (n || b(), E.schedule(C, N, P)), y;
  }, {}), cancel: (y) => {
    for (let k = 0; k < Pn.length; k++)
      s[Pn[k]].cancel(y);
  }, state: r, steps: s };
}
const { schedule: Y, cancel: et, state: ue, steps: Ci } = /* @__PURE__ */ Xl(typeof requestAnimationFrame < "u" ? requestAnimationFrame : Be, !0);
let jn;
function Bf() {
  jn = void 0;
}
const me = {
  now: () => (jn === void 0 && me.set(ue.isProcessing || Je.useManualTiming ? ue.timestamp : performance.now()), jn),
  set: (e) => {
    jn = e, queueMicrotask(Bf);
  }
}, Ot = (e) => Math.round(e * 1e5) / 1e5, Ql = (e) => (t) => typeof t == "string" && t.startsWith(e), Zl = /* @__PURE__ */ Ql("--"), $f = /* @__PURE__ */ Ql("var(--"), os = (e) => $f(e) ? jf.test(e.split("/*")[0].trim()) : !1, jf = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function lo(e) {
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
}, as = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function zf(e) {
  return e == null;
}
const _f = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, ls = (e, t) => (n) => !!(typeof n == "string" && _f.test(n) && n.startsWith(e) || t && !zf(n) && Object.prototype.hasOwnProperty.call(n, t)), Jl = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, o, s, a] = i.match(as);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(o),
    [n]: parseFloat(s),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, Uf = (e) => $e(0, 255, e), Pi = {
  ...Ht,
  transform: (e) => Math.round(Uf(e))
}, mt = {
  test: /* @__PURE__ */ ls("rgb", "red"),
  parse: /* @__PURE__ */ Jl("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + Pi.transform(e) + ", " + Pi.transform(t) + ", " + Pi.transform(n) + ", " + Ot(an.transform(i)) + ")"
};
function Wf(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const ar = {
  test: /* @__PURE__ */ ls("#"),
  parse: Wf,
  transform: mt.transform
}, kn = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Xe = /* @__PURE__ */ kn("deg"), He = /* @__PURE__ */ kn("%"), O = /* @__PURE__ */ kn("px"), Hf = /* @__PURE__ */ kn("vh"), Gf = /* @__PURE__ */ kn("vw"), co = {
  ...He,
  parse: (e) => He.parse(e) / 100,
  transform: (e) => He.transform(e * 100)
}, Dt = {
  test: /* @__PURE__ */ ls("hsl", "hue"),
  parse: /* @__PURE__ */ Jl("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + He.transform(Ot(t)) + ", " + He.transform(Ot(n)) + ", " + Ot(an.transform(i)) + ")"
}, de = {
  test: (e) => mt.test(e) || ar.test(e) || Dt.test(e),
  parse: (e) => mt.test(e) ? mt.parse(e) : Dt.test(e) ? Dt.parse(e) : ar.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? mt.transform(e) : Dt.transform(e),
  getAnimatableNone: (e) => {
    const t = de.parse(e);
    return t.alpha = 0, de.transform(t);
  }
}, qf = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, ec = /* @__PURE__ */ new RegExp(as.source), tc = /* @__PURE__ */ new RegExp(qf.source, "i");
function Kf(e) {
  return isNaN(e) && typeof e == "string" && (ec.test(e) || tc.test(e));
}
const nc = "number", ic = "color", Yf = "var", Xf = "var(", uo = "${}", Qf = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function Zf(e) {
  const t = e.toString();
  return ec.test(t) || tc.test(t);
}
function ln(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let o = 0;
  const a = t.replace(Qf, (l) => (de.test(l) ? (i.color.push(o), r.push(ic), n.push(de.parse(l))) : l.startsWith(Xf) ? (i.var.push(o), r.push(Yf), n.push(l)) : (i.number.push(o), r.push(nc), n.push(parseFloat(l))), ++o, uo)).split(uo);
  return { values: n, split: a, indexes: i, types: r };
}
function Jf(e) {
  return ln(e).values;
}
function rc({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let o = 0; o < n; o++)
      if (r += e[o], i[o] !== void 0) {
        const s = t[o];
        s === nc ? r += Ot(i[o]) : s === ic ? r += de.transform(i[o]) : r += i[o];
      }
    return r;
  };
}
function eh(e) {
  return rc(ln(e));
}
const th = (e) => typeof e == "number" ? 0 : de.test(e) ? de.getAnimatableNone(e) : e, nh = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : th(e);
function ih(e) {
  const t = ln(e);
  return rc(t)(t.values.map((i, r) => nh(i, t.split[r])));
}
const Ee = {
  test: Kf,
  parse: Jf,
  createTransformer: eh,
  getAnimatableNone: ih
};
function Mi(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function rh({ hue: e, saturation: t, lightness: n, alpha: i }) {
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
}, sh = [ar, mt, Dt], oh = (e) => sh.find((t) => t.test(e));
function fo(e) {
  const t = oh(e);
  if (!t)
    return Tt(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === Dt && (n = rh(n)), n;
}
const ho = (e, t) => {
  const n = fo(e), i = fo(t);
  if (!n || !i)
    return Zn(e, t);
  const r = { ...n };
  return (o) => (r.red = Ei(n.red, i.red, o), r.green = Ei(n.green, i.green, o), r.blue = Ei(n.blue, i.blue, o), r.alpha = X(n.alpha, i.alpha, o), mt.transform(r));
}, lr = /* @__PURE__ */ new Set(["none", "hidden"]);
function ah(e, t) {
  return lr.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function lh(e, t) {
  return (n) => X(e, t, n);
}
function cs(e) {
  return typeof e == "number" ? lh : typeof e == "string" ? os(e) ? Zn : de.test(e) ? ho : dh : Array.isArray(e) ? sc : typeof e == "object" ? de.test(e) ? ho : ch : Zn;
}
function sc(e, t) {
  const n = [...e], i = n.length, r = e.map((o, s) => cs(o)(o, t[s]));
  return (o) => {
    for (let s = 0; s < i; s++)
      n[s] = r[s](o);
    return n;
  };
}
function ch(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = cs(e[r])(e[r], t[r]));
  return (r) => {
    for (const o in i)
      n[o] = i[o](r);
    return n;
  };
}
function uh(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const o = t.types[r], s = e.indexes[o][i[o]], a = e.values[s] ?? 0;
    n[r] = a, i[o]++;
  }
  return n;
}
const dh = (e, t) => {
  const n = Ee.createTransformer(t), i = ln(e), r = ln(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? lr.has(e) && !r.values.length || lr.has(t) && !i.values.length ? ah(e, t) : vn(sc(uh(i, r), r.values), n) : (Tt(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), Zn(e, t));
}, po = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function fh(e, t) {
  const n = po.exec(e);
  if (!n)
    return;
  const i = po.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], o = parseFloat(n[1]), s = parseFloat(i[1]);
  return (a) => Ot(X(o, s, a)) + r;
}
function us(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return X(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = fh(e, t);
    if (r)
      return r;
  }
  return cs(e)(e, t);
}
const hh = (e) => {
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
}, oc = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let o = 0; o < r; o++)
    i += Math.round(e(o / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, ds = 2e4;
function fs(e, t = 50, n = ds, i) {
  let r = 0, o = e.next(r);
  for (; !o.done && r < n; )
    r += t, o = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function ac(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(fs(i), ds);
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
const ph = 12;
function mh(e, t, n) {
  let i = n;
  for (let r = 1; r < ph; r++)
    i = i - e(i) / t(i);
  return i;
}
const Di = 1e-3;
function gh({ duration: e = ie.duration, bounce: t = ie.bounce, velocity: n = ie.velocity, mass: i = ie.mass }) {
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
  const a = 5 / e, l = mh(r, o, a);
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
const lc = ["duration", "bounce"], cc = ["stiffness", "damping", "mass"];
function Jn(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function yh(e) {
  let t = {
    velocity: ie.velocity,
    stiffness: ie.stiffness,
    damping: ie.damping,
    mass: ie.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!Jn(e, cc) && Jn(e, lc))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, o = 2 * $e(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: ie.mass,
        stiffness: r,
        damping: o
      };
    } else {
      const n = gh({ ...e, velocity: 0 });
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
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], o = { done: !1, value: i }, { stiffness: s, damping: a, mass: l, duration: c, velocity: d, isResolvedFromDuration: f } = yh({
    ...n,
    velocity: -/* @__PURE__ */ Me(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(s * l)), m = /* @__PURE__ */ Me(Math.sqrt(s / l)), p = h * m, g = {
    target: r,
    delta: r - i,
    velocity: d || 0,
    restSpeed: 0,
    restDelta: 0
  }, b = () => {
    const N = Math.abs(g.delta) < 5;
    g.restSpeed = n.restSpeed || (N ? ie.restSpeed.granular : ie.restSpeed.default), g.restDelta = n.restDelta || (N ? ie.restDelta.granular : ie.restDelta.default);
  };
  b();
  let v, w, y;
  if (h < 1) {
    const N = cr(m, h), P = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    y = () => {
      P.A = (g.velocity + p * g.delta) / N, P.sinC = p * P.A + g.delta * N, P.cosC = p * g.delta - P.A * N;
    };
    const D = (T) => {
      T !== P.t && (P.t = T, P.env = Math.exp(-p * T), P.sin = Math.sin(N * T), P.cos = Math.cos(N * T));
    };
    v = (T) => (D(T), g.target - P.env * (P.A * P.sin + g.delta * P.cos)), w = (T) => (D(T), P.env * (P.sinC * P.sin + P.cosC * P.cos));
  } else if (h === 1) {
    v = (P) => g.target - Math.exp(-m * P) * (g.delta + (g.velocity + m * g.delta) * P);
    const N = { C: 0 };
    y = () => {
      N.C = g.velocity + m * g.delta;
    }, w = (P) => Math.exp(-m * P) * (m * N.C * P - g.velocity);
  } else {
    const N = m * Math.sqrt(h * h - 1);
    v = (D) => {
      const T = Math.exp(-p * D), j = Math.min(N * D, 300);
      return g.target - T * ((g.velocity + p * g.delta) * Math.sinh(j) + N * g.delta * Math.cosh(j)) / N;
    };
    const P = { P: 0, sinh: 0, cosh: 0 };
    y = () => {
      P.P = (g.velocity + p * g.delta) / N, P.sinh = p * P.P - g.delta * N, P.cosh = p * g.delta - P.P * N;
    }, w = (D) => {
      const T = Math.exp(-p * D), j = Math.min(N * D, 300);
      return T * (P.sinh * Math.sinh(j) + P.cosh * Math.cosh(j));
    };
  }
  y();
  const k = !Jn(n, cc) && Jn(n, lc), E = f && c || null, C = {
    calculatedDuration: E,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (N, P) => {
      g.target = N[N.length - 1], g.delta = g.target - N[0], g.velocity = k ? 0 : -/* @__PURE__ */ Me(P), n.restSpeed && n.restDelta || b(), C.calculatedDuration = E, o.done = !1, y();
    },
    velocity: (N) => /* @__PURE__ */ Ae(w(N)),
    next: (N) => {
      const P = v(N);
      if (f)
        o.done = N >= c;
      else {
        const D = /* @__PURE__ */ Ae(w(N));
        o.done = Math.abs(D) <= g.restSpeed && Math.abs(g.target - P) <= g.restDelta;
      }
      return o.value = o.done ? g.target : P, o;
    },
    toString: () => {
      const N = Math.min(fs(C), ds), P = oc((D) => C.next(N * D).value, N, 30);
      return N + "ms " + P;
    },
    toTransition: () => {
    }
  };
  return C;
}
cn.applyToOptions = (e) => {
  const t = ac(e, 100, cn);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ Ae(t.duration), e.type = "keyframes", e;
};
function ur({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: o = 500, modifyTarget: s, min: a, max: l, restDelta: c = 0.5, restSpeed: d }) {
  const f = e[0], h = {
    done: !1,
    value: f
  }, m = (N) => N < a || N > l, p = (N) => a === void 0 ? l : l === void 0 || Math.abs(a - N) < Math.abs(l - N) ? a : l;
  let g = n * t;
  const b = f + g, v = s === void 0 ? b : s(b);
  v !== b && (g = v - f);
  const w = (N) => -g * Math.exp(-N / i), y = (N) => {
    const P = w(N);
    h.done = Math.abs(P) <= c, h.value = h.done ? v : v + P;
  };
  let k, E;
  const C = (N) => {
    m(h.value) && (k = N, E = cn({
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
  return C(0), {
    calculatedDuration: null,
    next: (N) => {
      let P = !1;
      return !E && k === void 0 && (P = !0, y(N), C(N)), k !== void 0 && N >= k ? E.next(N - k) : (!P && y(N), h);
    }
  };
}
function xh(e, t, n) {
  const i = [], r = n || Je.mix || us, o = e.length - 1;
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
function uc(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const o = e.length;
  if (De(o === t.length, "Both input and output ranges must be the same length", "range-length"), o === 1)
    return () => t[0];
  if (o === 2 && t[0] === t[1])
    return () => t[1];
  const s = e[0] === e[1];
  e[0] > e[o - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = xh(t, i, r), l = a.length, c = (d) => {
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
function dc(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ zt(0, t, i);
    e.push(X(n, 1, r));
  }
}
function fc(e) {
  const t = [0];
  return dc(t, e.length - 1), t;
}
function bh(e, t) {
  return e.map((n) => n * t);
}
function vh(e, t) {
  return e.map(() => t || Gl).splice(0, e.length - 1);
}
function Rt({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ ql(i) ? i.map(ao) : ao(i), o = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, d = l === c ? void 0 : (Je.mix || us)(l, c);
    return {
      calculatedDuration: e,
      next: (f) => (o.value = d ? d(r(e > 0 ? $e(0, 1, f / e) : 1)) : c, o.done = f >= e, o)
    };
  }
  const s = bh(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : fc(t),
    e
  ), a = uc(s, t, {
    ease: Array.isArray(r) ? r : vh(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (o.value = a(l), o.done = l >= e, o)
  };
}
const wh = 5;
function kh(e, t, n) {
  const i = Math.max(t - wh, 0);
  return /* @__PURE__ */ Bl(n - e(i), t - i);
}
function Th(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : kh((i) => e.next(i).value, t, e.next(t).value);
}
const Sh = (e) => e !== null;
function hi(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const o = e.filter(Sh), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : o.length - 1;
  return !a || i === void 0 ? o[a] : i;
}
const Nh = {
  decay: ur,
  inertia: ur,
  tween: Rt,
  keyframes: Rt,
  spring: cn
};
function hc(e) {
  typeof e.type == "string" && (e.type = Nh[e.type]);
}
function pc(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: me.now(),
    frameTimestamp: ue.timestamp,
    frameIsProcessing: ue.isProcessing
  };
}
function mc(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...pc("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function Ah(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...pc("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class hs {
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
const Ch = (e) => e / 100;
class ei extends hs {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== me.now() && this.tick(me.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), mc(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    hc(t);
    const { type: n = Rt, repeat: i = 0, repeatDelay: r = 0, repeatType: o, velocity: s = 0 } = t;
    let { keyframes: a } = t;
    const l = n || Rt;
    process.env.NODE_ENV !== "production" && l !== Rt && De(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== Rt && typeof a[0] != "number" && (this.mixKeyframes = vn(Ch, us(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    o === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -s
    })), c.calculatedDuration === null && (c.calculatedDuration = fs(c));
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
    const { delay: c = 0, keyframes: d, repeat: f, repeatType: h, repeatDelay: m, type: p, onUpdate: g, finalKeyframe: b } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const v = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), w = this.playbackSpeed >= 0 ? v < 0 : v > r;
    this.currentTime = Math.max(v, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let y = this.currentTime, k = i;
    if (f) {
      const P = Math.min(this.currentTime, r) / a;
      let D = Math.floor(P), T = P % 1;
      !T && P >= 1 && (T = 1), T === 1 && D--, D = Math.min(D, f + 1), D % 2 && (h === "reverse" ? (T = 1 - T, m && (T -= m / a)) : h === "mirror" && (k = s)), y = $e(0, 1, T) * a;
    }
    let E;
    w ? (this.delayState.value = d[0], E = this.delayState) : E = k.next(y), o && !w && (E.value = o(E.value));
    let { done: C } = E;
    !w && l !== null && (C = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const N = this.holdTime === null && (this.state === "finished" || this.state === "running" && C);
    return N && p !== ur && (E.value = hi(d, this.options, b, this.speed)), g && g(E.value), N && this.finish(), E;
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
    return Th(this.generator, this.currentTime, this.options.velocity);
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
    const { driver: t = hh, startTime: n } = this.options;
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
const Ph = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function Mh(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(as) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let o = Ph.has(t) ? 1 : 0;
  return i !== n && (o *= 100), t + "(" + o + r + ")";
}
const Eh = /\b([a-z-]*)\(.*?\)/gu, dr = {
  ...Ee,
  getAnimatableNone: (e) => {
    const t = e.match(Eh);
    return t ? t.map(Mh).join(" ") : e;
  }
}, fr = {
  ...Ee,
  getAnimatableNone: (e) => {
    const t = Ee.parse(e);
    return Ee.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, mo = {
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
  originX: co,
  originY: co,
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
  zIndex: mo,
  // SVG
  fillOpacity: an,
  strokeOpacity: an,
  numOctaves: mo
}, Dh = {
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
}, gc = (e) => Dh[e], Rh = /* @__PURE__ */ new Set([dr, fr]);
function ps(e, t) {
  let n = gc(e);
  return Rh.has(n) || (n = Ee), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function Lh(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const gt = (e) => e * 180 / Math.PI, pr = (e) => {
  const t = gt(Math.atan2(e[1], e[0]));
  return mr(t);
}, Vh = {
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
}, mr = (e) => (e = e % 360, e < 0 && (e += 360), e), go = pr, yo = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), xo = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), Fh = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: yo,
  scaleY: xo,
  scale: (e) => (yo(e) + xo(e)) / 2,
  rotateX: (e) => mr(gt(Math.atan2(e[6], e[5]))),
  rotateY: (e) => mr(gt(Math.atan2(-e[2], e[0]))),
  rotateZ: go,
  rotate: go,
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
    i = Fh, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = Vh, r = a;
  }
  if (!r)
    return gr(t);
  const o = i[t], s = r[1].split(",").map(Ih);
  return typeof o == "function" ? o(s) : s[o];
}
const yc = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return yr(n, t);
};
function Ih(e) {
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
], it = /* @__PURE__ */ new Set([...ct, "pathRotation"]), bo = (e) => e === Ht || e === O, Oh = /* @__PURE__ */ new Set(["x", "y", "z"]), Bh = ct.filter((e) => !Oh.has(e));
function $h(e) {
  const t = [];
  return Bh.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), o = n.startsWith("scale") ? 1 : 0;
      if (r === o)
        return;
      t.push([n, r]), i.set(o);
    }
  }), t;
}
const jh = /* @__PURE__ */ new Set(["bottom", "right"]);
function vo(e, t, n, i, r, o) {
  const s = parseFloat(e);
  if (!isNaN(s))
    return s;
  const { min: a, max: l } = t()[n], c = l - a;
  return o === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const yt = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => vo(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => vo(e, r, "y", t, n, i),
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
function xc() {
  if (br) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    xt.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), jh.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const o = $h(r);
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
function bc() {
  xt.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (br = !0);
  });
}
function zh() {
  vr = !0, bc(), xc(), vr = !1;
}
function _h(e, t, n) {
  if (typeof e == "string") {
    if (es(e) || ns(e))
      return parseFloat(e);
    if (!Ee.test(e) && Ee.test(n))
      return ps(t, n);
  }
  return e ?? void 0;
}
class ms {
  constructor(t, n, i, r, o, s = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = o, this.isAsync = s;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (xt.add(this), xr || (xr = !0, Y.read(bc), Y.resolveKeyframes(xc))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const o = r?.get(), s = t[t.length - 1];
      if (o !== void 0)
        t[0] = o;
      else if (i && n) {
        const a = _h(i.readValue(n, s), n, s);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = s), r && o === void 0 && r.set(t[0]);
    }
    Lh(t);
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
const gs = (e) => e.startsWith("--");
function vc(e, t, n) {
  gs(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const Uh = {};
function wc(e, t) {
  const n = /* @__PURE__ */ Ol(e);
  return () => Uh[t] ?? n();
}
const Wh = /* @__PURE__ */ wc(() => window.ScrollTimeline !== void 0, "scrollTimeline"), kc = /* @__PURE__ */ wc(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), Jt = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, wo = {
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
function Tc(e, t) {
  if (e)
    return typeof e == "function" ? kc() ? oc(e, t) : "ease-out" : /* @__PURE__ */ Yl(e) ? Jt(e) : Array.isArray(e) ? e.map((n) => Tc(n, t) || wo.easeOut) : wo[e];
}
function Hh(e, t, n, { delay: i = 0, duration: r = 300, repeat: o = 0, repeatType: s = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const d = {
    [t]: n
  };
  l && (d.offset = l);
  const f = Tc(a, r);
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
function ys(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function Gh({ type: e, ...t }) {
  return ys(e) && kc() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class Sc extends hs {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: o, allowFlatten: s = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!o, this.allowFlatten = s, this.options = t, De(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = Gh(t);
    this.animation = Hh(n, i, r, c, o), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !o) {
        const d = hi(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(d), vc(n, i, d), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, mc(this, t, c);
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && Wh() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), Be) : r(this);
  }
}
const Nc = {
  anticipate: Ul,
  backInOut: _l,
  circInOut: Hl
};
function qh(e) {
  return e in Nc;
}
function Kh(e) {
  typeof e.ease == "string" && qh(e.ease) && (e.ease = Nc[e.ease]);
}
const Ri = 10;
class Yh extends Sc {
  constructor(t) {
    Kh(t), hc(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    o && f && vc(o, f, d), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, d, c), a.stop();
  }
}
const ko = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(Ee.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function Xh(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function Qh(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const o = e[e.length - 1], s = ko(r, t), a = ko(o, t);
  return !s || !a ? (s !== a && Tt(!1, `You are trying to animate ${t} from "${r}" to "${o}". "${s ? o : r}" is not an animatable value.`, "value-not-animatable"), !1) : Xh(e) || (n === "spring" || ys(n)) && i;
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
]), Zh = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function Jh(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && Zh.test(e[t]))
      return !0;
  return !1;
}
const To = /* @__PURE__ */ new Set([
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
]), ep = /* @__PURE__ */ Ol(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function tp(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: o, type: s, keyframes: a } = e;
  if (!n || !(kr.has(n) || To.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: d } = t.owner.getProps();
  return ep() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (kr.has(n) || To.has(n) && Jh(a)) && (n !== "transform" || !d) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && o !== 0 && s !== "inertia";
}
const np = 40;
class ip extends hs {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = me.now();
    const { keyframes: n, name: i, motionValue: r, element: o } = t, s = t;
    s.autoplay ?? (s.autoplay = !0), s.delay ?? (s.delay = 0), s.type ?? (s.type = "keyframes"), s.repeat ?? (s.repeat = 0), s.repeatDelay ?? (s.repeatDelay = 0), s.repeatType ?? (s.repeatType = "loop");
    const a = o?.KeyframeResolver || ms;
    this.keyframeResolver = new a(n, (l, c, d) => this.onKeyframesResolved(l, c, s, !d), i, r, o), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: o, type: s, velocity: a, delay: l, isHandoff: c, onUpdate: d } = i;
    this.resolvedAt = me.now();
    let f = !0;
    Qh(t, o, s, a) || (f = !1, (Je.instantAnimations || !l) && d?.(hi(t, i, n)), t[0] = t[t.length - 1], wr(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > np ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: m } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      m?.(), this.notifyFinished();
    };
    const p = f && !c && tp(i);
    let g;
    if (p) {
      i.element = i.motionValue?.owner?.current;
      try {
        g = new Yh(i);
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
    return this._animation || (this.keyframeResolver?.resume(), zh()), this._animation;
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
class rp {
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
    return So(this.animations, "duration");
  }
  get iterationDuration() {
    return So(this.animations, "iterationDuration");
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
function So(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class sp extends rp {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function Ac(e, t, n, i = 0, r = 1) {
  const o = Array.from(e).sort((c, d) => c.sortNodePosition(d)).indexOf(t), s = e.size, a = (s - 1) * i;
  return typeof n == "function" ? n(o, s) : r === 1 ? o * i : a - o * i;
}
const No = 30, op = (e) => !isNaN(parseFloat(e)), en = {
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
    this.current = t, this.updatedAt = me.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = op(this.current));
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
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > No)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, No);
    return /* @__PURE__ */ Bl(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function Cc(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function xs(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Cc(n, e) : n;
}
const ap = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, lp = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), cp = {
  type: "keyframes",
  duration: 0.8
}, up = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, dp = (e, { keyframes: t }) => t.length > 2 ? cp : it.has(e) ? e.startsWith("scale") ? lp(t[1]) : ap : up, fp = /* @__PURE__ */ new Set([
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
function hp(e) {
  for (const t in e)
    if (!fp.has(t))
      return !0;
  return !1;
}
const pi = (e, t, n, i = {}, r, o) => (s) => {
  const a = xs(i, e) || {}, l = a.delay || i.delay || 0;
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
  hp(a) || Object.assign(d, dp(e, d)), d.duration && (d.duration = /* @__PURE__ */ Ae(d.duration)), d.repeatDelay && (d.repeatDelay = /* @__PURE__ */ Ae(d.repeatDelay)), d.from !== void 0 && (d.keyframes[0] = d.from);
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
  return a.isSync ? new ei(d) : new ip(d);
}, pp = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function mp(e) {
  const t = pp.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const gp = 4;
function Pc(e, t, n = 1) {
  De(n <= gp, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = mp(e);
  if (!i)
    return;
  const o = window.getComputedStyle(t).getPropertyValue(i);
  if (o) {
    const s = o.trim();
    return es(s) ? parseFloat(s) : s;
  }
  return os(r) ? Pc(r, t, n + 1) : r;
}
function Ao(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function bs(e, t, n, i) {
  if (typeof t == "function") {
    const [r, o] = Ao(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, o] = Ao(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  return t;
}
function bt(e, t, n) {
  const i = e.getProps();
  return bs(i, t, n !== void 0 ? n : i.custom, e);
}
const vs = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...ct
]), Tr = (e) => Array.isArray(e);
function yp(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, tt(n));
}
function xp(e) {
  return Tr(e) ? e[e.length - 1] || 0 : e;
}
function bp(e, t) {
  const n = bt(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...o } = n || {};
  o = { ...o, ...i };
  for (const s in o) {
    const a = xp(o[s]);
    yp(e, s, a);
  }
}
const fe = (e) => !!(e && e.getVelocity);
function vp(e) {
  return !!(fe(e) && e.add);
}
function Sr(e, t) {
  const n = e.getValue("willChange");
  if (vp(n))
    return n.add(t);
  if (!n && Je.WillChange) {
    const i = new Je.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function Tn(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const wp = "framerAppearId", Mc = "data-" + Tn(wp);
function Ec(e) {
  return e.props[Mc];
}
const kp = typeof window < "u";
function Tp({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function Dc(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: o, transitionEnd: s, ...a } = t;
  const l = e.getDefaultTransition();
  o = o ? Cc(o, l) : l;
  const c = o?.reduceMotion, d = o?.skipAnimations;
  i && (o = i);
  const f = [], h = r && e.animationState && e.animationState.getState()[r], m = o?.path;
  m && m.animateVisualElement(e, a, o, n, f);
  for (const p in a) {
    const g = e.getValue(p, e.latestValues[p] ?? null), b = a[p];
    if (b === void 0 || h && Tp(h, p))
      continue;
    const v = {
      delay: n,
      ...xs(o || {}, p)
    };
    d && (v.skipAnimations = !0);
    const w = g.get();
    if (w !== void 0 && !g.isAnimating() && !Array.isArray(b) && b === w && !v.velocity) {
      Y.update(() => g.set(b));
      continue;
    }
    let y = !1;
    if (kp && window.MotionHandoffAnimation) {
      const C = Ec(e);
      if (C) {
        const N = window.MotionHandoffAnimation(C, p, Y);
        N !== null && (v.startTime = N, y = !0);
      }
    }
    Sr(e, p);
    const k = c ?? e.shouldReduceMotion;
    g.start(pi(p, g, b, k && vs.has(p) ? { type: !1 } : v, e, y));
    const E = g.animation;
    E && f.push(E);
  }
  if (s) {
    const p = () => Y.update(() => {
      s && bp(e, s);
    });
    f.length ? Promise.all(f).then(p) : p();
  }
  return f;
}
function Nr(e, t, n = {}) {
  const i = bt(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const o = i ? () => Promise.all(Dc(e, i, n)) : () => Promise.resolve(), s = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: d, staggerDirection: f } = r;
    return Sp(e, t, l, c, d, f, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [o, s] : [s, o];
    return l().then(() => c());
  } else
    return Promise.all([o(), s(n.delay)]);
}
function Sp(e, t, n = 0, i = 0, r = 0, o = 1, s) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(Nr(l, t, {
      ...s,
      delay: n + (typeof i == "function" ? 0 : i) + Ac(e.variantChildren, l, i, r, o)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function Np(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((o) => Nr(e, o, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = Nr(e, t, n);
  else {
    const r = typeof t == "function" ? bt(e, t, n.custom) : t;
    i = Promise.all(Dc(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const Ap = {
  test: (e) => e === "auto",
  parse: (e) => e
}, Cp = (e) => (t) => t.test(e), Pp = [Ht, O, He, Xe, Gf, Hf, Ap], Co = (e) => Pp.find(Cp(e));
function Mp(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || ns(e) : !0;
}
const Ep = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function Dp(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const o = e[i];
    typeof o == "string" && !Ep.has(o) && Zf(o) && (r = e[i]), i++;
  }
  if (r && n)
    for (const o of t)
      e[o] !== r && (e[o] = ps(n, r));
}
class Rc extends ms {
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
      if (typeof f == "string" && (f = f.trim(), os(f))) {
        const h = Pc(f, n.current);
        h !== void 0 && (t[d] = h), d === t.length - 1 && (this.finalKeyframe = f);
      }
    }
    if (this.resolveNoneKeyframes(), !vs.has(i) || t.length !== 2)
      return;
    const [r, o] = t;
    if (typeof r == "number" && typeof o == "number")
      return;
    const s = Co(r), a = Co(o), l = lo(r), c = lo(o);
    if (l !== c && yt[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (s !== a)
      if (bo(s) && bo(a))
        for (let d = 0; d < t.length; d++) {
          const f = t[d];
          typeof f == "string" && (t[d] = parseFloat(f));
        }
      else yt[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || Mp(t[r])) && i.push(r);
    i.length && Dp(t, i, n);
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
const ws = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], ks = [];
function Rp(e) {
  De(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), Lc(e), ks.unshift(e);
}
function Lc(e) {
  wt(ks, e);
}
function Lp(e) {
  return ks.find((t) => t.test(e));
}
function Vc(e, t, n = {}, i) {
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
    d.start(pi(l, d, c, s && vs.has(l) ? { type: !1 } : n, i)), d.animation && r.push(d.animation);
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
function Fc(e, t, n, i, r) {
  return Vc((o) => {
    let s = e.get(t, o);
    if (!s) {
      let a;
      if (!r) {
        const l = n[o];
        a = Vp(l) ?? e.read(t, o, l), De(a !== void 0, `"${o}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      s = tt(a, { owner: r }), e(t, { [o]: s });
    }
    return s;
  }, n, i, r);
}
function Vp(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function Bt(e) {
  return ts(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function Gt(e) {
  return ts(e) && "ownerSVGElement" in e;
}
const nt = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function Ts(e, t, n) {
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
class Fp {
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
function Ss(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((o, s) => {
    const a = i.get(o) ?? new Fp(t);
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
const Ip = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Po = {};
function Op(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let o = 0; o < n.length; o++) {
    const s = n[o], a = i[s].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (s.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (Po[s] || (Po[s] = (Ip[s] || s) + "(")) + nt(a, hr[s]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + nt(r, hr.pathRotation) + ")"), t || "none";
}
const Bp = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), Li = (e, t) => nt(e.get(t)?.get(), Ge[t]), Ns = (e, t, n, i) => {
  let r, o;
  if (it.has(n)) {
    if (n !== "pathRotation") {
      const s = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, s.includes(n) || (s.push(n), s.sort((a, l) => ct.indexOf(a) - ct.indexOf(l)));
    }
    t.get("transform") || (!Bt(e) && !t.get("transformBox") && Ns(e, t, "transformBox", new tn("fill-box")), t.set("transform", new tn("none"), () => {
      e.style.transform = Op(t);
    })), o = t.get("transform");
  } else Bp.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new tn(""), () => {
    const s = Li(t, "originX") ?? "50%", a = Li(t, "originY") ?? "50%", l = Li(t, "originZ") ?? 0;
    e.style.transformOrigin = `${s} ${a} ${l}`;
  }), o = t.get("transformOrigin")) : gs(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = nt(i.get(), Ge[n]);
  };
  return t.set(n, i, r, o);
}, $p = (e) => Bt(e) || Gt(e), Ic = (e, t) => {
  if (it.has(t))
    return yc(e, t);
  const n = getComputedStyle(e), i = gs(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, jp = /* @__PURE__ */ Ss(Ns, {
  test: $p,
  read: Ic
}), zp = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, _p = ct.length;
function Up(e, t, n) {
  let i = "", r = !0;
  for (let s = 0; s < _p; s++) {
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
        const f = zp[a] || a;
        i += `${f}(${d}) `;
      }
      n && (t[a] = d);
    }
  }
  const o = e.pathRotation;
  return o && (r = !1, i += `rotate(${nt(o, Ge.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function As(e, t, n) {
  const { style: i, vars: r, transformOrigin: o } = e;
  let s = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (it.has(l)) {
      s = !0;
      continue;
    } else if (Zl(l)) {
      r[l] = c;
      continue;
    } else {
      const d = nt(c, Ge[l]);
      l.startsWith("origin") ? (a = !0, o[l] = d) : i[l] = d;
    }
  }
  if (t.transform || (s || n ? i.transform = Up(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: d = 0 } = o;
    i.transformOrigin = `${l} ${c} ${d}`;
  }
}
const Wp = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, Hp = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function Gp(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const o = r ? Wp : Hp;
  e[o.offset] = `${-i}`, e[o.array] = `${t} ${n}`;
}
const Cs = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function Oc(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: o = 1,
  pathOffset: s = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, d) {
  if (As(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: f, style: h } = e;
  for (const m of Cs)
    f[m] !== void 0 && (h[m] = f[m], delete f[m]);
  (h.transform || f.transformOrigin) && (h.transformOrigin = f.transformOrigin ?? "50% 50%", delete f.transformOrigin), h.transform && (h.transformBox = d?.transformBox ?? "fill-box", delete f.transformBox), t !== void 0 && (f.x = t), n !== void 0 && (f.y = n), i !== void 0 && (f.scale = i), r !== void 0 && Gp(f, r, o, s, !1);
}
function qp(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const Mo = (e, t, n, i, r = n) => {
  const o = qp(e, r);
  !o && (r.startsWith("data") || r.startsWith("aria")) && (r = Tn(r));
  const s = Ge[n] || Ge[r], a = o ? () => {
    e[r] = nt(i.get(), Ge[n]);
  } : () => {
    const l = nt(i.get(), s);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function Kp(e, t, n, i) {
  return Y.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new tn("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, o = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${o ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const Yp = (e, t, n, i) => n.startsWith("path") ? Kp(e, t, n, i) : n.startsWith("attr") ? Mo(e, t, n, i, Bc(n)) : (n in e.style ? Ns : Mo)(e, t, n, i), Xp = (e, t) => it.has(t) ? Ge[t]?.default || 0 : Cs.includes(t) ? Ic(e, t) : (t = Bc(t), e.getAttribute(Tn(t)) ?? e.getAttribute(t) ?? void 0), Qp = /* @__PURE__ */ Ss(Yp, {
  test: Gt,
  read: Xp
});
function Bc(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function $c({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function Zp({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function Jp(e, t) {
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
  return Ar(e) || jc(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function jc(e) {
  return Eo(e.x) || Eo(e.y);
}
function Eo(e) {
  return e && e !== "0%";
}
function ti(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function Do(e, t, n, i, r) {
  return r !== void 0 && (e = ti(e, r, i)), ti(e, n, i) + t;
}
function Cr(e, t = 0, n = 1, i, r) {
  e.min = Do(e.min, t, n, i, r), e.max = Do(e.max, t, n, i, r);
}
function zc(e, { x: t, y: n }) {
  Cr(e.x, t.translate, t.scale, t.originPoint), Cr(e.y, n.translate, n.scale, n.originPoint);
}
const Ro = 0.999999999999, Lo = 1.0000000000001;
function em(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let o, s;
  for (let a = 0; a < r; a++) {
    o = n[a], s = o.projectionDelta;
    const { visualElement: l } = o.options;
    l && l.props.style && l.props.style.display === "contents" || (i && o.options.layoutScroll && o.scroll && o !== o.root && (_e(e.x, -o.scroll.offset.x), _e(e.y, -o.scroll.offset.y)), s && (t.x *= s.x.scale, t.y *= s.y.scale, zc(e, s)), i && ht(o.latestValues) && zn(e, o.latestValues, o.layout?.layoutBox));
  }
  t.x < Lo && t.x > Ro && (t.x = 1), t.y < Lo && t.y > Ro && (t.y = 1);
}
function _e(e, t) {
  e.min += t, e.max += t;
}
function Vo(e, t, n, i, r = 0.5) {
  const o = X(e.min, e.max, r);
  Cr(e, t, n, o, i);
}
function Fo(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function zn(e, t, n) {
  const i = n ?? e;
  Vo(e.x, Fo(t.x, i.x), t.scaleX, t.scale, t.originX), Vo(e.y, Fo(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function Ps(e, t) {
  return $c(Jp(e.getBoundingClientRect(), t));
}
function tm(e, t, n) {
  const i = Ps(e, n), { scroll: r } = t;
  return r && (_e(i.x, r.offset.x), _e(i.y, r.offset.y)), i;
}
const nm = {}, im = (e) => Gt(e) ? Qp : jp;
class rm {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = Rc;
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
    return Ps(this.current);
  }
  getProps() {
    return nm;
  }
}
function sm(e, t, n, i) {
  if (i)
    return Vc((o) => i.getValue(o, null), t, n, i);
  const r = im(e);
  return Fc(r, e, t, n, new rm(r, e));
}
const om = /* @__PURE__ */ Ss((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => ts(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: Ms } = /* @__PURE__ */ Xl(queueMicrotask, !1), Oe = {
  x: !1,
  y: !1
};
function _c() {
  return Oe.x || Oe.y;
}
function am(e) {
  return e === "x" || e === "y" ? Oe[e] ? null : (Oe[e] = !0, () => {
    Oe[e] = !1;
  }) : Oe.x || Oe.y ? null : (Oe.x = Oe.y = !0, () => {
    Oe.x = Oe.y = !1;
  });
}
function Uc(e, t) {
  const n = Ts(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function lm(e) {
  return !(e.pointerType === "touch" || _c());
}
function cm(e, t, n = {}) {
  const [i, r, o] = Uc(e, n);
  return i.forEach((s) => {
    let a = !1, l = !1, c;
    const d = () => {
      s.removeEventListener("pointerleave", p);
    }, f = (b) => {
      c && (c(b), c = void 0), d();
    }, h = (b) => {
      a = !1, window.removeEventListener("pointerup", h), window.removeEventListener("pointercancel", h), l && (l = !1, f(b));
    }, m = () => {
      a = !0, window.addEventListener("pointerup", h, r), window.addEventListener("pointercancel", h, r);
    }, p = (b) => {
      if (b.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        f(b);
      }
    }, g = (b) => {
      if (!lm(b))
        return;
      l = !1;
      const v = t(s, b);
      typeof v == "function" && (c = v, s.addEventListener("pointerleave", p, r));
    };
    s.addEventListener("pointerenter", g, r), s.addEventListener("pointerdown", m, r);
  }), o;
}
const Wc = (e, t) => t ? e === t ? !0 : Wc(e, t.parentElement) : !1, Es = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, um = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function dm(e) {
  return um.has(e.tagName) || e.isContentEditable === !0;
}
const fm = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function hm(e) {
  return fm.has(e.tagName) || e.isContentEditable === !0;
}
const _n = /* @__PURE__ */ new WeakSet();
function Io(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function Fi(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const pm = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = Io(() => {
    if (_n.has(n))
      return;
    Fi(n, "down");
    const r = Io(() => {
      Fi(n, "up");
    }), o = () => Fi(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", o, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function Oo(e) {
  return Es(e) && !_c();
}
const Bo = /* @__PURE__ */ new WeakSet();
function mm(e, t, n = {}) {
  const [i, r, o] = Uc(e, n), s = (a) => {
    const l = a.currentTarget;
    if (!Oo(a) || Bo.has(a))
      return;
    _n.add(l), n.stopPropagation && Bo.add(a);
    const c = t(l, a), d = { ...r, capture: !0 }, f = (p, g) => {
      window.removeEventListener("pointerup", h, d), window.removeEventListener("pointercancel", m, d), _n.has(l) && _n.delete(l), Oo(p) && typeof c == "function" && c(p, { success: g });
    }, h = (p) => {
      f(p, l === window || l === document || n.useGlobalTarget || Wc(l, p.target));
    }, m = (p) => {
      f(p, !1);
    };
    window.addEventListener("pointerup", h, d), window.addEventListener("pointercancel", m, d);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", s, r), Bt(a) && (a.addEventListener("focus", (c) => pm(c, r)), !dm(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), o;
}
const Un = /* @__PURE__ */ new WeakMap();
let Wn;
const Hc = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : Gt(i) && "getBBox" in i ? i.getBBox()[t] : i[n], gm = /* @__PURE__ */ Hc("inline", "width", "offsetWidth"), ym = /* @__PURE__ */ Hc("block", "height", "offsetHeight");
function xm({ target: e, borderBoxSize: t }) {
  Un.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return gm(e, t);
      },
      get height() {
        return ym(e, t);
      }
    });
  });
}
function bm(e) {
  e.forEach(xm);
}
function vm() {
  typeof ResizeObserver > "u" || (Wn = new ResizeObserver(bm));
}
function wm(e, t) {
  Wn || vm();
  const n = Ts(e);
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
function km() {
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
function Tm(e) {
  return Hn.add(e), Lt || km(), () => {
    Hn.delete(e), !Hn.size && typeof Lt == "function" && (window.removeEventListener("resize", Lt), Lt = void 0);
  };
}
function $o(e, t) {
  return typeof e == "function" ? Tm(e) : wm(e, t);
}
function Sm(e) {
  return Gt(e) && e.tagName === "svg";
}
function Nm(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], o = e[2 + n], s = e[3 + n], a = uc(r, o, s);
  return t ? a(i) : a;
}
const jo = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), Vt = () => ({
  x: jo(),
  y: jo()
}), zo = () => ({ min: 0, max: 0 }), ce = () => ({
  x: zo(),
  y: zo()
}), Gc = /* @__PURE__ */ new WeakMap();
function mi(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function un(e) {
  return typeof e == "string" || Array.isArray(e);
}
const Ds = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], ni = ["initial", ...Ds];
function gi(e) {
  if (mi(e.animate))
    return !0;
  for (let t = 0; t < ni.length; t++)
    if (un(e[ni[t]]))
      return !0;
  return !1;
}
function qc(e) {
  return !!(gi(e) || e.variants);
}
function Am(e, t, n) {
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
const ii = { current: null }, Rs = { current: !1 }, Cm = typeof window < "u";
function Kc() {
  if (Rs.current = !0, !!Cm)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => ii.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      ii.current = !1;
}
const _o = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let ri = {};
function Yc(e) {
  ri = e;
}
function Pm() {
  return ri;
}
class Mm {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = ms, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const m = me.now();
      this.renderScheduledAt < m && (this.renderScheduledAt = m, Y.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: d } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = d, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = o, this.options = l, this.blockInitialAnimation = !!s, this.isControllingVariants = gi(n), this.isVariantNode = qc(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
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
    this.current = t, Gc.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Rs.current || Kc(), this.shouldReduceMotion = ii.current), process.env.NODE_ENV !== "production" && fi(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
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
      const { factory: s, keyframes: a, times: l, ease: c, duration: d } = n.accelerate, f = new Sc({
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
    for (let i = 0; i < _o.length; i++) {
      const r = _o[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const o = "on" + r, s = t[o];
      s && (this.propEventSubscriptions[r] = this.on(r, s));
    }
    this.prevMotionValues = Am(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i != null && (typeof i == "string" && (es(i) || ns(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !Ee.test(i) && Ee.test(n) && (i = ps(t, n))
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
      const o = bs(this.props, n, this.presenceContext?.custom);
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
    Ms.render(this.render);
  }
}
class Xc extends Mm {
  constructor() {
    super(...arguments), this.KeyframeResolver = Rc;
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
function Qc(e, { style: t, vars: n }, i, r) {
  const o = e.style;
  let s;
  for (s in t)
    o[s] = t[s];
  r?.applyProjectionStyles(o, i);
  for (s in n)
    o.setProperty(s, n[s]);
}
function Uo(e, t) {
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
    const n = Uo(e, t.target.x), i = Uo(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, Em = {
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
    applyTo: [...ws]
  },
  borderTopLeftRadius: Kt,
  borderTopRightRadius: Kt,
  borderBottomLeftRadius: Kt,
  borderBottomRightRadius: Kt,
  boxShadow: Em
};
function Zc(e, { layout: t, layoutId: n }) {
  return it.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Pr[e] || e === "opacity");
}
function Ls(e, t, n) {
  const i = e.style, r = t?.style, o = {};
  if (!i)
    return o;
  for (const s in i)
    (fe(i[s]) || r && fe(r[s]) || Zc(s, e) || n?.getValue(s)?.liveStyle !== void 0) && (o[s] = i[s]);
  return o;
}
function Dm(e) {
  return window.getComputedStyle(e);
}
class Rm extends Xc {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = Qc;
  }
  mount(t) {
    De(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (it.has(n))
      return this.projection?.isProjecting ? gr(n) : yc(t, n);
    {
      const i = Dm(t), r = (Zl(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return Ps(t, n);
  }
  build(t, n, i) {
    As(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Ls(t, n, i);
  }
}
const Jc = /* @__PURE__ */ new Set([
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
]), eu = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function Lm(e, t, n, i) {
  Qc(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(Jc.has(r) ? r : Tn(r), t.attrs[r]);
}
function tu(e, t, n) {
  const i = Ls(e, t, n);
  for (const r in e)
    if (fe(e[r]) || fe(t[r])) {
      const o = ct.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[o] = e[r];
    }
  return i;
}
class Vm extends Xc {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = ce;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (it.has(n)) {
      const i = gc(n);
      return i && i.default || 0;
    }
    if (Cs.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = Jc.has(n) ? n : Tn(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return tu(t, n, i);
  }
  build(t, n, i) {
    Oc(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    Lm(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = eu(t.tagName), super.mount(t);
  }
}
const Fm = ni.length;
function nu(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? nu(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < Fm; n++) {
    const i = ni[n], r = e.props[i];
    (un(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function iu(e, t) {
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
const Im = [...Ds].reverse(), Om = Ds.length;
function Bm(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => Np(e, n, i)));
}
function $m(e) {
  let t = Bm(e), n = Wo(), i = !0, r = !1;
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
    const { props: d } = e, f = nu(e.parent) || {}, h = [], m = /* @__PURE__ */ new Set();
    let p = {}, g = 1 / 0;
    for (let v = 0; v < Om; v++) {
      const w = Im[v], y = n[w], k = d[w] !== void 0 ? d[w] : f[w], E = un(k), C = w === c ? y.isActive : null;
      C === !1 && (g = v);
      let N = k === f[w] && k !== d[w] && E;
      if (N && (i || r) && e.manuallyAnimateOnMount && (N = !1), y.protectedKeys = { ...p }, // If it isn't active and hasn't *just* been set as inactive
      !y.isActive && C === null || // If we didn't and don't have any defined prop for this animation type
      !k && !y.prevProp || // Or if the prop doesn't define an animation
      mi(k) || typeof k == "boolean")
        continue;
      if (w === "exit" && y.isActive && C !== !0) {
        y.prevResolvedValues && (p = {
          ...p,
          ...y.prevResolvedValues
        });
        continue;
      }
      const P = jm(y.prevProp, k);
      let D = P || // If we're making this variant active, we want to always make it active
      w === c && y.isActive && !N && E || // If we removed a higher-priority variant (i is in reverse order)
      v > g && E, T = !1;
      const j = Array.isArray(k) ? k : [k];
      let G = j.reduce(o(w), {});
      C === !1 && (G = {});
      const { prevResolvedValues: K = {} } = y, ye = {
        ...K,
        ...G
      }, ae = (H) => {
        D = !0, m.has(H) && (T = !0, m.delete(H)), y.needsAnimating[H] = !0;
        const se = e.getValue(H);
        se && (se.liveStyle = !1);
      };
      for (const H in ye) {
        const se = G[H], J = K[H];
        if (p.hasOwnProperty(H))
          continue;
        let S = !1;
        Tr(se) && Tr(J) ? S = !iu(se, J) || P : S = se !== J, S ? se != null ? ae(H) : m.add(H) : se !== void 0 && m.has(H) ? ae(H) : y.protectedKeys[H] = !0;
      }
      y.prevProp = k, y.prevResolvedValues = G, y.isActive && (p = { ...p, ...G }), (i || r) && e.blockInitialAnimation && (D = !1);
      const xe = N && P;
      D && (!xe || T) && h.push(...j.map((H) => {
        const se = { type: w };
        if (typeof H == "string" && (i || r) && !xe && e.manuallyAnimateOnMount && e.parent) {
          const { parent: J } = e, S = bt(J, H);
          if (J.enteringChildren && S) {
            const { delayChildren: M } = S.transition || {};
            se.delay = Ac(J.enteringChildren, e, M);
          }
        }
        return {
          animation: H,
          options: se
        };
      }));
    }
    if (m.size) {
      const v = {};
      if (typeof d.initial != "boolean") {
        const w = bt(e, Array.isArray(d.initial) ? d.initial[0] : d.initial);
        w && w.transition && (v.transition = w.transition);
      }
      m.forEach((w) => {
        const y = e.getBaseTarget(w), k = e.getValue(w);
        k && (k.liveStyle = !0), v[w] = y ?? null;
      }), h.push({ animation: v });
    }
    let b = !!h.length;
    return i && (d.initial === !1 || d.initial === d.animate) && !e.manuallyAnimateOnMount && (b = !1), i = !1, r = !1, b ? t(h) : Promise.resolve();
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
      n = Wo(), r = !0;
    }
  };
}
function jm(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !iu(t, e) : !1;
}
function dt(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function Wo() {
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
function Ho(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const ru = 1e-4, zm = 1 - ru, _m = 1 + ru, su = 0.01, Um = 0 - su, Wm = 0 + su;
function we(e) {
  return e.max - e.min;
}
function Hm(e, t, n) {
  return Math.abs(e - t) <= n;
}
function Go(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = X(t.min, t.max, e.origin), e.scale = we(n) / we(t), e.translate = X(n.min, n.max, e.origin) - e.originPoint, (e.scale >= zm && e.scale <= _m || isNaN(e.scale)) && (e.scale = 1), (e.translate >= Um && e.translate <= Wm || isNaN(e.translate)) && (e.translate = 0);
}
function nn(e, t, n, i) {
  Go(e.x, t.x, n.x, i ? i.originX : void 0), Go(e.y, t.y, n.y, i ? i.originY : void 0);
}
function qo(e, t, n, i = 0) {
  const r = i ? X(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + we(t);
}
function Gm(e, t, n, i) {
  qo(e.x, t.x, n.x, i?.x), qo(e.y, t.y, n.y, i?.y);
}
function Ko(e, t, n, i = 0) {
  const r = i ? X(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + we(t);
}
function si(e, t, n, i) {
  Ko(e.x, t.x, n.x, i?.x), Ko(e.y, t.y, n.y, i?.y);
}
function Yo(e, t, n, i, r) {
  return e -= t, e = ti(e, 1 / n, i), r !== void 0 && (e = ti(e, 1 / r, i)), e;
}
function qm(e, t = 0, n = 1, i = 0.5, r, o = e, s = e) {
  if (He.test(t) && (t = parseFloat(t), t = X(s.min, s.max, t / 100) - s.min), typeof t != "number")
    return;
  let a = X(o.min, o.max, i);
  e === o && (a -= t), e.min = Yo(e.min, t, n, a, r), e.max = Yo(e.max, t, n, a, r);
}
function Xo(e, t, [n, i, r], o, s) {
  qm(e, t[n], t[i], t[r], t.scale, o, s);
}
const Km = ["x", "scaleX", "originX"], Ym = ["y", "scaleY", "originY"];
function Qo(e, t, n, i) {
  Xo(e.x, t, Km, n ? n.x : void 0, i ? i.x : void 0), Xo(e.y, t, Ym, n ? n.y : void 0, i ? i.y : void 0);
}
function Zo(e) {
  return e.translate === 0 && e.scale === 1;
}
function ou(e) {
  return Zo(e.x) && Zo(e.y);
}
function Jo(e, t) {
  return e.min === t.min && e.max === t.max;
}
function Xm(e, t) {
  return Jo(e.x, t.x) && Jo(e.y, t.y);
}
function ea(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function au(e, t) {
  return ea(e.x, t.x) && ea(e.y, t.y);
}
function ta(e) {
  return we(e.x) / we(e.y);
}
function na(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function ze(e) {
  return [e("x"), e("y")];
}
function Qm(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, o = e.y.translate / t.y, s = n?.z || 0;
  if ((r || o || s) && (i = `translate3d(${r}px, ${o}px, ${s}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: d, pathRotation: f, rotateX: h, rotateY: m, skewX: p, skewY: g } = n;
    c && (i = `perspective(${c}px) ${i}`), d && (i += `rotate(${d}deg) `), f && (i += `rotate(${f}deg) `), h && (i += `rotateX(${h}deg) `), m && (i += `rotateY(${m}deg) `), p && (i += `skewX(${p}deg) `), g && (i += `skewY(${g}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const Zm = ws.length, ia = (e) => typeof e == "string" ? parseFloat(e) : e, ra = (e) => typeof e == "number" || O.test(e);
function Jm(e, t, n, i, r, o) {
  r ? (e.opacity = X(0, n.opacity ?? 1, eg(i)), e.opacityExit = X(t.opacity ?? 1, 0, tg(i))) : o && (e.opacity = X(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let s = 0; s < Zm; s++) {
    const a = ws[s];
    let l = sa(t, a), c = sa(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || ra(l) === ra(c) ? (e[a] = Math.max(X(ia(l), ia(c), i), 0), (He.test(c) || He.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = X(t.rotate || 0, n.rotate || 0, i));
}
function sa(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const eg = /* @__PURE__ */ lu(0, 0.5, Wl), tg = /* @__PURE__ */ lu(0.5, 0.95, Be);
function lu(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ zt(e, t, i));
}
function cu(e, t, n) {
  const i = fe(e) ? e : tt(e);
  return i.start(pi("", i, t, n)), i.animation;
}
function dn(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const ng = (e, t) => e.depth - t.depth;
class ig {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    Jr(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    wt(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(ng), this.isDirty = !1, this.children.forEach(t);
  }
}
function rg(e, t) {
  const n = me.now(), i = ({ timestamp: r }) => {
    const o = r - n;
    o >= t && (et(i), e(o - t));
  };
  return Y.setup(i, !0), () => et(i);
}
function Gn(e) {
  return fe(e) ? e.get() : e;
}
class sg {
  constructor() {
    this.members = [];
  }
  add(t) {
    Jr(this.members, t);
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
}, Ii = ["", "X", "Y", "Z"], og = 1e3;
let ag = 0;
function Oi(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function uu(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = Ec(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: o } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", Y, !(r || o));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && uu(i);
}
function du({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(s = {}, a = t?.()) {
      this.id = ag++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(ug), this.nodes.forEach(gg), this.nodes.forEach(yg), this.nodes.forEach(dg);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = s, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new ig());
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
      this.isSVG = Gt(s) && !Sm(s), this.instance = s;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(s), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let d, f = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        Y.read(() => {
          f = window.innerWidth;
        }), e(s, () => {
          const m = window.innerWidth;
          m !== f && (f = m, this.root.updateBlockedByResize = !0, d && d(), d = rg(h, 250), qn.hasAnimatedSinceResize && (qn.hasAnimatedSinceResize = !1, this.nodes.forEach(la)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: d, hasLayoutChanged: f, hasRelativeLayoutChanged: h, layout: m }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const p = this.options.transition || c.getDefaultTransition() || kg, { onLayoutAnimationStart: g, onLayoutAnimationComplete: b } = c.getProps(), v = !this.targetLayout || !au(this.targetLayout, m), w = !f && h;
        if (this.options.layoutRoot || this.resumeFrom || w || f && (v || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const y = {
            ...xs(p, "layout"),
            onPlay: g,
            onComplete: b
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (y.delay = 0, y.type = !1), this.startAnimation(y), this.setAnimationOrigin(d, w, y.path);
        } else
          f || la(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(xg), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && uu(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(hg), this.nodes.forEach(oa);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(aa);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(pg), this.nodes.forEach(mg), this.nodes.forEach(lg), this.nodes.forEach(cg)) : this.nodes.forEach(aa), this.clearAllSnapshots();
      const a = me.now();
      ue.delta = $e(0, 1e3 / 60, a - ue.timestamp), ue.timestamp = a, ue.isProcessing = !0, Ci.update.process(ue), Ci.preRender.process(ue), Ci.render.process(ue), ue.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Ms.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(fg), this.sharedNodes.forEach(bg);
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
      const s = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !ou(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, d = c !== this.prevTransformTemplateValue;
      s && this.instance && (a || ht(this.latestValues) || d) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(s = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return s && (l = this.removeTransform(l)), Tg(l), {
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
      if (!(this.scroll?.wasRoot || this.path.some(Sg))) {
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
        c.instance && (Ar(c.latestValues) && c.updateSnapshot(), d = ce(), Ie(d, c.measurePageBox())), Qo(a, c.latestValues, c.snapshot?.layoutBox, d);
      }
      return ht(this.latestValues) && Qo(a, this.latestValues), a;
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
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = ce(), this.targetWithTransforms = ce()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), Gm(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : Ie(this.target, this.layout.layoutBox), zc(this.target, this.targetDelta)) : Ie(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Ar(this.parent.latestValues) || jc(this.parent.latestValues)))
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
      em(this.layoutCorrected, this.treeScale, this.path, a), s.layout && !s.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (s.target = s.layout.layoutBox, s.targetWithTransforms = ce());
      const { target: m } = s;
      if (!m) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (Ho(this.prevProjectionDelta.x, this.projectionDelta.x), Ho(this.prevProjectionDelta.y, this.projectionDelta.y)), nn(this.projectionDelta, this.layoutCorrected, m, this.latestValues), (this.treeScale.x !== f || this.treeScale.y !== h || !na(this.projectionDelta.x, this.prevProjectionDelta.x) || !na(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", m));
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
      const m = ce(), p = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, b = p !== g, v = this.getStack(), w = !v || v.members.length <= 1, y = !!(b && !w && this.options.crossfade === !0 && !this.path.some(wg));
      this.animationProgress = 0;
      let k;
      const E = l?.interpolateProjection(s);
      this.mixTargetDelta = (C) => {
        const N = C / 1e3, P = E?.(N);
        P ? (h.x.translate = P.x, h.x.scale = X(s.x.scale, 1, N), h.x.origin = s.x.origin, h.x.originPoint = s.x.originPoint, h.y.translate = P.y, h.y.scale = X(s.y.scale, 1, N), h.y.origin = s.y.origin, h.y.originPoint = s.y.originPoint) : (ca(h.x, s.x, N), ca(h.y, s.y, N)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (si(m, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), vg(this.relativeTarget, this.relativeTargetOrigin, m, N), k && Xm(this.relativeTarget, k) && (this.isProjectionDirty = !1), k || (k = ce()), Ie(k, this.relativeTarget)), b && (this.animationValues = f, Jm(f, d, this.latestValues, N, y, w)), P && P.rotate !== void 0 && (this.animationValues || (this.animationValues = f), this.animationValues.pathRotation = P.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = N;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(s) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (et(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = Y.update(() => {
        qn.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = tt(0)), this.motionValue.jump(0, !1), this.currentAnimation = cu(this.motionValue, [0, 1e3], {
          ...s,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), s.onUpdate && s.onUpdate(a);
          },
          onComplete: () => {
            s.onComplete && s.onComplete(), this.completeAnimation();
          }
        }), Ah(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const s = this.getStack();
      s && s.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(og), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const s = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = s;
      let { target: d } = s;
      if (!(!a || !d || !l)) {
        if (this !== s && this.layout && l && fu(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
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
      this.sharedNodes.has(s) || this.sharedNodes.set(s, new sg()), this.sharedNodes.get(s).add(a);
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
      let f = Qm(this.projectionDeltaWithTransform, this.treeScale, d);
      l && (f = l(d, f)), s.transform = f;
      const { x: h, y: m } = this.projectionDelta;
      s.transformOrigin = `${h.origin * 100}% ${m.origin * 100}% 0`, c.animationValues ? s.opacity = c === this ? d.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : d.opacityExit : s.opacity = c === this ? d.opacity !== void 0 ? d.opacity : "" : d.opacityExit !== void 0 ? d.opacityExit : 0;
      for (const p in Pr) {
        if (d[p] === void 0)
          continue;
        const { correct: g, applyTo: b, isCSSVariable: v } = Pr[p], w = f === "none" ? d[p] : g(d[p], c);
        if (b) {
          const y = b.length;
          for (let k = 0; k < y; k++)
            s[b[k]] = w;
        } else
          v ? this.options.visualElement.renderState.vars[p] = w : s[p] = w;
      }
      this.options.layoutId && (s.pointerEvents = c === this ? Gn(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((s) => s.currentAnimation?.stop()), this.root.nodes.forEach(oa), this.root.sharedNodes.clear();
    }
  };
}
function lg(e) {
  e.updateLayout();
}
function cg(e) {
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
    } else fu(r, t.layoutBox, n) && ze((d) => {
      const f = o ? t.measuredBox[d] : t.layoutBox[d], h = we(n[d]);
      f.max = f.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[d].max = e.relativeTarget[d].min + h);
    });
    const s = Vt();
    nn(s, n, t.layoutBox);
    const a = Vt();
    o ? nn(a, e.applyTransform(i, !0), t.measuredBox) : nn(a, n, t.layoutBox);
    const l = !ou(s);
    let c = !1;
    if (!e.resumeFrom) {
      const d = e.getClosestProjectingParent();
      if (d && !d.resumeFrom) {
        const { snapshot: f, layout: h } = d;
        if (f && h) {
          const m = e.options.layoutAnchor || void 0, p = ce();
          si(p, t.layoutBox, f.layoutBox, m);
          const g = ce();
          si(g, n, h.layoutBox, m), au(p, g) || (c = !0), d.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = p, e.relativeParent = d);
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
function ug(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function dg(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function fg(e) {
  e.clearSnapshot();
}
function oa(e) {
  e.clearMeasurements();
}
function hg(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function aa(e) {
  e.isLayoutDirty = !1;
}
function pg(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function mg(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function la(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function gg(e) {
  e.resolveTargetDelta();
}
function yg(e) {
  e.calcProjection();
}
function xg(e) {
  e.resetSkewAndRotation();
}
function bg(e) {
  e.removeLeadSnapshot();
}
function ca(e, t, n) {
  e.translate = X(t.translate, 0, n), e.scale = X(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function ua(e, t, n, i) {
  e.min = X(t.min, n.min, i), e.max = X(t.max, n.max, i);
}
function vg(e, t, n, i) {
  ua(e.x, t.x, n.x, i), ua(e.y, t.y, n.y, i);
}
function wg(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const kg = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, da = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), fa = da("applewebkit/") && !da("chrome/") ? Math.round : Be;
function ha(e) {
  e.min = fa(e.min), e.max = fa(e.max);
}
function Tg(e) {
  ha(e.x), ha(e.y);
}
function fu(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !Hm(ta(t), ta(n), 0.2);
}
function Sg(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const Ng = du({
  attachResizeListener: (e, t) => dn(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), Bi = {
  current: void 0
}, hu = du({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!Bi.current) {
      const e = new Ng({});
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
function pa(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function Ag(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const o = pa(r, t);
      return !n && typeof o == "function" && (n = !0), o;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const o = i[r];
          typeof o == "function" ? o() : pa(e[r], null);
        }
      };
  };
}
function Cg(...e) {
  return di.useCallback(Ag(...e), e);
}
class Pg extends di.Component {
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
function Mg({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: o }) {
  const s = Re(), a = L(null), l = L({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = pe(yi), d = o !== !1 ? e.props?.ref ?? e?.ref : void 0, f = Cg(a, d);
  return zr(() => {
    const { width: h, height: m, top: p, left: g, right: b, bottom: v, direction: w } = l.current;
    if (t || o === !1 || !a.current || !h || !m)
      return;
    const y = w === "rtl", k = n === "left" ? y ? `right: ${b}` : `left: ${g}` : y ? `left: ${g}` : `right: ${b}`, E = i === "bottom" ? `bottom: ${v}` : `top: ${p}`;
    a.current.dataset.motionPopId = s;
    const C = document.createElement("style");
    c && (C.nonce = c);
    const N = r ?? document.head;
    return N.appendChild(C), C.sheet && C.sheet.insertRule(`
          [data-motion-pop-id="${s}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${m}px !important;
            ${k}px !important;
            ${E}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), N.contains(C) && N.removeChild(C);
    };
  }, [t]), u(Pg, { isPresent: t, childRef: a, sizeRef: l, pop: o, children: o === !1 ? e : di.cloneElement(e, { ref: f }) });
}
const Eg = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: o, mode: s, anchorX: a, anchorY: l, root: c }) => {
  const d = xn(Dg), f = Re(), h = L(n), m = L(i);
  on(() => {
    h.current = n, m.current = i;
  });
  let p = !0, g = le(() => (p = !1, {
    id: f,
    initial: t,
    isPresent: n,
    custom: r,
    onExitComplete: (b) => {
      d.set(b, !0);
      for (const v of d.values())
        if (!v)
          return;
      i && i();
    },
    register: (b) => (d.set(b, !1), () => {
      d.delete(b), !h.current && !d.size && m.current?.();
    })
  }), [n, d, i]);
  return o && p && (g = { ...g }), le(() => {
    d.forEach((b, v) => d.set(v, !1));
  }, [n]), di.useEffect(() => {
    !n && !d.size && i && i();
  }, [n]), e = u(Mg, { pop: s === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), u(bn.Provider, { value: g, children: e });
};
function Dg() {
  return /* @__PURE__ */ new Map();
}
function pu(e = !0) {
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
function Rg() {
  return Lg(pe(bn));
}
function Lg(e) {
  return e === null ? !0 : e.isPresent;
}
const En = (e) => e.key || "";
function ma(e) {
  const t = [];
  return Bd.forEach(e, (n) => {
    $d(n) && t.push(n);
  }), t;
}
const ge = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: o = "sync", propagate: s = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [d, f] = pu(s), h = le(() => ma(e), [e]), m = s && !d ? [] : h.map(En), p = L(!0), g = L(h), b = xn(() => /* @__PURE__ */ new Map()), v = L(/* @__PURE__ */ new Set()), [w, y] = F(h), [k, E] = F(h);
  on(() => {
    s && !d && !k.length && f?.();
  }, [d, s, k.length, f]), on(() => {
    p.current = !1, g.current = h;
    for (let P = 0; P < k.length; P++) {
      const D = En(k[P]);
      m.includes(D) ? (b.delete(D), v.current.delete(D)) : b.get(D) !== !0 && b.set(D, !1);
    }
  }, [k, m.length, m.join("-")]);
  const C = [];
  if (h !== w) {
    let P = [...h], D = 0;
    for (const T of k) {
      const j = m.indexOf(En(T));
      j === -1 ? (P.splice(D++, 0, T), C.push(T)) : D = j + C.length + 1;
    }
    return o === "wait" && C.length && (P = C), E(ma(P)), y(h), null;
  }
  process.env.NODE_ENV !== "production" && o === "wait" && k.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: N } = pe(Zr);
  return u(W, { children: k.map((P) => {
    const D = En(P), T = s && !d ? !1 : h === k || m.includes(D), j = () => {
      if (v.current.has(D))
        return;
      if (b.has(D))
        v.current.add(D), b.set(D, !0);
      else
        return;
      let G = !0;
      b.forEach((K) => {
        K || (G = !1);
      }), G && (N?.(), E(g.current), s && f?.(), i && i());
    };
    return u(Eg, { isPresent: T, initial: !p.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: o, root: c, onExitComplete: T ? void 0 : j, anchorX: a, anchorY: l, children: P }, D);
  }) });
}, mu = Ut({ strict: !1 }), ga = {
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
let ya = !1;
function Vg() {
  if (ya)
    return;
  const e = {};
  for (const t in ga)
    e[t] = {
      isEnabled: (n) => ga[t].some((i) => !!n[i])
    };
  Yc(e), ya = !0;
}
function gu() {
  return Vg(), Pm();
}
function Fg(e) {
  const t = gu();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  Yc(t);
}
const xi = /* @__PURE__ */ Ut({});
function Ig(e, t) {
  if (gi(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || un(n) ? n : void 0,
      animate: un(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function Og(e) {
  const { initial: t, animate: n } = Ig(e, pe(xi));
  return le(() => ({ initial: t, animate: n }), [xa(t), xa(n)]);
}
function xa(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const Vs = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function yu(e, t, n) {
  for (const i in t)
    !fe(t[i]) && !Zc(i, n) && (e[i] = t[i]);
}
function Bg({ transformTemplate: e }, t) {
  return le(() => {
    const n = Vs();
    return As(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function $g(e, t) {
  const n = e.style || {}, i = {};
  return yu(i, n, e), Object.assign(i, Bg(e, t)), i;
}
function jg(e, t) {
  const n = {}, i = $g(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const xu = () => ({
  ...Vs(),
  attrs: {}
});
function zg(e, t, n, i) {
  const r = le(() => {
    const o = xu();
    return Oc(o, t, eu(i), e.transformTemplate, e.style), {
      ...o.attrs,
      style: { ...o.style }
    };
  }, [t]);
  if (e.style) {
    const o = {};
    yu(o, e.style, e), r.style = { ...o, ...r.style };
  }
  return r;
}
const _g = /* @__PURE__ */ new Set([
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
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || _g.has(e);
}
function Ug(e, t) {
  return e.startsWith("on") ? !oi(e) : t?.(e) ?? !oi(e);
}
function Wg(e, t, n, i) {
  const r = {};
  for (const o in e)
    o === "values" && typeof e.values == "object" || fe(e[o]) || (Ug(o, i) || n === !0 && oi(o) || !t && !oi(o) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && o.startsWith("onDrag")) && (r[o] = e[o]);
  return r;
}
const Hg = [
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
function Fs(e) {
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
      !!(Hg.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function Gg(e, t, n, { latestValues: i }, r, o = !1, s, a) {
  const c = (s ?? Fs(e) ? zg : jg)(t, i, r, e), d = Wg(t, typeof e == "string", o, a), f = e !== _r ? { ...d, ...c, ref: n } : {}, { children: h } = t, m = le(() => fe(h) ? h.get() : h, [h]);
  return jd(e, {
    ...f,
    children: m
  });
}
function qg({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: Kg(n, i, r, e),
    renderState: t()
  };
}
function Kg(e, t, n, i) {
  const r = {}, o = i(e, {});
  for (const h in o)
    r[h] = Gn(o[h]);
  let { initial: s, animate: a } = e;
  const l = gi(e), c = qc(e);
  t && c && !l && e.inherit !== !1 && (s === void 0 && (s = t.initial), a === void 0 && (a = t.animate));
  let d = n ? n.initial === !1 : !1;
  d = d || s === !1;
  const f = d ? a : s;
  if (f && typeof f != "boolean" && !mi(f)) {
    const h = Array.isArray(f) ? f : [f];
    for (let m = 0; m < h.length; m++) {
      const p = bs(e, h[m]);
      if (p) {
        const { transitionEnd: g, transition: b, ...v } = p;
        for (const w in v) {
          let y = v[w];
          if (Array.isArray(y)) {
            const k = d ? y.length - 1 : 0;
            y = y[k];
          }
          y !== null && (r[w] = y);
        }
        for (const w in g)
          r[w] = g[w];
      }
    }
  }
  return r;
}
const bu = (e) => (t, n) => {
  const i = pe(xi), r = pe(bn), o = () => qg(e, t, i, r);
  return n ? o() : xn(o);
}, Yg = /* @__PURE__ */ bu({
  scrapeMotionValuesFromProps: Ls,
  createRenderState: Vs
}), Xg = /* @__PURE__ */ bu({
  scrapeMotionValuesFromProps: tu,
  createRenderState: xu
}), Qg = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function Zg(e, t, n) {
  const i = L(n);
  zr(() => {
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
const vu = Ut({});
function Pt(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function Jg(e, t, n, i, r, o) {
  const { visualElement: s } = pe(xi), a = pe(mu), l = pe(bn), c = pe(yi), d = c.reducedMotion, f = c.skipAnimations, h = L(null), m = L(!1);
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
  const p = h.current, g = pe(vu);
  p && !p.projection && r && (p.type === "html" || p.type === "svg") && e0(h.current, n, r, g);
  const b = L(!1);
  zr(() => {
    p && b.current && p.update(n, l);
  });
  const v = n[Mc], w = L(!!v && typeof window < "u" && !window.MotionHandoffIsComplete?.(v) && window.MotionHasOptimisedAnimation?.(v));
  return on(() => {
    m.current = !0, p && (b.current = !0, window.MotionIsMounted = !0, p.updateFeatures(), p.scheduleRenderMicrotask(), w.current && p.animationState && p.animationState.animateChanges());
  }), B(() => {
    p && (!w.current && p.animationState && p.animationState.animateChanges(), w.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(v);
    }), w.current = !1), p.enteringChildren = void 0);
  }), p;
}
function e0(e, t, n, i) {
  const { layoutId: r, layout: o, drag: s, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: d, layoutCrossfade: f } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : wu(e.parent)), e.projection.setOptions({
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
function wu(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : wu(e.parent);
}
function $i(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && Fg(i);
  const o = n ? n === "svg" : Fs(e), s = o ? Xg : Yg;
  function a(c, d) {
    let f;
    const h = {
      ...pe(yi),
      ...c,
      layoutId: t0(c)
    }, { isStatic: m, isValidProp: p } = h, g = Og(c), b = s(c, m);
    if (!m && typeof window < "u") {
      n0(h, i);
      const v = i0(h);
      f = v.MeasureLayout, g.visualElement = Jg(e, b, h, r, v.ProjectionNode, o);
    }
    return x(xi.Provider, { value: g, children: [f && g.visualElement ? u(f, { visualElement: g.visualElement, ...h }) : null, Gg(e, c, Zg(b, g.visualElement, d), b, m, t, o, p)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = Ur(a);
  return l[Qg] = e, l;
}
function t0({ layoutId: e }) {
  const t = pe(Zr).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function n0(e, t) {
  const n = pe(mu).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? Tt(!1, i, "lazy-strict-mode") : De(!1, i, "lazy-strict-mode");
  }
}
function i0(e) {
  const t = gu(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function r0(e, t) {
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
const s0 = (e, t) => t.isSVG ?? Fs(e) ? new Vm(t) : new Rm(t, {
  allowProjection: e !== _r
});
class o0 extends ut {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = $m(t));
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
let a0 = 0;
class l0 extends ut {
  constructor() {
    super(...arguments), this.id = a0++, this.isExitComplete = !1;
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
const c0 = {
  animation: {
    Feature: o0
  },
  exit: {
    Feature: l0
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
const u0 = (e) => (t) => Es(t) && e(t, Sn(t));
function rn(e, t, n, i) {
  return dn(e, t, u0(n), i);
}
const ku = ({ current: e }) => e ? e.ownerDocument.defaultView : null, ba = (e, t) => Math.abs(e - t);
function d0(e, t) {
  const n = ba(e.x, t.x), i = ba(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const va = /* @__PURE__ */ new Set(["auto", "scroll"]);
class Tu {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: o = !1, distanceThreshold: s = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (p) => {
      this.handleScroll(p.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = Dn(this.lastRawMoveEventInfo, this.transformPagePoint));
      const p = ji(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, b = d0(p.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !b)
        return;
      const { point: v } = p, { timestamp: w } = ue;
      this.history.push({ ...v, timestamp: w });
      const { onStart: y, onMove: k } = this.handlers;
      g || (y && y(this.lastMoveEvent, p), this.startEvent = this.lastMoveEvent), k && k(this.lastMoveEvent, p);
    }, this.handlePointerMove = (p, g) => {
      this.lastMoveEvent = p, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = Dn(g, this.transformPagePoint), Y.update(this.updatePoint, !0);
    }, this.handlePointerUp = (p, g) => {
      this.end();
      const { onEnd: b, onSessionEnd: v, resumeAnimation: w } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && w && w(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const y = ji(p.type === "pointercancel" ? this.lastMoveEventInfo : Dn(g, this.transformPagePoint), this.history);
      this.startEvent && b && b(p, y), v && v(p, y);
    }, !Es(t))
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
      (va.has(i.overflowX) || va.has(i.overflowY)) && this.scrollPositions.set(n, {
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
function wa(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function ji({ point: e }, t) {
  return {
    point: e,
    delta: wa(e, Su(t)),
    offset: wa(e, f0(t)),
    velocity: h0(t, 0.1)
  };
}
function f0(e) {
  return e[0];
}
function Su(e) {
  return e[e.length - 1];
}
function h0(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = Su(e);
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
function p0(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? X(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? X(n, e, i.max) : Math.min(e, n)), e;
}
function ka(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function m0(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: ka(e.x, n, r),
    y: ka(e.y, t, i)
  };
}
function Ta(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function g0(e, t) {
  return {
    x: Ta(e.x, t.x),
    y: Ta(e.y, t.y)
  };
}
function y0(e, t) {
  let n = 0.5;
  const i = we(e), r = we(t);
  return r > i ? n = /* @__PURE__ */ zt(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ zt(e.min, e.max - r, t.min)), $e(0, 1, n);
}
function x0(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Er = 0.35;
function b0(e = Er) {
  return e === !1 ? e = 0 : e === !0 && (e = Er), {
    x: Sa(e, "left", "right"),
    y: Sa(e, "top", "bottom")
  };
}
function Sa(e, t, n) {
  return {
    min: Na(e, t),
    max: Na(e, n)
  };
}
function Na(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const v0 = /* @__PURE__ */ new WeakMap();
class w0 {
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
      if (m && !p && (this.openDragLock && this.openDragLock(), this.openDragLock = am(m), !this.openDragLock))
        return;
      this.latestPointerEvent = f, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), ze((v) => {
        let w = this.getAxisMotionValue(v).get() || 0;
        if (He.test(w)) {
          const { projection: y } = this.visualElement;
          if (y && y.layout) {
            const k = y.layout.layoutBox[v];
            k && (w = we(k) * (parseFloat(w) / 100));
          }
        }
        this.originPoint[v] = w;
      }), g && Y.update(() => g(f, h), !1, !0), Sr(this.visualElement, "transform");
      const { animationState: b } = this.visualElement;
      b && b.setActive("whileDrag", !0);
    }, a = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h;
      const { dragPropagation: m, dragDirectionLock: p, onDirectionLock: g, onDrag: b } = this.getProps();
      if (!m && !this.openDragLock)
        return;
      const { offset: v } = h;
      if (p && this.currentDirection === null) {
        this.currentDirection = T0(v), this.currentDirection !== null && g && g(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, v), this.updateAxis("y", h.point, v), this.visualElement.render(), b && Y.update(() => b(f, h), !1, !0);
    }, l = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h, this.stop(f, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: f } = this.getProps();
      (f || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: d } = this.getProps();
    this.panSession = new Tu(t, {
      onSessionStart: o,
      onStart: s,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: d,
      distanceThreshold: i,
      contextWindow: ku(this.visualElement),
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
    this.constraints && this.constraints[t] && (s = p0(s, this.constraints[t], this.elastic[t])), o.set(s);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && Pt(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = m0(i.layoutBox, t) : this.constraints = !1, this.elastic = b0(n), r !== this.constraints && !Pt(t) && i && this.constraints && !this.hasMutatedConstraints && ze((o) => {
      this.constraints !== !1 && this.getAxisMotionValue(o) && (this.constraints[o] = x0(i.layoutBox[o], this.constraints[o]));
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
    const o = tm(i, r.root, this.visualElement.getTransformPagePoint());
    let s = g0(r.layout.layoutBox, o);
    if (n) {
      const a = n(Zp(s));
      this.hasMutatedConstraints = !!a, a && (s = $c(a));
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
        r[s] = y0({ min: l, max: l }, this.constraints[s]);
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
    v0.set(this.visualElement, this);
    const t = this.visualElement.current, n = rn(t, "pointerdown", (c) => {
      const { drag: d, dragListener: f = !0 } = this.getProps(), h = c.target, m = h !== t && hm(h);
      d && f && !m && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      Pt(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = k0(t, c.current, () => this.scalePositionWithinConstraints())));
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
function Aa(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function k0(e, t, n) {
  const i = $o(e, Aa(n)), r = $o(t, Aa(n));
  return () => {
    i(), r();
  };
}
function Rn(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function T0(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class S0 extends ut {
  constructor(t) {
    super(t), this.removeGroupControls = Be, this.removeListeners = Be, this.controls = new w0(t);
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
class N0 extends ut {
  constructor() {
    super(...arguments), this.removePointerDownListener = Be;
  }
  onPointerDown(t) {
    this.session = new Tu(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: ku(this.node)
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
class A0 extends zd {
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
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), Ms.postRender(() => {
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
function Nu(e) {
  const [t, n] = pu(), i = pe(Zr);
  return u(A0, { ...e, layoutGroup: i, switchLayoutGroup: pe(vu), isPresent: t, safeToRemove: n });
}
const C0 = {
  pan: {
    Feature: N0
  },
  drag: {
    Feature: S0,
    ProjectionNode: hu,
    MeasureLayout: Nu
  }
};
function Ca(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, o = i[r];
  o && Y.postRender(() => o(t, Sn(t)));
}
class P0 extends ut {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = cm(t, (n, i) => (Ca(this.node, i, "Start"), (r) => Ca(this.node, r, "End"))));
  }
  unmount() {
  }
}
class M0 extends ut {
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
function Pa(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), o = i[r];
  o && Y.postRender(() => o(t, Sn(t)));
}
class E0 extends ut {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = mm(t, (r, o) => (Pa(this.node, o, "Start"), (s, { success: a }) => Pa(this.node, s, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Dr = /* @__PURE__ */ new WeakMap(), Ui = /* @__PURE__ */ new WeakMap(), D0 = (e) => {
  const t = Dr.get(e.target);
  t && t(e);
}, R0 = (e) => {
  e.forEach(D0);
};
function L0({ root: e, ...t }) {
  const n = e || document;
  Ui.has(n) || Ui.set(n, {});
  const i = Ui.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(R0, { root: e, ...t })), i[r];
}
function V0(e, t, n) {
  const i = L0(t);
  return Dr.set(e, n), i.observe(e), () => {
    Dr.delete(e), i.unobserve(e);
  };
}
const F0 = {
  some: 0,
  all: 1
};
class I0 extends ut {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: o } = t, s = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : F0[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, o && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: d, onViewportLeave: f } = this.node.getProps(), h = c ? d : f;
      h && h(l);
    };
    this.stopObserver = V0(this.node.current, s, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(O0(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function O0({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const B0 = {
  inView: {
    Feature: I0
  },
  tap: {
    Feature: E0
  },
  focus: {
    Feature: M0
  },
  hover: {
    Feature: P0
  }
}, $0 = {
  layout: {
    ProjectionNode: hu,
    MeasureLayout: Nu
  }
}, j0 = {
  ...c0,
  ...B0,
  ...C0,
  ...$0
}, z0 = /* @__PURE__ */ r0(j0, s0);
function Au(e) {
  const t = xn(() => tt(e)), { isStatic: n } = pe(yi);
  if (n) {
    const [, i] = F(e);
    B(() => t.on("change", i), []);
  }
  return t;
}
function Cu(e, t) {
  const n = Au(t()), i = () => n.set(t());
  return i(), on(() => {
    const r = () => Y.preRender(i, !1, !0), o = e.map((s) => s.on("change", r));
    return () => {
      o.forEach((s) => s()), et(i);
    };
  }), n;
}
function _0(e) {
  en.current = [], e();
  const t = Cu(en.current, e);
  return en.current = void 0, t;
}
function U0(e, t, n, i) {
  if (typeof e == "function")
    return _0(e);
  const o = typeof t == "function" ? t : Nm(t, n, i), s = Array.isArray(e) ? Ma(e, o) : Ma([e], ([l]) => o(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (s.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), s;
}
function Ma(e, t) {
  const n = xn(() => []);
  return Cu(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function re() {
  !Rs.current && Kc();
  const [e] = F(ii.current);
  return process.env.NODE_ENV !== "production" && fi(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function Is(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function Pu(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && Is(t) ? Ts(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function W0(e, t, n) {
  return e * (t + 1) + n * t;
}
function Ea(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function H0(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (wt(e, r), i--);
  }
}
function G0(e, t, n, i, r, o) {
  H0(e, r, o);
  for (let s = 0; s < t.length; s++)
    e.push({
      value: t[s],
      at: X(r, o, i[s]),
      easing: /* @__PURE__ */ Kl(n, s)
    });
}
function q0(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function K0(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const Y0 = "easeInOut", Wi = 20;
function X0(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const o = t.duration || 0.3, s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let d = 0, f = 0, h = 0;
  for (let m = 0; m < e.length; m++) {
    const p = e[m];
    if (typeof p == "string") {
      c.set(p, f);
      continue;
    } else if (!Array.isArray(p)) {
      c.set(p.name, Ea(f, p.at, d, c));
      continue;
    }
    let [g, b, v = {}] = p;
    v.at !== void 0 && (f = Ea(f, v.at, d, c));
    let w = 0;
    const y = (k, E, C, N = 0, P = 0) => {
      const D = Q0(k), { delay: T = 0, times: j = fc(D), type: G = t.type || "keyframes", repeat: K, repeatType: ye, repeatDelay: ae = 0, ...xe } = E;
      let { ease: ne = t.ease || "easeOut", duration: H } = E;
      const se = typeof T == "function" ? T(N, P) : T, J = D.length, S = ys(G) ? G : r?.[G || "keyframes"];
      if (J <= 2 && S) {
        let z = 100;
        if (J === 2 && e1(D)) {
          const Ve = D[1] - D[0];
          z = Math.abs(Ve);
        }
        const q = {
          ...t,
          ...xe
        };
        H !== void 0 && (q.duration = /* @__PURE__ */ Ae(H));
        const R = ac(q, z, S);
        ne = R.ease, H = R.duration;
      }
      H ?? (H = o);
      const M = f + se;
      j.length === 1 && j[0] === 0 && (j[1] = 1);
      const A = j.length - D.length;
      if (A > 0 && dc(j, A), D.length === 1 && D.unshift(null), K && Tt(K < Wi, `Sequence segments can't repeat ${K} times — ignoring repeat option. Use a value below ${Wi} or apply repeat at the sequence level instead.`), K && K < Wi) {
        const z = H > 0 ? ae / H : 0;
        H = W0(H, K, ae);
        const q = [...D], R = [...j];
        ne = Array.isArray(ne) ? [...ne] : [ne];
        const Ve = [...ne], Fe = ye === "reverse" || ye === "mirror";
        let Ye = q, st = Ve;
        Fe && (Ye = [...q].reverse(), ye === "reverse" && (st = [...Ve].reverse().map((ke) => typeof ke == "function" ? /* @__PURE__ */ is(ke) : ke)));
        for (let ke = 0; ke < K; ke++) {
          const je = Fe && ke % 2 === 0, he = je ? Ye : q, Q = je ? st : Ve, Te = (ke + 1) * (1 + z);
          z > 0 && (D.push(D[D.length - 1]), j.push(Te), ne.push("linear")), D.push(...he);
          for (let be = 0; be < he.length; be++)
            j.push(R[be] + Te), ne.push(be === 0 ? "linear" : /* @__PURE__ */ Kl(Q, be - 1));
        }
        q0(j, K, z);
      }
      const I = M + H;
      G0(C, D, ne, j, M, I), w = Math.max(se + H, w), h = Math.max(I, h);
    };
    if (fe(g)) {
      const k = Da(g, a);
      y(b, v, Ra("default", k));
    } else {
      const k = Pu(g, b, i, l), E = k.length;
      for (let C = 0; C < E; C++) {
        b = b, v = v;
        const N = k[C], P = Da(N, a);
        for (const D in b)
          y(b[D], Z0(v, D), Ra(D, P), C, E);
      }
    }
    d = f, f += w;
  }
  return a.forEach((m, p) => {
    for (const g in m) {
      const b = m[g];
      b.sort(K0);
      const v = [], w = [], y = [];
      for (let N = 0; N < b.length; N++) {
        const { at: P, value: D, easing: T } = b[N];
        v.push(D), w.push(/* @__PURE__ */ zt(0, h, P)), y.push(T || "easeOut");
      }
      w[0] !== 0 && (w.unshift(0), v.unshift(v[0]), y.unshift(Y0)), w[w.length - 1] !== 1 && (w.push(1), v.push(null)), s.has(p) || s.set(p, {
        keyframes: {},
        transition: {}
      });
      const k = s.get(p);
      k.keyframes[g] = v;
      const { type: E, ...C } = t;
      k.transition[g] = {
        ...C,
        duration: h,
        ease: y,
        times: w,
        ...n
      };
    }
  }), s;
}
function Da(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function Ra(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function Q0(e) {
  return Array.isArray(e) ? e : [e];
}
function Z0(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const J0 = (e) => typeof e == "number", e1 = (e) => e.every(J0);
function t1(e, t) {
  return fe(e) || typeof e == "number" || typeof e == "string" && !Is(t);
}
function Mu(e, t, n, i) {
  const r = [];
  if (t1(e, t))
    r.push(cu(e, Is(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const o = Pu(e, t, i), s = o.length;
    De(!!s, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < s; a++) {
      const l = o[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, s)), l instanceof Element ? r.push(...sm(l, t, c, Gc.get(l))) : r.push(...Fc(Lp(l) ?? om, l, t, c));
    }
  }
  return r;
}
function n1(e, t, n) {
  const i = [], r = e.map((s) => {
    if (Array.isArray(s) && typeof s[0] == "function") {
      const a = s[0], l = tt(0);
      return l.on("change", a), s.length === 1 ? [l, [0, 1]] : s.length === 2 ? [l, [0, 1], s[1]] : [l, s[1], s[2]];
    }
    return s;
  });
  return X0(r, t, n, { spring: cn }).forEach(({ keyframes: s, transition: a }, l) => {
    i.push(...Mu(l, s, a));
  }), i;
}
function i1(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function r1(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(o, s, a) {
    let l = [], c;
    const d = {};
    if (n !== void 0 && (d.reduceMotion = n), i !== void 0 && (d.skipAnimations = i), i1(o)) {
      const { onComplete: h, ...m } = s || {};
      typeof h == "function" && (c = h), l = n1(o, { ...d, ...m }, t);
    } else {
      const { onComplete: h, ...m } = a || {};
      typeof h == "function" && (c = h), l = Mu(o, s, { ...d, ...m }, t);
    }
    const f = new sp(l);
    return c && f.finished.then(c), t && (t.animations.push(f), f.finished.then(() => {
      wt(t.animations, f);
    })), f;
  }
  return r;
}
const Hi = Object.assign(r1(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: Rp,
  removeEffect: Lc
}), _ = z0;
function fn(e) {
  return `REV ${String(Math.max(0, e ?? 0)).padStart(2, "0")}`;
}
function G2(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function Eu(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Nn(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : Eu(t);
}
function Du(e, t = Date.now()) {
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
function s1(e) {
  return !e || e.length !== 3 ? null : e.map((t) => Math.round(t * 10) / 10).join(" × ");
}
function q2(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function Ue(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const o1 = typeof window > "u" ? B : Wt, a1 = te.out;
function Os(e) {
  const t = L(null), [n, i] = F(0), [r, o] = F(!1), [s, a] = F(e), l = L(e);
  l.current !== e && (l.current = e, s && a(!1)), o1(() => {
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
    transition: { duration: c ? 0 : U.settle, ease: a1 },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const l1 = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function ai(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function c1({ startedAt: e, className: t }) {
  const [n, i] = F(() => Date.now());
  B(() => {
    const o = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(o);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ u("span", { "aria-hidden": "true", className: t, children: Nn(r) });
}
function Ru({ open: e }) {
  const t = re() === !0;
  return /* @__PURE__ */ u(
    _.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : U.tick, ease: te.out },
      children: /* @__PURE__ */ u($, { name: "chevron-down" })
    }
  );
}
function Lu({ open: e, id: t, className: n, children: i }) {
  const r = Os(e);
  return /* @__PURE__ */ u(_.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function u1(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(ai(e, Date.now()))} seconds`;
  const n = ai(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function Vu({ step: e, defaultOpen: t }) {
  const [n, i] = F(t ?? e.status === "failed");
  B(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = Re(), o = e.status === "running", s = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
  return /* @__PURE__ */ x("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ x(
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
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: V("flex shrink-0 items-center", s ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ u($, { name: l1[e.status] }) }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: V("mono-label shrink-0", s ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          o ? /* @__PURE__ */ u(c1, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: Nn(ai(e, Date.now())) }),
          c ? /* @__PURE__ */ u(Ru, { open: n }) : null,
          /* @__PURE__ */ u("span", { className: "sr-only", children: u1(e) })
        ]
      }
    ),
    /* @__PURE__ */ x(Lu, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
      /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "absolute top-0 bottom-0 left-[13px] w-px bg-line-soft" }),
      a ? /* @__PURE__ */ x("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ u("span", { className: "mono-label text-muted", children: "INPUT" }),
        /* @__PURE__ */ u("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: a })
      ] }) : null,
      l ? /* @__PURE__ */ x("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ u("span", { className: "mono-label text-muted", children: "OUTPUT" }),
        /* @__PURE__ */ u("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: l })
      ] }) : null
    ] })
  ] });
}
function d1(e) {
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
function f1({ steps: e, defaultCollapsed: t }) {
  const [n, i] = F(!t), r = Re();
  B(() => {
    t && i(!1);
  }, [t]);
  const o = e.reduce((s, a) => s + ai(a, Date.now()), 0);
  return /* @__PURE__ */ x("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ x(
      "button",
      {
        type: "button",
        onClick: () => i((s) => !s),
        "aria-expanded": n,
        "aria-controls": r,
        className: "flex min-h-[28px] items-center gap-2 self-start rounded-[3px] px-2 hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
        children: [
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ u($, { name: "dots" }) }),
          /* @__PURE__ */ x("span", { className: "mono-label text-muted", children: [
            e.length,
            " STEPS"
          ] }),
          /* @__PURE__ */ x("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ u("span", { "aria-hidden": "true", children: "· " }),
            Nn(o)
          ] }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ u(Ru, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ u(Lu, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((s) => /* @__PURE__ */ u(Vu, { step: s }, s.id)) })
  ] });
}
function h1({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ u("div", { className: "flex flex-col gap-[2px]", children: d1(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ u(f1, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ u(Vu, { step: n.step }, n.step.id)
  ) });
}
function p1({ findings: e, passed: t }) {
  const n = e.filter((o) => o.severity === "fail"), i = e.filter((o) => o.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ x("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ x("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u($, { name: "check" }) }),
      /* @__PURE__ */ u("span", { className: "mono-id text-ink-soft uppercase [letter-spacing:0.06em]", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ x("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u($, { name: "xmark" }) }),
      /* @__PURE__ */ x("span", { className: "mono-id text-ink-soft uppercase [letter-spacing:0.06em]", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((o, s) => /* @__PURE__ */ x("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ u("span", { className: V("flex h-[14px] items-center", o.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u($, { name: "warning" }) }),
      /* @__PURE__ */ u("span", { className: "mono-id shrink-0 text-ink-soft uppercase [letter-spacing:0.06em]", children: o.label || o.rule }),
      /* @__PURE__ */ u("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: o.message })
    ] }, `${o.rule}-${s}`))
  ] });
}
function m1({ startedAt: e }) {
  const [t, n] = F(() => Date.now());
  return B(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ u(W, { children: Nn(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function K2({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", o = e.status === "error" ? e.error?.trim().split(`
`).pop() || "Something broke on my end." : null, s = [
    e.revision != null ? fn(e.revision) : null,
    n ? /* @__PURE__ */ u(m1, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? Eu(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ x("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ x("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ x("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u($, { name: "check" }) }) : n ? null : /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u($, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ u("span", { className: "mono-caption text-muted [letter-spacing:0.06em]", children: s.map((a, l) => /* @__PURE__ */ x("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ x("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ u(h1, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ u(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ u(p1, { findings: e.findings, passed: i }) : null,
      o ? /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: o }) : null
    ] })
  ] });
}
function La(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const hn = vi(/[A-Za-z]/), Bs = vi(/[\dA-Za-z]/);
function g1(e) {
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
function y1(e) {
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
      return w1;
    if (typeof e == "function")
      return ki(e);
    if (typeof e == "object")
      return Array.isArray(e) ? x1(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        b1(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return v1(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function x1(e) {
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
function b1(e) {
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
function v1(e) {
  return ki(t);
  function t(n) {
    return n && n.type === e;
  }
}
function ki(e) {
  return t;
  function t(n, i, r) {
    return !!(k1(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function w1() {
  return !0;
}
function k1(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const Fu = [], T1 = !0, sn = !1, Rr = "skip";
function Iu(e, t, n, i) {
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
      const v = (
        // `hast`
        typeof g.tagName == "string" ? g.tagName : (
          // `xast`
          typeof g.name == "string" ? g.name : void 0
        )
      );
      Object.defineProperty(b, "name", {
        value: "node (" + (h.type + (v ? "<" + v + ">" : "")) + ")"
      });
    }
    return b;
    function b() {
      const v = !o || c(h, m, p[p.length - 1] || void 0);
      let w = Fu;
      if (a && v && (w = Va(a(h, p, m)), w[0] === sn))
        return w;
      if ("children" in h && h.children) {
        const y = (
          /** @type {UnistParent} */
          h
        );
        if (y.children && w[0] !== Rr) {
          let k = (r ? -1 : y.children.length) + d;
          const E = [...p, y];
          for (; k > -1 && k < y.children.length; ) {
            const C = y.children[k], N = f(C, k, E)();
            if (N[0] === sn)
              return N;
            k = typeof N[1] == "number" ? N[1] : k + d;
          }
        }
      }
      if (l && v) {
        const y = Va(l(h, p, m));
        if (y[0] === Rr)
          throw new Error(
            "Unexpected value `" + y[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (y[0] === sn || typeof y[1] == "number")
          return y;
      }
      return w;
    }
  }
}
function Va(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [T1, e] : e == null ? Fu : [e];
}
function S1(e, t, n) {
  const r = wi((n || {}).ignore || []), o = N1(t);
  let s = -1;
  for (; ++s < o.length; )
    Iu(e, a);
  function a(c, d, f) {
    if (c.type === "text" && typeof f == "number")
      return l(c, d, f);
    if (r(c, f, d[d.length - 1])) return Rr;
  }
  function l(c, d, f) {
    const h = d[d.length - 1], m = o[s][0], p = o[s][1];
    let g = 0, b = !1, v = [];
    m.lastIndex = 0;
    let w = m.exec(c.value);
    for (; w; ) {
      const k = w.index, E = {
        index: w.index,
        input: w.input,
        stack: [...d, c]
      };
      let C = p(...w, E);
      if (typeof C == "string" && (C = C.length > 0 ? { type: "text", value: C } : void 0), C === !1)
        m.lastIndex = k + 1;
      else {
        if (g !== k && y({ type: "text", value: c.value.slice(g, k) }), Array.isArray(C))
          for (const N of C) y(N);
        else C && y(C);
        g = k + w[0].length, b = !0;
      }
      if (!m.global)
        break;
      w = m.exec(c.value);
    }
    return b ? (g < c.value.length && y({ type: "text", value: c.value.slice(g) }), h.children.splice(f, 1, ...v)) : v = [c], f + v.length;
    function y(k) {
      const E = v[v.length - 1];
      E && E.type === "text" && k.type === "text" ? E.value += k.value : v.push(k);
    }
  }
}
function N1(e) {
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
    t.push([A1(r[0]), C1(r[1])]);
  }
  return t;
}
function A1(e) {
  return typeof e == "string" ? new RegExp(y1(e), "g") : e;
}
function C1(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const Gi = "phrasing", qi = ["autolink", "link", "image", "label"];
function P1() {
  return {
    transforms: [F1],
    enter: {
      literalAutolink: E1,
      literalAutolinkEmail: Ki,
      literalAutolinkHttp: Ki,
      literalAutolinkWww: Ki
    },
    exit: {
      literalAutolink: V1,
      literalAutolinkEmail: L1,
      literalAutolinkHttp: D1,
      literalAutolinkWww: R1
    }
  };
}
function M1() {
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
function E1(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function Ki(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function D1(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function R1(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function L1(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function V1(e) {
  this.exit(e);
}
function F1(e) {
  S1(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, I1],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, O1]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function I1(e, t, n, i, r) {
  let o = "";
  if (!Ou(r) || (/^w/i.test(t) && (n = t + n, t = "", o = "http://"), !B1(n)))
    return !1;
  const s = $1(n + i);
  if (!s[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: o + t + s[0],
    children: [{ type: "text", value: t + s[0] }]
  };
  return s[1] ? [a, { type: "text", value: s[1] }] : a;
}
function O1(e, t, n, i) {
  return (
    // Not an expected previous character.
    !Ou(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function B1(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function $1(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = La(e, "(");
  let o = La(e, ")");
  for (; i !== -1 && r > o; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), o++;
  return [e, n];
}
function Ou(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || kt(n) || bi(n)) && (!t || n !== 47);
}
function An(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
Bu.peek = K1;
function j1() {
  this.buffer();
}
function z1(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function _1() {
  this.buffer();
}
function U1(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function W1(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = An(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function H1(e) {
  this.exit(e);
}
function G1(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = An(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function q1(e) {
  this.exit(e);
}
function K1() {
  return "[";
}
function Bu(e, t, n, i) {
  const r = n.createTracker(i);
  let o = r.move("[^");
  const s = n.enter("footnoteReference"), a = n.enter("reference");
  return o += r.move(
    n.safe(n.associationId(e), { after: "]", before: o })
  ), a(), s(), o += r.move("]"), o;
}
function Y1() {
  return {
    enter: {
      gfmFootnoteCallString: j1,
      gfmFootnoteCall: z1,
      gfmFootnoteDefinitionLabelString: _1,
      gfmFootnoteDefinition: U1
    },
    exit: {
      gfmFootnoteCallString: W1,
      gfmFootnoteCall: H1,
      gfmFootnoteDefinitionLabelString: G1,
      gfmFootnoteDefinition: q1
    }
  };
}
function X1(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: Bu },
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
        t ? $u : Q1
      )
    )), c(), l;
  }
}
function Q1(e, t, n) {
  return t === 0 ? e : $u(e, t, n);
}
function $u(e, t, n) {
  return (n ? "" : "    ") + e;
}
const Z1 = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
$s.attention = iy;
$s.peek = ry;
function J1() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: ty },
    exit: { strikethrough: ny }
  };
}
function ey() {
  return {
    handlers: { delete: $s },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: Z1
      }
    ]
  };
}
function ty(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function ny(e) {
  this.exit(e);
}
function $s(e, t, n, i) {
  const r = n.createTracker(i), o = n.stack.includes("strikethrough") ? "~" : "~~", s = n.enter("strikethrough");
  let a = r.move(o);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(o), s(), a;
}
function iy() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function ry() {
  return "~";
}
function sy(e) {
  return e.length;
}
function oy(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || sy, o = [], s = [], a = [], l = [];
  let c = 0, d = -1;
  for (; ++d < e.length; ) {
    const g = [], b = [];
    let v = -1;
    for (e[d].length > c && (c = e[d].length); ++v < e[d].length; ) {
      const w = ay(e[d][v]);
      if (n.alignDelimiters !== !1) {
        const y = r(w);
        b[v] = y, (l[v] === void 0 || y > l[v]) && (l[v] = y);
      }
      g.push(w);
    }
    s[d] = g, a[d] = b;
  }
  let f = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++f < c; )
      o[f] = Fa(i[f]);
  else {
    const g = Fa(i);
    for (; ++f < c; )
      o[f] = g;
  }
  f = -1;
  const h = [], m = [];
  for (; ++f < c; ) {
    const g = o[f];
    let b = "", v = "";
    g === 99 ? (b = ":", v = ":") : g === 108 ? b = ":" : g === 114 && (v = ":");
    let w = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[f] - b.length - v.length
    );
    const y = b + "-".repeat(w) + v;
    n.alignDelimiters !== !1 && (w = b.length + w + v.length, w > l[f] && (l[f] = w), m[f] = w), h[f] = y;
  }
  s.splice(1, 0, h), a.splice(1, 0, m), d = -1;
  const p = [];
  for (; ++d < s.length; ) {
    const g = s[d], b = a[d], v = n.fillRows === !1 ? Math.max(1, s[d === 1 ? 0 : d].length) : c;
    f = -1;
    const w = [];
    for (; ++f < v; ) {
      const y = g[f] || "";
      let k = "", E = "";
      if (n.alignDelimiters !== !1) {
        const C = l[f] - (b[f] || 0), N = o[f];
        if (N === 114)
          k = " ".repeat(C);
        else if (N === 99) {
          const P = C / 2;
          C % 2 ? (k = " ".repeat(P + 0.5), E = " ".repeat(P - 0.5)) : (k = " ".repeat(P), E = k);
        } else
          E = " ".repeat(C);
      }
      n.delimiterStart !== !1 && !f && w.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && y === "") && (n.delimiterStart !== !1 || f) && w.push(" "), n.alignDelimiters !== !1 && w.push(k), w.push(y), n.alignDelimiters !== !1 && w.push(E), n.padding !== !1 && w.push(" "), (n.delimiterEnd !== !1 || f !== v - 1) && w.push("|");
    }
    p.push(
      n.delimiterEnd === !1 ? w.join("").replace(/ +$/, "") : w.join("")
    );
  }
  return p.join(`
`);
}
function ay(e) {
  return e == null ? "" : String(e);
}
function Fa(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function ly(e, t, n, i) {
  const r = n.enter("blockquote"), o = n.createTracker(i);
  o.move("> "), o.shift(2);
  const s = n.indentLines(
    n.containerFlow(e, o.current()),
    cy
  );
  return r(), s;
}
function cy(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function uy(e, t) {
  return Ia(e, t.inConstruct, !0) && !Ia(e, t.notInConstruct, !1);
}
function Ia(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function Oa(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && uy(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function dy(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, o = 0, s = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++o > s && (s = o) : o = 1, r = i + t.length, i = n.indexOf(t, r);
  return s;
}
function fy(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function hy(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function py(e, t, n, i) {
  const r = hy(n), o = e.value || "", s = r === "`" ? "GraveAccent" : "Tilde";
  if (fy(e, n)) {
    const f = n.enter("codeIndented"), h = n.indentLines(o, my);
    return f(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(dy(o, r) + 1, 3)), c = n.enter("codeFenced");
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
function my(e, t, n) {
  return (n ? "" : "    ") + e;
}
function js(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function gy(e, t, n, i) {
  const r = js(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("definition");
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
function yy(e) {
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
ju.peek = xy;
function ju(e, t, n, i) {
  const r = yy(n), o = n.enter("emphasis"), s = n.createTracker(i), a = s.move(r);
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
function xy(e, t, n) {
  return n.options.emphasis || "*";
}
function zu(e, t, n, i) {
  let r, o, s;
  typeof t == "function" && typeof n != "function" ? (o = void 0, s = t, r = n) : (o = t, s = n, r = i), Iu(e, o, a, r);
  function a(l, c) {
    const d = c[c.length - 1], f = d ? d.children.indexOf(l) : void 0;
    return s(l, f, d);
  }
}
const by = {};
function zs(e, t) {
  const n = by, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return _u(e, i, r);
}
function _u(e, t, n) {
  if (vy(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return Ba(e.children, t, n);
  }
  return Array.isArray(e) ? Ba(e, t, n) : "";
}
function Ba(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = _u(e[r], t, n);
  return i.join("");
}
function vy(e) {
  return !!(e && typeof e == "object");
}
function wy(e, t) {
  let n = !1;
  return zu(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, sn;
  }), !!((!e.depth || e.depth < 3) && zs(e) && (t.options.setext || n));
}
function ky(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), o = n.createTracker(i);
  if (wy(e, n)) {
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
Uu.peek = Ty;
function Uu(e) {
  return e.value || "";
}
function Ty() {
  return "<";
}
Wu.peek = Sy;
function Wu(e, t, n, i) {
  const r = js(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("image");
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
function Sy() {
  return "!";
}
Hu.peek = Ny;
function Hu(e, t, n, i) {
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
function Ny() {
  return "!";
}
Gu.peek = Ay;
function Gu(e, t, n) {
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
function Ay() {
  return "`";
}
function qu(e, t) {
  const n = zs(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
Ku.peek = Cy;
function Ku(e, t, n, i) {
  const r = js(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.createTracker(i);
  let a, l;
  if (qu(e, n)) {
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
function Cy(e, t, n) {
  return qu(e, n) ? "<" : "[";
}
Yu.peek = Py;
function Yu(e, t, n, i) {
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
function Py() {
  return "[";
}
function _s(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function My(e) {
  const t = _s(e), n = e.options.bulletOther;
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
function Ey(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function Xu(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function Dy(e, t, n, i) {
  const r = n.enter("list"), o = n.bulletCurrent;
  let s = e.ordered ? Ey(n) : _s(n);
  const a = e.ordered ? s === "." ? ")" : "." : My(n);
  let l = t && n.bulletLastUsed ? s === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const d = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (s === "*" || s === "-") && // Empty first list item:
      d && (!d.children || !d.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), Xu(n) === s && d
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
function Ry(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function Ly(e, t, n, i) {
  const r = Ry(n);
  let o = n.bulletCurrent || _s(n);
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
function Vy(e, t, n, i) {
  const r = n.enter("paragraph"), o = n.enter("phrasing"), s = n.containerPhrasing(e, i);
  return o(), r(), s;
}
const Fy = (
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
function Iy(e, t, n, i) {
  return (e.children.some(function(s) {
    return Fy(s);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function Oy(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
Qu.peek = By;
function Qu(e, t, n, i) {
  const r = Oy(n), o = n.enter("strong"), s = n.createTracker(i), a = s.move(r + r);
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
function By(e, t, n) {
  return n.options.strong || "*";
}
function $y(e, t, n, i) {
  return n.safe(e.value, i);
}
function jy(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function zy(e, t, n) {
  const i = (Xu(n) + (n.options.ruleSpaces ? " " : "")).repeat(jy(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Lr = {
  blockquote: ly,
  break: Oa,
  code: py,
  definition: gy,
  emphasis: ju,
  hardBreak: Oa,
  heading: ky,
  html: Uu,
  image: Wu,
  imageReference: Hu,
  inlineCode: Gu,
  link: Ku,
  linkReference: Yu,
  list: Dy,
  listItem: Ly,
  paragraph: Vy,
  root: Iy,
  strong: Qu,
  text: $y,
  thematicBreak: zy
};
function _y() {
  return {
    enter: {
      table: Uy,
      tableData: $a,
      tableHeader: $a,
      tableRow: Hy
    },
    exit: {
      codeText: Gy,
      table: Wy,
      tableData: Yi,
      tableHeader: Yi,
      tableRow: Yi
    }
  };
}
function Uy(e) {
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
function Wy(e) {
  this.exit(e), this.data.inTable = void 0;
}
function Hy(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function Yi(e) {
  this.exit(e);
}
function $a(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function Gy(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, qy));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function qy(e, t) {
  return t === "|" ? t : e;
}
function Ky(e) {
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
    join: [Yy],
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
  function s(m, p, g, b) {
    const v = d(m, g, b), w = v[0];
    if (w) {
      let y = m.align ? m.align.length : 0, k = -1;
      if (!y)
        for (; ++k < v.length; )
          v[k].length > y && (y = v[k].length);
      for (; w.length < y; ) w.push("");
    }
    return c(v, m.align);
  }
  function a(m, p, g, b) {
    const v = f(m, g, b), w = c([v]);
    return w.slice(0, w.indexOf(`
`));
  }
  function l(m, p, g, b) {
    const v = g.enter("tableCell"), w = g.enter("phrasing"), y = g.containerPhrasing(m, {
      ...b,
      before: o,
      after: o
    });
    return w(), v(), y;
  }
  function c(m, p) {
    return oy(m, {
      align: p,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function d(m, p, g) {
    const { children: b } = m;
    let v = -1;
    const w = [], y = p.enter("table");
    for (; ++v < b.length; )
      w[v] = f(b[v], p, g);
    return y(), w;
  }
  function f(m, p, g) {
    const { children: b } = m;
    let v = -1;
    const w = [], y = p.enter("tableRow");
    for (; ++v < b.length; )
      w[v] = l(b[v], m, p, g);
    return y(), w;
  }
  function h(m, p, g) {
    const b = Lr.inlineCode(m, p, g);
    if (!g.stack.includes("tableCell")) return b;
    const v = [];
    let w = 0, y = b.indexOf("|");
    for (; y !== -1; ) {
      let k = y;
      for (; k > w && b.charCodeAt(k - 1) === 92; )
        k--;
      v.push(b.slice(w, y)), (y - k) % 2 === 0 && v.push("\\"), w = y, y = b.indexOf("|", y + 1);
    }
    return v.push(b.slice(w)), v.join("");
  }
}
function Yy(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && Xy(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function Xy(e, t) {
  let n = !1;
  return zu(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, sn;
  }), !!((!e.depth || e.depth < 3) && zs(e) && (t.options.setext || n));
}
function Qy() {
  return {
    exit: {
      taskListCheckValueChecked: ja,
      taskListCheckValueUnchecked: ja,
      paragraph: Jy
    }
  };
}
function Zy() {
  return {
    handlers: { paragraph: ex },
    join: [tx]
  };
}
function ja(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function Jy(e) {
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
function ex(e, t, n, i) {
  if (!t || t.type !== "listItem" || Zu(t) !== e)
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
function tx(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = Zu(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function Zu(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function nx() {
  return [
    P1(),
    Y1(),
    J1(),
    _y(),
    Qy()
  ];
}
function ix(e) {
  return {
    extensions: [
      M1(),
      X1(e),
      ey(),
      Ky(e),
      Zy()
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
const za = {}.hasOwnProperty;
function rx(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    sx(t, e[n]);
  return t;
}
function sx(e, t) {
  let n;
  for (n in t) {
    const r = (za.call(e, n) ? e[n] : void 0) || (e[n] = {}), o = t[n];
    let s;
    if (o)
      for (s in o) {
        za.call(r, s) || (r[s] = []);
        const a = o[s];
        ox(
          // @ts-expect-error Looks like a list.
          r[s],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function ox(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  Kn(e, 0, 0, i);
}
const ax = {
  tokenize: hx,
  partial: !0
}, Ju = {
  tokenize: px,
  partial: !0
}, ed = {
  tokenize: mx,
  partial: !0
}, td = {
  tokenize: gx,
  partial: !0
}, lx = {
  tokenize: yx,
  partial: !0
}, nd = {
  name: "wwwAutolink",
  tokenize: dx,
  previous: rd
}, id = {
  name: "protocolAutolink",
  tokenize: fx,
  previous: sd
}, rt = {
  name: "emailAutolink",
  tokenize: ux,
  previous: od
}, Ke = {};
function cx() {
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
Ke[72] = [rt, id];
Ke[104] = [rt, id];
Ke[87] = [rt, nd];
Ke[119] = [rt, nd];
function ux(e, t, n) {
  const i = this;
  let r, o;
  return s;
  function s(f) {
    return !Vr(f) || !od.call(i, i.previous) || Us(i.events) ? n(f) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(f));
  }
  function a(f) {
    return Vr(f) ? (e.consume(f), a) : f === 64 ? (e.consume(f), l) : n(f);
  }
  function l(f) {
    return f === 46 ? e.check(lx, d, c)(f) : f === 45 || f === 95 || Bs(f) ? (o = !0, e.consume(f), l) : d(f);
  }
  function c(f) {
    return e.consume(f), r = !0, l;
  }
  function d(f) {
    return o && r && hn(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(f)) : n(f);
  }
}
function dx(e, t, n) {
  const i = this;
  return r;
  function r(s) {
    return s !== 87 && s !== 119 || !rd.call(i, i.previous) || Us(i.events) ? n(s) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(ax, e.attempt(Ju, e.attempt(ed, o), n), n)(s));
  }
  function o(s) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(s);
  }
}
function fx(e, t, n) {
  const i = this;
  let r = "", o = !1;
  return s;
  function s(f) {
    return (f === 72 || f === 104) && sd.call(i, i.previous) && !Us(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(f), e.consume(f), a) : n(f);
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
    return f === null || g1(f) || Pe(f) || kt(f) || bi(f) ? n(f) : e.attempt(Ju, e.attempt(ed, d), n)(f);
  }
  function d(f) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(f);
  }
}
function hx(e, t, n) {
  let i = 0;
  return r;
  function r(s) {
    return (s === 87 || s === 119) && i < 3 ? (i++, e.consume(s), r) : s === 46 && i === 3 ? (e.consume(s), o) : n(s);
  }
  function o(s) {
    return s === null ? n(s) : t(s);
  }
}
function px(e, t, n) {
  let i, r, o;
  return s;
  function s(c) {
    return c === 46 || c === 95 ? e.check(td, l, a)(c) : c === null || Pe(c) || kt(c) || c !== 45 && bi(c) ? l(c) : (o = !0, e.consume(c), s);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), s;
  }
  function l(c) {
    return r || i || !o ? n(c) : t(c);
  }
}
function mx(e, t) {
  let n = 0, i = 0;
  return r;
  function r(s) {
    return s === 40 ? (n++, e.consume(s), r) : s === 41 && i < n ? o(s) : s === 33 || s === 34 || s === 38 || s === 39 || s === 41 || s === 42 || s === 44 || s === 46 || s === 58 || s === 59 || s === 60 || s === 63 || s === 93 || s === 95 || s === 126 ? e.check(td, t, o)(s) : s === null || Pe(s) || kt(s) ? t(s) : (e.consume(s), r);
  }
  function o(s) {
    return s === 41 && i++, e.consume(s), r;
  }
}
function gx(e, t, n) {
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
function yx(e, t, n) {
  return i;
  function i(o) {
    return e.consume(o), r;
  }
  function r(o) {
    return Bs(o) ? n(o) : t(o);
  }
}
function rd(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || Pe(e);
}
function sd(e) {
  return !hn(e);
}
function od(e) {
  return !(e === 47 || Vr(e));
}
function Vr(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || Bs(e);
}
function Us(e) {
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
function xx(e, t, n) {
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
const bx = {
  partial: !0,
  tokenize: vx
};
function vx(e, t, n) {
  return i;
  function i(o) {
    return Qe(o) ? Ze(e, r, "linePrefix")(o) : r(o);
  }
  function r(o) {
    return o === null || Ft(o) ? t(o) : n(o);
  }
}
const wx = {
  tokenize: Mx,
  partial: !0
};
function kx() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: Ax,
        continuation: {
          tokenize: Cx
        },
        exit: Px
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: Nx
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: Tx,
        resolveTo: Sx
      }
    }
  };
}
function Tx(e, t, n) {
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
function Sx(e, t) {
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
function Nx(e, t, n) {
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
function Ax(e, t, n) {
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
function Cx(e, t, n) {
  return e.check(bx, t, e.attempt(wx, t, n));
}
function Px(e) {
  e.exit("gfmFootnoteDefinition");
}
function Mx(e, t, n) {
  const i = this;
  return Ze(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(o) {
    const s = i.events[i.events.length - 1];
    return s && s[1].type === "gfmFootnoteDefinitionIndent" && s[2].sliceSerialize(s[1], !0).length === 4 ? t(o) : n(o);
  }
}
function Ex(e) {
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
            m && Kn(h, h.length, 0, xx(m, s.slice(c + 1, l), a)), Kn(h, h.length, 0, [["exit", f, a], ["enter", s[l][1], a], ["exit", s[l][1], a], ["exit", d, a]]), Kn(s, c - 1, l - c + 3, h), l = c + h.length - 2;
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
      const b = s.exit("strikethroughSequenceTemporary"), v = li(p);
      return b._open = !v || v === 2 && !!g, b._close = !g || g === 2 && !!v, a(p);
    }
  }
}
class Dx {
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
    Rx(this, t, n, i);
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
function Rx(e, t, n, i) {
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
function Lx(e, t) {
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
function Vx() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: Fx,
        resolveAll: Ix
      }
    }
  };
}
function Fx(e, t, n) {
  const i = this;
  let r = 0, o = 0, s;
  return a;
  function a(T) {
    let j = i.events.length - 1;
    for (; j > -1; ) {
      const {
        type: ye
      } = i.events[j][1];
      if (ye === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      ye === "linePrefix")
        j--;
      else
        break;
    }
    const G = j > -1 ? i.events[j][1].type : null, K = G === "tableHead" || G === "tableRow" ? C : l;
    return K === C && i.parser.lazy[i.now().line] ? n(T) : K(T);
  }
  function l(T) {
    return e.enter("tableHead"), e.enter("tableRow"), c(T);
  }
  function c(T) {
    return T === 124 || (s = !0, o += 1), d(T);
  }
  function d(T) {
    return T === null ? n(T) : Ft(T) ? o > 1 ? (o = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(T), e.exit("lineEnding"), m) : n(T) : Qe(T) ? Ze(e, d, "whitespace")(T) : (o += 1, s && (s = !1, r += 1), T === 124 ? (e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), s = !0, d) : (e.enter("data"), f(T)));
  }
  function f(T) {
    return T === null || T === 124 || Pe(T) ? (e.exit("data"), d(T)) : (e.consume(T), T === 92 ? h : f);
  }
  function h(T) {
    return T === 92 || T === 124 ? (e.consume(T), f) : f(T);
  }
  function m(T) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(T) : (e.enter("tableDelimiterRow"), s = !1, Qe(T) ? Ze(e, p, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(T) : p(T));
  }
  function p(T) {
    return T === 45 || T === 58 ? b(T) : T === 124 ? (s = !0, e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), g) : E(T);
  }
  function g(T) {
    return Qe(T) ? Ze(e, b, "whitespace")(T) : b(T);
  }
  function b(T) {
    return T === 58 ? (o += 1, s = !0, e.enter("tableDelimiterMarker"), e.consume(T), e.exit("tableDelimiterMarker"), v) : T === 45 ? (o += 1, v(T)) : T === null || Ft(T) ? k(T) : E(T);
  }
  function v(T) {
    return T === 45 ? (e.enter("tableDelimiterFiller"), w(T)) : E(T);
  }
  function w(T) {
    return T === 45 ? (e.consume(T), w) : T === 58 ? (s = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(T), e.exit("tableDelimiterMarker"), y) : (e.exit("tableDelimiterFiller"), y(T));
  }
  function y(T) {
    return Qe(T) ? Ze(e, k, "whitespace")(T) : k(T);
  }
  function k(T) {
    return T === 124 ? p(T) : T === null || Ft(T) ? !s || r !== o ? E(T) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(T)) : E(T);
  }
  function E(T) {
    return n(T);
  }
  function C(T) {
    return e.enter("tableRow"), N(T);
  }
  function N(T) {
    return T === 124 ? (e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), N) : T === null || Ft(T) ? (e.exit("tableRow"), t(T)) : Qe(T) ? Ze(e, N, "whitespace")(T) : (e.enter("data"), P(T));
  }
  function P(T) {
    return T === null || T === 124 || Pe(T) ? (e.exit("data"), N(T)) : (e.consume(T), T === 92 ? D : P);
  }
  function D(T) {
    return T === 92 || T === 124 ? (e.consume(T), P) : P(T);
  }
}
function Ix(e, t) {
  let n = -1, i = !0, r = 0, o = [0, 0, 0, 0], s = [0, 0, 0, 0], a = !1, l = 0, c, d, f;
  const h = new Dx();
  for (; ++n < e.length; ) {
    const m = e[n], p = m[1];
    m[0] === "enter" ? p.type === "tableHead" ? (a = !1, l !== 0 && (_a(h, t, l, c, d), d = void 0, l = 0), c = {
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
  for (l !== 0 && _a(h, t, l, c, d), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const m = t.events[n];
    m[0] === "enter" && m[1].type === "table" && (m[1]._align = Lx(t.events, n));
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
function _a(e, t, n, i, r) {
  const o = [], s = Mt(t.events, n);
  r && (r.end = Object.assign({}, s), o.push(["exit", r, t])), i.end = Object.assign({}, s), o.push(["exit", i, t]), e.add(n + 1, 0, o);
}
function Mt(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const Ox = {
  name: "tasklistCheck",
  tokenize: $x
};
function Bx() {
  return {
    text: {
      91: Ox
    }
  };
}
function $x(e, t, n) {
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
      tokenize: jx
    }, t, n)(l) : n(l);
  }
}
function jx(e, t, n) {
  return Ze(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function zx(e) {
  return rx([
    cx(),
    kx(),
    Ex(e),
    Vx(),
    Bx()
  ]);
}
const _x = {};
function Ux(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || _x, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), o = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), s = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(zx(n)), o.push(nx()), s.push(ix(n));
}
const Wx = ["img"], Hx = {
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
}, Gx = [Ux];
function Y2({ content: e, streaming: t = !1 }) {
  return /* @__PURE__ */ u("div", { className: V(t && "md-streaming"), children: /* @__PURE__ */ u(
    _d,
    {
      skipHtml: !0,
      remarkPlugins: Gx,
      disallowedElements: Wx,
      components: Hx,
      children: e
    }
  ) });
}
const qx = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function Kx(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(caliper|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function Ua({ children: e }) {
  return /* @__PURE__ */ x("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption shrink-0 text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function X2({ spec: e }) {
  return /* @__PURE__ */ x("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ u("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ x("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ u($, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ x("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ u("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((t) => {
        const n = Kx(t);
        return /* @__PURE__ */ x(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: t.provisional ? `${t.how} · a best guess until it is measured` : t.how,
            children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Ue(t.name) }),
              /* @__PURE__ */ x("dd", { className: "mono-value text-ink", children: [
                t.provisional ? "~" : "",
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ u("dd", { className: n === "measured" ? "mono-caption w-24 shrink-0 text-right text-accent-ink [letter-spacing:0.06em]" : "mono-caption w-24 shrink-0 text-right text-muted [letter-spacing:0.06em]", children: qx[n] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ x("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(Ua, { children: "Done when" }),
        /* @__PURE__ */ u("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ u("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ x("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(Ua, { children: `${e.params.length} slider${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ u("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ u("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: Ue(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function Yx(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function Q2({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: o
}) {
  const s = e.stale_parts ?? [], a = t ? s.filter((d) => t.includes(d)) : s, l = Yx(e), c = e.provisional && n;
  return /* @__PURE__ */ x("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ x("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ x("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ u($, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ u("span", { className: "mono-caption text-warn [letter-spacing:0.1em]", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ x("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ x("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Ue(e.name) }),
        l ? /* @__PURE__ */ x("span", { className: "mono-value text-muted line-through", children: [
          e.previous_value_mm,
          " mm"
        ] }) : null,
        /* @__PURE__ */ x("span", { className: "mono-value text-ink", children: [
          e.value_mm,
          " mm"
        ] })
      ] }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: e.how }),
      c || i ? /* @__PURE__ */ x("div", { className: "mt-0.5 flex items-center gap-1.5", children: [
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
      a.length > 0 ? /* @__PURE__ */ x("div", { className: "mt-1 flex items-center gap-2 rounded-[6px] bg-warn-wash px-2.5 py-1.5", children: [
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
const Xx = {
  accent: "bg-accent text-white hover:bg-accent-hover",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, Qx = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, Ce = Ur(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: o, children: s, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ x(
    "button",
    {
      ref: c,
      type: a,
      className: V(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
        Xx[t],
        Qx[n],
        i && "pl-2.5",
        r && "pr-2.5",
        o
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ u($, { name: i }) : null,
        s,
        r ? /* @__PURE__ */ u($, { name: r }) : null
      ]
    }
  );
});
function Ws({
  icon: e,
  label: t,
  active: n = !1,
  className: i,
  ...r
}) {
  return /* @__PURE__ */ x(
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
        /* @__PURE__ */ u($, { name: e }),
        /* @__PURE__ */ u("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const Zx = te.out;
function Wa({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  className: r
}) {
  const o = Re(), s = re(), a = L([]), [l, c] = F(null), d = e.findIndex((g) => g.value === n), f = d < 0 && n ? 0 : d, h = l ?? Math.max(f, 0), m = (g) => {
    const b = (g + e.length) % e.length;
    a.current[b]?.focus();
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
      children: e.map((g, b) => /* @__PURE__ */ x(
        "button",
        {
          ref: (v) => {
            a.current[b] = v;
          },
          type: "button",
          role: "radio",
          "aria-checked": b === f,
          tabIndex: b === h ? 0 : -1,
          onFocus: () => c(b),
          onClick: () => p(g.value),
          onKeyDown: (v) => {
            if (v.key === "ArrowRight" || v.key === "ArrowDown") m(b + 1);
            else if (v.key === "ArrowLeft" || v.key === "ArrowUp") m(b - 1);
            else if (v.key === "Home") m(0);
            else if (v.key === "End") m(e.length - 1);
            else if (v.key === "Enter" || v.key === " ") p(g.value);
            else return;
            v.preventDefault();
          },
          className: V(
            "mono-label relative flex h-6 items-center justify-center rounded-[3px] px-2.5 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            b === f ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            b === f ? /* @__PURE__ */ u(
              _.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: s ? 0 : U.settle, ease: Zx },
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
const Jx = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], eb = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function Z2(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function J2({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, o] = F(""), [s, a] = F(null), [l, c] = F(""), [d, f] = F(null), [h, m] = F(null), p = e.filter((C) => C.state !== "open"), g = e.find((C) => C.state === "open"), [b, v] = F(g?.id);
  if (g && b !== g.id && (v(g.id), o(""), f(null)), !g) return null;
  const w = s ?? g.unit, y = h === g.id || !!i, k = async (C) => {
    if (!(!t || y)) {
      m(g.id), f(null);
      try {
        await t(g, C);
      } catch (N) {
        f(N instanceof Error ? N.message : String(N));
      } finally {
        m(null);
      }
    }
  }, E = (C) => {
    C.preventDefault(), r.trim() && k({ size: r.trim(), unit: w, how: l || void 0 });
  };
  return /* @__PURE__ */ x("section", { "aria-label": `Size needed: ${Ue(g.name)}`, className: "flex flex-col gap-3", children: [
    p.length > 0 ? /* @__PURE__ */ u("dl", { className: "flex flex-col gap-1.5", children: p.map((C) => /* @__PURE__ */ x("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: Ue(C.name) }),
      /* @__PURE__ */ x("dd", { className: "mono-value text-ink", children: [
        C.state === "guessed" ? "~" : "",
        C.value_mm,
        " mm"
      ] })
    ] }, C.id)) }) : null,
    /* @__PURE__ */ x("form", { onSubmit: E, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ x("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ u("span", { className: "mono-label truncate text-ink", children: Ue(g.name) }),
        /* @__PURE__ */ x("span", { className: "flex shrink-0 items-center gap-2.5", children: [
          e.length > 1 ? /* @__PURE__ */ x("span", { className: "mono-caption text-muted", children: [
            p.length + 1,
            " of ",
            e.length
          ] }) : null,
          t ? /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              "aria-label": `Skip ${Ue(g.name)}`,
              disabled: y,
              onClick: () => {
                k({ skip: !0 });
              },
              className: "mono-caption rounded-[2px] text-ink-soft underline decoration-line underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50",
              children: "Skip"
            }
          ) : null
        ] })
      ] }),
      /* @__PURE__ */ x("div", { className: "flex flex-col gap-3 p-3", children: [
        /* @__PURE__ */ x("div", { className: "flex flex-col gap-[3px]", children: [
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: g.measure }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: g.why })
        ] }),
        t ? /* @__PURE__ */ x(W, { children: [
          /* @__PURE__ */ x("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ x("div", { className: "flex items-stretch gap-2", children: [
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
                  onChange: (C) => {
                    o(C.target.value), f(null);
                  },
                  className: V(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    d ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ u(Wa, { label: "Unit", options: Jx, value: w, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ u("p", { id: `${g.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ u(Wa, { label: "Measured with", options: eb, value: l, onValueChange: c }),
          /* @__PURE__ */ x("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ u(Ce, { type: "submit", variant: "accent", size: "md", disabled: y || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ x("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ x(Ce, { className: "grow whitespace-nowrap", disabled: y, onClick: () => {
                k({ guess: !0 });
              }, children: [
                "I don't know, use ",
                g.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ u(Ce, { className: "grow whitespace-nowrap", disabled: y, onClick: () => n(g), children: "Send a photo" }) : null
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
}, Fr = () => Fl() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: ve.stage, gridMinor: ve.gridMinor, gridMajor: ve.gridMajor, gridBorder: ve.gridBorder }, tb = { fail: 0.4, warn: 0.38 }, nb = 0.62, Ha = 25, ad = (e, t) => e === "fail" ? t.fail : t.warn;
function ib() {
  const e = new Ud(16777215, 6);
  e.position.set(0.4, -0.9, 2.9);
  const t = new Wd(16777215, ve.gridMajor, 1);
  return t.position.set(0, 0, 1), [t, e];
}
const Vn = (e, t) => {
  const n = new gn();
  return n.setAttribute("position", new yn(new Float32Array(e), 3)), new vt(n, t);
};
function rb([e, t], n = 10) {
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
function sb(e) {
  const t = new qe(
    new Jd(1, Fn, Fn),
    new at({ color: ve.accent, transparent: !0, opacity: 0.9 })
  );
  return t.position.set(0, -e / 2 + Fn * 2, Fn / 2), t;
}
const ld = (e) => {
  const t = e.getSize(new Z());
  return Math.max(t.x, t.y, t.z) || 10;
};
function ob(e, t, n) {
  const i = n.getCenter(new Z()), r = ld(n), o = r / (2 * Math.tan(e.fov * Math.PI / 180 / 2)) * 2.1, s = [0.7, -0.75, 0.6];
  e.up.set(0, 0, 1), e.position.set(i.x + o * s[0], i.y + o * s[1], i.z + o * s[2]), t.target.copy(i), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function cd(e, t, n) {
  const i = ld(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function ud(e, t) {
  return e.updateMatrixWorld(), new Qd().setFromProjectionMatrix(
    new Zd().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const ab = /^color-([0-9a-f]{6})-/, lb = /^piece-\d+-1$/, cb = /^hardware-(brass|steel|rubber)$/, Hs = (e) => cb.test(e), mn = (e) => e === "context" || Hs(e);
function ub(e) {
  const t = ab.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const db = 0.4, Ga = (e) => {
  const t = e >> 16 & 255, n = e >> 8 & 255, i = e & 255;
  return Math.round(t * 0.5) << 16 | Math.round(n * 0.5) << 8 | Math.round(i * 0.5);
};
function fb(e, t, n) {
  const i = [];
  e.traverse((o) => {
    o.isMesh && i.push(o);
  });
  const r = new $t();
  for (const o of i) {
    const s = o.geometry;
    s.attributes.normal || s.computeVertexNormals();
    const a = new Wr({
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
    if (l.name = c, f !== void 0 && (l.userData.piece = { part: d, index: Number(f) }), Hs(l.name)) {
      const h = l.name === "hardware-brass" ? n.brass : l.name === "hardware-rubber" ? n.rubber : n.steel;
      a.color.setHex(h), a.roughness = l.name === "hardware-rubber" ? 0.8 : 0.45, l.add(
        new vt(
          new tr(s, Ha),
          new We({ color: Ga(h), transparent: !0, opacity: Ir, clippingPlanes: [t] })
        )
      );
      const m = new qe(
        s,
        new at({ color: h, transparent: !0, opacity: 0.35, depthFunc: qd, depthWrite: !1, clippingPlanes: [t] })
      );
      m.renderOrder = 2, l.add(m);
    } else if (l.name === "context")
      a.color.setHex(n.context), a.transparent = !0, a.opacity = 0.3;
    else {
      const h = ub(l.name);
      l.name === "text" && a.color.setHex(n.text), lb.test(l.name) && a.color.setHex(n.pieceAlt), h !== null && a.color.setHex(h).multiplyScalar(db);
      const m = new vt(
        new tr(s, Ha),
        new We({
          color: h !== null ? Ga(h) : l.name === "text" ? n.textEdge : n.edge,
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
const Gs = (e) => e.children.filter((t) => t.isMesh && t.userData.piece);
function hb(e) {
  return new Set(Gs(e).map((t) => t.userData.piece.index)).size;
}
const pb = 0.06, mb = 0.25, In = 1e-3;
function gb(e, t) {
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
const yb = (e, t) => e.lo[0] < t.hi[0] - In && t.lo[0] < e.hi[0] - In && e.lo[1] < t.hi[1] - In && t.lo[1] < e.hi[1] - In, qa = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function dd(e, t, n = [0, 0, 1]) {
  const i = Gs(e), r = new Z(...n).normalize(), o = new Z().crossVectors(r, Math.abs(r.z) < 0.9 ? new Z(0, 0, 1) : new Z(1, 0, 0)).normalize(), s = [o, new Z().crossVectors(r, o), r], a = gb(i, s), l = [...a.values()], c = [0, 1, 2].map((g) => Math.min(...l.map((b) => b.lo[g]))), d = [0, 1, 2].map((g) => Math.max(...l.map((b) => b.hi[g]))), f = pb * Math.hypot(d[0] - c[0], d[1] - c[1], d[2] - c[2]), h = [...a].sort(
    ([g, b], [v, w]) => b.lo[2] - w.lo[2] || qa(w) - qa(b) || g - v
  ), m = /* @__PURE__ */ new Map();
  for (const [g, b] of h) {
    let v = 0;
    for (const [w, y] of m) {
      const k = a.get(w);
      yb(b, k) && (v = Math.max(v, k.hi[2] + y + f - b.lo[2]));
    }
    m.set(g, v);
  }
  const p = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
  for (const g of i) {
    const b = g.userData.piece.index, v = a.get(b), w = [0, 1].map((y) => ((v.lo[y] + v.hi[y]) / 2 - p[y]) * mb);
    g.position.copy(s[0]).multiplyScalar(w[0]).addScaledVector(s[1], w[1]).addScaledVector(r, m.get(b)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function Ka(e, t, n, i) {
  return t.intersectObjects(qs(e), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece?.part || null;
}
const xb = 5592405, Ir = 0.35, bb = 1;
function vb(e, t) {
  for (const n of Gs(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? xb : 0);
    for (const r of n.children) r.material.opacity = i ? bb : Ir;
  }
}
const qs = (e) => e.children.filter((t) => t.isMesh && !mn(t.name) && t.name !== "target");
function wb(e) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const t = new jt();
  for (const s of e.children) s.name !== "target" && t.expandByObject(s);
  const n = new jt();
  for (const s of qs(e)) n.expandByObject(s);
  n.isEmpty() && n.copy(t);
  const i = n.getCenter(new Z()), r = new Z(-i.x, -i.y, -n.min.z), o = e.parent ? e.parent.getWorldQuaternion(new eo()) : new eo();
  return e.position.copy(r).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), t.translate(r);
}
function fd(e) {
  const t = new jt();
  for (const n of qs(e)) t.expandByObject(n);
  return t;
}
const Ya = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: Yd
};
function kb(e, t) {
  const n = new at({
    ...Ya,
    clippingPlanes: [t],
    side: Kd,
    stencilFail: Si,
    stencilZFail: Si,
    stencilZPass: Si
  }), i = new at({
    ...Ya,
    clippingPlanes: [t],
    side: Xd,
    stencilFail: Ni,
    stencilZFail: Ni,
    stencilZPass: Ni
  });
  return [n, i].map((r) => {
    const o = new qe(e.geometry, r);
    return o.matrixAutoUpdate = !1, o.matrix = e.matrixWorld, o.renderOrder = 1, o;
  });
}
function Tb() {
  const e = new qe(
    new Hd(1, 1),
    new Wr({
      // Violet, because the cap is the one surface that is not part material and must not
      // impersonate a signal: amber is a warn, red a fail, orange the part itself.
      color: ve.cap,
      metalness: 0,
      roughness: 0.85,
      side: Hr,
      stencilWrite: !0,
      stencilRef: 0,
      stencilFunc: Gd,
      stencilFail: Ti,
      stencilZFail: Ti,
      stencilZPass: Ti
    })
  );
  return e.renderOrder = 1.1, e.visible = !1, e.onAfterRender = (t) => t.clearStencil(), e;
}
function Sb(e, t, n, i) {
  const r = new gn();
  r.setAttribute("position", new yn(new Float32Array(e), 3));
  const o = new at({
    color: ad(t, i),
    transparent: !0,
    opacity: tb[t],
    side: Hr,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n]
  });
  return new qe(r, o);
}
function Nb(e, t, n) {
  const i = new gn();
  i.setAttribute("position", new yn(new Float32Array(e), 3));
  const r = new vt(
    new tr(i, 1),
    new We({ color: n.accent, depthTest: !1, clippingPlanes: [t] })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function Ab(e, t, n, i, r) {
  const o = [];
  for (let f = 0; f + 5 < e.length; f += 3) o.push(...e.slice(f, f + 6));
  const s = new gn();
  s.setAttribute("position", new yn(new Float32Array(o), 3));
  const a = new $t(), l = new vt(s, new We({ color: r.sharp, clippingPlanes: [i] })), c = new vt(
    s,
    new We({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i] })
  );
  c.renderOrder = 997;
  const d = new qe(new Gr(1, 12, 8), new at({ color: r.sharp, depthTest: !1, depthWrite: !1 }));
  return d.position.set(t[0], t[1], t[2]), d.scale.setScalar(n * 0.8), d.renderOrder = 999, a.add(l, c, d), a;
}
function Cb(e, t, n, i) {
  const r = new $t();
  if (e.length === 0) return r;
  const o = new Gr(1, 12, 8), s = new at({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] });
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
function Pb(e, t, n, i) {
  const r = new at({ color: ad(t, i), depthTest: !1, depthWrite: !1 }), o = new qe(new Gr(1, 12, 8), r);
  return o.position.set(e[0], e[1], e[2]), o.scale.setScalar(n), o.renderOrder = 999, o;
}
const Mb = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function Se(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), Mb(n.material));
  });
}
const Or = 1e6, Eb = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, Xa = 10, Db = 42, Rb = 4e3, Lb = Math.PI / 12, Qa = 1.8, Vb = 2, Za = 0.9, Fb = 320, Ks = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function hd(e, t) {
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
const Ja = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, el = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function Ib(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((m) => requestAnimationFrame(() => m())), o = n.unschedule ?? ((m) => cancelAnimationFrame(m)), s = t ? Ja(t) : [], a = e ? Ja(e) : [];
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
    f = !1, el(s), n.onDone();
  };
  return d = r(h), () => {
    f && (f = !1, d && o(d), el(s));
  };
}
const Ob = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), Bb = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function pd(e, t, n) {
  if (!e.controls) return !1;
  const i = new Z().fromArray(t.position), r = new Z().fromArray(t.target);
  if (!cd(i, r, n)) return !1;
  e.camera.position.copy(i), e.controls.target.copy(r);
  const o = n.getSize(new Z()), s = Math.max(o.x, o.y, o.z) || 10;
  return e.camera.near = s / 100, e.camera.far = s * 100, e.camera.updateProjectionMatrix(), e.controls.update(), ud(e.camera, n);
}
function $b(e, t) {
  return !e.controls || !cd(e.camera.position, e.controls.target, t) ? !1 : ud(e.camera, t);
}
function jb(e) {
  const t = e.controls;
  t && (t._sphericalDelta?.set(0, 0, 0), t._panOffset?.set(0, 0, 0), t._scale = 1);
}
function At(e, t) {
  e.plate && (e.scene.remove(e.plate), Se(e.plate), e.plate = null);
  const n = t ?? zb(e);
  e.plateSize = n, n && (e.plate = rb(n, e.pitch), e.scene.add(e.plate));
}
function zb(e) {
  if (!e.part) return null;
  const t = new jt().setFromObject(e.part).getSize(new Z()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function Xi(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && dd(e.part, e.explode, n), e.marks.visible = e.explode === 0, yd(e), Ub(e);
}
const _b = 1.1;
function md(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new Z(), added: 0 };
}
function Ub(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, md(e), e.explode) {
    const t = fd(e.part), n = t.getCenter(new Z()).sub(e.box.getCenter(new Z())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), o = (c) => c.getBoundingSphere(new af()).radius / Math.sin(r) * _b, s = e.camera.position.clone().sub(e.controls.target), a = s.length(), l = Math.max(0, o(t) - Math.max(a, o(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(s.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function tl(e, t) {
  if (!e.part) return;
  md(e), e.explode && dd(e.part, 0), e.box = wb(e.part), e.size = e.box.getSize(new Z()).length(), e.quiet = !0, !(e.framed ? $b(e, e.box) : t && pd(e, t, e.box)) && e.controls && ob(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0;
}
function nl(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), Se(t.group));
}
function Wb(e) {
  const t = e.controls;
  if (!t || Ks()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = e.camera.up.clone().normalize(), o = performance.now(), s = U.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / s);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, Lb * hd(l, te.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function gd(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), Se(e.purge), e.purge = null);
}
function Hb(e) {
  if (!e.plate || !e.plateSize || Ks()) return !1;
  const [t, n] = e.plateSize, i = sb(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, o = performance.now(), s = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - o) / 1e3, l = Math.max(1e-3, t * hd(a / Qa, te.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - Qa - Vb;
    if (r.opacity = c <= 0 ? Za : Za * (1 - Math.min(1, c / U.settle)), e.render(), c < U.settle) {
      e.purgeRaf = requestAnimationFrame(s);
      return;
    }
    gd(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(s), !0;
}
function il(e, t, n) {
  !t || n.current || (n.current = Hb(e));
}
function Yn(e) {
  for (const t of e.writers)
    e.scene.remove(t), t.material.dispose();
  e.writers = [];
}
function Gb(e) {
  if (Yn(e), !!e.part) {
    e.part.updateMatrixWorld(!0);
    for (const t of e.part.children)
      if (!(!t.isMesh || mn(t.name) || t.name === "target"))
        for (const n of kb(t, e.plane))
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
  const n = fd(e.part), i = t.axis, r = n.min[i], o = n.max[i];
  e.cutSign || (e.cutSign = e.camera.position[i] >= (r + o) / 2 ? 1 : -1);
  const s = e.cutSign === 1 ? t.t : 1 - t.t, a = r + (o - r) * (0.02 + 0.96 * s), l = Eb[i];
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
      const d = Sb(a.face, a.severity, e.plane, ve);
      d.position.copy(o), d.userData.finding = l, l === n && (d.material.opacity = nb, d.add(Nb(a.face, e.plane, ve))), e.marks.add(d), e.glows.push(d);
    }
    if (!a.where) return;
    const c = Pb(
      [a.where[0] + o.x, a.where[1] + o.y, a.where[2] + o.z],
      a.severity,
      s,
      ve
    );
    e.marks.add(c);
  });
  for (const a of i ?? []) {
    const l = Ab(a.line, a.at, s, e.plane, ve);
    l.position.copy(o), e.marks.add(l);
  }
  if (r && r.length > 0) {
    const a = Cb(r, s, e.plane, ve);
    a.position.copy(o), e.marks.add(a);
  }
  e.render();
}
function rl(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function yd(e) {
  const t = e.hardware && e.explode === 0;
  for (const n of e.part?.children ?? []) Hs(n.name) && (n.visible = t);
}
function qb(e) {
  const t = new jt();
  for (const n of e.children) {
    if (!n.isMesh || mn(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const Kb = 10;
function Yb(e, t, n, i, r, o) {
  const s = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((k) => k !== s), l = t.min.toArray(), c = t.max.toArray(), d = (k) => {
    const E = e.localToWorld(new Z(k[0], k[1], k[2])).project(i);
    return { x: (E.x + 1) / 2 * r, y: (1 - E.y) / 2 * o, z: E.z, world: e.localToWorld(new Z(k[0], k[1], k[2])) };
  }, f = d([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let h = null;
  for (const k of [l, c])
    for (const E of [l, c]) {
      const C = (j) => {
        const G = [0, 0, 0];
        return G[s] = j[s], G[a[0]] = k[a[0]], G[a[1]] = E[a[1]], G;
      }, N = d(C(l)), P = d(C(c)), D = d(C(l.map((j, G) => (j + c[G]) / 2)));
      if (D.z > 1) continue;
      const T = n === "z" ? D.x : E === l ? -D.world.distanceTo(i.position) : -1 / 0;
      (!h || T > h.score) && (h = { a: N, b: P, mid: D, score: T });
    }
  if (!h) return null;
  const m = c[s] - l[s];
  let p = h.b.x - h.a.x, g = h.b.y - h.a.y;
  const b = Math.hypot(p, g);
  if (!m || b < 1) return null;
  p /= b, g /= b, (p < -0.2 || Math.abs(p) <= 0.2 && g > 0) && (p = -p, g = -g);
  let v = h.mid.x - f.x, w = h.mid.y - f.y;
  const y = Math.hypot(v, w) || 1;
  return v /= y, w /= y, {
    edge: [h.mid.x, h.mid.y],
    out: [v, w],
    dir: [p, g],
    pxPerMm: b / m
  };
}
function ew(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: o, sharpEdges: s, measure: a, bed: l, up: c, section: d, camera: f, settleKey: h, purge: m, explode: p, className: g } = e, [b, v] = F(!1), w = b || !!e.gridfinity, y = L(null), k = L(null), E = L(null), C = L(null), N = L(e);
  N.current = e;
  const P = L(!1), D = L([]), T = L([]), j = L(null), G = e.anchors ?? [], K = e.sizes ?? [], ye = [...G.map((S) => `${S.key}@${S.point.join(",")}`), ...K.map((S) => `${S.key}@${S.axis}`)].join("|");
  B(() => {
    k.current?.render();
  }, [ye]), B(() => {
    const S = y.current;
    if (!S) return;
    const M = new ef();
    M.background = new to(Fr().stage);
    const A = new tf(45, 1, 0.1, 1e4);
    A.up.set(0, 0, 1);
    const I = new $t(), z = new $t();
    I.add(z), M.add(I);
    for (const Q of ib()) M.add(Q);
    const q = Tb();
    M.add(q);
    const R = {
      renderer: null,
      scene: M,
      camera: A,
      controls: null,
      plane: new nf(new Z(0, 0, -1), Or),
      root: I,
      marks: z,
      cap: q,
      part: null,
      fading: null,
      ghost: null,
      plate: null,
      plateSize: null,
      pitch: Xa,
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
    k.current = R, S.__nurbViewer = R;
    const Ve = document.createElement("canvas");
    Ve.addEventListener("webglcontextrestored", (Q) => {
      R.renderer?.getContext().isContextLost() ? Q.stopImmediatePropagation() : R.render();
    });
    try {
      R.renderer = new rf({ canvas: Ve, antialias: !0, stencil: !0 });
    } catch {
      S.setAttribute("data-nogl", "");
    }
    const Fe = R.renderer?.domElement ?? null;
    R.renderer && Fe && (R.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), R.renderer.localClippingEnabled = !0, Fe.className = "block h-full w-full", S.appendChild(Fe), R.controls = new lf(A, Fe), R.controls.enableDamping = !0, R.controls.dampingFactor = 0.0533);
    const Ye = () => {
      if (R.raf = 0, !R.renderer || !R.controls) return;
      const Q = R.controls.update();
      Q || jb(R), R.renderer.render(M, A), R.place(), Q && R.render();
    };
    R.place = () => {
      const Q = R.part?.children.find((Te) => Te.isMesh && !mn(Te.name));
      for (const [Te, be] of (N.current.anchors ?? []).entries()) {
        const oe = D.current[Te];
        if (!oe) continue;
        const Le = Q ? Q.localToWorld(new Z(...be.point)).project(A) : null;
        if (!Le || Le.z > 1 || R.explode) {
          oe.style.visibility = "hidden";
          continue;
        }
        const St = (Le.x + 1) / 2 * R.lastW, Nt = St > R.lastW - Fb;
        oe.toggleAttribute("data-flip", Nt), oe.style.visibility = "visible", oe.style.transform = `translate(${St}px, ${(1 - Le.y) / 2 * R.lastH}px)${Nt ? " translateX(-100%)" : ""}`;
      }
      for (const [Te, be] of (N.current.sizes ?? []).entries()) {
        const oe = T.current[Te];
        if (!oe) continue;
        const Le = Q && R.localBox && !R.explode ? Yb(Q, R.localBox, be.axis, A, R.lastW, R.lastH) : null;
        if (!Le) {
          oe.style.visibility = "hidden";
          continue;
        }
        oe.style.visibility = "visible", oe.dataset.dx = String(Le.dir[0]), oe.dataset.dy = String(Le.dir[1]), oe.dataset.pxMm = String(Le.pxPerMm);
        const [St, Nt] = Le.out, Qs = oe.offsetWidth / 2, Zs = oe.offsetHeight / 2, Js = Kb + Math.min(St ? Qs / Math.abs(St) : 1 / 0, Nt ? Zs / Math.abs(Nt) : 1 / 0);
        oe.style.transform = `translate(${Le.edge[0] + St * Js - Qs}px, ${Le.edge[1] + Nt * Js - Zs}px)`;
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
      M.background = new to(Fr().stage), R.plateSize && At(R, R.plateSize), R.render();
    });
    return he.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      he.disconnect(), ke.disconnect(), R.raf && cancelAnimationFrame(R.raf), R.nudgeRaf && cancelAnimationFrame(R.nudgeRaf), R.camTimer && clearTimeout(R.camTimer), R.generation++, R.targetGeneration++, R.controls?.removeEventListener("change", je), R.controls?.dispose(), Yn(R), gd(R);
      for (const Q of z.children) Se(Q);
      nl(R), R.part && Se(R.part), R.ghost && (R.ghost.geometry.dispose(), R.ghost.material.dispose()), R.plate && Se(R.plate), Se(q), R.renderer?.setAnimationLoop(null), R.renderer?.forceContextLoss(), R.renderer?.dispose(), Fe?.remove(), delete S.__nurbViewer, k.current = null;
    };
  }, []), B(() => {
    const S = k.current;
    if (!S || !S.controls) return;
    const M = ++S.generation;
    nl(S);
    const A = () => {
      S.part && (S.root.remove(S.part), S.ghost && S.part.remove(S.ghost), Se(S.part), S.part = null, S.localBox = null);
    };
    if (!t) {
      A(), J(S, null), S.pieces = 0, N.current.onPieces?.(0), At(S, N.current.bed), Yn(S), Xt(S, [], null, null), Yt(S, N.current.section);
      return;
    }
    new no().loadAsync(t).then((I) => {
      if (M !== S.generation) {
        Se(I.scene);
        return;
      }
      const z = fb(I.scene, S.plane, ve);
      if (S.loaded = M, !z.children.length) {
        A(), Se(z), Yn(S), Xt(S, [], null, null), Yt(S, N.current.section);
        return;
      }
      const q = S.part;
      q && S.ghost && q.remove(S.ghost), S.ghost && z.add(S.ghost), rl(z, N.current.scenery ?? !0), S.hardware = N.current.hardware ?? !0, S.root.add(z), S.part = z, S.localBox = qb(z), J(S, null), S.pieces = hb(z), tl(S, N.current.camera), Xi(S, N.current.explode ?? 0, N.current.up), N.current.onPieces?.(S.pieces), At(S, N.current.bed), il(S, N.current.purge, P), C.current = N.current.camera ?? null, Gb(S), Yt(S, N.current.section), Xt(S, N.current.findings ?? [], N.current.highlight, N.current.sharpEdges, N.current.measure), q && Ks() ? (S.root.remove(q), Se(q)) : q && (S.fading = {
        group: q,
        cancel: Ib(q, z, {
          seconds: U.settle,
          render: S.render,
          onDone: () => {
            S.fading = null, S.root.remove(q), Se(q), S.render();
          }
        })
      }), S.render();
    }).catch((I) => {
      M === S.generation && console.warn(`ViewerIsland: could not load ${t}`, I);
    });
  }, [t]);
  const ae = (i ?? [0, 0, 0]).join(",");
  B(() => {
    const S = k.current;
    if (!S || !S.controls) return;
    const M = ++S.targetGeneration;
    if (S.ghost && (S.ghost.parent?.remove(S.ghost), S.ghost.geometry.dispose(), S.ghost.material.dispose(), S.ghost = null), !n) {
      S.render();
      return;
    }
    new no().loadAsync(n).then((A) => {
      if (M !== S.targetGeneration) {
        Se(A.scene);
        return;
      }
      const I = Bb(A.scene);
      if (!I) return;
      I.attributes.normal || I.computeVertexNormals();
      const z = new qe(
        I,
        new Wr({
          color: ve.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: Hr,
          clippingPlanes: [S.plane]
        })
      );
      z.name = "target";
      const q = ae.split(",").map(Number);
      z.position.set(q[0], q[1], q[2]), S.ghost = z, S.part?.add(z), S.render();
    }).catch(() => {
    });
  }, [n, ae]), B(() => {
    const S = k.current;
    !S || S.loaded !== S.generation || Xt(S, r ?? [], o, s, a);
  }, [r, o, s, a]), B(() => {
    const S = k.current;
    S && (rl(S.part, e.scenery ?? !0), S.render());
  }, [e.scenery]), B(() => {
    const S = k.current;
    S && (S.hardware = e.hardware ?? !0, yd(S), S.render());
  }, [e.hardware]), B(() => {
    const S = k.current;
    S && (At(S, l), S.render());
  }, [l?.[0], l?.[1], !l]);
  const xe = L(h);
  B(() => {
    const S = k.current, M = xe.current;
    xe.current = h, !(!S || h === void 0 || h === M) && Wb(S);
  }, [h]), B(() => {
    const S = k.current;
    S && il(S, m, P);
  }, [m, l?.[0], l?.[1]]), B(() => {
    let S = null;
    const M = () => {
      v(!0), S && clearTimeout(S), S = setTimeout(() => v(!1), Rb);
    };
    return window.addEventListener("nurb:gridfinity", M), () => {
      window.removeEventListener("nurb:gridfinity", M), S && clearTimeout(S);
    };
  }, []), B(() => {
    const S = k.current;
    S && (S.pitch = w ? Db : Xa, At(S, N.current.bed), S.render());
  }, [w]);
  const ne = (c ?? [0, 0, 1]).join(",");
  B(() => {
    const S = k.current;
    if (!S) return;
    const M = new Z(...ne.split(",").map(Number)).normalize();
    S.root.quaternion.setFromUnitVectors(M, new Z(0, 0, 1)), S.root.updateMatrixWorld(!0), S.part && (tl(S, N.current.camera), Xi(S, S.explode, N.current.up), At(S, N.current.bed), Yt(S, N.current.section), Xt(S, N.current.findings ?? [], N.current.highlight, N.current.sharpEdges, N.current.measure)), S.render();
  }, [ne]), B(() => {
    const S = k.current;
    S && Yt(S, d);
  }, [d]), B(() => {
    const S = k.current;
    S && Xi(S, p ?? 0, N.current.up);
  }, [p]);
  const H = !!e.onPick;
  B(() => {
    const S = k.current;
    S && H && J(S, null);
  }, [H]), B(() => {
    const S = k.current;
    if (!S || !S.part || !f || Ob(f, C.current)) return;
    C.current = f, S.quiet = !0;
    const M = pd(S, f, S.box);
    S.quiet = !1, M && S.render();
  }, [f]);
  const se = (S, M) => {
    const A = y.current?.getBoundingClientRect();
    if (!A?.width || !A.height) return null;
    const I = new sf();
    return I.setFromCamera(
      new of((S.clientX - A.left) / A.width * 2 - 1, -((S.clientY - A.top) / A.height) * 2 + 1),
      M.camera
    ), I;
  }, J = (S, M, A) => {
    const I = j.current, z = y.current?.getBoundingClientRect();
    I && z && M && A ? (I.textContent = `Open ${Ue(M)}`, I.style.transform = `translate(${A.clientX - z.left + 14}px, ${A.clientY - z.top + 14}px)`, I.style.visibility = "visible") : I && (I.style.visibility = "hidden"), y.current && (y.current.style.cursor = M ? "pointer" : ""), !(M === S.lit || !S.part) && (S.lit = M, vb(S.part, M), S.render());
  };
  return /* @__PURE__ */ x(
    "div",
    {
      ref: y,
      className: V("relative block h-full w-full", e.onPick && "cursor-crosshair", g),
      onPointerDown: (S) => {
        E.current = [S.clientX, S.clientY];
      },
      onPointerMove: (S) => {
        const M = k.current, { onPiece: A, onPick: I } = N.current;
        if (!M?.part || !M.pieces || !A || I || S.buttons) return;
        const z = se(S, M);
        J(M, z ? Ka(M.part, z, M.plane, M.cutting) : null, S);
      },
      onPointerLeave: () => {
        const S = k.current;
        S && J(S, null);
      },
      onPointerUp: (S) => {
        const M = E.current;
        E.current = null;
        const A = k.current, { onHighlight: I, onPick: z, onPiece: q } = N.current;
        if (!M || !A || !I && !z && !q || Math.hypot(S.clientX - M[0], S.clientY - M[1]) > 5) return;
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
        const Fe = q && A.part ? Ka(A.part, R, A.plane, A.cutting) : null;
        if (Fe && q) {
          J(A, null), q(Fe);
          return;
        }
        I?.(null);
      },
      children: [
        G.map((S, M) => /* @__PURE__ */ u(
          "div",
          {
            ref: (A) => {
              D.current[M] = A;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (A) => A.stopPropagation(),
            onPointerUp: (A) => A.stopPropagation(),
            children: S.node
          },
          S.key
        )),
        K.map((S, M) => /* @__PURE__ */ u(
          "div",
          {
            ref: (A) => {
              T.current[M] = A;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (A) => A.stopPropagation(),
            onPointerUp: (A) => A.stopPropagation(),
            onWheel: (A) => y.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", A.nativeEvent)),
            children: S.node
          },
          S.key
        )),
        /* @__PURE__ */ u(
          "div",
          {
            ref: j,
            className: "mono-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink",
            style: { visibility: "hidden" }
          }
        ),
        w && /* @__PURE__ */ u("div", { className: "mono-caption pointer-events-none absolute bottom-3 left-3 text-faint [letter-spacing:0.12em]", children: "GRID 42.0 MM" })
      ]
    }
  );
}
const Xb = te.out, Qb = { duration: U.settle, ease: Xb }, Zb = { duration: 0 };
function Jb({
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
function ev({ still: e }) {
  return /* @__PURE__ */ x(
    _.svg,
    {
      width: "11",
      height: "11",
      viewBox: "0 0 12 12",
      fill: "none",
      "aria-hidden": "true",
      className: "shrink-0",
      animate: e ? void 0 : { rotate: 360 },
      transition: e ? void 0 : { duration: U.coast * 0.6, repeat: 1 / 0, ease: "linear" },
      children: [
        /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ u("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function sl({ d: e, extra: t }) {
  return /* @__PURE__ */ x(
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
function tv({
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
  const c = re(), { status: d, run: f, pending: h } = Jb({ action: r, resetAfter: o }), m = c ? Zb : Qb, p = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ u(ev, { still: c === !0 || d !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ u(sl, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ u(sl, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], g = p.find((b) => b.key === d) ?? p[0];
  return /* @__PURE__ */ x(W, { children: [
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
        children: /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: p.map((b) => /* @__PURE__ */ x(
          _.span,
          {
            initial: !1,
            animate: b.key === d ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 },
            transition: m,
            style: { color: b.color },
            className: "col-start-1 row-start-1 flex items-center justify-center gap-1.5 whitespace-nowrap",
            children: [
              b.icon,
              b.text
            ]
          },
          b.key
        )) })
      }
    ),
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: d === "success" ? n : d === "error" ? i : "" })
  ] });
}
function Qt(e) {
  return Math.round(e * 1e6) / 1e6;
}
function nv({
  value: e,
  onValueChange: t,
  min: n,
  max: i,
  step: r,
  detents: o,
  pull: s
}) {
  const a = le(() => o.map((b) => typeof b == "number" ? { value: b } : b), [o]), l = s ?? (i - n) * 0.045, c = L(t);
  c.current = t;
  const d = le(() => a.findIndex((b) => Qt(b.value) === Qt(e)), [a, e]), f = L(d);
  f.current = d;
  const h = L(!1), m = ee(
    (b) => {
      let v = -1, w = l;
      for (let y = 0; y < a.length; y += 1) {
        const k = Math.abs(b - a[y].value);
        k <= w && (w = k, v = y);
      }
      return v >= 0 ? a[v].value : n + Math.round((b - n) / r) * r;
    },
    [l, a, n, r]
  ), p = ee(
    (b) => {
      const v = Number(b.target.value);
      if (!Number.isFinite(v)) return;
      const w = h.current;
      h.current = !1;
      const y = Qt(Math.min(i, Math.max(n, w ? v : m(v)))), k = a.findIndex((E) => Qt(E.value) === y);
      k >= 0 && k !== f.current && lt("tick"), y !== Qt(e) && c.current(y);
    },
    [a, i, n, m, e]
  ), g = ee((b) => {
    (b.key.startsWith("Arrow") || b.key === "PageUp" || b.key === "PageDown") && (h.current = !0);
  }, []);
  return { onChange: p, onKeyDown: g, activeDetent: d, detents: a, activeLabel: a[d]?.label };
}
function iv({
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
const rv = 9, Qi = /* @__PURE__ */ new Set();
function Br(e) {
  return `"nurb ${e.replace(/["\\]/g, "")}"`;
}
function sv(e) {
  if (!(typeof FontFace > "u" || typeof document > "u" || !document.fonts))
    for (const t of e)
      Qi.has(t.name) || (Qi.add(t.name), fetch(t.url).then((n) => {
        if (!n.ok) throw new Error(`${t.url} answered ${n.status}`);
        return n.arrayBuffer();
      }).then((n) => new FontFace(Br(t.name).slice(1, -1), n).load()).then((n) => document.fonts.add(n)).catch(() => Qi.delete(t.name)));
}
function ov({
  id: e,
  options: t,
  fonts: n,
  value: i,
  sample: r,
  onValue: o
}) {
  const [s, a] = F(!1), [l, c] = F(null), d = L(null), f = L(null), h = le(() => n.filter((y) => t.includes(y.name)), [n, t]), m = le(() => [...new Set(h.map((y) => y.kind))], [h]), p = h.length >= rv && m.length > 1, g = p && l ? h.filter((y) => y.kind === l) : h;
  B(() => sv(h), [h]), B(() => {
    if (!s) return;
    d.current?.scrollIntoView?.({ block: "nearest" }), f.current?.querySelector('[aria-selected="true"]')?.focus({ preventScroll: !0 });
    const y = (k) => {
      d.current?.contains(k.target) || a(!1);
    };
    return document.addEventListener("pointerdown", y), () => document.removeEventListener("pointerdown", y);
  }, [s]);
  const b = (y) => r.trim() || y, v = (y) => {
    o(y), a(!1), d.current?.querySelector("button")?.focus();
  }, w = (y) => {
    const k = [...f.current?.querySelectorAll('[role="option"]') ?? []], E = k.indexOf(document.activeElement);
    if (y.key === "ArrowDown" || y.key === "ArrowUp") {
      y.preventDefault();
      const C = y.key === "ArrowDown" ? Math.min(E + 1, k.length - 1) : Math.max(E - 1, 0);
      k[C]?.focus();
    } else y.key === "Escape" && (y.preventDefault(), a(!1), d.current?.querySelector("button")?.focus());
  };
  return /* @__PURE__ */ x("div", { ref: d, className: "flex flex-col gap-1.5", children: [
    /* @__PURE__ */ x(
      "button",
      {
        id: e,
        type: "button",
        "aria-haspopup": "listbox",
        "aria-expanded": s,
        onClick: () => a((y) => !y),
        className: V(
          "flex w-full items-center gap-2 rounded-control border bg-raised px-2 py-1 text-left outline-none transition-colors focus-visible:border-accent",
          s ? "border-accent" : "border-line hover:border-ink-soft"
        ),
        children: [
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-lg leading-7 text-ink", style: { fontFamily: Br(i) }, children: b(i) }),
          /* @__PURE__ */ u("span", { className: "shrink-0 text-xs text-muted", children: i }),
          /* @__PURE__ */ u($, { name: s ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ]
      }
    ),
    s ? /* @__PURE__ */ x("div", { className: "flex flex-col overflow-hidden rounded-control border border-line bg-ground", onKeyDown: w, children: [
      p ? /* @__PURE__ */ u("div", { role: "group", "aria-label": "Kind of lettering", className: "flex flex-wrap gap-0.5 border-b border-line-soft p-1.5", children: [null, ...m].map((y) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          "aria-pressed": l === y,
          onClick: () => c(y),
          className: V(
            "rounded-control px-2 py-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent",
            l === y ? "bg-ink font-medium text-ground" : "text-ink-soft hover:bg-raised hover:text-ink"
          ),
          children: y ? y[0].toUpperCase() + y.slice(1) : "All"
        },
        y ?? "all"
      )) }) : null,
      /* @__PURE__ */ u("div", { ref: f, role: "listbox", "aria-labelledby": `${e}-label`, className: "flex max-h-72 flex-col overflow-y-auto p-1", children: g.map((y) => {
        const k = y.name === i;
        return /* @__PURE__ */ x(
          "div",
          {
            role: "option",
            "aria-selected": k,
            tabIndex: -1,
            onClick: () => v(y.name),
            onKeyDown: (E) => {
              (E.key === "Enter" || E.key === " ") && (E.preventDefault(), v(y.name));
            },
            className: V(
              "flex cursor-pointer items-center gap-2 rounded-control px-2 py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
              k ? "bg-raised" : "hover:bg-raised"
            ),
            children: [
              /* @__PURE__ */ x("span", { className: "flex min-w-0 flex-1 flex-col", children: [
                /* @__PURE__ */ u("span", { className: "truncate text-xl leading-8 text-ink", style: { fontFamily: Br(y.name) }, children: b(y.name) }),
                /* @__PURE__ */ u("span", { className: V("text-xs leading-4", k ? "font-medium text-ink-soft" : "text-muted"), children: y.name })
              ] }),
              /* @__PURE__ */ u("span", { className: "flex w-3.5 shrink-0 justify-center text-accent", children: k ? /* @__PURE__ */ u($, { name: "check" }) : null })
            ]
          },
          y.name
        );
      }) })
    ] }) : null
  ] });
}
const xd = te.out, bd = 2.5, On = 20, av = 10;
function lv({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = F(0), [o, s] = F("idle"), a = L("idle"), l = L(!1), c = L(0), d = L(0), f = L(0), h = L(null), m = L(e);
  m.current = e;
  const p = ee((y) => {
    a.current = y, s(y);
  }, []), g = ee(() => {
    cancelAnimationFrame(f.current), f.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), p("idle");
  }, [p]), b = ee(
    (y) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = y ?? null, l.current = !0, p("holding"), lt("press"), f.current)) return;
      d.current = performance.now();
      const k = (E) => {
        const C = Math.min(64, E - d.current);
        if (d.current = E, c.current += l.current ? C : -C * bd, c.current >= t) {
          f.current = 0, c.current = t, l.current = !1, h.current = null, r(On), p("committed"), m.current();
          return;
        }
        if (c.current <= 0) {
          f.current = 0, c.current = 0, h.current = null, r(0), p("idle");
          return;
        }
        const N = Math.min(On, Math.floor(c.current / t * On));
        r((P) => P === N ? P : N), f.current = requestAnimationFrame(k);
      };
      f.current = requestAnimationFrame(k);
    },
    [n, t, p]
  ), v = ee(() => {
    a.current === "holding" && (l.current = !1, h.current = null, p("releasing"));
  }, [p]);
  return B(() => {
    const y = () => v(), k = () => {
      document.hidden && v();
    };
    return window.addEventListener("blur", y), document.addEventListener("visibilitychange", k), () => {
      window.removeEventListener("blur", y), document.removeEventListener("visibilitychange", k), cancelAnimationFrame(f.current), f.current = 0;
    };
  }, [v]), { bind: {
    onPointerDown: (y) => {
      y.pointerType === "mouse" && y.button !== 0 || (y.currentTarget.setPointerCapture?.(y.pointerId), b({ x: y.clientX, y: y.clientY }));
    },
    onPointerMove: (y) => {
      const k = h.current;
      a.current !== "holding" || !k || Math.hypot(y.clientX - k.x, y.clientY - k.y) > av && v();
    },
    onPointerUp: v,
    onPointerCancel: v,
    onPointerLeave: v,
    onKeyDown: (y) => {
      if (y.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (y.preventDefault(), g());
        return;
      }
      y.repeat || (y.key === " " || y.key === "Enter") && (y.preventDefault(), b());
    },
    onKeyUp: (y) => {
      (y.key === " " || y.key === "Enter") && v();
    },
    onBlur: v,
    onClick: (y) => y.preventDefault(),
    onContextMenu: (y) => y.preventDefault()
  }, phase: o, progress: i / On, reset: g };
}
function cv({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: o = !1,
  className: s
}) {
  const { bind: a, phase: l, reset: c } = lv({ onConfirm: i, holdMs: n, disabled: o }), d = re(), f = Re(), h = l === "committed", m = Math.round(n / 100) / 10, p = Au(0), g = U0(p, (b) => `inset(0 ${(1 - b) * 100}% 0 0)`);
  return B(() => {
    if (!h) return;
    const b = setTimeout(c, 1600);
    return () => clearTimeout(b);
  }, [h, c]), B(() => {
    if (d) {
      p.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const w = Hi(p, 1, { duration: U.tick, ease: "linear" });
      return () => w.stop();
    }
    const b = p.get();
    if (l === "holding") {
      const w = Hi(p, 1, { duration: n * (1 - b) / 1e3, ease: "linear" });
      return () => w.stop();
    }
    const v = Hi(p, 0, { duration: n * b / bd / 1e3, ease: xd });
    return () => v.stop();
  }, [l, n, d, p]), /* @__PURE__ */ x(
    Ce,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": o || h,
      "aria-describedby": f,
      className: `relative isolate select-none overflow-hidden ${s ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ u(ol, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ u(
          _.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ u(ol, { committed: h, label: e, confirmLabel: t })
          }
        ),
        /* @__PURE__ */ x("span", { id: f, className: "sr-only", children: [
          "Press and hold for ",
          m,
          " seconds to confirm. Let go early and nothing happens."
        ] }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: h ? t : "" })
      ]
    }
  );
}
function ol({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: U.settle, ease: xd };
  return /* @__PURE__ */ x("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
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
    /* @__PURE__ */ x(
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
const uv = te.out;
function dv({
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
  }, []), /* @__PURE__ */ x(
    _.dialog,
    {
      ref: s,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: U.settle, ease: uv },
      onCancel: (l) => {
        l.preventDefault(), o();
      },
      onClick: (l) => {
        l.target === l.currentTarget && o();
      },
      className: "panel m-auto w-[320px] max-w-[calc(100vw-32px)] p-0 text-ink backdrop:bg-scrim/30 backdrop:transition-colors backdrop:duration-[240ms] starting:backdrop:bg-scrim/0",
      children: [
        /* @__PURE__ */ x("div", { className: "flex flex-col gap-1.5 px-4 pt-4 pb-3.5", children: [
          /* @__PURE__ */ u("h2", { id: "confirm-title", className: "font-display text-[16px] leading-5 font-bold tracking-[-0.02em] text-ink", children: e }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: t })
        ] }),
        /* @__PURE__ */ x("div", { className: "flex justify-end gap-1.5 border-t border-line-soft px-4 py-3", children: [
          /* @__PURE__ */ u(Ce, { ref: a, variant: "outline", onClick: o, children: "Cancel" }),
          i ? /* @__PURE__ */ u(cv, { label: n, confirmLabel: "Done", holdMs: 1200, onConfirm: r }) : /* @__PURE__ */ u(Ce, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
const fv = te.out;
function Ys({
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
  const [m, p] = F(!1), [g, b] = F(""), [v, w] = F(), y = L(null), k = L(null), E = L(null), C = Re(), N = L(f);
  N.current = f, B(() => {
    N.current?.(m), m || b("");
  }, [m]);
  const P = g.trim().toLowerCase(), D = P ? t.filter((T) => typeof T.label == "string" && T.label.toLowerCase().includes(P)) : t;
  return Wt(() => {
    if (!m || !l) return;
    const T = E.current?.getBoundingClientRect();
    T && w({
      position: "fixed",
      ...i ? { bottom: window.innerHeight - T.top + 4 } : { top: T.bottom + 4 },
      ...n === "right" ? { right: window.innerWidth - T.right } : { left: T.left }
    });
  }, [m, l, n, i]), B(() => {
    if (!m) return;
    const T = (G) => {
      const K = G.target;
      !y.current?.contains(K) && !k.current?.contains(K) && p(!1);
    }, j = (G) => {
      G.key === "Escape" && (p(!1), E.current?.focus());
    };
    return document.addEventListener("pointerdown", T), document.addEventListener("keydown", j), () => {
      document.removeEventListener("pointerdown", T), document.removeEventListener("keydown", j);
    };
  }, [m]), /* @__PURE__ */ x("div", { ref: y, className: V("relative", r), children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: E,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": m,
        "aria-controls": C,
        disabled: c,
        onClick: (T) => {
          T.preventDefault(), T.stopPropagation(), p((j) => !j);
        },
        onKeyDown: (T) => T.stopPropagation(),
        className: V(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (s ? "rounded-full" : "size-5"),
          !s && (m ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: s ? s(m) : /* @__PURE__ */ u($, { name: "dots" })
      }
    ),
    Td(
      l,
      /* @__PURE__ */ u(ge, { children: m ? /* @__PURE__ */ x(
        kd,
        {
          id: C,
          ref: k,
          style: l ? v ?? { position: "fixed", top: 0, left: 0, visibility: "hidden" } : void 0,
          className: V(
            "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
            // A sticky find field sits flush with the top, so nothing scrolls past above it.
            h ? a ? null : "pb-1" : a ? "pt-1" : "py-1",
            !l && (i ? "absolute bottom-full mb-1" : "absolute top-full mt-1"),
            !l && (n === "right" ? "right-0" : "left-0"),
            o
          ),
          children: [
            h ? /* @__PURE__ */ x("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ u($, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ u(
                "input",
                {
                  ref: hv,
                  value: g,
                  onChange: (T) => b(T.target.value),
                  onKeyDown: (T) => {
                    T.key === "Enter" && D[0] && (D[0].onSelect(), p(!1));
                  },
                  placeholder: h,
                  "aria-label": h,
                  className: "mono-id min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            h && D.length === 0 ? /* @__PURE__ */ u("div", { className: "mono-id flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ u(
              wd,
              {
                items: D,
                onPick: (T) => {
                  T.onSelect(), T.keepOpen || p(!1);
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
function vd() {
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
  }, a = Td(
    !0,
    /* @__PURE__ */ u(ge, { children: e ? /* @__PURE__ */ u(
      kd,
      {
        id: o,
        ref: r,
        style: n,
        className: "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ u(
          wd,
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
function wd({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ u(W, { children: e.map((i, r) => /* @__PURE__ */ x(_r, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ x(W, { children: [
      r > 0 ? /* @__PURE__ */ u("div", { className: "my-1 border-t border-line-soft", role: "separator" }) : null,
      /* @__PURE__ */ u("div", { className: "flex h-6 items-center px-3 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: i.section })
    ] }) : null,
    /* @__PURE__ */ x(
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
          n ? /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ u($, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ u($, { name: i.icon }) : null,
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ u("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function kd({
  id: e,
  ref: t,
  style: n,
  className: i,
  children: r
}) {
  const o = Rg();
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
      transition: { duration: U.tick, ease: fv },
      style: n,
      className: i,
      children: r
    }
  );
}
function hv(e) {
  e?.focus({ preventScroll: !0 });
}
function Td(e, t) {
  return e && typeof document < "u" ? Dl(t, document.body) : t;
}
const al = "chrome flex h-[30px] items-center rounded-[3px] border border-line transition-colors focus-visible:outline-2 focus-visible:outline-accent";
function pv({ variants: e, current: t, dirty: n, onPick: i, onSave: r, onDelete: o }) {
  const [s, a] = F(!1), [l, c] = F(""), [d, f] = F(!1), [h, m] = F(null), [p, g] = F(null), b = l.trim(), v = e.some((C) => C.name === b), w = () => {
    c(t?.name ?? ""), m(null), a(!0);
  }, y = async (C) => {
    if (C.preventDefault(), !(!b || d)) {
      f(!0), m(null);
      try {
        await r(b), a(!1);
      } catch (N) {
        m(N instanceof Error ? N.message : "That variant did not save.");
      } finally {
        f(!1);
      }
    }
  };
  if (s)
    return /* @__PURE__ */ x("form", { className: "flex flex-col gap-1.5 pb-3", onSubmit: (C) => {
      y(C);
    }, children: [
      /* @__PURE__ */ u(ll, { htmlFor: "variant-name", children: "Save these values as" }),
      /* @__PURE__ */ x("div", { className: "flex flex-col gap-1.5 px-4", children: [
        /* @__PURE__ */ x("div", { className: "flex items-center gap-1.5", children: [
          /* @__PURE__ */ u(
            "input",
            {
              id: "variant-name",
              autoFocus: !0,
              value: l,
              maxLength: 40,
              placeholder: "0.6 nozzle, Large, PETG",
              onChange: (C) => c(C.target.value),
              onKeyDown: (C) => {
                C.key === "Escape" && a(!1);
              },
              className: "h-[30px] min-w-0 flex-1 rounded-[3px] border border-accent bg-transparent px-2.5 text-[13px] text-ink outline-none placeholder:text-faint"
            }
          ),
          /* @__PURE__ */ u(
            "button",
            {
              type: "submit",
              disabled: !b || d,
              className: "mono-label h-[30px] shrink-0 rounded-[3px] bg-ink px-3 text-ground transition-opacity disabled:opacity-40",
              children: d ? "Saving" : v ? "Replace" : "Save"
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
        /* @__PURE__ */ u("p", { className: V("text-xs leading-4", h ? "text-fail" : "text-muted"), children: h ?? (v ? `${b} gets these values in place of the ones it has.` : "Pick it here later. The part's defaults stay as they are.") })
      ] })
    ] });
  const k = t?.name ?? (n ? "Not saved" : "Defaults"), E = [
    { label: "Defaults", checked: !t && !n, onSelect: () => i(null) },
    ...e.map((C) => ({
      label: C.name,
      checked: t?.name === C.name,
      title: C.dropped.length ? `Saved with ${C.dropped.join(", ")}, which this part no longer has` : void 0,
      onSelect: () => i(C)
    })),
    ...t ? [{ label: `Delete ${t.name}`, tone: "danger", separated: !0, onSelect: () => g(t.name) }] : []
  ];
  return /* @__PURE__ */ x("div", { className: "flex flex-col pb-3", children: [
    p ? /* @__PURE__ */ u(
      dv,
      {
        title: `Delete ${p}?`,
        onCancel: () => g(null),
        onConfirm: () => {
          o(p), g(null);
        },
        children: "Its saved values are gone for good. The part and its other variants stay as they are."
      }
    ) : null,
    /* @__PURE__ */ u(ll, { children: "Variant" }),
    /* @__PURE__ */ x("div", { className: "flex items-center gap-1.5 px-4", children: [
      e.length > 0 ? /* @__PURE__ */ u(
        Ys,
        {
          label: "Pick a variant",
          items: E,
          align: "left",
          className: "min-w-0 flex-1",
          menuClassName: "min-w-[200px]",
          triggerClassName: V(al, "w-full gap-2 px-2.5"),
          trigger: (C) => /* @__PURE__ */ x(W, { children: [
            /* @__PURE__ */ u("span", { className: V("min-w-0 flex-1 truncate text-left text-[13px] font-medium", t ? "text-ink" : "text-ink-soft"), children: k }),
            /* @__PURE__ */ u($, { name: C ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
          ] })
        }
      ) : /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 text-xs leading-4 text-muted", children: "Save these values under a name to come back to them." }),
      /* @__PURE__ */ u("button", { type: "button", onClick: w, className: V(al, "mono-label shrink-0 px-2.5 text-ink-soft hover:border-accent hover:text-ink"), children: "Save as new" })
    ] })
  ] });
}
function ll({ children: e, htmlFor: t }) {
  return /* @__PURE__ */ x("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("label", { htmlFor: t, className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function mv(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -Nd(e));
  return { lo: _t(Math.floor(n / r) * r, r), hi: _t(Math.ceil(i / r) * r, r), step: r };
}
function Sd(e, t) {
  const n = mv(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function Nd(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function _t(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const gv = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork"]);
function ui(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : gv.has(e.kind);
}
const Zi = 200;
function yv(e, t) {
  const n = {};
  for (const i of e) {
    if (!ui(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function xv(e, t, n, i) {
  const r = e.filter(ui), o = n.filter((s) => r.every((a) => (t[a.name] ?? a.default) === (s.values[a.name] ?? a.default)));
  return o.find((s) => s.name === i) ?? o[0] ?? null;
}
const bv = /wall|thickness|lip|rim|shell/;
function vv(e, t, n = 0.4, i = "default") {
  if (e.kind !== "float" || typeof e.default != "number") return [];
  const { lo: r, hi: o, step: s } = Sd(e, !1), a = (d) => Number.isFinite(d) && d >= r && d <= o, l = [{ value: e.default, label: i }];
  for (const d of t ?? [])
    a(d.value_mm) && l.push({ value: d.value_mm, label: "measured" });
  if (bv.test(e.name.toLowerCase()) && n > 0)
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
const cl = "More";
function wv(e) {
  if (!e.some((i) => i.group || i.main)) return { lead: e, folds: [] };
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const i of e)
    i.main || (i.group ? t.set(i.group, [...t.get(i.group) ?? [], i]) : n.push(i));
  return n.length && t.set(cl, [...t.get(cl) ?? [], ...n]), { lead: e.filter((i) => i.main), folds: [...t].map(([i, r]) => ({ name: i, params: r })) };
}
const $r = te.out, ul = "mm", dl = 4, kv = 60, fl = 6;
function Ct(e, t, n) {
  return String(t ? Math.round(e) : _t(e, n));
}
function Tv(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function Ne(e) {
  return e.replace(/_/g, " ");
}
function Bn({ children: e }) {
  return /* @__PURE__ */ x("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function Sv({
  fold: e,
  open: t,
  changed: n,
  onToggle: i,
  children: r
}) {
  const o = re(), s = Re();
  return /* @__PURE__ */ x("div", { className: "border-t border-line-soft last:border-b", children: [
    /* @__PURE__ */ x(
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
          /* @__PURE__ */ u("span", { className: V("text-faint transition-transform", !t && "-rotate-90"), children: /* @__PURE__ */ u($, { name: "chevron-down" }) })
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
        transition: { duration: o ? 0 : U.settle, ease: $r },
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
function hl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  measurements: r,
  nozzle: o,
  restLabel: s,
  onValue: a
}) {
  const l = t.kind === "int", c = Sd(t, l), d = Math.min(c.lo, n), f = Math.max(c.hi, n), h = l ? 1 : Math.min(c.step, 10 ** -Nd(n)), [m, p] = F(() => Ct(n, l, h)), g = L(!1);
  if (!g.current) {
    const M = Ct(n, l, h);
    M !== m && p(M);
  }
  const b = re(), v = le(
    () => vv(t, r, o, s),
    [t, r, o, s]
  ), w = nv({
    value: n,
    onValueChange: a,
    min: d,
    max: f,
    step: h,
    detents: v,
    pull: (f - d) * 0.045
  }), [y, k] = F(null), [E, C] = F(0);
  B(() => {
    if (!y) return;
    C(y.end === "max" ? 3 : -3);
    const M = setTimeout(() => C(0), b ? 0 : U.tick * 1e3), A = setTimeout(() => k(null), 1200);
    return () => {
      clearTimeout(M), clearTimeout(A);
    };
  }, [y, b]);
  const N = (M) => k({ end: M }), P = (M) => {
    if (l) {
      a(Math.round(Number(M.target.value)));
      return;
    }
    w.onChange(M);
  }, D = L(!1), T = L(!1), j = (M) => {
    M.button === 0 && (D.current = !0, T.current = !1);
  }, G = (M) => {
    if (!D.current) return;
    const A = M.currentTarget.getBoundingClientRect(), I = M.clientX > A.right + fl ? "max" : M.clientX < A.left - fl ? "min" : null;
    if (!I) {
      T.current = !1;
      return;
    }
    T.current || (I === "max" && n >= f ? (T.current = !0, N("max")) : I === "min" && n <= d && (T.current = !0, N("min")));
  }, K = () => {
    D.current = !1, T.current = !1;
  }, ye = (M) => {
    const A = M.key === "ArrowRight" || M.key === "ArrowUp" || M.key === "PageUp", I = M.key === "ArrowLeft" || M.key === "ArrowDown" || M.key === "PageDown";
    A && n >= f ? N("max") : I && n <= d && N("min"), w.onKeyDown(M);
  }, ae = () => {
    g.current = !1;
    const M = Number(m), A = l ? Math.round(M) : M;
    if (m.trim() === "" || !Number.isFinite(M) || A === n) {
      p(Ct(n, l, h));
      return;
    }
    a(A);
  }, xe = (M, A, I) => {
    const z = l ? Math.round(M + A * I) : _t(M + A * I, I);
    return z !== n && a(z), z;
  }, ne = L(null), H = L(0), se = (M) => {
    M.button === 0 && (ne.current = { x: M.clientX, from: n, step: h, scrubbing: !1 });
  }, J = (M) => {
    const A = ne.current;
    if (!A) return;
    const I = M.clientX - A.x;
    if (!A.scrubbing) {
      if (Math.abs(I) < dl) return;
      A.scrubbing = !0, M.currentTarget.setPointerCapture?.(M.pointerId);
    }
    const z = n;
    if (xe(A.from, Math.round(I / dl), A.step) === z) return;
    const R = Date.now();
    R - H.current >= kv && (H.current = R, lt("tick"));
  }, S = (M) => {
    const A = ne.current;
    ne.current = null, A?.scrubbing && M.currentTarget.hasPointerCapture?.(M.pointerId) && M.currentTarget.releasePointerCapture(M.pointerId);
  };
  return /* @__PURE__ */ x("div", { className: "flex flex-col gap-1 px-4", children: [
    /* @__PURE__ */ x("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ x("div", { className: "flex min-w-0 items-center gap-1.5", children: [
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
      /* @__PURE__ */ x("div", { className: "flex shrink-0 items-baseline gap-1.5", children: [
        w.activeLabel ? /* @__PURE__ */ u("span", { className: "mono-caption text-faint", children: w.activeLabel }) : null,
        /* @__PURE__ */ u(
          "input",
          {
            value: m,
            onChange: (M) => {
              g.current = !0, p(M.target.value);
            },
            onBlur: ae,
            onPointerDown: se,
            onPointerMove: J,
            onPointerUp: S,
            onPointerCancel: S,
            onKeyDown: (M) => {
              if (M.key === "Enter" && ae(), M.key === "Escape") {
                const A = ne.current;
                ne.current = null, g.current = !1, A?.scrubbing ? a(A.from) : p(Ct(n, l, h));
              }
              (M.key === "ArrowUp" || M.key === "ArrowDown") && (M.preventDefault(), xe(n, (M.key === "ArrowUp" ? 1 : -1) * (M.shiftKey ? 10 : 1), h));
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
    /* @__PURE__ */ x(
      _.div,
      {
        className: "relative",
        animate: { x: E },
        transition: { duration: b ? 0 : U.tick, ease: $r },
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
              onChange: P,
              onKeyDown: ye,
              onPointerDown: j,
              onPointerMove: G,
              onPointerUp: K,
              onPointerCancel: K,
              onLostPointerCapture: K,
              "aria-label": Ne(t.name),
              "aria-valuetext": `${n}`,
              className: "param-slider w-full",
              style: { "--pct": f === d ? 0 : (n - d) / (f - d) }
            }
          ),
          /* @__PURE__ */ u(iv, { detents: w.detents, min: d, max: f, activeDetent: w.activeDetent })
        ]
      }
    ),
    /* @__PURE__ */ u(ge, { children: y ? /* @__PURE__ */ u(
      _.p,
      {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: b ? 0 : U.settle, ease: $r },
        className: "mono-caption text-accent-ink",
        children: y.end === "max" ? `${Ct(f, l, h)} ${ul} · widest this will go` : `${Ct(d, l, h)} ${ul} · thinnest this will go`
      }
    ) : null })
  ] });
}
function pl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  return /* @__PURE__ */ x("div", { className: "flex items-center gap-2 px-4 py-1", children: [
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
function ml({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = L(n);
  return /* @__PURE__ */ x("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ x("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ x("div", { className: "flex min-w-0 items-center gap-1.5", children: [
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
      n.length > Zi * 0.8 ? /* @__PURE__ */ x("span", { className: "mono-caption shrink-0 text-faint tabular-nums", children: [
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
function gl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r,
  fonts: o,
  sample: s = ""
}) {
  const a = t.options ?? [], l = !!(t.font && o?.length), c = a.length <= 3 && a.every((d) => d.length <= 10);
  return /* @__PURE__ */ x("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ x("div", { className: "flex min-w-0 items-center gap-1.5", children: [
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
    l ? /* @__PURE__ */ u(ov, { id: e, options: a, fonts: o ?? [], value: n, sample: s, onValue: r }) : c ? /* @__PURE__ */ u(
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
const yl = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
];
function xl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = n.toLowerCase(), s = yl.some((a) => a.hex === o);
  return /* @__PURE__ */ x("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ x("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ x("div", { className: "flex min-w-0 items-center gap-1.5", children: [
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
    /* @__PURE__ */ x("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex items-center gap-1.5", children: [
      yl.map((a) => /* @__PURE__ */ u(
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
function bl({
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
    const b = g.target.files?.[0];
    if (g.target.value = "", !(!b || !r)) {
      a(!0), c(null);
      try {
        const v = await r.onAdd(b);
        h.current && f.current(v);
      } catch (v) {
        h.current && c(`${b.name} was not added: ${v instanceof Error ? v.message : String(v)}`);
      } finally {
        h.current && a(!1);
      }
    }
  }, p = "flex size-12 shrink-0 items-center justify-center rounded-control border transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
  return /* @__PURE__ */ x("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ x("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ x("div", { className: "flex min-w-0 items-center gap-1.5", children: [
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
    /* @__PURE__ */ x("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex flex-wrap items-center gap-2", children: [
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
      r ? /* @__PURE__ */ x(
        "label",
        {
          title: "Add a logo or drawing: an SVG, PNG or JPG",
          className: V(
            p,
            "cursor-pointer border-dashed border-panel-edge text-muted hover:border-accent hover:text-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
            s && "animate-pulse cursor-progress"
          ),
          children: [
            /* @__PURE__ */ u($, { name: "plus" }),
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
const Nv = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function tw({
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
  onDeleteVariant: b,
  fonts: v
}) {
  const w = le(() => e.filter(ui), [e]), y = le(() => e.filter((A) => !ui(A)), [e]), { lead: k, folds: E } = le(() => wv(w), [w]), C = k.filter((A) => A.kind === "bool"), N = k.filter((A) => A.kind === "int" || A.kind === "float"), P = [
    ...k.filter((A) => A.kind === "artwork"),
    ...k.filter((A) => A.kind === "str"),
    ...k.filter((A) => A.kind === "choice")
  ], D = k.filter((A) => A.kind === "color"), [T, j] = F({}), G = (A) => T[A] ?? k.length === 0, K = w.find((A) => A.kind === "str" && A.name === "text") ?? w.find((A) => A.kind === "str"), ye = K ? String(i[K.name] ?? K.default) : "", ae = le(() => yv(e, i), [e, i]), xe = Object.keys(ae).length, [ne, H] = F(null), se = le(() => xv(e, i, p, ne), [e, i, p, ne]), J = Re(), S = (A, I) => {
    r({ ...i, [A]: I });
  }, M = (A) => {
    const I = { id: `${J}${A.name}`, param: A, dirty: A.name in ae }, z = i[A.name] ?? A.default;
    if (A.kind === "bool") return /* @__PURE__ */ u(pl, { ...I, value: z, onValue: (R) => S(A.name, R) }, A.name);
    if (A.kind === "int" || A.kind === "float")
      return /* @__PURE__ */ u(
        hl,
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
      return /* @__PURE__ */ u(gl, { ...I, value: String(z), onValue: (R) => S(A.name, R), fonts: v, sample: ye }, A.name);
    if (A.kind === "artwork")
      return /* @__PURE__ */ u(bl, { ...I, value: String(z), source: f, onValue: (R) => S(A.name, R) }, A.name);
    const q = A.kind === "str" ? ml : xl;
    return /* @__PURE__ */ u(q, { ...I, value: String(z), onValue: (R) => S(A.name, R) }, A.name);
  };
  return w.length === 0 && !h ? null : /* @__PURE__ */ x("div", { className: "flex min-h-0 flex-1 flex-col", role: "group", "aria-label": "Part parameters", children: [
    c ? /* @__PURE__ */ x("div", { className: "border-b border-line-soft bg-fail-wash px-4 py-2.5", children: [
      /* @__PURE__ */ x("p", { className: "mono-label flex items-center gap-2 text-fail", children: [
        /* @__PURE__ */ u($, { name: "warning" }),
        "Build failed at these values"
      ] }),
      /* @__PURE__ */ u("p", { className: "mt-1 text-xs leading-4 text-ink-soft", children: c }),
      /* @__PURE__ */ u("p", { className: "mt-0.5 text-xs leading-4 text-muted", children: "Showing the last part that built." })
    ] }) : null,
    /* @__PURE__ */ x("div", { className: "flex min-h-0 flex-1 flex-col overflow-y-auto pb-3", children: [
      g && w.length > 0 ? /* @__PURE__ */ u(
        pv,
        {
          variants: p,
          current: se,
          dirty: xe > 0,
          onPick: (A) => {
            H(A?.name ?? null), r(A ? { ...A.values } : {});
          },
          onSave: async (A) => {
            await g(A), H(A);
          },
          onDelete: (A) => b?.(A)
        }
      ) : null,
      y.length > 0 ? /* @__PURE__ */ x(W, { children: [
        /* @__PURE__ */ u(Bn, { children: "Set by the plan" }),
        /* @__PURE__ */ u("dl", { className: "flex flex-col", children: y.map((A) => /* @__PURE__ */ x("div", { className: "flex items-center gap-[9px] px-4 py-1.5", title: A.description, children: [
          /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u($, { name: "lock" }) }),
          /* @__PURE__ */ u("dt", { className: "mono-id min-w-0 flex-1 truncate uppercase text-muted [letter-spacing:0.06em]", children: Ne(A.name) }),
          /* @__PURE__ */ u("dd", { className: "mono-value text-muted", children: String(i[A.name] ?? A.default) })
        ] }, A.name)) })
      ] }) : null,
      P.length > 0 ? /* @__PURE__ */ x(W, { children: [
        /* @__PURE__ */ u(Bn, { children: "Yours to set" }),
        /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pb-2", children: P.map((A) => {
          const I = {
            id: `${J}${A.name}`,
            param: A,
            value: String(i[A.name] ?? A.default),
            dirty: A.name in ae,
            onValue: (z) => S(A.name, z)
          };
          return A.kind === "artwork" ? /* @__PURE__ */ u(bl, { ...I, source: f }, A.name) : A.kind === "str" ? /* @__PURE__ */ u(ml, { ...I }, A.name) : /* @__PURE__ */ u(gl, { ...I, fonts: v, sample: ye }, A.name);
        }) })
      ] }) : null,
      D.length > 0 || h ? /* @__PURE__ */ x(W, { children: [
        /* @__PURE__ */ u(Bn, { children: "Colors" }),
        /* @__PURE__ */ x("div", { className: "flex flex-col gap-3 pb-2", children: [
          D.map((A) => /* @__PURE__ */ u(
            xl,
            {
              id: `${J}${A.name}`,
              param: A,
              value: String(i[A.name] ?? A.default),
              dirty: A.name in ae,
              onValue: (I) => S(A.name, I)
            },
            A.name
          )),
          h ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-1 px-4", children: /* @__PURE__ */ x(
            "button",
            {
              type: "button",
              title: "Writes the request in the chat for you to send",
              onClick: () => h(D.length > 0),
              className: "mono-label flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
              children: [
                /* @__PURE__ */ u($, { name: "chat" }),
                D.length > 0 ? "Suggest other colors" : "Suggest colors"
              ]
            }
          ) }) : null
        ] })
      ] }) : null,
      C.length + N.length > 0 ? /* @__PURE__ */ u(Bn, { children: "Yours to drag" }) : null,
      /* @__PURE__ */ x("div", { className: "flex flex-col gap-3", children: [
        C.map((A) => /* @__PURE__ */ u(
          pl,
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
          hl,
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
      E.length > 0 ? /* @__PURE__ */ u("div", { className: V(k.length > 0 || y.length > 0 ? "mt-4" : "mt-1"), children: E.map((A) => /* @__PURE__ */ u(
        Sv,
        {
          fold: A,
          open: G(A.name),
          changed: A.params.some((I) => I.name in ae),
          onToggle: () => j((I) => ({ ...I, [A.name]: !G(A.name) })),
          children: A.params.map(M)
        },
        A.name
      )) }) : null
    ] }),
    l?.size_mm ? /* @__PURE__ */ x("div", { className: "chrome flex shrink-0 flex-col gap-0.5 border-t border-line-soft px-4 py-2", children: [
      /* @__PURE__ */ x("span", { className: "mono-caption text-muted", children: [
        l.size_mm.map((A) => Math.round(A * 10) / 10).join(" × "),
        " mm",
        l.pieces && l.pieces > 1 ? ` · prints in ${l.pieces} pieces` : null,
        l.pieces && l.pieces > 1 && l.joint ? `, ${Nv[l.joint]}` : null,
        s ? " · rebuilding" : null
      ] }),
      l.pieces && l.pieces > 1 && m && !e.some((A) => A.name === "joint") ? (
        // A part that already offers the joint has its picker above; this is for one that does not.
        /* @__PURE__ */ x(
          "button",
          {
            type: "button",
            title: "Writes the request in the chat for you to send",
            onClick: m,
            className: "mono-label mt-1 flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u($, { name: "chat" }),
              "Choose how the pieces join"
            ]
          }
        )
      ) : null,
      l.meshes?.length ? (
        // A part cut from an attached file is triangles, not a solid: say which
        // files, so the missing chamfers and STEP export have a visible reason.
        /* @__PURE__ */ x("span", { className: "text-xs leading-4 text-ink-soft", "data-testid": "mesh-sources", children: [
          "Made from ",
          Tv(l.meshes)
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
    xe > 0 ? /* @__PURE__ */ x("div", { className: "chrome mx-4 mb-3 flex flex-col gap-2 rounded-content bg-accent-wash p-2 pl-3", children: [
      /* @__PURE__ */ x("div", { className: "flex h-6 items-center gap-2", children: [
        /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-accent" }),
        /* @__PURE__ */ x("span", { className: "mono-id flex-1 whitespace-nowrap uppercase text-accent-ink tabular-nums [letter-spacing:0.08em]", children: [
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
        tv,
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
const Ad = Ur(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: o, children: s, ...a }, l) {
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
  }), [f]), typeof document > "u" ? null : Dl(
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
}), Cd = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
];
function Av(e) {
  if (e.state === "queued") return "Estimate · slicing…";
  if (e.state === "failed") return `Estimate · ${e.error ?? "unavailable"}`;
  const t = [
    e.grams ? `${Math.round(e.grams)} g` : null,
    e.seconds ? `${(e.seconds / 3600).toFixed(1)} hr` : null
  ].filter(Boolean);
  return `Estimate · ${t.length ? t.join(" · ") : "unavailable"}`;
}
const Pd = "nurb.exportFormat";
function Cv() {
  try {
    const e = localStorage.getItem(Pd);
    if (Cd.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function nw({ partId: e, export: t, status: n, revision: i, runId: r, openIn: o }) {
  const [s, a] = F(Cv), [l, c] = F(!1), [d, f] = F(null), [h, m] = F(null), p = L(null), g = L(null), b = L(null), v = L(null), w = L(0), y = L({ partId: e, revision: i, runId: r });
  B(() => {
    const N = y.current;
    N.partId === e && Object.is(N.revision, i) && Object.is(N.runId, r) || (y.current = { partId: e, revision: i, runId: r }, w.current += 1, f(null), m(null));
  }, [e, i, r]), B(() => {
    if (!l) return;
    const N = (D) => {
      const T = D.target;
      p.current?.contains(T) || v.current?.contains(T) || c(!1);
    }, P = (D) => {
      if (D.key === "Escape") {
        c(!1), g.current?.focus();
        return;
      }
      if (D.key !== "ArrowDown" && D.key !== "ArrowUp") return;
      const T = Array.from(b.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (T.length === 0) return;
      D.preventDefault();
      const j = D.key === "ArrowDown" ? 1 : -1, G = T.indexOf(document.activeElement), K = G === -1 ? j === 1 ? 0 : T.length - 1 : (G + j + T.length) % T.length;
      T[K].focus();
    };
    return document.addEventListener("pointerdown", N), document.addEventListener("keydown", P), () => {
      document.removeEventListener("pointerdown", N), document.removeEventListener("keydown", P);
    };
  }, [l]);
  const k = async (N, P) => {
    const D = ++w.current;
    f(N), m(null);
    try {
      await P(), D === w.current && c(!1);
    } catch (T) {
      if (D !== w.current) return;
      m(T instanceof Error ? T.message : "The export did not finish."), c(!0);
    } finally {
      D === w.current && f(null);
    }
  }, E = (N) => k(N, () => t(N)), C = (N) => {
    a(N);
    try {
      localStorage.setItem(Pd, N);
    } catch {
    }
    E(N);
  };
  return /* @__PURE__ */ x("div", { ref: p, className: "relative flex-1", children: [
    /* @__PURE__ */ x("div", { className: "flex h-9 w-full overflow-hidden rounded-control bg-accent text-white", children: [
      /* @__PURE__ */ x(
        "button",
        {
          type: "button",
          disabled: d !== null,
          onClick: () => {
            E(s);
          },
          className: "chrome btn-label inline-flex flex-1 items-center justify-center gap-2 px-3 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white disabled:hover:bg-transparent",
          children: [
            /* @__PURE__ */ u($, { name: "download" }),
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
          children: /* @__PURE__ */ u($, { name: "chevron-down" })
        }
      )
    ] }),
    l ? /* @__PURE__ */ x(
      Ad,
      {
        ref: v,
        anchor: g,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 overflow-hidden rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ x("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ u("span", { className: "mono-label text-muted", children: "File type" }),
            i != null ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: fn(i) }) : null
          ] }),
          h ? /* @__PURE__ */ x("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ u("p", { className: "mono-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ u("p", { className: "mt-0.5", children: h })
          ] }) : null,
          /* @__PURE__ */ x(
            "div",
            {
              ref: b,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                Cd.map((N) => {
                  const P = d === N.format, D = s === N.format;
                  return /* @__PURE__ */ x(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: d !== null,
                      "aria-current": D || void 0,
                      onClick: () => C(N.format),
                      className: V(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        D && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ x("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ u("span", { className: "mono-value uppercase text-ink", children: N.format }),
                          D ? /* @__PURE__ */ u($, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          P ? /* @__PURE__ */ x("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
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
                o ? /* @__PURE__ */ x(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: d !== null,
                    onClick: () => {
                      k("slicer", o.open);
                    },
                    className: "mt-1 flex w-full flex-col gap-0.5 border-t border-line-soft px-3 pt-2.5 pb-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                    children: [
                      /* @__PURE__ */ x("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ x("span", { className: "mono-value uppercase text-ink", children: [
                          "Open in ",
                          o.name
                        ] }),
                        d === "slicer" ? /* @__PURE__ */ x("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                          /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                          "preparing"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: "Saves a 3MF and opens it there." })
                    ]
                  }
                ) : null,
                /* @__PURE__ */ x(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: d !== null,
                    onClick: () => {
                      E("gif");
                    },
                    className: "mt-1 flex w-full flex-col gap-0.5 border-t border-line-soft px-3 pt-2.5 pb-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                    children: [
                      /* @__PURE__ */ x("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ u("span", { className: "mono-value uppercase text-ink", children: "Turntable GIF" }),
                        d === "gif" ? /* @__PURE__ */ x("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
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
          n ? /* @__PURE__ */ u("div", { className: "chrome border-t border-line-soft bg-raised px-3 py-2", children: /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: Av(n) }) }) : null
        ]
      }
    ) : null
  ] });
}
function iw({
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
  }, [a, s]), /* @__PURE__ */ x(
    Ad,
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
        /* @__PURE__ */ x("div", { className: "flex h-6 items-center justify-between px-3 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: [
          /* @__PURE__ */ u("span", { children: "Print on" }),
          /* @__PURE__ */ u("span", { children: "This part" })
        ] }),
        e.map((c) => {
          const d = c.name === t;
          return /* @__PURE__ */ x(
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
                /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: d ? /* @__PURE__ */ u($, { name: "check" }) : null }),
                /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: c.label }),
                c.name === n ? /* @__PURE__ */ u("span", { className: "shrink-0 rounded-[2px] border border-line px-1 font-mono text-[9px] leading-[14px] tracking-[0.08em] text-muted uppercase", children: "Default" }) : null
              ]
            },
            c.name
          );
        }),
        /* @__PURE__ */ u("div", { className: "border-t border-line-soft", role: "separator" }),
        /* @__PURE__ */ x(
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
        o ? /* @__PURE__ */ x(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: o,
            className: "chrome flex w-full items-center gap-2 border-t border-line-soft bg-raised px-3 py-2 text-left font-mono text-[9.5px] leading-3 tracking-[0.08em] text-muted uppercase transition-colors hover:text-ink focus-visible:outline-none",
            children: [
              /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: "Manage printers in Settings" }),
              /* @__PURE__ */ u("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ u($, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function Xs({
  label: e,
  trailing: t,
  inset: n = 18
}) {
  return /* @__PURE__ */ x(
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
const Pv = (e) => e && e.length === 3 ? e.map((t) => Math.round(t)).join(" × ") : "";
function rw({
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
    const h = s.trim().toLowerCase(), m = h ? e.filter((b) => b.label.toLowerCase().includes(h)) : e, p = [], g = /* @__PURE__ */ new Map();
    for (const b of m)
      g.has(b.brand) || (g.set(b.brand, []), p.push(b.brand)), g.get(b.brand).push(b);
    return p.map((b) => ({ brand: b, rows: g.get(b) }));
  }, [e, s]);
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (h) => h.target === h.currentTarget && o(),
      children: /* @__PURE__ */ x(
        "div",
        {
          className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Add a printer",
          children: [
            /* @__PURE__ */ u(
              Xs,
              {
                label: "Add a printer",
                inset: 16,
                trailing: /* @__PURE__ */ u(Ws, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ x("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ u("p", { className: "text-[13.5px] leading-[18px] text-ink-soft", children: "Pick the machine on your bench. Checks use its bed size; the slicer brings its own profile." }),
              /* @__PURE__ */ x("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
                /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u($, { name: "search" }) }),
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
            /* @__PURE__ */ u("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: f.length === 0 ? /* @__PURE__ */ u("p", { className: "px-5 py-4 text-[13px] leading-[18px] text-muted", children: "No printer matches that." }) : f.map((h) => /* @__PURE__ */ x("div", { className: "flex flex-col", children: [
              /* @__PURE__ */ u("div", { className: "flex h-6 items-center bg-raised px-5 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: h.brand }),
              h.rows.map((m) => {
                const p = d.has(m.name), g = l === m.name;
                return /* @__PURE__ */ x(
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
                      /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: g ? /* @__PURE__ */ u($, { name: "check" }) : null }),
                      /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: m.label }),
                      /* @__PURE__ */ u("span", { className: "shrink-0 font-mono text-[10px] leading-4 tracking-[0.08em] text-muted tabular-nums", children: p ? "On your bench" : Pv(m.bed) })
                    ]
                  },
                  m.name
                );
              })
            ] }, h.brand)) }),
            i ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: i }) : null,
            /* @__PURE__ */ x("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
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
const Mv = "" + new URL("nurb-lockup.svg", import.meta.url).href, Ev = "" + new URL("nurb-mark-16.svg", import.meta.url).href, Dv = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, Rv = "" + new URL("nurb-mark-small.svg", import.meta.url).href, Lv = "" + new URL("favicon.svg", import.meta.url).href, Vv = "" + new URL("auth-plane.svg", import.meta.url).href, Fv = "" + new URL("ghost-bracket.svg", import.meta.url).href, Iv = "" + new URL("404-squiggle.svg", import.meta.url).href, Md = { lockup: Mv, mark: Ev, markOutline: Dv, markSmall: Rv, favicon: Lv, authPlane: Vv, ghostBracket: Fv, squiggle: Iv }, Ed = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), Zt = 240, $n = 148;
function ot(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function Dd({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((T) => T > 0) ? e : null, r = i ?? [1, 1, 1], o = Math.max(...r), [s, a, l] = r.map((T) => T / o), c = [
    ot(0, 0, 0),
    ot(s, 0, 0),
    ot(s, a, 0),
    ot(0, a, 0),
    ot(0, 0, l),
    ot(s, 0, l),
    ot(s, a, l),
    ot(0, a, l)
  ], d = c.map((T) => T[0]), f = c.map((T) => T[1]), h = Math.min(...d), m = Math.max(...d), p = Math.min(...f), g = Math.max(...f), b = Math.min((Zt - 60) / (m - h), ($n - 40) / (g - p)), v = Zt / 2 - (h + m) / 2 * b, w = $n / 2 - (p + g) / 2 * b, y = (T) => `${(c[T][0] * b + v).toFixed(1)},${(c[T][1] * b + w).toFixed(1)}`, k = `${y(4)} ${y(5)} ${y(6)} ${y(7)}`, E = `${y(3)} ${y(2)} ${y(6)} ${y(7)}`, C = `${y(1)} ${y(2)} ${y(6)} ${y(5)}`, N = Zt / 2, P = Math.max(...c.map((T) => T[1])) * b + w + 6, D = (m - h) * b / 2 + 8;
  return t || !i ? /* @__PURE__ */ u("svg", { viewBox: `0 0 ${Zt} ${$n}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ x("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ u("polygon", { points: k }),
    /* @__PURE__ */ u("polygon", { points: E }),
    /* @__PURE__ */ u("polygon", { points: C })
  ] }) }) : /* @__PURE__ */ x("svg", { viewBox: `0 0 ${Zt} ${$n}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ u("ellipse", { cx: N, cy: P, rx: D, ry: D * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ x("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("polygon", { points: k, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ u("polygon", { points: E, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ u("polygon", { points: C, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const Ov = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', Bv = Ov.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function sw({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-9 w-[130px]" }[e], i = /* @__PURE__ */ u(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: Bv }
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
const $v = te.out, jv = { duration: 0 }, zv = typeof window > "u" ? B : Wt;
function _v({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = L(null), [r, o] = F({ status: "loading", instant: !1 }), s = L(t);
  s.current = t;
  const a = L(n);
  return a.current = n, zv(() => {
    const l = i.current, c = (p, g) => o((b) => b.status === p && b.instant === g ? b : { status: p, instant: g });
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
function Uv({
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
  const f = re() === !0, { ref: h, status: m, instant: p } = _v({ src: e, onReady: l, onError: c }), g = m === "ready", b = f || p, v = b ? jv : { duration: U.arrive, ease: $v };
  return /* @__PURE__ */ x(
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
              b ? { opacity: g ? 1 : 0, filter: "blur(0px)", scale: 1 } : g ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: `blur(${o}px)`, scale: 1.06 }
            ),
            transition: v
          }
        ),
        m === "error" ? /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ u($, { name: "image" }) }) : null
      ]
    }
  );
}
const vl = 3e4;
function Wv(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = F(() => Date.now());
  return B(() => {
    if (!e || Number.isNaN(n)) return;
    const o = n + vl - Date.now();
    if (o <= 0) return;
    const s = setTimeout(() => r(Date.now()), o);
    return () => clearTimeout(s);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < vl : !1;
}
function ow({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const o = s1(e.bbox), s = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Du(e.builtAt), l = e.status === "failed", c = e.status === "building", d = e.status === "draft", f = Wv(c, e.buildingSince), h = vd(), m = Il(), p = e.thumbnailUrl && m ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
  return /* @__PURE__ */ x(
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
                Uv,
                {
                  src: p,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ u(Dd, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
          Ys,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ x("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ x("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ u(Hv, { name: e.name, onDone: (g) => r?.(g) }) : /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ u("span", { className: "text-warn", children: /* @__PURE__ */ u($, { name: "warning" }) }) : c ? /* @__PURE__ */ u(
              "span",
              {
                "data-build": f ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${f ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "built" ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u($, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ u("p", { className: "mono-caption truncate text-muted normal-case [letter-spacing:0.08em]", children: [o ? `${o} mm` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ x("div", { className: "mono-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted [letter-spacing:0.08em]", children: [
          d ? /* @__PURE__ */ x("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ u("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ u("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : s ?? (d ? "" : fn(e.revision)) })
        ] })
      ]
    }
  );
}
function Hv({ name: e, onDone: t }) {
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
function aw({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = vd(), r = Il(), o = Du(e.builtAt), s = e.pictures.slice(0, 4);
  return /* @__PURE__ */ x("div", { onContextMenu: (a) => i.open(a, n), className: "group relative", children: [
    i.menu,
    /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-x-4 -top-2 h-6 rounded-t-[6px] border border-line bg-raised" }),
    /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-x-2 -top-1 h-6 rounded-t-[6px] border border-panel-edge bg-ground" }),
    /* @__PURE__ */ x("div", { className: "relative flex flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]", children: [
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
          children: s.length === 0 ? /* @__PURE__ */ u("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ u($, { name: "folder" }) }) : (
            // Three pictures leave the fourth cell, which stays the card's own ground.
            [...s, ...s.length === 3 ? [null] : []].map((a, l) => /* @__PURE__ */ u("div", { className: "min-h-0 bg-ground", children: a ? a.thumbnailUrl ? /* @__PURE__ */ u(
              "img",
              {
                src: r ? `${a.thumbnailUrl}&theme=dark` : a.thumbnailUrl,
                alt: "",
                className: "size-full object-contain p-1.5"
              }
            ) : /* @__PURE__ */ u(Dd, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
        Ys,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ x("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ x("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u($, { name: "folder" }) }),
          /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name })
        ] }),
        /* @__PURE__ */ x("p", { className: "mono-caption truncate text-muted normal-case [letter-spacing:0.08em]", children: [
          e.parts,
          " ",
          e.parts === 1 ? "part" : "parts"
        ] })
      ] }),
      /* @__PURE__ */ x("div", { className: "mono-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted [letter-spacing:0.08em]", children: [
        /* @__PURE__ */ x("span", { className: "flex items-center gap-2", children: [
          e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
          e.designing ? "Being designed" : o ? `Built ${o}` : e.parts ? "Not built yet" : "No parts yet"
        ] }),
        /* @__PURE__ */ u("span", { children: "Project" })
      ] })
    ] })
  ] });
}
function lw({
  caption: e = "Describe a part and it builds here, live.",
  firstRun: t = !1,
  primary: n,
  secondary: i,
  children: r
}) {
  return /* @__PURE__ */ x("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    r ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", style: Ed(Md.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ x("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: "Empty shelf. What’s rattling around your bench?" }),
      /* @__PURE__ */ u("p", { className: "mono-caption text-on-stage-muted [letter-spacing:0.11em]", children: e }),
      t ? /* @__PURE__ */ u("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    n || i ? /* @__PURE__ */ x("div", { className: "flex flex-col items-center gap-3", children: [
      n ? /* @__PURE__ */ u(Ce, { variant: "accent", size: "lg", icon: n.icon, onClick: n.onClick, children: n.label }) : null,
      i ? /* @__PURE__ */ u(Ce, { variant: "outline", size: "md", icon: i.icon, onClick: i.onClick, disabled: i.disabled, children: i.label }) : null
    ] }) : null,
    r
  ] });
}
function cw({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ x("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: Ed(Md.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ x("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "mono-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
function uw({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: o }) {
  return /* @__PURE__ */ x(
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
function Gv({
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
function dw({ children: e, className: t }) {
  return /* @__PURE__ */ u(Gv, { className: V("items-center justify-center", t), children: e });
}
const wl = { insert: "#B5893B", screw: "#5A5E66", nut: "#5A5E66", magnet: "#5A5E66", weight: "#5A5E66", bumper: "#5A5E66", zip_tie: "#5A5E66", oring: "#5A5E66", board: "#78818D", wall_screw: "#5A5E66", strip: "#5A5E66", bearing: "#5A5E66", pin: "#5A5E66" }, qv = /* @__PURE__ */ new Set(["screw", "insert", "nut", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function Kv(e, t) {
  return qv.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
function fw({ items: e, saved: t, onManage: n }) {
  return /* @__PURE__ */ x("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((i) => {
      const r = !!t?.length && !Kv(i, t);
      return /* @__PURE__ */ x("li", { className: "flex items-start gap-2 border-t border-line-soft px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ u(
          "span",
          {
            className: "size-2 rounded-full",
            style: i.kind === "oring" ? { border: `2px solid ${wl.oring}` } : { backgroundColor: wl[i.kind] }
          }
        ) }),
        /* @__PURE__ */ x("span", { className: "flex min-w-0 flex-1 flex-col gap-0.5", children: [
          /* @__PURE__ */ u("span", { className: "text-[13px] leading-[18px] text-ink-soft", children: i.name }),
          i.note ? /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: i.note }) : null,
          r ? /* @__PURE__ */ u("span", { className: "mono-caption text-warn", children: "Not in your hardware" }) : null
        ] }),
        /* @__PURE__ */ x("span", { className: "w-8 shrink-0 text-right font-mono text-[11px] leading-[18px] text-ink", children: [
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
function hw(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const o = t.get(r.name);
      t.set(r.name, o ? { ...o, count: o.count + r.count } : { ...r, note: void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11 };
  return [...t.values()].sort((i, r) => n[i.kind] - n[r.kind] || i.name.localeCompare(r.name));
}
function pw({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ x(
    "header",
    {
      className: "panel chrome flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        t,
        i,
        n ? /* @__PURE__ */ x(W, { children: [
          /* @__PURE__ */ u("div", { className: "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function mw() {
  return /* @__PURE__ */ u("div", { className: "h-full w-px bg-line" });
}
function Yv({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: V("flex h-full items-center px-4", t), children: e });
}
function gw({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ u(Yv, { className: n, children: /* @__PURE__ */ x("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ u("span", { className: "mono-label text-[9px] leading-[10px] text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: t })
  ] }) });
}
function yw({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: V("flex h-full items-center gap-1 px-3", t), children: e });
}
function xw({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: o }) {
  return /* @__PURE__ */ x("section", { className: "panel flex w-[372px] shrink-0 flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ u("div", { ...o ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ u(
      Xs,
      {
        label: e.label,
        inset: 16,
        trailing: t || e.trailing ? /* @__PURE__ */ x("span", { className: "flex items-center gap-2", children: [
          e.trailing,
          t
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ u("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ u("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
function Xv(e) {
  const t = Math.max(0, Math.round(e / 60));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Ji({ value: e, unit: t }) {
  return /* @__PURE__ */ x("span", { className: "flex items-baseline gap-1", children: [
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t })
  ] });
}
function Qv({ children: e }) {
  return /* @__PURE__ */ x("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function bw({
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
  return /* @__PURE__ */ x("aside", { className: "panel flex w-[288px] shrink-0 flex-col overflow-hidden", children: [
    /* @__PURE__ */ u(Xs, { label: "Parameters", inset: 16, trailing: e }),
    /* @__PURE__ */ x("div", { className: "flex min-h-0 flex-1 flex-col overflow-y-auto", children: [
      t && t.length > 0 ? /* @__PURE__ */ x(W, { children: [
        /* @__PURE__ */ u(Qv, { children: "Set by the plan" }),
        /* @__PURE__ */ u("ul", { className: "flex flex-col gap-1.5 px-4 pb-1", children: t.map((c) => /* @__PURE__ */ x("li", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u($, { name: "lock" }) }),
          /* @__PURE__ */ u("span", { className: "mono-label truncate text-muted", children: Ue(c.name) }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          /* @__PURE__ */ u("span", { className: "mono-value text-right text-ink", children: c.value })
        ] }, c.name)) })
      ] }) : null,
      n
    ] }),
    /* @__PURE__ */ x("div", { className: "min-h-0 overflow-y-auto border-t border-line bg-ground", children: [
      i ? /* @__PURE__ */ x("div", { className: "chrome flex items-center justify-between px-4 py-2.5", children: [
        /* @__PURE__ */ u(Ji, { value: i.grams == null ? "-" : String(Math.round(i.grams)), unit: "g" }),
        /* @__PURE__ */ u(Ji, { value: i.seconds == null ? "-" : Xv(i.seconds), unit: "hr" }),
        /* @__PURE__ */ u(Ji, { value: i.heightMm == null ? "-" : String(Math.round(i.heightMm)), unit: "mm" })
      ] }) : null,
      /* @__PURE__ */ u("div", { className: "h-px bg-line-soft" }),
      l > 0 && !s ? /* @__PURE__ */ x("div", { className: "flex items-center gap-2 px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: o > 0 ? "text-fail" : "text-warn", children: /* @__PURE__ */ u($, { name: o > 0 ? "xmark" : "warning" }) }),
        /* @__PURE__ */ x("span", { className: "mono-label text-ink", children: [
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
const Zv = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, Jv = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function vw({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: o }) {
  const s = Zv[n];
  return /* @__PURE__ */ x("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ x(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-8 w-full items-center gap-2 px-4 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          s ? /* @__PURE__ */ u("span", { className: V("shrink-0", Jv[n]), children: /* @__PURE__ */ u($, { name: s }) }) : null,
          /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          t ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t }) : null,
          /* @__PURE__ */ u("span", { className: V("shrink-0 text-muted transition-transform", i && "rotate-180"), children: /* @__PURE__ */ u($, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u("div", { hidden: !i, className: "max-h-48 overflow-y-auto border-t border-line-soft", children: o })
  ] });
}
const kl = te.out;
function Rd(e, t = 900) {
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
function ww({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: o, flashing: s, changeId: a } = Rd(e, i), l = re(), c = t ? t(e) : String(e), [d, f] = F(c);
  B(() => {
    const p = setTimeout(() => f(c), 700);
    return () => clearTimeout(p);
  }, [c]);
  const h = { duration: l ? 0 : U.settle, ease: kl }, m = { duration: l ? 0 : U.tick * 2, ease: kl };
  return /* @__PURE__ */ x(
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
const e2 = te.out;
function kw({ findings: e, verdict: t, highlight: n, onHighlight: i }) {
  const r = re(), o = e.length, { direction: s, flashing: a } = Rd(o), l = a && !r, c = s === "up", d = o > 0 ? `${o} ${o === 1 ? "finding" : "findings"} to fix.` : t === "none" ? "Nothing checked yet" : t === "fail" ? "The build stopped before the checks ran" : "Nothing to fix. Checks pass at these numbers.", f = /* @__PURE__ */ u(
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
  return o === 0 ? f : /* @__PURE__ */ x(W, { children: [
    f,
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((h, m) => (
      // Keyed by what the finding says, not by where it sits, so a rebuild that
      // changes nothing leaves the rows alone instead of replaying the entrance.
      /* @__PURE__ */ u(
        _.li,
        {
          initial: { opacity: 0, y: 4 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: r ? 0 : U.settle, ease: e2, delay: r ? 0 : m * 0.06 },
          children: /* @__PURE__ */ x(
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
                /* @__PURE__ */ u("span", { className: V("mt-0.5 shrink-0", h.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u($, { name: h.severity === "fail" ? "xmark" : "warning" }) }),
                /* @__PURE__ */ x("span", { className: "flex min-w-0 flex-col gap-1", children: [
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
function Tw({ asked: e, kept: t, placed: n, shown: i, onToggle: r }) {
  const o = e - t;
  return o <= 0 ? null : /* @__PURE__ */ x(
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
        /* @__PURE__ */ u("span", { className: V("mt-0.5 shrink-0", i ? "text-sharp" : "text-muted"), children: /* @__PURE__ */ u($, { name: "eye" }) }),
        /* @__PURE__ */ x("span", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ x("span", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ x("span", { className: "mono-label text-ink", children: [
              o,
              " sharp ",
              o === 1 ? "edge" : "edges"
            ] }),
            /* @__PURE__ */ u("span", { className: "flex-1" }),
            /* @__PURE__ */ u("span", { className: "mono-caption text-accent-ink", children: i ? "Hide" : "Show" })
          ] }),
          /* @__PURE__ */ x("span", { className: "text-chat text-ink-soft", children: [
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
const t2 = te.out;
function Sw({
  open: e = !0,
  revision: t,
  shownRevision: n,
  error: i
}) {
  const r = re();
  return /* @__PURE__ */ u(ge, { children: e ? /* @__PURE__ */ x(
    _.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: r ? 0 : U.settle, ease: t2 },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u($, { name: "warning" }) }),
        /* @__PURE__ */ x("span", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ x("span", { className: "mono-label text-fail", children: [
            fn(t),
            " failed at these values"
          ] }),
          i ? /* @__PURE__ */ u("span", { className: "text-chat text-ink", children: i }) : null,
          n != null ? /* @__PURE__ */ x("span", { className: "text-chat text-ink-soft", children: [
            "Showing ",
            fn(n).toLowerCase(),
            ", the last one that built."
          ] }) : null
        ] })
      ]
    }
  ) : null });
}
function Nw({ children: e }) {
  return /* @__PURE__ */ x("div", { className: "panel chrome absolute top-4 left-4 flex h-7 items-center gap-2 rounded-full px-3", children: [
    /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e })
  ] });
}
const n2 = te.out;
function Aw({ open: e, expected: t }) {
  return /* @__PURE__ */ u(ge, { children: e ? /* @__PURE__ */ u(i2, { expected: t ?? null }, "building") : null });
}
function i2({ expected: e }) {
  const t = re(), [n] = F(() => performance.now()), [i, r] = F(0), [o, s] = F(!1);
  return B(() => {
    const a = setInterval(() => r((performance.now() - n) / 1e3), 100), l = requestAnimationFrame(() => s(!0));
    return () => {
      clearInterval(a), cancelAnimationFrame(l);
    };
  }, [n]), /* @__PURE__ */ x(
    _.div,
    {
      role: "status",
      initial: { opacity: 0, y: t ? 0 : -6 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: t ? 0 : -6 },
      transition: { duration: U.settle, ease: n2 },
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
const r2 = te.out;
function Cw({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const o = re() === !0, s = o ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ x(
    _.div,
    {
      ...s,
      transition: { duration: o ? 0 : U.settle, ease: r2 },
      className: V("panel flex w-[260px] flex-col gap-2 p-4", r),
      role: "status",
      children: [
        /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: "Update" }),
        /* @__PURE__ */ x("div", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ x("h2", { className: "font-display text-[15px] leading-5 tracking-[-0.02em] text-ink", children: [
            "nurb ",
            e,
            " is ready"
          ] }),
          /* @__PURE__ */ u("p", { className: "text-[13px] leading-[18px] text-muted", children: t ? "Closing and reopening nurb." : "Downloaded. Restart to finish." })
        ] }),
        /* @__PURE__ */ x("div", { className: "mt-1 flex items-center gap-2", children: [
          t || !n ? null : /* @__PURE__ */ u(Ce, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ u(Ce, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const s2 = te.out, Tl = [100, 93, 97, 88, 95, 91];
function o2(e, t) {
  return t > 1 && e === t - 1 ? 62 : Tl[(e * 7 + 3) % Tl.length];
}
function a2({ loading: e, delay: t = 120, minVisible: n = 380 }) {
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
function Pw({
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
  const { showSkeleton: c } = a2({ loading: e, delay: o, minVisible: s }), d = re(), f = L(null), h = L(null), [m, p] = F(!1), g = r ?? n * i, b = { duration: d ? 0 : U.settle, ease: s2 };
  return B(() => {
    const v = f.current;
    if (!v || typeof ResizeObserver > "u") return;
    const w = () => p(v.scrollHeight - v.clientHeight > 1);
    w();
    const y = new ResizeObserver(w);
    return y.observe(v), h.current && y.observe(h.current), () => y.disconnect();
  }, []), /* @__PURE__ */ x(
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
            transition: b,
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
            transition: b,
            children: Array.from({ length: n }, (v, w) => /* @__PURE__ */ u("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ u("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${o2(w, n)}%` } }) }, w))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ u("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const Sl = te.out, Nl = 0.35, l2 = 2200;
function Mw({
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
    const y = performance.now();
    let k = requestAnimationFrame(function E() {
      const C = Nl * (1 - Math.exp(-(performance.now() - y) / l2));
      d((N) => Math.max(N, C)), Nl - C > 2e-3 && (k = requestAnimationFrame(E));
    });
    return () => cancelAnimationFrame(k);
  }, [f, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), m = Math.max(f ? c : 0, h), p = n ? Math.round(m * n) / n : m, g = Math.round(p * 100), b = !f && p >= 1, v = f ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${g}%` }, w = { duration: a ? 0 : U.settle, ease: Sl };
  return /* @__PURE__ */ x("div", { className: V("w-full", s), children: [
    /* @__PURE__ */ x("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ u("span", { id: l, className: "mono-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ x("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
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
        /* @__PURE__ */ x(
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
        ...v,
        className: "mt-2 h-[8px] overflow-hidden rounded-[3px] bg-raised",
        children: n ? /* @__PURE__ */ u("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (y, k) => /* @__PURE__ */ u(
          _.span,
          {
            "data-lit": k < Math.round(p * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: k < Math.round(p * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : U.tick, ease: Sl }
          },
          k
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
    /* @__PURE__ */ u("span", { "aria-live": "polite", className: "sr-only", children: b ? o : f ? r : "" })
  ] });
}
const er = te.out, Al = { duration: 0 }, Cl = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function c2({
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
function Ew({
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
  const h = re() === !0, m = Re(), p = `${m}-body`, g = `${m}-title`, { state: b, open: v, dismissed: w, toggle: y, fold: k, dismiss: E } = c2({
    state: s,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), C = !!(t || n || i), N = { duration: h ? 0 : U.settle, ease: er };
  return /* @__PURE__ */ x(W, { children: [
    /* @__PURE__ */ u(
      _.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: w ? 0 : "auto", opacity: w ? 0 : 1 },
        transition: N,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ x(
          "div",
          {
            role: "region",
            "aria-labelledby": g,
            className: V("rounded-[12px] border", Cl[r].surface, f),
            children: [
              /* @__PURE__ */ x("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: V("flex shrink-0", Cl[r].mark), children: /* @__PURE__ */ u($, { name: r === "neutral" ? "box" : "warning" }) }),
                C ? /* @__PURE__ */ x(
                  "button",
                  {
                    type: "button",
                    onClick: y,
                    onKeyDown: (P) => {
                      P.key !== "Escape" || !v || (P.stopPropagation(), k());
                    },
                    "aria-expanded": v,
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
                          animate: { rotate: v ? 180 : 0 },
                          transition: h ? Al : { duration: U.tick, ease: er },
                          children: /* @__PURE__ */ u($, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ u("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                o ? /* @__PURE__ */ u(Ws, { icon: "xmark", label: d, onClick: E }) : null
              ] }),
              C ? /* @__PURE__ */ u(
                _.div,
                {
                  id: p,
                  inert: !v,
                  initial: !1,
                  animate: { height: v ? "auto" : 0, opacity: v ? 1 : 0 },
                  transition: h ? Al : { height: N, opacity: { duration: U.tick, ease: er, delay: v ? 0.05 : 0 } },
                  style: { overflow: "hidden" },
                  children: /* @__PURE__ */ x("div", { className: "pr-2.5 pb-2.5 pl-[30px]", children: [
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
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: b === "dismissed" ? "Notice dismissed." : "" })
  ] });
}
const u2 = te.out, jr = { duration: 0 }, d2 = { duration: U.coast, ease: "linear", repeat: 1 / 0 };
function Dw({ linger: e = 2e3 } = {}) {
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
function Rw({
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
  }, [e, l]), /* @__PURE__ */ x("div", { role: "region", "aria-label": n, className: V("pointer-events-none flex justify-center", i), children: [
    /* @__PURE__ */ u(ge, { initial: !1, mode: "wait", children: e ? /* @__PURE__ */ x(
      _.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: r ? { opacity: 0, transition: jr } : { opacity: 0, y: -8, scale: 0.97 },
        transition: r ? jr : { duration: U.settle, ease: u2 },
        style: { transformOrigin: "50% 0%" },
        className: V(
          "pointer-events-auto flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          l === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ u(f2, { tone: l, reduced: r }),
          /* @__PURE__ */ x("span", { className: "min-w-0 flex-1", children: [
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
          t && l !== "working" ? /* @__PURE__ */ u(Ws, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      e.id
    ) : null }),
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o })
  ] });
}
function f2({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ u($, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ u($, { name: "warning" }) }) : /* @__PURE__ */ u(
    _.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? jr : d2,
      children: /* @__PURE__ */ u($, { name: "loader" })
    }
  );
}
const h2 = te.out, Pl = { duration: 0 }, p2 = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function Lw({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = p2,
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
  return /* @__PURE__ */ x(
    "div",
    {
      className: V(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ u(ge, { initial: !1, children: e > 0 ? /* @__PURE__ */ x(
          _.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: o ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: o ? { opacity: 0, transition: Pl } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: o ? Pl : { duration: U.settle, ease: h2 },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { "aria-hidden": "true", className: V("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ u($, { name: "arrow-up" }) }),
              /* @__PURE__ */ u("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: s > 0 ? i(s) : "" })
      ]
    }
  );
}
const Ld = te.out, Et = { duration: 0 };
function m2({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), o = r.find((a) => a.status === "active"), s = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : o ? `${o.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: s };
}
function g2({ reduced: e }) {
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
      transition: { duration: e ? 0 : U.settle, ease: Ld }
    }
  ) });
}
function y2() {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function x2({ reduced: e }) {
  return /* @__PURE__ */ x(
    _.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? Et : { duration: U.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ u("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ u("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const b2 = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function Vw({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: o, complete: s, sentence: a } = m2({ steps: e, current: t, failed: n }), l = re() === !0, [c, d] = F("");
  B(() => {
    if (!a) return;
    const h = setTimeout(() => d(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const f = { duration: l ? 0 : U.settle, ease: Ld };
  return /* @__PURE__ */ x("div", { className: V("w-full", r), children: [
    /* @__PURE__ */ u("ol", { "aria-label": i, className: "space-y-0.5", children: o.map((h) => /* @__PURE__ */ x(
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
              children: /* @__PURE__ */ u(g2, { reduced: l })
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
              children: /* @__PURE__ */ u(y2, {})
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
              children: /* @__PURE__ */ u(x2, { reduced: l })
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
          /* @__PURE__ */ u("span", { className: V("mono-id min-w-0 flex-1 truncate transition-colors", b2[h.status]), children: h.label }),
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
const v2 = te.out, Vd = /-?\d*\.?\d+/g, w2 = "12", k2 = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function T2(e) {
  const t = e.match(Vd);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function S2(e, t) {
  const n = e.reduce((r, o) => Math.max(r, o.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, o) => {
    const s = i[o], a = e.find((c) => c[o] !== void 0)?.[o] ?? "", l = s ?? a.replace(Vd, w2);
    return { key: o, d: l, visible: !T2(l) };
  });
}
function Fw({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: o
}) {
  const s = k2[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = le(() => S2(s, a), [s, a]), d = re() ? { duration: 0 } : { duration: U.settle, ease: v2 };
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
const Fd = te.out;
function N2({ value: e }) {
  const t = re() === !0;
  return /* @__PURE__ */ u("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ u(ge, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
    _.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : U.tick, ease: Fd },
      children: e
    },
    e
  ) }) });
}
function Iw({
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
  const a = Os(!0), l = e[0];
  if (!l) return null;
  const c = i + s, d = Math.min(i + 1, c), f = (h) => {
    r((m) => m + 1), t(l.id, h);
  };
  return /* @__PURE__ */ x("div", { className: V("flex flex-col gap-2.5 rounded-[6px] bg-raised p-3", n), children: [
    c > 1 ? /* @__PURE__ */ x("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ x("span", { "aria-hidden": "true", className: "mono-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ u(N2, { value: d }),
        "of ",
        c
      ] }),
      /* @__PURE__ */ x("span", { className: "sr-only", children: [
        "Question ",
        d,
        " of ",
        c
      ] })
    ] }) : null,
    /* @__PURE__ */ u(_.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: a.ref, children: /* @__PURE__ */ u(ge, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ x(
      _.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: U.settle, ease: Fd },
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
const A2 = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function C2(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const o = e[r];
    o === "(" || o === "[" || o === "{" ? n++ : o === ")" || o === "]" || o === "}" ? n-- : o === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function Ml(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(A2);
  if (!n) return t;
  for (const i of C2(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const o = i.slice(0, r).split(":")[0].trim(), s = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(o) || !s || t.set(o, s);
  }
  return t;
}
function P2(e, t) {
  const n = Ml(e), i = Ml(t), r = [];
  for (const [o, s] of i) {
    const a = n.get(o);
    a === void 0 ? r.push(`added ${o}`) : a !== s && r.push(`${o} ${a} to ${s}`);
  }
  for (const o of n.keys())
    i.has(o) || r.push(`removed ${o}`);
  return r;
}
function M2(e, t) {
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
function E2(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const El = 12;
function Ow({ input: e, className: t }) {
  const [n, i] = F(null), [r, o] = F(!1), s = Os(n !== null), a = E2(e), l = a?.before !== void 0 ? P2(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], d = M2(a.before ?? "", a.after), f = r ? d : d.slice(0, El);
  return /* @__PURE__ */ x("div", { className: V("flex flex-col gap-1.5", t), children: [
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
    /* @__PURE__ */ u(_.div, { style: s.style, animate: s.animate, transition: s.transition, onAnimationComplete: s.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: s.ref, children: n !== null && d.length > 0 ? /* @__PURE__ */ x("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      f.map((h, m) => /* @__PURE__ */ x(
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
      !r && d.length > El ? /* @__PURE__ */ u(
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
const Id = te.out;
function Bw({ active: e, label: t = "Drop the photo here" }) {
  const n = re() === !0;
  return /* @__PURE__ */ u(ge, { initial: !1, children: e ? /* @__PURE__ */ u(
    _.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : U.tick, ease: Id },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ u("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function $w({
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
      transition: { duration: s ? 0 : U.settle, ease: Id },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
export {
  Wx as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  rw as AddPrinterDialog,
  Iw as ApprovalCard,
  Y2 as AssistantMarkdown,
  Uv as BlurUpImage,
  K2 as BuildCard,
  Sw as BuildFailedBanner,
  Ce as Button,
  xw as ChatPanel,
  Ew as CollapsibleBanner,
  dv as ConfirmDialog,
  $w as CyclingPlaceholder,
  iv as DetentMarks,
  Bw as DropHint,
  Ow as EditChips,
  cw as EmptyProject,
  lw as EmptyShelf,
  nw as ExportMenu,
  kw as FindingsList,
  Ad as Floating,
  pw as FloatingHeader,
  fw as HardwareList,
  Yv as HeaderCell,
  mw as HeaderDivider,
  yw as HeaderIcons,
  gw as HeaderStack,
  cv as HoldToConfirm,
  $ as Icon,
  Ws as IconButton,
  Fw as IconMorph,
  Dd as IsoBox,
  Rw as LiveActivity,
  tv as LoadingButton,
  sw as Lockup,
  Q2 as MeasurementCard,
  Ys as Menu,
  Lw as NewItemsPill,
  Xs as PanelStrip,
  bw as ParamRail,
  hl as ParamSlider,
  tw as ParamsPanel,
  ow as PartCard,
  iw as PrinterMenu,
  Mw as ProgressBar,
  aw as ProjectCard,
  vw as RailDisclosure,
  Wa as SegmentedControl,
  Tw as SharpEdges,
  J2 as SizeCard,
  Pw as SkeletonSwap,
  X2 as SpecCard,
  uw as Stage,
  Aw as StageBuilding,
  Gv as StageColumn,
  dw as StageEmpty,
  Nw as StageNotice,
  Vw as TaskSteps,
  Vu as ToolStepCard,
  h1 as ToolStepGroup,
  Cw as UpdateCard,
  ww as ValueFlash,
  ew as ViewerIsland,
  ui as adjustable,
  Z2 as askedSizes,
  Pv as bedLine,
  Md as brand,
  M2 as changedLines,
  Yx as changedSize,
  Eu as clock,
  lt as cue,
  xv as currentVariant,
  Nd as decimals,
  P2 as diffDefaults,
  yv as dirtyValues,
  U as duration,
  te as ease,
  Nn as elapsedLabel,
  s1 as formatBbox,
  q2 as initials,
  Fl as isDark,
  Ml as keywordDefaults,
  Sd as rangeFor,
  $2 as readSoundPrefs,
  Sf as readThemeChoice,
  Du as relativeTime,
  fn as rev,
  j2 as setSoundEnabled,
  z2 as setSoundVolume,
  _2 as setThemeChoice,
  mv as sliderRange,
  E2 as sourceEdit,
  G2 as stackLabel,
  U2 as startTheme,
  _t as tidy,
  hw as totalHardware,
  Jb as useAsyncAction,
  Os as useAutoHeight,
  _v as useBlurUpImage,
  c2 as useCollapsibleBanner,
  vd as useContextMenu,
  W2 as useCopyToClipboard,
  lv as useHoldToConfirm,
  Il as useIsDark,
  Dw as useLiveActivity,
  a2 as useSkeletonSwap,
  nv as useSliderDetents,
  m2 as useTaskSteps,
  Rd as useValueFlash,
  Ue as words
};
