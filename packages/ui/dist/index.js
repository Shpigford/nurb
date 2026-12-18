import * as Si from "react";
import { useSyncExternalStore as lf, useState as R, useRef as V, useEffect as U, useCallback as ae, createContext as nn, useLayoutEffect as Lt, useId as Fe, useContext as be, useInsertionEffect as as, useMemo as me, Children as cf, isValidElement as uf, Fragment as ls, createElement as df, forwardRef as cs, Component as ff } from "react";
import { jsx as u, jsxs as g, Fragment as X } from "react/jsx-runtime";
import I from "clsx";
import hf from "react-markdown";
import { Vector3 as se, DirectionalLight as pf, HemisphereLight as mf, Mesh as Qe, PlaneGeometry as gf, MeshStandardMaterial as us, ReplaceStencilOp as ji, NotEqualStencilFunc as xf, DoubleSide as ds, Group as Zt, LineSegments as Pt, EdgesGeometry as yr, LineBasicMaterial as Ke, MeshBasicMaterial as dt, GreaterDepth as yf, BufferGeometry as Pn, BufferAttribute as En, SphereGeometry as fs, Box3 as Jt, Quaternion as bo, Frustum as bf, Matrix4 as vf, IncrementWrapStencilOp as zi, BackSide as wf, AlwaysStencilFunc as kf, DecrementWrapStencilOp as _i, FrontSide as Nf, BoxGeometry as Tf, Scene as Sf, Color as vo, PerspectiveCamera as Cf, Plane as Af, WebGLRenderer as Mf, Raycaster as Pf, Vector2 as Ef, Sphere as Df } from "three";
import { OrbitControls as Lf } from "three/addons/controls/OrbitControls.js";
import { createPortal as Yl } from "react-dom";
import { GLTFLoader as wo } from "three/addons/loaders/GLTFLoader.js";
const Xl = {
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
function Rf(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(Xl, e);
}
const hs = 0.05, Vf = 0.05, Ff = 1e-3, If = 4;
function $f(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const s = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + s);
  }
  const o = e.createGain();
  o.gain.setValueAtTime(1e-4, i), o.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), o.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(o).connect(t), r.start(i), r.stop(i + n.attack + n.decay + hs);
}
function Of(e, t, n, i) {
  const r = n.attack + n.decay + hs, o = Math.max(1, Math.floor(r * e.sampleRate)), s = e.createBuffer(1, o, e.sampleRate), a = s.getChannelData(0);
  for (let f = 0; f < o; f++)
    a[f] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = s;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const d = e.createGain();
  d.gain.setValueAtTime(1e-4, i), d.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), d.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(d).connect(t), l.start(i), l.stop(i + r);
}
function Bf(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const o = e.createBiquadFilter();
  o.type = "lowpass", o.frequency.value = i.lowpass;
  const s = e.createGain();
  s.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(o), o.connect(s), s.connect(r), o.connect(a), a.connect(n), [r, o, s, a];
}
function jf(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + hs));
}
function zf(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(Ff) / Math.log(e.feedback)));
}
let Ui = null;
function _f(e) {
  if (Ui)
    return Ui;
  const t = e.createGain();
  t.gain.value = If;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), Ui = t, t;
}
function ko(e, t, n) {
  const i = e.currentTime, r = _f(e), o = e.createGain();
  o.gain.value = t.masterGain * n, o.connect(r);
  const s = t.shimmer ? Bf(e, o, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? $f(e, o, l, c) : Of(e, o, l, c);
  }
  const a = (jf(t) + zf(t.shimmer) + Vf) * 1e3;
  setTimeout(() => {
    o.disconnect();
    for (const l of s)
      l.disconnect();
  }, a);
}
let zn = null, br = !0, vr = 1;
function Ql(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function Uf(e) {
  typeof e == "boolean" && (br = e);
}
function Wf(e) {
  vr = Ql(e, vr);
}
function Hf() {
  if (zn)
    return zn;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    zn = new e();
  } catch {
    return null;
  }
  return zn;
}
function Gf(e = "chime", t) {
  if (!br || !Rf(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = vr * Ql(t?.volume, 1);
  if (n === 0)
    return;
  const i = Hf();
  if (!i)
    return;
  const r = Xl[e];
  if (i.state === "running")
    ko(i, r, n);
  else
    try {
      i.resume().then(() => {
        br && i.state === "running" && ko(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const Yt = "nurb-sound-enabled", ps = "nurb-sound-volume", No = "nurb-completion-sound", ms = 0.6;
function Nt(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function ui(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function gs(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : ms;
}
function v2() {
  const e = Nt(No);
  e !== null && (e === "off" && Nt(Yt) === null && ui(Yt, "off"), ui(No, null));
  const t = Nt(Yt) !== "off", n = Nt(ps), i = n === null ? ms : gs(Number(n));
  return xs(t, i), { enabled: t, volume: i };
}
function w2(e) {
  ui(Yt, e ? null : "off"), xs(e, qf());
}
function k2(e) {
  const t = gs(e);
  ui(ps, String(t)), xs(Nt(Yt) !== "off", t);
}
function qf() {
  const e = Nt(ps);
  return e === null ? ms : gs(Number(e));
}
function xs(e, t) {
  try {
    Uf(e), Wf(t);
  } catch {
  }
}
function ft(e, t) {
  if (!(typeof window > "u") && Nt(Yt) !== "off")
    try {
      Gf(e, t);
    } catch {
    }
}
const wr = "nurb-theme", Zl = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function Kf() {
  let e = null;
  try {
    e = localStorage.getItem(wr);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function kr() {
  const e = Kf(), t = e === "dark" || e === "system" && !!Zl?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function N2(e) {
  try {
    e === "system" ? localStorage.removeItem(wr) : localStorage.setItem(wr, e);
  } catch {
  }
  kr();
}
function T2() {
  kr(), Zl?.addEventListener("change", kr);
}
const Jl = () => document.documentElement.dataset.theme === "dark", Yf = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, ec = () => lf(Yf, Jl, () => !1), Q = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, le = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function S2({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = R("idle"), o = V(null);
  U(() => () => {
    o.current && clearTimeout(o.current);
  }, []);
  const s = ae(
    (l) => {
      r(l), o.current && clearTimeout(o.current), o.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = ae(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!Xf(l)) throw new Error("clipboard unavailable");
        ft("success"), t?.(l), s("copied");
      } catch (c) {
        ft("error"), n?.(c), s("error");
      }
    },
    [t, n, s]
  );
  return { status: i, copy: a };
}
function Xf(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const Qf = {
  microphone: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("path", { d: "m10.75,5c0,2.619-2.131,4.75-4.75,4.75S1.25,7.619,1.25,5" }),
    /* @__PURE__ */ u("rect", { x: "3.75", y: ".75", width: "4.5", height: "6.5", rx: "2.25", ry: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "9.75", x2: "6", y2: "11.25" })
  ] }),
  // Drawn here, not from the Nucleo set: a board with four holes.
  pegboard: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("rect", { x: ".75", y: ".75", width: "10.5", height: "10.5", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "3.5", x2: "4", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "3.5", x2: "8", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "7.5", x2: "4", y2: "8.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "7.5", x2: "8", y2: "8.5" })
  ] }),
  share: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ u("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ u("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ u("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ u("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ u("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ u("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ u("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ u("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ u("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ u("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ u("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ u("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ u("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ u("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ u("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ u("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ g(X, { children: [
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
  loader: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ u("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ u("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ u("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ u("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ u("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ u("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ u("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ u("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ g(X, { children: [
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
  user: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ u("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ u("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ u("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ u("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ u("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ u("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("path", { d: "m6.75,4.25h3.5c0-.321-.127-.627-.353-.853l-2.295-2.295c-.226-.226-.532-.353-.851-.353v3.5Z", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("polyline", { points: "6.75 .75 6.75 4.25 10.25 4.25" }),
    /* @__PURE__ */ u("path", { d: "m7.603,1.103l2.294,2.294c.226.226.353.532.353.852v5.001c0,1.105-.895,2-2,2H3.75c-1.105,0-2-.895-2-2V2.75C1.75,1.645,2.645.75,3.75.75h3.001c.32,0,.626.127.852.353Z" })
  ] }),
  pointer: /* @__PURE__ */ u("path", { d: "m1.455.814l9.367,3.422c.447.163.434.801-.019.946l-4.258,1.363-1.363,4.258c-.145.454-.782.467-.946.019L.814,1.455c-.146-.399.242-.787.641-.641Z" })
};
function H({ name: e, className: t, ...n }) {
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
      children: Qf[e]
    }
  );
}
const ys = nn({});
function Dn(e) {
  const t = V(null);
  return t.current === null && (t.current = e()), t.current;
}
const Zf = typeof window < "u", bn = Zf ? Lt : U, Ln = /* @__PURE__ */ nn(null);
function bs(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function Et(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const Ue = (e, t, n) => n > t ? t : n < e ? e : n;
function Nr(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let Rt = () => {
}, Ve = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (Rt = (e, t, n) => {
  !e && typeof console < "u" && console.warn(Nr(t, n));
}, Ve = (e, t, n) => {
  if (!e)
    throw new Error(Nr(t, n));
});
const it = {}, vs = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), ws = (e) => typeof e == "object" && e !== null, ks = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function tc(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const _e = /* @__NO_SIDE_EFFECTS__ */ (e) => e, Rn = (...e) => e.reduce((t, n) => (i) => n(t(i))), en = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class di {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return bs(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    Et(this.subscriptions, t);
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
const Ee = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, Le = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, nc = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, To = /* @__PURE__ */ new Set();
function Ci(e, t, n) {
  e || To.has(t) || (console.warn(Nr(t, n)), To.add(t));
}
const Jf = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, ic = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, eh = 1e-7, th = 12;
function nh(e, t, n, i, r) {
  let o, s, a = 0;
  do
    s = t + (n - t) / 2, o = ic(s, i, r) - e, o > 0 ? n = s : t = s;
  while (Math.abs(o) > eh && ++a < th);
  return s;
}
// @__NO_SIDE_EFFECTS__
function Vn(e, t, n, i) {
  if (e === t && n === i)
    return _e;
  const r = (o) => nh(o, 0, 1, e, n);
  return (o) => o === 0 || o === 1 ? o : ic(r(o), t, i);
}
const rc = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, Ns = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), sc = /* @__PURE__ */ Vn(0.33, 1.53, 0.69, 0.99), Ts = /* @__PURE__ */ Ns(sc), oc = /* @__PURE__ */ rc(Ts), ac = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * Ts(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), Ss = (e) => 1 - Math.sin(Math.acos(e)), lc = /* @__PURE__ */ Ns(Ss), cc = /* @__PURE__ */ rc(Ss), ih = /* @__PURE__ */ Vn(0.42, 0, 1, 1), rh = /* @__PURE__ */ Vn(0, 0, 0.58, 1), uc = /* @__PURE__ */ Vn(0.42, 0, 0.58, 1), dc = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function fc(e, t) {
  return /* @__PURE__ */ dc(e) ? e[Jf(0, e.length, t)] : e;
}
const hc = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", So = {
  linear: _e,
  easeIn: ih,
  easeInOut: uc,
  easeOut: rh,
  circIn: Ss,
  circInOut: cc,
  circOut: lc,
  backIn: Ts,
  backInOut: oc,
  backOut: sc,
  anticipate: ac
}, sh = (e) => typeof e == "string", Co = (e) => {
  if (/* @__PURE__ */ hc(e)) {
    Ve(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ Vn(t, n, i, r);
  } else if (sh(e))
    return Ve(So[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), So[e];
  return e;
}, _n = [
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
function oh(e) {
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
      const p = f && i ? t : n;
      return d && o.add(c), p.add(c), c;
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
const ah = 40;
function pc(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, o = () => n = !0, s = _n.reduce((v, S) => (v[S] = oh(o), v), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: d, update: f, preRender: h, render: p, postRender: m } = s, x = () => {
    const v = it.useManualTiming, S = v ? r.timestamp : performance.now();
    n = !1, v || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(S - r.timestamp, ah), 1)), r.timestamp = S, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), d.process(r), f.process(r), h.process(r), p.process(r), m.process(r), r.isProcessing = !1, n && t && (i = !1, e(x));
  }, y = () => {
    n = !0, i = !0, r.isProcessing || e(x);
  };
  return { schedule: _n.reduce((v, S) => {
    const M = s[S];
    return v[S] = (P, C = !1, T = !1) => (n || y(), M.schedule(P, C, T)), v;
  }, {}), cancel: (v) => {
    for (let S = 0; S < _n.length; S++)
      s[_n[S]].cancel(v);
  }, state: r, steps: s };
}
const { schedule: ne, cancel: rt, state: he, steps: Wi } = /* @__PURE__ */ pc(typeof requestAnimationFrame < "u" ? requestAnimationFrame : _e, !0);
let ti;
function lh() {
  ti = void 0;
}
const Ne = {
  now: () => (ti === void 0 && Ne.set(he.isProcessing || it.useManualTiming ? he.timestamp : performance.now()), ti),
  set: (e) => {
    ti = e, queueMicrotask(lh);
  }
}, Xt = (e) => Math.round(e * 1e5) / 1e5, mc = (e) => (t) => typeof t == "string" && t.startsWith(e), gc = /* @__PURE__ */ mc("--"), ch = /* @__PURE__ */ mc("var(--"), Cs = (e) => ch(e) ? uh.test(e.split("/*")[0].trim()) : !1, uh = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Ao(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const rn = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, vn = {
  ...rn,
  transform: (e) => Ue(0, 1, e)
}, Un = {
  ...rn,
  default: 1
}, As = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function dh(e) {
  return e == null;
}
const fh = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, Ms = (e, t) => (n) => !!(typeof n == "string" && fh.test(n) && n.startsWith(e) || t && !dh(n) && Object.prototype.hasOwnProperty.call(n, t)), xc = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, o, s, a] = i.match(As);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(o),
    [n]: parseFloat(s),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, hh = (e) => Ue(0, 255, e), Hi = {
  ...rn,
  transform: (e) => Math.round(hh(e))
}, Tt = {
  test: /* @__PURE__ */ Ms("rgb", "red"),
  parse: /* @__PURE__ */ xc("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + Hi.transform(e) + ", " + Hi.transform(t) + ", " + Hi.transform(n) + ", " + Xt(vn.transform(i)) + ")"
};
function ph(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const Tr = {
  test: /* @__PURE__ */ Ms("#"),
  parse: ph,
  transform: Tt.transform
}, Fn = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), et = /* @__PURE__ */ Fn("deg"), Ye = /* @__PURE__ */ Fn("%"), _ = /* @__PURE__ */ Fn("px"), mh = /* @__PURE__ */ Fn("vh"), gh = /* @__PURE__ */ Fn("vw"), Mo = {
  ...Ye,
  parse: (e) => Ye.parse(e) / 100,
  transform: (e) => Ye.transform(e * 100)
}, Wt = {
  test: /* @__PURE__ */ Ms("hsl", "hue"),
  parse: /* @__PURE__ */ xc("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + Ye.transform(Xt(t)) + ", " + Ye.transform(Xt(n)) + ", " + Xt(vn.transform(i)) + ")"
}, pe = {
  test: (e) => Tt.test(e) || Tr.test(e) || Wt.test(e),
  parse: (e) => Tt.test(e) ? Tt.parse(e) : Wt.test(e) ? Wt.parse(e) : Tr.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? Tt.transform(e) : Wt.transform(e),
  getAnimatableNone: (e) => {
    const t = pe.parse(e);
    return t.alpha = 0, pe.transform(t);
  }
}, xh = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, yc = /* @__PURE__ */ new RegExp(As.source), bc = /* @__PURE__ */ new RegExp(xh.source, "i");
function yh(e) {
  return isNaN(e) && typeof e == "string" && (yc.test(e) || bc.test(e));
}
const vc = "number", wc = "color", bh = "var", vh = "var(", Po = "${}", wh = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function kh(e) {
  const t = e.toString();
  return yc.test(t) || bc.test(t);
}
function wn(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let o = 0;
  const a = t.replace(wh, (l) => (pe.test(l) ? (i.color.push(o), r.push(wc), n.push(pe.parse(l))) : l.startsWith(vh) ? (i.var.push(o), r.push(bh), n.push(l)) : (i.number.push(o), r.push(vc), n.push(parseFloat(l))), ++o, Po)).split(Po);
  return { values: n, split: a, indexes: i, types: r };
}
function Nh(e) {
  return wn(e).values;
}
function kc({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let o = 0; o < n; o++)
      if (r += e[o], i[o] !== void 0) {
        const s = t[o];
        s === vc ? r += Xt(i[o]) : s === wc ? r += pe.transform(i[o]) : r += i[o];
      }
    return r;
  };
}
function Th(e) {
  return kc(wn(e));
}
const Sh = (e) => typeof e == "number" ? 0 : pe.test(e) ? pe.getAnimatableNone(e) : e, Ch = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : Sh(e);
function Ah(e) {
  const t = wn(e);
  return kc(t)(t.values.map((i, r) => Ch(i, t.split[r])));
}
const Re = {
  test: yh,
  parse: Nh,
  createTransformer: Th,
  getAnimatableNone: Ah
};
function Gi(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function Mh({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, o = 0, s = 0;
  if (!t)
    r = o = s = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = Gi(l, a, e + 1 / 3), o = Gi(l, a, e), s = Gi(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(o * 255),
    blue: Math.round(s * 255),
    alpha: i
  };
}
function fi(e, t) {
  return (n) => n > 0 ? t : e;
}
const oe = (e, t, n) => e + (t - e) * n, qi = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, Ph = [Tr, Tt, Wt], Eh = (e) => Ph.find((t) => t.test(e));
function Eo(e) {
  const t = Eh(e);
  if (!t)
    return Rt(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === Wt && (n = Mh(n)), n;
}
const Do = (e, t) => {
  const n = Eo(e), i = Eo(t);
  if (!n || !i)
    return fi(e, t);
  const r = { ...n };
  return (o) => (r.red = qi(n.red, i.red, o), r.green = qi(n.green, i.green, o), r.blue = qi(n.blue, i.blue, o), r.alpha = oe(n.alpha, i.alpha, o), Tt.transform(r));
}, Sr = /* @__PURE__ */ new Set(["none", "hidden"]);
function Dh(e, t) {
  return Sr.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function Lh(e, t) {
  return (n) => oe(e, t, n);
}
function Ps(e) {
  return typeof e == "number" ? Lh : typeof e == "string" ? Cs(e) ? fi : pe.test(e) ? Do : Fh : Array.isArray(e) ? Nc : typeof e == "object" ? pe.test(e) ? Do : Rh : fi;
}
function Nc(e, t) {
  const n = [...e], i = n.length, r = e.map((o, s) => Ps(o)(o, t[s]));
  return (o) => {
    for (let s = 0; s < i; s++)
      n[s] = r[s](o);
    return n;
  };
}
function Rh(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = Ps(e[r])(e[r], t[r]));
  return (r) => {
    for (const o in i)
      n[o] = i[o](r);
    return n;
  };
}
function Vh(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const o = t.types[r], s = e.indexes[o][i[o]], a = e.values[s] ?? 0;
    n[r] = a, i[o]++;
  }
  return n;
}
const Fh = (e, t) => {
  const n = Re.createTransformer(t), i = wn(e), r = wn(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? Sr.has(e) && !r.values.length || Sr.has(t) && !i.values.length ? Dh(e, t) : Rn(Nc(Vh(i, r), r.values), n) : (Rt(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), fi(e, t));
}, Lo = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function Ih(e, t) {
  const n = Lo.exec(e);
  if (!n)
    return;
  const i = Lo.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], o = parseFloat(n[1]), s = parseFloat(i[1]);
  return (a) => Xt(oe(o, s, a)) + r;
}
function Es(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return oe(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = Ih(e, t);
    if (r)
      return r;
  }
  return Ps(e)(e, t);
}
const $h = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => ne.update(t, n),
    stop: () => rt(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => he.isProcessing ? he.timestamp : Ne.now()
  };
}, Tc = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let o = 0; o < r; o++)
    i += Math.round(e(o / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, Ds = 2e4;
function Ls(e, t = 50, n = Ds, i) {
  let r = 0, o = e.next(r);
  for (; !o.done && r < n; )
    r += t, o = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function Sc(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(Ls(i), Ds);
  return {
    type: "keyframes",
    ease: (o) => i.next(r * o).value / t,
    duration: /* @__PURE__ */ Le(r)
  };
}
const ce = {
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
function Cr(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const Oh = 12;
function Bh(e, t, n) {
  let i = n;
  for (let r = 1; r < Oh; r++)
    i = i - e(i) / t(i);
  return i;
}
const Ki = 1e-3;
function jh({ duration: e = ce.duration, bounce: t = ce.bounce, velocity: n = ce.velocity, mass: i = ce.mass }) {
  let r, o;
  Rt(e <= /* @__PURE__ */ Ee(ce.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let s = 1 - t;
  s = Ue(ce.minDamping, ce.maxDamping, s), e = Ue(ce.minDuration, ce.maxDuration, /* @__PURE__ */ Le(e)), s < 1 ? (r = (c) => {
    const d = c * s, f = d * e, h = d - n, p = Cr(c, s), m = Math.exp(-f);
    return Ki - h / p * m;
  }, o = (c) => {
    const f = c * s * e, h = f * n + n, p = s * s * c * c * e, m = Math.exp(-f), x = Cr(c * c, s);
    return (-r(c) + Ki > 0 ? -1 : 1) * ((h - p) * m) / x;
  }) : (r = (c) => {
    const d = Math.exp(-c * e), f = (c - n) * e + 1;
    return -Ki + d * f;
  }, o = (c) => {
    const d = Math.exp(-c * e), f = (n - c) * (e * e);
    return d * f;
  });
  const a = 5 / e, l = Bh(r, o, a);
  if (e = /* @__PURE__ */ Ee(e), isNaN(l))
    return {
      stiffness: ce.stiffness,
      damping: ce.damping,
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
const Cc = ["duration", "bounce"], Ac = ["stiffness", "damping", "mass"];
function hi(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function zh(e) {
  let t = {
    velocity: ce.velocity,
    stiffness: ce.stiffness,
    damping: ce.damping,
    mass: ce.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!hi(e, Ac) && hi(e, Cc))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, o = 2 * Ue(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: ce.mass,
        stiffness: r,
        damping: o
      };
    } else {
      const n = jh({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: ce.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function kn(e = ce.visualDuration, t = ce.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], o = { done: !1, value: i }, { stiffness: s, damping: a, mass: l, duration: c, velocity: d, isResolvedFromDuration: f } = zh({
    ...n,
    velocity: -/* @__PURE__ */ Le(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(s * l)), p = /* @__PURE__ */ Le(Math.sqrt(s / l)), m = h * p, x = {
    target: r,
    delta: r - i,
    velocity: d || 0,
    restSpeed: 0,
    restDelta: 0
  }, y = () => {
    const C = Math.abs(x.delta) < 5;
    x.restSpeed = n.restSpeed || (C ? ce.restSpeed.granular : ce.restSpeed.default), x.restDelta = n.restDelta || (C ? ce.restDelta.granular : ce.restDelta.default);
  };
  y();
  let b, N, v;
  if (h < 1) {
    const C = Cr(p, h), T = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    v = () => {
      T.A = (x.velocity + m * x.delta) / C, T.sinC = m * T.A + x.delta * C, T.cosC = m * x.delta - T.A * C;
    };
    const E = (w) => {
      w !== T.t && (T.t = w, T.env = Math.exp(-m * w), T.sin = Math.sin(C * w), T.cos = Math.cos(C * w));
    };
    b = (w) => (E(w), x.target - T.env * (T.A * T.sin + x.delta * T.cos)), N = (w) => (E(w), T.env * (T.sinC * T.sin + T.cosC * T.cos));
  } else if (h === 1) {
    b = (T) => x.target - Math.exp(-p * T) * (x.delta + (x.velocity + p * x.delta) * T);
    const C = { C: 0 };
    v = () => {
      C.C = x.velocity + p * x.delta;
    }, N = (T) => Math.exp(-p * T) * (p * C.C * T - x.velocity);
  } else {
    const C = p * Math.sqrt(h * h - 1);
    b = (E) => {
      const w = Math.exp(-m * E), W = Math.min(C * E, 300);
      return x.target - w * ((x.velocity + m * x.delta) * Math.sinh(W) + C * x.delta * Math.cosh(W)) / C;
    };
    const T = { P: 0, sinh: 0, cosh: 0 };
    v = () => {
      T.P = (x.velocity + m * x.delta) / C, T.sinh = m * T.P - x.delta * C, T.cosh = m * x.delta - T.P * C;
    }, N = (E) => {
      const w = Math.exp(-m * E), W = Math.min(C * E, 300);
      return w * (T.sinh * Math.sinh(W) + T.cosh * Math.cosh(W));
    };
  }
  v();
  const S = !hi(n, Ac) && hi(n, Cc), M = f && c || null, P = {
    calculatedDuration: M,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (C, T) => {
      x.target = C[C.length - 1], x.delta = x.target - C[0], x.velocity = S ? 0 : -/* @__PURE__ */ Le(T), n.restSpeed && n.restDelta || y(), P.calculatedDuration = M, o.done = !1, v();
    },
    velocity: (C) => /* @__PURE__ */ Ee(N(C)),
    next: (C) => {
      const T = b(C);
      if (f)
        o.done = C >= c;
      else {
        const E = /* @__PURE__ */ Ee(N(C));
        o.done = Math.abs(E) <= x.restSpeed && Math.abs(x.target - T) <= x.restDelta;
      }
      return o.value = o.done ? x.target : T, o;
    },
    toString: () => {
      const C = Math.min(Ls(P), Ds), T = Tc((E) => P.next(C * E).value, C, 30);
      return C + "ms " + T;
    },
    toTransition: () => {
    }
  };
  return P;
}
kn.applyToOptions = (e) => {
  const t = Sc(e, 100, kn);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ Ee(t.duration), e.type = "keyframes", e;
};
function Ar({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: o = 500, modifyTarget: s, min: a, max: l, restDelta: c = 0.5, restSpeed: d }) {
  const f = e[0], h = {
    done: !1,
    value: f
  }, p = (C) => C < a || C > l, m = (C) => a === void 0 ? l : l === void 0 || Math.abs(a - C) < Math.abs(l - C) ? a : l;
  let x = n * t;
  const y = f + x, b = s === void 0 ? y : s(y);
  b !== y && (x = b - f);
  const N = (C) => -x * Math.exp(-C / i), v = (C) => {
    const T = N(C);
    h.done = Math.abs(T) <= c, h.value = h.done ? b : b + T;
  };
  let S, M;
  const P = (C) => {
    p(h.value) && (S = C, M = kn({
      keyframes: [h.value, m(h.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -N(C) / i * 1e3,
      damping: r,
      stiffness: o,
      restDelta: c,
      restSpeed: d
    }));
  };
  return P(0), {
    calculatedDuration: null,
    next: (C) => {
      let T = !1;
      return !M && S === void 0 && (T = !0, v(C), P(C)), S !== void 0 && C >= S ? M.next(C - S) : (!T && v(C), h);
    }
  };
}
function _h(e, t, n) {
  const i = [], r = n || it.mix || Es, o = e.length - 1;
  for (let s = 0; s < o; s++) {
    let a = r(e[s], e[s + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[s] || _e : t;
      a = Rn(l, a);
    }
    i.push(a);
  }
  return i;
}
function Mc(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const o = e.length;
  if (Ve(o === t.length, "Both input and output ranges must be the same length", "range-length"), o === 1)
    return () => t[0];
  if (o === 2 && t[0] === t[1])
    return () => t[1];
  const s = e[0] === e[1];
  e[0] > e[o - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = _h(t, i, r), l = a.length, c = (d) => {
    if (s && d < e[0])
      return t[0];
    let f = 0;
    if (l > 1)
      for (; f < e.length - 2 && !(d < e[f + 1]); f++)
        ;
    const h = /* @__PURE__ */ en(e[f], e[f + 1], d);
    return a[f](h);
  };
  return n ? (d) => c(Ue(e[0], e[o - 1], d)) : c;
}
function Pc(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ en(0, t, i);
    e.push(oe(n, 1, r));
  }
}
function Ec(e) {
  const t = [0];
  return Pc(t, e.length - 1), t;
}
function Uh(e, t) {
  return e.map((n) => n * t);
}
function Wh(e, t) {
  return e.map(() => t || uc).splice(0, e.length - 1);
}
function Ht({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ dc(i) ? i.map(Co) : Co(i), o = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, d = l === c ? void 0 : (it.mix || Es)(l, c);
    return {
      calculatedDuration: e,
      next: (f) => (o.value = d ? d(r(e > 0 ? Ue(0, 1, f / e) : 1)) : c, o.done = f >= e, o)
    };
  }
  const s = Uh(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : Ec(t),
    e
  ), a = Mc(s, t, {
    ease: Array.isArray(r) ? r : Wh(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (o.value = a(l), o.done = l >= e, o)
  };
}
const Hh = 5;
function Gh(e, t, n) {
  const i = Math.max(t - Hh, 0);
  return /* @__PURE__ */ nc(n - e(i), t - i);
}
function qh(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : Gh((i) => e.next(i).value, t, e.next(t).value);
}
const Kh = (e) => e !== null;
function Ai(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const o = e.filter(Kh), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : o.length - 1;
  return !a || i === void 0 ? o[a] : i;
}
const Yh = {
  decay: Ar,
  inertia: Ar,
  tween: Ht,
  keyframes: Ht,
  spring: kn
};
function Dc(e) {
  typeof e.type == "string" && (e.type = Yh[e.type]);
}
function Lc(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: Ne.now(),
    frameTimestamp: he.timestamp,
    frameIsProcessing: he.isProcessing
  };
}
function Rc(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...Lc("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function Xh(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...Lc("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class Rs {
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
const Qh = (e) => e / 100;
class pi extends Rs {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== Ne.now() && this.tick(Ne.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), Rc(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    Dc(t);
    const { type: n = Ht, repeat: i = 0, repeatDelay: r = 0, repeatType: o, velocity: s = 0 } = t;
    let { keyframes: a } = t;
    const l = n || Ht;
    process.env.NODE_ENV !== "production" && l !== Ht && Ve(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== Ht && typeof a[0] != "number" && (this.mixKeyframes = Rn(Qh, Es(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    o === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -s
    })), c.calculatedDuration === null && (c.calculatedDuration = Ls(c));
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
    const { delay: c = 0, keyframes: d, repeat: f, repeatType: h, repeatDelay: p, type: m, onUpdate: x, finalKeyframe: y } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const b = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), N = this.playbackSpeed >= 0 ? b < 0 : b > r;
    this.currentTime = Math.max(b, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let v = this.currentTime, S = i;
    if (f) {
      const T = Math.min(this.currentTime, r) / a;
      let E = Math.floor(T), w = T % 1;
      !w && T >= 1 && (w = 1), w === 1 && E--, E = Math.min(E, f + 1), E % 2 && (h === "reverse" ? (w = 1 - w, p && (w -= p / a)) : h === "mirror" && (S = s)), v = Ue(0, 1, w) * a;
    }
    let M;
    N ? (this.delayState.value = d[0], M = this.delayState) : M = S.next(v), o && !N && (M.value = o(M.value));
    let { done: P } = M;
    !N && l !== null && (P = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const C = this.holdTime === null && (this.state === "finished" || this.state === "running" && P);
    return C && m !== Ar && (M.value = Ai(d, this.options, y, this.speed)), x && x(M.value), C && this.finish(), M;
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
    return /* @__PURE__ */ Le(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Le(t);
  }
  get time() {
    return /* @__PURE__ */ Le(this.currentTime);
  }
  set time(t) {
    t = /* @__PURE__ */ Ee(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return qh(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(Ne.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ Le(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = $h, startTime: n } = this.options;
    this.driver || (this.driver = t((r) => this.tick(r))), this.options.onPlay?.();
    const i = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = i) : this.holdTime !== null ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = n ?? i), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(Ne.now()), this.holdTime = this.currentTime;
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
const Zh = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function Jh(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(As) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let o = Zh.has(t) ? 1 : 0;
  return i !== n && (o *= 100), t + "(" + o + r + ")";
}
const ep = /\b([a-z-]*)\(.*?\)/gu, Mr = {
  ...Re,
  getAnimatableNone: (e) => {
    const t = e.match(ep);
    return t ? t.map(Jh).join(" ") : e;
  }
}, Pr = {
  ...Re,
  getAnimatableNone: (e) => {
    const t = Re.parse(e);
    return Re.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, Ro = {
  ...rn,
  transform: Math.round
}, Er = {
  rotate: et,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: et,
  rotateX: et,
  rotateY: et,
  rotateZ: et,
  scale: Un,
  scaleX: Un,
  scaleY: Un,
  scaleZ: Un,
  skew: et,
  skewX: et,
  skewY: et,
  distance: _,
  translateX: _,
  translateY: _,
  translateZ: _,
  x: _,
  y: _,
  z: _,
  perspective: _,
  transformPerspective: _,
  opacity: vn,
  originX: Mo,
  originY: Mo,
  originZ: _
}, Xe = {
  // Border props
  borderWidth: _,
  borderTopWidth: _,
  borderRightWidth: _,
  borderBottomWidth: _,
  borderLeftWidth: _,
  borderRadius: _,
  borderTopLeftRadius: _,
  borderTopRightRadius: _,
  borderBottomRightRadius: _,
  borderBottomLeftRadius: _,
  // Positioning props
  width: _,
  maxWidth: _,
  height: _,
  maxHeight: _,
  top: _,
  right: _,
  bottom: _,
  left: _,
  inset: _,
  insetBlock: _,
  insetBlockStart: _,
  insetBlockEnd: _,
  insetInline: _,
  insetInlineStart: _,
  insetInlineEnd: _,
  // Spacing props
  padding: _,
  paddingTop: _,
  paddingRight: _,
  paddingBottom: _,
  paddingLeft: _,
  paddingBlock: _,
  paddingBlockStart: _,
  paddingBlockEnd: _,
  paddingInline: _,
  paddingInlineStart: _,
  paddingInlineEnd: _,
  margin: _,
  marginTop: _,
  marginRight: _,
  marginBottom: _,
  marginLeft: _,
  marginBlock: _,
  marginBlockStart: _,
  marginBlockEnd: _,
  marginInline: _,
  marginInlineStart: _,
  marginInlineEnd: _,
  // Typography
  fontSize: _,
  // Misc
  backgroundPositionX: _,
  backgroundPositionY: _,
  ...Er,
  zIndex: Ro,
  // SVG
  fillOpacity: vn,
  strokeOpacity: vn,
  numOctaves: Ro
}, tp = {
  ...Xe,
  // Color props
  color: pe,
  backgroundColor: pe,
  outlineColor: pe,
  fill: pe,
  stroke: pe,
  // Border props
  borderColor: pe,
  borderTopColor: pe,
  borderRightColor: pe,
  borderBottomColor: pe,
  borderLeftColor: pe,
  filter: Mr,
  WebkitFilter: Mr,
  mask: Pr,
  WebkitMask: Pr
}, Vc = (e) => tp[e], np = /* @__PURE__ */ new Set([Mr, Pr]);
function Vs(e, t) {
  let n = Vc(e);
  return np.has(n) || (n = Re), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function ip(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const St = (e) => e * 180 / Math.PI, Dr = (e) => {
  const t = St(Math.atan2(e[1], e[0]));
  return Lr(t);
}, rp = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: Dr,
  rotateZ: Dr,
  skewX: (e) => St(Math.atan(e[1])),
  skewY: (e) => St(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, Lr = (e) => (e = e % 360, e < 0 && (e += 360), e), Vo = Dr, Fo = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), Io = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), sp = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Fo,
  scaleY: Io,
  scale: (e) => (Fo(e) + Io(e)) / 2,
  rotateX: (e) => Lr(St(Math.atan2(e[6], e[5]))),
  rotateY: (e) => Lr(St(Math.atan2(-e[2], e[0]))),
  rotateZ: Vo,
  rotate: Vo,
  skewX: (e) => St(Math.atan(e[4])),
  skewY: (e) => St(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function Rr(e) {
  return e.includes("scale") ? 1 : 0;
}
function Vr(e, t) {
  if (!e || e === "none")
    return Rr(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = sp, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = rp, r = a;
  }
  if (!r)
    return Rr(t);
  const o = i[t], s = r[1].split(",").map(op);
  return typeof o == "function" ? o(s) : s[o];
}
const Fc = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return Vr(n, t);
};
function op(e) {
  return parseFloat(e.trim());
}
const ht = [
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
], at = /* @__PURE__ */ new Set([...ht, "pathRotation"]), $o = (e) => e === rn || e === _, ap = /* @__PURE__ */ new Set(["x", "y", "z"]), lp = ht.filter((e) => !ap.has(e));
function cp(e) {
  const t = [];
  return lp.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), o = n.startsWith("scale") ? 1 : 0;
      if (r === o)
        return;
      t.push([n, r]), i.set(o);
    }
  }), t;
}
const up = /* @__PURE__ */ new Set(["bottom", "right"]);
function Oo(e, t, n, i, r, o) {
  const s = parseFloat(e);
  if (!isNaN(s))
    return s;
  const { min: a, max: l } = t()[n], c = l - a;
  return o === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const Ct = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => Oo(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => Oo(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => Vr(e, "x"),
  y: ({ transform: e }) => Vr(e, "y")
};
Ct.translateX = Ct.x;
Ct.translateY = Ct.y;
const At = /* @__PURE__ */ new Set();
let Fr = !1, Ir = !1, $r = !1;
function Ic() {
  if (Ir) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    At.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), up.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const o = cp(r);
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
  Ir = !1, Fr = !1, At.forEach((e) => e.complete($r)), At.clear();
}
function $c() {
  At.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (Ir = !0);
  });
}
function dp() {
  $r = !0, $c(), Ic(), $r = !1;
}
function fp(e, t, n) {
  if (typeof e == "string") {
    if (vs(e) || ks(e))
      return parseFloat(e);
    if (!Re.test(e) && Re.test(n))
      return Vs(t, n);
  }
  return e ?? void 0;
}
class Fs {
  constructor(t, n, i, r, o, s = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = o, this.isAsync = s;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (At.add(this), Fr || (Fr = !0, ne.read($c), ne.resolveKeyframes(Ic))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const o = r?.get(), s = t[t.length - 1];
      if (o !== void 0)
        t[0] = o;
      else if (i && n) {
        const a = fp(i.readValue(n, s), n, s);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = s), r && o === void 0 && r.set(t[0]);
    }
    ip(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), At.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (At.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const Is = (e) => e.startsWith("--");
function Oc(e, t, n) {
  Is(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const hp = {};
function Bc(e, t) {
  const n = /* @__PURE__ */ tc(e);
  return () => hp[t] ?? n();
}
const pp = /* @__PURE__ */ Bc(() => window.ScrollTimeline !== void 0, "scrollTimeline"), jc = /* @__PURE__ */ Bc(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), fn = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, Bo = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ fn([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ fn([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ fn([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ fn([0.33, 1.53, 0.69, 0.99])
};
function zc(e, t) {
  if (e)
    return typeof e == "function" ? jc() ? Tc(e, t) : "ease-out" : /* @__PURE__ */ hc(e) ? fn(e) : Array.isArray(e) ? e.map((n) => zc(n, t) || Bo.easeOut) : Bo[e];
}
function mp(e, t, n, { delay: i = 0, duration: r = 300, repeat: o = 0, repeatType: s = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const d = {
    [t]: n
  };
  l && (d.offset = l);
  const f = zc(a, r);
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
function $s(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function gp({ type: e, ...t }) {
  return $s(e) && jc() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class _c extends Rs {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: o, allowFlatten: s = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!o, this.allowFlatten = s, this.options = t, Ve(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = gp(t);
    this.animation = mp(n, i, r, c, o), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !o) {
        const d = Ai(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(d), Oc(n, i, d), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, Rc(this, t, c);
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
    return /* @__PURE__ */ Le(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Le(t);
  }
  get time() {
    return /* @__PURE__ */ Le(Number(this.animation.currentTime) || 0);
  }
  set time(t) {
    const n = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ Ee(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && pp() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), _e) : r(this);
  }
}
const Uc = {
  anticipate: ac,
  backInOut: oc,
  circInOut: cc
};
function xp(e) {
  return e in Uc;
}
function yp(e) {
  typeof e.ease == "string" && xp(e.ease) && (e.ease = Uc[e.ease]);
}
const Yi = 10;
class bp extends _c {
  constructor(t) {
    yp(t), Dc(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new pi({
      ...s,
      autoplay: !1
    }), l = Math.max(Yi, Ne.now() - this.startTime), c = Ue(0, Yi, l - Yi), d = a.sample(l).value, { name: f } = this.options;
    o && f && Oc(o, f, d), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, d, c), a.stop();
  }
}
const jo = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(Re.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function vp(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function wp(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const o = e[e.length - 1], s = jo(r, t), a = jo(o, t);
  return !s || !a ? (s !== a && Rt(!1, `You are trying to animate ${t} from "${r}" to "${o}". "${s ? o : r}" is not an animatable value.`, "value-not-animatable"), !1) : vp(e) || (n === "spring" || $s(n)) && i;
}
function Or(e) {
  e.duration = 0, e.type = "keyframes";
}
const Br = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), kp = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function Np(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && kp.test(e[t]))
      return !0;
  return !1;
}
const zo = /* @__PURE__ */ new Set([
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
]), Tp = /* @__PURE__ */ tc(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function Sp(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: o, type: s, keyframes: a } = e;
  if (!n || !(Br.has(n) || zo.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: d } = t.owner.getProps();
  return Tp() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (Br.has(n) || zo.has(n) && Np(a)) && (n !== "transform" || !d) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && o !== 0 && s !== "inertia";
}
const Cp = 40;
class Ap extends Rs {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = Ne.now();
    const { keyframes: n, name: i, motionValue: r, element: o } = t, s = t;
    s.autoplay ?? (s.autoplay = !0), s.delay ?? (s.delay = 0), s.type ?? (s.type = "keyframes"), s.repeat ?? (s.repeat = 0), s.repeatDelay ?? (s.repeatDelay = 0), s.repeatType ?? (s.repeatType = "loop");
    const a = o?.KeyframeResolver || Fs;
    this.keyframeResolver = new a(n, (l, c, d) => this.onKeyframesResolved(l, c, s, !d), i, r, o), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: o, type: s, velocity: a, delay: l, isHandoff: c, onUpdate: d } = i;
    this.resolvedAt = Ne.now();
    let f = !0;
    wp(t, o, s, a) || (f = !1, (it.instantAnimations || !l) && d?.(Ai(t, i, n)), t[0] = t[t.length - 1], Or(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > Cp ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: p } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      p?.(), this.notifyFinished();
    };
    const m = f && !c && Sp(i);
    let x;
    if (m) {
      i.element = i.motionValue?.owner?.current;
      try {
        x = new bp(i);
      } catch {
        x = new pi(i);
      }
    } else
      x = new pi(i);
    this.pendingTimeline && (this.stopTimeline = x.attachTimeline(this.pendingTimeline), this.pendingTimeline = void 0), this._animation = x;
  }
  get finished() {
    return this._animation ? this._animation.finished : super.finished;
  }
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
  get animation() {
    return this._animation || (this.keyframeResolver?.resume(), dp()), this._animation;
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
class Mp {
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
    return _o(this.animations, "duration");
  }
  get iterationDuration() {
    return _o(this.animations, "iterationDuration");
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
function _o(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class Pp extends Mp {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function Wc(e, t, n, i = 0, r = 1) {
  const o = Array.from(e).sort((c, d) => c.sortNodePosition(d)).indexOf(t), s = e.size, a = (s - 1) * i;
  return typeof n == "function" ? n(o, s) : r === 1 ? o * i : a - o * i;
}
const Uo = 30, Ep = (e) => !isNaN(parseFloat(e)), pn = {
  current: void 0
};
class mn {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(t, n = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (i) => {
      const r = Ne.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const o of this.dependents)
          o.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = Ne.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = Ep(this.current));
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
    return process.env.NODE_ENV !== "production" && Ci(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new di())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new di(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
      this.changeSubscriber === t ? this.changeSubscriber = void 0 : n.change?.remove(t), this.stopIfUnobserved();
    };
  }
  /**
   * If we have no more change listeners by the start
   * of the next frame, stop active animations.
   */
  stopIfUnobserved() {
    ne.read(() => {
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
    return pn.current && pn.current.push(this), this.current;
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
    const t = Ne.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > Uo)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, Uo);
    return /* @__PURE__ */ nc(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function st(e, t) {
  return new mn(e, t);
}
function Hc(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function Os(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Hc(n, e) : n;
}
const Dp = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, Lp = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), Rp = {
  type: "keyframes",
  duration: 0.8
}, Vp = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, Fp = (e, { keyframes: t }) => t.length > 2 ? Rp : at.has(e) ? e.startsWith("scale") ? Lp(t[1]) : Dp : Vp, Ip = /* @__PURE__ */ new Set([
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
function $p(e) {
  for (const t in e)
    if (!Ip.has(t))
      return !0;
  return !1;
}
const Mi = (e, t, n, i = {}, r, o) => (s) => {
  const a = Os(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ Ee(l);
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
  $p(a) || Object.assign(d, Fp(e, d)), d.duration && (d.duration = /* @__PURE__ */ Ee(d.duration)), d.repeatDelay && (d.repeatDelay = /* @__PURE__ */ Ee(d.repeatDelay)), d.from !== void 0 && (d.keyframes[0] = d.from);
  let f = !1;
  if ((d.type === !1 || d.duration === 0 && !d.repeatDelay) && (Or(d), d.delay === 0 && (f = !0)), (it.instantAnimations || it.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (f = !0, Or(d), d.delay = 0), d.allowFlatten = !a.type && !a.ease, f && !o && t.get() !== void 0) {
    const h = Ai(d.keyframes, a);
    if (h !== void 0) {
      ne.update(() => {
        d.onUpdate(h), d.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new pi(d) : new Ap(d);
}, Op = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function Bp(e) {
  const t = Op.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const jp = 4;
function Gc(e, t, n = 1) {
  Ve(n <= jp, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = Bp(e);
  if (!i)
    return;
  const o = window.getComputedStyle(t).getPropertyValue(i);
  if (o) {
    const s = o.trim();
    return vs(s) ? parseFloat(s) : s;
  }
  return Cs(r) ? Gc(r, t, n + 1) : r;
}
function Wo(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function Bs(e, t, n, i) {
  if (typeof t == "function") {
    const [r, o] = Wo(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, o] = Wo(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  return t;
}
function Mt(e, t, n) {
  const i = e.getProps();
  return Bs(i, t, n !== void 0 ? n : i.custom, e);
}
const js = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...ht
]), jr = (e) => Array.isArray(e);
function zp(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, st(n));
}
function _p(e) {
  return jr(e) ? e[e.length - 1] || 0 : e;
}
function Up(e, t) {
  const n = Mt(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...o } = n || {};
  o = { ...o, ...i };
  for (const s in o) {
    const a = _p(o[s]);
    zp(e, s, a);
  }
}
const ge = (e) => !!(e && e.getVelocity);
function Wp(e) {
  return !!(ge(e) && e.add);
}
function zr(e, t) {
  const n = e.getValue("willChange");
  if (Wp(n))
    return n.add(t);
  if (!n && it.WillChange) {
    const i = new it.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function In(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const Hp = "framerAppearId", qc = "data-" + In(Hp);
function Kc(e) {
  return e.props[qc];
}
const Gp = typeof window < "u";
function qp({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function Yc(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: o, transitionEnd: s, ...a } = t;
  const l = e.getDefaultTransition();
  o = o ? Hc(o, l) : l;
  const c = o?.reduceMotion, d = o?.skipAnimations;
  i && (o = i);
  const f = [], h = r && e.animationState && e.animationState.getState()[r], p = o?.path;
  p && p.animateVisualElement(e, a, o, n, f);
  for (const m in a) {
    const x = e.getValue(m, e.latestValues[m] ?? null), y = a[m];
    if (y === void 0 || h && qp(h, m))
      continue;
    const b = {
      delay: n,
      ...Os(o || {}, m)
    };
    d && (b.skipAnimations = !0);
    const N = x.get();
    if (N !== void 0 && !x.isAnimating() && !Array.isArray(y) && y === N && !b.velocity) {
      ne.update(() => x.set(y));
      continue;
    }
    let v = !1;
    if (Gp && window.MotionHandoffAnimation) {
      const P = Kc(e);
      if (P) {
        const C = window.MotionHandoffAnimation(P, m, ne);
        C !== null && (b.startTime = C, v = !0);
      }
    }
    zr(e, m);
    const S = c ?? e.shouldReduceMotion;
    x.start(Mi(m, x, y, S && js.has(m) ? { type: !1 } : b, e, v));
    const M = x.animation;
    M && f.push(M);
  }
  if (s) {
    const m = () => ne.update(() => {
      s && Up(e, s);
    });
    f.length ? Promise.all(f).then(m) : m();
  }
  return f;
}
function _r(e, t, n = {}) {
  const i = Mt(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const o = i ? () => Promise.all(Yc(e, i, n)) : () => Promise.resolve(), s = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: d, staggerDirection: f } = r;
    return Kp(e, t, l, c, d, f, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [o, s] : [s, o];
    return l().then(() => c());
  } else
    return Promise.all([o(), s(n.delay)]);
}
function Kp(e, t, n = 0, i = 0, r = 0, o = 1, s) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(_r(l, t, {
      ...s,
      delay: n + (typeof i == "function" ? 0 : i) + Wc(e.variantChildren, l, i, r, o)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function Yp(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((o) => _r(e, o, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = _r(e, t, n);
  else {
    const r = typeof t == "function" ? Mt(e, t, n.custom) : t;
    i = Promise.all(Yc(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const Xp = {
  test: (e) => e === "auto",
  parse: (e) => e
}, Qp = (e) => (t) => t.test(e), Zp = [rn, _, Ye, et, gh, mh, Xp], Ho = (e) => Zp.find(Qp(e));
function Jp(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || ks(e) : !0;
}
const em = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function tm(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const o = e[i];
    typeof o == "string" && !em.has(o) && kh(o) && (r = e[i]), i++;
  }
  if (r && n)
    for (const o of t)
      e[o] !== r && (e[o] = Vs(n, r));
}
class Xc extends Fs {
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
      if (typeof f == "string" && (f = f.trim(), Cs(f))) {
        const h = Gc(f, n.current);
        h !== void 0 && (t[d] = h), d === t.length - 1 && (this.finalKeyframe = f);
      }
    }
    if (this.resolveNoneKeyframes(), !js.has(i) || t.length !== 2)
      return;
    const [r, o] = t;
    if (typeof r == "number" && typeof o == "number")
      return;
    const s = Ho(r), a = Ho(o), l = Ao(r), c = Ao(o);
    if (l !== c && Ct[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (s !== a)
      if ($o(s) && $o(a))
        for (let d = 0; d < t.length; d++) {
          const f = t[d];
          typeof f == "string" && (t[d] = parseFloat(f));
        }
      else Ct[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || Jp(t[r])) && i.push(r);
    i.length && tm(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return Ct[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const zs = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], _s = [];
function nm(e) {
  Ve(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), Qc(e), _s.unshift(e);
}
function Qc(e) {
  Et(_s, e);
}
function im(e) {
  return _s.find((t) => t.test(e));
}
function Zc(e, t, n = {}, i) {
  const r = [], { velocity: o } = n, s = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const d = e(l), f = d.get();
    if (f !== void 0 && !d.isAnimating() && !Array.isArray(c) && c === f && !o) {
      ne.update(() => d.set(c));
      continue;
    }
    d.start(Mi(l, d, c, s && js.has(l) ? { type: !1 } : n, i)), d.animation && r.push(d.animation);
  }
  const { transitionEnd: a } = t;
  if (a) {
    const l = () => ne.update(() => {
      for (const c in a)
        e(c).set(a[c]);
    });
    r.length ? Promise.all(r).then(l) : l();
  }
  return r;
}
function Jc(e, t, n, i, r) {
  return Zc((o) => {
    let s = e.get(t, o);
    if (!s) {
      let a;
      if (!r) {
        const l = n[o];
        a = rm(l) ?? e.read(t, o, l), Ve(a !== void 0, `"${o}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      s = st(a, { owner: r }), e(t, { [o]: s });
    }
    return s;
  }, n, i, r);
}
function rm(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function Qt(e) {
  return ws(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function sn(e) {
  return ws(e) && "ownerSVGElement" in e;
}
const ot = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function Us(e, t, n) {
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
class sm {
  /**
   * @param step - The frameloop step renders are scheduled in. Defaults
   * to `frame.render`. Effects that feed a render loop running in
   * `frame.render` (GPU scenes) should write in `frame.preRender`.
   */
  constructor(t = ne.render) {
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
function Ws(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((o, s) => {
    const a = i.get(o) ?? new sm(t);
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
const om = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Go = {};
function am(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let o = 0; o < n.length; o++) {
    const s = n[o], a = i[s].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (s.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (Go[s] || (Go[s] = (om[s] || s) + "(")) + ot(a, Er[s]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + ot(r, Er.pathRotation) + ")"), t || "none";
}
const lm = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), Xi = (e, t) => ot(e.get(t)?.get(), Xe[t]), Hs = (e, t, n, i) => {
  let r, o;
  if (at.has(n)) {
    if (n !== "pathRotation") {
      const s = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, s.includes(n) || (s.push(n), s.sort((a, l) => ht.indexOf(a) - ht.indexOf(l)));
    }
    t.get("transform") || (!Qt(e) && !t.get("transformBox") && Hs(e, t, "transformBox", new mn("fill-box")), t.set("transform", new mn("none"), () => {
      e.style.transform = am(t);
    })), o = t.get("transform");
  } else lm.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new mn(""), () => {
    const s = Xi(t, "originX") ?? "50%", a = Xi(t, "originY") ?? "50%", l = Xi(t, "originZ") ?? 0;
    e.style.transformOrigin = `${s} ${a} ${l}`;
  }), o = t.get("transformOrigin")) : Is(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = ot(i.get(), Xe[n]);
  };
  return t.set(n, i, r, o);
}, cm = (e) => Qt(e) || sn(e), eu = (e, t) => {
  if (at.has(t))
    return Fc(e, t);
  const n = getComputedStyle(e), i = Is(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, um = /* @__PURE__ */ Ws(Hs, {
  test: cm,
  read: eu
}), dm = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, fm = ht.length;
function hm(e, t, n) {
  let i = "", r = !0;
  for (let s = 0; s < fm; s++) {
    const a = ht[s], l = e[a];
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
      const d = ot(l, Xe[a]);
      if (!c) {
        r = !1;
        const f = dm[a] || a;
        i += `${f}(${d}) `;
      }
      n && (t[a] = d);
    }
  }
  const o = e.pathRotation;
  return o && (r = !1, i += `rotate(${ot(o, Xe.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function Gs(e, t, n) {
  const { style: i, vars: r, transformOrigin: o } = e;
  let s = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (at.has(l)) {
      s = !0;
      continue;
    } else if (gc(l)) {
      r[l] = c;
      continue;
    } else {
      const d = ot(c, Xe[l]);
      l.startsWith("origin") ? (a = !0, o[l] = d) : i[l] = d;
    }
  }
  if (t.transform || (s || n ? i.transform = hm(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: d = 0 } = o;
    i.transformOrigin = `${l} ${c} ${d}`;
  }
}
const pm = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, mm = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function gm(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const o = r ? pm : mm;
  e[o.offset] = `${-i}`, e[o.array] = `${t} ${n}`;
}
const qs = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function tu(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: o = 1,
  pathOffset: s = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, d) {
  if (Gs(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: f, style: h } = e;
  for (const p of qs)
    f[p] !== void 0 && (h[p] = f[p], delete f[p]);
  (h.transform || f.transformOrigin) && (h.transformOrigin = f.transformOrigin ?? "50% 50%", delete f.transformOrigin), h.transform && (h.transformBox = d?.transformBox ?? "fill-box", delete f.transformBox), t !== void 0 && (f.x = t), n !== void 0 && (f.y = n), i !== void 0 && (f.scale = i), r !== void 0 && gm(f, r, o, s, !1);
}
function xm(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const qo = (e, t, n, i, r = n) => {
  const o = xm(e, r);
  !o && (r.startsWith("data") || r.startsWith("aria")) && (r = In(r));
  const s = Xe[n] || Xe[r], a = o ? () => {
    e[r] = ot(i.get(), Xe[n]);
  } : () => {
    const l = ot(i.get(), s);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function ym(e, t, n, i) {
  return ne.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new mn("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, o = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${o ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const bm = (e, t, n, i) => n.startsWith("path") ? ym(e, t, n, i) : n.startsWith("attr") ? qo(e, t, n, i, nu(n)) : (n in e.style ? Hs : qo)(e, t, n, i), vm = (e, t) => at.has(t) ? Xe[t]?.default || 0 : qs.includes(t) ? eu(e, t) : (t = nu(t), e.getAttribute(In(t)) ?? e.getAttribute(t) ?? void 0), wm = /* @__PURE__ */ Ws(bm, {
  test: sn,
  read: vm
});
function nu(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function iu({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function km({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function Nm(e, t) {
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
function Qi(e) {
  return e === void 0 || e === 1;
}
function Ur({ scale: e, scaleX: t, scaleY: n }) {
  return !Qi(e) || !Qi(t) || !Qi(n);
}
function kt(e) {
  return Ur(e) || ru(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function ru(e) {
  return Ko(e.x) || Ko(e.y);
}
function Ko(e) {
  return e && e !== "0%";
}
function mi(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function Yo(e, t, n, i, r) {
  return r !== void 0 && (e = mi(e, r, i)), mi(e, n, i) + t;
}
function Wr(e, t = 0, n = 1, i, r) {
  e.min = Yo(e.min, t, n, i, r), e.max = Yo(e.max, t, n, i, r);
}
function su(e, { x: t, y: n }) {
  Wr(e.x, t.translate, t.scale, t.originPoint), Wr(e.y, n.translate, n.scale, n.originPoint);
}
const Xo = 0.999999999999, Qo = 1.0000000000001;
function Tm(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let o, s;
  for (let a = 0; a < r; a++) {
    o = n[a], s = o.projectionDelta;
    const { visualElement: l } = o.options;
    l && l.props.style && l.props.style.display === "contents" || (i && o.options.layoutScroll && o.scroll && o !== o.root && (qe(e.x, -o.scroll.offset.x), qe(e.y, -o.scroll.offset.y)), s && (t.x *= s.x.scale, t.y *= s.y.scale, su(e, s)), i && kt(o.latestValues) && ni(e, o.latestValues, o.layout?.layoutBox));
  }
  t.x < Qo && t.x > Xo && (t.x = 1), t.y < Qo && t.y > Xo && (t.y = 1);
}
function qe(e, t) {
  e.min += t, e.max += t;
}
function Zo(e, t, n, i, r = 0.5) {
  const o = oe(e.min, e.max, r);
  Wr(e, t, n, o, i);
}
function Jo(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function ni(e, t, n) {
  const i = n ?? e;
  Zo(e.x, Jo(t.x, i.x), t.scaleX, t.scale, t.originX), Zo(e.y, Jo(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function Ks(e, t) {
  return iu(Nm(e.getBoundingClientRect(), t));
}
function Sm(e, t, n) {
  const i = Ks(e, n), { scroll: r } = t;
  return r && (qe(i.x, r.offset.x), qe(i.y, r.offset.y)), i;
}
const Cm = {}, Am = (e) => sn(e) ? wm : um;
class Mm {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = Xc;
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
    return Ks(this.current);
  }
  getProps() {
    return Cm;
  }
}
function Pm(e, t, n, i) {
  if (i)
    return Zc((o) => i.getValue(o, null), t, n, i);
  const r = Am(e);
  return Jc(r, e, t, n, new Mm(r, e));
}
const Em = /* @__PURE__ */ Ws((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => ws(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: Ys } = /* @__PURE__ */ pc(queueMicrotask, !1), ze = {
  x: !1,
  y: !1
};
function ou() {
  return ze.x || ze.y;
}
function Dm(e) {
  return e === "x" || e === "y" ? ze[e] ? null : (ze[e] = !0, () => {
    ze[e] = !1;
  }) : ze.x || ze.y ? null : (ze.x = ze.y = !0, () => {
    ze.x = ze.y = !1;
  });
}
function au(e, t) {
  const n = Us(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function Lm(e) {
  return !(e.pointerType === "touch" || ou());
}
function Rm(e, t, n = {}) {
  const [i, r, o] = au(e, n);
  return i.forEach((s) => {
    let a = !1, l = !1, c;
    const d = () => {
      s.removeEventListener("pointerleave", m);
    }, f = (y) => {
      c && (c(y), c = void 0), d();
    }, h = (y) => {
      a = !1, window.removeEventListener("pointerup", h), window.removeEventListener("pointercancel", h), l && (l = !1, f(y));
    }, p = () => {
      a = !0, window.addEventListener("pointerup", h, r), window.addEventListener("pointercancel", h, r);
    }, m = (y) => {
      if (y.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        f(y);
      }
    }, x = (y) => {
      if (!Lm(y))
        return;
      l = !1;
      const b = t(s, y);
      typeof b == "function" && (c = b, s.addEventListener("pointerleave", m, r));
    };
    s.addEventListener("pointerenter", x, r), s.addEventListener("pointerdown", p, r);
  }), o;
}
const lu = (e, t) => t ? e === t ? !0 : lu(e, t.parentElement) : !1, Xs = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, Vm = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function Fm(e) {
  return Vm.has(e.tagName) || e.isContentEditable === !0;
}
const Im = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function $m(e) {
  return Im.has(e.tagName) || e.isContentEditable === !0;
}
const ii = /* @__PURE__ */ new WeakSet();
function ea(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function Zi(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const Om = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = ea(() => {
    if (ii.has(n))
      return;
    Zi(n, "down");
    const r = ea(() => {
      Zi(n, "up");
    }), o = () => Zi(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", o, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function ta(e) {
  return Xs(e) && !ou();
}
const na = /* @__PURE__ */ new WeakSet();
function Bm(e, t, n = {}) {
  const [i, r, o] = au(e, n), s = (a) => {
    const l = a.currentTarget;
    if (!ta(a) || na.has(a))
      return;
    ii.add(l), n.stopPropagation && na.add(a);
    const c = t(l, a), d = { ...r, capture: !0 }, f = (m, x) => {
      window.removeEventListener("pointerup", h, d), window.removeEventListener("pointercancel", p, d), ii.has(l) && ii.delete(l), ta(m) && typeof c == "function" && c(m, { success: x });
    }, h = (m) => {
      f(m, l === window || l === document || n.useGlobalTarget || lu(l, m.target));
    }, p = (m) => {
      f(m, !1);
    };
    window.addEventListener("pointerup", h, d), window.addEventListener("pointercancel", p, d);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", s, r), Qt(a) && (a.addEventListener("focus", (c) => Om(c, r)), !Fm(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), o;
}
const ri = /* @__PURE__ */ new WeakMap();
let si;
const cu = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : sn(i) && "getBBox" in i ? i.getBBox()[t] : i[n], jm = /* @__PURE__ */ cu("inline", "width", "offsetWidth"), zm = /* @__PURE__ */ cu("block", "height", "offsetHeight");
function _m({ target: e, borderBoxSize: t }) {
  ri.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return jm(e, t);
      },
      get height() {
        return zm(e, t);
      }
    });
  });
}
function Um(e) {
  e.forEach(_m);
}
function Wm() {
  typeof ResizeObserver > "u" || (si = new ResizeObserver(Um));
}
function Hm(e, t) {
  si || Wm();
  const n = Us(e);
  return n.forEach((i) => {
    let r = ri.get(i);
    r || (r = /* @__PURE__ */ new Set(), ri.set(i, r)), r.add(t), si?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = ri.get(i);
      r?.delete(t), r?.size || si?.unobserve(i);
    });
  };
}
const oi = /* @__PURE__ */ new Set();
let Gt;
function Gm() {
  Gt = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    oi.forEach((t) => t(e));
  }, window.addEventListener("resize", Gt);
}
function qm(e) {
  return oi.add(e), Gt || Gm(), () => {
    oi.delete(e), !oi.size && typeof Gt == "function" && (window.removeEventListener("resize", Gt), Gt = void 0);
  };
}
function ia(e, t) {
  return typeof e == "function" ? qm(e) : Hm(e, t);
}
function Km(e) {
  return sn(e) && e.tagName === "svg";
}
function Ym(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], o = e[2 + n], s = e[3 + n], a = Mc(r, o, s);
  return t ? a(i) : a;
}
const ra = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), qt = () => ({
  x: ra(),
  y: ra()
}), sa = () => ({ min: 0, max: 0 }), fe = () => ({
  x: sa(),
  y: sa()
}), uu = /* @__PURE__ */ new WeakMap();
function Pi(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function Nn(e) {
  return typeof e == "string" || Array.isArray(e);
}
const Qs = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], gi = ["initial", ...Qs];
function Ei(e) {
  if (Pi(e.animate))
    return !0;
  for (let t = 0; t < gi.length; t++)
    if (Nn(e[gi[t]]))
      return !0;
  return !1;
}
function du(e) {
  return !!(Ei(e) || e.variants);
}
function Xm(e, t, n) {
  for (const i in t) {
    const r = t[i], o = n[i];
    if (ge(r))
      e.addValue(i, r);
    else if (ge(o))
      e.addValue(i, st(r, { owner: e }));
    else if (o !== r)
      if (e.hasValue(i)) {
        const s = e.getValue(i);
        s.liveStyle === !0 ? s.jump(r) : s.hasAnimated || s.set(r);
      } else {
        const s = e.getStaticValue(i);
        e.addValue(i, st(s !== void 0 ? s : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const xi = { current: null }, Zs = { current: !1 }, Qm = typeof window < "u";
function fu() {
  if (Zs.current = !0, !!Qm)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => xi.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      xi.current = !1;
}
const oa = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let yi = {};
function hu(e) {
  yi = e;
}
function Zm() {
  return yi;
}
class Jm {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = Fs, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const p = Ne.now();
      this.renderScheduledAt < p && (this.renderScheduledAt = p, ne.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: d } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = d, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = o, this.options = l, this.blockInitialAnimation = !!s, this.isControllingVariants = Ei(n), this.isVariantNode = du(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: f, ...h } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const p in h) {
      const m = h[p];
      c[p] !== void 0 && ge(m) && m.set(c[p]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, uu.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Zs.current || fu(), this.shouldReduceMotion = xi.current), process.env.NODE_ENV !== "production" && Ci(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), rt(this.notifyUpdate), rt(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && Br.has(t) && this.current instanceof HTMLElement) {
      const { factory: s, keyframes: a, times: l, ease: c, duration: d } = n.accelerate, f = new _c({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ Ee(d)
      }), h = s(f);
      this.valueSubscriptions.set(t, () => {
        h(), f.cancel();
      });
      return;
    }
    const i = at.has(t);
    i && this.onBindTransform && this.onBindTransform();
    const r = n.on("change", (s) => {
      this.latestValues[t] = s, this.props.onUpdate && ne.preRender(this.notifyUpdate), i && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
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
    for (t in yi) {
      const n = yi[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : fe();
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
    for (let i = 0; i < oa.length; i++) {
      const r = oa[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const o = "on" + r, s = t[o];
      s && (this.propEventSubscriptions[r] = this.on(r, s));
    }
    this.prevMotionValues = Xm(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = st(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (vs(i) || ks(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !Re.test(i) && Re.test(n) && (i = Vs(t, n))
    ), this.setBaseTarget(t, ge(i) ? i.get() : i)), ge(i) ? i.get() : i;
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
      const o = Bs(this.props, n, this.presenceContext?.custom);
      o && (i = o[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !ge(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new di()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    Ys.render(this.render);
  }
}
class pu extends Jm {
  constructor() {
    super(...arguments), this.KeyframeResolver = Xc;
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
    ge(t) && (this.childSubscription = t.on("change", (n) => {
      this.current && (this.current.textContent = `${n}`);
    }));
  }
}
class pt {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function mu(e, { style: t, vars: n }, i, r) {
  const o = e.style;
  let s;
  for (s in t)
    o[s] = t[s];
  r?.applyProjectionStyles(o, i);
  for (s in n)
    o.setProperty(s, n[s]);
}
function aa(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const on = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (_.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = aa(e, t.target.x), i = aa(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, eg = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = Re.parse(e);
    if (r.length > 5)
      return i;
    const o = Re.createTransformer(e), s = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + s] /= a, r[1 + s] /= l;
    const c = oe(a, l, 0.5);
    return typeof r[2 + s] == "number" && (r[2 + s] /= c), typeof r[3 + s] == "number" && (r[3 + s] /= c), o(r);
  }
}, Hr = {
  borderRadius: {
    ...on,
    applyTo: [...zs]
  },
  borderTopLeftRadius: on,
  borderTopRightRadius: on,
  borderBottomLeftRadius: on,
  borderBottomRightRadius: on,
  boxShadow: eg
};
function gu(e, { layout: t, layoutId: n }) {
  return at.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Hr[e] || e === "opacity");
}
function Js(e, t, n) {
  const i = e.style, r = t?.style, o = {};
  if (!i)
    return o;
  for (const s in i)
    (ge(i[s]) || r && ge(r[s]) || gu(s, e) || n?.getValue(s)?.liveStyle !== void 0) && (o[s] = i[s]);
  return o;
}
function tg(e) {
  return window.getComputedStyle(e);
}
class ng extends pu {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = mu;
  }
  mount(t) {
    Ve(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (at.has(n))
      return this.projection?.isProjecting ? Rr(n) : Fc(t, n);
    {
      const i = tg(t), r = (gc(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return Ks(t, n);
  }
  build(t, n, i) {
    Gs(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Js(t, n, i);
  }
}
const xu = /* @__PURE__ */ new Set([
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
]), yu = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function ig(e, t, n, i) {
  mu(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(xu.has(r) ? r : In(r), t.attrs[r]);
}
function bu(e, t, n) {
  const i = Js(e, t, n);
  for (const r in e)
    if (ge(e[r]) || ge(t[r])) {
      const o = ht.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[o] = e[r];
    }
  return i;
}
class rg extends pu {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = fe;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (at.has(n)) {
      const i = Vc(n);
      return i && i.default || 0;
    }
    if (qs.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = xu.has(n) ? n : In(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return bu(t, n, i);
  }
  build(t, n, i) {
    tu(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    ig(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = yu(t.tagName), super.mount(t);
  }
}
const sg = gi.length;
function vu(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? vu(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < sg; n++) {
    const i = gi[n], r = e.props[i];
    (Nn(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function wu(e, t) {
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
const og = [...Qs].reverse(), ag = Qs.length;
function lg(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => Yp(e, n, i)));
}
function cg(e) {
  let t = lg(e), n = la(), i = !0, r = !1;
  const o = (c) => (d, f) => {
    const h = Mt(e, f, c === "exit" ? e.presenceContext?.custom : void 0);
    if (h) {
      const { transition: p, transitionEnd: m, ...x } = h;
      d = { ...d, ...x, ...m };
    }
    return d;
  };
  function s(c) {
    t = c(e);
  }
  function a(c) {
    const { props: d } = e, f = vu(e.parent) || {}, h = [], p = /* @__PURE__ */ new Set();
    let m = {}, x = 1 / 0;
    for (let b = 0; b < ag; b++) {
      const N = og[b], v = n[N], S = d[N] !== void 0 ? d[N] : f[N], M = Nn(S), P = N === c ? v.isActive : null;
      P === !1 && (x = b);
      let C = S === f[N] && S !== d[N] && M;
      if (C && (i || r) && e.manuallyAnimateOnMount && (C = !1), v.protectedKeys = { ...m }, // If it isn't active and hasn't *just* been set as inactive
      !v.isActive && P === null || // If we didn't and don't have any defined prop for this animation type
      !S && !v.prevProp || // Or if the prop doesn't define an animation
      Pi(S) || typeof S == "boolean")
        continue;
      if (N === "exit" && v.isActive && P !== !0) {
        v.prevResolvedValues && (m = {
          ...m,
          ...v.prevResolvedValues
        });
        continue;
      }
      const T = ug(v.prevProp, S);
      let E = T || // If we're making this variant active, we want to always make it active
      N === c && v.isActive && !C && M || // If we removed a higher-priority variant (i is in reverse order)
      b > x && M, w = !1;
      const W = Array.isArray(S) ? S : [S];
      let G = W.reduce(o(N), {});
      P === !1 && (G = {});
      const { prevResolvedValues: B = {} } = v, ee = {
        ...B,
        ...G
      }, j = (q) => {
        E = !0, p.has(q) && (w = !0, p.delete(q)), v.needsAnimating[q] = !0;
        const F = e.getValue(q);
        F && (F.liveStyle = !1);
      };
      for (const q in ee) {
        const F = G[q], Y = B[q];
        if (m.hasOwnProperty(q))
          continue;
        let te = !1;
        jr(F) && jr(Y) ? te = !wu(F, Y) || T : te = F !== Y, te ? F != null ? j(q) : p.add(q) : F !== void 0 && p.has(q) ? j(q) : v.protectedKeys[q] = !0;
      }
      v.prevProp = S, v.prevResolvedValues = G, v.isActive && (m = { ...m, ...G }), (i || r) && e.blockInitialAnimation && (E = !1);
      const ie = C && T;
      E && (!ie || w) && h.push(...W.map((q) => {
        const F = { type: N };
        if (typeof q == "string" && (i || r) && !ie && e.manuallyAnimateOnMount && e.parent) {
          const { parent: Y } = e, te = Mt(Y, q);
          if (Y.enteringChildren && te) {
            const { delayChildren: $ } = te.transition || {};
            F.delay = Wc(Y.enteringChildren, e, $);
          }
        }
        return {
          animation: q,
          options: F
        };
      }));
    }
    if (p.size) {
      const b = {};
      if (typeof d.initial != "boolean") {
        const N = Mt(e, Array.isArray(d.initial) ? d.initial[0] : d.initial);
        N && N.transition && (b.transition = N.transition);
      }
      p.forEach((N) => {
        const v = e.getBaseTarget(N), S = e.getValue(N);
        S && (S.liveStyle = !0), b[N] = v ?? null;
      }), h.push({ animation: b });
    }
    let y = !!h.length;
    return i && (d.initial === !1 || d.initial === d.animate) && !e.manuallyAnimateOnMount && (y = !1), i = !1, r = !1, y ? t(h) : Promise.resolve();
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
      n = la(), r = !0;
    }
  };
}
function ug(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !wu(t, e) : !1;
}
function bt(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function la() {
  return {
    animate: bt(!0),
    whileInView: bt(),
    whileHover: bt(),
    whileTap: bt(),
    whileDrag: bt(),
    whileFocus: bt(),
    exit: bt()
  };
}
function Gr(e, t) {
  e.min = t.min, e.max = t.max;
}
function je(e, t) {
  Gr(e.x, t.x), Gr(e.y, t.y);
}
function ca(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const ku = 1e-4, dg = 1 - ku, fg = 1 + ku, Nu = 0.01, hg = 0 - Nu, pg = 0 + Nu;
function Ce(e) {
  return e.max - e.min;
}
function mg(e, t, n) {
  return Math.abs(e - t) <= n;
}
function ua(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = oe(t.min, t.max, e.origin), e.scale = Ce(n) / Ce(t), e.translate = oe(n.min, n.max, e.origin) - e.originPoint, (e.scale >= dg && e.scale <= fg || isNaN(e.scale)) && (e.scale = 1), (e.translate >= hg && e.translate <= pg || isNaN(e.translate)) && (e.translate = 0);
}
function gn(e, t, n, i) {
  ua(e.x, t.x, n.x, i ? i.originX : void 0), ua(e.y, t.y, n.y, i ? i.originY : void 0);
}
function da(e, t, n, i = 0) {
  const r = i ? oe(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + Ce(t);
}
function gg(e, t, n, i) {
  da(e.x, t.x, n.x, i?.x), da(e.y, t.y, n.y, i?.y);
}
function fa(e, t, n, i = 0) {
  const r = i ? oe(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + Ce(t);
}
function bi(e, t, n, i) {
  fa(e.x, t.x, n.x, i?.x), fa(e.y, t.y, n.y, i?.y);
}
function ha(e, t, n, i, r) {
  return e -= t, e = mi(e, 1 / n, i), r !== void 0 && (e = mi(e, 1 / r, i)), e;
}
function xg(e, t = 0, n = 1, i = 0.5, r, o = e, s = e) {
  if (Ye.test(t) && (t = parseFloat(t), t = oe(s.min, s.max, t / 100) - s.min), typeof t != "number")
    return;
  let a = oe(o.min, o.max, i);
  e === o && (a -= t), e.min = ha(e.min, t, n, a, r), e.max = ha(e.max, t, n, a, r);
}
function pa(e, t, [n, i, r], o, s) {
  xg(e, t[n], t[i], t[r], t.scale, o, s);
}
const yg = ["x", "scaleX", "originX"], bg = ["y", "scaleY", "originY"];
function ma(e, t, n, i) {
  pa(e.x, t, yg, n ? n.x : void 0, i ? i.x : void 0), pa(e.y, t, bg, n ? n.y : void 0, i ? i.y : void 0);
}
function ga(e) {
  return e.translate === 0 && e.scale === 1;
}
function Tu(e) {
  return ga(e.x) && ga(e.y);
}
function xa(e, t) {
  return e.min === t.min && e.max === t.max;
}
function vg(e, t) {
  return xa(e.x, t.x) && xa(e.y, t.y);
}
function ya(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function Su(e, t) {
  return ya(e.x, t.x) && ya(e.y, t.y);
}
function ba(e) {
  return Ce(e.x) / Ce(e.y);
}
function va(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function Ge(e) {
  return [e("x"), e("y")];
}
function wg(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, o = e.y.translate / t.y, s = n?.z || 0;
  if ((r || o || s) && (i = `translate3d(${r}px, ${o}px, ${s}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: d, pathRotation: f, rotateX: h, rotateY: p, skewX: m, skewY: x } = n;
    c && (i = `perspective(${c}px) ${i}`), d && (i += `rotate(${d}deg) `), f && (i += `rotate(${f}deg) `), h && (i += `rotateX(${h}deg) `), p && (i += `rotateY(${p}deg) `), m && (i += `skewX(${m}deg) `), x && (i += `skewY(${x}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const kg = zs.length, wa = (e) => typeof e == "string" ? parseFloat(e) : e, ka = (e) => typeof e == "number" || _.test(e);
function Ng(e, t, n, i, r, o) {
  r ? (e.opacity = oe(0, n.opacity ?? 1, Tg(i)), e.opacityExit = oe(t.opacity ?? 1, 0, Sg(i))) : o && (e.opacity = oe(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let s = 0; s < kg; s++) {
    const a = zs[s];
    let l = Na(t, a), c = Na(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || ka(l) === ka(c) ? (e[a] = Math.max(oe(wa(l), wa(c), i), 0), (Ye.test(c) || Ye.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = oe(t.rotate || 0, n.rotate || 0, i));
}
function Na(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const Tg = /* @__PURE__ */ Cu(0, 0.5, lc), Sg = /* @__PURE__ */ Cu(0.5, 0.95, _e);
function Cu(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ en(e, t, i));
}
function Au(e, t, n) {
  const i = ge(e) ? e : st(e);
  return i.start(Mi("", i, t, n)), i.animation;
}
function Tn(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const Cg = (e, t) => e.depth - t.depth;
class Ag {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    bs(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    Et(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(Cg), this.isDirty = !1, this.children.forEach(t);
  }
}
function Mg(e, t) {
  const n = Ne.now(), i = ({ timestamp: r }) => {
    const o = r - n;
    o >= t && (rt(i), e(o - t));
  };
  return ne.setup(i, !0), () => rt(i);
}
function ai(e) {
  return ge(e) ? e.get() : e;
}
class Pg {
  constructor() {
    this.members = [];
  }
  add(t) {
    bs(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (Et(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (Et(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const li = {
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
}, Ji = ["", "X", "Y", "Z"], Eg = 1e3;
let Dg = 0;
function er(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function Mu(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = Kc(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: o } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", ne, !(r || o));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && Mu(i);
}
function Pu({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(s = {}, a = t?.()) {
      this.id = Dg++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(Vg), this.nodes.forEach(jg), this.nodes.forEach(zg), this.nodes.forEach(Fg);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = s, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new Ag());
    }
    addEventListener(s, a) {
      return this.eventHandlers.has(s) || this.eventHandlers.set(s, new di()), this.eventHandlers.get(s).add(a);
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
      this.isSVG = sn(s) && !Km(s), this.instance = s;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(s), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let d, f = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        ne.read(() => {
          f = window.innerWidth;
        }), e(s, () => {
          const p = window.innerWidth;
          p !== f && (f = p, this.root.updateBlockedByResize = !0, d && d(), d = Mg(h, 250), li.hasAnimatedSinceResize && (li.hasAnimatedSinceResize = !1, this.nodes.forEach(Ca)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: d, hasLayoutChanged: f, hasRelativeLayoutChanged: h, layout: p }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const m = this.options.transition || c.getDefaultTransition() || Gg, { onLayoutAnimationStart: x, onLayoutAnimationComplete: y } = c.getProps(), b = !this.targetLayout || !Su(this.targetLayout, p), N = !f && h;
        if (this.options.layoutRoot || this.resumeFrom || N || f && (b || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const v = {
            ...Os(m, "layout"),
            onPlay: x,
            onComplete: y
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (v.delay = 0, v.type = !1), this.startAnimation(v), this.setAnimationOrigin(d, N, v.path);
        } else
          f || Ca(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = p;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const s = this.getStack();
      s && s.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), rt(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(_g), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && Mu(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach($g), this.nodes.forEach(Ta);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Sa);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(Og), this.nodes.forEach(Bg), this.nodes.forEach(Lg), this.nodes.forEach(Rg)) : this.nodes.forEach(Sa), this.clearAllSnapshots();
      const a = Ne.now();
      he.delta = Ue(0, 1e3 / 60, a - he.timestamp), he.timestamp = a, he.isProcessing = !0, Wi.update.process(he), Wi.preRender.process(he), Wi.render.process(he), he.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Ys.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(Ig), this.sharedNodes.forEach(Ug);
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, ne.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      ne.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    /**
     * Update measurements
     */
    updateSnapshot() {
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !Ce(this.snapshot.measuredBox.x) && !Ce(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const s = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = fe()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const s = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !Tu(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, d = c !== this.prevTransformTemplateValue;
      s && this.instance && (a || kt(this.latestValues) || d) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(s = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return s && (l = this.removeTransform(l)), qg(l), {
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
        return fe();
      const a = s.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(Kg))) {
        const { scroll: c } = this.root;
        c && (qe(a.x, c.offset.x), qe(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(s) {
      const a = fe();
      if (je(a, s), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: d, options: f } = c;
        c !== this.root && d && f.layoutScroll && (d.wasRoot && je(a, s), qe(a.x, d.offset.x), qe(a.y, d.offset.y));
      }
      return a;
    }
    applyTransform(s, a = !1, l) {
      const c = l || fe();
      je(c, s);
      for (let d = 0; d < this.path.length; d++) {
        const f = this.path[d];
        !a && f.options.layoutScroll && f.scroll && f !== f.root && (qe(c.x, -f.scroll.offset.x), qe(c.y, -f.scroll.offset.y)), kt(f.latestValues) && ni(c, f.latestValues, f.layout?.layoutBox);
      }
      return kt(this.latestValues) && ni(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(s) {
      const a = fe();
      je(a, s);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!kt(c.latestValues))
          continue;
        let d;
        c.instance && (Ur(c.latestValues) && c.updateSnapshot(), d = fe(), je(d, c.measurePageBox())), ma(a, c.latestValues, c.snapshot?.layoutBox, d);
      }
      return kt(this.latestValues) && ma(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== he.timestamp && this.relativeParent.resolveTargetDelta(!0);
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
      this.resolvedRelativeTargetAt = he.timestamp;
      const h = this.getClosestProjectingParent();
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = fe(), this.targetWithTransforms = fe()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), gg(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : je(this.target, this.layout.layoutBox), su(this.target, this.targetDelta)) : je(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Ur(this.parent.latestValues) || ru(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(s, a, l) {
      this.relativeParent = s, this.linkedParentVersion = s.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = fe(), this.relativeTargetOrigin = fe(), bi(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), je(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const s = this.getLead(), a = !!this.resumingFrom || this !== s;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === he.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: d } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || d))
        return;
      je(this.layoutCorrected, this.layout.layoutBox);
      const f = this.treeScale.x, h = this.treeScale.y;
      Tm(this.layoutCorrected, this.treeScale, this.path, a), s.layout && !s.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (s.target = s.layout.layoutBox, s.targetWithTransforms = fe());
      const { target: p } = s;
      if (!p) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (ca(this.prevProjectionDelta.x, this.projectionDelta.x), ca(this.prevProjectionDelta.y, this.projectionDelta.y)), gn(this.projectionDelta, this.layoutCorrected, p, this.latestValues), (this.treeScale.x !== f || this.treeScale.y !== h || !va(this.projectionDelta.x, this.prevProjectionDelta.x) || !va(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", p));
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
      this.prevProjectionDelta = qt(), this.projectionDelta = qt(), this.projectionDeltaWithTransform = qt();
    }
    setAnimationOrigin(s, a = !1, l) {
      const c = this.snapshot, d = c ? c.latestValues : {}, f = { ...this.latestValues }, h = qt();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const p = fe(), m = c ? c.source : void 0, x = this.layout ? this.layout.source : void 0, y = m !== x, b = this.getStack(), N = !b || b.members.length <= 1, v = !!(y && !N && this.options.crossfade === !0 && !this.path.some(Hg));
      this.animationProgress = 0;
      let S;
      const M = l?.interpolateProjection(s);
      this.mixTargetDelta = (P) => {
        const C = P / 1e3, T = M?.(C);
        T ? (h.x.translate = T.x, h.x.scale = oe(s.x.scale, 1, C), h.x.origin = s.x.origin, h.x.originPoint = s.x.originPoint, h.y.translate = T.y, h.y.scale = oe(s.y.scale, 1, C), h.y.origin = s.y.origin, h.y.originPoint = s.y.originPoint) : (Aa(h.x, s.x, C), Aa(h.y, s.y, C)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (bi(p, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), Wg(this.relativeTarget, this.relativeTargetOrigin, p, C), S && vg(this.relativeTarget, S) && (this.isProjectionDirty = !1), S || (S = fe()), je(S, this.relativeTarget)), y && (this.animationValues = f, Ng(f, d, this.latestValues, C, v, N)), T && T.rotate !== void 0 && (this.animationValues || (this.animationValues = f), this.animationValues.pathRotation = T.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = C;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(s) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (rt(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = ne.update(() => {
        li.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = st(0)), this.motionValue.jump(0, !1), this.currentAnimation = Au(this.motionValue, [0, 1e3], {
          ...s,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), s.onUpdate && s.onUpdate(a);
          },
          onComplete: () => {
            s.onComplete && s.onComplete(), this.completeAnimation();
          }
        }), Xh(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const s = this.getStack();
      s && s.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(Eg), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const s = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = s;
      let { target: d } = s;
      if (!(!a || !d || !l)) {
        if (this !== s && this.layout && l && Eu(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          d = this.target || fe();
          const f = Ce(this.layout.layoutBox.x);
          d.x.min = s.target.x.min, d.x.max = d.x.min + f;
          const h = Ce(this.layout.layoutBox.y);
          d.y.min = s.target.y.min, d.y.max = d.y.min + h;
        }
        je(a, d), ni(a, c), gn(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(s, a) {
      this.sharedNodes.has(s) || this.sharedNodes.set(s, new Pg()), this.sharedNodes.get(s).add(a);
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
      l.z && er("z", s, c, this.animationValues);
      for (let d = 0; d < Ji.length; d++)
        er(`rotate${Ji[d]}`, s, c, this.animationValues), er(`skew${Ji[d]}`, s, c, this.animationValues);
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
        this.needsReset = !1, s.visibility = "", s.opacity = "", s.pointerEvents = ai(a?.pointerEvents) || "", s.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (s.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, s.pointerEvents = ai(a?.pointerEvents) || ""), this.hasProjected && !kt(this.latestValues) && (s.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      s.visibility = "";
      const d = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let f = wg(this.projectionDeltaWithTransform, this.treeScale, d);
      l && (f = l(d, f)), s.transform = f;
      const { x: h, y: p } = this.projectionDelta;
      s.transformOrigin = `${h.origin * 100}% ${p.origin * 100}% 0`, c.animationValues ? s.opacity = c === this ? d.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : d.opacityExit : s.opacity = c === this ? d.opacity !== void 0 ? d.opacity : "" : d.opacityExit !== void 0 ? d.opacityExit : 0;
      for (const m in Hr) {
        if (d[m] === void 0)
          continue;
        const { correct: x, applyTo: y, isCSSVariable: b } = Hr[m], N = f === "none" ? d[m] : x(d[m], c);
        if (y) {
          const v = y.length;
          for (let S = 0; S < v; S++)
            s[y[S]] = N;
        } else
          b ? this.options.visualElement.renderState.vars[m] = N : s[m] = N;
      }
      this.options.layoutId && (s.pointerEvents = c === this ? ai(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((s) => s.currentAnimation?.stop()), this.root.nodes.forEach(Ta), this.root.sharedNodes.clear();
    }
  };
}
function Lg(e) {
  e.updateLayout();
}
function Rg(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, o = t.source !== e.layout.source;
    if (r === "size")
      Ge((d) => {
        const f = o ? t.measuredBox[d] : t.layoutBox[d], h = Ce(f);
        f.min = n[d].min, f.max = f.min + h;
      });
    else if (r === "x" || r === "y") {
      const d = r === "x" ? "y" : "x";
      Gr(o ? t.measuredBox[d] : t.layoutBox[d], n[d]);
    } else Eu(r, t.layoutBox, n) && Ge((d) => {
      const f = o ? t.measuredBox[d] : t.layoutBox[d], h = Ce(n[d]);
      f.max = f.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[d].max = e.relativeTarget[d].min + h);
    });
    const s = qt();
    gn(s, n, t.layoutBox);
    const a = qt();
    o ? gn(a, e.applyTransform(i, !0), t.measuredBox) : gn(a, n, t.layoutBox);
    const l = !Tu(s);
    let c = !1;
    if (!e.resumeFrom) {
      const d = e.getClosestProjectingParent();
      if (d && !d.resumeFrom) {
        const { snapshot: f, layout: h } = d;
        if (f && h) {
          const p = e.options.layoutAnchor || void 0, m = fe();
          bi(m, t.layoutBox, f.layoutBox, p);
          const x = fe();
          bi(x, n, h.layoutBox, p), Su(m, x) || (c = !0), d.options.layoutRoot && (e.relativeTarget = x, e.relativeTargetOrigin = m, e.relativeParent = d);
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
function Vg(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function Fg(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function Ig(e) {
  e.clearSnapshot();
}
function Ta(e) {
  e.clearMeasurements();
}
function $g(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function Sa(e) {
  e.isLayoutDirty = !1;
}
function Og(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function Bg(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function Ca(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function jg(e) {
  e.resolveTargetDelta();
}
function zg(e) {
  e.calcProjection();
}
function _g(e) {
  e.resetSkewAndRotation();
}
function Ug(e) {
  e.removeLeadSnapshot();
}
function Aa(e, t, n) {
  e.translate = oe(t.translate, 0, n), e.scale = oe(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function Ma(e, t, n, i) {
  e.min = oe(t.min, n.min, i), e.max = oe(t.max, n.max, i);
}
function Wg(e, t, n, i) {
  Ma(e.x, t.x, n.x, i), Ma(e.y, t.y, n.y, i);
}
function Hg(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const Gg = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, Pa = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), Ea = Pa("applewebkit/") && !Pa("chrome/") ? Math.round : _e;
function Da(e) {
  e.min = Ea(e.min), e.max = Ea(e.max);
}
function qg(e) {
  Da(e.x), Da(e.y);
}
function Eu(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !mg(ba(t), ba(n), 0.2);
}
function Kg(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const Yg = Pu({
  attachResizeListener: (e, t) => Tn(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), tr = {
  current: void 0
}, Du = Pu({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!tr.current) {
      const e = new Yg({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), tr.current = e;
    }
    return tr.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), Di = nn({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function La(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function Xg(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const o = La(r, t);
      return !n && typeof o == "function" && (n = !0), o;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const o = i[r];
          typeof o == "function" ? o() : La(e[r], null);
        }
      };
  };
}
function Qg(...e) {
  return Si.useCallback(Xg(...e), e);
}
class Zg extends Si.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (Qt(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = Qt(i) && i.offsetWidth || 0, o = Qt(i) && i.offsetHeight || 0, s = getComputedStyle(n), a = this.props.sizeRef.current;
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
function Jg({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: o }) {
  const s = Fe(), a = V(null), l = V({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = be(Di), d = o !== !1 ? e.props?.ref ?? e?.ref : void 0, f = Qg(a, d);
  return as(() => {
    const { width: h, height: p, top: m, left: x, right: y, bottom: b, direction: N } = l.current;
    if (t || o === !1 || !a.current || !h || !p)
      return;
    const v = N === "rtl", S = n === "left" ? v ? `right: ${y}` : `left: ${x}` : v ? `left: ${x}` : `right: ${y}`, M = i === "bottom" ? `bottom: ${b}` : `top: ${m}`;
    a.current.dataset.motionPopId = s;
    const P = document.createElement("style");
    c && (P.nonce = c);
    const C = r ?? document.head;
    return C.appendChild(P), P.sheet && P.sheet.insertRule(`
          [data-motion-pop-id="${s}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${p}px !important;
            ${S}px !important;
            ${M}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), C.contains(P) && C.removeChild(P);
    };
  }, [t]), u(Zg, { isPresent: t, childRef: a, sizeRef: l, pop: o, children: o === !1 ? e : Si.cloneElement(e, { ref: f }) });
}
const e0 = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: o, mode: s, anchorX: a, anchorY: l, root: c }) => {
  const d = Dn(t0), f = Fe(), h = V(n), p = V(i);
  bn(() => {
    h.current = n, p.current = i;
  });
  let m = !0, x = me(() => (m = !1, {
    id: f,
    initial: t,
    isPresent: n,
    custom: r,
    onExitComplete: (y) => {
      d.set(y, !0);
      for (const b of d.values())
        if (!b)
          return;
      i && i();
    },
    register: (y) => (d.set(y, !1), () => {
      d.delete(y), !h.current && !d.size && p.current?.();
    })
  }), [n, d, i]);
  return o && m && (x = { ...x }), me(() => {
    d.forEach((y, b) => d.set(b, !1));
  }, [n]), Si.useEffect(() => {
    !n && !d.size && i && i();
  }, [n]), e = u(Jg, { pop: s === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), u(Ln.Provider, { value: x, children: e });
};
function t0() {
  return /* @__PURE__ */ new Map();
}
function Lu(e = !0) {
  const t = be(Ln);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, o = Fe();
  U(() => {
    if (e)
      return r(o);
  }, [e]);
  const s = ae(() => e && i && i(o), [o, i, e]);
  return !n && i ? [!1, s] : [!0];
}
function n0() {
  return i0(be(Ln));
}
function i0(e) {
  return e === null ? !0 : e.isPresent;
}
const Wn = (e) => e.key || "";
function Ra(e) {
  const t = [];
  return cf.forEach(e, (n) => {
    uf(n) && t.push(n);
  }), t;
}
const Te = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: o = "sync", propagate: s = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [d, f] = Lu(s), h = me(() => Ra(e), [e]), p = s && !d ? [] : h.map(Wn), m = V(!0), x = V(h), y = Dn(() => /* @__PURE__ */ new Map()), b = V(/* @__PURE__ */ new Set()), [N, v] = R(h), [S, M] = R(h);
  bn(() => {
    s && !d && !S.length && f?.();
  }, [d, s, S.length, f]), bn(() => {
    m.current = !1, x.current = h;
    for (let T = 0; T < S.length; T++) {
      const E = Wn(S[T]);
      p.includes(E) ? (y.delete(E), b.current.delete(E)) : y.get(E) !== !0 && y.set(E, !1);
    }
  }, [S, p.length, p.join("-")]);
  const P = [];
  if (h !== N) {
    let T = [...h], E = 0;
    for (const w of S) {
      const W = p.indexOf(Wn(w));
      W === -1 ? (T.splice(E++, 0, w), P.push(w)) : E = W + P.length + 1;
    }
    return o === "wait" && P.length && (T = P), M(Ra(T)), v(h), null;
  }
  process.env.NODE_ENV !== "production" && o === "wait" && S.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: C } = be(ys);
  return u(X, { children: S.map((T) => {
    const E = Wn(T), w = s && !d ? !1 : h === S || p.includes(E), W = () => {
      if (b.current.has(E))
        return;
      if (y.has(E))
        b.current.add(E), y.set(E, !0);
      else
        return;
      let G = !0;
      y.forEach((B) => {
        B || (G = !1);
      }), G && (C?.(), M(x.current), s && f?.(), i && i());
    };
    return u(e0, { isPresent: w, initial: !m.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: o, root: c, onExitComplete: w ? void 0 : W, anchorX: a, anchorY: l, children: T }, E);
  }) });
}, Ru = nn({ strict: !1 }), Va = {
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
let Fa = !1;
function r0() {
  if (Fa)
    return;
  const e = {};
  for (const t in Va)
    e[t] = {
      isEnabled: (n) => Va[t].some((i) => !!n[i])
    };
  hu(e), Fa = !0;
}
function Vu() {
  return r0(), Zm();
}
function s0(e) {
  const t = Vu();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  hu(t);
}
const Li = /* @__PURE__ */ nn({});
function o0(e, t) {
  if (Ei(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || Nn(n) ? n : void 0,
      animate: Nn(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function a0(e) {
  const { initial: t, animate: n } = o0(e, be(Li));
  return me(() => ({ initial: t, animate: n }), [Ia(t), Ia(n)]);
}
function Ia(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const eo = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function Fu(e, t, n) {
  for (const i in t)
    !ge(t[i]) && !gu(i, n) && (e[i] = t[i]);
}
function l0({ transformTemplate: e }, t) {
  return me(() => {
    const n = eo();
    return Gs(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function c0(e, t) {
  const n = e.style || {}, i = {};
  return Fu(i, n, e), Object.assign(i, l0(e, t)), i;
}
function u0(e, t) {
  const n = {}, i = c0(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const Iu = () => ({
  ...eo(),
  attrs: {}
});
function d0(e, t, n, i) {
  const r = me(() => {
    const o = Iu();
    return tu(o, t, yu(i), e.transformTemplate, e.style), {
      ...o.attrs,
      style: { ...o.style }
    };
  }, [t]);
  if (e.style) {
    const o = {};
    Fu(o, e.style, e), r.style = { ...o, ...r.style };
  }
  return r;
}
const f0 = /* @__PURE__ */ new Set([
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
function vi(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || f0.has(e);
}
function h0(e, t) {
  return e.startsWith("on") ? !vi(e) : t?.(e) ?? !vi(e);
}
function p0(e, t, n, i) {
  const r = {};
  for (const o in e)
    o === "values" && typeof e.values == "object" || ge(e[o]) || (h0(o, i) || n === !0 && vi(o) || !t && !vi(o) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && o.startsWith("onDrag")) && (r[o] = e[o]);
  return r;
}
const m0 = [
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
function to(e) {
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
      !!(m0.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function g0(e, t, n, { latestValues: i }, r, o = !1, s, a) {
  const c = (s ?? to(e) ? d0 : u0)(t, i, r, e), d = p0(t, typeof e == "string", o, a), f = e !== ls ? { ...d, ...c, ref: n } : {}, { children: h } = t, p = me(() => ge(h) ? h.get() : h, [h]);
  return df(e, {
    ...f,
    children: p
  });
}
function x0({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: y0(n, i, r, e),
    renderState: t()
  };
}
function y0(e, t, n, i) {
  const r = {}, o = i(e, {});
  for (const h in o)
    r[h] = ai(o[h]);
  let { initial: s, animate: a } = e;
  const l = Ei(e), c = du(e);
  t && c && !l && e.inherit !== !1 && (s === void 0 && (s = t.initial), a === void 0 && (a = t.animate));
  let d = n ? n.initial === !1 : !1;
  d = d || s === !1;
  const f = d ? a : s;
  if (f && typeof f != "boolean" && !Pi(f)) {
    const h = Array.isArray(f) ? f : [f];
    for (let p = 0; p < h.length; p++) {
      const m = Bs(e, h[p]);
      if (m) {
        const { transitionEnd: x, transition: y, ...b } = m;
        for (const N in b) {
          let v = b[N];
          if (Array.isArray(v)) {
            const S = d ? v.length - 1 : 0;
            v = v[S];
          }
          v !== null && (r[N] = v);
        }
        for (const N in x)
          r[N] = x[N];
      }
    }
  }
  return r;
}
const $u = (e) => (t, n) => {
  const i = be(Li), r = be(Ln), o = () => x0(e, t, i, r);
  return n ? o() : Dn(o);
}, b0 = /* @__PURE__ */ $u({
  scrapeMotionValuesFromProps: Js,
  createRenderState: eo
}), v0 = /* @__PURE__ */ $u({
  scrapeMotionValuesFromProps: bu,
  createRenderState: Iu
}), w0 = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function k0(e, t, n) {
  const i = V(n);
  as(() => {
    i.current = n;
  });
  const r = V(null);
  return ae((o) => {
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
const Ou = nn({});
function zt(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function N0(e, t, n, i, r, o) {
  const { visualElement: s } = be(Li), a = be(Ru), l = be(Ln), c = be(Di), d = c.reducedMotion, f = c.skipAnimations, h = V(null), p = V(!1);
  i = i || a.renderer, !h.current && i && (h.current = i(e, {
    visualState: t,
    parent: s,
    props: n,
    presenceContext: l,
    blockInitialAnimation: l ? l.initial === !1 : !1,
    reducedMotionConfig: d,
    skipAnimations: f,
    isSVG: o
  }), p.current && h.current && (h.current.manuallyAnimateOnMount = !0));
  const m = h.current, x = be(Ou);
  m && !m.projection && r && (m.type === "html" || m.type === "svg") && T0(h.current, n, r, x);
  const y = V(!1);
  as(() => {
    m && y.current && m.update(n, l);
  });
  const b = n[qc], N = V(!!b && typeof window < "u" && !window.MotionHandoffIsComplete?.(b) && window.MotionHasOptimisedAnimation?.(b));
  return bn(() => {
    p.current = !0, m && (y.current = !0, window.MotionIsMounted = !0, m.updateFeatures(), m.scheduleRenderMicrotask(), N.current && m.animationState && m.animationState.animateChanges());
  }), U(() => {
    m && (!N.current && m.animationState && m.animationState.animateChanges(), N.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(b);
    }), N.current = !1), m.enteringChildren = void 0);
  }), m;
}
function T0(e, t, n, i) {
  const { layoutId: r, layout: o, drag: s, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: d, layoutCrossfade: f } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : Bu(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: o,
    alwaysMeasureLayout: !!s || a && zt(a),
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
function Bu(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : Bu(e.parent);
}
function nr(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && s0(i);
  const o = n ? n === "svg" : to(e), s = o ? v0 : b0;
  function a(c, d) {
    let f;
    const h = {
      ...be(Di),
      ...c,
      layoutId: S0(c)
    }, { isStatic: p, isValidProp: m } = h, x = a0(c), y = s(c, p);
    if (!p && typeof window < "u") {
      C0(h, i);
      const b = A0(h);
      f = b.MeasureLayout, x.visualElement = N0(e, y, h, r, b.ProjectionNode, o);
    }
    return g(Li.Provider, { value: x, children: [f && x.visualElement ? u(f, { visualElement: x.visualElement, ...h }) : null, g0(e, c, k0(y, x.visualElement, d), y, p, t, o, m)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = cs(a);
  return l[w0] = e, l;
}
function S0({ layoutId: e }) {
  const t = be(ys).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function C0(e, t) {
  const n = be(Ru).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? Rt(!1, i, "lazy-strict-mode") : Ve(!1, i, "lazy-strict-mode");
  }
}
function A0(e) {
  const t = Vu(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function M0(e, t) {
  if (typeof Proxy > "u")
    return nr;
  const n = /* @__PURE__ */ new Map(), i = (o, s) => nr(o, s, e, t), r = (o, s) => (process.env.NODE_ENV !== "production" && Ci(!1, "motion() is deprecated. Use motion.create() instead."), i(o, s));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (o, s) => s === "create" ? i : (n.has(s) || n.set(s, nr(s, void 0, e, t)), n.get(s))
  });
}
const P0 = (e, t) => t.isSVG ?? to(e) ? new rg(t) : new ng(t, {
  allowProjection: e !== ls
});
class E0 extends pt {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = cg(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    Pi(t) && (this.unmountControls = t.subscribe(this.node));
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
let D0 = 0;
class L0 extends pt {
  constructor() {
    super(...arguments), this.id = D0++, this.isExitComplete = !1;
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
          const a = Mt(this.node, o, s);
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
const R0 = {
  animation: {
    Feature: E0
  },
  exit: {
    Feature: L0
  }
};
function $n(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const V0 = (e) => (t) => Xs(t) && e(t, $n(t));
function xn(e, t, n, i) {
  return Tn(e, t, V0(n), i);
}
const ju = ({ current: e }) => e ? e.ownerDocument.defaultView : null, $a = (e, t) => Math.abs(e - t);
function F0(e, t) {
  const n = $a(e.x, t.x), i = $a(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const Oa = /* @__PURE__ */ new Set(["auto", "scroll"]);
class zu {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: o = !1, distanceThreshold: s = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (m) => {
      this.handleScroll(m.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = Hn(this.lastRawMoveEventInfo, this.transformPagePoint));
      const m = ir(this.lastMoveEventInfo, this.history), x = this.startEvent !== null, y = F0(m.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!x && !y)
        return;
      const { point: b } = m, { timestamp: N } = he;
      this.history.push({ ...b, timestamp: N });
      const { onStart: v, onMove: S } = this.handlers;
      x || (v && v(this.lastMoveEvent, m), this.startEvent = this.lastMoveEvent), S && S(this.lastMoveEvent, m);
    }, this.handlePointerMove = (m, x) => {
      this.lastMoveEvent = m, this.lastRawMoveEventInfo = x, this.lastMoveEventInfo = Hn(x, this.transformPagePoint), ne.update(this.updatePoint, !0);
    }, this.handlePointerUp = (m, x) => {
      this.end();
      const { onEnd: y, onSessionEnd: b, resumeAnimation: N } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && N && N(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const v = ir(m.type === "pointercancel" ? this.lastMoveEventInfo : Hn(x, this.transformPagePoint), this.history);
      this.startEvent && y && y(m, v), b && b(m, v);
    }, !Xs(t))
      return;
    this.dragSnapToOrigin = o, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = s, this.contextWindow = r || window;
    const l = $n(t), c = Hn(l, this.transformPagePoint), { point: d } = c, { timestamp: f } = he;
    this.history = [{ ...d, timestamp: f }];
    const { onSessionStart: h } = n;
    h && h(t, ir(c, this.history));
    const p = { passive: !0, capture: !0 };
    this.removeListeners = Rn(xn(this.contextWindow, "pointermove", this.handlePointerMove, p), xn(this.contextWindow, "pointerup", this.handlePointerUp, p), xn(this.contextWindow, "pointercancel", this.handlePointerUp, p)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (Oa.has(i.overflowX) || Oa.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    o.x === 0 && o.y === 0 || (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += o.x, this.lastMoveEventInfo.point.y += o.y) : this.history.length > 0 && (this.history[0].x -= o.x, this.history[0].y -= o.y), this.scrollPositions.set(t, r), ne.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), rt(this.updatePoint);
  }
}
function Hn(e, t) {
  return t ? { point: t(e.point) } : e;
}
function Ba(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function ir({ point: e }, t) {
  return {
    point: e,
    delta: Ba(e, _u(t)),
    offset: Ba(e, I0(t)),
    velocity: $0(t, 0.1)
  };
}
function I0(e) {
  return e[0];
}
function _u(e) {
  return e[e.length - 1];
}
function $0(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = _u(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ Ee(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ Ee(t) * 2 && (i = e[1]);
  const o = /* @__PURE__ */ Le(r.timestamp - i.timestamp);
  if (o === 0)
    return { x: 0, y: 0 };
  const s = {
    x: (r.x - i.x) / o,
    y: (r.y - i.y) / o
  };
  return s.x === 1 / 0 && (s.x = 0), s.y === 1 / 0 && (s.y = 0), s;
}
function O0(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? oe(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? oe(n, e, i.max) : Math.min(e, n)), e;
}
function ja(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function B0(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: ja(e.x, n, r),
    y: ja(e.y, t, i)
  };
}
function za(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function j0(e, t) {
  return {
    x: za(e.x, t.x),
    y: za(e.y, t.y)
  };
}
function z0(e, t) {
  let n = 0.5;
  const i = Ce(e), r = Ce(t);
  return r > i ? n = /* @__PURE__ */ en(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ en(e.min, e.max - r, t.min)), Ue(0, 1, n);
}
function _0(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const qr = 0.35;
function U0(e = qr) {
  return e === !1 ? e = 0 : e === !0 && (e = qr), {
    x: _a(e, "left", "right"),
    y: _a(e, "top", "bottom")
  };
}
function _a(e, t, n) {
  return {
    min: Ua(e, t),
    max: Ua(e, n)
  };
}
function Ua(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const W0 = /* @__PURE__ */ new WeakMap();
class H0 {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = fe(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const o = (f) => {
      n && this.snapToCursor($n(f).point), this.stopAnimation();
    }, s = (f, h) => {
      const { drag: p, dragPropagation: m, onDragStart: x } = this.getProps();
      if (p && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = Dm(p), !this.openDragLock))
        return;
      this.latestPointerEvent = f, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), Ge((b) => {
        let N = this.getAxisMotionValue(b).get() || 0;
        if (Ye.test(N)) {
          const { projection: v } = this.visualElement;
          if (v && v.layout) {
            const S = v.layout.layoutBox[b];
            S && (N = Ce(S) * (parseFloat(N) / 100));
          }
        }
        this.originPoint[b] = N;
      }), x && ne.update(() => x(f, h), !1, !0), zr(this.visualElement, "transform");
      const { animationState: y } = this.visualElement;
      y && y.setActive("whileDrag", !0);
    }, a = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h;
      const { dragPropagation: p, dragDirectionLock: m, onDirectionLock: x, onDrag: y } = this.getProps();
      if (!p && !this.openDragLock)
        return;
      const { offset: b } = h;
      if (m && this.currentDirection === null) {
        this.currentDirection = q0(b), this.currentDirection !== null && x && x(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, b), this.updateAxis("y", h.point, b), this.visualElement.render(), y && ne.update(() => y(f, h), !1, !0);
    }, l = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h, this.stop(f, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: f } = this.getProps();
      (f || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: d } = this.getProps();
    this.panSession = new zu(t, {
      onSessionStart: o,
      onStart: s,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: d,
      distanceThreshold: i,
      contextWindow: ju(this.visualElement),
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
    a && ne.postRender(() => a(i, r));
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
    if (!i || !Gn(t, r, this.currentDirection))
      return;
    const o = this.getAxisMotionValue(t);
    let s = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (s = O0(s, this.constraints[t], this.elastic[t])), o.set(s);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && zt(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = B0(i.layoutBox, t) : this.constraints = !1, this.elastic = U0(n), r !== this.constraints && !zt(t) && i && this.constraints && !this.hasMutatedConstraints && Ge((o) => {
      this.constraints !== !1 && this.getAxisMotionValue(o) && (this.constraints[o] = _0(i.layoutBox[o], this.constraints[o]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !zt(t))
      return !1;
    const i = t.current;
    Ve(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const o = Sm(i, r.root, this.visualElement.getTransformPagePoint());
    let s = j0(r.layout.layoutBox, o);
    if (n) {
      const a = n(km(s));
      this.hasMutatedConstraints = !!a, a && (s = iu(a));
    }
    return s;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: o, dragSnapToOrigin: s, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = Ge((d) => {
      if (!Gn(d, n, this.currentDirection))
        return;
      let f = l && l[d] || {};
      (s === !0 || s === d) && (f = { min: 0, max: 0 });
      const h = r ? 200 : 1e6, p = r ? 40 : 1e7, m = {
        type: "inertia",
        velocity: i ? t[d] : 0,
        bounceStiffness: h,
        bounceDamping: p,
        timeConstant: 750,
        restDelta: 1,
        restSpeed: 10,
        ...o,
        ...f
      };
      return this.startAxisValueAnimation(d, m);
    });
    return Promise.all(c).then(a);
  }
  startAxisValueAnimation(t, n) {
    const i = this.getAxisMotionValue(t);
    return zr(this.visualElement, t), i.start(Mi(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    Ge((t) => this.getAxisMotionValue(t).stop());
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
    Ge((n) => {
      const { drag: i } = this.getProps();
      if (!Gn(n, i, this.currentDirection))
        return;
      const { projection: r } = this.visualElement, o = this.getAxisMotionValue(n);
      if (r && r.layout) {
        const { min: s, max: a } = r.layout.layoutBox[n], l = o.get() || 0;
        o.set(t[n] - oe(s, a, 0.5) + l);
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
    if (!zt(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    Ge((s) => {
      const a = this.getAxisMotionValue(s);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[s] = z0({ min: l, max: l }, this.constraints[s]);
      }
    });
    const { transformTemplate: o } = this.visualElement.getProps();
    this.visualElement.current.style.transform = o ? o({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), Ge((s) => {
      if (!Gn(s, t, null))
        return;
      const a = this.getAxisMotionValue(s), { min: l, max: c } = this.constraints[s];
      a.set(oe(l, c, r[s]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    W0.set(this.visualElement, this);
    const t = this.visualElement.current, n = xn(t, "pointerdown", (c) => {
      const { drag: d, dragListener: f = !0 } = this.getProps(), h = c.target, p = h !== t && $m(h);
      d && f && !p && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      zt(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = G0(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: o } = this.visualElement, s = o.addEventListener("measure", r);
    o && !o.layout && (o.root && o.root.updateScroll(), o.updateLayout()), ne.read(r);
    const a = Tn(window, "resize", () => this.scalePositionWithinConstraints()), l = o.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: d }) => {
      this.isDragging && d && (Ge((f) => {
        const h = this.getAxisMotionValue(f);
        h && (this.originPoint[f] += c[f].translate, h.set(h.get() + c[f].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), s(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: o = !1, dragElastic: s = qr, dragMomentum: a = !0 } = t;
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
function Wa(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function G0(e, t, n) {
  const i = ia(e, Wa(n)), r = ia(t, Wa(n));
  return () => {
    i(), r();
  };
}
function Gn(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function q0(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class K0 extends pt {
  constructor(t) {
    super(t), this.removeGroupControls = _e, this.removeListeners = _e, this.controls = new H0(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || _e;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const rr = (e) => (t, n) => {
  e && ne.update(() => e(t, n), !1, !0);
};
class Y0 extends pt {
  constructor() {
    super(...arguments), this.removePointerDownListener = _e;
  }
  onPointerDown(t) {
    this.session = new zu(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: ju(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: rr(t),
      onStart: rr(n),
      onMove: rr(i),
      onEnd: (o, s) => {
        delete this.session, r && ne.postRender(() => r(o, s));
      }
    };
  }
  mount() {
    this.removePointerDownListener = xn(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let sr = !1;
class X0 extends ff {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: o } = t;
    o && (n.group && n.group.add(o), i && i.register && r && i.register(o), sr && o.root.didUpdate(), o.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), o.setOptions({
      ...o.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), li.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: o } = this.props, { projection: s } = i;
    return s && (s.isPresent = o, t.layoutDependency !== n && s.setOptions({
      ...s.options,
      layoutDependency: n
    }), sr = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== o ? s.willUpdate() : this.safeToRemove(), t.isPresent !== o && (o ? s.promote() : s.relegate() || ne.postRender(() => {
      const a = s.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), Ys.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    sr = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function Uu(e) {
  const [t, n] = Lu(), i = be(ys);
  return u(X0, { ...e, layoutGroup: i, switchLayoutGroup: be(Ou), isPresent: t, safeToRemove: n });
}
const Q0 = {
  pan: {
    Feature: Y0
  },
  drag: {
    Feature: K0,
    ProjectionNode: Du,
    MeasureLayout: Uu
  }
};
function Ha(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, o = i[r];
  o && ne.postRender(() => o(t, $n(t)));
}
class Z0 extends pt {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = Rm(t, (n, i) => (Ha(this.node, i, "Start"), (r) => Ha(this.node, r, "End"))));
  }
  unmount() {
  }
}
class J0 extends pt {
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
    this.unmount = Rn(Tn(this.node.current, "focus", () => this.onFocus()), Tn(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function Ga(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), o = i[r];
  o && ne.postRender(() => o(t, $n(t)));
}
class ex extends pt {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = Bm(t, (r, o) => (Ga(this.node, o, "Start"), (s, { success: a }) => Ga(this.node, s, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Kr = /* @__PURE__ */ new WeakMap(), or = /* @__PURE__ */ new WeakMap(), tx = (e) => {
  const t = Kr.get(e.target);
  t && t(e);
}, nx = (e) => {
  e.forEach(tx);
};
function ix({ root: e, ...t }) {
  const n = e || document;
  or.has(n) || or.set(n, {});
  const i = or.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(nx, { root: e, ...t })), i[r];
}
function rx(e, t, n) {
  const i = ix(t);
  return Kr.set(e, n), i.observe(e), () => {
    Kr.delete(e), i.unobserve(e);
  };
}
const sx = {
  some: 0,
  all: 1
};
class ox extends pt {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: o } = t, s = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : sx[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, o && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: d, onViewportLeave: f } = this.node.getProps(), h = c ? d : f;
      h && h(l);
    };
    this.stopObserver = rx(this.node.current, s, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(ax(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function ax({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const lx = {
  inView: {
    Feature: ox
  },
  tap: {
    Feature: ex
  },
  focus: {
    Feature: J0
  },
  hover: {
    Feature: Z0
  }
}, cx = {
  layout: {
    ProjectionNode: Du,
    MeasureLayout: Uu
  }
}, ux = {
  ...R0,
  ...lx,
  ...Q0,
  ...cx
}, dx = /* @__PURE__ */ M0(ux, P0);
function Wu(e) {
  const t = Dn(() => st(e)), { isStatic: n } = be(Di);
  if (n) {
    const [, i] = R(e);
    U(() => t.on("change", i), []);
  }
  return t;
}
function Hu(e, t) {
  const n = Wu(t()), i = () => n.set(t());
  return i(), bn(() => {
    const r = () => ne.preRender(i, !1, !0), o = e.map((s) => s.on("change", r));
    return () => {
      o.forEach((s) => s()), rt(i);
    };
  }), n;
}
function fx(e) {
  pn.current = [], e();
  const t = Hu(pn.current, e);
  return pn.current = void 0, t;
}
function hx(e, t, n, i) {
  if (typeof e == "function")
    return fx(e);
  const o = typeof t == "function" ? t : Ym(t, n, i), s = Array.isArray(e) ? qa(e, o) : qa([e], ([l]) => o(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (s.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), s;
}
function qa(e, t) {
  const n = Dn(() => []);
  return Hu(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function ue() {
  !Zs.current && fu();
  const [e] = R(xi.current);
  return process.env.NODE_ENV !== "production" && Ci(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function no(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function Gu(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && no(t) ? Us(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function px(e, t, n) {
  return e * (t + 1) + n * t;
}
function Ka(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function mx(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (Et(e, r), i--);
  }
}
function gx(e, t, n, i, r, o) {
  mx(e, r, o);
  for (let s = 0; s < t.length; s++)
    e.push({
      value: t[s],
      at: oe(r, o, i[s]),
      easing: /* @__PURE__ */ fc(n, s)
    });
}
function xx(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function yx(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const bx = "easeInOut", ar = 20;
function vx(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const o = t.duration || 0.3, s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let d = 0, f = 0, h = 0;
  for (let p = 0; p < e.length; p++) {
    const m = e[p];
    if (typeof m == "string") {
      c.set(m, f);
      continue;
    } else if (!Array.isArray(m)) {
      c.set(m.name, Ka(f, m.at, d, c));
      continue;
    }
    let [x, y, b = {}] = m;
    b.at !== void 0 && (f = Ka(f, b.at, d, c));
    let N = 0;
    const v = (S, M, P, C = 0, T = 0) => {
      const E = wx(S), { delay: w = 0, times: W = Ec(E), type: G = t.type || "keyframes", repeat: B, repeatType: ee, repeatDelay: j = 0, ...ie } = M;
      let { ease: J = t.ease || "easeOut", duration: q } = M;
      const F = typeof w == "function" ? w(C, T) : w, Y = E.length, te = $s(G) ? G : r?.[G || "keyframes"];
      if (Y <= 2 && te) {
        let O = 100;
        if (Y === 2 && Tx(E)) {
          const Z = E[1] - E[0];
          O = Math.abs(Z);
        }
        const A = {
          ...t,
          ...ie
        };
        q !== void 0 && (A.duration = /* @__PURE__ */ Ee(q));
        const z = Sc(A, O, te);
        J = z.ease, q = z.duration;
      }
      q ?? (q = o);
      const $ = f + F;
      W.length === 1 && W[0] === 0 && (W[1] = 1);
      const k = W.length - E.length;
      if (k > 0 && Pc(W, k), E.length === 1 && E.unshift(null), B && Rt(B < ar, `Sequence segments can't repeat ${B} times — ignoring repeat option. Use a value below ${ar} or apply repeat at the sequence level instead.`), B && B < ar) {
        const O = q > 0 ? j / q : 0;
        q = px(q, B, j);
        const A = [...E], z = [...W];
        J = Array.isArray(J) ? [...J] : [J];
        const Z = [...J], L = ee === "reverse" || ee === "mirror";
        let xe = A, Ie = Z;
        L && (xe = [...A].reverse(), ee === "reverse" && (Ie = [...Z].reverse().map((we) => typeof we == "function" ? /* @__PURE__ */ Ns(we) : we)));
        for (let we = 0; we < B; we++) {
          const mt = L && we % 2 === 0, ct = mt ? xe : A, Je = mt ? Ie : Z, ye = (we + 1) * (1 + O);
          O > 0 && (E.push(E[E.length - 1]), W.push(ye), J.push("linear")), E.push(...ct);
          for (let $e = 0; $e < ct.length; $e++)
            W.push(z[$e] + ye), J.push($e === 0 ? "linear" : /* @__PURE__ */ fc(Je, $e - 1));
        }
        xx(W, B, O);
      }
      const D = $ + q;
      gx(P, E, J, W, $, D), N = Math.max(F + q, N), h = Math.max(D, h);
    };
    if (ge(x)) {
      const S = Ya(x, a);
      v(y, b, Xa("default", S));
    } else {
      const S = Gu(x, y, i, l), M = S.length;
      for (let P = 0; P < M; P++) {
        y = y, b = b;
        const C = S[P], T = Ya(C, a);
        for (const E in y)
          v(y[E], kx(b, E), Xa(E, T), P, M);
      }
    }
    d = f, f += N;
  }
  return a.forEach((p, m) => {
    for (const x in p) {
      const y = p[x];
      y.sort(yx);
      const b = [], N = [], v = [];
      for (let C = 0; C < y.length; C++) {
        const { at: T, value: E, easing: w } = y[C];
        b.push(E), N.push(/* @__PURE__ */ en(0, h, T)), v.push(w || "easeOut");
      }
      N[0] !== 0 && (N.unshift(0), b.unshift(b[0]), v.unshift(bx)), N[N.length - 1] !== 1 && (N.push(1), b.push(null)), s.has(m) || s.set(m, {
        keyframes: {},
        transition: {}
      });
      const S = s.get(m);
      S.keyframes[x] = b;
      const { type: M, ...P } = t;
      S.transition[x] = {
        ...P,
        duration: h,
        ease: v,
        times: N,
        ...n
      };
    }
  }), s;
}
function Ya(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function Xa(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function wx(e) {
  return Array.isArray(e) ? e : [e];
}
function kx(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const Nx = (e) => typeof e == "number", Tx = (e) => e.every(Nx);
function Sx(e, t) {
  return ge(e) || typeof e == "number" || typeof e == "string" && !no(t);
}
function qu(e, t, n, i) {
  const r = [];
  if (Sx(e, t))
    r.push(Au(e, no(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const o = Gu(e, t, i), s = o.length;
    Ve(!!s, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < s; a++) {
      const l = o[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, s)), l instanceof Element ? r.push(...Pm(l, t, c, uu.get(l))) : r.push(...Jc(im(l) ?? Em, l, t, c));
    }
  }
  return r;
}
function Cx(e, t, n) {
  const i = [], r = e.map((s) => {
    if (Array.isArray(s) && typeof s[0] == "function") {
      const a = s[0], l = st(0);
      return l.on("change", a), s.length === 1 ? [l, [0, 1]] : s.length === 2 ? [l, [0, 1], s[1]] : [l, s[1], s[2]];
    }
    return s;
  });
  return vx(r, t, n, { spring: kn }).forEach(({ keyframes: s, transition: a }, l) => {
    i.push(...qu(l, s, a));
  }), i;
}
function Ax(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function Mx(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(o, s, a) {
    let l = [], c;
    const d = {};
    if (n !== void 0 && (d.reduceMotion = n), i !== void 0 && (d.skipAnimations = i), Ax(o)) {
      const { onComplete: h, ...p } = s || {};
      typeof h == "function" && (c = h), l = Cx(o, { ...d, ...p }, t);
    } else {
      const { onComplete: h, ...p } = a || {};
      typeof h == "function" && (c = h), l = qu(o, s, { ...d, ...p }, t);
    }
    const f = new Pp(l);
    return c && f.finished.then(c), t && (t.animations.push(f), f.finished.then(() => {
      Et(t.animations, f);
    })), f;
  }
  return r;
}
const lr = Object.assign(Mx(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: nm,
  removeEffect: Qc
}), K = dx;
function Sn(e) {
  return `REV ${String(Math.max(0, e ?? 0)).padStart(2, "0")}`;
}
function A2(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function Ku(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function On(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : Ku(t);
}
function Yu(e, t = Date.now()) {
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
function Px(e) {
  return !e || e.length !== 3 ? null : e.map((t) => Math.round(t * 10) / 10).join(" × ");
}
function M2(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function Me(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const Ex = typeof window > "u" ? U : Lt, Dx = le.out;
function io(e) {
  const t = V(null), [n, i] = R(0), [r, o] = R(!1), [s, a] = R(e), l = V(e);
  l.current !== e && (l.current = e, s && a(!1)), Ex(() => {
    const d = t.current;
    if (!d) return;
    const f = () => {
      const p = d.getBoundingClientRect().height;
      i((m) => Math.abs(m - p) < 0.5 ? m : p);
    };
    if (f(), o(!0), typeof ResizeObserver > "u") return;
    const h = new ResizeObserver(f);
    return h.observe(d), () => h.disconnect();
  }, []);
  const c = ue();
  return {
    ref: t,
    height: n,
    animate: { height: e ? s || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : Q.settle, ease: Dx },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const Lx = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function wi(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function Rx({ startedAt: e, className: t }) {
  const [n, i] = R(() => Date.now());
  U(() => {
    const o = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(o);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ u("span", { "aria-hidden": "true", className: t, children: On(r) });
}
function Xu({ open: e }) {
  const t = ue() === !0;
  return /* @__PURE__ */ u(
    K.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : Q.tick, ease: le.out },
      children: /* @__PURE__ */ u(H, { name: "chevron-down" })
    }
  );
}
function Qu({ open: e, id: t, className: n, children: i }) {
  const r = io(e);
  return /* @__PURE__ */ u(K.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function Vx(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(wi(e, Date.now()))} seconds`;
  const n = wi(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function Zu({ step: e, defaultOpen: t }) {
  const [n, i] = R(t ?? e.status === "failed");
  U(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = Fe(), o = e.status === "running", s = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: c ? () => i((d) => !d) : void 0,
        "aria-expanded": c ? n : void 0,
        "aria-controls": c ? r : void 0,
        className: I(
          "flex min-h-[28px] w-full items-center gap-2 rounded-[3px] px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          s ? "bg-fail-wash" : o ? "bg-accent-wash" : "bg-transparent",
          c && !s && !o && "hover:bg-raised",
          !c && "cursor-default"
        ),
        children: [
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("flex shrink-0 items-center", s ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ u(H, { name: Lx[e.status] }) }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("mono-label shrink-0", s ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          o ? /* @__PURE__ */ u(Rx, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: On(wi(e, Date.now())) }),
          c ? /* @__PURE__ */ u(Xu, { open: n }) : null,
          /* @__PURE__ */ u("span", { className: "sr-only", children: Vx(e) })
        ]
      }
    ),
    /* @__PURE__ */ g(Qu, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
      /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "absolute top-0 bottom-0 left-[13px] w-px bg-line-soft" }),
      a ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ u("span", { className: "mono-label text-muted", children: "INPUT" }),
        /* @__PURE__ */ u("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: a })
      ] }) : null,
      l ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ u("span", { className: "mono-label text-muted", children: "OUTPUT" }),
        /* @__PURE__ */ u("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: l })
      ] }) : null
    ] })
  ] });
}
function Fx(e) {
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
function Ix({ steps: e, defaultCollapsed: t }) {
  const [n, i] = R(!t), r = Fe();
  U(() => {
    t && i(!1);
  }, [t]);
  const o = e.reduce((s, a) => s + wi(a, Date.now()), 0);
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: () => i((s) => !s),
        "aria-expanded": n,
        "aria-controls": r,
        className: "flex min-h-[28px] items-center gap-2 self-start rounded-[3px] px-2 hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
        children: [
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ u(H, { name: "dots" }) }),
          /* @__PURE__ */ g("span", { className: "mono-label text-muted", children: [
            e.length,
            " STEPS"
          ] }),
          /* @__PURE__ */ g("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ u("span", { "aria-hidden": "true", children: "· " }),
            On(o)
          ] }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ u(Xu, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ u(Qu, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((s) => /* @__PURE__ */ u(Zu, { step: s }, s.id)) })
  ] });
}
function $x({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ u("div", { className: "flex flex-col gap-[2px]", children: Fx(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ u(Ix, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ u(Zu, { step: n.step }, n.step.id)
  ) });
}
function Ox({ findings: e, passed: t }) {
  const n = e.filter((o) => o.severity === "fail"), i = e.filter((o) => o.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ g("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(H, { name: "check" }) }),
      /* @__PURE__ */ u("span", { className: "mono-id text-ink-soft uppercase [letter-spacing:0.06em]", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(H, { name: "xmark" }) }),
      /* @__PURE__ */ g("span", { className: "mono-id text-ink-soft uppercase [letter-spacing:0.06em]", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((o, s) => /* @__PURE__ */ g("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ u("span", { className: I("flex h-[14px] items-center", o.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(H, { name: "warning" }) }),
      /* @__PURE__ */ u("span", { className: "mono-id shrink-0 text-ink-soft uppercase [letter-spacing:0.06em]", children: o.label || o.rule }),
      /* @__PURE__ */ u("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: o.message })
    ] }, `${o.rule}-${s}`))
  ] });
}
function Bx({ startedAt: e }) {
  const [t, n] = R(() => Date.now());
  return U(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ u(X, { children: On(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function P2({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", o = e.status === "error" ? e.error?.trim().split(`
`).pop() || "Something broke on my end." : null, s = [
    e.revision != null ? Sn(e.revision) : null,
    n ? /* @__PURE__ */ u(Bx, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? Ku(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ g("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(H, { name: "check" }) }) : n ? null : /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(H, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ u("span", { className: "mono-caption text-muted [letter-spacing:0.06em]", children: s.map((a, l) => /* @__PURE__ */ g("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ g("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ u($x, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ u(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ u(Ox, { findings: e.findings, passed: i }) : null,
      o ? /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: o }) : null
    ] })
  ] });
}
function Qa(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const Cn = Vi(/[A-Za-z]/), ro = Vi(/[\dA-Za-z]/);
function jx(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function Kt(e) {
  return e !== null && e < -2;
}
function De(e) {
  return e !== null && (e < 0 || e === 32);
}
function tt(e) {
  return e === -2 || e === -1 || e === 32;
}
const Ri = Vi(new RegExp("\\p{P}|\\p{S}", "u")), Dt = Vi(/\s/);
function Vi(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function zx(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const Fi = (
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
      return Hx;
    if (typeof e == "function")
      return Ii(e);
    if (typeof e == "object")
      return Array.isArray(e) ? _x(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        Ux(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return Wx(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function _x(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = Fi(e[n]);
  return Ii(i);
  function i(...r) {
    let o = -1;
    for (; ++o < t.length; )
      if (t[o].apply(this, r)) return !0;
    return !1;
  }
}
function Ux(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return Ii(n);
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
function Wx(e) {
  return Ii(t);
  function t(n) {
    return n && n.type === e;
  }
}
function Ii(e) {
  return t;
  function t(n, i, r) {
    return !!(Gx(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function Hx() {
  return !0;
}
function Gx(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const Ju = [], qx = !0, yn = !1, Yr = "skip";
function ed(e, t, n, i) {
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
  const c = Fi(o), d = r ? 1 : -1;
  f(e, void 0, [])();
  function f(h, p, m) {
    const x = (
      /** @type {Record<string, unknown>} */
      h && typeof h == "object" ? h : {}
    );
    if (typeof x.type == "string") {
      const b = (
        // `hast`
        typeof x.tagName == "string" ? x.tagName : (
          // `xast`
          typeof x.name == "string" ? x.name : void 0
        )
      );
      Object.defineProperty(y, "name", {
        value: "node (" + (h.type + (b ? "<" + b + ">" : "")) + ")"
      });
    }
    return y;
    function y() {
      const b = !o || c(h, p, m[m.length - 1] || void 0);
      let N = Ju;
      if (a && b && (N = Za(a(h, m, p)), N[0] === yn))
        return N;
      if ("children" in h && h.children) {
        const v = (
          /** @type {UnistParent} */
          h
        );
        if (v.children && N[0] !== Yr) {
          let S = (r ? -1 : v.children.length) + d;
          const M = [...m, v];
          for (; S > -1 && S < v.children.length; ) {
            const P = v.children[S], C = f(P, S, M)();
            if (C[0] === yn)
              return C;
            S = typeof C[1] == "number" ? C[1] : S + d;
          }
        }
      }
      if (l && b) {
        const v = Za(l(h, m, p));
        if (v[0] === Yr)
          throw new Error(
            "Unexpected value `" + v[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (v[0] === yn || typeof v[1] == "number")
          return v;
      }
      return N;
    }
  }
}
function Za(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [qx, e] : e == null ? Ju : [e];
}
function Kx(e, t, n) {
  const r = Fi((n || {}).ignore || []), o = Yx(t);
  let s = -1;
  for (; ++s < o.length; )
    ed(e, a);
  function a(c, d, f) {
    if (c.type === "text" && typeof f == "number")
      return l(c, d, f);
    if (r(c, f, d[d.length - 1])) return Yr;
  }
  function l(c, d, f) {
    const h = d[d.length - 1], p = o[s][0], m = o[s][1];
    let x = 0, y = !1, b = [];
    p.lastIndex = 0;
    let N = p.exec(c.value);
    for (; N; ) {
      const S = N.index, M = {
        index: N.index,
        input: N.input,
        stack: [...d, c]
      };
      let P = m(...N, M);
      if (typeof P == "string" && (P = P.length > 0 ? { type: "text", value: P } : void 0), P === !1)
        p.lastIndex = S + 1;
      else {
        if (x !== S && v({ type: "text", value: c.value.slice(x, S) }), Array.isArray(P))
          for (const C of P) v(C);
        else P && v(P);
        x = S + N[0].length, y = !0;
      }
      if (!p.global)
        break;
      N = p.exec(c.value);
    }
    return y ? (x < c.value.length && v({ type: "text", value: c.value.slice(x) }), h.children.splice(f, 1, ...b)) : b = [c], f + b.length;
    function v(S) {
      const M = b[b.length - 1];
      M && M.type === "text" && S.type === "text" ? M.value += S.value : b.push(S);
    }
  }
}
function Yx(e) {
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
    t.push([Xx(r[0]), Qx(r[1])]);
  }
  return t;
}
function Xx(e) {
  return typeof e == "string" ? new RegExp(zx(e), "g") : e;
}
function Qx(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const cr = "phrasing", ur = ["autolink", "link", "image", "label"];
function Zx() {
  return {
    transforms: [s1],
    enter: {
      literalAutolink: e1,
      literalAutolinkEmail: dr,
      literalAutolinkHttp: dr,
      literalAutolinkWww: dr
    },
    exit: {
      literalAutolink: r1,
      literalAutolinkEmail: i1,
      literalAutolinkHttp: t1,
      literalAutolinkWww: n1
    }
  };
}
function Jx() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: cr,
        notInConstruct: ur
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: cr,
        notInConstruct: ur
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: cr,
        notInConstruct: ur
      }
    ]
  };
}
function e1(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function dr(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function t1(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function n1(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function i1(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function r1(e) {
  this.exit(e);
}
function s1(e) {
  Kx(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, o1],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, a1]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function o1(e, t, n, i, r) {
  let o = "";
  if (!td(r) || (/^w/i.test(t) && (n = t + n, t = "", o = "http://"), !l1(n)))
    return !1;
  const s = c1(n + i);
  if (!s[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: o + t + s[0],
    children: [{ type: "text", value: t + s[0] }]
  };
  return s[1] ? [a, { type: "text", value: s[1] }] : a;
}
function a1(e, t, n, i) {
  return (
    // Not an expected previous character.
    !td(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function l1(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function c1(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = Qa(e, "(");
  let o = Qa(e, ")");
  for (; i !== -1 && r > o; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), o++;
  return [e, n];
}
function td(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || Dt(n) || Ri(n)) && (!t || n !== 47);
}
function Bn(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
nd.peek = y1;
function u1() {
  this.buffer();
}
function d1(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function f1() {
  this.buffer();
}
function h1(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function p1(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Bn(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function m1(e) {
  this.exit(e);
}
function g1(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Bn(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function x1(e) {
  this.exit(e);
}
function y1() {
  return "[";
}
function nd(e, t, n, i) {
  const r = n.createTracker(i);
  let o = r.move("[^");
  const s = n.enter("footnoteReference"), a = n.enter("reference");
  return o += r.move(
    n.safe(n.associationId(e), { after: "]", before: o })
  ), a(), s(), o += r.move("]"), o;
}
function b1() {
  return {
    enter: {
      gfmFootnoteCallString: u1,
      gfmFootnoteCall: d1,
      gfmFootnoteDefinitionLabelString: f1,
      gfmFootnoteDefinition: h1
    },
    exit: {
      gfmFootnoteCallString: p1,
      gfmFootnoteCall: m1,
      gfmFootnoteDefinitionLabelString: g1,
      gfmFootnoteDefinition: x1
    }
  };
}
function v1(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: nd },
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
        t ? id : w1
      )
    )), c(), l;
  }
}
function w1(e, t, n) {
  return t === 0 ? e : id(e, t, n);
}
function id(e, t, n) {
  return (n ? "" : "    ") + e;
}
const k1 = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
so.attention = A1;
so.peek = M1;
function N1() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: S1 },
    exit: { strikethrough: C1 }
  };
}
function T1() {
  return {
    handlers: { delete: so },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: k1
      }
    ]
  };
}
function S1(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function C1(e) {
  this.exit(e);
}
function so(e, t, n, i) {
  const r = n.createTracker(i), o = n.stack.includes("strikethrough") ? "~" : "~~", s = n.enter("strikethrough");
  let a = r.move(o);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(o), s(), a;
}
function A1() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function M1() {
  return "~";
}
function P1(e) {
  return e.length;
}
function E1(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || P1, o = [], s = [], a = [], l = [];
  let c = 0, d = -1;
  for (; ++d < e.length; ) {
    const x = [], y = [];
    let b = -1;
    for (e[d].length > c && (c = e[d].length); ++b < e[d].length; ) {
      const N = D1(e[d][b]);
      if (n.alignDelimiters !== !1) {
        const v = r(N);
        y[b] = v, (l[b] === void 0 || v > l[b]) && (l[b] = v);
      }
      x.push(N);
    }
    s[d] = x, a[d] = y;
  }
  let f = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++f < c; )
      o[f] = Ja(i[f]);
  else {
    const x = Ja(i);
    for (; ++f < c; )
      o[f] = x;
  }
  f = -1;
  const h = [], p = [];
  for (; ++f < c; ) {
    const x = o[f];
    let y = "", b = "";
    x === 99 ? (y = ":", b = ":") : x === 108 ? y = ":" : x === 114 && (b = ":");
    let N = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[f] - y.length - b.length
    );
    const v = y + "-".repeat(N) + b;
    n.alignDelimiters !== !1 && (N = y.length + N + b.length, N > l[f] && (l[f] = N), p[f] = N), h[f] = v;
  }
  s.splice(1, 0, h), a.splice(1, 0, p), d = -1;
  const m = [];
  for (; ++d < s.length; ) {
    const x = s[d], y = a[d], b = n.fillRows === !1 ? Math.max(1, s[d === 1 ? 0 : d].length) : c;
    f = -1;
    const N = [];
    for (; ++f < b; ) {
      const v = x[f] || "";
      let S = "", M = "";
      if (n.alignDelimiters !== !1) {
        const P = l[f] - (y[f] || 0), C = o[f];
        if (C === 114)
          S = " ".repeat(P);
        else if (C === 99) {
          const T = P / 2;
          P % 2 ? (S = " ".repeat(T + 0.5), M = " ".repeat(T - 0.5)) : (S = " ".repeat(T), M = S);
        } else
          M = " ".repeat(P);
      }
      n.delimiterStart !== !1 && !f && N.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && v === "") && (n.delimiterStart !== !1 || f) && N.push(" "), n.alignDelimiters !== !1 && N.push(S), N.push(v), n.alignDelimiters !== !1 && N.push(M), n.padding !== !1 && N.push(" "), (n.delimiterEnd !== !1 || f !== b - 1) && N.push("|");
    }
    m.push(
      n.delimiterEnd === !1 ? N.join("").replace(/ +$/, "") : N.join("")
    );
  }
  return m.join(`
`);
}
function D1(e) {
  return e == null ? "" : String(e);
}
function Ja(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function L1(e, t, n, i) {
  const r = n.enter("blockquote"), o = n.createTracker(i);
  o.move("> "), o.shift(2);
  const s = n.indentLines(
    n.containerFlow(e, o.current()),
    R1
  );
  return r(), s;
}
function R1(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function V1(e, t) {
  return el(e, t.inConstruct, !0) && !el(e, t.notInConstruct, !1);
}
function el(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function tl(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && V1(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function F1(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, o = 0, s = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++o > s && (s = o) : o = 1, r = i + t.length, i = n.indexOf(t, r);
  return s;
}
function I1(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function $1(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function O1(e, t, n, i) {
  const r = $1(n), o = e.value || "", s = r === "`" ? "GraveAccent" : "Tilde";
  if (I1(e, n)) {
    const f = n.enter("codeIndented"), h = n.indentLines(o, B1);
    return f(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(F1(o, r) + 1, 3)), c = n.enter("codeFenced");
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
function B1(e, t, n) {
  return (n ? "" : "    ") + e;
}
function oo(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function j1(e, t, n, i) {
  const r = oo(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("definition");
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
function z1(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function An(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function ki(e) {
  if (e === null || De(e) || Dt(e))
    return 1;
  if (Ri(e))
    return 2;
}
function Ni(e, t, n) {
  const i = ki(e), r = ki(t);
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
rd.peek = _1;
function rd(e, t, n, i) {
  const r = z1(n), o = n.enter("emphasis"), s = n.createTracker(i), a = s.move(r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), d = Ni(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = An(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = Ni(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + An(f));
  const p = s.move(r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + p;
}
function _1(e, t, n) {
  return n.options.emphasis || "*";
}
function sd(e, t, n, i) {
  let r, o, s;
  typeof t == "function" && typeof n != "function" ? (o = void 0, s = t, r = n) : (o = t, s = n, r = i), ed(e, o, a, r);
  function a(l, c) {
    const d = c[c.length - 1], f = d ? d.children.indexOf(l) : void 0;
    return s(l, f, d);
  }
}
const U1 = {};
function ao(e, t) {
  const n = U1, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return od(e, i, r);
}
function od(e, t, n) {
  if (W1(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return nl(e.children, t, n);
  }
  return Array.isArray(e) ? nl(e, t, n) : "";
}
function nl(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = od(e[r], t, n);
  return i.join("");
}
function W1(e) {
  return !!(e && typeof e == "object");
}
function H1(e, t) {
  let n = !1;
  return sd(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, yn;
  }), !!((!e.depth || e.depth < 3) && ao(e) && (t.options.setext || n));
}
function G1(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), o = n.createTracker(i);
  if (H1(e, n)) {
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
  return /^[\t ]/.test(c) && (c = An(c.charCodeAt(0)) + c.slice(1)), c = c ? s + " " + c : s, n.options.closeAtx && (c += " " + s), l(), a(), c;
}
ad.peek = q1;
function ad(e) {
  return e.value || "";
}
function q1() {
  return "<";
}
ld.peek = K1;
function ld(e, t, n, i) {
  const r = oo(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("image");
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
function K1() {
  return "!";
}
cd.peek = Y1;
function cd(e, t, n, i) {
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
function Y1() {
  return "!";
}
ud.peek = X1;
function ud(e, t, n) {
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
function X1() {
  return "`";
}
function dd(e, t) {
  const n = ao(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
fd.peek = Q1;
function fd(e, t, n, i) {
  const r = oo(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.createTracker(i);
  let a, l;
  if (dd(e, n)) {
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
function Q1(e, t, n) {
  return dd(e, n) ? "<" : "[";
}
hd.peek = Z1;
function hd(e, t, n, i) {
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
function Z1() {
  return "[";
}
function lo(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function J1(e) {
  const t = lo(e), n = e.options.bulletOther;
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
function ey(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function pd(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function ty(e, t, n, i) {
  const r = n.enter("list"), o = n.bulletCurrent;
  let s = e.ordered ? ey(n) : lo(n);
  const a = e.ordered ? s === "." ? ")" : "." : J1(n);
  let l = t && n.bulletLastUsed ? s === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const d = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (s === "*" || s === "-") && // Empty first list item:
      d && (!d.children || !d.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), pd(n) === s && d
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
function ny(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function iy(e, t, n, i) {
  const r = ny(n);
  let o = n.bulletCurrent || lo(n);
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
  function d(f, h, p) {
    return h ? (p ? "" : " ".repeat(s)) + f : (p ? o : o + " ".repeat(s - o.length)) + f;
  }
}
function ry(e, t, n, i) {
  const r = n.enter("paragraph"), o = n.enter("phrasing"), s = n.containerPhrasing(e, i);
  return o(), r(), s;
}
const sy = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  Fi([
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
function oy(e, t, n, i) {
  return (e.children.some(function(s) {
    return sy(s);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function ay(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
md.peek = ly;
function md(e, t, n, i) {
  const r = ay(n), o = n.enter("strong"), s = n.createTracker(i), a = s.move(r + r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), d = Ni(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = An(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = Ni(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + An(f));
  const p = s.move(r + r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + p;
}
function ly(e, t, n) {
  return n.options.strong || "*";
}
function cy(e, t, n, i) {
  return n.safe(e.value, i);
}
function uy(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function dy(e, t, n) {
  const i = (pd(n) + (n.options.ruleSpaces ? " " : "")).repeat(uy(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Xr = {
  blockquote: L1,
  break: tl,
  code: O1,
  definition: j1,
  emphasis: rd,
  hardBreak: tl,
  heading: G1,
  html: ad,
  image: ld,
  imageReference: cd,
  inlineCode: ud,
  link: fd,
  linkReference: hd,
  list: ty,
  listItem: iy,
  paragraph: ry,
  root: oy,
  strong: md,
  text: cy,
  thematicBreak: dy
};
function fy() {
  return {
    enter: {
      table: hy,
      tableData: il,
      tableHeader: il,
      tableRow: my
    },
    exit: {
      codeText: gy,
      table: py,
      tableData: fr,
      tableHeader: fr,
      tableRow: fr
    }
  };
}
function hy(e) {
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
function py(e) {
  this.exit(e), this.data.inTable = void 0;
}
function my(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function fr(e) {
  this.exit(e);
}
function il(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function gy(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, xy));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function xy(e, t) {
  return t === "|" ? t : e;
}
function yy(e) {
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
    join: [by],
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
  function s(p, m, x, y) {
    const b = d(p, x, y), N = b[0];
    if (N) {
      let v = p.align ? p.align.length : 0, S = -1;
      if (!v)
        for (; ++S < b.length; )
          b[S].length > v && (v = b[S].length);
      for (; N.length < v; ) N.push("");
    }
    return c(b, p.align);
  }
  function a(p, m, x, y) {
    const b = f(p, x, y), N = c([b]);
    return N.slice(0, N.indexOf(`
`));
  }
  function l(p, m, x, y) {
    const b = x.enter("tableCell"), N = x.enter("phrasing"), v = x.containerPhrasing(p, {
      ...y,
      before: o,
      after: o
    });
    return N(), b(), v;
  }
  function c(p, m) {
    return E1(p, {
      align: m,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function d(p, m, x) {
    const { children: y } = p;
    let b = -1;
    const N = [], v = m.enter("table");
    for (; ++b < y.length; )
      N[b] = f(y[b], m, x);
    return v(), N;
  }
  function f(p, m, x) {
    const { children: y } = p;
    let b = -1;
    const N = [], v = m.enter("tableRow");
    for (; ++b < y.length; )
      N[b] = l(y[b], p, m, x);
    return v(), N;
  }
  function h(p, m, x) {
    const y = Xr.inlineCode(p, m, x);
    if (!x.stack.includes("tableCell")) return y;
    const b = [];
    let N = 0, v = y.indexOf("|");
    for (; v !== -1; ) {
      let S = v;
      for (; S > N && y.charCodeAt(S - 1) === 92; )
        S--;
      b.push(y.slice(N, v)), (v - S) % 2 === 0 && b.push("\\"), N = v, v = y.indexOf("|", v + 1);
    }
    return b.push(y.slice(N)), b.join("");
  }
}
function by(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && vy(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function vy(e, t) {
  let n = !1;
  return sd(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, yn;
  }), !!((!e.depth || e.depth < 3) && ao(e) && (t.options.setext || n));
}
function wy() {
  return {
    exit: {
      taskListCheckValueChecked: rl,
      taskListCheckValueUnchecked: rl,
      paragraph: Ny
    }
  };
}
function ky() {
  return {
    handlers: { paragraph: Ty },
    join: [Sy]
  };
}
function rl(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function Ny(e) {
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
function Ty(e, t, n, i) {
  if (!t || t.type !== "listItem" || gd(t) !== e)
    return Xr.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", o = n.createTracker(i);
  o.move(r);
  const s = Xr.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...o.current() }
  );
  return r + s;
}
function Sy(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = gd(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function gd(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function Cy() {
  return [
    Zx(),
    b1(),
    N1(),
    fy(),
    wy()
  ];
}
function Ay(e) {
  return {
    extensions: [
      Jx(),
      v1(e),
      T1(),
      yy(e),
      ky()
    ]
  };
}
function ci(e, t, n, i) {
  const r = e.length;
  let o = 0, s;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    s = Array.from(i), s.unshift(t, n), e.splice(...s);
  else
    for (n && e.splice(t, n); o < i.length; )
      s = i.slice(o, o + 1e4), s.unshift(t, 0), e.splice(...s), o += 1e4, t += 1e4;
}
const sl = {}.hasOwnProperty;
function My(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    Py(t, e[n]);
  return t;
}
function Py(e, t) {
  let n;
  for (n in t) {
    const r = (sl.call(e, n) ? e[n] : void 0) || (e[n] = {}), o = t[n];
    let s;
    if (o)
      for (s in o) {
        sl.call(r, s) || (r[s] = []);
        const a = o[s];
        Ey(
          // @ts-expect-error Looks like a list.
          r[s],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function Ey(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  ci(e, 0, 0, i);
}
const Dy = {
  tokenize: $y,
  partial: !0
}, xd = {
  tokenize: Oy,
  partial: !0
}, yd = {
  tokenize: By,
  partial: !0
}, bd = {
  tokenize: jy,
  partial: !0
}, Ly = {
  tokenize: zy,
  partial: !0
}, vd = {
  name: "wwwAutolink",
  tokenize: Fy,
  previous: kd
}, wd = {
  name: "protocolAutolink",
  tokenize: Iy,
  previous: Nd
}, lt = {
  name: "emailAutolink",
  tokenize: Vy,
  previous: Td
}, Ze = {};
function Ry() {
  return {
    text: Ze
  };
}
let vt = 48;
for (; vt < 123; )
  Ze[vt] = lt, vt++, vt === 58 ? vt = 65 : vt === 91 && (vt = 97);
Ze[43] = lt;
Ze[45] = lt;
Ze[46] = lt;
Ze[95] = lt;
Ze[72] = [lt, wd];
Ze[104] = [lt, wd];
Ze[87] = [lt, vd];
Ze[119] = [lt, vd];
function Vy(e, t, n) {
  const i = this;
  let r, o;
  return s;
  function s(f) {
    return !Qr(f) || !Td.call(i, i.previous) || co(i.events) ? n(f) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(f));
  }
  function a(f) {
    return Qr(f) ? (e.consume(f), a) : f === 64 ? (e.consume(f), l) : n(f);
  }
  function l(f) {
    return f === 46 ? e.check(Ly, d, c)(f) : f === 45 || f === 95 || ro(f) ? (o = !0, e.consume(f), l) : d(f);
  }
  function c(f) {
    return e.consume(f), r = !0, l;
  }
  function d(f) {
    return o && r && Cn(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(f)) : n(f);
  }
}
function Fy(e, t, n) {
  const i = this;
  return r;
  function r(s) {
    return s !== 87 && s !== 119 || !kd.call(i, i.previous) || co(i.events) ? n(s) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(Dy, e.attempt(xd, e.attempt(yd, o), n), n)(s));
  }
  function o(s) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(s);
  }
}
function Iy(e, t, n) {
  const i = this;
  let r = "", o = !1;
  return s;
  function s(f) {
    return (f === 72 || f === 104) && Nd.call(i, i.previous) && !co(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(f), e.consume(f), a) : n(f);
  }
  function a(f) {
    if (Cn(f) && r.length < 5)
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
    return f === null || jx(f) || De(f) || Dt(f) || Ri(f) ? n(f) : e.attempt(xd, e.attempt(yd, d), n)(f);
  }
  function d(f) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(f);
  }
}
function $y(e, t, n) {
  let i = 0;
  return r;
  function r(s) {
    return (s === 87 || s === 119) && i < 3 ? (i++, e.consume(s), r) : s === 46 && i === 3 ? (e.consume(s), o) : n(s);
  }
  function o(s) {
    return s === null ? n(s) : t(s);
  }
}
function Oy(e, t, n) {
  let i, r, o;
  return s;
  function s(c) {
    return c === 46 || c === 95 ? e.check(bd, l, a)(c) : c === null || De(c) || Dt(c) || c !== 45 && Ri(c) ? l(c) : (o = !0, e.consume(c), s);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), s;
  }
  function l(c) {
    return r || i || !o ? n(c) : t(c);
  }
}
function By(e, t) {
  let n = 0, i = 0;
  return r;
  function r(s) {
    return s === 40 ? (n++, e.consume(s), r) : s === 41 && i < n ? o(s) : s === 33 || s === 34 || s === 38 || s === 39 || s === 41 || s === 42 || s === 44 || s === 46 || s === 58 || s === 59 || s === 60 || s === 63 || s === 93 || s === 95 || s === 126 ? e.check(bd, t, o)(s) : s === null || De(s) || Dt(s) ? t(s) : (e.consume(s), r);
  }
  function o(s) {
    return s === 41 && i++, e.consume(s), r;
  }
}
function jy(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), o) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || De(a) || Dt(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || De(a) || Dt(a) ? t(a) : i(a);
  }
  function o(a) {
    return Cn(a) ? s(a) : n(a);
  }
  function s(a) {
    return a === 59 ? (e.consume(a), i) : Cn(a) ? (e.consume(a), s) : n(a);
  }
}
function zy(e, t, n) {
  return i;
  function i(o) {
    return e.consume(o), r;
  }
  function r(o) {
    return ro(o) ? n(o) : t(o);
  }
}
function kd(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || De(e);
}
function Nd(e) {
  return !Cn(e);
}
function Td(e) {
  return !(e === 47 || Qr(e));
}
function Qr(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || ro(e);
}
function co(e) {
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
function _y(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const o = e[r].resolveAll;
    o && !i.includes(o) && (t = o(t, n), i.push(o));
  }
  return t;
}
function nt(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let o = 0;
  return s;
  function s(l) {
    return tt(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return tt(l) && o++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const Uy = {
  partial: !0,
  tokenize: Wy
};
function Wy(e, t, n) {
  return i;
  function i(o) {
    return tt(o) ? nt(e, r, "linePrefix")(o) : r(o);
  }
  function r(o) {
    return o === null || Kt(o) ? t(o) : n(o);
  }
}
const Hy = {
  tokenize: Jy,
  partial: !0
};
function Gy() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: Xy,
        continuation: {
          tokenize: Qy
        },
        exit: Zy
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: Yy
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: qy,
        resolveTo: Ky
      }
    }
  };
}
function qy(e, t, n) {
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
    const c = Bn(i.sliceSerialize({
      start: s.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !o.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function Ky(e, t) {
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
function Yy(e, t, n) {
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
      f === null || f === 91 || De(f)
    )
      return n(f);
    if (f === 93) {
      e.exit("chunkString");
      const h = e.exit("gfmFootnoteCallString");
      return r.includes(Bn(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(f), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(f);
    }
    return De(f) || (s = !0), o++, e.consume(f), f === 92 ? d : c;
  }
  function d(f) {
    return f === 91 || f === 92 || f === 93 ? (e.consume(f), o++, c) : c(f);
  }
}
function Xy(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let o, s = 0, a;
  return l;
  function l(m) {
    return e.enter("gfmFootnoteDefinition")._container = !0, e.enter("gfmFootnoteDefinitionLabel"), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), c;
  }
  function c(m) {
    return m === 94 ? (e.enter("gfmFootnoteDefinitionMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionMarker"), e.enter("gfmFootnoteDefinitionLabelString"), e.enter("chunkString").contentType = "string", d) : n(m);
  }
  function d(m) {
    if (
      // Too long.
      s > 999 || // Closing brace with nothing.
      m === 93 && !a || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      m === null || m === 91 || De(m)
    )
      return n(m);
    if (m === 93) {
      e.exit("chunkString");
      const x = e.exit("gfmFootnoteDefinitionLabelString");
      return o = Bn(i.sliceSerialize(x)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return De(m) || (a = !0), s++, e.consume(m), m === 92 ? f : d;
  }
  function f(m) {
    return m === 91 || m === 92 || m === 93 ? (e.consume(m), s++, d) : d(m);
  }
  function h(m) {
    return m === 58 ? (e.enter("definitionMarker"), e.consume(m), e.exit("definitionMarker"), r.includes(o) || r.push(o), nt(e, p, "gfmFootnoteDefinitionWhitespace")) : n(m);
  }
  function p(m) {
    return t(m);
  }
}
function Qy(e, t, n) {
  return e.check(Uy, t, e.attempt(Hy, t, n));
}
function Zy(e) {
  e.exit("gfmFootnoteDefinition");
}
function Jy(e, t, n) {
  const i = this;
  return nt(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(o) {
    const s = i.events[i.events.length - 1];
    return s && s[1].type === "gfmFootnoteDefinitionIndent" && s[2].sliceSerialize(s[1], !0).length === 4 ? t(o) : n(o);
  }
}
function eb(e) {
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
            }, h = [["enter", d, a], ["enter", s[c][1], a], ["exit", s[c][1], a], ["enter", f, a]], p = a.parser.constructs.insideSpan.null;
            p && ci(h, h.length, 0, _y(p, s.slice(c + 1, l), a)), ci(h, h.length, 0, [["exit", f, a], ["enter", s[l][1], a], ["exit", s[l][1], a], ["exit", d, a]]), ci(s, c - 1, l - c + 3, h), l = c + h.length - 2;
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
    function h(m) {
      return c === 126 && d[d.length - 1][1].type !== "characterEscape" ? l(m) : (s.enter("strikethroughSequenceTemporary"), p(m));
    }
    function p(m) {
      const x = ki(c);
      if (m === 126)
        return f > 1 ? l(m) : (s.consume(m), f++, p);
      if (f < 2 && !n) return l(m);
      const y = s.exit("strikethroughSequenceTemporary"), b = ki(m);
      return y._open = !b || b === 2 && !!x, y._close = !x || x === 2 && !!b, a(m);
    }
  }
}
class tb {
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
    nb(this, t, n, i);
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
function nb(e, t, n, i) {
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
function ib(e, t) {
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
function rb() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: sb,
        resolveAll: ob
      }
    }
  };
}
function sb(e, t, n) {
  const i = this;
  let r = 0, o = 0, s;
  return a;
  function a(w) {
    let W = i.events.length - 1;
    for (; W > -1; ) {
      const {
        type: ee
      } = i.events[W][1];
      if (ee === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      ee === "linePrefix")
        W--;
      else
        break;
    }
    const G = W > -1 ? i.events[W][1].type : null, B = G === "tableHead" || G === "tableRow" ? P : l;
    return B === P && i.parser.lazy[i.now().line] ? n(w) : B(w);
  }
  function l(w) {
    return e.enter("tableHead"), e.enter("tableRow"), c(w);
  }
  function c(w) {
    return w === 124 || (s = !0, o += 1), d(w);
  }
  function d(w) {
    return w === null ? n(w) : Kt(w) ? o > 1 ? (o = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(w), e.exit("lineEnding"), p) : n(w) : tt(w) ? nt(e, d, "whitespace")(w) : (o += 1, s && (s = !1, r += 1), w === 124 ? (e.enter("tableCellDivider"), e.consume(w), e.exit("tableCellDivider"), s = !0, d) : (e.enter("data"), f(w)));
  }
  function f(w) {
    return w === null || w === 124 || De(w) ? (e.exit("data"), d(w)) : (e.consume(w), w === 92 ? h : f);
  }
  function h(w) {
    return w === 92 || w === 124 ? (e.consume(w), f) : f(w);
  }
  function p(w) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(w) : (e.enter("tableDelimiterRow"), s = !1, tt(w) ? nt(e, m, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(w) : m(w));
  }
  function m(w) {
    return w === 45 || w === 58 ? y(w) : w === 124 ? (s = !0, e.enter("tableCellDivider"), e.consume(w), e.exit("tableCellDivider"), x) : M(w);
  }
  function x(w) {
    return tt(w) ? nt(e, y, "whitespace")(w) : y(w);
  }
  function y(w) {
    return w === 58 ? (o += 1, s = !0, e.enter("tableDelimiterMarker"), e.consume(w), e.exit("tableDelimiterMarker"), b) : w === 45 ? (o += 1, b(w)) : w === null || Kt(w) ? S(w) : M(w);
  }
  function b(w) {
    return w === 45 ? (e.enter("tableDelimiterFiller"), N(w)) : M(w);
  }
  function N(w) {
    return w === 45 ? (e.consume(w), N) : w === 58 ? (s = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(w), e.exit("tableDelimiterMarker"), v) : (e.exit("tableDelimiterFiller"), v(w));
  }
  function v(w) {
    return tt(w) ? nt(e, S, "whitespace")(w) : S(w);
  }
  function S(w) {
    return w === 124 ? m(w) : w === null || Kt(w) ? !s || r !== o ? M(w) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(w)) : M(w);
  }
  function M(w) {
    return n(w);
  }
  function P(w) {
    return e.enter("tableRow"), C(w);
  }
  function C(w) {
    return w === 124 ? (e.enter("tableCellDivider"), e.consume(w), e.exit("tableCellDivider"), C) : w === null || Kt(w) ? (e.exit("tableRow"), t(w)) : tt(w) ? nt(e, C, "whitespace")(w) : (e.enter("data"), T(w));
  }
  function T(w) {
    return w === null || w === 124 || De(w) ? (e.exit("data"), C(w)) : (e.consume(w), w === 92 ? E : T);
  }
  function E(w) {
    return w === 92 || w === 124 ? (e.consume(w), T) : T(w);
  }
}
function ob(e, t) {
  let n = -1, i = !0, r = 0, o = [0, 0, 0, 0], s = [0, 0, 0, 0], a = !1, l = 0, c, d, f;
  const h = new tb();
  for (; ++n < e.length; ) {
    const p = e[n], m = p[1];
    p[0] === "enter" ? m.type === "tableHead" ? (a = !1, l !== 0 && (ol(h, t, l, c, d), d = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", c, t]])) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (i = !0, f = void 0, o = [0, 0, 0, 0], s = [0, n + 1, 0, 0], a && (a = !1, d = {
      type: "tableBody",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", d, t]])), r = m.type === "tableDelimiterRow" ? 2 : d ? 3 : 1) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") ? (i = !1, s[2] === 0 && (o[1] !== 0 && (s[0] = s[1], f = qn(h, t, o, r, void 0, f), o = [0, 0, 0, 0]), s[2] = n)) : m.type === "tableCellDivider" && (i ? i = !1 : (o[1] !== 0 && (s[0] = s[1], f = qn(h, t, o, r, void 0, f)), o = s, s = [o[1], n, 0, 0])) : m.type === "tableHead" ? (a = !0, l = n) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (l = n, o[1] !== 0 ? (s[0] = s[1], f = qn(h, t, o, r, n, f)) : s[1] !== 0 && (f = qn(h, t, s, r, n, f)), r = 0) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") && (s[3] = n);
  }
  for (l !== 0 && ol(h, t, l, c, d), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const p = t.events[n];
    p[0] === "enter" && p[1].type === "table" && (p[1]._align = ib(t.events, n));
  }
  return e;
}
function qn(e, t, n, i, r, o) {
  const s = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (o.end = Object.assign({}, _t(t.events, n[0])), e.add(n[0], 0, [["exit", o, t]]));
  const l = _t(t.events, n[1]);
  if (o = {
    type: s,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", o, t]]), n[2] !== 0) {
    const c = _t(t.events, n[2]), d = _t(t.events, n[3]), f = {
      type: a,
      start: Object.assign({}, c),
      end: Object.assign({}, d)
    };
    if (e.add(n[2], 0, [["enter", f, t]]), i !== 2) {
      const h = t.events[n[2]], p = t.events[n[3]];
      if (h[1].end = Object.assign({}, p[1].end), h[1].type = "chunkText", h[1].contentType = "text", n[3] > n[2] + 1) {
        const m = n[2] + 1, x = n[3] - n[2] - 1;
        e.add(m, x, []);
      }
    }
    e.add(n[3] + 1, 0, [["exit", f, t]]);
  }
  return r !== void 0 && (o.end = Object.assign({}, _t(t.events, r)), e.add(r, 0, [["exit", o, t]]), o = void 0), o;
}
function ol(e, t, n, i, r) {
  const o = [], s = _t(t.events, n);
  r && (r.end = Object.assign({}, s), o.push(["exit", r, t])), i.end = Object.assign({}, s), o.push(["exit", i, t]), e.add(n + 1, 0, o);
}
function _t(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const ab = {
  name: "tasklistCheck",
  tokenize: cb
};
function lb() {
  return {
    text: {
      91: ab
    }
  };
}
function cb(e, t, n) {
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
    return De(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), s) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), s) : n(l);
  }
  function s(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return Kt(l) ? t(l) : tt(l) ? e.check({
      tokenize: ub
    }, t, n)(l) : n(l);
  }
}
function ub(e, t, n) {
  return nt(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function db(e) {
  return My([
    Ry(),
    Gy(),
    eb(e),
    rb(),
    lb()
  ]);
}
const fb = {};
function hb(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || fb, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), o = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), s = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(db(n)), o.push(Cy()), s.push(Ay(n));
}
const pb = ["img"], mb = {
  p: ({ node: e, ...t }) => /* @__PURE__ */ u("p", { className: "text-pretty [&:not(:first-child)]:mt-2", ...t }),
  ol: ({ node: e, ...t }) => /* @__PURE__ */ u("ol", { className: "mt-2 list-decimal space-y-2 pl-7 marker:font-mono marker:text-[11px] marker:text-accent-ink", ...t }),
  ul: ({ node: e, ...t }) => /* @__PURE__ */ u("ul", { className: "mt-2 list-disc space-y-2 pl-7 marker:text-faint", ...t }),
  strong: ({ node: e, ...t }) => /* @__PURE__ */ u("strong", { className: "font-semibold text-ink", ...t }),
  // A fenced block is a <pre> around a <code>; the pre resets the pill so the
  // block reads as one surface. The className merge keeps react-markdown's
  // language-* class, which it sets on fenced code only.
  pre: ({ node: e, ...t }) => /* @__PURE__ */ u("pre", { className: "mt-2 overflow-x-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] text-ink-soft [&_code]:rounded-none [&_code]:bg-transparent [&_code]:px-0 [&_code]:text-[inherit]", ...t }),
  code: ({ node: e, className: t, ...n }) => /* @__PURE__ */ u("code", { className: I("rounded-[3px] bg-raised px-1 font-mono text-[0.85em] text-ink", t), ...n }),
  // Replies compare sizes in tables. The wrapper scrolls a wide one sideways
  // instead of letting it push the chat column wider.
  table: ({ node: e, ...t }) => /* @__PURE__ */ u("div", { className: "mt-2 overflow-x-auto", children: /* @__PURE__ */ u("table", { className: "w-full border-collapse text-left text-[12.5px] leading-[18px]", ...t }) }),
  th: ({ node: e, ...t }) => /* @__PURE__ */ u("th", { className: "border-b border-line px-2 py-1.5 align-bottom font-semibold text-ink first:pl-0", ...t }),
  td: ({ node: e, ...t }) => /* @__PURE__ */ u("td", { className: "border-b border-line px-2 py-1.5 align-top first:pl-0", ...t }),
  a: ({ node: e, ...t }) => /* @__PURE__ */ u("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t })
}, gb = [hb];
function E2({ content: e, streaming: t = !1 }) {
  return /* @__PURE__ */ u("div", { className: I(t && "md-streaming"), children: /* @__PURE__ */ u(
    hf,
    {
      skipHtml: !0,
      remarkPlugins: gb,
      disallowedElements: pb,
      components: mb,
      children: e
    }
  ) });
}
const xb = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function yb(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function al({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption shrink-0 text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function D2({ spec: e }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ u("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ g("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ u(H, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ g("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ u("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((t) => {
        const n = t.drawing;
        if (n) return /* @__PURE__ */ g("div", { children: [
          /* @__PURE__ */ g("dt", { className: "sr-only", children: [
            Me(t.name),
            " from drawing"
          ] }),
          /* @__PURE__ */ u("dd", { children: /* @__PURE__ */ g("details", { className: "group", children: [
            /* @__PURE__ */ g("summary", { className: "flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-control text-xs text-ink-soft hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", children: [
              /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 break-words", children: Me(t.name) }),
              /* @__PURE__ */ g("span", { className: "mono-value text-ink", children: [
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ g("span", { className: "mono-caption flex w-24 shrink-0 items-center justify-end gap-1 text-accent-ink", children: [
                "Page ",
                n.page,
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "-rotate-90 group-open:rotate-0", children: /* @__PURE__ */ u(H, { name: "chevron-down" }) })
              ] })
            ] }),
            /* @__PURE__ */ g("figure", { className: "flex flex-col gap-1.5 py-1", children: [
              n.preview && /* @__PURE__ */ u(
                "img",
                {
                  className: "max-h-40 w-full rounded-control border border-line-soft bg-white object-contain",
                  src: `data:image/jpeg;base64,${n.preview}`,
                  alt: `Drawing detail on page ${n.page}, ${n.leader} leader`
                }
              ),
              /* @__PURE__ */ g("figcaption", { className: "text-xs leading-4 text-ink-soft", children: [
                Me(n.view),
                " view · ",
                n.label,
                n.hidden ? " · Hidden edge" : ""
              ] })
            ] })
          ] }) })
        ] }, t.name);
        const i = yb(t);
        return /* @__PURE__ */ g(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: t.provisional ? `${t.how} · a best guess until it is measured` : t.how,
            children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Me(t.name) }),
              /* @__PURE__ */ g("dd", { className: "mono-value text-ink", children: [
                t.provisional ? "~" : "",
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ u("dd", { className: i === "measured" ? "mono-caption w-24 shrink-0 text-right text-accent-ink [letter-spacing:0.06em]" : "mono-caption w-24 shrink-0 text-right text-muted [letter-spacing:0.06em]", children: xb[i] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(al, { children: "Done when" }),
        /* @__PURE__ */ u("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ u("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(al, { children: `${e.params.length} slider${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ u("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ u("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: Me(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function bb(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function L2({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: o
}) {
  const s = e.stale_parts ?? [], a = t ? s.filter((d) => t.includes(d)) : s, l = bb(e), c = e.provisional && n;
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ g("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ u(H, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ u("span", { className: "mono-caption text-warn [letter-spacing:0.1em]", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ g("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Me(e.name) }),
        l ? /* @__PURE__ */ g("span", { className: "mono-value text-muted line-through", children: [
          e.previous_value_mm,
          " mm"
        ] }) : null,
        /* @__PURE__ */ g("span", { className: "mono-value text-ink", children: [
          e.value_mm,
          " mm"
        ] })
      ] }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: e.how }),
      c || i ? /* @__PURE__ */ g("div", { className: "mt-0.5 flex items-center gap-1.5", children: [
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
      a.length > 0 ? /* @__PURE__ */ g("div", { className: "mt-1 flex items-center gap-2 rounded-[6px] bg-warn-wash px-2.5 py-1.5", children: [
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
const vb = {
  accent: "bg-accent text-white hover:bg-accent-hover",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, wb = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, ve = cs(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: o, children: s, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ g(
    "button",
    {
      ref: c,
      type: a,
      className: I(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
        vb[t],
        wb[n],
        i && "pl-2.5",
        r && "pr-2.5",
        o
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ u(H, { name: i }) : null,
        s,
        r ? /* @__PURE__ */ u(H, { name: r }) : null
      ]
    }
  );
});
function $i({
  icon: e,
  label: t,
  active: n = !1,
  className: i,
  ...r
}) {
  return /* @__PURE__ */ g(
    "button",
    {
      type: "button",
      "aria-label": t,
      title: t,
      className: I(
        "chrome relative inline-flex size-7 shrink-0 items-center justify-center rounded-[4px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:opacity-40",
        n ? "bg-accent-wash text-accent-ink" : "text-ink-soft hover:bg-raised hover:text-ink",
        i
      ),
      ...r,
      children: [
        /* @__PURE__ */ u(H, { name: e }),
        /* @__PURE__ */ u("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const kb = le.out;
function Zr({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  className: r
}) {
  const o = Fe(), s = ue(), a = V([]), [l, c] = R(null), d = e.findIndex((x) => x.value === n), f = d < 0 && n ? 0 : d, h = l ?? Math.max(f, 0), p = (x) => {
    const y = (x + e.length) % e.length;
    a.current[y]?.focus();
  }, m = (x) => {
    x !== n && (ft("toggle"), i(x));
  };
  return /* @__PURE__ */ u(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (x) => {
        x.currentTarget.contains(x.relatedTarget) || c(null);
      },
      className: I(
        "chrome grid auto-cols-fr grid-flow-col gap-px rounded-[3px] border border-line bg-raised p-[2px]",
        r
      ),
      children: e.map((x, y) => /* @__PURE__ */ g(
        "button",
        {
          ref: (b) => {
            a.current[y] = b;
          },
          type: "button",
          role: "radio",
          "aria-checked": y === f,
          tabIndex: y === h ? 0 : -1,
          onFocus: () => c(y),
          onClick: () => m(x.value),
          onKeyDown: (b) => {
            if (b.key === "ArrowRight" || b.key === "ArrowDown") p(y + 1);
            else if (b.key === "ArrowLeft" || b.key === "ArrowUp") p(y - 1);
            else if (b.key === "Home") p(0);
            else if (b.key === "End") p(e.length - 1);
            else if (b.key === "Enter" || b.key === " ") m(x.value);
            else return;
            b.preventDefault();
          },
          className: I(
            "mono-label relative flex h-6 items-center justify-center rounded-[3px] px-2.5 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            y === f ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            y === f ? /* @__PURE__ */ u(
              K.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: s ? 0 : Q.settle, ease: kb },
                className: "absolute inset-0 rounded-[3px] bg-ground"
              }
            ) : null,
            /* @__PURE__ */ u("span", { className: "relative", children: x.label })
          ]
        },
        x.value
      ))
    }
  );
}
const Nb = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], Tb = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function R2(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function V2({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, o] = R(""), [s, a] = R(null), [l, c] = R(""), [d, f] = R(null), [h, p] = R(null), m = e.filter((P) => P.state !== "open"), x = e.find((P) => P.state === "open"), [y, b] = R(x?.id);
  if (x && y !== x.id && (b(x.id), o(""), f(null)), !x) return null;
  const N = s ?? x.unit, v = h === x.id || !!i, S = async (P) => {
    if (!(!t || v)) {
      p(x.id), f(null);
      try {
        await t(x, P);
      } catch (C) {
        f(C instanceof Error ? C.message : String(C));
      } finally {
        p(null);
      }
    }
  }, M = (P) => {
    P.preventDefault(), r.trim() && S({ size: r.trim(), unit: N, how: l || void 0 });
  };
  return /* @__PURE__ */ g("section", { "aria-label": `Size needed: ${Me(x.name)}`, className: "flex flex-col gap-3", children: [
    m.length > 0 ? /* @__PURE__ */ u("dl", { className: "flex flex-col gap-1.5", children: m.map((P) => /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: Me(P.name) }),
      /* @__PURE__ */ g("dd", { className: "mono-value text-ink", children: [
        P.state === "guessed" ? "~" : "",
        P.value_mm,
        " mm"
      ] })
    ] }, P.id)) }) : null,
    /* @__PURE__ */ g("form", { onSubmit: M, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ u("span", { className: "mono-label truncate text-ink", children: Me(x.name) }),
        /* @__PURE__ */ g("span", { className: "flex shrink-0 items-center gap-2.5", children: [
          e.length > 1 ? /* @__PURE__ */ g("span", { className: "mono-caption text-muted", children: [
            m.length + 1,
            " of ",
            e.length
          ] }) : null,
          t ? /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              "aria-label": `Skip ${Me(x.name)}`,
              disabled: v,
              onClick: () => {
                S({ skip: !0 });
              },
              className: "mono-caption rounded-[2px] text-ink-soft underline decoration-line underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50",
              children: "Skip"
            }
          ) : null
        ] })
      ] }),
      /* @__PURE__ */ g("div", { className: "flex flex-col gap-3 p-3", children: [
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-[3px]", children: [
          x.diagram ? /* @__PURE__ */ u("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${x.diagram}`, alt: `Where to measure ${Me(x.name)}` }) : null,
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: x.measure }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: x.why })
        ] }),
        t ? /* @__PURE__ */ g(X, { children: [
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ g("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ u(
                "input",
                {
                  "aria-label": `${Me(x.name)} in ${N === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": d ? !0 : void 0,
                  "aria-describedby": d ? `${x.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: N === "in" ? "5/16" : "0",
                  maxLength: 40,
                  value: r,
                  onChange: (P) => {
                    o(P.target.value), f(null);
                  },
                  className: I(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    d ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ u(Zr, { label: "Unit", options: Nb, value: N, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ u("p", { id: `${x.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ u(Zr, { label: "Measured with", options: Tb, value: l, onValueChange: c }),
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ u(ve, { type: "submit", variant: "accent", size: "md", disabled: v || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ g("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ g(ve, { className: "grow whitespace-nowrap", disabled: v, onClick: () => {
                S({ guess: !0 });
              }, children: [
                "I don't know, use ",
                x.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ u(ve, { className: "grow whitespace-nowrap", disabled: v, onClick: () => n(x), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, x.id)
  ] });
}
function ll(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function Sb(e, t, n) {
  const i = new AbortController(), r = { passive: !1, signal: i.signal };
  let o = null, s = null, a = null;
  function l(h, p) {
    (h.x !== p.x || h.y !== p.y) && t.pan(p.x - h.x, p.y - h.y);
    const m = p.span / h.span;
    m > 0 && Number.isFinite(m) && m !== 1 && t.pinchAt(p.x, p.y, m);
  }
  function c(h) {
    const { start: p, points: m } = h.detail;
    if (!m) {
      a && (t.enabled = !0), a = null;
      return;
    }
    if (!p && !a) return;
    const [x, y] = m.map(([N, v]) => ({ clientX: N * innerWidth, clientY: v * innerHeight }));
    if (p) {
      if (![x, y].every((N) => document.elementFromPoint(N.clientX, N.clientY) === e)) return;
      s = o = null, t.enabled = !1, t.stopMotion(), n();
    }
    const b = ll(x, y);
    a && !p && l(a, b), a = b;
  }
  window.addEventListener("nurb-touch", c, r);
  function d(h) {
    if (!t.enabled || t.hasTouchPair()) return;
    const p = h.targetTouches;
    if (p.length !== 2) {
      o = null;
      return;
    }
    h.preventDefault(), n();
    const m = ll(p[0], p[1]);
    o && h.type === "touchmove" && l(o, m), o = m;
  }
  function f(h) {
    if (h.preventDefault(), n(), !t.enabled || t.hasTouchPair()) {
      s = null;
      return;
    }
    const { clientX: p, clientY: m, scale: x } = h, y = { x: p, y: m, span: x };
    h.type === "gesturechange" && s && !o && l(s, y), s = h.type === "gestureend" ? null : y;
  }
  for (const h of ["touchstart", "touchmove", "touchend", "touchcancel"])
    e.addEventListener(h, d, r);
  for (const h of ["gesturestart", "gesturechange", "gestureend"])
    e.addEventListener(h, f, r);
  return () => i.abort();
}
const cl = new se(0, 1, 0);
class Cb extends Lf {
  constructor() {
    super(...arguments), this.zoomToCursor = !0, this.free = !1;
  }
  // WebKit gestures bypass Three's wheel and pointer handlers, which normally set the zoom ray.
  pinchAt(t, n, i) {
    this._updateZoomParameters(t, n), this.dollyOut(i);
  }
  hasTouchPair() {
    return this._pointers.length >= 2;
  }
  stopMotion() {
    this._sphericalDelta.set(0, 0, 0), this._panOffset.set(0, 0, 0), this._scale = 1;
  }
  setFree(t) {
    this.stopMotion(), this.free = t, this.enableDamping = !0, this.dampingFactor = t ? 0.22 : 0.0533, t || this.object.up.set(0, 0, 1), this.update();
  }
  update(t) {
    this._quat.setFromUnitVectors(this.object.up, cl), this._quatInverse.copy(this._quat).invert();
    const n = super.update(t);
    return this.free && this.object.up.copy(cl).applyQuaternion(this.object.quaternion), n;
  }
}
const Ab = le.out;
function Oi({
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
  const [p, m] = R(!1), [x, y] = R(""), [b, N] = R(), v = V(null), S = V(null), M = V(null), P = Fe(), C = V(f);
  C.current = f, U(() => {
    C.current?.(p), p || y("");
  }, [p]);
  const T = x.trim().toLowerCase(), E = T ? t.filter((w) => typeof w.label == "string" && w.label.toLowerCase().includes(T)) : t;
  return Lt(() => {
    if (!p || !l) return;
    const w = M.current?.getBoundingClientRect();
    w && N({
      position: "fixed",
      ...i ? { bottom: window.innerHeight - w.top + 4 } : { top: w.bottom + 4 },
      ...n === "right" ? { right: window.innerWidth - w.right } : { left: w.left }
    });
  }, [p, l, n, i]), U(() => {
    if (!p) return;
    const w = (G) => {
      const B = G.target;
      !v.current?.contains(B) && !S.current?.contains(B) && m(!1);
    }, W = (G) => {
      G.key === "Escape" && (m(!1), M.current?.focus());
    };
    return document.addEventListener("pointerdown", w), document.addEventListener("keydown", W), () => {
      document.removeEventListener("pointerdown", w), document.removeEventListener("keydown", W);
    };
  }, [p]), /* @__PURE__ */ g("div", { ref: v, className: I("relative", r), children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: M,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": p,
        "aria-controls": P,
        disabled: c,
        onClick: (w) => {
          w.preventDefault(), w.stopPropagation(), m((W) => !W);
        },
        onKeyDown: (w) => {
          w.stopPropagation(), w.key === "Escape" && m(!1);
        },
        className: I(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (s ? "rounded-full" : "size-5"),
          !s && (p ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: s ? s(p) : /* @__PURE__ */ u(H, { name: "dots" })
      }
    ),
    Md(
      l,
      /* @__PURE__ */ u(Te, { children: p ? /* @__PURE__ */ g(
        Ad,
        {
          id: P,
          ref: S,
          style: l ? b ?? { position: "fixed", top: 0, left: 0, visibility: "hidden" } : void 0,
          className: I(
            "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
            // A sticky find field sits flush with the top, so nothing scrolls past above it.
            h ? a ? null : "pb-1" : a ? "pt-1" : "py-1",
            !l && (i ? "absolute bottom-full mb-1" : "absolute top-full mt-1"),
            !l && (n === "right" ? "right-0" : "left-0"),
            o
          ),
          children: [
            h ? /* @__PURE__ */ g("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ u(H, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ u(
                "input",
                {
                  ref: Mb,
                  value: x,
                  onChange: (w) => y(w.target.value),
                  onKeyDown: (w) => {
                    w.key === "Enter" && E[0] && (E[0].onSelect(), m(!1));
                  },
                  placeholder: h,
                  "aria-label": h,
                  className: "mono-id min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            h && E.length === 0 ? /* @__PURE__ */ u("div", { className: "mono-id flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ u(
              Cd,
              {
                items: E,
                onPick: (w) => {
                  w.onSelect(), w.keepOpen || m(!1);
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
function Sd() {
  const [e, t] = R(null), [n, i] = R(), r = V(null), o = Fe();
  Lt(() => {
    if (!e || !r.current) return;
    const { width: l, height: c } = r.current.getBoundingClientRect();
    i({
      position: "fixed",
      left: Math.max(8, Math.min(e.x, window.innerWidth - l - 8)),
      top: Math.max(8, Math.min(e.y, window.innerHeight - c - 8))
    });
  }, [e]), U(() => {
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
  }, a = Md(
    !0,
    /* @__PURE__ */ u(Te, { children: e ? /* @__PURE__ */ u(
      Ad,
      {
        id: o,
        ref: r,
        style: n,
        className: "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ u(
          Cd,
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
function Cd({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ u(X, { children: e.map((i, r) => /* @__PURE__ */ g(ls, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ g(X, { children: [
      r > 0 ? /* @__PURE__ */ u("div", { className: "my-1 border-t border-line-soft", role: "separator" }) : null,
      /* @__PURE__ */ u("div", { className: "flex h-6 items-center px-3 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: i.section })
    ] }) : null,
    /* @__PURE__ */ g(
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
        className: I(
          "chrome mono-id flex h-7 w-full items-center gap-2 px-3 text-left transition-colors focus-visible:bg-raised focus-visible:outline-none disabled:text-faint disabled:hover:bg-transparent",
          i.separated && "mt-1 border-t border-line-soft pt-px",
          i.tone === "danger" ? "text-fail hover:bg-fail-wash" : i.checked ? "text-ink hover:bg-raised" : "text-ink-soft hover:bg-raised hover:text-ink"
        ),
        children: [
          n ? /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ u(H, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ u(H, { name: i.icon }) : null,
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ u("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function Ad({
  id: e,
  ref: t,
  style: n,
  className: i,
  children: r
}) {
  const o = n0();
  return /* @__PURE__ */ u(
    K.div,
    {
      id: e,
      ref: t,
      role: o ? "menu" : "presentation",
      "aria-hidden": o ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: Q.tick, ease: Ab },
      style: n,
      className: i,
      children: r
    }
  );
}
function Mb(e) {
  e?.focus({ preventScroll: !0 });
}
function Md(e, t) {
  return e && typeof document < "u" ? Yl(t, document.body) : t;
}
const ke = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, Pd = Object.keys(ke);
function $t(e, t, n, i) {
  const r = Array.from({ length: 9 }, (o, s) => {
    const a = s % 3 - 1, l = 1 - Math.floor(s / 3), c = ke[e].map((f, h) => f + a * n[h] + l * i[h]), d = Pd.filter((f) => ke[f].some((h, p) => h && h === c[p])).join(" ");
    return { direction: c, label: d, center: s === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const Pb = [
  $t("Front", "rotateY(0deg)", ke.Right, ke.Top),
  $t("Right", "rotateY(90deg)", ke.Back, ke.Top),
  $t("Back", "rotateY(180deg)", ke.Left, ke.Top),
  $t("Left", "rotateY(-90deg)", ke.Front, ke.Top),
  $t("Top", "rotateX(90deg)", ke.Right, ke.Back),
  $t("Bottom", "rotateX(-90deg)", ke.Right, ke.Front)
];
function Eb(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function Db({ cube: e, snap: t, free: n }) {
  const [i, r] = R("");
  return /* @__PURE__ */ g(
    "div",
    {
      className: "pointer-events-auto flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (o) => o.stopPropagation(),
      onPointerUp: (o) => o.stopPropagation(),
      onPointerMove: (o) => o.stopPropagation(),
      children: [
        /* @__PURE__ */ u("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ u("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: Pb.map(({ name: o, rotation: s, cells: a }) => /* @__PURE__ */ u(
          "div",
          {
            className: "absolute inset-0 grid grid-cols-[12px_1fr_12px] grid-rows-[12px_1fr_12px] bg-ground ring-1 ring-inset ring-panel-edge",
            style: { transform: `${s} translateZ(28px)`, backfaceVisibility: "hidden" },
            children: a.map(({ label: l, direction: c, center: d }) => /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                tabIndex: -1,
                "aria-label": `${l} view`,
                title: `${l} view`,
                className: `pointer-events-auto flex min-w-0 cursor-pointer items-center justify-center group-hover:ring-1 group-hover:ring-inset group-hover:ring-panel-edge/40 ${i === l ? "bg-accent text-white" : ""}`,
                onPointerEnter: () => r(l),
                onPointerLeave: () => r(""),
                onClick: () => {
                  r(""), t(c);
                },
                children: d && /* @__PURE__ */ u("span", { className: "pointer-events-none block font-mono text-[10px] font-semibold uppercase", children: o })
              },
              l
            ))
          },
          o
        )) }) }),
        /* @__PURE__ */ g("div", { className: "flex items-center rounded-[4px] border border-line bg-ground", children: [
          /* @__PURE__ */ u("button", { type: "button", className: "btn-label h-6 px-2 hover:text-ink", title: "Reset camera", onClick: () => t("home"), children: "Home" }),
          /* @__PURE__ */ u(
            Oi,
            {
              label: "Camera views",
              align: "left",
              above: !0,
              trigger: () => /* @__PURE__ */ u(H, { name: "chevron-up" }),
              triggerClassName: "size-6 border-l border-line",
              items: [
                ...Pd.map((o) => ({ label: o, onSelect: () => t(ke[o]) })),
                ...n ? [
                  { label: "Rotate left 90°", separated: !0, onSelect: () => t("counterclockwise") },
                  { label: "Rotate right 90°", onSelect: () => t("clockwise") }
                ] : []
              ]
            }
          )
        ] })
      ]
    }
  );
}
const Se = {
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
  // and an O-ring's black rubber. A bulb is warm glass, drawn see-through.
  brass: 10120994,
  steel: 4146252,
  rubber: 1842465,
  bulb: 15777109
}, Jr = () => Jl() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: Se.stage, gridMinor: Se.gridMinor, gridMajor: Se.gridMajor, gridBorder: Se.gridBorder }, Lb = { fail: 0.4, warn: 0.38 }, Rb = 0.62, ul = 25, Ed = (e, t) => e === "fail" ? t.fail : t.warn;
function Vb() {
  const e = new pf(16777215, 6);
  e.position.set(0.4, -0.9, 2.9);
  const t = new mf(16777215, Se.gridMajor, 1);
  return t.position.set(0, 0, 1), [t, e];
}
const Kn = (e, t) => {
  const n = new Pn();
  return n.setAttribute("position", new En(new Float32Array(e), 3)), new Pt(n, t);
};
function Fb([e, t], n = 10) {
  const i = e / 2, r = t / 2, o = n > 0 ? n : 10, s = o * 5, a = [], l = [];
  for (let p = o; p < i; p += o)
    (p % s === 0 ? l : a).push(p, -r, 0, p, r, 0, -p, -r, 0, -p, r, 0);
  for (let p = o; p < r; p += o)
    (p % s === 0 ? l : a).push(-i, p, 0, i, p, 0, -i, -p, 0, i, -p, 0);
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
  ], f = Jr(), h = new Zt();
  return h.add(
    Kn(a, new Ke({ color: f.gridMinor })),
    Kn(l, new Ke({ color: f.gridMajor })),
    Kn(d, new Ke({ color: f.gridBorder })),
    Kn(c, new Ke({ color: Se.accent, transparent: !0, opacity: 0.35 }))
  ), h;
}
const Yn = 1.2;
function Ib(e) {
  const t = new Qe(
    new Tf(1, Yn, Yn),
    new dt({ color: Se.accent, transparent: !0, opacity: 0.9 })
  );
  return t.position.set(0, -e / 2 + Yn * 2, Yn / 2), t;
}
const Dd = (e) => {
  const t = e.getSize(new se());
  return Math.max(t.x, t.y, t.z) || 10;
};
function Ld(e, t, n) {
  const i = n.getCenter(new se()), r = Dd(n), o = r / (2 * Math.tan(e.fov * Math.PI / 180 / 2)) * 2.1, s = [0.7, -0.75, 0.6];
  e.up.set(0, 0, 1), e.position.set(i.x + o * s[0], i.y + o * s[1], i.z + o * s[2]), t.target.copy(i), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function Rd(e, t, n) {
  const i = Dd(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function Vd(e, t) {
  return e.updateMatrixWorld(), new bf().setFromProjectionMatrix(
    new vf().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const $b = /^color-([0-9a-f]{6})-/, Ob = /^piece-\d+-1$/, Bb = /^hardware-(brass|steel|rubber|bulb)$/, uo = (e) => Bb.test(e), Mn = (e) => e === "context" || uo(e);
function jb(e) {
  const t = $b.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const zb = 0.4, dl = (e) => {
  const t = e >> 16 & 255, n = e >> 8 & 255, i = e & 255;
  return Math.round(t * 0.5) << 16 | Math.round(n * 0.5) << 8 | Math.round(i * 0.5);
};
function _b(e, t, n) {
  const i = [];
  e.traverse((o) => {
    o.isMesh && i.push(o);
  });
  const r = new Zt();
  for (const o of i) {
    const s = o.geometry;
    s.attributes.normal || s.computeVertexNormals();
    const a = new us({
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
    const l = new Qe(s, a);
    for (const h of [].concat(o.material)) h.dispose();
    const [c, d, f] = (o.name || o.parent?.name || "").split("@");
    if (l.name = c, f !== void 0 && (l.userData.piece = { part: d, index: Number(f) }), uo(l.name)) {
      const h = l.name === "hardware-bulb", p = l.name === "hardware-brass" ? n.brass : l.name === "hardware-rubber" ? n.rubber : h ? n.bulb : n.steel;
      a.color.setHex(p), a.roughness = l.name === "hardware-rubber" ? 0.8 : 0.45, h && (a.transparent = !0, a.opacity = 0.45, a.depthWrite = !1, a.emissive.setHex(n.bulb), a.emissiveIntensity = 0.4), l.add(
        new Pt(
          new yr(s, ul),
          new Ke({ color: dl(p), transparent: !0, opacity: es, clippingPlanes: [t] })
        )
      );
      const m = new Qe(
        s,
        new dt({ color: p, transparent: !0, opacity: 0.35, depthFunc: yf, depthWrite: !1, clippingPlanes: [t] })
      );
      m.renderOrder = 2, l.add(m);
    } else if (l.name === "context")
      a.color.setHex(n.context), a.transparent = !0, a.opacity = 0.3;
    else {
      const h = jb(l.name);
      if (l.name === "text" && a.color.setHex(n.text), Ob.test(l.name) && a.color.setHex(n.pieceAlt), h !== null && a.color.setHex(h).multiplyScalar(zb), o.userData.sculpted) {
        r.add(l);
        continue;
      }
      const p = new Pt(
        new yr(s, ul),
        new Ke({
          color: h !== null ? dl(h) : l.name === "text" ? n.textEdge : n.edge,
          transparent: !0,
          opacity: es,
          clippingPlanes: [t]
        })
      );
      l.add(p);
    }
    r.add(l);
  }
  return r;
}
const fo = (e) => e.children.filter((t) => t.isMesh && t.userData.piece);
function Ub(e) {
  return new Set(fo(e).map((t) => t.userData.piece.index)).size;
}
const Wb = 0.06, Hb = 0.25, Xn = 1e-3;
function Gb(e, t) {
  const n = /* @__PURE__ */ new Map(), i = new se();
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
const qb = (e, t) => e.lo[0] < t.hi[0] - Xn && t.lo[0] < e.hi[0] - Xn && e.lo[1] < t.hi[1] - Xn && t.lo[1] < e.hi[1] - Xn, fl = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function Fd(e, t, n = [0, 0, 1]) {
  const i = fo(e), r = new se(...n).normalize(), o = new se().crossVectors(r, Math.abs(r.z) < 0.9 ? new se(0, 0, 1) : new se(1, 0, 0)).normalize(), s = [o, new se().crossVectors(r, o), r], a = Gb(i, s), l = [...a.values()], c = [0, 1, 2].map((x) => Math.min(...l.map((y) => y.lo[x]))), d = [0, 1, 2].map((x) => Math.max(...l.map((y) => y.hi[x]))), f = Wb * Math.hypot(d[0] - c[0], d[1] - c[1], d[2] - c[2]), h = [...a].sort(
    ([x, y], [b, N]) => y.lo[2] - N.lo[2] || fl(N) - fl(y) || x - b
  ), p = /* @__PURE__ */ new Map();
  for (const [x, y] of h) {
    let b = 0;
    for (const [N, v] of p) {
      const S = a.get(N);
      qb(y, S) && (b = Math.max(b, S.hi[2] + v + f - y.lo[2]));
    }
    p.set(x, b);
  }
  const m = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
  for (const x of i) {
    const y = x.userData.piece.index, b = a.get(y), N = [0, 1].map((v) => ((b.lo[v] + b.hi[v]) / 2 - m[v]) * Hb);
    x.position.copy(s[0]).multiplyScalar(N[0]).addScaledVector(s[1], N[1]).addScaledVector(r, p.get(y)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function hl(e, t, n, i) {
  return t.intersectObjects(ho(e), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece?.part || null;
}
const Kb = 5592405, es = 0.35, Yb = 1;
function Xb(e, t) {
  for (const n of fo(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? Kb : 0);
    for (const r of n.children) r.material.opacity = i ? Yb : es;
  }
}
const ho = (e) => e.children.filter((t) => t.isMesh && !Mn(t.name) && t.name !== "target");
function Qb(e) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const t = new Jt();
  for (const s of e.children) s.name !== "target" && t.expandByObject(s);
  const n = new Jt();
  for (const s of ho(e)) n.expandByObject(s);
  n.isEmpty() && n.copy(t);
  const i = n.getCenter(new se()), r = new se(-i.x, -i.y, -n.min.z), o = e.parent ? e.parent.getWorldQuaternion(new bo()) : new bo();
  return e.position.copy(r).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), t.translate(r);
}
function Id(e) {
  const t = new Jt();
  for (const n of ho(e)) t.expandByObject(n);
  return t;
}
const pl = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: kf
};
function Zb(e, t) {
  const n = new dt({
    ...pl,
    clippingPlanes: [t],
    side: wf,
    stencilFail: zi,
    stencilZFail: zi,
    stencilZPass: zi
  }), i = new dt({
    ...pl,
    clippingPlanes: [t],
    side: Nf,
    stencilFail: _i,
    stencilZFail: _i,
    stencilZPass: _i
  });
  return [n, i].map((r) => {
    const o = new Qe(e.geometry, r);
    return o.matrixAutoUpdate = !1, o.matrix = e.matrixWorld, o.renderOrder = 1, o;
  });
}
function Jb() {
  const e = new Qe(
    new gf(1, 1),
    new us({
      // Violet, because the cap is the one surface that is not part material and must not
      // impersonate a signal: amber is a warn, red a fail, orange the part itself.
      color: Se.cap,
      metalness: 0,
      roughness: 0.85,
      side: ds,
      stencilWrite: !0,
      stencilRef: 0,
      stencilFunc: xf,
      stencilFail: ji,
      stencilZFail: ji,
      stencilZPass: ji
    })
  );
  return e.renderOrder = 1.1, e.visible = !1, e.onAfterRender = (t) => t.clearStencil(), e;
}
function ev(e, t, n, i) {
  const r = new Pn();
  r.setAttribute("position", new En(new Float32Array(e), 3));
  const o = new dt({
    color: Ed(t, i),
    transparent: !0,
    opacity: Lb[t],
    side: ds,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n]
  });
  return new Qe(r, o);
}
function tv(e, t, n) {
  const i = new Pn();
  i.setAttribute("position", new En(new Float32Array(e), 3));
  const r = new Pt(
    new yr(i, 1),
    new Ke({ color: n.accent, depthTest: !1, clippingPlanes: [t] })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function nv(e, t, n, i, r) {
  const o = [];
  for (let f = 0; f + 5 < e.length; f += 3) o.push(...e.slice(f, f + 6));
  const s = new Pn();
  s.setAttribute("position", new En(new Float32Array(o), 3));
  const a = new Zt(), l = new Pt(s, new Ke({ color: r.sharp, clippingPlanes: [i] })), c = new Pt(
    s,
    new Ke({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i] })
  );
  c.renderOrder = 997;
  const d = new Qe(new fs(1, 12, 8), new dt({ color: r.sharp, depthTest: !1, depthWrite: !1 }));
  return d.position.set(t[0], t[1], t[2]), d.scale.setScalar(n * 0.8), d.renderOrder = 999, a.add(l, c, d), a;
}
function iv(e, t, n, i) {
  const r = new Zt();
  if (e.length === 0) return r;
  const o = new fs(1, 12, 8), s = new dt({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] });
  for (const a of e) {
    const l = new Qe(o, s);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new Pn();
    c.setAttribute("position", new En(new Float32Array([...a, ...l]), 3));
    const d = new Pt(
      c,
      new Ke({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] })
    );
    d.renderOrder = 998, r.add(d);
  }
  return r;
}
function rv(e, t, n, i) {
  const r = new dt({ color: Ed(t, i), depthTest: !1, depthWrite: !1 }), o = new Qe(new fs(1, 12, 8), r);
  return o.position.set(e[0], e[1], e[2]), o.scale.setScalar(n), o.renderOrder = 999, o;
}
const sv = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function Ae(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), sv(n.material));
  });
}
const ts = 1e6, ov = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, ml = 10, av = 42, lv = 4e3, gl = Math.PI / 12, xl = 1.8, cv = 2, yl = 0.9, uv = 320, po = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function ns(e, t) {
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
const bl = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, vl = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function dv(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((p) => requestAnimationFrame(() => p())), o = n.unschedule ?? ((p) => cancelAnimationFrame(p)), s = t ? bl(t) : [], a = e ? bl(e) : [];
  for (const p of s)
    p.material.transparent = !0, p.material.opacity = 0;
  for (const p of a)
    p.material.transparent = !0, p.material.depthWrite = !1;
  const l = i(), c = Math.max(1, n.seconds * 1e3);
  let d = 0, f = !0;
  const h = () => {
    if (d = 0, !f) return;
    const p = Math.min(1, (i() - l) / c);
    for (const m of s) m.material.opacity = m.opacity * p;
    for (const m of a) m.material.opacity = m.opacity * (1 - p);
    if (n.render(), p < 1) {
      d = r(h);
      return;
    }
    f = !1, vl(s), n.onDone();
  };
  return d = r(h), () => {
    f && (f = !1, d && o(d), vl(s));
  };
}
const fv = (e, t) => !e || !t ? e === t : e.up?.join() === t.up?.join() && e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), hv = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function $d(e, t, n) {
  if (!e.controls) return !1;
  const i = new se().fromArray(t.position), r = new se().fromArray(t.target);
  if (!Rd(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.up.set(0, 0, 1), e.controls.free && t.up && e.camera.up.fromArray(t.up).normalize(), e.camera.position.copy(i), e.controls.target.copy(r);
  const o = n.getSize(new se()), s = Math.max(o.x, o.y, o.z) || 10;
  return e.camera.near = s / 100, e.camera.far = s * 100, e.camera.updateProjectionMatrix(), e.controls.update(), Vd(e.camera, n);
}
function pv(e, t) {
  return !e.controls || !Rd(e.camera.position, e.controls.target, t) ? !1 : Vd(e.camera, t);
}
function Ot(e, t) {
  e.plate && (e.scene.remove(e.plate), Ae(e.plate), e.plate = null);
  const n = e.floorGrid ? t ?? mv(e) : null;
  e.plateSize = n, n && (e.plate = Fb(n, e.pitch), e.scene.add(e.plate));
}
function mv(e) {
  if (!e.part) return null;
  const t = new Jt().setFromObject(e.part).getSize(new se()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function hr(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && Fd(e.part, e.explode, n), e.marks.visible = e.explode === 0, Bd(e), Od(e);
}
const gv = 1.1;
function mo(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new se(), added: 0 };
}
function Od(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, mo(e), e.explode) {
    const t = Id(e.part), n = t.getCenter(new se()).sub(e.box.getCenter(new se())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), o = (c) => c.getBoundingSphere(new Df()).radius / Math.sin(r) * gv, s = e.camera.position.clone().sub(e.controls.target), a = s.length(), l = Math.max(0, o(t) - Math.max(a, o(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(s.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function wl(e, t) {
  if (!e.part) return;
  mo(e), e.explode && Fd(e.part, 0), e.box = Qb(e.part), e.size = e.box.getSize(new se()).length(), e.quiet = !0, !(e.framed ? pv(e, e.box) : t && $d(e, t, e.box)) && e.controls && Ld(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0;
}
function kl(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), Ae(t.group));
}
function xv(e) {
  const t = e.controls;
  if (!t || po()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = e.camera.up.clone(), o = new se(0, 0, 1), s = performance.now(), a = Q.coast * 1e3;
  e.quiet = !0;
  const l = () => {
    e.nudgeRaf = 0;
    const c = Math.min(1, (performance.now() - s) / a);
    c >= 1 && (e.quiet = !1), e.camera.up.copy(r).applyAxisAngle(o, gl * ns(c, le.out)), e.camera.position.copy(i).applyAxisAngle(o, gl * ns(c, le.out)).add(n), t.update(), e.render(), c < 1 && (e.nudgeRaf = requestAnimationFrame(l));
  };
  e.nudgeRaf = requestAnimationFrame(l);
}
function is(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), Ae(e.purge), e.purge = null);
}
function yv(e) {
  if (!e.plate || !e.plateSize || po()) return !1;
  const [t, n] = e.plateSize, i = Ib(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, o = performance.now(), s = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - o) / 1e3, l = Math.max(1e-3, t * ns(a / xl, le.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - xl - cv;
    if (r.opacity = c <= 0 ? yl : yl * (1 - Math.min(1, c / Q.settle)), e.render(), c < Q.settle) {
      e.purgeRaf = requestAnimationFrame(s);
      return;
    }
    is(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(s), !0;
}
function Nl(e, t, n) {
  !t || n.current || (n.current = yv(e));
}
function hn(e) {
  for (const t of e.writers)
    e.scene.remove(t), t.material.dispose();
  e.writers = [];
}
function bv(e) {
  if (hn(e), !!e.part) {
    e.part.updateMatrixWorld(!0);
    for (const t of e.part.children)
      if (!(!t.isMesh || Mn(t.name) || t.name === "target"))
        for (const n of Zb(t, e.plane))
          n.visible = e.cutting, e.scene.add(n), e.writers.push(n);
  }
}
function an(e, t) {
  if (!t || t.hidden) {
    e.cutting = !1, e.cutHeld = !!t, t || (e.cutSign = 0), e.cap.visible = !1;
    for (const d of e.writers) d.visible = !1;
    e.plane.constant = ts, e.render();
    return;
  }
  if ((!(e.cutting || e.cutHeld) || e.cutAxis !== t.axis) && (e.cutAxis = t.axis, e.cutSign = 0), e.cutting = !0, e.cutHeld = !1, !e.part) {
    e.cap.visible = !1, e.plane.constant = ts, e.render();
    return;
  }
  e.writers.length || bv(e);
  const n = Id(e.part), i = t.axis, r = n.min[i], o = n.max[i];
  e.cutSign || (e.cutSign = e.camera.position[i] >= (r + o) / 2 ? 1 : -1);
  const s = e.cutSign === 1 ? t.t : 1 - t.t, a = r + (o - r) * (0.02 + 0.96 * s), l = ov[i];
  e.plane.normal.set(-e.cutSign * l[0], -e.cutSign * l[1], -e.cutSign * l[2]), e.plane.constant = e.cutSign * a, e.cap.visible = !0;
  for (const d of e.writers) d.visible = !0;
  const c = n.getSize(new se()).length();
  e.cap.scale.set(c, c, 1), e.plane.projectPoint(n.getCenter(new se()), e.cap.position), e.cap.lookAt(
    e.cap.position.x - e.plane.normal.x,
    e.cap.position.y - e.plane.normal.y,
    e.cap.position.z - e.plane.normal.z
  ), e.render();
}
function ln(e, t, n, i, r) {
  for (const a of e.marks.children) Ae(a);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const o = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((a, l) => {
    if (a.face && a.face.length) {
      const d = ev(a.face, a.severity, e.plane, Se);
      d.position.copy(o), d.userData.finding = l, l === n && (d.material.opacity = Rb, d.add(tv(a.face, e.plane, Se))), e.marks.add(d), e.glows.push(d);
    }
    if (!a.where) return;
    const c = rv(
      [a.where[0] + o.x, a.where[1] + o.y, a.where[2] + o.z],
      a.severity,
      s,
      Se
    );
    e.marks.add(c);
  });
  for (const a of i ?? []) {
    const l = nv(a.line, a.at, s, e.plane, Se);
    l.position.copy(o), e.marks.add(l);
  }
  if (r && r.length > 0) {
    const a = iv(r, s, e.plane, Se);
    a.position.copy(o), e.marks.add(a);
  }
  e.render();
}
function Tl(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function Bd(e) {
  const t = e.hardware && e.explode === 0;
  for (const n of e.part?.children ?? []) uo(n.name) && (n.visible = t);
}
function vv(e) {
  const t = new Jt();
  for (const n of e.children) {
    if (!n.isMesh || Mn(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const wv = 10;
function kv(e, t, n, i, r, o) {
  const s = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((S) => S !== s), l = t.min.toArray(), c = t.max.toArray(), d = (S) => {
    const M = e.localToWorld(new se(S[0], S[1], S[2])).project(i);
    return { x: (M.x + 1) / 2 * r, y: (1 - M.y) / 2 * o, z: M.z, world: e.localToWorld(new se(S[0], S[1], S[2])) };
  }, f = d([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let h = null;
  for (const S of [l, c])
    for (const M of [l, c]) {
      const P = (W) => {
        const G = [0, 0, 0];
        return G[s] = W[s], G[a[0]] = S[a[0]], G[a[1]] = M[a[1]], G;
      }, C = d(P(l)), T = d(P(c)), E = d(P(l.map((W, G) => (W + c[G]) / 2)));
      if (E.z > 1) continue;
      const w = n === "z" ? E.x : M === l ? -E.world.distanceTo(i.position) : -1 / 0;
      (!h || w > h.score) && (h = { a: C, b: T, mid: E, score: w });
    }
  if (!h) return null;
  const p = c[s] - l[s];
  let m = h.b.x - h.a.x, x = h.b.y - h.a.y;
  const y = Math.hypot(m, x);
  if (!p || y < 1) return null;
  m /= y, x /= y, (m < -0.2 || Math.abs(m) <= 0.2 && x > 0) && (m = -m, x = -x);
  let b = h.mid.x - f.x, N = h.mid.y - f.y;
  const v = Math.hypot(b, N) || 1;
  return b /= v, N /= v, {
    edge: [h.mid.x, h.mid.y],
    out: [b, N],
    dir: [m, x],
    pxPerMm: y / p
  };
}
function F2(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: o, sharpEdges: s, measure: a, bed: l, up: c, section: d, camera: f, settleKey: h, purge: p, explode: m, className: x } = e, [y, b] = R(!1), N = y || !!e.gridfinity, v = V(null), S = V(null), M = V(null), P = V(null), C = V(null), T = V(e);
  T.current = e;
  const E = V(!1), w = V([]), W = V([]), G = V(null), B = e.anchors ?? [], ee = e.sizes ?? [], j = [...B.map((k) => `${k.key}@${k.point.join(",")}`), ...ee.map((k) => `${k.key}@${k.axis}`)].join("|");
  Lt(() => {
    e.anchors?.length && M.current?.place();
  }, [e.anchors]), U(() => {
    M.current?.render();
  }, [j]), U(() => {
    const k = S.current;
    if (!k) return;
    const D = new Sf();
    D.background = new vo(Jr().stage);
    const O = new Cf(45, 1, 0.1, 1e4);
    O.up.set(0, 0, 1);
    const A = new Zt(), z = new Zt();
    A.add(z), D.add(A);
    for (const de of Vb()) D.add(de);
    const Z = Jb();
    D.add(Z);
    const L = {
      renderer: null,
      scene: D,
      camera: O,
      controls: null,
      plane: new Af(new se(0, 0, -1), ts),
      root: A,
      marks: z,
      cap: Z,
      part: null,
      fading: null,
      ghost: null,
      plate: null,
      floorGrid: e.floorGrid ?? !0,
      plateSize: null,
      pitch: ml,
      purge: null,
      writers: [],
      glows: [],
      explode: 0,
      hardware: !0,
      lit: null,
      pieces: 0,
      eased: { shift: new se(), added: 0 },
      box: new Jt(),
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
    M.current = L, k.__nurbViewer = L;
    const xe = document.createElement("canvas");
    xe.addEventListener("webglcontextrestored", (de) => {
      L.renderer?.getContext().isContextLost() ? de.stopImmediatePropagation() : L.render();
    });
    try {
      L.renderer = new Mf({ canvas: xe, antialias: !0, stencil: !0 });
    } catch {
      k.setAttribute("data-nogl", "");
    }
    const Ie = L.renderer?.domElement ?? null;
    let we;
    L.renderer && Ie && (L.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), L.renderer.localClippingEnabled = !0, Ie.className = "block h-full w-full", k.appendChild(Ie), L.controls = new Cb(O, Ie), we = Sb(Ie, L.controls, () => {
      P.current = null;
    }));
    const mt = () => {
      if (L.raf = 0, !L.renderer || !L.controls) return;
      const de = L.controls.update();
      de || L.controls.stopMotion(), L.renderer.render(D, O), v.current && Eb(v.current, O), L.place(), de && L.render();
    };
    L.place = () => {
      const de = L.part?.children.find((Be) => Be.isMesh && !Mn(Be.name));
      for (const [Be, We] of (T.current.anchors ?? []).entries()) {
        const re = w.current[Be];
        if (!re) continue;
        const Oe = de ? de.localToWorld(new se(...We.point)).project(O) : null;
        if (!Oe || Oe.z > 1 || L.explode || L.loaded !== L.generation) {
          re.style.visibility = "hidden";
          continue;
        }
        const gt = (Oe.x + 1) / 2 * L.lastW, xt = gt > L.lastW - uv;
        re.toggleAttribute("data-flip", xt), re.style.visibility = "visible";
        const yt = (1 - Oe.y) / 2 * L.lastH;
        if (We.keepVisible) {
          const Ft = gt - (xt ? re.offsetWidth : 0), It = Math.max(10, Math.min(Ft, L.lastW - re.offsetWidth - 10)), of = yt + re.offsetHeight + 24 < L.lastH, af = Ft === It ? 0 : of ? 20 : -re.offsetHeight - 10, yo = Math.max(12, Math.min(yt + af, L.lastH - re.offsetHeight - 10));
          re.style.setProperty("--pin-x", `${Ft - It}px`), re.style.setProperty("--pin-y", `${yt - yo}px`), re.style.transform = `translate(${It}px, ${yo}px)`;
        } else
          re.style.transform = `translate(${gt}px, ${yt}px)${xt ? " translateX(-100%)" : ""}`;
      }
      for (const [Be, We] of (T.current.sizes ?? []).entries()) {
        const re = W.current[Be];
        if (!re) continue;
        const Oe = de && L.localBox && !L.explode ? kv(de, L.localBox, We.axis, O, L.lastW, L.lastH) : null;
        if (!Oe) {
          re.style.visibility = "hidden";
          continue;
        }
        re.style.visibility = "visible", re.dataset.dx = String(Oe.dir[0]), re.dataset.dy = String(Oe.dir[1]), re.dataset.pxMm = String(Oe.pxPerMm);
        const [gt, xt] = Oe.out, yt = re.offsetWidth / 2, Ft = re.offsetHeight / 2, It = wv + Math.min(gt ? yt / Math.abs(gt) : 1 / 0, xt ? Ft / Math.abs(xt) : 1 / 0);
        re.style.transform = `translate(${Oe.edge[0] + gt * It - yt}px, ${Oe.edge[1] + xt * It - Ft}px)`;
      }
    }, L.render = () => {
      !L.renderer || L.raf || (L.raf = requestAnimationFrame(mt));
    };
    const ct = (de, Be) => {
      const We = Math.floor(de), re = Math.floor(Be);
      !We || !re || We === L.lastW && re === L.lastH || (L.lastW = We, L.lastH = re, L.renderer?.setSize(We, re, !1), O.aspect = We / re, O.updateProjectionMatrix(), L.render());
    }, Je = new ResizeObserver((de) => {
      const Be = de[de.length - 1].contentRect;
      ct(Be.width, Be.height);
    });
    Je.observe(k), ct(k.clientWidth, k.clientHeight);
    const ye = () => {
      L.render(), !L.quiet && (L.camTimer && clearTimeout(L.camTimer), L.camTimer = setTimeout(() => {
        const de = T.current.onCamera;
        !de || !L.controls || de({
          position: L.camera.position.toArray(),
          target: L.controls.target.toArray(),
          up: L.camera.up.toArray()
        });
      }, 250));
    };
    L.controls?.addEventListener("change", ye);
    const $e = new MutationObserver(() => {
      D.background = new vo(Jr().stage), L.plateSize && Ot(L, L.plateSize), L.render();
    });
    return $e.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      $e.disconnect(), Je.disconnect(), L.raf && cancelAnimationFrame(L.raf), L.nudgeRaf && cancelAnimationFrame(L.nudgeRaf), L.camTimer && clearTimeout(L.camTimer), L.generation++, L.targetGeneration++, L.controls?.removeEventListener("change", ye), we?.(), L.controls?.dispose(), hn(L), is(L);
      for (const de of z.children) Ae(de);
      kl(L), L.part && Ae(L.part), L.ghost && (L.ghost.geometry.dispose(), L.ghost.material.dispose()), L.plate && Ae(L.plate), Ae(Z), L.renderer?.setAnimationLoop(null), L.renderer?.forceContextLoss(), L.renderer?.dispose(), Ie?.remove(), delete k.__nurbViewer, M.current = null;
    };
  }, []), U(() => {
    const k = M.current;
    if (!k || !k.controls) return;
    const D = ++k.generation;
    kl(k);
    const O = () => {
      k.part && (k.root.remove(k.part), k.ghost && k.part.remove(k.ghost), Ae(k.part), k.part = null, k.localBox = null);
    };
    if (!t) {
      O(), $(k, null), k.pieces = 0, T.current.onPieces?.(0), Ot(k, T.current.bed), hn(k), ln(k, [], null, null), an(k, T.current.section);
      return;
    }
    new wo().loadAsync(t).then((A) => {
      if (D !== k.generation) {
        Ae(A.scene);
        return;
      }
      const z = _b(A.scene, k.plane, Se);
      if (k.loaded = D, !z.children.length) {
        O(), Ae(z), hn(k), ln(k, [], null, null), an(k, T.current.section);
        return;
      }
      const Z = k.part;
      Z && k.ghost && Z.remove(k.ghost), k.ghost && z.add(k.ghost), Tl(z, T.current.scenery ?? !0), k.hardware = T.current.hardware ?? !0, k.root.add(z), k.part = z, k.localBox = vv(z), $(k, null), k.pieces = Ub(z), wl(k, T.current.camera), hr(k, T.current.explode ?? 0, T.current.up), T.current.onPieces?.(k.pieces), Ot(k, T.current.bed), Nl(k, T.current.purge, E), C.current = T.current.camera ?? null, hn(k), an(k, T.current.section), ln(k, T.current.findings ?? [], T.current.highlight, T.current.sharpEdges, T.current.measure), Z && (T.current.instantSwap || po()) ? (k.root.remove(Z), Ae(Z)) : Z && (k.fading = {
        group: Z,
        cancel: dv(Z, z, {
          seconds: Q.settle,
          render: k.render,
          onDone: () => {
            k.fading = null, k.root.remove(Z), Ae(Z), k.render();
          }
        })
      }), k.render();
    }).catch((A) => {
      D === k.generation && console.warn(`ViewerIsland: could not load ${t}`, A);
    });
  }, [t]);
  const ie = (i ?? [0, 0, 0]).join(",");
  U(() => {
    const k = M.current;
    if (!k || !k.controls) return;
    const D = ++k.targetGeneration;
    if (k.ghost && (k.ghost.parent?.remove(k.ghost), k.ghost.geometry.dispose(), k.ghost.material.dispose(), k.ghost = null), !n) {
      k.render();
      return;
    }
    new wo().loadAsync(n).then((O) => {
      if (D !== k.targetGeneration) {
        Ae(O.scene);
        return;
      }
      const A = hv(O.scene);
      if (!A) return;
      A.attributes.normal || A.computeVertexNormals();
      const z = new Qe(
        A,
        new us({
          color: Se.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: ds,
          clippingPlanes: [k.plane]
        })
      );
      z.name = "target";
      const Z = ie.split(",").map(Number);
      z.position.set(Z[0], Z[1], Z[2]), k.ghost = z, k.part?.add(z), k.render();
    }).catch(() => {
    });
  }, [n, ie]), U(() => {
    const k = M.current;
    !k || k.loaded !== k.generation || ln(k, r ?? [], o, s, a);
  }, [r, o, s, a]), U(() => {
    const k = M.current;
    k && (Tl(k.part, e.scenery ?? !0), k.render());
  }, [e.scenery]), U(() => {
    const k = M.current;
    k && (k.hardware = e.hardware ?? !0, Bd(k), k.render());
  }, [e.hardware]), U(() => {
    const k = M.current;
    k && (k.floorGrid = e.floorGrid ?? !0, k.floorGrid || is(k), Ot(k, l), k.render());
  }, [l?.[0], l?.[1], !l, e.floorGrid]), U(() => {
    const k = M.current;
    k?.controls && (k.controls.setFree(!!e.freeOrbit), k.render());
  }, [e.freeOrbit]);
  const J = V(h);
  U(() => {
    const k = M.current, D = J.current;
    J.current = h, !(!k || h === void 0 || h === D) && xv(k);
  }, [h]), U(() => {
    const k = M.current;
    k && Nl(k, p, E);
  }, [p, l?.[0], l?.[1]]), U(() => {
    let k = null;
    const D = () => {
      b(!0), k && clearTimeout(k), k = setTimeout(() => b(!1), lv);
    };
    return window.addEventListener("nurb:gridfinity", D), () => {
      window.removeEventListener("nurb:gridfinity", D), k && clearTimeout(k);
    };
  }, []), U(() => {
    const k = M.current;
    k && (k.pitch = N ? av : ml, Ot(k, T.current.bed), k.render());
  }, [N]);
  const q = (c ?? [0, 0, 1]).join(",");
  U(() => {
    const k = M.current;
    if (!k) return;
    const D = new se(...q.split(",").map(Number)).normalize();
    k.root.quaternion.setFromUnitVectors(D, new se(0, 0, 1)), k.root.updateMatrixWorld(!0), k.part && (wl(k, T.current.camera), hr(k, k.explode, T.current.up), Ot(k, T.current.bed), an(k, T.current.section), ln(k, T.current.findings ?? [], T.current.highlight, T.current.sharpEdges, T.current.measure)), k.render();
  }, [q]), U(() => {
    const k = M.current;
    k && an(k, d);
  }, [d]), U(() => {
    const k = M.current;
    k && hr(k, m ?? 0, T.current.up);
  }, [m]);
  const F = !!e.onPick;
  U(() => {
    const k = M.current;
    k && F && $(k, null);
  }, [F]), U(() => {
    const k = M.current;
    if (!k || !k.part || !f || fv(f, C.current)) return;
    C.current = f, k.quiet = !0;
    const D = $d(k, f, k.box);
    k.quiet = !1, D && k.render();
  }, [f]);
  function Y(k) {
    const D = M.current;
    if (!(!D?.controls || !D.part)) {
      if (D.nudgeRaf && cancelAnimationFrame(D.nudgeRaf), D.nudgeRaf = 0, D.quiet = !1, D.controls.stopMotion(), mo(D), k === "home")
        Ld(D.camera, D.controls, D.box);
      else if (typeof k == "string") {
        const O = D.camera.position.clone().sub(D.controls.target).normalize();
        D.camera.up.applyAxisAngle(O, k === "clockwise" ? Math.PI / 2 : -Math.PI / 2), D.controls.update();
      } else {
        const O = D.camera.position.distanceTo(D.controls.target);
        D.box.getCenter(D.controls.target);
        const A = k[0] === 0 && k[1] === 0 ? k[2] : 0;
        D.camera.position.fromArray(k), A && !D.controls.free && (D.camera.position.y = -A * 1e-6), D.camera.position.setLength(O).add(D.controls.target), A && D.controls.free ? D.camera.up.set(0, A, 0) : D.camera.up.set(0, 0, 1), D.controls.update();
      }
      Od(D);
    }
  }
  const te = (k, D) => {
    const O = S.current?.getBoundingClientRect();
    if (!O?.width || !O.height) return null;
    const A = new Pf();
    return A.setFromCamera(
      new Ef((k.clientX - O.left) / O.width * 2 - 1, -((k.clientY - O.top) / O.height) * 2 + 1),
      D.camera
    ), A;
  }, $ = (k, D, O) => {
    const A = G.current, z = S.current?.getBoundingClientRect();
    A && z && D && O ? (A.textContent = `Open ${Me(D)}`, A.style.transform = `translate(${O.clientX - z.left + 14}px, ${O.clientY - z.top + 14}px)`, A.style.visibility = "visible") : A && (A.style.visibility = "hidden"), S.current && (S.current.style.cursor = D ? "pointer" : ""), !(D === k.lit || !k.part) && (k.lit = D, Xb(k.part, D), k.render());
  };
  return /* @__PURE__ */ g(
    "div",
    {
      ref: S,
      className: I("relative block h-full w-full", e.onPick && "cursor-crosshair", x),
      onPointerDown: (k) => {
        const D = k.isPrimary === !1 || M.current?.controls?.enabled === !1;
        P.current = D ? null : [k.clientX, k.clientY];
      },
      onPointerCancel: () => {
        P.current = null;
      },
      onPointerMove: (k) => {
        const D = M.current, { onPiece: O, onPick: A } = T.current;
        if (!D?.part || !D.pieces || !O || A || k.buttons) return;
        const z = te(k, D);
        $(D, z ? hl(D.part, z, D.plane, D.cutting) : null, k);
      },
      onPointerLeave: () => {
        const k = M.current;
        k && $(k, null);
      },
      onPointerUp: (k) => {
        const D = P.current;
        P.current = null;
        const O = M.current, { onHighlight: A, onPick: z, onPiece: Z } = T.current;
        if (!D || !O || !A && !z && !Z || Math.hypot(k.clientX - D[0], k.clientY - D[1]) > 5) return;
        const L = te(k, O);
        if (!L) return;
        if (z) {
          if (O.loaded !== O.generation) return;
          const we = (O.part?.children ?? []).filter((ye) => ye.isMesh), mt = (ye) => !O.cutting || O.plane.distanceToPoint(ye.point) >= 0, ct = L.intersectObjects(we.filter((ye) => !Mn(ye.name)), !1).find(mt), Je = ct ?? L.intersectObjects(we.filter((ye) => ye.name === "context" && ye.visible), !1).find(mt);
          if (Je?.face) {
            const ye = Je.object.worldToLocal(Je.point.clone()), $e = Je.face.normal;
            z({ point: [ye.x, ye.y, ye.z], normal: [$e.x, $e.y, $e.z], on: ct ? "part" : "object" });
          }
          return;
        }
        const xe = O.marks.visible ? L.intersectObjects(O.glows, !1).find((we) => !O.cutting || O.plane.distanceToPoint(we.point) >= 0) : void 0;
        if (xe) {
          A?.(xe.object.userData.finding);
          return;
        }
        const Ie = Z && O.part ? hl(O.part, L, O.plane, O.cutting) : null;
        if (Ie && Z) {
          $(O, null), Z(Ie);
          return;
        }
        A?.(null);
      },
      children: [
        B.map((k, D) => /* @__PURE__ */ u(
          "div",
          {
            ref: (O) => {
              w.current[D] = O;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (O) => O.stopPropagation(),
            onPointerUp: (O) => O.stopPropagation(),
            children: k.node
          },
          k.key
        )),
        ee.map((k, D) => /* @__PURE__ */ u(
          "div",
          {
            ref: (O) => {
              W.current[D] = O;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (O) => O.stopPropagation(),
            onPointerUp: (O) => O.stopPropagation(),
            onWheel: (O) => S.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", O.nativeEvent)),
            children: k.node
          },
          k.key
        )),
        /* @__PURE__ */ u(
          "div",
          {
            ref: G,
            className: "mono-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink",
            style: { visibility: "hidden" }
          }
        ),
        /* @__PURE__ */ g("div", { className: "pointer-events-none absolute bottom-4 left-2 z-20 flex flex-col items-center gap-1", children: [
          N && e.floorGrid !== !1 && /* @__PURE__ */ u("div", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: "GRID 42.0 MM" }),
          e.viewCube && /* @__PURE__ */ g("div", { className: "hidden rounded-[3px] bg-stage/90 px-1 text-center text-[12px] leading-4 text-on-stage-muted [@media(any-pointer:coarse)]:block", children: [
            "Two-finger pan",
            /* @__PURE__ */ u("br", {}),
            "Pinch to zoom"
          ] }),
          e.viewCube && /* @__PURE__ */ u(Db, { cube: v, snap: Y, free: !!e.freeOrbit })
        ] })
      ]
    }
  );
}
const Nv = le.out, Tv = { duration: Q.settle, ease: Nv }, Sv = { duration: 0 };
function Cv({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = R("idle"), r = V("idle"), o = V(0), s = V(null), a = V(!0), l = V(e);
  l.current = e;
  const c = ae(() => {
    s.current && clearTimeout(s.current), s.current = null;
  }, []), d = ae(() => {
    if (r.current === "pending") return;
    c();
    const f = ++o.current;
    r.current = "pending", i("pending");
    const h = (p) => {
      !a.current || f !== o.current || (r.current = p, i(p), s.current = setTimeout(() => {
        !a.current || f !== o.current || (r.current = "idle", i("idle"));
      }, t));
    };
    Promise.resolve().then(() => l.current()).then(
      () => h("success"),
      () => h("error")
    );
  }, [c, t]);
  return U(() => (a.current = !0, () => {
    a.current = !1, c();
  }), [c]), { status: n, run: d, pending: n === "pending" };
}
function Av({ still: e }) {
  return /* @__PURE__ */ g(
    K.svg,
    {
      width: "11",
      height: "11",
      viewBox: "0 0 12 12",
      fill: "none",
      "aria-hidden": "true",
      className: "shrink-0",
      animate: e ? void 0 : { rotate: 360 },
      transition: e ? void 0 : { duration: Q.coast * 0.6, repeat: 1 / 0, ease: "linear" },
      children: [
        /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ u("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function Sl({ d: e, extra: t }) {
  return /* @__PURE__ */ g(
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
function Mv({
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
  const c = ue(), { status: d, run: f, pending: h } = Cv({ action: r, resetAfter: o }), p = c ? Sv : Tv, m = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ u(Av, { still: c === !0 || d !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ u(Sl, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ u(Sl, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], x = m.find((y) => y.key === d) ?? m[0];
  return /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u(
      ve,
      {
        variant: s,
        disabled: a,
        "aria-label": x.text,
        "aria-busy": h || void 0,
        "aria-disabled": h || void 0,
        className: l,
        onClick: () => {
          h || (ft("press"), f());
        },
        children: /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: m.map((y) => /* @__PURE__ */ g(
          K.span,
          {
            initial: !1,
            animate: y.key === d ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 },
            transition: p,
            style: { color: y.color },
            className: "col-start-1 row-start-1 flex items-center justify-center gap-1.5 whitespace-nowrap",
            children: [
              y.icon,
              y.text
            ]
          },
          y.key
        )) })
      }
    ),
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: d === "success" ? n : d === "error" ? i : "" })
  ] });
}
function cn(e) {
  return Math.round(e * 1e6) / 1e6;
}
function Pv({
  value: e,
  onValueChange: t,
  min: n,
  max: i,
  step: r,
  detents: o,
  pull: s
}) {
  const a = me(() => o.map((y) => typeof y == "number" ? { value: y } : y), [o]), l = s ?? (i - n) * 0.045, c = V(t);
  c.current = t;
  const d = me(() => a.findIndex((y) => cn(y.value) === cn(e)), [a, e]), f = V(d);
  f.current = d;
  const h = V(!1), p = ae(
    (y) => {
      let b = -1, N = l;
      for (let v = 0; v < a.length; v += 1) {
        const S = Math.abs(y - a[v].value);
        S <= N && (N = S, b = v);
      }
      return b >= 0 ? a[b].value : n + Math.round((y - n) / r) * r;
    },
    [l, a, n, r]
  ), m = ae(
    (y) => {
      const b = Number(y.target.value);
      if (!Number.isFinite(b)) return;
      const N = h.current;
      h.current = !1;
      const v = cn(Math.min(i, Math.max(n, N ? b : p(b)))), S = a.findIndex((M) => cn(M.value) === v);
      S >= 0 && S !== f.current && ft("tick"), v !== cn(e) && c.current(v);
    },
    [a, i, n, p, e]
  ), x = ae((y) => {
    (y.key.startsWith("Arrow") || y.key === "PageUp" || y.key === "PageDown") && (h.current = !0);
  }, []);
  return { onChange: m, onKeyDown: x, activeDetent: d, detents: a, activeLabel: a[d]?.label };
}
function Ev({
  detents: e,
  min: t,
  max: n,
  activeDetent: i,
  className: r
}) {
  const o = n - t;
  return (
    // Inset by half the 12px thumb, because that is the width the thumb's centre actually travels.
    /* @__PURE__ */ u("div", { "aria-hidden": !0, className: I("pointer-events-none absolute inset-x-[6px] bottom-0", r), children: e.map((s, a) => /* @__PURE__ */ u(
      "span",
      {
        title: s.label,
        className: I(
          "absolute bottom-0 block h-[3px] w-px -translate-x-1/2",
          a === i ? "bg-accent" : "bg-line"
        ),
        style: { left: o > 0 ? `${(s.value - t) / o * 100}%` : "0%" }
      },
      s.value
    )) })
  );
}
const Dv = 9, pr = /* @__PURE__ */ new Set();
function jd(e) {
  return `"nurb ${e.replace(/["\\]/g, "")}"`;
}
function zd(e, t) {
  return t?.kind === "installed" ? { fontFamily: `"${e.replace(/["\\]/g, "")}"`, fontWeight: t.weight } : { fontFamily: jd(e) };
}
function Lv({ name: e, font: t, className: n, children: i }) {
  const r = V(null), [o, s] = R(t?.kind !== "installed" || typeof IntersectionObserver > "u");
  return U(() => {
    if (o || !r.current) return;
    const a = new IntersectionObserver((l) => {
      l.some((c) => c.isIntersecting) && s(!0);
    });
    return a.observe(r.current), () => a.disconnect();
  }, [o]), /* @__PURE__ */ u("span", { ref: r, className: n, style: o ? zd(e, t) : void 0, children: i });
}
function Rv(e) {
  if (!(typeof FontFace > "u" || typeof document > "u" || !document.fonts))
    for (const t of e)
      !t.url || pr.has(t.name) || (pr.add(t.name), fetch(t.url).then((n) => {
        if (!n.ok) throw new Error(`${t.url} answered ${n.status}`);
        return n.arrayBuffer();
      }).then((n) => new FontFace(jd(t.name).slice(1, -1), n).load()).then((n) => document.fonts.add(n)).catch(() => pr.delete(t.name)));
}
function Vv({
  id: e,
  options: t,
  fonts: n,
  value: i,
  sample: r,
  onValue: o
}) {
  const [s, a] = R(!1), [l, c] = R(null), [d, f] = R(""), h = V(null), p = V(null), m = me(() => n.filter((T) => t.includes(T.name) || T.kind === "installed"), [n, t]), x = me(() => [...new Set(m.map((T) => T.kind))], [m]), y = m.length >= Dv && x.length > 1, b = d.trim().toLowerCase(), N = m.filter((T) => (!y || !l || T.kind === l) && (!b || T.name.toLowerCase().includes(b))), v = n.find((T) => T.name === i), S = n.length > 0 && !v;
  U(() => Rv(m), [m]), U(() => {
    if (!s) return;
    h.current?.scrollIntoView?.({ block: "nearest" }), p.current?.querySelector('[aria-selected="true"]')?.focus({ preventScroll: !0 });
    const T = (E) => {
      h.current?.contains(E.target) || a(!1);
    };
    return document.addEventListener("pointerdown", T), () => document.removeEventListener("pointerdown", T);
  }, [s]);
  const M = (T) => r.trim() || T, P = (T) => {
    T.error || (o(T.name), a(!1), h.current?.querySelector("button")?.focus());
  }, C = (T) => {
    const E = [...p.current?.querySelectorAll('[role="option"]') ?? []], w = E.indexOf(document.activeElement);
    if (T.key === "ArrowDown" || T.key === "ArrowUp") {
      T.preventDefault();
      const W = T.key === "ArrowDown" ? Math.min(w + 1, E.length - 1) : Math.max(w - 1, 0);
      E[W]?.focus();
    } else T.key === "Escape" && (T.preventDefault(), a(!1), h.current?.querySelector("button")?.focus());
  };
  return /* @__PURE__ */ g("div", { ref: h, className: "flex flex-col gap-1.5", children: [
    /* @__PURE__ */ g(
      "button",
      {
        id: e,
        type: "button",
        "aria-haspopup": "listbox",
        "aria-expanded": s,
        onClick: () => a((T) => !T),
        className: I(
          "flex w-full items-center gap-2 rounded-control border bg-raised px-2 py-1 text-left outline-none transition-colors focus-visible:border-accent",
          s ? "border-accent" : "border-line hover:border-ink-soft"
        ),
        children: [
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-lg leading-7 text-ink", style: zd(S ? "Standard" : i, v), children: M(i) }),
          /* @__PURE__ */ u("span", { className: "max-w-[60%] shrink-0 truncate text-xs text-muted", children: S ? `Not installed: ${i}` : i }),
          /* @__PURE__ */ u(H, { name: s ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ]
      }
    ),
    s ? /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-control border border-line bg-ground", onKeyDown: C, children: [
      y ? /* @__PURE__ */ u(
        "input",
        {
          type: "search",
          value: d,
          onChange: (T) => f(T.target.value),
          placeholder: "Find a font",
          "aria-label": "Find a font",
          className: "border-b border-line-soft bg-transparent px-3 py-2 text-sm text-ink outline-none placeholder:text-muted"
        }
      ) : null,
      y ? /* @__PURE__ */ u("div", { role: "group", "aria-label": "Kind of lettering", className: "flex flex-wrap gap-0.5 border-b border-line-soft p-1.5", children: [null, ...x].map((T) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          "aria-pressed": l === T,
          onClick: () => c(T),
          className: I(
            "rounded-control px-2 py-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent",
            l === T ? "bg-ink font-medium text-ground" : "text-ink-soft hover:bg-raised hover:text-ink"
          ),
          children: T ? T[0].toUpperCase() + T.slice(1) : "All"
        },
        T ?? "all"
      )) }) : null,
      /* @__PURE__ */ g("div", { ref: p, role: "listbox", "aria-labelledby": `${e}-label`, className: "flex max-h-72 flex-col overflow-y-auto p-1", children: [
        N.length === 0 ? /* @__PURE__ */ u("p", { className: "px-2 py-3 text-sm text-muted", children: "No font is called that." }) : null,
        N.map((T, E) => {
          const w = T.name === i, W = T.kind === "installed" && N[E - 1]?.kind !== "installed" && E > 0;
          return /* @__PURE__ */ g("div", { role: "presentation", className: "flex flex-col", children: [
            W ? /* @__PURE__ */ u("p", { role: "presentation", className: "border-t border-line-soft px-2 pb-1 pt-2.5 text-xs text-muted", children: "Installed on this computer" }) : null,
            /* @__PURE__ */ g(
              "div",
              {
                role: "option",
                "aria-selected": w,
                "aria-disabled": T.error ? !0 : void 0,
                tabIndex: -1,
                onClick: () => P(T),
                onKeyDown: (G) => {
                  (G.key === "Enter" || G.key === " ") && (G.preventDefault(), P(T));
                },
                className: I(
                  "flex items-center gap-2 rounded-control px-2 py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  T.error ? "cursor-default" : "cursor-pointer",
                  w ? "bg-raised" : !T.error && "hover:bg-raised"
                ),
                children: [
                  /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-1 flex-col", children: [
                    /* @__PURE__ */ u(Lv, { name: T.name, font: T, className: I("truncate text-xl leading-8", T.error ? "text-muted" : "text-ink"), children: M(T.name) }),
                    /* @__PURE__ */ u("span", { className: I("text-xs leading-4", w ? "font-medium text-ink-soft" : "text-muted"), children: T.error ? `${T.name} · can't be used: ${T.error}` : T.name })
                  ] }),
                  /* @__PURE__ */ u("span", { className: "flex w-3.5 shrink-0 justify-center text-accent", children: w ? /* @__PURE__ */ u(H, { name: "check" }) : null })
                ]
              }
            )
          ] }, T.name);
        })
      ] })
    ] }) : null
  ] });
}
const _d = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", go = 12;
function Fv(e) {
  const t = e.replace(/\n/g, "/").split("/").map((i) => i.replace(/ /g, "")).filter(Boolean);
  if (t.length === 0 || t.some((i) => i.length !== t[0].length)) return null;
  const n = t.map((i) => [...i]);
  return n.flat().some((i) => !_d.includes(i)) ? null : jn(n).every((i) => $v(i).every(([r, o]) => n[o][r] === i.name)) ? n : null;
}
const Iv = (e) => e.map((t) => t.join("")).join("/");
function jn(e) {
  const t = /* @__PURE__ */ new Map();
  return e.forEach(
    (n, i) => n.forEach((r, o) => {
      const s = t.get(r);
      t.set(r, s ? { c0: Math.min(s.c0, o), r0: Math.min(s.r0, i), c1: Math.max(s.c1, o), r1: Math.max(s.r1, i) } : { c0: o, r0: i, c1: o, r1: i });
    })
  ), [...t].map(([n, i]) => ({ name: n, col: i.c0, row: i.r0, cols: i.c1 - i.c0 + 1, rows: i.r1 - i.r0 + 1 }));
}
function $v(e) {
  const t = [];
  for (let n = e.row; n < e.row + e.rows; n++) for (let i = e.col; i < e.col + e.cols; i++) t.push([i, n]);
  return t;
}
function Ud(e, t) {
  let n = { c0: Math.min(t.c0, t.c1), r0: Math.min(t.r0, t.r1), c1: Math.max(t.c0, t.c1), r1: Math.max(t.r0, t.r1) };
  const i = jn(e);
  for (; ; ) {
    const r = i.filter((s) => s.col <= n.c1 && s.col + s.cols - 1 >= n.c0 && s.row <= n.r1 && s.row + s.rows - 1 >= n.r0), o = {
      c0: Math.min(n.c0, ...r.map((s) => s.col)),
      r0: Math.min(n.r0, ...r.map((s) => s.row)),
      c1: Math.max(n.c1, ...r.map((s) => s.col + s.cols - 1)),
      r1: Math.max(n.r1, ...r.map((s) => s.row + s.rows - 1))
    };
    if (o.c0 === n.c0 && o.r0 === n.r0 && o.c1 === n.c1 && o.r1 === n.r1) return n;
    n = o;
  }
}
function Ov(e, t) {
  return jn(e).filter((n) => n.col >= t.c0 && n.col + n.cols - 1 <= t.c1 && n.row >= t.r0 && n.row + n.rows - 1 <= t.r1);
}
function Bv(e, t) {
  const n = Ud(e, t), i = e[n.r0][n.c0];
  return e.map((r, o) => r.map((s, a) => o >= n.r0 && o <= n.r1 && a >= n.c0 && a <= n.c1 ? i : s));
}
function xo(e, t) {
  const n = new Set(e.flat()), i = [..._d].filter((r) => !n.has(r));
  return i.length >= t ? i.slice(0, t) : null;
}
function jv(e, t) {
  const n = jn(e).find((o) => o.name === t);
  if (!n) return e;
  const i = xo(e, n.cols * n.rows - 1);
  if (!i) return null;
  let r = 0;
  return e.map(
    (o, s) => o.map((a, l) => a === t && !(s === n.row && l === n.col) ? i[r++] : a)
  );
}
function zv(e, t) {
  const n = e[0].length;
  if (t < 1 || t > go) return null;
  if (t <= n) return e.map((o) => o.slice(0, t));
  const i = xo(e, (t - n) * e.length);
  if (!i) return null;
  let r = 0;
  return e.map((o) => [...o, ...Array.from({ length: t - n }, () => i[r++])]);
}
function _v(e, t) {
  const n = e.length;
  if (t < 1 || t > go) return null;
  if (t <= n) return e.slice(0, t);
  const i = xo(e, (t - n) * e[0].length);
  if (!i) return null;
  let r = 0;
  return [...e, ...Array.from({ length: t - n }, () => e[0].map(() => i[r++]))];
}
const Uv = 256, Wv = 220, He = 4;
function Hv({
  param: e,
  value: t,
  dirty: n,
  reset: i,
  footprint: r,
  sizes: o,
  onValue: s
}) {
  const a = me(() => Fv(t), [t]), [l, c] = R(null), d = V(null), f = V(null);
  if (U(() => c(null), [t]), !a)
    return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
      /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: e.name.replace(/_/g, " ") }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-ink-soft", children: "This layout cannot be drawn. Ask in the chat to fix it, or reset it." }),
      i
    ] });
  const h = a[0].length, p = a.length, [m, x] = r && r[0] > 0 && r[1] > 0 ? r : [h, p], y = Math.min(Uv / m, Wv / x), b = Math.round(m * y), N = Math.round(x * y), v = (b - He) / h, S = (N - He) / p, M = jn(a), P = l ? Ud(a, l) : null, C = P ? Ov(a, P) : [], T = C.length > 1, E = C.length === 1 && C[0].cols * C[0].rows > 1 ? C[0] : null, w = (F) => C.some((Y) => Y.name === F), W = (F) => {
    const Y = o?.[F];
    return Y ? `${Math.round(Y[0])} × ${Math.round(Y[1])}` : null;
  }, G = C.length === 1 ? W(C[0].name) : null, B = (F) => {
    if (!F) return;
    c(null);
    const Y = Iv(F);
    Y !== t && s(Y);
  }, ee = (F) => {
    const Y = f.current.getBoundingClientRect(), te = Math.min(h - 1, Math.max(0, Math.floor((F.clientX - Y.left - He / 2) / v))), $ = Math.min(p - 1, Math.max(0, Math.floor((F.clientY - Y.top - He / 2) / S)));
    return { col: te, row: $ };
  }, j = (F) => {
    if (F.button !== 0) return;
    const Y = ee(F), te = F.shiftKey && l ? { col: l.c0, row: l.r0 } : Y;
    d.current = te, c({ c0: te.col, r0: te.row, c1: Y.col, r1: Y.row }), F.currentTarget.setPointerCapture?.(F.pointerId);
  }, ie = (F) => {
    if (!d.current || !F.buttons) return;
    const Y = ee(F);
    c({ c0: d.current.col, r0: d.current.row, c1: Y.col, r1: Y.row });
  }, J = () => {
    d.current = null;
  }, q = (F, Y, te) => /* @__PURE__ */ g("div", { className: "flex flex-1 items-center justify-between rounded-control border border-line px-1 py-0.5 text-sm text-ink-soft", children: [
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `Fewer ${F}`,
        disabled: Y <= 1,
        onClick: () => B(te(Y - 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "−"
      }
    ),
    /* @__PURE__ */ g("span", { className: "tabular-nums", children: [
      Y,
      " ",
      F
    ] }),
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `More ${F}`,
        disabled: Y >= go,
        onClick: () => B(te(Y + 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "+"
      }
    )
  ] });
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-2 px-4", role: "group", "aria-label": `${e.name.replace(/_/g, " ")}: ${M.length} compartments`, children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u("span", { title: e.description, className: I("mono-caption min-w-0 truncate", n ? "font-medium text-ink" : "text-muted"), children: e.name.replace(/_/g, " ") }),
        i
      ] }),
      /* @__PURE__ */ g("span", { className: "mono-caption shrink-0 text-faint tabular-nums", children: [
        M.length,
        " ",
        M.length === 1 ? "compartment" : "compartments"
      ] })
    ] }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-1", children: [
      /* @__PURE__ */ u("span", { className: "text-[11px] leading-3 text-faint", children: "Back" }),
      /* @__PURE__ */ u(
        "div",
        {
          ref: f,
          "data-testid": "layout-plan",
          onPointerDown: j,
          onPointerMove: ie,
          onPointerUp: J,
          onPointerCancel: J,
          onKeyDown: (F) => {
            F.key === "Escape" && c(null);
          },
          className: "relative touch-none select-none rounded-[6px] border-[1.5px] border-line bg-surface",
          style: { width: b + 3, height: N + 3 },
          children: M.map((F) => {
            const Y = F.cols * v - He, te = F.rows * S - He, $ = W(F.name), k = $ && Y >= $.length * 6 + 8 && te >= 18;
            return /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                "aria-pressed": w(F.name),
                "aria-label": $ ? `Compartment ${$} mm` : `Compartment ${F.cols} by ${F.rows} ${F.cols * F.rows === 1 ? "cell" : "cells"}`,
                onKeyDown: (D) => {
                  if (D.key !== "Enter" && D.key !== " ") return;
                  D.preventDefault();
                  const O = { c0: F.col, r0: F.row, c1: F.col + F.cols - 1, r1: F.row + F.rows - 1 };
                  c(D.shiftKey && l ? { c0: Math.min(l.c0, O.c0), r0: Math.min(l.r0, O.r0), c1: Math.max(l.c1, O.c1), r1: Math.max(l.r1, O.r1) } : O);
                },
                className: I(
                  "absolute flex items-center justify-center rounded-[3px] text-[11px] leading-3 tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                  w(F.name) ? "border-[1.5px] border-accent bg-accent-wash text-ink" : "bg-raised text-muted hover:bg-line"
                ),
                style: {
                  left: He / 2 + F.col * v + He / 2,
                  top: He / 2 + F.row * S + He / 2,
                  width: Y,
                  height: te
                },
                children: k ? $ : null
              },
              F.name
            );
          })
        }
      ),
      /* @__PURE__ */ u("span", { className: "text-[11px] leading-3 text-faint", children: "Front" })
    ] }),
    /* @__PURE__ */ g("div", { className: "flex gap-1.5", children: [
      /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: !T,
          onClick: () => P && B(Bv(a, P)),
          className: I(
            "flex-1 rounded-control py-1.5 text-sm font-medium transition-colors",
            T ? "bg-ink text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: T ? `Join ${C.length}` : "Join"
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: !E,
          onClick: () => E && B(jv(a, E.name)),
          className: I(
            "flex-1 rounded-control py-1.5 text-sm transition-colors",
            E ? "bg-ink font-medium text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: "Split"
        }
      )
    ] }),
    /* @__PURE__ */ g("div", { className: "flex gap-1.5", children: [
      q("across", h, (F) => zv(a, F)),
      q("deep", p, (F) => _v(a, F))
    ] }),
    G ? /* @__PURE__ */ g("p", { className: "text-xs leading-4 text-muted tabular-nums", children: [
      G,
      " mm inside"
    ] }) : null,
    P ? null : /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: "Drag across compartments to pick them. Sizes are inside, in mm." })
  ] });
}
const Wd = le.out, Hd = 2.5, Qn = 20, Gv = 10;
function qv({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = R(0), [o, s] = R("idle"), a = V("idle"), l = V(!1), c = V(0), d = V(0), f = V(0), h = V(null), p = V(e);
  p.current = e;
  const m = ae((v) => {
    a.current = v, s(v);
  }, []), x = ae(() => {
    cancelAnimationFrame(f.current), f.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), m("idle");
  }, [m]), y = ae(
    (v) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = v ?? null, l.current = !0, m("holding"), ft("press"), f.current)) return;
      d.current = performance.now();
      const S = (M) => {
        const P = Math.min(64, M - d.current);
        if (d.current = M, c.current += l.current ? P : -P * Hd, c.current >= t) {
          f.current = 0, c.current = t, l.current = !1, h.current = null, r(Qn), m("committed"), p.current();
          return;
        }
        if (c.current <= 0) {
          f.current = 0, c.current = 0, h.current = null, r(0), m("idle");
          return;
        }
        const C = Math.min(Qn, Math.floor(c.current / t * Qn));
        r((T) => T === C ? T : C), f.current = requestAnimationFrame(S);
      };
      f.current = requestAnimationFrame(S);
    },
    [n, t, m]
  ), b = ae(() => {
    a.current === "holding" && (l.current = !1, h.current = null, m("releasing"));
  }, [m]);
  return U(() => {
    const v = () => b(), S = () => {
      document.hidden && b();
    };
    return window.addEventListener("blur", v), document.addEventListener("visibilitychange", S), () => {
      window.removeEventListener("blur", v), document.removeEventListener("visibilitychange", S), cancelAnimationFrame(f.current), f.current = 0;
    };
  }, [b]), { bind: {
    onPointerDown: (v) => {
      v.pointerType === "mouse" && v.button !== 0 || (v.currentTarget.setPointerCapture?.(v.pointerId), y({ x: v.clientX, y: v.clientY }));
    },
    onPointerMove: (v) => {
      const S = h.current;
      a.current !== "holding" || !S || Math.hypot(v.clientX - S.x, v.clientY - S.y) > Gv && b();
    },
    onPointerUp: b,
    onPointerCancel: b,
    onPointerLeave: b,
    onKeyDown: (v) => {
      if (v.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (v.preventDefault(), x());
        return;
      }
      v.repeat || (v.key === " " || v.key === "Enter") && (v.preventDefault(), y());
    },
    onKeyUp: (v) => {
      (v.key === " " || v.key === "Enter") && b();
    },
    onBlur: b,
    onClick: (v) => v.preventDefault(),
    onContextMenu: (v) => v.preventDefault()
  }, phase: o, progress: i / Qn, reset: x };
}
function Kv({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: o = !1,
  className: s
}) {
  const { bind: a, phase: l, reset: c } = qv({ onConfirm: i, holdMs: n, disabled: o }), d = ue(), f = Fe(), h = l === "committed", p = Math.round(n / 100) / 10, m = Wu(0), x = hx(m, (y) => `inset(0 ${(1 - y) * 100}% 0 0)`);
  return U(() => {
    if (!h) return;
    const y = setTimeout(c, 1600);
    return () => clearTimeout(y);
  }, [h, c]), U(() => {
    if (d) {
      m.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const N = lr(m, 1, { duration: Q.tick, ease: "linear" });
      return () => N.stop();
    }
    const y = m.get();
    if (l === "holding") {
      const N = lr(m, 1, { duration: n * (1 - y) / 1e3, ease: "linear" });
      return () => N.stop();
    }
    const b = lr(m, 0, { duration: n * y / Hd / 1e3, ease: Wd });
    return () => b.stop();
  }, [l, n, d, m]), /* @__PURE__ */ g(
    ve,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": o || h,
      "aria-describedby": f,
      className: `relative isolate select-none overflow-hidden ${s ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ u(Cl, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ u(
          K.span,
          {
            "aria-hidden": "true",
            style: { clipPath: x },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ u(Cl, { committed: h, label: e, confirmLabel: t })
          }
        ),
        /* @__PURE__ */ g("span", { id: f, className: "sr-only", children: [
          "Press and hold for ",
          p,
          " seconds to confirm. Let go early and nothing happens."
        ] }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: h ? t : "" })
      ]
    }
  );
}
function Cl({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: Q.settle, ease: Wd };
  return /* @__PURE__ */ g("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
    /* @__PURE__ */ u(
      K.span,
      {
        initial: !1,
        animate: { opacity: e ? 0 : 1 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center whitespace-nowrap",
        children: t
      }
    ),
    /* @__PURE__ */ g(
      K.span,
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
const Yv = le.out;
function Xv({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: o
}) {
  const s = V(null), a = V(null);
  return U(() => {
    s.current?.showModal(), a.current?.focus();
  }, []), /* @__PURE__ */ g(
    K.dialog,
    {
      ref: s,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: Q.settle, ease: Yv },
      onCancel: (l) => {
        l.preventDefault(), o();
      },
      onClick: (l) => {
        l.target === l.currentTarget && o();
      },
      className: "panel m-auto w-[320px] max-w-[calc(100vw-32px)] p-0 text-ink backdrop:bg-scrim/30 backdrop:transition-colors backdrop:duration-[240ms] starting:backdrop:bg-scrim/0",
      children: [
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4 pt-4 pb-3.5", children: [
          /* @__PURE__ */ u("h2", { id: "confirm-title", className: "font-display text-[16px] leading-5 font-bold tracking-[-0.02em] text-ink", children: e }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: t })
        ] }),
        /* @__PURE__ */ g("div", { className: "flex justify-end gap-1.5 border-t border-line-soft px-4 py-3", children: [
          /* @__PURE__ */ u(ve, { ref: a, variant: "outline", onClick: o, children: "Cancel" }),
          i ? /* @__PURE__ */ u(Kv, { label: n, confirmLabel: "Done", holdMs: 1200, onConfirm: r }) : /* @__PURE__ */ u(ve, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
function I2({ variants: e, current: t, dirty: n, onPick: i, onDelete: r }) {
  const [o, s] = R(null);
  if (e.length === 0) return null;
  const a = t?.name ?? (n ? "Not saved" : "Defaults"), l = [
    { label: "Defaults", checked: !t && !n, onSelect: () => i(null) },
    ...e.map((c) => ({
      label: c.name,
      checked: t?.name === c.name,
      title: c.dropped.length ? `Saved with ${c.dropped.join(", ")}, which this part no longer has` : void 0,
      onSelect: () => i(c)
    })),
    ...t ? [{ label: `Delete ${t.name}`, tone: "danger", separated: !0, onSelect: () => s(t.name) }] : []
  ];
  return /* @__PURE__ */ g(X, { children: [
    o ? /* @__PURE__ */ u(
      Xv,
      {
        title: `Delete ${o}?`,
        onCancel: () => s(null),
        onConfirm: () => {
          r(o), s(null);
        },
        children: "Its saved values are gone for good. The part and its other variants stay as they are."
      }
    ) : null,
    /* @__PURE__ */ u(
      Oi,
      {
        label: "Pick a variant",
        items: l,
        align: "right",
        className: "-mr-1.5 max-w-[170px]",
        menuClassName: "min-w-[200px]",
        triggerClassName: "flex h-[22px] max-w-full items-center gap-1 rounded-[3px] px-1.5 transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent",
        trigger: (c) => /* @__PURE__ */ g(X, { children: [
          /* @__PURE__ */ u("span", { className: I("min-w-0 truncate font-sans text-[12px] font-medium normal-case tracking-normal", t ? "text-ink" : "text-ink-soft"), children: a }),
          /* @__PURE__ */ u(H, { name: c ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ] })
      }
    )
  ] });
}
function Qv({ variants: e, onSave: t, onDone: n }) {
  const i = V(null), [r, o] = R(""), [s, a] = R(!1), [l, c] = R(null), d = r.trim(), f = e.some((p) => p.name === d);
  U(() => {
    l && i.current?.scrollIntoView?.({ block: "nearest" });
  }, [l]);
  const h = async (p) => {
    if (p.preventDefault(), !(!d || s)) {
      a(!0), c(null);
      try {
        await t(d), n();
      } catch (m) {
        c(m instanceof Error ? m.message : "That variant did not save."), a(!1);
      }
    }
  };
  return /* @__PURE__ */ g("form", { ref: i, className: "flex flex-col gap-1.5", onSubmit: (p) => {
    h(p);
  }, children: [
    /* @__PURE__ */ u("label", { htmlFor: "variant-name", className: "mono-caption text-accent-ink [letter-spacing:0.12em]", children: "Save these values as" }),
    /* @__PURE__ */ g("div", { className: "flex items-center gap-1.5", children: [
      /* @__PURE__ */ u(
        "input",
        {
          id: "variant-name",
          autoFocus: !0,
          value: r,
          maxLength: 40,
          placeholder: "0.6 nozzle, Large, PETG",
          onChange: (p) => o(p.target.value),
          onKeyDown: (p) => {
            p.key === "Escape" && n();
          },
          className: "h-[30px] min-w-0 flex-1 rounded-[3px] border border-accent bg-ground px-2.5 text-[13px] text-ink outline-none placeholder:text-faint"
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          type: "submit",
          disabled: !d,
          "aria-disabled": s || void 0,
          "aria-busy": s || void 0,
          className: "mono-label h-[30px] shrink-0 rounded-[3px] bg-ink px-3 text-ground transition-opacity disabled:opacity-40",
          children: s ? "Saving" : f ? "Replace" : "Save"
        }
      )
    ] }),
    /* @__PURE__ */ g("div", { className: "flex items-start gap-2", children: [
      /* @__PURE__ */ u("p", { role: "status", className: I("flex-1 text-xs leading-4", l ? "text-fail" : "text-ink-soft"), children: l ?? (f ? `${d} gets these values in place of the ones it has.` : "Pick it at the top of this panel later. The part's defaults stay as they are.") }),
      /* @__PURE__ */ u("button", { type: "button", onClick: n, className: "mono-label shrink-0 text-ink-soft hover:text-ink", children: "Cancel" })
    ] })
  ] });
}
function Zv(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -qd(e));
  return { lo: tn(Math.floor(n / r) * r, r), hi: tn(Math.ceil(i / r) * r, r), step: r };
}
function Gd(e, t) {
  const n = Zv(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function qd(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function tn(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const Jv = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function Ti(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : Jv.has(e.kind);
}
const mr = 200;
function ew(e, t) {
  const n = {};
  for (const i of e) {
    if (!Ti(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function $2(e, t, n, i) {
  const r = e.filter(Ti), o = n.filter((s) => r.every((a) => (t[a.name] ?? a.default) === (s.values[a.name] ?? a.default)));
  return o.find((s) => s.name === i) ?? o[0] ?? null;
}
const tw = /wall|thickness|lip|rim|shell/;
function nw(e, t, n = 0.4, i = "default") {
  if (e.kind !== "float" || typeof e.default != "number") return [];
  const { lo: r, hi: o, step: s } = Gd(e, !1), a = (d) => Number.isFinite(d) && d >= r && d <= o, l = [{ value: e.default, label: i }];
  for (const d of t ?? [])
    a(d.value_mm) && l.push({ value: d.value_mm, label: "measured" });
  if (tw.test(e.name.toLowerCase()) && n > 0)
    for (let d = 2; d * n <= o; d += 1) {
      const f = tn(d * n, 1e-3);
      a(f) && l.push({ value: f, label: `${d} lines` });
    }
  const c = /* @__PURE__ */ new Map();
  for (const d of l) {
    const f = tn(d.value, s);
    c.has(f) || c.set(f, d);
  }
  return [...c.values()].sort((d, f) => d.value - f.value);
}
const Al = "More";
function iw(e) {
  if (!e.some((i) => i.group || i.main)) return { lead: e, folds: [] };
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const i of e)
    i.main || (i.group ? t.set(i.group, [...t.get(i.group) ?? [], i]) : n.push(i));
  return n.length && t.set(Al, [...t.get(Al) ?? [], ...n]), { lead: e.filter((i) => i.main), folds: [...t].map(([i, r]) => ({ name: i, params: r })) };
}
const rs = le.out, Ml = "mm", Pl = 4, rw = 60, El = 6;
function Bt(e, t, n) {
  return String(t ? Math.round(e) : tn(e, n));
}
function sw(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function Pe(e) {
  return e.replace(/_/g, " ");
}
function Zn({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function ow({
  fold: e,
  open: t,
  changed: n,
  onToggle: i,
  children: r
}) {
  const o = ue(), s = Fe();
  return /* @__PURE__ */ g("div", { className: "border-t border-line-soft last:border-b", children: [
    /* @__PURE__ */ g(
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
          /* @__PURE__ */ u("span", { className: I("text-faint transition-transform", !t && "-rotate-90"), children: /* @__PURE__ */ u(H, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u(Te, { initial: !1, children: t ? /* @__PURE__ */ u(
      K.div,
      {
        id: s,
        initial: { height: 0, opacity: 0 },
        animate: { height: "auto", opacity: 1 },
        exit: { height: 0, opacity: 0 },
        transition: { duration: o ? 0 : Q.settle, ease: rs },
        className: "overflow-hidden",
        children: /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pt-1 pb-3", children: r })
      }
    ) : null })
  ] });
}
function Vt({ param: e, onReset: t }) {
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
function Dl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  measurements: r,
  nozzle: o,
  restLabel: s,
  onValue: a
}) {
  const l = t.kind === "int", c = Gd(t, l), d = Math.min(c.lo, n), f = Math.max(c.hi, n), h = l ? 1 : Math.min(c.step, 10 ** -qd(n)), [p, m] = R(() => Bt(n, l, h)), x = V(!1);
  if (!x.current) {
    const $ = Bt(n, l, h);
    $ !== p && m($);
  }
  const y = ue(), b = me(
    () => nw(t, r, o, s),
    [t, r, o, s]
  ), N = Pv({
    value: n,
    onValueChange: a,
    min: d,
    max: f,
    step: h,
    detents: b,
    pull: (f - d) * 0.045
  }), [v, S] = R(null), [M, P] = R(0);
  U(() => {
    if (!v) return;
    P(v.end === "max" ? 3 : -3);
    const $ = setTimeout(() => P(0), y ? 0 : Q.tick * 1e3), k = setTimeout(() => S(null), 1200);
    return () => {
      clearTimeout($), clearTimeout(k);
    };
  }, [v, y]);
  const C = ($) => S({ end: $ }), T = ($) => {
    if (l) {
      a(Math.round(Number($.target.value)));
      return;
    }
    N.onChange($);
  }, E = V(!1), w = V(!1), W = ($) => {
    $.button === 0 && (E.current = !0, w.current = !1);
  }, G = ($) => {
    if (!E.current) return;
    const k = $.currentTarget.getBoundingClientRect(), D = $.clientX > k.right + El ? "max" : $.clientX < k.left - El ? "min" : null;
    if (!D) {
      w.current = !1;
      return;
    }
    w.current || (D === "max" && n >= f ? (w.current = !0, C("max")) : D === "min" && n <= d && (w.current = !0, C("min")));
  }, B = () => {
    E.current = !1, w.current = !1;
  }, ee = ($) => {
    const k = $.key === "ArrowRight" || $.key === "ArrowUp" || $.key === "PageUp", D = $.key === "ArrowLeft" || $.key === "ArrowDown" || $.key === "PageDown";
    k && n >= f ? C("max") : D && n <= d && C("min"), N.onKeyDown($);
  }, j = () => {
    x.current = !1;
    const $ = Number(p), k = l ? Math.round($) : $;
    if (p.trim() === "" || !Number.isFinite($) || k === n) {
      m(Bt(n, l, h));
      return;
    }
    a(k);
  }, ie = ($, k, D) => {
    const O = l ? Math.round($ + k * D) : tn($ + k * D, D);
    return O !== n && a(O), O;
  }, J = V(null), q = V(0), F = ($) => {
    $.button === 0 && (J.current = { x: $.clientX, from: n, step: h, scrubbing: !1 });
  }, Y = ($) => {
    const k = J.current;
    if (!k) return;
    const D = $.clientX - k.x;
    if (!k.scrubbing) {
      if (Math.abs(D) < Pl) return;
      k.scrubbing = !0, $.currentTarget.setPointerCapture?.($.pointerId);
    }
    const O = n;
    if (ie(k.from, Math.round(D / Pl), k.step) === O) return;
    const z = Date.now();
    z - q.current >= rw && (q.current = z, ft("tick"));
  }, te = ($) => {
    const k = J.current;
    J.current = null, k?.scrubbing && $.currentTarget.hasPointerCapture?.($.pointerId) && $.currentTarget.releasePointerCapture($.pointerId);
  };
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1 px-4", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "label",
          {
            htmlFor: e,
            title: t.description,
            className: I("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Pe(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(Vt, { param: t, onReset: () => a(t.default) }) : null
      ] }),
      /* @__PURE__ */ g("div", { className: "flex shrink-0 items-baseline gap-1.5", children: [
        N.activeLabel ? /* @__PURE__ */ u("span", { className: "mono-caption text-faint", children: N.activeLabel }) : null,
        /* @__PURE__ */ u(
          "input",
          {
            value: p,
            onChange: ($) => {
              x.current = !0, m($.target.value);
            },
            onBlur: j,
            onPointerDown: F,
            onPointerMove: Y,
            onPointerUp: te,
            onPointerCancel: te,
            onKeyDown: ($) => {
              if ($.key === "Enter" && j(), $.key === "Escape") {
                const k = J.current;
                J.current = null, x.current = !1, k?.scrubbing ? a(k.from) : m(Bt(n, l, h));
              }
              ($.key === "ArrowUp" || $.key === "ArrowDown") && ($.preventDefault(), ie(n, ($.key === "ArrowUp" ? 1 : -1) * ($.shiftKey ? 10 : 1), h));
            },
            inputMode: l ? "numeric" : "decimal",
            "aria-label": `${t.name} value`,
            className: I(
              "mono-value w-16 cursor-ew-resize rounded-control border-0 bg-transparent p-0 text-right focus:bg-raised focus:outline-1 focus:outline-accent",
              i ? "text-accent-ink" : "text-ink"
            )
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ g(
      K.div,
      {
        className: "relative",
        animate: { x: M },
        transition: { duration: y ? 0 : Q.tick, ease: rs },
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
              onChange: T,
              onKeyDown: ee,
              onPointerDown: W,
              onPointerMove: G,
              onPointerUp: B,
              onPointerCancel: B,
              onLostPointerCapture: B,
              "aria-label": Pe(t.name),
              "aria-valuetext": `${n}`,
              className: "param-slider w-full",
              style: { "--pct": f === d ? 0 : (n - d) / (f - d) }
            }
          ),
          /* @__PURE__ */ u(Ev, { detents: N.detents, min: d, max: f, activeDetent: N.activeDetent })
        ]
      }
    ),
    /* @__PURE__ */ u(Te, { children: v ? /* @__PURE__ */ u(
      K.p,
      {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: y ? 0 : Q.settle, ease: rs },
        className: "mono-caption text-accent-ink",
        children: v.end === "max" ? `${Bt(f, l, h)} ${Ml} · widest this will go` : `${Bt(d, l, h)} ${Ml} · thinnest this will go`
      }
    ) : null })
  ] });
}
function Ll({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  return /* @__PURE__ */ g("div", { className: "flex items-center gap-2 px-4 py-1", children: [
    /* @__PURE__ */ u(
      "label",
      {
        htmlFor: e,
        title: t.description,
        className: I("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
        children: Pe(t.name)
      }
    ),
    i ? /* @__PURE__ */ u(Vt, { param: t, onReset: () => r(t.default) }) : null,
    /* @__PURE__ */ u("span", { className: "flex-1" }),
    /* @__PURE__ */ u(
      "button",
      {
        id: e,
        type: "button",
        role: "switch",
        "aria-checked": n,
        "aria-label": Pe(t.name),
        onClick: () => r(!n),
        className: I(
          "relative h-4 w-7 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          n ? "bg-accent" : "bg-line"
        ),
        children: /* @__PURE__ */ u(
          "span",
          {
            className: I(
              "absolute top-0.5 size-3 rounded-full bg-ground transition-[left]",
              n ? "left-3.5" : "left-0.5"
            )
          }
        )
      }
    )
  ] });
}
function Rl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = V(n);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "label",
          {
            htmlFor: e,
            title: t.description,
            className: I("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Pe(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(Vt, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      n.length > mr * 0.8 ? /* @__PURE__ */ g("span", { className: "mono-caption shrink-0 text-faint tabular-nums", children: [
        n.length,
        " / ",
        mr
      ] }) : null
    ] }),
    /* @__PURE__ */ u(
      "input",
      {
        id: e,
        type: "text",
        value: n,
        maxLength: mr,
        spellCheck: !1,
        autoComplete: "off",
        onFocus: () => {
          o.current = n;
        },
        onChange: (s) => r(s.target.value),
        onKeyDown: (s) => {
          s.key === "Escape" && r(o.current);
        },
        className: I(
          "w-full rounded-control border bg-raised px-2.5 py-1.5 text-sm text-ink outline-none transition-colors focus:border-accent",
          i ? "border-accent/60" : "border-line"
        )
      }
    )
  ] });
}
function Vl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r,
  fonts: o,
  sample: s = ""
}) {
  const a = t.options ?? [], l = !!(t.font && o?.length), c = a.length <= 3 && a.every((d) => d.length <= 10);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
      /* @__PURE__ */ u(
        "label",
        {
          htmlFor: e,
          id: `${e}-label`,
          title: t.description,
          className: I("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
          children: Pe(t.name)
        }
      ),
      i ? /* @__PURE__ */ u(Vt, { param: t, onReset: () => r(t.default) }) : null
    ] }),
    l ? /* @__PURE__ */ u(Vv, { id: e, options: a, fonts: o ?? [], value: n, sample: s, onValue: r }) : c ? /* @__PURE__ */ u(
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
            className: I(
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
const Fl = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
];
function Il({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = n.toLowerCase(), s = Fl.some((a) => a.hex === o);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: I("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Pe(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(Vt, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: I("mono-value shrink-0 uppercase", i ? "text-accent-ink" : "text-ink"), children: o })
    ] }),
    /* @__PURE__ */ g("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex items-center gap-1.5", children: [
      Fl.map((a) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": a.hex === o,
          "aria-label": a.name,
          title: a.name,
          onClick: () => r(a.hex),
          className: I(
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
          className: I(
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
              "aria-label": `${Pe(t.name)}, any other color`,
              className: "absolute inset-0 cursor-pointer opacity-0"
            }
          )
        }
      )
    ] })
  ] });
}
function $l({
  id: e,
  param: t,
  value: n,
  dirty: i,
  source: r,
  onValue: o
}) {
  const [s, a] = R(!1), [l, c] = R(null), d = r?.kept ?? [], f = V(o);
  f.current = o;
  const h = V(!0);
  U(() => (h.current = !0, () => {
    h.current = !1;
  }), []);
  const p = async (x) => {
    const y = x.target.files?.[0];
    if (x.target.value = "", !(!y || !r)) {
      a(!0), c(null);
      try {
        const b = await r.onAdd(y);
        h.current && f.current(b);
      } catch (b) {
        h.current && c(`${y.name} was not added: ${b instanceof Error ? b.message : String(b)}`);
      } finally {
        h.current && a(!1);
      }
    }
  }, m = "flex size-12 shrink-0 items-center justify-center rounded-control border transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: I("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Pe(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(Vt, { param: t, onReset: () => o(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: I("mono-value min-w-0 truncate", i ? "text-accent-ink" : "text-ink"), children: Pe(n) })
    ] }),
    /* @__PURE__ */ g("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex flex-wrap items-center gap-2", children: [
      d.map((x) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": x.name === n,
          "aria-label": Pe(x.name),
          title: Pe(x.name),
          onClick: () => {
            c(null), o(x.name);
          },
          className: I(
            m,
            // The outlines are black on white paper in either theme, like a printout.
            "border-line bg-white p-1.5",
            x.name === n && "ring-2 ring-ink ring-offset-2 ring-offset-ground"
          ),
          children: /* @__PURE__ */ u("img", { src: x.picture, alt: "", className: "size-full object-contain", draggable: !1 })
        },
        x.name
      )),
      r ? /* @__PURE__ */ g(
        "label",
        {
          title: "Add a logo or drawing: an SVG, PNG or JPG",
          className: I(
            m,
            "cursor-pointer border-dashed border-panel-edge text-muted hover:border-accent hover:text-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
            s && "animate-pulse cursor-progress"
          ),
          children: [
            /* @__PURE__ */ u(H, { name: "plus" }),
            /* @__PURE__ */ u(
              "input",
              {
                id: e,
                type: "file",
                accept: ".svg,.png,.jpg,.jpeg,image/svg+xml,image/png,image/jpeg",
                disabled: s,
                onChange: (x) => {
                  p(x);
                },
                "aria-label": `${Pe(t.name)}, add a logo or drawing`,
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
const aw = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function O2({
  params: e,
  measurements: t,
  nozzle: n,
  values: i,
  onChange: r,
  onRelease: o,
  onApply: s,
  building: a,
  stats: l,
  error: c,
  note: d,
  artwork: f,
  onSuggestColors: h,
  onChooseJoint: p,
  variants: m = [],
  onSaveVariant: x,
  fonts: y
}) {
  const b = me(() => e.filter(Ti), [e]), N = me(() => e.filter((A) => !Ti(A)), [e]), { lead: v, folds: S } = me(() => iw(b), [b]), M = v.filter((A) => A.kind === "bool"), P = v.filter((A) => A.kind === "int" || A.kind === "float"), C = [
    ...v.filter((A) => A.kind === "layout"),
    ...v.filter((A) => A.kind === "artwork"),
    ...v.filter((A) => A.kind === "str"),
    ...v.filter((A) => A.kind === "choice")
  ], T = v.filter((A) => A.kind === "color"), [E, w] = R({}), W = (A) => E[A] ?? v.length === 0, G = b.find((A) => A.kind === "str" && A.name === "text") ?? b.find((A) => A.kind === "str"), B = G ? String(i[G.name] ?? G.default) : "", ee = me(() => ew(e, i), [e, i]), j = Object.keys(ee).length, [ie, J] = R(!1), q = ie ? null : d, F = V(null), Y = ae((A) => {
    if (A)
      return () => {
        A.contains(document.activeElement) && queueMicrotask(() => {
          document.activeElement === document.body && F.current?.textContent && F.current.focus();
        });
      };
  }, []);
  ie && j === 0 && J(!1);
  const te = Fe(), $ = (A, z) => {
    r({ ...i, [A]: z });
  }, k = l?.size_mm ? [l.size_mm[0], l.size_mm[1]] : null, D = (A, z) => {
    const Z = String(i[A.name] ?? A.default);
    return /* @__PURE__ */ u(
      Hv,
      {
        param: A,
        value: Z,
        dirty: z,
        footprint: k,
        sizes: l?.compartments?.find((L) => L.layout === Z)?.cells ?? null,
        reset: z ? /* @__PURE__ */ u(Vt, { param: A, onReset: () => $(A.name, A.default) }) : null,
        onValue: (L) => $(A.name, L)
      },
      A.name
    );
  }, O = (A) => {
    const z = { id: `${te}${A.name}`, param: A, dirty: A.name in ee }, Z = i[A.name] ?? A.default;
    if (A.kind === "bool") return /* @__PURE__ */ u(Ll, { ...z, value: Z, onValue: (xe) => $(A.name, xe) }, A.name);
    if (A.kind === "int" || A.kind === "float")
      return /* @__PURE__ */ u(
        Dl,
        {
          ...z,
          value: Z,
          measurements: t,
          nozzle: n,
          onValue: (xe) => $(A.name, xe)
        },
        A.name
      );
    if (A.kind === "choice")
      return /* @__PURE__ */ u(Vl, { ...z, value: String(Z), onValue: (xe) => $(A.name, xe), fonts: y, sample: B }, A.name);
    if (A.kind === "artwork")
      return /* @__PURE__ */ u($l, { ...z, value: String(Z), source: f, onValue: (xe) => $(A.name, xe) }, A.name);
    if (A.kind === "layout") return D(A, z.dirty);
    const L = A.kind === "str" ? Rl : Il;
    return /* @__PURE__ */ u(L, { ...z, value: String(Z), onValue: (xe) => $(A.name, xe) }, A.name);
  };
  return b.length === 0 && !h ? null : /* @__PURE__ */ g("div", { className: "flex min-h-0 flex-1 flex-col", role: "group", "aria-label": "Part parameters", children: [
    c ? /* @__PURE__ */ g("div", { className: "border-b border-line-soft bg-fail-wash px-4 py-2.5", children: [
      /* @__PURE__ */ g("p", { className: "mono-label flex items-center gap-2 text-fail", children: [
        /* @__PURE__ */ u(H, { name: "warning" }),
        "Build failed at these values"
      ] }),
      /* @__PURE__ */ u("p", { className: "mt-1 text-xs leading-4 text-ink-soft", children: c }),
      /* @__PURE__ */ u("p", { className: "mt-0.5 text-xs leading-4 text-muted", children: "Showing the last part that built." })
    ] }) : null,
    /* @__PURE__ */ g(
      "div",
      {
        className: "flex min-h-0 flex-1 flex-col overflow-y-auto pb-3",
        onPointerUp: (A) => {
          A.target instanceof HTMLInputElement && A.target.type === "range" && o?.();
        },
        children: [
          N.length > 0 ? /* @__PURE__ */ g(X, { children: [
            /* @__PURE__ */ u(Zn, { children: "Set by the plan" }),
            /* @__PURE__ */ u("dl", { className: "flex flex-col", children: N.map((A) => /* @__PURE__ */ g("div", { className: "flex items-center gap-[9px] px-4 py-1.5", title: A.description, children: [
              /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(H, { name: "lock" }) }),
              /* @__PURE__ */ u("dt", { className: "mono-id min-w-0 flex-1 truncate uppercase text-muted [letter-spacing:0.06em]", children: Pe(A.name) }),
              /* @__PURE__ */ u("dd", { className: "mono-value text-muted", children: String(i[A.name] ?? A.default) })
            ] }, A.name)) })
          ] }) : null,
          C.length > 0 ? /* @__PURE__ */ g(X, { children: [
            /* @__PURE__ */ u(Zn, { children: "Yours to set" }),
            /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pb-2", children: C.map((A) => {
              const z = {
                id: `${te}${A.name}`,
                param: A,
                value: String(i[A.name] ?? A.default),
                dirty: A.name in ee,
                onValue: (Z) => $(A.name, Z)
              };
              return A.kind === "artwork" ? /* @__PURE__ */ u($l, { ...z, source: f }, A.name) : A.kind === "layout" ? D(A, z.dirty) : A.kind === "str" ? /* @__PURE__ */ u(Rl, { ...z }, A.name) : /* @__PURE__ */ u(Vl, { ...z, fonts: y, sample: B }, A.name);
            }) })
          ] }) : null,
          T.length > 0 || h ? /* @__PURE__ */ g(X, { children: [
            /* @__PURE__ */ u(Zn, { children: "Colors" }),
            /* @__PURE__ */ g("div", { className: "flex flex-col gap-3 pb-2", children: [
              T.map((A) => /* @__PURE__ */ u(
                Il,
                {
                  id: `${te}${A.name}`,
                  param: A,
                  value: String(i[A.name] ?? A.default),
                  dirty: A.name in ee,
                  onValue: (z) => $(A.name, z)
                },
                A.name
              )),
              h ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-1 px-4", children: /* @__PURE__ */ g(
                "button",
                {
                  type: "button",
                  title: "Writes the request in the chat for you to send",
                  onClick: () => h(T.length > 0),
                  className: "mono-label flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
                  children: [
                    /* @__PURE__ */ u(H, { name: "chat" }),
                    T.length > 0 ? "Suggest other colors" : "Suggest colors"
                  ]
                }
              ) }) : null
            ] })
          ] }) : null,
          M.length + P.length > 0 ? /* @__PURE__ */ u(Zn, { children: "Yours to drag" }) : null,
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-3", children: [
            M.map((A) => /* @__PURE__ */ u(
              Ll,
              {
                id: `${te}${A.name}`,
                param: A,
                value: i[A.name] ?? A.default,
                dirty: A.name in ee,
                onValue: (z) => $(A.name, z)
              },
              A.name
            )),
            P.map((A) => /* @__PURE__ */ u(
              Dl,
              {
                id: `${te}${A.name}`,
                param: A,
                value: i[A.name] ?? A.default,
                dirty: A.name in ee,
                measurements: t,
                nozzle: n,
                onValue: (z) => $(A.name, z)
              },
              A.name
            ))
          ] }),
          S.length > 0 ? /* @__PURE__ */ u("div", { className: I(v.length > 0 || N.length > 0 ? "mt-4" : "mt-1"), children: S.map((A) => /* @__PURE__ */ u(
            ow,
            {
              fold: A,
              open: W(A.name),
              changed: A.params.some((z) => z.name in ee),
              onToggle: () => w((z) => ({ ...z, [A.name]: !W(A.name) })),
              children: A.params.map(O)
            },
            A.name
          )) }) : null
        ]
      }
    ),
    l?.size_mm ? /* @__PURE__ */ g("div", { className: "chrome flex shrink-0 flex-col gap-0.5 border-t border-line-soft px-4 py-2", children: [
      /* @__PURE__ */ g("span", { className: "mono-caption text-muted", children: [
        l.size_mm.map((A) => Math.round(A * 10) / 10).join(" × "),
        " mm",
        l.pieces && l.pieces > 1 ? ` · prints in ${l.pieces} pieces` : null,
        l.pieces && l.pieces > 1 && l.joint ? `, ${aw[l.joint]}` : null,
        a ? " · rebuilding" : null
      ] }),
      l.pieces && l.pieces > 1 && l.joint && p && !e.some((A) => A.name === "joint") ? (
        // A part that already offers the joint has its picker above; this is for one that does not.
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            title: "Writes the request in the chat for you to send",
            onClick: p,
            className: "mono-label mt-1 flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u(H, { name: "chat" }),
              "Choose how the pieces join"
            ]
          }
        )
      ) : null,
      l.meshes?.length ? (
        // A part cut from an attached file is triangles, not a solid: say which
        // files, so the missing chamfers and STEP export have a visible reason.
        /* @__PURE__ */ g("span", { className: "text-xs leading-4 text-ink-soft", "data-testid": "mesh-sources", children: [
          "Made from ",
          sw(l.meshes)
        ] })
      ) : null
    ] }) : null,
    /* @__PURE__ */ u(
      "p",
      {
        ref: F,
        tabIndex: -1,
        role: "status",
        className: q ? "mx-4 mb-3 rounded-content bg-raised px-3 py-2 text-xs leading-4 text-ink-soft" : "sr-only",
        children: q
      }
    ),
    j > 0 && ie && x ? /* @__PURE__ */ u("div", { ref: Y, className: "chrome mx-4 mb-3 rounded-content bg-accent-wash p-2 pl-3", children: /* @__PURE__ */ u(
      Qv,
      {
        variants: m,
        onSave: x,
        onDone: () => J(!1)
      }
    ) }) : j > 0 ? /* @__PURE__ */ g("div", { ref: Y, className: "chrome mx-4 mb-3 flex flex-col gap-2 rounded-content bg-accent-wash p-2 pl-3", children: [
      /* @__PURE__ */ g("div", { className: "flex h-6 items-center gap-2", children: [
        /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-accent" }),
        /* @__PURE__ */ g("span", { className: "mono-id flex-1 whitespace-nowrap uppercase text-accent-ink tabular-nums [letter-spacing:0.08em]", children: [
          j,
          " ",
          j === 1 ? "change" : "changes"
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
        Mv,
        {
          label: "Save as default",
          pendingLabel: "Saving",
          successLabel: "Saved",
          errorLabel: "Try again",
          resetAfter: 1400,
          variant: "ink",
          onAction: () => s(ee)
        }
      ) }),
      x ? /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          title: "Keep these values under a name, and switch between them at the top of this panel.",
          onClick: () => J(!0),
          className: "mono-label -mt-1 h-7 rounded-control text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
          children: "Save as a variant"
        }
      ) : null
    ] }) : null
  ] });
}
const Kd = cs(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: o, children: s, ...a }, l) {
  const [c, d] = R(null), f = ae(() => {
    const h = t.current?.getBoundingClientRect();
    if (!h) return;
    const p = i === "right" ? h.right - n : h.left;
    d({
      left: Math.max(8, Math.min(p, window.innerWidth - n - 8)),
      bottom: Math.max(8, window.innerHeight - h.top + r)
    });
  }, [t, n, i, r]);
  return Lt(f, [f]), U(() => (window.addEventListener("resize", f), window.addEventListener("scroll", f, !0), () => {
    window.removeEventListener("resize", f), window.removeEventListener("scroll", f, !0);
  }), [f]), typeof document > "u" ? null : Yl(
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
}), Yd = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
];
function lw(e) {
  if (e.state === "queued") return "Estimate · slicing…";
  if (e.state === "failed") return `Estimate · ${e.error ?? "unavailable"}`;
  const t = [
    e.grams ? `${Math.round(e.grams)} g` : null,
    e.seconds ? `${(e.seconds / 3600).toFixed(1)} hr` : null
  ].filter(Boolean);
  return `Estimate · ${t.length ? t.join(" · ") : "unavailable"}`;
}
const Xd = "nurb.exportFormat";
function cw() {
  try {
    const e = localStorage.getItem(Xd);
    if (Yd.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function B2({ partId: e, export: t, status: n, revision: i, runId: r, openIn: o }) {
  const [s, a] = R(cw), [l, c] = R(!1), [d, f] = R(null), [h, p] = R(null), m = V(null), x = V(null), y = V(null), b = V(null), N = V(0), v = V({ partId: e, revision: i, runId: r });
  U(() => {
    const C = v.current;
    C.partId === e && Object.is(C.revision, i) && Object.is(C.runId, r) || (v.current = { partId: e, revision: i, runId: r }, N.current += 1, f(null), p(null));
  }, [e, i, r]), U(() => {
    if (!l) return;
    const C = (E) => {
      const w = E.target;
      m.current?.contains(w) || b.current?.contains(w) || c(!1);
    }, T = (E) => {
      if (E.key === "Escape") {
        c(!1), x.current?.focus();
        return;
      }
      if (E.key !== "ArrowDown" && E.key !== "ArrowUp") return;
      const w = Array.from(y.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (w.length === 0) return;
      E.preventDefault();
      const W = E.key === "ArrowDown" ? 1 : -1, G = w.indexOf(document.activeElement), B = G === -1 ? W === 1 ? 0 : w.length - 1 : (G + W + w.length) % w.length;
      w[B].focus();
    };
    return document.addEventListener("pointerdown", C), document.addEventListener("keydown", T), () => {
      document.removeEventListener("pointerdown", C), document.removeEventListener("keydown", T);
    };
  }, [l]);
  const S = async (C, T) => {
    const E = ++N.current;
    f(C), p(null);
    try {
      await T(), E === N.current && c(!1);
    } catch (w) {
      if (E !== N.current) return;
      p(w instanceof Error ? w.message : "The export did not finish."), c(!0);
    } finally {
      E === N.current && f(null);
    }
  }, M = (C) => S(C, () => t(C)), P = (C) => {
    a(C);
    try {
      localStorage.setItem(Xd, C);
    } catch {
    }
    M(C);
  };
  return /* @__PURE__ */ g("div", { ref: m, className: "relative flex-1", children: [
    /* @__PURE__ */ g("div", { className: "flex h-9 w-full overflow-hidden rounded-control bg-accent text-white", children: [
      /* @__PURE__ */ g(
        "button",
        {
          type: "button",
          disabled: d !== null,
          onClick: () => {
            M(s);
          },
          className: "chrome btn-label inline-flex flex-1 items-center justify-center gap-2 px-3 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white disabled:hover:bg-transparent",
          children: [
            /* @__PURE__ */ u(H, { name: "download" }),
            d ? "Preparing…" : `Download ${s.toUpperCase()}`
          ]
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          ref: x,
          type: "button",
          "aria-haspopup": "menu",
          "aria-expanded": l,
          "aria-label": "Choose file type",
          title: "Choose file type",
          onClick: () => c((C) => !C),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-white/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white",
          children: /* @__PURE__ */ u(H, { name: "chevron-down" })
        }
      )
    ] }),
    l ? /* @__PURE__ */ g(
      Kd,
      {
        ref: b,
        anchor: x,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 overflow-hidden rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ u("span", { className: "mono-label text-muted", children: "File type" }),
            i != null ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: Sn(i) }) : null
          ] }),
          h ? /* @__PURE__ */ g("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ u("p", { className: "mono-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ u("p", { className: "mt-0.5", children: h })
          ] }) : null,
          /* @__PURE__ */ g(
            "div",
            {
              ref: y,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                Yd.map((C) => {
                  const T = d === C.format, E = s === C.format;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: d !== null,
                      "aria-current": E || void 0,
                      onClick: () => P(C.format),
                      className: I(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        E && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ u("span", { className: "mono-value uppercase text-ink", children: C.format }),
                          E ? /* @__PURE__ */ u(H, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          T ? /* @__PURE__ */ g("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                            /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                            "preparing"
                          ] }) : C.recommended ? /* @__PURE__ */ u("span", { className: "mono-caption ml-auto text-accent-ink", children: "Recommended" }) : null
                        ] }),
                        /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: C.caption })
                      ]
                    },
                    C.format
                  );
                }),
                o ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: d !== null,
                    onClick: () => {
                      S("slicer", o.open);
                    },
                    className: "mt-1 flex w-full flex-col gap-0.5 border-t border-line-soft px-3 pt-2.5 pb-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                    children: [
                      /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ g("span", { className: "mono-value uppercase text-ink", children: [
                          "Open in ",
                          o.name
                        ] }),
                        d === "slicer" ? /* @__PURE__ */ g("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                          /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                          "preparing"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: "Saves a 3MF and opens it there." })
                    ]
                  }
                ) : null,
                /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: d !== null,
                    onClick: () => {
                      M("gif");
                    },
                    className: "mt-1 flex w-full flex-col gap-0.5 border-t border-line-soft px-3 pt-2.5 pb-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                    children: [
                      /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ u("span", { className: "mono-value uppercase text-ink", children: "Turntable GIF" }),
                        d === "gif" ? /* @__PURE__ */ g("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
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
          n ? /* @__PURE__ */ u("div", { className: "chrome border-t border-line-soft bg-raised px-3 py-2", children: /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: lw(n) }) }) : null
        ]
      }
    ) : null
  ] });
}
function j2({
  folder: e,
  printers: t,
  current: n,
  defaultName: i,
  onPick: r,
  onAdd: o,
  onManage: s,
  triggerRef: a,
  onClose: l
}) {
  const c = V(null);
  return U(() => {
    const d = (h) => {
      const p = h.target;
      c.current?.contains(p) || a.current?.contains(p) || l();
    }, f = (h) => {
      h.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", d), document.addEventListener("keydown", f), () => {
      document.removeEventListener("pointerdown", d), document.removeEventListener("keydown", f);
    };
  }, [l, a]), /* @__PURE__ */ g(
    Kd,
    {
      ref: c,
      anchor: a,
      width: 254,
      align: "right",
      gap: 6,
      role: "menu",
      "aria-label": "Print on",
      className: "z-30 overflow-hidden rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
      children: [
        /* @__PURE__ */ g("div", { className: "flex h-6 items-center justify-between px-3 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: [
          /* @__PURE__ */ u("span", { children: "Print on" }),
          /* @__PURE__ */ u("span", { children: e ? "Whole project" : "This part" })
        ] }),
        t.map((d) => {
          const f = d.name === n;
          return /* @__PURE__ */ g(
            "button",
            {
              type: "button",
              role: "menuitemradio",
              "aria-checked": f,
              onClick: () => r(d.name),
              className: I(
                "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
                f ? "text-ink" : "text-ink-soft hover:text-ink"
              ),
              children: [
                /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: f ? /* @__PURE__ */ u(H, { name: "check" }) : null }),
                /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: d.label }),
                d.name === i ? /* @__PURE__ */ u("span", { className: "shrink-0 rounded-[2px] border border-line px-1 font-mono text-[9px] leading-[14px] tracking-[0.08em] text-muted uppercase", children: "Default" }) : null
              ]
            },
            d.name
          );
        }),
        /* @__PURE__ */ u("div", { className: "border-t border-line-soft", role: "separator" }),
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: o,
            className: "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 text-accent-ink transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
            children: [
              /* @__PURE__ */ u("span", { className: "size-3 shrink-0" }),
              /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: "+ Add a printer" })
            ]
          }
        ),
        s ? /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: s,
            className: "chrome flex w-full items-center gap-2 border-t border-line-soft bg-raised px-3 py-2 text-left font-mono text-[9.5px] leading-3 tracking-[0.08em] text-muted uppercase transition-colors hover:text-ink focus-visible:outline-none",
            children: [
              /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: "Manage printers in Settings" }),
              /* @__PURE__ */ u("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ u(H, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function Bi({
  label: e,
  trailing: t,
  inset: n = 18
}) {
  return /* @__PURE__ */ g(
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
const ss = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", jt = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", Jn = "font-mono text-[10px] leading-3 tracking-[0.08em] text-muted uppercase";
function z2({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: o,
  onClose: s
}) {
  const [a, l] = R("catalog"), [c, d] = R(""), [f, h] = R(null), [p, m] = R(""), [x, y] = R("256"), [b, N] = R("256"), [v, S] = R("256"), [M, P] = R(""), [C, T] = R(""), [E, w] = R(null);
  U(() => {
    const j = (ie) => {
      ie.key === "Escape" && s();
    };
    return window.addEventListener("keydown", j), () => window.removeEventListener("keydown", j);
  }, [s]);
  const W = me(() => {
    const j = c.trim().toLowerCase(), ie = j ? e.filter(
      (F) => F.label.toLowerCase().includes(j) || F.brand.toLowerCase().includes(j) || ss(F.bed).toLowerCase().includes(j)
    ) : e, J = [], q = /* @__PURE__ */ new Map();
    for (const F of ie)
      q.has(F.brand) || (q.set(F.brand, []), J.push(F.brand)), q.get(F.brand).push(F);
    return J.map((F) => ({ brand: F, rows: q.get(F) }));
  }, [e, c]), G = (j) => {
    j && !p.trim() && m(j.trim()), w(null), l("custom");
  }, B = () => {
    if (!o) return;
    const j = p.trim();
    if (!j) {
      w("Give this printer a name.");
      return;
    }
    const ie = [Number(x), Number(b), Number(v)];
    if (ie.some((J) => !Number.isFinite(J) || J < 10 || J > 2e3)) {
      w("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    w(null), o({
      label: j,
      bed: [ie[0], ie[1], ie[2]],
      ...M.trim() ? { slicer: M.trim() } : {},
      ...C ? { slicer_app: C } : {}
    });
  }, ee = E || i;
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (j) => j.target === j.currentTarget && s(),
      children: /* @__PURE__ */ g(
        "div",
        {
          className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Add a printer",
          children: [
            /* @__PURE__ */ u(
              Bi,
              {
                label: "Add a printer",
                inset: 16,
                trailing: /* @__PURE__ */ u($i, { icon: "xmark", label: "Close", onClick: s, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ g("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ g("div", { className: "flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: a === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimetres. Checks and print plates use it immediately." }),
                o ? /* @__PURE__ */ u(
                  Zr,
                  {
                    label: "Printer source",
                    options: [
                      { value: "catalog", label: "Catalog" },
                      { value: "custom", label: "Custom" }
                    ],
                    value: a,
                    onValueChange: (j) => {
                      w(null), l(j);
                    },
                    className: "shrink-0"
                  }
                ) : null
              ] }),
              a === "catalog" ? /* @__PURE__ */ g("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
                /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(H, { name: "search" }) }),
                /* @__PURE__ */ u(
                  "input",
                  {
                    name: "printer-search",
                    "aria-label": "Search printers",
                    placeholder: "SEARCH PRINTERS OR BED SIZE",
                    value: c,
                    onChange: (j) => d(j.target.value),
                    autoFocus: !0,
                    className: "min-w-0 flex-1 bg-transparent font-mono text-[10.5px] tracking-[0.08em] text-ink uppercase placeholder:text-faint focus:outline-none"
                  }
                )
              ] }) : null
            ] }),
            a === "catalog" ? /* @__PURE__ */ g(X, { children: [
              /* @__PURE__ */ u("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: W.length === 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
                /* @__PURE__ */ u("p", { className: "text-[13px] leading-[18px] text-muted", children: "No printer matches that." }),
                o ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    onClick: () => G(c),
                    className: "chrome mono-label self-start text-accent-ink transition-colors hover:text-accent",
                    children: [
                      "+ Add ",
                      c.trim() ? `"${c.trim()}"` : "a custom printer"
                    ]
                  }
                ) : null
              ] }) : W.map((j) => /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
                /* @__PURE__ */ u("div", { className: "flex h-6 items-center bg-raised px-5 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: j.brand }),
                j.rows.map((ie) => {
                  const J = f === ie.name;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      disabled: n,
                      "aria-pressed": J,
                      onClick: () => h(ie.name),
                      className: I(
                        "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                        J ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                      ),
                      children: [
                        /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: J ? /* @__PURE__ */ u(H, { name: "check" }) : null }),
                        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: ie.label }),
                        /* @__PURE__ */ u("span", { className: "shrink-0 font-mono text-[10px] leading-4 tracking-[0.08em] text-muted tabular-nums", children: ss(ie.bed) })
                      ]
                    },
                    ie.name
                  );
                })
              ] }, j.brand)) }),
              ee ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ee }) : null,
              /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                o ? /* @__PURE__ */ g("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
                  "Not listed?",
                  " ",
                  /* @__PURE__ */ u(
                    "button",
                    {
                      type: "button",
                      onClick: () => G(c),
                      className: "chrome text-accent-ink underline underline-offset-2 transition-colors hover:text-accent",
                      children: "Add a custom printer"
                    }
                  )
                ] }) : /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: "Not listed? Pick the one with the closest bed size. That is all the checks use." }),
                /* @__PURE__ */ u(ve, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                /* @__PURE__ */ u(
                  ve,
                  {
                    variant: "accent",
                    size: "md",
                    className: "px-3.5",
                    disabled: !f || n,
                    onClick: () => f && r(f),
                    children: n ? "Adding" : "Add printer"
                  }
                )
              ] })
            ] }) : /* @__PURE__ */ g(
              "form",
              {
                className: "flex min-h-0 flex-1 flex-col",
                onSubmit: (j) => {
                  j.preventDefault(), B();
                },
                children: [
                  /* @__PURE__ */ g("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Jn, children: "Printer name" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "custom-printer-name",
                          className: jt,
                          placeholder: "e.g. Custom CoreXY 270",
                          value: p,
                          onChange: (j) => m(j.target.value),
                          autoFocus: !0
                        }
                      )
                    ] }),
                    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Jn, children: "Build volume (mm)" }),
                      /* @__PURE__ */ g("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase", children: "Width (X)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-x",
                              inputMode: "decimal",
                              className: `${jt} font-mono tabular-nums`,
                              value: x,
                              onChange: (j) => y(j.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase", children: "Depth (Y)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-y",
                              inputMode: "decimal",
                              className: `${jt} font-mono tabular-nums`,
                              value: b,
                              onChange: (j) => N(j.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase", children: "Height (Z)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-z",
                              inputMode: "decimal",
                              className: `${jt} font-mono tabular-nums`,
                              value: v,
                              onChange: (j) => S(j.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    t && t.length > 0 ? /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Jn, children: "Preferred slicer" }),
                      /* @__PURE__ */ g(
                        "select",
                        {
                          name: "slicer-app",
                          className: jt,
                          value: C,
                          onChange: (j) => T(j.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            t.map((j) => /* @__PURE__ */ u("option", { value: j.name, children: j.label }, j.name))
                          ]
                        }
                      )
                    ] }) : null,
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Jn, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "slicer-profile",
                          className: jt,
                          placeholder: "e.g. Voron 2.4 300",
                          value: M,
                          onChange: (j) => P(j.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                    ] })
                  ] }),
                  ee ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ee }) : null,
                  /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ u(ve, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                    /* @__PURE__ */ u(ve, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
                  ] })
                ]
              }
            )
          ]
        }
      )
    }
  );
}
const wt = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", un = "font-mono text-[10px] leading-3 tracking-[0.08em] text-muted uppercase";
function _2({
  printer: e,
  sharedModel: t,
  slicers: n,
  busy: i,
  error: r,
  onSave: o,
  onReset: s,
  onClose: a
}) {
  const l = e.id ? e.name : e.label, [c, d] = R(l), [f, h] = R(e.nozzle), [p, m] = R(String(e.bed[0] ?? 256)), [x, y] = R(String(e.bed[1] ?? 256)), [b, N] = R(String(e.bed[2] ?? 256)), [v, S] = R(e.slicer ?? ""), [M, P] = R(e.slicer_app ?? ""), [C, T] = R(null), [E, w] = R(l);
  U(() => {
    const B = (ee) => {
      ee.key === "Escape" && a();
    };
    return window.addEventListener("keydown", B), () => window.removeEventListener("keydown", B);
  }, [a]);
  const W = () => {
    const B = c.trim();
    if (!B) {
      T("Give this printer a name.");
      return;
    }
    const ee = [Number(p), Number(x), Number(b)];
    if (ee.some((j) => !Number.isFinite(j) || j < 10 || j > 2e3)) {
      T("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    T(null), w(c), o({
      ...e.id ? { name: B, nozzle: f } : { label: B },
      bed: [ee[0], ee[1], ee[2]],
      slicer: v.trim(),
      slicer_app: M
    });
  }, G = C || (E === c ? r : null);
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (B) => B.target === B.currentTarget && a(),
      children: /* @__PURE__ */ g(
        "div",
        {
          className: "panel flex max-h-full w-[480px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": `Edit ${l}`,
          children: [
            /* @__PURE__ */ u(
              Bi,
              {
                label: "Edit printer",
                inset: 16,
                trailing: /* @__PURE__ */ u($i, { icon: "xmark", label: "Close", onClick: a, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ g(
              "form",
              {
                className: "flex min-h-0 flex-col",
                onSubmit: (B) => {
                  B.preventDefault(), W();
                },
                children: [
                  /* @__PURE__ */ g("div", { className: "flex flex-col gap-3.5 overflow-y-auto px-5 py-4", children: [
                    /* @__PURE__ */ g("div", { className: "flex items-end gap-2.5", children: [
                      /* @__PURE__ */ g("label", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: un, children: "Printer name" }),
                        /* @__PURE__ */ u(
                          "input",
                          {
                            name: "edit-printer-name",
                            className: wt,
                            value: c,
                            maxLength: 80,
                            onChange: (B) => {
                              d(B.target.value), T(null);
                            },
                            autoFocus: !0
                          }
                        )
                      ] }),
                      e.nozzles && /* @__PURE__ */ g("label", { className: "flex w-28 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: un, children: "Nozzle" }),
                        /* @__PURE__ */ u("select", { name: "edit-nozzle", className: wt, value: f, onChange: (B) => h(B.target.value), children: e.nozzles.map((B) => /* @__PURE__ */ g("option", { value: B, children: [
                          B,
                          " mm"
                        ] }, B)) })
                      ] })
                    ] }),
                    t && /* @__PURE__ */ g("p", { className: "border-t border-line-soft pt-3 text-[12px] leading-4 text-muted", children: [
                      "Build volume and slicer settings apply to all your ",
                      e.label,
                      " printers."
                    ] }),
                    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ g("div", { className: "flex items-center justify-between gap-2", children: [
                        /* @__PURE__ */ u("span", { className: un, children: "Build volume (mm)" }),
                        e.default_bed ? /* @__PURE__ */ g("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase tabular-nums", children: [
                          "Default ",
                          ss(e.default_bed),
                          " mm"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ g("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase", children: "Width (X)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "edit-bed-x",
                              inputMode: "decimal",
                              className: `${wt} font-mono tabular-nums`,
                              value: p,
                              onChange: (B) => m(B.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase", children: "Depth (Y)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "edit-bed-y",
                              inputMode: "decimal",
                              className: `${wt} font-mono tabular-nums`,
                              value: x,
                              onChange: (B) => y(B.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase", children: "Height (Z)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "edit-bed-z",
                              inputMode: "decimal",
                              className: `${wt} font-mono tabular-nums`,
                              value: b,
                              onChange: (B) => N(B.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: un, children: "Preferred slicer" }),
                      /* @__PURE__ */ g(
                        "select",
                        {
                          name: "edit-slicer-app",
                          className: wt,
                          value: M,
                          onChange: (B) => P(B.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            (n ?? []).map((B) => /* @__PURE__ */ u("option", { value: B.name, children: B.label }, B.name))
                          ]
                        }
                      )
                    ] }),
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: un, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "edit-slicer-profile",
                          className: wt,
                          placeholder: "e.g. Elegoo Centauri Carbon",
                          value: v,
                          onChange: (B) => S(B.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight." })
                    ] })
                  ] }),
                  G ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: G }) : null,
                  /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center gap-3 border-t border-line-soft px-5 py-4", children: [
                    !e.custom && e.customized && s ? /* @__PURE__ */ u(
                      "button",
                      {
                        type: "button",
                        disabled: i,
                        onClick: s,
                        className: "chrome mono-label text-muted transition-colors hover:text-ink disabled:opacity-50",
                        children: "Reset model settings"
                      }
                    ) : null,
                    /* @__PURE__ */ u("div", { className: "flex-1" }),
                    /* @__PURE__ */ u(ve, { size: "md", className: "px-3.5", onClick: a, children: "Cancel" }),
                    /* @__PURE__ */ u(ve, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: i, children: i ? "Saving" : "Save" })
                  ] })
                ]
              }
            )
          ]
        }
      )
    }
  );
}
const uw = "" + new URL("nurb-lockup.svg", import.meta.url).href, dw = "" + new URL("nurb-mark-16.svg", import.meta.url).href, fw = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, hw = "" + new URL("nurb-mark-small.svg", import.meta.url).href, pw = "" + new URL("favicon.svg", import.meta.url).href, mw = "" + new URL("auth-plane.svg", import.meta.url).href, gw = "" + new URL("ghost-bracket.svg", import.meta.url).href, xw = "" + new URL("404-squiggle.svg", import.meta.url).href, Qd = { lockup: uw, mark: dw, markOutline: fw, markSmall: hw, favicon: pw, authPlane: mw, ghostBracket: gw, squiggle: xw }, Zd = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), dn = 240, ei = 148;
function ut(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function Jd({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((w) => w > 0) ? e : null, r = i ?? [1, 1, 1], o = Math.max(...r), [s, a, l] = r.map((w) => w / o), c = [
    ut(0, 0, 0),
    ut(s, 0, 0),
    ut(s, a, 0),
    ut(0, a, 0),
    ut(0, 0, l),
    ut(s, 0, l),
    ut(s, a, l),
    ut(0, a, l)
  ], d = c.map((w) => w[0]), f = c.map((w) => w[1]), h = Math.min(...d), p = Math.max(...d), m = Math.min(...f), x = Math.max(...f), y = Math.min((dn - 60) / (p - h), (ei - 40) / (x - m)), b = dn / 2 - (h + p) / 2 * y, N = ei / 2 - (m + x) / 2 * y, v = (w) => `${(c[w][0] * y + b).toFixed(1)},${(c[w][1] * y + N).toFixed(1)}`, S = `${v(4)} ${v(5)} ${v(6)} ${v(7)}`, M = `${v(3)} ${v(2)} ${v(6)} ${v(7)}`, P = `${v(1)} ${v(2)} ${v(6)} ${v(5)}`, C = dn / 2, T = Math.max(...c.map((w) => w[1])) * y + N + 6, E = (p - h) * y / 2 + 8;
  return t || !i ? /* @__PURE__ */ u("svg", { viewBox: `0 0 ${dn} ${ei}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ g("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ u("polygon", { points: S }),
    /* @__PURE__ */ u("polygon", { points: M }),
    /* @__PURE__ */ u("polygon", { points: P })
  ] }) }) : /* @__PURE__ */ g("svg", { viewBox: `0 0 ${dn} ${ei}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ u("ellipse", { cx: C, cy: T, rx: E, ry: E * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ g("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("polygon", { points: S, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ u("polygon", { points: M, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ u("polygon", { points: P, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const yw = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', bw = yw.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function U2({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-9 w-[130px]" }[e], i = /* @__PURE__ */ u(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: bw }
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
const vw = le.out, ww = { duration: 0 }, kw = typeof window > "u" ? U : Lt;
function Nw({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = V(null), [r, o] = R({ status: "loading", instant: !1 }), s = V(t);
  s.current = t;
  const a = V(n);
  return a.current = n, kw(() => {
    const l = i.current, c = (m, x) => o((y) => y.status === m && y.instant === x ? y : { status: m, instant: x });
    if (!l || !e) {
      c("loading", !1);
      return;
    }
    let d = !0;
    const f = l.complete && l.naturalWidth > 0, h = () => {
      d && (c("ready", f), s.current?.());
    }, p = () => {
      d && (c("error", f), a.current?.());
    };
    return l.complete ? (f ? h() : p(), () => {
      d = !1;
    }) : (c("loading", !1), l.addEventListener("load", h), l.addEventListener("error", p), () => {
      d = !1, l.removeEventListener("load", h), l.removeEventListener("error", p);
    });
  }, [e]), { ref: i, status: r.status, instant: r.instant, loaded: r.status === "ready" };
}
function Tw({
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
  const f = ue() === !0, { ref: h, status: p, instant: m } = Nw({ src: e, onReady: l, onError: c }), x = p === "ready", y = f || m, b = y ? ww : { duration: Q.arrive, ease: vw };
  return /* @__PURE__ */ g(
    "div",
    {
      "aria-busy": p === "loading",
      "data-status": p,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: I("relative w-full overflow-hidden rounded-[6px]", d),
      children: [
        /* @__PURE__ */ u(
          K.img,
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
              y ? { opacity: x ? 1 : 0, filter: "blur(0px)", scale: 1 } : x ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: `blur(${o}px)`, scale: 1.06 }
            ),
            transition: b
          }
        ),
        p === "error" ? /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ u(H, { name: "image" }) }) : null
      ]
    }
  );
}
const Ol = 3e4;
function Sw(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = R(() => Date.now());
  return U(() => {
    if (!e || Number.isNaN(n)) return;
    const o = n + Ol - Date.now();
    if (o <= 0) return;
    const s = setTimeout(() => r(Date.now()), o);
    return () => clearTimeout(s);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < Ol : !1;
}
function W2({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const o = Px(e.bbox), s = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Yu(e.builtAt), l = e.status === "failed", c = e.status === "building", d = e.status === "draft", f = Sw(c, e.buildingSince), h = Sd(), p = ec(), m = e.thumbnailUrl && p ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
  return /* @__PURE__ */ g(
    "div",
    {
      onContextMenu: (x) => h.open(x, i ? void 0 : n),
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
                Tw,
                {
                  src: m,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ u(Jd, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
          Oi,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ u(Cw, { name: e.name, onDone: (x) => r?.(x) }) : /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ u("span", { className: "text-warn", children: /* @__PURE__ */ u(H, { name: "warning" }) }) : c ? /* @__PURE__ */ u(
              "span",
              {
                "data-build": f ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${f ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "built" ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(H, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ u("p", { className: "mono-caption truncate text-muted normal-case [letter-spacing:0.08em]", children: [o ? `${o} mm` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ g("div", { className: "mono-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted [letter-spacing:0.08em]", children: [
          d ? /* @__PURE__ */ g("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ u("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ u("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : s ?? (d ? "" : Sn(e.revision)) })
        ] })
      ]
    }
  );
}
function Cw({ name: e, onDone: t }) {
  const [n, i] = R(e), r = V(!1), o = (s) => {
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
function H2({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = Sd(), r = ec(), o = Yu(e.builtAt), s = e.pictures.slice(0, 4);
  return /* @__PURE__ */ g("div", { onContextMenu: (a) => i.open(a, n), className: "group relative", children: [
    i.menu,
    /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-x-4 -top-2 h-6 rounded-t-[6px] border border-line bg-raised" }),
    /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-x-2 -top-1 h-6 rounded-t-[6px] border border-panel-edge bg-ground" }),
    /* @__PURE__ */ g("div", { className: "relative flex flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]", children: [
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
          className: I(
            "grid h-[148px] gap-px overflow-hidden rounded-t-[6px] border-b border-line-soft bg-line-soft",
            s.length > 1 ? "grid-cols-2" : "grid-cols-1",
            s.length > 2 ? "grid-rows-2" : "grid-rows-1"
          ),
          children: s.length === 0 ? /* @__PURE__ */ u("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ u(H, { name: "folder" }) }) : (
            // Three pictures leave the fourth cell, which stays the card's own ground.
            [...s, ...s.length === 3 ? [null] : []].map((a, l) => /* @__PURE__ */ u("div", { className: "min-h-0 bg-ground", children: a ? a.thumbnailUrl ? /* @__PURE__ */ u(
              "img",
              {
                loading: "lazy",
                decoding: "async",
                src: r ? `${a.thumbnailUrl}&theme=dark` : a.thumbnailUrl,
                alt: "",
                className: "size-full object-contain p-1.5"
              }
            ) : /* @__PURE__ */ u(Jd, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
        Oi,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(H, { name: "folder" }) }),
          /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name })
        ] }),
        /* @__PURE__ */ g("p", { className: "mono-caption truncate text-muted normal-case [letter-spacing:0.08em]", children: [
          e.parts,
          " ",
          e.parts === 1 ? "part" : "parts"
        ] })
      ] }),
      /* @__PURE__ */ g("div", { className: "mono-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted [letter-spacing:0.08em]", children: [
        /* @__PURE__ */ g("span", { className: "flex items-center gap-2", children: [
          e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
          e.designing ? "Being designed" : o ? `Built ${o}` : e.parts ? "Not built yet" : "No parts yet"
        ] }),
        /* @__PURE__ */ u("span", { children: "Project" })
      ] })
    ] })
  ] });
}
function G2({
  caption: e = "Describe a part and it builds here, live.",
  firstRun: t = !1,
  primary: n,
  secondary: i,
  children: r
}) {
  return /* @__PURE__ */ g("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    r ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", style: Zd(Qd.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: "Empty shelf. What’s rattling around your bench?" }),
      /* @__PURE__ */ u("p", { className: "mono-caption text-on-stage-muted [letter-spacing:0.11em]", children: e }),
      t ? /* @__PURE__ */ u("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    n || i ? /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-3", children: [
      n ? /* @__PURE__ */ u(ve, { variant: "accent", size: "lg", icon: n.icon, onClick: n.onClick, children: n.label }) : null,
      i ? /* @__PURE__ */ u(ve, { variant: "outline", size: "md", icon: i.icon, onClick: i.onClick, disabled: i.disabled, children: i.label }) : null
    ] }) : null,
    r
  ] });
}
function q2({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ g("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: Zd(Qd.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "mono-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
function K2({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: o }) {
  return /* @__PURE__ */ g(
    "div",
    {
      className: I("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
      style: r == null ? i : { ...i, paddingTop: r },
      ...o ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        /* @__PURE__ */ u("div", { className: "flex min-h-0 flex-1 gap-4", children: t })
      ]
    }
  );
}
function Aw({
  children: e,
  className: t,
  onContextMenu: n
}) {
  return /* @__PURE__ */ u(
    "div",
    {
      onContextMenu: n,
      className: I("relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden", t),
      children: e
    }
  );
}
function Y2({ children: e, className: t }) {
  return /* @__PURE__ */ u(Aw, { className: I("items-center justify-center", t), children: e });
}
const Bl = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, Mw = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function Pw(e, t) {
  return Mw.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
function X2({ items: e, saved: t, onManage: n }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((i) => {
      const r = !!t?.length && !Pw(i, t);
      return /* @__PURE__ */ g("li", { className: "flex items-start gap-2 border-t border-line-soft px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ u(
          "span",
          {
            className: "size-2 rounded-full",
            style: i.kind === "oring" ? { border: `2px solid ${Bl.oring}` } : { backgroundColor: Bl[i.kind] ?? "#5A5E66" }
          }
        ) }),
        /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-1 flex-col gap-0.5", children: [
          /* @__PURE__ */ u("span", { className: "text-[13px] leading-[18px] text-ink-soft", children: i.name }),
          i.note ? /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: i.note }) : null,
          r ? /* @__PURE__ */ u("span", { className: "mono-caption text-warn", children: "Not in your hardware" }) : null
        ] }),
        /* @__PURE__ */ g("span", { className: "w-8 shrink-0 text-right font-mono text-[11px] leading-[18px] text-ink", children: [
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
function Q2(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const o = t.get(r.name), s = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, o ? { ...o, count: o.count + r.count } : { ...r, note: s ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function Z2({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ g(
    "header",
    {
      className: "panel chrome flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        t,
        i,
        n ? /* @__PURE__ */ g(X, { children: [
          /* @__PURE__ */ u("div", { className: "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function J2() {
  return /* @__PURE__ */ u("div", { className: "h-full w-px bg-line" });
}
function Ew({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: I("flex h-full items-center px-4", t), children: e });
}
function ek({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ u(Ew, { className: n, children: /* @__PURE__ */ g("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ u("span", { className: "mono-label text-[9px] leading-[10px] text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: t })
  ] }) });
}
function tk({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: I("flex h-full items-center gap-1 px-3", t), children: e });
}
function nk({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: o }) {
  return /* @__PURE__ */ g("section", { className: "panel flex w-[372px] shrink-0 flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ u("div", { ...o ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ u(
      Bi,
      {
        label: e.label,
        inset: 16,
        trailing: t || e.trailing ? /* @__PURE__ */ g("span", { className: "flex items-center gap-2", children: [
          e.trailing,
          t
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ u("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ u("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
function Dw(e) {
  const t = Math.max(0, Math.round(e / 60));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function gr({ value: e, unit: t }) {
  return /* @__PURE__ */ g("span", { className: "flex items-baseline gap-1", children: [
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t })
  ] });
}
function Lw({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function ik({
  count: e,
  variantPicker: t,
  pinned: n,
  params: i,
  readouts: r,
  warnCount: o = 0,
  failCount: s = 0,
  disclosures: a,
  actions: l
}) {
  const c = s > 0 ? s : o;
  return /* @__PURE__ */ g("aside", { className: "panel flex w-[288px] shrink-0 flex-col overflow-hidden", children: [
    /* @__PURE__ */ u(Bi, { label: "Parameters", inset: 16, trailing: t ?? e }),
    /* @__PURE__ */ g("div", { className: "flex min-h-0 flex-1 flex-col overflow-y-auto", children: [
      n && n.length > 0 ? /* @__PURE__ */ g(X, { children: [
        /* @__PURE__ */ u(Lw, { children: "Set by the plan" }),
        /* @__PURE__ */ u("ul", { className: "flex flex-col gap-1.5 px-4 pb-1", children: n.map((d) => /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(H, { name: "lock" }) }),
          /* @__PURE__ */ u("span", { className: "mono-label truncate text-muted", children: Me(d.name) }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          /* @__PURE__ */ u("span", { className: "mono-value text-right text-ink", children: d.value })
        ] }, d.name)) })
      ] }) : null,
      i
    ] }),
    /* @__PURE__ */ g("div", { className: "min-h-0 overflow-y-auto border-t border-line bg-ground", children: [
      r ? /* @__PURE__ */ g("div", { className: "chrome flex items-center justify-between px-4 py-2.5", children: [
        /* @__PURE__ */ u(gr, { value: r.grams == null ? "-" : String(Math.round(r.grams)), unit: "g" }),
        /* @__PURE__ */ u(gr, { value: r.seconds == null ? "-" : Dw(r.seconds), unit: "hr" }),
        /* @__PURE__ */ u(gr, { value: r.heightMm == null ? "-" : String(Math.round(r.heightMm)), unit: "mm" })
      ] }) : null,
      /* @__PURE__ */ u("div", { className: "h-px bg-line-soft" }),
      c > 0 && !a ? /* @__PURE__ */ g("div", { className: "flex items-center gap-2 px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: s > 0 ? "text-fail" : "text-warn", children: /* @__PURE__ */ u(H, { name: s > 0 ? "xmark" : "warning" }) }),
        /* @__PURE__ */ g("span", { className: "mono-label text-ink", children: [
          c,
          " ",
          s > 0 ? c === 1 ? "fail" : "fails" : c === 1 ? "warn" : "warns"
        ] })
      ] }) : null,
      a,
      /* @__PURE__ */ u("div", { className: "flex gap-2 p-4", children: l })
    ] })
  ] });
}
const Rw = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, Vw = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function rk({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: o }) {
  const s = Rw[n];
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-8 w-full items-center gap-2 px-4 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          s ? /* @__PURE__ */ u("span", { className: I("shrink-0", Vw[n]), children: /* @__PURE__ */ u(H, { name: s }) }) : null,
          /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          t ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t }) : null,
          /* @__PURE__ */ u("span", { className: I("shrink-0 text-muted transition-transform", i && "rotate-180"), children: /* @__PURE__ */ u(H, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u("div", { hidden: !i, className: "max-h-48 overflow-y-auto border-t border-line-soft", children: o })
  ] });
}
const jl = le.out;
function ef(e, t = 900) {
  const [n, i] = R({ direction: null, from: e, changeId: 0, flashing: !1 }), r = V(e), o = V(null);
  return U(() => {
    const s = r.current;
    Object.is(s, e) || (r.current = e, e - s !== 0 && (i((a) => ({
      direction: e > s ? "up" : "down",
      from: s,
      changeId: a.changeId + 1,
      flashing: !0
    })), o.current && clearTimeout(o.current), o.current = setTimeout(() => {
      o.current = null, i((a) => a.flashing ? { ...a, flashing: !1 } : a);
    }, t)));
  }, [e, t]), U(() => () => o.current ? clearTimeout(o.current) : void 0, []), n;
}
function sk({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: o, flashing: s, changeId: a } = ef(e, i), l = ue(), c = t ? t(e) : String(e), [d, f] = R(c);
  U(() => {
    const m = setTimeout(() => f(c), 700);
    return () => clearTimeout(m);
  }, [c]);
  const h = { duration: l ? 0 : Q.settle, ease: jl }, p = { duration: l ? 0 : Q.tick * 2, ease: jl };
  return /* @__PURE__ */ g(
    "span",
    {
      "data-direction": s ? o : void 0,
      className: I(
        "mono-value relative inline-grid grid-flow-col items-center gap-1 rounded-[3px] px-1 py-px transition-colors",
        s ? o === "up" ? "text-pass" : "text-fail" : "text-ink",
        r
      ),
      children: [
        o ? /* @__PURE__ */ u(
          K.span,
          {
            "aria-hidden": !0,
            initial: { opacity: 0 },
            animate: { opacity: s ? 1 : 0 },
            transition: h,
            className: I(
              "pointer-events-none absolute inset-0 rounded-[3px]",
              o === "up" ? "bg-pass-wash" : "bg-fail-wash"
            )
          }
        ) : null,
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ u(Te, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
          K.span,
          {
            initial: l ? { opacity: 0 } : { opacity: 0, y: o === "down" ? "-0.85em" : "0.85em" },
            animate: { opacity: 1, y: "0em" },
            exit: { opacity: 0, y: o === "down" ? "0.7em" : "-0.7em", transition: p },
            transition: p,
            className: "col-start-1 row-start-1",
            children: c
          },
          a
        ) }) }),
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ u(Te, { initial: !1, children: s && o ? /* @__PURE__ */ u(
          K.svg,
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
const Fw = le.out;
function ok({ findings: e, verdict: t, highlight: n, onHighlight: i }) {
  const r = ue(), o = e.length, { direction: s, flashing: a } = ef(o), l = a && !r, c = s === "up", d = o > 0 ? `${o} ${o === 1 ? "finding" : "findings"} to fix.` : t === "none" ? "Nothing checked yet" : t === "fail" ? "The build stopped before the checks ran" : "Nothing to fix. Checks pass at these numbers.", f = /* @__PURE__ */ u(
    "p",
    {
      "aria-live": "polite",
      className: I(
        "mono-caption py-1 text-center transition-colors duration-(--duration-settle) ease-out-strong",
        l ? c ? "bg-fail-wash text-fail" : "bg-pass-wash text-pass" : "text-muted"
      ),
      children: d
    }
  );
  return o === 0 ? f : /* @__PURE__ */ g(X, { children: [
    f,
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((h, p) => (
      // Keyed by what the finding says, not by where it sits, so a rebuild that
      // changes nothing leaves the rows alone instead of replaying the entrance.
      /* @__PURE__ */ u(
        K.li,
        {
          initial: { opacity: 0, y: 4 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: r ? 0 : Q.settle, ease: Fw, delay: r ? 0 : p * 0.06 },
          children: /* @__PURE__ */ g(
            "button",
            {
              type: "button",
              "aria-pressed": n === p,
              onMouseEnter: () => i?.(p),
              onClick: () => i?.(n === p ? null : p),
              className: I(
                "flex w-full items-start gap-2 px-4 py-2 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
                n === p && "bg-raised"
              ),
              children: [
                /* @__PURE__ */ u("span", { className: I("mt-0.5 shrink-0", h.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(H, { name: h.severity === "fail" ? "xmark" : "warning" }) }),
                /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-col gap-1", children: [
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
function ak({ asked: e, kept: t, placed: n, shown: i, onToggle: r }) {
  const o = e - t;
  return o <= 0 ? null : /* @__PURE__ */ g(
    "button",
    {
      type: "button",
      "aria-pressed": i,
      onClick: r,
      className: I(
        "flex w-full items-start gap-2 border-t border-line-soft px-4 py-2 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        i && "bg-raised"
      ),
      children: [
        /* @__PURE__ */ u("span", { className: I("mt-0.5 shrink-0", i ? "text-sharp" : "text-muted"), children: /* @__PURE__ */ u(H, { name: "eye" }) }),
        /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ g("span", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ g("span", { className: "mono-label text-ink", children: [
              o,
              " sharp ",
              o === 1 ? "edge" : "edges"
            ] }),
            /* @__PURE__ */ u("span", { className: "flex-1" }),
            /* @__PURE__ */ u("span", { className: "mono-caption text-accent-ink", children: i ? "Hide" : "Show" })
          ] }),
          /* @__PURE__ */ g("span", { className: "text-chat text-ink-soft", children: [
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
const Iw = le.out;
function lk({
  open: e = !0,
  revision: t,
  shownRevision: n,
  error: i
}) {
  const r = ue();
  return /* @__PURE__ */ u(Te, { children: e ? /* @__PURE__ */ g(
    K.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: r ? 0 : Q.settle, ease: Iw },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(H, { name: "warning" }) }),
        /* @__PURE__ */ g("span", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ g("span", { className: "mono-label text-fail", children: [
            Sn(t),
            " failed at these values"
          ] }),
          i ? /* @__PURE__ */ u("span", { className: "text-chat text-ink", children: i }) : null,
          n != null ? /* @__PURE__ */ g("span", { className: "text-chat text-ink-soft", children: [
            "Showing ",
            Sn(n).toLowerCase(),
            ", the last one that built."
          ] }) : null
        ] })
      ]
    }
  ) : null });
}
function ck({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "panel chrome absolute top-4 left-4 flex h-7 items-center gap-2 rounded-full px-3", children: [
    /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e })
  ] });
}
const $w = le.out;
function uk({ open: e, expected: t }) {
  return /* @__PURE__ */ u(Te, { children: e ? /* @__PURE__ */ u(Ow, { expected: t ?? null }, "building") : null });
}
function Ow({ expected: e }) {
  const t = ue(), [n] = R(() => performance.now()), [i, r] = R(0), [o, s] = R(!1);
  return U(() => {
    const a = setInterval(() => r((performance.now() - n) / 1e3), 100), l = requestAnimationFrame(() => s(!0));
    return () => {
      clearInterval(a), cancelAnimationFrame(l);
    };
  }, [n]), /* @__PURE__ */ g(
    K.div,
    {
      role: "status",
      initial: { opacity: 0, y: t ? 0 : -6 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: t ? 0 : -6 },
      transition: { duration: Q.settle, ease: $w },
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
        /* @__PURE__ */ u("span", { className: "mono-label w-9 text-right whitespace-nowrap text-muted tabular-nums", children: On(i) }),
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
const Bw = le.out;
function dk({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const o = ue() === !0, s = o ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ g(
    K.div,
    {
      ...s,
      transition: { duration: o ? 0 : Q.settle, ease: Bw },
      className: I("panel flex w-[260px] flex-col gap-2 p-4", r),
      role: "status",
      children: [
        /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: "Update" }),
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ g("h2", { className: "font-display text-[15px] leading-5 tracking-[-0.02em] text-ink", children: [
            "nurb ",
            e,
            " is ready"
          ] }),
          /* @__PURE__ */ u("p", { className: "text-[13px] leading-[18px] text-muted", children: t ? "Closing and reopening nurb." : "Downloaded. Restart to finish." })
        ] }),
        /* @__PURE__ */ g("div", { className: "mt-1 flex items-center gap-2", children: [
          t || !n ? null : /* @__PURE__ */ u(ve, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ u(ve, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const jw = le.out, zl = [100, 93, 97, 88, 95, 91];
function zw(e, t) {
  return t > 1 && e === t - 1 ? 62 : zl[(e * 7 + 3) % zl.length];
}
function _w({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = R(!1), o = V(0);
  return U(() => {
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
function fk({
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
  const { showSkeleton: c } = _w({ loading: e, delay: o, minVisible: s }), d = ue(), f = V(null), h = V(null), [p, m] = R(!1), x = r ?? n * i, y = { duration: d ? 0 : Q.settle, ease: jw };
  return U(() => {
    const b = f.current;
    if (!b || typeof ResizeObserver > "u") return;
    const N = () => m(b.scrollHeight - b.clientHeight > 1);
    N();
    const v = new ResizeObserver(N);
    return v.observe(b), h.current && v.observe(h.current), () => v.disconnect();
  }, []), /* @__PURE__ */ g(
    "div",
    {
      ref: f,
      "aria-busy": e,
      "aria-label": a,
      tabIndex: p ? 0 : void 0,
      style: { height: x },
      className: I("relative grid overflow-y-auto overscroll-contain text-ink-soft", l),
      children: [
        /* @__PURE__ */ u(
          K.div,
          {
            ref: h,
            className: "col-start-1 row-start-1 min-w-0",
            initial: !1,
            animate: { opacity: c ? 0 : 1 },
            transition: y,
            style: { pointerEvents: c ? "none" : void 0 },
            children: t
          }
        ),
        /* @__PURE__ */ u(Te, { initial: !1, children: c ? /* @__PURE__ */ u(
          K.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: y,
            children: Array.from({ length: n }, (b, N) => /* @__PURE__ */ u("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ u("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${zw(N, n)}%` } }) }, N))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ u("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const _l = le.out, Ul = 0.35, Uw = 2200;
function hk({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: o = "Complete",
  className: s
}) {
  const a = ue(), l = Fe(), [c, d] = R(0), f = e === null;
  U(() => {
    if (!f || a) return;
    const v = performance.now();
    let S = requestAnimationFrame(function M() {
      const P = Ul * (1 - Math.exp(-(performance.now() - v) / Uw));
      d((C) => Math.max(C, P)), Ul - P > 2e-3 && (S = requestAnimationFrame(M));
    });
    return () => cancelAnimationFrame(S);
  }, [f, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), p = Math.max(f ? c : 0, h), m = n ? Math.round(p * n) / n : p, x = Math.round(m * 100), y = !f && m >= 1, b = f ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${x}%` }, N = { duration: a ? 0 : Q.settle, ease: _l };
  return /* @__PURE__ */ g("div", { className: I("w-full", s), children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ u("span", { id: l, className: "mono-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ g("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ u(
          K.span,
          {
            className: "mono-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: f ? 1 : 0 },
            transition: N,
            children: r
          }
        ),
        /* @__PURE__ */ g(
          K.span,
          {
            className: "mono-value col-start-1 row-start-1 whitespace-nowrap text-ink",
            initial: !1,
            animate: { opacity: f ? 0 : 1 },
            transition: N,
            children: [
              x,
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
        children: n ? /* @__PURE__ */ u("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (v, S) => /* @__PURE__ */ u(
          K.span,
          {
            "data-lit": S < Math.round(m * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: S < Math.round(m * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : Q.tick, ease: _l }
          },
          S
        )) }) : /* @__PURE__ */ u(
          K.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: m },
            transition: N
          }
        )
      }
    ),
    /* @__PURE__ */ u("span", { "aria-live": "polite", className: "sr-only", children: y ? o : f ? r : "" })
  ] });
}
const xr = le.out, Wl = { duration: 0 }, Hl = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function Ww({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, o] = R(t), s = e ?? r, a = V(n);
  a.current = n;
  const l = V(i);
  l.current = i;
  const c = ae((m) => {
    o(m), a.current?.(m);
  }, []), d = ae(() => c("folded"), [c]), f = ae(() => c("open"), [c]), h = ae(() => c(s === "open" ? "folded" : "open"), [c, s]), p = ae(() => {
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
    dismiss: p
  };
}
function pk({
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
  const h = ue() === !0, p = Fe(), m = `${p}-body`, x = `${p}-title`, { state: y, open: b, dismissed: N, toggle: v, fold: S, dismiss: M } = Ww({
    state: s,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), P = !!(t || n || i), C = { duration: h ? 0 : Q.settle, ease: xr };
  return /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u(
      K.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: N ? 0 : "auto", opacity: N ? 0 : 1 },
        transition: C,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ g(
          "div",
          {
            role: "region",
            "aria-labelledby": x,
            className: I("rounded-[12px] border", Hl[r].surface, f),
            children: [
              /* @__PURE__ */ g("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("flex shrink-0", Hl[r].mark), children: /* @__PURE__ */ u(H, { name: r === "neutral" ? "box" : "warning" }) }),
                P ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    onClick: v,
                    onKeyDown: (T) => {
                      T.key !== "Escape" || !b || (T.stopPropagation(), S());
                    },
                    "aria-expanded": b,
                    "aria-controls": m,
                    className: "chrome group flex min-w-0 flex-1 items-center gap-2 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    children: [
                      /* @__PURE__ */ u("span", { id: x, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ u(
                        K.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: b ? 180 : 0 },
                          transition: h ? Wl : { duration: Q.tick, ease: xr },
                          children: /* @__PURE__ */ u(H, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ u("span", { id: x, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                o ? /* @__PURE__ */ u($i, { icon: "xmark", label: d, onClick: M }) : null
              ] }),
              P ? /* @__PURE__ */ u(
                K.div,
                {
                  id: m,
                  inert: !b,
                  initial: !1,
                  animate: { height: b ? "auto" : 0, opacity: b ? 1 : 0 },
                  transition: h ? Wl : { height: C, opacity: { duration: Q.tick, ease: xr, delay: b ? 0.05 : 0 } },
                  style: { overflow: "hidden" },
                  children: /* @__PURE__ */ g("div", { className: "pr-2.5 pb-2.5 pl-[30px]", children: [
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
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: y === "dismissed" ? "Notice dismissed." : "" })
  ] });
}
const Hw = le.out, os = { duration: 0 }, Gw = { duration: Q.coast, ease: "linear", repeat: 1 / 0 };
function mk({ linger: e = 2e3 } = {}) {
  const [t, n] = R(null), i = V(0), r = V(null), o = ae(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), s = ae(
    (f) => {
      o(), i.current += 1;
      const h = `activity-${i.current}`;
      return n({ ...f, id: h, tone: "working" }), h;
    },
    [o]
  ), a = ae((f) => {
    n((h) => h && { ...h, ...f });
  }, []), l = ae(() => {
    o(), n(null);
  }, [o]), c = ae(
    (f) => {
      n((h) => h && { ...h, ...f, tone: "done" }), o(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [o, e]
  ), d = ae(
    (f) => {
      o(), n((h) => h && { ...h, ...f, tone: "fail" });
    },
    [o]
  );
  return U(() => o, [o]), { activity: t, start: s, update: a, succeed: c, fail: d, dismiss: l };
}
function gk({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = ue() === !0, [o, s] = R(""), a = V(/* @__PURE__ */ new Set()), l = e?.tone ?? "working";
  return U(() => {
    if (!e) return;
    const c = `${e.id}:${l}`;
    a.current.has(c) || (a.current.add(c), s(
      l === "working" ? `${e.title} started.` : l === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, l]), /* @__PURE__ */ g("div", { role: "region", "aria-label": n, className: I("pointer-events-none flex justify-center", i), children: [
    /* @__PURE__ */ u(Te, { initial: !1, mode: "wait", children: e ? /* @__PURE__ */ g(
      K.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: r ? { opacity: 0, transition: os } : { opacity: 0, y: -8, scale: 0.97 },
        transition: r ? os : { duration: Q.settle, ease: Hw },
        style: { transformOrigin: "50% 0%" },
        className: I(
          "pointer-events-auto flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          l === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ u(qw, { tone: l, reduced: r }),
          /* @__PURE__ */ g("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ u("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: e.title }),
            e.detail ? /* @__PURE__ */ u(
              "span",
              {
                className: I(
                  "block",
                  l === "fail" ? "text-[12px] leading-4 break-words text-ink-soft select-text" : "mono-caption truncate text-muted"
                ),
                children: e.detail
              }
            ) : null
          ] }),
          t && l !== "working" ? /* @__PURE__ */ u($i, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      e.id
    ) : null }),
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o })
  ] });
}
function qw({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ u(H, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ u(H, { name: "warning" }) }) : /* @__PURE__ */ u(
    K.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? os : Gw,
      children: /* @__PURE__ */ u(H, { name: "loader" })
    }
  );
}
const Kw = le.out, Gl = { duration: 0 }, Yw = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function xk({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = Yw,
  className: r
}) {
  const o = ue() === !0, [s, a] = R(0);
  U(() => {
    if (e === 0) {
      a(0);
      return;
    }
    const d = setTimeout(() => a(e), 700);
    return () => clearTimeout(d);
  }, [e]);
  const l = i(e), c = n === "bottom" ? 10 : -10;
  return /* @__PURE__ */ g(
    "div",
    {
      className: I(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ u(Te, { initial: !1, children: e > 0 ? /* @__PURE__ */ g(
          K.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: o ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: o ? { opacity: 0, transition: Gl } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: o ? Gl : { duration: Q.settle, ease: Kw },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ u(H, { name: "arrow-up" }) }),
              /* @__PURE__ */ u("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: s > 0 ? i(s) : "" })
      ]
    }
  );
}
const tf = le.out, Ut = { duration: 0 };
function Xw({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), o = r.find((a) => a.status === "active"), s = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : o ? `${o.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: s };
}
function Qw({ reduced: e }) {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "11", height: "11", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u(
    K.polyline,
    {
      points: "216 72 104 184 48 128",
      stroke: "currentColor",
      strokeWidth: "26",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: e ? 0 : Q.settle, ease: tf }
    }
  ) });
}
function Zw() {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function Jw({ reduced: e }) {
  return /* @__PURE__ */ g(
    K.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? Ut : { duration: Q.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ u("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ u("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const e2 = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function yk({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: o, complete: s, sentence: a } = Xw({ steps: e, current: t, failed: n }), l = ue() === !0, [c, d] = R("");
  U(() => {
    if (!a) return;
    const h = setTimeout(() => d(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const f = { duration: l ? 0 : Q.settle, ease: tf };
  return /* @__PURE__ */ g("div", { className: I("w-full", r), children: [
    /* @__PURE__ */ u("ol", { "aria-label": i, className: "space-y-0.5", children: o.map((h) => /* @__PURE__ */ g(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ u("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ u(Te, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ u(
            K.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Ut },
              transition: f,
              children: /* @__PURE__ */ u(Qw, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ u(
            K.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Ut },
              transition: f,
              children: /* @__PURE__ */ u(Zw, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ u(
            K.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Ut },
              transition: f,
              children: /* @__PURE__ */ u(Jw, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ u(
            K.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Ut },
              transition: Ut
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ u("span", { className: I("mono-id min-w-0 flex-1 truncate transition-colors", e2[h.status]), children: h.label }),
          h.meta ? /* @__PURE__ */ u(
            "span",
            {
              "aria-hidden": h.status !== "done",
              className: I(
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
const t2 = le.out, nf = /-?\d*\.?\d+/g, n2 = "12", i2 = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function r2(e) {
  const t = e.match(nf);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function s2(e, t) {
  const n = e.reduce((r, o) => Math.max(r, o.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, o) => {
    const s = i[o], a = e.find((c) => c[o] !== void 0)?.[o] ?? "", l = s ?? a.replace(nf, n2);
    return { key: o, d: l, visible: !r2(l) };
  });
}
function bk({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: o
}) {
  const s = i2[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = me(() => s2(s, a), [s, a]), d = ue() ? { duration: 0 } : { duration: Q.settle, ease: t2 };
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
        K.path,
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
const rf = le.out;
function o2({ value: e }) {
  const t = ue() === !0;
  return /* @__PURE__ */ u("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ u(Te, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
    K.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : Q.tick, ease: rf },
      children: e
    },
    e
  ) }) });
}
function vk({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = R(0), o = V(!1), s = e.length;
  U(() => {
    if (s === 0) {
      o.current = !1, r(0);
      return;
    }
    o.current || (o.current = !0, ft("scan"));
  }, [s]);
  const a = io(!0), l = e[0];
  if (!l) return null;
  const c = i + s, d = Math.min(i + 1, c), f = (h) => {
    r((p) => p + 1), t(l.id, h);
  };
  return /* @__PURE__ */ g("div", { className: I("flex flex-col gap-2.5 rounded-[6px] bg-raised p-3", n), children: [
    c > 1 ? /* @__PURE__ */ g("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ g("span", { "aria-hidden": "true", className: "mono-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ u(o2, { value: d }),
        "of ",
        c
      ] }),
      /* @__PURE__ */ g("span", { className: "sr-only", children: [
        "Question ",
        d,
        " of ",
        c
      ] })
    ] }) : null,
    /* @__PURE__ */ u(K.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: a.ref, children: /* @__PURE__ */ u(Te, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ g(
      K.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: Q.settle, ease: rf },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ u("p", { className: "mono-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((h) => /* @__PURE__ */ u(ve, { variant: h.variant ?? "outline", onClick: () => f(h.id), children: h.label }, h.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const a2 = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function l2(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const o = e[r];
    o === "(" || o === "[" || o === "{" ? n++ : o === ")" || o === "]" || o === "}" ? n-- : o === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function ql(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(a2);
  if (!n) return t;
  for (const i of l2(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const o = i.slice(0, r).split(":")[0].trim(), s = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(o) || !s || t.set(o, s);
  }
  return t;
}
function c2(e, t) {
  const n = ql(e), i = ql(t), r = [];
  for (const [o, s] of i) {
    const a = n.get(o);
    a === void 0 ? r.push(`added ${o}`) : a !== s && r.push(`${o} ${a} to ${s}`);
  }
  for (const o of n.keys())
    i.has(o) || r.push(`removed ${o}`);
  return r;
}
function u2(e, t) {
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
function d2(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const Kl = 12;
function wk({ input: e, className: t }) {
  const [n, i] = R(null), [r, o] = R(!1), s = io(n !== null), a = d2(e), l = a?.before !== void 0 ? c2(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], d = u2(a.before ?? "", a.after), f = r ? d : d.slice(0, Kl);
  return /* @__PURE__ */ g("div", { className: I("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1", children: c.map((h) => /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-expanded": n === h,
        onClick: () => i((p) => p === h ? null : h),
        className: I(
          "mono-caption rounded-[3px] bg-raised px-1.5 py-0.5 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          n === h && "text-ink"
        ),
        children: h
      },
      h
    )) }),
    /* @__PURE__ */ u(K.div, { style: s.style, animate: s.animate, transition: s.transition, onAnimationComplete: s.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: s.ref, children: n !== null && d.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      f.map((h, p) => /* @__PURE__ */ g(
        "span",
        {
          className: I(
            "px-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap",
            h.sign === "+" ? "bg-pass-wash text-ink-soft" : "bg-fail-wash text-ink-soft"
          ),
          children: [
            h.sign,
            " ",
            h.text
          ]
        },
        p
      )),
      !r && d.length > Kl ? /* @__PURE__ */ u(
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
const sf = le.out;
function kk({ active: e, label: t = "Drop the photo here" }) {
  const n = ue() === !0;
  return /* @__PURE__ */ u(Te, { initial: !1, children: e ? /* @__PURE__ */ u(
    K.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : Q.tick, ease: sf },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ u("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function Nk({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, o] = R(0), s = ue() === !0;
  return U(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => o((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ u(Te, { initial: !1, children: /* @__PURE__ */ u(
    K.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: s ? 0 : Q.settle, ease: sf },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function Tk(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  pb as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  z2 as AddPrinterDialog,
  vk as ApprovalCard,
  E2 as AssistantMarkdown,
  Tw as BlurUpImage,
  P2 as BuildCard,
  lk as BuildFailedBanner,
  ve as Button,
  nk as ChatPanel,
  pk as CollapsibleBanner,
  Xv as ConfirmDialog,
  Nk as CyclingPlaceholder,
  Ev as DetentMarks,
  kk as DropHint,
  wk as EditChips,
  _2 as EditPrinterDialog,
  q2 as EmptyProject,
  G2 as EmptyShelf,
  B2 as ExportMenu,
  ok as FindingsList,
  Kd as Floating,
  Z2 as FloatingHeader,
  X2 as HardwareList,
  Ew as HeaderCell,
  J2 as HeaderDivider,
  tk as HeaderIcons,
  ek as HeaderStack,
  Kv as HoldToConfirm,
  H as Icon,
  $i as IconButton,
  bk as IconMorph,
  Jd as IsoBox,
  gk as LiveActivity,
  Mv as LoadingButton,
  U2 as Lockup,
  L2 as MeasurementCard,
  Oi as Menu,
  xk as NewItemsPill,
  Bi as PanelStrip,
  ik as ParamRail,
  Dl as ParamSlider,
  O2 as ParamsPanel,
  W2 as PartCard,
  j2 as PrinterMenu,
  hk as ProgressBar,
  H2 as ProjectCard,
  rk as RailDisclosure,
  Zr as SegmentedControl,
  ak as SharpEdges,
  V2 as SizeCard,
  fk as SkeletonSwap,
  D2 as SpecCard,
  K2 as Stage,
  uk as StageBuilding,
  Aw as StageColumn,
  Y2 as StageEmpty,
  ck as StageNotice,
  yk as TaskSteps,
  Zu as ToolStepCard,
  $x as ToolStepGroup,
  dk as UpdateCard,
  sk as ValueFlash,
  I2 as VariantPicker,
  F2 as ViewerIsland,
  Ti as adjustable,
  R2 as askedSizes,
  ss as bedLine,
  Qd as brand,
  u2 as changedLines,
  bb as changedSize,
  Ku as clock,
  ft as cue,
  $2 as currentVariant,
  qd as decimals,
  c2 as diffDefaults,
  yb as dimensionSource,
  ew as dirtyValues,
  Q as duration,
  le as ease,
  On as elapsedLabel,
  Px as formatBbox,
  M2 as initials,
  Jl as isDark,
  ql as keywordDefaults,
  Tk as photoDescription,
  Gd as rangeFor,
  v2 as readSoundPrefs,
  Kf as readThemeChoice,
  Yu as relativeTime,
  Sn as rev,
  w2 as setSoundEnabled,
  k2 as setSoundVolume,
  N2 as setThemeChoice,
  Zv as sliderRange,
  d2 as sourceEdit,
  A2 as stackLabel,
  T2 as startTheme,
  tn as tidy,
  Q2 as totalHardware,
  Cv as useAsyncAction,
  io as useAutoHeight,
  Nw as useBlurUpImage,
  Ww as useCollapsibleBanner,
  Sd as useContextMenu,
  S2 as useCopyToClipboard,
  qv as useHoldToConfirm,
  ec as useIsDark,
  mk as useLiveActivity,
  _w as useSkeletonSwap,
  Pv as useSliderDetents,
  Xw as useTaskSteps,
  ef as useValueFlash,
  Me as words
};
