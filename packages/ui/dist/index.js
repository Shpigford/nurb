import * as wi from "react";
import { useSyncExternalStore as nf, useState as R, useRef as V, useEffect as z, useCallback as le, createContext as Qt, useLayoutEffect as Zt, useId as Le, useContext as ye, useInsertionEffect as is, useMemo as pe, Children as rf, isValidElement as sf, Fragment as rs, createElement as of, forwardRef as ss, Component as af } from "react";
import { jsx as u, jsxs as g, Fragment as X } from "react/jsx-runtime";
import I from "clsx";
import lf from "react-markdown";
import { Vector3 as se, DirectionalLight as cf, HemisphereLight as uf, Mesh as Ke, PlaneGeometry as df, MeshStandardMaterial as os, ReplaceStencilOp as Ii, NotEqualStencilFunc as ff, DoubleSide as as, Group as qt, LineSegments as St, EdgesGeometry as mr, LineBasicMaterial as He, MeshBasicMaterial as dt, GreaterDepth as hf, BufferGeometry as Sn, BufferAttribute as Cn, SphereGeometry as ls, Box3 as Kt, Quaternion as xo, Frustum as mf, Matrix4 as pf, IncrementWrapStencilOp as Oi, BackSide as gf, AlwaysStencilFunc as xf, DecrementWrapStencilOp as $i, FrontSide as yf, BoxGeometry as bf, Scene as vf, Color as yo, PerspectiveCamera as wf, Plane as kf, WebGLRenderer as Nf, Raycaster as Tf, Vector2 as Sf, Sphere as Cf } from "three";
import { OrbitControls as Af } from "three/addons/controls/OrbitControls.js";
import { createPortal as Gl } from "react-dom";
import { GLTFLoader as bo } from "three/addons/loaders/GLTFLoader.js";
const ql = {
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
function Mf(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(ql, e);
}
const cs = 0.05, Pf = 0.05, Ef = 1e-3, Df = 4;
function Rf(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const s = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + s);
  }
  const o = e.createGain();
  o.gain.setValueAtTime(1e-4, i), o.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), o.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(o).connect(t), r.start(i), r.stop(i + n.attack + n.decay + cs);
}
function Lf(e, t, n, i) {
  const r = n.attack + n.decay + cs, o = Math.max(1, Math.floor(r * e.sampleRate)), s = e.createBuffer(1, o, e.sampleRate), a = s.getChannelData(0);
  for (let f = 0; f < o; f++)
    a[f] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = s;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const d = e.createGain();
  d.gain.setValueAtTime(1e-4, i), d.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), d.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(d).connect(t), l.start(i), l.stop(i + r);
}
function Vf(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const o = e.createBiquadFilter();
  o.type = "lowpass", o.frequency.value = i.lowpass;
  const s = e.createGain();
  s.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(o), o.connect(s), s.connect(r), o.connect(a), a.connect(n), [r, o, s, a];
}
function Ff(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + cs));
}
function If(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(Ef) / Math.log(e.feedback)));
}
let Bi = null;
function Of(e) {
  if (Bi)
    return Bi;
  const t = e.createGain();
  t.gain.value = Df;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), Bi = t, t;
}
function vo(e, t, n) {
  const i = e.currentTime, r = Of(e), o = e.createGain();
  o.gain.value = t.masterGain * n, o.connect(r);
  const s = t.shimmer ? Vf(e, o, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? Rf(e, o, l, c) : Lf(e, o, l, c);
  }
  const a = (Ff(t) + If(t.shimmer) + Pf) * 1e3;
  setTimeout(() => {
    o.disconnect();
    for (const l of s)
      l.disconnect();
  }, a);
}
let On = null, pr = !0, gr = 1;
function Kl(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function $f(e) {
  typeof e == "boolean" && (pr = e);
}
function Bf(e) {
  gr = Kl(e, gr);
}
function jf() {
  if (On)
    return On;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    On = new e();
  } catch {
    return null;
  }
  return On;
}
function zf(e = "chime", t) {
  if (!pr || !Mf(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = gr * Kl(t?.volume, 1);
  if (n === 0)
    return;
  const i = jf();
  if (!i)
    return;
  const r = ql[e];
  if (i.state === "running")
    vo(i, r, n);
  else
    try {
      i.resume().then(() => {
        pr && i.state === "running" && vo(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const Wt = "nurb-sound-enabled", us = "nurb-sound-volume", wo = "nurb-completion-sound", ds = 0.6;
function bt(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function oi(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function fs(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : ds;
}
function m2() {
  const e = bt(wo);
  e !== null && (e === "off" && bt(Wt) === null && oi(Wt, "off"), oi(wo, null));
  const t = bt(Wt) !== "off", n = bt(us), i = n === null ? ds : fs(Number(n));
  return hs(t, i), { enabled: t, volume: i };
}
function p2(e) {
  oi(Wt, e ? null : "off"), hs(e, _f());
}
function g2(e) {
  const t = fs(e);
  oi(us, String(t)), hs(bt(Wt) !== "off", t);
}
function _f() {
  const e = bt(us);
  return e === null ? ds : fs(Number(e));
}
function hs(e, t) {
  try {
    $f(e), Bf(t);
  } catch {
  }
}
function ft(e, t) {
  if (!(typeof window > "u") && bt(Wt) !== "off")
    try {
      zf(e, t);
    } catch {
    }
}
const xr = "nurb-theme", Yl = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function Uf() {
  let e = null;
  try {
    e = localStorage.getItem(xr);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function yr() {
  const e = Uf(), t = e === "dark" || e === "system" && !!Yl?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function x2(e) {
  try {
    e === "system" ? localStorage.removeItem(xr) : localStorage.setItem(xr, e);
  } catch {
  }
  yr();
}
function y2() {
  yr(), Yl?.addEventListener("change", yr);
}
const Xl = () => document.documentElement.dataset.theme === "dark", Wf = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, Ql = () => nf(Wf, Xl, () => !1), Q = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, ae = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function b2({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = R("idle"), o = V(null);
  z(() => () => {
    o.current && clearTimeout(o.current);
  }, []);
  const s = le(
    (l) => {
      r(l), o.current && clearTimeout(o.current), o.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = le(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!Hf(l)) throw new Error("clipboard unavailable");
        ft("success"), t?.(l), s("copied");
      } catch (c) {
        ft("error"), n?.(c), s("error");
      }
    },
    [t, n, s]
  );
  return { status: i, copy: a };
}
function Hf(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const Gf = {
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
      children: Gf[e]
    }
  );
}
const ms = Qt({});
function An(e) {
  const t = V(null);
  return t.current === null && (t.current = e()), t.current;
}
const qf = typeof window < "u", pn = qf ? Zt : z, Mn = /* @__PURE__ */ Qt(null);
function ps(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function Ct(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const ze = (e, t, n) => n > t ? t : n < e ? e : n;
function br(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let Mt = () => {
}, Re = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (Mt = (e, t, n) => {
  !e && typeof console < "u" && console.warn(br(t, n));
}, Re = (e, t, n) => {
  if (!e)
    throw new Error(br(t, n));
});
const tt = {}, gs = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), xs = (e) => typeof e == "object" && e !== null, ys = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function Zl(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const je = /* @__NO_SIDE_EFFECTS__ */ (e) => e, Pn = (...e) => e.reduce((t, n) => (i) => n(t(i))), Yt = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class ai {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return ps(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    Ct(this.subscriptions, t);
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
const Me = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, Ee = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, Jl = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, ko = /* @__PURE__ */ new Set();
function ki(e, t, n) {
  e || ko.has(t) || (console.warn(br(t, n)), ko.add(t));
}
const Kf = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, ec = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, Yf = 1e-7, Xf = 12;
function Qf(e, t, n, i, r) {
  let o, s, a = 0;
  do
    s = t + (n - t) / 2, o = ec(s, i, r) - e, o > 0 ? n = s : t = s;
  while (Math.abs(o) > Yf && ++a < Xf);
  return s;
}
// @__NO_SIDE_EFFECTS__
function En(e, t, n, i) {
  if (e === t && n === i)
    return je;
  const r = (o) => Qf(o, 0, 1, e, n);
  return (o) => o === 0 || o === 1 ? o : ec(r(o), t, i);
}
const tc = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, bs = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), nc = /* @__PURE__ */ En(0.33, 1.53, 0.69, 0.99), vs = /* @__PURE__ */ bs(nc), ic = /* @__PURE__ */ tc(vs), rc = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * vs(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), ws = (e) => 1 - Math.sin(Math.acos(e)), sc = /* @__PURE__ */ bs(ws), oc = /* @__PURE__ */ tc(ws), Zf = /* @__PURE__ */ En(0.42, 0, 1, 1), Jf = /* @__PURE__ */ En(0, 0, 0.58, 1), ac = /* @__PURE__ */ En(0.42, 0, 0.58, 1), lc = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function cc(e, t) {
  return /* @__PURE__ */ lc(e) ? e[Kf(0, e.length, t)] : e;
}
const uc = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", No = {
  linear: je,
  easeIn: Zf,
  easeInOut: ac,
  easeOut: Jf,
  circIn: ws,
  circInOut: oc,
  circOut: sc,
  backIn: vs,
  backInOut: ic,
  backOut: nc,
  anticipate: rc
}, eh = (e) => typeof e == "string", To = (e) => {
  if (/* @__PURE__ */ uc(e)) {
    Re(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ En(t, n, i, r);
  } else if (eh(e))
    return Re(No[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), No[e];
  return e;
}, $n = [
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
function th(e) {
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
const nh = 40;
function dc(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, o = () => n = !0, s = $n.reduce((v, C) => (v[C] = th(o), v), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: d, update: f, preRender: h, render: m, postRender: p } = s, x = () => {
    const v = tt.useManualTiming, C = v ? r.timestamp : performance.now();
    n = !1, v || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(C - r.timestamp, nh), 1)), r.timestamp = C, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), d.process(r), f.process(r), h.process(r), m.process(r), p.process(r), r.isProcessing = !1, n && t && (i = !1, e(x));
  }, y = () => {
    n = !0, i = !0, r.isProcessing || e(x);
  };
  return { schedule: $n.reduce((v, C) => {
    const M = s[C];
    return v[C] = (P, A = !1, S = !1) => (n || y(), M.schedule(P, A, S)), v;
  }, {}), cancel: (v) => {
    for (let C = 0; C < $n.length; C++)
      s[$n[C]].cancel(v);
  }, state: r, steps: s };
}
const { schedule: te, cancel: nt, state: he, steps: ji } = /* @__PURE__ */ dc(typeof requestAnimationFrame < "u" ? requestAnimationFrame : je, !0);
let Qn;
function ih() {
  Qn = void 0;
}
const we = {
  now: () => (Qn === void 0 && we.set(he.isProcessing || tt.useManualTiming ? he.timestamp : performance.now()), Qn),
  set: (e) => {
    Qn = e, queueMicrotask(ih);
  }
}, Ht = (e) => Math.round(e * 1e5) / 1e5, fc = (e) => (t) => typeof t == "string" && t.startsWith(e), hc = /* @__PURE__ */ fc("--"), rh = /* @__PURE__ */ fc("var(--"), ks = (e) => rh(e) ? sh.test(e.split("/*")[0].trim()) : !1, sh = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function So(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const Jt = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, gn = {
  ...Jt,
  transform: (e) => ze(0, 1, e)
}, Bn = {
  ...Jt,
  default: 1
}, Ns = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function oh(e) {
  return e == null;
}
const ah = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, Ts = (e, t) => (n) => !!(typeof n == "string" && ah.test(n) && n.startsWith(e) || t && !oh(n) && Object.prototype.hasOwnProperty.call(n, t)), mc = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, o, s, a] = i.match(Ns);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(o),
    [n]: parseFloat(s),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, lh = (e) => ze(0, 255, e), zi = {
  ...Jt,
  transform: (e) => Math.round(lh(e))
}, vt = {
  test: /* @__PURE__ */ Ts("rgb", "red"),
  parse: /* @__PURE__ */ mc("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + zi.transform(e) + ", " + zi.transform(t) + ", " + zi.transform(n) + ", " + Ht(gn.transform(i)) + ")"
};
function ch(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const vr = {
  test: /* @__PURE__ */ Ts("#"),
  parse: ch,
  transform: vt.transform
}, Dn = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Ze = /* @__PURE__ */ Dn("deg"), Ge = /* @__PURE__ */ Dn("%"), j = /* @__PURE__ */ Dn("px"), uh = /* @__PURE__ */ Dn("vh"), dh = /* @__PURE__ */ Dn("vw"), Co = {
  ...Ge,
  parse: (e) => Ge.parse(e) / 100,
  transform: (e) => Ge.transform(e * 100)
}, Bt = {
  test: /* @__PURE__ */ Ts("hsl", "hue"),
  parse: /* @__PURE__ */ mc("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + Ge.transform(Ht(t)) + ", " + Ge.transform(Ht(n)) + ", " + Ht(gn.transform(i)) + ")"
}, me = {
  test: (e) => vt.test(e) || vr.test(e) || Bt.test(e),
  parse: (e) => vt.test(e) ? vt.parse(e) : Bt.test(e) ? Bt.parse(e) : vr.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? vt.transform(e) : Bt.transform(e),
  getAnimatableNone: (e) => {
    const t = me.parse(e);
    return t.alpha = 0, me.transform(t);
  }
}, fh = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, pc = /* @__PURE__ */ new RegExp(Ns.source), gc = /* @__PURE__ */ new RegExp(fh.source, "i");
function hh(e) {
  return isNaN(e) && typeof e == "string" && (pc.test(e) || gc.test(e));
}
const xc = "number", yc = "color", mh = "var", ph = "var(", Ao = "${}", gh = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function xh(e) {
  const t = e.toString();
  return pc.test(t) || gc.test(t);
}
function xn(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let o = 0;
  const a = t.replace(gh, (l) => (me.test(l) ? (i.color.push(o), r.push(yc), n.push(me.parse(l))) : l.startsWith(ph) ? (i.var.push(o), r.push(mh), n.push(l)) : (i.number.push(o), r.push(xc), n.push(parseFloat(l))), ++o, Ao)).split(Ao);
  return { values: n, split: a, indexes: i, types: r };
}
function yh(e) {
  return xn(e).values;
}
function bc({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let o = 0; o < n; o++)
      if (r += e[o], i[o] !== void 0) {
        const s = t[o];
        s === xc ? r += Ht(i[o]) : s === yc ? r += me.transform(i[o]) : r += i[o];
      }
    return r;
  };
}
function bh(e) {
  return bc(xn(e));
}
const vh = (e) => typeof e == "number" ? 0 : me.test(e) ? me.getAnimatableNone(e) : e, wh = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : vh(e);
function kh(e) {
  const t = xn(e);
  return bc(t)(t.values.map((i, r) => wh(i, t.split[r])));
}
const De = {
  test: hh,
  parse: yh,
  createTransformer: bh,
  getAnimatableNone: kh
};
function _i(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function Nh({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, o = 0, s = 0;
  if (!t)
    r = o = s = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = _i(l, a, e + 1 / 3), o = _i(l, a, e), s = _i(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(o * 255),
    blue: Math.round(s * 255),
    alpha: i
  };
}
function li(e, t) {
  return (n) => n > 0 ? t : e;
}
const oe = (e, t, n) => e + (t - e) * n, Ui = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, Th = [vr, vt, Bt], Sh = (e) => Th.find((t) => t.test(e));
function Mo(e) {
  const t = Sh(e);
  if (!t)
    return Mt(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === Bt && (n = Nh(n)), n;
}
const Po = (e, t) => {
  const n = Mo(e), i = Mo(t);
  if (!n || !i)
    return li(e, t);
  const r = { ...n };
  return (o) => (r.red = Ui(n.red, i.red, o), r.green = Ui(n.green, i.green, o), r.blue = Ui(n.blue, i.blue, o), r.alpha = oe(n.alpha, i.alpha, o), vt.transform(r));
}, wr = /* @__PURE__ */ new Set(["none", "hidden"]);
function Ch(e, t) {
  return wr.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function Ah(e, t) {
  return (n) => oe(e, t, n);
}
function Ss(e) {
  return typeof e == "number" ? Ah : typeof e == "string" ? ks(e) ? li : me.test(e) ? Po : Eh : Array.isArray(e) ? vc : typeof e == "object" ? me.test(e) ? Po : Mh : li;
}
function vc(e, t) {
  const n = [...e], i = n.length, r = e.map((o, s) => Ss(o)(o, t[s]));
  return (o) => {
    for (let s = 0; s < i; s++)
      n[s] = r[s](o);
    return n;
  };
}
function Mh(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = Ss(e[r])(e[r], t[r]));
  return (r) => {
    for (const o in i)
      n[o] = i[o](r);
    return n;
  };
}
function Ph(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const o = t.types[r], s = e.indexes[o][i[o]], a = e.values[s] ?? 0;
    n[r] = a, i[o]++;
  }
  return n;
}
const Eh = (e, t) => {
  const n = De.createTransformer(t), i = xn(e), r = xn(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? wr.has(e) && !r.values.length || wr.has(t) && !i.values.length ? Ch(e, t) : Pn(vc(Ph(i, r), r.values), n) : (Mt(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), li(e, t));
}, Eo = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function Dh(e, t) {
  const n = Eo.exec(e);
  if (!n)
    return;
  const i = Eo.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], o = parseFloat(n[1]), s = parseFloat(i[1]);
  return (a) => Ht(oe(o, s, a)) + r;
}
function Cs(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return oe(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = Dh(e, t);
    if (r)
      return r;
  }
  return Ss(e)(e, t);
}
const Rh = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => te.update(t, n),
    stop: () => nt(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => he.isProcessing ? he.timestamp : we.now()
  };
}, wc = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let o = 0; o < r; o++)
    i += Math.round(e(o / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, As = 2e4;
function Ms(e, t = 50, n = As, i) {
  let r = 0, o = e.next(r);
  for (; !o.done && r < n; )
    r += t, o = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function kc(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(Ms(i), As);
  return {
    type: "keyframes",
    ease: (o) => i.next(r * o).value / t,
    duration: /* @__PURE__ */ Ee(r)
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
function kr(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const Lh = 12;
function Vh(e, t, n) {
  let i = n;
  for (let r = 1; r < Lh; r++)
    i = i - e(i) / t(i);
  return i;
}
const Wi = 1e-3;
function Fh({ duration: e = ce.duration, bounce: t = ce.bounce, velocity: n = ce.velocity, mass: i = ce.mass }) {
  let r, o;
  Mt(e <= /* @__PURE__ */ Me(ce.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let s = 1 - t;
  s = ze(ce.minDamping, ce.maxDamping, s), e = ze(ce.minDuration, ce.maxDuration, /* @__PURE__ */ Ee(e)), s < 1 ? (r = (c) => {
    const d = c * s, f = d * e, h = d - n, m = kr(c, s), p = Math.exp(-f);
    return Wi - h / m * p;
  }, o = (c) => {
    const f = c * s * e, h = f * n + n, m = s * s * c * c * e, p = Math.exp(-f), x = kr(c * c, s);
    return (-r(c) + Wi > 0 ? -1 : 1) * ((h - m) * p) / x;
  }) : (r = (c) => {
    const d = Math.exp(-c * e), f = (c - n) * e + 1;
    return -Wi + d * f;
  }, o = (c) => {
    const d = Math.exp(-c * e), f = (n - c) * (e * e);
    return d * f;
  });
  const a = 5 / e, l = Vh(r, o, a);
  if (e = /* @__PURE__ */ Me(e), isNaN(l))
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
const Nc = ["duration", "bounce"], Tc = ["stiffness", "damping", "mass"];
function ci(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function Ih(e) {
  let t = {
    velocity: ce.velocity,
    stiffness: ce.stiffness,
    damping: ce.damping,
    mass: ce.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!ci(e, Tc) && ci(e, Nc))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, o = 2 * ze(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: ce.mass,
        stiffness: r,
        damping: o
      };
    } else {
      const n = Fh({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: ce.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function yn(e = ce.visualDuration, t = ce.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], o = { done: !1, value: i }, { stiffness: s, damping: a, mass: l, duration: c, velocity: d, isResolvedFromDuration: f } = Ih({
    ...n,
    velocity: -/* @__PURE__ */ Ee(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(s * l)), m = /* @__PURE__ */ Ee(Math.sqrt(s / l)), p = h * m, x = {
    target: r,
    delta: r - i,
    velocity: d || 0,
    restSpeed: 0,
    restDelta: 0
  }, y = () => {
    const A = Math.abs(x.delta) < 5;
    x.restSpeed = n.restSpeed || (A ? ce.restSpeed.granular : ce.restSpeed.default), x.restDelta = n.restDelta || (A ? ce.restDelta.granular : ce.restDelta.default);
  };
  y();
  let b, N, v;
  if (h < 1) {
    const A = kr(m, h), S = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    v = () => {
      S.A = (x.velocity + p * x.delta) / A, S.sinC = p * S.A + x.delta * A, S.cosC = p * x.delta - S.A * A;
    };
    const E = (w) => {
      w !== S.t && (S.t = w, S.env = Math.exp(-p * w), S.sin = Math.sin(A * w), S.cos = Math.cos(A * w));
    };
    b = (w) => (E(w), x.target - S.env * (S.A * S.sin + x.delta * S.cos)), N = (w) => (E(w), S.env * (S.sinC * S.sin + S.cosC * S.cos));
  } else if (h === 1) {
    b = (S) => x.target - Math.exp(-m * S) * (x.delta + (x.velocity + m * x.delta) * S);
    const A = { C: 0 };
    v = () => {
      A.C = x.velocity + m * x.delta;
    }, N = (S) => Math.exp(-m * S) * (m * A.C * S - x.velocity);
  } else {
    const A = m * Math.sqrt(h * h - 1);
    b = (E) => {
      const w = Math.exp(-p * E), _ = Math.min(A * E, 300);
      return x.target - w * ((x.velocity + p * x.delta) * Math.sinh(_) + A * x.delta * Math.cosh(_)) / A;
    };
    const S = { P: 0, sinh: 0, cosh: 0 };
    v = () => {
      S.P = (x.velocity + p * x.delta) / A, S.sinh = p * S.P - x.delta * A, S.cosh = p * x.delta - S.P * A;
    }, N = (E) => {
      const w = Math.exp(-p * E), _ = Math.min(A * E, 300);
      return w * (S.sinh * Math.sinh(_) + S.cosh * Math.cosh(_));
    };
  }
  v();
  const C = !ci(n, Tc) && ci(n, Nc), M = f && c || null, P = {
    calculatedDuration: M,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (A, S) => {
      x.target = A[A.length - 1], x.delta = x.target - A[0], x.velocity = C ? 0 : -/* @__PURE__ */ Ee(S), n.restSpeed && n.restDelta || y(), P.calculatedDuration = M, o.done = !1, v();
    },
    velocity: (A) => /* @__PURE__ */ Me(N(A)),
    next: (A) => {
      const S = b(A);
      if (f)
        o.done = A >= c;
      else {
        const E = /* @__PURE__ */ Me(N(A));
        o.done = Math.abs(E) <= x.restSpeed && Math.abs(x.target - S) <= x.restDelta;
      }
      return o.value = o.done ? x.target : S, o;
    },
    toString: () => {
      const A = Math.min(Ms(P), As), S = wc((E) => P.next(A * E).value, A, 30);
      return A + "ms " + S;
    },
    toTransition: () => {
    }
  };
  return P;
}
yn.applyToOptions = (e) => {
  const t = kc(e, 100, yn);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ Me(t.duration), e.type = "keyframes", e;
};
function Nr({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: o = 500, modifyTarget: s, min: a, max: l, restDelta: c = 0.5, restSpeed: d }) {
  const f = e[0], h = {
    done: !1,
    value: f
  }, m = (A) => A < a || A > l, p = (A) => a === void 0 ? l : l === void 0 || Math.abs(a - A) < Math.abs(l - A) ? a : l;
  let x = n * t;
  const y = f + x, b = s === void 0 ? y : s(y);
  b !== y && (x = b - f);
  const N = (A) => -x * Math.exp(-A / i), v = (A) => {
    const S = N(A);
    h.done = Math.abs(S) <= c, h.value = h.done ? b : b + S;
  };
  let C, M;
  const P = (A) => {
    m(h.value) && (C = A, M = yn({
      keyframes: [h.value, p(h.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -N(A) / i * 1e3,
      damping: r,
      stiffness: o,
      restDelta: c,
      restSpeed: d
    }));
  };
  return P(0), {
    calculatedDuration: null,
    next: (A) => {
      let S = !1;
      return !M && C === void 0 && (S = !0, v(A), P(A)), C !== void 0 && A >= C ? M.next(A - C) : (!S && v(A), h);
    }
  };
}
function Oh(e, t, n) {
  const i = [], r = n || tt.mix || Cs, o = e.length - 1;
  for (let s = 0; s < o; s++) {
    let a = r(e[s], e[s + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[s] || je : t;
      a = Pn(l, a);
    }
    i.push(a);
  }
  return i;
}
function Sc(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const o = e.length;
  if (Re(o === t.length, "Both input and output ranges must be the same length", "range-length"), o === 1)
    return () => t[0];
  if (o === 2 && t[0] === t[1])
    return () => t[1];
  const s = e[0] === e[1];
  e[0] > e[o - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = Oh(t, i, r), l = a.length, c = (d) => {
    if (s && d < e[0])
      return t[0];
    let f = 0;
    if (l > 1)
      for (; f < e.length - 2 && !(d < e[f + 1]); f++)
        ;
    const h = /* @__PURE__ */ Yt(e[f], e[f + 1], d);
    return a[f](h);
  };
  return n ? (d) => c(ze(e[0], e[o - 1], d)) : c;
}
function Cc(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ Yt(0, t, i);
    e.push(oe(n, 1, r));
  }
}
function Ac(e) {
  const t = [0];
  return Cc(t, e.length - 1), t;
}
function $h(e, t) {
  return e.map((n) => n * t);
}
function Bh(e, t) {
  return e.map(() => t || ac).splice(0, e.length - 1);
}
function jt({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ lc(i) ? i.map(To) : To(i), o = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, d = l === c ? void 0 : (tt.mix || Cs)(l, c);
    return {
      calculatedDuration: e,
      next: (f) => (o.value = d ? d(r(e > 0 ? ze(0, 1, f / e) : 1)) : c, o.done = f >= e, o)
    };
  }
  const s = $h(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : Ac(t),
    e
  ), a = Sc(s, t, {
    ease: Array.isArray(r) ? r : Bh(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (o.value = a(l), o.done = l >= e, o)
  };
}
const jh = 5;
function zh(e, t, n) {
  const i = Math.max(t - jh, 0);
  return /* @__PURE__ */ Jl(n - e(i), t - i);
}
function _h(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : zh((i) => e.next(i).value, t, e.next(t).value);
}
const Uh = (e) => e !== null;
function Ni(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const o = e.filter(Uh), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : o.length - 1;
  return !a || i === void 0 ? o[a] : i;
}
const Wh = {
  decay: Nr,
  inertia: Nr,
  tween: jt,
  keyframes: jt,
  spring: yn
};
function Mc(e) {
  typeof e.type == "string" && (e.type = Wh[e.type]);
}
function Pc(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: we.now(),
    frameTimestamp: he.timestamp,
    frameIsProcessing: he.isProcessing
  };
}
function Ec(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...Pc("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function Hh(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...Pc("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class Ps {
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
const Gh = (e) => e / 100;
class ui extends Ps {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== we.now() && this.tick(we.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), Ec(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    Mc(t);
    const { type: n = jt, repeat: i = 0, repeatDelay: r = 0, repeatType: o, velocity: s = 0 } = t;
    let { keyframes: a } = t;
    const l = n || jt;
    process.env.NODE_ENV !== "production" && l !== jt && Re(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== jt && typeof a[0] != "number" && (this.mixKeyframes = Pn(Gh, Cs(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    o === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -s
    })), c.calculatedDuration === null && (c.calculatedDuration = Ms(c));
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
    const { delay: c = 0, keyframes: d, repeat: f, repeatType: h, repeatDelay: m, type: p, onUpdate: x, finalKeyframe: y } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const b = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), N = this.playbackSpeed >= 0 ? b < 0 : b > r;
    this.currentTime = Math.max(b, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let v = this.currentTime, C = i;
    if (f) {
      const S = Math.min(this.currentTime, r) / a;
      let E = Math.floor(S), w = S % 1;
      !w && S >= 1 && (w = 1), w === 1 && E--, E = Math.min(E, f + 1), E % 2 && (h === "reverse" ? (w = 1 - w, m && (w -= m / a)) : h === "mirror" && (C = s)), v = ze(0, 1, w) * a;
    }
    let M;
    N ? (this.delayState.value = d[0], M = this.delayState) : M = C.next(v), o && !N && (M.value = o(M.value));
    let { done: P } = M;
    !N && l !== null && (P = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const A = this.holdTime === null && (this.state === "finished" || this.state === "running" && P);
    return A && p !== Nr && (M.value = Ni(d, this.options, y, this.speed)), x && x(M.value), A && this.finish(), M;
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
    t = /* @__PURE__ */ Me(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return _h(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(we.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ Ee(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = Rh, startTime: n } = this.options;
    this.driver || (this.driver = t((r) => this.tick(r))), this.options.onPlay?.();
    const i = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = i) : this.holdTime !== null ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = n ?? i), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(we.now()), this.holdTime = this.currentTime;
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
const qh = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function Kh(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(Ns) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let o = qh.has(t) ? 1 : 0;
  return i !== n && (o *= 100), t + "(" + o + r + ")";
}
const Yh = /\b([a-z-]*)\(.*?\)/gu, Tr = {
  ...De,
  getAnimatableNone: (e) => {
    const t = e.match(Yh);
    return t ? t.map(Kh).join(" ") : e;
  }
}, Sr = {
  ...De,
  getAnimatableNone: (e) => {
    const t = De.parse(e);
    return De.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, Do = {
  ...Jt,
  transform: Math.round
}, Cr = {
  rotate: Ze,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: Ze,
  rotateX: Ze,
  rotateY: Ze,
  rotateZ: Ze,
  scale: Bn,
  scaleX: Bn,
  scaleY: Bn,
  scaleZ: Bn,
  skew: Ze,
  skewX: Ze,
  skewY: Ze,
  distance: j,
  translateX: j,
  translateY: j,
  translateZ: j,
  x: j,
  y: j,
  z: j,
  perspective: j,
  transformPerspective: j,
  opacity: gn,
  originX: Co,
  originY: Co,
  originZ: j
}, qe = {
  // Border props
  borderWidth: j,
  borderTopWidth: j,
  borderRightWidth: j,
  borderBottomWidth: j,
  borderLeftWidth: j,
  borderRadius: j,
  borderTopLeftRadius: j,
  borderTopRightRadius: j,
  borderBottomRightRadius: j,
  borderBottomLeftRadius: j,
  // Positioning props
  width: j,
  maxWidth: j,
  height: j,
  maxHeight: j,
  top: j,
  right: j,
  bottom: j,
  left: j,
  inset: j,
  insetBlock: j,
  insetBlockStart: j,
  insetBlockEnd: j,
  insetInline: j,
  insetInlineStart: j,
  insetInlineEnd: j,
  // Spacing props
  padding: j,
  paddingTop: j,
  paddingRight: j,
  paddingBottom: j,
  paddingLeft: j,
  paddingBlock: j,
  paddingBlockStart: j,
  paddingBlockEnd: j,
  paddingInline: j,
  paddingInlineStart: j,
  paddingInlineEnd: j,
  margin: j,
  marginTop: j,
  marginRight: j,
  marginBottom: j,
  marginLeft: j,
  marginBlock: j,
  marginBlockStart: j,
  marginBlockEnd: j,
  marginInline: j,
  marginInlineStart: j,
  marginInlineEnd: j,
  // Typography
  fontSize: j,
  // Misc
  backgroundPositionX: j,
  backgroundPositionY: j,
  ...Cr,
  zIndex: Do,
  // SVG
  fillOpacity: gn,
  strokeOpacity: gn,
  numOctaves: Do
}, Xh = {
  ...qe,
  // Color props
  color: me,
  backgroundColor: me,
  outlineColor: me,
  fill: me,
  stroke: me,
  // Border props
  borderColor: me,
  borderTopColor: me,
  borderRightColor: me,
  borderBottomColor: me,
  borderLeftColor: me,
  filter: Tr,
  WebkitFilter: Tr,
  mask: Sr,
  WebkitMask: Sr
}, Dc = (e) => Xh[e], Qh = /* @__PURE__ */ new Set([Tr, Sr]);
function Es(e, t) {
  let n = Dc(e);
  return Qh.has(n) || (n = De), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function Zh(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const wt = (e) => e * 180 / Math.PI, Ar = (e) => {
  const t = wt(Math.atan2(e[1], e[0]));
  return Mr(t);
}, Jh = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: Ar,
  rotateZ: Ar,
  skewX: (e) => wt(Math.atan(e[1])),
  skewY: (e) => wt(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, Mr = (e) => (e = e % 360, e < 0 && (e += 360), e), Ro = Ar, Lo = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), Vo = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), em = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Lo,
  scaleY: Vo,
  scale: (e) => (Lo(e) + Vo(e)) / 2,
  rotateX: (e) => Mr(wt(Math.atan2(e[6], e[5]))),
  rotateY: (e) => Mr(wt(Math.atan2(-e[2], e[0]))),
  rotateZ: Ro,
  rotate: Ro,
  skewX: (e) => wt(Math.atan(e[4])),
  skewY: (e) => wt(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function Pr(e) {
  return e.includes("scale") ? 1 : 0;
}
function Er(e, t) {
  if (!e || e === "none")
    return Pr(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = em, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = Jh, r = a;
  }
  if (!r)
    return Pr(t);
  const o = i[t], s = r[1].split(",").map(tm);
  return typeof o == "function" ? o(s) : s[o];
}
const Rc = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return Er(n, t);
};
function tm(e) {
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
], st = /* @__PURE__ */ new Set([...ht, "pathRotation"]), Fo = (e) => e === Jt || e === j, nm = /* @__PURE__ */ new Set(["x", "y", "z"]), im = ht.filter((e) => !nm.has(e));
function rm(e) {
  const t = [];
  return im.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), o = n.startsWith("scale") ? 1 : 0;
      if (r === o)
        return;
      t.push([n, r]), i.set(o);
    }
  }), t;
}
const sm = /* @__PURE__ */ new Set(["bottom", "right"]);
function Io(e, t, n, i, r, o) {
  const s = parseFloat(e);
  if (!isNaN(s))
    return s;
  const { min: a, max: l } = t()[n], c = l - a;
  return o === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const kt = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => Io(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => Io(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => Er(e, "x"),
  y: ({ transform: e }) => Er(e, "y")
};
kt.translateX = kt.x;
kt.translateY = kt.y;
const Nt = /* @__PURE__ */ new Set();
let Dr = !1, Rr = !1, Lr = !1;
function Lc() {
  if (Rr) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    Nt.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), sm.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const o = rm(r);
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
  Rr = !1, Dr = !1, Nt.forEach((e) => e.complete(Lr)), Nt.clear();
}
function Vc() {
  Nt.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (Rr = !0);
  });
}
function om() {
  Lr = !0, Vc(), Lc(), Lr = !1;
}
function am(e, t, n) {
  if (typeof e == "string") {
    if (gs(e) || ys(e))
      return parseFloat(e);
    if (!De.test(e) && De.test(n))
      return Es(t, n);
  }
  return e ?? void 0;
}
class Ds {
  constructor(t, n, i, r, o, s = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = o, this.isAsync = s;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (Nt.add(this), Dr || (Dr = !0, te.read(Vc), te.resolveKeyframes(Lc))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const o = r?.get(), s = t[t.length - 1];
      if (o !== void 0)
        t[0] = o;
      else if (i && n) {
        const a = am(i.readValue(n, s), n, s);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = s), r && o === void 0 && r.set(t[0]);
    }
    Zh(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), Nt.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (Nt.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const Rs = (e) => e.startsWith("--");
function Fc(e, t, n) {
  Rs(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const lm = {};
function Ic(e, t) {
  const n = /* @__PURE__ */ Zl(e);
  return () => lm[t] ?? n();
}
const cm = /* @__PURE__ */ Ic(() => window.ScrollTimeline !== void 0, "scrollTimeline"), Oc = /* @__PURE__ */ Ic(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), ln = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, Oo = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ ln([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ ln([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ ln([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ ln([0.33, 1.53, 0.69, 0.99])
};
function $c(e, t) {
  if (e)
    return typeof e == "function" ? Oc() ? wc(e, t) : "ease-out" : /* @__PURE__ */ uc(e) ? ln(e) : Array.isArray(e) ? e.map((n) => $c(n, t) || Oo.easeOut) : Oo[e];
}
function um(e, t, n, { delay: i = 0, duration: r = 300, repeat: o = 0, repeatType: s = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const d = {
    [t]: n
  };
  l && (d.offset = l);
  const f = $c(a, r);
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
function Ls(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function dm({ type: e, ...t }) {
  return Ls(e) && Oc() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class Bc extends Ps {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: o, allowFlatten: s = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!o, this.allowFlatten = s, this.options = t, Re(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = dm(t);
    this.animation = um(n, i, r, c, o), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !o) {
        const d = Ni(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(d), Fc(n, i, d), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, Ec(this, t, c);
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
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ Me(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && cm() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), je) : r(this);
  }
}
const jc = {
  anticipate: rc,
  backInOut: ic,
  circInOut: oc
};
function fm(e) {
  return e in jc;
}
function hm(e) {
  typeof e.ease == "string" && fm(e.ease) && (e.ease = jc[e.ease]);
}
const Hi = 10;
class mm extends Bc {
  constructor(t) {
    hm(t), Mc(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new ui({
      ...s,
      autoplay: !1
    }), l = Math.max(Hi, we.now() - this.startTime), c = ze(0, Hi, l - Hi), d = a.sample(l).value, { name: f } = this.options;
    o && f && Fc(o, f, d), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, d, c), a.stop();
  }
}
const $o = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(De.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function pm(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function gm(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const o = e[e.length - 1], s = $o(r, t), a = $o(o, t);
  return !s || !a ? (s !== a && Mt(!1, `You are trying to animate ${t} from "${r}" to "${o}". "${s ? o : r}" is not an animatable value.`, "value-not-animatable"), !1) : pm(e) || (n === "spring" || Ls(n)) && i;
}
function Vr(e) {
  e.duration = 0, e.type = "keyframes";
}
const Fr = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), xm = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function ym(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && xm.test(e[t]))
      return !0;
  return !1;
}
const Bo = /* @__PURE__ */ new Set([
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
]), bm = /* @__PURE__ */ Zl(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function vm(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: o, type: s, keyframes: a } = e;
  if (!n || !(Fr.has(n) || Bo.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: d } = t.owner.getProps();
  return bm() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (Fr.has(n) || Bo.has(n) && ym(a)) && (n !== "transform" || !d) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && o !== 0 && s !== "inertia";
}
const wm = 40;
class km extends Ps {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = we.now();
    const { keyframes: n, name: i, motionValue: r, element: o } = t, s = t;
    s.autoplay ?? (s.autoplay = !0), s.delay ?? (s.delay = 0), s.type ?? (s.type = "keyframes"), s.repeat ?? (s.repeat = 0), s.repeatDelay ?? (s.repeatDelay = 0), s.repeatType ?? (s.repeatType = "loop");
    const a = o?.KeyframeResolver || Ds;
    this.keyframeResolver = new a(n, (l, c, d) => this.onKeyframesResolved(l, c, s, !d), i, r, o), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: o, type: s, velocity: a, delay: l, isHandoff: c, onUpdate: d } = i;
    this.resolvedAt = we.now();
    let f = !0;
    gm(t, o, s, a) || (f = !1, (tt.instantAnimations || !l) && d?.(Ni(t, i, n)), t[0] = t[t.length - 1], Vr(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > wm ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: m } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      m?.(), this.notifyFinished();
    };
    const p = f && !c && vm(i);
    let x;
    if (p) {
      i.element = i.motionValue?.owner?.current;
      try {
        x = new mm(i);
      } catch {
        x = new ui(i);
      }
    } else
      x = new ui(i);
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
    return this._animation || (this.keyframeResolver?.resume(), om()), this._animation;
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
class Nm {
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
    return jo(this.animations, "duration");
  }
  get iterationDuration() {
    return jo(this.animations, "iterationDuration");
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
function jo(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class Tm extends Nm {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function zc(e, t, n, i = 0, r = 1) {
  const o = Array.from(e).sort((c, d) => c.sortNodePosition(d)).indexOf(t), s = e.size, a = (s - 1) * i;
  return typeof n == "function" ? n(o, s) : r === 1 ? o * i : a - o * i;
}
const zo = 30, Sm = (e) => !isNaN(parseFloat(e)), un = {
  current: void 0
};
class dn {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(t, n = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (i) => {
      const r = we.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const o of this.dependents)
          o.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = we.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = Sm(this.current));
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
    return process.env.NODE_ENV !== "production" && ki(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new ai())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new ai(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
      this.changeSubscriber === t ? this.changeSubscriber = void 0 : n.change?.remove(t), this.stopIfUnobserved();
    };
  }
  /**
   * If we have no more change listeners by the start
   * of the next frame, stop active animations.
   */
  stopIfUnobserved() {
    te.read(() => {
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
    return un.current && un.current.push(this), this.current;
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
    const t = we.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > zo)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, zo);
    return /* @__PURE__ */ Jl(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function it(e, t) {
  return new dn(e, t);
}
function _c(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function Vs(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? _c(n, e) : n;
}
const Cm = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, Am = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), Mm = {
  type: "keyframes",
  duration: 0.8
}, Pm = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, Em = (e, { keyframes: t }) => t.length > 2 ? Mm : st.has(e) ? e.startsWith("scale") ? Am(t[1]) : Cm : Pm, Dm = /* @__PURE__ */ new Set([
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
function Rm(e) {
  for (const t in e)
    if (!Dm.has(t))
      return !0;
  return !1;
}
const Ti = (e, t, n, i = {}, r, o) => (s) => {
  const a = Vs(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ Me(l);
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
  Rm(a) || Object.assign(d, Em(e, d)), d.duration && (d.duration = /* @__PURE__ */ Me(d.duration)), d.repeatDelay && (d.repeatDelay = /* @__PURE__ */ Me(d.repeatDelay)), d.from !== void 0 && (d.keyframes[0] = d.from);
  let f = !1;
  if ((d.type === !1 || d.duration === 0 && !d.repeatDelay) && (Vr(d), d.delay === 0 && (f = !0)), (tt.instantAnimations || tt.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (f = !0, Vr(d), d.delay = 0), d.allowFlatten = !a.type && !a.ease, f && !o && t.get() !== void 0) {
    const h = Ni(d.keyframes, a);
    if (h !== void 0) {
      te.update(() => {
        d.onUpdate(h), d.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new ui(d) : new km(d);
}, Lm = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function Vm(e) {
  const t = Lm.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const Fm = 4;
function Uc(e, t, n = 1) {
  Re(n <= Fm, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = Vm(e);
  if (!i)
    return;
  const o = window.getComputedStyle(t).getPropertyValue(i);
  if (o) {
    const s = o.trim();
    return gs(s) ? parseFloat(s) : s;
  }
  return ks(r) ? Uc(r, t, n + 1) : r;
}
function _o(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function Fs(e, t, n, i) {
  if (typeof t == "function") {
    const [r, o] = _o(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, o] = _o(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  return t;
}
function Tt(e, t, n) {
  const i = e.getProps();
  return Fs(i, t, n !== void 0 ? n : i.custom, e);
}
const Is = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...ht
]), Ir = (e) => Array.isArray(e);
function Im(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, it(n));
}
function Om(e) {
  return Ir(e) ? e[e.length - 1] || 0 : e;
}
function $m(e, t) {
  const n = Tt(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...o } = n || {};
  o = { ...o, ...i };
  for (const s in o) {
    const a = Om(o[s]);
    Im(e, s, a);
  }
}
const ge = (e) => !!(e && e.getVelocity);
function Bm(e) {
  return !!(ge(e) && e.add);
}
function Or(e, t) {
  const n = e.getValue("willChange");
  if (Bm(n))
    return n.add(t);
  if (!n && tt.WillChange) {
    const i = new tt.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function Rn(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const jm = "framerAppearId", Wc = "data-" + Rn(jm);
function Hc(e) {
  return e.props[Wc];
}
const zm = typeof window < "u";
function _m({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function Gc(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: o, transitionEnd: s, ...a } = t;
  const l = e.getDefaultTransition();
  o = o ? _c(o, l) : l;
  const c = o?.reduceMotion, d = o?.skipAnimations;
  i && (o = i);
  const f = [], h = r && e.animationState && e.animationState.getState()[r], m = o?.path;
  m && m.animateVisualElement(e, a, o, n, f);
  for (const p in a) {
    const x = e.getValue(p, e.latestValues[p] ?? null), y = a[p];
    if (y === void 0 || h && _m(h, p))
      continue;
    const b = {
      delay: n,
      ...Vs(o || {}, p)
    };
    d && (b.skipAnimations = !0);
    const N = x.get();
    if (N !== void 0 && !x.isAnimating() && !Array.isArray(y) && y === N && !b.velocity) {
      te.update(() => x.set(y));
      continue;
    }
    let v = !1;
    if (zm && window.MotionHandoffAnimation) {
      const P = Hc(e);
      if (P) {
        const A = window.MotionHandoffAnimation(P, p, te);
        A !== null && (b.startTime = A, v = !0);
      }
    }
    Or(e, p);
    const C = c ?? e.shouldReduceMotion;
    x.start(Ti(p, x, y, C && Is.has(p) ? { type: !1 } : b, e, v));
    const M = x.animation;
    M && f.push(M);
  }
  if (s) {
    const p = () => te.update(() => {
      s && $m(e, s);
    });
    f.length ? Promise.all(f).then(p) : p();
  }
  return f;
}
function $r(e, t, n = {}) {
  const i = Tt(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const o = i ? () => Promise.all(Gc(e, i, n)) : () => Promise.resolve(), s = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: d, staggerDirection: f } = r;
    return Um(e, t, l, c, d, f, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [o, s] : [s, o];
    return l().then(() => c());
  } else
    return Promise.all([o(), s(n.delay)]);
}
function Um(e, t, n = 0, i = 0, r = 0, o = 1, s) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push($r(l, t, {
      ...s,
      delay: n + (typeof i == "function" ? 0 : i) + zc(e.variantChildren, l, i, r, o)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function Wm(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((o) => $r(e, o, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = $r(e, t, n);
  else {
    const r = typeof t == "function" ? Tt(e, t, n.custom) : t;
    i = Promise.all(Gc(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const Hm = {
  test: (e) => e === "auto",
  parse: (e) => e
}, Gm = (e) => (t) => t.test(e), qm = [Jt, j, Ge, Ze, dh, uh, Hm], Uo = (e) => qm.find(Gm(e));
function Km(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || ys(e) : !0;
}
const Ym = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function Xm(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const o = e[i];
    typeof o == "string" && !Ym.has(o) && xh(o) && (r = e[i]), i++;
  }
  if (r && n)
    for (const o of t)
      e[o] !== r && (e[o] = Es(n, r));
}
class qc extends Ds {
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
      if (typeof f == "string" && (f = f.trim(), ks(f))) {
        const h = Uc(f, n.current);
        h !== void 0 && (t[d] = h), d === t.length - 1 && (this.finalKeyframe = f);
      }
    }
    if (this.resolveNoneKeyframes(), !Is.has(i) || t.length !== 2)
      return;
    const [r, o] = t;
    if (typeof r == "number" && typeof o == "number")
      return;
    const s = Uo(r), a = Uo(o), l = So(r), c = So(o);
    if (l !== c && kt[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (s !== a)
      if (Fo(s) && Fo(a))
        for (let d = 0; d < t.length; d++) {
          const f = t[d];
          typeof f == "string" && (t[d] = parseFloat(f));
        }
      else kt[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || Km(t[r])) && i.push(r);
    i.length && Xm(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return kt[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const Os = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], $s = [];
function Qm(e) {
  Re(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), Kc(e), $s.unshift(e);
}
function Kc(e) {
  Ct($s, e);
}
function Zm(e) {
  return $s.find((t) => t.test(e));
}
function Yc(e, t, n = {}, i) {
  const r = [], { velocity: o } = n, s = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const d = e(l), f = d.get();
    if (f !== void 0 && !d.isAnimating() && !Array.isArray(c) && c === f && !o) {
      te.update(() => d.set(c));
      continue;
    }
    d.start(Ti(l, d, c, s && Is.has(l) ? { type: !1 } : n, i)), d.animation && r.push(d.animation);
  }
  const { transitionEnd: a } = t;
  if (a) {
    const l = () => te.update(() => {
      for (const c in a)
        e(c).set(a[c]);
    });
    r.length ? Promise.all(r).then(l) : l();
  }
  return r;
}
function Xc(e, t, n, i, r) {
  return Yc((o) => {
    let s = e.get(t, o);
    if (!s) {
      let a;
      if (!r) {
        const l = n[o];
        a = Jm(l) ?? e.read(t, o, l), Re(a !== void 0, `"${o}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      s = it(a, { owner: r }), e(t, { [o]: s });
    }
    return s;
  }, n, i, r);
}
function Jm(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function Gt(e) {
  return xs(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function en(e) {
  return xs(e) && "ownerSVGElement" in e;
}
const rt = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function Bs(e, t, n) {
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
class ep {
  /**
   * @param step - The frameloop step renders are scheduled in. Defaults
   * to `frame.render`. Effects that feed a render loop running in
   * `frame.render` (GPU scenes) should write in `frame.preRender`.
   */
  constructor(t = te.render) {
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
function js(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((o, s) => {
    const a = i.get(o) ?? new ep(t);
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
const tp = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Wo = {};
function np(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let o = 0; o < n.length; o++) {
    const s = n[o], a = i[s].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (s.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (Wo[s] || (Wo[s] = (tp[s] || s) + "(")) + rt(a, Cr[s]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + rt(r, Cr.pathRotation) + ")"), t || "none";
}
const ip = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), Gi = (e, t) => rt(e.get(t)?.get(), qe[t]), zs = (e, t, n, i) => {
  let r, o;
  if (st.has(n)) {
    if (n !== "pathRotation") {
      const s = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, s.includes(n) || (s.push(n), s.sort((a, l) => ht.indexOf(a) - ht.indexOf(l)));
    }
    t.get("transform") || (!Gt(e) && !t.get("transformBox") && zs(e, t, "transformBox", new dn("fill-box")), t.set("transform", new dn("none"), () => {
      e.style.transform = np(t);
    })), o = t.get("transform");
  } else ip.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new dn(""), () => {
    const s = Gi(t, "originX") ?? "50%", a = Gi(t, "originY") ?? "50%", l = Gi(t, "originZ") ?? 0;
    e.style.transformOrigin = `${s} ${a} ${l}`;
  }), o = t.get("transformOrigin")) : Rs(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = rt(i.get(), qe[n]);
  };
  return t.set(n, i, r, o);
}, rp = (e) => Gt(e) || en(e), Qc = (e, t) => {
  if (st.has(t))
    return Rc(e, t);
  const n = getComputedStyle(e), i = Rs(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, sp = /* @__PURE__ */ js(zs, {
  test: rp,
  read: Qc
}), op = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, ap = ht.length;
function lp(e, t, n) {
  let i = "", r = !0;
  for (let s = 0; s < ap; s++) {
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
      const d = rt(l, qe[a]);
      if (!c) {
        r = !1;
        const f = op[a] || a;
        i += `${f}(${d}) `;
      }
      n && (t[a] = d);
    }
  }
  const o = e.pathRotation;
  return o && (r = !1, i += `rotate(${rt(o, qe.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function _s(e, t, n) {
  const { style: i, vars: r, transformOrigin: o } = e;
  let s = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (st.has(l)) {
      s = !0;
      continue;
    } else if (hc(l)) {
      r[l] = c;
      continue;
    } else {
      const d = rt(c, qe[l]);
      l.startsWith("origin") ? (a = !0, o[l] = d) : i[l] = d;
    }
  }
  if (t.transform || (s || n ? i.transform = lp(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: d = 0 } = o;
    i.transformOrigin = `${l} ${c} ${d}`;
  }
}
const cp = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, up = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function dp(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const o = r ? cp : up;
  e[o.offset] = `${-i}`, e[o.array] = `${t} ${n}`;
}
const Us = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function Zc(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: o = 1,
  pathOffset: s = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, d) {
  if (_s(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: f, style: h } = e;
  for (const m of Us)
    f[m] !== void 0 && (h[m] = f[m], delete f[m]);
  (h.transform || f.transformOrigin) && (h.transformOrigin = f.transformOrigin ?? "50% 50%", delete f.transformOrigin), h.transform && (h.transformBox = d?.transformBox ?? "fill-box", delete f.transformBox), t !== void 0 && (f.x = t), n !== void 0 && (f.y = n), i !== void 0 && (f.scale = i), r !== void 0 && dp(f, r, o, s, !1);
}
function fp(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const Ho = (e, t, n, i, r = n) => {
  const o = fp(e, r);
  !o && (r.startsWith("data") || r.startsWith("aria")) && (r = Rn(r));
  const s = qe[n] || qe[r], a = o ? () => {
    e[r] = rt(i.get(), qe[n]);
  } : () => {
    const l = rt(i.get(), s);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function hp(e, t, n, i) {
  return te.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new dn("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, o = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${o ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const mp = (e, t, n, i) => n.startsWith("path") ? hp(e, t, n, i) : n.startsWith("attr") ? Ho(e, t, n, i, Jc(n)) : (n in e.style ? zs : Ho)(e, t, n, i), pp = (e, t) => st.has(t) ? qe[t]?.default || 0 : Us.includes(t) ? Qc(e, t) : (t = Jc(t), e.getAttribute(Rn(t)) ?? e.getAttribute(t) ?? void 0), gp = /* @__PURE__ */ js(mp, {
  test: en,
  read: pp
});
function Jc(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function eu({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function xp({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function yp(e, t) {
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
function qi(e) {
  return e === void 0 || e === 1;
}
function Br({ scale: e, scaleX: t, scaleY: n }) {
  return !qi(e) || !qi(t) || !qi(n);
}
function yt(e) {
  return Br(e) || tu(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function tu(e) {
  return Go(e.x) || Go(e.y);
}
function Go(e) {
  return e && e !== "0%";
}
function di(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function qo(e, t, n, i, r) {
  return r !== void 0 && (e = di(e, r, i)), di(e, n, i) + t;
}
function jr(e, t = 0, n = 1, i, r) {
  e.min = qo(e.min, t, n, i, r), e.max = qo(e.max, t, n, i, r);
}
function nu(e, { x: t, y: n }) {
  jr(e.x, t.translate, t.scale, t.originPoint), jr(e.y, n.translate, n.scale, n.originPoint);
}
const Ko = 0.999999999999, Yo = 1.0000000000001;
function bp(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let o, s;
  for (let a = 0; a < r; a++) {
    o = n[a], s = o.projectionDelta;
    const { visualElement: l } = o.options;
    l && l.props.style && l.props.style.display === "contents" || (i && o.options.layoutScroll && o.scroll && o !== o.root && (We(e.x, -o.scroll.offset.x), We(e.y, -o.scroll.offset.y)), s && (t.x *= s.x.scale, t.y *= s.y.scale, nu(e, s)), i && yt(o.latestValues) && Zn(e, o.latestValues, o.layout?.layoutBox));
  }
  t.x < Yo && t.x > Ko && (t.x = 1), t.y < Yo && t.y > Ko && (t.y = 1);
}
function We(e, t) {
  e.min += t, e.max += t;
}
function Xo(e, t, n, i, r = 0.5) {
  const o = oe(e.min, e.max, r);
  jr(e, t, n, o, i);
}
function Qo(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function Zn(e, t, n) {
  const i = n ?? e;
  Xo(e.x, Qo(t.x, i.x), t.scaleX, t.scale, t.originX), Xo(e.y, Qo(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function Ws(e, t) {
  return eu(yp(e.getBoundingClientRect(), t));
}
function vp(e, t, n) {
  const i = Ws(e, n), { scroll: r } = t;
  return r && (We(i.x, r.offset.x), We(i.y, r.offset.y)), i;
}
const wp = {}, kp = (e) => en(e) ? gp : sp;
class Np {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = qc;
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
    return Ws(this.current);
  }
  getProps() {
    return wp;
  }
}
function Tp(e, t, n, i) {
  if (i)
    return Yc((o) => i.getValue(o, null), t, n, i);
  const r = kp(e);
  return Xc(r, e, t, n, new Np(r, e));
}
const Sp = /* @__PURE__ */ js((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => xs(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: Hs } = /* @__PURE__ */ dc(queueMicrotask, !1), $e = {
  x: !1,
  y: !1
};
function iu() {
  return $e.x || $e.y;
}
function Cp(e) {
  return e === "x" || e === "y" ? $e[e] ? null : ($e[e] = !0, () => {
    $e[e] = !1;
  }) : $e.x || $e.y ? null : ($e.x = $e.y = !0, () => {
    $e.x = $e.y = !1;
  });
}
function ru(e, t) {
  const n = Bs(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function Ap(e) {
  return !(e.pointerType === "touch" || iu());
}
function Mp(e, t, n = {}) {
  const [i, r, o] = ru(e, n);
  return i.forEach((s) => {
    let a = !1, l = !1, c;
    const d = () => {
      s.removeEventListener("pointerleave", p);
    }, f = (y) => {
      c && (c(y), c = void 0), d();
    }, h = (y) => {
      a = !1, window.removeEventListener("pointerup", h), window.removeEventListener("pointercancel", h), l && (l = !1, f(y));
    }, m = () => {
      a = !0, window.addEventListener("pointerup", h, r), window.addEventListener("pointercancel", h, r);
    }, p = (y) => {
      if (y.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        f(y);
      }
    }, x = (y) => {
      if (!Ap(y))
        return;
      l = !1;
      const b = t(s, y);
      typeof b == "function" && (c = b, s.addEventListener("pointerleave", p, r));
    };
    s.addEventListener("pointerenter", x, r), s.addEventListener("pointerdown", m, r);
  }), o;
}
const su = (e, t) => t ? e === t ? !0 : su(e, t.parentElement) : !1, Gs = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, Pp = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function Ep(e) {
  return Pp.has(e.tagName) || e.isContentEditable === !0;
}
const Dp = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function Rp(e) {
  return Dp.has(e.tagName) || e.isContentEditable === !0;
}
const Jn = /* @__PURE__ */ new WeakSet();
function Zo(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function Ki(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const Lp = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = Zo(() => {
    if (Jn.has(n))
      return;
    Ki(n, "down");
    const r = Zo(() => {
      Ki(n, "up");
    }), o = () => Ki(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", o, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function Jo(e) {
  return Gs(e) && !iu();
}
const ea = /* @__PURE__ */ new WeakSet();
function Vp(e, t, n = {}) {
  const [i, r, o] = ru(e, n), s = (a) => {
    const l = a.currentTarget;
    if (!Jo(a) || ea.has(a))
      return;
    Jn.add(l), n.stopPropagation && ea.add(a);
    const c = t(l, a), d = { ...r, capture: !0 }, f = (p, x) => {
      window.removeEventListener("pointerup", h, d), window.removeEventListener("pointercancel", m, d), Jn.has(l) && Jn.delete(l), Jo(p) && typeof c == "function" && c(p, { success: x });
    }, h = (p) => {
      f(p, l === window || l === document || n.useGlobalTarget || su(l, p.target));
    }, m = (p) => {
      f(p, !1);
    };
    window.addEventListener("pointerup", h, d), window.addEventListener("pointercancel", m, d);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", s, r), Gt(a) && (a.addEventListener("focus", (c) => Lp(c, r)), !Ep(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), o;
}
const ei = /* @__PURE__ */ new WeakMap();
let ti;
const ou = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : en(i) && "getBBox" in i ? i.getBBox()[t] : i[n], Fp = /* @__PURE__ */ ou("inline", "width", "offsetWidth"), Ip = /* @__PURE__ */ ou("block", "height", "offsetHeight");
function Op({ target: e, borderBoxSize: t }) {
  ei.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return Fp(e, t);
      },
      get height() {
        return Ip(e, t);
      }
    });
  });
}
function $p(e) {
  e.forEach(Op);
}
function Bp() {
  typeof ResizeObserver > "u" || (ti = new ResizeObserver($p));
}
function jp(e, t) {
  ti || Bp();
  const n = Bs(e);
  return n.forEach((i) => {
    let r = ei.get(i);
    r || (r = /* @__PURE__ */ new Set(), ei.set(i, r)), r.add(t), ti?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = ei.get(i);
      r?.delete(t), r?.size || ti?.unobserve(i);
    });
  };
}
const ni = /* @__PURE__ */ new Set();
let zt;
function zp() {
  zt = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    ni.forEach((t) => t(e));
  }, window.addEventListener("resize", zt);
}
function _p(e) {
  return ni.add(e), zt || zp(), () => {
    ni.delete(e), !ni.size && typeof zt == "function" && (window.removeEventListener("resize", zt), zt = void 0);
  };
}
function ta(e, t) {
  return typeof e == "function" ? _p(e) : jp(e, t);
}
function Up(e) {
  return en(e) && e.tagName === "svg";
}
function Wp(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], o = e[2 + n], s = e[3 + n], a = Sc(r, o, s);
  return t ? a(i) : a;
}
const na = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), _t = () => ({
  x: na(),
  y: na()
}), ia = () => ({ min: 0, max: 0 }), fe = () => ({
  x: ia(),
  y: ia()
}), au = /* @__PURE__ */ new WeakMap();
function Si(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function bn(e) {
  return typeof e == "string" || Array.isArray(e);
}
const qs = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], fi = ["initial", ...qs];
function Ci(e) {
  if (Si(e.animate))
    return !0;
  for (let t = 0; t < fi.length; t++)
    if (bn(e[fi[t]]))
      return !0;
  return !1;
}
function lu(e) {
  return !!(Ci(e) || e.variants);
}
function Hp(e, t, n) {
  for (const i in t) {
    const r = t[i], o = n[i];
    if (ge(r))
      e.addValue(i, r);
    else if (ge(o))
      e.addValue(i, it(r, { owner: e }));
    else if (o !== r)
      if (e.hasValue(i)) {
        const s = e.getValue(i);
        s.liveStyle === !0 ? s.jump(r) : s.hasAnimated || s.set(r);
      } else {
        const s = e.getStaticValue(i);
        e.addValue(i, it(s !== void 0 ? s : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const hi = { current: null }, Ks = { current: !1 }, Gp = typeof window < "u";
function cu() {
  if (Ks.current = !0, !!Gp)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => hi.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      hi.current = !1;
}
const ra = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let mi = {};
function uu(e) {
  mi = e;
}
function qp() {
  return mi;
}
class Kp {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = Ds, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const m = we.now();
      this.renderScheduledAt < m && (this.renderScheduledAt = m, te.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: d } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = d, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = o, this.options = l, this.blockInitialAnimation = !!s, this.isControllingVariants = Ci(n), this.isVariantNode = lu(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: f, ...h } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const m in h) {
      const p = h[m];
      c[m] !== void 0 && ge(p) && p.set(c[m]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, au.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Ks.current || cu(), this.shouldReduceMotion = hi.current), process.env.NODE_ENV !== "production" && ki(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), nt(this.notifyUpdate), nt(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && Fr.has(t) && this.current instanceof HTMLElement) {
      const { factory: s, keyframes: a, times: l, ease: c, duration: d } = n.accelerate, f = new Bc({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ Me(d)
      }), h = s(f);
      this.valueSubscriptions.set(t, () => {
        h(), f.cancel();
      });
      return;
    }
    const i = st.has(t);
    i && this.onBindTransform && this.onBindTransform();
    const r = n.on("change", (s) => {
      this.latestValues[t] = s, this.props.onUpdate && te.preRender(this.notifyUpdate), i && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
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
    for (t in mi) {
      const n = mi[t];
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
    for (let i = 0; i < ra.length; i++) {
      const r = ra[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const o = "on" + r, s = t[o];
      s && (this.propEventSubscriptions[r] = this.on(r, s));
    }
    this.prevMotionValues = Hp(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = it(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (gs(i) || ys(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !De.test(i) && De.test(n) && (i = Es(t, n))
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
      const o = Fs(this.props, n, this.presenceContext?.custom);
      o && (i = o[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !ge(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new ai()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    Hs.render(this.render);
  }
}
class du extends Kp {
  constructor() {
    super(...arguments), this.KeyframeResolver = qc;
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
class mt {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function fu(e, { style: t, vars: n }, i, r) {
  const o = e.style;
  let s;
  for (s in t)
    o[s] = t[s];
  r?.applyProjectionStyles(o, i);
  for (s in n)
    o.setProperty(s, n[s]);
}
function sa(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const tn = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (j.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = sa(e, t.target.x), i = sa(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, Yp = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = De.parse(e);
    if (r.length > 5)
      return i;
    const o = De.createTransformer(e), s = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + s] /= a, r[1 + s] /= l;
    const c = oe(a, l, 0.5);
    return typeof r[2 + s] == "number" && (r[2 + s] /= c), typeof r[3 + s] == "number" && (r[3 + s] /= c), o(r);
  }
}, zr = {
  borderRadius: {
    ...tn,
    applyTo: [...Os]
  },
  borderTopLeftRadius: tn,
  borderTopRightRadius: tn,
  borderBottomLeftRadius: tn,
  borderBottomRightRadius: tn,
  boxShadow: Yp
};
function hu(e, { layout: t, layoutId: n }) {
  return st.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!zr[e] || e === "opacity");
}
function Ys(e, t, n) {
  const i = e.style, r = t?.style, o = {};
  if (!i)
    return o;
  for (const s in i)
    (ge(i[s]) || r && ge(r[s]) || hu(s, e) || n?.getValue(s)?.liveStyle !== void 0) && (o[s] = i[s]);
  return o;
}
function Xp(e) {
  return window.getComputedStyle(e);
}
class Qp extends du {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = fu;
  }
  mount(t) {
    Re(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (st.has(n))
      return this.projection?.isProjecting ? Pr(n) : Rc(t, n);
    {
      const i = Xp(t), r = (hc(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return Ws(t, n);
  }
  build(t, n, i) {
    _s(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Ys(t, n, i);
  }
}
const mu = /* @__PURE__ */ new Set([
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
]), pu = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function Zp(e, t, n, i) {
  fu(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(mu.has(r) ? r : Rn(r), t.attrs[r]);
}
function gu(e, t, n) {
  const i = Ys(e, t, n);
  for (const r in e)
    if (ge(e[r]) || ge(t[r])) {
      const o = ht.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[o] = e[r];
    }
  return i;
}
class Jp extends du {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = fe;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (st.has(n)) {
      const i = Dc(n);
      return i && i.default || 0;
    }
    if (Us.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = mu.has(n) ? n : Rn(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return gu(t, n, i);
  }
  build(t, n, i) {
    Zc(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    Zp(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = pu(t.tagName), super.mount(t);
  }
}
const eg = fi.length;
function xu(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? xu(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < eg; n++) {
    const i = fi[n], r = e.props[i];
    (bn(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function yu(e, t) {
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
const tg = [...qs].reverse(), ng = qs.length;
function ig(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => Wm(e, n, i)));
}
function rg(e) {
  let t = ig(e), n = oa(), i = !0, r = !1;
  const o = (c) => (d, f) => {
    const h = Tt(e, f, c === "exit" ? e.presenceContext?.custom : void 0);
    if (h) {
      const { transition: m, transitionEnd: p, ...x } = h;
      d = { ...d, ...x, ...p };
    }
    return d;
  };
  function s(c) {
    t = c(e);
  }
  function a(c) {
    const { props: d } = e, f = xu(e.parent) || {}, h = [], m = /* @__PURE__ */ new Set();
    let p = {}, x = 1 / 0;
    for (let b = 0; b < ng; b++) {
      const N = tg[b], v = n[N], C = d[N] !== void 0 ? d[N] : f[N], M = bn(C), P = N === c ? v.isActive : null;
      P === !1 && (x = b);
      let A = C === f[N] && C !== d[N] && M;
      if (A && (i || r) && e.manuallyAnimateOnMount && (A = !1), v.protectedKeys = { ...p }, // If it isn't active and hasn't *just* been set as inactive
      !v.isActive && P === null || // If we didn't and don't have any defined prop for this animation type
      !C && !v.prevProp || // Or if the prop doesn't define an animation
      Si(C) || typeof C == "boolean")
        continue;
      if (N === "exit" && v.isActive && P !== !0) {
        v.prevResolvedValues && (p = {
          ...p,
          ...v.prevResolvedValues
        });
        continue;
      }
      const S = sg(v.prevProp, C);
      let E = S || // If we're making this variant active, we want to always make it active
      N === c && v.isActive && !A && M || // If we removed a higher-priority variant (i is in reverse order)
      b > x && M, w = !1;
      const _ = Array.isArray(C) ? C : [C];
      let G = _.reduce(o(N), {});
      P === !1 && (G = {});
      const { prevResolvedValues: $ = {} } = v, ne = {
        ...$,
        ...G
      }, B = (q) => {
        E = !0, m.has(q) && (w = !0, m.delete(q)), v.needsAnimating[q] = !0;
        const L = e.getValue(q);
        L && (L.liveStyle = !1);
      };
      for (const q in ne) {
        const L = G[q], U = $[q];
        if (p.hasOwnProperty(q))
          continue;
        let re = !1;
        Ir(L) && Ir(U) ? re = !yu(L, U) || S : re = L !== U, re ? L != null ? B(q) : m.add(q) : L !== void 0 && m.has(q) ? B(q) : v.protectedKeys[q] = !0;
      }
      v.prevProp = C, v.prevResolvedValues = G, v.isActive && (p = { ...p, ...G }), (i || r) && e.blockInitialAnimation && (E = !1);
      const ee = A && S;
      E && (!ee || w) && h.push(..._.map((q) => {
        const L = { type: N };
        if (typeof q == "string" && (i || r) && !ee && e.manuallyAnimateOnMount && e.parent) {
          const { parent: U } = e, re = Tt(U, q);
          if (U.enteringChildren && re) {
            const { delayChildren: O } = re.transition || {};
            L.delay = zc(U.enteringChildren, e, O);
          }
        }
        return {
          animation: q,
          options: L
        };
      }));
    }
    if (m.size) {
      const b = {};
      if (typeof d.initial != "boolean") {
        const N = Tt(e, Array.isArray(d.initial) ? d.initial[0] : d.initial);
        N && N.transition && (b.transition = N.transition);
      }
      m.forEach((N) => {
        const v = e.getBaseTarget(N), C = e.getValue(N);
        C && (C.liveStyle = !0), b[N] = v ?? null;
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
      n = oa(), r = !0;
    }
  };
}
function sg(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !yu(t, e) : !1;
}
function pt(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function oa() {
  return {
    animate: pt(!0),
    whileInView: pt(),
    whileHover: pt(),
    whileTap: pt(),
    whileDrag: pt(),
    whileFocus: pt(),
    exit: pt()
  };
}
function _r(e, t) {
  e.min = t.min, e.max = t.max;
}
function Oe(e, t) {
  _r(e.x, t.x), _r(e.y, t.y);
}
function aa(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const bu = 1e-4, og = 1 - bu, ag = 1 + bu, vu = 0.01, lg = 0 - vu, cg = 0 + vu;
function Se(e) {
  return e.max - e.min;
}
function ug(e, t, n) {
  return Math.abs(e - t) <= n;
}
function la(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = oe(t.min, t.max, e.origin), e.scale = Se(n) / Se(t), e.translate = oe(n.min, n.max, e.origin) - e.originPoint, (e.scale >= og && e.scale <= ag || isNaN(e.scale)) && (e.scale = 1), (e.translate >= lg && e.translate <= cg || isNaN(e.translate)) && (e.translate = 0);
}
function fn(e, t, n, i) {
  la(e.x, t.x, n.x, i ? i.originX : void 0), la(e.y, t.y, n.y, i ? i.originY : void 0);
}
function ca(e, t, n, i = 0) {
  const r = i ? oe(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + Se(t);
}
function dg(e, t, n, i) {
  ca(e.x, t.x, n.x, i?.x), ca(e.y, t.y, n.y, i?.y);
}
function ua(e, t, n, i = 0) {
  const r = i ? oe(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + Se(t);
}
function pi(e, t, n, i) {
  ua(e.x, t.x, n.x, i?.x), ua(e.y, t.y, n.y, i?.y);
}
function da(e, t, n, i, r) {
  return e -= t, e = di(e, 1 / n, i), r !== void 0 && (e = di(e, 1 / r, i)), e;
}
function fg(e, t = 0, n = 1, i = 0.5, r, o = e, s = e) {
  if (Ge.test(t) && (t = parseFloat(t), t = oe(s.min, s.max, t / 100) - s.min), typeof t != "number")
    return;
  let a = oe(o.min, o.max, i);
  e === o && (a -= t), e.min = da(e.min, t, n, a, r), e.max = da(e.max, t, n, a, r);
}
function fa(e, t, [n, i, r], o, s) {
  fg(e, t[n], t[i], t[r], t.scale, o, s);
}
const hg = ["x", "scaleX", "originX"], mg = ["y", "scaleY", "originY"];
function ha(e, t, n, i) {
  fa(e.x, t, hg, n ? n.x : void 0, i ? i.x : void 0), fa(e.y, t, mg, n ? n.y : void 0, i ? i.y : void 0);
}
function ma(e) {
  return e.translate === 0 && e.scale === 1;
}
function wu(e) {
  return ma(e.x) && ma(e.y);
}
function pa(e, t) {
  return e.min === t.min && e.max === t.max;
}
function pg(e, t) {
  return pa(e.x, t.x) && pa(e.y, t.y);
}
function ga(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function ku(e, t) {
  return ga(e.x, t.x) && ga(e.y, t.y);
}
function xa(e) {
  return Se(e.x) / Se(e.y);
}
function ya(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function Ue(e) {
  return [e("x"), e("y")];
}
function gg(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, o = e.y.translate / t.y, s = n?.z || 0;
  if ((r || o || s) && (i = `translate3d(${r}px, ${o}px, ${s}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: d, pathRotation: f, rotateX: h, rotateY: m, skewX: p, skewY: x } = n;
    c && (i = `perspective(${c}px) ${i}`), d && (i += `rotate(${d}deg) `), f && (i += `rotate(${f}deg) `), h && (i += `rotateX(${h}deg) `), m && (i += `rotateY(${m}deg) `), p && (i += `skewX(${p}deg) `), x && (i += `skewY(${x}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const xg = Os.length, ba = (e) => typeof e == "string" ? parseFloat(e) : e, va = (e) => typeof e == "number" || j.test(e);
function yg(e, t, n, i, r, o) {
  r ? (e.opacity = oe(0, n.opacity ?? 1, bg(i)), e.opacityExit = oe(t.opacity ?? 1, 0, vg(i))) : o && (e.opacity = oe(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let s = 0; s < xg; s++) {
    const a = Os[s];
    let l = wa(t, a), c = wa(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || va(l) === va(c) ? (e[a] = Math.max(oe(ba(l), ba(c), i), 0), (Ge.test(c) || Ge.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = oe(t.rotate || 0, n.rotate || 0, i));
}
function wa(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const bg = /* @__PURE__ */ Nu(0, 0.5, sc), vg = /* @__PURE__ */ Nu(0.5, 0.95, je);
function Nu(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ Yt(e, t, i));
}
function Tu(e, t, n) {
  const i = ge(e) ? e : it(e);
  return i.start(Ti("", i, t, n)), i.animation;
}
function vn(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const wg = (e, t) => e.depth - t.depth;
class kg {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    ps(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    Ct(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(wg), this.isDirty = !1, this.children.forEach(t);
  }
}
function Ng(e, t) {
  const n = we.now(), i = ({ timestamp: r }) => {
    const o = r - n;
    o >= t && (nt(i), e(o - t));
  };
  return te.setup(i, !0), () => nt(i);
}
function ii(e) {
  return ge(e) ? e.get() : e;
}
class Tg {
  constructor() {
    this.members = [];
  }
  add(t) {
    ps(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (Ct(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (Ct(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const ri = {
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
}, Yi = ["", "X", "Y", "Z"], Sg = 1e3;
let Cg = 0;
function Xi(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function Su(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = Hc(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: o } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", te, !(r || o));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && Su(i);
}
function Cu({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(s = {}, a = t?.()) {
      this.id = Cg++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(Pg), this.nodes.forEach(Fg), this.nodes.forEach(Ig), this.nodes.forEach(Eg);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = s, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new kg());
    }
    addEventListener(s, a) {
      return this.eventHandlers.has(s) || this.eventHandlers.set(s, new ai()), this.eventHandlers.get(s).add(a);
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
      this.isSVG = en(s) && !Up(s), this.instance = s;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(s), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let d, f = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        te.read(() => {
          f = window.innerWidth;
        }), e(s, () => {
          const m = window.innerWidth;
          m !== f && (f = m, this.root.updateBlockedByResize = !0, d && d(), d = Ng(h, 250), ri.hasAnimatedSinceResize && (ri.hasAnimatedSinceResize = !1, this.nodes.forEach(Ta)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: d, hasLayoutChanged: f, hasRelativeLayoutChanged: h, layout: m }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const p = this.options.transition || c.getDefaultTransition() || zg, { onLayoutAnimationStart: x, onLayoutAnimationComplete: y } = c.getProps(), b = !this.targetLayout || !ku(this.targetLayout, m), N = !f && h;
        if (this.options.layoutRoot || this.resumeFrom || N || f && (b || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const v = {
            ...Vs(p, "layout"),
            onPlay: x,
            onComplete: y
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (v.delay = 0, v.type = !1), this.startAnimation(v), this.setAnimationOrigin(d, N, v.path);
        } else
          f || Ta(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = m;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const s = this.getStack();
      s && s.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), nt(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(Og), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && Su(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(Rg), this.nodes.forEach(ka);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Na);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(Lg), this.nodes.forEach(Vg), this.nodes.forEach(Ag), this.nodes.forEach(Mg)) : this.nodes.forEach(Na), this.clearAllSnapshots();
      const a = we.now();
      he.delta = ze(0, 1e3 / 60, a - he.timestamp), he.timestamp = a, he.isProcessing = !0, ji.update.process(he), ji.preRender.process(he), ji.render.process(he), he.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Hs.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(Dg), this.sharedNodes.forEach($g);
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, te.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      te.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    /**
     * Update measurements
     */
    updateSnapshot() {
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !Se(this.snapshot.measuredBox.x) && !Se(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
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
      const s = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !wu(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, d = c !== this.prevTransformTemplateValue;
      s && this.instance && (a || yt(this.latestValues) || d) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(s = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return s && (l = this.removeTransform(l)), _g(l), {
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
      if (!(this.scroll?.wasRoot || this.path.some(Ug))) {
        const { scroll: c } = this.root;
        c && (We(a.x, c.offset.x), We(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(s) {
      const a = fe();
      if (Oe(a, s), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: d, options: f } = c;
        c !== this.root && d && f.layoutScroll && (d.wasRoot && Oe(a, s), We(a.x, d.offset.x), We(a.y, d.offset.y));
      }
      return a;
    }
    applyTransform(s, a = !1, l) {
      const c = l || fe();
      Oe(c, s);
      for (let d = 0; d < this.path.length; d++) {
        const f = this.path[d];
        !a && f.options.layoutScroll && f.scroll && f !== f.root && (We(c.x, -f.scroll.offset.x), We(c.y, -f.scroll.offset.y)), yt(f.latestValues) && Zn(c, f.latestValues, f.layout?.layoutBox);
      }
      return yt(this.latestValues) && Zn(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(s) {
      const a = fe();
      Oe(a, s);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!yt(c.latestValues))
          continue;
        let d;
        c.instance && (Br(c.latestValues) && c.updateSnapshot(), d = fe(), Oe(d, c.measurePageBox())), ha(a, c.latestValues, c.snapshot?.layoutBox, d);
      }
      return yt(this.latestValues) && ha(a, this.latestValues), a;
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
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = fe(), this.targetWithTransforms = fe()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), dg(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : Oe(this.target, this.layout.layoutBox), nu(this.target, this.targetDelta)) : Oe(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Br(this.parent.latestValues) || tu(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(s, a, l) {
      this.relativeParent = s, this.linkedParentVersion = s.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = fe(), this.relativeTargetOrigin = fe(), pi(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), Oe(this.relativeTarget, this.relativeTargetOrigin);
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
      Oe(this.layoutCorrected, this.layout.layoutBox);
      const f = this.treeScale.x, h = this.treeScale.y;
      bp(this.layoutCorrected, this.treeScale, this.path, a), s.layout && !s.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (s.target = s.layout.layoutBox, s.targetWithTransforms = fe());
      const { target: m } = s;
      if (!m) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (aa(this.prevProjectionDelta.x, this.projectionDelta.x), aa(this.prevProjectionDelta.y, this.projectionDelta.y)), fn(this.projectionDelta, this.layoutCorrected, m, this.latestValues), (this.treeScale.x !== f || this.treeScale.y !== h || !ya(this.projectionDelta.x, this.prevProjectionDelta.x) || !ya(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", m));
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
      this.prevProjectionDelta = _t(), this.projectionDelta = _t(), this.projectionDeltaWithTransform = _t();
    }
    setAnimationOrigin(s, a = !1, l) {
      const c = this.snapshot, d = c ? c.latestValues : {}, f = { ...this.latestValues }, h = _t();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const m = fe(), p = c ? c.source : void 0, x = this.layout ? this.layout.source : void 0, y = p !== x, b = this.getStack(), N = !b || b.members.length <= 1, v = !!(y && !N && this.options.crossfade === !0 && !this.path.some(jg));
      this.animationProgress = 0;
      let C;
      const M = l?.interpolateProjection(s);
      this.mixTargetDelta = (P) => {
        const A = P / 1e3, S = M?.(A);
        S ? (h.x.translate = S.x, h.x.scale = oe(s.x.scale, 1, A), h.x.origin = s.x.origin, h.x.originPoint = s.x.originPoint, h.y.translate = S.y, h.y.scale = oe(s.y.scale, 1, A), h.y.origin = s.y.origin, h.y.originPoint = s.y.originPoint) : (Sa(h.x, s.x, A), Sa(h.y, s.y, A)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (pi(m, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), Bg(this.relativeTarget, this.relativeTargetOrigin, m, A), C && pg(this.relativeTarget, C) && (this.isProjectionDirty = !1), C || (C = fe()), Oe(C, this.relativeTarget)), y && (this.animationValues = f, yg(f, d, this.latestValues, A, v, N)), S && S.rotate !== void 0 && (this.animationValues || (this.animationValues = f), this.animationValues.pathRotation = S.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = A;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(s) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (nt(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = te.update(() => {
        ri.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = it(0)), this.motionValue.jump(0, !1), this.currentAnimation = Tu(this.motionValue, [0, 1e3], {
          ...s,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), s.onUpdate && s.onUpdate(a);
          },
          onComplete: () => {
            s.onComplete && s.onComplete(), this.completeAnimation();
          }
        }), Hh(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const s = this.getStack();
      s && s.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(Sg), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const s = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = s;
      let { target: d } = s;
      if (!(!a || !d || !l)) {
        if (this !== s && this.layout && l && Au(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          d = this.target || fe();
          const f = Se(this.layout.layoutBox.x);
          d.x.min = s.target.x.min, d.x.max = d.x.min + f;
          const h = Se(this.layout.layoutBox.y);
          d.y.min = s.target.y.min, d.y.max = d.y.min + h;
        }
        Oe(a, d), Zn(a, c), fn(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(s, a) {
      this.sharedNodes.has(s) || this.sharedNodes.set(s, new Tg()), this.sharedNodes.get(s).add(a);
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
      l.z && Xi("z", s, c, this.animationValues);
      for (let d = 0; d < Yi.length; d++)
        Xi(`rotate${Yi[d]}`, s, c, this.animationValues), Xi(`skew${Yi[d]}`, s, c, this.animationValues);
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
        this.needsReset = !1, s.visibility = "", s.opacity = "", s.pointerEvents = ii(a?.pointerEvents) || "", s.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (s.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, s.pointerEvents = ii(a?.pointerEvents) || ""), this.hasProjected && !yt(this.latestValues) && (s.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      s.visibility = "";
      const d = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let f = gg(this.projectionDeltaWithTransform, this.treeScale, d);
      l && (f = l(d, f)), s.transform = f;
      const { x: h, y: m } = this.projectionDelta;
      s.transformOrigin = `${h.origin * 100}% ${m.origin * 100}% 0`, c.animationValues ? s.opacity = c === this ? d.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : d.opacityExit : s.opacity = c === this ? d.opacity !== void 0 ? d.opacity : "" : d.opacityExit !== void 0 ? d.opacityExit : 0;
      for (const p in zr) {
        if (d[p] === void 0)
          continue;
        const { correct: x, applyTo: y, isCSSVariable: b } = zr[p], N = f === "none" ? d[p] : x(d[p], c);
        if (y) {
          const v = y.length;
          for (let C = 0; C < v; C++)
            s[y[C]] = N;
        } else
          b ? this.options.visualElement.renderState.vars[p] = N : s[p] = N;
      }
      this.options.layoutId && (s.pointerEvents = c === this ? ii(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((s) => s.currentAnimation?.stop()), this.root.nodes.forEach(ka), this.root.sharedNodes.clear();
    }
  };
}
function Ag(e) {
  e.updateLayout();
}
function Mg(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, o = t.source !== e.layout.source;
    if (r === "size")
      Ue((d) => {
        const f = o ? t.measuredBox[d] : t.layoutBox[d], h = Se(f);
        f.min = n[d].min, f.max = f.min + h;
      });
    else if (r === "x" || r === "y") {
      const d = r === "x" ? "y" : "x";
      _r(o ? t.measuredBox[d] : t.layoutBox[d], n[d]);
    } else Au(r, t.layoutBox, n) && Ue((d) => {
      const f = o ? t.measuredBox[d] : t.layoutBox[d], h = Se(n[d]);
      f.max = f.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[d].max = e.relativeTarget[d].min + h);
    });
    const s = _t();
    fn(s, n, t.layoutBox);
    const a = _t();
    o ? fn(a, e.applyTransform(i, !0), t.measuredBox) : fn(a, n, t.layoutBox);
    const l = !wu(s);
    let c = !1;
    if (!e.resumeFrom) {
      const d = e.getClosestProjectingParent();
      if (d && !d.resumeFrom) {
        const { snapshot: f, layout: h } = d;
        if (f && h) {
          const m = e.options.layoutAnchor || void 0, p = fe();
          pi(p, t.layoutBox, f.layoutBox, m);
          const x = fe();
          pi(x, n, h.layoutBox, m), ku(p, x) || (c = !0), d.options.layoutRoot && (e.relativeTarget = x, e.relativeTargetOrigin = p, e.relativeParent = d);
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
function Pg(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function Eg(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function Dg(e) {
  e.clearSnapshot();
}
function ka(e) {
  e.clearMeasurements();
}
function Rg(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function Na(e) {
  e.isLayoutDirty = !1;
}
function Lg(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function Vg(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function Ta(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function Fg(e) {
  e.resolveTargetDelta();
}
function Ig(e) {
  e.calcProjection();
}
function Og(e) {
  e.resetSkewAndRotation();
}
function $g(e) {
  e.removeLeadSnapshot();
}
function Sa(e, t, n) {
  e.translate = oe(t.translate, 0, n), e.scale = oe(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function Ca(e, t, n, i) {
  e.min = oe(t.min, n.min, i), e.max = oe(t.max, n.max, i);
}
function Bg(e, t, n, i) {
  Ca(e.x, t.x, n.x, i), Ca(e.y, t.y, n.y, i);
}
function jg(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const zg = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, Aa = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), Ma = Aa("applewebkit/") && !Aa("chrome/") ? Math.round : je;
function Pa(e) {
  e.min = Ma(e.min), e.max = Ma(e.max);
}
function _g(e) {
  Pa(e.x), Pa(e.y);
}
function Au(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !ug(xa(t), xa(n), 0.2);
}
function Ug(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const Wg = Cu({
  attachResizeListener: (e, t) => vn(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), Qi = {
  current: void 0
}, Mu = Cu({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!Qi.current) {
      const e = new Wg({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), Qi.current = e;
    }
    return Qi.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), Ai = Qt({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function Ea(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function Hg(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const o = Ea(r, t);
      return !n && typeof o == "function" && (n = !0), o;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const o = i[r];
          typeof o == "function" ? o() : Ea(e[r], null);
        }
      };
  };
}
function Gg(...e) {
  return wi.useCallback(Hg(...e), e);
}
class qg extends wi.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (Gt(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = Gt(i) && i.offsetWidth || 0, o = Gt(i) && i.offsetHeight || 0, s = getComputedStyle(n), a = this.props.sizeRef.current;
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
function Kg({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: o }) {
  const s = Le(), a = V(null), l = V({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = ye(Ai), d = o !== !1 ? e.props?.ref ?? e?.ref : void 0, f = Gg(a, d);
  return is(() => {
    const { width: h, height: m, top: p, left: x, right: y, bottom: b, direction: N } = l.current;
    if (t || o === !1 || !a.current || !h || !m)
      return;
    const v = N === "rtl", C = n === "left" ? v ? `right: ${y}` : `left: ${x}` : v ? `left: ${x}` : `right: ${y}`, M = i === "bottom" ? `bottom: ${b}` : `top: ${p}`;
    a.current.dataset.motionPopId = s;
    const P = document.createElement("style");
    c && (P.nonce = c);
    const A = r ?? document.head;
    return A.appendChild(P), P.sheet && P.sheet.insertRule(`
          [data-motion-pop-id="${s}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${m}px !important;
            ${C}px !important;
            ${M}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), A.contains(P) && A.removeChild(P);
    };
  }, [t]), u(qg, { isPresent: t, childRef: a, sizeRef: l, pop: o, children: o === !1 ? e : wi.cloneElement(e, { ref: f }) });
}
const Yg = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: o, mode: s, anchorX: a, anchorY: l, root: c }) => {
  const d = An(Xg), f = Le(), h = V(n), m = V(i);
  pn(() => {
    h.current = n, m.current = i;
  });
  let p = !0, x = pe(() => (p = !1, {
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
      d.delete(y), !h.current && !d.size && m.current?.();
    })
  }), [n, d, i]);
  return o && p && (x = { ...x }), pe(() => {
    d.forEach((y, b) => d.set(b, !1));
  }, [n]), wi.useEffect(() => {
    !n && !d.size && i && i();
  }, [n]), e = u(Kg, { pop: s === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), u(Mn.Provider, { value: x, children: e });
};
function Xg() {
  return /* @__PURE__ */ new Map();
}
function Pu(e = !0) {
  const t = ye(Mn);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, o = Le();
  z(() => {
    if (e)
      return r(o);
  }, [e]);
  const s = le(() => e && i && i(o), [o, i, e]);
  return !n && i ? [!1, s] : [!0];
}
function Qg() {
  return Zg(ye(Mn));
}
function Zg(e) {
  return e === null ? !0 : e.isPresent;
}
const jn = (e) => e.key || "";
function Da(e) {
  const t = [];
  return rf.forEach(e, (n) => {
    sf(n) && t.push(n);
  }), t;
}
const ke = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: o = "sync", propagate: s = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [d, f] = Pu(s), h = pe(() => Da(e), [e]), m = s && !d ? [] : h.map(jn), p = V(!0), x = V(h), y = An(() => /* @__PURE__ */ new Map()), b = V(/* @__PURE__ */ new Set()), [N, v] = R(h), [C, M] = R(h);
  pn(() => {
    s && !d && !C.length && f?.();
  }, [d, s, C.length, f]), pn(() => {
    p.current = !1, x.current = h;
    for (let S = 0; S < C.length; S++) {
      const E = jn(C[S]);
      m.includes(E) ? (y.delete(E), b.current.delete(E)) : y.get(E) !== !0 && y.set(E, !1);
    }
  }, [C, m.length, m.join("-")]);
  const P = [];
  if (h !== N) {
    let S = [...h], E = 0;
    for (const w of C) {
      const _ = m.indexOf(jn(w));
      _ === -1 ? (S.splice(E++, 0, w), P.push(w)) : E = _ + P.length + 1;
    }
    return o === "wait" && P.length && (S = P), M(Da(S)), v(h), null;
  }
  process.env.NODE_ENV !== "production" && o === "wait" && C.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: A } = ye(ms);
  return u(X, { children: C.map((S) => {
    const E = jn(S), w = s && !d ? !1 : h === C || m.includes(E), _ = () => {
      if (b.current.has(E))
        return;
      if (y.has(E))
        b.current.add(E), y.set(E, !0);
      else
        return;
      let G = !0;
      y.forEach(($) => {
        $ || (G = !1);
      }), G && (A?.(), M(x.current), s && f?.(), i && i());
    };
    return u(Yg, { isPresent: w, initial: !p.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: o, root: c, onExitComplete: w ? void 0 : _, anchorX: a, anchorY: l, children: S }, E);
  }) });
}, Eu = Qt({ strict: !1 }), Ra = {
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
let La = !1;
function Jg() {
  if (La)
    return;
  const e = {};
  for (const t in Ra)
    e[t] = {
      isEnabled: (n) => Ra[t].some((i) => !!n[i])
    };
  uu(e), La = !0;
}
function Du() {
  return Jg(), qp();
}
function e0(e) {
  const t = Du();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  uu(t);
}
const Mi = /* @__PURE__ */ Qt({});
function t0(e, t) {
  if (Ci(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || bn(n) ? n : void 0,
      animate: bn(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function n0(e) {
  const { initial: t, animate: n } = t0(e, ye(Mi));
  return pe(() => ({ initial: t, animate: n }), [Va(t), Va(n)]);
}
function Va(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const Xs = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function Ru(e, t, n) {
  for (const i in t)
    !ge(t[i]) && !hu(i, n) && (e[i] = t[i]);
}
function i0({ transformTemplate: e }, t) {
  return pe(() => {
    const n = Xs();
    return _s(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function r0(e, t) {
  const n = e.style || {}, i = {};
  return Ru(i, n, e), Object.assign(i, i0(e, t)), i;
}
function s0(e, t) {
  const n = {}, i = r0(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const Lu = () => ({
  ...Xs(),
  attrs: {}
});
function o0(e, t, n, i) {
  const r = pe(() => {
    const o = Lu();
    return Zc(o, t, pu(i), e.transformTemplate, e.style), {
      ...o.attrs,
      style: { ...o.style }
    };
  }, [t]);
  if (e.style) {
    const o = {};
    Ru(o, e.style, e), r.style = { ...o, ...r.style };
  }
  return r;
}
const a0 = /* @__PURE__ */ new Set([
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
function gi(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || a0.has(e);
}
function l0(e, t) {
  return e.startsWith("on") ? !gi(e) : t?.(e) ?? !gi(e);
}
function c0(e, t, n, i) {
  const r = {};
  for (const o in e)
    o === "values" && typeof e.values == "object" || ge(e[o]) || (l0(o, i) || n === !0 && gi(o) || !t && !gi(o) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && o.startsWith("onDrag")) && (r[o] = e[o]);
  return r;
}
const u0 = [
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
function Qs(e) {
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
      !!(u0.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function d0(e, t, n, { latestValues: i }, r, o = !1, s, a) {
  const c = (s ?? Qs(e) ? o0 : s0)(t, i, r, e), d = c0(t, typeof e == "string", o, a), f = e !== rs ? { ...d, ...c, ref: n } : {}, { children: h } = t, m = pe(() => ge(h) ? h.get() : h, [h]);
  return of(e, {
    ...f,
    children: m
  });
}
function f0({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: h0(n, i, r, e),
    renderState: t()
  };
}
function h0(e, t, n, i) {
  const r = {}, o = i(e, {});
  for (const h in o)
    r[h] = ii(o[h]);
  let { initial: s, animate: a } = e;
  const l = Ci(e), c = lu(e);
  t && c && !l && e.inherit !== !1 && (s === void 0 && (s = t.initial), a === void 0 && (a = t.animate));
  let d = n ? n.initial === !1 : !1;
  d = d || s === !1;
  const f = d ? a : s;
  if (f && typeof f != "boolean" && !Si(f)) {
    const h = Array.isArray(f) ? f : [f];
    for (let m = 0; m < h.length; m++) {
      const p = Fs(e, h[m]);
      if (p) {
        const { transitionEnd: x, transition: y, ...b } = p;
        for (const N in b) {
          let v = b[N];
          if (Array.isArray(v)) {
            const C = d ? v.length - 1 : 0;
            v = v[C];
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
const Vu = (e) => (t, n) => {
  const i = ye(Mi), r = ye(Mn), o = () => f0(e, t, i, r);
  return n ? o() : An(o);
}, m0 = /* @__PURE__ */ Vu({
  scrapeMotionValuesFromProps: Ys,
  createRenderState: Xs
}), p0 = /* @__PURE__ */ Vu({
  scrapeMotionValuesFromProps: gu,
  createRenderState: Lu
}), g0 = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function x0(e, t, n) {
  const i = V(n);
  is(() => {
    i.current = n;
  });
  const r = V(null);
  return le((o) => {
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
const Fu = Qt({});
function It(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function y0(e, t, n, i, r, o) {
  const { visualElement: s } = ye(Mi), a = ye(Eu), l = ye(Mn), c = ye(Ai), d = c.reducedMotion, f = c.skipAnimations, h = V(null), m = V(!1);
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
  const p = h.current, x = ye(Fu);
  p && !p.projection && r && (p.type === "html" || p.type === "svg") && b0(h.current, n, r, x);
  const y = V(!1);
  is(() => {
    p && y.current && p.update(n, l);
  });
  const b = n[Wc], N = V(!!b && typeof window < "u" && !window.MotionHandoffIsComplete?.(b) && window.MotionHasOptimisedAnimation?.(b));
  return pn(() => {
    m.current = !0, p && (y.current = !0, window.MotionIsMounted = !0, p.updateFeatures(), p.scheduleRenderMicrotask(), N.current && p.animationState && p.animationState.animateChanges());
  }), z(() => {
    p && (!N.current && p.animationState && p.animationState.animateChanges(), N.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(b);
    }), N.current = !1), p.enteringChildren = void 0);
  }), p;
}
function b0(e, t, n, i) {
  const { layoutId: r, layout: o, drag: s, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: d, layoutCrossfade: f } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : Iu(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: o,
    alwaysMeasureLayout: !!s || a && It(a),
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
function Iu(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : Iu(e.parent);
}
function Zi(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && e0(i);
  const o = n ? n === "svg" : Qs(e), s = o ? p0 : m0;
  function a(c, d) {
    let f;
    const h = {
      ...ye(Ai),
      ...c,
      layoutId: v0(c)
    }, { isStatic: m, isValidProp: p } = h, x = n0(c), y = s(c, m);
    if (!m && typeof window < "u") {
      w0(h, i);
      const b = k0(h);
      f = b.MeasureLayout, x.visualElement = y0(e, y, h, r, b.ProjectionNode, o);
    }
    return g(Mi.Provider, { value: x, children: [f && x.visualElement ? u(f, { visualElement: x.visualElement, ...h }) : null, d0(e, c, x0(y, x.visualElement, d), y, m, t, o, p)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = ss(a);
  return l[g0] = e, l;
}
function v0({ layoutId: e }) {
  const t = ye(ms).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function w0(e, t) {
  const n = ye(Eu).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? Mt(!1, i, "lazy-strict-mode") : Re(!1, i, "lazy-strict-mode");
  }
}
function k0(e) {
  const t = Du(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function N0(e, t) {
  if (typeof Proxy > "u")
    return Zi;
  const n = /* @__PURE__ */ new Map(), i = (o, s) => Zi(o, s, e, t), r = (o, s) => (process.env.NODE_ENV !== "production" && ki(!1, "motion() is deprecated. Use motion.create() instead."), i(o, s));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (o, s) => s === "create" ? i : (n.has(s) || n.set(s, Zi(s, void 0, e, t)), n.get(s))
  });
}
const T0 = (e, t) => t.isSVG ?? Qs(e) ? new Jp(t) : new Qp(t, {
  allowProjection: e !== rs
});
class S0 extends mt {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = rg(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    Si(t) && (this.unmountControls = t.subscribe(this.node));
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
let C0 = 0;
class A0 extends mt {
  constructor() {
    super(...arguments), this.id = C0++, this.isExitComplete = !1;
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
          const a = Tt(this.node, o, s);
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
const M0 = {
  animation: {
    Feature: S0
  },
  exit: {
    Feature: A0
  }
};
function Ln(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const P0 = (e) => (t) => Gs(t) && e(t, Ln(t));
function hn(e, t, n, i) {
  return vn(e, t, P0(n), i);
}
const Ou = ({ current: e }) => e ? e.ownerDocument.defaultView : null, Fa = (e, t) => Math.abs(e - t);
function E0(e, t) {
  const n = Fa(e.x, t.x), i = Fa(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const Ia = /* @__PURE__ */ new Set(["auto", "scroll"]);
class $u {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: o = !1, distanceThreshold: s = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (p) => {
      this.handleScroll(p.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = zn(this.lastRawMoveEventInfo, this.transformPagePoint));
      const p = Ji(this.lastMoveEventInfo, this.history), x = this.startEvent !== null, y = E0(p.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!x && !y)
        return;
      const { point: b } = p, { timestamp: N } = he;
      this.history.push({ ...b, timestamp: N });
      const { onStart: v, onMove: C } = this.handlers;
      x || (v && v(this.lastMoveEvent, p), this.startEvent = this.lastMoveEvent), C && C(this.lastMoveEvent, p);
    }, this.handlePointerMove = (p, x) => {
      this.lastMoveEvent = p, this.lastRawMoveEventInfo = x, this.lastMoveEventInfo = zn(x, this.transformPagePoint), te.update(this.updatePoint, !0);
    }, this.handlePointerUp = (p, x) => {
      this.end();
      const { onEnd: y, onSessionEnd: b, resumeAnimation: N } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && N && N(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const v = Ji(p.type === "pointercancel" ? this.lastMoveEventInfo : zn(x, this.transformPagePoint), this.history);
      this.startEvent && y && y(p, v), b && b(p, v);
    }, !Gs(t))
      return;
    this.dragSnapToOrigin = o, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = s, this.contextWindow = r || window;
    const l = Ln(t), c = zn(l, this.transformPagePoint), { point: d } = c, { timestamp: f } = he;
    this.history = [{ ...d, timestamp: f }];
    const { onSessionStart: h } = n;
    h && h(t, Ji(c, this.history));
    const m = { passive: !0, capture: !0 };
    this.removeListeners = Pn(hn(this.contextWindow, "pointermove", this.handlePointerMove, m), hn(this.contextWindow, "pointerup", this.handlePointerUp, m), hn(this.contextWindow, "pointercancel", this.handlePointerUp, m)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (Ia.has(i.overflowX) || Ia.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    o.x === 0 && o.y === 0 || (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += o.x, this.lastMoveEventInfo.point.y += o.y) : this.history.length > 0 && (this.history[0].x -= o.x, this.history[0].y -= o.y), this.scrollPositions.set(t, r), te.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), nt(this.updatePoint);
  }
}
function zn(e, t) {
  return t ? { point: t(e.point) } : e;
}
function Oa(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function Ji({ point: e }, t) {
  return {
    point: e,
    delta: Oa(e, Bu(t)),
    offset: Oa(e, D0(t)),
    velocity: R0(t, 0.1)
  };
}
function D0(e) {
  return e[0];
}
function Bu(e) {
  return e[e.length - 1];
}
function R0(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = Bu(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ Me(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ Me(t) * 2 && (i = e[1]);
  const o = /* @__PURE__ */ Ee(r.timestamp - i.timestamp);
  if (o === 0)
    return { x: 0, y: 0 };
  const s = {
    x: (r.x - i.x) / o,
    y: (r.y - i.y) / o
  };
  return s.x === 1 / 0 && (s.x = 0), s.y === 1 / 0 && (s.y = 0), s;
}
function L0(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? oe(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? oe(n, e, i.max) : Math.min(e, n)), e;
}
function $a(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function V0(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: $a(e.x, n, r),
    y: $a(e.y, t, i)
  };
}
function Ba(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function F0(e, t) {
  return {
    x: Ba(e.x, t.x),
    y: Ba(e.y, t.y)
  };
}
function I0(e, t) {
  let n = 0.5;
  const i = Se(e), r = Se(t);
  return r > i ? n = /* @__PURE__ */ Yt(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ Yt(e.min, e.max - r, t.min)), ze(0, 1, n);
}
function O0(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Ur = 0.35;
function $0(e = Ur) {
  return e === !1 ? e = 0 : e === !0 && (e = Ur), {
    x: ja(e, "left", "right"),
    y: ja(e, "top", "bottom")
  };
}
function ja(e, t, n) {
  return {
    min: za(e, t),
    max: za(e, n)
  };
}
function za(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const B0 = /* @__PURE__ */ new WeakMap();
class j0 {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = fe(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const o = (f) => {
      n && this.snapToCursor(Ln(f).point), this.stopAnimation();
    }, s = (f, h) => {
      const { drag: m, dragPropagation: p, onDragStart: x } = this.getProps();
      if (m && !p && (this.openDragLock && this.openDragLock(), this.openDragLock = Cp(m), !this.openDragLock))
        return;
      this.latestPointerEvent = f, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), Ue((b) => {
        let N = this.getAxisMotionValue(b).get() || 0;
        if (Ge.test(N)) {
          const { projection: v } = this.visualElement;
          if (v && v.layout) {
            const C = v.layout.layoutBox[b];
            C && (N = Se(C) * (parseFloat(N) / 100));
          }
        }
        this.originPoint[b] = N;
      }), x && te.update(() => x(f, h), !1, !0), Or(this.visualElement, "transform");
      const { animationState: y } = this.visualElement;
      y && y.setActive("whileDrag", !0);
    }, a = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h;
      const { dragPropagation: m, dragDirectionLock: p, onDirectionLock: x, onDrag: y } = this.getProps();
      if (!m && !this.openDragLock)
        return;
      const { offset: b } = h;
      if (p && this.currentDirection === null) {
        this.currentDirection = _0(b), this.currentDirection !== null && x && x(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, b), this.updateAxis("y", h.point, b), this.visualElement.render(), y && te.update(() => y(f, h), !1, !0);
    }, l = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h, this.stop(f, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: f } = this.getProps();
      (f || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: d } = this.getProps();
    this.panSession = new $u(t, {
      onSessionStart: o,
      onStart: s,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: d,
      distanceThreshold: i,
      contextWindow: Ou(this.visualElement),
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
    a && te.postRender(() => a(i, r));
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
    if (!i || !_n(t, r, this.currentDirection))
      return;
    const o = this.getAxisMotionValue(t);
    let s = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (s = L0(s, this.constraints[t], this.elastic[t])), o.set(s);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && It(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = V0(i.layoutBox, t) : this.constraints = !1, this.elastic = $0(n), r !== this.constraints && !It(t) && i && this.constraints && !this.hasMutatedConstraints && Ue((o) => {
      this.constraints !== !1 && this.getAxisMotionValue(o) && (this.constraints[o] = O0(i.layoutBox[o], this.constraints[o]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !It(t))
      return !1;
    const i = t.current;
    Re(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const o = vp(i, r.root, this.visualElement.getTransformPagePoint());
    let s = F0(r.layout.layoutBox, o);
    if (n) {
      const a = n(xp(s));
      this.hasMutatedConstraints = !!a, a && (s = eu(a));
    }
    return s;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: o, dragSnapToOrigin: s, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = Ue((d) => {
      if (!_n(d, n, this.currentDirection))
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
    return Or(this.visualElement, t), i.start(Ti(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    Ue((t) => this.getAxisMotionValue(t).stop());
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
    Ue((n) => {
      const { drag: i } = this.getProps();
      if (!_n(n, i, this.currentDirection))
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
    if (!It(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    Ue((s) => {
      const a = this.getAxisMotionValue(s);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[s] = I0({ min: l, max: l }, this.constraints[s]);
      }
    });
    const { transformTemplate: o } = this.visualElement.getProps();
    this.visualElement.current.style.transform = o ? o({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), Ue((s) => {
      if (!_n(s, t, null))
        return;
      const a = this.getAxisMotionValue(s), { min: l, max: c } = this.constraints[s];
      a.set(oe(l, c, r[s]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    B0.set(this.visualElement, this);
    const t = this.visualElement.current, n = hn(t, "pointerdown", (c) => {
      const { drag: d, dragListener: f = !0 } = this.getProps(), h = c.target, m = h !== t && Rp(h);
      d && f && !m && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      It(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = z0(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: o } = this.visualElement, s = o.addEventListener("measure", r);
    o && !o.layout && (o.root && o.root.updateScroll(), o.updateLayout()), te.read(r);
    const a = vn(window, "resize", () => this.scalePositionWithinConstraints()), l = o.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: d }) => {
      this.isDragging && d && (Ue((f) => {
        const h = this.getAxisMotionValue(f);
        h && (this.originPoint[f] += c[f].translate, h.set(h.get() + c[f].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), s(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: o = !1, dragElastic: s = Ur, dragMomentum: a = !0 } = t;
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
function _a(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function z0(e, t, n) {
  const i = ta(e, _a(n)), r = ta(t, _a(n));
  return () => {
    i(), r();
  };
}
function _n(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function _0(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class U0 extends mt {
  constructor(t) {
    super(t), this.removeGroupControls = je, this.removeListeners = je, this.controls = new j0(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || je;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const er = (e) => (t, n) => {
  e && te.update(() => e(t, n), !1, !0);
};
class W0 extends mt {
  constructor() {
    super(...arguments), this.removePointerDownListener = je;
  }
  onPointerDown(t) {
    this.session = new $u(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: Ou(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: er(t),
      onStart: er(n),
      onMove: er(i),
      onEnd: (o, s) => {
        delete this.session, r && te.postRender(() => r(o, s));
      }
    };
  }
  mount() {
    this.removePointerDownListener = hn(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let tr = !1;
class H0 extends af {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: o } = t;
    o && (n.group && n.group.add(o), i && i.register && r && i.register(o), tr && o.root.didUpdate(), o.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), o.setOptions({
      ...o.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), ri.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: o } = this.props, { projection: s } = i;
    return s && (s.isPresent = o, t.layoutDependency !== n && s.setOptions({
      ...s.options,
      layoutDependency: n
    }), tr = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== o ? s.willUpdate() : this.safeToRemove(), t.isPresent !== o && (o ? s.promote() : s.relegate() || te.postRender(() => {
      const a = s.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), Hs.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    tr = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function ju(e) {
  const [t, n] = Pu(), i = ye(ms);
  return u(H0, { ...e, layoutGroup: i, switchLayoutGroup: ye(Fu), isPresent: t, safeToRemove: n });
}
const G0 = {
  pan: {
    Feature: W0
  },
  drag: {
    Feature: U0,
    ProjectionNode: Mu,
    MeasureLayout: ju
  }
};
function Ua(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, o = i[r];
  o && te.postRender(() => o(t, Ln(t)));
}
class q0 extends mt {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = Mp(t, (n, i) => (Ua(this.node, i, "Start"), (r) => Ua(this.node, r, "End"))));
  }
  unmount() {
  }
}
class K0 extends mt {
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
    this.unmount = Pn(vn(this.node.current, "focus", () => this.onFocus()), vn(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function Wa(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), o = i[r];
  o && te.postRender(() => o(t, Ln(t)));
}
class Y0 extends mt {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = Vp(t, (r, o) => (Wa(this.node, o, "Start"), (s, { success: a }) => Wa(this.node, s, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Wr = /* @__PURE__ */ new WeakMap(), nr = /* @__PURE__ */ new WeakMap(), X0 = (e) => {
  const t = Wr.get(e.target);
  t && t(e);
}, Q0 = (e) => {
  e.forEach(X0);
};
function Z0({ root: e, ...t }) {
  const n = e || document;
  nr.has(n) || nr.set(n, {});
  const i = nr.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(Q0, { root: e, ...t })), i[r];
}
function J0(e, t, n) {
  const i = Z0(t);
  return Wr.set(e, n), i.observe(e), () => {
    Wr.delete(e), i.unobserve(e);
  };
}
const e1 = {
  some: 0,
  all: 1
};
class t1 extends mt {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: o } = t, s = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : e1[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, o && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: d, onViewportLeave: f } = this.node.getProps(), h = c ? d : f;
      h && h(l);
    };
    this.stopObserver = J0(this.node.current, s, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(n1(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function n1({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const i1 = {
  inView: {
    Feature: t1
  },
  tap: {
    Feature: Y0
  },
  focus: {
    Feature: K0
  },
  hover: {
    Feature: q0
  }
}, r1 = {
  layout: {
    ProjectionNode: Mu,
    MeasureLayout: ju
  }
}, s1 = {
  ...M0,
  ...i1,
  ...G0,
  ...r1
}, o1 = /* @__PURE__ */ N0(s1, T0);
function zu(e) {
  const t = An(() => it(e)), { isStatic: n } = ye(Ai);
  if (n) {
    const [, i] = R(e);
    z(() => t.on("change", i), []);
  }
  return t;
}
function _u(e, t) {
  const n = zu(t()), i = () => n.set(t());
  return i(), pn(() => {
    const r = () => te.preRender(i, !1, !0), o = e.map((s) => s.on("change", r));
    return () => {
      o.forEach((s) => s()), nt(i);
    };
  }), n;
}
function a1(e) {
  un.current = [], e();
  const t = _u(un.current, e);
  return un.current = void 0, t;
}
function l1(e, t, n, i) {
  if (typeof e == "function")
    return a1(e);
  const o = typeof t == "function" ? t : Wp(t, n, i), s = Array.isArray(e) ? Ha(e, o) : Ha([e], ([l]) => o(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (s.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), s;
}
function Ha(e, t) {
  const n = An(() => []);
  return _u(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function ue() {
  !Ks.current && cu();
  const [e] = R(hi.current);
  return process.env.NODE_ENV !== "production" && ki(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function Zs(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function Uu(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && Zs(t) ? Bs(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function c1(e, t, n) {
  return e * (t + 1) + n * t;
}
function Ga(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function u1(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (Ct(e, r), i--);
  }
}
function d1(e, t, n, i, r, o) {
  u1(e, r, o);
  for (let s = 0; s < t.length; s++)
    e.push({
      value: t[s],
      at: oe(r, o, i[s]),
      easing: /* @__PURE__ */ cc(n, s)
    });
}
function f1(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function h1(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const m1 = "easeInOut", ir = 20;
function p1(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const o = t.duration || 0.3, s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let d = 0, f = 0, h = 0;
  for (let m = 0; m < e.length; m++) {
    const p = e[m];
    if (typeof p == "string") {
      c.set(p, f);
      continue;
    } else if (!Array.isArray(p)) {
      c.set(p.name, Ga(f, p.at, d, c));
      continue;
    }
    let [x, y, b = {}] = p;
    b.at !== void 0 && (f = Ga(f, b.at, d, c));
    let N = 0;
    const v = (C, M, P, A = 0, S = 0) => {
      const E = g1(C), { delay: w = 0, times: _ = Ac(E), type: G = t.type || "keyframes", repeat: $, repeatType: ne, repeatDelay: B = 0, ...ee } = M;
      let { ease: J = t.ease || "easeOut", duration: q } = M;
      const L = typeof w == "function" ? w(A, S) : w, U = E.length, re = Ls(G) ? G : r?.[G || "keyframes"];
      if (U <= 2 && re) {
        let D = 100;
        if (U === 2 && b1(E)) {
          const Z = E[1] - E[0];
          D = Math.abs(Z);
        }
        const W = {
          ...t,
          ...ee
        };
        q !== void 0 && (W.duration = /* @__PURE__ */ Me(q));
        const Y = kc(W, D, re);
        J = Y.ease, q = Y.duration;
      }
      q ?? (q = o);
      const O = f + L;
      _.length === 1 && _[0] === 0 && (_[1] = 1);
      const k = _.length - E.length;
      if (k > 0 && Cc(_, k), E.length === 1 && E.unshift(null), $ && Mt($ < ir, `Sequence segments can't repeat ${$} times — ignoring repeat option. Use a value below ${ir} or apply repeat at the sequence level instead.`), $ && $ < ir) {
        const D = q > 0 ? B / q : 0;
        q = c1(q, $, B);
        const W = [...E], Y = [..._];
        J = Array.isArray(J) ? [...J] : [J];
        const Z = [...J], F = ne === "reverse" || ne === "mirror";
        let at = W, Fe = Z;
        F && (at = [...W].reverse(), ne === "reverse" && (Fe = [...Z].reverse().map((Ne) => typeof Ne == "function" ? /* @__PURE__ */ bs(Ne) : Ne)));
        for (let Ne = 0; Ne < $; Ne++) {
          const lt = F && Ne % 2 === 0, ct = lt ? at : W, Xe = lt ? Fe : Z, xe = (Ne + 1) * (1 + D);
          D > 0 && (E.push(E[E.length - 1]), _.push(xe), J.push("linear")), E.push(...ct);
          for (let ie = 0; ie < ct.length; ie++)
            _.push(Y[ie] + xe), J.push(ie === 0 ? "linear" : /* @__PURE__ */ cc(Xe, ie - 1));
        }
        f1(_, $, D);
      }
      const T = O + q;
      d1(P, E, J, _, O, T), N = Math.max(L + q, N), h = Math.max(T, h);
    };
    if (ge(x)) {
      const C = qa(x, a);
      v(y, b, Ka("default", C));
    } else {
      const C = Uu(x, y, i, l), M = C.length;
      for (let P = 0; P < M; P++) {
        y = y, b = b;
        const A = C[P], S = qa(A, a);
        for (const E in y)
          v(y[E], x1(b, E), Ka(E, S), P, M);
      }
    }
    d = f, f += N;
  }
  return a.forEach((m, p) => {
    for (const x in m) {
      const y = m[x];
      y.sort(h1);
      const b = [], N = [], v = [];
      for (let A = 0; A < y.length; A++) {
        const { at: S, value: E, easing: w } = y[A];
        b.push(E), N.push(/* @__PURE__ */ Yt(0, h, S)), v.push(w || "easeOut");
      }
      N[0] !== 0 && (N.unshift(0), b.unshift(b[0]), v.unshift(m1)), N[N.length - 1] !== 1 && (N.push(1), b.push(null)), s.has(p) || s.set(p, {
        keyframes: {},
        transition: {}
      });
      const C = s.get(p);
      C.keyframes[x] = b;
      const { type: M, ...P } = t;
      C.transition[x] = {
        ...P,
        duration: h,
        ease: v,
        times: N,
        ...n
      };
    }
  }), s;
}
function qa(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function Ka(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function g1(e) {
  return Array.isArray(e) ? e : [e];
}
function x1(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const y1 = (e) => typeof e == "number", b1 = (e) => e.every(y1);
function v1(e, t) {
  return ge(e) || typeof e == "number" || typeof e == "string" && !Zs(t);
}
function Wu(e, t, n, i) {
  const r = [];
  if (v1(e, t))
    r.push(Tu(e, Zs(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const o = Uu(e, t, i), s = o.length;
    Re(!!s, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < s; a++) {
      const l = o[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, s)), l instanceof Element ? r.push(...Tp(l, t, c, au.get(l))) : r.push(...Xc(Zm(l) ?? Sp, l, t, c));
    }
  }
  return r;
}
function w1(e, t, n) {
  const i = [], r = e.map((s) => {
    if (Array.isArray(s) && typeof s[0] == "function") {
      const a = s[0], l = it(0);
      return l.on("change", a), s.length === 1 ? [l, [0, 1]] : s.length === 2 ? [l, [0, 1], s[1]] : [l, s[1], s[2]];
    }
    return s;
  });
  return p1(r, t, n, { spring: yn }).forEach(({ keyframes: s, transition: a }, l) => {
    i.push(...Wu(l, s, a));
  }), i;
}
function k1(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function N1(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(o, s, a) {
    let l = [], c;
    const d = {};
    if (n !== void 0 && (d.reduceMotion = n), i !== void 0 && (d.skipAnimations = i), k1(o)) {
      const { onComplete: h, ...m } = s || {};
      typeof h == "function" && (c = h), l = w1(o, { ...d, ...m }, t);
    } else {
      const { onComplete: h, ...m } = a || {};
      typeof h == "function" && (c = h), l = Wu(o, s, { ...d, ...m }, t);
    }
    const f = new Tm(l);
    return c && f.finished.then(c), t && (t.animations.push(f), f.finished.then(() => {
      Ct(t.animations, f);
    })), f;
  }
  return r;
}
const rr = Object.assign(N1(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: Qm,
  removeEffect: Kc
}), K = o1;
function wn(e) {
  return `REV ${String(Math.max(0, e ?? 0)).padStart(2, "0")}`;
}
function w2(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function Hu(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Vn(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : Hu(t);
}
function Gu(e, t = Date.now()) {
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
function T1(e) {
  return !e || e.length !== 3 ? null : e.map((t) => Math.round(t * 10) / 10).join(" × ");
}
function k2(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function Be(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const S1 = typeof window > "u" ? z : Zt, C1 = ae.out;
function Js(e) {
  const t = V(null), [n, i] = R(0), [r, o] = R(!1), [s, a] = R(e), l = V(e);
  l.current !== e && (l.current = e, s && a(!1)), S1(() => {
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
  const c = ue();
  return {
    ref: t,
    height: n,
    animate: { height: e ? s || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : Q.settle, ease: C1 },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const A1 = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function xi(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function M1({ startedAt: e, className: t }) {
  const [n, i] = R(() => Date.now());
  z(() => {
    const o = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(o);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ u("span", { "aria-hidden": "true", className: t, children: Vn(r) });
}
function qu({ open: e }) {
  const t = ue() === !0;
  return /* @__PURE__ */ u(
    K.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : Q.tick, ease: ae.out },
      children: /* @__PURE__ */ u(H, { name: "chevron-down" })
    }
  );
}
function Ku({ open: e, id: t, className: n, children: i }) {
  const r = Js(e);
  return /* @__PURE__ */ u(K.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function P1(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(xi(e, Date.now()))} seconds`;
  const n = xi(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function Yu({ step: e, defaultOpen: t }) {
  const [n, i] = R(t ?? e.status === "failed");
  z(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = Le(), o = e.status === "running", s = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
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
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("flex shrink-0 items-center", s ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ u(H, { name: A1[e.status] }) }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("mono-label shrink-0", s ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          o ? /* @__PURE__ */ u(M1, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: Vn(xi(e, Date.now())) }),
          c ? /* @__PURE__ */ u(qu, { open: n }) : null,
          /* @__PURE__ */ u("span", { className: "sr-only", children: P1(e) })
        ]
      }
    ),
    /* @__PURE__ */ g(Ku, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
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
function E1(e) {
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
function D1({ steps: e, defaultCollapsed: t }) {
  const [n, i] = R(!t), r = Le();
  z(() => {
    t && i(!1);
  }, [t]);
  const o = e.reduce((s, a) => s + xi(a, Date.now()), 0);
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
            Vn(o)
          ] }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ u(qu, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ u(Ku, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((s) => /* @__PURE__ */ u(Yu, { step: s }, s.id)) })
  ] });
}
function R1({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ u("div", { className: "flex flex-col gap-[2px]", children: E1(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ u(D1, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ u(Yu, { step: n.step }, n.step.id)
  ) });
}
function L1({ findings: e, passed: t }) {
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
function V1({ startedAt: e }) {
  const [t, n] = R(() => Date.now());
  return z(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ u(X, { children: Vn(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function N2({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", o = e.status === "error" ? e.error?.trim().split(`
`).pop() || "Something broke on my end." : null, s = [
    e.revision != null ? wn(e.revision) : null,
    n ? /* @__PURE__ */ u(V1, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? Hu(e.elapsed_s) : null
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
      e.steps.length > 0 ? /* @__PURE__ */ u(R1, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ u(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ u(L1, { findings: e.findings, passed: i }) : null,
      o ? /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: o }) : null
    ] })
  ] });
}
function Ya(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const kn = Ei(/[A-Za-z]/), eo = Ei(/[\dA-Za-z]/);
function F1(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function Ut(e) {
  return e !== null && e < -2;
}
function Pe(e) {
  return e !== null && (e < 0 || e === 32);
}
function Je(e) {
  return e === -2 || e === -1 || e === 32;
}
const Pi = Ei(new RegExp("\\p{P}|\\p{S}", "u")), At = Ei(/\s/);
function Ei(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function I1(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const Di = (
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
      return j1;
    if (typeof e == "function")
      return Ri(e);
    if (typeof e == "object")
      return Array.isArray(e) ? O1(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        $1(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return B1(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function O1(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = Di(e[n]);
  return Ri(i);
  function i(...r) {
    let o = -1;
    for (; ++o < t.length; )
      if (t[o].apply(this, r)) return !0;
    return !1;
  }
}
function $1(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return Ri(n);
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
function B1(e) {
  return Ri(t);
  function t(n) {
    return n && n.type === e;
  }
}
function Ri(e) {
  return t;
  function t(n, i, r) {
    return !!(z1(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function j1() {
  return !0;
}
function z1(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const Xu = [], _1 = !0, mn = !1, Hr = "skip";
function Qu(e, t, n, i) {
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
  const c = Di(o), d = r ? 1 : -1;
  f(e, void 0, [])();
  function f(h, m, p) {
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
      const b = !o || c(h, m, p[p.length - 1] || void 0);
      let N = Xu;
      if (a && b && (N = Xa(a(h, p, m)), N[0] === mn))
        return N;
      if ("children" in h && h.children) {
        const v = (
          /** @type {UnistParent} */
          h
        );
        if (v.children && N[0] !== Hr) {
          let C = (r ? -1 : v.children.length) + d;
          const M = [...p, v];
          for (; C > -1 && C < v.children.length; ) {
            const P = v.children[C], A = f(P, C, M)();
            if (A[0] === mn)
              return A;
            C = typeof A[1] == "number" ? A[1] : C + d;
          }
        }
      }
      if (l && b) {
        const v = Xa(l(h, p, m));
        if (v[0] === Hr)
          throw new Error(
            "Unexpected value `" + v[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (v[0] === mn || typeof v[1] == "number")
          return v;
      }
      return N;
    }
  }
}
function Xa(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [_1, e] : e == null ? Xu : [e];
}
function U1(e, t, n) {
  const r = Di((n || {}).ignore || []), o = W1(t);
  let s = -1;
  for (; ++s < o.length; )
    Qu(e, a);
  function a(c, d, f) {
    if (c.type === "text" && typeof f == "number")
      return l(c, d, f);
    if (r(c, f, d[d.length - 1])) return Hr;
  }
  function l(c, d, f) {
    const h = d[d.length - 1], m = o[s][0], p = o[s][1];
    let x = 0, y = !1, b = [];
    m.lastIndex = 0;
    let N = m.exec(c.value);
    for (; N; ) {
      const C = N.index, M = {
        index: N.index,
        input: N.input,
        stack: [...d, c]
      };
      let P = p(...N, M);
      if (typeof P == "string" && (P = P.length > 0 ? { type: "text", value: P } : void 0), P === !1)
        m.lastIndex = C + 1;
      else {
        if (x !== C && v({ type: "text", value: c.value.slice(x, C) }), Array.isArray(P))
          for (const A of P) v(A);
        else P && v(P);
        x = C + N[0].length, y = !0;
      }
      if (!m.global)
        break;
      N = m.exec(c.value);
    }
    return y ? (x < c.value.length && v({ type: "text", value: c.value.slice(x) }), h.children.splice(f, 1, ...b)) : b = [c], f + b.length;
    function v(C) {
      const M = b[b.length - 1];
      M && M.type === "text" && C.type === "text" ? M.value += C.value : b.push(C);
    }
  }
}
function W1(e) {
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
    t.push([H1(r[0]), G1(r[1])]);
  }
  return t;
}
function H1(e) {
  return typeof e == "string" ? new RegExp(I1(e), "g") : e;
}
function G1(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const sr = "phrasing", or = ["autolink", "link", "image", "label"];
function q1() {
  return {
    transforms: [ex],
    enter: {
      literalAutolink: Y1,
      literalAutolinkEmail: ar,
      literalAutolinkHttp: ar,
      literalAutolinkWww: ar
    },
    exit: {
      literalAutolink: J1,
      literalAutolinkEmail: Z1,
      literalAutolinkHttp: X1,
      literalAutolinkWww: Q1
    }
  };
}
function K1() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: sr,
        notInConstruct: or
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: sr,
        notInConstruct: or
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: sr,
        notInConstruct: or
      }
    ]
  };
}
function Y1(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function ar(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function X1(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function Q1(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function Z1(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function J1(e) {
  this.exit(e);
}
function ex(e) {
  U1(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, tx],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, nx]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function tx(e, t, n, i, r) {
  let o = "";
  if (!Zu(r) || (/^w/i.test(t) && (n = t + n, t = "", o = "http://"), !ix(n)))
    return !1;
  const s = rx(n + i);
  if (!s[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: o + t + s[0],
    children: [{ type: "text", value: t + s[0] }]
  };
  return s[1] ? [a, { type: "text", value: s[1] }] : a;
}
function nx(e, t, n, i) {
  return (
    // Not an expected previous character.
    !Zu(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function ix(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function rx(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = Ya(e, "(");
  let o = Ya(e, ")");
  for (; i !== -1 && r > o; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), o++;
  return [e, n];
}
function Zu(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || At(n) || Pi(n)) && (!t || n !== 47);
}
function Fn(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
Ju.peek = hx;
function sx() {
  this.buffer();
}
function ox(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function ax() {
  this.buffer();
}
function lx(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function cx(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Fn(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function ux(e) {
  this.exit(e);
}
function dx(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Fn(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function fx(e) {
  this.exit(e);
}
function hx() {
  return "[";
}
function Ju(e, t, n, i) {
  const r = n.createTracker(i);
  let o = r.move("[^");
  const s = n.enter("footnoteReference"), a = n.enter("reference");
  return o += r.move(
    n.safe(n.associationId(e), { after: "]", before: o })
  ), a(), s(), o += r.move("]"), o;
}
function mx() {
  return {
    enter: {
      gfmFootnoteCallString: sx,
      gfmFootnoteCall: ox,
      gfmFootnoteDefinitionLabelString: ax,
      gfmFootnoteDefinition: lx
    },
    exit: {
      gfmFootnoteCallString: cx,
      gfmFootnoteCall: ux,
      gfmFootnoteDefinitionLabelString: dx,
      gfmFootnoteDefinition: fx
    }
  };
}
function px(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: Ju },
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
        t ? ed : gx
      )
    )), c(), l;
  }
}
function gx(e, t, n) {
  return t === 0 ? e : ed(e, t, n);
}
function ed(e, t, n) {
  return (n ? "" : "    ") + e;
}
const xx = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
to.attention = kx;
to.peek = Nx;
function yx() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: vx },
    exit: { strikethrough: wx }
  };
}
function bx() {
  return {
    handlers: { delete: to },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: xx
      }
    ]
  };
}
function vx(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function wx(e) {
  this.exit(e);
}
function to(e, t, n, i) {
  const r = n.createTracker(i), o = n.stack.includes("strikethrough") ? "~" : "~~", s = n.enter("strikethrough");
  let a = r.move(o);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(o), s(), a;
}
function kx() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function Nx() {
  return "~";
}
function Tx(e) {
  return e.length;
}
function Sx(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || Tx, o = [], s = [], a = [], l = [];
  let c = 0, d = -1;
  for (; ++d < e.length; ) {
    const x = [], y = [];
    let b = -1;
    for (e[d].length > c && (c = e[d].length); ++b < e[d].length; ) {
      const N = Cx(e[d][b]);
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
      o[f] = Qa(i[f]);
  else {
    const x = Qa(i);
    for (; ++f < c; )
      o[f] = x;
  }
  f = -1;
  const h = [], m = [];
  for (; ++f < c; ) {
    const x = o[f];
    let y = "", b = "";
    x === 99 ? (y = ":", b = ":") : x === 108 ? y = ":" : x === 114 && (b = ":");
    let N = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[f] - y.length - b.length
    );
    const v = y + "-".repeat(N) + b;
    n.alignDelimiters !== !1 && (N = y.length + N + b.length, N > l[f] && (l[f] = N), m[f] = N), h[f] = v;
  }
  s.splice(1, 0, h), a.splice(1, 0, m), d = -1;
  const p = [];
  for (; ++d < s.length; ) {
    const x = s[d], y = a[d], b = n.fillRows === !1 ? Math.max(1, s[d === 1 ? 0 : d].length) : c;
    f = -1;
    const N = [];
    for (; ++f < b; ) {
      const v = x[f] || "";
      let C = "", M = "";
      if (n.alignDelimiters !== !1) {
        const P = l[f] - (y[f] || 0), A = o[f];
        if (A === 114)
          C = " ".repeat(P);
        else if (A === 99) {
          const S = P / 2;
          P % 2 ? (C = " ".repeat(S + 0.5), M = " ".repeat(S - 0.5)) : (C = " ".repeat(S), M = C);
        } else
          M = " ".repeat(P);
      }
      n.delimiterStart !== !1 && !f && N.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && v === "") && (n.delimiterStart !== !1 || f) && N.push(" "), n.alignDelimiters !== !1 && N.push(C), N.push(v), n.alignDelimiters !== !1 && N.push(M), n.padding !== !1 && N.push(" "), (n.delimiterEnd !== !1 || f !== b - 1) && N.push("|");
    }
    p.push(
      n.delimiterEnd === !1 ? N.join("").replace(/ +$/, "") : N.join("")
    );
  }
  return p.join(`
`);
}
function Cx(e) {
  return e == null ? "" : String(e);
}
function Qa(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function Ax(e, t, n, i) {
  const r = n.enter("blockquote"), o = n.createTracker(i);
  o.move("> "), o.shift(2);
  const s = n.indentLines(
    n.containerFlow(e, o.current()),
    Mx
  );
  return r(), s;
}
function Mx(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function Px(e, t) {
  return Za(e, t.inConstruct, !0) && !Za(e, t.notInConstruct, !1);
}
function Za(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function Ja(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && Px(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function Ex(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, o = 0, s = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++o > s && (s = o) : o = 1, r = i + t.length, i = n.indexOf(t, r);
  return s;
}
function Dx(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function Rx(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function Lx(e, t, n, i) {
  const r = Rx(n), o = e.value || "", s = r === "`" ? "GraveAccent" : "Tilde";
  if (Dx(e, n)) {
    const f = n.enter("codeIndented"), h = n.indentLines(o, Vx);
    return f(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(Ex(o, r) + 1, 3)), c = n.enter("codeFenced");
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
function Vx(e, t, n) {
  return (n ? "" : "    ") + e;
}
function no(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function Fx(e, t, n, i) {
  const r = no(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("definition");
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
function Ix(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function Nn(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function yi(e) {
  if (e === null || Pe(e) || At(e))
    return 1;
  if (Pi(e))
    return 2;
}
function bi(e, t, n) {
  const i = yi(e), r = yi(t);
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
td.peek = Ox;
function td(e, t, n, i) {
  const r = Ix(n), o = n.enter("emphasis"), s = n.createTracker(i), a = s.move(r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), d = bi(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = Nn(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = bi(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + Nn(f));
  const m = s.move(r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + m;
}
function Ox(e, t, n) {
  return n.options.emphasis || "*";
}
function nd(e, t, n, i) {
  let r, o, s;
  typeof t == "function" && typeof n != "function" ? (o = void 0, s = t, r = n) : (o = t, s = n, r = i), Qu(e, o, a, r);
  function a(l, c) {
    const d = c[c.length - 1], f = d ? d.children.indexOf(l) : void 0;
    return s(l, f, d);
  }
}
const $x = {};
function io(e, t) {
  const n = $x, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return id(e, i, r);
}
function id(e, t, n) {
  if (Bx(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return el(e.children, t, n);
  }
  return Array.isArray(e) ? el(e, t, n) : "";
}
function el(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = id(e[r], t, n);
  return i.join("");
}
function Bx(e) {
  return !!(e && typeof e == "object");
}
function jx(e, t) {
  let n = !1;
  return nd(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, mn;
  }), !!((!e.depth || e.depth < 3) && io(e) && (t.options.setext || n));
}
function zx(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), o = n.createTracker(i);
  if (jx(e, n)) {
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
  return /^[\t ]/.test(c) && (c = Nn(c.charCodeAt(0)) + c.slice(1)), c = c ? s + " " + c : s, n.options.closeAtx && (c += " " + s), l(), a(), c;
}
rd.peek = _x;
function rd(e) {
  return e.value || "";
}
function _x() {
  return "<";
}
sd.peek = Ux;
function sd(e, t, n, i) {
  const r = no(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("image");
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
function Ux() {
  return "!";
}
od.peek = Wx;
function od(e, t, n, i) {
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
function Wx() {
  return "!";
}
ad.peek = Hx;
function ad(e, t, n) {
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
function Hx() {
  return "`";
}
function ld(e, t) {
  const n = io(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
cd.peek = Gx;
function cd(e, t, n, i) {
  const r = no(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.createTracker(i);
  let a, l;
  if (ld(e, n)) {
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
function Gx(e, t, n) {
  return ld(e, n) ? "<" : "[";
}
ud.peek = qx;
function ud(e, t, n, i) {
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
function qx() {
  return "[";
}
function ro(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function Kx(e) {
  const t = ro(e), n = e.options.bulletOther;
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
function Yx(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function dd(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function Xx(e, t, n, i) {
  const r = n.enter("list"), o = n.bulletCurrent;
  let s = e.ordered ? Yx(n) : ro(n);
  const a = e.ordered ? s === "." ? ")" : "." : Kx(n);
  let l = t && n.bulletLastUsed ? s === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const d = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (s === "*" || s === "-") && // Empty first list item:
      d && (!d.children || !d.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), dd(n) === s && d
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
function Qx(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function Zx(e, t, n, i) {
  const r = Qx(n);
  let o = n.bulletCurrent || ro(n);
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
function Jx(e, t, n, i) {
  const r = n.enter("paragraph"), o = n.enter("phrasing"), s = n.containerPhrasing(e, i);
  return o(), r(), s;
}
const ey = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  Di([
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
function ty(e, t, n, i) {
  return (e.children.some(function(s) {
    return ey(s);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function ny(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
fd.peek = iy;
function fd(e, t, n, i) {
  const r = ny(n), o = n.enter("strong"), s = n.createTracker(i), a = s.move(r + r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), d = bi(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = Nn(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = bi(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + Nn(f));
  const m = s.move(r + r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + m;
}
function iy(e, t, n) {
  return n.options.strong || "*";
}
function ry(e, t, n, i) {
  return n.safe(e.value, i);
}
function sy(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function oy(e, t, n) {
  const i = (dd(n) + (n.options.ruleSpaces ? " " : "")).repeat(sy(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Gr = {
  blockquote: Ax,
  break: Ja,
  code: Lx,
  definition: Fx,
  emphasis: td,
  hardBreak: Ja,
  heading: zx,
  html: rd,
  image: sd,
  imageReference: od,
  inlineCode: ad,
  link: cd,
  linkReference: ud,
  list: Xx,
  listItem: Zx,
  paragraph: Jx,
  root: ty,
  strong: fd,
  text: ry,
  thematicBreak: oy
};
function ay() {
  return {
    enter: {
      table: ly,
      tableData: tl,
      tableHeader: tl,
      tableRow: uy
    },
    exit: {
      codeText: dy,
      table: cy,
      tableData: lr,
      tableHeader: lr,
      tableRow: lr
    }
  };
}
function ly(e) {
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
function cy(e) {
  this.exit(e), this.data.inTable = void 0;
}
function uy(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function lr(e) {
  this.exit(e);
}
function tl(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function dy(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, fy));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function fy(e, t) {
  return t === "|" ? t : e;
}
function hy(e) {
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
    join: [my],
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
  function s(m, p, x, y) {
    const b = d(m, x, y), N = b[0];
    if (N) {
      let v = m.align ? m.align.length : 0, C = -1;
      if (!v)
        for (; ++C < b.length; )
          b[C].length > v && (v = b[C].length);
      for (; N.length < v; ) N.push("");
    }
    return c(b, m.align);
  }
  function a(m, p, x, y) {
    const b = f(m, x, y), N = c([b]);
    return N.slice(0, N.indexOf(`
`));
  }
  function l(m, p, x, y) {
    const b = x.enter("tableCell"), N = x.enter("phrasing"), v = x.containerPhrasing(m, {
      ...y,
      before: o,
      after: o
    });
    return N(), b(), v;
  }
  function c(m, p) {
    return Sx(m, {
      align: p,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function d(m, p, x) {
    const { children: y } = m;
    let b = -1;
    const N = [], v = p.enter("table");
    for (; ++b < y.length; )
      N[b] = f(y[b], p, x);
    return v(), N;
  }
  function f(m, p, x) {
    const { children: y } = m;
    let b = -1;
    const N = [], v = p.enter("tableRow");
    for (; ++b < y.length; )
      N[b] = l(y[b], m, p, x);
    return v(), N;
  }
  function h(m, p, x) {
    const y = Gr.inlineCode(m, p, x);
    if (!x.stack.includes("tableCell")) return y;
    const b = [];
    let N = 0, v = y.indexOf("|");
    for (; v !== -1; ) {
      let C = v;
      for (; C > N && y.charCodeAt(C - 1) === 92; )
        C--;
      b.push(y.slice(N, v)), (v - C) % 2 === 0 && b.push("\\"), N = v, v = y.indexOf("|", v + 1);
    }
    return b.push(y.slice(N)), b.join("");
  }
}
function my(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && py(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function py(e, t) {
  let n = !1;
  return nd(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, mn;
  }), !!((!e.depth || e.depth < 3) && io(e) && (t.options.setext || n));
}
function gy() {
  return {
    exit: {
      taskListCheckValueChecked: nl,
      taskListCheckValueUnchecked: nl,
      paragraph: yy
    }
  };
}
function xy() {
  return {
    handlers: { paragraph: by },
    join: [vy]
  };
}
function nl(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function yy(e) {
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
function by(e, t, n, i) {
  if (!t || t.type !== "listItem" || hd(t) !== e)
    return Gr.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", o = n.createTracker(i);
  o.move(r);
  const s = Gr.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...o.current() }
  );
  return r + s;
}
function vy(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = hd(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function hd(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function wy() {
  return [
    q1(),
    mx(),
    yx(),
    ay(),
    gy()
  ];
}
function ky(e) {
  return {
    extensions: [
      K1(),
      px(e),
      bx(),
      hy(e),
      xy()
    ]
  };
}
function si(e, t, n, i) {
  const r = e.length;
  let o = 0, s;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    s = Array.from(i), s.unshift(t, n), e.splice(...s);
  else
    for (n && e.splice(t, n); o < i.length; )
      s = i.slice(o, o + 1e4), s.unshift(t, 0), e.splice(...s), o += 1e4, t += 1e4;
}
const il = {}.hasOwnProperty;
function Ny(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    Ty(t, e[n]);
  return t;
}
function Ty(e, t) {
  let n;
  for (n in t) {
    const r = (il.call(e, n) ? e[n] : void 0) || (e[n] = {}), o = t[n];
    let s;
    if (o)
      for (s in o) {
        il.call(r, s) || (r[s] = []);
        const a = o[s];
        Sy(
          // @ts-expect-error Looks like a list.
          r[s],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function Sy(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  si(e, 0, 0, i);
}
const Cy = {
  tokenize: Ry,
  partial: !0
}, md = {
  tokenize: Ly,
  partial: !0
}, pd = {
  tokenize: Vy,
  partial: !0
}, gd = {
  tokenize: Fy,
  partial: !0
}, Ay = {
  tokenize: Iy,
  partial: !0
}, xd = {
  name: "wwwAutolink",
  tokenize: Ey,
  previous: bd
}, yd = {
  name: "protocolAutolink",
  tokenize: Dy,
  previous: vd
}, ot = {
  name: "emailAutolink",
  tokenize: Py,
  previous: wd
}, Ye = {};
function My() {
  return {
    text: Ye
  };
}
let gt = 48;
for (; gt < 123; )
  Ye[gt] = ot, gt++, gt === 58 ? gt = 65 : gt === 91 && (gt = 97);
Ye[43] = ot;
Ye[45] = ot;
Ye[46] = ot;
Ye[95] = ot;
Ye[72] = [ot, yd];
Ye[104] = [ot, yd];
Ye[87] = [ot, xd];
Ye[119] = [ot, xd];
function Py(e, t, n) {
  const i = this;
  let r, o;
  return s;
  function s(f) {
    return !qr(f) || !wd.call(i, i.previous) || so(i.events) ? n(f) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(f));
  }
  function a(f) {
    return qr(f) ? (e.consume(f), a) : f === 64 ? (e.consume(f), l) : n(f);
  }
  function l(f) {
    return f === 46 ? e.check(Ay, d, c)(f) : f === 45 || f === 95 || eo(f) ? (o = !0, e.consume(f), l) : d(f);
  }
  function c(f) {
    return e.consume(f), r = !0, l;
  }
  function d(f) {
    return o && r && kn(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(f)) : n(f);
  }
}
function Ey(e, t, n) {
  const i = this;
  return r;
  function r(s) {
    return s !== 87 && s !== 119 || !bd.call(i, i.previous) || so(i.events) ? n(s) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(Cy, e.attempt(md, e.attempt(pd, o), n), n)(s));
  }
  function o(s) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(s);
  }
}
function Dy(e, t, n) {
  const i = this;
  let r = "", o = !1;
  return s;
  function s(f) {
    return (f === 72 || f === 104) && vd.call(i, i.previous) && !so(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(f), e.consume(f), a) : n(f);
  }
  function a(f) {
    if (kn(f) && r.length < 5)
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
    return f === null || F1(f) || Pe(f) || At(f) || Pi(f) ? n(f) : e.attempt(md, e.attempt(pd, d), n)(f);
  }
  function d(f) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(f);
  }
}
function Ry(e, t, n) {
  let i = 0;
  return r;
  function r(s) {
    return (s === 87 || s === 119) && i < 3 ? (i++, e.consume(s), r) : s === 46 && i === 3 ? (e.consume(s), o) : n(s);
  }
  function o(s) {
    return s === null ? n(s) : t(s);
  }
}
function Ly(e, t, n) {
  let i, r, o;
  return s;
  function s(c) {
    return c === 46 || c === 95 ? e.check(gd, l, a)(c) : c === null || Pe(c) || At(c) || c !== 45 && Pi(c) ? l(c) : (o = !0, e.consume(c), s);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), s;
  }
  function l(c) {
    return r || i || !o ? n(c) : t(c);
  }
}
function Vy(e, t) {
  let n = 0, i = 0;
  return r;
  function r(s) {
    return s === 40 ? (n++, e.consume(s), r) : s === 41 && i < n ? o(s) : s === 33 || s === 34 || s === 38 || s === 39 || s === 41 || s === 42 || s === 44 || s === 46 || s === 58 || s === 59 || s === 60 || s === 63 || s === 93 || s === 95 || s === 126 ? e.check(gd, t, o)(s) : s === null || Pe(s) || At(s) ? t(s) : (e.consume(s), r);
  }
  function o(s) {
    return s === 41 && i++, e.consume(s), r;
  }
}
function Fy(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), o) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || Pe(a) || At(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || Pe(a) || At(a) ? t(a) : i(a);
  }
  function o(a) {
    return kn(a) ? s(a) : n(a);
  }
  function s(a) {
    return a === 59 ? (e.consume(a), i) : kn(a) ? (e.consume(a), s) : n(a);
  }
}
function Iy(e, t, n) {
  return i;
  function i(o) {
    return e.consume(o), r;
  }
  function r(o) {
    return eo(o) ? n(o) : t(o);
  }
}
function bd(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || Pe(e);
}
function vd(e) {
  return !kn(e);
}
function wd(e) {
  return !(e === 47 || qr(e));
}
function qr(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || eo(e);
}
function so(e) {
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
function Oy(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const o = e[r].resolveAll;
    o && !i.includes(o) && (t = o(t, n), i.push(o));
  }
  return t;
}
function et(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let o = 0;
  return s;
  function s(l) {
    return Je(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return Je(l) && o++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const $y = {
  partial: !0,
  tokenize: By
};
function By(e, t, n) {
  return i;
  function i(o) {
    return Je(o) ? et(e, r, "linePrefix")(o) : r(o);
  }
  function r(o) {
    return o === null || Ut(o) ? t(o) : n(o);
  }
}
const jy = {
  tokenize: Ky,
  partial: !0
};
function zy() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: Hy,
        continuation: {
          tokenize: Gy
        },
        exit: qy
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: Wy
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: _y,
        resolveTo: Uy
      }
    }
  };
}
function _y(e, t, n) {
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
    const c = Fn(i.sliceSerialize({
      start: s.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !o.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function Uy(e, t) {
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
function Wy(e, t, n) {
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
      return r.includes(Fn(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(f), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(f);
    }
    return Pe(f) || (s = !0), o++, e.consume(f), f === 92 ? d : c;
  }
  function d(f) {
    return f === 91 || f === 92 || f === 93 ? (e.consume(f), o++, c) : c(f);
  }
}
function Hy(e, t, n) {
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
      const x = e.exit("gfmFootnoteDefinitionLabelString");
      return o = Fn(i.sliceSerialize(x)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(p), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return Pe(p) || (a = !0), s++, e.consume(p), p === 92 ? f : d;
  }
  function f(p) {
    return p === 91 || p === 92 || p === 93 ? (e.consume(p), s++, d) : d(p);
  }
  function h(p) {
    return p === 58 ? (e.enter("definitionMarker"), e.consume(p), e.exit("definitionMarker"), r.includes(o) || r.push(o), et(e, m, "gfmFootnoteDefinitionWhitespace")) : n(p);
  }
  function m(p) {
    return t(p);
  }
}
function Gy(e, t, n) {
  return e.check($y, t, e.attempt(jy, t, n));
}
function qy(e) {
  e.exit("gfmFootnoteDefinition");
}
function Ky(e, t, n) {
  const i = this;
  return et(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(o) {
    const s = i.events[i.events.length - 1];
    return s && s[1].type === "gfmFootnoteDefinitionIndent" && s[2].sliceSerialize(s[1], !0).length === 4 ? t(o) : n(o);
  }
}
function Yy(e) {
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
            m && si(h, h.length, 0, Oy(m, s.slice(c + 1, l), a)), si(h, h.length, 0, [["exit", f, a], ["enter", s[l][1], a], ["exit", s[l][1], a], ["exit", d, a]]), si(s, c - 1, l - c + 3, h), l = c + h.length - 2;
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
      const x = yi(c);
      if (p === 126)
        return f > 1 ? l(p) : (s.consume(p), f++, m);
      if (f < 2 && !n) return l(p);
      const y = s.exit("strikethroughSequenceTemporary"), b = yi(p);
      return y._open = !b || b === 2 && !!x, y._close = !x || x === 2 && !!b, a(p);
    }
  }
}
class Xy {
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
    Qy(this, t, n, i);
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
function Qy(e, t, n, i) {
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
function Zy(e, t) {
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
function Jy() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: eb,
        resolveAll: tb
      }
    }
  };
}
function eb(e, t, n) {
  const i = this;
  let r = 0, o = 0, s;
  return a;
  function a(w) {
    let _ = i.events.length - 1;
    for (; _ > -1; ) {
      const {
        type: ne
      } = i.events[_][1];
      if (ne === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      ne === "linePrefix")
        _--;
      else
        break;
    }
    const G = _ > -1 ? i.events[_][1].type : null, $ = G === "tableHead" || G === "tableRow" ? P : l;
    return $ === P && i.parser.lazy[i.now().line] ? n(w) : $(w);
  }
  function l(w) {
    return e.enter("tableHead"), e.enter("tableRow"), c(w);
  }
  function c(w) {
    return w === 124 || (s = !0, o += 1), d(w);
  }
  function d(w) {
    return w === null ? n(w) : Ut(w) ? o > 1 ? (o = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(w), e.exit("lineEnding"), m) : n(w) : Je(w) ? et(e, d, "whitespace")(w) : (o += 1, s && (s = !1, r += 1), w === 124 ? (e.enter("tableCellDivider"), e.consume(w), e.exit("tableCellDivider"), s = !0, d) : (e.enter("data"), f(w)));
  }
  function f(w) {
    return w === null || w === 124 || Pe(w) ? (e.exit("data"), d(w)) : (e.consume(w), w === 92 ? h : f);
  }
  function h(w) {
    return w === 92 || w === 124 ? (e.consume(w), f) : f(w);
  }
  function m(w) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(w) : (e.enter("tableDelimiterRow"), s = !1, Je(w) ? et(e, p, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(w) : p(w));
  }
  function p(w) {
    return w === 45 || w === 58 ? y(w) : w === 124 ? (s = !0, e.enter("tableCellDivider"), e.consume(w), e.exit("tableCellDivider"), x) : M(w);
  }
  function x(w) {
    return Je(w) ? et(e, y, "whitespace")(w) : y(w);
  }
  function y(w) {
    return w === 58 ? (o += 1, s = !0, e.enter("tableDelimiterMarker"), e.consume(w), e.exit("tableDelimiterMarker"), b) : w === 45 ? (o += 1, b(w)) : w === null || Ut(w) ? C(w) : M(w);
  }
  function b(w) {
    return w === 45 ? (e.enter("tableDelimiterFiller"), N(w)) : M(w);
  }
  function N(w) {
    return w === 45 ? (e.consume(w), N) : w === 58 ? (s = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(w), e.exit("tableDelimiterMarker"), v) : (e.exit("tableDelimiterFiller"), v(w));
  }
  function v(w) {
    return Je(w) ? et(e, C, "whitespace")(w) : C(w);
  }
  function C(w) {
    return w === 124 ? p(w) : w === null || Ut(w) ? !s || r !== o ? M(w) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(w)) : M(w);
  }
  function M(w) {
    return n(w);
  }
  function P(w) {
    return e.enter("tableRow"), A(w);
  }
  function A(w) {
    return w === 124 ? (e.enter("tableCellDivider"), e.consume(w), e.exit("tableCellDivider"), A) : w === null || Ut(w) ? (e.exit("tableRow"), t(w)) : Je(w) ? et(e, A, "whitespace")(w) : (e.enter("data"), S(w));
  }
  function S(w) {
    return w === null || w === 124 || Pe(w) ? (e.exit("data"), A(w)) : (e.consume(w), w === 92 ? E : S);
  }
  function E(w) {
    return w === 92 || w === 124 ? (e.consume(w), S) : S(w);
  }
}
function tb(e, t) {
  let n = -1, i = !0, r = 0, o = [0, 0, 0, 0], s = [0, 0, 0, 0], a = !1, l = 0, c, d, f;
  const h = new Xy();
  for (; ++n < e.length; ) {
    const m = e[n], p = m[1];
    m[0] === "enter" ? p.type === "tableHead" ? (a = !1, l !== 0 && (rl(h, t, l, c, d), d = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, h.add(n, 0, [["enter", c, t]])) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (i = !0, f = void 0, o = [0, 0, 0, 0], s = [0, n + 1, 0, 0], a && (a = !1, d = {
      type: "tableBody",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, h.add(n, 0, [["enter", d, t]])), r = p.type === "tableDelimiterRow" ? 2 : d ? 3 : 1) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") ? (i = !1, s[2] === 0 && (o[1] !== 0 && (s[0] = s[1], f = Un(h, t, o, r, void 0, f), o = [0, 0, 0, 0]), s[2] = n)) : p.type === "tableCellDivider" && (i ? i = !1 : (o[1] !== 0 && (s[0] = s[1], f = Un(h, t, o, r, void 0, f)), o = s, s = [o[1], n, 0, 0])) : p.type === "tableHead" ? (a = !0, l = n) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (l = n, o[1] !== 0 ? (s[0] = s[1], f = Un(h, t, o, r, n, f)) : s[1] !== 0 && (f = Un(h, t, s, r, n, f)), r = 0) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") && (s[3] = n);
  }
  for (l !== 0 && rl(h, t, l, c, d), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const m = t.events[n];
    m[0] === "enter" && m[1].type === "table" && (m[1]._align = Zy(t.events, n));
  }
  return e;
}
function Un(e, t, n, i, r, o) {
  const s = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (o.end = Object.assign({}, Ot(t.events, n[0])), e.add(n[0], 0, [["exit", o, t]]));
  const l = Ot(t.events, n[1]);
  if (o = {
    type: s,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", o, t]]), n[2] !== 0) {
    const c = Ot(t.events, n[2]), d = Ot(t.events, n[3]), f = {
      type: a,
      start: Object.assign({}, c),
      end: Object.assign({}, d)
    };
    if (e.add(n[2], 0, [["enter", f, t]]), i !== 2) {
      const h = t.events[n[2]], m = t.events[n[3]];
      if (h[1].end = Object.assign({}, m[1].end), h[1].type = "chunkText", h[1].contentType = "text", n[3] > n[2] + 1) {
        const p = n[2] + 1, x = n[3] - n[2] - 1;
        e.add(p, x, []);
      }
    }
    e.add(n[3] + 1, 0, [["exit", f, t]]);
  }
  return r !== void 0 && (o.end = Object.assign({}, Ot(t.events, r)), e.add(r, 0, [["exit", o, t]]), o = void 0), o;
}
function rl(e, t, n, i, r) {
  const o = [], s = Ot(t.events, n);
  r && (r.end = Object.assign({}, s), o.push(["exit", r, t])), i.end = Object.assign({}, s), o.push(["exit", i, t]), e.add(n + 1, 0, o);
}
function Ot(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const nb = {
  name: "tasklistCheck",
  tokenize: rb
};
function ib() {
  return {
    text: {
      91: nb
    }
  };
}
function rb(e, t, n) {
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
    return Ut(l) ? t(l) : Je(l) ? e.check({
      tokenize: sb
    }, t, n)(l) : n(l);
  }
}
function sb(e, t, n) {
  return et(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function ob(e) {
  return Ny([
    My(),
    zy(),
    Yy(e),
    Jy(),
    ib()
  ]);
}
const ab = {};
function lb(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || ab, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), o = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), s = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(ob(n)), o.push(wy()), s.push(ky(n));
}
const cb = ["img"], ub = {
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
}, db = [lb];
function T2({ content: e, streaming: t = !1 }) {
  return /* @__PURE__ */ u("div", { className: I(t && "md-streaming"), children: /* @__PURE__ */ u(
    lf,
    {
      skipHtml: !0,
      remarkPlugins: db,
      disallowedElements: cb,
      components: ub,
      children: e
    }
  ) });
}
const fb = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function hb(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function sl({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption shrink-0 text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function S2({ spec: e }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ u("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ g("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ u(H, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ g("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ u("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((t) => {
        const n = hb(t);
        return /* @__PURE__ */ g(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: t.provisional ? `${t.how} · a best guess until it is measured` : t.how,
            children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Be(t.name) }),
              /* @__PURE__ */ g("dd", { className: "mono-value text-ink", children: [
                t.provisional ? "~" : "",
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ u("dd", { className: n === "measured" ? "mono-caption w-24 shrink-0 text-right text-accent-ink [letter-spacing:0.06em]" : "mono-caption w-24 shrink-0 text-right text-muted [letter-spacing:0.06em]", children: fb[n] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(sl, { children: "Done when" }),
        /* @__PURE__ */ u("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ u("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(sl, { children: `${e.params.length} slider${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ u("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ u("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: Be(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function mb(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function C2({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: o
}) {
  const s = e.stale_parts ?? [], a = t ? s.filter((d) => t.includes(d)) : s, l = mb(e), c = e.provisional && n;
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
        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Be(e.name) }),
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
const pb = {
  accent: "bg-accent text-white hover:bg-accent-hover",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, gb = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, be = ss(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: o, children: s, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ g(
    "button",
    {
      ref: c,
      type: a,
      className: I(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
        pb[t],
        gb[n],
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
function Li({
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
const xb = ae.out;
function Kr({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  className: r
}) {
  const o = Le(), s = ue(), a = V([]), [l, c] = R(null), d = e.findIndex((x) => x.value === n), f = d < 0 && n ? 0 : d, h = l ?? Math.max(f, 0), m = (x) => {
    const y = (x + e.length) % e.length;
    a.current[y]?.focus();
  }, p = (x) => {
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
          onClick: () => p(x.value),
          onKeyDown: (b) => {
            if (b.key === "ArrowRight" || b.key === "ArrowDown") m(y + 1);
            else if (b.key === "ArrowLeft" || b.key === "ArrowUp") m(y - 1);
            else if (b.key === "Home") m(0);
            else if (b.key === "End") m(e.length - 1);
            else if (b.key === "Enter" || b.key === " ") p(x.value);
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
                transition: { duration: s ? 0 : Q.settle, ease: xb },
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
const yb = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], bb = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function A2(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function M2({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, o] = R(""), [s, a] = R(null), [l, c] = R(""), [d, f] = R(null), [h, m] = R(null), p = e.filter((P) => P.state !== "open"), x = e.find((P) => P.state === "open"), [y, b] = R(x?.id);
  if (x && y !== x.id && (b(x.id), o(""), f(null)), !x) return null;
  const N = s ?? x.unit, v = h === x.id || !!i, C = async (P) => {
    if (!(!t || v)) {
      m(x.id), f(null);
      try {
        await t(x, P);
      } catch (A) {
        f(A instanceof Error ? A.message : String(A));
      } finally {
        m(null);
      }
    }
  }, M = (P) => {
    P.preventDefault(), r.trim() && C({ size: r.trim(), unit: N, how: l || void 0 });
  };
  return /* @__PURE__ */ g("section", { "aria-label": `Size needed: ${Be(x.name)}`, className: "flex flex-col gap-3", children: [
    p.length > 0 ? /* @__PURE__ */ u("dl", { className: "flex flex-col gap-1.5", children: p.map((P) => /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: Be(P.name) }),
      /* @__PURE__ */ g("dd", { className: "mono-value text-ink", children: [
        P.state === "guessed" ? "~" : "",
        P.value_mm,
        " mm"
      ] })
    ] }, P.id)) }) : null,
    /* @__PURE__ */ g("form", { onSubmit: M, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ u("span", { className: "mono-label truncate text-ink", children: Be(x.name) }),
        /* @__PURE__ */ g("span", { className: "flex shrink-0 items-center gap-2.5", children: [
          e.length > 1 ? /* @__PURE__ */ g("span", { className: "mono-caption text-muted", children: [
            p.length + 1,
            " of ",
            e.length
          ] }) : null,
          t ? /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              "aria-label": `Skip ${Be(x.name)}`,
              disabled: v,
              onClick: () => {
                C({ skip: !0 });
              },
              className: "mono-caption rounded-[2px] text-ink-soft underline decoration-line underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50",
              children: "Skip"
            }
          ) : null
        ] })
      ] }),
      /* @__PURE__ */ g("div", { className: "flex flex-col gap-3 p-3", children: [
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-[3px]", children: [
          x.diagram ? /* @__PURE__ */ u("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${x.diagram}`, alt: `Where to measure ${Be(x.name)}` }) : null,
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: x.measure }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: x.why })
        ] }),
        t ? /* @__PURE__ */ g(X, { children: [
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ g("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ u(
                "input",
                {
                  "aria-label": `${Be(x.name)} in ${N === "in" ? "inches" : "millimeters"}`,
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
              /* @__PURE__ */ u(Kr, { label: "Unit", options: yb, value: N, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ u("p", { id: `${x.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ u(Kr, { label: "Measured with", options: bb, value: l, onValueChange: c }),
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ u(be, { type: "submit", variant: "accent", size: "md", disabled: v || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ g("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ g(be, { className: "grow whitespace-nowrap", disabled: v, onClick: () => {
                C({ guess: !0 });
              }, children: [
                "I don't know, use ",
                x.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ u(be, { className: "grow whitespace-nowrap", disabled: v, onClick: () => n(x), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, x.id)
  ] });
}
const ol = new se(0, 1, 0);
class vb extends Af {
  constructor() {
    super(...arguments), this.free = !1;
  }
  stopMotion() {
    this._sphericalDelta.set(0, 0, 0), this._panOffset.set(0, 0, 0), this._scale = 1;
  }
  setFree(t) {
    this.stopMotion(), this.free = t, this.enableDamping = !0, this.dampingFactor = t ? 0.22 : 0.0533, t || this.object.up.set(0, 0, 1), this.update();
  }
  update(t) {
    this._quat.setFromUnitVectors(this.object.up, ol), this._quatInverse.copy(this._quat).invert();
    const n = super.update(t);
    return this.free && this.object.up.copy(ol).applyQuaternion(this.object.quaternion), n;
  }
}
const wb = ae.out;
function Vi({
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
  const [m, p] = R(!1), [x, y] = R(""), [b, N] = R(), v = V(null), C = V(null), M = V(null), P = Le(), A = V(f);
  A.current = f, z(() => {
    A.current?.(m), m || y("");
  }, [m]);
  const S = x.trim().toLowerCase(), E = S ? t.filter((w) => typeof w.label == "string" && w.label.toLowerCase().includes(S)) : t;
  return Zt(() => {
    if (!m || !l) return;
    const w = M.current?.getBoundingClientRect();
    w && N({
      position: "fixed",
      ...i ? { bottom: window.innerHeight - w.top + 4 } : { top: w.bottom + 4 },
      ...n === "right" ? { right: window.innerWidth - w.right } : { left: w.left }
    });
  }, [m, l, n, i]), z(() => {
    if (!m) return;
    const w = (G) => {
      const $ = G.target;
      !v.current?.contains($) && !C.current?.contains($) && p(!1);
    }, _ = (G) => {
      G.key === "Escape" && (p(!1), M.current?.focus());
    };
    return document.addEventListener("pointerdown", w), document.addEventListener("keydown", _), () => {
      document.removeEventListener("pointerdown", w), document.removeEventListener("keydown", _);
    };
  }, [m]), /* @__PURE__ */ g("div", { ref: v, className: I("relative", r), children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: M,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": m,
        "aria-controls": P,
        disabled: c,
        onClick: (w) => {
          w.preventDefault(), w.stopPropagation(), p((_) => !_);
        },
        onKeyDown: (w) => {
          w.stopPropagation(), w.key === "Escape" && p(!1);
        },
        className: I(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (s ? "rounded-full" : "size-5"),
          !s && (m ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: s ? s(m) : /* @__PURE__ */ u(H, { name: "dots" })
      }
    ),
    Sd(
      l,
      /* @__PURE__ */ u(ke, { children: m ? /* @__PURE__ */ g(
        Td,
        {
          id: P,
          ref: C,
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
                  ref: kb,
                  value: x,
                  onChange: (w) => y(w.target.value),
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
              Nd,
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
function kd() {
  const [e, t] = R(null), [n, i] = R(), r = V(null), o = Le();
  Zt(() => {
    if (!e || !r.current) return;
    const { width: l, height: c } = r.current.getBoundingClientRect();
    i({
      position: "fixed",
      left: Math.max(8, Math.min(e.x, window.innerWidth - l - 8)),
      top: Math.max(8, Math.min(e.y, window.innerHeight - c - 8))
    });
  }, [e]), z(() => {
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
    /* @__PURE__ */ u(ke, { children: e ? /* @__PURE__ */ u(
      Td,
      {
        id: o,
        ref: r,
        style: n,
        className: "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ u(
          Nd,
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
function Nd({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ u(X, { children: e.map((i, r) => /* @__PURE__ */ g(rs, { children: [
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
function Td({
  id: e,
  ref: t,
  style: n,
  className: i,
  children: r
}) {
  const o = Qg();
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
      transition: { duration: Q.tick, ease: wb },
      style: n,
      className: i,
      children: r
    }
  );
}
function kb(e) {
  e?.focus({ preventScroll: !0 });
}
function Sd(e, t) {
  return e && typeof document < "u" ? Gl(t, document.body) : t;
}
const ve = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, Cd = Object.keys(ve);
function Rt(e, t, n, i) {
  const r = Array.from({ length: 9 }, (o, s) => {
    const a = s % 3 - 1, l = 1 - Math.floor(s / 3), c = ve[e].map((f, h) => f + a * n[h] + l * i[h]), d = Cd.filter((f) => ve[f].some((h, m) => h && h === c[m])).join(" ");
    return { direction: c, label: d, center: s === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const Nb = [
  Rt("Front", "rotateY(0deg)", ve.Right, ve.Top),
  Rt("Right", "rotateY(90deg)", ve.Back, ve.Top),
  Rt("Back", "rotateY(180deg)", ve.Left, ve.Top),
  Rt("Left", "rotateY(-90deg)", ve.Front, ve.Top),
  Rt("Top", "rotateX(90deg)", ve.Right, ve.Back),
  Rt("Bottom", "rotateX(-90deg)", ve.Right, ve.Front)
];
function Tb(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function Sb({ cube: e, snap: t, free: n }) {
  const [i, r] = R("");
  return /* @__PURE__ */ g(
    "div",
    {
      className: "pointer-events-auto flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (o) => o.stopPropagation(),
      onPointerUp: (o) => o.stopPropagation(),
      onPointerMove: (o) => o.stopPropagation(),
      children: [
        /* @__PURE__ */ u("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ u("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: Nb.map(({ name: o, rotation: s, cells: a }) => /* @__PURE__ */ u(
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
            Vi,
            {
              label: "Camera views",
              align: "left",
              above: !0,
              trigger: () => /* @__PURE__ */ u(H, { name: "chevron-up" }),
              triggerClassName: "size-6 border-l border-line",
              items: [
                ...Cd.map((o) => ({ label: o, onSelect: () => t(ve[o]) })),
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
const Te = {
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
}, Yr = () => Xl() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: Te.stage, gridMinor: Te.gridMinor, gridMajor: Te.gridMajor, gridBorder: Te.gridBorder }, Cb = { fail: 0.4, warn: 0.38 }, Ab = 0.62, al = 25, Ad = (e, t) => e === "fail" ? t.fail : t.warn;
function Mb() {
  const e = new cf(16777215, 6);
  e.position.set(0.4, -0.9, 2.9);
  const t = new uf(16777215, Te.gridMajor, 1);
  return t.position.set(0, 0, 1), [t, e];
}
const Wn = (e, t) => {
  const n = new Sn();
  return n.setAttribute("position", new Cn(new Float32Array(e), 3)), new St(n, t);
};
function Pb([e, t], n = 10) {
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
  ], f = Yr(), h = new qt();
  return h.add(
    Wn(a, new He({ color: f.gridMinor })),
    Wn(l, new He({ color: f.gridMajor })),
    Wn(d, new He({ color: f.gridBorder })),
    Wn(c, new He({ color: Te.accent, transparent: !0, opacity: 0.35 }))
  ), h;
}
const Hn = 1.2;
function Eb(e) {
  const t = new Ke(
    new bf(1, Hn, Hn),
    new dt({ color: Te.accent, transparent: !0, opacity: 0.9 })
  );
  return t.position.set(0, -e / 2 + Hn * 2, Hn / 2), t;
}
const Md = (e) => {
  const t = e.getSize(new se());
  return Math.max(t.x, t.y, t.z) || 10;
};
function Pd(e, t, n) {
  const i = n.getCenter(new se()), r = Md(n), o = r / (2 * Math.tan(e.fov * Math.PI / 180 / 2)) * 2.1, s = [0.7, -0.75, 0.6];
  e.up.set(0, 0, 1), e.position.set(i.x + o * s[0], i.y + o * s[1], i.z + o * s[2]), t.target.copy(i), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function Ed(e, t, n) {
  const i = Md(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function Dd(e, t) {
  return e.updateMatrixWorld(), new mf().setFromProjectionMatrix(
    new pf().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const Db = /^color-([0-9a-f]{6})-/, Rb = /^piece-\d+-1$/, Lb = /^hardware-(brass|steel|rubber|bulb)$/, oo = (e) => Lb.test(e), Tn = (e) => e === "context" || oo(e);
function Vb(e) {
  const t = Db.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const Fb = 0.4, ll = (e) => {
  const t = e >> 16 & 255, n = e >> 8 & 255, i = e & 255;
  return Math.round(t * 0.5) << 16 | Math.round(n * 0.5) << 8 | Math.round(i * 0.5);
};
function Ib(e, t, n) {
  const i = [];
  e.traverse((o) => {
    o.isMesh && i.push(o);
  });
  const r = new qt();
  for (const o of i) {
    const s = o.geometry;
    s.attributes.normal || s.computeVertexNormals();
    const a = new os({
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
    const l = new Ke(s, a);
    for (const h of [].concat(o.material)) h.dispose();
    const [c, d, f] = (o.name || o.parent?.name || "").split("@");
    if (l.name = c, f !== void 0 && (l.userData.piece = { part: d, index: Number(f) }), oo(l.name)) {
      const h = l.name === "hardware-bulb", m = l.name === "hardware-brass" ? n.brass : l.name === "hardware-rubber" ? n.rubber : h ? n.bulb : n.steel;
      a.color.setHex(m), a.roughness = l.name === "hardware-rubber" ? 0.8 : 0.45, h && (a.transparent = !0, a.opacity = 0.45, a.depthWrite = !1, a.emissive.setHex(n.bulb), a.emissiveIntensity = 0.4), l.add(
        new St(
          new mr(s, al),
          new He({ color: ll(m), transparent: !0, opacity: Xr, clippingPlanes: [t] })
        )
      );
      const p = new Ke(
        s,
        new dt({ color: m, transparent: !0, opacity: 0.35, depthFunc: hf, depthWrite: !1, clippingPlanes: [t] })
      );
      p.renderOrder = 2, l.add(p);
    } else if (l.name === "context")
      a.color.setHex(n.context), a.transparent = !0, a.opacity = 0.3;
    else {
      const h = Vb(l.name);
      if (l.name === "text" && a.color.setHex(n.text), Rb.test(l.name) && a.color.setHex(n.pieceAlt), h !== null && a.color.setHex(h).multiplyScalar(Fb), o.userData.sculpted) {
        r.add(l);
        continue;
      }
      const m = new St(
        new mr(s, al),
        new He({
          color: h !== null ? ll(h) : l.name === "text" ? n.textEdge : n.edge,
          transparent: !0,
          opacity: Xr,
          clippingPlanes: [t]
        })
      );
      l.add(m);
    }
    r.add(l);
  }
  return r;
}
const ao = (e) => e.children.filter((t) => t.isMesh && t.userData.piece);
function Ob(e) {
  return new Set(ao(e).map((t) => t.userData.piece.index)).size;
}
const $b = 0.06, Bb = 0.25, Gn = 1e-3;
function jb(e, t) {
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
const zb = (e, t) => e.lo[0] < t.hi[0] - Gn && t.lo[0] < e.hi[0] - Gn && e.lo[1] < t.hi[1] - Gn && t.lo[1] < e.hi[1] - Gn, cl = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function Rd(e, t, n = [0, 0, 1]) {
  const i = ao(e), r = new se(...n).normalize(), o = new se().crossVectors(r, Math.abs(r.z) < 0.9 ? new se(0, 0, 1) : new se(1, 0, 0)).normalize(), s = [o, new se().crossVectors(r, o), r], a = jb(i, s), l = [...a.values()], c = [0, 1, 2].map((x) => Math.min(...l.map((y) => y.lo[x]))), d = [0, 1, 2].map((x) => Math.max(...l.map((y) => y.hi[x]))), f = $b * Math.hypot(d[0] - c[0], d[1] - c[1], d[2] - c[2]), h = [...a].sort(
    ([x, y], [b, N]) => y.lo[2] - N.lo[2] || cl(N) - cl(y) || x - b
  ), m = /* @__PURE__ */ new Map();
  for (const [x, y] of h) {
    let b = 0;
    for (const [N, v] of m) {
      const C = a.get(N);
      zb(y, C) && (b = Math.max(b, C.hi[2] + v + f - y.lo[2]));
    }
    m.set(x, b);
  }
  const p = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
  for (const x of i) {
    const y = x.userData.piece.index, b = a.get(y), N = [0, 1].map((v) => ((b.lo[v] + b.hi[v]) / 2 - p[v]) * Bb);
    x.position.copy(s[0]).multiplyScalar(N[0]).addScaledVector(s[1], N[1]).addScaledVector(r, m.get(y)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function ul(e, t, n, i) {
  return t.intersectObjects(lo(e), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece?.part || null;
}
const _b = 5592405, Xr = 0.35, Ub = 1;
function Wb(e, t) {
  for (const n of ao(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? _b : 0);
    for (const r of n.children) r.material.opacity = i ? Ub : Xr;
  }
}
const lo = (e) => e.children.filter((t) => t.isMesh && !Tn(t.name) && t.name !== "target");
function Hb(e) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const t = new Kt();
  for (const s of e.children) s.name !== "target" && t.expandByObject(s);
  const n = new Kt();
  for (const s of lo(e)) n.expandByObject(s);
  n.isEmpty() && n.copy(t);
  const i = n.getCenter(new se()), r = new se(-i.x, -i.y, -n.min.z), o = e.parent ? e.parent.getWorldQuaternion(new xo()) : new xo();
  return e.position.copy(r).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), t.translate(r);
}
function Ld(e) {
  const t = new Kt();
  for (const n of lo(e)) t.expandByObject(n);
  return t;
}
const dl = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: xf
};
function Gb(e, t) {
  const n = new dt({
    ...dl,
    clippingPlanes: [t],
    side: gf,
    stencilFail: Oi,
    stencilZFail: Oi,
    stencilZPass: Oi
  }), i = new dt({
    ...dl,
    clippingPlanes: [t],
    side: yf,
    stencilFail: $i,
    stencilZFail: $i,
    stencilZPass: $i
  });
  return [n, i].map((r) => {
    const o = new Ke(e.geometry, r);
    return o.matrixAutoUpdate = !1, o.matrix = e.matrixWorld, o.renderOrder = 1, o;
  });
}
function qb() {
  const e = new Ke(
    new df(1, 1),
    new os({
      // Violet, because the cap is the one surface that is not part material and must not
      // impersonate a signal: amber is a warn, red a fail, orange the part itself.
      color: Te.cap,
      metalness: 0,
      roughness: 0.85,
      side: as,
      stencilWrite: !0,
      stencilRef: 0,
      stencilFunc: ff,
      stencilFail: Ii,
      stencilZFail: Ii,
      stencilZPass: Ii
    })
  );
  return e.renderOrder = 1.1, e.visible = !1, e.onAfterRender = (t) => t.clearStencil(), e;
}
function Kb(e, t, n, i) {
  const r = new Sn();
  r.setAttribute("position", new Cn(new Float32Array(e), 3));
  const o = new dt({
    color: Ad(t, i),
    transparent: !0,
    opacity: Cb[t],
    side: as,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n]
  });
  return new Ke(r, o);
}
function Yb(e, t, n) {
  const i = new Sn();
  i.setAttribute("position", new Cn(new Float32Array(e), 3));
  const r = new St(
    new mr(i, 1),
    new He({ color: n.accent, depthTest: !1, clippingPlanes: [t] })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function Xb(e, t, n, i, r) {
  const o = [];
  for (let f = 0; f + 5 < e.length; f += 3) o.push(...e.slice(f, f + 6));
  const s = new Sn();
  s.setAttribute("position", new Cn(new Float32Array(o), 3));
  const a = new qt(), l = new St(s, new He({ color: r.sharp, clippingPlanes: [i] })), c = new St(
    s,
    new He({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i] })
  );
  c.renderOrder = 997;
  const d = new Ke(new ls(1, 12, 8), new dt({ color: r.sharp, depthTest: !1, depthWrite: !1 }));
  return d.position.set(t[0], t[1], t[2]), d.scale.setScalar(n * 0.8), d.renderOrder = 999, a.add(l, c, d), a;
}
function Qb(e, t, n, i) {
  const r = new qt();
  if (e.length === 0) return r;
  const o = new ls(1, 12, 8), s = new dt({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] });
  for (const a of e) {
    const l = new Ke(o, s);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new Sn();
    c.setAttribute("position", new Cn(new Float32Array([...a, ...l]), 3));
    const d = new St(
      c,
      new He({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] })
    );
    d.renderOrder = 998, r.add(d);
  }
  return r;
}
function Zb(e, t, n, i) {
  const r = new dt({ color: Ad(t, i), depthTest: !1, depthWrite: !1 }), o = new Ke(new ls(1, 12, 8), r);
  return o.position.set(e[0], e[1], e[2]), o.scale.setScalar(n), o.renderOrder = 999, o;
}
const Jb = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function Ce(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), Jb(n.material));
  });
}
const Qr = 1e6, ev = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, fl = 10, tv = 42, nv = 4e3, hl = Math.PI / 12, ml = 1.8, iv = 2, pl = 0.9, rv = 320, co = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function Zr(e, t) {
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
const gl = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, xl = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function sv(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((m) => requestAnimationFrame(() => m())), o = n.unschedule ?? ((m) => cancelAnimationFrame(m)), s = t ? gl(t) : [], a = e ? gl(e) : [];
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
    f = !1, xl(s), n.onDone();
  };
  return d = r(h), () => {
    f && (f = !1, d && o(d), xl(s));
  };
}
const ov = (e, t) => !e || !t ? e === t : e.up?.join() === t.up?.join() && e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), av = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function Vd(e, t, n) {
  if (!e.controls) return !1;
  const i = new se().fromArray(t.position), r = new se().fromArray(t.target);
  if (!Ed(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.up.set(0, 0, 1), e.controls.free && t.up && e.camera.up.fromArray(t.up).normalize(), e.camera.position.copy(i), e.controls.target.copy(r);
  const o = n.getSize(new se()), s = Math.max(o.x, o.y, o.z) || 10;
  return e.camera.near = s / 100, e.camera.far = s * 100, e.camera.updateProjectionMatrix(), e.controls.update(), Dd(e.camera, n);
}
function lv(e, t) {
  return !e.controls || !Ed(e.camera.position, e.controls.target, t) ? !1 : Dd(e.camera, t);
}
function Lt(e, t) {
  e.plate && (e.scene.remove(e.plate), Ce(e.plate), e.plate = null);
  const n = e.floorGrid ? t ?? cv(e) : null;
  e.plateSize = n, n && (e.plate = Pb(n, e.pitch), e.scene.add(e.plate));
}
function cv(e) {
  if (!e.part) return null;
  const t = new Kt().setFromObject(e.part).getSize(new se()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function cr(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && Rd(e.part, e.explode, n), e.marks.visible = e.explode === 0, Id(e), Fd(e);
}
const uv = 1.1;
function uo(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new se(), added: 0 };
}
function Fd(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, uo(e), e.explode) {
    const t = Ld(e.part), n = t.getCenter(new se()).sub(e.box.getCenter(new se())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), o = (c) => c.getBoundingSphere(new Cf()).radius / Math.sin(r) * uv, s = e.camera.position.clone().sub(e.controls.target), a = s.length(), l = Math.max(0, o(t) - Math.max(a, o(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(s.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function yl(e, t) {
  if (!e.part) return;
  uo(e), e.explode && Rd(e.part, 0), e.box = Hb(e.part), e.size = e.box.getSize(new se()).length(), e.quiet = !0, !(e.framed ? lv(e, e.box) : t && Vd(e, t, e.box)) && e.controls && Pd(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0;
}
function bl(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), Ce(t.group));
}
function dv(e) {
  const t = e.controls;
  if (!t || co()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = e.camera.up.clone(), o = new se(0, 0, 1), s = performance.now(), a = Q.coast * 1e3;
  e.quiet = !0;
  const l = () => {
    e.nudgeRaf = 0;
    const c = Math.min(1, (performance.now() - s) / a);
    c >= 1 && (e.quiet = !1), e.camera.up.copy(r).applyAxisAngle(o, hl * Zr(c, ae.out)), e.camera.position.copy(i).applyAxisAngle(o, hl * Zr(c, ae.out)).add(n), t.update(), e.render(), c < 1 && (e.nudgeRaf = requestAnimationFrame(l));
  };
  e.nudgeRaf = requestAnimationFrame(l);
}
function Jr(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), Ce(e.purge), e.purge = null);
}
function fv(e) {
  if (!e.plate || !e.plateSize || co()) return !1;
  const [t, n] = e.plateSize, i = Eb(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, o = performance.now(), s = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - o) / 1e3, l = Math.max(1e-3, t * Zr(a / ml, ae.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - ml - iv;
    if (r.opacity = c <= 0 ? pl : pl * (1 - Math.min(1, c / Q.settle)), e.render(), c < Q.settle) {
      e.purgeRaf = requestAnimationFrame(s);
      return;
    }
    Jr(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(s), !0;
}
function vl(e, t, n) {
  !t || n.current || (n.current = fv(e));
}
function cn(e) {
  for (const t of e.writers)
    e.scene.remove(t), t.material.dispose();
  e.writers = [];
}
function hv(e) {
  if (cn(e), !!e.part) {
    e.part.updateMatrixWorld(!0);
    for (const t of e.part.children)
      if (!(!t.isMesh || Tn(t.name) || t.name === "target"))
        for (const n of Gb(t, e.plane))
          n.visible = e.cutting, e.scene.add(n), e.writers.push(n);
  }
}
function nn(e, t) {
  if (!t || t.hidden) {
    e.cutting = !1, e.cutHeld = !!t, t || (e.cutSign = 0), e.cap.visible = !1;
    for (const d of e.writers) d.visible = !1;
    e.plane.constant = Qr, e.render();
    return;
  }
  if ((!(e.cutting || e.cutHeld) || e.cutAxis !== t.axis) && (e.cutAxis = t.axis, e.cutSign = 0), e.cutting = !0, e.cutHeld = !1, !e.part) {
    e.cap.visible = !1, e.plane.constant = Qr, e.render();
    return;
  }
  e.writers.length || hv(e);
  const n = Ld(e.part), i = t.axis, r = n.min[i], o = n.max[i];
  e.cutSign || (e.cutSign = e.camera.position[i] >= (r + o) / 2 ? 1 : -1);
  const s = e.cutSign === 1 ? t.t : 1 - t.t, a = r + (o - r) * (0.02 + 0.96 * s), l = ev[i];
  e.plane.normal.set(-e.cutSign * l[0], -e.cutSign * l[1], -e.cutSign * l[2]), e.plane.constant = e.cutSign * a, e.cap.visible = !0;
  for (const d of e.writers) d.visible = !0;
  const c = n.getSize(new se()).length();
  e.cap.scale.set(c, c, 1), e.plane.projectPoint(n.getCenter(new se()), e.cap.position), e.cap.lookAt(
    e.cap.position.x - e.plane.normal.x,
    e.cap.position.y - e.plane.normal.y,
    e.cap.position.z - e.plane.normal.z
  ), e.render();
}
function rn(e, t, n, i, r) {
  for (const a of e.marks.children) Ce(a);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const o = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((a, l) => {
    if (a.face && a.face.length) {
      const d = Kb(a.face, a.severity, e.plane, Te);
      d.position.copy(o), d.userData.finding = l, l === n && (d.material.opacity = Ab, d.add(Yb(a.face, e.plane, Te))), e.marks.add(d), e.glows.push(d);
    }
    if (!a.where) return;
    const c = Zb(
      [a.where[0] + o.x, a.where[1] + o.y, a.where[2] + o.z],
      a.severity,
      s,
      Te
    );
    e.marks.add(c);
  });
  for (const a of i ?? []) {
    const l = Xb(a.line, a.at, s, e.plane, Te);
    l.position.copy(o), e.marks.add(l);
  }
  if (r && r.length > 0) {
    const a = Qb(r, s, e.plane, Te);
    a.position.copy(o), e.marks.add(a);
  }
  e.render();
}
function wl(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function Id(e) {
  const t = e.hardware && e.explode === 0;
  for (const n of e.part?.children ?? []) oo(n.name) && (n.visible = t);
}
function mv(e) {
  const t = new Kt();
  for (const n of e.children) {
    if (!n.isMesh || Tn(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const pv = 10;
function gv(e, t, n, i, r, o) {
  const s = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((C) => C !== s), l = t.min.toArray(), c = t.max.toArray(), d = (C) => {
    const M = e.localToWorld(new se(C[0], C[1], C[2])).project(i);
    return { x: (M.x + 1) / 2 * r, y: (1 - M.y) / 2 * o, z: M.z, world: e.localToWorld(new se(C[0], C[1], C[2])) };
  }, f = d([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let h = null;
  for (const C of [l, c])
    for (const M of [l, c]) {
      const P = (_) => {
        const G = [0, 0, 0];
        return G[s] = _[s], G[a[0]] = C[a[0]], G[a[1]] = M[a[1]], G;
      }, A = d(P(l)), S = d(P(c)), E = d(P(l.map((_, G) => (_ + c[G]) / 2)));
      if (E.z > 1) continue;
      const w = n === "z" ? E.x : M === l ? -E.world.distanceTo(i.position) : -1 / 0;
      (!h || w > h.score) && (h = { a: A, b: S, mid: E, score: w });
    }
  if (!h) return null;
  const m = c[s] - l[s];
  let p = h.b.x - h.a.x, x = h.b.y - h.a.y;
  const y = Math.hypot(p, x);
  if (!m || y < 1) return null;
  p /= y, x /= y, (p < -0.2 || Math.abs(p) <= 0.2 && x > 0) && (p = -p, x = -x);
  let b = h.mid.x - f.x, N = h.mid.y - f.y;
  const v = Math.hypot(b, N) || 1;
  return b /= v, N /= v, {
    edge: [h.mid.x, h.mid.y],
    out: [b, N],
    dir: [p, x],
    pxPerMm: y / m
  };
}
function P2(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: o, sharpEdges: s, measure: a, bed: l, up: c, section: d, camera: f, settleKey: h, purge: m, explode: p, className: x } = e, [y, b] = R(!1), N = y || !!e.gridfinity, v = V(null), C = V(null), M = V(null), P = V(null), A = V(null), S = V(e);
  S.current = e;
  const E = V(!1), w = V([]), _ = V([]), G = V(null), $ = e.anchors ?? [], ne = e.sizes ?? [], B = [...$.map((k) => `${k.key}@${k.point.join(",")}`), ...ne.map((k) => `${k.key}@${k.axis}`)].join("|");
  z(() => {
    M.current?.render();
  }, [B]), z(() => {
    const k = C.current;
    if (!k) return;
    const T = new vf();
    T.background = new yo(Yr().stage);
    const D = new wf(45, 1, 0.1, 1e4);
    D.up.set(0, 0, 1);
    const W = new qt(), Y = new qt();
    W.add(Y), T.add(W);
    for (const ie of Mb()) T.add(ie);
    const Z = qb();
    T.add(Z);
    const F = {
      renderer: null,
      scene: T,
      camera: D,
      controls: null,
      plane: new kf(new se(0, 0, -1), Qr),
      root: W,
      marks: Y,
      cap: Z,
      part: null,
      fading: null,
      ghost: null,
      plate: null,
      floorGrid: e.floorGrid ?? !0,
      plateSize: null,
      pitch: fl,
      purge: null,
      writers: [],
      glows: [],
      explode: 0,
      hardware: !0,
      lit: null,
      pieces: 0,
      eased: { shift: new se(), added: 0 },
      box: new Kt(),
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
    M.current = F, k.__nurbViewer = F;
    const at = document.createElement("canvas");
    at.addEventListener("webglcontextrestored", (ie) => {
      F.renderer?.getContext().isContextLost() ? ie.stopImmediatePropagation() : F.render();
    });
    try {
      F.renderer = new Nf({ canvas: at, antialias: !0, stencil: !0 });
    } catch {
      k.setAttribute("data-nogl", "");
    }
    const Fe = F.renderer?.domElement ?? null;
    F.renderer && Fe && (F.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), F.renderer.localClippingEnabled = !0, Fe.className = "block h-full w-full", k.appendChild(Fe), F.controls = new vb(D, Fe));
    const Ne = () => {
      if (F.raf = 0, !F.renderer || !F.controls) return;
      const ie = F.controls.update();
      ie || F.controls.stopMotion(), F.renderer.render(T, D), v.current && Tb(v.current, D), F.place(), ie && F.render();
    };
    F.place = () => {
      const ie = F.part?.children.find((Ie) => Ie.isMesh && !Tn(Ie.name));
      for (const [Ie, Qe] of (S.current.anchors ?? []).entries()) {
        const de = w.current[Ie];
        if (!de) continue;
        const Ve = ie ? ie.localToWorld(new se(...Qe.point)).project(D) : null;
        if (!Ve || Ve.z > 1 || F.explode) {
          de.style.visibility = "hidden";
          continue;
        }
        const Et = (Ve.x + 1) / 2 * F.lastW, Dt = Et > F.lastW - rv;
        de.toggleAttribute("data-flip", Dt), de.style.visibility = "visible", de.style.transform = `translate(${Et}px, ${(1 - Ve.y) / 2 * F.lastH}px)${Dt ? " translateX(-100%)" : ""}`;
      }
      for (const [Ie, Qe] of (S.current.sizes ?? []).entries()) {
        const de = _.current[Ie];
        if (!de) continue;
        const Ve = ie && F.localBox && !F.explode ? gv(ie, F.localBox, Qe.axis, D, F.lastW, F.lastH) : null;
        if (!Ve) {
          de.style.visibility = "hidden";
          continue;
        }
        de.style.visibility = "visible", de.dataset.dx = String(Ve.dir[0]), de.dataset.dy = String(Ve.dir[1]), de.dataset.pxMm = String(Ve.pxPerMm);
        const [Et, Dt] = Ve.out, mo = de.offsetWidth / 2, po = de.offsetHeight / 2, go = pv + Math.min(Et ? mo / Math.abs(Et) : 1 / 0, Dt ? po / Math.abs(Dt) : 1 / 0);
        de.style.transform = `translate(${Ve.edge[0] + Et * go - mo}px, ${Ve.edge[1] + Dt * go - po}px)`;
      }
    }, F.render = () => {
      !F.renderer || F.raf || (F.raf = requestAnimationFrame(Ne));
    };
    const lt = (ie, Ie) => {
      const Qe = Math.floor(ie), de = Math.floor(Ie);
      !Qe || !de || Qe === F.lastW && de === F.lastH || (F.lastW = Qe, F.lastH = de, F.renderer?.setSize(Qe, de, !1), D.aspect = Qe / de, D.updateProjectionMatrix(), F.render());
    }, ct = new ResizeObserver((ie) => {
      const Ie = ie[ie.length - 1].contentRect;
      lt(Ie.width, Ie.height);
    });
    ct.observe(k), lt(k.clientWidth, k.clientHeight);
    const Xe = () => {
      F.render(), !F.quiet && (F.camTimer && clearTimeout(F.camTimer), F.camTimer = setTimeout(() => {
        const ie = S.current.onCamera;
        !ie || !F.controls || ie({
          position: F.camera.position.toArray(),
          target: F.controls.target.toArray(),
          up: F.camera.up.toArray()
        });
      }, 250));
    };
    F.controls?.addEventListener("change", Xe);
    const xe = new MutationObserver(() => {
      T.background = new yo(Yr().stage), F.plateSize && Lt(F, F.plateSize), F.render();
    });
    return xe.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      xe.disconnect(), ct.disconnect(), F.raf && cancelAnimationFrame(F.raf), F.nudgeRaf && cancelAnimationFrame(F.nudgeRaf), F.camTimer && clearTimeout(F.camTimer), F.generation++, F.targetGeneration++, F.controls?.removeEventListener("change", Xe), F.controls?.dispose(), cn(F), Jr(F);
      for (const ie of Y.children) Ce(ie);
      bl(F), F.part && Ce(F.part), F.ghost && (F.ghost.geometry.dispose(), F.ghost.material.dispose()), F.plate && Ce(F.plate), Ce(Z), F.renderer?.setAnimationLoop(null), F.renderer?.forceContextLoss(), F.renderer?.dispose(), Fe?.remove(), delete k.__nurbViewer, M.current = null;
    };
  }, []), z(() => {
    const k = M.current;
    if (!k || !k.controls) return;
    const T = ++k.generation;
    bl(k);
    const D = () => {
      k.part && (k.root.remove(k.part), k.ghost && k.part.remove(k.ghost), Ce(k.part), k.part = null, k.localBox = null);
    };
    if (!t) {
      D(), O(k, null), k.pieces = 0, S.current.onPieces?.(0), Lt(k, S.current.bed), cn(k), rn(k, [], null, null), nn(k, S.current.section);
      return;
    }
    new bo().loadAsync(t).then((W) => {
      if (T !== k.generation) {
        Ce(W.scene);
        return;
      }
      const Y = Ib(W.scene, k.plane, Te);
      if (k.loaded = T, !Y.children.length) {
        D(), Ce(Y), cn(k), rn(k, [], null, null), nn(k, S.current.section);
        return;
      }
      const Z = k.part;
      Z && k.ghost && Z.remove(k.ghost), k.ghost && Y.add(k.ghost), wl(Y, S.current.scenery ?? !0), k.hardware = S.current.hardware ?? !0, k.root.add(Y), k.part = Y, k.localBox = mv(Y), O(k, null), k.pieces = Ob(Y), yl(k, S.current.camera), cr(k, S.current.explode ?? 0, S.current.up), S.current.onPieces?.(k.pieces), Lt(k, S.current.bed), vl(k, S.current.purge, E), A.current = S.current.camera ?? null, cn(k), nn(k, S.current.section), rn(k, S.current.findings ?? [], S.current.highlight, S.current.sharpEdges, S.current.measure), Z && (S.current.instantSwap || co()) ? (k.root.remove(Z), Ce(Z)) : Z && (k.fading = {
        group: Z,
        cancel: sv(Z, Y, {
          seconds: Q.settle,
          render: k.render,
          onDone: () => {
            k.fading = null, k.root.remove(Z), Ce(Z), k.render();
          }
        })
      }), k.render();
    }).catch((W) => {
      T === k.generation && console.warn(`ViewerIsland: could not load ${t}`, W);
    });
  }, [t]);
  const ee = (i ?? [0, 0, 0]).join(",");
  z(() => {
    const k = M.current;
    if (!k || !k.controls) return;
    const T = ++k.targetGeneration;
    if (k.ghost && (k.ghost.parent?.remove(k.ghost), k.ghost.geometry.dispose(), k.ghost.material.dispose(), k.ghost = null), !n) {
      k.render();
      return;
    }
    new bo().loadAsync(n).then((D) => {
      if (T !== k.targetGeneration) {
        Ce(D.scene);
        return;
      }
      const W = av(D.scene);
      if (!W) return;
      W.attributes.normal || W.computeVertexNormals();
      const Y = new Ke(
        W,
        new os({
          color: Te.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: as,
          clippingPlanes: [k.plane]
        })
      );
      Y.name = "target";
      const Z = ee.split(",").map(Number);
      Y.position.set(Z[0], Z[1], Z[2]), k.ghost = Y, k.part?.add(Y), k.render();
    }).catch(() => {
    });
  }, [n, ee]), z(() => {
    const k = M.current;
    !k || k.loaded !== k.generation || rn(k, r ?? [], o, s, a);
  }, [r, o, s, a]), z(() => {
    const k = M.current;
    k && (wl(k.part, e.scenery ?? !0), k.render());
  }, [e.scenery]), z(() => {
    const k = M.current;
    k && (k.hardware = e.hardware ?? !0, Id(k), k.render());
  }, [e.hardware]), z(() => {
    const k = M.current;
    k && (k.floorGrid = e.floorGrid ?? !0, k.floorGrid || Jr(k), Lt(k, l), k.render());
  }, [l?.[0], l?.[1], !l, e.floorGrid]), z(() => {
    const k = M.current;
    k?.controls && (k.controls.setFree(!!e.freeOrbit), k.render());
  }, [e.freeOrbit]);
  const J = V(h);
  z(() => {
    const k = M.current, T = J.current;
    J.current = h, !(!k || h === void 0 || h === T) && dv(k);
  }, [h]), z(() => {
    const k = M.current;
    k && vl(k, m, E);
  }, [m, l?.[0], l?.[1]]), z(() => {
    let k = null;
    const T = () => {
      b(!0), k && clearTimeout(k), k = setTimeout(() => b(!1), nv);
    };
    return window.addEventListener("nurb:gridfinity", T), () => {
      window.removeEventListener("nurb:gridfinity", T), k && clearTimeout(k);
    };
  }, []), z(() => {
    const k = M.current;
    k && (k.pitch = N ? tv : fl, Lt(k, S.current.bed), k.render());
  }, [N]);
  const q = (c ?? [0, 0, 1]).join(",");
  z(() => {
    const k = M.current;
    if (!k) return;
    const T = new se(...q.split(",").map(Number)).normalize();
    k.root.quaternion.setFromUnitVectors(T, new se(0, 0, 1)), k.root.updateMatrixWorld(!0), k.part && (yl(k, S.current.camera), cr(k, k.explode, S.current.up), Lt(k, S.current.bed), nn(k, S.current.section), rn(k, S.current.findings ?? [], S.current.highlight, S.current.sharpEdges, S.current.measure)), k.render();
  }, [q]), z(() => {
    const k = M.current;
    k && nn(k, d);
  }, [d]), z(() => {
    const k = M.current;
    k && cr(k, p ?? 0, S.current.up);
  }, [p]);
  const L = !!e.onPick;
  z(() => {
    const k = M.current;
    k && L && O(k, null);
  }, [L]), z(() => {
    const k = M.current;
    if (!k || !k.part || !f || ov(f, A.current)) return;
    A.current = f, k.quiet = !0;
    const T = Vd(k, f, k.box);
    k.quiet = !1, T && k.render();
  }, [f]);
  function U(k) {
    const T = M.current;
    if (!(!T?.controls || !T.part)) {
      if (T.nudgeRaf && cancelAnimationFrame(T.nudgeRaf), T.nudgeRaf = 0, T.quiet = !1, T.controls.stopMotion(), uo(T), k === "home")
        Pd(T.camera, T.controls, T.box);
      else if (typeof k == "string") {
        const D = T.camera.position.clone().sub(T.controls.target).normalize();
        T.camera.up.applyAxisAngle(D, k === "clockwise" ? Math.PI / 2 : -Math.PI / 2), T.controls.update();
      } else {
        const D = T.camera.position.distanceTo(T.controls.target);
        T.box.getCenter(T.controls.target);
        const W = k[0] === 0 && k[1] === 0 ? k[2] : 0;
        T.camera.position.fromArray(k), W && !T.controls.free && (T.camera.position.y = -W * 1e-6), T.camera.position.setLength(D).add(T.controls.target), W && T.controls.free ? T.camera.up.set(0, W, 0) : T.camera.up.set(0, 0, 1), T.controls.update();
      }
      Fd(T);
    }
  }
  const re = (k, T) => {
    const D = C.current?.getBoundingClientRect();
    if (!D?.width || !D.height) return null;
    const W = new Tf();
    return W.setFromCamera(
      new Sf((k.clientX - D.left) / D.width * 2 - 1, -((k.clientY - D.top) / D.height) * 2 + 1),
      T.camera
    ), W;
  }, O = (k, T, D) => {
    const W = G.current, Y = C.current?.getBoundingClientRect();
    W && Y && T && D ? (W.textContent = `Open ${Be(T)}`, W.style.transform = `translate(${D.clientX - Y.left + 14}px, ${D.clientY - Y.top + 14}px)`, W.style.visibility = "visible") : W && (W.style.visibility = "hidden"), C.current && (C.current.style.cursor = T ? "pointer" : ""), !(T === k.lit || !k.part) && (k.lit = T, Wb(k.part, T), k.render());
  };
  return /* @__PURE__ */ g(
    "div",
    {
      ref: C,
      className: I("relative block h-full w-full", e.onPick && "cursor-crosshair", x),
      onPointerDown: (k) => {
        P.current = [k.clientX, k.clientY];
      },
      onPointerMove: (k) => {
        const T = M.current, { onPiece: D, onPick: W } = S.current;
        if (!T?.part || !T.pieces || !D || W || k.buttons) return;
        const Y = re(k, T);
        O(T, Y ? ul(T.part, Y, T.plane, T.cutting) : null, k);
      },
      onPointerLeave: () => {
        const k = M.current;
        k && O(k, null);
      },
      onPointerUp: (k) => {
        const T = P.current;
        P.current = null;
        const D = M.current, { onHighlight: W, onPick: Y, onPiece: Z } = S.current;
        if (!T || !D || !W && !Y && !Z || Math.hypot(k.clientX - T[0], k.clientY - T[1]) > 5) return;
        const F = re(k, D);
        if (!F) return;
        if (Y) {
          const Ne = (D.part?.children ?? []).filter((xe) => xe.isMesh), lt = (xe) => !D.cutting || D.plane.distanceToPoint(xe.point) >= 0, ct = F.intersectObjects(Ne.filter((xe) => !Tn(xe.name)), !1).find(lt), Xe = ct ?? F.intersectObjects(Ne.filter((xe) => xe.name === "context" && xe.visible), !1).find(lt);
          if (Xe?.face) {
            const xe = Xe.object.worldToLocal(Xe.point.clone()), ie = Xe.face.normal;
            Y({ point: [xe.x, xe.y, xe.z], normal: [ie.x, ie.y, ie.z], on: ct ? "part" : "object" });
          }
          return;
        }
        const at = D.marks.visible ? F.intersectObjects(D.glows, !1).find((Ne) => !D.cutting || D.plane.distanceToPoint(Ne.point) >= 0) : void 0;
        if (at) {
          W?.(at.object.userData.finding);
          return;
        }
        const Fe = Z && D.part ? ul(D.part, F, D.plane, D.cutting) : null;
        if (Fe && Z) {
          O(D, null), Z(Fe);
          return;
        }
        W?.(null);
      },
      children: [
        $.map((k, T) => /* @__PURE__ */ u(
          "div",
          {
            ref: (D) => {
              w.current[T] = D;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (D) => D.stopPropagation(),
            onPointerUp: (D) => D.stopPropagation(),
            children: k.node
          },
          k.key
        )),
        ne.map((k, T) => /* @__PURE__ */ u(
          "div",
          {
            ref: (D) => {
              _.current[T] = D;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (D) => D.stopPropagation(),
            onPointerUp: (D) => D.stopPropagation(),
            onWheel: (D) => C.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", D.nativeEvent)),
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
          e.viewCube && /* @__PURE__ */ u(Sb, { cube: v, snap: U, free: !!e.freeOrbit })
        ] })
      ]
    }
  );
}
const xv = ae.out, yv = { duration: Q.settle, ease: xv }, bv = { duration: 0 };
function vv({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = R("idle"), r = V("idle"), o = V(0), s = V(null), a = V(!0), l = V(e);
  l.current = e;
  const c = le(() => {
    s.current && clearTimeout(s.current), s.current = null;
  }, []), d = le(() => {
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
  return z(() => (a.current = !0, () => {
    a.current = !1, c();
  }), [c]), { status: n, run: d, pending: n === "pending" };
}
function wv({ still: e }) {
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
function kl({ d: e, extra: t }) {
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
function kv({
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
  const c = ue(), { status: d, run: f, pending: h } = vv({ action: r, resetAfter: o }), m = c ? bv : yv, p = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ u(wv, { still: c === !0 || d !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ u(kl, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ u(kl, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], x = p.find((y) => y.key === d) ?? p[0];
  return /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u(
      be,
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
        children: /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: p.map((y) => /* @__PURE__ */ g(
          K.span,
          {
            initial: !1,
            animate: y.key === d ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 },
            transition: m,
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
function sn(e) {
  return Math.round(e * 1e6) / 1e6;
}
function Nv({
  value: e,
  onValueChange: t,
  min: n,
  max: i,
  step: r,
  detents: o,
  pull: s
}) {
  const a = pe(() => o.map((y) => typeof y == "number" ? { value: y } : y), [o]), l = s ?? (i - n) * 0.045, c = V(t);
  c.current = t;
  const d = pe(() => a.findIndex((y) => sn(y.value) === sn(e)), [a, e]), f = V(d);
  f.current = d;
  const h = V(!1), m = le(
    (y) => {
      let b = -1, N = l;
      for (let v = 0; v < a.length; v += 1) {
        const C = Math.abs(y - a[v].value);
        C <= N && (N = C, b = v);
      }
      return b >= 0 ? a[b].value : n + Math.round((y - n) / r) * r;
    },
    [l, a, n, r]
  ), p = le(
    (y) => {
      const b = Number(y.target.value);
      if (!Number.isFinite(b)) return;
      const N = h.current;
      h.current = !1;
      const v = sn(Math.min(i, Math.max(n, N ? b : m(b)))), C = a.findIndex((M) => sn(M.value) === v);
      C >= 0 && C !== f.current && ft("tick"), v !== sn(e) && c.current(v);
    },
    [a, i, n, m, e]
  ), x = le((y) => {
    (y.key.startsWith("Arrow") || y.key === "PageUp" || y.key === "PageDown") && (h.current = !0);
  }, []);
  return { onChange: p, onKeyDown: x, activeDetent: d, detents: a, activeLabel: a[d]?.label };
}
function Tv({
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
const Sv = 9, ur = /* @__PURE__ */ new Set();
function Od(e) {
  return `"nurb ${e.replace(/["\\]/g, "")}"`;
}
function $d(e, t) {
  return t?.kind === "installed" ? { fontFamily: `"${e.replace(/["\\]/g, "")}"`, fontWeight: t.weight } : { fontFamily: Od(e) };
}
function Cv({ name: e, font: t, className: n, children: i }) {
  const r = V(null), [o, s] = R(t?.kind !== "installed" || typeof IntersectionObserver > "u");
  return z(() => {
    if (o || !r.current) return;
    const a = new IntersectionObserver((l) => {
      l.some((c) => c.isIntersecting) && s(!0);
    });
    return a.observe(r.current), () => a.disconnect();
  }, [o]), /* @__PURE__ */ u("span", { ref: r, className: n, style: o ? $d(e, t) : void 0, children: i });
}
function Av(e) {
  if (!(typeof FontFace > "u" || typeof document > "u" || !document.fonts))
    for (const t of e)
      !t.url || ur.has(t.name) || (ur.add(t.name), fetch(t.url).then((n) => {
        if (!n.ok) throw new Error(`${t.url} answered ${n.status}`);
        return n.arrayBuffer();
      }).then((n) => new FontFace(Od(t.name).slice(1, -1), n).load()).then((n) => document.fonts.add(n)).catch(() => ur.delete(t.name)));
}
function Mv({
  id: e,
  options: t,
  fonts: n,
  value: i,
  sample: r,
  onValue: o
}) {
  const [s, a] = R(!1), [l, c] = R(null), [d, f] = R(""), h = V(null), m = V(null), p = pe(() => n.filter((S) => t.includes(S.name) || S.kind === "installed"), [n, t]), x = pe(() => [...new Set(p.map((S) => S.kind))], [p]), y = p.length >= Sv && x.length > 1, b = d.trim().toLowerCase(), N = p.filter((S) => (!y || !l || S.kind === l) && (!b || S.name.toLowerCase().includes(b))), v = n.find((S) => S.name === i), C = n.length > 0 && !v;
  z(() => Av(p), [p]), z(() => {
    if (!s) return;
    h.current?.scrollIntoView?.({ block: "nearest" }), m.current?.querySelector('[aria-selected="true"]')?.focus({ preventScroll: !0 });
    const S = (E) => {
      h.current?.contains(E.target) || a(!1);
    };
    return document.addEventListener("pointerdown", S), () => document.removeEventListener("pointerdown", S);
  }, [s]);
  const M = (S) => r.trim() || S, P = (S) => {
    S.error || (o(S.name), a(!1), h.current?.querySelector("button")?.focus());
  }, A = (S) => {
    const E = [...m.current?.querySelectorAll('[role="option"]') ?? []], w = E.indexOf(document.activeElement);
    if (S.key === "ArrowDown" || S.key === "ArrowUp") {
      S.preventDefault();
      const _ = S.key === "ArrowDown" ? Math.min(w + 1, E.length - 1) : Math.max(w - 1, 0);
      E[_]?.focus();
    } else S.key === "Escape" && (S.preventDefault(), a(!1), h.current?.querySelector("button")?.focus());
  };
  return /* @__PURE__ */ g("div", { ref: h, className: "flex flex-col gap-1.5", children: [
    /* @__PURE__ */ g(
      "button",
      {
        id: e,
        type: "button",
        "aria-haspopup": "listbox",
        "aria-expanded": s,
        onClick: () => a((S) => !S),
        className: I(
          "flex w-full items-center gap-2 rounded-control border bg-raised px-2 py-1 text-left outline-none transition-colors focus-visible:border-accent",
          s ? "border-accent" : "border-line hover:border-ink-soft"
        ),
        children: [
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-lg leading-7 text-ink", style: $d(C ? "Standard" : i, v), children: M(i) }),
          /* @__PURE__ */ u("span", { className: "max-w-[60%] shrink-0 truncate text-xs text-muted", children: C ? `Not installed: ${i}` : i }),
          /* @__PURE__ */ u(H, { name: s ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ]
      }
    ),
    s ? /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-control border border-line bg-ground", onKeyDown: A, children: [
      y ? /* @__PURE__ */ u(
        "input",
        {
          type: "search",
          value: d,
          onChange: (S) => f(S.target.value),
          placeholder: "Find a font",
          "aria-label": "Find a font",
          className: "border-b border-line-soft bg-transparent px-3 py-2 text-sm text-ink outline-none placeholder:text-muted"
        }
      ) : null,
      y ? /* @__PURE__ */ u("div", { role: "group", "aria-label": "Kind of lettering", className: "flex flex-wrap gap-0.5 border-b border-line-soft p-1.5", children: [null, ...x].map((S) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          "aria-pressed": l === S,
          onClick: () => c(S),
          className: I(
            "rounded-control px-2 py-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent",
            l === S ? "bg-ink font-medium text-ground" : "text-ink-soft hover:bg-raised hover:text-ink"
          ),
          children: S ? S[0].toUpperCase() + S.slice(1) : "All"
        },
        S ?? "all"
      )) }) : null,
      /* @__PURE__ */ g("div", { ref: m, role: "listbox", "aria-labelledby": `${e}-label`, className: "flex max-h-72 flex-col overflow-y-auto p-1", children: [
        N.length === 0 ? /* @__PURE__ */ u("p", { className: "px-2 py-3 text-sm text-muted", children: "No font is called that." }) : null,
        N.map((S, E) => {
          const w = S.name === i, _ = S.kind === "installed" && N[E - 1]?.kind !== "installed" && E > 0;
          return /* @__PURE__ */ g("div", { role: "presentation", className: "flex flex-col", children: [
            _ ? /* @__PURE__ */ u("p", { role: "presentation", className: "border-t border-line-soft px-2 pb-1 pt-2.5 text-xs text-muted", children: "Installed on this computer" }) : null,
            /* @__PURE__ */ g(
              "div",
              {
                role: "option",
                "aria-selected": w,
                "aria-disabled": S.error ? !0 : void 0,
                tabIndex: -1,
                onClick: () => P(S),
                onKeyDown: (G) => {
                  (G.key === "Enter" || G.key === " ") && (G.preventDefault(), P(S));
                },
                className: I(
                  "flex items-center gap-2 rounded-control px-2 py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  S.error ? "cursor-default" : "cursor-pointer",
                  w ? "bg-raised" : !S.error && "hover:bg-raised"
                ),
                children: [
                  /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-1 flex-col", children: [
                    /* @__PURE__ */ u(Cv, { name: S.name, font: S, className: I("truncate text-xl leading-8", S.error ? "text-muted" : "text-ink"), children: M(S.name) }),
                    /* @__PURE__ */ u("span", { className: I("text-xs leading-4", w ? "font-medium text-ink-soft" : "text-muted"), children: S.error ? `${S.name} · can't be used: ${S.error}` : S.name })
                  ] }),
                  /* @__PURE__ */ u("span", { className: "flex w-3.5 shrink-0 justify-center text-accent", children: w ? /* @__PURE__ */ u(H, { name: "check" }) : null })
                ]
              }
            )
          ] }, S.name);
        })
      ] })
    ] }) : null
  ] });
}
const Bd = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", fo = 12;
function Pv(e) {
  const t = e.replace(/\n/g, "/").split("/").map((i) => i.replace(/ /g, "")).filter(Boolean);
  if (t.length === 0 || t.some((i) => i.length !== t[0].length)) return null;
  const n = t.map((i) => [...i]);
  return n.flat().some((i) => !Bd.includes(i)) ? null : In(n).every((i) => Dv(i).every(([r, o]) => n[o][r] === i.name)) ? n : null;
}
const Ev = (e) => e.map((t) => t.join("")).join("/");
function In(e) {
  const t = /* @__PURE__ */ new Map();
  return e.forEach(
    (n, i) => n.forEach((r, o) => {
      const s = t.get(r);
      t.set(r, s ? { c0: Math.min(s.c0, o), r0: Math.min(s.r0, i), c1: Math.max(s.c1, o), r1: Math.max(s.r1, i) } : { c0: o, r0: i, c1: o, r1: i });
    })
  ), [...t].map(([n, i]) => ({ name: n, col: i.c0, row: i.r0, cols: i.c1 - i.c0 + 1, rows: i.r1 - i.r0 + 1 }));
}
function Dv(e) {
  const t = [];
  for (let n = e.row; n < e.row + e.rows; n++) for (let i = e.col; i < e.col + e.cols; i++) t.push([i, n]);
  return t;
}
function jd(e, t) {
  let n = { c0: Math.min(t.c0, t.c1), r0: Math.min(t.r0, t.r1), c1: Math.max(t.c0, t.c1), r1: Math.max(t.r0, t.r1) };
  const i = In(e);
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
function Rv(e, t) {
  return In(e).filter((n) => n.col >= t.c0 && n.col + n.cols - 1 <= t.c1 && n.row >= t.r0 && n.row + n.rows - 1 <= t.r1);
}
function Lv(e, t) {
  const n = jd(e, t), i = e[n.r0][n.c0];
  return e.map((r, o) => r.map((s, a) => o >= n.r0 && o <= n.r1 && a >= n.c0 && a <= n.c1 ? i : s));
}
function ho(e, t) {
  const n = new Set(e.flat()), i = [...Bd].filter((r) => !n.has(r));
  return i.length >= t ? i.slice(0, t) : null;
}
function Vv(e, t) {
  const n = In(e).find((o) => o.name === t);
  if (!n) return e;
  const i = ho(e, n.cols * n.rows - 1);
  if (!i) return null;
  let r = 0;
  return e.map(
    (o, s) => o.map((a, l) => a === t && !(s === n.row && l === n.col) ? i[r++] : a)
  );
}
function Fv(e, t) {
  const n = e[0].length;
  if (t < 1 || t > fo) return null;
  if (t <= n) return e.map((o) => o.slice(0, t));
  const i = ho(e, (t - n) * e.length);
  if (!i) return null;
  let r = 0;
  return e.map((o) => [...o, ...Array.from({ length: t - n }, () => i[r++])]);
}
function Iv(e, t) {
  const n = e.length;
  if (t < 1 || t > fo) return null;
  if (t <= n) return e.slice(0, t);
  const i = ho(e, (t - n) * e[0].length);
  if (!i) return null;
  let r = 0;
  return [...e, ...Array.from({ length: t - n }, () => e[0].map(() => i[r++]))];
}
const Ov = 256, $v = 220, _e = 4;
function Bv({
  param: e,
  value: t,
  dirty: n,
  reset: i,
  footprint: r,
  sizes: o,
  onValue: s
}) {
  const a = pe(() => Pv(t), [t]), [l, c] = R(null), d = V(null), f = V(null);
  if (z(() => c(null), [t]), !a)
    return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
      /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: e.name.replace(/_/g, " ") }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-ink-soft", children: "This layout cannot be drawn. Ask in the chat to fix it, or reset it." }),
      i
    ] });
  const h = a[0].length, m = a.length, [p, x] = r && r[0] > 0 && r[1] > 0 ? r : [h, m], y = Math.min(Ov / p, $v / x), b = Math.round(p * y), N = Math.round(x * y), v = (b - _e) / h, C = (N - _e) / m, M = In(a), P = l ? jd(a, l) : null, A = P ? Rv(a, P) : [], S = A.length > 1, E = A.length === 1 && A[0].cols * A[0].rows > 1 ? A[0] : null, w = (L) => A.some((U) => U.name === L), _ = (L) => {
    const U = o?.[L];
    return U ? `${Math.round(U[0])} × ${Math.round(U[1])}` : null;
  }, G = A.length === 1 ? _(A[0].name) : null, $ = (L) => {
    if (!L) return;
    c(null);
    const U = Ev(L);
    U !== t && s(U);
  }, ne = (L) => {
    const U = f.current.getBoundingClientRect(), re = Math.min(h - 1, Math.max(0, Math.floor((L.clientX - U.left - _e / 2) / v))), O = Math.min(m - 1, Math.max(0, Math.floor((L.clientY - U.top - _e / 2) / C)));
    return { col: re, row: O };
  }, B = (L) => {
    if (L.button !== 0) return;
    const U = ne(L), re = L.shiftKey && l ? { col: l.c0, row: l.r0 } : U;
    d.current = re, c({ c0: re.col, r0: re.row, c1: U.col, r1: U.row }), L.currentTarget.setPointerCapture?.(L.pointerId);
  }, ee = (L) => {
    if (!d.current || !L.buttons) return;
    const U = ne(L);
    c({ c0: d.current.col, r0: d.current.row, c1: U.col, r1: U.row });
  }, J = () => {
    d.current = null;
  }, q = (L, U, re) => /* @__PURE__ */ g("div", { className: "flex flex-1 items-center justify-between rounded-control border border-line px-1 py-0.5 text-sm text-ink-soft", children: [
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `Fewer ${L}`,
        disabled: U <= 1,
        onClick: () => $(re(U - 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "−"
      }
    ),
    /* @__PURE__ */ g("span", { className: "tabular-nums", children: [
      U,
      " ",
      L
    ] }),
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `More ${L}`,
        disabled: U >= fo,
        onClick: () => $(re(U + 1)),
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
          onPointerDown: B,
          onPointerMove: ee,
          onPointerUp: J,
          onPointerCancel: J,
          onKeyDown: (L) => {
            L.key === "Escape" && c(null);
          },
          className: "relative touch-none select-none rounded-[6px] border-[1.5px] border-line bg-surface",
          style: { width: b + 3, height: N + 3 },
          children: M.map((L) => {
            const U = L.cols * v - _e, re = L.rows * C - _e, O = _(L.name), k = O && U >= O.length * 6 + 8 && re >= 18;
            return /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                "aria-pressed": w(L.name),
                "aria-label": O ? `Compartment ${O} mm` : `Compartment ${L.cols} by ${L.rows} ${L.cols * L.rows === 1 ? "cell" : "cells"}`,
                onKeyDown: (T) => {
                  if (T.key !== "Enter" && T.key !== " ") return;
                  T.preventDefault();
                  const D = { c0: L.col, r0: L.row, c1: L.col + L.cols - 1, r1: L.row + L.rows - 1 };
                  c(T.shiftKey && l ? { c0: Math.min(l.c0, D.c0), r0: Math.min(l.r0, D.r0), c1: Math.max(l.c1, D.c1), r1: Math.max(l.r1, D.r1) } : D);
                },
                className: I(
                  "absolute flex items-center justify-center rounded-[3px] text-[11px] leading-3 tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                  w(L.name) ? "border-[1.5px] border-accent bg-accent-wash text-ink" : "bg-raised text-muted hover:bg-line"
                ),
                style: {
                  left: _e / 2 + L.col * v + _e / 2,
                  top: _e / 2 + L.row * C + _e / 2,
                  width: U,
                  height: re
                },
                children: k ? O : null
              },
              L.name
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
          disabled: !S,
          onClick: () => P && $(Lv(a, P)),
          className: I(
            "flex-1 rounded-control py-1.5 text-sm font-medium transition-colors",
            S ? "bg-ink text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: S ? `Join ${A.length}` : "Join"
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: !E,
          onClick: () => E && $(Vv(a, E.name)),
          className: I(
            "flex-1 rounded-control py-1.5 text-sm transition-colors",
            E ? "bg-ink font-medium text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: "Split"
        }
      )
    ] }),
    /* @__PURE__ */ g("div", { className: "flex gap-1.5", children: [
      q("across", h, (L) => Fv(a, L)),
      q("deep", m, (L) => Iv(a, L))
    ] }),
    G ? /* @__PURE__ */ g("p", { className: "text-xs leading-4 text-muted tabular-nums", children: [
      G,
      " mm inside"
    ] }) : null,
    P ? null : /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: "Drag across compartments to pick them. Sizes are inside, in mm." })
  ] });
}
const zd = ae.out, _d = 2.5, qn = 20, jv = 10;
function zv({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = R(0), [o, s] = R("idle"), a = V("idle"), l = V(!1), c = V(0), d = V(0), f = V(0), h = V(null), m = V(e);
  m.current = e;
  const p = le((v) => {
    a.current = v, s(v);
  }, []), x = le(() => {
    cancelAnimationFrame(f.current), f.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), p("idle");
  }, [p]), y = le(
    (v) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = v ?? null, l.current = !0, p("holding"), ft("press"), f.current)) return;
      d.current = performance.now();
      const C = (M) => {
        const P = Math.min(64, M - d.current);
        if (d.current = M, c.current += l.current ? P : -P * _d, c.current >= t) {
          f.current = 0, c.current = t, l.current = !1, h.current = null, r(qn), p("committed"), m.current();
          return;
        }
        if (c.current <= 0) {
          f.current = 0, c.current = 0, h.current = null, r(0), p("idle");
          return;
        }
        const A = Math.min(qn, Math.floor(c.current / t * qn));
        r((S) => S === A ? S : A), f.current = requestAnimationFrame(C);
      };
      f.current = requestAnimationFrame(C);
    },
    [n, t, p]
  ), b = le(() => {
    a.current === "holding" && (l.current = !1, h.current = null, p("releasing"));
  }, [p]);
  return z(() => {
    const v = () => b(), C = () => {
      document.hidden && b();
    };
    return window.addEventListener("blur", v), document.addEventListener("visibilitychange", C), () => {
      window.removeEventListener("blur", v), document.removeEventListener("visibilitychange", C), cancelAnimationFrame(f.current), f.current = 0;
    };
  }, [b]), { bind: {
    onPointerDown: (v) => {
      v.pointerType === "mouse" && v.button !== 0 || (v.currentTarget.setPointerCapture?.(v.pointerId), y({ x: v.clientX, y: v.clientY }));
    },
    onPointerMove: (v) => {
      const C = h.current;
      a.current !== "holding" || !C || Math.hypot(v.clientX - C.x, v.clientY - C.y) > jv && b();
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
  }, phase: o, progress: i / qn, reset: x };
}
function _v({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: o = !1,
  className: s
}) {
  const { bind: a, phase: l, reset: c } = zv({ onConfirm: i, holdMs: n, disabled: o }), d = ue(), f = Le(), h = l === "committed", m = Math.round(n / 100) / 10, p = zu(0), x = l1(p, (y) => `inset(0 ${(1 - y) * 100}% 0 0)`);
  return z(() => {
    if (!h) return;
    const y = setTimeout(c, 1600);
    return () => clearTimeout(y);
  }, [h, c]), z(() => {
    if (d) {
      p.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const N = rr(p, 1, { duration: Q.tick, ease: "linear" });
      return () => N.stop();
    }
    const y = p.get();
    if (l === "holding") {
      const N = rr(p, 1, { duration: n * (1 - y) / 1e3, ease: "linear" });
      return () => N.stop();
    }
    const b = rr(p, 0, { duration: n * y / _d / 1e3, ease: zd });
    return () => b.stop();
  }, [l, n, d, p]), /* @__PURE__ */ g(
    be,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": o || h,
      "aria-describedby": f,
      className: `relative isolate select-none overflow-hidden ${s ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ u(Nl, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ u(
          K.span,
          {
            "aria-hidden": "true",
            style: { clipPath: x },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ u(Nl, { committed: h, label: e, confirmLabel: t })
          }
        ),
        /* @__PURE__ */ g("span", { id: f, className: "sr-only", children: [
          "Press and hold for ",
          m,
          " seconds to confirm. Let go early and nothing happens."
        ] }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: h ? t : "" })
      ]
    }
  );
}
function Nl({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: Q.settle, ease: zd };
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
const Uv = ae.out;
function Wv({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: o
}) {
  const s = V(null), a = V(null);
  return z(() => {
    s.current?.showModal(), a.current?.focus();
  }, []), /* @__PURE__ */ g(
    K.dialog,
    {
      ref: s,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: Q.settle, ease: Uv },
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
          /* @__PURE__ */ u(be, { ref: a, variant: "outline", onClick: o, children: "Cancel" }),
          i ? /* @__PURE__ */ u(_v, { label: n, confirmLabel: "Done", holdMs: 1200, onConfirm: r }) : /* @__PURE__ */ u(be, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
function E2({ variants: e, current: t, dirty: n, onPick: i, onDelete: r }) {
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
      Wv,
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
      Vi,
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
function Hv({ variants: e, onSave: t, onDone: n }) {
  const [i, r] = R(""), [o, s] = R(!1), [a, l] = R(null), c = i.trim(), d = e.some((h) => h.name === c), f = async (h) => {
    if (h.preventDefault(), !(!c || o)) {
      s(!0), l(null);
      try {
        await t(c), n();
      } catch (m) {
        l(m instanceof Error ? m.message : "That variant did not save."), s(!1);
      }
    }
  };
  return /* @__PURE__ */ g("form", { className: "flex flex-col gap-1.5", onSubmit: (h) => {
    f(h);
  }, children: [
    /* @__PURE__ */ u("label", { htmlFor: "variant-name", className: "mono-caption text-accent-ink [letter-spacing:0.12em]", children: "Save these values as" }),
    /* @__PURE__ */ g("div", { className: "flex items-center gap-1.5", children: [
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
    /* @__PURE__ */ g("div", { className: "flex items-start gap-2", children: [
      /* @__PURE__ */ u("p", { className: I("flex-1 text-xs leading-4", a ? "text-fail" : "text-ink-soft"), children: a ?? (d ? `${c} gets these values in place of the ones it has.` : "Pick it at the top of this panel later. The part's defaults stay as they are.") }),
      /* @__PURE__ */ u("button", { type: "button", onClick: n, className: "mono-label shrink-0 text-ink-soft hover:text-ink", children: "Cancel" })
    ] })
  ] });
}
function Gv(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -Wd(e));
  return { lo: Xt(Math.floor(n / r) * r, r), hi: Xt(Math.ceil(i / r) * r, r), step: r };
}
function Ud(e, t) {
  const n = Gv(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function Wd(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function Xt(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const qv = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function vi(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : qv.has(e.kind);
}
const dr = 200;
function Kv(e, t) {
  const n = {};
  for (const i of e) {
    if (!vi(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function D2(e, t, n, i) {
  const r = e.filter(vi), o = n.filter((s) => r.every((a) => (t[a.name] ?? a.default) === (s.values[a.name] ?? a.default)));
  return o.find((s) => s.name === i) ?? o[0] ?? null;
}
const Yv = /wall|thickness|lip|rim|shell/;
function Xv(e, t, n = 0.4, i = "default") {
  if (e.kind !== "float" || typeof e.default != "number") return [];
  const { lo: r, hi: o, step: s } = Ud(e, !1), a = (d) => Number.isFinite(d) && d >= r && d <= o, l = [{ value: e.default, label: i }];
  for (const d of t ?? [])
    a(d.value_mm) && l.push({ value: d.value_mm, label: "measured" });
  if (Yv.test(e.name.toLowerCase()) && n > 0)
    for (let d = 2; d * n <= o; d += 1) {
      const f = Xt(d * n, 1e-3);
      a(f) && l.push({ value: f, label: `${d} lines` });
    }
  const c = /* @__PURE__ */ new Map();
  for (const d of l) {
    const f = Xt(d.value, s);
    c.has(f) || c.set(f, d);
  }
  return [...c.values()].sort((d, f) => d.value - f.value);
}
const Tl = "More";
function Qv(e) {
  if (!e.some((i) => i.group || i.main)) return { lead: e, folds: [] };
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const i of e)
    i.main || (i.group ? t.set(i.group, [...t.get(i.group) ?? [], i]) : n.push(i));
  return n.length && t.set(Tl, [...t.get(Tl) ?? [], ...n]), { lead: e.filter((i) => i.main), folds: [...t].map(([i, r]) => ({ name: i, params: r })) };
}
const es = ae.out, Sl = "mm", Cl = 4, Zv = 60, Al = 6;
function Vt(e, t, n) {
  return String(t ? Math.round(e) : Xt(e, n));
}
function Jv(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function Ae(e) {
  return e.replace(/_/g, " ");
}
function Kn({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function ew({
  fold: e,
  open: t,
  changed: n,
  onToggle: i,
  children: r
}) {
  const o = ue(), s = Le();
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
    /* @__PURE__ */ u(ke, { initial: !1, children: t ? /* @__PURE__ */ u(
      K.div,
      {
        id: s,
        initial: { height: 0, opacity: 0 },
        animate: { height: "auto", opacity: 1 },
        exit: { height: 0, opacity: 0 },
        transition: { duration: o ? 0 : Q.settle, ease: es },
        className: "overflow-hidden",
        children: /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pt-1 pb-3", children: r })
      }
    ) : null })
  ] });
}
function Pt({ param: e, onReset: t }) {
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
function Ml({
  id: e,
  param: t,
  value: n,
  dirty: i,
  measurements: r,
  nozzle: o,
  restLabel: s,
  onValue: a
}) {
  const l = t.kind === "int", c = Ud(t, l), d = Math.min(c.lo, n), f = Math.max(c.hi, n), h = l ? 1 : Math.min(c.step, 10 ** -Wd(n)), [m, p] = R(() => Vt(n, l, h)), x = V(!1);
  if (!x.current) {
    const O = Vt(n, l, h);
    O !== m && p(O);
  }
  const y = ue(), b = pe(
    () => Xv(t, r, o, s),
    [t, r, o, s]
  ), N = Nv({
    value: n,
    onValueChange: a,
    min: d,
    max: f,
    step: h,
    detents: b,
    pull: (f - d) * 0.045
  }), [v, C] = R(null), [M, P] = R(0);
  z(() => {
    if (!v) return;
    P(v.end === "max" ? 3 : -3);
    const O = setTimeout(() => P(0), y ? 0 : Q.tick * 1e3), k = setTimeout(() => C(null), 1200);
    return () => {
      clearTimeout(O), clearTimeout(k);
    };
  }, [v, y]);
  const A = (O) => C({ end: O }), S = (O) => {
    if (l) {
      a(Math.round(Number(O.target.value)));
      return;
    }
    N.onChange(O);
  }, E = V(!1), w = V(!1), _ = (O) => {
    O.button === 0 && (E.current = !0, w.current = !1);
  }, G = (O) => {
    if (!E.current) return;
    const k = O.currentTarget.getBoundingClientRect(), T = O.clientX > k.right + Al ? "max" : O.clientX < k.left - Al ? "min" : null;
    if (!T) {
      w.current = !1;
      return;
    }
    w.current || (T === "max" && n >= f ? (w.current = !0, A("max")) : T === "min" && n <= d && (w.current = !0, A("min")));
  }, $ = () => {
    E.current = !1, w.current = !1;
  }, ne = (O) => {
    const k = O.key === "ArrowRight" || O.key === "ArrowUp" || O.key === "PageUp", T = O.key === "ArrowLeft" || O.key === "ArrowDown" || O.key === "PageDown";
    k && n >= f ? A("max") : T && n <= d && A("min"), N.onKeyDown(O);
  }, B = () => {
    x.current = !1;
    const O = Number(m), k = l ? Math.round(O) : O;
    if (m.trim() === "" || !Number.isFinite(O) || k === n) {
      p(Vt(n, l, h));
      return;
    }
    a(k);
  }, ee = (O, k, T) => {
    const D = l ? Math.round(O + k * T) : Xt(O + k * T, T);
    return D !== n && a(D), D;
  }, J = V(null), q = V(0), L = (O) => {
    O.button === 0 && (J.current = { x: O.clientX, from: n, step: h, scrubbing: !1 });
  }, U = (O) => {
    const k = J.current;
    if (!k) return;
    const T = O.clientX - k.x;
    if (!k.scrubbing) {
      if (Math.abs(T) < Cl) return;
      k.scrubbing = !0, O.currentTarget.setPointerCapture?.(O.pointerId);
    }
    const D = n;
    if (ee(k.from, Math.round(T / Cl), k.step) === D) return;
    const Y = Date.now();
    Y - q.current >= Zv && (q.current = Y, ft("tick"));
  }, re = (O) => {
    const k = J.current;
    J.current = null, k?.scrubbing && O.currentTarget.hasPointerCapture?.(O.pointerId) && O.currentTarget.releasePointerCapture(O.pointerId);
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
            children: Ae(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(Pt, { param: t, onReset: () => a(t.default) }) : null
      ] }),
      /* @__PURE__ */ g("div", { className: "flex shrink-0 items-baseline gap-1.5", children: [
        N.activeLabel ? /* @__PURE__ */ u("span", { className: "mono-caption text-faint", children: N.activeLabel }) : null,
        /* @__PURE__ */ u(
          "input",
          {
            value: m,
            onChange: (O) => {
              x.current = !0, p(O.target.value);
            },
            onBlur: B,
            onPointerDown: L,
            onPointerMove: U,
            onPointerUp: re,
            onPointerCancel: re,
            onKeyDown: (O) => {
              if (O.key === "Enter" && B(), O.key === "Escape") {
                const k = J.current;
                J.current = null, x.current = !1, k?.scrubbing ? a(k.from) : p(Vt(n, l, h));
              }
              (O.key === "ArrowUp" || O.key === "ArrowDown") && (O.preventDefault(), ee(n, (O.key === "ArrowUp" ? 1 : -1) * (O.shiftKey ? 10 : 1), h));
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
        transition: { duration: y ? 0 : Q.tick, ease: es },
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
              onChange: S,
              onKeyDown: ne,
              onPointerDown: _,
              onPointerMove: G,
              onPointerUp: $,
              onPointerCancel: $,
              onLostPointerCapture: $,
              "aria-label": Ae(t.name),
              "aria-valuetext": `${n}`,
              className: "param-slider w-full",
              style: { "--pct": f === d ? 0 : (n - d) / (f - d) }
            }
          ),
          /* @__PURE__ */ u(Tv, { detents: N.detents, min: d, max: f, activeDetent: N.activeDetent })
        ]
      }
    ),
    /* @__PURE__ */ u(ke, { children: v ? /* @__PURE__ */ u(
      K.p,
      {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: y ? 0 : Q.settle, ease: es },
        className: "mono-caption text-accent-ink",
        children: v.end === "max" ? `${Vt(f, l, h)} ${Sl} · widest this will go` : `${Vt(d, l, h)} ${Sl} · thinnest this will go`
      }
    ) : null })
  ] });
}
function Pl({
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
        children: Ae(t.name)
      }
    ),
    i ? /* @__PURE__ */ u(Pt, { param: t, onReset: () => r(t.default) }) : null,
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
function El({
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
            children: Ae(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(Pt, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      n.length > dr * 0.8 ? /* @__PURE__ */ g("span", { className: "mono-caption shrink-0 text-faint tabular-nums", children: [
        n.length,
        " / ",
        dr
      ] }) : null
    ] }),
    /* @__PURE__ */ u(
      "input",
      {
        id: e,
        type: "text",
        value: n,
        maxLength: dr,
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
function Dl({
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
          children: Ae(t.name)
        }
      ),
      i ? /* @__PURE__ */ u(Pt, { param: t, onReset: () => r(t.default) }) : null
    ] }),
    l ? /* @__PURE__ */ u(Mv, { id: e, options: a, fonts: o ?? [], value: n, sample: s, onValue: r }) : c ? /* @__PURE__ */ u(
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
const Rl = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
];
function Ll({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = n.toLowerCase(), s = Rl.some((a) => a.hex === o);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: I("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Ae(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(Pt, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: I("mono-value shrink-0 uppercase", i ? "text-accent-ink" : "text-ink"), children: o })
    ] }),
    /* @__PURE__ */ g("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex items-center gap-1.5", children: [
      Rl.map((a) => /* @__PURE__ */ u(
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
              "aria-label": `${Ae(t.name)}, any other color`,
              className: "absolute inset-0 cursor-pointer opacity-0"
            }
          )
        }
      )
    ] })
  ] });
}
function Vl({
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
  z(() => (h.current = !0, () => {
    h.current = !1;
  }), []);
  const m = async (x) => {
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
  }, p = "flex size-12 shrink-0 items-center justify-center rounded-control border transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: I("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Ae(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(Pt, { param: t, onReset: () => o(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: I("mono-value min-w-0 truncate", i ? "text-accent-ink" : "text-ink"), children: Ae(n) })
    ] }),
    /* @__PURE__ */ g("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex flex-wrap items-center gap-2", children: [
      d.map((x) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": x.name === n,
          "aria-label": Ae(x.name),
          title: Ae(x.name),
          onClick: () => {
            c(null), o(x.name);
          },
          className: I(
            p,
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
            p,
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
                  m(x);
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
const tw = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function R2({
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
  variants: x = [],
  onSaveVariant: y,
  fonts: b
}) {
  const N = pe(() => e.filter(vi), [e]), v = pe(() => e.filter((T) => !vi(T)), [e]), { lead: C, folds: M } = pe(() => Qv(N), [N]), P = C.filter((T) => T.kind === "bool"), A = C.filter((T) => T.kind === "int" || T.kind === "float"), S = [
    ...C.filter((T) => T.kind === "layout"),
    ...C.filter((T) => T.kind === "artwork"),
    ...C.filter((T) => T.kind === "str"),
    ...C.filter((T) => T.kind === "choice")
  ], E = C.filter((T) => T.kind === "color"), [w, _] = R({}), G = (T) => w[T] ?? C.length === 0, $ = N.find((T) => T.kind === "str" && T.name === "text") ?? N.find((T) => T.kind === "str"), ne = $ ? String(i[$.name] ?? $.default) : "", B = pe(() => Kv(e, i), [e, i]), ee = Object.keys(B).length, [J, q] = R(!1);
  J && ee === 0 && q(!1);
  const L = Le(), U = (T, D) => {
    r({ ...i, [T]: D });
  }, re = c?.size_mm ? [c.size_mm[0], c.size_mm[1]] : null, O = (T, D) => {
    const W = String(i[T.name] ?? T.default);
    return /* @__PURE__ */ u(
      Bv,
      {
        param: T,
        value: W,
        dirty: D,
        footprint: re,
        sizes: c?.compartments?.find((Y) => Y.layout === W)?.cells ?? null,
        reset: D ? /* @__PURE__ */ u(Pt, { param: T, onReset: () => U(T.name, T.default) }) : null,
        onValue: (Y) => U(T.name, Y)
      },
      T.name
    );
  }, k = (T) => {
    const D = { id: `${L}${T.name}`, param: T, dirty: T.name in B }, W = i[T.name] ?? T.default;
    if (T.kind === "bool") return /* @__PURE__ */ u(Pl, { ...D, value: W, onValue: (Z) => U(T.name, Z) }, T.name);
    if (T.kind === "int" || T.kind === "float")
      return /* @__PURE__ */ u(
        Ml,
        {
          ...D,
          value: W,
          measurements: t,
          nozzle: n,
          onValue: (Z) => U(T.name, Z)
        },
        T.name
      );
    if (T.kind === "choice")
      return /* @__PURE__ */ u(Dl, { ...D, value: String(W), onValue: (Z) => U(T.name, Z), fonts: b, sample: ne }, T.name);
    if (T.kind === "artwork")
      return /* @__PURE__ */ u(Vl, { ...D, value: String(W), source: h, onValue: (Z) => U(T.name, Z) }, T.name);
    if (T.kind === "layout") return O(T, D.dirty);
    const Y = T.kind === "str" ? El : Ll;
    return /* @__PURE__ */ u(Y, { ...D, value: String(W), onValue: (Z) => U(T.name, Z) }, T.name);
  };
  return N.length === 0 && !m ? null : /* @__PURE__ */ g("div", { className: "flex min-h-0 flex-1 flex-col", role: "group", "aria-label": "Part parameters", children: [
    d ? /* @__PURE__ */ g("div", { className: "border-b border-line-soft bg-fail-wash px-4 py-2.5", children: [
      /* @__PURE__ */ g("p", { className: "mono-label flex items-center gap-2 text-fail", children: [
        /* @__PURE__ */ u(H, { name: "warning" }),
        "Build failed at these values"
      ] }),
      /* @__PURE__ */ u("p", { className: "mt-1 text-xs leading-4 text-ink-soft", children: d }),
      /* @__PURE__ */ u("p", { className: "mt-0.5 text-xs leading-4 text-muted", children: "Showing the last part that built." })
    ] }) : null,
    /* @__PURE__ */ g(
      "div",
      {
        className: "flex min-h-0 flex-1 flex-col overflow-y-auto pb-3",
        onPointerUp: (T) => {
          T.target instanceof HTMLInputElement && T.target.type === "range" && o?.();
        },
        children: [
          v.length > 0 ? /* @__PURE__ */ g(X, { children: [
            /* @__PURE__ */ u(Kn, { children: "Set by the plan" }),
            /* @__PURE__ */ u("dl", { className: "flex flex-col", children: v.map((T) => /* @__PURE__ */ g("div", { className: "flex items-center gap-[9px] px-4 py-1.5", title: T.description, children: [
              /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(H, { name: "lock" }) }),
              /* @__PURE__ */ u("dt", { className: "mono-id min-w-0 flex-1 truncate uppercase text-muted [letter-spacing:0.06em]", children: Ae(T.name) }),
              /* @__PURE__ */ u("dd", { className: "mono-value text-muted", children: String(i[T.name] ?? T.default) })
            ] }, T.name)) })
          ] }) : null,
          S.length > 0 ? /* @__PURE__ */ g(X, { children: [
            /* @__PURE__ */ u(Kn, { children: "Yours to set" }),
            /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pb-2", children: S.map((T) => {
              const D = {
                id: `${L}${T.name}`,
                param: T,
                value: String(i[T.name] ?? T.default),
                dirty: T.name in B,
                onValue: (W) => U(T.name, W)
              };
              return T.kind === "artwork" ? /* @__PURE__ */ u(Vl, { ...D, source: h }, T.name) : T.kind === "layout" ? O(T, D.dirty) : T.kind === "str" ? /* @__PURE__ */ u(El, { ...D }, T.name) : /* @__PURE__ */ u(Dl, { ...D, fonts: b, sample: ne }, T.name);
            }) })
          ] }) : null,
          E.length > 0 || m ? /* @__PURE__ */ g(X, { children: [
            /* @__PURE__ */ u(Kn, { children: "Colors" }),
            /* @__PURE__ */ g("div", { className: "flex flex-col gap-3 pb-2", children: [
              E.map((T) => /* @__PURE__ */ u(
                Ll,
                {
                  id: `${L}${T.name}`,
                  param: T,
                  value: String(i[T.name] ?? T.default),
                  dirty: T.name in B,
                  onValue: (D) => U(T.name, D)
                },
                T.name
              )),
              m ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-1 px-4", children: /* @__PURE__ */ g(
                "button",
                {
                  type: "button",
                  title: "Writes the request in the chat for you to send",
                  onClick: () => m(E.length > 0),
                  className: "mono-label flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
                  children: [
                    /* @__PURE__ */ u(H, { name: "chat" }),
                    E.length > 0 ? "Suggest other colors" : "Suggest colors"
                  ]
                }
              ) }) : null
            ] })
          ] }) : null,
          P.length + A.length > 0 ? /* @__PURE__ */ u(Kn, { children: "Yours to drag" }) : null,
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-3", children: [
            P.map((T) => /* @__PURE__ */ u(
              Pl,
              {
                id: `${L}${T.name}`,
                param: T,
                value: i[T.name] ?? T.default,
                dirty: T.name in B,
                onValue: (D) => U(T.name, D)
              },
              T.name
            )),
            A.map((T) => /* @__PURE__ */ u(
              Ml,
              {
                id: `${L}${T.name}`,
                param: T,
                value: i[T.name] ?? T.default,
                dirty: T.name in B,
                measurements: t,
                nozzle: n,
                onValue: (D) => U(T.name, D)
              },
              T.name
            ))
          ] }),
          M.length > 0 ? /* @__PURE__ */ u("div", { className: I(C.length > 0 || v.length > 0 ? "mt-4" : "mt-1"), children: M.map((T) => /* @__PURE__ */ u(
            ew,
            {
              fold: T,
              open: G(T.name),
              changed: T.params.some((D) => D.name in B),
              onToggle: () => _((D) => ({ ...D, [T.name]: !G(T.name) })),
              children: T.params.map(k)
            },
            T.name
          )) }) : null
        ]
      }
    ),
    c?.size_mm ? /* @__PURE__ */ g("div", { className: "chrome flex shrink-0 flex-col gap-0.5 border-t border-line-soft px-4 py-2", children: [
      /* @__PURE__ */ g("span", { className: "mono-caption text-muted", children: [
        c.size_mm.map((T) => Math.round(T * 10) / 10).join(" × "),
        " mm",
        c.pieces && c.pieces > 1 ? ` · prints in ${c.pieces} pieces` : null,
        c.pieces && c.pieces > 1 && c.joint ? `, ${tw[c.joint]}` : null,
        a ? " · rebuilding" : null
      ] }),
      c.pieces && c.pieces > 1 && c.joint && p && !e.some((T) => T.name === "joint") ? (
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
      c.meshes?.length ? (
        // A part cut from an attached file is triangles, not a solid: say which
        // files, so the missing chamfers and STEP export have a visible reason.
        /* @__PURE__ */ g("span", { className: "text-xs leading-4 text-ink-soft", "data-testid": "mesh-sources", children: [
          "Made from ",
          Jv(c.meshes)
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
    ee > 0 && J && y ? /* @__PURE__ */ u("div", { className: "chrome mx-4 mb-3 rounded-content bg-accent-wash p-2 pl-3", children: /* @__PURE__ */ u(
      Hv,
      {
        variants: x,
        onSave: y,
        onDone: () => q(!1)
      }
    ) }) : ee > 0 ? /* @__PURE__ */ g("div", { className: "chrome mx-4 mb-3 flex flex-col gap-2 rounded-content bg-accent-wash p-2 pl-3", children: [
      /* @__PURE__ */ g("div", { className: "flex h-6 items-center gap-2", children: [
        /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-accent" }),
        /* @__PURE__ */ g("span", { className: "mono-id flex-1 whitespace-nowrap uppercase text-accent-ink tabular-nums [letter-spacing:0.08em]", children: [
          ee,
          " ",
          ee === 1 ? "change" : "changes"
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
        kv,
        {
          label: "Save as default",
          pendingLabel: "Saving",
          successLabel: "Saved",
          errorLabel: "Try again",
          resetAfter: 1400,
          variant: "ink",
          disabled: l,
          onAction: () => s(B)
        }
      ) }),
      y ? /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          title: "Keep these values under a name, and switch between them at the top of this panel.",
          onClick: () => q(!0),
          className: "mono-label -mt-1 h-7 rounded-control text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
          children: "Save as a variant"
        }
      ) : null
    ] }) : null
  ] });
}
const Hd = ss(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: o, children: s, ...a }, l) {
  const [c, d] = R(null), f = le(() => {
    const h = t.current?.getBoundingClientRect();
    if (!h) return;
    const m = i === "right" ? h.right - n : h.left;
    d({
      left: Math.max(8, Math.min(m, window.innerWidth - n - 8)),
      bottom: Math.max(8, window.innerHeight - h.top + r)
    });
  }, [t, n, i, r]);
  return Zt(f, [f]), z(() => (window.addEventListener("resize", f), window.addEventListener("scroll", f, !0), () => {
    window.removeEventListener("resize", f), window.removeEventListener("scroll", f, !0);
  }), [f]), typeof document > "u" ? null : Gl(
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
}), Gd = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
];
function nw(e) {
  if (e.state === "queued") return "Estimate · slicing…";
  if (e.state === "failed") return `Estimate · ${e.error ?? "unavailable"}`;
  const t = [
    e.grams ? `${Math.round(e.grams)} g` : null,
    e.seconds ? `${(e.seconds / 3600).toFixed(1)} hr` : null
  ].filter(Boolean);
  return `Estimate · ${t.length ? t.join(" · ") : "unavailable"}`;
}
const qd = "nurb.exportFormat";
function iw() {
  try {
    const e = localStorage.getItem(qd);
    if (Gd.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function L2({ partId: e, export: t, status: n, revision: i, runId: r, openIn: o }) {
  const [s, a] = R(iw), [l, c] = R(!1), [d, f] = R(null), [h, m] = R(null), p = V(null), x = V(null), y = V(null), b = V(null), N = V(0), v = V({ partId: e, revision: i, runId: r });
  z(() => {
    const A = v.current;
    A.partId === e && Object.is(A.revision, i) && Object.is(A.runId, r) || (v.current = { partId: e, revision: i, runId: r }, N.current += 1, f(null), m(null));
  }, [e, i, r]), z(() => {
    if (!l) return;
    const A = (E) => {
      const w = E.target;
      p.current?.contains(w) || b.current?.contains(w) || c(!1);
    }, S = (E) => {
      if (E.key === "Escape") {
        c(!1), x.current?.focus();
        return;
      }
      if (E.key !== "ArrowDown" && E.key !== "ArrowUp") return;
      const w = Array.from(y.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (w.length === 0) return;
      E.preventDefault();
      const _ = E.key === "ArrowDown" ? 1 : -1, G = w.indexOf(document.activeElement), $ = G === -1 ? _ === 1 ? 0 : w.length - 1 : (G + _ + w.length) % w.length;
      w[$].focus();
    };
    return document.addEventListener("pointerdown", A), document.addEventListener("keydown", S), () => {
      document.removeEventListener("pointerdown", A), document.removeEventListener("keydown", S);
    };
  }, [l]);
  const C = async (A, S) => {
    const E = ++N.current;
    f(A), m(null);
    try {
      await S(), E === N.current && c(!1);
    } catch (w) {
      if (E !== N.current) return;
      m(w instanceof Error ? w.message : "The export did not finish."), c(!0);
    } finally {
      E === N.current && f(null);
    }
  }, M = (A) => C(A, () => t(A)), P = (A) => {
    a(A);
    try {
      localStorage.setItem(qd, A);
    } catch {
    }
    M(A);
  };
  return /* @__PURE__ */ g("div", { ref: p, className: "relative flex-1", children: [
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
          onClick: () => c((A) => !A),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-white/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white",
          children: /* @__PURE__ */ u(H, { name: "chevron-down" })
        }
      )
    ] }),
    l ? /* @__PURE__ */ g(
      Hd,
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
            i != null ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: wn(i) }) : null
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
                Gd.map((A) => {
                  const S = d === A.format, E = s === A.format;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: d !== null,
                      "aria-current": E || void 0,
                      onClick: () => P(A.format),
                      className: I(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        E && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ u("span", { className: "mono-value uppercase text-ink", children: A.format }),
                          E ? /* @__PURE__ */ u(H, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          S ? /* @__PURE__ */ g("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                            /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                            "preparing"
                          ] }) : A.recommended ? /* @__PURE__ */ u("span", { className: "mono-caption ml-auto text-accent-ink", children: "Recommended" }) : null
                        ] }),
                        /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: A.caption })
                      ]
                    },
                    A.format
                  );
                }),
                o ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: d !== null,
                    onClick: () => {
                      C("slicer", o.open);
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
          n ? /* @__PURE__ */ u("div", { className: "chrome border-t border-line-soft bg-raised px-3 py-2", children: /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: nw(n) }) }) : null
        ]
      }
    ) : null
  ] });
}
function V2({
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
  return z(() => {
    const d = (h) => {
      const m = h.target;
      c.current?.contains(m) || a.current?.contains(m) || l();
    }, f = (h) => {
      h.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", d), document.addEventListener("keydown", f), () => {
      document.removeEventListener("pointerdown", d), document.removeEventListener("keydown", f);
    };
  }, [l, a]), /* @__PURE__ */ g(
    Hd,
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
function Fi({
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
const ts = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", Ft = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", Yn = "font-mono text-[10px] leading-3 tracking-[0.08em] text-muted uppercase";
function F2({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: o,
  onClose: s
}) {
  const [a, l] = R("catalog"), [c, d] = R(""), [f, h] = R(null), [m, p] = R(""), [x, y] = R("256"), [b, N] = R("256"), [v, C] = R("256"), [M, P] = R(""), [A, S] = R(""), [E, w] = R(null);
  z(() => {
    const B = (ee) => {
      ee.key === "Escape" && s();
    };
    return window.addEventListener("keydown", B), () => window.removeEventListener("keydown", B);
  }, [s]);
  const _ = pe(() => {
    const B = c.trim().toLowerCase(), ee = B ? e.filter(
      (L) => L.label.toLowerCase().includes(B) || L.brand.toLowerCase().includes(B) || ts(L.bed).toLowerCase().includes(B)
    ) : e, J = [], q = /* @__PURE__ */ new Map();
    for (const L of ee)
      q.has(L.brand) || (q.set(L.brand, []), J.push(L.brand)), q.get(L.brand).push(L);
    return J.map((L) => ({ brand: L, rows: q.get(L) }));
  }, [e, c]), G = (B) => {
    B && !m.trim() && p(B.trim()), w(null), l("custom");
  }, $ = () => {
    if (!o) return;
    const B = m.trim();
    if (!B) {
      w("Give this printer a name.");
      return;
    }
    const ee = [Number(x), Number(b), Number(v)];
    if (ee.some((J) => !Number.isFinite(J) || J < 10 || J > 2e3)) {
      w("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    w(null), o({
      label: B,
      bed: [ee[0], ee[1], ee[2]],
      ...M.trim() ? { slicer: M.trim() } : {},
      ...A ? { slicer_app: A } : {}
    });
  }, ne = E || i;
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (B) => B.target === B.currentTarget && s(),
      children: /* @__PURE__ */ g(
        "div",
        {
          className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Add a printer",
          children: [
            /* @__PURE__ */ u(
              Fi,
              {
                label: "Add a printer",
                inset: 16,
                trailing: /* @__PURE__ */ u(Li, { icon: "xmark", label: "Close", onClick: s, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ g("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ g("div", { className: "flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: a === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimetres. Checks and print plates use it immediately." }),
                o ? /* @__PURE__ */ u(
                  Kr,
                  {
                    label: "Printer source",
                    options: [
                      { value: "catalog", label: "Catalog" },
                      { value: "custom", label: "Custom" }
                    ],
                    value: a,
                    onValueChange: (B) => {
                      w(null), l(B);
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
                    onChange: (B) => d(B.target.value),
                    autoFocus: !0,
                    className: "min-w-0 flex-1 bg-transparent font-mono text-[10.5px] tracking-[0.08em] text-ink uppercase placeholder:text-faint focus:outline-none"
                  }
                )
              ] }) : null
            ] }),
            a === "catalog" ? /* @__PURE__ */ g(X, { children: [
              /* @__PURE__ */ u("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: _.length === 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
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
              ] }) : _.map((B) => /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
                /* @__PURE__ */ u("div", { className: "flex h-6 items-center bg-raised px-5 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: B.brand }),
                B.rows.map((ee) => {
                  const J = f === ee.name;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      disabled: n,
                      "aria-pressed": J,
                      onClick: () => h(ee.name),
                      className: I(
                        "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                        J ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                      ),
                      children: [
                        /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: J ? /* @__PURE__ */ u(H, { name: "check" }) : null }),
                        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: ee.label }),
                        /* @__PURE__ */ u("span", { className: "shrink-0 font-mono text-[10px] leading-4 tracking-[0.08em] text-muted tabular-nums", children: ts(ee.bed) })
                      ]
                    },
                    ee.name
                  );
                })
              ] }, B.brand)) }),
              ne ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ne }) : null,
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
                /* @__PURE__ */ u(be, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                /* @__PURE__ */ u(
                  be,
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
                onSubmit: (B) => {
                  B.preventDefault(), $();
                },
                children: [
                  /* @__PURE__ */ g("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Yn, children: "Printer name" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "custom-printer-name",
                          className: Ft,
                          placeholder: "e.g. Custom CoreXY 270",
                          value: m,
                          onChange: (B) => p(B.target.value),
                          autoFocus: !0
                        }
                      )
                    ] }),
                    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Yn, children: "Build volume (mm)" }),
                      /* @__PURE__ */ g("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase", children: "Width (X)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-x",
                              inputMode: "decimal",
                              className: `${Ft} font-mono tabular-nums`,
                              value: x,
                              onChange: (B) => y(B.target.value)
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
                              className: `${Ft} font-mono tabular-nums`,
                              value: b,
                              onChange: (B) => N(B.target.value)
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
                              className: `${Ft} font-mono tabular-nums`,
                              value: v,
                              onChange: (B) => C(B.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    t && t.length > 0 ? /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Yn, children: "Preferred slicer" }),
                      /* @__PURE__ */ g(
                        "select",
                        {
                          name: "slicer-app",
                          className: Ft,
                          value: A,
                          onChange: (B) => S(B.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            t.map((B) => /* @__PURE__ */ u("option", { value: B.name, children: B.label }, B.name))
                          ]
                        }
                      )
                    ] }) : null,
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Yn, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "slicer-profile",
                          className: Ft,
                          placeholder: "e.g. Voron 2.4 300",
                          value: M,
                          onChange: (B) => P(B.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                    ] })
                  ] }),
                  ne ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ne }) : null,
                  /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ u(be, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                    /* @__PURE__ */ u(be, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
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
const xt = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", on = "font-mono text-[10px] leading-3 tracking-[0.08em] text-muted uppercase";
function I2({
  printer: e,
  sharedModel: t,
  slicers: n,
  busy: i,
  error: r,
  onSave: o,
  onReset: s,
  onClose: a
}) {
  const l = e.id ? e.name : e.label, [c, d] = R(l), [f, h] = R(e.nozzle), [m, p] = R(String(e.bed[0] ?? 256)), [x, y] = R(String(e.bed[1] ?? 256)), [b, N] = R(String(e.bed[2] ?? 256)), [v, C] = R(e.slicer ?? ""), [M, P] = R(e.slicer_app ?? ""), [A, S] = R(null), [E, w] = R(l);
  z(() => {
    const $ = (ne) => {
      ne.key === "Escape" && a();
    };
    return window.addEventListener("keydown", $), () => window.removeEventListener("keydown", $);
  }, [a]);
  const _ = () => {
    const $ = c.trim();
    if (!$) {
      S("Give this printer a name.");
      return;
    }
    const ne = [Number(m), Number(x), Number(b)];
    if (ne.some((B) => !Number.isFinite(B) || B < 10 || B > 2e3)) {
      S("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    S(null), w(c), o({
      ...e.id ? { name: $, nozzle: f } : { label: $ },
      bed: [ne[0], ne[1], ne[2]],
      slicer: v.trim(),
      slicer_app: M
    });
  }, G = A || (E === c ? r : null);
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: ($) => $.target === $.currentTarget && a(),
      children: /* @__PURE__ */ g(
        "div",
        {
          className: "panel flex max-h-full w-[480px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": `Edit ${l}`,
          children: [
            /* @__PURE__ */ u(
              Fi,
              {
                label: "Edit printer",
                inset: 16,
                trailing: /* @__PURE__ */ u(Li, { icon: "xmark", label: "Close", onClick: a, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ g(
              "form",
              {
                className: "flex min-h-0 flex-col",
                onSubmit: ($) => {
                  $.preventDefault(), _();
                },
                children: [
                  /* @__PURE__ */ g("div", { className: "flex flex-col gap-3.5 overflow-y-auto px-5 py-4", children: [
                    /* @__PURE__ */ g("div", { className: "flex items-end gap-2.5", children: [
                      /* @__PURE__ */ g("label", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: on, children: "Printer name" }),
                        /* @__PURE__ */ u(
                          "input",
                          {
                            name: "edit-printer-name",
                            className: xt,
                            value: c,
                            maxLength: 80,
                            onChange: ($) => {
                              d($.target.value), S(null);
                            },
                            autoFocus: !0
                          }
                        )
                      ] }),
                      e.nozzles && /* @__PURE__ */ g("label", { className: "flex w-28 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: on, children: "Nozzle" }),
                        /* @__PURE__ */ u("select", { name: "edit-nozzle", className: xt, value: f, onChange: ($) => h($.target.value), children: e.nozzles.map(($) => /* @__PURE__ */ g("option", { value: $, children: [
                          $,
                          " mm"
                        ] }, $)) })
                      ] })
                    ] }),
                    t && /* @__PURE__ */ g("p", { className: "border-t border-line-soft pt-3 text-[12px] leading-4 text-muted", children: [
                      "Build volume and slicer settings apply to all your ",
                      e.label,
                      " printers."
                    ] }),
                    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ g("div", { className: "flex items-center justify-between gap-2", children: [
                        /* @__PURE__ */ u("span", { className: on, children: "Build volume (mm)" }),
                        e.default_bed ? /* @__PURE__ */ g("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase tabular-nums", children: [
                          "Default ",
                          ts(e.default_bed),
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
                              className: `${xt} font-mono tabular-nums`,
                              value: m,
                              onChange: ($) => p($.target.value)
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
                              className: `${xt} font-mono tabular-nums`,
                              value: x,
                              onChange: ($) => y($.target.value)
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
                              className: `${xt} font-mono tabular-nums`,
                              value: b,
                              onChange: ($) => N($.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: on, children: "Preferred slicer" }),
                      /* @__PURE__ */ g(
                        "select",
                        {
                          name: "edit-slicer-app",
                          className: xt,
                          value: M,
                          onChange: ($) => P($.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            (n ?? []).map(($) => /* @__PURE__ */ u("option", { value: $.name, children: $.label }, $.name))
                          ]
                        }
                      )
                    ] }),
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: on, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "edit-slicer-profile",
                          className: xt,
                          placeholder: "e.g. Elegoo Centauri Carbon",
                          value: v,
                          onChange: ($) => C($.target.value)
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
                    /* @__PURE__ */ u(be, { size: "md", className: "px-3.5", onClick: a, children: "Cancel" }),
                    /* @__PURE__ */ u(be, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: i, children: i ? "Saving" : "Save" })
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
const rw = "" + new URL("nurb-lockup.svg", import.meta.url).href, sw = "" + new URL("nurb-mark-16.svg", import.meta.url).href, ow = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, aw = "" + new URL("nurb-mark-small.svg", import.meta.url).href, lw = "" + new URL("favicon.svg", import.meta.url).href, cw = "" + new URL("auth-plane.svg", import.meta.url).href, uw = "" + new URL("ghost-bracket.svg", import.meta.url).href, dw = "" + new URL("404-squiggle.svg", import.meta.url).href, Kd = { lockup: rw, mark: sw, markOutline: ow, markSmall: aw, favicon: lw, authPlane: cw, ghostBracket: uw, squiggle: dw }, Yd = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), an = 240, Xn = 148;
function ut(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function Xd({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((w) => w > 0) ? e : null, r = i ?? [1, 1, 1], o = Math.max(...r), [s, a, l] = r.map((w) => w / o), c = [
    ut(0, 0, 0),
    ut(s, 0, 0),
    ut(s, a, 0),
    ut(0, a, 0),
    ut(0, 0, l),
    ut(s, 0, l),
    ut(s, a, l),
    ut(0, a, l)
  ], d = c.map((w) => w[0]), f = c.map((w) => w[1]), h = Math.min(...d), m = Math.max(...d), p = Math.min(...f), x = Math.max(...f), y = Math.min((an - 60) / (m - h), (Xn - 40) / (x - p)), b = an / 2 - (h + m) / 2 * y, N = Xn / 2 - (p + x) / 2 * y, v = (w) => `${(c[w][0] * y + b).toFixed(1)},${(c[w][1] * y + N).toFixed(1)}`, C = `${v(4)} ${v(5)} ${v(6)} ${v(7)}`, M = `${v(3)} ${v(2)} ${v(6)} ${v(7)}`, P = `${v(1)} ${v(2)} ${v(6)} ${v(5)}`, A = an / 2, S = Math.max(...c.map((w) => w[1])) * y + N + 6, E = (m - h) * y / 2 + 8;
  return t || !i ? /* @__PURE__ */ u("svg", { viewBox: `0 0 ${an} ${Xn}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ g("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ u("polygon", { points: C }),
    /* @__PURE__ */ u("polygon", { points: M }),
    /* @__PURE__ */ u("polygon", { points: P })
  ] }) }) : /* @__PURE__ */ g("svg", { viewBox: `0 0 ${an} ${Xn}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ u("ellipse", { cx: A, cy: S, rx: E, ry: E * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ g("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("polygon", { points: C, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ u("polygon", { points: M, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ u("polygon", { points: P, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const fw = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', hw = fw.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function O2({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-9 w-[130px]" }[e], i = /* @__PURE__ */ u(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: hw }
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
const mw = ae.out, pw = { duration: 0 }, gw = typeof window > "u" ? z : Zt;
function xw({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = V(null), [r, o] = R({ status: "loading", instant: !1 }), s = V(t);
  s.current = t;
  const a = V(n);
  return a.current = n, gw(() => {
    const l = i.current, c = (p, x) => o((y) => y.status === p && y.instant === x ? y : { status: p, instant: x });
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
function yw({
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
  const f = ue() === !0, { ref: h, status: m, instant: p } = xw({ src: e, onReady: l, onError: c }), x = m === "ready", y = f || p, b = y ? pw : { duration: Q.arrive, ease: mw };
  return /* @__PURE__ */ g(
    "div",
    {
      "aria-busy": m === "loading",
      "data-status": m,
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
        m === "error" ? /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ u(H, { name: "image" }) }) : null
      ]
    }
  );
}
const Fl = 3e4;
function bw(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = R(() => Date.now());
  return z(() => {
    if (!e || Number.isNaN(n)) return;
    const o = n + Fl - Date.now();
    if (o <= 0) return;
    const s = setTimeout(() => r(Date.now()), o);
    return () => clearTimeout(s);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < Fl : !1;
}
function $2({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const o = T1(e.bbox), s = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Gu(e.builtAt), l = e.status === "failed", c = e.status === "building", d = e.status === "draft", f = bw(c, e.buildingSince), h = kd(), m = Ql(), p = e.thumbnailUrl && m ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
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
                yw,
                {
                  src: p,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ u(Xd, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
          Vi,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ u(vw, { name: e.name, onDone: (x) => r?.(x) }) : /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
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
          /* @__PURE__ */ u("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : s ?? (d ? "" : wn(e.revision)) })
        ] })
      ]
    }
  );
}
function vw({ name: e, onDone: t }) {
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
function B2({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = kd(), r = Ql(), o = Gu(e.builtAt), s = e.pictures.slice(0, 4);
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
            ) : /* @__PURE__ */ u(Xd, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
        Vi,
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
function j2({
  caption: e = "Describe a part and it builds here, live.",
  firstRun: t = !1,
  primary: n,
  secondary: i,
  children: r
}) {
  return /* @__PURE__ */ g("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    r ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", style: Yd(Kd.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: "Empty shelf. What’s rattling around your bench?" }),
      /* @__PURE__ */ u("p", { className: "mono-caption text-on-stage-muted [letter-spacing:0.11em]", children: e }),
      t ? /* @__PURE__ */ u("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    n || i ? /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-3", children: [
      n ? /* @__PURE__ */ u(be, { variant: "accent", size: "lg", icon: n.icon, onClick: n.onClick, children: n.label }) : null,
      i ? /* @__PURE__ */ u(be, { variant: "outline", size: "md", icon: i.icon, onClick: i.onClick, disabled: i.disabled, children: i.label }) : null
    ] }) : null,
    r
  ] });
}
function z2({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ g("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: Yd(Kd.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "mono-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
function _2({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: o }) {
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
function ww({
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
function U2({ children: e, className: t }) {
  return /* @__PURE__ */ u(ww, { className: I("items-center justify-center", t), children: e });
}
const Il = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, kw = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function Nw(e, t) {
  return kw.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
function W2({ items: e, saved: t, onManage: n }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((i) => {
      const r = !!t?.length && !Nw(i, t);
      return /* @__PURE__ */ g("li", { className: "flex items-start gap-2 border-t border-line-soft px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ u(
          "span",
          {
            className: "size-2 rounded-full",
            style: i.kind === "oring" ? { border: `2px solid ${Il.oring}` } : { backgroundColor: Il[i.kind] ?? "#5A5E66" }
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
function H2(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const o = t.get(r.name), s = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, o ? { ...o, count: o.count + r.count } : { ...r, note: s ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function G2({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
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
function q2() {
  return /* @__PURE__ */ u("div", { className: "h-full w-px bg-line" });
}
function Tw({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: I("flex h-full items-center px-4", t), children: e });
}
function K2({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ u(Tw, { className: n, children: /* @__PURE__ */ g("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ u("span", { className: "mono-label text-[9px] leading-[10px] text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: t })
  ] }) });
}
function Y2({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: I("flex h-full items-center gap-1 px-3", t), children: e });
}
function X2({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: o }) {
  return /* @__PURE__ */ g("section", { className: "panel flex w-[372px] shrink-0 flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ u("div", { ...o ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ u(
      Fi,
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
function Sw(e) {
  const t = Math.max(0, Math.round(e / 60));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function fr({ value: e, unit: t }) {
  return /* @__PURE__ */ g("span", { className: "flex items-baseline gap-1", children: [
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t })
  ] });
}
function Cw({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function Q2({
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
    /* @__PURE__ */ u(Fi, { label: "Parameters", inset: 16, trailing: t ?? e }),
    /* @__PURE__ */ g("div", { className: "flex min-h-0 flex-1 flex-col overflow-y-auto", children: [
      n && n.length > 0 ? /* @__PURE__ */ g(X, { children: [
        /* @__PURE__ */ u(Cw, { children: "Set by the plan" }),
        /* @__PURE__ */ u("ul", { className: "flex flex-col gap-1.5 px-4 pb-1", children: n.map((d) => /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(H, { name: "lock" }) }),
          /* @__PURE__ */ u("span", { className: "mono-label truncate text-muted", children: Be(d.name) }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          /* @__PURE__ */ u("span", { className: "mono-value text-right text-ink", children: d.value })
        ] }, d.name)) })
      ] }) : null,
      i
    ] }),
    /* @__PURE__ */ g("div", { className: "min-h-0 overflow-y-auto border-t border-line bg-ground", children: [
      r ? /* @__PURE__ */ g("div", { className: "chrome flex items-center justify-between px-4 py-2.5", children: [
        /* @__PURE__ */ u(fr, { value: r.grams == null ? "-" : String(Math.round(r.grams)), unit: "g" }),
        /* @__PURE__ */ u(fr, { value: r.seconds == null ? "-" : Sw(r.seconds), unit: "hr" }),
        /* @__PURE__ */ u(fr, { value: r.heightMm == null ? "-" : String(Math.round(r.heightMm)), unit: "mm" })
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
const Aw = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, Mw = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function Z2({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: o }) {
  const s = Aw[n];
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-8 w-full items-center gap-2 px-4 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          s ? /* @__PURE__ */ u("span", { className: I("shrink-0", Mw[n]), children: /* @__PURE__ */ u(H, { name: s }) }) : null,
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
const Ol = ae.out;
function Qd(e, t = 900) {
  const [n, i] = R({ direction: null, from: e, changeId: 0, flashing: !1 }), r = V(e), o = V(null);
  return z(() => {
    const s = r.current;
    Object.is(s, e) || (r.current = e, e - s !== 0 && (i((a) => ({
      direction: e > s ? "up" : "down",
      from: s,
      changeId: a.changeId + 1,
      flashing: !0
    })), o.current && clearTimeout(o.current), o.current = setTimeout(() => {
      o.current = null, i((a) => a.flashing ? { ...a, flashing: !1 } : a);
    }, t)));
  }, [e, t]), z(() => () => o.current ? clearTimeout(o.current) : void 0, []), n;
}
function J2({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: o, flashing: s, changeId: a } = Qd(e, i), l = ue(), c = t ? t(e) : String(e), [d, f] = R(c);
  z(() => {
    const p = setTimeout(() => f(c), 700);
    return () => clearTimeout(p);
  }, [c]);
  const h = { duration: l ? 0 : Q.settle, ease: Ol }, m = { duration: l ? 0 : Q.tick * 2, ease: Ol };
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
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ u(ke, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
          K.span,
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
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ u(ke, { initial: !1, children: s && o ? /* @__PURE__ */ u(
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
const Pw = ae.out;
function ek({ findings: e, verdict: t, highlight: n, onHighlight: i }) {
  const r = ue(), o = e.length, { direction: s, flashing: a } = Qd(o), l = a && !r, c = s === "up", d = o > 0 ? `${o} ${o === 1 ? "finding" : "findings"} to fix.` : t === "none" ? "Nothing checked yet" : t === "fail" ? "The build stopped before the checks ran" : "Nothing to fix. Checks pass at these numbers.", f = /* @__PURE__ */ u(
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
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((h, m) => (
      // Keyed by what the finding says, not by where it sits, so a rebuild that
      // changes nothing leaves the rows alone instead of replaying the entrance.
      /* @__PURE__ */ u(
        K.li,
        {
          initial: { opacity: 0, y: 4 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: r ? 0 : Q.settle, ease: Pw, delay: r ? 0 : m * 0.06 },
          children: /* @__PURE__ */ g(
            "button",
            {
              type: "button",
              "aria-pressed": n === m,
              onMouseEnter: () => i?.(m),
              onClick: () => i?.(n === m ? null : m),
              className: I(
                "flex w-full items-start gap-2 px-4 py-2 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
                n === m && "bg-raised"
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
function tk({ asked: e, kept: t, placed: n, shown: i, onToggle: r }) {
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
const Ew = ae.out;
function nk({
  open: e = !0,
  revision: t,
  shownRevision: n,
  error: i
}) {
  const r = ue();
  return /* @__PURE__ */ u(ke, { children: e ? /* @__PURE__ */ g(
    K.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: r ? 0 : Q.settle, ease: Ew },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(H, { name: "warning" }) }),
        /* @__PURE__ */ g("span", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ g("span", { className: "mono-label text-fail", children: [
            wn(t),
            " failed at these values"
          ] }),
          i ? /* @__PURE__ */ u("span", { className: "text-chat text-ink", children: i }) : null,
          n != null ? /* @__PURE__ */ g("span", { className: "text-chat text-ink-soft", children: [
            "Showing ",
            wn(n).toLowerCase(),
            ", the last one that built."
          ] }) : null
        ] })
      ]
    }
  ) : null });
}
function ik({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "panel chrome absolute top-4 left-4 flex h-7 items-center gap-2 rounded-full px-3", children: [
    /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e })
  ] });
}
const Dw = ae.out;
function rk({ open: e, expected: t }) {
  return /* @__PURE__ */ u(ke, { children: e ? /* @__PURE__ */ u(Rw, { expected: t ?? null }, "building") : null });
}
function Rw({ expected: e }) {
  const t = ue(), [n] = R(() => performance.now()), [i, r] = R(0), [o, s] = R(!1);
  return z(() => {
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
      transition: { duration: Q.settle, ease: Dw },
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
        /* @__PURE__ */ u("span", { className: "mono-label w-9 text-right whitespace-nowrap text-muted tabular-nums", children: Vn(i) }),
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
const Lw = ae.out;
function sk({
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
      transition: { duration: o ? 0 : Q.settle, ease: Lw },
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
          t || !n ? null : /* @__PURE__ */ u(be, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ u(be, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const Vw = ae.out, $l = [100, 93, 97, 88, 95, 91];
function Fw(e, t) {
  return t > 1 && e === t - 1 ? 62 : $l[(e * 7 + 3) % $l.length];
}
function Iw({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = R(!1), o = V(0);
  return z(() => {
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
function ok({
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
  const { showSkeleton: c } = Iw({ loading: e, delay: o, minVisible: s }), d = ue(), f = V(null), h = V(null), [m, p] = R(!1), x = r ?? n * i, y = { duration: d ? 0 : Q.settle, ease: Vw };
  return z(() => {
    const b = f.current;
    if (!b || typeof ResizeObserver > "u") return;
    const N = () => p(b.scrollHeight - b.clientHeight > 1);
    N();
    const v = new ResizeObserver(N);
    return v.observe(b), h.current && v.observe(h.current), () => v.disconnect();
  }, []), /* @__PURE__ */ g(
    "div",
    {
      ref: f,
      "aria-busy": e,
      "aria-label": a,
      tabIndex: m ? 0 : void 0,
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
        /* @__PURE__ */ u(ke, { initial: !1, children: c ? /* @__PURE__ */ u(
          K.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: y,
            children: Array.from({ length: n }, (b, N) => /* @__PURE__ */ u("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ u("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${Fw(N, n)}%` } }) }, N))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ u("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const Bl = ae.out, jl = 0.35, Ow = 2200;
function ak({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: o = "Complete",
  className: s
}) {
  const a = ue(), l = Le(), [c, d] = R(0), f = e === null;
  z(() => {
    if (!f || a) return;
    const v = performance.now();
    let C = requestAnimationFrame(function M() {
      const P = jl * (1 - Math.exp(-(performance.now() - v) / Ow));
      d((A) => Math.max(A, P)), jl - P > 2e-3 && (C = requestAnimationFrame(M));
    });
    return () => cancelAnimationFrame(C);
  }, [f, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), m = Math.max(f ? c : 0, h), p = n ? Math.round(m * n) / n : m, x = Math.round(p * 100), y = !f && p >= 1, b = f ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${x}%` }, N = { duration: a ? 0 : Q.settle, ease: Bl };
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
        children: n ? /* @__PURE__ */ u("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (v, C) => /* @__PURE__ */ u(
          K.span,
          {
            "data-lit": C < Math.round(p * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: C < Math.round(p * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : Q.tick, ease: Bl }
          },
          C
        )) }) : /* @__PURE__ */ u(
          K.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: p },
            transition: N
          }
        )
      }
    ),
    /* @__PURE__ */ u("span", { "aria-live": "polite", className: "sr-only", children: y ? o : f ? r : "" })
  ] });
}
const hr = ae.out, zl = { duration: 0 }, _l = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function $w({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, o] = R(t), s = e ?? r, a = V(n);
  a.current = n;
  const l = V(i);
  l.current = i;
  const c = le((p) => {
    o(p), a.current?.(p);
  }, []), d = le(() => c("folded"), [c]), f = le(() => c("open"), [c]), h = le(() => c(s === "open" ? "folded" : "open"), [c, s]), m = le(() => {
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
function lk({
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
  const h = ue() === !0, m = Le(), p = `${m}-body`, x = `${m}-title`, { state: y, open: b, dismissed: N, toggle: v, fold: C, dismiss: M } = $w({
    state: s,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), P = !!(t || n || i), A = { duration: h ? 0 : Q.settle, ease: hr };
  return /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u(
      K.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: N ? 0 : "auto", opacity: N ? 0 : 1 },
        transition: A,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ g(
          "div",
          {
            role: "region",
            "aria-labelledby": x,
            className: I("rounded-[12px] border", _l[r].surface, f),
            children: [
              /* @__PURE__ */ g("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("flex shrink-0", _l[r].mark), children: /* @__PURE__ */ u(H, { name: r === "neutral" ? "box" : "warning" }) }),
                P ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    onClick: v,
                    onKeyDown: (S) => {
                      S.key !== "Escape" || !b || (S.stopPropagation(), C());
                    },
                    "aria-expanded": b,
                    "aria-controls": p,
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
                          transition: h ? zl : { duration: Q.tick, ease: hr },
                          children: /* @__PURE__ */ u(H, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ u("span", { id: x, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                o ? /* @__PURE__ */ u(Li, { icon: "xmark", label: d, onClick: M }) : null
              ] }),
              P ? /* @__PURE__ */ u(
                K.div,
                {
                  id: p,
                  inert: !b,
                  initial: !1,
                  animate: { height: b ? "auto" : 0, opacity: b ? 1 : 0 },
                  transition: h ? zl : { height: A, opacity: { duration: Q.tick, ease: hr, delay: b ? 0.05 : 0 } },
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
const Bw = ae.out, ns = { duration: 0 }, jw = { duration: Q.coast, ease: "linear", repeat: 1 / 0 };
function ck({ linger: e = 2e3 } = {}) {
  const [t, n] = R(null), i = V(0), r = V(null), o = le(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), s = le(
    (f) => {
      o(), i.current += 1;
      const h = `activity-${i.current}`;
      return n({ ...f, id: h, tone: "working" }), h;
    },
    [o]
  ), a = le((f) => {
    n((h) => h && { ...h, ...f });
  }, []), l = le(() => {
    o(), n(null);
  }, [o]), c = le(
    (f) => {
      n((h) => h && { ...h, ...f, tone: "done" }), o(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [o, e]
  ), d = le(
    (f) => {
      o(), n((h) => h && { ...h, ...f, tone: "fail" });
    },
    [o]
  );
  return z(() => o, [o]), { activity: t, start: s, update: a, succeed: c, fail: d, dismiss: l };
}
function uk({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = ue() === !0, [o, s] = R(""), a = V(/* @__PURE__ */ new Set()), l = e?.tone ?? "working";
  return z(() => {
    if (!e) return;
    const c = `${e.id}:${l}`;
    a.current.has(c) || (a.current.add(c), s(
      l === "working" ? `${e.title} started.` : l === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, l]), /* @__PURE__ */ g("div", { role: "region", "aria-label": n, className: I("pointer-events-none flex justify-center", i), children: [
    /* @__PURE__ */ u(ke, { initial: !1, mode: "wait", children: e ? /* @__PURE__ */ g(
      K.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: r ? { opacity: 0, transition: ns } : { opacity: 0, y: -8, scale: 0.97 },
        transition: r ? ns : { duration: Q.settle, ease: Bw },
        style: { transformOrigin: "50% 0%" },
        className: I(
          "pointer-events-auto flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          l === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ u(zw, { tone: l, reduced: r }),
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
          t && l !== "working" ? /* @__PURE__ */ u(Li, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      e.id
    ) : null }),
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o })
  ] });
}
function zw({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ u(H, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ u(H, { name: "warning" }) }) : /* @__PURE__ */ u(
    K.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? ns : jw,
      children: /* @__PURE__ */ u(H, { name: "loader" })
    }
  );
}
const _w = ae.out, Ul = { duration: 0 }, Uw = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function dk({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = Uw,
  className: r
}) {
  const o = ue() === !0, [s, a] = R(0);
  z(() => {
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
        /* @__PURE__ */ u(ke, { initial: !1, children: e > 0 ? /* @__PURE__ */ g(
          K.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: o ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: o ? { opacity: 0, transition: Ul } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: o ? Ul : { duration: Q.settle, ease: _w },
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
const Zd = ae.out, $t = { duration: 0 };
function Ww({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), o = r.find((a) => a.status === "active"), s = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : o ? `${o.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: s };
}
function Hw({ reduced: e }) {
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
      transition: { duration: e ? 0 : Q.settle, ease: Zd }
    }
  ) });
}
function Gw() {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function qw({ reduced: e }) {
  return /* @__PURE__ */ g(
    K.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? $t : { duration: Q.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ u("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ u("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const Kw = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function fk({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: o, complete: s, sentence: a } = Ww({ steps: e, current: t, failed: n }), l = ue() === !0, [c, d] = R("");
  z(() => {
    if (!a) return;
    const h = setTimeout(() => d(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const f = { duration: l ? 0 : Q.settle, ease: Zd };
  return /* @__PURE__ */ g("div", { className: I("w-full", r), children: [
    /* @__PURE__ */ u("ol", { "aria-label": i, className: "space-y-0.5", children: o.map((h) => /* @__PURE__ */ g(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ u("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ u(ke, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ u(
            K.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: $t },
              transition: f,
              children: /* @__PURE__ */ u(Hw, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ u(
            K.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: $t },
              transition: f,
              children: /* @__PURE__ */ u(Gw, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ u(
            K.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: $t },
              transition: f,
              children: /* @__PURE__ */ u(qw, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ u(
            K.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: $t },
              transition: $t
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ u("span", { className: I("mono-id min-w-0 flex-1 truncate transition-colors", Kw[h.status]), children: h.label }),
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
const Yw = ae.out, Jd = /-?\d*\.?\d+/g, Xw = "12", Qw = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function Zw(e) {
  const t = e.match(Jd);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function Jw(e, t) {
  const n = e.reduce((r, o) => Math.max(r, o.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, o) => {
    const s = i[o], a = e.find((c) => c[o] !== void 0)?.[o] ?? "", l = s ?? a.replace(Jd, Xw);
    return { key: o, d: l, visible: !Zw(l) };
  });
}
function hk({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: o
}) {
  const s = Qw[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = pe(() => Jw(s, a), [s, a]), d = ue() ? { duration: 0 } : { duration: Q.settle, ease: Yw };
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
const ef = ae.out;
function e2({ value: e }) {
  const t = ue() === !0;
  return /* @__PURE__ */ u("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ u(ke, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
    K.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : Q.tick, ease: ef },
      children: e
    },
    e
  ) }) });
}
function mk({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = R(0), o = V(!1), s = e.length;
  z(() => {
    if (s === 0) {
      o.current = !1, r(0);
      return;
    }
    o.current || (o.current = !0, ft("scan"));
  }, [s]);
  const a = Js(!0), l = e[0];
  if (!l) return null;
  const c = i + s, d = Math.min(i + 1, c), f = (h) => {
    r((m) => m + 1), t(l.id, h);
  };
  return /* @__PURE__ */ g("div", { className: I("flex flex-col gap-2.5 rounded-[6px] bg-raised p-3", n), children: [
    c > 1 ? /* @__PURE__ */ g("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ g("span", { "aria-hidden": "true", className: "mono-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ u(e2, { value: d }),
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
    /* @__PURE__ */ u(K.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: a.ref, children: /* @__PURE__ */ u(ke, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ g(
      K.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: Q.settle, ease: ef },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ u("p", { className: "mono-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((h) => /* @__PURE__ */ u(be, { variant: h.variant ?? "outline", onClick: () => f(h.id), children: h.label }, h.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const t2 = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function n2(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const o = e[r];
    o === "(" || o === "[" || o === "{" ? n++ : o === ")" || o === "]" || o === "}" ? n-- : o === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function Wl(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(t2);
  if (!n) return t;
  for (const i of n2(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const o = i.slice(0, r).split(":")[0].trim(), s = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(o) || !s || t.set(o, s);
  }
  return t;
}
function i2(e, t) {
  const n = Wl(e), i = Wl(t), r = [];
  for (const [o, s] of i) {
    const a = n.get(o);
    a === void 0 ? r.push(`added ${o}`) : a !== s && r.push(`${o} ${a} to ${s}`);
  }
  for (const o of n.keys())
    i.has(o) || r.push(`removed ${o}`);
  return r;
}
function r2(e, t) {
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
function s2(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const Hl = 12;
function pk({ input: e, className: t }) {
  const [n, i] = R(null), [r, o] = R(!1), s = Js(n !== null), a = s2(e), l = a?.before !== void 0 ? i2(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], d = r2(a.before ?? "", a.after), f = r ? d : d.slice(0, Hl);
  return /* @__PURE__ */ g("div", { className: I("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1", children: c.map((h) => /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-expanded": n === h,
        onClick: () => i((m) => m === h ? null : h),
        className: I(
          "mono-caption rounded-[3px] bg-raised px-1.5 py-0.5 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          n === h && "text-ink"
        ),
        children: h
      },
      h
    )) }),
    /* @__PURE__ */ u(K.div, { style: s.style, animate: s.animate, transition: s.transition, onAnimationComplete: s.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: s.ref, children: n !== null && d.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      f.map((h, m) => /* @__PURE__ */ g(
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
        m
      )),
      !r && d.length > Hl ? /* @__PURE__ */ u(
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
const tf = ae.out;
function gk({ active: e, label: t = "Drop the photo here" }) {
  const n = ue() === !0;
  return /* @__PURE__ */ u(ke, { initial: !1, children: e ? /* @__PURE__ */ u(
    K.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : Q.tick, ease: tf },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ u("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function xk({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, o] = R(0), s = ue() === !0;
  return z(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => o((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ u(ke, { initial: !1, children: /* @__PURE__ */ u(
    K.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: s ? 0 : Q.settle, ease: tf },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
export {
  cb as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  F2 as AddPrinterDialog,
  mk as ApprovalCard,
  T2 as AssistantMarkdown,
  yw as BlurUpImage,
  N2 as BuildCard,
  nk as BuildFailedBanner,
  be as Button,
  X2 as ChatPanel,
  lk as CollapsibleBanner,
  Wv as ConfirmDialog,
  xk as CyclingPlaceholder,
  Tv as DetentMarks,
  gk as DropHint,
  pk as EditChips,
  I2 as EditPrinterDialog,
  z2 as EmptyProject,
  j2 as EmptyShelf,
  L2 as ExportMenu,
  ek as FindingsList,
  Hd as Floating,
  G2 as FloatingHeader,
  W2 as HardwareList,
  Tw as HeaderCell,
  q2 as HeaderDivider,
  Y2 as HeaderIcons,
  K2 as HeaderStack,
  _v as HoldToConfirm,
  H as Icon,
  Li as IconButton,
  hk as IconMorph,
  Xd as IsoBox,
  uk as LiveActivity,
  kv as LoadingButton,
  O2 as Lockup,
  C2 as MeasurementCard,
  Vi as Menu,
  dk as NewItemsPill,
  Fi as PanelStrip,
  Q2 as ParamRail,
  Ml as ParamSlider,
  R2 as ParamsPanel,
  $2 as PartCard,
  V2 as PrinterMenu,
  ak as ProgressBar,
  B2 as ProjectCard,
  Z2 as RailDisclosure,
  Kr as SegmentedControl,
  tk as SharpEdges,
  M2 as SizeCard,
  ok as SkeletonSwap,
  S2 as SpecCard,
  _2 as Stage,
  rk as StageBuilding,
  ww as StageColumn,
  U2 as StageEmpty,
  ik as StageNotice,
  fk as TaskSteps,
  Yu as ToolStepCard,
  R1 as ToolStepGroup,
  sk as UpdateCard,
  J2 as ValueFlash,
  E2 as VariantPicker,
  P2 as ViewerIsland,
  vi as adjustable,
  A2 as askedSizes,
  ts as bedLine,
  Kd as brand,
  r2 as changedLines,
  mb as changedSize,
  Hu as clock,
  ft as cue,
  D2 as currentVariant,
  Wd as decimals,
  i2 as diffDefaults,
  hb as dimensionSource,
  Kv as dirtyValues,
  Q as duration,
  ae as ease,
  Vn as elapsedLabel,
  T1 as formatBbox,
  k2 as initials,
  Xl as isDark,
  Wl as keywordDefaults,
  Ud as rangeFor,
  m2 as readSoundPrefs,
  Uf as readThemeChoice,
  Gu as relativeTime,
  wn as rev,
  p2 as setSoundEnabled,
  g2 as setSoundVolume,
  x2 as setThemeChoice,
  Gv as sliderRange,
  s2 as sourceEdit,
  w2 as stackLabel,
  y2 as startTheme,
  Xt as tidy,
  H2 as totalHardware,
  vv as useAsyncAction,
  Js as useAutoHeight,
  xw as useBlurUpImage,
  $w as useCollapsibleBanner,
  kd as useContextMenu,
  b2 as useCopyToClipboard,
  zv as useHoldToConfirm,
  Ql as useIsDark,
  ck as useLiveActivity,
  Iw as useSkeletonSwap,
  Nv as useSliderDetents,
  Ww as useTaskSteps,
  Qd as useValueFlash,
  Be as words
};
