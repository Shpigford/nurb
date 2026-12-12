import * as hi from "react";
import { useSyncExternalStore as _d, useState as B, useRef as V, useEffect as j, useCallback as ne, createContext as Ht, useLayoutEffect as Gt, useId as Le, useContext as ye, useInsertionEffect as _r, useMemo as ce, Children as Ud, isValidElement as Wd, Fragment as Ur, createElement as Hd, forwardRef as Wr, Component as Gd } from "react";
import { jsx as u, jsxs as y, Fragment as q } from "react/jsx-runtime";
import F from "clsx";
import Kd from "react-markdown";
import { DirectionalLight as qd, HemisphereLight as Yd, Mesh as qe, PlaneGeometry as Xd, MeshStandardMaterial as Hr, ReplaceStencilOp as Si, NotEqualStencilFunc as Qd, DoubleSide as Gr, Group as zt, LineSegments as wt, EdgesGeometry as ir, LineBasicMaterial as He, MeshBasicMaterial as lt, GreaterDepth as Zd, BufferGeometry as xn, BufferAttribute as bn, SphereGeometry as Kr, Box3 as _t, Vector3 as ee, Quaternion as io, Frustum as Jd, Matrix4 as ef, IncrementWrapStencilOp as Ai, BackSide as tf, AlwaysStencilFunc as nf, DecrementWrapStencilOp as Ci, FrontSide as rf, BoxGeometry as sf, Scene as of, Color as ro, PerspectiveCamera as af, Plane as lf, WebGLRenderer as cf, Raycaster as uf, Vector2 as df, Sphere as ff } from "three";
import { OrbitControls as hf } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader as so } from "three/addons/loaders/GLTFLoader.js";
import { createPortal as Rl } from "react-dom";
const Ll = {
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
function pf(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(Ll, e);
}
const qr = 0.05, mf = 0.05, gf = 1e-3, yf = 4;
function xf(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const s = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + s);
  }
  const o = e.createGain();
  o.gain.setValueAtTime(1e-4, i), o.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), o.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(o).connect(t), r.start(i), r.stop(i + n.attack + n.decay + qr);
}
function bf(e, t, n, i) {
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
function vf(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const o = e.createBiquadFilter();
  o.type = "lowpass", o.frequency.value = i.lowpass;
  const s = e.createGain();
  s.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(o), o.connect(s), s.connect(r), o.connect(a), a.connect(n), [r, o, s, a];
}
function wf(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + qr));
}
function kf(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(gf) / Math.log(e.feedback)));
}
let Mi = null;
function Tf(e) {
  if (Mi)
    return Mi;
  const t = e.createGain();
  t.gain.value = yf;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), Mi = t, t;
}
function oo(e, t, n) {
  const i = e.currentTime, r = Tf(e), o = e.createGain();
  o.gain.value = t.masterGain * n, o.connect(r);
  const s = t.shimmer ? vf(e, o, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? xf(e, o, l, c) : bf(e, o, l, c);
  }
  const a = (wf(t) + kf(t.shimmer) + mf) * 1e3;
  setTimeout(() => {
    o.disconnect();
    for (const l of s)
      l.disconnect();
  }, a);
}
let En = null, rr = !0, sr = 1;
function Vl(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function Nf(e) {
  typeof e == "boolean" && (rr = e);
}
function Sf(e) {
  sr = Vl(e, sr);
}
function Af() {
  if (En)
    return En;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    En = new e();
  } catch {
    return null;
  }
  return En;
}
function Cf(e = "chime", t) {
  if (!rr || !pf(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = sr * Vl(t?.volume, 1);
  if (n === 0)
    return;
  const i = Af();
  if (!i)
    return;
  const r = Ll[e];
  if (i.state === "running")
    oo(i, r, n);
  else
    try {
      i.resume().then(() => {
        rr && i.state === "running" && oo(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const Bt = "nurb-sound-enabled", Yr = "nurb-sound-volume", ao = "nurb-completion-sound", Xr = 0.6;
function mt(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function Zn(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function Qr(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : Xr;
}
function t2() {
  const e = mt(ao);
  e !== null && (e === "off" && mt(Bt) === null && Zn(Bt, "off"), Zn(ao, null));
  const t = mt(Bt) !== "off", n = mt(Yr), i = n === null ? Xr : Qr(Number(n));
  return Zr(t, i), { enabled: t, volume: i };
}
function n2(e) {
  Zn(Bt, e ? null : "off"), Zr(e, Mf());
}
function i2(e) {
  const t = Qr(e);
  Zn(Yr, String(t)), Zr(mt(Bt) !== "off", t);
}
function Mf() {
  const e = mt(Yr);
  return e === null ? Xr : Qr(Number(e));
}
function Zr(e, t) {
  try {
    Nf(e), Sf(t);
  } catch {
  }
}
function ct(e, t) {
  if (!(typeof window > "u") && mt(Bt) !== "off")
    try {
      Cf(e, t);
    } catch {
    }
}
const or = "nurb-theme", Fl = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function Pf() {
  let e = null;
  try {
    e = localStorage.getItem(or);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function ar() {
  const e = Pf(), t = e === "dark" || e === "system" && !!Fl?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function r2(e) {
  try {
    e === "system" ? localStorage.removeItem(or) : localStorage.setItem(or, e);
  } catch {
  }
  ar();
}
function s2() {
  ar(), Fl?.addEventListener("change", ar);
}
const Il = () => document.documentElement.dataset.theme === "dark", Ef = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, Ol = () => _d(Ef, Il, () => !1), Y = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, ie = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function o2({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = B("idle"), o = V(null);
  j(() => () => {
    o.current && clearTimeout(o.current);
  }, []);
  const s = ne(
    (l) => {
      r(l), o.current && clearTimeout(o.current), o.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = ne(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!Df(l)) throw new Error("clipboard unavailable");
        ct("success"), t?.(l), s("copied");
      } catch (c) {
        ct("error"), n?.(c), s("error");
      }
    },
    [t, n, s]
  );
  return { status: i, copy: a };
}
function Df(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const Rf = {
  microphone: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("path", { d: "m10.75,5c0,2.619-2.131,4.75-4.75,4.75S1.25,7.619,1.25,5" }),
    /* @__PURE__ */ u("rect", { x: "3.75", y: ".75", width: "4.5", height: "6.5", rx: "2.25", ry: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "9.75", x2: "6", y2: "11.25" })
  ] }),
  // Drawn here, not from the Nucleo set: a board with four holes.
  pegboard: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("rect", { x: ".75", y: ".75", width: "10.5", height: "10.5", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "3.5", x2: "4", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "3.5", x2: "8", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "7.5", x2: "4", y2: "8.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "7.5", x2: "8", y2: "8.5" })
  ] }),
  share: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ u("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ u("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ u("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ u("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ u("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ u("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ u("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ u("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ u("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ u("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ u("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ u("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ u("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ u("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ u("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ u("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ y(q, { children: [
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
  loader: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ u("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ u("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ u("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ u("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ u("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ u("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ u("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ u("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ y(q, { children: [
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
  user: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ u("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ u("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ u("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ u("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ u("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ u("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("path", { d: "m6.75,4.25h3.5c0-.321-.127-.627-.353-.853l-2.295-2.295c-.226-.226-.532-.353-.851-.353v3.5Z", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("polyline", { points: "6.75 .75 6.75 4.25 10.25 4.25" }),
    /* @__PURE__ */ u("path", { d: "m7.603,1.103l2.294,2.294c.226.226.353.532.353.852v5.001c0,1.105-.895,2-2,2H3.75c-1.105,0-2-.895-2-2V2.75C1.75,1.645,2.645.75,3.75.75h3.001c.32,0,.626.127.852.353Z" })
  ] }),
  pointer: /* @__PURE__ */ u("path", { d: "m1.455.814l9.367,3.422c.447.163.434.801-.019.946l-4.258,1.363-1.363,4.258c-.145.454-.782.467-.946.019L.814,1.455c-.146-.399.242-.787.641-.641Z" })
};
function U({ name: e, className: t, ...n }) {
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
      children: Rf[e]
    }
  );
}
const Jr = Ht({});
function vn(e) {
  const t = V(null);
  return t.current === null && (t.current = e()), t.current;
}
const Lf = typeof window < "u", ln = Lf ? Gt : j, wn = /* @__PURE__ */ Ht(null);
function es(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function kt(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const $e = (e, t, n) => n > t ? t : n < e ? e : n;
function lr(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let Nt = () => {
}, Re = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (Nt = (e, t, n) => {
  !e && typeof console < "u" && console.warn(lr(t, n));
}, Re = (e, t, n) => {
  if (!e)
    throw new Error(lr(t, n));
});
const et = {}, ts = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), ns = (e) => typeof e == "object" && e !== null, is = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function Bl(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const Be = /* @__NO_SIDE_EFFECTS__ */ (e) => e, kn = (...e) => e.reduce((t, n) => (i) => n(t(i))), Ut = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class Jn {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return es(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    kt(this.subscriptions, t);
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
const Ce = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, Ee = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, $l = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, lo = /* @__PURE__ */ new Set();
function pi(e, t, n) {
  e || lo.has(t) || (console.warn(lr(t, n)), lo.add(t));
}
const Vf = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, jl = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, Ff = 1e-7, If = 12;
function Of(e, t, n, i, r) {
  let o, s, a = 0;
  do
    s = t + (n - t) / 2, o = jl(s, i, r) - e, o > 0 ? n = s : t = s;
  while (Math.abs(o) > Ff && ++a < If);
  return s;
}
// @__NO_SIDE_EFFECTS__
function Tn(e, t, n, i) {
  if (e === t && n === i)
    return Be;
  const r = (o) => Of(o, 0, 1, e, n);
  return (o) => o === 0 || o === 1 ? o : jl(r(o), t, i);
}
const zl = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, rs = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), _l = /* @__PURE__ */ Tn(0.33, 1.53, 0.69, 0.99), ss = /* @__PURE__ */ rs(_l), Ul = /* @__PURE__ */ zl(ss), Wl = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * ss(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), os = (e) => 1 - Math.sin(Math.acos(e)), Hl = /* @__PURE__ */ rs(os), Gl = /* @__PURE__ */ zl(os), Bf = /* @__PURE__ */ Tn(0.42, 0, 1, 1), $f = /* @__PURE__ */ Tn(0, 0, 0.58, 1), Kl = /* @__PURE__ */ Tn(0.42, 0, 0.58, 1), ql = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function Yl(e, t) {
  return /* @__PURE__ */ ql(e) ? e[Vf(0, e.length, t)] : e;
}
const Xl = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", co = {
  linear: Be,
  easeIn: Bf,
  easeInOut: Kl,
  easeOut: $f,
  circIn: os,
  circInOut: Gl,
  circOut: Hl,
  backIn: ss,
  backInOut: Ul,
  backOut: _l,
  anticipate: Wl
}, jf = (e) => typeof e == "string", uo = (e) => {
  if (/* @__PURE__ */ Xl(e)) {
    Re(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ Tn(t, n, i, r);
  } else if (jf(e))
    return Re(co[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), co[e];
  return e;
}, Dn = [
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
function zf(e) {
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
const _f = 40;
function Ql(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, o = () => n = !0, s = Dn.reduce((b, T) => (b[T] = zf(o), b), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: d, update: f, preRender: h, render: m, postRender: p } = s, g = () => {
    const b = et.useManualTiming, T = b ? r.timestamp : performance.now();
    n = !1, b || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(T - r.timestamp, _f), 1)), r.timestamp = T, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), d.process(r), f.process(r), h.process(r), m.process(r), p.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, x = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: Dn.reduce((b, T) => {
    const D = s[T];
    return b[T] = (M, N = !1, A = !1) => (n || x(), D.schedule(M, N, A)), b;
  }, {}), cancel: (b) => {
    for (let T = 0; T < Dn.length; T++)
      s[Dn[T]].cancel(b);
  }, state: r, steps: s };
}
const { schedule: Q, cancel: tt, state: de, steps: Pi } = /* @__PURE__ */ Ql(typeof requestAnimationFrame < "u" ? requestAnimationFrame : Be, !0);
let Un;
function Uf() {
  Un = void 0;
}
const xe = {
  now: () => (Un === void 0 && xe.set(de.isProcessing || et.useManualTiming ? de.timestamp : performance.now()), Un),
  set: (e) => {
    Un = e, queueMicrotask(Uf);
  }
}, $t = (e) => Math.round(e * 1e5) / 1e5, Zl = (e) => (t) => typeof t == "string" && t.startsWith(e), Jl = /* @__PURE__ */ Zl("--"), Wf = /* @__PURE__ */ Zl("var(--"), as = (e) => Wf(e) ? Hf.test(e.split("/*")[0].trim()) : !1, Hf = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function fo(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const Kt = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, cn = {
  ...Kt,
  transform: (e) => $e(0, 1, e)
}, Rn = {
  ...Kt,
  default: 1
}, ls = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function Gf(e) {
  return e == null;
}
const Kf = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, cs = (e, t) => (n) => !!(typeof n == "string" && Kf.test(n) && n.startsWith(e) || t && !Gf(n) && Object.prototype.hasOwnProperty.call(n, t)), ec = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, o, s, a] = i.match(ls);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(o),
    [n]: parseFloat(s),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, qf = (e) => $e(0, 255, e), Ei = {
  ...Kt,
  transform: (e) => Math.round(qf(e))
}, gt = {
  test: /* @__PURE__ */ cs("rgb", "red"),
  parse: /* @__PURE__ */ ec("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + Ei.transform(e) + ", " + Ei.transform(t) + ", " + Ei.transform(n) + ", " + $t(cn.transform(i)) + ")"
};
function Yf(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const cr = {
  test: /* @__PURE__ */ cs("#"),
  parse: Yf,
  transform: gt.transform
}, Nn = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Qe = /* @__PURE__ */ Nn("deg"), Ge = /* @__PURE__ */ Nn("%"), $ = /* @__PURE__ */ Nn("px"), Xf = /* @__PURE__ */ Nn("vh"), Qf = /* @__PURE__ */ Nn("vw"), ho = {
  ...Ge,
  parse: (e) => Ge.parse(e) / 100,
  transform: (e) => Ge.transform(e * 100)
}, Lt = {
  test: /* @__PURE__ */ cs("hsl", "hue"),
  parse: /* @__PURE__ */ ec("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + Ge.transform($t(t)) + ", " + Ge.transform($t(n)) + ", " + $t(cn.transform(i)) + ")"
}, fe = {
  test: (e) => gt.test(e) || cr.test(e) || Lt.test(e),
  parse: (e) => gt.test(e) ? gt.parse(e) : Lt.test(e) ? Lt.parse(e) : cr.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? gt.transform(e) : Lt.transform(e),
  getAnimatableNone: (e) => {
    const t = fe.parse(e);
    return t.alpha = 0, fe.transform(t);
  }
}, Zf = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, tc = /* @__PURE__ */ new RegExp(ls.source), nc = /* @__PURE__ */ new RegExp(Zf.source, "i");
function Jf(e) {
  return isNaN(e) && typeof e == "string" && (tc.test(e) || nc.test(e));
}
const ic = "number", rc = "color", eh = "var", th = "var(", po = "${}", nh = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function ih(e) {
  const t = e.toString();
  return tc.test(t) || nc.test(t);
}
function un(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let o = 0;
  const a = t.replace(nh, (l) => (fe.test(l) ? (i.color.push(o), r.push(rc), n.push(fe.parse(l))) : l.startsWith(th) ? (i.var.push(o), r.push(eh), n.push(l)) : (i.number.push(o), r.push(ic), n.push(parseFloat(l))), ++o, po)).split(po);
  return { values: n, split: a, indexes: i, types: r };
}
function rh(e) {
  return un(e).values;
}
function sc({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let o = 0; o < n; o++)
      if (r += e[o], i[o] !== void 0) {
        const s = t[o];
        s === ic ? r += $t(i[o]) : s === rc ? r += fe.transform(i[o]) : r += i[o];
      }
    return r;
  };
}
function sh(e) {
  return sc(un(e));
}
const oh = (e) => typeof e == "number" ? 0 : fe.test(e) ? fe.getAnimatableNone(e) : e, ah = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : oh(e);
function lh(e) {
  const t = un(e);
  return sc(t)(t.values.map((i, r) => ah(i, t.split[r])));
}
const De = {
  test: Jf,
  parse: rh,
  createTransformer: sh,
  getAnimatableNone: lh
};
function Di(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function ch({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, o = 0, s = 0;
  if (!t)
    r = o = s = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = Di(l, a, e + 1 / 3), o = Di(l, a, e), s = Di(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(o * 255),
    blue: Math.round(s * 255),
    alpha: i
  };
}
function ei(e, t) {
  return (n) => n > 0 ? t : e;
}
const Z = (e, t, n) => e + (t - e) * n, Ri = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, uh = [cr, gt, Lt], dh = (e) => uh.find((t) => t.test(e));
function mo(e) {
  const t = dh(e);
  if (!t)
    return Nt(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === Lt && (n = ch(n)), n;
}
const go = (e, t) => {
  const n = mo(e), i = mo(t);
  if (!n || !i)
    return ei(e, t);
  const r = { ...n };
  return (o) => (r.red = Ri(n.red, i.red, o), r.green = Ri(n.green, i.green, o), r.blue = Ri(n.blue, i.blue, o), r.alpha = Z(n.alpha, i.alpha, o), gt.transform(r));
}, ur = /* @__PURE__ */ new Set(["none", "hidden"]);
function fh(e, t) {
  return ur.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function hh(e, t) {
  return (n) => Z(e, t, n);
}
function us(e) {
  return typeof e == "number" ? hh : typeof e == "string" ? as(e) ? ei : fe.test(e) ? go : gh : Array.isArray(e) ? oc : typeof e == "object" ? fe.test(e) ? go : ph : ei;
}
function oc(e, t) {
  const n = [...e], i = n.length, r = e.map((o, s) => us(o)(o, t[s]));
  return (o) => {
    for (let s = 0; s < i; s++)
      n[s] = r[s](o);
    return n;
  };
}
function ph(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = us(e[r])(e[r], t[r]));
  return (r) => {
    for (const o in i)
      n[o] = i[o](r);
    return n;
  };
}
function mh(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const o = t.types[r], s = e.indexes[o][i[o]], a = e.values[s] ?? 0;
    n[r] = a, i[o]++;
  }
  return n;
}
const gh = (e, t) => {
  const n = De.createTransformer(t), i = un(e), r = un(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? ur.has(e) && !r.values.length || ur.has(t) && !i.values.length ? fh(e, t) : kn(oc(mh(i, r), r.values), n) : (Nt(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), ei(e, t));
}, yo = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function yh(e, t) {
  const n = yo.exec(e);
  if (!n)
    return;
  const i = yo.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], o = parseFloat(n[1]), s = parseFloat(i[1]);
  return (a) => $t(Z(o, s, a)) + r;
}
function ds(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return Z(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = yh(e, t);
    if (r)
      return r;
  }
  return us(e)(e, t);
}
const xh = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => Q.update(t, n),
    stop: () => tt(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => de.isProcessing ? de.timestamp : xe.now()
  };
}, ac = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let o = 0; o < r; o++)
    i += Math.round(e(o / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, fs = 2e4;
function hs(e, t = 50, n = fs, i) {
  let r = 0, o = e.next(r);
  for (; !o.done && r < n; )
    r += t, o = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function lc(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(hs(i), fs);
  return {
    type: "keyframes",
    ease: (o) => i.next(r * o).value / t,
    duration: /* @__PURE__ */ Ee(r)
  };
}
const re = {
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
function dr(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const bh = 12;
function vh(e, t, n) {
  let i = n;
  for (let r = 1; r < bh; r++)
    i = i - e(i) / t(i);
  return i;
}
const Li = 1e-3;
function wh({ duration: e = re.duration, bounce: t = re.bounce, velocity: n = re.velocity, mass: i = re.mass }) {
  let r, o;
  Nt(e <= /* @__PURE__ */ Ce(re.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let s = 1 - t;
  s = $e(re.minDamping, re.maxDamping, s), e = $e(re.minDuration, re.maxDuration, /* @__PURE__ */ Ee(e)), s < 1 ? (r = (c) => {
    const d = c * s, f = d * e, h = d - n, m = dr(c, s), p = Math.exp(-f);
    return Li - h / m * p;
  }, o = (c) => {
    const f = c * s * e, h = f * n + n, m = s * s * c * c * e, p = Math.exp(-f), g = dr(c * c, s);
    return (-r(c) + Li > 0 ? -1 : 1) * ((h - m) * p) / g;
  }) : (r = (c) => {
    const d = Math.exp(-c * e), f = (c - n) * e + 1;
    return -Li + d * f;
  }, o = (c) => {
    const d = Math.exp(-c * e), f = (n - c) * (e * e);
    return d * f;
  });
  const a = 5 / e, l = vh(r, o, a);
  if (e = /* @__PURE__ */ Ce(e), isNaN(l))
    return {
      stiffness: re.stiffness,
      damping: re.damping,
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
const cc = ["duration", "bounce"], uc = ["stiffness", "damping", "mass"];
function ti(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function kh(e) {
  let t = {
    velocity: re.velocity,
    stiffness: re.stiffness,
    damping: re.damping,
    mass: re.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!ti(e, uc) && ti(e, cc))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, o = 2 * $e(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: re.mass,
        stiffness: r,
        damping: o
      };
    } else {
      const n = wh({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: re.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function dn(e = re.visualDuration, t = re.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], o = { done: !1, value: i }, { stiffness: s, damping: a, mass: l, duration: c, velocity: d, isResolvedFromDuration: f } = kh({
    ...n,
    velocity: -/* @__PURE__ */ Ee(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(s * l)), m = /* @__PURE__ */ Ee(Math.sqrt(s / l)), p = h * m, g = {
    target: r,
    delta: r - i,
    velocity: d || 0,
    restSpeed: 0,
    restDelta: 0
  }, x = () => {
    const N = Math.abs(g.delta) < 5;
    g.restSpeed = n.restSpeed || (N ? re.restSpeed.granular : re.restSpeed.default), g.restDelta = n.restDelta || (N ? re.restDelta.granular : re.restDelta.default);
  };
  x();
  let v, k, b;
  if (h < 1) {
    const N = dr(m, h), A = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    b = () => {
      A.A = (g.velocity + p * g.delta) / N, A.sinC = p * A.A + g.delta * N, A.cosC = p * g.delta - A.A * N;
    };
    const E = (w) => {
      w !== A.t && (A.t = w, A.env = Math.exp(-p * w), A.sin = Math.sin(N * w), A.cos = Math.cos(N * w));
    };
    v = (w) => (E(w), g.target - A.env * (A.A * A.sin + g.delta * A.cos)), k = (w) => (E(w), A.env * (A.sinC * A.sin + A.cosC * A.cos));
  } else if (h === 1) {
    v = (A) => g.target - Math.exp(-m * A) * (g.delta + (g.velocity + m * g.delta) * A);
    const N = { C: 0 };
    b = () => {
      N.C = g.velocity + m * g.delta;
    }, k = (A) => Math.exp(-m * A) * (m * N.C * A - g.velocity);
  } else {
    const N = m * Math.sqrt(h * h - 1);
    v = (E) => {
      const w = Math.exp(-p * E), _ = Math.min(N * E, 300);
      return g.target - w * ((g.velocity + p * g.delta) * Math.sinh(_) + N * g.delta * Math.cosh(_)) / N;
    };
    const A = { P: 0, sinh: 0, cosh: 0 };
    b = () => {
      A.P = (g.velocity + p * g.delta) / N, A.sinh = p * A.P - g.delta * N, A.cosh = p * g.delta - A.P * N;
    }, k = (E) => {
      const w = Math.exp(-p * E), _ = Math.min(N * E, 300);
      return w * (A.sinh * Math.sinh(_) + A.cosh * Math.cosh(_));
    };
  }
  b();
  const T = !ti(n, uc) && ti(n, cc), D = f && c || null, M = {
    calculatedDuration: D,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (N, A) => {
      g.target = N[N.length - 1], g.delta = g.target - N[0], g.velocity = T ? 0 : -/* @__PURE__ */ Ee(A), n.restSpeed && n.restDelta || x(), M.calculatedDuration = D, o.done = !1, b();
    },
    velocity: (N) => /* @__PURE__ */ Ce(k(N)),
    next: (N) => {
      const A = v(N);
      if (f)
        o.done = N >= c;
      else {
        const E = /* @__PURE__ */ Ce(k(N));
        o.done = Math.abs(E) <= g.restSpeed && Math.abs(g.target - A) <= g.restDelta;
      }
      return o.value = o.done ? g.target : A, o;
    },
    toString: () => {
      const N = Math.min(hs(M), fs), A = ac((E) => M.next(N * E).value, N, 30);
      return N + "ms " + A;
    },
    toTransition: () => {
    }
  };
  return M;
}
dn.applyToOptions = (e) => {
  const t = lc(e, 100, dn);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ Ce(t.duration), e.type = "keyframes", e;
};
function fr({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: o = 500, modifyTarget: s, min: a, max: l, restDelta: c = 0.5, restSpeed: d }) {
  const f = e[0], h = {
    done: !1,
    value: f
  }, m = (N) => N < a || N > l, p = (N) => a === void 0 ? l : l === void 0 || Math.abs(a - N) < Math.abs(l - N) ? a : l;
  let g = n * t;
  const x = f + g, v = s === void 0 ? x : s(x);
  v !== x && (g = v - f);
  const k = (N) => -g * Math.exp(-N / i), b = (N) => {
    const A = k(N);
    h.done = Math.abs(A) <= c, h.value = h.done ? v : v + A;
  };
  let T, D;
  const M = (N) => {
    m(h.value) && (T = N, D = dn({
      keyframes: [h.value, p(h.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -k(N) / i * 1e3,
      damping: r,
      stiffness: o,
      restDelta: c,
      restSpeed: d
    }));
  };
  return M(0), {
    calculatedDuration: null,
    next: (N) => {
      let A = !1;
      return !D && T === void 0 && (A = !0, b(N), M(N)), T !== void 0 && N >= T ? D.next(N - T) : (!A && b(N), h);
    }
  };
}
function Th(e, t, n) {
  const i = [], r = n || et.mix || ds, o = e.length - 1;
  for (let s = 0; s < o; s++) {
    let a = r(e[s], e[s + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[s] || Be : t;
      a = kn(l, a);
    }
    i.push(a);
  }
  return i;
}
function dc(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const o = e.length;
  if (Re(o === t.length, "Both input and output ranges must be the same length", "range-length"), o === 1)
    return () => t[0];
  if (o === 2 && t[0] === t[1])
    return () => t[1];
  const s = e[0] === e[1];
  e[0] > e[o - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = Th(t, i, r), l = a.length, c = (d) => {
    if (s && d < e[0])
      return t[0];
    let f = 0;
    if (l > 1)
      for (; f < e.length - 2 && !(d < e[f + 1]); f++)
        ;
    const h = /* @__PURE__ */ Ut(e[f], e[f + 1], d);
    return a[f](h);
  };
  return n ? (d) => c($e(e[0], e[o - 1], d)) : c;
}
function fc(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ Ut(0, t, i);
    e.push(Z(n, 1, r));
  }
}
function hc(e) {
  const t = [0];
  return fc(t, e.length - 1), t;
}
function Nh(e, t) {
  return e.map((n) => n * t);
}
function Sh(e, t) {
  return e.map(() => t || Kl).splice(0, e.length - 1);
}
function Vt({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ ql(i) ? i.map(uo) : uo(i), o = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, d = l === c ? void 0 : (et.mix || ds)(l, c);
    return {
      calculatedDuration: e,
      next: (f) => (o.value = d ? d(r(e > 0 ? $e(0, 1, f / e) : 1)) : c, o.done = f >= e, o)
    };
  }
  const s = Nh(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : hc(t),
    e
  ), a = dc(s, t, {
    ease: Array.isArray(r) ? r : Sh(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (o.value = a(l), o.done = l >= e, o)
  };
}
const Ah = 5;
function Ch(e, t, n) {
  const i = Math.max(t - Ah, 0);
  return /* @__PURE__ */ $l(n - e(i), t - i);
}
function Mh(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : Ch((i) => e.next(i).value, t, e.next(t).value);
}
const Ph = (e) => e !== null;
function mi(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const o = e.filter(Ph), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : o.length - 1;
  return !a || i === void 0 ? o[a] : i;
}
const Eh = {
  decay: fr,
  inertia: fr,
  tween: Vt,
  keyframes: Vt,
  spring: dn
};
function pc(e) {
  typeof e.type == "string" && (e.type = Eh[e.type]);
}
function mc(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: xe.now(),
    frameTimestamp: de.timestamp,
    frameIsProcessing: de.isProcessing
  };
}
function gc(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...mc("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function Dh(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...mc("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class ps {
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
const Rh = (e) => e / 100;
class ni extends ps {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== xe.now() && this.tick(xe.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), gc(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    pc(t);
    const { type: n = Vt, repeat: i = 0, repeatDelay: r = 0, repeatType: o, velocity: s = 0 } = t;
    let { keyframes: a } = t;
    const l = n || Vt;
    process.env.NODE_ENV !== "production" && l !== Vt && Re(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== Vt && typeof a[0] != "number" && (this.mixKeyframes = kn(Rh, ds(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    o === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -s
    })), c.calculatedDuration === null && (c.calculatedDuration = hs(c));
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
    const v = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), k = this.playbackSpeed >= 0 ? v < 0 : v > r;
    this.currentTime = Math.max(v, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let b = this.currentTime, T = i;
    if (f) {
      const A = Math.min(this.currentTime, r) / a;
      let E = Math.floor(A), w = A % 1;
      !w && A >= 1 && (w = 1), w === 1 && E--, E = Math.min(E, f + 1), E % 2 && (h === "reverse" ? (w = 1 - w, m && (w -= m / a)) : h === "mirror" && (T = s)), b = $e(0, 1, w) * a;
    }
    let D;
    k ? (this.delayState.value = d[0], D = this.delayState) : D = T.next(b), o && !k && (D.value = o(D.value));
    let { done: M } = D;
    !k && l !== null && (M = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const N = this.holdTime === null && (this.state === "finished" || this.state === "running" && M);
    return N && p !== fr && (D.value = mi(d, this.options, x, this.speed)), g && g(D.value), N && this.finish(), D;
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
    return /* @__PURE__ */ Ee(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Ee(t);
  }
  get time() {
    return /* @__PURE__ */ Ee(this.currentTime);
  }
  set time(t) {
    t = /* @__PURE__ */ Ce(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return Mh(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(xe.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ Ee(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = xh, startTime: n } = this.options;
    this.driver || (this.driver = t((r) => this.tick(r))), this.options.onPlay?.();
    const i = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = i) : this.holdTime !== null ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = n ?? i), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(xe.now()), this.holdTime = this.currentTime;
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
const Lh = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function Vh(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(ls) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let o = Lh.has(t) ? 1 : 0;
  return i !== n && (o *= 100), t + "(" + o + r + ")";
}
const Fh = /\b([a-z-]*)\(.*?\)/gu, hr = {
  ...De,
  getAnimatableNone: (e) => {
    const t = e.match(Fh);
    return t ? t.map(Vh).join(" ") : e;
  }
}, pr = {
  ...De,
  getAnimatableNone: (e) => {
    const t = De.parse(e);
    return De.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, xo = {
  ...Kt,
  transform: Math.round
}, mr = {
  rotate: Qe,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: Qe,
  rotateX: Qe,
  rotateY: Qe,
  rotateZ: Qe,
  scale: Rn,
  scaleX: Rn,
  scaleY: Rn,
  scaleZ: Rn,
  skew: Qe,
  skewX: Qe,
  skewY: Qe,
  distance: $,
  translateX: $,
  translateY: $,
  translateZ: $,
  x: $,
  y: $,
  z: $,
  perspective: $,
  transformPerspective: $,
  opacity: cn,
  originX: ho,
  originY: ho,
  originZ: $
}, Ke = {
  // Border props
  borderWidth: $,
  borderTopWidth: $,
  borderRightWidth: $,
  borderBottomWidth: $,
  borderLeftWidth: $,
  borderRadius: $,
  borderTopLeftRadius: $,
  borderTopRightRadius: $,
  borderBottomRightRadius: $,
  borderBottomLeftRadius: $,
  // Positioning props
  width: $,
  maxWidth: $,
  height: $,
  maxHeight: $,
  top: $,
  right: $,
  bottom: $,
  left: $,
  inset: $,
  insetBlock: $,
  insetBlockStart: $,
  insetBlockEnd: $,
  insetInline: $,
  insetInlineStart: $,
  insetInlineEnd: $,
  // Spacing props
  padding: $,
  paddingTop: $,
  paddingRight: $,
  paddingBottom: $,
  paddingLeft: $,
  paddingBlock: $,
  paddingBlockStart: $,
  paddingBlockEnd: $,
  paddingInline: $,
  paddingInlineStart: $,
  paddingInlineEnd: $,
  margin: $,
  marginTop: $,
  marginRight: $,
  marginBottom: $,
  marginLeft: $,
  marginBlock: $,
  marginBlockStart: $,
  marginBlockEnd: $,
  marginInline: $,
  marginInlineStart: $,
  marginInlineEnd: $,
  // Typography
  fontSize: $,
  // Misc
  backgroundPositionX: $,
  backgroundPositionY: $,
  ...mr,
  zIndex: xo,
  // SVG
  fillOpacity: cn,
  strokeOpacity: cn,
  numOctaves: xo
}, Ih = {
  ...Ke,
  // Color props
  color: fe,
  backgroundColor: fe,
  outlineColor: fe,
  fill: fe,
  stroke: fe,
  // Border props
  borderColor: fe,
  borderTopColor: fe,
  borderRightColor: fe,
  borderBottomColor: fe,
  borderLeftColor: fe,
  filter: hr,
  WebkitFilter: hr,
  mask: pr,
  WebkitMask: pr
}, yc = (e) => Ih[e], Oh = /* @__PURE__ */ new Set([hr, pr]);
function ms(e, t) {
  let n = yc(e);
  return Oh.has(n) || (n = De), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function Bh(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const yt = (e) => e * 180 / Math.PI, gr = (e) => {
  const t = yt(Math.atan2(e[1], e[0]));
  return yr(t);
}, $h = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: gr,
  rotateZ: gr,
  skewX: (e) => yt(Math.atan(e[1])),
  skewY: (e) => yt(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, yr = (e) => (e = e % 360, e < 0 && (e += 360), e), bo = gr, vo = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), wo = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), jh = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: vo,
  scaleY: wo,
  scale: (e) => (vo(e) + wo(e)) / 2,
  rotateX: (e) => yr(yt(Math.atan2(e[6], e[5]))),
  rotateY: (e) => yr(yt(Math.atan2(-e[2], e[0]))),
  rotateZ: bo,
  rotate: bo,
  skewX: (e) => yt(Math.atan(e[4])),
  skewY: (e) => yt(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function xr(e) {
  return e.includes("scale") ? 1 : 0;
}
function br(e, t) {
  if (!e || e === "none")
    return xr(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = jh, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = $h, r = a;
  }
  if (!r)
    return xr(t);
  const o = i[t], s = r[1].split(",").map(zh);
  return typeof o == "function" ? o(s) : s[o];
}
const xc = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return br(n, t);
};
function zh(e) {
  return parseFloat(e.trim());
}
const ut = [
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
], rt = /* @__PURE__ */ new Set([...ut, "pathRotation"]), ko = (e) => e === Kt || e === $, _h = /* @__PURE__ */ new Set(["x", "y", "z"]), Uh = ut.filter((e) => !_h.has(e));
function Wh(e) {
  const t = [];
  return Uh.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), o = n.startsWith("scale") ? 1 : 0;
      if (r === o)
        return;
      t.push([n, r]), i.set(o);
    }
  }), t;
}
const Hh = /* @__PURE__ */ new Set(["bottom", "right"]);
function To(e, t, n, i, r, o) {
  const s = parseFloat(e);
  if (!isNaN(s))
    return s;
  const { min: a, max: l } = t()[n], c = l - a;
  return o === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const xt = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => To(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => To(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => br(e, "x"),
  y: ({ transform: e }) => br(e, "y")
};
xt.translateX = xt.x;
xt.translateY = xt.y;
const bt = /* @__PURE__ */ new Set();
let vr = !1, wr = !1, kr = !1;
function bc() {
  if (wr) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    bt.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), Hh.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const o = Wh(r);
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
  wr = !1, vr = !1, bt.forEach((e) => e.complete(kr)), bt.clear();
}
function vc() {
  bt.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (wr = !0);
  });
}
function Gh() {
  kr = !0, vc(), bc(), kr = !1;
}
function Kh(e, t, n) {
  if (typeof e == "string") {
    if (ts(e) || is(e))
      return parseFloat(e);
    if (!De.test(e) && De.test(n))
      return ms(t, n);
  }
  return e ?? void 0;
}
class gs {
  constructor(t, n, i, r, o, s = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = o, this.isAsync = s;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (bt.add(this), vr || (vr = !0, Q.read(vc), Q.resolveKeyframes(bc))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const o = r?.get(), s = t[t.length - 1];
      if (o !== void 0)
        t[0] = o;
      else if (i && n) {
        const a = Kh(i.readValue(n, s), n, s);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = s), r && o === void 0 && r.set(t[0]);
    }
    Bh(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), bt.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (bt.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const ys = (e) => e.startsWith("--");
function wc(e, t, n) {
  ys(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const qh = {};
function kc(e, t) {
  const n = /* @__PURE__ */ Bl(e);
  return () => qh[t] ?? n();
}
const Yh = /* @__PURE__ */ kc(() => window.ScrollTimeline !== void 0, "scrollTimeline"), Tc = /* @__PURE__ */ kc(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), en = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, No = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ en([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ en([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ en([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ en([0.33, 1.53, 0.69, 0.99])
};
function Nc(e, t) {
  if (e)
    return typeof e == "function" ? Tc() ? ac(e, t) : "ease-out" : /* @__PURE__ */ Xl(e) ? en(e) : Array.isArray(e) ? e.map((n) => Nc(n, t) || No.easeOut) : No[e];
}
function Xh(e, t, n, { delay: i = 0, duration: r = 300, repeat: o = 0, repeatType: s = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const d = {
    [t]: n
  };
  l && (d.offset = l);
  const f = Nc(a, r);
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
function xs(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function Qh({ type: e, ...t }) {
  return xs(e) && Tc() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class Sc extends ps {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: o, allowFlatten: s = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!o, this.allowFlatten = s, this.options = t, Re(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = Qh(t);
    this.animation = Xh(n, i, r, c, o), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !o) {
        const d = mi(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(d), wc(n, i, d), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, gc(this, t, c);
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
    return /* @__PURE__ */ Ee(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Ee(t);
  }
  get time() {
    return /* @__PURE__ */ Ee(Number(this.animation.currentTime) || 0);
  }
  set time(t) {
    const n = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ Ce(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && Yh() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), Be) : r(this);
  }
}
const Ac = {
  anticipate: Wl,
  backInOut: Ul,
  circInOut: Gl
};
function Zh(e) {
  return e in Ac;
}
function Jh(e) {
  typeof e.ease == "string" && Zh(e.ease) && (e.ease = Ac[e.ease]);
}
const Vi = 10;
class ep extends Sc {
  constructor(t) {
    Jh(t), pc(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new ni({
      ...s,
      autoplay: !1
    }), l = Math.max(Vi, xe.now() - this.startTime), c = $e(0, Vi, l - Vi), d = a.sample(l).value, { name: f } = this.options;
    o && f && wc(o, f, d), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, d, c), a.stop();
  }
}
const So = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(De.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function tp(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function np(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const o = e[e.length - 1], s = So(r, t), a = So(o, t);
  return !s || !a ? (s !== a && Nt(!1, `You are trying to animate ${t} from "${r}" to "${o}". "${s ? o : r}" is not an animatable value.`, "value-not-animatable"), !1) : tp(e) || (n === "spring" || xs(n)) && i;
}
function Tr(e) {
  e.duration = 0, e.type = "keyframes";
}
const Nr = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), ip = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function rp(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && ip.test(e[t]))
      return !0;
  return !1;
}
const Ao = /* @__PURE__ */ new Set([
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
]), sp = /* @__PURE__ */ Bl(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function op(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: o, type: s, keyframes: a } = e;
  if (!n || !(Nr.has(n) || Ao.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: d } = t.owner.getProps();
  return sp() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (Nr.has(n) || Ao.has(n) && rp(a)) && (n !== "transform" || !d) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && o !== 0 && s !== "inertia";
}
const ap = 40;
class lp extends ps {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = xe.now();
    const { keyframes: n, name: i, motionValue: r, element: o } = t, s = t;
    s.autoplay ?? (s.autoplay = !0), s.delay ?? (s.delay = 0), s.type ?? (s.type = "keyframes"), s.repeat ?? (s.repeat = 0), s.repeatDelay ?? (s.repeatDelay = 0), s.repeatType ?? (s.repeatType = "loop");
    const a = o?.KeyframeResolver || gs;
    this.keyframeResolver = new a(n, (l, c, d) => this.onKeyframesResolved(l, c, s, !d), i, r, o), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: o, type: s, velocity: a, delay: l, isHandoff: c, onUpdate: d } = i;
    this.resolvedAt = xe.now();
    let f = !0;
    np(t, o, s, a) || (f = !1, (et.instantAnimations || !l) && d?.(mi(t, i, n)), t[0] = t[t.length - 1], Tr(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > ap ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: m } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      m?.(), this.notifyFinished();
    };
    const p = f && !c && op(i);
    let g;
    if (p) {
      i.element = i.motionValue?.owner?.current;
      try {
        g = new ep(i);
      } catch {
        g = new ni(i);
      }
    } else
      g = new ni(i);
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
    return this._animation || (this.keyframeResolver?.resume(), Gh()), this._animation;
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
class cp {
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
    return Co(this.animations, "duration");
  }
  get iterationDuration() {
    return Co(this.animations, "iterationDuration");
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
function Co(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class up extends cp {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function Cc(e, t, n, i = 0, r = 1) {
  const o = Array.from(e).sort((c, d) => c.sortNodePosition(d)).indexOf(t), s = e.size, a = (s - 1) * i;
  return typeof n == "function" ? n(o, s) : r === 1 ? o * i : a - o * i;
}
const Mo = 30, dp = (e) => !isNaN(parseFloat(e)), nn = {
  current: void 0
};
class rn {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(t, n = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (i) => {
      const r = xe.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const o of this.dependents)
          o.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = xe.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = dp(this.current));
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
    return process.env.NODE_ENV !== "production" && pi(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new Jn())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new Jn(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
      this.changeSubscriber === t ? this.changeSubscriber = void 0 : n.change?.remove(t), this.stopIfUnobserved();
    };
  }
  /**
   * If we have no more change listeners by the start
   * of the next frame, stop active animations.
   */
  stopIfUnobserved() {
    Q.read(() => {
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
    return nn.current && nn.current.push(this), this.current;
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
    const t = xe.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > Mo)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, Mo);
    return /* @__PURE__ */ $l(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function nt(e, t) {
  return new rn(e, t);
}
function Mc(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function bs(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Mc(n, e) : n;
}
const fp = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, hp = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), pp = {
  type: "keyframes",
  duration: 0.8
}, mp = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, gp = (e, { keyframes: t }) => t.length > 2 ? pp : rt.has(e) ? e.startsWith("scale") ? hp(t[1]) : fp : mp, yp = /* @__PURE__ */ new Set([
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
function xp(e) {
  for (const t in e)
    if (!yp.has(t))
      return !0;
  return !1;
}
const gi = (e, t, n, i = {}, r, o) => (s) => {
  const a = bs(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ Ce(l);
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
  xp(a) || Object.assign(d, gp(e, d)), d.duration && (d.duration = /* @__PURE__ */ Ce(d.duration)), d.repeatDelay && (d.repeatDelay = /* @__PURE__ */ Ce(d.repeatDelay)), d.from !== void 0 && (d.keyframes[0] = d.from);
  let f = !1;
  if ((d.type === !1 || d.duration === 0 && !d.repeatDelay) && (Tr(d), d.delay === 0 && (f = !0)), (et.instantAnimations || et.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (f = !0, Tr(d), d.delay = 0), d.allowFlatten = !a.type && !a.ease, f && !o && t.get() !== void 0) {
    const h = mi(d.keyframes, a);
    if (h !== void 0) {
      Q.update(() => {
        d.onUpdate(h), d.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new ni(d) : new lp(d);
}, bp = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function vp(e) {
  const t = bp.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const wp = 4;
function Pc(e, t, n = 1) {
  Re(n <= wp, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = vp(e);
  if (!i)
    return;
  const o = window.getComputedStyle(t).getPropertyValue(i);
  if (o) {
    const s = o.trim();
    return ts(s) ? parseFloat(s) : s;
  }
  return as(r) ? Pc(r, t, n + 1) : r;
}
function Po(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function vs(e, t, n, i) {
  if (typeof t == "function") {
    const [r, o] = Po(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, o] = Po(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  return t;
}
function vt(e, t, n) {
  const i = e.getProps();
  return vs(i, t, n !== void 0 ? n : i.custom, e);
}
const ws = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...ut
]), Sr = (e) => Array.isArray(e);
function kp(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, nt(n));
}
function Tp(e) {
  return Sr(e) ? e[e.length - 1] || 0 : e;
}
function Np(e, t) {
  const n = vt(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...o } = n || {};
  o = { ...o, ...i };
  for (const s in o) {
    const a = Tp(o[s]);
    kp(e, s, a);
  }
}
const he = (e) => !!(e && e.getVelocity);
function Sp(e) {
  return !!(he(e) && e.add);
}
function Ar(e, t) {
  const n = e.getValue("willChange");
  if (Sp(n))
    return n.add(t);
  if (!n && et.WillChange) {
    const i = new et.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function Sn(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const Ap = "framerAppearId", Ec = "data-" + Sn(Ap);
function Dc(e) {
  return e.props[Ec];
}
const Cp = typeof window < "u";
function Mp({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function Rc(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: o, transitionEnd: s, ...a } = t;
  const l = e.getDefaultTransition();
  o = o ? Mc(o, l) : l;
  const c = o?.reduceMotion, d = o?.skipAnimations;
  i && (o = i);
  const f = [], h = r && e.animationState && e.animationState.getState()[r], m = o?.path;
  m && m.animateVisualElement(e, a, o, n, f);
  for (const p in a) {
    const g = e.getValue(p, e.latestValues[p] ?? null), x = a[p];
    if (x === void 0 || h && Mp(h, p))
      continue;
    const v = {
      delay: n,
      ...bs(o || {}, p)
    };
    d && (v.skipAnimations = !0);
    const k = g.get();
    if (k !== void 0 && !g.isAnimating() && !Array.isArray(x) && x === k && !v.velocity) {
      Q.update(() => g.set(x));
      continue;
    }
    let b = !1;
    if (Cp && window.MotionHandoffAnimation) {
      const M = Dc(e);
      if (M) {
        const N = window.MotionHandoffAnimation(M, p, Q);
        N !== null && (v.startTime = N, b = !0);
      }
    }
    Ar(e, p);
    const T = c ?? e.shouldReduceMotion;
    g.start(gi(p, g, x, T && ws.has(p) ? { type: !1 } : v, e, b));
    const D = g.animation;
    D && f.push(D);
  }
  if (s) {
    const p = () => Q.update(() => {
      s && Np(e, s);
    });
    f.length ? Promise.all(f).then(p) : p();
  }
  return f;
}
function Cr(e, t, n = {}) {
  const i = vt(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const o = i ? () => Promise.all(Rc(e, i, n)) : () => Promise.resolve(), s = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: d, staggerDirection: f } = r;
    return Pp(e, t, l, c, d, f, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [o, s] : [s, o];
    return l().then(() => c());
  } else
    return Promise.all([o(), s(n.delay)]);
}
function Pp(e, t, n = 0, i = 0, r = 0, o = 1, s) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(Cr(l, t, {
      ...s,
      delay: n + (typeof i == "function" ? 0 : i) + Cc(e.variantChildren, l, i, r, o)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function Ep(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((o) => Cr(e, o, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = Cr(e, t, n);
  else {
    const r = typeof t == "function" ? vt(e, t, n.custom) : t;
    i = Promise.all(Rc(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const Dp = {
  test: (e) => e === "auto",
  parse: (e) => e
}, Rp = (e) => (t) => t.test(e), Lp = [Kt, $, Ge, Qe, Qf, Xf, Dp], Eo = (e) => Lp.find(Rp(e));
function Vp(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || is(e) : !0;
}
const Fp = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function Ip(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const o = e[i];
    typeof o == "string" && !Fp.has(o) && ih(o) && (r = e[i]), i++;
  }
  if (r && n)
    for (const o of t)
      e[o] !== r && (e[o] = ms(n, r));
}
class Lc extends gs {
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
      if (typeof f == "string" && (f = f.trim(), as(f))) {
        const h = Pc(f, n.current);
        h !== void 0 && (t[d] = h), d === t.length - 1 && (this.finalKeyframe = f);
      }
    }
    if (this.resolveNoneKeyframes(), !ws.has(i) || t.length !== 2)
      return;
    const [r, o] = t;
    if (typeof r == "number" && typeof o == "number")
      return;
    const s = Eo(r), a = Eo(o), l = fo(r), c = fo(o);
    if (l !== c && xt[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (s !== a)
      if (ko(s) && ko(a))
        for (let d = 0; d < t.length; d++) {
          const f = t[d];
          typeof f == "string" && (t[d] = parseFloat(f));
        }
      else xt[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || Vp(t[r])) && i.push(r);
    i.length && Ip(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return xt[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const ks = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], Ts = [];
function Op(e) {
  Re(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), Vc(e), Ts.unshift(e);
}
function Vc(e) {
  kt(Ts, e);
}
function Bp(e) {
  return Ts.find((t) => t.test(e));
}
function Fc(e, t, n = {}, i) {
  const r = [], { velocity: o } = n, s = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const d = e(l), f = d.get();
    if (f !== void 0 && !d.isAnimating() && !Array.isArray(c) && c === f && !o) {
      Q.update(() => d.set(c));
      continue;
    }
    d.start(gi(l, d, c, s && ws.has(l) ? { type: !1 } : n, i)), d.animation && r.push(d.animation);
  }
  const { transitionEnd: a } = t;
  if (a) {
    const l = () => Q.update(() => {
      for (const c in a)
        e(c).set(a[c]);
    });
    r.length ? Promise.all(r).then(l) : l();
  }
  return r;
}
function Ic(e, t, n, i, r) {
  return Fc((o) => {
    let s = e.get(t, o);
    if (!s) {
      let a;
      if (!r) {
        const l = n[o];
        a = $p(l) ?? e.read(t, o, l), Re(a !== void 0, `"${o}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      s = nt(a, { owner: r }), e(t, { [o]: s });
    }
    return s;
  }, n, i, r);
}
function $p(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function jt(e) {
  return ns(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function qt(e) {
  return ns(e) && "ownerSVGElement" in e;
}
const it = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function Ns(e, t, n) {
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
class jp {
  /**
   * @param step - The frameloop step renders are scheduled in. Defaults
   * to `frame.render`. Effects that feed a render loop running in
   * `frame.render` (GPU scenes) should write in `frame.preRender`.
   */
  constructor(t = Q.render) {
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
    const a = i.get(o) ?? new jp(t);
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
const zp = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Do = {};
function _p(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let o = 0; o < n.length; o++) {
    const s = n[o], a = i[s].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (s.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (Do[s] || (Do[s] = (zp[s] || s) + "(")) + it(a, mr[s]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + it(r, mr.pathRotation) + ")"), t || "none";
}
const Up = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), Fi = (e, t) => it(e.get(t)?.get(), Ke[t]), As = (e, t, n, i) => {
  let r, o;
  if (rt.has(n)) {
    if (n !== "pathRotation") {
      const s = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, s.includes(n) || (s.push(n), s.sort((a, l) => ut.indexOf(a) - ut.indexOf(l)));
    }
    t.get("transform") || (!jt(e) && !t.get("transformBox") && As(e, t, "transformBox", new rn("fill-box")), t.set("transform", new rn("none"), () => {
      e.style.transform = _p(t);
    })), o = t.get("transform");
  } else Up.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new rn(""), () => {
    const s = Fi(t, "originX") ?? "50%", a = Fi(t, "originY") ?? "50%", l = Fi(t, "originZ") ?? 0;
    e.style.transformOrigin = `${s} ${a} ${l}`;
  }), o = t.get("transformOrigin")) : ys(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = it(i.get(), Ke[n]);
  };
  return t.set(n, i, r, o);
}, Wp = (e) => jt(e) || qt(e), Oc = (e, t) => {
  if (rt.has(t))
    return xc(e, t);
  const n = getComputedStyle(e), i = ys(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, Hp = /* @__PURE__ */ Ss(As, {
  test: Wp,
  read: Oc
}), Gp = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Kp = ut.length;
function qp(e, t, n) {
  let i = "", r = !0;
  for (let s = 0; s < Kp; s++) {
    const a = ut[s], l = e[a];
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
      const d = it(l, Ke[a]);
      if (!c) {
        r = !1;
        const f = Gp[a] || a;
        i += `${f}(${d}) `;
      }
      n && (t[a] = d);
    }
  }
  const o = e.pathRotation;
  return o && (r = !1, i += `rotate(${it(o, Ke.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function Cs(e, t, n) {
  const { style: i, vars: r, transformOrigin: o } = e;
  let s = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (rt.has(l)) {
      s = !0;
      continue;
    } else if (Jl(l)) {
      r[l] = c;
      continue;
    } else {
      const d = it(c, Ke[l]);
      l.startsWith("origin") ? (a = !0, o[l] = d) : i[l] = d;
    }
  }
  if (t.transform || (s || n ? i.transform = qp(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: d = 0 } = o;
    i.transformOrigin = `${l} ${c} ${d}`;
  }
}
const Yp = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, Xp = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function Qp(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const o = r ? Yp : Xp;
  e[o.offset] = `${-i}`, e[o.array] = `${t} ${n}`;
}
const Ms = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function Bc(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: o = 1,
  pathOffset: s = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, d) {
  if (Cs(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: f, style: h } = e;
  for (const m of Ms)
    f[m] !== void 0 && (h[m] = f[m], delete f[m]);
  (h.transform || f.transformOrigin) && (h.transformOrigin = f.transformOrigin ?? "50% 50%", delete f.transformOrigin), h.transform && (h.transformBox = d?.transformBox ?? "fill-box", delete f.transformBox), t !== void 0 && (f.x = t), n !== void 0 && (f.y = n), i !== void 0 && (f.scale = i), r !== void 0 && Qp(f, r, o, s, !1);
}
function Zp(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const Ro = (e, t, n, i, r = n) => {
  const o = Zp(e, r);
  !o && (r.startsWith("data") || r.startsWith("aria")) && (r = Sn(r));
  const s = Ke[n] || Ke[r], a = o ? () => {
    e[r] = it(i.get(), Ke[n]);
  } : () => {
    const l = it(i.get(), s);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function Jp(e, t, n, i) {
  return Q.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new rn("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, o = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${o ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const em = (e, t, n, i) => n.startsWith("path") ? Jp(e, t, n, i) : n.startsWith("attr") ? Ro(e, t, n, i, $c(n)) : (n in e.style ? As : Ro)(e, t, n, i), tm = (e, t) => rt.has(t) ? Ke[t]?.default || 0 : Ms.includes(t) ? Oc(e, t) : (t = $c(t), e.getAttribute(Sn(t)) ?? e.getAttribute(t) ?? void 0), nm = /* @__PURE__ */ Ss(em, {
  test: qt,
  read: tm
});
function $c(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function jc({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function im({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function rm(e, t) {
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
function Ii(e) {
  return e === void 0 || e === 1;
}
function Mr({ scale: e, scaleX: t, scaleY: n }) {
  return !Ii(e) || !Ii(t) || !Ii(n);
}
function pt(e) {
  return Mr(e) || zc(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function zc(e) {
  return Lo(e.x) || Lo(e.y);
}
function Lo(e) {
  return e && e !== "0%";
}
function ii(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function Vo(e, t, n, i, r) {
  return r !== void 0 && (e = ii(e, r, i)), ii(e, n, i) + t;
}
function Pr(e, t = 0, n = 1, i, r) {
  e.min = Vo(e.min, t, n, i, r), e.max = Vo(e.max, t, n, i, r);
}
function _c(e, { x: t, y: n }) {
  Pr(e.x, t.translate, t.scale, t.originPoint), Pr(e.y, n.translate, n.scale, n.originPoint);
}
const Fo = 0.999999999999, Io = 1.0000000000001;
function sm(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let o, s;
  for (let a = 0; a < r; a++) {
    o = n[a], s = o.projectionDelta;
    const { visualElement: l } = o.options;
    l && l.props.style && l.props.style.display === "contents" || (i && o.options.layoutScroll && o.scroll && o !== o.root && (Ue(e.x, -o.scroll.offset.x), Ue(e.y, -o.scroll.offset.y)), s && (t.x *= s.x.scale, t.y *= s.y.scale, _c(e, s)), i && pt(o.latestValues) && Wn(e, o.latestValues, o.layout?.layoutBox));
  }
  t.x < Io && t.x > Fo && (t.x = 1), t.y < Io && t.y > Fo && (t.y = 1);
}
function Ue(e, t) {
  e.min += t, e.max += t;
}
function Oo(e, t, n, i, r = 0.5) {
  const o = Z(e.min, e.max, r);
  Pr(e, t, n, o, i);
}
function Bo(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function Wn(e, t, n) {
  const i = n ?? e;
  Oo(e.x, Bo(t.x, i.x), t.scaleX, t.scale, t.originX), Oo(e.y, Bo(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function Ps(e, t) {
  return jc(rm(e.getBoundingClientRect(), t));
}
function om(e, t, n) {
  const i = Ps(e, n), { scroll: r } = t;
  return r && (Ue(i.x, r.offset.x), Ue(i.y, r.offset.y)), i;
}
const am = {}, lm = (e) => qt(e) ? nm : Hp;
class cm {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = Lc;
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
    return am;
  }
}
function um(e, t, n, i) {
  if (i)
    return Fc((o) => i.getValue(o, null), t, n, i);
  const r = lm(e);
  return Ic(r, e, t, n, new cm(r, e));
}
const dm = /* @__PURE__ */ Ss((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => ns(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: Es } = /* @__PURE__ */ Ql(queueMicrotask, !1), Oe = {
  x: !1,
  y: !1
};
function Uc() {
  return Oe.x || Oe.y;
}
function fm(e) {
  return e === "x" || e === "y" ? Oe[e] ? null : (Oe[e] = !0, () => {
    Oe[e] = !1;
  }) : Oe.x || Oe.y ? null : (Oe.x = Oe.y = !0, () => {
    Oe.x = Oe.y = !1;
  });
}
function Wc(e, t) {
  const n = Ns(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function hm(e) {
  return !(e.pointerType === "touch" || Uc());
}
function pm(e, t, n = {}) {
  const [i, r, o] = Wc(e, n);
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
      if (!hm(x))
        return;
      l = !1;
      const v = t(s, x);
      typeof v == "function" && (c = v, s.addEventListener("pointerleave", p, r));
    };
    s.addEventListener("pointerenter", g, r), s.addEventListener("pointerdown", m, r);
  }), o;
}
const Hc = (e, t) => t ? e === t ? !0 : Hc(e, t.parentElement) : !1, Ds = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, mm = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function gm(e) {
  return mm.has(e.tagName) || e.isContentEditable === !0;
}
const ym = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function xm(e) {
  return ym.has(e.tagName) || e.isContentEditable === !0;
}
const Hn = /* @__PURE__ */ new WeakSet();
function $o(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function Oi(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const bm = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = $o(() => {
    if (Hn.has(n))
      return;
    Oi(n, "down");
    const r = $o(() => {
      Oi(n, "up");
    }), o = () => Oi(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", o, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function jo(e) {
  return Ds(e) && !Uc();
}
const zo = /* @__PURE__ */ new WeakSet();
function vm(e, t, n = {}) {
  const [i, r, o] = Wc(e, n), s = (a) => {
    const l = a.currentTarget;
    if (!jo(a) || zo.has(a))
      return;
    Hn.add(l), n.stopPropagation && zo.add(a);
    const c = t(l, a), d = { ...r, capture: !0 }, f = (p, g) => {
      window.removeEventListener("pointerup", h, d), window.removeEventListener("pointercancel", m, d), Hn.has(l) && Hn.delete(l), jo(p) && typeof c == "function" && c(p, { success: g });
    }, h = (p) => {
      f(p, l === window || l === document || n.useGlobalTarget || Hc(l, p.target));
    }, m = (p) => {
      f(p, !1);
    };
    window.addEventListener("pointerup", h, d), window.addEventListener("pointercancel", m, d);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", s, r), jt(a) && (a.addEventListener("focus", (c) => bm(c, r)), !gm(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), o;
}
const Gn = /* @__PURE__ */ new WeakMap();
let Kn;
const Gc = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : qt(i) && "getBBox" in i ? i.getBBox()[t] : i[n], wm = /* @__PURE__ */ Gc("inline", "width", "offsetWidth"), km = /* @__PURE__ */ Gc("block", "height", "offsetHeight");
function Tm({ target: e, borderBoxSize: t }) {
  Gn.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return wm(e, t);
      },
      get height() {
        return km(e, t);
      }
    });
  });
}
function Nm(e) {
  e.forEach(Tm);
}
function Sm() {
  typeof ResizeObserver > "u" || (Kn = new ResizeObserver(Nm));
}
function Am(e, t) {
  Kn || Sm();
  const n = Ns(e);
  return n.forEach((i) => {
    let r = Gn.get(i);
    r || (r = /* @__PURE__ */ new Set(), Gn.set(i, r)), r.add(t), Kn?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = Gn.get(i);
      r?.delete(t), r?.size || Kn?.unobserve(i);
    });
  };
}
const qn = /* @__PURE__ */ new Set();
let Ft;
function Cm() {
  Ft = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    qn.forEach((t) => t(e));
  }, window.addEventListener("resize", Ft);
}
function Mm(e) {
  return qn.add(e), Ft || Cm(), () => {
    qn.delete(e), !qn.size && typeof Ft == "function" && (window.removeEventListener("resize", Ft), Ft = void 0);
  };
}
function _o(e, t) {
  return typeof e == "function" ? Mm(e) : Am(e, t);
}
function Pm(e) {
  return qt(e) && e.tagName === "svg";
}
function Em(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], o = e[2 + n], s = e[3 + n], a = dc(r, o, s);
  return t ? a(i) : a;
}
const Uo = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), It = () => ({
  x: Uo(),
  y: Uo()
}), Wo = () => ({ min: 0, max: 0 }), ue = () => ({
  x: Wo(),
  y: Wo()
}), Kc = /* @__PURE__ */ new WeakMap();
function yi(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function fn(e) {
  return typeof e == "string" || Array.isArray(e);
}
const Rs = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], ri = ["initial", ...Rs];
function xi(e) {
  if (yi(e.animate))
    return !0;
  for (let t = 0; t < ri.length; t++)
    if (fn(e[ri[t]]))
      return !0;
  return !1;
}
function qc(e) {
  return !!(xi(e) || e.variants);
}
function Dm(e, t, n) {
  for (const i in t) {
    const r = t[i], o = n[i];
    if (he(r))
      e.addValue(i, r);
    else if (he(o))
      e.addValue(i, nt(r, { owner: e }));
    else if (o !== r)
      if (e.hasValue(i)) {
        const s = e.getValue(i);
        s.liveStyle === !0 ? s.jump(r) : s.hasAnimated || s.set(r);
      } else {
        const s = e.getStaticValue(i);
        e.addValue(i, nt(s !== void 0 ? s : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const si = { current: null }, Ls = { current: !1 }, Rm = typeof window < "u";
function Yc() {
  if (Ls.current = !0, !!Rm)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => si.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      si.current = !1;
}
const Ho = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let oi = {};
function Xc(e) {
  oi = e;
}
function Lm() {
  return oi;
}
class Vm {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = gs, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const m = xe.now();
      this.renderScheduledAt < m && (this.renderScheduledAt = m, Q.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: d } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = d, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = o, this.options = l, this.blockInitialAnimation = !!s, this.isControllingVariants = xi(n), this.isVariantNode = qc(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: f, ...h } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const m in h) {
      const p = h[m];
      c[m] !== void 0 && he(p) && p.set(c[m]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, Kc.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Ls.current || Yc(), this.shouldReduceMotion = si.current), process.env.NODE_ENV !== "production" && pi(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), tt(this.notifyUpdate), tt(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && Nr.has(t) && this.current instanceof HTMLElement) {
      const { factory: s, keyframes: a, times: l, ease: c, duration: d } = n.accelerate, f = new Sc({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ Ce(d)
      }), h = s(f);
      this.valueSubscriptions.set(t, () => {
        h(), f.cancel();
      });
      return;
    }
    const i = rt.has(t);
    i && this.onBindTransform && this.onBindTransform();
    const r = n.on("change", (s) => {
      this.latestValues[t] = s, this.props.onUpdate && Q.preRender(this.notifyUpdate), i && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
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
    for (t in oi) {
      const n = oi[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : ue();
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
    for (let i = 0; i < Ho.length; i++) {
      const r = Ho[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const o = "on" + r, s = t[o];
      s && (this.propEventSubscriptions[r] = this.on(r, s));
    }
    this.prevMotionValues = Dm(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = nt(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (ts(i) || is(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !De.test(i) && De.test(n) && (i = ms(t, n))
    ), this.setBaseTarget(t, he(i) ? i.get() : i)), he(i) ? i.get() : i;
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
      const o = vs(this.props, n, this.presenceContext?.custom);
      o && (i = o[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !he(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new Jn()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    Es.render(this.render);
  }
}
class Qc extends Vm {
  constructor() {
    super(...arguments), this.KeyframeResolver = Lc;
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
    he(t) && (this.childSubscription = t.on("change", (n) => {
      this.current && (this.current.textContent = `${n}`);
    }));
  }
}
class dt {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function Zc(e, { style: t, vars: n }, i, r) {
  const o = e.style;
  let s;
  for (s in t)
    o[s] = t[s];
  r?.applyProjectionStyles(o, i);
  for (s in n)
    o.setProperty(s, n[s]);
}
function Go(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const Yt = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if ($.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = Go(e, t.target.x), i = Go(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, Fm = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = De.parse(e);
    if (r.length > 5)
      return i;
    const o = De.createTransformer(e), s = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + s] /= a, r[1 + s] /= l;
    const c = Z(a, l, 0.5);
    return typeof r[2 + s] == "number" && (r[2 + s] /= c), typeof r[3 + s] == "number" && (r[3 + s] /= c), o(r);
  }
}, Er = {
  borderRadius: {
    ...Yt,
    applyTo: [...ks]
  },
  borderTopLeftRadius: Yt,
  borderTopRightRadius: Yt,
  borderBottomLeftRadius: Yt,
  borderBottomRightRadius: Yt,
  boxShadow: Fm
};
function Jc(e, { layout: t, layoutId: n }) {
  return rt.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Er[e] || e === "opacity");
}
function Vs(e, t, n) {
  const i = e.style, r = t?.style, o = {};
  if (!i)
    return o;
  for (const s in i)
    (he(i[s]) || r && he(r[s]) || Jc(s, e) || n?.getValue(s)?.liveStyle !== void 0) && (o[s] = i[s]);
  return o;
}
function Im(e) {
  return window.getComputedStyle(e);
}
class Om extends Qc {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = Zc;
  }
  mount(t) {
    Re(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (rt.has(n))
      return this.projection?.isProjecting ? xr(n) : xc(t, n);
    {
      const i = Im(t), r = (Jl(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return Ps(t, n);
  }
  build(t, n, i) {
    Cs(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Vs(t, n, i);
  }
}
const eu = /* @__PURE__ */ new Set([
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
]), tu = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function Bm(e, t, n, i) {
  Zc(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(eu.has(r) ? r : Sn(r), t.attrs[r]);
}
function nu(e, t, n) {
  const i = Vs(e, t, n);
  for (const r in e)
    if (he(e[r]) || he(t[r])) {
      const o = ut.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[o] = e[r];
    }
  return i;
}
class $m extends Qc {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = ue;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (rt.has(n)) {
      const i = yc(n);
      return i && i.default || 0;
    }
    if (Ms.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = eu.has(n) ? n : Sn(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return nu(t, n, i);
  }
  build(t, n, i) {
    Bc(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    Bm(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = tu(t.tagName), super.mount(t);
  }
}
const jm = ri.length;
function iu(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? iu(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < jm; n++) {
    const i = ri[n], r = e.props[i];
    (fn(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function ru(e, t) {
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
const zm = [...Rs].reverse(), _m = Rs.length;
function Um(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => Ep(e, n, i)));
}
function Wm(e) {
  let t = Um(e), n = Ko(), i = !0, r = !1;
  const o = (c) => (d, f) => {
    const h = vt(e, f, c === "exit" ? e.presenceContext?.custom : void 0);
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
    const { props: d } = e, f = iu(e.parent) || {}, h = [], m = /* @__PURE__ */ new Set();
    let p = {}, g = 1 / 0;
    for (let v = 0; v < _m; v++) {
      const k = zm[v], b = n[k], T = d[k] !== void 0 ? d[k] : f[k], D = fn(T), M = k === c ? b.isActive : null;
      M === !1 && (g = v);
      let N = T === f[k] && T !== d[k] && D;
      if (N && (i || r) && e.manuallyAnimateOnMount && (N = !1), b.protectedKeys = { ...p }, // If it isn't active and hasn't *just* been set as inactive
      !b.isActive && M === null || // If we didn't and don't have any defined prop for this animation type
      !T && !b.prevProp || // Or if the prop doesn't define an animation
      yi(T) || typeof T == "boolean")
        continue;
      if (k === "exit" && b.isActive && M !== !0) {
        b.prevResolvedValues && (p = {
          ...p,
          ...b.prevResolvedValues
        });
        continue;
      }
      const A = Hm(b.prevProp, T);
      let E = A || // If we're making this variant active, we want to always make it active
      k === c && b.isActive && !N && D || // If we removed a higher-priority variant (i is in reverse order)
      v > g && D, w = !1;
      const _ = Array.isArray(T) ? T : [T];
      let H = _.reduce(o(k), {});
      M === !1 && (H = {});
      const { prevResolvedValues: X = {} } = b, pe = {
        ...X,
        ...H
      }, oe = (G) => {
        E = !0, m.has(G) && (w = !0, m.delete(G)), b.needsAnimating[G] = !0;
        const O = e.getValue(G);
        O && (O.liveStyle = !1);
      };
      for (const G in pe) {
        const O = H[G], z = X[G];
        if (p.hasOwnProperty(G))
          continue;
        let S = !1;
        Sr(O) && Sr(z) ? S = !ru(O, z) || A : S = O !== z, S ? O != null ? oe(G) : m.add(G) : O !== void 0 && m.has(G) ? oe(G) : b.protectedKeys[G] = !0;
      }
      b.prevProp = T, b.prevResolvedValues = H, b.isActive && (p = { ...p, ...H }), (i || r) && e.blockInitialAnimation && (E = !1);
      const me = N && A;
      E && (!me || w) && h.push(..._.map((G) => {
        const O = { type: k };
        if (typeof G == "string" && (i || r) && !me && e.manuallyAnimateOnMount && e.parent) {
          const { parent: z } = e, S = vt(z, G);
          if (z.enteringChildren && S) {
            const { delayChildren: P } = S.transition || {};
            O.delay = Cc(z.enteringChildren, e, P);
          }
        }
        return {
          animation: G,
          options: O
        };
      }));
    }
    if (m.size) {
      const v = {};
      if (typeof d.initial != "boolean") {
        const k = vt(e, Array.isArray(d.initial) ? d.initial[0] : d.initial);
        k && k.transition && (v.transition = k.transition);
      }
      m.forEach((k) => {
        const b = e.getBaseTarget(k), T = e.getValue(k);
        T && (T.liveStyle = !0), v[k] = b ?? null;
      }), h.push({ animation: v });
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
      n = Ko(), r = !0;
    }
  };
}
function Hm(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !ru(t, e) : !1;
}
function ft(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function Ko() {
  return {
    animate: ft(!0),
    whileInView: ft(),
    whileHover: ft(),
    whileTap: ft(),
    whileDrag: ft(),
    whileFocus: ft(),
    exit: ft()
  };
}
function Dr(e, t) {
  e.min = t.min, e.max = t.max;
}
function Ie(e, t) {
  Dr(e.x, t.x), Dr(e.y, t.y);
}
function qo(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const su = 1e-4, Gm = 1 - su, Km = 1 + su, ou = 0.01, qm = 0 - ou, Ym = 0 + ou;
function ke(e) {
  return e.max - e.min;
}
function Xm(e, t, n) {
  return Math.abs(e - t) <= n;
}
function Yo(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = Z(t.min, t.max, e.origin), e.scale = ke(n) / ke(t), e.translate = Z(n.min, n.max, e.origin) - e.originPoint, (e.scale >= Gm && e.scale <= Km || isNaN(e.scale)) && (e.scale = 1), (e.translate >= qm && e.translate <= Ym || isNaN(e.translate)) && (e.translate = 0);
}
function sn(e, t, n, i) {
  Yo(e.x, t.x, n.x, i ? i.originX : void 0), Yo(e.y, t.y, n.y, i ? i.originY : void 0);
}
function Xo(e, t, n, i = 0) {
  const r = i ? Z(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + ke(t);
}
function Qm(e, t, n, i) {
  Xo(e.x, t.x, n.x, i?.x), Xo(e.y, t.y, n.y, i?.y);
}
function Qo(e, t, n, i = 0) {
  const r = i ? Z(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + ke(t);
}
function ai(e, t, n, i) {
  Qo(e.x, t.x, n.x, i?.x), Qo(e.y, t.y, n.y, i?.y);
}
function Zo(e, t, n, i, r) {
  return e -= t, e = ii(e, 1 / n, i), r !== void 0 && (e = ii(e, 1 / r, i)), e;
}
function Zm(e, t = 0, n = 1, i = 0.5, r, o = e, s = e) {
  if (Ge.test(t) && (t = parseFloat(t), t = Z(s.min, s.max, t / 100) - s.min), typeof t != "number")
    return;
  let a = Z(o.min, o.max, i);
  e === o && (a -= t), e.min = Zo(e.min, t, n, a, r), e.max = Zo(e.max, t, n, a, r);
}
function Jo(e, t, [n, i, r], o, s) {
  Zm(e, t[n], t[i], t[r], t.scale, o, s);
}
const Jm = ["x", "scaleX", "originX"], eg = ["y", "scaleY", "originY"];
function ea(e, t, n, i) {
  Jo(e.x, t, Jm, n ? n.x : void 0, i ? i.x : void 0), Jo(e.y, t, eg, n ? n.y : void 0, i ? i.y : void 0);
}
function ta(e) {
  return e.translate === 0 && e.scale === 1;
}
function au(e) {
  return ta(e.x) && ta(e.y);
}
function na(e, t) {
  return e.min === t.min && e.max === t.max;
}
function tg(e, t) {
  return na(e.x, t.x) && na(e.y, t.y);
}
function ia(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function lu(e, t) {
  return ia(e.x, t.x) && ia(e.y, t.y);
}
function ra(e) {
  return ke(e.x) / ke(e.y);
}
function sa(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function _e(e) {
  return [e("x"), e("y")];
}
function ng(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, o = e.y.translate / t.y, s = n?.z || 0;
  if ((r || o || s) && (i = `translate3d(${r}px, ${o}px, ${s}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: d, pathRotation: f, rotateX: h, rotateY: m, skewX: p, skewY: g } = n;
    c && (i = `perspective(${c}px) ${i}`), d && (i += `rotate(${d}deg) `), f && (i += `rotate(${f}deg) `), h && (i += `rotateX(${h}deg) `), m && (i += `rotateY(${m}deg) `), p && (i += `skewX(${p}deg) `), g && (i += `skewY(${g}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const ig = ks.length, oa = (e) => typeof e == "string" ? parseFloat(e) : e, aa = (e) => typeof e == "number" || $.test(e);
function rg(e, t, n, i, r, o) {
  r ? (e.opacity = Z(0, n.opacity ?? 1, sg(i)), e.opacityExit = Z(t.opacity ?? 1, 0, og(i))) : o && (e.opacity = Z(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let s = 0; s < ig; s++) {
    const a = ks[s];
    let l = la(t, a), c = la(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || aa(l) === aa(c) ? (e[a] = Math.max(Z(oa(l), oa(c), i), 0), (Ge.test(c) || Ge.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = Z(t.rotate || 0, n.rotate || 0, i));
}
function la(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const sg = /* @__PURE__ */ cu(0, 0.5, Hl), og = /* @__PURE__ */ cu(0.5, 0.95, Be);
function cu(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ Ut(e, t, i));
}
function uu(e, t, n) {
  const i = he(e) ? e : nt(e);
  return i.start(gi("", i, t, n)), i.animation;
}
function hn(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const ag = (e, t) => e.depth - t.depth;
class lg {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    es(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    kt(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(ag), this.isDirty = !1, this.children.forEach(t);
  }
}
function cg(e, t) {
  const n = xe.now(), i = ({ timestamp: r }) => {
    const o = r - n;
    o >= t && (tt(i), e(o - t));
  };
  return Q.setup(i, !0), () => tt(i);
}
function Yn(e) {
  return he(e) ? e.get() : e;
}
class ug {
  constructor() {
    this.members = [];
  }
  add(t) {
    es(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (kt(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (kt(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const Xn = {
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
}, Bi = ["", "X", "Y", "Z"], dg = 1e3;
let fg = 0;
function $i(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function du(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = Dc(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: o } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", Q, !(r || o));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && du(i);
}
function fu({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(s = {}, a = t?.()) {
      this.id = fg++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(mg), this.nodes.forEach(wg), this.nodes.forEach(kg), this.nodes.forEach(gg);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = s, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new lg());
    }
    addEventListener(s, a) {
      return this.eventHandlers.has(s) || this.eventHandlers.set(s, new Jn()), this.eventHandlers.get(s).add(a);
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
      this.isSVG = qt(s) && !Pm(s), this.instance = s;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(s), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let d, f = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        Q.read(() => {
          f = window.innerWidth;
        }), e(s, () => {
          const m = window.innerWidth;
          m !== f && (f = m, this.root.updateBlockedByResize = !0, d && d(), d = cg(h, 250), Xn.hasAnimatedSinceResize && (Xn.hasAnimatedSinceResize = !1, this.nodes.forEach(da)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: d, hasLayoutChanged: f, hasRelativeLayoutChanged: h, layout: m }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const p = this.options.transition || c.getDefaultTransition() || Cg, { onLayoutAnimationStart: g, onLayoutAnimationComplete: x } = c.getProps(), v = !this.targetLayout || !lu(this.targetLayout, m), k = !f && h;
        if (this.options.layoutRoot || this.resumeFrom || k || f && (v || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const b = {
            ...bs(p, "layout"),
            onPlay: g,
            onComplete: x
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (b.delay = 0, b.type = !1), this.startAnimation(b), this.setAnimationOrigin(d, k, b.path);
        } else
          f || da(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = m;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const s = this.getStack();
      s && s.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), tt(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(Tg), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && du(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(xg), this.nodes.forEach(ca);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(ua);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(bg), this.nodes.forEach(vg), this.nodes.forEach(hg), this.nodes.forEach(pg)) : this.nodes.forEach(ua), this.clearAllSnapshots();
      const a = xe.now();
      de.delta = $e(0, 1e3 / 60, a - de.timestamp), de.timestamp = a, de.isProcessing = !0, Pi.update.process(de), Pi.preRender.process(de), Pi.render.process(de), de.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Es.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(yg), this.sharedNodes.forEach(Ng);
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, Q.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      Q.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    /**
     * Update measurements
     */
    updateSnapshot() {
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !ke(this.snapshot.measuredBox.x) && !ke(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const s = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = ue()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const s = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !au(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, d = c !== this.prevTransformTemplateValue;
      s && this.instance && (a || pt(this.latestValues) || d) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(s = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return s && (l = this.removeTransform(l)), Mg(l), {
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
        return ue();
      const a = s.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(Pg))) {
        const { scroll: c } = this.root;
        c && (Ue(a.x, c.offset.x), Ue(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(s) {
      const a = ue();
      if (Ie(a, s), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: d, options: f } = c;
        c !== this.root && d && f.layoutScroll && (d.wasRoot && Ie(a, s), Ue(a.x, d.offset.x), Ue(a.y, d.offset.y));
      }
      return a;
    }
    applyTransform(s, a = !1, l) {
      const c = l || ue();
      Ie(c, s);
      for (let d = 0; d < this.path.length; d++) {
        const f = this.path[d];
        !a && f.options.layoutScroll && f.scroll && f !== f.root && (Ue(c.x, -f.scroll.offset.x), Ue(c.y, -f.scroll.offset.y)), pt(f.latestValues) && Wn(c, f.latestValues, f.layout?.layoutBox);
      }
      return pt(this.latestValues) && Wn(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(s) {
      const a = ue();
      Ie(a, s);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!pt(c.latestValues))
          continue;
        let d;
        c.instance && (Mr(c.latestValues) && c.updateSnapshot(), d = ue(), Ie(d, c.measurePageBox())), ea(a, c.latestValues, c.snapshot?.layoutBox, d);
      }
      return pt(this.latestValues) && ea(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== de.timestamp && this.relativeParent.resolveTargetDelta(!0);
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
      this.resolvedRelativeTargetAt = de.timestamp;
      const h = this.getClosestProjectingParent();
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = ue(), this.targetWithTransforms = ue()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), Qm(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : Ie(this.target, this.layout.layoutBox), _c(this.target, this.targetDelta)) : Ie(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Mr(this.parent.latestValues) || zc(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(s, a, l) {
      this.relativeParent = s, this.linkedParentVersion = s.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = ue(), this.relativeTargetOrigin = ue(), ai(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), Ie(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const s = this.getLead(), a = !!this.resumingFrom || this !== s;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === de.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: d } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || d))
        return;
      Ie(this.layoutCorrected, this.layout.layoutBox);
      const f = this.treeScale.x, h = this.treeScale.y;
      sm(this.layoutCorrected, this.treeScale, this.path, a), s.layout && !s.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (s.target = s.layout.layoutBox, s.targetWithTransforms = ue());
      const { target: m } = s;
      if (!m) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (qo(this.prevProjectionDelta.x, this.projectionDelta.x), qo(this.prevProjectionDelta.y, this.projectionDelta.y)), sn(this.projectionDelta, this.layoutCorrected, m, this.latestValues), (this.treeScale.x !== f || this.treeScale.y !== h || !sa(this.projectionDelta.x, this.prevProjectionDelta.x) || !sa(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", m));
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
      this.prevProjectionDelta = It(), this.projectionDelta = It(), this.projectionDeltaWithTransform = It();
    }
    setAnimationOrigin(s, a = !1, l) {
      const c = this.snapshot, d = c ? c.latestValues : {}, f = { ...this.latestValues }, h = It();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const m = ue(), p = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, x = p !== g, v = this.getStack(), k = !v || v.members.length <= 1, b = !!(x && !k && this.options.crossfade === !0 && !this.path.some(Ag));
      this.animationProgress = 0;
      let T;
      const D = l?.interpolateProjection(s);
      this.mixTargetDelta = (M) => {
        const N = M / 1e3, A = D?.(N);
        A ? (h.x.translate = A.x, h.x.scale = Z(s.x.scale, 1, N), h.x.origin = s.x.origin, h.x.originPoint = s.x.originPoint, h.y.translate = A.y, h.y.scale = Z(s.y.scale, 1, N), h.y.origin = s.y.origin, h.y.originPoint = s.y.originPoint) : (fa(h.x, s.x, N), fa(h.y, s.y, N)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (ai(m, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), Sg(this.relativeTarget, this.relativeTargetOrigin, m, N), T && tg(this.relativeTarget, T) && (this.isProjectionDirty = !1), T || (T = ue()), Ie(T, this.relativeTarget)), x && (this.animationValues = f, rg(f, d, this.latestValues, N, b, k)), A && A.rotate !== void 0 && (this.animationValues || (this.animationValues = f), this.animationValues.pathRotation = A.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = N;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(s) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (tt(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = Q.update(() => {
        Xn.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = nt(0)), this.motionValue.jump(0, !1), this.currentAnimation = uu(this.motionValue, [0, 1e3], {
          ...s,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), s.onUpdate && s.onUpdate(a);
          },
          onComplete: () => {
            s.onComplete && s.onComplete(), this.completeAnimation();
          }
        }), Dh(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const s = this.getStack();
      s && s.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(dg), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const s = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = s;
      let { target: d } = s;
      if (!(!a || !d || !l)) {
        if (this !== s && this.layout && l && hu(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          d = this.target || ue();
          const f = ke(this.layout.layoutBox.x);
          d.x.min = s.target.x.min, d.x.max = d.x.min + f;
          const h = ke(this.layout.layoutBox.y);
          d.y.min = s.target.y.min, d.y.max = d.y.min + h;
        }
        Ie(a, d), Wn(a, c), sn(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(s, a) {
      this.sharedNodes.has(s) || this.sharedNodes.set(s, new ug()), this.sharedNodes.get(s).add(a);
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
      l.z && $i("z", s, c, this.animationValues);
      for (let d = 0; d < Bi.length; d++)
        $i(`rotate${Bi[d]}`, s, c, this.animationValues), $i(`skew${Bi[d]}`, s, c, this.animationValues);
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
        this.needsReset = !1, s.visibility = "", s.opacity = "", s.pointerEvents = Yn(a?.pointerEvents) || "", s.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (s.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, s.pointerEvents = Yn(a?.pointerEvents) || ""), this.hasProjected && !pt(this.latestValues) && (s.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      s.visibility = "";
      const d = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let f = ng(this.projectionDeltaWithTransform, this.treeScale, d);
      l && (f = l(d, f)), s.transform = f;
      const { x: h, y: m } = this.projectionDelta;
      s.transformOrigin = `${h.origin * 100}% ${m.origin * 100}% 0`, c.animationValues ? s.opacity = c === this ? d.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : d.opacityExit : s.opacity = c === this ? d.opacity !== void 0 ? d.opacity : "" : d.opacityExit !== void 0 ? d.opacityExit : 0;
      for (const p in Er) {
        if (d[p] === void 0)
          continue;
        const { correct: g, applyTo: x, isCSSVariable: v } = Er[p], k = f === "none" ? d[p] : g(d[p], c);
        if (x) {
          const b = x.length;
          for (let T = 0; T < b; T++)
            s[x[T]] = k;
        } else
          v ? this.options.visualElement.renderState.vars[p] = k : s[p] = k;
      }
      this.options.layoutId && (s.pointerEvents = c === this ? Yn(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((s) => s.currentAnimation?.stop()), this.root.nodes.forEach(ca), this.root.sharedNodes.clear();
    }
  };
}
function hg(e) {
  e.updateLayout();
}
function pg(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, o = t.source !== e.layout.source;
    if (r === "size")
      _e((d) => {
        const f = o ? t.measuredBox[d] : t.layoutBox[d], h = ke(f);
        f.min = n[d].min, f.max = f.min + h;
      });
    else if (r === "x" || r === "y") {
      const d = r === "x" ? "y" : "x";
      Dr(o ? t.measuredBox[d] : t.layoutBox[d], n[d]);
    } else hu(r, t.layoutBox, n) && _e((d) => {
      const f = o ? t.measuredBox[d] : t.layoutBox[d], h = ke(n[d]);
      f.max = f.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[d].max = e.relativeTarget[d].min + h);
    });
    const s = It();
    sn(s, n, t.layoutBox);
    const a = It();
    o ? sn(a, e.applyTransform(i, !0), t.measuredBox) : sn(a, n, t.layoutBox);
    const l = !au(s);
    let c = !1;
    if (!e.resumeFrom) {
      const d = e.getClosestProjectingParent();
      if (d && !d.resumeFrom) {
        const { snapshot: f, layout: h } = d;
        if (f && h) {
          const m = e.options.layoutAnchor || void 0, p = ue();
          ai(p, t.layoutBox, f.layoutBox, m);
          const g = ue();
          ai(g, n, h.layoutBox, m), lu(p, g) || (c = !0), d.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = p, e.relativeParent = d);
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
function mg(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function gg(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function yg(e) {
  e.clearSnapshot();
}
function ca(e) {
  e.clearMeasurements();
}
function xg(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function ua(e) {
  e.isLayoutDirty = !1;
}
function bg(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function vg(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function da(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function wg(e) {
  e.resolveTargetDelta();
}
function kg(e) {
  e.calcProjection();
}
function Tg(e) {
  e.resetSkewAndRotation();
}
function Ng(e) {
  e.removeLeadSnapshot();
}
function fa(e, t, n) {
  e.translate = Z(t.translate, 0, n), e.scale = Z(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function ha(e, t, n, i) {
  e.min = Z(t.min, n.min, i), e.max = Z(t.max, n.max, i);
}
function Sg(e, t, n, i) {
  ha(e.x, t.x, n.x, i), ha(e.y, t.y, n.y, i);
}
function Ag(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const Cg = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, pa = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), ma = pa("applewebkit/") && !pa("chrome/") ? Math.round : Be;
function ga(e) {
  e.min = ma(e.min), e.max = ma(e.max);
}
function Mg(e) {
  ga(e.x), ga(e.y);
}
function hu(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !Xm(ra(t), ra(n), 0.2);
}
function Pg(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const Eg = fu({
  attachResizeListener: (e, t) => hn(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), ji = {
  current: void 0
}, pu = fu({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!ji.current) {
      const e = new Eg({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), ji.current = e;
    }
    return ji.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), bi = Ht({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function ya(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function Dg(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const o = ya(r, t);
      return !n && typeof o == "function" && (n = !0), o;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const o = i[r];
          typeof o == "function" ? o() : ya(e[r], null);
        }
      };
  };
}
function Rg(...e) {
  return hi.useCallback(Dg(...e), e);
}
class Lg extends hi.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (jt(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = jt(i) && i.offsetWidth || 0, o = jt(i) && i.offsetHeight || 0, s = getComputedStyle(n), a = this.props.sizeRef.current;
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
function Vg({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: o }) {
  const s = Le(), a = V(null), l = V({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = ye(bi), d = o !== !1 ? e.props?.ref ?? e?.ref : void 0, f = Rg(a, d);
  return _r(() => {
    const { width: h, height: m, top: p, left: g, right: x, bottom: v, direction: k } = l.current;
    if (t || o === !1 || !a.current || !h || !m)
      return;
    const b = k === "rtl", T = n === "left" ? b ? `right: ${x}` : `left: ${g}` : b ? `left: ${g}` : `right: ${x}`, D = i === "bottom" ? `bottom: ${v}` : `top: ${p}`;
    a.current.dataset.motionPopId = s;
    const M = document.createElement("style");
    c && (M.nonce = c);
    const N = r ?? document.head;
    return N.appendChild(M), M.sheet && M.sheet.insertRule(`
          [data-motion-pop-id="${s}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${m}px !important;
            ${T}px !important;
            ${D}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), N.contains(M) && N.removeChild(M);
    };
  }, [t]), u(Lg, { isPresent: t, childRef: a, sizeRef: l, pop: o, children: o === !1 ? e : hi.cloneElement(e, { ref: f }) });
}
const Fg = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: o, mode: s, anchorX: a, anchorY: l, root: c }) => {
  const d = vn(Ig), f = Le(), h = V(n), m = V(i);
  ln(() => {
    h.current = n, m.current = i;
  });
  let p = !0, g = ce(() => (p = !1, {
    id: f,
    initial: t,
    isPresent: n,
    custom: r,
    onExitComplete: (x) => {
      d.set(x, !0);
      for (const v of d.values())
        if (!v)
          return;
      i && i();
    },
    register: (x) => (d.set(x, !1), () => {
      d.delete(x), !h.current && !d.size && m.current?.();
    })
  }), [n, d, i]);
  return o && p && (g = { ...g }), ce(() => {
    d.forEach((x, v) => d.set(v, !1));
  }, [n]), hi.useEffect(() => {
    !n && !d.size && i && i();
  }, [n]), e = u(Vg, { pop: s === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), u(wn.Provider, { value: g, children: e });
};
function Ig() {
  return /* @__PURE__ */ new Map();
}
function mu(e = !0) {
  const t = ye(wn);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, o = Le();
  j(() => {
    if (e)
      return r(o);
  }, [e]);
  const s = ne(() => e && i && i(o), [o, i, e]);
  return !n && i ? [!1, s] : [!0];
}
function Og() {
  return Bg(ye(wn));
}
function Bg(e) {
  return e === null ? !0 : e.isPresent;
}
const Ln = (e) => e.key || "";
function xa(e) {
  const t = [];
  return Ud.forEach(e, (n) => {
    Wd(n) && t.push(n);
  }), t;
}
const be = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: o = "sync", propagate: s = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [d, f] = mu(s), h = ce(() => xa(e), [e]), m = s && !d ? [] : h.map(Ln), p = V(!0), g = V(h), x = vn(() => /* @__PURE__ */ new Map()), v = V(/* @__PURE__ */ new Set()), [k, b] = B(h), [T, D] = B(h);
  ln(() => {
    s && !d && !T.length && f?.();
  }, [d, s, T.length, f]), ln(() => {
    p.current = !1, g.current = h;
    for (let A = 0; A < T.length; A++) {
      const E = Ln(T[A]);
      m.includes(E) ? (x.delete(E), v.current.delete(E)) : x.get(E) !== !0 && x.set(E, !1);
    }
  }, [T, m.length, m.join("-")]);
  const M = [];
  if (h !== k) {
    let A = [...h], E = 0;
    for (const w of T) {
      const _ = m.indexOf(Ln(w));
      _ === -1 ? (A.splice(E++, 0, w), M.push(w)) : E = _ + M.length + 1;
    }
    return o === "wait" && M.length && (A = M), D(xa(A)), b(h), null;
  }
  process.env.NODE_ENV !== "production" && o === "wait" && T.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: N } = ye(Jr);
  return u(q, { children: T.map((A) => {
    const E = Ln(A), w = s && !d ? !1 : h === T || m.includes(E), _ = () => {
      if (v.current.has(E))
        return;
      if (x.has(E))
        v.current.add(E), x.set(E, !0);
      else
        return;
      let H = !0;
      x.forEach((X) => {
        X || (H = !1);
      }), H && (N?.(), D(g.current), s && f?.(), i && i());
    };
    return u(Fg, { isPresent: w, initial: !p.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: o, root: c, onExitComplete: w ? void 0 : _, anchorX: a, anchorY: l, children: A }, E);
  }) });
}, gu = Ht({ strict: !1 }), ba = {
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
let va = !1;
function $g() {
  if (va)
    return;
  const e = {};
  for (const t in ba)
    e[t] = {
      isEnabled: (n) => ba[t].some((i) => !!n[i])
    };
  Xc(e), va = !0;
}
function yu() {
  return $g(), Lm();
}
function jg(e) {
  const t = yu();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  Xc(t);
}
const vi = /* @__PURE__ */ Ht({});
function zg(e, t) {
  if (xi(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || fn(n) ? n : void 0,
      animate: fn(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function _g(e) {
  const { initial: t, animate: n } = zg(e, ye(vi));
  return ce(() => ({ initial: t, animate: n }), [wa(t), wa(n)]);
}
function wa(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const Fs = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function xu(e, t, n) {
  for (const i in t)
    !he(t[i]) && !Jc(i, n) && (e[i] = t[i]);
}
function Ug({ transformTemplate: e }, t) {
  return ce(() => {
    const n = Fs();
    return Cs(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function Wg(e, t) {
  const n = e.style || {}, i = {};
  return xu(i, n, e), Object.assign(i, Ug(e, t)), i;
}
function Hg(e, t) {
  const n = {}, i = Wg(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const bu = () => ({
  ...Fs(),
  attrs: {}
});
function Gg(e, t, n, i) {
  const r = ce(() => {
    const o = bu();
    return Bc(o, t, tu(i), e.transformTemplate, e.style), {
      ...o.attrs,
      style: { ...o.style }
    };
  }, [t]);
  if (e.style) {
    const o = {};
    xu(o, e.style, e), r.style = { ...o, ...r.style };
  }
  return r;
}
const Kg = /* @__PURE__ */ new Set([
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
function li(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || Kg.has(e);
}
function qg(e, t) {
  return e.startsWith("on") ? !li(e) : t?.(e) ?? !li(e);
}
function Yg(e, t, n, i) {
  const r = {};
  for (const o in e)
    o === "values" && typeof e.values == "object" || he(e[o]) || (qg(o, i) || n === !0 && li(o) || !t && !li(o) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && o.startsWith("onDrag")) && (r[o] = e[o]);
  return r;
}
const Xg = [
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
function Is(e) {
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
      !!(Xg.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function Qg(e, t, n, { latestValues: i }, r, o = !1, s, a) {
  const c = (s ?? Is(e) ? Gg : Hg)(t, i, r, e), d = Yg(t, typeof e == "string", o, a), f = e !== Ur ? { ...d, ...c, ref: n } : {}, { children: h } = t, m = ce(() => he(h) ? h.get() : h, [h]);
  return Hd(e, {
    ...f,
    children: m
  });
}
function Zg({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: Jg(n, i, r, e),
    renderState: t()
  };
}
function Jg(e, t, n, i) {
  const r = {}, o = i(e, {});
  for (const h in o)
    r[h] = Yn(o[h]);
  let { initial: s, animate: a } = e;
  const l = xi(e), c = qc(e);
  t && c && !l && e.inherit !== !1 && (s === void 0 && (s = t.initial), a === void 0 && (a = t.animate));
  let d = n ? n.initial === !1 : !1;
  d = d || s === !1;
  const f = d ? a : s;
  if (f && typeof f != "boolean" && !yi(f)) {
    const h = Array.isArray(f) ? f : [f];
    for (let m = 0; m < h.length; m++) {
      const p = vs(e, h[m]);
      if (p) {
        const { transitionEnd: g, transition: x, ...v } = p;
        for (const k in v) {
          let b = v[k];
          if (Array.isArray(b)) {
            const T = d ? b.length - 1 : 0;
            b = b[T];
          }
          b !== null && (r[k] = b);
        }
        for (const k in g)
          r[k] = g[k];
      }
    }
  }
  return r;
}
const vu = (e) => (t, n) => {
  const i = ye(vi), r = ye(wn), o = () => Zg(e, t, i, r);
  return n ? o() : vn(o);
}, e0 = /* @__PURE__ */ vu({
  scrapeMotionValuesFromProps: Vs,
  createRenderState: Fs
}), t0 = /* @__PURE__ */ vu({
  scrapeMotionValuesFromProps: nu,
  createRenderState: bu
}), n0 = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function i0(e, t, n) {
  const i = V(n);
  _r(() => {
    i.current = n;
  });
  const r = V(null);
  return ne((o) => {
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
const wu = Ht({});
function Et(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function r0(e, t, n, i, r, o) {
  const { visualElement: s } = ye(vi), a = ye(gu), l = ye(wn), c = ye(bi), d = c.reducedMotion, f = c.skipAnimations, h = V(null), m = V(!1);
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
  const p = h.current, g = ye(wu);
  p && !p.projection && r && (p.type === "html" || p.type === "svg") && s0(h.current, n, r, g);
  const x = V(!1);
  _r(() => {
    p && x.current && p.update(n, l);
  });
  const v = n[Ec], k = V(!!v && typeof window < "u" && !window.MotionHandoffIsComplete?.(v) && window.MotionHasOptimisedAnimation?.(v));
  return ln(() => {
    m.current = !0, p && (x.current = !0, window.MotionIsMounted = !0, p.updateFeatures(), p.scheduleRenderMicrotask(), k.current && p.animationState && p.animationState.animateChanges());
  }), j(() => {
    p && (!k.current && p.animationState && p.animationState.animateChanges(), k.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(v);
    }), k.current = !1), p.enteringChildren = void 0);
  }), p;
}
function s0(e, t, n, i) {
  const { layoutId: r, layout: o, drag: s, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: d, layoutCrossfade: f } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : ku(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: o,
    alwaysMeasureLayout: !!s || a && Et(a),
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
function ku(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : ku(e.parent);
}
function zi(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && jg(i);
  const o = n ? n === "svg" : Is(e), s = o ? t0 : e0;
  function a(c, d) {
    let f;
    const h = {
      ...ye(bi),
      ...c,
      layoutId: o0(c)
    }, { isStatic: m, isValidProp: p } = h, g = _g(c), x = s(c, m);
    if (!m && typeof window < "u") {
      a0(h, i);
      const v = l0(h);
      f = v.MeasureLayout, g.visualElement = r0(e, x, h, r, v.ProjectionNode, o);
    }
    return y(vi.Provider, { value: g, children: [f && g.visualElement ? u(f, { visualElement: g.visualElement, ...h }) : null, Qg(e, c, i0(x, g.visualElement, d), x, m, t, o, p)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = Wr(a);
  return l[n0] = e, l;
}
function o0({ layoutId: e }) {
  const t = ye(Jr).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function a0(e, t) {
  const n = ye(gu).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? Nt(!1, i, "lazy-strict-mode") : Re(!1, i, "lazy-strict-mode");
  }
}
function l0(e) {
  const t = yu(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function c0(e, t) {
  if (typeof Proxy > "u")
    return zi;
  const n = /* @__PURE__ */ new Map(), i = (o, s) => zi(o, s, e, t), r = (o, s) => (process.env.NODE_ENV !== "production" && pi(!1, "motion() is deprecated. Use motion.create() instead."), i(o, s));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (o, s) => s === "create" ? i : (n.has(s) || n.set(s, zi(s, void 0, e, t)), n.get(s))
  });
}
const u0 = (e, t) => t.isSVG ?? Is(e) ? new $m(t) : new Om(t, {
  allowProjection: e !== Ur
});
class d0 extends dt {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = Wm(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    yi(t) && (this.unmountControls = t.subscribe(this.node));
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
let f0 = 0;
class h0 extends dt {
  constructor() {
    super(...arguments), this.id = f0++, this.isExitComplete = !1;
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
          const a = vt(this.node, o, s);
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
const p0 = {
  animation: {
    Feature: d0
  },
  exit: {
    Feature: h0
  }
};
function An(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const m0 = (e) => (t) => Ds(t) && e(t, An(t));
function on(e, t, n, i) {
  return hn(e, t, m0(n), i);
}
const Tu = ({ current: e }) => e ? e.ownerDocument.defaultView : null, ka = (e, t) => Math.abs(e - t);
function g0(e, t) {
  const n = ka(e.x, t.x), i = ka(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const Ta = /* @__PURE__ */ new Set(["auto", "scroll"]);
class Nu {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: o = !1, distanceThreshold: s = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (p) => {
      this.handleScroll(p.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = Vn(this.lastRawMoveEventInfo, this.transformPagePoint));
      const p = _i(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, x = g0(p.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !x)
        return;
      const { point: v } = p, { timestamp: k } = de;
      this.history.push({ ...v, timestamp: k });
      const { onStart: b, onMove: T } = this.handlers;
      g || (b && b(this.lastMoveEvent, p), this.startEvent = this.lastMoveEvent), T && T(this.lastMoveEvent, p);
    }, this.handlePointerMove = (p, g) => {
      this.lastMoveEvent = p, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = Vn(g, this.transformPagePoint), Q.update(this.updatePoint, !0);
    }, this.handlePointerUp = (p, g) => {
      this.end();
      const { onEnd: x, onSessionEnd: v, resumeAnimation: k } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && k && k(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const b = _i(p.type === "pointercancel" ? this.lastMoveEventInfo : Vn(g, this.transformPagePoint), this.history);
      this.startEvent && x && x(p, b), v && v(p, b);
    }, !Ds(t))
      return;
    this.dragSnapToOrigin = o, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = s, this.contextWindow = r || window;
    const l = An(t), c = Vn(l, this.transformPagePoint), { point: d } = c, { timestamp: f } = de;
    this.history = [{ ...d, timestamp: f }];
    const { onSessionStart: h } = n;
    h && h(t, _i(c, this.history));
    const m = { passive: !0, capture: !0 };
    this.removeListeners = kn(on(this.contextWindow, "pointermove", this.handlePointerMove, m), on(this.contextWindow, "pointerup", this.handlePointerUp, m), on(this.contextWindow, "pointercancel", this.handlePointerUp, m)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (Ta.has(i.overflowX) || Ta.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    o.x === 0 && o.y === 0 || (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += o.x, this.lastMoveEventInfo.point.y += o.y) : this.history.length > 0 && (this.history[0].x -= o.x, this.history[0].y -= o.y), this.scrollPositions.set(t, r), Q.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), tt(this.updatePoint);
  }
}
function Vn(e, t) {
  return t ? { point: t(e.point) } : e;
}
function Na(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function _i({ point: e }, t) {
  return {
    point: e,
    delta: Na(e, Su(t)),
    offset: Na(e, y0(t)),
    velocity: x0(t, 0.1)
  };
}
function y0(e) {
  return e[0];
}
function Su(e) {
  return e[e.length - 1];
}
function x0(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = Su(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ Ce(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ Ce(t) * 2 && (i = e[1]);
  const o = /* @__PURE__ */ Ee(r.timestamp - i.timestamp);
  if (o === 0)
    return { x: 0, y: 0 };
  const s = {
    x: (r.x - i.x) / o,
    y: (r.y - i.y) / o
  };
  return s.x === 1 / 0 && (s.x = 0), s.y === 1 / 0 && (s.y = 0), s;
}
function b0(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? Z(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? Z(n, e, i.max) : Math.min(e, n)), e;
}
function Sa(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function v0(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: Sa(e.x, n, r),
    y: Sa(e.y, t, i)
  };
}
function Aa(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function w0(e, t) {
  return {
    x: Aa(e.x, t.x),
    y: Aa(e.y, t.y)
  };
}
function k0(e, t) {
  let n = 0.5;
  const i = ke(e), r = ke(t);
  return r > i ? n = /* @__PURE__ */ Ut(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ Ut(e.min, e.max - r, t.min)), $e(0, 1, n);
}
function T0(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Rr = 0.35;
function N0(e = Rr) {
  return e === !1 ? e = 0 : e === !0 && (e = Rr), {
    x: Ca(e, "left", "right"),
    y: Ca(e, "top", "bottom")
  };
}
function Ca(e, t, n) {
  return {
    min: Ma(e, t),
    max: Ma(e, n)
  };
}
function Ma(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const S0 = /* @__PURE__ */ new WeakMap();
class A0 {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = ue(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const o = (f) => {
      n && this.snapToCursor(An(f).point), this.stopAnimation();
    }, s = (f, h) => {
      const { drag: m, dragPropagation: p, onDragStart: g } = this.getProps();
      if (m && !p && (this.openDragLock && this.openDragLock(), this.openDragLock = fm(m), !this.openDragLock))
        return;
      this.latestPointerEvent = f, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), _e((v) => {
        let k = this.getAxisMotionValue(v).get() || 0;
        if (Ge.test(k)) {
          const { projection: b } = this.visualElement;
          if (b && b.layout) {
            const T = b.layout.layoutBox[v];
            T && (k = ke(T) * (parseFloat(k) / 100));
          }
        }
        this.originPoint[v] = k;
      }), g && Q.update(() => g(f, h), !1, !0), Ar(this.visualElement, "transform");
      const { animationState: x } = this.visualElement;
      x && x.setActive("whileDrag", !0);
    }, a = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h;
      const { dragPropagation: m, dragDirectionLock: p, onDirectionLock: g, onDrag: x } = this.getProps();
      if (!m && !this.openDragLock)
        return;
      const { offset: v } = h;
      if (p && this.currentDirection === null) {
        this.currentDirection = M0(v), this.currentDirection !== null && g && g(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, v), this.updateAxis("y", h.point, v), this.visualElement.render(), x && Q.update(() => x(f, h), !1, !0);
    }, l = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h, this.stop(f, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: f } = this.getProps();
      (f || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: d } = this.getProps();
    this.panSession = new Nu(t, {
      onSessionStart: o,
      onStart: s,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: d,
      distanceThreshold: i,
      contextWindow: Tu(this.visualElement),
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
    a && Q.postRender(() => a(i, r));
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
    if (!i || !Fn(t, r, this.currentDirection))
      return;
    const o = this.getAxisMotionValue(t);
    let s = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (s = b0(s, this.constraints[t], this.elastic[t])), o.set(s);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && Et(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = v0(i.layoutBox, t) : this.constraints = !1, this.elastic = N0(n), r !== this.constraints && !Et(t) && i && this.constraints && !this.hasMutatedConstraints && _e((o) => {
      this.constraints !== !1 && this.getAxisMotionValue(o) && (this.constraints[o] = T0(i.layoutBox[o], this.constraints[o]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !Et(t))
      return !1;
    const i = t.current;
    Re(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const o = om(i, r.root, this.visualElement.getTransformPagePoint());
    let s = w0(r.layout.layoutBox, o);
    if (n) {
      const a = n(im(s));
      this.hasMutatedConstraints = !!a, a && (s = jc(a));
    }
    return s;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: o, dragSnapToOrigin: s, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = _e((d) => {
      if (!Fn(d, n, this.currentDirection))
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
    return Ar(this.visualElement, t), i.start(gi(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    _e((t) => this.getAxisMotionValue(t).stop());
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
    _e((n) => {
      const { drag: i } = this.getProps();
      if (!Fn(n, i, this.currentDirection))
        return;
      const { projection: r } = this.visualElement, o = this.getAxisMotionValue(n);
      if (r && r.layout) {
        const { min: s, max: a } = r.layout.layoutBox[n], l = o.get() || 0;
        o.set(t[n] - Z(s, a, 0.5) + l);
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
    if (!Et(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    _e((s) => {
      const a = this.getAxisMotionValue(s);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[s] = k0({ min: l, max: l }, this.constraints[s]);
      }
    });
    const { transformTemplate: o } = this.visualElement.getProps();
    this.visualElement.current.style.transform = o ? o({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), _e((s) => {
      if (!Fn(s, t, null))
        return;
      const a = this.getAxisMotionValue(s), { min: l, max: c } = this.constraints[s];
      a.set(Z(l, c, r[s]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    S0.set(this.visualElement, this);
    const t = this.visualElement.current, n = on(t, "pointerdown", (c) => {
      const { drag: d, dragListener: f = !0 } = this.getProps(), h = c.target, m = h !== t && xm(h);
      d && f && !m && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      Et(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = C0(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: o } = this.visualElement, s = o.addEventListener("measure", r);
    o && !o.layout && (o.root && o.root.updateScroll(), o.updateLayout()), Q.read(r);
    const a = hn(window, "resize", () => this.scalePositionWithinConstraints()), l = o.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: d }) => {
      this.isDragging && d && (_e((f) => {
        const h = this.getAxisMotionValue(f);
        h && (this.originPoint[f] += c[f].translate, h.set(h.get() + c[f].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), s(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: o = !1, dragElastic: s = Rr, dragMomentum: a = !0 } = t;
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
function Pa(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function C0(e, t, n) {
  const i = _o(e, Pa(n)), r = _o(t, Pa(n));
  return () => {
    i(), r();
  };
}
function Fn(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function M0(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class P0 extends dt {
  constructor(t) {
    super(t), this.removeGroupControls = Be, this.removeListeners = Be, this.controls = new A0(t);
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
const Ui = (e) => (t, n) => {
  e && Q.update(() => e(t, n), !1, !0);
};
class E0 extends dt {
  constructor() {
    super(...arguments), this.removePointerDownListener = Be;
  }
  onPointerDown(t) {
    this.session = new Nu(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: Tu(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: Ui(t),
      onStart: Ui(n),
      onMove: Ui(i),
      onEnd: (o, s) => {
        delete this.session, r && Q.postRender(() => r(o, s));
      }
    };
  }
  mount() {
    this.removePointerDownListener = on(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let Wi = !1;
class D0 extends Gd {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: o } = t;
    o && (n.group && n.group.add(o), i && i.register && r && i.register(o), Wi && o.root.didUpdate(), o.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), o.setOptions({
      ...o.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), Xn.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: o } = this.props, { projection: s } = i;
    return s && (s.isPresent = o, t.layoutDependency !== n && s.setOptions({
      ...s.options,
      layoutDependency: n
    }), Wi = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== o ? s.willUpdate() : this.safeToRemove(), t.isPresent !== o && (o ? s.promote() : s.relegate() || Q.postRender(() => {
      const a = s.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), Es.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    Wi = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function Au(e) {
  const [t, n] = mu(), i = ye(Jr);
  return u(D0, { ...e, layoutGroup: i, switchLayoutGroup: ye(wu), isPresent: t, safeToRemove: n });
}
const R0 = {
  pan: {
    Feature: E0
  },
  drag: {
    Feature: P0,
    ProjectionNode: pu,
    MeasureLayout: Au
  }
};
function Ea(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, o = i[r];
  o && Q.postRender(() => o(t, An(t)));
}
class L0 extends dt {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = pm(t, (n, i) => (Ea(this.node, i, "Start"), (r) => Ea(this.node, r, "End"))));
  }
  unmount() {
  }
}
class V0 extends dt {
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
    this.unmount = kn(hn(this.node.current, "focus", () => this.onFocus()), hn(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function Da(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), o = i[r];
  o && Q.postRender(() => o(t, An(t)));
}
class F0 extends dt {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = vm(t, (r, o) => (Da(this.node, o, "Start"), (s, { success: a }) => Da(this.node, s, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Lr = /* @__PURE__ */ new WeakMap(), Hi = /* @__PURE__ */ new WeakMap(), I0 = (e) => {
  const t = Lr.get(e.target);
  t && t(e);
}, O0 = (e) => {
  e.forEach(I0);
};
function B0({ root: e, ...t }) {
  const n = e || document;
  Hi.has(n) || Hi.set(n, {});
  const i = Hi.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(O0, { root: e, ...t })), i[r];
}
function $0(e, t, n) {
  const i = B0(t);
  return Lr.set(e, n), i.observe(e), () => {
    Lr.delete(e), i.unobserve(e);
  };
}
const j0 = {
  some: 0,
  all: 1
};
class z0 extends dt {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: o } = t, s = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : j0[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, o && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: d, onViewportLeave: f } = this.node.getProps(), h = c ? d : f;
      h && h(l);
    };
    this.stopObserver = $0(this.node.current, s, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(_0(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function _0({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const U0 = {
  inView: {
    Feature: z0
  },
  tap: {
    Feature: F0
  },
  focus: {
    Feature: V0
  },
  hover: {
    Feature: L0
  }
}, W0 = {
  layout: {
    ProjectionNode: pu,
    MeasureLayout: Au
  }
}, H0 = {
  ...p0,
  ...U0,
  ...R0,
  ...W0
}, G0 = /* @__PURE__ */ c0(H0, u0);
function Cu(e) {
  const t = vn(() => nt(e)), { isStatic: n } = ye(bi);
  if (n) {
    const [, i] = B(e);
    j(() => t.on("change", i), []);
  }
  return t;
}
function Mu(e, t) {
  const n = Cu(t()), i = () => n.set(t());
  return i(), ln(() => {
    const r = () => Q.preRender(i, !1, !0), o = e.map((s) => s.on("change", r));
    return () => {
      o.forEach((s) => s()), tt(i);
    };
  }), n;
}
function K0(e) {
  nn.current = [], e();
  const t = Mu(nn.current, e);
  return nn.current = void 0, t;
}
function q0(e, t, n, i) {
  if (typeof e == "function")
    return K0(e);
  const o = typeof t == "function" ? t : Em(t, n, i), s = Array.isArray(e) ? Ra(e, o) : Ra([e], ([l]) => o(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (s.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), s;
}
function Ra(e, t) {
  const n = vn(() => []);
  return Mu(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function se() {
  !Ls.current && Yc();
  const [e] = B(si.current);
  return process.env.NODE_ENV !== "production" && pi(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function Os(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function Pu(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && Os(t) ? Ns(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function Y0(e, t, n) {
  return e * (t + 1) + n * t;
}
function La(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function X0(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (kt(e, r), i--);
  }
}
function Q0(e, t, n, i, r, o) {
  X0(e, r, o);
  for (let s = 0; s < t.length; s++)
    e.push({
      value: t[s],
      at: Z(r, o, i[s]),
      easing: /* @__PURE__ */ Yl(n, s)
    });
}
function Z0(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function J0(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const e1 = "easeInOut", Gi = 20;
function t1(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const o = t.duration || 0.3, s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let d = 0, f = 0, h = 0;
  for (let m = 0; m < e.length; m++) {
    const p = e[m];
    if (typeof p == "string") {
      c.set(p, f);
      continue;
    } else if (!Array.isArray(p)) {
      c.set(p.name, La(f, p.at, d, c));
      continue;
    }
    let [g, x, v = {}] = p;
    v.at !== void 0 && (f = La(f, v.at, d, c));
    let k = 0;
    const b = (T, D, M, N = 0, A = 0) => {
      const E = n1(T), { delay: w = 0, times: _ = hc(E), type: H = t.type || "keyframes", repeat: X, repeatType: pe, repeatDelay: oe = 0, ...me } = D;
      let { ease: te = t.ease || "easeOut", duration: G } = D;
      const O = typeof w == "function" ? w(N, A) : w, z = E.length, S = xs(H) ? H : r?.[H || "keyframes"];
      if (z <= 2 && S) {
        let I = 100;
        if (z === 2 && s1(E)) {
          const ae = E[1] - E[0];
          I = Math.abs(ae);
        }
        const K = {
          ...t,
          ...me
        };
        G !== void 0 && (K.duration = /* @__PURE__ */ Ce(G));
        const R = lc(K, I, S);
        te = R.ease, G = R.duration;
      }
      G ?? (G = o);
      const P = f + O;
      _.length === 1 && _[0] === 0 && (_[1] = 1);
      const L = _.length - E.length;
      if (L > 0 && fc(_, L), E.length === 1 && E.unshift(null), X && Nt(X < Gi, `Sequence segments can't repeat ${X} times — ignoring repeat option. Use a value below ${Gi} or apply repeat at the sequence level instead.`), X && X < Gi) {
        const I = G > 0 ? oe / G : 0;
        G = Y0(G, X, oe);
        const K = [...E], R = [..._];
        te = Array.isArray(te) ? [...te] : [te];
        const ae = [...te], Fe = pe === "reverse" || pe === "mirror";
        let Xe = K, ot = ae;
        Fe && (Xe = [...K].reverse(), pe === "reverse" && (ot = [...ae].reverse().map((Te) => typeof Te == "function" ? /* @__PURE__ */ rs(Te) : Te)));
        for (let Te = 0; Te < X; Te++) {
          const je = Fe && Te % 2 === 0, ge = je ? Xe : K, J = je ? ot : ae, Ne = (Te + 1) * (1 + I);
          I > 0 && (E.push(E[E.length - 1]), _.push(Ne), te.push("linear")), E.push(...ge);
          for (let ve = 0; ve < ge.length; ve++)
            _.push(R[ve] + Ne), te.push(ve === 0 ? "linear" : /* @__PURE__ */ Yl(J, ve - 1));
        }
        Z0(_, X, I);
      }
      const C = P + G;
      Q0(M, E, te, _, P, C), k = Math.max(O + G, k), h = Math.max(C, h);
    };
    if (he(g)) {
      const T = Va(g, a);
      b(x, v, Fa("default", T));
    } else {
      const T = Pu(g, x, i, l), D = T.length;
      for (let M = 0; M < D; M++) {
        x = x, v = v;
        const N = T[M], A = Va(N, a);
        for (const E in x)
          b(x[E], i1(v, E), Fa(E, A), M, D);
      }
    }
    d = f, f += k;
  }
  return a.forEach((m, p) => {
    for (const g in m) {
      const x = m[g];
      x.sort(J0);
      const v = [], k = [], b = [];
      for (let N = 0; N < x.length; N++) {
        const { at: A, value: E, easing: w } = x[N];
        v.push(E), k.push(/* @__PURE__ */ Ut(0, h, A)), b.push(w || "easeOut");
      }
      k[0] !== 0 && (k.unshift(0), v.unshift(v[0]), b.unshift(e1)), k[k.length - 1] !== 1 && (k.push(1), v.push(null)), s.has(p) || s.set(p, {
        keyframes: {},
        transition: {}
      });
      const T = s.get(p);
      T.keyframes[g] = v;
      const { type: D, ...M } = t;
      T.transition[g] = {
        ...M,
        duration: h,
        ease: b,
        times: k,
        ...n
      };
    }
  }), s;
}
function Va(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function Fa(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function n1(e) {
  return Array.isArray(e) ? e : [e];
}
function i1(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const r1 = (e) => typeof e == "number", s1 = (e) => e.every(r1);
function o1(e, t) {
  return he(e) || typeof e == "number" || typeof e == "string" && !Os(t);
}
function Eu(e, t, n, i) {
  const r = [];
  if (o1(e, t))
    r.push(uu(e, Os(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const o = Pu(e, t, i), s = o.length;
    Re(!!s, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < s; a++) {
      const l = o[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, s)), l instanceof Element ? r.push(...um(l, t, c, Kc.get(l))) : r.push(...Ic(Bp(l) ?? dm, l, t, c));
    }
  }
  return r;
}
function a1(e, t, n) {
  const i = [], r = e.map((s) => {
    if (Array.isArray(s) && typeof s[0] == "function") {
      const a = s[0], l = nt(0);
      return l.on("change", a), s.length === 1 ? [l, [0, 1]] : s.length === 2 ? [l, [0, 1], s[1]] : [l, s[1], s[2]];
    }
    return s;
  });
  return t1(r, t, n, { spring: dn }).forEach(({ keyframes: s, transition: a }, l) => {
    i.push(...Eu(l, s, a));
  }), i;
}
function l1(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function c1(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(o, s, a) {
    let l = [], c;
    const d = {};
    if (n !== void 0 && (d.reduceMotion = n), i !== void 0 && (d.skipAnimations = i), l1(o)) {
      const { onComplete: h, ...m } = s || {};
      typeof h == "function" && (c = h), l = a1(o, { ...d, ...m }, t);
    } else {
      const { onComplete: h, ...m } = a || {};
      typeof h == "function" && (c = h), l = Eu(o, s, { ...d, ...m }, t);
    }
    const f = new up(l);
    return c && f.finished.then(c), t && (t.animations.push(f), f.finished.then(() => {
      kt(t.animations, f);
    })), f;
  }
  return r;
}
const Ki = Object.assign(c1(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: Op,
  removeEffect: Vc
}), W = G0;
function pn(e) {
  return `REV ${String(Math.max(0, e ?? 0)).padStart(2, "0")}`;
}
function l2(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function Du(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Cn(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : Du(t);
}
function Ru(e, t = Date.now()) {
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
function u1(e) {
  return !e || e.length !== 3 ? null : e.map((t) => Math.round(t * 10) / 10).join(" × ");
}
function c2(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function We(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const d1 = typeof window > "u" ? j : Gt, f1 = ie.out;
function Bs(e) {
  const t = V(null), [n, i] = B(0), [r, o] = B(!1), [s, a] = B(e), l = V(e);
  l.current !== e && (l.current = e, s && a(!1)), d1(() => {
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
  const c = se();
  return {
    ref: t,
    height: n,
    animate: { height: e ? s || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : Y.settle, ease: f1 },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const h1 = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function ci(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function p1({ startedAt: e, className: t }) {
  const [n, i] = B(() => Date.now());
  j(() => {
    const o = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(o);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ u("span", { "aria-hidden": "true", className: t, children: Cn(r) });
}
function Lu({ open: e }) {
  const t = se() === !0;
  return /* @__PURE__ */ u(
    W.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : Y.tick, ease: ie.out },
      children: /* @__PURE__ */ u(U, { name: "chevron-down" })
    }
  );
}
function Vu({ open: e, id: t, className: n, children: i }) {
  const r = Bs(e);
  return /* @__PURE__ */ u(W.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function m1(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(ci(e, Date.now()))} seconds`;
  const n = ci(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function Fu({ step: e, defaultOpen: t }) {
  const [n, i] = B(t ?? e.status === "failed");
  j(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = Le(), o = e.status === "running", s = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
  return /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ y(
      "button",
      {
        type: "button",
        onClick: c ? () => i((d) => !d) : void 0,
        "aria-expanded": c ? n : void 0,
        "aria-controls": c ? r : void 0,
        className: F(
          "flex min-h-[28px] w-full items-center gap-2 rounded-[3px] px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          s ? "bg-fail-wash" : o ? "bg-accent-wash" : "bg-transparent",
          c && !s && !o && "hover:bg-raised",
          !c && "cursor-default"
        ),
        children: [
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: F("flex shrink-0 items-center", s ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ u(U, { name: h1[e.status] }) }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: F("mono-label shrink-0", s ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          o ? /* @__PURE__ */ u(p1, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: Cn(ci(e, Date.now())) }),
          c ? /* @__PURE__ */ u(Lu, { open: n }) : null,
          /* @__PURE__ */ u("span", { className: "sr-only", children: m1(e) })
        ]
      }
    ),
    /* @__PURE__ */ y(Vu, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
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
function g1(e) {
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
function y1({ steps: e, defaultCollapsed: t }) {
  const [n, i] = B(!t), r = Le();
  j(() => {
    t && i(!1);
  }, [t]);
  const o = e.reduce((s, a) => s + ci(a, Date.now()), 0);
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
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ u(U, { name: "dots" }) }),
          /* @__PURE__ */ y("span", { className: "mono-label text-muted", children: [
            e.length,
            " STEPS"
          ] }),
          /* @__PURE__ */ y("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ u("span", { "aria-hidden": "true", children: "· " }),
            Cn(o)
          ] }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ u(Lu, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ u(Vu, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((s) => /* @__PURE__ */ u(Fu, { step: s }, s.id)) })
  ] });
}
function x1({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ u("div", { className: "flex flex-col gap-[2px]", children: g1(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ u(y1, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ u(Fu, { step: n.step }, n.step.id)
  ) });
}
function b1({ findings: e, passed: t }) {
  const n = e.filter((o) => o.severity === "fail"), i = e.filter((o) => o.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ y("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ y("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(U, { name: "check" }) }),
      /* @__PURE__ */ u("span", { className: "mono-id text-ink-soft uppercase [letter-spacing:0.06em]", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ y("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(U, { name: "xmark" }) }),
      /* @__PURE__ */ y("span", { className: "mono-id text-ink-soft uppercase [letter-spacing:0.06em]", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((o, s) => /* @__PURE__ */ y("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ u("span", { className: F("flex h-[14px] items-center", o.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(U, { name: "warning" }) }),
      /* @__PURE__ */ u("span", { className: "mono-id shrink-0 text-ink-soft uppercase [letter-spacing:0.06em]", children: o.label || o.rule }),
      /* @__PURE__ */ u("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: o.message })
    ] }, `${o.rule}-${s}`))
  ] });
}
function v1({ startedAt: e }) {
  const [t, n] = B(() => Date.now());
  return j(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ u(q, { children: Cn(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function u2({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", o = e.status === "error" ? e.error?.trim().split(`
`).pop() || "Something broke on my end." : null, s = [
    e.revision != null ? pn(e.revision) : null,
    n ? /* @__PURE__ */ u(v1, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? Du(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ y("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ y("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ y("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(U, { name: "check" }) }) : n ? null : /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(U, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ u("span", { className: "mono-caption text-muted [letter-spacing:0.06em]", children: s.map((a, l) => /* @__PURE__ */ y("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ y("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ u(x1, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ u(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ u(b1, { findings: e.findings, passed: i }) : null,
      o ? /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: o }) : null
    ] })
  ] });
}
function Ia(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const mn = ki(/[A-Za-z]/), $s = ki(/[\dA-Za-z]/);
function w1(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function Ot(e) {
  return e !== null && e < -2;
}
function Pe(e) {
  return e !== null && (e < 0 || e === 32);
}
function Ze(e) {
  return e === -2 || e === -1 || e === 32;
}
const wi = ki(new RegExp("\\p{P}|\\p{S}", "u")), Tt = ki(/\s/);
function ki(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function k1(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const Ti = (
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
      return A1;
    if (typeof e == "function")
      return Ni(e);
    if (typeof e == "object")
      return Array.isArray(e) ? T1(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        N1(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return S1(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function T1(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = Ti(e[n]);
  return Ni(i);
  function i(...r) {
    let o = -1;
    for (; ++o < t.length; )
      if (t[o].apply(this, r)) return !0;
    return !1;
  }
}
function N1(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return Ni(n);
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
function S1(e) {
  return Ni(t);
  function t(n) {
    return n && n.type === e;
  }
}
function Ni(e) {
  return t;
  function t(n, i, r) {
    return !!(C1(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function A1() {
  return !0;
}
function C1(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const Iu = [], M1 = !0, an = !1, Vr = "skip";
function Ou(e, t, n, i) {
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
  const c = Ti(o), d = r ? 1 : -1;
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
      Object.defineProperty(x, "name", {
        value: "node (" + (h.type + (v ? "<" + v + ">" : "")) + ")"
      });
    }
    return x;
    function x() {
      const v = !o || c(h, m, p[p.length - 1] || void 0);
      let k = Iu;
      if (a && v && (k = Oa(a(h, p, m)), k[0] === an))
        return k;
      if ("children" in h && h.children) {
        const b = (
          /** @type {UnistParent} */
          h
        );
        if (b.children && k[0] !== Vr) {
          let T = (r ? -1 : b.children.length) + d;
          const D = [...p, b];
          for (; T > -1 && T < b.children.length; ) {
            const M = b.children[T], N = f(M, T, D)();
            if (N[0] === an)
              return N;
            T = typeof N[1] == "number" ? N[1] : T + d;
          }
        }
      }
      if (l && v) {
        const b = Oa(l(h, p, m));
        if (b[0] === Vr)
          throw new Error(
            "Unexpected value `" + b[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (b[0] === an || typeof b[1] == "number")
          return b;
      }
      return k;
    }
  }
}
function Oa(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [M1, e] : e == null ? Iu : [e];
}
function P1(e, t, n) {
  const r = Ti((n || {}).ignore || []), o = E1(t);
  let s = -1;
  for (; ++s < o.length; )
    Ou(e, a);
  function a(c, d, f) {
    if (c.type === "text" && typeof f == "number")
      return l(c, d, f);
    if (r(c, f, d[d.length - 1])) return Vr;
  }
  function l(c, d, f) {
    const h = d[d.length - 1], m = o[s][0], p = o[s][1];
    let g = 0, x = !1, v = [];
    m.lastIndex = 0;
    let k = m.exec(c.value);
    for (; k; ) {
      const T = k.index, D = {
        index: k.index,
        input: k.input,
        stack: [...d, c]
      };
      let M = p(...k, D);
      if (typeof M == "string" && (M = M.length > 0 ? { type: "text", value: M } : void 0), M === !1)
        m.lastIndex = T + 1;
      else {
        if (g !== T && b({ type: "text", value: c.value.slice(g, T) }), Array.isArray(M))
          for (const N of M) b(N);
        else M && b(M);
        g = T + k[0].length, x = !0;
      }
      if (!m.global)
        break;
      k = m.exec(c.value);
    }
    return x ? (g < c.value.length && b({ type: "text", value: c.value.slice(g) }), h.children.splice(f, 1, ...v)) : v = [c], f + v.length;
    function b(T) {
      const D = v[v.length - 1];
      D && D.type === "text" && T.type === "text" ? D.value += T.value : v.push(T);
    }
  }
}
function E1(e) {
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
    t.push([D1(r[0]), R1(r[1])]);
  }
  return t;
}
function D1(e) {
  return typeof e == "string" ? new RegExp(k1(e), "g") : e;
}
function R1(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const qi = "phrasing", Yi = ["autolink", "link", "image", "label"];
function L1() {
  return {
    transforms: [j1],
    enter: {
      literalAutolink: F1,
      literalAutolinkEmail: Xi,
      literalAutolinkHttp: Xi,
      literalAutolinkWww: Xi
    },
    exit: {
      literalAutolink: $1,
      literalAutolinkEmail: B1,
      literalAutolinkHttp: I1,
      literalAutolinkWww: O1
    }
  };
}
function V1() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: qi,
        notInConstruct: Yi
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: qi,
        notInConstruct: Yi
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: qi,
        notInConstruct: Yi
      }
    ]
  };
}
function F1(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function Xi(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function I1(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function O1(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function B1(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function $1(e) {
  this.exit(e);
}
function j1(e) {
  P1(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, z1],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, _1]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function z1(e, t, n, i, r) {
  let o = "";
  if (!Bu(r) || (/^w/i.test(t) && (n = t + n, t = "", o = "http://"), !U1(n)))
    return !1;
  const s = W1(n + i);
  if (!s[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: o + t + s[0],
    children: [{ type: "text", value: t + s[0] }]
  };
  return s[1] ? [a, { type: "text", value: s[1] }] : a;
}
function _1(e, t, n, i) {
  return (
    // Not an expected previous character.
    !Bu(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function U1(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function W1(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = Ia(e, "(");
  let o = Ia(e, ")");
  for (; i !== -1 && r > o; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), o++;
  return [e, n];
}
function Bu(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || Tt(n) || wi(n)) && (!t || n !== 47);
}
function Mn(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
$u.peek = J1;
function H1() {
  this.buffer();
}
function G1(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function K1() {
  this.buffer();
}
function q1(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function Y1(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Mn(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function X1(e) {
  this.exit(e);
}
function Q1(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Mn(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function Z1(e) {
  this.exit(e);
}
function J1() {
  return "[";
}
function $u(e, t, n, i) {
  const r = n.createTracker(i);
  let o = r.move("[^");
  const s = n.enter("footnoteReference"), a = n.enter("reference");
  return o += r.move(
    n.safe(n.associationId(e), { after: "]", before: o })
  ), a(), s(), o += r.move("]"), o;
}
function ey() {
  return {
    enter: {
      gfmFootnoteCallString: H1,
      gfmFootnoteCall: G1,
      gfmFootnoteDefinitionLabelString: K1,
      gfmFootnoteDefinition: q1
    },
    exit: {
      gfmFootnoteCallString: Y1,
      gfmFootnoteCall: X1,
      gfmFootnoteDefinitionLabelString: Q1,
      gfmFootnoteDefinition: Z1
    }
  };
}
function ty(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: $u },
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
        t ? ju : ny
      )
    )), c(), l;
  }
}
function ny(e, t, n) {
  return t === 0 ? e : ju(e, t, n);
}
function ju(e, t, n) {
  return (n ? "" : "    ") + e;
}
const iy = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
js.attention = ly;
js.peek = cy;
function ry() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: oy },
    exit: { strikethrough: ay }
  };
}
function sy() {
  return {
    handlers: { delete: js },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: iy
      }
    ]
  };
}
function oy(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function ay(e) {
  this.exit(e);
}
function js(e, t, n, i) {
  const r = n.createTracker(i), o = n.stack.includes("strikethrough") ? "~" : "~~", s = n.enter("strikethrough");
  let a = r.move(o);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(o), s(), a;
}
function ly() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function cy() {
  return "~";
}
function uy(e) {
  return e.length;
}
function dy(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || uy, o = [], s = [], a = [], l = [];
  let c = 0, d = -1;
  for (; ++d < e.length; ) {
    const g = [], x = [];
    let v = -1;
    for (e[d].length > c && (c = e[d].length); ++v < e[d].length; ) {
      const k = fy(e[d][v]);
      if (n.alignDelimiters !== !1) {
        const b = r(k);
        x[v] = b, (l[v] === void 0 || b > l[v]) && (l[v] = b);
      }
      g.push(k);
    }
    s[d] = g, a[d] = x;
  }
  let f = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++f < c; )
      o[f] = Ba(i[f]);
  else {
    const g = Ba(i);
    for (; ++f < c; )
      o[f] = g;
  }
  f = -1;
  const h = [], m = [];
  for (; ++f < c; ) {
    const g = o[f];
    let x = "", v = "";
    g === 99 ? (x = ":", v = ":") : g === 108 ? x = ":" : g === 114 && (v = ":");
    let k = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[f] - x.length - v.length
    );
    const b = x + "-".repeat(k) + v;
    n.alignDelimiters !== !1 && (k = x.length + k + v.length, k > l[f] && (l[f] = k), m[f] = k), h[f] = b;
  }
  s.splice(1, 0, h), a.splice(1, 0, m), d = -1;
  const p = [];
  for (; ++d < s.length; ) {
    const g = s[d], x = a[d], v = n.fillRows === !1 ? Math.max(1, s[d === 1 ? 0 : d].length) : c;
    f = -1;
    const k = [];
    for (; ++f < v; ) {
      const b = g[f] || "";
      let T = "", D = "";
      if (n.alignDelimiters !== !1) {
        const M = l[f] - (x[f] || 0), N = o[f];
        if (N === 114)
          T = " ".repeat(M);
        else if (N === 99) {
          const A = M / 2;
          M % 2 ? (T = " ".repeat(A + 0.5), D = " ".repeat(A - 0.5)) : (T = " ".repeat(A), D = T);
        } else
          D = " ".repeat(M);
      }
      n.delimiterStart !== !1 && !f && k.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && b === "") && (n.delimiterStart !== !1 || f) && k.push(" "), n.alignDelimiters !== !1 && k.push(T), k.push(b), n.alignDelimiters !== !1 && k.push(D), n.padding !== !1 && k.push(" "), (n.delimiterEnd !== !1 || f !== v - 1) && k.push("|");
    }
    p.push(
      n.delimiterEnd === !1 ? k.join("").replace(/ +$/, "") : k.join("")
    );
  }
  return p.join(`
`);
}
function fy(e) {
  return e == null ? "" : String(e);
}
function Ba(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function hy(e, t, n, i) {
  const r = n.enter("blockquote"), o = n.createTracker(i);
  o.move("> "), o.shift(2);
  const s = n.indentLines(
    n.containerFlow(e, o.current()),
    py
  );
  return r(), s;
}
function py(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function my(e, t) {
  return $a(e, t.inConstruct, !0) && !$a(e, t.notInConstruct, !1);
}
function $a(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function ja(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && my(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function gy(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, o = 0, s = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++o > s && (s = o) : o = 1, r = i + t.length, i = n.indexOf(t, r);
  return s;
}
function yy(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function xy(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function by(e, t, n, i) {
  const r = xy(n), o = e.value || "", s = r === "`" ? "GraveAccent" : "Tilde";
  if (yy(e, n)) {
    const f = n.enter("codeIndented"), h = n.indentLines(o, vy);
    return f(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(gy(o, r) + 1, 3)), c = n.enter("codeFenced");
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
function vy(e, t, n) {
  return (n ? "" : "    ") + e;
}
function zs(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function wy(e, t, n, i) {
  const r = zs(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("definition");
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
function ky(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function gn(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function ui(e) {
  if (e === null || Pe(e) || Tt(e))
    return 1;
  if (wi(e))
    return 2;
}
function di(e, t, n) {
  const i = ui(e), r = ui(t);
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
zu.peek = Ty;
function zu(e, t, n, i) {
  const r = ky(n), o = n.enter("emphasis"), s = n.createTracker(i), a = s.move(r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), d = di(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = gn(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = di(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + gn(f));
  const m = s.move(r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + m;
}
function Ty(e, t, n) {
  return n.options.emphasis || "*";
}
function _u(e, t, n, i) {
  let r, o, s;
  typeof t == "function" && typeof n != "function" ? (o = void 0, s = t, r = n) : (o = t, s = n, r = i), Ou(e, o, a, r);
  function a(l, c) {
    const d = c[c.length - 1], f = d ? d.children.indexOf(l) : void 0;
    return s(l, f, d);
  }
}
const Ny = {};
function _s(e, t) {
  const n = Ny, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return Uu(e, i, r);
}
function Uu(e, t, n) {
  if (Sy(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return za(e.children, t, n);
  }
  return Array.isArray(e) ? za(e, t, n) : "";
}
function za(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = Uu(e[r], t, n);
  return i.join("");
}
function Sy(e) {
  return !!(e && typeof e == "object");
}
function Ay(e, t) {
  let n = !1;
  return _u(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, an;
  }), !!((!e.depth || e.depth < 3) && _s(e) && (t.options.setext || n));
}
function Cy(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), o = n.createTracker(i);
  if (Ay(e, n)) {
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
  return /^[\t ]/.test(c) && (c = gn(c.charCodeAt(0)) + c.slice(1)), c = c ? s + " " + c : s, n.options.closeAtx && (c += " " + s), l(), a(), c;
}
Wu.peek = My;
function Wu(e) {
  return e.value || "";
}
function My() {
  return "<";
}
Hu.peek = Py;
function Hu(e, t, n, i) {
  const r = zs(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("image");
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
function Py() {
  return "!";
}
Gu.peek = Ey;
function Gu(e, t, n, i) {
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
function Ey() {
  return "!";
}
Ku.peek = Dy;
function Ku(e, t, n) {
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
function Dy() {
  return "`";
}
function qu(e, t) {
  const n = _s(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
Yu.peek = Ry;
function Yu(e, t, n, i) {
  const r = zs(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.createTracker(i);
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
function Ry(e, t, n) {
  return qu(e, n) ? "<" : "[";
}
Xu.peek = Ly;
function Xu(e, t, n, i) {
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
function Ly() {
  return "[";
}
function Us(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function Vy(e) {
  const t = Us(e), n = e.options.bulletOther;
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
function Fy(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function Qu(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function Iy(e, t, n, i) {
  const r = n.enter("list"), o = n.bulletCurrent;
  let s = e.ordered ? Fy(n) : Us(n);
  const a = e.ordered ? s === "." ? ")" : "." : Vy(n);
  let l = t && n.bulletLastUsed ? s === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const d = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (s === "*" || s === "-") && // Empty first list item:
      d && (!d.children || !d.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), Qu(n) === s && d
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
function Oy(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function By(e, t, n, i) {
  const r = Oy(n);
  let o = n.bulletCurrent || Us(n);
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
function $y(e, t, n, i) {
  const r = n.enter("paragraph"), o = n.enter("phrasing"), s = n.containerPhrasing(e, i);
  return o(), r(), s;
}
const jy = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  Ti([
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
function zy(e, t, n, i) {
  return (e.children.some(function(s) {
    return jy(s);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function _y(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
Zu.peek = Uy;
function Zu(e, t, n, i) {
  const r = _y(n), o = n.enter("strong"), s = n.createTracker(i), a = s.move(r + r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), d = di(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = gn(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = di(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + gn(f));
  const m = s.move(r + r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + m;
}
function Uy(e, t, n) {
  return n.options.strong || "*";
}
function Wy(e, t, n, i) {
  return n.safe(e.value, i);
}
function Hy(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function Gy(e, t, n) {
  const i = (Qu(n) + (n.options.ruleSpaces ? " " : "")).repeat(Hy(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Fr = {
  blockquote: hy,
  break: ja,
  code: by,
  definition: wy,
  emphasis: zu,
  hardBreak: ja,
  heading: Cy,
  html: Wu,
  image: Hu,
  imageReference: Gu,
  inlineCode: Ku,
  link: Yu,
  linkReference: Xu,
  list: Iy,
  listItem: By,
  paragraph: $y,
  root: zy,
  strong: Zu,
  text: Wy,
  thematicBreak: Gy
};
function Ky() {
  return {
    enter: {
      table: qy,
      tableData: _a,
      tableHeader: _a,
      tableRow: Xy
    },
    exit: {
      codeText: Qy,
      table: Yy,
      tableData: Qi,
      tableHeader: Qi,
      tableRow: Qi
    }
  };
}
function qy(e) {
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
function Yy(e) {
  this.exit(e), this.data.inTable = void 0;
}
function Xy(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function Qi(e) {
  this.exit(e);
}
function _a(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function Qy(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, Zy));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function Zy(e, t) {
  return t === "|" ? t : e;
}
function Jy(e) {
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
    join: [ex],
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
    const v = d(m, g, x), k = v[0];
    if (k) {
      let b = m.align ? m.align.length : 0, T = -1;
      if (!b)
        for (; ++T < v.length; )
          v[T].length > b && (b = v[T].length);
      for (; k.length < b; ) k.push("");
    }
    return c(v, m.align);
  }
  function a(m, p, g, x) {
    const v = f(m, g, x), k = c([v]);
    return k.slice(0, k.indexOf(`
`));
  }
  function l(m, p, g, x) {
    const v = g.enter("tableCell"), k = g.enter("phrasing"), b = g.containerPhrasing(m, {
      ...x,
      before: o,
      after: o
    });
    return k(), v(), b;
  }
  function c(m, p) {
    return dy(m, {
      align: p,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function d(m, p, g) {
    const { children: x } = m;
    let v = -1;
    const k = [], b = p.enter("table");
    for (; ++v < x.length; )
      k[v] = f(x[v], p, g);
    return b(), k;
  }
  function f(m, p, g) {
    const { children: x } = m;
    let v = -1;
    const k = [], b = p.enter("tableRow");
    for (; ++v < x.length; )
      k[v] = l(x[v], m, p, g);
    return b(), k;
  }
  function h(m, p, g) {
    const x = Fr.inlineCode(m, p, g);
    if (!g.stack.includes("tableCell")) return x;
    const v = [];
    let k = 0, b = x.indexOf("|");
    for (; b !== -1; ) {
      let T = b;
      for (; T > k && x.charCodeAt(T - 1) === 92; )
        T--;
      v.push(x.slice(k, b)), (b - T) % 2 === 0 && v.push("\\"), k = b, b = x.indexOf("|", b + 1);
    }
    return v.push(x.slice(k)), v.join("");
  }
}
function ex(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && tx(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function tx(e, t) {
  let n = !1;
  return _u(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, an;
  }), !!((!e.depth || e.depth < 3) && _s(e) && (t.options.setext || n));
}
function nx() {
  return {
    exit: {
      taskListCheckValueChecked: Ua,
      taskListCheckValueUnchecked: Ua,
      paragraph: rx
    }
  };
}
function ix() {
  return {
    handlers: { paragraph: sx },
    join: [ox]
  };
}
function Ua(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function rx(e) {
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
function sx(e, t, n, i) {
  if (!t || t.type !== "listItem" || Ju(t) !== e)
    return Fr.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", o = n.createTracker(i);
  o.move(r);
  const s = Fr.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...o.current() }
  );
  return r + s;
}
function ox(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = Ju(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function Ju(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function ax() {
  return [
    L1(),
    ey(),
    ry(),
    Ky(),
    nx()
  ];
}
function lx(e) {
  return {
    extensions: [
      V1(),
      ty(e),
      sy(),
      Jy(e),
      ix()
    ]
  };
}
function Qn(e, t, n, i) {
  const r = e.length;
  let o = 0, s;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    s = Array.from(i), s.unshift(t, n), e.splice(...s);
  else
    for (n && e.splice(t, n); o < i.length; )
      s = i.slice(o, o + 1e4), s.unshift(t, 0), e.splice(...s), o += 1e4, t += 1e4;
}
const Wa = {}.hasOwnProperty;
function cx(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    ux(t, e[n]);
  return t;
}
function ux(e, t) {
  let n;
  for (n in t) {
    const r = (Wa.call(e, n) ? e[n] : void 0) || (e[n] = {}), o = t[n];
    let s;
    if (o)
      for (s in o) {
        Wa.call(r, s) || (r[s] = []);
        const a = o[s];
        dx(
          // @ts-expect-error Looks like a list.
          r[s],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function dx(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  Qn(e, 0, 0, i);
}
const fx = {
  tokenize: xx,
  partial: !0
}, ed = {
  tokenize: bx,
  partial: !0
}, td = {
  tokenize: vx,
  partial: !0
}, nd = {
  tokenize: wx,
  partial: !0
}, hx = {
  tokenize: kx,
  partial: !0
}, id = {
  name: "wwwAutolink",
  tokenize: gx,
  previous: sd
}, rd = {
  name: "protocolAutolink",
  tokenize: yx,
  previous: od
}, st = {
  name: "emailAutolink",
  tokenize: mx,
  previous: ad
}, Ye = {};
function px() {
  return {
    text: Ye
  };
}
let ht = 48;
for (; ht < 123; )
  Ye[ht] = st, ht++, ht === 58 ? ht = 65 : ht === 91 && (ht = 97);
Ye[43] = st;
Ye[45] = st;
Ye[46] = st;
Ye[95] = st;
Ye[72] = [st, rd];
Ye[104] = [st, rd];
Ye[87] = [st, id];
Ye[119] = [st, id];
function mx(e, t, n) {
  const i = this;
  let r, o;
  return s;
  function s(f) {
    return !Ir(f) || !ad.call(i, i.previous) || Ws(i.events) ? n(f) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(f));
  }
  function a(f) {
    return Ir(f) ? (e.consume(f), a) : f === 64 ? (e.consume(f), l) : n(f);
  }
  function l(f) {
    return f === 46 ? e.check(hx, d, c)(f) : f === 45 || f === 95 || $s(f) ? (o = !0, e.consume(f), l) : d(f);
  }
  function c(f) {
    return e.consume(f), r = !0, l;
  }
  function d(f) {
    return o && r && mn(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(f)) : n(f);
  }
}
function gx(e, t, n) {
  const i = this;
  return r;
  function r(s) {
    return s !== 87 && s !== 119 || !sd.call(i, i.previous) || Ws(i.events) ? n(s) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(fx, e.attempt(ed, e.attempt(td, o), n), n)(s));
  }
  function o(s) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(s);
  }
}
function yx(e, t, n) {
  const i = this;
  let r = "", o = !1;
  return s;
  function s(f) {
    return (f === 72 || f === 104) && od.call(i, i.previous) && !Ws(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(f), e.consume(f), a) : n(f);
  }
  function a(f) {
    if (mn(f) && r.length < 5)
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
    return f === null || w1(f) || Pe(f) || Tt(f) || wi(f) ? n(f) : e.attempt(ed, e.attempt(td, d), n)(f);
  }
  function d(f) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(f);
  }
}
function xx(e, t, n) {
  let i = 0;
  return r;
  function r(s) {
    return (s === 87 || s === 119) && i < 3 ? (i++, e.consume(s), r) : s === 46 && i === 3 ? (e.consume(s), o) : n(s);
  }
  function o(s) {
    return s === null ? n(s) : t(s);
  }
}
function bx(e, t, n) {
  let i, r, o;
  return s;
  function s(c) {
    return c === 46 || c === 95 ? e.check(nd, l, a)(c) : c === null || Pe(c) || Tt(c) || c !== 45 && wi(c) ? l(c) : (o = !0, e.consume(c), s);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), s;
  }
  function l(c) {
    return r || i || !o ? n(c) : t(c);
  }
}
function vx(e, t) {
  let n = 0, i = 0;
  return r;
  function r(s) {
    return s === 40 ? (n++, e.consume(s), r) : s === 41 && i < n ? o(s) : s === 33 || s === 34 || s === 38 || s === 39 || s === 41 || s === 42 || s === 44 || s === 46 || s === 58 || s === 59 || s === 60 || s === 63 || s === 93 || s === 95 || s === 126 ? e.check(nd, t, o)(s) : s === null || Pe(s) || Tt(s) ? t(s) : (e.consume(s), r);
  }
  function o(s) {
    return s === 41 && i++, e.consume(s), r;
  }
}
function wx(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), o) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || Pe(a) || Tt(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || Pe(a) || Tt(a) ? t(a) : i(a);
  }
  function o(a) {
    return mn(a) ? s(a) : n(a);
  }
  function s(a) {
    return a === 59 ? (e.consume(a), i) : mn(a) ? (e.consume(a), s) : n(a);
  }
}
function kx(e, t, n) {
  return i;
  function i(o) {
    return e.consume(o), r;
  }
  function r(o) {
    return $s(o) ? n(o) : t(o);
  }
}
function sd(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || Pe(e);
}
function od(e) {
  return !mn(e);
}
function ad(e) {
  return !(e === 47 || Ir(e));
}
function Ir(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || $s(e);
}
function Ws(e) {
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
function Tx(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const o = e[r].resolveAll;
    o && !i.includes(o) && (t = o(t, n), i.push(o));
  }
  return t;
}
function Je(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let o = 0;
  return s;
  function s(l) {
    return Ze(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return Ze(l) && o++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const Nx = {
  partial: !0,
  tokenize: Sx
};
function Sx(e, t, n) {
  return i;
  function i(o) {
    return Ze(o) ? Je(e, r, "linePrefix")(o) : r(o);
  }
  function r(o) {
    return o === null || Ot(o) ? t(o) : n(o);
  }
}
const Ax = {
  tokenize: Vx,
  partial: !0
};
function Cx() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: Dx,
        continuation: {
          tokenize: Rx
        },
        exit: Lx
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: Ex
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: Mx,
        resolveTo: Px
      }
    }
  };
}
function Mx(e, t, n) {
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
    const c = Mn(i.sliceSerialize({
      start: s.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !o.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function Px(e, t) {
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
function Ex(e, t, n) {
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
      return r.includes(Mn(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(f), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(f);
    }
    return Pe(f) || (s = !0), o++, e.consume(f), f === 92 ? d : c;
  }
  function d(f) {
    return f === 91 || f === 92 || f === 93 ? (e.consume(f), o++, c) : c(f);
  }
}
function Dx(e, t, n) {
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
      return o = Mn(i.sliceSerialize(g)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(p), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return Pe(p) || (a = !0), s++, e.consume(p), p === 92 ? f : d;
  }
  function f(p) {
    return p === 91 || p === 92 || p === 93 ? (e.consume(p), s++, d) : d(p);
  }
  function h(p) {
    return p === 58 ? (e.enter("definitionMarker"), e.consume(p), e.exit("definitionMarker"), r.includes(o) || r.push(o), Je(e, m, "gfmFootnoteDefinitionWhitespace")) : n(p);
  }
  function m(p) {
    return t(p);
  }
}
function Rx(e, t, n) {
  return e.check(Nx, t, e.attempt(Ax, t, n));
}
function Lx(e) {
  e.exit("gfmFootnoteDefinition");
}
function Vx(e, t, n) {
  const i = this;
  return Je(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(o) {
    const s = i.events[i.events.length - 1];
    return s && s[1].type === "gfmFootnoteDefinitionIndent" && s[2].sliceSerialize(s[1], !0).length === 4 ? t(o) : n(o);
  }
}
function Fx(e) {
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
            m && Qn(h, h.length, 0, Tx(m, s.slice(c + 1, l), a)), Qn(h, h.length, 0, [["exit", f, a], ["enter", s[l][1], a], ["exit", s[l][1], a], ["exit", d, a]]), Qn(s, c - 1, l - c + 3, h), l = c + h.length - 2;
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
      const g = ui(c);
      if (p === 126)
        return f > 1 ? l(p) : (s.consume(p), f++, m);
      if (f < 2 && !n) return l(p);
      const x = s.exit("strikethroughSequenceTemporary"), v = ui(p);
      return x._open = !v || v === 2 && !!g, x._close = !g || g === 2 && !!v, a(p);
    }
  }
}
class Ix {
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
    Ox(this, t, n, i);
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
function Ox(e, t, n, i) {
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
function Bx(e, t) {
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
function $x() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: jx,
        resolveAll: zx
      }
    }
  };
}
function jx(e, t, n) {
  const i = this;
  let r = 0, o = 0, s;
  return a;
  function a(w) {
    let _ = i.events.length - 1;
    for (; _ > -1; ) {
      const {
        type: pe
      } = i.events[_][1];
      if (pe === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      pe === "linePrefix")
        _--;
      else
        break;
    }
    const H = _ > -1 ? i.events[_][1].type : null, X = H === "tableHead" || H === "tableRow" ? M : l;
    return X === M && i.parser.lazy[i.now().line] ? n(w) : X(w);
  }
  function l(w) {
    return e.enter("tableHead"), e.enter("tableRow"), c(w);
  }
  function c(w) {
    return w === 124 || (s = !0, o += 1), d(w);
  }
  function d(w) {
    return w === null ? n(w) : Ot(w) ? o > 1 ? (o = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(w), e.exit("lineEnding"), m) : n(w) : Ze(w) ? Je(e, d, "whitespace")(w) : (o += 1, s && (s = !1, r += 1), w === 124 ? (e.enter("tableCellDivider"), e.consume(w), e.exit("tableCellDivider"), s = !0, d) : (e.enter("data"), f(w)));
  }
  function f(w) {
    return w === null || w === 124 || Pe(w) ? (e.exit("data"), d(w)) : (e.consume(w), w === 92 ? h : f);
  }
  function h(w) {
    return w === 92 || w === 124 ? (e.consume(w), f) : f(w);
  }
  function m(w) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(w) : (e.enter("tableDelimiterRow"), s = !1, Ze(w) ? Je(e, p, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(w) : p(w));
  }
  function p(w) {
    return w === 45 || w === 58 ? x(w) : w === 124 ? (s = !0, e.enter("tableCellDivider"), e.consume(w), e.exit("tableCellDivider"), g) : D(w);
  }
  function g(w) {
    return Ze(w) ? Je(e, x, "whitespace")(w) : x(w);
  }
  function x(w) {
    return w === 58 ? (o += 1, s = !0, e.enter("tableDelimiterMarker"), e.consume(w), e.exit("tableDelimiterMarker"), v) : w === 45 ? (o += 1, v(w)) : w === null || Ot(w) ? T(w) : D(w);
  }
  function v(w) {
    return w === 45 ? (e.enter("tableDelimiterFiller"), k(w)) : D(w);
  }
  function k(w) {
    return w === 45 ? (e.consume(w), k) : w === 58 ? (s = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(w), e.exit("tableDelimiterMarker"), b) : (e.exit("tableDelimiterFiller"), b(w));
  }
  function b(w) {
    return Ze(w) ? Je(e, T, "whitespace")(w) : T(w);
  }
  function T(w) {
    return w === 124 ? p(w) : w === null || Ot(w) ? !s || r !== o ? D(w) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(w)) : D(w);
  }
  function D(w) {
    return n(w);
  }
  function M(w) {
    return e.enter("tableRow"), N(w);
  }
  function N(w) {
    return w === 124 ? (e.enter("tableCellDivider"), e.consume(w), e.exit("tableCellDivider"), N) : w === null || Ot(w) ? (e.exit("tableRow"), t(w)) : Ze(w) ? Je(e, N, "whitespace")(w) : (e.enter("data"), A(w));
  }
  function A(w) {
    return w === null || w === 124 || Pe(w) ? (e.exit("data"), N(w)) : (e.consume(w), w === 92 ? E : A);
  }
  function E(w) {
    return w === 92 || w === 124 ? (e.consume(w), A) : A(w);
  }
}
function zx(e, t) {
  let n = -1, i = !0, r = 0, o = [0, 0, 0, 0], s = [0, 0, 0, 0], a = !1, l = 0, c, d, f;
  const h = new Ix();
  for (; ++n < e.length; ) {
    const m = e[n], p = m[1];
    m[0] === "enter" ? p.type === "tableHead" ? (a = !1, l !== 0 && (Ha(h, t, l, c, d), d = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, h.add(n, 0, [["enter", c, t]])) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (i = !0, f = void 0, o = [0, 0, 0, 0], s = [0, n + 1, 0, 0], a && (a = !1, d = {
      type: "tableBody",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, h.add(n, 0, [["enter", d, t]])), r = p.type === "tableDelimiterRow" ? 2 : d ? 3 : 1) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") ? (i = !1, s[2] === 0 && (o[1] !== 0 && (s[0] = s[1], f = In(h, t, o, r, void 0, f), o = [0, 0, 0, 0]), s[2] = n)) : p.type === "tableCellDivider" && (i ? i = !1 : (o[1] !== 0 && (s[0] = s[1], f = In(h, t, o, r, void 0, f)), o = s, s = [o[1], n, 0, 0])) : p.type === "tableHead" ? (a = !0, l = n) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (l = n, o[1] !== 0 ? (s[0] = s[1], f = In(h, t, o, r, n, f)) : s[1] !== 0 && (f = In(h, t, s, r, n, f)), r = 0) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") && (s[3] = n);
  }
  for (l !== 0 && Ha(h, t, l, c, d), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const m = t.events[n];
    m[0] === "enter" && m[1].type === "table" && (m[1]._align = Bx(t.events, n));
  }
  return e;
}
function In(e, t, n, i, r, o) {
  const s = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (o.end = Object.assign({}, Dt(t.events, n[0])), e.add(n[0], 0, [["exit", o, t]]));
  const l = Dt(t.events, n[1]);
  if (o = {
    type: s,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", o, t]]), n[2] !== 0) {
    const c = Dt(t.events, n[2]), d = Dt(t.events, n[3]), f = {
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
  return r !== void 0 && (o.end = Object.assign({}, Dt(t.events, r)), e.add(r, 0, [["exit", o, t]]), o = void 0), o;
}
function Ha(e, t, n, i, r) {
  const o = [], s = Dt(t.events, n);
  r && (r.end = Object.assign({}, s), o.push(["exit", r, t])), i.end = Object.assign({}, s), o.push(["exit", i, t]), e.add(n + 1, 0, o);
}
function Dt(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const _x = {
  name: "tasklistCheck",
  tokenize: Wx
};
function Ux() {
  return {
    text: {
      91: _x
    }
  };
}
function Wx(e, t, n) {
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
    return Ot(l) ? t(l) : Ze(l) ? e.check({
      tokenize: Hx
    }, t, n)(l) : n(l);
  }
}
function Hx(e, t, n) {
  return Je(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function Gx(e) {
  return cx([
    px(),
    Cx(),
    Fx(e),
    $x(),
    Ux()
  ]);
}
const Kx = {};
function qx(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || Kx, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), o = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), s = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(Gx(n)), o.push(ax()), s.push(lx(n));
}
const Yx = ["img"], Xx = {
  p: ({ node: e, ...t }) => /* @__PURE__ */ u("p", { className: "text-pretty [&:not(:first-child)]:mt-2", ...t }),
  ol: ({ node: e, ...t }) => /* @__PURE__ */ u("ol", { className: "mt-2 list-decimal space-y-2 pl-7 marker:font-mono marker:text-[11px] marker:text-accent-ink", ...t }),
  ul: ({ node: e, ...t }) => /* @__PURE__ */ u("ul", { className: "mt-2 list-disc space-y-2 pl-7 marker:text-faint", ...t }),
  strong: ({ node: e, ...t }) => /* @__PURE__ */ u("strong", { className: "font-semibold text-ink", ...t }),
  // A fenced block is a <pre> around a <code>; the pre resets the pill so the
  // block reads as one surface. The className merge keeps react-markdown's
  // language-* class, which it sets on fenced code only.
  pre: ({ node: e, ...t }) => /* @__PURE__ */ u("pre", { className: "mt-2 overflow-x-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] text-ink-soft [&_code]:rounded-none [&_code]:bg-transparent [&_code]:px-0 [&_code]:text-[inherit]", ...t }),
  code: ({ node: e, className: t, ...n }) => /* @__PURE__ */ u("code", { className: F("rounded-[3px] bg-raised px-1 font-mono text-[0.85em] text-ink", t), ...n }),
  // Replies compare sizes in tables. The wrapper scrolls a wide one sideways
  // instead of letting it push the chat column wider.
  table: ({ node: e, ...t }) => /* @__PURE__ */ u("div", { className: "mt-2 overflow-x-auto", children: /* @__PURE__ */ u("table", { className: "w-full border-collapse text-left text-[12.5px] leading-[18px]", ...t }) }),
  th: ({ node: e, ...t }) => /* @__PURE__ */ u("th", { className: "border-b border-line px-2 py-1.5 align-bottom font-semibold text-ink first:pl-0", ...t }),
  td: ({ node: e, ...t }) => /* @__PURE__ */ u("td", { className: "border-b border-line px-2 py-1.5 align-top first:pl-0", ...t }),
  a: ({ node: e, ...t }) => /* @__PURE__ */ u("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t })
}, Qx = [qx];
function d2({ content: e, streaming: t = !1 }) {
  return /* @__PURE__ */ u("div", { className: F(t && "md-streaming"), children: /* @__PURE__ */ u(
    Kd,
    {
      skipHtml: !0,
      remarkPlugins: Qx,
      disallowedElements: Yx,
      components: Xx,
      children: e
    }
  ) });
}
const Zx = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function Jx(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(caliper|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function Ga({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption shrink-0 text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function f2({ spec: e }) {
  return /* @__PURE__ */ y("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ u("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ y("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ u(U, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ y("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ u("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((t) => {
        const n = Jx(t);
        return /* @__PURE__ */ y(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: t.provisional ? `${t.how} · a best guess until it is measured` : t.how,
            children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: We(t.name) }),
              /* @__PURE__ */ y("dd", { className: "mono-value text-ink", children: [
                t.provisional ? "~" : "",
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ u("dd", { className: n === "measured" ? "mono-caption w-24 shrink-0 text-right text-accent-ink [letter-spacing:0.06em]" : "mono-caption w-24 shrink-0 text-right text-muted [letter-spacing:0.06em]", children: Zx[n] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(Ga, { children: "Done when" }),
        /* @__PURE__ */ u("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ u("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(Ga, { children: `${e.params.length} slider${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ u("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ u("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: We(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function eb(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function h2({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: o
}) {
  const s = e.stale_parts ?? [], a = t ? s.filter((d) => t.includes(d)) : s, l = eb(e), c = e.provisional && n;
  return /* @__PURE__ */ y("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ y("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ y("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ u(U, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ u("span", { className: "mono-caption text-warn [letter-spacing:0.1em]", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ y("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: We(e.name) }),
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
const tb = {
  accent: "bg-accent text-white hover:bg-accent-hover",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, nb = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, Me = Wr(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: o, children: s, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ y(
    "button",
    {
      ref: c,
      type: a,
      className: F(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
        tb[t],
        nb[n],
        i && "pl-2.5",
        r && "pr-2.5",
        o
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ u(U, { name: i }) : null,
        s,
        r ? /* @__PURE__ */ u(U, { name: r }) : null
      ]
    }
  );
});
function Hs({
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
      className: F(
        "chrome relative inline-flex size-7 shrink-0 items-center justify-center rounded-[4px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:opacity-40",
        n ? "bg-accent-wash text-accent-ink" : "text-ink-soft hover:bg-raised hover:text-ink",
        i
      ),
      ...r,
      children: [
        /* @__PURE__ */ u(U, { name: e }),
        /* @__PURE__ */ u("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const ib = ie.out;
function Ka({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  className: r
}) {
  const o = Le(), s = se(), a = V([]), [l, c] = B(null), d = e.findIndex((g) => g.value === n), f = d < 0 && n ? 0 : d, h = l ?? Math.max(f, 0), m = (g) => {
    const x = (g + e.length) % e.length;
    a.current[x]?.focus();
  }, p = (g) => {
    g !== n && (ct("toggle"), i(g));
  };
  return /* @__PURE__ */ u(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (g) => {
        g.currentTarget.contains(g.relatedTarget) || c(null);
      },
      className: F(
        "chrome grid auto-cols-fr grid-flow-col gap-px rounded-[3px] border border-line bg-raised p-[2px]",
        r
      ),
      children: e.map((g, x) => /* @__PURE__ */ y(
        "button",
        {
          ref: (v) => {
            a.current[x] = v;
          },
          type: "button",
          role: "radio",
          "aria-checked": x === f,
          tabIndex: x === h ? 0 : -1,
          onFocus: () => c(x),
          onClick: () => p(g.value),
          onKeyDown: (v) => {
            if (v.key === "ArrowRight" || v.key === "ArrowDown") m(x + 1);
            else if (v.key === "ArrowLeft" || v.key === "ArrowUp") m(x - 1);
            else if (v.key === "Home") m(0);
            else if (v.key === "End") m(e.length - 1);
            else if (v.key === "Enter" || v.key === " ") p(g.value);
            else return;
            v.preventDefault();
          },
          className: F(
            "mono-label relative flex h-6 items-center justify-center rounded-[3px] px-2.5 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            x === f ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            x === f ? /* @__PURE__ */ u(
              W.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: s ? 0 : Y.settle, ease: ib },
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
const rb = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], sb = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function p2(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function m2({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, o] = B(""), [s, a] = B(null), [l, c] = B(""), [d, f] = B(null), [h, m] = B(null), p = e.filter((M) => M.state !== "open"), g = e.find((M) => M.state === "open"), [x, v] = B(g?.id);
  if (g && x !== g.id && (v(g.id), o(""), f(null)), !g) return null;
  const k = s ?? g.unit, b = h === g.id || !!i, T = async (M) => {
    if (!(!t || b)) {
      m(g.id), f(null);
      try {
        await t(g, M);
      } catch (N) {
        f(N instanceof Error ? N.message : String(N));
      } finally {
        m(null);
      }
    }
  }, D = (M) => {
    M.preventDefault(), r.trim() && T({ size: r.trim(), unit: k, how: l || void 0 });
  };
  return /* @__PURE__ */ y("section", { "aria-label": `Size needed: ${We(g.name)}`, className: "flex flex-col gap-3", children: [
    p.length > 0 ? /* @__PURE__ */ u("dl", { className: "flex flex-col gap-1.5", children: p.map((M) => /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: We(M.name) }),
      /* @__PURE__ */ y("dd", { className: "mono-value text-ink", children: [
        M.state === "guessed" ? "~" : "",
        M.value_mm,
        " mm"
      ] })
    ] }, M.id)) }) : null,
    /* @__PURE__ */ y("form", { onSubmit: D, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ y("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ u("span", { className: "mono-label truncate text-ink", children: We(g.name) }),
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
              "aria-label": `Skip ${We(g.name)}`,
              disabled: b,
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
        t ? /* @__PURE__ */ y(q, { children: [
          /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ y("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ u(
                "input",
                {
                  "aria-label": `${We(g.name)} in ${k === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": d ? !0 : void 0,
                  "aria-describedby": d ? `${g.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: k === "in" ? "5/16" : "0",
                  maxLength: 40,
                  value: r,
                  onChange: (M) => {
                    o(M.target.value), f(null);
                  },
                  className: F(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    d ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ u(Ka, { label: "Unit", options: rb, value: k, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ u("p", { id: `${g.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ u(Ka, { label: "Measured with", options: sb, value: l, onValueChange: c }),
          /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ u(Me, { type: "submit", variant: "accent", size: "md", disabled: b || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ y("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ y(Me, { className: "grow whitespace-nowrap", disabled: b, onClick: () => {
                T({ guess: !0 });
              }, children: [
                "I don't know, use ",
                g.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ u(Me, { className: "grow whitespace-nowrap", disabled: b, onClick: () => n(g), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, g.id)
  ] });
}
const we = {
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
}, Or = () => Il() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: we.stage, gridMinor: we.gridMinor, gridMajor: we.gridMajor, gridBorder: we.gridBorder }, ob = { fail: 0.4, warn: 0.38 }, ab = 0.62, qa = 25, ld = (e, t) => e === "fail" ? t.fail : t.warn;
function lb() {
  const e = new qd(16777215, 6);
  e.position.set(0.4, -0.9, 2.9);
  const t = new Yd(16777215, we.gridMajor, 1);
  return t.position.set(0, 0, 1), [t, e];
}
const On = (e, t) => {
  const n = new xn();
  return n.setAttribute("position", new bn(new Float32Array(e), 3)), new wt(n, t);
};
function cb([e, t], n = 10) {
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
  ], f = Or(), h = new zt();
  return h.add(
    On(a, new He({ color: f.gridMinor })),
    On(l, new He({ color: f.gridMajor })),
    On(d, new He({ color: f.gridBorder })),
    On(c, new He({ color: we.accent, transparent: !0, opacity: 0.35 }))
  ), h;
}
const Bn = 1.2;
function ub(e) {
  const t = new qe(
    new sf(1, Bn, Bn),
    new lt({ color: we.accent, transparent: !0, opacity: 0.9 })
  );
  return t.position.set(0, -e / 2 + Bn * 2, Bn / 2), t;
}
const cd = (e) => {
  const t = e.getSize(new ee());
  return Math.max(t.x, t.y, t.z) || 10;
};
function db(e, t, n) {
  const i = n.getCenter(new ee()), r = cd(n), o = r / (2 * Math.tan(e.fov * Math.PI / 180 / 2)) * 2.1, s = [0.7, -0.75, 0.6];
  e.up.set(0, 0, 1), e.position.set(i.x + o * s[0], i.y + o * s[1], i.z + o * s[2]), t.target.copy(i), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function ud(e, t, n) {
  const i = cd(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function dd(e, t) {
  return e.updateMatrixWorld(), new Jd().setFromProjectionMatrix(
    new ef().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const fb = /^color-([0-9a-f]{6})-/, hb = /^piece-\d+-1$/, pb = /^hardware-(brass|steel|rubber|bulb)$/, Gs = (e) => pb.test(e), yn = (e) => e === "context" || Gs(e);
function mb(e) {
  const t = fb.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const gb = 0.4, Ya = (e) => {
  const t = e >> 16 & 255, n = e >> 8 & 255, i = e & 255;
  return Math.round(t * 0.5) << 16 | Math.round(n * 0.5) << 8 | Math.round(i * 0.5);
};
function yb(e, t, n) {
  const i = [];
  e.traverse((o) => {
    o.isMesh && i.push(o);
  });
  const r = new zt();
  for (const o of i) {
    const s = o.geometry;
    s.attributes.normal || s.computeVertexNormals();
    const a = new Hr({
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
    if (l.name = c, f !== void 0 && (l.userData.piece = { part: d, index: Number(f) }), Gs(l.name)) {
      const h = l.name === "hardware-bulb", m = l.name === "hardware-brass" ? n.brass : l.name === "hardware-rubber" ? n.rubber : h ? n.bulb : n.steel;
      a.color.setHex(m), a.roughness = l.name === "hardware-rubber" ? 0.8 : 0.45, h && (a.transparent = !0, a.opacity = 0.45, a.depthWrite = !1, a.emissive.setHex(n.bulb), a.emissiveIntensity = 0.4), l.add(
        new wt(
          new ir(s, qa),
          new He({ color: Ya(m), transparent: !0, opacity: Br, clippingPlanes: [t] })
        )
      );
      const p = new qe(
        s,
        new lt({ color: m, transparent: !0, opacity: 0.35, depthFunc: Zd, depthWrite: !1, clippingPlanes: [t] })
      );
      p.renderOrder = 2, l.add(p);
    } else if (l.name === "context")
      a.color.setHex(n.context), a.transparent = !0, a.opacity = 0.3;
    else {
      const h = mb(l.name);
      l.name === "text" && a.color.setHex(n.text), hb.test(l.name) && a.color.setHex(n.pieceAlt), h !== null && a.color.setHex(h).multiplyScalar(gb);
      const m = new wt(
        new ir(s, qa),
        new He({
          color: h !== null ? Ya(h) : l.name === "text" ? n.textEdge : n.edge,
          transparent: !0,
          opacity: Br,
          clippingPlanes: [t]
        })
      );
      l.add(m);
    }
    r.add(l);
  }
  return r;
}
const Ks = (e) => e.children.filter((t) => t.isMesh && t.userData.piece);
function xb(e) {
  return new Set(Ks(e).map((t) => t.userData.piece.index)).size;
}
const bb = 0.06, vb = 0.25, $n = 1e-3;
function wb(e, t) {
  const n = /* @__PURE__ */ new Map(), i = new ee();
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
const kb = (e, t) => e.lo[0] < t.hi[0] - $n && t.lo[0] < e.hi[0] - $n && e.lo[1] < t.hi[1] - $n && t.lo[1] < e.hi[1] - $n, Xa = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function fd(e, t, n = [0, 0, 1]) {
  const i = Ks(e), r = new ee(...n).normalize(), o = new ee().crossVectors(r, Math.abs(r.z) < 0.9 ? new ee(0, 0, 1) : new ee(1, 0, 0)).normalize(), s = [o, new ee().crossVectors(r, o), r], a = wb(i, s), l = [...a.values()], c = [0, 1, 2].map((g) => Math.min(...l.map((x) => x.lo[g]))), d = [0, 1, 2].map((g) => Math.max(...l.map((x) => x.hi[g]))), f = bb * Math.hypot(d[0] - c[0], d[1] - c[1], d[2] - c[2]), h = [...a].sort(
    ([g, x], [v, k]) => x.lo[2] - k.lo[2] || Xa(k) - Xa(x) || g - v
  ), m = /* @__PURE__ */ new Map();
  for (const [g, x] of h) {
    let v = 0;
    for (const [k, b] of m) {
      const T = a.get(k);
      kb(x, T) && (v = Math.max(v, T.hi[2] + b + f - x.lo[2]));
    }
    m.set(g, v);
  }
  const p = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
  for (const g of i) {
    const x = g.userData.piece.index, v = a.get(x), k = [0, 1].map((b) => ((v.lo[b] + v.hi[b]) / 2 - p[b]) * vb);
    g.position.copy(s[0]).multiplyScalar(k[0]).addScaledVector(s[1], k[1]).addScaledVector(r, m.get(x)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function Qa(e, t, n, i) {
  return t.intersectObjects(qs(e), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece?.part || null;
}
const Tb = 5592405, Br = 0.35, Nb = 1;
function Sb(e, t) {
  for (const n of Ks(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? Tb : 0);
    for (const r of n.children) r.material.opacity = i ? Nb : Br;
  }
}
const qs = (e) => e.children.filter((t) => t.isMesh && !yn(t.name) && t.name !== "target");
function Ab(e) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const t = new _t();
  for (const s of e.children) s.name !== "target" && t.expandByObject(s);
  const n = new _t();
  for (const s of qs(e)) n.expandByObject(s);
  n.isEmpty() && n.copy(t);
  const i = n.getCenter(new ee()), r = new ee(-i.x, -i.y, -n.min.z), o = e.parent ? e.parent.getWorldQuaternion(new io()) : new io();
  return e.position.copy(r).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), t.translate(r);
}
function hd(e) {
  const t = new _t();
  for (const n of qs(e)) t.expandByObject(n);
  return t;
}
const Za = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: nf
};
function Cb(e, t) {
  const n = new lt({
    ...Za,
    clippingPlanes: [t],
    side: tf,
    stencilFail: Ai,
    stencilZFail: Ai,
    stencilZPass: Ai
  }), i = new lt({
    ...Za,
    clippingPlanes: [t],
    side: rf,
    stencilFail: Ci,
    stencilZFail: Ci,
    stencilZPass: Ci
  });
  return [n, i].map((r) => {
    const o = new qe(e.geometry, r);
    return o.matrixAutoUpdate = !1, o.matrix = e.matrixWorld, o.renderOrder = 1, o;
  });
}
function Mb() {
  const e = new qe(
    new Xd(1, 1),
    new Hr({
      // Violet, because the cap is the one surface that is not part material and must not
      // impersonate a signal: amber is a warn, red a fail, orange the part itself.
      color: we.cap,
      metalness: 0,
      roughness: 0.85,
      side: Gr,
      stencilWrite: !0,
      stencilRef: 0,
      stencilFunc: Qd,
      stencilFail: Si,
      stencilZFail: Si,
      stencilZPass: Si
    })
  );
  return e.renderOrder = 1.1, e.visible = !1, e.onAfterRender = (t) => t.clearStencil(), e;
}
function Pb(e, t, n, i) {
  const r = new xn();
  r.setAttribute("position", new bn(new Float32Array(e), 3));
  const o = new lt({
    color: ld(t, i),
    transparent: !0,
    opacity: ob[t],
    side: Gr,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n]
  });
  return new qe(r, o);
}
function Eb(e, t, n) {
  const i = new xn();
  i.setAttribute("position", new bn(new Float32Array(e), 3));
  const r = new wt(
    new ir(i, 1),
    new He({ color: n.accent, depthTest: !1, clippingPlanes: [t] })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function Db(e, t, n, i, r) {
  const o = [];
  for (let f = 0; f + 5 < e.length; f += 3) o.push(...e.slice(f, f + 6));
  const s = new xn();
  s.setAttribute("position", new bn(new Float32Array(o), 3));
  const a = new zt(), l = new wt(s, new He({ color: r.sharp, clippingPlanes: [i] })), c = new wt(
    s,
    new He({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i] })
  );
  c.renderOrder = 997;
  const d = new qe(new Kr(1, 12, 8), new lt({ color: r.sharp, depthTest: !1, depthWrite: !1 }));
  return d.position.set(t[0], t[1], t[2]), d.scale.setScalar(n * 0.8), d.renderOrder = 999, a.add(l, c, d), a;
}
function Rb(e, t, n, i) {
  const r = new zt();
  if (e.length === 0) return r;
  const o = new Kr(1, 12, 8), s = new lt({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] });
  for (const a of e) {
    const l = new qe(o, s);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new xn();
    c.setAttribute("position", new bn(new Float32Array([...a, ...l]), 3));
    const d = new wt(
      c,
      new He({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] })
    );
    d.renderOrder = 998, r.add(d);
  }
  return r;
}
function Lb(e, t, n, i) {
  const r = new lt({ color: ld(t, i), depthTest: !1, depthWrite: !1 }), o = new qe(new Kr(1, 12, 8), r);
  return o.position.set(e[0], e[1], e[2]), o.scale.setScalar(n), o.renderOrder = 999, o;
}
const Vb = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function Se(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), Vb(n.material));
  });
}
const $r = 1e6, Fb = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, Ja = 10, Ib = 42, Ob = 4e3, Bb = Math.PI / 12, el = 1.8, $b = 2, tl = 0.9, jb = 320, Ys = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function pd(e, t) {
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
const nl = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, il = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function zb(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((m) => requestAnimationFrame(() => m())), o = n.unschedule ?? ((m) => cancelAnimationFrame(m)), s = t ? nl(t) : [], a = e ? nl(e) : [];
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
    f = !1, il(s), n.onDone();
  };
  return d = r(h), () => {
    f && (f = !1, d && o(d), il(s));
  };
}
const _b = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), Ub = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function md(e, t, n) {
  if (!e.controls) return !1;
  const i = new ee().fromArray(t.position), r = new ee().fromArray(t.target);
  if (!ud(i, r, n)) return !1;
  e.camera.position.copy(i), e.controls.target.copy(r);
  const o = n.getSize(new ee()), s = Math.max(o.x, o.y, o.z) || 10;
  return e.camera.near = s / 100, e.camera.far = s * 100, e.camera.updateProjectionMatrix(), e.controls.update(), dd(e.camera, n);
}
function Wb(e, t) {
  return !e.controls || !ud(e.camera.position, e.controls.target, t) ? !1 : dd(e.camera, t);
}
function Hb(e) {
  const t = e.controls;
  t && (t._sphericalDelta?.set(0, 0, 0), t._panOffset?.set(0, 0, 0), t._scale = 1);
}
function Mt(e, t) {
  e.plate && (e.scene.remove(e.plate), Se(e.plate), e.plate = null);
  const n = t ?? Gb(e);
  e.plateSize = n, n && (e.plate = cb(n, e.pitch), e.scene.add(e.plate));
}
function Gb(e) {
  if (!e.part) return null;
  const t = new _t().setFromObject(e.part).getSize(new ee()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function Zi(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && fd(e.part, e.explode, n), e.marks.visible = e.explode === 0, xd(e), qb(e);
}
const Kb = 1.1;
function gd(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new ee(), added: 0 };
}
function qb(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, gd(e), e.explode) {
    const t = hd(e.part), n = t.getCenter(new ee()).sub(e.box.getCenter(new ee())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), o = (c) => c.getBoundingSphere(new ff()).radius / Math.sin(r) * Kb, s = e.camera.position.clone().sub(e.controls.target), a = s.length(), l = Math.max(0, o(t) - Math.max(a, o(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(s.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function rl(e, t) {
  if (!e.part) return;
  gd(e), e.explode && fd(e.part, 0), e.box = Ab(e.part), e.size = e.box.getSize(new ee()).length(), e.quiet = !0, !(e.framed ? Wb(e, e.box) : t && md(e, t, e.box)) && e.controls && db(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0;
}
function sl(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), Se(t.group));
}
function Yb(e) {
  const t = e.controls;
  if (!t || Ys()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = e.camera.up.clone().normalize(), o = performance.now(), s = Y.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / s);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, Bb * pd(l, ie.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function yd(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), Se(e.purge), e.purge = null);
}
function Xb(e) {
  if (!e.plate || !e.plateSize || Ys()) return !1;
  const [t, n] = e.plateSize, i = ub(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, o = performance.now(), s = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - o) / 1e3, l = Math.max(1e-3, t * pd(a / el, ie.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - el - $b;
    if (r.opacity = c <= 0 ? tl : tl * (1 - Math.min(1, c / Y.settle)), e.render(), c < Y.settle) {
      e.purgeRaf = requestAnimationFrame(s);
      return;
    }
    yd(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(s), !0;
}
function ol(e, t, n) {
  !t || n.current || (n.current = Xb(e));
}
function tn(e) {
  for (const t of e.writers)
    e.scene.remove(t), t.material.dispose();
  e.writers = [];
}
function Qb(e) {
  if (tn(e), !!e.part) {
    e.part.updateMatrixWorld(!0);
    for (const t of e.part.children)
      if (!(!t.isMesh || yn(t.name) || t.name === "target"))
        for (const n of Cb(t, e.plane))
          n.visible = e.cutting, e.scene.add(n), e.writers.push(n);
  }
}
function Xt(e, t) {
  if (!t || t.hidden) {
    e.cutting = !1, e.cutHeld = !!t, t || (e.cutSign = 0), e.cap.visible = !1;
    for (const d of e.writers) d.visible = !1;
    e.plane.constant = $r, e.render();
    return;
  }
  if ((!(e.cutting || e.cutHeld) || e.cutAxis !== t.axis) && (e.cutAxis = t.axis, e.cutSign = 0), e.cutting = !0, e.cutHeld = !1, !e.part) {
    e.cap.visible = !1, e.plane.constant = $r, e.render();
    return;
  }
  e.writers.length || Qb(e);
  const n = hd(e.part), i = t.axis, r = n.min[i], o = n.max[i];
  e.cutSign || (e.cutSign = e.camera.position[i] >= (r + o) / 2 ? 1 : -1);
  const s = e.cutSign === 1 ? t.t : 1 - t.t, a = r + (o - r) * (0.02 + 0.96 * s), l = Fb[i];
  e.plane.normal.set(-e.cutSign * l[0], -e.cutSign * l[1], -e.cutSign * l[2]), e.plane.constant = e.cutSign * a, e.cap.visible = !0;
  for (const d of e.writers) d.visible = !0;
  const c = n.getSize(new ee()).length();
  e.cap.scale.set(c, c, 1), e.plane.projectPoint(n.getCenter(new ee()), e.cap.position), e.cap.lookAt(
    e.cap.position.x - e.plane.normal.x,
    e.cap.position.y - e.plane.normal.y,
    e.cap.position.z - e.plane.normal.z
  ), e.render();
}
function Qt(e, t, n, i, r) {
  for (const a of e.marks.children) Se(a);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const o = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((a, l) => {
    if (a.face && a.face.length) {
      const d = Pb(a.face, a.severity, e.plane, we);
      d.position.copy(o), d.userData.finding = l, l === n && (d.material.opacity = ab, d.add(Eb(a.face, e.plane, we))), e.marks.add(d), e.glows.push(d);
    }
    if (!a.where) return;
    const c = Lb(
      [a.where[0] + o.x, a.where[1] + o.y, a.where[2] + o.z],
      a.severity,
      s,
      we
    );
    e.marks.add(c);
  });
  for (const a of i ?? []) {
    const l = Db(a.line, a.at, s, e.plane, we);
    l.position.copy(o), e.marks.add(l);
  }
  if (r && r.length > 0) {
    const a = Rb(r, s, e.plane, we);
    a.position.copy(o), e.marks.add(a);
  }
  e.render();
}
function al(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function xd(e) {
  const t = e.hardware && e.explode === 0;
  for (const n of e.part?.children ?? []) Gs(n.name) && (n.visible = t);
}
function Zb(e) {
  const t = new _t();
  for (const n of e.children) {
    if (!n.isMesh || yn(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const Jb = 10;
function ev(e, t, n, i, r, o) {
  const s = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((T) => T !== s), l = t.min.toArray(), c = t.max.toArray(), d = (T) => {
    const D = e.localToWorld(new ee(T[0], T[1], T[2])).project(i);
    return { x: (D.x + 1) / 2 * r, y: (1 - D.y) / 2 * o, z: D.z, world: e.localToWorld(new ee(T[0], T[1], T[2])) };
  }, f = d([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let h = null;
  for (const T of [l, c])
    for (const D of [l, c]) {
      const M = (_) => {
        const H = [0, 0, 0];
        return H[s] = _[s], H[a[0]] = T[a[0]], H[a[1]] = D[a[1]], H;
      }, N = d(M(l)), A = d(M(c)), E = d(M(l.map((_, H) => (_ + c[H]) / 2)));
      if (E.z > 1) continue;
      const w = n === "z" ? E.x : D === l ? -E.world.distanceTo(i.position) : -1 / 0;
      (!h || w > h.score) && (h = { a: N, b: A, mid: E, score: w });
    }
  if (!h) return null;
  const m = c[s] - l[s];
  let p = h.b.x - h.a.x, g = h.b.y - h.a.y;
  const x = Math.hypot(p, g);
  if (!m || x < 1) return null;
  p /= x, g /= x, (p < -0.2 || Math.abs(p) <= 0.2 && g > 0) && (p = -p, g = -g);
  let v = h.mid.x - f.x, k = h.mid.y - f.y;
  const b = Math.hypot(v, k) || 1;
  return v /= b, k /= b, {
    edge: [h.mid.x, h.mid.y],
    out: [v, k],
    dir: [p, g],
    pxPerMm: x / m
  };
}
function g2(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: o, sharpEdges: s, measure: a, bed: l, up: c, section: d, camera: f, settleKey: h, purge: m, explode: p, className: g } = e, [x, v] = B(!1), k = x || !!e.gridfinity, b = V(null), T = V(null), D = V(null), M = V(null), N = V(e);
  N.current = e;
  const A = V(!1), E = V([]), w = V([]), _ = V(null), H = e.anchors ?? [], X = e.sizes ?? [], pe = [...H.map((S) => `${S.key}@${S.point.join(",")}`), ...X.map((S) => `${S.key}@${S.axis}`)].join("|");
  j(() => {
    T.current?.render();
  }, [pe]), j(() => {
    const S = b.current;
    if (!S) return;
    const P = new of();
    P.background = new ro(Or().stage);
    const L = new af(45, 1, 0.1, 1e4);
    L.up.set(0, 0, 1);
    const C = new zt(), I = new zt();
    C.add(I), P.add(C);
    for (const J of lb()) P.add(J);
    const K = Mb();
    P.add(K);
    const R = {
      renderer: null,
      scene: P,
      camera: L,
      controls: null,
      plane: new lf(new ee(0, 0, -1), $r),
      root: C,
      marks: I,
      cap: K,
      part: null,
      fading: null,
      ghost: null,
      plate: null,
      plateSize: null,
      pitch: Ja,
      purge: null,
      writers: [],
      glows: [],
      explode: 0,
      hardware: !0,
      lit: null,
      pieces: 0,
      eased: { shift: new ee(), added: 0 },
      box: new _t(),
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
    const ae = document.createElement("canvas");
    ae.addEventListener("webglcontextrestored", (J) => {
      R.renderer?.getContext().isContextLost() ? J.stopImmediatePropagation() : R.render();
    });
    try {
      R.renderer = new cf({ canvas: ae, antialias: !0, stencil: !0 });
    } catch {
      S.setAttribute("data-nogl", "");
    }
    const Fe = R.renderer?.domElement ?? null;
    R.renderer && Fe && (R.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), R.renderer.localClippingEnabled = !0, Fe.className = "block h-full w-full", S.appendChild(Fe), R.controls = new hf(L, Fe), R.controls.enableDamping = !0, R.controls.dampingFactor = 0.0533);
    const Xe = () => {
      if (R.raf = 0, !R.renderer || !R.controls) return;
      const J = R.controls.update();
      J || Hb(R), R.renderer.render(P, L), R.place(), J && R.render();
    };
    R.place = () => {
      const J = R.part?.children.find((Ne) => Ne.isMesh && !yn(Ne.name));
      for (const [Ne, ve] of (N.current.anchors ?? []).entries()) {
        const le = E.current[Ne];
        if (!le) continue;
        const Ve = J ? J.localToWorld(new ee(...ve.point)).project(L) : null;
        if (!Ve || Ve.z > 1 || R.explode) {
          le.style.visibility = "hidden";
          continue;
        }
        const At = (Ve.x + 1) / 2 * R.lastW, Ct = At > R.lastW - jb;
        le.toggleAttribute("data-flip", Ct), le.style.visibility = "visible", le.style.transform = `translate(${At}px, ${(1 - Ve.y) / 2 * R.lastH}px)${Ct ? " translateX(-100%)" : ""}`;
      }
      for (const [Ne, ve] of (N.current.sizes ?? []).entries()) {
        const le = w.current[Ne];
        if (!le) continue;
        const Ve = J && R.localBox && !R.explode ? ev(J, R.localBox, ve.axis, L, R.lastW, R.lastH) : null;
        if (!Ve) {
          le.style.visibility = "hidden";
          continue;
        }
        le.style.visibility = "visible", le.dataset.dx = String(Ve.dir[0]), le.dataset.dy = String(Ve.dir[1]), le.dataset.pxMm = String(Ve.pxPerMm);
        const [At, Ct] = Ve.out, eo = le.offsetWidth / 2, to = le.offsetHeight / 2, no = Jb + Math.min(At ? eo / Math.abs(At) : 1 / 0, Ct ? to / Math.abs(Ct) : 1 / 0);
        le.style.transform = `translate(${Ve.edge[0] + At * no - eo}px, ${Ve.edge[1] + Ct * no - to}px)`;
      }
    }, R.render = () => {
      !R.renderer || R.raf || (R.raf = requestAnimationFrame(Xe));
    };
    const ot = (J, Ne) => {
      const ve = Math.floor(J), le = Math.floor(Ne);
      !ve || !le || ve === R.lastW && le === R.lastH || (R.lastW = ve, R.lastH = le, R.renderer?.setSize(ve, le, !1), L.aspect = ve / le, L.updateProjectionMatrix(), R.render());
    }, Te = new ResizeObserver((J) => {
      const Ne = J[J.length - 1].contentRect;
      ot(Ne.width, Ne.height);
    });
    Te.observe(S), ot(S.clientWidth, S.clientHeight);
    const je = () => {
      R.render(), !R.quiet && (R.camTimer && clearTimeout(R.camTimer), R.camTimer = setTimeout(() => {
        const J = N.current.onCamera;
        !J || !R.controls || J({
          position: R.camera.position.toArray(),
          target: R.controls.target.toArray()
        });
      }, 250));
    };
    R.controls?.addEventListener("change", je);
    const ge = new MutationObserver(() => {
      P.background = new ro(Or().stage), R.plateSize && Mt(R, R.plateSize), R.render();
    });
    return ge.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      ge.disconnect(), Te.disconnect(), R.raf && cancelAnimationFrame(R.raf), R.nudgeRaf && cancelAnimationFrame(R.nudgeRaf), R.camTimer && clearTimeout(R.camTimer), R.generation++, R.targetGeneration++, R.controls?.removeEventListener("change", je), R.controls?.dispose(), tn(R), yd(R);
      for (const J of I.children) Se(J);
      sl(R), R.part && Se(R.part), R.ghost && (R.ghost.geometry.dispose(), R.ghost.material.dispose()), R.plate && Se(R.plate), Se(K), R.renderer?.setAnimationLoop(null), R.renderer?.forceContextLoss(), R.renderer?.dispose(), Fe?.remove(), delete S.__nurbViewer, T.current = null;
    };
  }, []), j(() => {
    const S = T.current;
    if (!S || !S.controls) return;
    const P = ++S.generation;
    sl(S);
    const L = () => {
      S.part && (S.root.remove(S.part), S.ghost && S.part.remove(S.ghost), Se(S.part), S.part = null, S.localBox = null);
    };
    if (!t) {
      L(), z(S, null), S.pieces = 0, N.current.onPieces?.(0), Mt(S, N.current.bed), tn(S), Qt(S, [], null, null), Xt(S, N.current.section);
      return;
    }
    new so().loadAsync(t).then((C) => {
      if (P !== S.generation) {
        Se(C.scene);
        return;
      }
      const I = yb(C.scene, S.plane, we);
      if (S.loaded = P, !I.children.length) {
        L(), Se(I), tn(S), Qt(S, [], null, null), Xt(S, N.current.section);
        return;
      }
      const K = S.part;
      K && S.ghost && K.remove(S.ghost), S.ghost && I.add(S.ghost), al(I, N.current.scenery ?? !0), S.hardware = N.current.hardware ?? !0, S.root.add(I), S.part = I, S.localBox = Zb(I), z(S, null), S.pieces = xb(I), rl(S, N.current.camera), Zi(S, N.current.explode ?? 0, N.current.up), N.current.onPieces?.(S.pieces), Mt(S, N.current.bed), ol(S, N.current.purge, A), M.current = N.current.camera ?? null, tn(S), Xt(S, N.current.section), Qt(S, N.current.findings ?? [], N.current.highlight, N.current.sharpEdges, N.current.measure), K && (N.current.instantSwap || Ys()) ? (S.root.remove(K), Se(K)) : K && (S.fading = {
        group: K,
        cancel: zb(K, I, {
          seconds: Y.settle,
          render: S.render,
          onDone: () => {
            S.fading = null, S.root.remove(K), Se(K), S.render();
          }
        })
      }), S.render();
    }).catch((C) => {
      P === S.generation && console.warn(`ViewerIsland: could not load ${t}`, C);
    });
  }, [t]);
  const oe = (i ?? [0, 0, 0]).join(",");
  j(() => {
    const S = T.current;
    if (!S || !S.controls) return;
    const P = ++S.targetGeneration;
    if (S.ghost && (S.ghost.parent?.remove(S.ghost), S.ghost.geometry.dispose(), S.ghost.material.dispose(), S.ghost = null), !n) {
      S.render();
      return;
    }
    new so().loadAsync(n).then((L) => {
      if (P !== S.targetGeneration) {
        Se(L.scene);
        return;
      }
      const C = Ub(L.scene);
      if (!C) return;
      C.attributes.normal || C.computeVertexNormals();
      const I = new qe(
        C,
        new Hr({
          color: we.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: Gr,
          clippingPlanes: [S.plane]
        })
      );
      I.name = "target";
      const K = oe.split(",").map(Number);
      I.position.set(K[0], K[1], K[2]), S.ghost = I, S.part?.add(I), S.render();
    }).catch(() => {
    });
  }, [n, oe]), j(() => {
    const S = T.current;
    !S || S.loaded !== S.generation || Qt(S, r ?? [], o, s, a);
  }, [r, o, s, a]), j(() => {
    const S = T.current;
    S && (al(S.part, e.scenery ?? !0), S.render());
  }, [e.scenery]), j(() => {
    const S = T.current;
    S && (S.hardware = e.hardware ?? !0, xd(S), S.render());
  }, [e.hardware]), j(() => {
    const S = T.current;
    S && (Mt(S, l), S.render());
  }, [l?.[0], l?.[1], !l]);
  const me = V(h);
  j(() => {
    const S = T.current, P = me.current;
    me.current = h, !(!S || h === void 0 || h === P) && Yb(S);
  }, [h]), j(() => {
    const S = T.current;
    S && ol(S, m, A);
  }, [m, l?.[0], l?.[1]]), j(() => {
    let S = null;
    const P = () => {
      v(!0), S && clearTimeout(S), S = setTimeout(() => v(!1), Ob);
    };
    return window.addEventListener("nurb:gridfinity", P), () => {
      window.removeEventListener("nurb:gridfinity", P), S && clearTimeout(S);
    };
  }, []), j(() => {
    const S = T.current;
    S && (S.pitch = k ? Ib : Ja, Mt(S, N.current.bed), S.render());
  }, [k]);
  const te = (c ?? [0, 0, 1]).join(",");
  j(() => {
    const S = T.current;
    if (!S) return;
    const P = new ee(...te.split(",").map(Number)).normalize();
    S.root.quaternion.setFromUnitVectors(P, new ee(0, 0, 1)), S.root.updateMatrixWorld(!0), S.part && (rl(S, N.current.camera), Zi(S, S.explode, N.current.up), Mt(S, N.current.bed), Xt(S, N.current.section), Qt(S, N.current.findings ?? [], N.current.highlight, N.current.sharpEdges, N.current.measure)), S.render();
  }, [te]), j(() => {
    const S = T.current;
    S && Xt(S, d);
  }, [d]), j(() => {
    const S = T.current;
    S && Zi(S, p ?? 0, N.current.up);
  }, [p]);
  const G = !!e.onPick;
  j(() => {
    const S = T.current;
    S && G && z(S, null);
  }, [G]), j(() => {
    const S = T.current;
    if (!S || !S.part || !f || _b(f, M.current)) return;
    M.current = f, S.quiet = !0;
    const P = md(S, f, S.box);
    S.quiet = !1, P && S.render();
  }, [f]);
  const O = (S, P) => {
    const L = b.current?.getBoundingClientRect();
    if (!L?.width || !L.height) return null;
    const C = new uf();
    return C.setFromCamera(
      new df((S.clientX - L.left) / L.width * 2 - 1, -((S.clientY - L.top) / L.height) * 2 + 1),
      P.camera
    ), C;
  }, z = (S, P, L) => {
    const C = _.current, I = b.current?.getBoundingClientRect();
    C && I && P && L ? (C.textContent = `Open ${We(P)}`, C.style.transform = `translate(${L.clientX - I.left + 14}px, ${L.clientY - I.top + 14}px)`, C.style.visibility = "visible") : C && (C.style.visibility = "hidden"), b.current && (b.current.style.cursor = P ? "pointer" : ""), !(P === S.lit || !S.part) && (S.lit = P, Sb(S.part, P), S.render());
  };
  return /* @__PURE__ */ y(
    "div",
    {
      ref: b,
      className: F("relative block h-full w-full", e.onPick && "cursor-crosshair", g),
      onPointerDown: (S) => {
        D.current = [S.clientX, S.clientY];
      },
      onPointerMove: (S) => {
        const P = T.current, { onPiece: L, onPick: C } = N.current;
        if (!P?.part || !P.pieces || !L || C || S.buttons) return;
        const I = O(S, P);
        z(P, I ? Qa(P.part, I, P.plane, P.cutting) : null, S);
      },
      onPointerLeave: () => {
        const S = T.current;
        S && z(S, null);
      },
      onPointerUp: (S) => {
        const P = D.current;
        D.current = null;
        const L = T.current, { onHighlight: C, onPick: I, onPiece: K } = N.current;
        if (!P || !L || !C && !I && !K || Math.hypot(S.clientX - P[0], S.clientY - P[1]) > 5) return;
        const R = O(S, L);
        if (!R) return;
        if (I) {
          const Xe = (L.part?.children ?? []).filter((ge) => ge.isMesh), ot = (ge) => !L.cutting || L.plane.distanceToPoint(ge.point) >= 0, Te = R.intersectObjects(Xe.filter((ge) => !yn(ge.name)), !1).find(ot), je = Te ?? R.intersectObjects(Xe.filter((ge) => ge.name === "context" && ge.visible), !1).find(ot);
          if (je?.face) {
            const ge = je.object.worldToLocal(je.point.clone()), J = je.face.normal;
            I({ point: [ge.x, ge.y, ge.z], normal: [J.x, J.y, J.z], on: Te ? "part" : "object" });
          }
          return;
        }
        const ae = L.marks.visible ? R.intersectObjects(L.glows, !1).find((Xe) => !L.cutting || L.plane.distanceToPoint(Xe.point) >= 0) : void 0;
        if (ae) {
          C?.(ae.object.userData.finding);
          return;
        }
        const Fe = K && L.part ? Qa(L.part, R, L.plane, L.cutting) : null;
        if (Fe && K) {
          z(L, null), K(Fe);
          return;
        }
        C?.(null);
      },
      children: [
        H.map((S, P) => /* @__PURE__ */ u(
          "div",
          {
            ref: (L) => {
              E.current[P] = L;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (L) => L.stopPropagation(),
            onPointerUp: (L) => L.stopPropagation(),
            children: S.node
          },
          S.key
        )),
        X.map((S, P) => /* @__PURE__ */ u(
          "div",
          {
            ref: (L) => {
              w.current[P] = L;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (L) => L.stopPropagation(),
            onPointerUp: (L) => L.stopPropagation(),
            onWheel: (L) => b.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", L.nativeEvent)),
            children: S.node
          },
          S.key
        )),
        /* @__PURE__ */ u(
          "div",
          {
            ref: _,
            className: "mono-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink",
            style: { visibility: "hidden" }
          }
        ),
        k && /* @__PURE__ */ u("div", { className: "mono-caption pointer-events-none absolute bottom-3 left-3 text-faint [letter-spacing:0.12em]", children: "GRID 42.0 MM" })
      ]
    }
  );
}
const tv = ie.out, nv = { duration: Y.settle, ease: tv }, iv = { duration: 0 };
function rv({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = B("idle"), r = V("idle"), o = V(0), s = V(null), a = V(!0), l = V(e);
  l.current = e;
  const c = ne(() => {
    s.current && clearTimeout(s.current), s.current = null;
  }, []), d = ne(() => {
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
  return j(() => (a.current = !0, () => {
    a.current = !1, c();
  }), [c]), { status: n, run: d, pending: n === "pending" };
}
function sv({ still: e }) {
  return /* @__PURE__ */ y(
    W.svg,
    {
      width: "11",
      height: "11",
      viewBox: "0 0 12 12",
      fill: "none",
      "aria-hidden": "true",
      className: "shrink-0",
      animate: e ? void 0 : { rotate: 360 },
      transition: e ? void 0 : { duration: Y.coast * 0.6, repeat: 1 / 0, ease: "linear" },
      children: [
        /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ u("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function ll({ d: e, extra: t }) {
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
function ov({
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
  const c = se(), { status: d, run: f, pending: h } = rv({ action: r, resetAfter: o }), m = c ? iv : nv, p = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ u(sv, { still: c === !0 || d !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ u(ll, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ u(ll, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], g = p.find((x) => x.key === d) ?? p[0];
  return /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u(
      Me,
      {
        variant: s,
        disabled: a,
        "aria-label": g.text,
        "aria-busy": h || void 0,
        "aria-disabled": h || void 0,
        className: l,
        onClick: () => {
          h || (ct("press"), f());
        },
        children: /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: p.map((x) => /* @__PURE__ */ y(
          W.span,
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
function Zt(e) {
  return Math.round(e * 1e6) / 1e6;
}
function av({
  value: e,
  onValueChange: t,
  min: n,
  max: i,
  step: r,
  detents: o,
  pull: s
}) {
  const a = ce(() => o.map((x) => typeof x == "number" ? { value: x } : x), [o]), l = s ?? (i - n) * 0.045, c = V(t);
  c.current = t;
  const d = ce(() => a.findIndex((x) => Zt(x.value) === Zt(e)), [a, e]), f = V(d);
  f.current = d;
  const h = V(!1), m = ne(
    (x) => {
      let v = -1, k = l;
      for (let b = 0; b < a.length; b += 1) {
        const T = Math.abs(x - a[b].value);
        T <= k && (k = T, v = b);
      }
      return v >= 0 ? a[v].value : n + Math.round((x - n) / r) * r;
    },
    [l, a, n, r]
  ), p = ne(
    (x) => {
      const v = Number(x.target.value);
      if (!Number.isFinite(v)) return;
      const k = h.current;
      h.current = !1;
      const b = Zt(Math.min(i, Math.max(n, k ? v : m(v)))), T = a.findIndex((D) => Zt(D.value) === b);
      T >= 0 && T !== f.current && ct("tick"), b !== Zt(e) && c.current(b);
    },
    [a, i, n, m, e]
  ), g = ne((x) => {
    (x.key.startsWith("Arrow") || x.key === "PageUp" || x.key === "PageDown") && (h.current = !0);
  }, []);
  return { onChange: p, onKeyDown: g, activeDetent: d, detents: a, activeLabel: a[d]?.label };
}
function lv({
  detents: e,
  min: t,
  max: n,
  activeDetent: i,
  className: r
}) {
  const o = n - t;
  return (
    // Inset by half the 12px thumb, because that is the width the thumb's centre actually travels.
    /* @__PURE__ */ u("div", { "aria-hidden": !0, className: F("pointer-events-none absolute inset-x-[6px] bottom-0", r), children: e.map((s, a) => /* @__PURE__ */ u(
      "span",
      {
        title: s.label,
        className: F(
          "absolute bottom-0 block h-[3px] w-px -translate-x-1/2",
          a === i ? "bg-accent" : "bg-line"
        ),
        style: { left: o > 0 ? `${(s.value - t) / o * 100}%` : "0%" }
      },
      s.value
    )) })
  );
}
const cv = 9, Ji = /* @__PURE__ */ new Set();
function bd(e) {
  return `"nurb ${e.replace(/["\\]/g, "")}"`;
}
function vd(e, t) {
  return t?.kind === "installed" ? { fontFamily: `"${e.replace(/["\\]/g, "")}"`, fontWeight: t.weight } : { fontFamily: bd(e) };
}
function uv({ name: e, font: t, className: n, children: i }) {
  const r = V(null), [o, s] = B(t?.kind !== "installed" || typeof IntersectionObserver > "u");
  return j(() => {
    if (o || !r.current) return;
    const a = new IntersectionObserver((l) => {
      l.some((c) => c.isIntersecting) && s(!0);
    });
    return a.observe(r.current), () => a.disconnect();
  }, [o]), /* @__PURE__ */ u("span", { ref: r, className: n, style: o ? vd(e, t) : void 0, children: i });
}
function dv(e) {
  if (!(typeof FontFace > "u" || typeof document > "u" || !document.fonts))
    for (const t of e)
      !t.url || Ji.has(t.name) || (Ji.add(t.name), fetch(t.url).then((n) => {
        if (!n.ok) throw new Error(`${t.url} answered ${n.status}`);
        return n.arrayBuffer();
      }).then((n) => new FontFace(bd(t.name).slice(1, -1), n).load()).then((n) => document.fonts.add(n)).catch(() => Ji.delete(t.name)));
}
function fv({
  id: e,
  options: t,
  fonts: n,
  value: i,
  sample: r,
  onValue: o
}) {
  const [s, a] = B(!1), [l, c] = B(null), [d, f] = B(""), h = V(null), m = V(null), p = ce(() => n.filter((A) => t.includes(A.name) || A.kind === "installed"), [n, t]), g = ce(() => [...new Set(p.map((A) => A.kind))], [p]), x = p.length >= cv && g.length > 1, v = d.trim().toLowerCase(), k = p.filter((A) => (!x || !l || A.kind === l) && (!v || A.name.toLowerCase().includes(v))), b = n.find((A) => A.name === i), T = n.length > 0 && !b;
  j(() => dv(p), [p]), j(() => {
    if (!s) return;
    h.current?.scrollIntoView?.({ block: "nearest" }), m.current?.querySelector('[aria-selected="true"]')?.focus({ preventScroll: !0 });
    const A = (E) => {
      h.current?.contains(E.target) || a(!1);
    };
    return document.addEventListener("pointerdown", A), () => document.removeEventListener("pointerdown", A);
  }, [s]);
  const D = (A) => r.trim() || A, M = (A) => {
    A.error || (o(A.name), a(!1), h.current?.querySelector("button")?.focus());
  }, N = (A) => {
    const E = [...m.current?.querySelectorAll('[role="option"]') ?? []], w = E.indexOf(document.activeElement);
    if (A.key === "ArrowDown" || A.key === "ArrowUp") {
      A.preventDefault();
      const _ = A.key === "ArrowDown" ? Math.min(w + 1, E.length - 1) : Math.max(w - 1, 0);
      E[_]?.focus();
    } else A.key === "Escape" && (A.preventDefault(), a(!1), h.current?.querySelector("button")?.focus());
  };
  return /* @__PURE__ */ y("div", { ref: h, className: "flex flex-col gap-1.5", children: [
    /* @__PURE__ */ y(
      "button",
      {
        id: e,
        type: "button",
        "aria-haspopup": "listbox",
        "aria-expanded": s,
        onClick: () => a((A) => !A),
        className: F(
          "flex w-full items-center gap-2 rounded-control border bg-raised px-2 py-1 text-left outline-none transition-colors focus-visible:border-accent",
          s ? "border-accent" : "border-line hover:border-ink-soft"
        ),
        children: [
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-lg leading-7 text-ink", style: vd(T ? "Standard" : i, b), children: D(i) }),
          /* @__PURE__ */ u("span", { className: "max-w-[60%] shrink-0 truncate text-xs text-muted", children: T ? `Not installed: ${i}` : i }),
          /* @__PURE__ */ u(U, { name: s ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ]
      }
    ),
    s ? /* @__PURE__ */ y("div", { className: "flex flex-col overflow-hidden rounded-control border border-line bg-ground", onKeyDown: N, children: [
      x ? /* @__PURE__ */ u(
        "input",
        {
          type: "search",
          value: d,
          onChange: (A) => f(A.target.value),
          placeholder: "Find a font",
          "aria-label": "Find a font",
          className: "border-b border-line-soft bg-transparent px-3 py-2 text-sm text-ink outline-none placeholder:text-muted"
        }
      ) : null,
      x ? /* @__PURE__ */ u("div", { role: "group", "aria-label": "Kind of lettering", className: "flex flex-wrap gap-0.5 border-b border-line-soft p-1.5", children: [null, ...g].map((A) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          "aria-pressed": l === A,
          onClick: () => c(A),
          className: F(
            "rounded-control px-2 py-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent",
            l === A ? "bg-ink font-medium text-ground" : "text-ink-soft hover:bg-raised hover:text-ink"
          ),
          children: A ? A[0].toUpperCase() + A.slice(1) : "All"
        },
        A ?? "all"
      )) }) : null,
      /* @__PURE__ */ y("div", { ref: m, role: "listbox", "aria-labelledby": `${e}-label`, className: "flex max-h-72 flex-col overflow-y-auto p-1", children: [
        k.length === 0 ? /* @__PURE__ */ u("p", { className: "px-2 py-3 text-sm text-muted", children: "No font is called that." }) : null,
        k.map((A, E) => {
          const w = A.name === i, _ = A.kind === "installed" && k[E - 1]?.kind !== "installed" && E > 0;
          return /* @__PURE__ */ y("div", { role: "presentation", className: "flex flex-col", children: [
            _ ? /* @__PURE__ */ u("p", { role: "presentation", className: "border-t border-line-soft px-2 pb-1 pt-2.5 text-xs text-muted", children: "Installed on this computer" }) : null,
            /* @__PURE__ */ y(
              "div",
              {
                role: "option",
                "aria-selected": w,
                "aria-disabled": A.error ? !0 : void 0,
                tabIndex: -1,
                onClick: () => M(A),
                onKeyDown: (H) => {
                  (H.key === "Enter" || H.key === " ") && (H.preventDefault(), M(A));
                },
                className: F(
                  "flex items-center gap-2 rounded-control px-2 py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  A.error ? "cursor-default" : "cursor-pointer",
                  w ? "bg-raised" : !A.error && "hover:bg-raised"
                ),
                children: [
                  /* @__PURE__ */ y("span", { className: "flex min-w-0 flex-1 flex-col", children: [
                    /* @__PURE__ */ u(uv, { name: A.name, font: A, className: F("truncate text-xl leading-8", A.error ? "text-muted" : "text-ink"), children: D(A.name) }),
                    /* @__PURE__ */ u("span", { className: F("text-xs leading-4", w ? "font-medium text-ink-soft" : "text-muted"), children: A.error ? `${A.name} · can't be used: ${A.error}` : A.name })
                  ] }),
                  /* @__PURE__ */ u("span", { className: "flex w-3.5 shrink-0 justify-center text-accent", children: w ? /* @__PURE__ */ u(U, { name: "check" }) : null })
                ]
              }
            )
          ] }, A.name);
        })
      ] })
    ] }) : null
  ] });
}
const wd = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", Xs = 12;
function hv(e) {
  const t = e.replace(/\n/g, "/").split("/").map((i) => i.replace(/ /g, "")).filter(Boolean);
  if (t.length === 0 || t.some((i) => i.length !== t[0].length)) return null;
  const n = t.map((i) => [...i]);
  return n.flat().some((i) => !wd.includes(i)) ? null : Pn(n).every((i) => mv(i).every(([r, o]) => n[o][r] === i.name)) ? n : null;
}
const pv = (e) => e.map((t) => t.join("")).join("/");
function Pn(e) {
  const t = /* @__PURE__ */ new Map();
  return e.forEach(
    (n, i) => n.forEach((r, o) => {
      const s = t.get(r);
      t.set(r, s ? { c0: Math.min(s.c0, o), r0: Math.min(s.r0, i), c1: Math.max(s.c1, o), r1: Math.max(s.r1, i) } : { c0: o, r0: i, c1: o, r1: i });
    })
  ), [...t].map(([n, i]) => ({ name: n, col: i.c0, row: i.r0, cols: i.c1 - i.c0 + 1, rows: i.r1 - i.r0 + 1 }));
}
function mv(e) {
  const t = [];
  for (let n = e.row; n < e.row + e.rows; n++) for (let i = e.col; i < e.col + e.cols; i++) t.push([i, n]);
  return t;
}
function kd(e, t) {
  let n = { c0: Math.min(t.c0, t.c1), r0: Math.min(t.r0, t.r1), c1: Math.max(t.c0, t.c1), r1: Math.max(t.r0, t.r1) };
  const i = Pn(e);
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
function gv(e, t) {
  return Pn(e).filter((n) => n.col >= t.c0 && n.col + n.cols - 1 <= t.c1 && n.row >= t.r0 && n.row + n.rows - 1 <= t.r1);
}
function yv(e, t) {
  const n = kd(e, t), i = e[n.r0][n.c0];
  return e.map((r, o) => r.map((s, a) => o >= n.r0 && o <= n.r1 && a >= n.c0 && a <= n.c1 ? i : s));
}
function Qs(e, t) {
  const n = new Set(e.flat()), i = [...wd].filter((r) => !n.has(r));
  return i.length >= t ? i.slice(0, t) : null;
}
function xv(e, t) {
  const n = Pn(e).find((o) => o.name === t);
  if (!n) return e;
  const i = Qs(e, n.cols * n.rows - 1);
  if (!i) return null;
  let r = 0;
  return e.map(
    (o, s) => o.map((a, l) => a === t && !(s === n.row && l === n.col) ? i[r++] : a)
  );
}
function bv(e, t) {
  const n = e[0].length;
  if (t < 1 || t > Xs) return null;
  if (t <= n) return e.map((o) => o.slice(0, t));
  const i = Qs(e, (t - n) * e.length);
  if (!i) return null;
  let r = 0;
  return e.map((o) => [...o, ...Array.from({ length: t - n }, () => i[r++])]);
}
function vv(e, t) {
  const n = e.length;
  if (t < 1 || t > Xs) return null;
  if (t <= n) return e.slice(0, t);
  const i = Qs(e, (t - n) * e[0].length);
  if (!i) return null;
  let r = 0;
  return [...e, ...Array.from({ length: t - n }, () => e[0].map(() => i[r++]))];
}
const wv = 256, kv = 220, ze = 4;
function Tv({
  param: e,
  value: t,
  dirty: n,
  reset: i,
  footprint: r,
  sizes: o,
  onValue: s
}) {
  const a = ce(() => hv(t), [t]), [l, c] = B(null), d = V(null), f = V(null);
  if (j(() => c(null), [t]), !a)
    return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-4", children: [
      /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: e.name.replace(/_/g, " ") }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-ink-soft", children: "This layout cannot be drawn. Ask in the chat to fix it, or reset it." }),
      i
    ] });
  const h = a[0].length, m = a.length, [p, g] = r && r[0] > 0 && r[1] > 0 ? r : [h, m], x = Math.min(wv / p, kv / g), v = Math.round(p * x), k = Math.round(g * x), b = (v - ze) / h, T = (k - ze) / m, D = Pn(a), M = l ? kd(a, l) : null, N = M ? gv(a, M) : [], A = N.length > 1, E = N.length === 1 && N[0].cols * N[0].rows > 1 ? N[0] : null, w = (O) => N.some((z) => z.name === O), _ = (O) => {
    const z = o?.[O];
    return z ? `${Math.round(z[0])} × ${Math.round(z[1])}` : null;
  }, H = N.length === 1 ? _(N[0].name) : null, X = (O) => {
    if (!O) return;
    c(null);
    const z = pv(O);
    z !== t && s(z);
  }, pe = (O) => {
    const z = f.current.getBoundingClientRect(), S = Math.min(h - 1, Math.max(0, Math.floor((O.clientX - z.left - ze / 2) / b))), P = Math.min(m - 1, Math.max(0, Math.floor((O.clientY - z.top - ze / 2) / T)));
    return { col: S, row: P };
  }, oe = (O) => {
    if (O.button !== 0) return;
    const z = pe(O), S = O.shiftKey && l ? { col: l.c0, row: l.r0 } : z;
    d.current = S, c({ c0: S.col, r0: S.row, c1: z.col, r1: z.row }), O.currentTarget.setPointerCapture?.(O.pointerId);
  }, me = (O) => {
    if (!d.current || !O.buttons) return;
    const z = pe(O);
    c({ c0: d.current.col, r0: d.current.row, c1: z.col, r1: z.row });
  }, te = () => {
    d.current = null;
  }, G = (O, z, S) => /* @__PURE__ */ y("div", { className: "flex flex-1 items-center justify-between rounded-control border border-line px-1 py-0.5 text-sm text-ink-soft", children: [
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `Fewer ${O}`,
        disabled: z <= 1,
        onClick: () => X(S(z - 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "−"
      }
    ),
    /* @__PURE__ */ y("span", { className: "tabular-nums", children: [
      z,
      " ",
      O
    ] }),
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `More ${O}`,
        disabled: z >= Xs,
        onClick: () => X(S(z + 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "+"
      }
    )
  ] });
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-2 px-4", role: "group", "aria-label": `${e.name.replace(/_/g, " ")}: ${D.length} compartments`, children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u("span", { title: e.description, className: F("mono-caption min-w-0 truncate", n ? "font-medium text-ink" : "text-muted"), children: e.name.replace(/_/g, " ") }),
        i
      ] }),
      /* @__PURE__ */ y("span", { className: "mono-caption shrink-0 text-faint tabular-nums", children: [
        D.length,
        " ",
        D.length === 1 ? "compartment" : "compartments"
      ] })
    ] }),
    /* @__PURE__ */ y("div", { className: "flex flex-col items-center gap-1", children: [
      /* @__PURE__ */ u("span", { className: "text-[11px] leading-3 text-faint", children: "Back" }),
      /* @__PURE__ */ u(
        "div",
        {
          ref: f,
          "data-testid": "layout-plan",
          onPointerDown: oe,
          onPointerMove: me,
          onPointerUp: te,
          onPointerCancel: te,
          onKeyDown: (O) => {
            O.key === "Escape" && c(null);
          },
          className: "relative touch-none select-none rounded-[6px] border-[1.5px] border-line bg-surface",
          style: { width: v + 3, height: k + 3 },
          children: D.map((O) => {
            const z = O.cols * b - ze, S = O.rows * T - ze, P = _(O.name), L = P && z >= P.length * 6 + 8 && S >= 18;
            return /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                "aria-pressed": w(O.name),
                "aria-label": P ? `Compartment ${P} mm` : `Compartment ${O.cols} by ${O.rows} ${O.cols * O.rows === 1 ? "cell" : "cells"}`,
                onKeyDown: (C) => {
                  if (C.key !== "Enter" && C.key !== " ") return;
                  C.preventDefault();
                  const I = { c0: O.col, r0: O.row, c1: O.col + O.cols - 1, r1: O.row + O.rows - 1 };
                  c(C.shiftKey && l ? { c0: Math.min(l.c0, I.c0), r0: Math.min(l.r0, I.r0), c1: Math.max(l.c1, I.c1), r1: Math.max(l.r1, I.r1) } : I);
                },
                className: F(
                  "absolute flex items-center justify-center rounded-[3px] text-[11px] leading-3 tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                  w(O.name) ? "border-[1.5px] border-accent bg-accent-wash text-ink" : "bg-raised text-muted hover:bg-line"
                ),
                style: {
                  left: ze / 2 + O.col * b + ze / 2,
                  top: ze / 2 + O.row * T + ze / 2,
                  width: z,
                  height: S
                },
                children: L ? P : null
              },
              O.name
            );
          })
        }
      ),
      /* @__PURE__ */ u("span", { className: "text-[11px] leading-3 text-faint", children: "Front" })
    ] }),
    /* @__PURE__ */ y("div", { className: "flex gap-1.5", children: [
      /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: !A,
          onClick: () => M && X(yv(a, M)),
          className: F(
            "flex-1 rounded-control py-1.5 text-sm font-medium transition-colors",
            A ? "bg-ink text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: A ? `Join ${N.length}` : "Join"
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: !E,
          onClick: () => E && X(xv(a, E.name)),
          className: F(
            "flex-1 rounded-control py-1.5 text-sm transition-colors",
            E ? "bg-ink font-medium text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: "Split"
        }
      )
    ] }),
    /* @__PURE__ */ y("div", { className: "flex gap-1.5", children: [
      G("across", h, (O) => bv(a, O)),
      G("deep", m, (O) => vv(a, O))
    ] }),
    H ? /* @__PURE__ */ y("p", { className: "text-xs leading-4 text-muted tabular-nums", children: [
      H,
      " mm inside"
    ] }) : null,
    M ? null : /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: "Drag across compartments to pick them. Sizes are inside, in mm." })
  ] });
}
const Td = ie.out, Nd = 2.5, jn = 20, Nv = 10;
function Sv({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = B(0), [o, s] = B("idle"), a = V("idle"), l = V(!1), c = V(0), d = V(0), f = V(0), h = V(null), m = V(e);
  m.current = e;
  const p = ne((b) => {
    a.current = b, s(b);
  }, []), g = ne(() => {
    cancelAnimationFrame(f.current), f.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), p("idle");
  }, [p]), x = ne(
    (b) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = b ?? null, l.current = !0, p("holding"), ct("press"), f.current)) return;
      d.current = performance.now();
      const T = (D) => {
        const M = Math.min(64, D - d.current);
        if (d.current = D, c.current += l.current ? M : -M * Nd, c.current >= t) {
          f.current = 0, c.current = t, l.current = !1, h.current = null, r(jn), p("committed"), m.current();
          return;
        }
        if (c.current <= 0) {
          f.current = 0, c.current = 0, h.current = null, r(0), p("idle");
          return;
        }
        const N = Math.min(jn, Math.floor(c.current / t * jn));
        r((A) => A === N ? A : N), f.current = requestAnimationFrame(T);
      };
      f.current = requestAnimationFrame(T);
    },
    [n, t, p]
  ), v = ne(() => {
    a.current === "holding" && (l.current = !1, h.current = null, p("releasing"));
  }, [p]);
  return j(() => {
    const b = () => v(), T = () => {
      document.hidden && v();
    };
    return window.addEventListener("blur", b), document.addEventListener("visibilitychange", T), () => {
      window.removeEventListener("blur", b), document.removeEventListener("visibilitychange", T), cancelAnimationFrame(f.current), f.current = 0;
    };
  }, [v]), { bind: {
    onPointerDown: (b) => {
      b.pointerType === "mouse" && b.button !== 0 || (b.currentTarget.setPointerCapture?.(b.pointerId), x({ x: b.clientX, y: b.clientY }));
    },
    onPointerMove: (b) => {
      const T = h.current;
      a.current !== "holding" || !T || Math.hypot(b.clientX - T.x, b.clientY - T.y) > Nv && v();
    },
    onPointerUp: v,
    onPointerCancel: v,
    onPointerLeave: v,
    onKeyDown: (b) => {
      if (b.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (b.preventDefault(), g());
        return;
      }
      b.repeat || (b.key === " " || b.key === "Enter") && (b.preventDefault(), x());
    },
    onKeyUp: (b) => {
      (b.key === " " || b.key === "Enter") && v();
    },
    onBlur: v,
    onClick: (b) => b.preventDefault(),
    onContextMenu: (b) => b.preventDefault()
  }, phase: o, progress: i / jn, reset: g };
}
function Av({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: o = !1,
  className: s
}) {
  const { bind: a, phase: l, reset: c } = Sv({ onConfirm: i, holdMs: n, disabled: o }), d = se(), f = Le(), h = l === "committed", m = Math.round(n / 100) / 10, p = Cu(0), g = q0(p, (x) => `inset(0 ${(1 - x) * 100}% 0 0)`);
  return j(() => {
    if (!h) return;
    const x = setTimeout(c, 1600);
    return () => clearTimeout(x);
  }, [h, c]), j(() => {
    if (d) {
      p.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const k = Ki(p, 1, { duration: Y.tick, ease: "linear" });
      return () => k.stop();
    }
    const x = p.get();
    if (l === "holding") {
      const k = Ki(p, 1, { duration: n * (1 - x) / 1e3, ease: "linear" });
      return () => k.stop();
    }
    const v = Ki(p, 0, { duration: n * x / Nd / 1e3, ease: Td });
    return () => v.stop();
  }, [l, n, d, p]), /* @__PURE__ */ y(
    Me,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": o || h,
      "aria-describedby": f,
      className: `relative isolate select-none overflow-hidden ${s ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ u(cl, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ u(
          W.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ u(cl, { committed: h, label: e, confirmLabel: t })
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
function cl({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: Y.settle, ease: Td };
  return /* @__PURE__ */ y("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
    /* @__PURE__ */ u(
      W.span,
      {
        initial: !1,
        animate: { opacity: e ? 0 : 1 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center whitespace-nowrap",
        children: t
      }
    ),
    /* @__PURE__ */ y(
      W.span,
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
const Cv = ie.out;
function Mv({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: o
}) {
  const s = V(null), a = V(null);
  return j(() => {
    s.current?.showModal(), a.current?.focus();
  }, []), /* @__PURE__ */ y(
    W.dialog,
    {
      ref: s,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: Y.settle, ease: Cv },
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
          /* @__PURE__ */ u(Me, { ref: a, variant: "outline", onClick: o, children: "Cancel" }),
          i ? /* @__PURE__ */ u(Av, { label: n, confirmLabel: "Done", holdMs: 1200, onConfirm: r }) : /* @__PURE__ */ u(Me, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
const Pv = ie.out;
function Zs({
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
  const [m, p] = B(!1), [g, x] = B(""), [v, k] = B(), b = V(null), T = V(null), D = V(null), M = Le(), N = V(f);
  N.current = f, j(() => {
    N.current?.(m), m || x("");
  }, [m]);
  const A = g.trim().toLowerCase(), E = A ? t.filter((w) => typeof w.label == "string" && w.label.toLowerCase().includes(A)) : t;
  return Gt(() => {
    if (!m || !l) return;
    const w = D.current?.getBoundingClientRect();
    w && k({
      position: "fixed",
      ...i ? { bottom: window.innerHeight - w.top + 4 } : { top: w.bottom + 4 },
      ...n === "right" ? { right: window.innerWidth - w.right } : { left: w.left }
    });
  }, [m, l, n, i]), j(() => {
    if (!m) return;
    const w = (H) => {
      const X = H.target;
      !b.current?.contains(X) && !T.current?.contains(X) && p(!1);
    }, _ = (H) => {
      H.key === "Escape" && (p(!1), D.current?.focus());
    };
    return document.addEventListener("pointerdown", w), document.addEventListener("keydown", _), () => {
      document.removeEventListener("pointerdown", w), document.removeEventListener("keydown", _);
    };
  }, [m]), /* @__PURE__ */ y("div", { ref: b, className: F("relative", r), children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: D,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": m,
        "aria-controls": M,
        disabled: c,
        onClick: (w) => {
          w.preventDefault(), w.stopPropagation(), p((_) => !_);
        },
        onKeyDown: (w) => w.stopPropagation(),
        className: F(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (s ? "rounded-full" : "size-5"),
          !s && (m ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: s ? s(m) : /* @__PURE__ */ u(U, { name: "dots" })
      }
    ),
    Md(
      l,
      /* @__PURE__ */ u(be, { children: m ? /* @__PURE__ */ y(
        Cd,
        {
          id: M,
          ref: T,
          style: l ? v ?? { position: "fixed", top: 0, left: 0, visibility: "hidden" } : void 0,
          className: F(
            "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
            // A sticky find field sits flush with the top, so nothing scrolls past above it.
            h ? a ? null : "pb-1" : a ? "pt-1" : "py-1",
            !l && (i ? "absolute bottom-full mb-1" : "absolute top-full mt-1"),
            !l && (n === "right" ? "right-0" : "left-0"),
            o
          ),
          children: [
            h ? /* @__PURE__ */ y("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ u(U, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ u(
                "input",
                {
                  ref: Ev,
                  value: g,
                  onChange: (w) => x(w.target.value),
                  onKeyDown: (w) => {
                    w.key === "Enter" && E[0] && (E[0].onSelect(), p(!1));
                  },
                  placeholder: h,
                  "aria-label": h,
                  className: "mono-id min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            h && E.length === 0 ? /* @__PURE__ */ u("div", { className: "mono-id flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ u(
              Ad,
              {
                items: E,
                onPick: (w) => {
                  w.onSelect(), w.keepOpen || p(!1);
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
  const [e, t] = B(null), [n, i] = B(), r = V(null), o = Le();
  Gt(() => {
    if (!e || !r.current) return;
    const { width: l, height: c } = r.current.getBoundingClientRect();
    i({
      position: "fixed",
      left: Math.max(8, Math.min(e.x, window.innerWidth - l - 8)),
      top: Math.max(8, Math.min(e.y, window.innerHeight - c - 8))
    });
  }, [e]), j(() => {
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
    /* @__PURE__ */ u(be, { children: e ? /* @__PURE__ */ u(
      Cd,
      {
        id: o,
        ref: r,
        style: n,
        className: "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ u(
          Ad,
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
function Ad({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ u(q, { children: e.map((i, r) => /* @__PURE__ */ y(Ur, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ y(q, { children: [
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
        className: F(
          "chrome mono-id flex h-7 w-full items-center gap-2 px-3 text-left transition-colors focus-visible:bg-raised focus-visible:outline-none disabled:text-faint disabled:hover:bg-transparent",
          i.separated && "mt-1 border-t border-line-soft pt-px",
          i.tone === "danger" ? "text-fail hover:bg-fail-wash" : i.checked ? "text-ink hover:bg-raised" : "text-ink-soft hover:bg-raised hover:text-ink"
        ),
        children: [
          n ? /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ u(U, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ u(U, { name: i.icon }) : null,
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ u("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function Cd({
  id: e,
  ref: t,
  style: n,
  className: i,
  children: r
}) {
  const o = Og();
  return /* @__PURE__ */ u(
    W.div,
    {
      id: e,
      ref: t,
      role: o ? "menu" : "presentation",
      "aria-hidden": o ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: Y.tick, ease: Pv },
      style: n,
      className: i,
      children: r
    }
  );
}
function Ev(e) {
  e?.focus({ preventScroll: !0 });
}
function Md(e, t) {
  return e && typeof document < "u" ? Rl(t, document.body) : t;
}
function y2({ variants: e, current: t, dirty: n, onPick: i, onDelete: r }) {
  const [o, s] = B(null);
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
  return /* @__PURE__ */ y(q, { children: [
    o ? /* @__PURE__ */ u(
      Mv,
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
      Zs,
      {
        label: "Pick a variant",
        items: l,
        align: "right",
        className: "-mr-1.5 max-w-[170px]",
        menuClassName: "min-w-[200px]",
        triggerClassName: "flex h-[22px] max-w-full items-center gap-1 rounded-[3px] px-1.5 transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent",
        trigger: (c) => /* @__PURE__ */ y(q, { children: [
          /* @__PURE__ */ u("span", { className: F("min-w-0 truncate font-sans text-[12px] font-medium normal-case tracking-normal", t ? "text-ink" : "text-ink-soft"), children: a }),
          /* @__PURE__ */ u(U, { name: c ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ] })
      }
    )
  ] });
}
function Dv({ variants: e, onSave: t, onDone: n }) {
  const [i, r] = B(""), [o, s] = B(!1), [a, l] = B(null), c = i.trim(), d = e.some((h) => h.name === c), f = async (h) => {
    if (h.preventDefault(), !(!c || o)) {
      s(!0), l(null);
      try {
        await t(c), n();
      } catch (m) {
        l(m instanceof Error ? m.message : "That variant did not save."), s(!1);
      }
    }
  };
  return /* @__PURE__ */ y("form", { className: "flex flex-col gap-1.5", onSubmit: (h) => {
    f(h);
  }, children: [
    /* @__PURE__ */ u("label", { htmlFor: "variant-name", className: "mono-caption text-accent-ink [letter-spacing:0.12em]", children: "Save these values as" }),
    /* @__PURE__ */ y("div", { className: "flex items-center gap-1.5", children: [
      /* @__PURE__ */ u(
        "input",
        {
          id: "variant-name",
          autoFocus: !0,
          value: i,
          maxLength: 40,
          placeholder: "0.6 nozzle, Large, PETG",
          onChange: (h) => r(h.target.value),
          onKeyDown: (h) => {
            h.key === "Escape" && n();
          },
          className: "h-[30px] min-w-0 flex-1 rounded-[3px] border border-accent bg-ground px-2.5 text-[13px] text-ink outline-none placeholder:text-faint"
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          type: "submit",
          disabled: !c || o,
          className: "mono-label h-[30px] shrink-0 rounded-[3px] bg-ink px-3 text-ground transition-opacity disabled:opacity-40",
          children: o ? "Saving" : d ? "Replace" : "Save"
        }
      )
    ] }),
    /* @__PURE__ */ y("div", { className: "flex items-start gap-2", children: [
      /* @__PURE__ */ u("p", { className: F("flex-1 text-xs leading-4", a ? "text-fail" : "text-ink-soft"), children: a ?? (d ? `${c} gets these values in place of the ones it has.` : "Pick it at the top of this panel later. The part's defaults stay as they are.") }),
      /* @__PURE__ */ u("button", { type: "button", onClick: n, className: "mono-label shrink-0 text-ink-soft hover:text-ink", children: "Cancel" })
    ] })
  ] });
}
function Rv(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -Ed(e));
  return { lo: Wt(Math.floor(n / r) * r, r), hi: Wt(Math.ceil(i / r) * r, r), step: r };
}
function Pd(e, t) {
  const n = Rv(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function Ed(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function Wt(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const Lv = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function fi(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : Lv.has(e.kind);
}
const er = 200;
function Vv(e, t) {
  const n = {};
  for (const i of e) {
    if (!fi(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function x2(e, t, n, i) {
  const r = e.filter(fi), o = n.filter((s) => r.every((a) => (t[a.name] ?? a.default) === (s.values[a.name] ?? a.default)));
  return o.find((s) => s.name === i) ?? o[0] ?? null;
}
const Fv = /wall|thickness|lip|rim|shell/;
function Iv(e, t, n = 0.4, i = "default") {
  if (e.kind !== "float" || typeof e.default != "number") return [];
  const { lo: r, hi: o, step: s } = Pd(e, !1), a = (d) => Number.isFinite(d) && d >= r && d <= o, l = [{ value: e.default, label: i }];
  for (const d of t ?? [])
    a(d.value_mm) && l.push({ value: d.value_mm, label: "measured" });
  if (Fv.test(e.name.toLowerCase()) && n > 0)
    for (let d = 2; d * n <= o; d += 1) {
      const f = Wt(d * n, 1e-3);
      a(f) && l.push({ value: f, label: `${d} lines` });
    }
  const c = /* @__PURE__ */ new Map();
  for (const d of l) {
    const f = Wt(d.value, s);
    c.has(f) || c.set(f, d);
  }
  return [...c.values()].sort((d, f) => d.value - f.value);
}
const ul = "More";
function Ov(e) {
  if (!e.some((i) => i.group || i.main)) return { lead: e, folds: [] };
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const i of e)
    i.main || (i.group ? t.set(i.group, [...t.get(i.group) ?? [], i]) : n.push(i));
  return n.length && t.set(ul, [...t.get(ul) ?? [], ...n]), { lead: e.filter((i) => i.main), folds: [...t].map(([i, r]) => ({ name: i, params: r })) };
}
const jr = ie.out, dl = "mm", fl = 4, Bv = 60, hl = 6;
function Pt(e, t, n) {
  return String(t ? Math.round(e) : Wt(e, n));
}
function $v(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function Ae(e) {
  return e.replace(/_/g, " ");
}
function zn({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function jv({
  fold: e,
  open: t,
  changed: n,
  onToggle: i,
  children: r
}) {
  const o = se(), s = Le();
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
          /* @__PURE__ */ u("span", { className: F("text-faint transition-transform", !t && "-rotate-90"), children: /* @__PURE__ */ u(U, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u(be, { initial: !1, children: t ? /* @__PURE__ */ u(
      W.div,
      {
        id: s,
        initial: { height: 0, opacity: 0 },
        animate: { height: "auto", opacity: 1 },
        exit: { height: 0, opacity: 0 },
        transition: { duration: o ? 0 : Y.settle, ease: jr },
        className: "overflow-hidden",
        children: /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pt-1 pb-3", children: r })
      }
    ) : null })
  ] });
}
function St({ param: e, onReset: t }) {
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
function pl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  measurements: r,
  nozzle: o,
  restLabel: s,
  onValue: a
}) {
  const l = t.kind === "int", c = Pd(t, l), d = Math.min(c.lo, n), f = Math.max(c.hi, n), h = l ? 1 : Math.min(c.step, 10 ** -Ed(n)), [m, p] = B(() => Pt(n, l, h)), g = V(!1);
  if (!g.current) {
    const P = Pt(n, l, h);
    P !== m && p(P);
  }
  const x = se(), v = ce(
    () => Iv(t, r, o, s),
    [t, r, o, s]
  ), k = av({
    value: n,
    onValueChange: a,
    min: d,
    max: f,
    step: h,
    detents: v,
    pull: (f - d) * 0.045
  }), [b, T] = B(null), [D, M] = B(0);
  j(() => {
    if (!b) return;
    M(b.end === "max" ? 3 : -3);
    const P = setTimeout(() => M(0), x ? 0 : Y.tick * 1e3), L = setTimeout(() => T(null), 1200);
    return () => {
      clearTimeout(P), clearTimeout(L);
    };
  }, [b, x]);
  const N = (P) => T({ end: P }), A = (P) => {
    if (l) {
      a(Math.round(Number(P.target.value)));
      return;
    }
    k.onChange(P);
  }, E = V(!1), w = V(!1), _ = (P) => {
    P.button === 0 && (E.current = !0, w.current = !1);
  }, H = (P) => {
    if (!E.current) return;
    const L = P.currentTarget.getBoundingClientRect(), C = P.clientX > L.right + hl ? "max" : P.clientX < L.left - hl ? "min" : null;
    if (!C) {
      w.current = !1;
      return;
    }
    w.current || (C === "max" && n >= f ? (w.current = !0, N("max")) : C === "min" && n <= d && (w.current = !0, N("min")));
  }, X = () => {
    E.current = !1, w.current = !1;
  }, pe = (P) => {
    const L = P.key === "ArrowRight" || P.key === "ArrowUp" || P.key === "PageUp", C = P.key === "ArrowLeft" || P.key === "ArrowDown" || P.key === "PageDown";
    L && n >= f ? N("max") : C && n <= d && N("min"), k.onKeyDown(P);
  }, oe = () => {
    g.current = !1;
    const P = Number(m), L = l ? Math.round(P) : P;
    if (m.trim() === "" || !Number.isFinite(P) || L === n) {
      p(Pt(n, l, h));
      return;
    }
    a(L);
  }, me = (P, L, C) => {
    const I = l ? Math.round(P + L * C) : Wt(P + L * C, C);
    return I !== n && a(I), I;
  }, te = V(null), G = V(0), O = (P) => {
    P.button === 0 && (te.current = { x: P.clientX, from: n, step: h, scrubbing: !1 });
  }, z = (P) => {
    const L = te.current;
    if (!L) return;
    const C = P.clientX - L.x;
    if (!L.scrubbing) {
      if (Math.abs(C) < fl) return;
      L.scrubbing = !0, P.currentTarget.setPointerCapture?.(P.pointerId);
    }
    const I = n;
    if (me(L.from, Math.round(C / fl), L.step) === I) return;
    const R = Date.now();
    R - G.current >= Bv && (G.current = R, ct("tick"));
  }, S = (P) => {
    const L = te.current;
    te.current = null, L?.scrubbing && P.currentTarget.hasPointerCapture?.(P.pointerId) && P.currentTarget.releasePointerCapture(P.pointerId);
  };
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1 px-4", children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "label",
          {
            htmlFor: e,
            title: t.description,
            className: F("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Ae(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(St, { param: t, onReset: () => a(t.default) }) : null
      ] }),
      /* @__PURE__ */ y("div", { className: "flex shrink-0 items-baseline gap-1.5", children: [
        k.activeLabel ? /* @__PURE__ */ u("span", { className: "mono-caption text-faint", children: k.activeLabel }) : null,
        /* @__PURE__ */ u(
          "input",
          {
            value: m,
            onChange: (P) => {
              g.current = !0, p(P.target.value);
            },
            onBlur: oe,
            onPointerDown: O,
            onPointerMove: z,
            onPointerUp: S,
            onPointerCancel: S,
            onKeyDown: (P) => {
              if (P.key === "Enter" && oe(), P.key === "Escape") {
                const L = te.current;
                te.current = null, g.current = !1, L?.scrubbing ? a(L.from) : p(Pt(n, l, h));
              }
              (P.key === "ArrowUp" || P.key === "ArrowDown") && (P.preventDefault(), me(n, (P.key === "ArrowUp" ? 1 : -1) * (P.shiftKey ? 10 : 1), h));
            },
            inputMode: l ? "numeric" : "decimal",
            "aria-label": `${t.name} value`,
            className: F(
              "mono-value w-16 cursor-ew-resize rounded-control border-0 bg-transparent p-0 text-right focus:bg-raised focus:outline-1 focus:outline-accent",
              i ? "text-accent-ink" : "text-ink"
            )
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ y(
      W.div,
      {
        className: "relative",
        animate: { x: D },
        transition: { duration: x ? 0 : Y.tick, ease: jr },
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
              onChange: A,
              onKeyDown: pe,
              onPointerDown: _,
              onPointerMove: H,
              onPointerUp: X,
              onPointerCancel: X,
              onLostPointerCapture: X,
              "aria-label": Ae(t.name),
              "aria-valuetext": `${n}`,
              className: "param-slider w-full",
              style: { "--pct": f === d ? 0 : (n - d) / (f - d) }
            }
          ),
          /* @__PURE__ */ u(lv, { detents: k.detents, min: d, max: f, activeDetent: k.activeDetent })
        ]
      }
    ),
    /* @__PURE__ */ u(be, { children: b ? /* @__PURE__ */ u(
      W.p,
      {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: x ? 0 : Y.settle, ease: jr },
        className: "mono-caption text-accent-ink",
        children: b.end === "max" ? `${Pt(f, l, h)} ${dl} · widest this will go` : `${Pt(d, l, h)} ${dl} · thinnest this will go`
      }
    ) : null })
  ] });
}
function ml({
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
        className: F("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
        children: Ae(t.name)
      }
    ),
    i ? /* @__PURE__ */ u(St, { param: t, onReset: () => r(t.default) }) : null,
    /* @__PURE__ */ u("span", { className: "flex-1" }),
    /* @__PURE__ */ u(
      "button",
      {
        id: e,
        type: "button",
        role: "switch",
        "aria-checked": n,
        "aria-label": Ae(t.name),
        onClick: () => r(!n),
        className: F(
          "relative h-4 w-7 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          n ? "bg-accent" : "bg-line"
        ),
        children: /* @__PURE__ */ u(
          "span",
          {
            className: F(
              "absolute top-0.5 size-3 rounded-full bg-ground transition-[left]",
              n ? "left-3.5" : "left-0.5"
            )
          }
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
  onValue: r
}) {
  const o = V(n);
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "label",
          {
            htmlFor: e,
            title: t.description,
            className: F("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Ae(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(St, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      n.length > er * 0.8 ? /* @__PURE__ */ y("span", { className: "mono-caption shrink-0 text-faint tabular-nums", children: [
        n.length,
        " / ",
        er
      ] }) : null
    ] }),
    /* @__PURE__ */ u(
      "input",
      {
        id: e,
        type: "text",
        value: n,
        maxLength: er,
        spellCheck: !1,
        autoComplete: "off",
        onFocus: () => {
          o.current = n;
        },
        onChange: (s) => r(s.target.value),
        onKeyDown: (s) => {
          s.key === "Escape" && r(o.current);
        },
        className: F(
          "w-full rounded-control border bg-raised px-2.5 py-1.5 text-sm text-ink outline-none transition-colors focus:border-accent",
          i ? "border-accent/60" : "border-line"
        )
      }
    )
  ] });
}
function yl({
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
          className: F("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
          children: Ae(t.name)
        }
      ),
      i ? /* @__PURE__ */ u(St, { param: t, onReset: () => r(t.default) }) : null
    ] }),
    l ? /* @__PURE__ */ u(fv, { id: e, options: a, fonts: o ?? [], value: n, sample: s, onValue: r }) : c ? /* @__PURE__ */ u(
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
            className: F(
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
const xl = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
];
function bl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = n.toLowerCase(), s = xl.some((a) => a.hex === o);
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: F("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Ae(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(St, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: F("mono-value shrink-0 uppercase", i ? "text-accent-ink" : "text-ink"), children: o })
    ] }),
    /* @__PURE__ */ y("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex items-center gap-1.5", children: [
      xl.map((a) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": a.hex === o,
          "aria-label": a.name,
          title: a.name,
          onClick: () => r(a.hex),
          className: F(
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
          className: F(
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
              "aria-label": `${Ae(t.name)}, any other color`,
              className: "absolute inset-0 cursor-pointer opacity-0"
            }
          )
        }
      )
    ] })
  ] });
}
function vl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  source: r,
  onValue: o
}) {
  const [s, a] = B(!1), [l, c] = B(null), d = r?.kept ?? [], f = V(o);
  f.current = o;
  const h = V(!0);
  j(() => (h.current = !0, () => {
    h.current = !1;
  }), []);
  const m = async (g) => {
    const x = g.target.files?.[0];
    if (g.target.value = "", !(!x || !r)) {
      a(!0), c(null);
      try {
        const v = await r.onAdd(x);
        h.current && f.current(v);
      } catch (v) {
        h.current && c(`${x.name} was not added: ${v instanceof Error ? v.message : String(v)}`);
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
            className: F("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Ae(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(St, { param: t, onReset: () => o(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: F("mono-value min-w-0 truncate", i ? "text-accent-ink" : "text-ink"), children: Ae(n) })
    ] }),
    /* @__PURE__ */ y("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex flex-wrap items-center gap-2", children: [
      d.map((g) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": g.name === n,
          "aria-label": Ae(g.name),
          title: Ae(g.name),
          onClick: () => {
            c(null), o(g.name);
          },
          className: F(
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
          className: F(
            p,
            "cursor-pointer border-dashed border-panel-edge text-muted hover:border-accent hover:text-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
            s && "animate-pulse cursor-progress"
          ),
          children: [
            /* @__PURE__ */ u(U, { name: "plus" }),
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
                "aria-label": `${Ae(t.name)}, add a logo or drawing`,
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
const zv = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function b2({
  params: e,
  measurements: t,
  nozzle: n,
  values: i,
  onChange: r,
  onRelease: o,
  onApply: s,
  building: a,
  applying: l,
  stats: c,
  error: d,
  note: f,
  artwork: h,
  onSuggestColors: m,
  onChooseJoint: p,
  variants: g = [],
  onSaveVariant: x,
  fonts: v
}) {
  const k = ce(() => e.filter(fi), [e]), b = ce(() => e.filter((C) => !fi(C)), [e]), { lead: T, folds: D } = ce(() => Ov(k), [k]), M = T.filter((C) => C.kind === "bool"), N = T.filter((C) => C.kind === "int" || C.kind === "float"), A = [
    ...T.filter((C) => C.kind === "layout"),
    ...T.filter((C) => C.kind === "artwork"),
    ...T.filter((C) => C.kind === "str"),
    ...T.filter((C) => C.kind === "choice")
  ], E = T.filter((C) => C.kind === "color"), [w, _] = B({}), H = (C) => w[C] ?? T.length === 0, X = k.find((C) => C.kind === "str" && C.name === "text") ?? k.find((C) => C.kind === "str"), pe = X ? String(i[X.name] ?? X.default) : "", oe = ce(() => Vv(e, i), [e, i]), me = Object.keys(oe).length, [te, G] = B(!1);
  te && me === 0 && G(!1);
  const O = Le(), z = (C, I) => {
    r({ ...i, [C]: I });
  }, S = c?.size_mm ? [c.size_mm[0], c.size_mm[1]] : null, P = (C, I) => {
    const K = String(i[C.name] ?? C.default);
    return /* @__PURE__ */ u(
      Tv,
      {
        param: C,
        value: K,
        dirty: I,
        footprint: S,
        sizes: c?.compartments?.find((R) => R.layout === K)?.cells ?? null,
        reset: I ? /* @__PURE__ */ u(St, { param: C, onReset: () => z(C.name, C.default) }) : null,
        onValue: (R) => z(C.name, R)
      },
      C.name
    );
  }, L = (C) => {
    const I = { id: `${O}${C.name}`, param: C, dirty: C.name in oe }, K = i[C.name] ?? C.default;
    if (C.kind === "bool") return /* @__PURE__ */ u(ml, { ...I, value: K, onValue: (ae) => z(C.name, ae) }, C.name);
    if (C.kind === "int" || C.kind === "float")
      return /* @__PURE__ */ u(
        pl,
        {
          ...I,
          value: K,
          measurements: t,
          nozzle: n,
          onValue: (ae) => z(C.name, ae)
        },
        C.name
      );
    if (C.kind === "choice")
      return /* @__PURE__ */ u(yl, { ...I, value: String(K), onValue: (ae) => z(C.name, ae), fonts: v, sample: pe }, C.name);
    if (C.kind === "artwork")
      return /* @__PURE__ */ u(vl, { ...I, value: String(K), source: h, onValue: (ae) => z(C.name, ae) }, C.name);
    if (C.kind === "layout") return P(C, I.dirty);
    const R = C.kind === "str" ? gl : bl;
    return /* @__PURE__ */ u(R, { ...I, value: String(K), onValue: (ae) => z(C.name, ae) }, C.name);
  };
  return k.length === 0 && !m ? null : /* @__PURE__ */ y("div", { className: "flex min-h-0 flex-1 flex-col", role: "group", "aria-label": "Part parameters", children: [
    d ? /* @__PURE__ */ y("div", { className: "border-b border-line-soft bg-fail-wash px-4 py-2.5", children: [
      /* @__PURE__ */ y("p", { className: "mono-label flex items-center gap-2 text-fail", children: [
        /* @__PURE__ */ u(U, { name: "warning" }),
        "Build failed at these values"
      ] }),
      /* @__PURE__ */ u("p", { className: "mt-1 text-xs leading-4 text-ink-soft", children: d }),
      /* @__PURE__ */ u("p", { className: "mt-0.5 text-xs leading-4 text-muted", children: "Showing the last part that built." })
    ] }) : null,
    /* @__PURE__ */ y(
      "div",
      {
        className: "flex min-h-0 flex-1 flex-col overflow-y-auto pb-3",
        onPointerUp: (C) => {
          C.target instanceof HTMLInputElement && C.target.type === "range" && o?.();
        },
        children: [
          b.length > 0 ? /* @__PURE__ */ y(q, { children: [
            /* @__PURE__ */ u(zn, { children: "Set by the plan" }),
            /* @__PURE__ */ u("dl", { className: "flex flex-col", children: b.map((C) => /* @__PURE__ */ y("div", { className: "flex items-center gap-[9px] px-4 py-1.5", title: C.description, children: [
              /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(U, { name: "lock" }) }),
              /* @__PURE__ */ u("dt", { className: "mono-id min-w-0 flex-1 truncate uppercase text-muted [letter-spacing:0.06em]", children: Ae(C.name) }),
              /* @__PURE__ */ u("dd", { className: "mono-value text-muted", children: String(i[C.name] ?? C.default) })
            ] }, C.name)) })
          ] }) : null,
          A.length > 0 ? /* @__PURE__ */ y(q, { children: [
            /* @__PURE__ */ u(zn, { children: "Yours to set" }),
            /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pb-2", children: A.map((C) => {
              const I = {
                id: `${O}${C.name}`,
                param: C,
                value: String(i[C.name] ?? C.default),
                dirty: C.name in oe,
                onValue: (K) => z(C.name, K)
              };
              return C.kind === "artwork" ? /* @__PURE__ */ u(vl, { ...I, source: h }, C.name) : C.kind === "layout" ? P(C, I.dirty) : C.kind === "str" ? /* @__PURE__ */ u(gl, { ...I }, C.name) : /* @__PURE__ */ u(yl, { ...I, fonts: v, sample: pe }, C.name);
            }) })
          ] }) : null,
          E.length > 0 || m ? /* @__PURE__ */ y(q, { children: [
            /* @__PURE__ */ u(zn, { children: "Colors" }),
            /* @__PURE__ */ y("div", { className: "flex flex-col gap-3 pb-2", children: [
              E.map((C) => /* @__PURE__ */ u(
                bl,
                {
                  id: `${O}${C.name}`,
                  param: C,
                  value: String(i[C.name] ?? C.default),
                  dirty: C.name in oe,
                  onValue: (I) => z(C.name, I)
                },
                C.name
              )),
              m ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-1 px-4", children: /* @__PURE__ */ y(
                "button",
                {
                  type: "button",
                  title: "Writes the request in the chat for you to send",
                  onClick: () => m(E.length > 0),
                  className: "mono-label flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
                  children: [
                    /* @__PURE__ */ u(U, { name: "chat" }),
                    E.length > 0 ? "Suggest other colors" : "Suggest colors"
                  ]
                }
              ) }) : null
            ] })
          ] }) : null,
          M.length + N.length > 0 ? /* @__PURE__ */ u(zn, { children: "Yours to drag" }) : null,
          /* @__PURE__ */ y("div", { className: "flex flex-col gap-3", children: [
            M.map((C) => /* @__PURE__ */ u(
              ml,
              {
                id: `${O}${C.name}`,
                param: C,
                value: i[C.name] ?? C.default,
                dirty: C.name in oe,
                onValue: (I) => z(C.name, I)
              },
              C.name
            )),
            N.map((C) => /* @__PURE__ */ u(
              pl,
              {
                id: `${O}${C.name}`,
                param: C,
                value: i[C.name] ?? C.default,
                dirty: C.name in oe,
                measurements: t,
                nozzle: n,
                onValue: (I) => z(C.name, I)
              },
              C.name
            ))
          ] }),
          D.length > 0 ? /* @__PURE__ */ u("div", { className: F(T.length > 0 || b.length > 0 ? "mt-4" : "mt-1"), children: D.map((C) => /* @__PURE__ */ u(
            jv,
            {
              fold: C,
              open: H(C.name),
              changed: C.params.some((I) => I.name in oe),
              onToggle: () => _((I) => ({ ...I, [C.name]: !H(C.name) })),
              children: C.params.map(L)
            },
            C.name
          )) }) : null
        ]
      }
    ),
    c?.size_mm ? /* @__PURE__ */ y("div", { className: "chrome flex shrink-0 flex-col gap-0.5 border-t border-line-soft px-4 py-2", children: [
      /* @__PURE__ */ y("span", { className: "mono-caption text-muted", children: [
        c.size_mm.map((C) => Math.round(C * 10) / 10).join(" × "),
        " mm",
        c.pieces && c.pieces > 1 ? ` · prints in ${c.pieces} pieces` : null,
        c.pieces && c.pieces > 1 && c.joint ? `, ${zv[c.joint]}` : null,
        a ? " · rebuilding" : null
      ] }),
      c.pieces && c.pieces > 1 && c.joint && p && !e.some((C) => C.name === "joint") ? (
        // A part that already offers the joint has its picker above; this is for one that does not.
        /* @__PURE__ */ y(
          "button",
          {
            type: "button",
            title: "Writes the request in the chat for you to send",
            onClick: p,
            className: "mono-label mt-1 flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u(U, { name: "chat" }),
              "Choose how the pieces join"
            ]
          }
        )
      ) : null,
      c.meshes?.length ? (
        // A part cut from an attached file is triangles, not a solid: say which
        // files, so the missing chamfers and STEP export have a visible reason.
        /* @__PURE__ */ y("span", { className: "text-xs leading-4 text-ink-soft", "data-testid": "mesh-sources", children: [
          "Made from ",
          $v(c.meshes)
        ] })
      ) : null
    ] }) : null,
    /* @__PURE__ */ u(
      "p",
      {
        role: "status",
        className: f ? "mx-4 mb-3 rounded-content bg-raised px-3 py-2 text-xs leading-4 text-ink-soft" : "sr-only",
        children: f
      }
    ),
    me > 0 && te && x ? /* @__PURE__ */ u("div", { className: "chrome mx-4 mb-3 rounded-content bg-accent-wash p-2 pl-3", children: /* @__PURE__ */ u(
      Dv,
      {
        variants: g,
        onSave: x,
        onDone: () => G(!1)
      }
    ) }) : me > 0 ? /* @__PURE__ */ y("div", { className: "chrome mx-4 mb-3 flex flex-col gap-2 rounded-content bg-accent-wash p-2 pl-3", children: [
      /* @__PURE__ */ y("div", { className: "flex h-6 items-center gap-2", children: [
        /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-accent" }),
        /* @__PURE__ */ y("span", { className: "mono-id flex-1 whitespace-nowrap uppercase text-accent-ink tabular-nums [letter-spacing:0.08em]", children: [
          me,
          " ",
          me === 1 ? "change" : "changes"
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
        ov,
        {
          label: "Save as default",
          pendingLabel: "Saving",
          successLabel: "Saved",
          errorLabel: "Try again",
          resetAfter: 1400,
          variant: "ink",
          disabled: l,
          onAction: () => s(oe)
        }
      ) }),
      x ? /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          title: "Keep these values under a name, and switch between them at the top of this panel.",
          onClick: () => G(!0),
          className: "mono-label -mt-1 h-7 rounded-control text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
          children: "Save as a variant"
        }
      ) : null
    ] }) : null
  ] });
}
const Dd = Wr(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: o, children: s, ...a }, l) {
  const [c, d] = B(null), f = ne(() => {
    const h = t.current?.getBoundingClientRect();
    if (!h) return;
    const m = i === "right" ? h.right - n : h.left;
    d({
      left: Math.max(8, Math.min(m, window.innerWidth - n - 8)),
      bottom: Math.max(8, window.innerHeight - h.top + r)
    });
  }, [t, n, i, r]);
  return Gt(f, [f]), j(() => (window.addEventListener("resize", f), window.addEventListener("scroll", f, !0), () => {
    window.removeEventListener("resize", f), window.removeEventListener("scroll", f, !0);
  }), [f]), typeof document > "u" ? null : Rl(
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
}), Rd = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
];
function _v(e) {
  if (e.state === "queued") return "Estimate · slicing…";
  if (e.state === "failed") return `Estimate · ${e.error ?? "unavailable"}`;
  const t = [
    e.grams ? `${Math.round(e.grams)} g` : null,
    e.seconds ? `${(e.seconds / 3600).toFixed(1)} hr` : null
  ].filter(Boolean);
  return `Estimate · ${t.length ? t.join(" · ") : "unavailable"}`;
}
const Ld = "nurb.exportFormat";
function Uv() {
  try {
    const e = localStorage.getItem(Ld);
    if (Rd.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function v2({ partId: e, export: t, status: n, revision: i, runId: r, openIn: o }) {
  const [s, a] = B(Uv), [l, c] = B(!1), [d, f] = B(null), [h, m] = B(null), p = V(null), g = V(null), x = V(null), v = V(null), k = V(0), b = V({ partId: e, revision: i, runId: r });
  j(() => {
    const N = b.current;
    N.partId === e && Object.is(N.revision, i) && Object.is(N.runId, r) || (b.current = { partId: e, revision: i, runId: r }, k.current += 1, f(null), m(null));
  }, [e, i, r]), j(() => {
    if (!l) return;
    const N = (E) => {
      const w = E.target;
      p.current?.contains(w) || v.current?.contains(w) || c(!1);
    }, A = (E) => {
      if (E.key === "Escape") {
        c(!1), g.current?.focus();
        return;
      }
      if (E.key !== "ArrowDown" && E.key !== "ArrowUp") return;
      const w = Array.from(x.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (w.length === 0) return;
      E.preventDefault();
      const _ = E.key === "ArrowDown" ? 1 : -1, H = w.indexOf(document.activeElement), X = H === -1 ? _ === 1 ? 0 : w.length - 1 : (H + _ + w.length) % w.length;
      w[X].focus();
    };
    return document.addEventListener("pointerdown", N), document.addEventListener("keydown", A), () => {
      document.removeEventListener("pointerdown", N), document.removeEventListener("keydown", A);
    };
  }, [l]);
  const T = async (N, A) => {
    const E = ++k.current;
    f(N), m(null);
    try {
      await A(), E === k.current && c(!1);
    } catch (w) {
      if (E !== k.current) return;
      m(w instanceof Error ? w.message : "The export did not finish."), c(!0);
    } finally {
      E === k.current && f(null);
    }
  }, D = (N) => T(N, () => t(N)), M = (N) => {
    a(N);
    try {
      localStorage.setItem(Ld, N);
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
            /* @__PURE__ */ u(U, { name: "download" }),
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
          children: /* @__PURE__ */ u(U, { name: "chevron-down" })
        }
      )
    ] }),
    l ? /* @__PURE__ */ y(
      Dd,
      {
        ref: v,
        anchor: g,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 overflow-hidden rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ y("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ u("span", { className: "mono-label text-muted", children: "File type" }),
            i != null ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: pn(i) }) : null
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
                Rd.map((N) => {
                  const A = d === N.format, E = s === N.format;
                  return /* @__PURE__ */ y(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: d !== null,
                      "aria-current": E || void 0,
                      onClick: () => M(N.format),
                      className: F(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        E && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ y("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ u("span", { className: "mono-value uppercase text-ink", children: N.format }),
                          E ? /* @__PURE__ */ u(U, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          A ? /* @__PURE__ */ y("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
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
          n ? /* @__PURE__ */ u("div", { className: "chrome border-t border-line-soft bg-raised px-3 py-2", children: /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: _v(n) }) }) : null
        ]
      }
    ) : null
  ] });
}
function w2({
  printers: e,
  current: t,
  defaultName: n,
  onPick: i,
  onAdd: r,
  onManage: o,
  triggerRef: s,
  onClose: a
}) {
  const l = V(null);
  return j(() => {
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
    Dd,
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
              className: F(
                "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
                d ? "text-ink" : "text-ink-soft hover:text-ink"
              ),
              children: [
                /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: d ? /* @__PURE__ */ u(U, { name: "check" }) : null }),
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
              /* @__PURE__ */ u("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ u(U, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function Js({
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
const Wv = (e) => e && e.length === 3 ? e.map((t) => Math.round(t)).join(" × ") : "";
function k2({
  catalogue: e,
  owned: t,
  busy: n,
  error: i,
  onAdd: r,
  onClose: o
}) {
  const [s, a] = B(""), [l, c] = B(null), d = ce(() => new Set(t), [t]);
  j(() => {
    const h = (m) => {
      m.key === "Escape" && o();
    };
    return window.addEventListener("keydown", h), () => window.removeEventListener("keydown", h);
  }, [o]);
  const f = ce(() => {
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
              Js,
              {
                label: "Add a printer",
                inset: 16,
                trailing: /* @__PURE__ */ u(Hs, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ y("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ u("p", { className: "text-[13.5px] leading-[18px] text-ink-soft", children: "Pick the machine on your bench. Checks use its bed size; the slicer brings its own profile." }),
              /* @__PURE__ */ y("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
                /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(U, { name: "search" }) }),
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
                    className: F(
                      "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left transition-colors focus-visible:outline-none",
                      p ? "cursor-default text-faint" : g ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                    ),
                    children: [
                      /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: g ? /* @__PURE__ */ u(U, { name: "check" }) : null }),
                      /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: m.label }),
                      /* @__PURE__ */ u("span", { className: "shrink-0 font-mono text-[10px] leading-4 tracking-[0.08em] text-muted tabular-nums", children: p ? "On your bench" : Wv(m.bed) })
                    ]
                  },
                  m.name
                );
              })
            ] }, h.brand)) }),
            i ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: i }) : null,
            /* @__PURE__ */ y("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
              /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: "Not listed? Pick the one with the closest bed size. That is all the checks use." }),
              /* @__PURE__ */ u(Me, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
              /* @__PURE__ */ u(
                Me,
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
const Hv = "" + new URL("nurb-lockup.svg", import.meta.url).href, Gv = "" + new URL("nurb-mark-16.svg", import.meta.url).href, Kv = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, qv = "" + new URL("nurb-mark-small.svg", import.meta.url).href, Yv = "" + new URL("favicon.svg", import.meta.url).href, Xv = "" + new URL("auth-plane.svg", import.meta.url).href, Qv = "" + new URL("ghost-bracket.svg", import.meta.url).href, Zv = "" + new URL("404-squiggle.svg", import.meta.url).href, Vd = { lockup: Hv, mark: Gv, markOutline: Kv, markSmall: qv, favicon: Yv, authPlane: Xv, ghostBracket: Qv, squiggle: Zv }, Fd = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), Jt = 240, _n = 148;
function at(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function Id({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((w) => w > 0) ? e : null, r = i ?? [1, 1, 1], o = Math.max(...r), [s, a, l] = r.map((w) => w / o), c = [
    at(0, 0, 0),
    at(s, 0, 0),
    at(s, a, 0),
    at(0, a, 0),
    at(0, 0, l),
    at(s, 0, l),
    at(s, a, l),
    at(0, a, l)
  ], d = c.map((w) => w[0]), f = c.map((w) => w[1]), h = Math.min(...d), m = Math.max(...d), p = Math.min(...f), g = Math.max(...f), x = Math.min((Jt - 60) / (m - h), (_n - 40) / (g - p)), v = Jt / 2 - (h + m) / 2 * x, k = _n / 2 - (p + g) / 2 * x, b = (w) => `${(c[w][0] * x + v).toFixed(1)},${(c[w][1] * x + k).toFixed(1)}`, T = `${b(4)} ${b(5)} ${b(6)} ${b(7)}`, D = `${b(3)} ${b(2)} ${b(6)} ${b(7)}`, M = `${b(1)} ${b(2)} ${b(6)} ${b(5)}`, N = Jt / 2, A = Math.max(...c.map((w) => w[1])) * x + k + 6, E = (m - h) * x / 2 + 8;
  return t || !i ? /* @__PURE__ */ u("svg", { viewBox: `0 0 ${Jt} ${_n}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ y("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ u("polygon", { points: T }),
    /* @__PURE__ */ u("polygon", { points: D }),
    /* @__PURE__ */ u("polygon", { points: M })
  ] }) }) : /* @__PURE__ */ y("svg", { viewBox: `0 0 ${Jt} ${_n}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ u("ellipse", { cx: N, cy: A, rx: E, ry: E * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ y("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("polygon", { points: T, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ u("polygon", { points: D, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ u("polygon", { points: M, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const Jv = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', ew = Jv.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function T2({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-9 w-[130px]" }[e], i = /* @__PURE__ */ u(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: ew }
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
const tw = ie.out, nw = { duration: 0 }, iw = typeof window > "u" ? j : Gt;
function rw({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = V(null), [r, o] = B({ status: "loading", instant: !1 }), s = V(t);
  s.current = t;
  const a = V(n);
  return a.current = n, iw(() => {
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
function sw({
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
  const f = se() === !0, { ref: h, status: m, instant: p } = rw({ src: e, onReady: l, onError: c }), g = m === "ready", x = f || p, v = x ? nw : { duration: Y.arrive, ease: tw };
  return /* @__PURE__ */ y(
    "div",
    {
      "aria-busy": m === "loading",
      "data-status": m,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: F("relative w-full overflow-hidden rounded-[6px]", d),
      children: [
        /* @__PURE__ */ u(
          W.img,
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
            transition: v
          }
        ),
        m === "error" ? /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ u(U, { name: "image" }) }) : null
      ]
    }
  );
}
const wl = 3e4;
function ow(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = B(() => Date.now());
  return j(() => {
    if (!e || Number.isNaN(n)) return;
    const o = n + wl - Date.now();
    if (o <= 0) return;
    const s = setTimeout(() => r(Date.now()), o);
    return () => clearTimeout(s);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < wl : !1;
}
function N2({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const o = u1(e.bbox), s = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Ru(e.builtAt), l = e.status === "failed", c = e.status === "building", d = e.status === "draft", f = ow(c, e.buildingSince), h = Sd(), m = Ol(), p = e.thumbnailUrl && m ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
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
                sw,
                {
                  src: p,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ u(Id, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
          Zs,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ y("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ u(aw, { name: e.name, onDone: (g) => r?.(g) }) : /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ u("span", { className: "text-warn", children: /* @__PURE__ */ u(U, { name: "warning" }) }) : c ? /* @__PURE__ */ u(
              "span",
              {
                "data-build": f ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${f ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "built" ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(U, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ u("p", { className: "mono-caption truncate text-muted normal-case [letter-spacing:0.08em]", children: [o ? `${o} mm` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ y("div", { className: "mono-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted [letter-spacing:0.08em]", children: [
          d ? /* @__PURE__ */ y("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ u("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ u("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : s ?? (d ? "" : pn(e.revision)) })
        ] })
      ]
    }
  );
}
function aw({ name: e, onDone: t }) {
  const [n, i] = B(e), r = V(!1), o = (s) => {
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
function S2({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = Sd(), r = Ol(), o = Ru(e.builtAt), s = e.pictures.slice(0, 4);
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
          className: F(
            "grid h-[148px] gap-px overflow-hidden rounded-t-[6px] border-b border-line-soft bg-line-soft",
            s.length > 1 ? "grid-cols-2" : "grid-cols-1",
            s.length > 2 ? "grid-rows-2" : "grid-rows-1"
          ),
          children: s.length === 0 ? /* @__PURE__ */ u("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ u(U, { name: "folder" }) }) : (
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
            ) : /* @__PURE__ */ u(Id, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
        Zs,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ y("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(U, { name: "folder" }) }),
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
function A2({
  caption: e = "Describe a part and it builds here, live.",
  firstRun: t = !1,
  primary: n,
  secondary: i,
  children: r
}) {
  return /* @__PURE__ */ y("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    r ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", style: Fd(Vd.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ y("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: "Empty shelf. What’s rattling around your bench?" }),
      /* @__PURE__ */ u("p", { className: "mono-caption text-on-stage-muted [letter-spacing:0.11em]", children: e }),
      t ? /* @__PURE__ */ u("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    n || i ? /* @__PURE__ */ y("div", { className: "flex flex-col items-center gap-3", children: [
      n ? /* @__PURE__ */ u(Me, { variant: "accent", size: "lg", icon: n.icon, onClick: n.onClick, children: n.label }) : null,
      i ? /* @__PURE__ */ u(Me, { variant: "outline", size: "md", icon: i.icon, onClick: i.onClick, disabled: i.disabled, children: i.label }) : null
    ] }) : null,
    r
  ] });
}
function C2({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ y("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: Fd(Vd.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ y("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "mono-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
function M2({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: o }) {
  return /* @__PURE__ */ y(
    "div",
    {
      className: F("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
      style: r == null ? i : { ...i, paddingTop: r },
      ...o ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        /* @__PURE__ */ u("div", { className: "flex min-h-0 flex-1 gap-4", children: t })
      ]
    }
  );
}
function lw({
  children: e,
  className: t,
  onContextMenu: n
}) {
  return /* @__PURE__ */ u(
    "div",
    {
      onContextMenu: n,
      className: F("relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden", t),
      children: e
    }
  );
}
function P2({ children: e, className: t }) {
  return /* @__PURE__ */ u(lw, { className: F("items-center justify-center", t), children: e });
}
const kl = { insert: "#B5893B", screw: "#5A5E66", nut: "#5A5E66", magnet: "#5A5E66", weight: "#5A5E66", nfc_tag: "#5A5E66", bumper: "#5A5E66", zip_tie: "#5A5E66", oring: "#5A5E66", board: "#78818D", wall_screw: "#5A5E66", strip: "#5A5E66", bearing: "#5A5E66", pin: "#5A5E66", lamp_socket: "#5A5E66", bulb: "#E8C77A", lamp_puck: "#5A5E66" }, cw = /* @__PURE__ */ new Set(["screw", "insert", "nut", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function uw(e, t) {
  return cw.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
function E2({ items: e, saved: t, onManage: n }) {
  return /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((i) => {
      const r = !!t?.length && !uw(i, t);
      return /* @__PURE__ */ y("li", { className: "flex items-start gap-2 border-t border-line-soft px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ u(
          "span",
          {
            className: "size-2 rounded-full",
            style: i.kind === "oring" ? { border: `2px solid ${kl.oring}` } : { backgroundColor: kl[i.kind] }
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
function D2(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const o = t.get(r.name), s = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, o ? { ...o, count: o.count + r.count } : { ...r, note: s ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => n[i.kind] - n[r.kind] || i.name.localeCompare(r.name));
}
function R2({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ y(
    "header",
    {
      className: "panel chrome flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        t,
        i,
        n ? /* @__PURE__ */ y(q, { children: [
          /* @__PURE__ */ u("div", { className: "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function L2() {
  return /* @__PURE__ */ u("div", { className: "h-full w-px bg-line" });
}
function dw({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: F("flex h-full items-center px-4", t), children: e });
}
function V2({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ u(dw, { className: n, children: /* @__PURE__ */ y("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ u("span", { className: "mono-label text-[9px] leading-[10px] text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: t })
  ] }) });
}
function F2({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: F("flex h-full items-center gap-1 px-3", t), children: e });
}
function I2({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: o }) {
  return /* @__PURE__ */ y("section", { className: "panel flex w-[372px] shrink-0 flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ u("div", { ...o ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ u(
      Js,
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
function fw(e) {
  const t = Math.max(0, Math.round(e / 60));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function tr({ value: e, unit: t }) {
  return /* @__PURE__ */ y("span", { className: "flex items-baseline gap-1", children: [
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t })
  ] });
}
function hw({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function O2({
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
  return /* @__PURE__ */ y("aside", { className: "panel flex w-[288px] shrink-0 flex-col overflow-hidden", children: [
    /* @__PURE__ */ u(Js, { label: "Parameters", inset: 16, trailing: t ?? e }),
    /* @__PURE__ */ y("div", { className: "flex min-h-0 flex-1 flex-col overflow-y-auto", children: [
      n && n.length > 0 ? /* @__PURE__ */ y(q, { children: [
        /* @__PURE__ */ u(hw, { children: "Set by the plan" }),
        /* @__PURE__ */ u("ul", { className: "flex flex-col gap-1.5 px-4 pb-1", children: n.map((d) => /* @__PURE__ */ y("li", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(U, { name: "lock" }) }),
          /* @__PURE__ */ u("span", { className: "mono-label truncate text-muted", children: We(d.name) }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          /* @__PURE__ */ u("span", { className: "mono-value text-right text-ink", children: d.value })
        ] }, d.name)) })
      ] }) : null,
      i
    ] }),
    /* @__PURE__ */ y("div", { className: "min-h-0 overflow-y-auto border-t border-line bg-ground", children: [
      r ? /* @__PURE__ */ y("div", { className: "chrome flex items-center justify-between px-4 py-2.5", children: [
        /* @__PURE__ */ u(tr, { value: r.grams == null ? "-" : String(Math.round(r.grams)), unit: "g" }),
        /* @__PURE__ */ u(tr, { value: r.seconds == null ? "-" : fw(r.seconds), unit: "hr" }),
        /* @__PURE__ */ u(tr, { value: r.heightMm == null ? "-" : String(Math.round(r.heightMm)), unit: "mm" })
      ] }) : null,
      /* @__PURE__ */ u("div", { className: "h-px bg-line-soft" }),
      c > 0 && !a ? /* @__PURE__ */ y("div", { className: "flex items-center gap-2 px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: s > 0 ? "text-fail" : "text-warn", children: /* @__PURE__ */ u(U, { name: s > 0 ? "xmark" : "warning" }) }),
        /* @__PURE__ */ y("span", { className: "mono-label text-ink", children: [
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
const pw = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, mw = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function B2({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: o }) {
  const s = pw[n];
  return /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ y(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-8 w-full items-center gap-2 px-4 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          s ? /* @__PURE__ */ u("span", { className: F("shrink-0", mw[n]), children: /* @__PURE__ */ u(U, { name: s }) }) : null,
          /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          t ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t }) : null,
          /* @__PURE__ */ u("span", { className: F("shrink-0 text-muted transition-transform", i && "rotate-180"), children: /* @__PURE__ */ u(U, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u("div", { hidden: !i, className: "max-h-48 overflow-y-auto border-t border-line-soft", children: o })
  ] });
}
const Tl = ie.out;
function Od(e, t = 900) {
  const [n, i] = B({ direction: null, from: e, changeId: 0, flashing: !1 }), r = V(e), o = V(null);
  return j(() => {
    const s = r.current;
    Object.is(s, e) || (r.current = e, e - s !== 0 && (i((a) => ({
      direction: e > s ? "up" : "down",
      from: s,
      changeId: a.changeId + 1,
      flashing: !0
    })), o.current && clearTimeout(o.current), o.current = setTimeout(() => {
      o.current = null, i((a) => a.flashing ? { ...a, flashing: !1 } : a);
    }, t)));
  }, [e, t]), j(() => () => o.current ? clearTimeout(o.current) : void 0, []), n;
}
function $2({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: o, flashing: s, changeId: a } = Od(e, i), l = se(), c = t ? t(e) : String(e), [d, f] = B(c);
  j(() => {
    const p = setTimeout(() => f(c), 700);
    return () => clearTimeout(p);
  }, [c]);
  const h = { duration: l ? 0 : Y.settle, ease: Tl }, m = { duration: l ? 0 : Y.tick * 2, ease: Tl };
  return /* @__PURE__ */ y(
    "span",
    {
      "data-direction": s ? o : void 0,
      className: F(
        "mono-value relative inline-grid grid-flow-col items-center gap-1 rounded-[3px] px-1 py-px transition-colors",
        s ? o === "up" ? "text-pass" : "text-fail" : "text-ink",
        r
      ),
      children: [
        o ? /* @__PURE__ */ u(
          W.span,
          {
            "aria-hidden": !0,
            initial: { opacity: 0 },
            animate: { opacity: s ? 1 : 0 },
            transition: h,
            className: F(
              "pointer-events-none absolute inset-0 rounded-[3px]",
              o === "up" ? "bg-pass-wash" : "bg-fail-wash"
            )
          }
        ) : null,
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ u(be, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
          W.span,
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
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ u(be, { initial: !1, children: s && o ? /* @__PURE__ */ u(
          W.svg,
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
const gw = ie.out;
function j2({ findings: e, verdict: t, highlight: n, onHighlight: i }) {
  const r = se(), o = e.length, { direction: s, flashing: a } = Od(o), l = a && !r, c = s === "up", d = o > 0 ? `${o} ${o === 1 ? "finding" : "findings"} to fix.` : t === "none" ? "Nothing checked yet" : t === "fail" ? "The build stopped before the checks ran" : "Nothing to fix. Checks pass at these numbers.", f = /* @__PURE__ */ u(
    "p",
    {
      "aria-live": "polite",
      className: F(
        "mono-caption py-1 text-center transition-colors duration-(--duration-settle) ease-out-strong",
        l ? c ? "bg-fail-wash text-fail" : "bg-pass-wash text-pass" : "text-muted"
      ),
      children: d
    }
  );
  return o === 0 ? f : /* @__PURE__ */ y(q, { children: [
    f,
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((h, m) => (
      // Keyed by what the finding says, not by where it sits, so a rebuild that
      // changes nothing leaves the rows alone instead of replaying the entrance.
      /* @__PURE__ */ u(
        W.li,
        {
          initial: { opacity: 0, y: 4 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: r ? 0 : Y.settle, ease: gw, delay: r ? 0 : m * 0.06 },
          children: /* @__PURE__ */ y(
            "button",
            {
              type: "button",
              "aria-pressed": n === m,
              onMouseEnter: () => i?.(m),
              onClick: () => i?.(n === m ? null : m),
              className: F(
                "flex w-full items-start gap-2 px-4 py-2 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
                n === m && "bg-raised"
              ),
              children: [
                /* @__PURE__ */ u("span", { className: F("mt-0.5 shrink-0", h.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(U, { name: h.severity === "fail" ? "xmark" : "warning" }) }),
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
function z2({ asked: e, kept: t, placed: n, shown: i, onToggle: r }) {
  const o = e - t;
  return o <= 0 ? null : /* @__PURE__ */ y(
    "button",
    {
      type: "button",
      "aria-pressed": i,
      onClick: r,
      className: F(
        "flex w-full items-start gap-2 border-t border-line-soft px-4 py-2 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        i && "bg-raised"
      ),
      children: [
        /* @__PURE__ */ u("span", { className: F("mt-0.5 shrink-0", i ? "text-sharp" : "text-muted"), children: /* @__PURE__ */ u(U, { name: "eye" }) }),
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
const yw = ie.out;
function _2({
  open: e = !0,
  revision: t,
  shownRevision: n,
  error: i
}) {
  const r = se();
  return /* @__PURE__ */ u(be, { children: e ? /* @__PURE__ */ y(
    W.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: r ? 0 : Y.settle, ease: yw },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(U, { name: "warning" }) }),
        /* @__PURE__ */ y("span", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ y("span", { className: "mono-label text-fail", children: [
            pn(t),
            " failed at these values"
          ] }),
          i ? /* @__PURE__ */ u("span", { className: "text-chat text-ink", children: i }) : null,
          n != null ? /* @__PURE__ */ y("span", { className: "text-chat text-ink-soft", children: [
            "Showing ",
            pn(n).toLowerCase(),
            ", the last one that built."
          ] }) : null
        ] })
      ]
    }
  ) : null });
}
function U2({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "panel chrome absolute top-4 left-4 flex h-7 items-center gap-2 rounded-full px-3", children: [
    /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e })
  ] });
}
const xw = ie.out;
function W2({ open: e, expected: t }) {
  return /* @__PURE__ */ u(be, { children: e ? /* @__PURE__ */ u(bw, { expected: t ?? null }, "building") : null });
}
function bw({ expected: e }) {
  const t = se(), [n] = B(() => performance.now()), [i, r] = B(0), [o, s] = B(!1);
  return j(() => {
    const a = setInterval(() => r((performance.now() - n) / 1e3), 100), l = requestAnimationFrame(() => s(!0));
    return () => {
      clearInterval(a), cancelAnimationFrame(l);
    };
  }, [n]), /* @__PURE__ */ y(
    W.div,
    {
      role: "status",
      initial: { opacity: 0, y: t ? 0 : -6 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: t ? 0 : -6 },
      transition: { duration: Y.settle, ease: xw },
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
        /* @__PURE__ */ u("span", { className: "mono-label w-9 text-right whitespace-nowrap text-muted tabular-nums", children: Cn(i) }),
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
const vw = ie.out;
function H2({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const o = se() === !0, s = o ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ y(
    W.div,
    {
      ...s,
      transition: { duration: o ? 0 : Y.settle, ease: vw },
      className: F("panel flex w-[260px] flex-col gap-2 p-4", r),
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
          t || !n ? null : /* @__PURE__ */ u(Me, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ u(Me, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const ww = ie.out, Nl = [100, 93, 97, 88, 95, 91];
function kw(e, t) {
  return t > 1 && e === t - 1 ? 62 : Nl[(e * 7 + 3) % Nl.length];
}
function Tw({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = B(!1), o = V(0);
  return j(() => {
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
function G2({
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
  const { showSkeleton: c } = Tw({ loading: e, delay: o, minVisible: s }), d = se(), f = V(null), h = V(null), [m, p] = B(!1), g = r ?? n * i, x = { duration: d ? 0 : Y.settle, ease: ww };
  return j(() => {
    const v = f.current;
    if (!v || typeof ResizeObserver > "u") return;
    const k = () => p(v.scrollHeight - v.clientHeight > 1);
    k();
    const b = new ResizeObserver(k);
    return b.observe(v), h.current && b.observe(h.current), () => b.disconnect();
  }, []), /* @__PURE__ */ y(
    "div",
    {
      ref: f,
      "aria-busy": e,
      "aria-label": a,
      tabIndex: m ? 0 : void 0,
      style: { height: g },
      className: F("relative grid overflow-y-auto overscroll-contain text-ink-soft", l),
      children: [
        /* @__PURE__ */ u(
          W.div,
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
        /* @__PURE__ */ u(be, { initial: !1, children: c ? /* @__PURE__ */ u(
          W.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: x,
            children: Array.from({ length: n }, (v, k) => /* @__PURE__ */ u("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ u("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${kw(k, n)}%` } }) }, k))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ u("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const Sl = ie.out, Al = 0.35, Nw = 2200;
function K2({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: o = "Complete",
  className: s
}) {
  const a = se(), l = Le(), [c, d] = B(0), f = e === null;
  j(() => {
    if (!f || a) return;
    const b = performance.now();
    let T = requestAnimationFrame(function D() {
      const M = Al * (1 - Math.exp(-(performance.now() - b) / Nw));
      d((N) => Math.max(N, M)), Al - M > 2e-3 && (T = requestAnimationFrame(D));
    });
    return () => cancelAnimationFrame(T);
  }, [f, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), m = Math.max(f ? c : 0, h), p = n ? Math.round(m * n) / n : m, g = Math.round(p * 100), x = !f && p >= 1, v = f ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${g}%` }, k = { duration: a ? 0 : Y.settle, ease: Sl };
  return /* @__PURE__ */ y("div", { className: F("w-full", s), children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ u("span", { id: l, className: "mono-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ y("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ u(
          W.span,
          {
            className: "mono-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: f ? 1 : 0 },
            transition: k,
            children: r
          }
        ),
        /* @__PURE__ */ y(
          W.span,
          {
            className: "mono-value col-start-1 row-start-1 whitespace-nowrap text-ink",
            initial: !1,
            animate: { opacity: f ? 0 : 1 },
            transition: k,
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
        children: n ? /* @__PURE__ */ u("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (b, T) => /* @__PURE__ */ u(
          W.span,
          {
            "data-lit": T < Math.round(p * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: T < Math.round(p * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : Y.tick, ease: Sl }
          },
          T
        )) }) : /* @__PURE__ */ u(
          W.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: p },
            transition: k
          }
        )
      }
    ),
    /* @__PURE__ */ u("span", { "aria-live": "polite", className: "sr-only", children: x ? o : f ? r : "" })
  ] });
}
const nr = ie.out, Cl = { duration: 0 }, Ml = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function Sw({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, o] = B(t), s = e ?? r, a = V(n);
  a.current = n;
  const l = V(i);
  l.current = i;
  const c = ne((p) => {
    o(p), a.current?.(p);
  }, []), d = ne(() => c("folded"), [c]), f = ne(() => c("open"), [c]), h = ne(() => c(s === "open" ? "folded" : "open"), [c, s]), m = ne(() => {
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
function q2({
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
  const h = se() === !0, m = Le(), p = `${m}-body`, g = `${m}-title`, { state: x, open: v, dismissed: k, toggle: b, fold: T, dismiss: D } = Sw({
    state: s,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), M = !!(t || n || i), N = { duration: h ? 0 : Y.settle, ease: nr };
  return /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u(
      W.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: k ? 0 : "auto", opacity: k ? 0 : 1 },
        transition: N,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ y(
          "div",
          {
            role: "region",
            "aria-labelledby": g,
            className: F("rounded-[12px] border", Ml[r].surface, f),
            children: [
              /* @__PURE__ */ y("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: F("flex shrink-0", Ml[r].mark), children: /* @__PURE__ */ u(U, { name: r === "neutral" ? "box" : "warning" }) }),
                M ? /* @__PURE__ */ y(
                  "button",
                  {
                    type: "button",
                    onClick: b,
                    onKeyDown: (A) => {
                      A.key !== "Escape" || !v || (A.stopPropagation(), T());
                    },
                    "aria-expanded": v,
                    "aria-controls": p,
                    className: "chrome group flex min-w-0 flex-1 items-center gap-2 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    children: [
                      /* @__PURE__ */ u("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ u(
                        W.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: v ? 180 : 0 },
                          transition: h ? Cl : { duration: Y.tick, ease: nr },
                          children: /* @__PURE__ */ u(U, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ u("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                o ? /* @__PURE__ */ u(Hs, { icon: "xmark", label: d, onClick: D }) : null
              ] }),
              M ? /* @__PURE__ */ u(
                W.div,
                {
                  id: p,
                  inert: !v,
                  initial: !1,
                  animate: { height: v ? "auto" : 0, opacity: v ? 1 : 0 },
                  transition: h ? Cl : { height: N, opacity: { duration: Y.tick, ease: nr, delay: v ? 0.05 : 0 } },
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
const Aw = ie.out, zr = { duration: 0 }, Cw = { duration: Y.coast, ease: "linear", repeat: 1 / 0 };
function Y2({ linger: e = 2e3 } = {}) {
  const [t, n] = B(null), i = V(0), r = V(null), o = ne(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), s = ne(
    (f) => {
      o(), i.current += 1;
      const h = `activity-${i.current}`;
      return n({ ...f, id: h, tone: "working" }), h;
    },
    [o]
  ), a = ne((f) => {
    n((h) => h && { ...h, ...f });
  }, []), l = ne(() => {
    o(), n(null);
  }, [o]), c = ne(
    (f) => {
      n((h) => h && { ...h, ...f, tone: "done" }), o(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [o, e]
  ), d = ne(
    (f) => {
      o(), n((h) => h && { ...h, ...f, tone: "fail" });
    },
    [o]
  );
  return j(() => o, [o]), { activity: t, start: s, update: a, succeed: c, fail: d, dismiss: l };
}
function X2({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = se() === !0, [o, s] = B(""), a = V(/* @__PURE__ */ new Set()), l = e?.tone ?? "working";
  return j(() => {
    if (!e) return;
    const c = `${e.id}:${l}`;
    a.current.has(c) || (a.current.add(c), s(
      l === "working" ? `${e.title} started.` : l === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, l]), /* @__PURE__ */ y("div", { role: "region", "aria-label": n, className: F("pointer-events-none flex justify-center", i), children: [
    /* @__PURE__ */ u(be, { initial: !1, mode: "wait", children: e ? /* @__PURE__ */ y(
      W.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: r ? { opacity: 0, transition: zr } : { opacity: 0, y: -8, scale: 0.97 },
        transition: r ? zr : { duration: Y.settle, ease: Aw },
        style: { transformOrigin: "50% 0%" },
        className: F(
          "pointer-events-auto flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          l === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ u(Mw, { tone: l, reduced: r }),
          /* @__PURE__ */ y("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ u("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: e.title }),
            e.detail ? /* @__PURE__ */ u(
              "span",
              {
                className: F(
                  "block",
                  l === "fail" ? "text-[12px] leading-4 break-words text-ink-soft select-text" : "mono-caption truncate text-muted"
                ),
                children: e.detail
              }
            ) : null
          ] }),
          t && l !== "working" ? /* @__PURE__ */ u(Hs, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      e.id
    ) : null }),
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o })
  ] });
}
function Mw({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ u(U, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ u(U, { name: "warning" }) }) : /* @__PURE__ */ u(
    W.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? zr : Cw,
      children: /* @__PURE__ */ u(U, { name: "loader" })
    }
  );
}
const Pw = ie.out, Pl = { duration: 0 }, Ew = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function Q2({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = Ew,
  className: r
}) {
  const o = se() === !0, [s, a] = B(0);
  j(() => {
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
      className: F(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ u(be, { initial: !1, children: e > 0 ? /* @__PURE__ */ y(
          W.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: o ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: o ? { opacity: 0, transition: Pl } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: o ? Pl : { duration: Y.settle, ease: Pw },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { "aria-hidden": "true", className: F("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ u(U, { name: "arrow-up" }) }),
              /* @__PURE__ */ u("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: s > 0 ? i(s) : "" })
      ]
    }
  );
}
const Bd = ie.out, Rt = { duration: 0 };
function Dw({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), o = r.find((a) => a.status === "active"), s = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : o ? `${o.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: s };
}
function Rw({ reduced: e }) {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "11", height: "11", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u(
    W.polyline,
    {
      points: "216 72 104 184 48 128",
      stroke: "currentColor",
      strokeWidth: "26",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: e ? 0 : Y.settle, ease: Bd }
    }
  ) });
}
function Lw() {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function Vw({ reduced: e }) {
  return /* @__PURE__ */ y(
    W.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? Rt : { duration: Y.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ u("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ u("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const Fw = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function Z2({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: o, complete: s, sentence: a } = Dw({ steps: e, current: t, failed: n }), l = se() === !0, [c, d] = B("");
  j(() => {
    if (!a) return;
    const h = setTimeout(() => d(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const f = { duration: l ? 0 : Y.settle, ease: Bd };
  return /* @__PURE__ */ y("div", { className: F("w-full", r), children: [
    /* @__PURE__ */ u("ol", { "aria-label": i, className: "space-y-0.5", children: o.map((h) => /* @__PURE__ */ y(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ u("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ u(be, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ u(
            W.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Rt },
              transition: f,
              children: /* @__PURE__ */ u(Rw, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ u(
            W.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Rt },
              transition: f,
              children: /* @__PURE__ */ u(Lw, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ u(
            W.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Rt },
              transition: f,
              children: /* @__PURE__ */ u(Vw, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ u(
            W.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Rt },
              transition: Rt
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ u("span", { className: F("mono-id min-w-0 flex-1 truncate transition-colors", Fw[h.status]), children: h.label }),
          h.meta ? /* @__PURE__ */ u(
            "span",
            {
              "aria-hidden": h.status !== "done",
              className: F(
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
const Iw = ie.out, $d = /-?\d*\.?\d+/g, Ow = "12", Bw = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function $w(e) {
  const t = e.match($d);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function jw(e, t) {
  const n = e.reduce((r, o) => Math.max(r, o.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, o) => {
    const s = i[o], a = e.find((c) => c[o] !== void 0)?.[o] ?? "", l = s ?? a.replace($d, Ow);
    return { key: o, d: l, visible: !$w(l) };
  });
}
function J2({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: o
}) {
  const s = Bw[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = ce(() => jw(s, a), [s, a]), d = se() ? { duration: 0 } : { duration: Y.settle, ease: Iw };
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
        W.path,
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
const jd = ie.out;
function zw({ value: e }) {
  const t = se() === !0;
  return /* @__PURE__ */ u("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ u(be, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
    W.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : Y.tick, ease: jd },
      children: e
    },
    e
  ) }) });
}
function ek({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = B(0), o = V(!1), s = e.length;
  j(() => {
    if (s === 0) {
      o.current = !1, r(0);
      return;
    }
    o.current || (o.current = !0, ct("scan"));
  }, [s]);
  const a = Bs(!0), l = e[0];
  if (!l) return null;
  const c = i + s, d = Math.min(i + 1, c), f = (h) => {
    r((m) => m + 1), t(l.id, h);
  };
  return /* @__PURE__ */ y("div", { className: F("flex flex-col gap-2.5 rounded-[6px] bg-raised p-3", n), children: [
    c > 1 ? /* @__PURE__ */ y("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ y("span", { "aria-hidden": "true", className: "mono-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ u(zw, { value: d }),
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
    /* @__PURE__ */ u(W.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: a.ref, children: /* @__PURE__ */ u(be, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ y(
      W.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: Y.settle, ease: jd },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ u("p", { className: "mono-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((h) => /* @__PURE__ */ u(Me, { variant: h.variant ?? "outline", onClick: () => f(h.id), children: h.label }, h.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const _w = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function Uw(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const o = e[r];
    o === "(" || o === "[" || o === "{" ? n++ : o === ")" || o === "]" || o === "}" ? n-- : o === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function El(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(_w);
  if (!n) return t;
  for (const i of Uw(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const o = i.slice(0, r).split(":")[0].trim(), s = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(o) || !s || t.set(o, s);
  }
  return t;
}
function Ww(e, t) {
  const n = El(e), i = El(t), r = [];
  for (const [o, s] of i) {
    const a = n.get(o);
    a === void 0 ? r.push(`added ${o}`) : a !== s && r.push(`${o} ${a} to ${s}`);
  }
  for (const o of n.keys())
    i.has(o) || r.push(`removed ${o}`);
  return r;
}
function Hw(e, t) {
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
function Gw(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const Dl = 12;
function tk({ input: e, className: t }) {
  const [n, i] = B(null), [r, o] = B(!1), s = Bs(n !== null), a = Gw(e), l = a?.before !== void 0 ? Ww(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], d = Hw(a.before ?? "", a.after), f = r ? d : d.slice(0, Dl);
  return /* @__PURE__ */ y("div", { className: F("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1", children: c.map((h) => /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-expanded": n === h,
        onClick: () => i((m) => m === h ? null : h),
        className: F(
          "mono-caption rounded-[3px] bg-raised px-1.5 py-0.5 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          n === h && "text-ink"
        ),
        children: h
      },
      h
    )) }),
    /* @__PURE__ */ u(W.div, { style: s.style, animate: s.animate, transition: s.transition, onAnimationComplete: s.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: s.ref, children: n !== null && d.length > 0 ? /* @__PURE__ */ y("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      f.map((h, m) => /* @__PURE__ */ y(
        "span",
        {
          className: F(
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
      !r && d.length > Dl ? /* @__PURE__ */ u(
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
const zd = ie.out;
function nk({ active: e, label: t = "Drop the photo here" }) {
  const n = se() === !0;
  return /* @__PURE__ */ u(be, { initial: !1, children: e ? /* @__PURE__ */ u(
    W.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : Y.tick, ease: zd },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ u("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function ik({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, o] = B(0), s = se() === !0;
  return j(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => o((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: F("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ u(be, { initial: !1, children: /* @__PURE__ */ u(
    W.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: s ? 0 : Y.settle, ease: zd },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
export {
  Yx as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  k2 as AddPrinterDialog,
  ek as ApprovalCard,
  d2 as AssistantMarkdown,
  sw as BlurUpImage,
  u2 as BuildCard,
  _2 as BuildFailedBanner,
  Me as Button,
  I2 as ChatPanel,
  q2 as CollapsibleBanner,
  Mv as ConfirmDialog,
  ik as CyclingPlaceholder,
  lv as DetentMarks,
  nk as DropHint,
  tk as EditChips,
  C2 as EmptyProject,
  A2 as EmptyShelf,
  v2 as ExportMenu,
  j2 as FindingsList,
  Dd as Floating,
  R2 as FloatingHeader,
  E2 as HardwareList,
  dw as HeaderCell,
  L2 as HeaderDivider,
  F2 as HeaderIcons,
  V2 as HeaderStack,
  Av as HoldToConfirm,
  U as Icon,
  Hs as IconButton,
  J2 as IconMorph,
  Id as IsoBox,
  X2 as LiveActivity,
  ov as LoadingButton,
  T2 as Lockup,
  h2 as MeasurementCard,
  Zs as Menu,
  Q2 as NewItemsPill,
  Js as PanelStrip,
  O2 as ParamRail,
  pl as ParamSlider,
  b2 as ParamsPanel,
  N2 as PartCard,
  w2 as PrinterMenu,
  K2 as ProgressBar,
  S2 as ProjectCard,
  B2 as RailDisclosure,
  Ka as SegmentedControl,
  z2 as SharpEdges,
  m2 as SizeCard,
  G2 as SkeletonSwap,
  f2 as SpecCard,
  M2 as Stage,
  W2 as StageBuilding,
  lw as StageColumn,
  P2 as StageEmpty,
  U2 as StageNotice,
  Z2 as TaskSteps,
  Fu as ToolStepCard,
  x1 as ToolStepGroup,
  H2 as UpdateCard,
  $2 as ValueFlash,
  y2 as VariantPicker,
  g2 as ViewerIsland,
  fi as adjustable,
  p2 as askedSizes,
  Wv as bedLine,
  Vd as brand,
  Hw as changedLines,
  eb as changedSize,
  Du as clock,
  ct as cue,
  x2 as currentVariant,
  Ed as decimals,
  Ww as diffDefaults,
  Vv as dirtyValues,
  Y as duration,
  ie as ease,
  Cn as elapsedLabel,
  u1 as formatBbox,
  c2 as initials,
  Il as isDark,
  El as keywordDefaults,
  Pd as rangeFor,
  t2 as readSoundPrefs,
  Pf as readThemeChoice,
  Ru as relativeTime,
  pn as rev,
  n2 as setSoundEnabled,
  i2 as setSoundVolume,
  r2 as setThemeChoice,
  Rv as sliderRange,
  Gw as sourceEdit,
  l2 as stackLabel,
  s2 as startTheme,
  Wt as tidy,
  D2 as totalHardware,
  rv as useAsyncAction,
  Bs as useAutoHeight,
  rw as useBlurUpImage,
  Sw as useCollapsibleBanner,
  Sd as useContextMenu,
  o2 as useCopyToClipboard,
  Sv as useHoldToConfirm,
  Ol as useIsDark,
  Y2 as useLiveActivity,
  Tw as useSkeletonSwap,
  av as useSliderDetents,
  Dw as useTaskSteps,
  Od as useValueFlash,
  We as words
};
