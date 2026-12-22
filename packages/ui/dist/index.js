import * as zi from "react";
import { useSyncExternalStore as Bf, useState as V, useRef as R, useEffect as j, useCallback as de, createContext as gn, useLayoutEffect as nt, useId as Ye, useContext as Ae, useInsertionEffect as Vs, useMemo as be, Children as jf, isValidElement as zf, Fragment as Fs, createElement as _f, forwardRef as Is, Component as Uf, useImperativeHandle as Wf } from "react";
import { jsx as c, jsxs as g, Fragment as Y } from "react/jsx-runtime";
import I from "clsx";
import Hf from "react-markdown";
import { Vector3 as X, Vector2 as cn, Matrix4 as Ni, Mesh as qe, RingGeometry as Gf, MeshBasicMaterial as rt, DoubleSide as _i, Group as We, Quaternion as Wr, Euler as Ho, EdgesGeometry as Ti, Box3 as Ct, SphereGeometry as Ui, CylinderGeometry as qf, LatheGeometry as Kf, BoxGeometry as Tc, DirectionalLight as Yf, HemisphereLight as Xf, PlaneGeometry as Sc, MeshStandardMaterial as $s, ReplaceStencilOp as ar, NotEqualStencilFunc as Qf, LineSegments as Wt, LineBasicMaterial as ut, GreaterDepth as Zf, BufferGeometry as zn, BufferAttribute as _n, Frustum as Jf, IncrementWrapStencilOp as lr, BackSide as eh, AlwaysStencilFunc as th, DecrementWrapStencilOp as cr, FrontSide as nh, Scene as ih, Color as Go, PerspectiveCamera as rh, Plane as sh, WebGLRenderer as oh, Raycaster as ah, Sphere as lh } from "three";
import { OrbitControls as ch } from "three/addons/controls/OrbitControls.js";
import { createPortal as Cc } from "react-dom";
import { GLTFLoader as qo } from "three/addons/loaders/GLTFLoader.js";
import { LineMaterial as Ko } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as Hr } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as uh } from "three/addons/lines/LineSegmentsGeometry.js";
const Ac = {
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
function dh(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(Ac, e);
}
const Os = 0.05, fh = 0.05, hh = 1e-3, ph = 4;
function mh(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const s = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + s);
  }
  const o = e.createGain();
  o.gain.setValueAtTime(1e-4, i), o.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), o.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(o).connect(t), r.start(i), r.stop(i + n.attack + n.decay + Os);
}
function gh(e, t, n, i) {
  const r = n.attack + n.decay + Os, o = Math.max(1, Math.floor(r * e.sampleRate)), s = e.createBuffer(1, o, e.sampleRate), a = s.getChannelData(0);
  for (let f = 0; f < o; f++)
    a[f] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = s;
  const u = e.createBiquadFilter();
  u.type = n.filterType, u.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (u.Q.value = n.filterQ);
  const d = e.createGain();
  d.gain.setValueAtTime(1e-4, i), d.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), d.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(u).connect(d).connect(t), l.start(i), l.stop(i + r);
}
function xh(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const o = e.createBiquadFilter();
  o.type = "lowpass", o.frequency.value = i.lowpass;
  const s = e.createGain();
  s.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(o), o.connect(s), s.connect(r), o.connect(a), a.connect(n), [r, o, s, a];
}
function yh(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + Os));
}
function bh(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(hh) / Math.log(e.feedback)));
}
let ur = null;
function vh(e) {
  if (ur)
    return ur;
  const t = e.createGain();
  t.gain.value = ph;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), ur = t, t;
}
function Yo(e, t, n) {
  const i = e.currentTime, r = vh(e), o = e.createGain();
  o.gain.value = t.masterGain * n, o.connect(r);
  const s = t.shimmer ? xh(e, o, r, t.shimmer) : [];
  for (const l of t.layers) {
    const u = i + (l.offset ?? 0);
    l.kind === "tone" ? mh(e, o, l, u) : gh(e, o, l, u);
  }
  const a = (yh(t) + bh(t.shimmer) + fh) * 1e3;
  setTimeout(() => {
    o.disconnect();
    for (const l of s)
      l.disconnect();
  }, a);
}
let ei = null, Gr = !0, qr = 1;
function Mc(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function wh(e) {
  typeof e == "boolean" && (Gr = e);
}
function kh(e) {
  qr = Mc(e, qr);
}
function Nh() {
  if (ei)
    return ei;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    ei = new e();
  } catch {
    return null;
  }
  return ei;
}
function Th(e = "chime", t) {
  if (!Gr || !dh(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = qr * Mc(t?.volume, 1);
  if (n === 0)
    return;
  const i = Nh();
  if (!i)
    return;
  const r = Ac[e];
  if (i.state === "running")
    Yo(i, r, n);
  else
    try {
      i.resume().then(() => {
        Gr && i.state === "running" && Yo(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const un = "nurb-sound-enabled", Bs = "nurb-sound-volume", Xo = "nurb-completion-sound", js = 0.6;
function Ot(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function Si(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function zs(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : js;
}
function vk() {
  const e = Ot(Xo);
  e !== null && (e === "off" && Ot(un) === null && Si(un, "off"), Si(Xo, null));
  const t = Ot(un) !== "off", n = Ot(Bs), i = n === null ? js : zs(Number(n));
  return _s(t, i), { enabled: t, volume: i };
}
function wk(e) {
  Si(un, e ? null : "off"), _s(e, Sh());
}
function kk(e) {
  const t = zs(e);
  Si(Bs, String(t)), _s(Ot(un) !== "off", t);
}
function Sh() {
  const e = Ot(Bs);
  return e === null ? js : zs(Number(e));
}
function _s(e, t) {
  try {
    wh(e), kh(t);
  } catch {
  }
}
function At(e, t) {
  if (!(typeof window > "u") && Ot(un) !== "off")
    try {
      Th(e, t);
    } catch {
    }
}
const Kr = "nurb-theme", Pc = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function Ch() {
  let e = null;
  try {
    e = localStorage.getItem(Kr);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function Yr() {
  const e = Ch(), t = e === "dark" || e === "system" && !!Pc?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function Nk(e) {
  try {
    e === "system" ? localStorage.removeItem(Kr) : localStorage.setItem(Kr, e);
  } catch {
  }
  Yr();
}
function Tk() {
  Yr(), Pc?.addEventListener("change", Yr);
}
const Us = () => document.documentElement.dataset.theme === "dark", Ah = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, Ec = () => Bf(Ah, Us, () => !1), Q = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, fe = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function Sk({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = V("idle"), o = R(null);
  j(() => () => {
    o.current && clearTimeout(o.current);
  }, []);
  const s = de(
    (l) => {
      r(l), o.current && clearTimeout(o.current), o.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = de(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!Mh(l)) throw new Error("clipboard unavailable");
        At("success"), t?.(l), s("copied");
      } catch (u) {
        At("error"), n?.(u), s("error");
      }
    },
    [t, n, s]
  );
  return { status: i, copy: a };
}
function Mh(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const Ph = {
  grid: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("rect", { x: "1.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ c("rect", { x: "7.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ c("rect", { x: "1.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ c("rect", { x: "7.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" })
  ] }),
  microphone: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("path", { d: "m10.75,5c0,2.619-2.131,4.75-4.75,4.75S1.25,7.619,1.25,5" }),
    /* @__PURE__ */ c("rect", { x: "3.75", y: ".75", width: "4.5", height: "6.5", rx: "2.25", ry: "2.25" }),
    /* @__PURE__ */ c("line", { x1: "6", y1: "9.75", x2: "6", y2: "11.25" })
  ] }),
  // Drawn here, not from the Nucleo set: a board with four holes.
  pegboard: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("rect", { x: ".75", y: ".75", width: "10.5", height: "10.5", rx: "2", ry: "2" }),
    /* @__PURE__ */ c("line", { x1: "4", y1: "3.5", x2: "4", y2: "4.5" }),
    /* @__PURE__ */ c("line", { x1: "8", y1: "3.5", x2: "8", y2: "4.5" }),
    /* @__PURE__ */ c("line", { x1: "4", y1: "7.5", x2: "4", y2: "8.5" }),
    /* @__PURE__ */ c("line", { x1: "8", y1: "7.5", x2: "8", y2: "8.5" })
  ] }),
  share: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ c("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ c("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ c("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ c("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ c("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ c("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ c("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ c("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ c("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ c("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ c("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ c("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ c("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ c("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ c("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ c("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ c("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ c("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ c("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ c("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ c("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ c("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ c("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ c("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ c("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ c("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("path", { d: "M7 7C7.97631 6.02369 7.97631 4.44078 7 3.46447L5.55292 2.01788C4.57661 1.04157 2.9937 1.04157 2.01739 2.01788C1.05869 2.97658 1.0414 4.5202 1.96552 5.5" }),
    /* @__PURE__ */ c("path", { d: "M5 5C4.02369 5.97631 4.02369 7.55922 5 8.53553L6.44197 9.97758C7.41828 10.9539 9.00119 10.9539 9.9775 9.97758C10.9347 9.02036 10.9534 7.48002 10.0336 6.5" })
  ] }),
  stop: /* @__PURE__ */ c(
    "path",
    {
      d: "M3.75 11C2.23122 11 1 9.76878 1 8.25V3.75C1 2.23122 2.23122 1 3.75 1L8.25 1C9.76878 1 11 2.23122 11 3.75V8.25C11 9.76878 9.76878 11 8.25 11H3.75Z",
      fill: "currentColor",
      stroke: "none"
    }
  ),
  chat: /* @__PURE__ */ c("path", { d: "m8.75,8.75h-4.75l-2.75,2.5V3.25c0-1.105.895-2,2-2h5.5c1.105,0,2,.895,2,2v3.5c0,1.105-.895,2-2,2Z" }),
  loader: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ c("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ c("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ c("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ c("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ c("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ c("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ c("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ c("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ c("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ c("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ c("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ c("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ c("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ c("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("circle", { cx: "6", cy: "6", r: ".75", fill: "currentColor" }),
    /* @__PURE__ */ c("circle", { cx: "6", cy: "6", r: "4" }),
    /* @__PURE__ */ c("line", { x1: "6", y1: ".75", x2: "6", y2: "2" }),
    /* @__PURE__ */ c("line", { x1: "9.086", y1: "1.753", x2: "8.351", y2: "2.764" }),
    /* @__PURE__ */ c("line", { x1: "10.993", y1: "4.378", x2: "9.804", y2: "4.764" }),
    /* @__PURE__ */ c("line", { x1: "10.993", y1: "7.622", x2: "9.804", y2: "7.236" }),
    /* @__PURE__ */ c("line", { x1: "9.086", y1: "10.247", x2: "8.351", y2: "9.236" }),
    /* @__PURE__ */ c("line", { x1: "6", y1: "11.25", x2: "6", y2: "10" }),
    /* @__PURE__ */ c("line", { x1: "2.914", y1: "10.247", x2: "3.649", y2: "9.236" }),
    /* @__PURE__ */ c("line", { x1: "1.007", y1: "7.622", x2: "2.196", y2: "7.236" }),
    /* @__PURE__ */ c("line", { x1: "1.007", y1: "4.378", x2: "2.196", y2: "4.764" }),
    /* @__PURE__ */ c("line", { x1: "2.914", y1: "1.753", x2: "3.649", y2: "2.764" })
  ] }),
  user: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ c("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ c("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ c("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ c("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ c("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ c("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ c("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ c("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ c("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c("path", { d: "m6.75,4.25h3.5c0-.321-.127-.627-.353-.853l-2.295-2.295c-.226-.226-.532-.353-.851-.353v3.5Z", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ c("polyline", { points: "6.75 .75 6.75 4.25 10.25 4.25" }),
    /* @__PURE__ */ c("path", { d: "m7.603,1.103l2.294,2.294c.226.226.353.532.353.852v5.001c0,1.105-.895,2-2,2H3.75c-1.105,0-2-.895-2-2V2.75C1.75,1.645,2.645.75,3.75.75h3.001c.32,0,.626.127.852.353Z" })
  ] }),
  pointer: /* @__PURE__ */ c("path", { d: "m1.455.814l9.367,3.422c.447.163.434.801-.019.946l-4.258,1.363-1.363,4.258c-.145.454-.782.467-.946.019L.814,1.455c-.146-.399.242-.787.641-.641Z" })
};
function H({ name: e, className: t, ...n }) {
  return /* @__PURE__ */ c(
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
      children: Ph[e]
    }
  );
}
const Ws = gn({});
function Un(e) {
  const t = R(null);
  return t.current === null && (t.current = e()), t.current;
}
const Eh = typeof window < "u", Ln = Eh ? nt : j, Wn = /* @__PURE__ */ gn(null);
function Hs(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function Ht(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const st = (e, t, n) => n > t ? t : n < e ? e : n;
function Xr(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let qt = () => {
}, Ke = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (qt = (e, t, n) => {
  !e && typeof console < "u" && console.warn(Xr(t, n));
}, Ke = (e, t, n) => {
  if (!e)
    throw new Error(Xr(t, n));
});
const bt = {}, Gs = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), qs = (e) => typeof e == "object" && e !== null, Ks = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function Dc(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const it = /* @__NO_SIDE_EFFECTS__ */ (e) => e, Hn = (...e) => e.reduce((t, n) => (i) => n(t(i))), pn = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class Ci {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return Hs(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    Ht(this.subscriptions, t);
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
const je = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, He = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, Lc = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, Qo = /* @__PURE__ */ new Set();
function Wi(e, t, n) {
  e || Qo.has(t) || (console.warn(Xr(t, n)), Qo.add(t));
}
const Dh = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, Rc = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, Lh = 1e-7, Rh = 12;
function Vh(e, t, n, i, r) {
  let o, s, a = 0;
  do
    s = t + (n - t) / 2, o = Rc(s, i, r) - e, o > 0 ? n = s : t = s;
  while (Math.abs(o) > Lh && ++a < Rh);
  return s;
}
// @__NO_SIDE_EFFECTS__
function Gn(e, t, n, i) {
  if (e === t && n === i)
    return it;
  const r = (o) => Vh(o, 0, 1, e, n);
  return (o) => o === 0 || o === 1 ? o : Rc(r(o), t, i);
}
const Vc = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, Ys = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), Fc = /* @__PURE__ */ Gn(0.33, 1.53, 0.69, 0.99), Xs = /* @__PURE__ */ Ys(Fc), Ic = /* @__PURE__ */ Vc(Xs), $c = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * Xs(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), Qs = (e) => 1 - Math.sin(Math.acos(e)), Oc = /* @__PURE__ */ Ys(Qs), Bc = /* @__PURE__ */ Vc(Qs), Fh = /* @__PURE__ */ Gn(0.42, 0, 1, 1), Ih = /* @__PURE__ */ Gn(0, 0, 0.58, 1), jc = /* @__PURE__ */ Gn(0.42, 0, 0.58, 1), zc = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function _c(e, t) {
  return /* @__PURE__ */ zc(e) ? e[Dh(0, e.length, t)] : e;
}
const Uc = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", Zo = {
  linear: it,
  easeIn: Fh,
  easeInOut: jc,
  easeOut: Ih,
  circIn: Qs,
  circInOut: Bc,
  circOut: Oc,
  backIn: Xs,
  backInOut: Ic,
  backOut: Fc,
  anticipate: $c
}, $h = (e) => typeof e == "string", Jo = (e) => {
  if (/* @__PURE__ */ Uc(e)) {
    Ke(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ Gn(t, n, i, r);
  } else if ($h(e))
    return Ke(Zo[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), Zo[e];
  return e;
}, ti = [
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
function Oh(e) {
  let t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set(), i = !1, r = !1;
  const o = /* @__PURE__ */ new Set();
  let s = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  };
  function a(u) {
    o.has(u) && (n.add(u), e()), u(s);
  }
  const l = {
    /**
     * Schedule a process to run on the next frame.
     */
    schedule: (u, d = !1, f = !1) => {
      const p = f && i ? t : n;
      return d && o.add(u), p.add(u), u;
    },
    /**
     * Cancel the provided callback from running on the next frame.
     */
    cancel: (u) => {
      n.delete(u), o.delete(u);
    },
    /**
     * Execute all schedule callbacks.
     */
    process: (u) => {
      if (s = u, i) {
        r = !0;
        return;
      }
      i = !0;
      const d = t;
      t = n, n = d, t.forEach(a), t.clear(), i = !1, r && (r = !1, l.process(u));
    }
  };
  return l;
}
const Bh = 40;
function Wc(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, o = () => n = !0, s = ti.reduce((k, S) => (k[S] = Oh(o), k), {}), { setup: a, read: l, resolveKeyframes: u, preUpdate: d, update: f, preRender: h, render: p, postRender: m } = s, x = () => {
    const k = bt.useManualTiming, S = k ? r.timestamp : performance.now();
    n = !1, k || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(S - r.timestamp, Bh), 1)), r.timestamp = S, r.isProcessing = !0, a.process(r), l.process(r), u.process(r), d.process(r), f.process(r), h.process(r), p.process(r), m.process(r), r.isProcessing = !1, n && t && (i = !1, e(x));
  }, v = () => {
    n = !0, i = !0, r.isProcessing || e(x);
  };
  return { schedule: ti.reduce((k, S) => {
    const M = s[S];
    return k[S] = (P, A = !1, C = !1) => (n || v(), M.schedule(P, A, C)), k;
  }, {}), cancel: (k) => {
    for (let S = 0; S < ti.length; S++)
      s[ti[S]].cancel(k);
  }, state: r, steps: s };
}
const { schedule: oe, cancel: vt, state: Te, steps: dr } = /* @__PURE__ */ Wc(typeof requestAnimationFrame < "u" ? requestAnimationFrame : it, !0);
let pi;
function jh() {
  pi = void 0;
}
const Re = {
  now: () => (pi === void 0 && Re.set(Te.isProcessing || bt.useManualTiming ? Te.timestamp : performance.now()), pi),
  set: (e) => {
    pi = e, queueMicrotask(jh);
  }
}, dn = (e) => Math.round(e * 1e5) / 1e5, Hc = (e) => (t) => typeof t == "string" && t.startsWith(e), Gc = /* @__PURE__ */ Hc("--"), zh = /* @__PURE__ */ Hc("var(--"), Zs = (e) => zh(e) ? _h.test(e.split("/*")[0].trim()) : !1, _h = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function ea(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const xn = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, Rn = {
  ...xn,
  transform: (e) => st(0, 1, e)
}, ni = {
  ...xn,
  default: 1
}, Js = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function Uh(e) {
  return e == null;
}
const Wh = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, eo = (e, t) => (n) => !!(typeof n == "string" && Wh.test(n) && n.startsWith(e) || t && !Uh(n) && Object.prototype.hasOwnProperty.call(n, t)), qc = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, o, s, a] = i.match(Js);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(o),
    [n]: parseFloat(s),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, Hh = (e) => st(0, 255, e), fr = {
  ...xn,
  transform: (e) => Math.round(Hh(e))
}, Bt = {
  test: /* @__PURE__ */ eo("rgb", "red"),
  parse: /* @__PURE__ */ qc("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + fr.transform(e) + ", " + fr.transform(t) + ", " + fr.transform(n) + ", " + dn(Rn.transform(i)) + ")"
};
function Gh(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const Qr = {
  test: /* @__PURE__ */ eo("#"),
  parse: Gh,
  transform: Bt.transform
}, qn = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), gt = /* @__PURE__ */ qn("deg"), dt = /* @__PURE__ */ qn("%"), U = /* @__PURE__ */ qn("px"), qh = /* @__PURE__ */ qn("vh"), Kh = /* @__PURE__ */ qn("vw"), ta = {
  ...dt,
  parse: (e) => dt.parse(e) / 100,
  transform: (e) => dt.transform(e * 100)
}, rn = {
  test: /* @__PURE__ */ eo("hsl", "hue"),
  parse: /* @__PURE__ */ qc("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + dt.transform(dn(t)) + ", " + dt.transform(dn(n)) + ", " + dn(Rn.transform(i)) + ")"
}, Se = {
  test: (e) => Bt.test(e) || Qr.test(e) || rn.test(e),
  parse: (e) => Bt.test(e) ? Bt.parse(e) : rn.test(e) ? rn.parse(e) : Qr.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? Bt.transform(e) : rn.transform(e),
  getAnimatableNone: (e) => {
    const t = Se.parse(e);
    return t.alpha = 0, Se.transform(t);
  }
}, Yh = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, Kc = /* @__PURE__ */ new RegExp(Js.source), Yc = /* @__PURE__ */ new RegExp(Yh.source, "i");
function Xh(e) {
  return isNaN(e) && typeof e == "string" && (Kc.test(e) || Yc.test(e));
}
const Xc = "number", Qc = "color", Qh = "var", Zh = "var(", na = "${}", Jh = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function ep(e) {
  const t = e.toString();
  return Kc.test(t) || Yc.test(t);
}
function Vn(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let o = 0;
  const a = t.replace(Jh, (l) => (Se.test(l) ? (i.color.push(o), r.push(Qc), n.push(Se.parse(l))) : l.startsWith(Zh) ? (i.var.push(o), r.push(Qh), n.push(l)) : (i.number.push(o), r.push(Xc), n.push(parseFloat(l))), ++o, na)).split(na);
  return { values: n, split: a, indexes: i, types: r };
}
function tp(e) {
  return Vn(e).values;
}
function Zc({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let o = 0; o < n; o++)
      if (r += e[o], i[o] !== void 0) {
        const s = t[o];
        s === Xc ? r += dn(i[o]) : s === Qc ? r += Se.transform(i[o]) : r += i[o];
      }
    return r;
  };
}
function np(e) {
  return Zc(Vn(e));
}
const ip = (e) => typeof e == "number" ? 0 : Se.test(e) ? Se.getAnimatableNone(e) : e, rp = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : ip(e);
function sp(e) {
  const t = Vn(e);
  return Zc(t)(t.values.map((i, r) => rp(i, t.split[r])));
}
const Ge = {
  test: Xh,
  parse: tp,
  createTransformer: np,
  getAnimatableNone: sp
};
function hr(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function op({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, o = 0, s = 0;
  if (!t)
    r = o = s = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = hr(l, a, e + 1 / 3), o = hr(l, a, e), s = hr(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(o * 255),
    blue: Math.round(s * 255),
    alpha: i
  };
}
function Ai(e, t) {
  return (n) => n > 0 ? t : e;
}
const le = (e, t, n) => e + (t - e) * n, pr = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, ap = [Qr, Bt, rn], lp = (e) => ap.find((t) => t.test(e));
function ia(e) {
  const t = lp(e);
  if (!t)
    return qt(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === rn && (n = op(n)), n;
}
const ra = (e, t) => {
  const n = ia(e), i = ia(t);
  if (!n || !i)
    return Ai(e, t);
  const r = { ...n };
  return (o) => (r.red = pr(n.red, i.red, o), r.green = pr(n.green, i.green, o), r.blue = pr(n.blue, i.blue, o), r.alpha = le(n.alpha, i.alpha, o), Bt.transform(r));
}, Zr = /* @__PURE__ */ new Set(["none", "hidden"]);
function cp(e, t) {
  return Zr.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function up(e, t) {
  return (n) => le(e, t, n);
}
function to(e) {
  return typeof e == "number" ? up : typeof e == "string" ? Zs(e) ? Ai : Se.test(e) ? ra : hp : Array.isArray(e) ? Jc : typeof e == "object" ? Se.test(e) ? ra : dp : Ai;
}
function Jc(e, t) {
  const n = [...e], i = n.length, r = e.map((o, s) => to(o)(o, t[s]));
  return (o) => {
    for (let s = 0; s < i; s++)
      n[s] = r[s](o);
    return n;
  };
}
function dp(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = to(e[r])(e[r], t[r]));
  return (r) => {
    for (const o in i)
      n[o] = i[o](r);
    return n;
  };
}
function fp(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const o = t.types[r], s = e.indexes[o][i[o]], a = e.values[s] ?? 0;
    n[r] = a, i[o]++;
  }
  return n;
}
const hp = (e, t) => {
  const n = Ge.createTransformer(t), i = Vn(e), r = Vn(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? Zr.has(e) && !r.values.length || Zr.has(t) && !i.values.length ? cp(e, t) : Hn(Jc(fp(i, r), r.values), n) : (qt(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), Ai(e, t));
}, sa = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function pp(e, t) {
  const n = sa.exec(e);
  if (!n)
    return;
  const i = sa.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], o = parseFloat(n[1]), s = parseFloat(i[1]);
  return (a) => dn(le(o, s, a)) + r;
}
function no(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return le(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = pp(e, t);
    if (r)
      return r;
  }
  return to(e)(e, t);
}
const mp = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => oe.update(t, n),
    stop: () => vt(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => Te.isProcessing ? Te.timestamp : Re.now()
  };
}, eu = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let o = 0; o < r; o++)
    i += Math.round(e(o / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, io = 2e4;
function ro(e, t = 50, n = io, i) {
  let r = 0, o = e.next(r);
  for (; !o.done && r < n; )
    r += t, o = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function tu(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(ro(i), io);
  return {
    type: "keyframes",
    ease: (o) => i.next(r * o).value / t,
    duration: /* @__PURE__ */ He(r)
  };
}
const pe = {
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
function Jr(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const gp = 12;
function xp(e, t, n) {
  let i = n;
  for (let r = 1; r < gp; r++)
    i = i - e(i) / t(i);
  return i;
}
const mr = 1e-3;
function yp({ duration: e = pe.duration, bounce: t = pe.bounce, velocity: n = pe.velocity, mass: i = pe.mass }) {
  let r, o;
  qt(e <= /* @__PURE__ */ je(pe.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let s = 1 - t;
  s = st(pe.minDamping, pe.maxDamping, s), e = st(pe.minDuration, pe.maxDuration, /* @__PURE__ */ He(e)), s < 1 ? (r = (u) => {
    const d = u * s, f = d * e, h = d - n, p = Jr(u, s), m = Math.exp(-f);
    return mr - h / p * m;
  }, o = (u) => {
    const f = u * s * e, h = f * n + n, p = s * s * u * u * e, m = Math.exp(-f), x = Jr(u * u, s);
    return (-r(u) + mr > 0 ? -1 : 1) * ((h - p) * m) / x;
  }) : (r = (u) => {
    const d = Math.exp(-u * e), f = (u - n) * e + 1;
    return -mr + d * f;
  }, o = (u) => {
    const d = Math.exp(-u * e), f = (n - u) * (e * e);
    return d * f;
  });
  const a = 5 / e, l = xp(r, o, a);
  if (e = /* @__PURE__ */ je(e), isNaN(l))
    return {
      stiffness: pe.stiffness,
      damping: pe.damping,
      duration: e
    };
  {
    const u = l * l * i;
    return {
      stiffness: u,
      damping: s * 2 * Math.sqrt(i * u),
      duration: e
    };
  }
}
const nu = ["duration", "bounce"], iu = ["stiffness", "damping", "mass"];
function Mi(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function bp(e) {
  let t = {
    velocity: pe.velocity,
    stiffness: pe.stiffness,
    damping: pe.damping,
    mass: pe.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!Mi(e, iu) && Mi(e, nu))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, o = 2 * st(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: pe.mass,
        stiffness: r,
        damping: o
      };
    } else {
      const n = yp({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: pe.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function Fn(e = pe.visualDuration, t = pe.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], o = { done: !1, value: i }, { stiffness: s, damping: a, mass: l, duration: u, velocity: d, isResolvedFromDuration: f } = bp({
    ...n,
    velocity: -/* @__PURE__ */ He(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(s * l)), p = /* @__PURE__ */ He(Math.sqrt(s / l)), m = h * p, x = {
    target: r,
    delta: r - i,
    velocity: d || 0,
    restSpeed: 0,
    restDelta: 0
  }, v = () => {
    const A = Math.abs(x.delta) < 5;
    x.restSpeed = n.restSpeed || (A ? pe.restSpeed.granular : pe.restSpeed.default), x.restDelta = n.restDelta || (A ? pe.restDelta.granular : pe.restDelta.default);
  };
  v();
  let w, N, k;
  if (h < 1) {
    const A = Jr(p, h), C = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    k = () => {
      C.A = (x.velocity + m * x.delta) / A, C.sinC = m * C.A + x.delta * A, C.cosC = m * x.delta - C.A * A;
    };
    const L = (y) => {
      y !== C.t && (C.t = y, C.env = Math.exp(-m * y), C.sin = Math.sin(A * y), C.cos = Math.cos(A * y));
    };
    w = (y) => (L(y), x.target - C.env * (C.A * C.sin + x.delta * C.cos)), N = (y) => (L(y), C.env * (C.sinC * C.sin + C.cosC * C.cos));
  } else if (h === 1) {
    w = (C) => x.target - Math.exp(-p * C) * (x.delta + (x.velocity + p * x.delta) * C);
    const A = { C: 0 };
    k = () => {
      A.C = x.velocity + p * x.delta;
    }, N = (C) => Math.exp(-p * C) * (p * A.C * C - x.velocity);
  } else {
    const A = p * Math.sqrt(h * h - 1);
    w = (L) => {
      const y = Math.exp(-m * L), O = Math.min(A * L, 300);
      return x.target - y * ((x.velocity + m * x.delta) * Math.sinh(O) + A * x.delta * Math.cosh(O)) / A;
    };
    const C = { P: 0, sinh: 0, cosh: 0 };
    k = () => {
      C.P = (x.velocity + m * x.delta) / A, C.sinh = m * C.P - x.delta * A, C.cosh = m * x.delta - C.P * A;
    }, N = (L) => {
      const y = Math.exp(-m * L), O = Math.min(A * L, 300);
      return y * (C.sinh * Math.sinh(O) + C.cosh * Math.cosh(O));
    };
  }
  k();
  const S = !Mi(n, iu) && Mi(n, nu), M = f && u || null, P = {
    calculatedDuration: M,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (A, C) => {
      x.target = A[A.length - 1], x.delta = x.target - A[0], x.velocity = S ? 0 : -/* @__PURE__ */ He(C), n.restSpeed && n.restDelta || v(), P.calculatedDuration = M, o.done = !1, k();
    },
    velocity: (A) => /* @__PURE__ */ je(N(A)),
    next: (A) => {
      const C = w(A);
      if (f)
        o.done = A >= u;
      else {
        const L = /* @__PURE__ */ je(N(A));
        o.done = Math.abs(L) <= x.restSpeed && Math.abs(x.target - C) <= x.restDelta;
      }
      return o.value = o.done ? x.target : C, o;
    },
    toString: () => {
      const A = Math.min(ro(P), io), C = eu((L) => P.next(A * L).value, A, 30);
      return A + "ms " + C;
    },
    toTransition: () => {
    }
  };
  return P;
}
Fn.applyToOptions = (e) => {
  const t = tu(e, 100, Fn);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ je(t.duration), e.type = "keyframes", e;
};
function es({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: o = 500, modifyTarget: s, min: a, max: l, restDelta: u = 0.5, restSpeed: d }) {
  const f = e[0], h = {
    done: !1,
    value: f
  }, p = (A) => A < a || A > l, m = (A) => a === void 0 ? l : l === void 0 || Math.abs(a - A) < Math.abs(l - A) ? a : l;
  let x = n * t;
  const v = f + x, w = s === void 0 ? v : s(v);
  w !== v && (x = w - f);
  const N = (A) => -x * Math.exp(-A / i), k = (A) => {
    const C = N(A);
    h.done = Math.abs(C) <= u, h.value = h.done ? w : w + C;
  };
  let S, M;
  const P = (A) => {
    p(h.value) && (S = A, M = Fn({
      keyframes: [h.value, m(h.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -N(A) / i * 1e3,
      damping: r,
      stiffness: o,
      restDelta: u,
      restSpeed: d
    }));
  };
  return P(0), {
    calculatedDuration: null,
    next: (A) => {
      let C = !1;
      return !M && S === void 0 && (C = !0, k(A), P(A)), S !== void 0 && A >= S ? M.next(A - S) : (!C && k(A), h);
    }
  };
}
function vp(e, t, n) {
  const i = [], r = n || bt.mix || no, o = e.length - 1;
  for (let s = 0; s < o; s++) {
    let a = r(e[s], e[s + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[s] || it : t;
      a = Hn(l, a);
    }
    i.push(a);
  }
  return i;
}
function ru(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const o = e.length;
  if (Ke(o === t.length, "Both input and output ranges must be the same length", "range-length"), o === 1)
    return () => t[0];
  if (o === 2 && t[0] === t[1])
    return () => t[1];
  const s = e[0] === e[1];
  e[0] > e[o - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = vp(t, i, r), l = a.length, u = (d) => {
    if (s && d < e[0])
      return t[0];
    let f = 0;
    if (l > 1)
      for (; f < e.length - 2 && !(d < e[f + 1]); f++)
        ;
    const h = /* @__PURE__ */ pn(e[f], e[f + 1], d);
    return a[f](h);
  };
  return n ? (d) => u(st(e[0], e[o - 1], d)) : u;
}
function su(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ pn(0, t, i);
    e.push(le(n, 1, r));
  }
}
function ou(e) {
  const t = [0];
  return su(t, e.length - 1), t;
}
function wp(e, t) {
  return e.map((n) => n * t);
}
function kp(e, t) {
  return e.map(() => t || jc).splice(0, e.length - 1);
}
function sn({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ zc(i) ? i.map(Jo) : Jo(i), o = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, u] = t, d = l === u ? void 0 : (bt.mix || no)(l, u);
    return {
      calculatedDuration: e,
      next: (f) => (o.value = d ? d(r(e > 0 ? st(0, 1, f / e) : 1)) : u, o.done = f >= e, o)
    };
  }
  const s = wp(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : ou(t),
    e
  ), a = ru(s, t, {
    ease: Array.isArray(r) ? r : kp(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (o.value = a(l), o.done = l >= e, o)
  };
}
const Np = 5;
function Tp(e, t, n) {
  const i = Math.max(t - Np, 0);
  return /* @__PURE__ */ Lc(n - e(i), t - i);
}
function Sp(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : Tp((i) => e.next(i).value, t, e.next(t).value);
}
const Cp = (e) => e !== null;
function Hi(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const o = e.filter(Cp), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : o.length - 1;
  return !a || i === void 0 ? o[a] : i;
}
const Ap = {
  decay: es,
  inertia: es,
  tween: sn,
  keyframes: sn,
  spring: Fn
};
function au(e) {
  typeof e.type == "string" && (e.type = Ap[e.type]);
}
function lu(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: Re.now(),
    frameTimestamp: Te.timestamp,
    frameIsProcessing: Te.isProcessing
  };
}
function cu(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...lu("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function Mp(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...lu("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class so {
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
const Pp = (e) => e / 100;
class Pi extends so {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== Re.now() && this.tick(Re.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), cu(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    au(t);
    const { type: n = sn, repeat: i = 0, repeatDelay: r = 0, repeatType: o, velocity: s = 0 } = t;
    let { keyframes: a } = t;
    const l = n || sn;
    process.env.NODE_ENV !== "production" && l !== sn && Ke(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== sn && typeof a[0] != "number" && (this.mixKeyframes = Hn(Pp, no(a[0], a[1])), a = [0, 100]);
    const u = l(a === t.keyframes ? t : { ...t, keyframes: a });
    o === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -s
    })), u.calculatedDuration === null && (u.calculatedDuration = ro(u));
    const { calculatedDuration: d } = u;
    this.calculatedDuration = d, this.resolvedDuration = d + r, this.totalDuration = this.resolvedDuration * (i + 1) - r, this.generator = u;
  }
  updateTime(t) {
    const n = Math.round(t - this.startTime) * this.playbackSpeed;
    this.holdTime !== null ? this.currentTime = this.holdTime : this.currentTime = n;
  }
  tick(t, n = !1) {
    const { generator: i, totalDuration: r, mixKeyframes: o, mirroredGenerator: s, resolvedDuration: a, calculatedDuration: l } = this;
    if (this.startTime === null)
      return i.next(0);
    const { delay: u = 0, keyframes: d, repeat: f, repeatType: h, repeatDelay: p, type: m, onUpdate: x, finalKeyframe: v } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const w = this.currentTime - u * (this.playbackSpeed >= 0 ? 1 : -1), N = this.playbackSpeed >= 0 ? w < 0 : w > r;
    this.currentTime = Math.max(w, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let k = this.currentTime, S = i;
    if (f) {
      const C = Math.min(this.currentTime, r) / a;
      let L = Math.floor(C), y = C % 1;
      !y && C >= 1 && (y = 1), y === 1 && L--, L = Math.min(L, f + 1), L % 2 && (h === "reverse" ? (y = 1 - y, p && (y -= p / a)) : h === "mirror" && (S = s)), k = st(0, 1, y) * a;
    }
    let M;
    N ? (this.delayState.value = d[0], M = this.delayState) : M = S.next(k), o && !N && (M.value = o(M.value));
    let { done: P } = M;
    !N && l !== null && (P = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const A = this.holdTime === null && (this.state === "finished" || this.state === "running" && P);
    return A && m !== es && (M.value = Hi(d, this.options, v, this.speed)), x && x(M.value), A && this.finish(), M;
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
    return /* @__PURE__ */ He(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ He(t);
  }
  get time() {
    return /* @__PURE__ */ He(this.currentTime);
  }
  set time(t) {
    t = /* @__PURE__ */ je(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return Sp(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(Re.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ He(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = mp, startTime: n } = this.options;
    this.driver || (this.driver = t((r) => this.tick(r))), this.options.onPlay?.();
    const i = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = i) : this.holdTime !== null ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = n ?? i), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(Re.now()), this.holdTime = this.currentTime;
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
const Ep = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function Dp(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(Js) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let o = Ep.has(t) ? 1 : 0;
  return i !== n && (o *= 100), t + "(" + o + r + ")";
}
const Lp = /\b([a-z-]*)\(.*?\)/gu, ts = {
  ...Ge,
  getAnimatableNone: (e) => {
    const t = e.match(Lp);
    return t ? t.map(Dp).join(" ") : e;
  }
}, ns = {
  ...Ge,
  getAnimatableNone: (e) => {
    const t = Ge.parse(e);
    return Ge.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, oa = {
  ...xn,
  transform: Math.round
}, is = {
  rotate: gt,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: gt,
  rotateX: gt,
  rotateY: gt,
  rotateZ: gt,
  scale: ni,
  scaleX: ni,
  scaleY: ni,
  scaleZ: ni,
  skew: gt,
  skewX: gt,
  skewY: gt,
  distance: U,
  translateX: U,
  translateY: U,
  translateZ: U,
  x: U,
  y: U,
  z: U,
  perspective: U,
  transformPerspective: U,
  opacity: Rn,
  originX: ta,
  originY: ta,
  originZ: U
}, ft = {
  // Border props
  borderWidth: U,
  borderTopWidth: U,
  borderRightWidth: U,
  borderBottomWidth: U,
  borderLeftWidth: U,
  borderRadius: U,
  borderTopLeftRadius: U,
  borderTopRightRadius: U,
  borderBottomRightRadius: U,
  borderBottomLeftRadius: U,
  // Positioning props
  width: U,
  maxWidth: U,
  height: U,
  maxHeight: U,
  top: U,
  right: U,
  bottom: U,
  left: U,
  inset: U,
  insetBlock: U,
  insetBlockStart: U,
  insetBlockEnd: U,
  insetInline: U,
  insetInlineStart: U,
  insetInlineEnd: U,
  // Spacing props
  padding: U,
  paddingTop: U,
  paddingRight: U,
  paddingBottom: U,
  paddingLeft: U,
  paddingBlock: U,
  paddingBlockStart: U,
  paddingBlockEnd: U,
  paddingInline: U,
  paddingInlineStart: U,
  paddingInlineEnd: U,
  margin: U,
  marginTop: U,
  marginRight: U,
  marginBottom: U,
  marginLeft: U,
  marginBlock: U,
  marginBlockStart: U,
  marginBlockEnd: U,
  marginInline: U,
  marginInlineStart: U,
  marginInlineEnd: U,
  // Typography
  fontSize: U,
  // Misc
  backgroundPositionX: U,
  backgroundPositionY: U,
  ...is,
  zIndex: oa,
  // SVG
  fillOpacity: Rn,
  strokeOpacity: Rn,
  numOctaves: oa
}, Rp = {
  ...ft,
  // Color props
  color: Se,
  backgroundColor: Se,
  outlineColor: Se,
  fill: Se,
  stroke: Se,
  // Border props
  borderColor: Se,
  borderTopColor: Se,
  borderRightColor: Se,
  borderBottomColor: Se,
  borderLeftColor: Se,
  filter: ts,
  WebkitFilter: ts,
  mask: ns,
  WebkitMask: ns
}, uu = (e) => Rp[e], Vp = /* @__PURE__ */ new Set([ts, ns]);
function oo(e, t) {
  let n = uu(e);
  return Vp.has(n) || (n = Ge), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function Fp(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const jt = (e) => e * 180 / Math.PI, rs = (e) => {
  const t = jt(Math.atan2(e[1], e[0]));
  return ss(t);
}, Ip = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: rs,
  rotateZ: rs,
  skewX: (e) => jt(Math.atan(e[1])),
  skewY: (e) => jt(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, ss = (e) => (e = e % 360, e < 0 && (e += 360), e), aa = rs, la = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), ca = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), $p = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: la,
  scaleY: ca,
  scale: (e) => (la(e) + ca(e)) / 2,
  rotateX: (e) => ss(jt(Math.atan2(e[6], e[5]))),
  rotateY: (e) => ss(jt(Math.atan2(-e[2], e[0]))),
  rotateZ: aa,
  rotate: aa,
  skewX: (e) => jt(Math.atan(e[4])),
  skewY: (e) => jt(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function os(e) {
  return e.includes("scale") ? 1 : 0;
}
function as(e, t) {
  if (!e || e === "none")
    return os(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = $p, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = Ip, r = a;
  }
  if (!r)
    return os(t);
  const o = i[t], s = r[1].split(",").map(Op);
  return typeof o == "function" ? o(s) : s[o];
}
const du = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return as(n, t);
};
function Op(e) {
  return parseFloat(e.trim());
}
const Mt = [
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
], Nt = /* @__PURE__ */ new Set([...Mt, "pathRotation"]), ua = (e) => e === xn || e === U, Bp = /* @__PURE__ */ new Set(["x", "y", "z"]), jp = Mt.filter((e) => !Bp.has(e));
function zp(e) {
  const t = [];
  return jp.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), o = n.startsWith("scale") ? 1 : 0;
      if (r === o)
        return;
      t.push([n, r]), i.set(o);
    }
  }), t;
}
const _p = /* @__PURE__ */ new Set(["bottom", "right"]);
function da(e, t, n, i, r, o) {
  const s = parseFloat(e);
  if (!isNaN(s))
    return s;
  const { min: a, max: l } = t()[n], u = l - a;
  return o === "border-box" ? u : u - parseFloat(i) - parseFloat(r);
}
const zt = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => da(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => da(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => as(e, "x"),
  y: ({ transform: e }) => as(e, "y")
};
zt.translateX = zt.x;
zt.translateY = zt.y;
const _t = /* @__PURE__ */ new Set();
let ls = !1, cs = !1, us = !1;
function fu() {
  if (cs) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    _t.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), _p.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const o = zp(r);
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
  cs = !1, ls = !1, _t.forEach((e) => e.complete(us)), _t.clear();
}
function hu() {
  _t.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (cs = !0);
  });
}
function Up() {
  us = !0, hu(), fu(), us = !1;
}
function Wp(e, t, n) {
  if (typeof e == "string") {
    if (Gs(e) || Ks(e))
      return parseFloat(e);
    if (!Ge.test(e) && Ge.test(n))
      return oo(t, n);
  }
  return e ?? void 0;
}
class ao {
  constructor(t, n, i, r, o, s = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = o, this.isAsync = s;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (_t.add(this), ls || (ls = !0, oe.read(hu), oe.resolveKeyframes(fu))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const o = r?.get(), s = t[t.length - 1];
      if (o !== void 0)
        t[0] = o;
      else if (i && n) {
        const a = Wp(i.readValue(n, s), n, s);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = s), r && o === void 0 && r.set(t[0]);
    }
    Fp(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), _t.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (_t.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const lo = (e) => e.startsWith("--");
function pu(e, t, n) {
  lo(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const Hp = {};
function mu(e, t) {
  const n = /* @__PURE__ */ Dc(e);
  return () => Hp[t] ?? n();
}
const Gp = /* @__PURE__ */ mu(() => window.ScrollTimeline !== void 0, "scrollTimeline"), gu = /* @__PURE__ */ mu(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), Sn = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, fa = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ Sn([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ Sn([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ Sn([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ Sn([0.33, 1.53, 0.69, 0.99])
};
function xu(e, t) {
  if (e)
    return typeof e == "function" ? gu() ? eu(e, t) : "ease-out" : /* @__PURE__ */ Uc(e) ? Sn(e) : Array.isArray(e) ? e.map((n) => xu(n, t) || fa.easeOut) : fa[e];
}
function qp(e, t, n, { delay: i = 0, duration: r = 300, repeat: o = 0, repeatType: s = "loop", ease: a = "easeOut", times: l } = {}, u = void 0) {
  const d = {
    [t]: n
  };
  l && (d.offset = l);
  const f = xu(a, r);
  Array.isArray(f) && (d.easing = f);
  const h = {
    delay: i,
    duration: r,
    easing: Array.isArray(f) ? "linear" : f,
    fill: "both",
    iterations: o + 1,
    direction: s === "reverse" ? "alternate" : "normal"
  };
  return u && (h.pseudoElement = u), e.animate(d, h);
}
function co(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function Kp({ type: e, ...t }) {
  return co(e) && gu() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class yu extends so {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: o, allowFlatten: s = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!o, this.allowFlatten = s, this.options = t, Ke(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const u = Kp(t);
    this.animation = qp(n, i, r, u, o), u.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !o) {
        const d = Hi(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(d), pu(n, i, d), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, cu(this, t, u);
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
    return /* @__PURE__ */ He(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ He(t);
  }
  get time() {
    return /* @__PURE__ */ He(Number(this.animation.currentTime) || 0);
  }
  set time(t) {
    const n = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ je(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && Gp() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), it) : r(this);
  }
}
const bu = {
  anticipate: $c,
  backInOut: Ic,
  circInOut: Bc
};
function Yp(e) {
  return e in bu;
}
function Xp(e) {
  typeof e.ease == "string" && Yp(e.ease) && (e.ease = bu[e.ease]);
}
const gr = 10;
class Qp extends yu {
  constructor(t) {
    Xp(t), au(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new Pi({
      ...s,
      autoplay: !1
    }), l = Math.max(gr, Re.now() - this.startTime), u = st(0, gr, l - gr), d = a.sample(l).value, { name: f } = this.options;
    o && f && pu(o, f, d), n.setWithVelocity(a.sample(Math.max(0, l - u)).value, d, u), a.stop();
  }
}
const ha = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(Ge.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function Zp(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function Jp(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const o = e[e.length - 1], s = ha(r, t), a = ha(o, t);
  return !s || !a ? (s !== a && qt(!1, `You are trying to animate ${t} from "${r}" to "${o}". "${s ? o : r}" is not an animatable value.`, "value-not-animatable"), !1) : Zp(e) || (n === "spring" || co(n)) && i;
}
function ds(e) {
  e.duration = 0, e.type = "keyframes";
}
const fs = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), em = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function tm(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && em.test(e[t]))
      return !0;
  return !1;
}
const pa = /* @__PURE__ */ new Set([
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
]), nm = /* @__PURE__ */ Dc(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function im(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: o, type: s, keyframes: a } = e;
  if (!n || !(fs.has(n) || pa.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: u, transformTemplate: d } = t.owner.getProps();
  return nm() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (fs.has(n) || pa.has(n) && tm(a)) && (n !== "transform" || !d) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !u && !i && r !== "mirror" && o !== 0 && s !== "inertia";
}
const rm = 40;
class sm extends so {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = Re.now();
    const { keyframes: n, name: i, motionValue: r, element: o } = t, s = t;
    s.autoplay ?? (s.autoplay = !0), s.delay ?? (s.delay = 0), s.type ?? (s.type = "keyframes"), s.repeat ?? (s.repeat = 0), s.repeatDelay ?? (s.repeatDelay = 0), s.repeatType ?? (s.repeatType = "loop");
    const a = o?.KeyframeResolver || ao;
    this.keyframeResolver = new a(n, (l, u, d) => this.onKeyframesResolved(l, u, s, !d), i, r, o), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: o, type: s, velocity: a, delay: l, isHandoff: u, onUpdate: d } = i;
    this.resolvedAt = Re.now();
    let f = !0;
    Jp(t, o, s, a) || (f = !1, (bt.instantAnimations || !l) && d?.(Hi(t, i, n)), t[0] = t[t.length - 1], ds(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > rm ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: p } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      p?.(), this.notifyFinished();
    };
    const m = f && !u && im(i);
    let x;
    if (m) {
      i.element = i.motionValue?.owner?.current;
      try {
        x = new Qp(i);
      } catch {
        x = new Pi(i);
      }
    } else
      x = new Pi(i);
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
    return this._animation || (this.keyframeResolver?.resume(), Up()), this._animation;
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
class om {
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
    return ma(this.animations, "duration");
  }
  get iterationDuration() {
    return ma(this.animations, "iterationDuration");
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
function ma(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class am extends om {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function vu(e, t, n, i = 0, r = 1) {
  const o = Array.from(e).sort((u, d) => u.sortNodePosition(d)).indexOf(t), s = e.size, a = (s - 1) * i;
  return typeof n == "function" ? n(o, s) : r === 1 ? o * i : a - o * i;
}
const ga = 30, lm = (e) => !isNaN(parseFloat(e)), An = {
  current: void 0
};
class Mn {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(t, n = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (i) => {
      const r = Re.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const o of this.dependents)
          o.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = Re.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = lm(this.current));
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
    return process.env.NODE_ENV !== "production" && Wi(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new Ci())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new Ci(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
      this.changeSubscriber === t ? this.changeSubscriber = void 0 : n.change?.remove(t), this.stopIfUnobserved();
    };
  }
  /**
   * If we have no more change listeners by the start
   * of the next frame, stop active animations.
   */
  stopIfUnobserved() {
    oe.read(() => {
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
    return An.current && An.current.push(this), this.current;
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
    const t = Re.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > ga)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, ga);
    return /* @__PURE__ */ Lc(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function wt(e, t) {
  return new Mn(e, t);
}
function wu(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function uo(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? wu(n, e) : n;
}
const cm = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, um = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), dm = {
  type: "keyframes",
  duration: 0.8
}, fm = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, hm = (e, { keyframes: t }) => t.length > 2 ? dm : Nt.has(e) ? e.startsWith("scale") ? um(t[1]) : cm : fm, pm = /* @__PURE__ */ new Set([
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
function mm(e) {
  for (const t in e)
    if (!pm.has(t))
      return !0;
  return !1;
}
const Gi = (e, t, n, i = {}, r, o) => (s) => {
  const a = uo(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: u = 0 } = i;
  u = u - /* @__PURE__ */ je(l);
  const d = {
    keyframes: Array.isArray(n) ? n : [null, n],
    ease: "easeOut",
    velocity: t.getVelocity(),
    ...a,
    delay: -u,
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
  mm(a) || Object.assign(d, hm(e, d)), d.duration && (d.duration = /* @__PURE__ */ je(d.duration)), d.repeatDelay && (d.repeatDelay = /* @__PURE__ */ je(d.repeatDelay)), d.from !== void 0 && (d.keyframes[0] = d.from);
  let f = !1;
  if ((d.type === !1 || d.duration === 0 && !d.repeatDelay) && (ds(d), d.delay === 0 && (f = !0)), (bt.instantAnimations || bt.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (f = !0, ds(d), d.delay = 0), d.allowFlatten = !a.type && !a.ease, f && !o && t.get() !== void 0) {
    const h = Hi(d.keyframes, a);
    if (h !== void 0) {
      oe.update(() => {
        d.onUpdate(h), d.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new Pi(d) : new sm(d);
}, gm = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function xm(e) {
  const t = gm.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const ym = 4;
function ku(e, t, n = 1) {
  Ke(n <= ym, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = xm(e);
  if (!i)
    return;
  const o = window.getComputedStyle(t).getPropertyValue(i);
  if (o) {
    const s = o.trim();
    return Gs(s) ? parseFloat(s) : s;
  }
  return Zs(r) ? ku(r, t, n + 1) : r;
}
function xa(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function fo(e, t, n, i) {
  if (typeof t == "function") {
    const [r, o] = xa(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, o] = xa(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  return t;
}
function Ut(e, t, n) {
  const i = e.getProps();
  return fo(i, t, n !== void 0 ? n : i.custom, e);
}
const ho = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...Mt
]), hs = (e) => Array.isArray(e);
function bm(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, wt(n));
}
function vm(e) {
  return hs(e) ? e[e.length - 1] || 0 : e;
}
function wm(e, t) {
  const n = Ut(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...o } = n || {};
  o = { ...o, ...i };
  for (const s in o) {
    const a = vm(o[s]);
    bm(e, s, a);
  }
}
const Ce = (e) => !!(e && e.getVelocity);
function km(e) {
  return !!(Ce(e) && e.add);
}
function ps(e, t) {
  const n = e.getValue("willChange");
  if (km(n))
    return n.add(t);
  if (!n && bt.WillChange) {
    const i = new bt.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function Kn(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const Nm = "framerAppearId", Nu = "data-" + Kn(Nm);
function Tu(e) {
  return e.props[Nu];
}
const Tm = typeof window < "u";
function Sm({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function Su(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: o, transitionEnd: s, ...a } = t;
  const l = e.getDefaultTransition();
  o = o ? wu(o, l) : l;
  const u = o?.reduceMotion, d = o?.skipAnimations;
  i && (o = i);
  const f = [], h = r && e.animationState && e.animationState.getState()[r], p = o?.path;
  p && p.animateVisualElement(e, a, o, n, f);
  for (const m in a) {
    const x = e.getValue(m, e.latestValues[m] ?? null), v = a[m];
    if (v === void 0 || h && Sm(h, m))
      continue;
    const w = {
      delay: n,
      ...uo(o || {}, m)
    };
    d && (w.skipAnimations = !0);
    const N = x.get();
    if (N !== void 0 && !x.isAnimating() && !Array.isArray(v) && v === N && !w.velocity) {
      oe.update(() => x.set(v));
      continue;
    }
    let k = !1;
    if (Tm && window.MotionHandoffAnimation) {
      const P = Tu(e);
      if (P) {
        const A = window.MotionHandoffAnimation(P, m, oe);
        A !== null && (w.startTime = A, k = !0);
      }
    }
    ps(e, m);
    const S = u ?? e.shouldReduceMotion;
    x.start(Gi(m, x, v, S && ho.has(m) ? { type: !1 } : w, e, k));
    const M = x.animation;
    M && f.push(M);
  }
  if (s) {
    const m = () => oe.update(() => {
      s && wm(e, s);
    });
    f.length ? Promise.all(f).then(m) : m();
  }
  return f;
}
function ms(e, t, n = {}) {
  const i = Ut(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const o = i ? () => Promise.all(Su(e, i, n)) : () => Promise.resolve(), s = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: u = 0, staggerChildren: d, staggerDirection: f } = r;
    return Cm(e, t, l, u, d, f, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, u] = a === "beforeChildren" ? [o, s] : [s, o];
    return l().then(() => u());
  } else
    return Promise.all([o(), s(n.delay)]);
}
function Cm(e, t, n = 0, i = 0, r = 0, o = 1, s) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(ms(l, t, {
      ...s,
      delay: n + (typeof i == "function" ? 0 : i) + vu(e.variantChildren, l, i, r, o)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function Am(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((o) => ms(e, o, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = ms(e, t, n);
  else {
    const r = typeof t == "function" ? Ut(e, t, n.custom) : t;
    i = Promise.all(Su(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const Mm = {
  test: (e) => e === "auto",
  parse: (e) => e
}, Pm = (e) => (t) => t.test(e), Em = [xn, U, dt, gt, Kh, qh, Mm], ya = (e) => Em.find(Pm(e));
function Dm(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || Ks(e) : !0;
}
const Lm = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function Rm(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const o = e[i];
    typeof o == "string" && !Lm.has(o) && ep(o) && (r = e[i]), i++;
  }
  if (r && n)
    for (const o of t)
      e[o] !== r && (e[o] = oo(n, r));
}
class Cu extends ao {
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
      if (typeof f == "string" && (f = f.trim(), Zs(f))) {
        const h = ku(f, n.current);
        h !== void 0 && (t[d] = h), d === t.length - 1 && (this.finalKeyframe = f);
      }
    }
    if (this.resolveNoneKeyframes(), !ho.has(i) || t.length !== 2)
      return;
    const [r, o] = t;
    if (typeof r == "number" && typeof o == "number")
      return;
    const s = ya(r), a = ya(o), l = ea(r), u = ea(o);
    if (l !== u && zt[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (s !== a)
      if (ua(s) && ua(a))
        for (let d = 0; d < t.length; d++) {
          const f = t[d];
          typeof f == "string" && (t[d] = parseFloat(f));
        }
      else zt[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || Dm(t[r])) && i.push(r);
    i.length && Rm(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return zt[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const po = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], mo = [];
function Vm(e) {
  Ke(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), Au(e), mo.unshift(e);
}
function Au(e) {
  Ht(mo, e);
}
function Fm(e) {
  return mo.find((t) => t.test(e));
}
function Mu(e, t, n = {}, i) {
  const r = [], { velocity: o } = n, s = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const u = t[l];
    if (u === void 0)
      continue;
    const d = e(l), f = d.get();
    if (f !== void 0 && !d.isAnimating() && !Array.isArray(u) && u === f && !o) {
      oe.update(() => d.set(u));
      continue;
    }
    d.start(Gi(l, d, u, s && ho.has(l) ? { type: !1 } : n, i)), d.animation && r.push(d.animation);
  }
  const { transitionEnd: a } = t;
  if (a) {
    const l = () => oe.update(() => {
      for (const u in a)
        e(u).set(a[u]);
    });
    r.length ? Promise.all(r).then(l) : l();
  }
  return r;
}
function Pu(e, t, n, i, r) {
  return Mu((o) => {
    let s = e.get(t, o);
    if (!s) {
      let a;
      if (!r) {
        const l = n[o];
        a = Im(l) ?? e.read(t, o, l), Ke(a !== void 0, `"${o}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      s = wt(a, { owner: r }), e(t, { [o]: s });
    }
    return s;
  }, n, i, r);
}
function Im(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function fn(e) {
  return qs(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function yn(e) {
  return qs(e) && "ownerSVGElement" in e;
}
const kt = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function go(e, t, n) {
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
class $m {
  /**
   * @param step - The frameloop step renders are scheduled in. Defaults
   * to `frame.render`. Effects that feed a render loop running in
   * `frame.render` (GPU scenes) should write in `frame.preRender`.
   */
  constructor(t = oe.render) {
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
function xo(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((o, s) => {
    const a = i.get(o) ?? new $m(t);
    i.set(o, a);
    const l = [];
    for (const u in s) {
      const d = s[u], f = e(o, a, u, d);
      l.push(f);
    }
    return () => {
      for (const u of l)
        u();
    };
  }, n, {
    get: (o, s) => i.get(o)?.get(s),
    flush: (o) => i.get(o)?.flush(),
    state: (o) => i.get(o)
  });
}
const Om = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, ba = {};
function Bm(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let o = 0; o < n.length; o++) {
    const s = n[o], a = i[s].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (s.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (ba[s] || (ba[s] = (Om[s] || s) + "(")) + kt(a, is[s]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + kt(r, is.pathRotation) + ")"), t || "none";
}
const jm = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), xr = (e, t) => kt(e.get(t)?.get(), ft[t]), yo = (e, t, n, i) => {
  let r, o;
  if (Nt.has(n)) {
    if (n !== "pathRotation") {
      const s = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, s.includes(n) || (s.push(n), s.sort((a, l) => Mt.indexOf(a) - Mt.indexOf(l)));
    }
    t.get("transform") || (!fn(e) && !t.get("transformBox") && yo(e, t, "transformBox", new Mn("fill-box")), t.set("transform", new Mn("none"), () => {
      e.style.transform = Bm(t);
    })), o = t.get("transform");
  } else jm.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new Mn(""), () => {
    const s = xr(t, "originX") ?? "50%", a = xr(t, "originY") ?? "50%", l = xr(t, "originZ") ?? 0;
    e.style.transformOrigin = `${s} ${a} ${l}`;
  }), o = t.get("transformOrigin")) : lo(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = kt(i.get(), ft[n]);
  };
  return t.set(n, i, r, o);
}, zm = (e) => fn(e) || yn(e), Eu = (e, t) => {
  if (Nt.has(t))
    return du(e, t);
  const n = getComputedStyle(e), i = lo(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, _m = /* @__PURE__ */ xo(yo, {
  test: zm,
  read: Eu
}), Um = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Wm = Mt.length;
function Hm(e, t, n) {
  let i = "", r = !0;
  for (let s = 0; s < Wm; s++) {
    const a = Mt[s], l = e[a];
    if (l === void 0)
      continue;
    let u = !0;
    if (typeof l == "number")
      u = l === (a.startsWith("scale") ? 1 : 0);
    else {
      const d = parseFloat(l);
      u = a.startsWith("scale") ? d === 1 : d === 0;
    }
    if (!u || n) {
      const d = kt(l, ft[a]);
      if (!u) {
        r = !1;
        const f = Um[a] || a;
        i += `${f}(${d}) `;
      }
      n && (t[a] = d);
    }
  }
  const o = e.pathRotation;
  return o && (r = !1, i += `rotate(${kt(o, ft.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function bo(e, t, n) {
  const { style: i, vars: r, transformOrigin: o } = e;
  let s = !1, a = !1;
  for (const l in t) {
    const u = t[l];
    if (Nt.has(l)) {
      s = !0;
      continue;
    } else if (Gc(l)) {
      r[l] = u;
      continue;
    } else {
      const d = kt(u, ft[l]);
      l.startsWith("origin") ? (a = !0, o[l] = d) : i[l] = d;
    }
  }
  if (t.transform || (s || n ? i.transform = Hm(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: u = "50%", originZ: d = 0 } = o;
    i.transformOrigin = `${l} ${u} ${d}`;
  }
}
const Gm = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, qm = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function Km(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const o = r ? Gm : qm;
  e[o.offset] = `${-i}`, e[o.array] = `${t} ${n}`;
}
const vo = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function Du(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: o = 1,
  pathOffset: s = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, u, d) {
  if (bo(e, a, u), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: f, style: h } = e;
  for (const p of vo)
    f[p] !== void 0 && (h[p] = f[p], delete f[p]);
  (h.transform || f.transformOrigin) && (h.transformOrigin = f.transformOrigin ?? "50% 50%", delete f.transformOrigin), h.transform && (h.transformBox = d?.transformBox ?? "fill-box", delete f.transformBox), t !== void 0 && (f.x = t), n !== void 0 && (f.y = n), i !== void 0 && (f.scale = i), r !== void 0 && Km(f, r, o, s, !1);
}
function Ym(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const va = (e, t, n, i, r = n) => {
  const o = Ym(e, r);
  !o && (r.startsWith("data") || r.startsWith("aria")) && (r = Kn(r));
  const s = ft[n] || ft[r], a = o ? () => {
    e[r] = kt(i.get(), ft[n]);
  } : () => {
    const l = kt(i.get(), s);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function Xm(e, t, n, i) {
  return oe.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new Mn("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, o = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${o ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const Qm = (e, t, n, i) => n.startsWith("path") ? Xm(e, t, n, i) : n.startsWith("attr") ? va(e, t, n, i, Lu(n)) : (n in e.style ? yo : va)(e, t, n, i), Zm = (e, t) => Nt.has(t) ? ft[t]?.default || 0 : vo.includes(t) ? Eu(e, t) : (t = Lu(t), e.getAttribute(Kn(t)) ?? e.getAttribute(t) ?? void 0), Jm = /* @__PURE__ */ xo(Qm, {
  test: yn,
  read: Zm
});
function Lu(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function Ru({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function eg({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function tg(e, t) {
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
function yr(e) {
  return e === void 0 || e === 1;
}
function gs({ scale: e, scaleX: t, scaleY: n }) {
  return !yr(e) || !yr(t) || !yr(n);
}
function $t(e) {
  return gs(e) || Vu(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function Vu(e) {
  return wa(e.x) || wa(e.y);
}
function wa(e) {
  return e && e !== "0%";
}
function Ei(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function ka(e, t, n, i, r) {
  return r !== void 0 && (e = Ei(e, r, i)), Ei(e, n, i) + t;
}
function xs(e, t = 0, n = 1, i, r) {
  e.min = ka(e.min, t, n, i, r), e.max = ka(e.max, t, n, i, r);
}
function Fu(e, { x: t, y: n }) {
  xs(e.x, t.translate, t.scale, t.originPoint), xs(e.y, n.translate, n.scale, n.originPoint);
}
const Na = 0.999999999999, Ta = 1.0000000000001;
function ng(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let o, s;
  for (let a = 0; a < r; a++) {
    o = n[a], s = o.projectionDelta;
    const { visualElement: l } = o.options;
    l && l.props.style && l.props.style.display === "contents" || (i && o.options.layoutScroll && o.scroll && o !== o.root && (ct(e.x, -o.scroll.offset.x), ct(e.y, -o.scroll.offset.y)), s && (t.x *= s.x.scale, t.y *= s.y.scale, Fu(e, s)), i && $t(o.latestValues) && mi(e, o.latestValues, o.layout?.layoutBox));
  }
  t.x < Ta && t.x > Na && (t.x = 1), t.y < Ta && t.y > Na && (t.y = 1);
}
function ct(e, t) {
  e.min += t, e.max += t;
}
function Sa(e, t, n, i, r = 0.5) {
  const o = le(e.min, e.max, r);
  xs(e, t, n, o, i);
}
function Ca(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function mi(e, t, n) {
  const i = n ?? e;
  Sa(e.x, Ca(t.x, i.x), t.scaleX, t.scale, t.originX), Sa(e.y, Ca(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function wo(e, t) {
  return Ru(tg(e.getBoundingClientRect(), t));
}
function ig(e, t, n) {
  const i = wo(e, n), { scroll: r } = t;
  return r && (ct(i.x, r.offset.x), ct(i.y, r.offset.y)), i;
}
const rg = {}, sg = (e) => yn(e) ? Jm : _m;
class og {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = Cu;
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
    return wo(this.current);
  }
  getProps() {
    return rg;
  }
}
function ag(e, t, n, i) {
  if (i)
    return Mu((o) => i.getValue(o, null), t, n, i);
  const r = sg(e);
  return Pu(r, e, t, n, new og(r, e));
}
const lg = /* @__PURE__ */ xo((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => qs(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: ko } = /* @__PURE__ */ Wc(queueMicrotask, !1), tt = {
  x: !1,
  y: !1
};
function Iu() {
  return tt.x || tt.y;
}
function cg(e) {
  return e === "x" || e === "y" ? tt[e] ? null : (tt[e] = !0, () => {
    tt[e] = !1;
  }) : tt.x || tt.y ? null : (tt.x = tt.y = !0, () => {
    tt.x = tt.y = !1;
  });
}
function $u(e, t) {
  const n = go(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function ug(e) {
  return !(e.pointerType === "touch" || Iu());
}
function dg(e, t, n = {}) {
  const [i, r, o] = $u(e, n);
  return i.forEach((s) => {
    let a = !1, l = !1, u;
    const d = () => {
      s.removeEventListener("pointerleave", m);
    }, f = (v) => {
      u && (u(v), u = void 0), d();
    }, h = (v) => {
      a = !1, window.removeEventListener("pointerup", h), window.removeEventListener("pointercancel", h), l && (l = !1, f(v));
    }, p = () => {
      a = !0, window.addEventListener("pointerup", h, r), window.addEventListener("pointercancel", h, r);
    }, m = (v) => {
      if (v.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        f(v);
      }
    }, x = (v) => {
      if (!ug(v))
        return;
      l = !1;
      const w = t(s, v);
      typeof w == "function" && (u = w, s.addEventListener("pointerleave", m, r));
    };
    s.addEventListener("pointerenter", x, r), s.addEventListener("pointerdown", p, r);
  }), o;
}
const Ou = (e, t) => t ? e === t ? !0 : Ou(e, t.parentElement) : !1, No = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, fg = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function hg(e) {
  return fg.has(e.tagName) || e.isContentEditable === !0;
}
const pg = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function mg(e) {
  return pg.has(e.tagName) || e.isContentEditable === !0;
}
const gi = /* @__PURE__ */ new WeakSet();
function Aa(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function br(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const gg = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = Aa(() => {
    if (gi.has(n))
      return;
    br(n, "down");
    const r = Aa(() => {
      br(n, "up");
    }), o = () => br(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", o, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function Ma(e) {
  return No(e) && !Iu();
}
const Pa = /* @__PURE__ */ new WeakSet();
function xg(e, t, n = {}) {
  const [i, r, o] = $u(e, n), s = (a) => {
    const l = a.currentTarget;
    if (!Ma(a) || Pa.has(a))
      return;
    gi.add(l), n.stopPropagation && Pa.add(a);
    const u = t(l, a), d = { ...r, capture: !0 }, f = (m, x) => {
      window.removeEventListener("pointerup", h, d), window.removeEventListener("pointercancel", p, d), gi.has(l) && gi.delete(l), Ma(m) && typeof u == "function" && u(m, { success: x });
    }, h = (m) => {
      f(m, l === window || l === document || n.useGlobalTarget || Ou(l, m.target));
    }, p = (m) => {
      f(m, !1);
    };
    window.addEventListener("pointerup", h, d), window.addEventListener("pointercancel", p, d);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", s, r), fn(a) && (a.addEventListener("focus", (u) => gg(u, r)), !hg(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), o;
}
const xi = /* @__PURE__ */ new WeakMap();
let yi;
const Bu = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : yn(i) && "getBBox" in i ? i.getBBox()[t] : i[n], yg = /* @__PURE__ */ Bu("inline", "width", "offsetWidth"), bg = /* @__PURE__ */ Bu("block", "height", "offsetHeight");
function vg({ target: e, borderBoxSize: t }) {
  xi.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return yg(e, t);
      },
      get height() {
        return bg(e, t);
      }
    });
  });
}
function wg(e) {
  e.forEach(vg);
}
function kg() {
  typeof ResizeObserver > "u" || (yi = new ResizeObserver(wg));
}
function Ng(e, t) {
  yi || kg();
  const n = go(e);
  return n.forEach((i) => {
    let r = xi.get(i);
    r || (r = /* @__PURE__ */ new Set(), xi.set(i, r)), r.add(t), yi?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = xi.get(i);
      r?.delete(t), r?.size || yi?.unobserve(i);
    });
  };
}
const bi = /* @__PURE__ */ new Set();
let on;
function Tg() {
  on = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    bi.forEach((t) => t(e));
  }, window.addEventListener("resize", on);
}
function Sg(e) {
  return bi.add(e), on || Tg(), () => {
    bi.delete(e), !bi.size && typeof on == "function" && (window.removeEventListener("resize", on), on = void 0);
  };
}
function Ea(e, t) {
  return typeof e == "function" ? Sg(e) : Ng(e, t);
}
function Cg(e) {
  return yn(e) && e.tagName === "svg";
}
function Ag(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], o = e[2 + n], s = e[3 + n], a = ru(r, o, s);
  return t ? a(i) : a;
}
const Da = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), an = () => ({
  x: Da(),
  y: Da()
}), La = () => ({ min: 0, max: 0 }), Ne = () => ({
  x: La(),
  y: La()
}), ju = /* @__PURE__ */ new WeakMap();
function qi(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function In(e) {
  return typeof e == "string" || Array.isArray(e);
}
const To = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], Di = ["initial", ...To];
function Ki(e) {
  if (qi(e.animate))
    return !0;
  for (let t = 0; t < Di.length; t++)
    if (In(e[Di[t]]))
      return !0;
  return !1;
}
function zu(e) {
  return !!(Ki(e) || e.variants);
}
function Mg(e, t, n) {
  for (const i in t) {
    const r = t[i], o = n[i];
    if (Ce(r))
      e.addValue(i, r);
    else if (Ce(o))
      e.addValue(i, wt(r, { owner: e }));
    else if (o !== r)
      if (e.hasValue(i)) {
        const s = e.getValue(i);
        s.liveStyle === !0 ? s.jump(r) : s.hasAnimated || s.set(r);
      } else {
        const s = e.getStaticValue(i);
        e.addValue(i, wt(s !== void 0 ? s : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const Li = { current: null }, So = { current: !1 }, Pg = typeof window < "u";
function _u() {
  if (So.current = !0, !!Pg)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => Li.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      Li.current = !1;
}
const Ra = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let Ri = {};
function Uu(e) {
  Ri = e;
}
function Eg() {
  return Ri;
}
class Dg {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = ao, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const p = Re.now();
      this.renderScheduledAt < p && (this.renderScheduledAt = p, oe.render(this.render, !1, !0));
    };
    const { latestValues: u, renderState: d } = a;
    this.latestValues = u, this.baseTarget = { ...u }, this.initialValues = n.initial ? { ...u } : {}, this.renderState = d, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = o, this.options = l, this.blockInitialAnimation = !!s, this.isControllingVariants = Ki(n), this.isVariantNode = zu(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: f, ...h } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const p in h) {
      const m = h[p];
      u[p] !== void 0 && Ce(m) && m.set(u[p]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, ju.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (So.current || _u(), this.shouldReduceMotion = Li.current), process.env.NODE_ENV !== "production" && Wi(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), vt(this.notifyUpdate), vt(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && fs.has(t) && this.current instanceof HTMLElement) {
      const { factory: s, keyframes: a, times: l, ease: u, duration: d } = n.accelerate, f = new yu({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: u,
        duration: /* @__PURE__ */ je(d)
      }), h = s(f);
      this.valueSubscriptions.set(t, () => {
        h(), f.cancel();
      });
      return;
    }
    const i = Nt.has(t);
    i && this.onBindTransform && this.onBindTransform();
    const r = n.on("change", (s) => {
      this.latestValues[t] = s, this.props.onUpdate && oe.preRender(this.notifyUpdate), i && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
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
    for (t in Ri) {
      const n = Ri[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : Ne();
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
    for (let i = 0; i < Ra.length; i++) {
      const r = Ra[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const o = "on" + r, s = t[o];
      s && (this.propEventSubscriptions[r] = this.on(r, s));
    }
    this.prevMotionValues = Mg(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = wt(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (Gs(i) || Ks(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !Ge.test(i) && Ge.test(n) && (i = oo(t, n))
    ), this.setBaseTarget(t, Ce(i) ? i.get() : i)), Ce(i) ? i.get() : i;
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
      const o = fo(this.props, n, this.presenceContext?.custom);
      o && (i = o[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !Ce(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new Ci()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    ko.render(this.render);
  }
}
class Wu extends Dg {
  constructor() {
    super(...arguments), this.KeyframeResolver = Cu;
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
    Ce(t) && (this.childSubscription = t.on("change", (n) => {
      this.current && (this.current.textContent = `${n}`);
    }));
  }
}
class Pt {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function Hu(e, { style: t, vars: n }, i, r) {
  const o = e.style;
  let s;
  for (s in t)
    o[s] = t[s];
  r?.applyProjectionStyles(o, i);
  for (s in n)
    o.setProperty(s, n[s]);
}
function Va(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const bn = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (U.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = Va(e, t.target.x), i = Va(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, Lg = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = Ge.parse(e);
    if (r.length > 5)
      return i;
    const o = Ge.createTransformer(e), s = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + s] /= a, r[1 + s] /= l;
    const u = le(a, l, 0.5);
    return typeof r[2 + s] == "number" && (r[2 + s] /= u), typeof r[3 + s] == "number" && (r[3 + s] /= u), o(r);
  }
}, ys = {
  borderRadius: {
    ...bn,
    applyTo: [...po]
  },
  borderTopLeftRadius: bn,
  borderTopRightRadius: bn,
  borderBottomLeftRadius: bn,
  borderBottomRightRadius: bn,
  boxShadow: Lg
};
function Gu(e, { layout: t, layoutId: n }) {
  return Nt.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!ys[e] || e === "opacity");
}
function Co(e, t, n) {
  const i = e.style, r = t?.style, o = {};
  if (!i)
    return o;
  for (const s in i)
    (Ce(i[s]) || r && Ce(r[s]) || Gu(s, e) || n?.getValue(s)?.liveStyle !== void 0) && (o[s] = i[s]);
  return o;
}
function Rg(e) {
  return window.getComputedStyle(e);
}
class Vg extends Wu {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = Hu;
  }
  mount(t) {
    Ke(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (Nt.has(n))
      return this.projection?.isProjecting ? os(n) : du(t, n);
    {
      const i = Rg(t), r = (Gc(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return wo(t, n);
  }
  build(t, n, i) {
    bo(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Co(t, n, i);
  }
}
const qu = /* @__PURE__ */ new Set([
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
]), Ku = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function Fg(e, t, n, i) {
  Hu(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(qu.has(r) ? r : Kn(r), t.attrs[r]);
}
function Yu(e, t, n) {
  const i = Co(e, t, n);
  for (const r in e)
    if (Ce(e[r]) || Ce(t[r])) {
      const o = Mt.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[o] = e[r];
    }
  return i;
}
class Ig extends Wu {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = Ne;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (Nt.has(n)) {
      const i = uu(n);
      return i && i.default || 0;
    }
    if (vo.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = qu.has(n) ? n : Kn(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Yu(t, n, i);
  }
  build(t, n, i) {
    Du(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    Fg(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = Ku(t.tagName), super.mount(t);
  }
}
const $g = Di.length;
function Xu(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? Xu(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < $g; n++) {
    const i = Di[n], r = e.props[i];
    (In(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function Qu(e, t) {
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
const Og = [...To].reverse(), Bg = To.length;
function jg(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => Am(e, n, i)));
}
function zg(e) {
  let t = jg(e), n = Fa(), i = !0, r = !1;
  const o = (u) => (d, f) => {
    const h = Ut(e, f, u === "exit" ? e.presenceContext?.custom : void 0);
    if (h) {
      const { transition: p, transitionEnd: m, ...x } = h;
      d = { ...d, ...x, ...m };
    }
    return d;
  };
  function s(u) {
    t = u(e);
  }
  function a(u) {
    const { props: d } = e, f = Xu(e.parent) || {}, h = [], p = /* @__PURE__ */ new Set();
    let m = {}, x = 1 / 0;
    for (let w = 0; w < Bg; w++) {
      const N = Og[w], k = n[N], S = d[N] !== void 0 ? d[N] : f[N], M = In(S), P = N === u ? k.isActive : null;
      P === !1 && (x = w);
      let A = S === f[N] && S !== d[N] && M;
      if (A && (i || r) && e.manuallyAnimateOnMount && (A = !1), k.protectedKeys = { ...m }, // If it isn't active and hasn't *just* been set as inactive
      !k.isActive && P === null || // If we didn't and don't have any defined prop for this animation type
      !S && !k.prevProp || // Or if the prop doesn't define an animation
      qi(S) || typeof S == "boolean")
        continue;
      if (N === "exit" && k.isActive && P !== !0) {
        k.prevResolvedValues && (m = {
          ...m,
          ...k.prevResolvedValues
        });
        continue;
      }
      const C = _g(k.prevProp, S);
      let L = C || // If we're making this variant active, we want to always make it active
      N === u && k.isActive && !A && M || // If we removed a higher-priority variant (i is in reverse order)
      w > x && M, y = !1;
      const O = Array.isArray(S) ? S : [S];
      let W = O.reduce(o(N), {});
      P === !1 && (W = {});
      const { prevResolvedValues: $ = {} } = k, J = {
        ...$,
        ...W
      }, z = (G) => {
        L = !0, p.has(G) && (y = !0, p.delete(G)), k.needsAnimating[G] = !0;
        const F = e.getValue(G);
        F && (F.liveStyle = !1);
      };
      for (const G in J) {
        const F = W[G], K = $[G];
        if (m.hasOwnProperty(G))
          continue;
        let ie = !1;
        hs(F) && hs(K) ? ie = !Qu(F, K) || C : ie = F !== K, ie ? F != null ? z(G) : p.add(G) : F !== void 0 && p.has(G) ? z(G) : k.protectedKeys[G] = !0;
      }
      k.prevProp = S, k.prevResolvedValues = W, k.isActive && (m = { ...m, ...W }), (i || r) && e.blockInitialAnimation && (L = !1);
      const se = A && C;
      L && (!se || y) && h.push(...O.map((G) => {
        const F = { type: N };
        if (typeof G == "string" && (i || r) && !se && e.manuallyAnimateOnMount && e.parent) {
          const { parent: K } = e, ie = Ut(K, G);
          if (K.enteringChildren && ie) {
            const { delayChildren: me } = ie.transition || {};
            F.delay = vu(K.enteringChildren, e, me);
          }
        }
        return {
          animation: G,
          options: F
        };
      }));
    }
    if (p.size) {
      const w = {};
      if (typeof d.initial != "boolean") {
        const N = Ut(e, Array.isArray(d.initial) ? d.initial[0] : d.initial);
        N && N.transition && (w.transition = N.transition);
      }
      p.forEach((N) => {
        const k = e.getBaseTarget(N), S = e.getValue(N);
        S && (S.liveStyle = !0), w[N] = k ?? null;
      }), h.push({ animation: w });
    }
    let v = !!h.length;
    return i && (d.initial === !1 || d.initial === d.animate) && !e.manuallyAnimateOnMount && (v = !1), i = !1, r = !1, v ? t(h) : Promise.resolve();
  }
  function l(u, d) {
    if (n[u].isActive === d)
      return Promise.resolve();
    e.variantChildren?.forEach((h) => h.animationState?.setActive(u, d)), n[u].isActive = d;
    const f = a(u);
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
      n = Fa(), r = !0;
    }
  };
}
function _g(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !Qu(t, e) : !1;
}
function Lt(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function Fa() {
  return {
    animate: Lt(!0),
    whileInView: Lt(),
    whileHover: Lt(),
    whileTap: Lt(),
    whileDrag: Lt(),
    whileFocus: Lt(),
    exit: Lt()
  };
}
function bs(e, t) {
  e.min = t.min, e.max = t.max;
}
function et(e, t) {
  bs(e.x, t.x), bs(e.y, t.y);
}
function Ia(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const Zu = 1e-4, Ug = 1 - Zu, Wg = 1 + Zu, Ju = 0.01, Hg = 0 - Ju, Gg = 0 + Ju;
function Ie(e) {
  return e.max - e.min;
}
function qg(e, t, n) {
  return Math.abs(e - t) <= n;
}
function $a(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = le(t.min, t.max, e.origin), e.scale = Ie(n) / Ie(t), e.translate = le(n.min, n.max, e.origin) - e.originPoint, (e.scale >= Ug && e.scale <= Wg || isNaN(e.scale)) && (e.scale = 1), (e.translate >= Hg && e.translate <= Gg || isNaN(e.translate)) && (e.translate = 0);
}
function Pn(e, t, n, i) {
  $a(e.x, t.x, n.x, i ? i.originX : void 0), $a(e.y, t.y, n.y, i ? i.originY : void 0);
}
function Oa(e, t, n, i = 0) {
  const r = i ? le(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + Ie(t);
}
function Kg(e, t, n, i) {
  Oa(e.x, t.x, n.x, i?.x), Oa(e.y, t.y, n.y, i?.y);
}
function Ba(e, t, n, i = 0) {
  const r = i ? le(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + Ie(t);
}
function Vi(e, t, n, i) {
  Ba(e.x, t.x, n.x, i?.x), Ba(e.y, t.y, n.y, i?.y);
}
function ja(e, t, n, i, r) {
  return e -= t, e = Ei(e, 1 / n, i), r !== void 0 && (e = Ei(e, 1 / r, i)), e;
}
function Yg(e, t = 0, n = 1, i = 0.5, r, o = e, s = e) {
  if (dt.test(t) && (t = parseFloat(t), t = le(s.min, s.max, t / 100) - s.min), typeof t != "number")
    return;
  let a = le(o.min, o.max, i);
  e === o && (a -= t), e.min = ja(e.min, t, n, a, r), e.max = ja(e.max, t, n, a, r);
}
function za(e, t, [n, i, r], o, s) {
  Yg(e, t[n], t[i], t[r], t.scale, o, s);
}
const Xg = ["x", "scaleX", "originX"], Qg = ["y", "scaleY", "originY"];
function _a(e, t, n, i) {
  za(e.x, t, Xg, n ? n.x : void 0, i ? i.x : void 0), za(e.y, t, Qg, n ? n.y : void 0, i ? i.y : void 0);
}
function Ua(e) {
  return e.translate === 0 && e.scale === 1;
}
function ed(e) {
  return Ua(e.x) && Ua(e.y);
}
function Wa(e, t) {
  return e.min === t.min && e.max === t.max;
}
function Zg(e, t) {
  return Wa(e.x, t.x) && Wa(e.y, t.y);
}
function Ha(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function td(e, t) {
  return Ha(e.x, t.x) && Ha(e.y, t.y);
}
function Ga(e) {
  return Ie(e.x) / Ie(e.y);
}
function qa(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function lt(e) {
  return [e("x"), e("y")];
}
function Jg(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, o = e.y.translate / t.y, s = n?.z || 0;
  if ((r || o || s) && (i = `translate3d(${r}px, ${o}px, ${s}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: u, rotate: d, pathRotation: f, rotateX: h, rotateY: p, skewX: m, skewY: x } = n;
    u && (i = `perspective(${u}px) ${i}`), d && (i += `rotate(${d}deg) `), f && (i += `rotate(${f}deg) `), h && (i += `rotateX(${h}deg) `), p && (i += `rotateY(${p}deg) `), m && (i += `skewX(${m}deg) `), x && (i += `skewY(${x}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const e0 = po.length, Ka = (e) => typeof e == "string" ? parseFloat(e) : e, Ya = (e) => typeof e == "number" || U.test(e);
function t0(e, t, n, i, r, o) {
  r ? (e.opacity = le(0, n.opacity ?? 1, n0(i)), e.opacityExit = le(t.opacity ?? 1, 0, i0(i))) : o && (e.opacity = le(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let s = 0; s < e0; s++) {
    const a = po[s];
    let l = Xa(t, a), u = Xa(n, a);
    if (l === void 0 && u === void 0)
      continue;
    l || (l = 0), u || (u = 0), l === 0 || u === 0 || Ya(l) === Ya(u) ? (e[a] = Math.max(le(Ka(l), Ka(u), i), 0), (dt.test(u) || dt.test(l)) && (e[a] += "%")) : e[a] = u;
  }
  (t.rotate || n.rotate) && (e.rotate = le(t.rotate || 0, n.rotate || 0, i));
}
function Xa(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const n0 = /* @__PURE__ */ nd(0, 0.5, Oc), i0 = /* @__PURE__ */ nd(0.5, 0.95, it);
function nd(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ pn(e, t, i));
}
function id(e, t, n) {
  const i = Ce(e) ? e : wt(e);
  return i.start(Gi("", i, t, n)), i.animation;
}
function $n(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const r0 = (e, t) => e.depth - t.depth;
class s0 {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    Hs(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    Ht(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(r0), this.isDirty = !1, this.children.forEach(t);
  }
}
function o0(e, t) {
  const n = Re.now(), i = ({ timestamp: r }) => {
    const o = r - n;
    o >= t && (vt(i), e(o - t));
  };
  return oe.setup(i, !0), () => vt(i);
}
function vi(e) {
  return Ce(e) ? e.get() : e;
}
class a0 {
  constructor() {
    this.members = [];
  }
  add(t) {
    Hs(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (Ht(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (Ht(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const wi = {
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
}, vr = ["", "X", "Y", "Z"], l0 = 1e3;
let c0 = 0;
function wr(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function rd(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = Tu(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: o } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", oe, !(r || o));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && rd(i);
}
function sd({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(s = {}, a = t?.()) {
      this.id = c0++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(f0), this.nodes.forEach(y0), this.nodes.forEach(b0), this.nodes.forEach(h0);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = s, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new s0());
    }
    addEventListener(s, a) {
      return this.eventHandlers.has(s) || this.eventHandlers.set(s, new Ci()), this.eventHandlers.get(s).add(a);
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
      this.isSVG = yn(s) && !Cg(s), this.instance = s;
      const { layoutId: a, layout: l, visualElement: u } = this.options;
      if (u && !u.current && u.mount(s), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let d, f = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        oe.read(() => {
          f = window.innerWidth;
        }), e(s, () => {
          const p = window.innerWidth;
          p !== f && (f = p, this.root.updateBlockedByResize = !0, d && d(), d = o0(h, 250), wi.hasAnimatedSinceResize && (wi.hasAnimatedSinceResize = !1, this.nodes.forEach(Ja)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && u && (a || l) && this.addEventListener("didUpdate", ({ delta: d, hasLayoutChanged: f, hasRelativeLayoutChanged: h, layout: p }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const m = this.options.transition || u.getDefaultTransition() || T0, { onLayoutAnimationStart: x, onLayoutAnimationComplete: v } = u.getProps(), w = !this.targetLayout || !td(this.targetLayout, p), N = !f && h;
        if (this.options.layoutRoot || this.resumeFrom || N || f && (w || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const k = {
            ...uo(m, "layout"),
            onPlay: x,
            onComplete: v
          };
          (u.shouldReduceMotion || this.options.layoutRoot) && (k.delay = 0, k.type = !1), this.startAnimation(k), this.setAnimationOrigin(d, N, k.path);
        } else
          f || Ja(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = p;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const s = this.getStack();
      s && s.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), vt(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(v0), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && rd(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
        return;
      this.isLayoutDirty = !0;
      for (let d = 0; d < this.path.length; d++) {
        const f = this.path[d];
        f.shouldResetTransform = !0, (typeof f.latestValues.x == "string" || typeof f.latestValues.y == "string") && (f.isLayoutDirty = !0), f.updateScroll("snapshot"), f.options.layoutRoot && f.willUpdate(!1);
      }
      const { layoutId: a, layout: l } = this.options;
      if (a === void 0 && !l)
        return;
      const u = this.getTransformTemplate();
      this.prevTransformTemplateValue = u ? u(this.latestValues, "") : void 0, this.updateSnapshot(), s && this.notifyListeners("willUpdate");
    }
    update() {
      if (this.updateScheduled = !1, this.isUpdateBlocked()) {
        const l = this.updateBlockedByResize;
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(m0), this.nodes.forEach(Qa);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Za);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(g0), this.nodes.forEach(x0), this.nodes.forEach(u0), this.nodes.forEach(d0)) : this.nodes.forEach(Za), this.clearAllSnapshots();
      const a = Re.now();
      Te.delta = st(0, 1e3 / 60, a - Te.timestamp), Te.timestamp = a, Te.isProcessing = !0, dr.update.process(Te), dr.preRender.process(Te), dr.render.process(Te), Te.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, ko.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(p0), this.sharedNodes.forEach(w0);
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, oe.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      oe.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    /**
     * Update measurements
     */
    updateSnapshot() {
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !Ie(this.snapshot.measuredBox.x) && !Ie(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const s = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = Ne()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const s = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !ed(this.projectionDelta), l = this.getTransformTemplate(), u = l ? l(this.latestValues, "") : void 0, d = u !== this.prevTransformTemplateValue;
      s && this.instance && (a || $t(this.latestValues) || d) && (r(this.instance, u), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(s = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return s && (l = this.removeTransform(l)), S0(l), {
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
        return Ne();
      const a = s.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(C0))) {
        const { scroll: u } = this.root;
        u && (ct(a.x, u.offset.x), ct(a.y, u.offset.y));
      }
      return a;
    }
    removeElementScroll(s) {
      const a = Ne();
      if (et(a, s), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const u = this.path[l], { scroll: d, options: f } = u;
        u !== this.root && d && f.layoutScroll && (d.wasRoot && et(a, s), ct(a.x, d.offset.x), ct(a.y, d.offset.y));
      }
      return a;
    }
    applyTransform(s, a = !1, l) {
      const u = l || Ne();
      et(u, s);
      for (let d = 0; d < this.path.length; d++) {
        const f = this.path[d];
        !a && f.options.layoutScroll && f.scroll && f !== f.root && (ct(u.x, -f.scroll.offset.x), ct(u.y, -f.scroll.offset.y)), $t(f.latestValues) && mi(u, f.latestValues, f.layout?.layoutBox);
      }
      return $t(this.latestValues) && mi(u, this.latestValues, this.layout?.layoutBox), u;
    }
    removeTransform(s) {
      const a = Ne();
      et(a, s);
      for (let l = 0; l < this.path.length; l++) {
        const u = this.path[l];
        if (!$t(u.latestValues))
          continue;
        let d;
        u.instance && (gs(u.latestValues) && u.updateSnapshot(), d = Ne(), et(d, u.measurePageBox())), _a(a, u.latestValues, u.snapshot?.layoutBox, d);
      }
      return $t(this.latestValues) && _a(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== Te.timestamp && this.relativeParent.resolveTargetDelta(!0);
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
      this.resolvedRelativeTargetAt = Te.timestamp;
      const h = this.getClosestProjectingParent();
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = Ne(), this.targetWithTransforms = Ne()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), Kg(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : et(this.target, this.layout.layoutBox), Fu(this.target, this.targetDelta)) : et(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || gs(this.parent.latestValues) || Vu(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(s, a, l) {
      this.relativeParent = s, this.linkedParentVersion = s.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = Ne(), this.relativeTargetOrigin = Ne(), Vi(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), et(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const s = this.getLead(), a = !!this.resumingFrom || this !== s;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === Te.timestamp && (l = !1), l)
        return;
      const { layout: u, layoutId: d } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(u || d))
        return;
      et(this.layoutCorrected, this.layout.layoutBox);
      const f = this.treeScale.x, h = this.treeScale.y;
      ng(this.layoutCorrected, this.treeScale, this.path, a), s.layout && !s.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (s.target = s.layout.layoutBox, s.targetWithTransforms = Ne());
      const { target: p } = s;
      if (!p) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (Ia(this.prevProjectionDelta.x, this.projectionDelta.x), Ia(this.prevProjectionDelta.y, this.projectionDelta.y)), Pn(this.projectionDelta, this.layoutCorrected, p, this.latestValues), (this.treeScale.x !== f || this.treeScale.y !== h || !qa(this.projectionDelta.x, this.prevProjectionDelta.x) || !qa(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", p));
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
      this.prevProjectionDelta = an(), this.projectionDelta = an(), this.projectionDeltaWithTransform = an();
    }
    setAnimationOrigin(s, a = !1, l) {
      const u = this.snapshot, d = u ? u.latestValues : {}, f = { ...this.latestValues }, h = an();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const p = Ne(), m = u ? u.source : void 0, x = this.layout ? this.layout.source : void 0, v = m !== x, w = this.getStack(), N = !w || w.members.length <= 1, k = !!(v && !N && this.options.crossfade === !0 && !this.path.some(N0));
      this.animationProgress = 0;
      let S;
      const M = l?.interpolateProjection(s);
      this.mixTargetDelta = (P) => {
        const A = P / 1e3, C = M?.(A);
        C ? (h.x.translate = C.x, h.x.scale = le(s.x.scale, 1, A), h.x.origin = s.x.origin, h.x.originPoint = s.x.originPoint, h.y.translate = C.y, h.y.scale = le(s.y.scale, 1, A), h.y.origin = s.y.origin, h.y.originPoint = s.y.originPoint) : (el(h.x, s.x, A), el(h.y, s.y, A)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (Vi(p, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), k0(this.relativeTarget, this.relativeTargetOrigin, p, A), S && Zg(this.relativeTarget, S) && (this.isProjectionDirty = !1), S || (S = Ne()), et(S, this.relativeTarget)), v && (this.animationValues = f, t0(f, d, this.latestValues, A, k, N)), C && C.rotate !== void 0 && (this.animationValues || (this.animationValues = f), this.animationValues.pathRotation = C.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = A;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(s) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (vt(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = oe.update(() => {
        wi.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = wt(0)), this.motionValue.jump(0, !1), this.currentAnimation = id(this.motionValue, [0, 1e3], {
          ...s,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), s.onUpdate && s.onUpdate(a);
          },
          onComplete: () => {
            s.onComplete && s.onComplete(), this.completeAnimation();
          }
        }), Mp(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const s = this.getStack();
      s && s.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(l0), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const s = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: u } = s;
      let { target: d } = s;
      if (!(!a || !d || !l)) {
        if (this !== s && this.layout && l && od(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          d = this.target || Ne();
          const f = Ie(this.layout.layoutBox.x);
          d.x.min = s.target.x.min, d.x.max = d.x.min + f;
          const h = Ie(this.layout.layoutBox.y);
          d.y.min = s.target.y.min, d.y.max = d.y.min + h;
        }
        et(a, d), mi(a, u), Pn(this.projectionDeltaWithTransform, this.layoutCorrected, a, u);
      }
    }
    registerSharedNode(s, a) {
      this.sharedNodes.has(s) || this.sharedNodes.set(s, new a0()), this.sharedNodes.get(s).add(a);
      const u = a.options.initialPromotionConfig;
      a.promote({
        transition: u ? u.transition : void 0,
        preserveFollowOpacity: u && u.shouldPreserveFollowOpacity ? u.shouldPreserveFollowOpacity(a) : void 0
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
      const u = this.getStack();
      u && u.promote(this, l), s && (this.projectionDelta = void 0, this.needsReset = !0), a && this.setOptions({ transition: a });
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
      const u = {};
      l.z && wr("z", s, u, this.animationValues);
      for (let d = 0; d < vr.length; d++)
        wr(`rotate${vr[d]}`, s, u, this.animationValues), wr(`skew${vr[d]}`, s, u, this.animationValues);
      s.render();
      for (const d in u)
        s.setStaticValue(d, u[d]), this.animationValues && (this.animationValues[d] = u[d]);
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
        this.needsReset = !1, s.visibility = "", s.opacity = "", s.pointerEvents = vi(a?.pointerEvents) || "", s.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const u = this.getLead();
      if (!this.projectionDelta || !this.layout || !u.target) {
        this.options.layoutId && (s.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, s.pointerEvents = vi(a?.pointerEvents) || ""), this.hasProjected && !$t(this.latestValues) && (s.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      s.visibility = "";
      const d = u.animationValues || u.latestValues;
      this.applyTransformsToTarget();
      let f = Jg(this.projectionDeltaWithTransform, this.treeScale, d);
      l && (f = l(d, f)), s.transform = f;
      const { x: h, y: p } = this.projectionDelta;
      s.transformOrigin = `${h.origin * 100}% ${p.origin * 100}% 0`, u.animationValues ? s.opacity = u === this ? d.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : d.opacityExit : s.opacity = u === this ? d.opacity !== void 0 ? d.opacity : "" : d.opacityExit !== void 0 ? d.opacityExit : 0;
      for (const m in ys) {
        if (d[m] === void 0)
          continue;
        const { correct: x, applyTo: v, isCSSVariable: w } = ys[m], N = f === "none" ? d[m] : x(d[m], u);
        if (v) {
          const k = v.length;
          for (let S = 0; S < k; S++)
            s[v[S]] = N;
        } else
          w ? this.options.visualElement.renderState.vars[m] = N : s[m] = N;
      }
      this.options.layoutId && (s.pointerEvents = u === this ? vi(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((s) => s.currentAnimation?.stop()), this.root.nodes.forEach(Qa), this.root.sharedNodes.clear();
    }
  };
}
function u0(e) {
  e.updateLayout();
}
function d0(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, o = t.source !== e.layout.source;
    if (r === "size")
      lt((d) => {
        const f = o ? t.measuredBox[d] : t.layoutBox[d], h = Ie(f);
        f.min = n[d].min, f.max = f.min + h;
      });
    else if (r === "x" || r === "y") {
      const d = r === "x" ? "y" : "x";
      bs(o ? t.measuredBox[d] : t.layoutBox[d], n[d]);
    } else od(r, t.layoutBox, n) && lt((d) => {
      const f = o ? t.measuredBox[d] : t.layoutBox[d], h = Ie(n[d]);
      f.max = f.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[d].max = e.relativeTarget[d].min + h);
    });
    const s = an();
    Pn(s, n, t.layoutBox);
    const a = an();
    o ? Pn(a, e.applyTransform(i, !0), t.measuredBox) : Pn(a, n, t.layoutBox);
    const l = !ed(s);
    let u = !1;
    if (!e.resumeFrom) {
      const d = e.getClosestProjectingParent();
      if (d && !d.resumeFrom) {
        const { snapshot: f, layout: h } = d;
        if (f && h) {
          const p = e.options.layoutAnchor || void 0, m = Ne();
          Vi(m, t.layoutBox, f.layoutBox, p);
          const x = Ne();
          Vi(x, n, h.layoutBox, p), td(m, x) || (u = !0), d.options.layoutRoot && (e.relativeTarget = x, e.relativeTargetOrigin = m, e.relativeParent = d);
        }
      }
    }
    e.notifyListeners("didUpdate", {
      layout: n,
      snapshot: t,
      delta: a,
      layoutDelta: s,
      hasLayoutChanged: l,
      hasRelativeLayoutChanged: u
    });
  } else if (e.isLead()) {
    const { onExitComplete: n } = e.options;
    n && n();
  }
  e.options.transition = void 0;
}
function f0(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function h0(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function p0(e) {
  e.clearSnapshot();
}
function Qa(e) {
  e.clearMeasurements();
}
function m0(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function Za(e) {
  e.isLayoutDirty = !1;
}
function g0(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function x0(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function Ja(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function y0(e) {
  e.resolveTargetDelta();
}
function b0(e) {
  e.calcProjection();
}
function v0(e) {
  e.resetSkewAndRotation();
}
function w0(e) {
  e.removeLeadSnapshot();
}
function el(e, t, n) {
  e.translate = le(t.translate, 0, n), e.scale = le(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function tl(e, t, n, i) {
  e.min = le(t.min, n.min, i), e.max = le(t.max, n.max, i);
}
function k0(e, t, n, i) {
  tl(e.x, t.x, n.x, i), tl(e.y, t.y, n.y, i);
}
function N0(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const T0 = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, nl = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), il = nl("applewebkit/") && !nl("chrome/") ? Math.round : it;
function rl(e) {
  e.min = il(e.min), e.max = il(e.max);
}
function S0(e) {
  rl(e.x), rl(e.y);
}
function od(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !qg(Ga(t), Ga(n), 0.2);
}
function C0(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const A0 = sd({
  attachResizeListener: (e, t) => $n(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), kr = {
  current: void 0
}, ad = sd({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!kr.current) {
      const e = new A0({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), kr.current = e;
    }
    return kr.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), Yi = gn({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function sl(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function M0(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const o = sl(r, t);
      return !n && typeof o == "function" && (n = !0), o;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const o = i[r];
          typeof o == "function" ? o() : sl(e[r], null);
        }
      };
  };
}
function P0(...e) {
  return zi.useCallback(M0(...e), e);
}
class E0 extends zi.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (fn(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = fn(i) && i.offsetWidth || 0, o = fn(i) && i.offsetHeight || 0, s = getComputedStyle(n), a = this.props.sizeRef.current;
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
function D0({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: o }) {
  const s = Ye(), a = R(null), l = R({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: u } = Ae(Yi), d = o !== !1 ? e.props?.ref ?? e?.ref : void 0, f = P0(a, d);
  return Vs(() => {
    const { width: h, height: p, top: m, left: x, right: v, bottom: w, direction: N } = l.current;
    if (t || o === !1 || !a.current || !h || !p)
      return;
    const k = N === "rtl", S = n === "left" ? k ? `right: ${v}` : `left: ${x}` : k ? `left: ${x}` : `right: ${v}`, M = i === "bottom" ? `bottom: ${w}` : `top: ${m}`;
    a.current.dataset.motionPopId = s;
    const P = document.createElement("style");
    u && (P.nonce = u);
    const A = r ?? document.head;
    return A.appendChild(P), P.sheet && P.sheet.insertRule(`
          [data-motion-pop-id="${s}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${p}px !important;
            ${S}px !important;
            ${M}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), A.contains(P) && A.removeChild(P);
    };
  }, [t]), c(E0, { isPresent: t, childRef: a, sizeRef: l, pop: o, children: o === !1 ? e : zi.cloneElement(e, { ref: f }) });
}
const L0 = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: o, mode: s, anchorX: a, anchorY: l, root: u }) => {
  const d = Un(R0), f = Ye(), h = R(n), p = R(i);
  Ln(() => {
    h.current = n, p.current = i;
  });
  let m = !0, x = be(() => (m = !1, {
    id: f,
    initial: t,
    isPresent: n,
    custom: r,
    onExitComplete: (v) => {
      d.set(v, !0);
      for (const w of d.values())
        if (!w)
          return;
      i && i();
    },
    register: (v) => (d.set(v, !1), () => {
      d.delete(v), !h.current && !d.size && p.current?.();
    })
  }), [n, d, i]);
  return o && m && (x = { ...x }), be(() => {
    d.forEach((v, w) => d.set(w, !1));
  }, [n]), zi.useEffect(() => {
    !n && !d.size && i && i();
  }, [n]), e = c(D0, { pop: s === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: u, children: e }), c(Wn.Provider, { value: x, children: e });
};
function R0() {
  return /* @__PURE__ */ new Map();
}
function ld(e = !0) {
  const t = Ae(Wn);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, o = Ye();
  j(() => {
    if (e)
      return r(o);
  }, [e]);
  const s = de(() => e && i && i(o), [o, i, e]);
  return !n && i ? [!1, s] : [!0];
}
function V0() {
  return F0(Ae(Wn));
}
function F0(e) {
  return e === null ? !0 : e.isPresent;
}
const ii = (e) => e.key || "";
function ol(e) {
  const t = [];
  return jf.forEach(e, (n) => {
    zf(n) && t.push(n);
  }), t;
}
const Me = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: o = "sync", propagate: s = !1, anchorX: a = "left", anchorY: l = "top", root: u }) => {
  const [d, f] = ld(s), h = be(() => ol(e), [e]), p = s && !d ? [] : h.map(ii), m = R(!0), x = R(h), v = Un(() => /* @__PURE__ */ new Map()), w = R(/* @__PURE__ */ new Set()), [N, k] = V(h), [S, M] = V(h);
  Ln(() => {
    s && !d && !S.length && f?.();
  }, [d, s, S.length, f]), Ln(() => {
    m.current = !1, x.current = h;
    for (let C = 0; C < S.length; C++) {
      const L = ii(S[C]);
      p.includes(L) ? (v.delete(L), w.current.delete(L)) : v.get(L) !== !0 && v.set(L, !1);
    }
  }, [S, p.length, p.join("-")]);
  const P = [];
  if (h !== N) {
    let C = [...h], L = 0;
    for (const y of S) {
      const O = p.indexOf(ii(y));
      O === -1 ? (C.splice(L++, 0, y), P.push(y)) : L = O + P.length + 1;
    }
    return o === "wait" && P.length && (C = P), M(ol(C)), k(h), null;
  }
  process.env.NODE_ENV !== "production" && o === "wait" && S.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: A } = Ae(Ws);
  return c(Y, { children: S.map((C) => {
    const L = ii(C), y = s && !d ? !1 : h === S || p.includes(L), O = () => {
      if (w.current.has(L))
        return;
      if (v.has(L))
        w.current.add(L), v.set(L, !0);
      else
        return;
      let W = !0;
      v.forEach(($) => {
        $ || (W = !1);
      }), W && (A?.(), M(x.current), s && f?.(), i && i());
    };
    return c(L0, { isPresent: y, initial: !m.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: o, root: u, onExitComplete: y ? void 0 : O, anchorX: a, anchorY: l, children: C }, L);
  }) });
}, cd = gn({ strict: !1 }), al = {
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
let ll = !1;
function I0() {
  if (ll)
    return;
  const e = {};
  for (const t in al)
    e[t] = {
      isEnabled: (n) => al[t].some((i) => !!n[i])
    };
  Uu(e), ll = !0;
}
function ud() {
  return I0(), Eg();
}
function $0(e) {
  const t = ud();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  Uu(t);
}
const Xi = /* @__PURE__ */ gn({});
function O0(e, t) {
  if (Ki(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || In(n) ? n : void 0,
      animate: In(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function B0(e) {
  const { initial: t, animate: n } = O0(e, Ae(Xi));
  return be(() => ({ initial: t, animate: n }), [cl(t), cl(n)]);
}
function cl(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const Ao = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function dd(e, t, n) {
  for (const i in t)
    !Ce(t[i]) && !Gu(i, n) && (e[i] = t[i]);
}
function j0({ transformTemplate: e }, t) {
  return be(() => {
    const n = Ao();
    return bo(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function z0(e, t) {
  const n = e.style || {}, i = {};
  return dd(i, n, e), Object.assign(i, j0(e, t)), i;
}
function _0(e, t) {
  const n = {}, i = z0(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const fd = () => ({
  ...Ao(),
  attrs: {}
});
function U0(e, t, n, i) {
  const r = be(() => {
    const o = fd();
    return Du(o, t, Ku(i), e.transformTemplate, e.style), {
      ...o.attrs,
      style: { ...o.style }
    };
  }, [t]);
  if (e.style) {
    const o = {};
    dd(o, e.style, e), r.style = { ...o, ...r.style };
  }
  return r;
}
const W0 = /* @__PURE__ */ new Set([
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
function Fi(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || W0.has(e);
}
function H0(e, t) {
  return e.startsWith("on") ? !Fi(e) : t?.(e) ?? !Fi(e);
}
function G0(e, t, n, i) {
  const r = {};
  for (const o in e)
    o === "values" && typeof e.values == "object" || Ce(e[o]) || (H0(o, i) || n === !0 && Fi(o) || !t && !Fi(o) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && o.startsWith("onDrag")) && (r[o] = e[o]);
  return r;
}
const q0 = [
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
function Mo(e) {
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
      !!(q0.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function K0(e, t, n, { latestValues: i }, r, o = !1, s, a) {
  const u = (s ?? Mo(e) ? U0 : _0)(t, i, r, e), d = G0(t, typeof e == "string", o, a), f = e !== Fs ? { ...d, ...u, ref: n } : {}, { children: h } = t, p = be(() => Ce(h) ? h.get() : h, [h]);
  return _f(e, {
    ...f,
    children: p
  });
}
function Y0({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: X0(n, i, r, e),
    renderState: t()
  };
}
function X0(e, t, n, i) {
  const r = {}, o = i(e, {});
  for (const h in o)
    r[h] = vi(o[h]);
  let { initial: s, animate: a } = e;
  const l = Ki(e), u = zu(e);
  t && u && !l && e.inherit !== !1 && (s === void 0 && (s = t.initial), a === void 0 && (a = t.animate));
  let d = n ? n.initial === !1 : !1;
  d = d || s === !1;
  const f = d ? a : s;
  if (f && typeof f != "boolean" && !qi(f)) {
    const h = Array.isArray(f) ? f : [f];
    for (let p = 0; p < h.length; p++) {
      const m = fo(e, h[p]);
      if (m) {
        const { transitionEnd: x, transition: v, ...w } = m;
        for (const N in w) {
          let k = w[N];
          if (Array.isArray(k)) {
            const S = d ? k.length - 1 : 0;
            k = k[S];
          }
          k !== null && (r[N] = k);
        }
        for (const N in x)
          r[N] = x[N];
      }
    }
  }
  return r;
}
const hd = (e) => (t, n) => {
  const i = Ae(Xi), r = Ae(Wn), o = () => Y0(e, t, i, r);
  return n ? o() : Un(o);
}, Q0 = /* @__PURE__ */ hd({
  scrapeMotionValuesFromProps: Co,
  createRenderState: Ao
}), Z0 = /* @__PURE__ */ hd({
  scrapeMotionValuesFromProps: Yu,
  createRenderState: fd
}), J0 = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function ex(e, t, n) {
  const i = R(n);
  Vs(() => {
    i.current = n;
  });
  const r = R(null);
  return de((o) => {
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
const pd = gn({});
function en(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function tx(e, t, n, i, r, o) {
  const { visualElement: s } = Ae(Xi), a = Ae(cd), l = Ae(Wn), u = Ae(Yi), d = u.reducedMotion, f = u.skipAnimations, h = R(null), p = R(!1);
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
  const m = h.current, x = Ae(pd);
  m && !m.projection && r && (m.type === "html" || m.type === "svg") && nx(h.current, n, r, x);
  const v = R(!1);
  Vs(() => {
    m && v.current && m.update(n, l);
  });
  const w = n[Nu], N = R(!!w && typeof window < "u" && !window.MotionHandoffIsComplete?.(w) && window.MotionHasOptimisedAnimation?.(w));
  return Ln(() => {
    p.current = !0, m && (v.current = !0, window.MotionIsMounted = !0, m.updateFeatures(), m.scheduleRenderMicrotask(), N.current && m.animationState && m.animationState.animateChanges());
  }), j(() => {
    m && (!N.current && m.animationState && m.animationState.animateChanges(), N.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(w);
    }), N.current = !1), m.enteringChildren = void 0);
  }), m;
}
function nx(e, t, n, i) {
  const { layoutId: r, layout: o, drag: s, dragConstraints: a, layoutScroll: l, layoutRoot: u, layoutAnchor: d, layoutCrossfade: f } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : md(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: o,
    alwaysMeasureLayout: !!s || a && en(a),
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
    layoutRoot: u,
    layoutAnchor: d
  });
}
function md(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : md(e.parent);
}
function Nr(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && $0(i);
  const o = n ? n === "svg" : Mo(e), s = o ? Z0 : Q0;
  function a(u, d) {
    let f;
    const h = {
      ...Ae(Yi),
      ...u,
      layoutId: ix(u)
    }, { isStatic: p, isValidProp: m } = h, x = B0(u), v = s(u, p);
    if (!p && typeof window < "u") {
      rx(h, i);
      const w = sx(h);
      f = w.MeasureLayout, x.visualElement = tx(e, v, h, r, w.ProjectionNode, o);
    }
    return g(Xi.Provider, { value: x, children: [f && x.visualElement ? c(f, { visualElement: x.visualElement, ...h }) : null, K0(e, u, ex(v, x.visualElement, d), v, p, t, o, m)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = Is(a);
  return l[J0] = e, l;
}
function ix({ layoutId: e }) {
  const t = Ae(Ws).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function rx(e, t) {
  const n = Ae(cd).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? qt(!1, i, "lazy-strict-mode") : Ke(!1, i, "lazy-strict-mode");
  }
}
function sx(e) {
  const t = ud(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function ox(e, t) {
  if (typeof Proxy > "u")
    return Nr;
  const n = /* @__PURE__ */ new Map(), i = (o, s) => Nr(o, s, e, t), r = (o, s) => (process.env.NODE_ENV !== "production" && Wi(!1, "motion() is deprecated. Use motion.create() instead."), i(o, s));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (o, s) => s === "create" ? i : (n.has(s) || n.set(s, Nr(s, void 0, e, t)), n.get(s))
  });
}
const ax = (e, t) => t.isSVG ?? Mo(e) ? new Ig(t) : new Vg(t, {
  allowProjection: e !== Fs
});
class lx extends Pt {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = zg(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    qi(t) && (this.unmountControls = t.subscribe(this.node));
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
let cx = 0;
class ux extends Pt {
  constructor() {
    super(...arguments), this.id = cx++, this.isExitComplete = !1;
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
          const a = Ut(this.node, o, s);
          if (a) {
            const { transition: l, transitionEnd: u, ...d } = a;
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
const dx = {
  animation: {
    Feature: lx
  },
  exit: {
    Feature: ux
  }
};
function Yn(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const fx = (e) => (t) => No(t) && e(t, Yn(t));
function En(e, t, n, i) {
  return $n(e, t, fx(n), i);
}
const gd = ({ current: e }) => e ? e.ownerDocument.defaultView : null, ul = (e, t) => Math.abs(e - t);
function hx(e, t) {
  const n = ul(e.x, t.x), i = ul(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const dl = /* @__PURE__ */ new Set(["auto", "scroll"]);
class xd {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: o = !1, distanceThreshold: s = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (m) => {
      this.handleScroll(m.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = ri(this.lastRawMoveEventInfo, this.transformPagePoint));
      const m = Tr(this.lastMoveEventInfo, this.history), x = this.startEvent !== null, v = hx(m.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!x && !v)
        return;
      const { point: w } = m, { timestamp: N } = Te;
      this.history.push({ ...w, timestamp: N });
      const { onStart: k, onMove: S } = this.handlers;
      x || (k && k(this.lastMoveEvent, m), this.startEvent = this.lastMoveEvent), S && S(this.lastMoveEvent, m);
    }, this.handlePointerMove = (m, x) => {
      this.lastMoveEvent = m, this.lastRawMoveEventInfo = x, this.lastMoveEventInfo = ri(x, this.transformPagePoint), oe.update(this.updatePoint, !0);
    }, this.handlePointerUp = (m, x) => {
      this.end();
      const { onEnd: v, onSessionEnd: w, resumeAnimation: N } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && N && N(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const k = Tr(m.type === "pointercancel" ? this.lastMoveEventInfo : ri(x, this.transformPagePoint), this.history);
      this.startEvent && v && v(m, k), w && w(m, k);
    }, !No(t))
      return;
    this.dragSnapToOrigin = o, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = s, this.contextWindow = r || window;
    const l = Yn(t), u = ri(l, this.transformPagePoint), { point: d } = u, { timestamp: f } = Te;
    this.history = [{ ...d, timestamp: f }];
    const { onSessionStart: h } = n;
    h && h(t, Tr(u, this.history));
    const p = { passive: !0, capture: !0 };
    this.removeListeners = Hn(En(this.contextWindow, "pointermove", this.handlePointerMove, p), En(this.contextWindow, "pointerup", this.handlePointerUp, p), En(this.contextWindow, "pointercancel", this.handlePointerUp, p)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (dl.has(i.overflowX) || dl.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    o.x === 0 && o.y === 0 || (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += o.x, this.lastMoveEventInfo.point.y += o.y) : this.history.length > 0 && (this.history[0].x -= o.x, this.history[0].y -= o.y), this.scrollPositions.set(t, r), oe.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), vt(this.updatePoint);
  }
}
function ri(e, t) {
  return t ? { point: t(e.point) } : e;
}
function fl(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function Tr({ point: e }, t) {
  return {
    point: e,
    delta: fl(e, yd(t)),
    offset: fl(e, px(t)),
    velocity: mx(t, 0.1)
  };
}
function px(e) {
  return e[0];
}
function yd(e) {
  return e[e.length - 1];
}
function mx(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = yd(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ je(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ je(t) * 2 && (i = e[1]);
  const o = /* @__PURE__ */ He(r.timestamp - i.timestamp);
  if (o === 0)
    return { x: 0, y: 0 };
  const s = {
    x: (r.x - i.x) / o,
    y: (r.y - i.y) / o
  };
  return s.x === 1 / 0 && (s.x = 0), s.y === 1 / 0 && (s.y = 0), s;
}
function gx(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? le(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? le(n, e, i.max) : Math.min(e, n)), e;
}
function hl(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function xx(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: hl(e.x, n, r),
    y: hl(e.y, t, i)
  };
}
function pl(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function yx(e, t) {
  return {
    x: pl(e.x, t.x),
    y: pl(e.y, t.y)
  };
}
function bx(e, t) {
  let n = 0.5;
  const i = Ie(e), r = Ie(t);
  return r > i ? n = /* @__PURE__ */ pn(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ pn(e.min, e.max - r, t.min)), st(0, 1, n);
}
function vx(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const vs = 0.35;
function wx(e = vs) {
  return e === !1 ? e = 0 : e === !0 && (e = vs), {
    x: ml(e, "left", "right"),
    y: ml(e, "top", "bottom")
  };
}
function ml(e, t, n) {
  return {
    min: gl(e, t),
    max: gl(e, n)
  };
}
function gl(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const kx = /* @__PURE__ */ new WeakMap();
class Nx {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = Ne(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const o = (f) => {
      n && this.snapToCursor(Yn(f).point), this.stopAnimation();
    }, s = (f, h) => {
      const { drag: p, dragPropagation: m, onDragStart: x } = this.getProps();
      if (p && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = cg(p), !this.openDragLock))
        return;
      this.latestPointerEvent = f, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), lt((w) => {
        let N = this.getAxisMotionValue(w).get() || 0;
        if (dt.test(N)) {
          const { projection: k } = this.visualElement;
          if (k && k.layout) {
            const S = k.layout.layoutBox[w];
            S && (N = Ie(S) * (parseFloat(N) / 100));
          }
        }
        this.originPoint[w] = N;
      }), x && oe.update(() => x(f, h), !1, !0), ps(this.visualElement, "transform");
      const { animationState: v } = this.visualElement;
      v && v.setActive("whileDrag", !0);
    }, a = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h;
      const { dragPropagation: p, dragDirectionLock: m, onDirectionLock: x, onDrag: v } = this.getProps();
      if (!p && !this.openDragLock)
        return;
      const { offset: w } = h;
      if (m && this.currentDirection === null) {
        this.currentDirection = Sx(w), this.currentDirection !== null && x && x(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, w), this.updateAxis("y", h.point, w), this.visualElement.render(), v && oe.update(() => v(f, h), !1, !0);
    }, l = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h, this.stop(f, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, u = () => {
      const { dragSnapToOrigin: f } = this.getProps();
      (f || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: d } = this.getProps();
    this.panSession = new xd(t, {
      onSessionStart: o,
      onStart: s,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: u
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: d,
      distanceThreshold: i,
      contextWindow: gd(this.visualElement),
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
    a && oe.postRender(() => a(i, r));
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
    if (!i || !si(t, r, this.currentDirection))
      return;
    const o = this.getAxisMotionValue(t);
    let s = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (s = gx(s, this.constraints[t], this.elastic[t])), o.set(s);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && en(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = xx(i.layoutBox, t) : this.constraints = !1, this.elastic = wx(n), r !== this.constraints && !en(t) && i && this.constraints && !this.hasMutatedConstraints && lt((o) => {
      this.constraints !== !1 && this.getAxisMotionValue(o) && (this.constraints[o] = vx(i.layoutBox[o], this.constraints[o]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !en(t))
      return !1;
    const i = t.current;
    Ke(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const o = ig(i, r.root, this.visualElement.getTransformPagePoint());
    let s = yx(r.layout.layoutBox, o);
    if (n) {
      const a = n(eg(s));
      this.hasMutatedConstraints = !!a, a && (s = Ru(a));
    }
    return s;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: o, dragSnapToOrigin: s, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, u = lt((d) => {
      if (!si(d, n, this.currentDirection))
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
    return Promise.all(u).then(a);
  }
  startAxisValueAnimation(t, n) {
    const i = this.getAxisMotionValue(t);
    return ps(this.visualElement, t), i.start(Gi(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    lt((t) => this.getAxisMotionValue(t).stop());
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
    lt((n) => {
      const { drag: i } = this.getProps();
      if (!si(n, i, this.currentDirection))
        return;
      const { projection: r } = this.visualElement, o = this.getAxisMotionValue(n);
      if (r && r.layout) {
        const { min: s, max: a } = r.layout.layoutBox[n], l = o.get() || 0;
        o.set(t[n] - le(s, a, 0.5) + l);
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
    if (!en(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    lt((s) => {
      const a = this.getAxisMotionValue(s);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[s] = bx({ min: l, max: l }, this.constraints[s]);
      }
    });
    const { transformTemplate: o } = this.visualElement.getProps();
    this.visualElement.current.style.transform = o ? o({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), lt((s) => {
      if (!si(s, t, null))
        return;
      const a = this.getAxisMotionValue(s), { min: l, max: u } = this.constraints[s];
      a.set(le(l, u, r[s]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    kx.set(this.visualElement, this);
    const t = this.visualElement.current, n = En(t, "pointerdown", (u) => {
      const { drag: d, dragListener: f = !0 } = this.getProps(), h = u.target, p = h !== t && mg(h);
      d && f && !p && this.start(u);
    });
    let i;
    const r = () => {
      const { dragConstraints: u } = this.getProps();
      en(u) && u.current && (this.constraints = this.resolveRefConstraints(), i || (i = Tx(t, u.current, () => this.scalePositionWithinConstraints())));
    }, { projection: o } = this.visualElement, s = o.addEventListener("measure", r);
    o && !o.layout && (o.root && o.root.updateScroll(), o.updateLayout()), oe.read(r);
    const a = $n(window, "resize", () => this.scalePositionWithinConstraints()), l = o.addEventListener("didUpdate", (({ delta: u, hasLayoutChanged: d }) => {
      this.isDragging && d && (lt((f) => {
        const h = this.getAxisMotionValue(f);
        h && (this.originPoint[f] += u[f].translate, h.set(h.get() + u[f].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), s(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: o = !1, dragElastic: s = vs, dragMomentum: a = !0 } = t;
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
function xl(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function Tx(e, t, n) {
  const i = Ea(e, xl(n)), r = Ea(t, xl(n));
  return () => {
    i(), r();
  };
}
function si(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function Sx(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class Cx extends Pt {
  constructor(t) {
    super(t), this.removeGroupControls = it, this.removeListeners = it, this.controls = new Nx(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || it;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const Sr = (e) => (t, n) => {
  e && oe.update(() => e(t, n), !1, !0);
};
class Ax extends Pt {
  constructor() {
    super(...arguments), this.removePointerDownListener = it;
  }
  onPointerDown(t) {
    this.session = new xd(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: gd(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: Sr(t),
      onStart: Sr(n),
      onMove: Sr(i),
      onEnd: (o, s) => {
        delete this.session, r && oe.postRender(() => r(o, s));
      }
    };
  }
  mount() {
    this.removePointerDownListener = En(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let Cr = !1;
class Mx extends Uf {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: o } = t;
    o && (n.group && n.group.add(o), i && i.register && r && i.register(o), Cr && o.root.didUpdate(), o.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), o.setOptions({
      ...o.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), wi.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: o } = this.props, { projection: s } = i;
    return s && (s.isPresent = o, t.layoutDependency !== n && s.setOptions({
      ...s.options,
      layoutDependency: n
    }), Cr = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== o ? s.willUpdate() : this.safeToRemove(), t.isPresent !== o && (o ? s.promote() : s.relegate() || oe.postRender(() => {
      const a = s.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), ko.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    Cr = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function bd(e) {
  const [t, n] = ld(), i = Ae(Ws);
  return c(Mx, { ...e, layoutGroup: i, switchLayoutGroup: Ae(pd), isPresent: t, safeToRemove: n });
}
const Px = {
  pan: {
    Feature: Ax
  },
  drag: {
    Feature: Cx,
    ProjectionNode: ad,
    MeasureLayout: bd
  }
};
function yl(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, o = i[r];
  o && oe.postRender(() => o(t, Yn(t)));
}
class Ex extends Pt {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = dg(t, (n, i) => (yl(this.node, i, "Start"), (r) => yl(this.node, r, "End"))));
  }
  unmount() {
  }
}
class Dx extends Pt {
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
    this.unmount = Hn($n(this.node.current, "focus", () => this.onFocus()), $n(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function bl(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), o = i[r];
  o && oe.postRender(() => o(t, Yn(t)));
}
class Lx extends Pt {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = xg(t, (r, o) => (bl(this.node, o, "Start"), (s, { success: a }) => bl(this.node, s, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const ws = /* @__PURE__ */ new WeakMap(), Ar = /* @__PURE__ */ new WeakMap(), Rx = (e) => {
  const t = ws.get(e.target);
  t && t(e);
}, Vx = (e) => {
  e.forEach(Rx);
};
function Fx({ root: e, ...t }) {
  const n = e || document;
  Ar.has(n) || Ar.set(n, {});
  const i = Ar.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(Vx, { root: e, ...t })), i[r];
}
function Ix(e, t, n) {
  const i = Fx(t);
  return ws.set(e, n), i.observe(e), () => {
    ws.delete(e), i.unobserve(e);
  };
}
const $x = {
  some: 0,
  all: 1
};
class Ox extends Pt {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: o } = t, s = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : $x[r]
    }, a = (l) => {
      const { isIntersecting: u } = l;
      if (this.isInView === u || (this.isInView = u, o && !u && this.hasEnteredView))
        return;
      u && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", u);
      const { onViewportEnter: d, onViewportLeave: f } = this.node.getProps(), h = u ? d : f;
      h && h(l);
    };
    this.stopObserver = Ix(this.node.current, s, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(Bx(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function Bx({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const jx = {
  inView: {
    Feature: Ox
  },
  tap: {
    Feature: Lx
  },
  focus: {
    Feature: Dx
  },
  hover: {
    Feature: Ex
  }
}, zx = {
  layout: {
    ProjectionNode: ad,
    MeasureLayout: bd
  }
}, _x = {
  ...dx,
  ...jx,
  ...Px,
  ...zx
}, Ux = /* @__PURE__ */ ox(_x, ax);
function vd(e) {
  const t = Un(() => wt(e)), { isStatic: n } = Ae(Yi);
  if (n) {
    const [, i] = V(e);
    j(() => t.on("change", i), []);
  }
  return t;
}
function wd(e, t) {
  const n = vd(t()), i = () => n.set(t());
  return i(), Ln(() => {
    const r = () => oe.preRender(i, !1, !0), o = e.map((s) => s.on("change", r));
    return () => {
      o.forEach((s) => s()), vt(i);
    };
  }), n;
}
function Wx(e) {
  An.current = [], e();
  const t = wd(An.current, e);
  return An.current = void 0, t;
}
function Hx(e, t, n, i) {
  if (typeof e == "function")
    return Wx(e);
  const o = typeof t == "function" ? t : Ag(t, n, i), s = Array.isArray(e) ? vl(e, o) : vl([e], ([l]) => o(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (s.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), s;
}
function vl(e, t) {
  const n = Un(() => []);
  return wd(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function he() {
  !So.current && _u();
  const [e] = V(Li.current);
  return process.env.NODE_ENV !== "production" && Wi(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function Po(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function kd(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && Po(t) ? go(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function Gx(e, t, n) {
  return e * (t + 1) + n * t;
}
function wl(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function qx(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (Ht(e, r), i--);
  }
}
function Kx(e, t, n, i, r, o) {
  qx(e, r, o);
  for (let s = 0; s < t.length; s++)
    e.push({
      value: t[s],
      at: le(r, o, i[s]),
      easing: /* @__PURE__ */ _c(n, s)
    });
}
function Yx(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function Xx(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const Qx = "easeInOut", Mr = 20;
function Zx(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const o = t.duration || 0.3, s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, u = /* @__PURE__ */ new Map();
  let d = 0, f = 0, h = 0;
  for (let p = 0; p < e.length; p++) {
    const m = e[p];
    if (typeof m == "string") {
      u.set(m, f);
      continue;
    } else if (!Array.isArray(m)) {
      u.set(m.name, wl(f, m.at, d, u));
      continue;
    }
    let [x, v, w = {}] = m;
    w.at !== void 0 && (f = wl(f, w.at, d, u));
    let N = 0;
    const k = (S, M, P, A = 0, C = 0) => {
      const L = Jx(S), { delay: y = 0, times: O = ou(L), type: W = t.type || "keyframes", repeat: $, repeatType: J, repeatDelay: z = 0, ...se } = M;
      let { ease: te = t.ease || "easeOut", duration: G } = M;
      const F = typeof y == "function" ? y(A, C) : y, K = L.length, ie = co(W) ? W : r?.[W || "keyframes"];
      if (K <= 2 && ie) {
        let ye = 100;
        if (K === 2 && n1(L)) {
          const ee = L[1] - L[0];
          ye = Math.abs(ee);
        }
        const ce = {
          ...t,
          ...se
        };
        G !== void 0 && (ce.duration = /* @__PURE__ */ je(G));
        const B = tu(ce, ye, ie);
        te = B.ease, G = B.duration;
      }
      G ?? (G = o);
      const me = f + F;
      O.length === 1 && O[0] === 0 && (O[1] = 1);
      const Xe = O.length - L.length;
      if (Xe > 0 && su(O, Xe), L.length === 1 && L.unshift(null), $ && qt($ < Mr, `Sequence segments can't repeat ${$} times — ignoring repeat option. Use a value below ${Mr} or apply repeat at the sequence level instead.`), $ && $ < Mr) {
        const ye = G > 0 ? z / G : 0;
        G = Gx(G, $, z);
        const ce = [...L], B = [...O];
        te = Array.isArray(te) ? [...te] : [te];
        const ee = [...te], b = J === "reverse" || J === "mirror";
        let T = ce, D = ee;
        b && (T = [...ce].reverse(), J === "reverse" && (D = [...ee].reverse().map((_) => typeof _ == "function" ? /* @__PURE__ */ Ys(_) : _)));
        for (let _ = 0; _ < $; _++) {
          const ne = b && _ % 2 === 0, Z = ne ? T : ce, E = ne ? D : ee, we = (_ + 1) * (1 + ye);
          ye > 0 && (L.push(L[L.length - 1]), O.push(we), te.push("linear")), L.push(...Z);
          for (let ue = 0; ue < Z.length; ue++)
            O.push(B[ue] + we), te.push(ue === 0 ? "linear" : /* @__PURE__ */ _c(E, ue - 1));
        }
        Yx(O, $, ye);
      }
      const ve = me + G;
      Kx(P, L, te, O, me, ve), N = Math.max(F + G, N), h = Math.max(ve, h);
    };
    if (Ce(x)) {
      const S = kl(x, a);
      k(v, w, Nl("default", S));
    } else {
      const S = kd(x, v, i, l), M = S.length;
      for (let P = 0; P < M; P++) {
        v = v, w = w;
        const A = S[P], C = kl(A, a);
        for (const L in v)
          k(v[L], e1(w, L), Nl(L, C), P, M);
      }
    }
    d = f, f += N;
  }
  return a.forEach((p, m) => {
    for (const x in p) {
      const v = p[x];
      v.sort(Xx);
      const w = [], N = [], k = [];
      for (let A = 0; A < v.length; A++) {
        const { at: C, value: L, easing: y } = v[A];
        w.push(L), N.push(/* @__PURE__ */ pn(0, h, C)), k.push(y || "easeOut");
      }
      N[0] !== 0 && (N.unshift(0), w.unshift(w[0]), k.unshift(Qx)), N[N.length - 1] !== 1 && (N.push(1), w.push(null)), s.has(m) || s.set(m, {
        keyframes: {},
        transition: {}
      });
      const S = s.get(m);
      S.keyframes[x] = w;
      const { type: M, ...P } = t;
      S.transition[x] = {
        ...P,
        duration: h,
        ease: k,
        times: N,
        ...n
      };
    }
  }), s;
}
function kl(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function Nl(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function Jx(e) {
  return Array.isArray(e) ? e : [e];
}
function e1(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const t1 = (e) => typeof e == "number", n1 = (e) => e.every(t1);
function i1(e, t) {
  return Ce(e) || typeof e == "number" || typeof e == "string" && !Po(t);
}
function Nd(e, t, n, i) {
  const r = [];
  if (i1(e, t))
    r.push(id(e, Po(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const o = kd(e, t, i), s = o.length;
    Ke(!!s, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < s; a++) {
      const l = o[a], u = { ...n };
      "delay" in u && typeof u.delay == "function" && (u.delay = u.delay(a, s)), l instanceof Element ? r.push(...ag(l, t, u, ju.get(l))) : r.push(...Pu(Fm(l) ?? lg, l, t, u));
    }
  }
  return r;
}
function r1(e, t, n) {
  const i = [], r = e.map((s) => {
    if (Array.isArray(s) && typeof s[0] == "function") {
      const a = s[0], l = wt(0);
      return l.on("change", a), s.length === 1 ? [l, [0, 1]] : s.length === 2 ? [l, [0, 1], s[1]] : [l, s[1], s[2]];
    }
    return s;
  });
  return Zx(r, t, n, { spring: Fn }).forEach(({ keyframes: s, transition: a }, l) => {
    i.push(...Nd(l, s, a));
  }), i;
}
function s1(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function o1(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(o, s, a) {
    let l = [], u;
    const d = {};
    if (n !== void 0 && (d.reduceMotion = n), i !== void 0 && (d.skipAnimations = i), s1(o)) {
      const { onComplete: h, ...p } = s || {};
      typeof h == "function" && (u = h), l = r1(o, { ...d, ...p }, t);
    } else {
      const { onComplete: h, ...p } = a || {};
      typeof h == "function" && (u = h), l = Nd(o, s, { ...d, ...p }, t);
    }
    const f = new am(l);
    return u && f.finished.then(u), t && (t.animations.push(f), f.finished.then(() => {
      Ht(t.animations, f);
    })), f;
  }
  return r;
}
const Pr = Object.assign(o1(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: Vm,
  removeEffect: Au
}), q = Ux;
function On(e) {
  return `REV ${String(Math.max(0, e ?? 0)).padStart(2, "0")}`;
}
function Ak(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function Td(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Xn(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : Td(t);
}
function Sd(e, t = Date.now()) {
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
function a1(e) {
  return !e || e.length !== 3 ? null : e.map((t) => Math.round(t * 10) / 10).join(" × ");
}
function Mk(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function Ve(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const l1 = typeof window > "u" ? j : nt, c1 = fe.out;
function Eo(e) {
  const t = R(null), [n, i] = V(0), [r, o] = V(!1), [s, a] = V(e), l = R(e);
  l.current !== e && (l.current = e, s && a(!1)), l1(() => {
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
  const u = he();
  return {
    ref: t,
    height: n,
    animate: { height: e ? s || !r ? "auto" : n : 0 },
    transition: { duration: u ? 0 : Q.settle, ease: c1 },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const u1 = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function Ii(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function d1({ startedAt: e, className: t }) {
  const [n, i] = V(() => Date.now());
  j(() => {
    const o = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(o);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ c("span", { "aria-hidden": "true", className: t, children: Xn(r) });
}
function Cd({ open: e }) {
  const t = he() === !0;
  return /* @__PURE__ */ c(
    q.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : Q.tick, ease: fe.out },
      children: /* @__PURE__ */ c(H, { name: "chevron-down" })
    }
  );
}
function Ad({ open: e, id: t, className: n, children: i }) {
  const r = Eo(e);
  return /* @__PURE__ */ c(q.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ c("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function f1(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(Ii(e, Date.now()))} seconds`;
  const n = Ii(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function Md({ step: e, defaultOpen: t }) {
  const [n, i] = V(t ?? e.status === "failed");
  j(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = Ye(), o = e.status === "running", s = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, u = a != null || l != null;
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: u ? () => i((d) => !d) : void 0,
        "aria-expanded": u ? n : void 0,
        "aria-controls": u ? r : void 0,
        className: I(
          "flex min-h-[28px] w-full items-center gap-2 rounded-[3px] px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          s ? "bg-fail-wash" : o ? "bg-accent-wash" : "bg-transparent",
          u && !s && !o && "hover:bg-raised",
          !u && "cursor-default"
        ),
        children: [
          /* @__PURE__ */ c("span", { "aria-hidden": "true", className: I("flex shrink-0 items-center", s ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ c(H, { name: u1[e.status] }) }),
          /* @__PURE__ */ c("span", { "aria-hidden": "true", className: I("mono-label shrink-0", s ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ c("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          o ? /* @__PURE__ */ c(d1, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ c("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: Xn(Ii(e, Date.now())) }),
          u ? /* @__PURE__ */ c(Cd, { open: n }) : null,
          /* @__PURE__ */ c("span", { className: "sr-only", children: f1(e) })
        ]
      }
    ),
    /* @__PURE__ */ g(Ad, { open: n && u, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
      /* @__PURE__ */ c("span", { "aria-hidden": "true", className: "absolute top-0 bottom-0 left-[13px] w-px bg-line-soft" }),
      a ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ c("span", { className: "mono-label text-muted", children: "INPUT" }),
        /* @__PURE__ */ c("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: a })
      ] }) : null,
      l ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ c("span", { className: "mono-label text-muted", children: "OUTPUT" }),
        /* @__PURE__ */ c("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: l })
      ] }) : null
    ] })
  ] });
}
function h1(e) {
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
function p1({ steps: e, defaultCollapsed: t }) {
  const [n, i] = V(!t), r = Ye();
  j(() => {
    t && i(!1);
  }, [t]);
  const o = e.reduce((s, a) => s + Ii(a, Date.now()), 0);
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
          /* @__PURE__ */ c("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ c(H, { name: "dots" }) }),
          /* @__PURE__ */ g("span", { className: "mono-label text-muted", children: [
            e.length,
            " STEPS"
          ] }),
          /* @__PURE__ */ g("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ c("span", { "aria-hidden": "true", children: "· " }),
            Xn(o)
          ] }),
          /* @__PURE__ */ c("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ c(Cd, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ c(Ad, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((s) => /* @__PURE__ */ c(Md, { step: s }, s.id)) })
  ] });
}
function m1({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ c("div", { className: "flex flex-col gap-[2px]", children: h1(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ c(p1, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ c(Md, { step: n.step }, n.step.id)
  ) });
}
function g1({ findings: e, passed: t }) {
  const n = e.filter((o) => o.severity === "fail"), i = e.filter((o) => o.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ g("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ c("span", { className: "text-pass", children: /* @__PURE__ */ c(H, { name: "check" }) }),
      /* @__PURE__ */ c("span", { className: "mono-id text-ink-soft uppercase [letter-spacing:0.06em]", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ c("span", { className: "text-fail", children: /* @__PURE__ */ c(H, { name: "xmark" }) }),
      /* @__PURE__ */ g("span", { className: "mono-id text-ink-soft uppercase [letter-spacing:0.06em]", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((o, s) => /* @__PURE__ */ g("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ c("span", { className: I("flex h-[14px] items-center", o.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ c(H, { name: "warning" }) }),
      /* @__PURE__ */ c("span", { className: "mono-id shrink-0 text-ink-soft uppercase [letter-spacing:0.06em]", children: o.label || o.rule }),
      /* @__PURE__ */ c("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: o.message })
    ] }, `${o.rule}-${s}`))
  ] });
}
function x1({ startedAt: e }) {
  const [t, n] = V(() => Date.now());
  return j(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ c(Y, { children: Xn(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function Pk({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", o = e.status === "error" ? e.error || "Something broke on my end." : null, s = [
    e.revision != null ? On(e.revision) : null,
    n ? /* @__PURE__ */ c(x1, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? Td(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ g("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ c("span", { className: "text-pass", children: /* @__PURE__ */ c(H, { name: "check" }) }) : n ? null : /* @__PURE__ */ c("span", { className: "text-fail", children: /* @__PURE__ */ c(H, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ c("span", { className: "mono-caption text-muted [letter-spacing:0.06em]", children: s.map((a, l) => /* @__PURE__ */ g("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ g("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ c(m1, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ c(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ c(g1, { findings: e.findings, passed: i }) : null,
      o ? /* @__PURE__ */ c("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: o }) : null
    ] })
  ] });
}
function Tl(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const Bn = Zi(/[A-Za-z]/), Do = Zi(/[\dA-Za-z]/);
function y1(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function ln(e) {
  return e !== null && e < -2;
}
function ze(e) {
  return e !== null && (e < 0 || e === 32);
}
function xt(e) {
  return e === -2 || e === -1 || e === 32;
}
const Qi = Zi(new RegExp("\\p{P}|\\p{S}", "u")), Gt = Zi(/\s/);
function Zi(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function b1(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const Ji = (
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
      return N1;
    if (typeof e == "function")
      return er(e);
    if (typeof e == "object")
      return Array.isArray(e) ? v1(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        w1(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return k1(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function v1(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = Ji(e[n]);
  return er(i);
  function i(...r) {
    let o = -1;
    for (; ++o < t.length; )
      if (t[o].apply(this, r)) return !0;
    return !1;
  }
}
function w1(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return er(n);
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
function k1(e) {
  return er(t);
  function t(n) {
    return n && n.type === e;
  }
}
function er(e) {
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
function N1() {
  return !0;
}
function T1(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const Pd = [], S1 = !0, Dn = !1, ks = "skip";
function Ed(e, t, n, i) {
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
  const u = Ji(o), d = r ? 1 : -1;
  f(e, void 0, [])();
  function f(h, p, m) {
    const x = (
      /** @type {Record<string, unknown>} */
      h && typeof h == "object" ? h : {}
    );
    if (typeof x.type == "string") {
      const w = (
        // `hast`
        typeof x.tagName == "string" ? x.tagName : (
          // `xast`
          typeof x.name == "string" ? x.name : void 0
        )
      );
      Object.defineProperty(v, "name", {
        value: "node (" + (h.type + (w ? "<" + w + ">" : "")) + ")"
      });
    }
    return v;
    function v() {
      const w = !o || u(h, p, m[m.length - 1] || void 0);
      let N = Pd;
      if (a && w && (N = Sl(a(h, m, p)), N[0] === Dn))
        return N;
      if ("children" in h && h.children) {
        const k = (
          /** @type {UnistParent} */
          h
        );
        if (k.children && N[0] !== ks) {
          let S = (r ? -1 : k.children.length) + d;
          const M = [...m, k];
          for (; S > -1 && S < k.children.length; ) {
            const P = k.children[S], A = f(P, S, M)();
            if (A[0] === Dn)
              return A;
            S = typeof A[1] == "number" ? A[1] : S + d;
          }
        }
      }
      if (l && w) {
        const k = Sl(l(h, m, p));
        if (k[0] === ks)
          throw new Error(
            "Unexpected value `" + k[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (k[0] === Dn || typeof k[1] == "number")
          return k;
      }
      return N;
    }
  }
}
function Sl(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [S1, e] : e == null ? Pd : [e];
}
function C1(e, t, n) {
  const r = Ji((n || {}).ignore || []), o = A1(t);
  let s = -1;
  for (; ++s < o.length; )
    Ed(e, a);
  function a(u, d, f) {
    if (u.type === "text" && typeof f == "number")
      return l(u, d, f);
    if (r(u, f, d[d.length - 1])) return ks;
  }
  function l(u, d, f) {
    const h = d[d.length - 1], p = o[s][0], m = o[s][1];
    let x = 0, v = !1, w = [];
    p.lastIndex = 0;
    let N = p.exec(u.value);
    for (; N; ) {
      const S = N.index, M = {
        index: N.index,
        input: N.input,
        stack: [...d, u]
      };
      let P = m(...N, M);
      if (typeof P == "string" && (P = P.length > 0 ? { type: "text", value: P } : void 0), P === !1)
        p.lastIndex = S + 1;
      else {
        if (x !== S && k({ type: "text", value: u.value.slice(x, S) }), Array.isArray(P))
          for (const A of P) k(A);
        else P && k(P);
        x = S + N[0].length, v = !0;
      }
      if (!p.global)
        break;
      N = p.exec(u.value);
    }
    return v ? (x < u.value.length && k({ type: "text", value: u.value.slice(x) }), h.children.splice(f, 1, ...w)) : w = [u], f + w.length;
    function k(S) {
      const M = w[w.length - 1];
      M && M.type === "text" && S.type === "text" ? M.value += S.value : w.push(S);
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
    t.push([M1(r[0]), P1(r[1])]);
  }
  return t;
}
function M1(e) {
  return typeof e == "string" ? new RegExp(b1(e), "g") : e;
}
function P1(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const Er = "phrasing", Dr = ["autolink", "link", "image", "label"];
function E1() {
  return {
    transforms: [$1],
    enter: {
      literalAutolink: L1,
      literalAutolinkEmail: Lr,
      literalAutolinkHttp: Lr,
      literalAutolinkWww: Lr
    },
    exit: {
      literalAutolink: I1,
      literalAutolinkEmail: F1,
      literalAutolinkHttp: R1,
      literalAutolinkWww: V1
    }
  };
}
function D1() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: Er,
        notInConstruct: Dr
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: Er,
        notInConstruct: Dr
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: Er,
        notInConstruct: Dr
      }
    ]
  };
}
function L1(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function Lr(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function R1(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function V1(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function F1(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function I1(e) {
  this.exit(e);
}
function $1(e) {
  C1(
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
  if (!Dd(r) || (/^w/i.test(t) && (n = t + n, t = "", o = "http://"), !j1(n)))
    return !1;
  const s = z1(n + i);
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
    !Dd(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function j1(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function z1(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = Tl(e, "(");
  let o = Tl(e, ")");
  for (; i !== -1 && r > o; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), o++;
  return [e, n];
}
function Dd(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || Gt(n) || Qi(n)) && (!t || n !== 47);
}
function Qn(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
Ld.peek = X1;
function _1() {
  this.buffer();
}
function U1(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function W1() {
  this.buffer();
}
function H1(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function G1(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Qn(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function q1(e) {
  this.exit(e);
}
function K1(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Qn(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function Y1(e) {
  this.exit(e);
}
function X1() {
  return "[";
}
function Ld(e, t, n, i) {
  const r = n.createTracker(i);
  let o = r.move("[^");
  const s = n.enter("footnoteReference"), a = n.enter("reference");
  return o += r.move(
    n.safe(n.associationId(e), { after: "]", before: o })
  ), a(), s(), o += r.move("]"), o;
}
function Q1() {
  return {
    enter: {
      gfmFootnoteCallString: _1,
      gfmFootnoteCall: U1,
      gfmFootnoteDefinitionLabelString: W1,
      gfmFootnoteDefinition: H1
    },
    exit: {
      gfmFootnoteCallString: G1,
      gfmFootnoteCall: q1,
      gfmFootnoteDefinitionLabelString: K1,
      gfmFootnoteDefinition: Y1
    }
  };
}
function Z1(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: Ld },
    // This is on by default already.
    unsafe: [{ character: "[", inConstruct: ["label", "phrasing", "reference"] }]
  };
  function n(i, r, o, s) {
    const a = o.createTracker(s);
    let l = a.move("[^");
    const u = o.enter("footnoteDefinition"), d = o.enter("label");
    return l += a.move(
      o.safe(o.associationId(i), { before: l, after: "]" })
    ), d(), l += a.move("]:"), i.children && i.children.length > 0 && (a.shift(4), l += a.move(
      (t ? `
` : " ") + o.indentLines(
        o.containerFlow(i, a.current()),
        t ? Rd : J1
      )
    )), u(), l;
  }
}
function J1(e, t, n) {
  return t === 0 ? e : Rd(e, t, n);
}
function Rd(e, t, n) {
  return (n ? "" : "    ") + e;
}
const ey = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
Lo.attention = sy;
Lo.peek = oy;
function ty() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: iy },
    exit: { strikethrough: ry }
  };
}
function ny() {
  return {
    handlers: { delete: Lo },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: ey
      }
    ]
  };
}
function iy(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function ry(e) {
  this.exit(e);
}
function Lo(e, t, n, i) {
  const r = n.createTracker(i), o = n.stack.includes("strikethrough") ? "~" : "~~", s = n.enter("strikethrough");
  let a = r.move(o);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(o), s(), a;
}
function sy() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function oy() {
  return "~";
}
function ay(e) {
  return e.length;
}
function ly(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || ay, o = [], s = [], a = [], l = [];
  let u = 0, d = -1;
  for (; ++d < e.length; ) {
    const x = [], v = [];
    let w = -1;
    for (e[d].length > u && (u = e[d].length); ++w < e[d].length; ) {
      const N = cy(e[d][w]);
      if (n.alignDelimiters !== !1) {
        const k = r(N);
        v[w] = k, (l[w] === void 0 || k > l[w]) && (l[w] = k);
      }
      x.push(N);
    }
    s[d] = x, a[d] = v;
  }
  let f = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++f < u; )
      o[f] = Cl(i[f]);
  else {
    const x = Cl(i);
    for (; ++f < u; )
      o[f] = x;
  }
  f = -1;
  const h = [], p = [];
  for (; ++f < u; ) {
    const x = o[f];
    let v = "", w = "";
    x === 99 ? (v = ":", w = ":") : x === 108 ? v = ":" : x === 114 && (w = ":");
    let N = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[f] - v.length - w.length
    );
    const k = v + "-".repeat(N) + w;
    n.alignDelimiters !== !1 && (N = v.length + N + w.length, N > l[f] && (l[f] = N), p[f] = N), h[f] = k;
  }
  s.splice(1, 0, h), a.splice(1, 0, p), d = -1;
  const m = [];
  for (; ++d < s.length; ) {
    const x = s[d], v = a[d], w = n.fillRows === !1 ? Math.max(1, s[d === 1 ? 0 : d].length) : u;
    f = -1;
    const N = [];
    for (; ++f < w; ) {
      const k = x[f] || "";
      let S = "", M = "";
      if (n.alignDelimiters !== !1) {
        const P = l[f] - (v[f] || 0), A = o[f];
        if (A === 114)
          S = " ".repeat(P);
        else if (A === 99) {
          const C = P / 2;
          P % 2 ? (S = " ".repeat(C + 0.5), M = " ".repeat(C - 0.5)) : (S = " ".repeat(C), M = S);
        } else
          M = " ".repeat(P);
      }
      n.delimiterStart !== !1 && !f && N.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && k === "") && (n.delimiterStart !== !1 || f) && N.push(" "), n.alignDelimiters !== !1 && N.push(S), N.push(k), n.alignDelimiters !== !1 && N.push(M), n.padding !== !1 && N.push(" "), (n.delimiterEnd !== !1 || f !== w - 1) && N.push("|");
    }
    m.push(
      n.delimiterEnd === !1 ? N.join("").replace(/ +$/, "") : N.join("")
    );
  }
  return m.join(`
`);
}
function cy(e) {
  return e == null ? "" : String(e);
}
function Cl(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function uy(e, t, n, i) {
  const r = n.enter("blockquote"), o = n.createTracker(i);
  o.move("> "), o.shift(2);
  const s = n.indentLines(
    n.containerFlow(e, o.current()),
    dy
  );
  return r(), s;
}
function dy(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function fy(e, t) {
  return Al(e, t.inConstruct, !0) && !Al(e, t.notInConstruct, !1);
}
function Al(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function Ml(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && fy(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function hy(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, o = 0, s = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++o > s && (s = o) : o = 1, r = i + t.length, i = n.indexOf(t, r);
  return s;
}
function py(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function my(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function gy(e, t, n, i) {
  const r = my(n), o = e.value || "", s = r === "`" ? "GraveAccent" : "Tilde";
  if (py(e, n)) {
    const f = n.enter("codeIndented"), h = n.indentLines(o, xy);
    return f(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(hy(o, r) + 1, 3)), u = n.enter("codeFenced");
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
`)), d += a.move(l), u(), d;
}
function xy(e, t, n) {
  return (n ? "" : "    ") + e;
}
function Ro(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function yy(e, t, n, i) {
  const r = Ro(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("definition");
  let a = n.enter("label");
  const l = n.createTracker(i);
  let u = l.move("[");
  return u += l.move(
    n.safe(n.associationId(e), {
      before: u,
      after: "]",
      ...l.current()
    })
  ), u += l.move("]: "), a(), // If there’s no url, or…
  !e.url || // If there are control characters or whitespace.
  /[\0- \u007F]/.test(e.url) ? (a = n.enter("destinationLiteral"), u += l.move("<"), u += l.move(
    n.safe(e.url, { before: u, after: ">", ...l.current() })
  ), u += l.move(">")) : (a = n.enter("destinationRaw"), u += l.move(
    n.safe(e.url, {
      before: u,
      after: e.title ? " " : `
`,
      ...l.current()
    })
  )), a(), e.title && (a = n.enter(`title${o}`), u += l.move(" " + r), u += l.move(
    n.safe(e.title, {
      before: u,
      after: r,
      ...l.current()
    })
  ), u += l.move(r), a()), s(), u;
}
function by(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function jn(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function $i(e) {
  if (e === null || ze(e) || Gt(e))
    return 1;
  if (Qi(e))
    return 2;
}
function Oi(e, t, n) {
  const i = $i(e), r = $i(t);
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
Vd.peek = vy;
function Vd(e, t, n, i) {
  const r = by(n), o = n.enter("emphasis"), s = n.createTracker(i), a = s.move(r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const u = l.charCodeAt(0), d = Oi(
    i.before.charCodeAt(i.before.length - 1),
    u,
    r
  );
  d.inside && (l = jn(u) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = Oi(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + jn(f));
  const p = s.move(r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + p;
}
function vy(e, t, n) {
  return n.options.emphasis || "*";
}
function Fd(e, t, n, i) {
  let r, o, s;
  typeof t == "function" && typeof n != "function" ? (o = void 0, s = t, r = n) : (o = t, s = n, r = i), Ed(e, o, a, r);
  function a(l, u) {
    const d = u[u.length - 1], f = d ? d.children.indexOf(l) : void 0;
    return s(l, f, d);
  }
}
const wy = {};
function Vo(e, t) {
  const n = wy, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return Id(e, i, r);
}
function Id(e, t, n) {
  if (ky(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return Pl(e.children, t, n);
  }
  return Array.isArray(e) ? Pl(e, t, n) : "";
}
function Pl(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = Id(e[r], t, n);
  return i.join("");
}
function ky(e) {
  return !!(e && typeof e == "object");
}
function Ny(e, t) {
  let n = !1;
  return Fd(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, Dn;
  }), !!((!e.depth || e.depth < 3) && Vo(e) && (t.options.setext || n));
}
function Ty(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), o = n.createTracker(i);
  if (Ny(e, n)) {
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
  let u = n.containerPhrasing(e, {
    before: "# ",
    after: `
`,
    ...o.current()
  });
  return /^[\t ]/.test(u) && (u = jn(u.charCodeAt(0)) + u.slice(1)), u = u ? s + " " + u : s, n.options.closeAtx && (u += " " + s), l(), a(), u;
}
$d.peek = Sy;
function $d(e) {
  return e.value || "";
}
function Sy() {
  return "<";
}
Od.peek = Cy;
function Od(e, t, n, i) {
  const r = Ro(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("image");
  let a = n.enter("label");
  const l = n.createTracker(i);
  let u = l.move("![");
  return u += l.move(
    n.safe(e.alt, { before: u, after: "]", ...l.current() })
  ), u += l.move("]("), a(), // If there’s no url but there is a title…
  !e.url && e.title || // If there are control characters or whitespace.
  /[\0- \u007F]/.test(e.url) ? (a = n.enter("destinationLiteral"), u += l.move("<"), u += l.move(
    n.safe(e.url, { before: u, after: ">", ...l.current() })
  ), u += l.move(">")) : (a = n.enter("destinationRaw"), u += l.move(
    n.safe(e.url, {
      before: u,
      after: e.title ? " " : ")",
      ...l.current()
    })
  )), a(), e.title && (a = n.enter(`title${o}`), u += l.move(" " + r), u += l.move(
    n.safe(e.title, {
      before: u,
      after: r,
      ...l.current()
    })
  ), u += l.move(r), a()), u += l.move(")"), s(), u;
}
function Cy() {
  return "!";
}
Bd.peek = Ay;
function Bd(e, t, n, i) {
  const r = e.referenceType, o = n.enter("imageReference");
  let s = n.enter("label");
  const a = n.createTracker(i);
  let l = a.move("![");
  const u = n.safe(e.alt, {
    before: l,
    after: "]",
    ...a.current()
  });
  l += a.move(u + "]["), s();
  const d = n.stack;
  n.stack = [], s = n.enter("reference");
  const f = n.safe(n.associationId(e), {
    before: l,
    after: "]",
    ...a.current()
  });
  return s(), n.stack = d, o(), r === "full" || !u || u !== f ? l += a.move(f + "]") : r === "shortcut" ? l = l.slice(0, -1) : l += a.move("]"), l;
}
function Ay() {
  return "!";
}
jd.peek = My;
function jd(e, t, n) {
  let i = e.value || "", r = "`", o = -1;
  for (; new RegExp("(^|[^`])" + r + "([^`]|$)").test(i); )
    r += "`";
  for (/[^ \r\n]/.test(i) && (/^[ \r\n]/.test(i) && /[ \r\n]$/.test(i) || /^`|`$/.test(i)) && (i = " " + i + " "); ++o < n.unsafe.length; ) {
    const s = n.unsafe[o], a = n.compilePattern(s);
    let l;
    if (s.atBreak)
      for (; l = a.exec(i); ) {
        let u = l.index;
        i.charCodeAt(u) === 10 && i.charCodeAt(u - 1) === 13 && u--, i = i.slice(0, u) + " " + i.slice(l.index + 1);
      }
  }
  return r + i + r;
}
function My() {
  return "`";
}
function zd(e, t) {
  const n = Vo(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
_d.peek = Py;
function _d(e, t, n, i) {
  const r = Ro(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.createTracker(i);
  let a, l;
  if (zd(e, n)) {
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
  let u = s.move("[");
  return u += s.move(
    n.containerPhrasing(e, {
      before: u,
      after: "](",
      ...s.current()
    })
  ), u += s.move("]("), l(), // If there’s no url but there is a title…
  !e.url && e.title || // If there are control characters or whitespace.
  /[\0- \u007F]/.test(e.url) ? (l = n.enter("destinationLiteral"), u += s.move("<"), u += s.move(
    n.safe(e.url, { before: u, after: ">", ...s.current() })
  ), u += s.move(">")) : (l = n.enter("destinationRaw"), u += s.move(
    n.safe(e.url, {
      before: u,
      after: e.title ? " " : ")",
      ...s.current()
    })
  )), l(), e.title && (l = n.enter(`title${o}`), u += s.move(" " + r), u += s.move(
    n.safe(e.title, {
      before: u,
      after: r,
      ...s.current()
    })
  ), u += s.move(r), l()), u += s.move(")"), a(), u;
}
function Py(e, t, n) {
  return zd(e, n) ? "<" : "[";
}
Ud.peek = Ey;
function Ud(e, t, n, i) {
  const r = e.referenceType, o = n.enter("linkReference");
  let s = n.enter("label");
  const a = n.createTracker(i);
  let l = a.move("[");
  const u = n.containerPhrasing(e, {
    before: l,
    after: "]",
    ...a.current()
  });
  l += a.move(u + "]["), s();
  const d = n.stack;
  n.stack = [], s = n.enter("reference");
  const f = n.safe(n.associationId(e), {
    before: l,
    after: "]",
    ...a.current()
  });
  return s(), n.stack = d, o(), r === "full" || !u || u !== f ? l += a.move(f + "]") : r === "shortcut" ? l = l.slice(0, -1) : l += a.move("]"), l;
}
function Ey() {
  return "[";
}
function Fo(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function Dy(e) {
  const t = Fo(e), n = e.options.bulletOther;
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
function Ly(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function Wd(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function Ry(e, t, n, i) {
  const r = n.enter("list"), o = n.bulletCurrent;
  let s = e.ordered ? Ly(n) : Fo(n);
  const a = e.ordered ? s === "." ? ")" : "." : Dy(n);
  let l = t && n.bulletLastUsed ? s === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const d = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (s === "*" || s === "-") && // Empty first list item:
      d && (!d.children || !d.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), Wd(n) === s && d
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
  const u = n.containerFlow(e, i);
  return n.bulletLastUsed = s, n.bulletCurrent = o, r(), u;
}
function Vy(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function Fy(e, t, n, i) {
  const r = Vy(n);
  let o = n.bulletCurrent || Fo(n);
  t && t.type === "list" && t.ordered && (o = (typeof t.start == "number" && t.start > -1 ? t.start : 1) + (n.options.incrementListMarker === !1 ? 0 : t.children.indexOf(e)) + o);
  let s = o.length + 1;
  (r === "tab" || r === "mixed" && (t && t.type === "list" && t.spread || e.spread)) && (s = Math.ceil(s / 4) * 4);
  const a = n.createTracker(i);
  a.move(o + " ".repeat(s - o.length)), a.shift(s);
  const l = n.enter("listItem"), u = n.indentLines(
    n.containerFlow(e, a.current()),
    d
  );
  return l(), u;
  function d(f, h, p) {
    return h ? (p ? "" : " ".repeat(s)) + f : (p ? o : o + " ".repeat(s - o.length)) + f;
  }
}
function Iy(e, t, n, i) {
  const r = n.enter("paragraph"), o = n.enter("phrasing"), s = n.containerPhrasing(e, i);
  return o(), r(), s;
}
const $y = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  Ji([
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
    return $y(s);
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
Hd.peek = jy;
function Hd(e, t, n, i) {
  const r = By(n), o = n.enter("strong"), s = n.createTracker(i), a = s.move(r + r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const u = l.charCodeAt(0), d = Oi(
    i.before.charCodeAt(i.before.length - 1),
    u,
    r
  );
  d.inside && (l = jn(u) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = Oi(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + jn(f));
  const p = s.move(r + r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + p;
}
function jy(e, t, n) {
  return n.options.strong || "*";
}
function zy(e, t, n, i) {
  return n.safe(e.value, i);
}
function _y(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function Uy(e, t, n) {
  const i = (Wd(n) + (n.options.ruleSpaces ? " " : "")).repeat(_y(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Ns = {
  blockquote: uy,
  break: Ml,
  code: gy,
  definition: yy,
  emphasis: Vd,
  hardBreak: Ml,
  heading: Ty,
  html: $d,
  image: Od,
  imageReference: Bd,
  inlineCode: jd,
  link: _d,
  linkReference: Ud,
  list: Ry,
  listItem: Fy,
  paragraph: Iy,
  root: Oy,
  strong: Hd,
  text: zy,
  thematicBreak: Uy
};
function Wy() {
  return {
    enter: {
      table: Hy,
      tableData: El,
      tableHeader: El,
      tableRow: qy
    },
    exit: {
      codeText: Ky,
      table: Gy,
      tableData: Rr,
      tableHeader: Rr,
      tableRow: Rr
    }
  };
}
function Hy(e) {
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
function Gy(e) {
  this.exit(e), this.data.inTable = void 0;
}
function qy(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function Rr(e) {
  this.exit(e);
}
function El(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function Ky(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, Yy));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function Yy(e, t) {
  return t === "|" ? t : e;
}
function Xy(e) {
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
    join: [Qy],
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
  function s(p, m, x, v) {
    const w = d(p, x, v), N = w[0];
    if (N) {
      let k = p.align ? p.align.length : 0, S = -1;
      if (!k)
        for (; ++S < w.length; )
          w[S].length > k && (k = w[S].length);
      for (; N.length < k; ) N.push("");
    }
    return u(w, p.align);
  }
  function a(p, m, x, v) {
    const w = f(p, x, v), N = u([w]);
    return N.slice(0, N.indexOf(`
`));
  }
  function l(p, m, x, v) {
    const w = x.enter("tableCell"), N = x.enter("phrasing"), k = x.containerPhrasing(p, {
      ...v,
      before: o,
      after: o
    });
    return N(), w(), k;
  }
  function u(p, m) {
    return ly(p, {
      align: m,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function d(p, m, x) {
    const { children: v } = p;
    let w = -1;
    const N = [], k = m.enter("table");
    for (; ++w < v.length; )
      N[w] = f(v[w], m, x);
    return k(), N;
  }
  function f(p, m, x) {
    const { children: v } = p;
    let w = -1;
    const N = [], k = m.enter("tableRow");
    for (; ++w < v.length; )
      N[w] = l(v[w], p, m, x);
    return k(), N;
  }
  function h(p, m, x) {
    const v = Ns.inlineCode(p, m, x);
    if (!x.stack.includes("tableCell")) return v;
    const w = [];
    let N = 0, k = v.indexOf("|");
    for (; k !== -1; ) {
      let S = k;
      for (; S > N && v.charCodeAt(S - 1) === 92; )
        S--;
      w.push(v.slice(N, k)), (k - S) % 2 === 0 && w.push("\\"), N = k, k = v.indexOf("|", k + 1);
    }
    return w.push(v.slice(N)), w.join("");
  }
}
function Qy(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && Zy(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function Zy(e, t) {
  let n = !1;
  return Fd(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, Dn;
  }), !!((!e.depth || e.depth < 3) && Vo(e) && (t.options.setext || n));
}
function Jy() {
  return {
    exit: {
      taskListCheckValueChecked: Dl,
      taskListCheckValueUnchecked: Dl,
      paragraph: tb
    }
  };
}
function eb() {
  return {
    handlers: { paragraph: nb },
    join: [ib]
  };
}
function Dl(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function tb(e) {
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
function nb(e, t, n, i) {
  if (!t || t.type !== "listItem" || Gd(t) !== e)
    return Ns.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", o = n.createTracker(i);
  o.move(r);
  const s = Ns.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...o.current() }
  );
  return r + s;
}
function ib(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = Gd(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function Gd(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function rb() {
  return [
    E1(),
    Q1(),
    ty(),
    Wy(),
    Jy()
  ];
}
function sb(e) {
  return {
    extensions: [
      D1(),
      Z1(e),
      ny(),
      Xy(e),
      eb()
    ]
  };
}
function ki(e, t, n, i) {
  const r = e.length;
  let o = 0, s;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    s = Array.from(i), s.unshift(t, n), e.splice(...s);
  else
    for (n && e.splice(t, n); o < i.length; )
      s = i.slice(o, o + 1e4), s.unshift(t, 0), e.splice(...s), o += 1e4, t += 1e4;
}
const Ll = {}.hasOwnProperty;
function ob(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    ab(t, e[n]);
  return t;
}
function ab(e, t) {
  let n;
  for (n in t) {
    const r = (Ll.call(e, n) ? e[n] : void 0) || (e[n] = {}), o = t[n];
    let s;
    if (o)
      for (s in o) {
        Ll.call(r, s) || (r[s] = []);
        const a = o[s];
        lb(
          // @ts-expect-error Looks like a list.
          r[s],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function lb(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  ki(e, 0, 0, i);
}
const cb = {
  tokenize: mb,
  partial: !0
}, qd = {
  tokenize: gb,
  partial: !0
}, Kd = {
  tokenize: xb,
  partial: !0
}, Yd = {
  tokenize: yb,
  partial: !0
}, ub = {
  tokenize: bb,
  partial: !0
}, Xd = {
  name: "wwwAutolink",
  tokenize: hb,
  previous: Zd
}, Qd = {
  name: "protocolAutolink",
  tokenize: pb,
  previous: Jd
}, Tt = {
  name: "emailAutolink",
  tokenize: fb,
  previous: ef
}, ht = {};
function db() {
  return {
    text: ht
  };
}
let Rt = 48;
for (; Rt < 123; )
  ht[Rt] = Tt, Rt++, Rt === 58 ? Rt = 65 : Rt === 91 && (Rt = 97);
ht[43] = Tt;
ht[45] = Tt;
ht[46] = Tt;
ht[95] = Tt;
ht[72] = [Tt, Qd];
ht[104] = [Tt, Qd];
ht[87] = [Tt, Xd];
ht[119] = [Tt, Xd];
function fb(e, t, n) {
  const i = this;
  let r, o;
  return s;
  function s(f) {
    return !Ts(f) || !ef.call(i, i.previous) || Io(i.events) ? n(f) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(f));
  }
  function a(f) {
    return Ts(f) ? (e.consume(f), a) : f === 64 ? (e.consume(f), l) : n(f);
  }
  function l(f) {
    return f === 46 ? e.check(ub, d, u)(f) : f === 45 || f === 95 || Do(f) ? (o = !0, e.consume(f), l) : d(f);
  }
  function u(f) {
    return e.consume(f), r = !0, l;
  }
  function d(f) {
    return o && r && Bn(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(f)) : n(f);
  }
}
function hb(e, t, n) {
  const i = this;
  return r;
  function r(s) {
    return s !== 87 && s !== 119 || !Zd.call(i, i.previous) || Io(i.events) ? n(s) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(cb, e.attempt(qd, e.attempt(Kd, o), n), n)(s));
  }
  function o(s) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(s);
  }
}
function pb(e, t, n) {
  const i = this;
  let r = "", o = !1;
  return s;
  function s(f) {
    return (f === 72 || f === 104) && Jd.call(i, i.previous) && !Io(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(f), e.consume(f), a) : n(f);
  }
  function a(f) {
    if (Bn(f) && r.length < 5)
      return r += String.fromCodePoint(f), e.consume(f), a;
    if (f === 58) {
      const h = r.toLowerCase();
      if (h === "http" || h === "https")
        return e.consume(f), l;
    }
    return n(f);
  }
  function l(f) {
    return f === 47 ? (e.consume(f), o ? u : (o = !0, l)) : n(f);
  }
  function u(f) {
    return f === null || y1(f) || ze(f) || Gt(f) || Qi(f) ? n(f) : e.attempt(qd, e.attempt(Kd, d), n)(f);
  }
  function d(f) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(f);
  }
}
function mb(e, t, n) {
  let i = 0;
  return r;
  function r(s) {
    return (s === 87 || s === 119) && i < 3 ? (i++, e.consume(s), r) : s === 46 && i === 3 ? (e.consume(s), o) : n(s);
  }
  function o(s) {
    return s === null ? n(s) : t(s);
  }
}
function gb(e, t, n) {
  let i, r, o;
  return s;
  function s(u) {
    return u === 46 || u === 95 ? e.check(Yd, l, a)(u) : u === null || ze(u) || Gt(u) || u !== 45 && Qi(u) ? l(u) : (o = !0, e.consume(u), s);
  }
  function a(u) {
    return u === 95 ? i = !0 : (r = i, i = void 0), e.consume(u), s;
  }
  function l(u) {
    return r || i || !o ? n(u) : t(u);
  }
}
function xb(e, t) {
  let n = 0, i = 0;
  return r;
  function r(s) {
    return s === 40 ? (n++, e.consume(s), r) : s === 41 && i < n ? o(s) : s === 33 || s === 34 || s === 38 || s === 39 || s === 41 || s === 42 || s === 44 || s === 46 || s === 58 || s === 59 || s === 60 || s === 63 || s === 93 || s === 95 || s === 126 ? e.check(Yd, t, o)(s) : s === null || ze(s) || Gt(s) ? t(s) : (e.consume(s), r);
  }
  function o(s) {
    return s === 41 && i++, e.consume(s), r;
  }
}
function yb(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), o) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || ze(a) || Gt(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || ze(a) || Gt(a) ? t(a) : i(a);
  }
  function o(a) {
    return Bn(a) ? s(a) : n(a);
  }
  function s(a) {
    return a === 59 ? (e.consume(a), i) : Bn(a) ? (e.consume(a), s) : n(a);
  }
}
function bb(e, t, n) {
  return i;
  function i(o) {
    return e.consume(o), r;
  }
  function r(o) {
    return Do(o) ? n(o) : t(o);
  }
}
function Zd(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || ze(e);
}
function Jd(e) {
  return !Bn(e);
}
function ef(e) {
  return !(e === 47 || Ts(e));
}
function Ts(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || Do(e);
}
function Io(e) {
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
function vb(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const o = e[r].resolveAll;
    o && !i.includes(o) && (t = o(t, n), i.push(o));
  }
  return t;
}
function yt(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let o = 0;
  return s;
  function s(l) {
    return xt(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return xt(l) && o++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const wb = {
  partial: !0,
  tokenize: kb
};
function kb(e, t, n) {
  return i;
  function i(o) {
    return xt(o) ? yt(e, r, "linePrefix")(o) : r(o);
  }
  function r(o) {
    return o === null || ln(o) ? t(o) : n(o);
  }
}
const Nb = {
  tokenize: Db,
  partial: !0
};
function Tb() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: Mb,
        continuation: {
          tokenize: Pb
        },
        exit: Eb
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: Ab
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: Sb,
        resolveTo: Cb
      }
    }
  };
}
function Sb(e, t, n) {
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
    const u = Qn(i.sliceSerialize({
      start: s.end,
      end: i.now()
    }));
    return u.codePointAt(0) !== 94 || !o.includes(u.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function Cb(e, t) {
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
function Ab(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let o = 0, s;
  return a;
  function a(f) {
    return e.enter("gfmFootnoteCall"), e.enter("gfmFootnoteCallLabelMarker"), e.consume(f), e.exit("gfmFootnoteCallLabelMarker"), l;
  }
  function l(f) {
    return f !== 94 ? n(f) : (e.enter("gfmFootnoteCallMarker"), e.consume(f), e.exit("gfmFootnoteCallMarker"), e.enter("gfmFootnoteCallString"), e.enter("chunkString").contentType = "string", u);
  }
  function u(f) {
    if (
      // Too long.
      o > 999 || // Closing brace with nothing.
      f === 93 && !s || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      f === null || f === 91 || ze(f)
    )
      return n(f);
    if (f === 93) {
      e.exit("chunkString");
      const h = e.exit("gfmFootnoteCallString");
      return r.includes(Qn(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(f), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(f);
    }
    return ze(f) || (s = !0), o++, e.consume(f), f === 92 ? d : u;
  }
  function d(f) {
    return f === 91 || f === 92 || f === 93 ? (e.consume(f), o++, u) : u(f);
  }
}
function Mb(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let o, s = 0, a;
  return l;
  function l(m) {
    return e.enter("gfmFootnoteDefinition")._container = !0, e.enter("gfmFootnoteDefinitionLabel"), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), u;
  }
  function u(m) {
    return m === 94 ? (e.enter("gfmFootnoteDefinitionMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionMarker"), e.enter("gfmFootnoteDefinitionLabelString"), e.enter("chunkString").contentType = "string", d) : n(m);
  }
  function d(m) {
    if (
      // Too long.
      s > 999 || // Closing brace with nothing.
      m === 93 && !a || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      m === null || m === 91 || ze(m)
    )
      return n(m);
    if (m === 93) {
      e.exit("chunkString");
      const x = e.exit("gfmFootnoteDefinitionLabelString");
      return o = Qn(i.sliceSerialize(x)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return ze(m) || (a = !0), s++, e.consume(m), m === 92 ? f : d;
  }
  function f(m) {
    return m === 91 || m === 92 || m === 93 ? (e.consume(m), s++, d) : d(m);
  }
  function h(m) {
    return m === 58 ? (e.enter("definitionMarker"), e.consume(m), e.exit("definitionMarker"), r.includes(o) || r.push(o), yt(e, p, "gfmFootnoteDefinitionWhitespace")) : n(m);
  }
  function p(m) {
    return t(m);
  }
}
function Pb(e, t, n) {
  return e.check(wb, t, e.attempt(Nb, t, n));
}
function Eb(e) {
  e.exit("gfmFootnoteDefinition");
}
function Db(e, t, n) {
  const i = this;
  return yt(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(o) {
    const s = i.events[i.events.length - 1];
    return s && s[1].type === "gfmFootnoteDefinitionIndent" && s[2].sliceSerialize(s[1], !0).length === 4 ? t(o) : n(o);
  }
}
function Lb(e) {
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
        let u = l;
        for (; u--; )
          if (s[u][0] === "exit" && s[u][1].type === "strikethroughSequenceTemporary" && s[u][1]._open && // If the sizes are the same:
          s[l][1].end.offset - s[l][1].start.offset === s[u][1].end.offset - s[u][1].start.offset) {
            s[l][1].type = "strikethroughSequence", s[u][1].type = "strikethroughSequence";
            const d = {
              type: "strikethrough",
              start: Object.assign({}, s[u][1].start),
              end: Object.assign({}, s[l][1].end)
            }, f = {
              type: "strikethroughText",
              start: Object.assign({}, s[u][1].end),
              end: Object.assign({}, s[l][1].start)
            }, h = [["enter", d, a], ["enter", s[u][1], a], ["exit", s[u][1], a], ["enter", f, a]], p = a.parser.constructs.insideSpan.null;
            p && ki(h, h.length, 0, vb(p, s.slice(u + 1, l), a)), ki(h, h.length, 0, [["exit", f, a], ["enter", s[l][1], a], ["exit", s[l][1], a], ["exit", d, a]]), ki(s, u - 1, l - u + 3, h), l = u + h.length - 2;
            break;
          }
      }
    for (l = -1; ++l < s.length; )
      s[l][1].type === "strikethroughSequenceTemporary" && (s[l][1].type = "data");
    return s;
  }
  function o(s, a, l) {
    const u = this.previous, d = this.events;
    let f = 0;
    return h;
    function h(m) {
      return u === 126 && d[d.length - 1][1].type !== "characterEscape" ? l(m) : (s.enter("strikethroughSequenceTemporary"), p(m));
    }
    function p(m) {
      const x = $i(u);
      if (m === 126)
        return f > 1 ? l(m) : (s.consume(m), f++, p);
      if (f < 2 && !n) return l(m);
      const v = s.exit("strikethroughSequenceTemporary"), w = $i(m);
      return v._open = !w || w === 2 && !!x, v._close = !x || x === 2 && !!w, a(m);
    }
  }
}
class Rb {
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
    Vb(this, t, n, i);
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
function Vb(e, t, n, i) {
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
function Fb(e, t) {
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
function Ib() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: $b,
        resolveAll: Ob
      }
    }
  };
}
function $b(e, t, n) {
  const i = this;
  let r = 0, o = 0, s;
  return a;
  function a(y) {
    let O = i.events.length - 1;
    for (; O > -1; ) {
      const {
        type: J
      } = i.events[O][1];
      if (J === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      J === "linePrefix")
        O--;
      else
        break;
    }
    const W = O > -1 ? i.events[O][1].type : null, $ = W === "tableHead" || W === "tableRow" ? P : l;
    return $ === P && i.parser.lazy[i.now().line] ? n(y) : $(y);
  }
  function l(y) {
    return e.enter("tableHead"), e.enter("tableRow"), u(y);
  }
  function u(y) {
    return y === 124 || (s = !0, o += 1), d(y);
  }
  function d(y) {
    return y === null ? n(y) : ln(y) ? o > 1 ? (o = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(y), e.exit("lineEnding"), p) : n(y) : xt(y) ? yt(e, d, "whitespace")(y) : (o += 1, s && (s = !1, r += 1), y === 124 ? (e.enter("tableCellDivider"), e.consume(y), e.exit("tableCellDivider"), s = !0, d) : (e.enter("data"), f(y)));
  }
  function f(y) {
    return y === null || y === 124 || ze(y) ? (e.exit("data"), d(y)) : (e.consume(y), y === 92 ? h : f);
  }
  function h(y) {
    return y === 92 || y === 124 ? (e.consume(y), f) : f(y);
  }
  function p(y) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(y) : (e.enter("tableDelimiterRow"), s = !1, xt(y) ? yt(e, m, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(y) : m(y));
  }
  function m(y) {
    return y === 45 || y === 58 ? v(y) : y === 124 ? (s = !0, e.enter("tableCellDivider"), e.consume(y), e.exit("tableCellDivider"), x) : M(y);
  }
  function x(y) {
    return xt(y) ? yt(e, v, "whitespace")(y) : v(y);
  }
  function v(y) {
    return y === 58 ? (o += 1, s = !0, e.enter("tableDelimiterMarker"), e.consume(y), e.exit("tableDelimiterMarker"), w) : y === 45 ? (o += 1, w(y)) : y === null || ln(y) ? S(y) : M(y);
  }
  function w(y) {
    return y === 45 ? (e.enter("tableDelimiterFiller"), N(y)) : M(y);
  }
  function N(y) {
    return y === 45 ? (e.consume(y), N) : y === 58 ? (s = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(y), e.exit("tableDelimiterMarker"), k) : (e.exit("tableDelimiterFiller"), k(y));
  }
  function k(y) {
    return xt(y) ? yt(e, S, "whitespace")(y) : S(y);
  }
  function S(y) {
    return y === 124 ? m(y) : y === null || ln(y) ? !s || r !== o ? M(y) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(y)) : M(y);
  }
  function M(y) {
    return n(y);
  }
  function P(y) {
    return e.enter("tableRow"), A(y);
  }
  function A(y) {
    return y === 124 ? (e.enter("tableCellDivider"), e.consume(y), e.exit("tableCellDivider"), A) : y === null || ln(y) ? (e.exit("tableRow"), t(y)) : xt(y) ? yt(e, A, "whitespace")(y) : (e.enter("data"), C(y));
  }
  function C(y) {
    return y === null || y === 124 || ze(y) ? (e.exit("data"), A(y)) : (e.consume(y), y === 92 ? L : C);
  }
  function L(y) {
    return y === 92 || y === 124 ? (e.consume(y), C) : C(y);
  }
}
function Ob(e, t) {
  let n = -1, i = !0, r = 0, o = [0, 0, 0, 0], s = [0, 0, 0, 0], a = !1, l = 0, u, d, f;
  const h = new Rb();
  for (; ++n < e.length; ) {
    const p = e[n], m = p[1];
    p[0] === "enter" ? m.type === "tableHead" ? (a = !1, l !== 0 && (Rl(h, t, l, u, d), d = void 0, l = 0), u = {
      type: "table",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", u, t]])) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (i = !0, f = void 0, o = [0, 0, 0, 0], s = [0, n + 1, 0, 0], a && (a = !1, d = {
      type: "tableBody",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", d, t]])), r = m.type === "tableDelimiterRow" ? 2 : d ? 3 : 1) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") ? (i = !1, s[2] === 0 && (o[1] !== 0 && (s[0] = s[1], f = oi(h, t, o, r, void 0, f), o = [0, 0, 0, 0]), s[2] = n)) : m.type === "tableCellDivider" && (i ? i = !1 : (o[1] !== 0 && (s[0] = s[1], f = oi(h, t, o, r, void 0, f)), o = s, s = [o[1], n, 0, 0])) : m.type === "tableHead" ? (a = !0, l = n) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (l = n, o[1] !== 0 ? (s[0] = s[1], f = oi(h, t, o, r, n, f)) : s[1] !== 0 && (f = oi(h, t, s, r, n, f)), r = 0) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") && (s[3] = n);
  }
  for (l !== 0 && Rl(h, t, l, u, d), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const p = t.events[n];
    p[0] === "enter" && p[1].type === "table" && (p[1]._align = Fb(t.events, n));
  }
  return e;
}
function oi(e, t, n, i, r, o) {
  const s = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (o.end = Object.assign({}, tn(t.events, n[0])), e.add(n[0], 0, [["exit", o, t]]));
  const l = tn(t.events, n[1]);
  if (o = {
    type: s,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", o, t]]), n[2] !== 0) {
    const u = tn(t.events, n[2]), d = tn(t.events, n[3]), f = {
      type: a,
      start: Object.assign({}, u),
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
  return r !== void 0 && (o.end = Object.assign({}, tn(t.events, r)), e.add(r, 0, [["exit", o, t]]), o = void 0), o;
}
function Rl(e, t, n, i, r) {
  const o = [], s = tn(t.events, n);
  r && (r.end = Object.assign({}, s), o.push(["exit", r, t])), i.end = Object.assign({}, s), o.push(["exit", i, t]), e.add(n + 1, 0, o);
}
function tn(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const Bb = {
  name: "tasklistCheck",
  tokenize: zb
};
function jb() {
  return {
    text: {
      91: Bb
    }
  };
}
function zb(e, t, n) {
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
    return ze(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), s) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), s) : n(l);
  }
  function s(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return ln(l) ? t(l) : xt(l) ? e.check({
      tokenize: _b
    }, t, n)(l) : n(l);
  }
}
function _b(e, t, n) {
  return yt(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function Ub(e) {
  return ob([
    db(),
    Tb(),
    Lb(e),
    Ib(),
    jb()
  ]);
}
const Wb = {};
function Hb(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || Wb, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), o = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), s = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(Ub(n)), o.push(rb()), s.push(sb(n));
}
const Gb = ["img"], qb = {
  p: ({ node: e, ...t }) => /* @__PURE__ */ c("p", { className: "text-pretty [&:not(:first-child)]:mt-2", ...t }),
  ol: ({ node: e, ...t }) => /* @__PURE__ */ c("ol", { className: "mt-2 list-decimal space-y-2 pl-7 marker:font-mono marker:text-[11px] marker:text-accent-ink", ...t }),
  ul: ({ node: e, ...t }) => /* @__PURE__ */ c("ul", { className: "mt-2 list-disc space-y-2 pl-7 marker:text-faint", ...t }),
  strong: ({ node: e, ...t }) => /* @__PURE__ */ c("strong", { className: "font-semibold text-ink", ...t }),
  // A fenced block is a <pre> around a <code>; the pre resets the pill so the
  // block reads as one surface. The className merge keeps react-markdown's
  // language-* class, which it sets on fenced code only.
  pre: ({ node: e, ...t }) => /* @__PURE__ */ c("pre", { className: "mt-2 overflow-x-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] text-ink-soft [&_code]:rounded-none [&_code]:bg-transparent [&_code]:px-0 [&_code]:text-[inherit]", ...t }),
  code: ({ node: e, className: t, ...n }) => /* @__PURE__ */ c("code", { className: I("rounded-[3px] bg-raised px-1 font-mono text-[0.85em] text-ink", t), ...n }),
  // Replies compare sizes in tables. The wrapper scrolls a wide one sideways
  // instead of letting it push the chat column wider.
  table: ({ node: e, ...t }) => /* @__PURE__ */ c("div", { className: "mt-2 overflow-x-auto", children: /* @__PURE__ */ c("table", { className: "w-full border-collapse text-left text-[12.5px] leading-[18px]", ...t }) }),
  th: ({ node: e, ...t }) => /* @__PURE__ */ c("th", { className: "border-b border-line px-2 py-1.5 align-bottom font-semibold text-ink first:pl-0", ...t }),
  td: ({ node: e, ...t }) => /* @__PURE__ */ c("td", { className: "border-b border-line px-2 py-1.5 align-top first:pl-0", ...t }),
  a: ({ node: e, ...t }) => /* @__PURE__ */ c("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t })
}, Kb = [Hb];
function Ek({ content: e, streaming: t = !1 }) {
  return /* @__PURE__ */ c("div", { className: I(t && "md-streaming"), children: /* @__PURE__ */ c(
    Hf,
    {
      skipHtml: !0,
      remarkPlugins: Kb,
      disallowedElements: Gb,
      components: qb,
      children: e
    }
  ) });
}
const Yb = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function Xb(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function Vl({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ c("span", { className: "mono-caption shrink-0 text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ c("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function Dk({ spec: e }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ c("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ g("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ c(H, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ g("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ c("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ c("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((t) => {
        const n = t.drawing;
        if (n) return /* @__PURE__ */ g("div", { children: [
          /* @__PURE__ */ g("dt", { className: "sr-only", children: [
            Ve(t.name),
            " from drawing"
          ] }),
          /* @__PURE__ */ c("dd", { children: /* @__PURE__ */ g("details", { className: "group", children: [
            /* @__PURE__ */ g("summary", { className: "flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-control text-xs text-ink-soft hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", children: [
              /* @__PURE__ */ c("span", { className: "min-w-0 flex-1 break-words", children: Ve(t.name) }),
              /* @__PURE__ */ g("span", { className: "mono-value text-ink", children: [
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ g("span", { className: "mono-caption flex w-24 shrink-0 items-center justify-end gap-1 text-accent-ink", children: [
                "Page ",
                n.page,
                /* @__PURE__ */ c("span", { "aria-hidden": "true", className: "-rotate-90 group-open:rotate-0", children: /* @__PURE__ */ c(H, { name: "chevron-down" }) })
              ] })
            ] }),
            /* @__PURE__ */ g("figure", { className: "flex flex-col gap-1.5 py-1", children: [
              n.preview && /* @__PURE__ */ c(
                "img",
                {
                  className: "max-h-40 w-full rounded-control border border-line-soft bg-white object-contain",
                  src: `data:image/jpeg;base64,${n.preview}`,
                  alt: `Drawing detail on page ${n.page}, ${n.leader} leader`
                }
              ),
              /* @__PURE__ */ g("figcaption", { className: "text-xs leading-4 text-ink-soft", children: [
                Ve(n.view),
                " view · ",
                n.label,
                n.hidden ? " · Hidden edge" : ""
              ] })
            ] })
          ] }) })
        ] }, t.name);
        const i = Xb(t);
        return /* @__PURE__ */ g(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: t.provisional ? `${t.how} · a best guess until it is measured` : t.how,
            children: [
              /* @__PURE__ */ c("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Ve(t.name) }),
              /* @__PURE__ */ g("dd", { className: "mono-value text-ink", children: [
                t.provisional ? "~" : "",
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ c("dd", { className: i === "measured" ? "mono-caption w-24 shrink-0 text-right text-accent-ink [letter-spacing:0.06em]" : "mono-caption w-24 shrink-0 text-right text-muted [letter-spacing:0.06em]", children: Yb[i] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ c(Vl, { children: "Done when" }),
        /* @__PURE__ */ c("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ c("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ c(Vl, { children: `${e.params.length} slider${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ c("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ c("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: Ve(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function Qb(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function Lk({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: o
}) {
  const s = e.stale_parts ?? [], a = t ? s.filter((d) => t.includes(d)) : s, l = Qb(e), u = e.provisional && n;
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ g("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ c(H, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ c("span", { className: "mono-caption text-warn [letter-spacing:0.1em]", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ g("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ c("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Ve(e.name) }),
        l ? /* @__PURE__ */ g("span", { className: "mono-value text-muted line-through", children: [
          e.previous_value_mm,
          " mm"
        ] }) : null,
        /* @__PURE__ */ g("span", { className: "mono-value text-ink", children: [
          e.value_mm,
          " mm"
        ] })
      ] }),
      /* @__PURE__ */ c("p", { className: "text-xs leading-4 text-muted", children: e.how }),
      u || i ? /* @__PURE__ */ g("div", { className: "mt-0.5 flex items-center gap-1.5", children: [
        u ? /* @__PURE__ */ c(
          "button",
          {
            type: "button",
            onClick: () => n(e.name),
            className: "btn-label chrome rounded-control focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent bg-ink px-2 py-1 text-ground transition-colors hover:bg-ink-soft",
            children: "Accept"
          }
        ) : null,
        i ? /* @__PURE__ */ c(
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
        /* @__PURE__ */ c("span", { className: "size-1.5 shrink-0 rounded-full bg-warn" }),
        /* @__PURE__ */ c("span", { className: "mono-caption min-w-0 flex-1 truncate text-warn [letter-spacing:0.08em]", children: a.length === 1 ? `${a[0]} is stale` : `${a.length} parts stale · ${a.join(", ")}` }),
        r ? /* @__PURE__ */ c(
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
function Rk(e) {
  const t = /* @__PURE__ */ new Set();
  let n = [];
  for (const { id: i, role: r, payload: o } of e)
    if (r === "user") n = [];
    else if (o?.type === "designs") n.push({ id: i, part: o.part_name });
    else if (o?.tool === "write_part_source" || o?.tool === "edit_part_source") {
      if (o.type === "step" && o.step.status === "failed") continue;
      const s = o.type === "build" ? o.build.part_name : o.type === "step" ? o.step.object : null;
      for (const a of n) (!a.part || a.part === s) && t.add(a.id);
    }
  return t;
}
function Vk({ designs: e, onChoose: t }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ c("div", { className: "chrome flex h-[30px] items-center border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ c("span", { className: "mono-label text-ink", children: t ? "Choose a design" : "Two designs" }) }),
    /* @__PURE__ */ c("div", { className: "grid grid-cols-2 divide-x divide-line-soft", children: e.map((n, i) => /* @__PURE__ */ g("div", { className: "flex min-w-0 flex-col gap-1.5 px-3 pt-2.5 pb-3", children: [
      /* @__PURE__ */ c(
        "img",
        {
          src: `data:image/png;base64,${n.picture}`,
          alt: n.method,
          className: "aspect-[4/3] w-full rounded-control bg-raised object-contain"
        }
      ),
      /* @__PURE__ */ g("span", { className: "text-xs leading-4 text-ink", children: [
        i + 1,
        ". ",
        n.method
      ] }),
      /* @__PURE__ */ c("p", { className: "flex-1 text-xs leading-4 text-muted", children: n.tradeoff }),
      t ? /* @__PURE__ */ c(
        "button",
        {
          type: "button",
          onClick: () => t(n),
          className: "btn-label chrome mt-0.5 self-start rounded-control focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent bg-ink px-2 py-1 text-ground transition-colors hover:bg-ink-soft",
          children: "Use this one"
        }
      ) : null
    ] }, n.method)) })
  ] });
}
const Zb = {
  accent: "bg-accent text-white hover:bg-accent-hover",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, Jb = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, xe = Is(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: o, children: s, type: a = "button", ...l }, u) {
  return /* @__PURE__ */ g(
    "button",
    {
      ref: u,
      type: a,
      className: I(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
        Zb[t],
        Jb[n],
        i && "pl-2.5",
        r && "pr-2.5",
        o
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ c(H, { name: i }) : null,
        s,
        r ? /* @__PURE__ */ c(H, { name: r }) : null
      ]
    }
  );
});
function tr({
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
        /* @__PURE__ */ c(H, { name: e }),
        /* @__PURE__ */ c("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const ev = fe.out;
function Ss({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  className: r
}) {
  const o = Ye(), s = he(), a = R([]), [l, u] = V(null), d = e.findIndex((x) => x.value === n), f = d < 0 && n ? 0 : d, h = l ?? Math.max(f, 0), p = (x) => {
    const v = (x + e.length) % e.length;
    a.current[v]?.focus();
  }, m = (x) => {
    x !== n && (At("toggle"), i(x));
  };
  return /* @__PURE__ */ c(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (x) => {
        x.currentTarget.contains(x.relatedTarget) || u(null);
      },
      className: I(
        "chrome grid auto-cols-fr grid-flow-col gap-px rounded-[3px] border border-line bg-raised p-[2px]",
        r
      ),
      children: e.map((x, v) => /* @__PURE__ */ g(
        "button",
        {
          ref: (w) => {
            a.current[v] = w;
          },
          type: "button",
          role: "radio",
          "aria-checked": v === f,
          tabIndex: v === h ? 0 : -1,
          onFocus: () => u(v),
          onClick: () => m(x.value),
          onKeyDown: (w) => {
            if (w.key === "ArrowRight" || w.key === "ArrowDown") p(v + 1);
            else if (w.key === "ArrowLeft" || w.key === "ArrowUp") p(v - 1);
            else if (w.key === "Home") p(0);
            else if (w.key === "End") p(e.length - 1);
            else if (w.key === "Enter" || w.key === " ") m(x.value);
            else return;
            w.preventDefault();
          },
          className: I(
            "mono-label relative flex h-6 items-center justify-center rounded-[3px] px-2.5 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            v === f ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            v === f ? /* @__PURE__ */ c(
              q.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: s ? 0 : Q.settle, ease: ev },
                className: "absolute inset-0 rounded-[3px] bg-ground"
              }
            ) : null,
            /* @__PURE__ */ c("span", { className: "relative", children: x.label })
          ]
        },
        x.value
      ))
    }
  );
}
const tv = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], nv = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function Fk(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function Ik({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, o] = V(""), [s, a] = V(null), [l, u] = V(""), [d, f] = V(null), [h, p] = V(null), m = e.filter((P) => P.state !== "open"), x = e.find((P) => P.state === "open"), [v, w] = V(x?.id);
  if (x && v !== x.id && (w(x.id), o(""), f(null)), !x) return null;
  const N = s ?? x.unit, k = h === x.id || !!i, S = async (P) => {
    if (!(!t || k)) {
      p(x.id), f(null);
      try {
        await t(x, P);
      } catch (A) {
        f(A instanceof Error ? A.message : String(A));
      } finally {
        p(null);
      }
    }
  }, M = (P) => {
    P.preventDefault(), r.trim() && S({ size: r.trim(), unit: N, how: l || void 0 });
  };
  return /* @__PURE__ */ g("section", { "aria-label": `Size needed: ${Ve(x.name)}`, className: "flex flex-col gap-3", children: [
    m.length > 0 ? /* @__PURE__ */ c("dl", { className: "flex flex-col gap-1.5", children: m.map((P) => /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ c("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: Ve(P.name) }),
      /* @__PURE__ */ g("dd", { className: "mono-value text-ink", children: [
        P.state === "guessed" ? "~" : "",
        P.value_mm,
        " mm"
      ] })
    ] }, P.id)) }) : null,
    /* @__PURE__ */ g("form", { onSubmit: M, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ c("span", { className: "mono-label truncate text-ink", children: Ve(x.name) }),
        /* @__PURE__ */ g("span", { className: "flex shrink-0 items-center gap-2.5", children: [
          e.length > 1 ? /* @__PURE__ */ g("span", { className: "mono-caption text-muted", children: [
            m.length + 1,
            " of ",
            e.length
          ] }) : null,
          t ? /* @__PURE__ */ c(
            "button",
            {
              type: "button",
              "aria-label": `Skip ${Ve(x.name)}`,
              disabled: k,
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
          x.diagram ? /* @__PURE__ */ c("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${x.diagram}`, alt: `Where to measure ${Ve(x.name)}` }) : null,
          /* @__PURE__ */ c("p", { className: "text-chat text-ink", children: x.measure }),
          /* @__PURE__ */ c("p", { className: "text-xs leading-[17px] text-muted", children: x.why })
        ] }),
        t ? /* @__PURE__ */ g(Y, { children: [
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ g("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ c(
                "input",
                {
                  "aria-label": `${Ve(x.name)} in ${N === "in" ? "inches" : "millimeters"}`,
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
              /* @__PURE__ */ c(Ss, { label: "Unit", options: tv, value: N, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ c("p", { id: `${x.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ c(Ss, { label: "Measured with", options: nv, value: l, onValueChange: u }),
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ c(xe, { type: "submit", variant: "accent", size: "md", disabled: k || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ g("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ g(xe, { className: "grow whitespace-nowrap", disabled: k, onClick: () => {
                S({ guess: !0 });
              }, children: [
                "I don't know, use ",
                x.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ c(xe, { className: "grow whitespace-nowrap", disabled: k, onClick: () => n(x), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ c("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ c("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, x.id)
  ] });
}
function iv(e, t) {
  const n = new Ni();
  for (const i of e.children) {
    const r = i.userData.piece;
    if (!r) continue;
    const o = t?.track.pieces.indexOf(r.index) ?? -1;
    if (n.identity(), t && o >= 0) {
      const { track: s, frame: a } = t;
      if ("axis" in s) {
        const l = new X(...s.origin);
        n.makeRotationAxis(new X(...s.axis), (s.positions[a] - s.at) * Math.PI / 180), n.setPosition(l.clone().sub(l.clone().applyMatrix4(n)));
      } else
        n.fromArray([...s.matrices[o][a], 0, 0, 0, 1]).transpose();
    }
    n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function tf(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function $k(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(tf) ? "mm" : "°";
}
function rv(e, t, n, i, r, o, s) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && tf(a)) {
    const l = a[0], u = a[a.length - 1], d = new X(u[3] - l[3], u[7] - l[7], u[11] - l[11]), f = i.localToWorld(i.worldToLocal(n.clone()).add(d)).project(r), h = n.clone().project(r), p = new cn((f.x - h.x) * o / 2, (h.y - f.y) * s / 2);
    if (p.length() > 2) return p.setLength(Math.max(48, p.length()));
  }
  return new cn(Math.min(260, o * 0.45), 0);
}
function Fl(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function sv(e, t, n) {
  const i = new AbortController(), r = { passive: !1, signal: i.signal };
  let o = null, s = null, a = null;
  function l(h, p) {
    (h.x !== p.x || h.y !== p.y) && t.pan(p.x - h.x, p.y - h.y);
    const m = p.span / h.span;
    m > 0 && Number.isFinite(m) && m !== 1 && t.pinchAt(p.x, p.y, m);
  }
  function u(h) {
    const { start: p, points: m } = h.detail;
    if (!m) {
      a && (t.enabled = !0), a = null;
      return;
    }
    if (!p && !a) return;
    const [x, v] = m.map(([N, k]) => ({ clientX: N * innerWidth, clientY: k * innerHeight }));
    if (p) {
      if (![x, v].every((N) => document.elementFromPoint(N.clientX, N.clientY) === e)) return;
      s = o = null, t.enabled = !1, t.stopMotion(), n();
    }
    const w = Fl(x, v);
    a && !p && l(a, w), a = w;
  }
  window.addEventListener("nurb-touch", u, r);
  function d(h) {
    if (!t.enabled || t.hasTouchPair()) return;
    const p = h.targetTouches;
    if (p.length !== 2) {
      o = null;
      return;
    }
    h.preventDefault(), n();
    const m = Fl(p[0], p[1]);
    o && h.type === "touchmove" && l(o, m), o = m;
  }
  function f(h) {
    if (h.preventDefault(), n(), !t.enabled || t.hasTouchPair()) {
      s = null;
      return;
    }
    const { clientX: p, clientY: m, scale: x } = h, v = { x: p, y: m, span: x };
    h.type === "gesturechange" && s && !o && l(s, v), s = h.type === "gestureend" ? null : v;
  }
  for (const h of ["touchstart", "touchmove", "touchend", "touchcancel"])
    e.addEventListener(h, d, r);
  for (const h of ["gesturestart", "gesturechange", "gestureend"])
    e.addEventListener(h, f, r);
  return () => i.abort();
}
class ov extends ch {
  constructor() {
    super(...arguments), this.zoomToCursor = !0, this.enableDamping = !0, this.dampingFactor = 0.22;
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
}
const av = fe.out;
function nr({
  label: e,
  items: t,
  align: n = "right",
  above: i,
  className: r,
  menuClassName: o,
  trigger: s,
  footer: a,
  portal: l,
  disabled: u,
  triggerClassName: d,
  onOpenChange: f,
  filter: h
}) {
  const [p, m] = V(!1), [x, v] = V(""), [w, N] = V(), k = R(null), S = R(null), M = R(null), P = Ye(), A = R(f);
  A.current = f, j(() => {
    A.current?.(p), p || v("");
  }, [p]);
  const C = x.trim().toLowerCase(), L = C ? t.filter((y) => typeof y.label == "string" && y.label.toLowerCase().includes(C)) : t;
  return nt(() => {
    if (!p || !l) return;
    const y = M.current?.getBoundingClientRect();
    y && N({
      position: "fixed",
      ...i ? { bottom: window.innerHeight - y.top + 4 } : { top: y.bottom + 4 },
      ...n === "right" ? { right: window.innerWidth - y.right } : { left: y.left }
    });
  }, [p, l, n, i]), j(() => {
    if (!p) return;
    const y = (W) => {
      const $ = W.target;
      !k.current?.contains($) && !S.current?.contains($) && m(!1);
    }, O = (W) => {
      W.key === "Escape" && (m(!1), M.current?.focus());
    };
    return document.addEventListener("pointerdown", y), document.addEventListener("keydown", O), () => {
      document.removeEventListener("pointerdown", y), document.removeEventListener("keydown", O);
    };
  }, [p]), /* @__PURE__ */ g("div", { ref: k, className: I("relative", r), children: [
    /* @__PURE__ */ c(
      "button",
      {
        ref: M,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": p,
        "aria-controls": P,
        disabled: u,
        onClick: (y) => {
          y.preventDefault(), y.stopPropagation(), m((O) => !O);
        },
        onKeyDown: (y) => {
          y.stopPropagation(), y.key === "Escape" && m(!1);
        },
        className: I(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (s ? "rounded-full" : "size-5"),
          !s && (p ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: s ? s(p) : /* @__PURE__ */ c(H, { name: "dots" })
      }
    ),
    of(
      l,
      /* @__PURE__ */ c(Me, { children: p ? /* @__PURE__ */ g(
        sf,
        {
          id: P,
          ref: S,
          style: l ? w ?? { position: "fixed", top: 0, left: 0, visibility: "hidden" } : void 0,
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
              /* @__PURE__ */ c(H, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ c(
                "input",
                {
                  ref: lv,
                  value: x,
                  onChange: (y) => v(y.target.value),
                  onKeyDown: (y) => {
                    y.key === "Enter" && L[0] && (L[0].onSelect(), m(!1));
                  },
                  placeholder: h,
                  "aria-label": h,
                  className: "mono-id min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            h && L.length === 0 ? /* @__PURE__ */ c("div", { className: "mono-id flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ c(
              rf,
              {
                items: L,
                onPick: (y) => {
                  y.onSelect(), y.keepOpen || m(!1);
                }
              }
            ),
            a ? /* @__PURE__ */ c("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-raised px-3 py-2 font-mono text-[9.5px] leading-3 tracking-[0.08em] text-muted uppercase", children: a }) : null
          ]
        }
      ) : null })
    )
  ] });
}
function nf() {
  const [e, t] = V(null), [n, i] = V(), r = R(null), o = Ye();
  nt(() => {
    if (!e || !r.current) return;
    const { width: l, height: u } = r.current.getBoundingClientRect();
    i({
      position: "fixed",
      left: Math.max(8, Math.min(e.x, window.innerWidth - l - 8)),
      top: Math.max(8, Math.min(e.y, window.innerHeight - u - 8))
    });
  }, [e]), j(() => {
    if (!e) return;
    const l = (f) => {
      r.current?.contains(f.target) || t(null);
    }, u = (f) => f.key === "Escape" && t(null), d = () => t(null);
    return document.addEventListener("pointerdown", l, !0), document.addEventListener("keydown", u), window.addEventListener("blur", d), window.addEventListener("scroll", d, !0), () => {
      document.removeEventListener("pointerdown", l, !0), document.removeEventListener("keydown", u), window.removeEventListener("blur", d), window.removeEventListener("scroll", d, !0);
    };
  }, [e]);
  const s = (l, u) => {
    u?.length && (l.preventDefault(), l.stopPropagation(), i({ position: "fixed", left: l.clientX, top: l.clientY, visibility: "hidden" }), t({ x: l.clientX, y: l.clientY, items: u }));
  }, a = of(
    !0,
    /* @__PURE__ */ c(Me, { children: e ? /* @__PURE__ */ c(
      sf,
      {
        id: o,
        ref: r,
        style: n,
        className: "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ c(
          rf,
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
function rf({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ c(Y, { children: e.map((i, r) => /* @__PURE__ */ g(Fs, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ g(Y, { children: [
      r > 0 ? /* @__PURE__ */ c("div", { className: "my-1 border-t border-line-soft", role: "separator" }) : null,
      /* @__PURE__ */ c("div", { className: "flex h-6 items-center px-3 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: i.section })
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
          n ? /* @__PURE__ */ c("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ c(H, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ c(H, { name: i.icon }) : null,
          /* @__PURE__ */ c("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ c("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function sf({
  id: e,
  ref: t,
  style: n,
  className: i,
  children: r
}) {
  const o = V0();
  return /* @__PURE__ */ c(
    q.div,
    {
      id: e,
      ref: t,
      role: o ? "menu" : "presentation",
      "aria-hidden": o ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: Q.tick, ease: av },
      style: n,
      className: i,
      children: r
    }
  );
}
function lv(e) {
  e?.focus({ preventScroll: !0 });
}
function of(e, t) {
  return e && typeof document < "u" ? Cc(t, document.body) : t;
}
const Le = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, af = Object.keys(Le);
function Qt(e, t, n, i) {
  const r = Array.from({ length: 9 }, (o, s) => {
    const a = s % 3 - 1, l = 1 - Math.floor(s / 3), u = Le[e].map((f, h) => f + a * n[h] + l * i[h]), d = af.filter((f) => Le[f].some((h, p) => h && h === u[p])).join(" ");
    return { direction: u, label: d, center: s === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const cv = [
  Qt("Front", "rotateY(0deg)", Le.Right, Le.Top),
  Qt("Right", "rotateY(90deg)", Le.Back, Le.Top),
  Qt("Back", "rotateY(180deg)", Le.Left, Le.Top),
  Qt("Left", "rotateY(-90deg)", Le.Front, Le.Top),
  Qt("Top", "rotateX(90deg)", Le.Right, Le.Back),
  Qt("Bottom", "rotateX(-90deg)", Le.Right, Le.Front)
];
function uv(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function dv({ cube: e, snap: t }) {
  const [n, i] = V("");
  return /* @__PURE__ */ g(
    "div",
    {
      className: "pointer-events-auto flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (r) => r.stopPropagation(),
      onPointerUp: (r) => r.stopPropagation(),
      onPointerMove: (r) => r.stopPropagation(),
      children: [
        /* @__PURE__ */ c("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ c("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: cv.map(({ name: r, rotation: o, cells: s }) => /* @__PURE__ */ c(
          "div",
          {
            className: "absolute inset-0 grid grid-cols-[12px_1fr_12px] grid-rows-[12px_1fr_12px] bg-ground ring-1 ring-inset ring-panel-edge",
            style: { transform: `${o} translateZ(28px)`, backfaceVisibility: "hidden" },
            children: s.map(({ label: a, direction: l, center: u }) => /* @__PURE__ */ c(
              "button",
              {
                type: "button",
                tabIndex: -1,
                "aria-label": `${a} view`,
                title: `${a} view`,
                className: `pointer-events-auto flex min-w-0 cursor-pointer items-center justify-center group-hover:ring-1 group-hover:ring-inset group-hover:ring-panel-edge/40 ${n === a ? "bg-accent text-white" : ""}`,
                onPointerEnter: () => i(a),
                onPointerLeave: () => i(""),
                onClick: () => {
                  i(""), t(l);
                },
                children: u && /* @__PURE__ */ c("span", { className: "pointer-events-none block font-mono text-[10px] font-semibold uppercase", children: r })
              },
              a
            ))
          },
          r
        )) }) }),
        /* @__PURE__ */ g("div", { className: "flex items-center rounded-[4px] border border-line bg-ground", children: [
          /* @__PURE__ */ c("button", { type: "button", className: "btn-label h-6 px-2 hover:text-ink", title: "Reset camera", onClick: () => t("home"), children: "Home" }),
          /* @__PURE__ */ c(
            nr,
            {
              label: "Camera views",
              align: "left",
              above: !0,
              trigger: () => /* @__PURE__ */ c(H, { name: "chevron-up" }),
              triggerClassName: "size-6 border-l border-line",
              items: af.map((r) => ({ label: r, onSelect: () => t(Le[r]) }))
            }
          )
        ] })
      ]
    }
  );
}
const lf = (e, t) => Math.min(e / 5, t / 110);
function fv(e, t, n) {
  const i = e.diameter / 2, r = lf(i, n);
  return [-1, 1].map((o) => {
    const s = new X().setComponent(e.axis, o), a = new qe(
      new Gf(i - r / 2, i + r / 2, 96),
      new rt({
        color: 1517367,
        side: _i,
        clippingPlanes: [t],
        polygonOffset: !0,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
        depthWrite: !1
      })
    );
    return a.position.set(...e.center).addScaledVector(s, e.depth / 2), a.quaternion.setFromUnitVectors(new X(0, 0, 1), s), a;
  });
}
function hv(e, t, n, i) {
  const r = e.filter(({ axis: o, center: s, depth: a, diameter: l }) => {
    const u = t.clone().sub(new X(...s)), d = Math.abs(u.getComponent(o)), f = u.setComponent(o, 0), h = l / 2, p = lf(h, i);
    return Math.abs(f.length() - h) > p ? !1 : Math.abs(n.getComponent(o)) > 0.999 ? Math.abs(d - a / 2) < 1e-3 : Math.abs(d - a / 2) <= p && n.dot(f.normalize()) < -0.98;
  });
  return r.length === 1 ? r[0] : null;
}
const pv = 5088255, Cs = () => Us() ? 7189503 : 2847945, As = 9226495, Il = 1.5, Vt = Math.PI / 180, mv = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function gv({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new Ui(t / 2, 24, 16);
  if (e === "cylinder") return new qf(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [o, s, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[o, -a], [s, -a], [s, a], [o, a], [o, -a]].map(([u, d]) => new cn(u, d));
    return new Kf(l, 40).rotateX(Math.PI / 2);
  }
  return new Tc(t, n, i);
}
function cf(e) {
  let t = [new X()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (o, s) => r.clone().addScaledVector(new X(...i), s)));
  return t;
}
function xv(e, t = !1) {
  const n = new We(), i = new We(), r = { transparent: !0, depthTest: !1, depthWrite: !1 }, o = new rt({ color: pv, opacity: t ? 0.35 : 0.12, ...r }), s = new Ko({ color: t ? As : Cs(), linewidth: Il, ...r }), a = new Ko({ color: t ? As : Cs(), linewidth: Il, ...r, opacity: 0.4 }), { motion: l } = e, u = new We();
  if (l?.kind === "hinge") {
    const d = new Wr().setFromAxisAngle(new X(...mv[l.axis]), l.angle * Vt), f = new X(...l.at);
    u.quaternion.copy(d), u.position.copy(f).sub(f.clone().applyQuaternion(d));
  } else l && u.position.set(...l.travel);
  for (const d of e.shapes) {
    const f = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[d.axis], h = new Ni().makeRotationFromEuler(new Ho(d.rotate[0] * Vt, d.rotate[1] * Vt, d.rotate[2] * Vt, "XYZ")).multiply(new Ni().makeRotationFromEuler(new Ho(f[0] * Vt, f[1] * Vt, f[2] * Vt))).setPosition(...d.at), p = gv(d).applyMatrix4(h), m = new uh().fromEdgesGeometry(new Ti(p, 25));
    for (const x of cf(d)) {
      const v = new qe(p, o), w = new Hr(m, s);
      if (v.position.copy(x), w.position.copy(x), v.renderOrder = 3, w.renderOrder = 4, i.add(v, w), l?.moves.includes(d.label)) {
        const N = new Hr(m, a);
        N.position.copy(x), N.renderOrder = 4, u.add(N);
      }
    }
  }
  return n.add(i, u), n;
}
function Ms(e) {
  return e.updateWorldMatrix(!0, !0), new Ct().setFromObject(e.children[0]);
}
function yv(e) {
  e.traverse((t) => {
    t instanceof Hr && t.material.color.getHex() !== As && t.material.color.setHex(Cs());
  });
}
function bv(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((s) => cf(s).map((a) => a.add(new X(...s.at)))), o = i.length === 1 ? r.length : 1;
    return { text: o > 1 ? `${n} × ${o}` : n, count: o, point: r.reduce((s, a) => s.add(a), new X()).divideScalar(r.length) };
  }).sort((n, i) => i.count - n.count);
}
const Fe = {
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
}, Bi = () => Us() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: Fe.stage, gridMinor: Fe.gridMinor, gridMajor: Fe.gridMajor, gridBorder: Fe.gridBorder }, vv = { fail: 0.4, warn: 0.38 }, wv = 0.62, $l = 25, uf = (e, t) => e === "fail" ? t.fail : t.warn;
function kv() {
  const e = new Yf(16777215, 6);
  e.position.set(0.4, -0.9, 2.9);
  const t = new Xf(16777215, Fe.gridMajor, 1);
  return t.position.set(0, 0, 1), [t, e];
}
const ai = (e, t) => {
  const n = new zn();
  return n.setAttribute("position", new _n(new Float32Array(e), 3)), new Wt(n, t);
};
function Nv([e, t], n = 10) {
  const i = e / 2, r = t / 2, o = n > 0 ? n : 10, s = o * 5, a = [], l = [];
  for (let p = o; p < i; p += o)
    (p % s === 0 ? l : a).push(p, -r, 0, p, r, 0, -p, -r, 0, -p, r, 0);
  for (let p = o; p < r; p += o)
    (p % s === 0 ? l : a).push(-i, p, 0, i, p, 0, -i, -p, 0, i, -p, 0);
  const u = [0, -r, 0, 0, r, 0, -i, 0, 0, i, 0, 0], d = [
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
  ], f = Bi(), h = new We();
  return h.add(
    ai(a, new ut({ color: f.gridMinor })),
    ai(l, new ut({ color: f.gridMajor })),
    ai(d, new ut({ color: f.gridBorder })),
    ai(u, new ut({ color: Fe.accent, transparent: !0, opacity: 0.35 }))
  ), h;
}
function Tv(e) {
  const t = new We(), n = new rt({ color: Bi().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1 });
  for (const [i, r, o, s] of e) {
    const a = new qe(new Sc(o - i, s - r), n);
    a.position.set((i + o) / 2, (r + s) / 2, -0.05), t.add(a);
  }
  return t;
}
const li = 1.2;
function Sv(e) {
  const t = new qe(
    new Tc(1, li, li),
    new rt({ color: Fe.accent, transparent: !0, opacity: 0.9 })
  );
  return t.position.set(0, -e / 2 + li * 2, li / 2), t;
}
const df = (e) => {
  const t = e.getSize(new X());
  return Math.max(t.x, t.y, t.z) || 10;
};
function ir(e, t, n) {
  const i = n.getCenter(new X()), r = df(n), o = r / (2 * Math.tan(e.fov * Math.PI / 180 / 2)) * 2.1, s = [0.7, -0.75, 0.6];
  e.up.set(0, 0, 1), e.position.set(i.x + o * s[0], i.y + o * s[1], i.z + o * s[2]), t.target.copy(i), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function Cv(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function ff(e, t, n) {
  const i = df(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function hf(e, t) {
  return e.updateMatrixWorld(), new Jf().setFromProjectionMatrix(
    new Ni().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const Av = /^color-([0-9a-f]{6})-/, Mv = /^piece-\d+-1$/, Pv = /^hardware-(brass|steel|rubber|bulb)$/, $o = (e) => Pv.test(e), hn = (e) => e === "context" || $o(e);
function Ev(e) {
  const t = Av.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const Dv = 0.4, Ol = (e) => {
  const t = e >> 16 & 255, n = e >> 8 & 255, i = e & 255;
  return Math.round(t * 0.5) << 16 | Math.round(n * 0.5) << 8 | Math.round(i * 0.5);
};
function Lv(e, t, n) {
  const i = [];
  e.traverse((s) => {
    s.isMesh && i.push(s);
  });
  const r = new We(), o = /* @__PURE__ */ new Map();
  for (const s of i) {
    const a = s.geometry;
    a.attributes.normal || a.computeVertexNormals();
    const l = new $s({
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
    a.attributes.color && (l.vertexColors = !0);
    const u = new qe(a, l);
    for (const p of [].concat(s.material)) p.dispose();
    const [d, f, h] = (s.userData.name || s.name || s.parent?.name || "").split("@");
    if (u.name = d, s.updateWorldMatrix(!0, !1), u.applyMatrix4(s.matrixWorld), h !== void 0 && (u.userData.piece = { part: f, index: Number(h) }), $o(u.name)) {
      const p = u.name === "hardware-bulb", m = u.name === "hardware-brass" ? n.brass : u.name === "hardware-rubber" ? n.rubber : p ? n.bulb : n.steel;
      l.color.setHex(m), l.roughness = u.name === "hardware-rubber" ? 0.8 : 0.45, p && (l.transparent = !0, l.opacity = 0.45, l.depthWrite = !1, l.emissive.setHex(n.bulb), l.emissiveIntensity = 0.4), u.add(
        new Wt(
          new Ti(a, $l),
          new ut({ color: Ol(m), transparent: !0, opacity: Ps, clippingPlanes: [t] })
        )
      );
      const x = new qe(
        a,
        new rt({ color: m, transparent: !0, opacity: 0.35, depthFunc: Zf, depthWrite: !1, clippingPlanes: [t] })
      );
      x.renderOrder = 2, u.add(x);
    } else if (u.name === "context")
      l.color.setHex(n.context), l.transparent = !0, l.opacity = 0.3;
    else {
      const p = Ev(u.name);
      if (u.name === "text" && l.color.setHex(n.text), Mv.test(u.name) && l.color.setHex(n.pieceAlt), p !== null && l.color.setHex(p).multiplyScalar(Dv), s.userData.sculpted) {
        r.add(u);
        continue;
      }
      o.has(a) || o.set(a, new Ti(a, $l));
      const m = new Wt(
        o.get(a),
        new ut({
          color: p !== null ? Ol(p) : u.name === "text" ? n.textEdge : n.edge,
          transparent: !0,
          opacity: Ps,
          clippingPlanes: [t]
        })
      );
      u.add(m);
    }
    r.add(u);
  }
  return r;
}
const Oo = (e) => e.children.filter((t) => t.isMesh && t.userData.piece);
function Rv(e) {
  return new Set(Oo(e).map((t) => t.userData.piece.index)).size;
}
const Vv = 0.06, Fv = 0.25, ci = 1e-3;
function Iv(e, t) {
  const n = /* @__PURE__ */ new Map(), i = new X();
  for (const r of e) {
    r.geometry.boundingBox || r.geometry.computeBoundingBox();
    const { min: o, max: s } = r.geometry.boundingBox, a = r.userData.piece.index, l = n.get(a) ?? { lo: [1 / 0, 1 / 0, 1 / 0], hi: [-1 / 0, -1 / 0, -1 / 0] };
    for (let u = 0; u < 8; u++)
      i.set(u & 1 ? s.x : o.x, u & 2 ? s.y : o.y, u & 4 ? s.z : o.z), t.forEach((d, f) => {
        const h = i.dot(d);
        l.lo[f] = Math.min(l.lo[f], h), l.hi[f] = Math.max(l.hi[f], h);
      });
    n.set(a, l);
  }
  return n;
}
const $v = (e, t) => e.lo[0] < t.hi[0] - ci && t.lo[0] < e.hi[0] - ci && e.lo[1] < t.hi[1] - ci && t.lo[1] < e.hi[1] - ci, Bl = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function pf(e, t, n = [0, 0, 1]) {
  const i = Oo(e), r = new X(...n).normalize(), o = new X().crossVectors(r, Math.abs(r.z) < 0.9 ? new X(0, 0, 1) : new X(1, 0, 0)).normalize(), s = [o, new X().crossVectors(r, o), r], a = Iv(i, s), l = [...a.values()], u = [0, 1, 2].map((x) => Math.min(...l.map((v) => v.lo[x]))), d = [0, 1, 2].map((x) => Math.max(...l.map((v) => v.hi[x]))), f = Vv * Math.hypot(d[0] - u[0], d[1] - u[1], d[2] - u[2]), h = [...a].sort(
    ([x, v], [w, N]) => v.lo[2] - N.lo[2] || Bl(N) - Bl(v) || x - w
  ), p = /* @__PURE__ */ new Map();
  for (const [x, v] of h) {
    let w = 0;
    for (const [N, k] of p) {
      const S = a.get(N);
      $v(v, S) && (w = Math.max(w, S.hi[2] + k + f - v.lo[2]));
    }
    p.set(x, w);
  }
  const m = [(u[0] + d[0]) / 2, (u[1] + d[1]) / 2];
  for (const x of i) {
    const v = x.userData.piece.index, w = a.get(v), N = [0, 1].map((k) => ((w.lo[k] + w.hi[k]) / 2 - m[k]) * Fv);
    x.position.copy(s[0]).multiplyScalar(N[0]).addScaledVector(s[1], N[1]).addScaledVector(r, p.get(v)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function jl(e, t, n, i) {
  return t.intersectObjects(Bo(e), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece?.part || null;
}
const Ov = 5592405, Ps = 0.35, Bv = 1;
function jv(e, t) {
  for (const n of Oo(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? Ov : 0);
    for (const r of n.children) r.material.opacity = i ? Bv : Ps;
  }
}
const Bo = (e) => e.children.filter((t) => t.isMesh && !hn(t.name) && t.name !== "target");
function zv(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new Ct();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new Ct();
  for (const a of Bo(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new X()), o = new X(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), s = e.parent ? e.parent.getWorldQuaternion(new Wr()) : new Wr();
  return e.position.copy(o).applyQuaternion(s.invert()), e.updateMatrixWorld(!0), n.translate(o);
}
function mf(e) {
  const t = new Ct();
  for (const n of Bo(e)) t.expandByObject(n);
  return t;
}
const zl = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: th
};
function _v(e, t) {
  const n = new rt({
    ...zl,
    clippingPlanes: [t],
    side: eh,
    stencilFail: lr,
    stencilZFail: lr,
    stencilZPass: lr
  }), i = new rt({
    ...zl,
    clippingPlanes: [t],
    side: nh,
    stencilFail: cr,
    stencilZFail: cr,
    stencilZPass: cr
  });
  return [n, i].map((r) => {
    const o = new qe(e.geometry, r);
    return o.matrixAutoUpdate = !1, o.matrix = e.matrixWorld, o.renderOrder = 1, o;
  });
}
function Uv() {
  const e = new qe(
    new Sc(1, 1),
    new $s({
      // Violet, because the cap is the one surface that is not part material and must not
      // impersonate a signal: amber is a warn, red a fail, orange the part itself.
      color: Fe.cap,
      metalness: 0,
      roughness: 0.85,
      side: _i,
      stencilWrite: !0,
      stencilRef: 0,
      stencilFunc: Qf,
      stencilFail: ar,
      stencilZFail: ar,
      stencilZPass: ar
    })
  );
  return e.renderOrder = 1.1, e.visible = !1, e.onAfterRender = (t) => t.clearStencil(), e;
}
function Wv(e, t, n, i) {
  const r = new zn();
  r.setAttribute("position", new _n(new Float32Array(e), 3));
  const o = new rt({
    color: uf(t, i),
    transparent: !0,
    opacity: vv[t],
    side: _i,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n]
  });
  return new qe(r, o);
}
function Hv(e, t, n) {
  const i = new zn();
  i.setAttribute("position", new _n(new Float32Array(e), 3));
  const r = new Wt(
    new Ti(i, 1),
    new ut({ color: n.accent, depthTest: !1, clippingPlanes: [t] })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function Gv(e, t, n, i, r) {
  const o = [];
  for (let f = 0; f + 5 < e.length; f += 3) o.push(...e.slice(f, f + 6));
  const s = new zn();
  s.setAttribute("position", new _n(new Float32Array(o), 3));
  const a = new We(), l = new Wt(s, new ut({ color: r.sharp, clippingPlanes: [i] })), u = new Wt(
    s,
    new ut({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i] })
  );
  u.renderOrder = 997;
  const d = new qe(new Ui(1, 12, 8), new rt({ color: r.sharp, depthTest: !1, depthWrite: !1 }));
  return d.position.set(t[0], t[1], t[2]), d.scale.setScalar(n * 0.8), d.renderOrder = 999, a.add(l, u, d), a;
}
function qv(e, t, n, i) {
  const r = new We();
  if (e.length === 0) return r;
  const o = new Ui(1, 12, 8), s = new rt({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] });
  for (const a of e) {
    const l = new qe(o, s);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, u = new zn();
    u.setAttribute("position", new _n(new Float32Array([...a, ...l]), 3));
    const d = new Wt(
      u,
      new ut({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] })
    );
    d.renderOrder = 998, r.add(d);
  }
  return r;
}
function Kv(e, t, n, i) {
  const r = new rt({ color: uf(t, i), depthTest: !1, depthWrite: !1 }), o = new qe(new Ui(1, 12, 8), r);
  return o.position.set(e[0], e[1], e[2]), o.scale.setScalar(n), o.renderOrder = 999, o;
}
const Yv = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function Ee(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), Yv(n.material));
  });
}
const Es = 1e6, Xv = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, _l = 10, Qv = 42, Zv = 4e3, Jv = Math.PI / 12, Ul = 1.8, ew = 2, Wl = 0.9, tw = 320, rr = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function jo(e, t) {
  if (e <= 0) return 0;
  if (e >= 1) return 1;
  const [n, i, r, o] = t, s = (l, u, d) => 3 * (1 - l) ** 2 * l * u + 3 * (1 - l) * l ** 2 * d + l ** 3;
  let a = e;
  for (let l = 0; l < 8; l++) {
    const u = s(a, n, r) - e;
    if (Math.abs(u) < 1e-4) break;
    const d = 3 * (1 - a) ** 2 * n + 6 * (1 - a) * a * (r - n) + 3 * a ** 2 * (1 - r);
    if (Math.abs(d) < 1e-6) break;
    a -= u / d;
  }
  return s(a, i, o);
}
const Hl = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, Gl = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function nw(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((p) => requestAnimationFrame(() => p())), o = n.unschedule ?? ((p) => cancelAnimationFrame(p)), s = t ? Hl(t) : [], a = e ? Hl(e) : [];
  for (const p of s)
    p.material.transparent = !0, p.material.opacity = 0;
  for (const p of a)
    p.material.transparent = !0, p.material.depthWrite = !1;
  const l = i(), u = Math.max(1, n.seconds * 1e3);
  let d = 0, f = !0;
  const h = () => {
    if (d = 0, !f) return;
    const p = Math.min(1, (i() - l) / u);
    for (const m of s) m.material.opacity = m.opacity * p;
    for (const m of a) m.material.opacity = m.opacity * (1 - p);
    if (n.render(), p < 1) {
      d = r(h);
      return;
    }
    f = !1, Gl(s), n.onDone();
  };
  return d = r(h), () => {
    f && (f = !1, d && o(d), Gl(s));
  };
}
const iw = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), rw = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function zo(e, t, n) {
  if (!e.controls) return !1;
  const i = new X().fromArray(t.position), r = new X().fromArray(t.target);
  if (!ff(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const o = n.getSize(new X()), s = Math.max(o.x, o.y, o.z) || 10;
  return e.camera.near = s / 100, e.camera.far = s * 100, e.camera.updateProjectionMatrix(), e.controls.update(), hf(e.camera, n);
}
function gf(e, t) {
  return !e.controls || !ff(e.camera.position, e.controls.target, t) ? !1 : hf(e.camera, t);
}
function Ft(e, t) {
  e.plate && (e.scene.remove(e.plate), Ee(e.plate), e.plate = null);
  const n = e.floorGrid ? t ?? sw(e) : null;
  e.plateSize = n, n && (e.plate = Nv(n, e.pitch), e.keptClear && e.plate.add(Tv(e.keptClear)), e.scene.add(e.plate));
}
function sw(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new Ct().setFromObject(e.part) : Ms(e.sketch)).getSize(new X()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function Vr(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && pf(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0, sr(e), xf(e);
}
function ql(e, t) {
  !e.part || e.explode || !t && !e.previewing || (iv(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing, sr(e), e.render());
}
const ow = 1.1;
function _o(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new X(), added: 0 };
}
function xf(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, _o(e), e.explode) {
    const t = mf(e.part), n = t.getCenter(new X()).sub(e.box.getCenter(new X())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), o = (u) => u.getBoundingSphere(new lh()).radius / Math.sin(r) * ow, s = e.camera.position.clone().sub(e.controls.target), a = s.length(), l = Math.max(0, o(t) - Math.max(a, o(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(s.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function Kl(e, t) {
  if (!e.part) return;
  _o(e), e.explode && pf(e.part, 0), e.box = zv(e.part, !!e.keptClear), e.size = e.box.getSize(new X()).length(), e.quiet = !0, !(e.framed ? gf(e, e.box) : t && zo(e, t, e.box)) && e.controls && (e.keptClear && e.plateSize ? Cv(e.camera, e.controls, e.plateSize) : ir(e.camera, e.controls, e.box)), e.quiet = !1, e.framed = !0;
}
function Yl(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, ir(e.camera, e.controls, new Ct(new X(-50, -50, 0), new X(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function aw(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), sr(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = Ms(e.sketch), i = n.getCenter(new X());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = Ms(e.sketch), e.size = e.box.getSize(new X()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, o = !e.framed;
  e.quiet = !0;
  const s = e.framed ? gf(e, e.box) : t ? zo(e, t, e.box) : !1;
  s || ir(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, o && !s && lw(e, r);
}
function Fr(e, t, n) {
  e.sketch = t ? xv(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), aw(e, n);
}
function lw(e, t) {
  const n = e.controls;
  if (!n || rr()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const i = { position: e.camera.position.clone(), target: n.target.clone() }, r = performance.now();
  e.quiet = !0;
  const o = () => {
    e.nudgeRaf = 0;
    const s = Math.min(1, (performance.now() - r) / (Q.arrive * 1e3)), a = jo(s, fe.out);
    e.camera.position.lerpVectors(t.position, i.position, a), n.target.lerpVectors(t.target, i.target, a), n.update(), s >= 1 && (e.quiet = !1), e.render(), s < 1 && (e.nudgeRaf = requestAnimationFrame(o));
  };
  o();
}
function Ir(e, t, n, i) {
  if (i || rr()) {
    if (!t) return;
    e.root.remove(t), Ee(t);
    return;
  }
  const r = t ?? new We();
  e.fading = {
    group: r,
    cancel: nw(t, n, {
      seconds: Q.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), Ee(r), e.render();
      }
    })
  };
}
function $r(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), Ee(t.group));
}
function cw(e) {
  const t = e.controls;
  if (!t || rr()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new X(0, 0, 1), o = performance.now(), s = Q.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / s);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, Jv * jo(l, fe.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function Ds(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), Ee(e.purge), e.purge = null);
}
function uw(e) {
  if (!e.plate || !e.plateSize || rr()) return !1;
  const [t, n] = e.plateSize, i = Sv(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, o = performance.now(), s = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - o) / 1e3, l = Math.max(1e-3, t * jo(a / Ul, fe.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const u = a - Ul - ew;
    if (r.opacity = u <= 0 ? Wl : Wl * (1 - Math.min(1, u / Q.settle)), e.render(), u < Q.settle) {
      e.purgeRaf = requestAnimationFrame(s);
      return;
    }
    Ds(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(s), !0;
}
function Xl(e, t, n) {
  !t || n.current || (n.current = uw(e));
}
function Cn(e) {
  for (const t of e.writers)
    e.scene.remove(t), t.material.dispose();
  e.writers = [];
}
function dw(e) {
  if (Cn(e), !!e.part) {
    e.part.updateMatrixWorld(!0);
    for (const t of e.part.children)
      if (!(!t.isMesh || hn(t.name) || t.name === "target"))
        for (const n of _v(t, e.plane))
          n.visible = e.cutting, e.scene.add(n), e.writers.push(n);
  }
}
function vn(e, t) {
  if (!t || t.hidden) {
    e.cutting = !1, e.cutHeld = !!t, t || (e.cutSign = 0), e.cap.visible = !1;
    for (const d of e.writers) d.visible = !1;
    e.plane.constant = Es, e.render();
    return;
  }
  if ((!(e.cutting || e.cutHeld) || e.cutAxis !== t.axis) && (e.cutAxis = t.axis, e.cutSign = 0), e.cutting = !0, e.cutHeld = !1, !e.part) {
    e.cap.visible = !1, e.plane.constant = Es, e.render();
    return;
  }
  e.writers.length || dw(e);
  const n = mf(e.part), i = t.axis, r = n.min[i], o = n.max[i];
  e.cutSign || (e.cutSign = e.camera.position[i] >= (r + o) / 2 ? 1 : -1);
  const s = e.cutSign === 1 ? t.t : 1 - t.t, a = r + (o - r) * (0.02 + 0.96 * s), l = Xv[i];
  e.plane.normal.set(-e.cutSign * l[0], -e.cutSign * l[1], -e.cutSign * l[2]), e.plane.constant = e.cutSign * a, e.cap.visible = !0;
  for (const d of e.writers) d.visible = !0;
  const u = n.getSize(new X()).length();
  e.cap.scale.set(u, u, 1), e.plane.projectPoint(n.getCenter(new X()), e.cap.position), e.cap.lookAt(
    e.cap.position.x - e.plane.normal.x,
    e.cap.position.y - e.plane.normal.y,
    e.cap.position.z - e.plane.normal.z
  ), e.render();
}
function Or(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (Ee(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...fv(r, e.plane, e.size));
    }
    e.render();
  }
}
function wn(e, t, n, i, r) {
  for (const a of e.marks.children) Ee(a);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const o = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((a, l) => {
    if (a.face && a.face.length) {
      const d = Wv(a.face, a.severity, e.plane, Fe);
      d.position.copy(o), d.userData.finding = l, l === n && (d.material.opacity = wv, d.add(Hv(a.face, e.plane, Fe))), e.marks.add(d), e.glows.push(d);
    }
    if (!a.where) return;
    const u = Kv(
      [a.where[0] + o.x, a.where[1] + o.y, a.where[2] + o.z],
      a.severity,
      s,
      Fe
    );
    e.marks.add(u);
  });
  for (const a of i ?? []) {
    const l = Gv(a.line, a.at, s, e.plane, Fe);
    l.position.copy(o), e.marks.add(l);
  }
  if (r && r.length > 0) {
    const a = qv(r, s, e.plane, Fe);
    a.position.copy(o), e.marks.add(a);
  }
  e.render();
}
function Ql(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function Zl(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function sr(e) {
  e.sketch && (e.sketch.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing;
  for (const n of e.part?.children ?? []) $o(n.name) && (n.visible = t);
}
function fw(e) {
  const t = new Ct();
  for (const n of e.children) {
    if (!n.isMesh || hn(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const hw = 10;
function pw(e, t, n, i, r) {
  const o = (p) => e.localToWorld(p).project(n), s = new X(...t.center), a = o(s.clone());
  if (a.z > 1) return null;
  const l = "diameter" in t, f = (l ? [0, 1, 2].filter((p) => p !== t.axis) : [t.axis]).map((p) => {
    const m = o(s.clone().add(new X().setComponent(p, l ? 1 : t.travel))), x = (m.x - a.x) * i / 2, v = (a.y - m.y) * r / 2, w = Math.hypot(x, v), N = (l && x < 0 ? -w : w) || 1;
    return { dir: [x / N, v / N], pxPerMm: w };
  }).sort((p, m) => m.pxPerMm - p.pxPerMm)[0];
  f.pxPerMm < 0.1 && (f.pxPerMm = 0);
  const h = l ? t.diameter * f.pxPerMm / 2 : 0;
  return { ...f, edge: [(1 + a.x) * i / 2, (1 - a.y) * r / 2 - h], out: [0, -1] };
}
function mw(e, t, n, i, r, o) {
  const s = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((S) => S !== s), l = t.min.toArray(), u = t.max.toArray(), d = (S) => {
    const M = e.localToWorld(new X(S[0], S[1], S[2])).project(i);
    return { x: (M.x + 1) / 2 * r, y: (1 - M.y) / 2 * o, z: M.z, world: e.localToWorld(new X(S[0], S[1], S[2])) };
  }, f = d([(l[0] + u[0]) / 2, (l[1] + u[1]) / 2, (l[2] + u[2]) / 2]);
  let h = null;
  for (const S of [l, u])
    for (const M of [l, u]) {
      const P = (O) => {
        const W = [0, 0, 0];
        return W[s] = O[s], W[a[0]] = S[a[0]], W[a[1]] = M[a[1]], W;
      }, A = d(P(l)), C = d(P(u)), L = d(P(l.map((O, W) => (O + u[W]) / 2)));
      if (L.z > 1) continue;
      const y = n === "z" ? L.x : M === l ? -L.world.distanceTo(i.position) : -1 / 0;
      (!h || y > h.score) && (h = { a: A, b: C, mid: L, score: y });
    }
  if (!h) return null;
  const p = u[s] - l[s];
  let m = h.b.x - h.a.x, x = h.b.y - h.a.y;
  const v = Math.hypot(m, x);
  if (!p || v < 1) return null;
  m /= v, x /= v, (m < -0.2 || Math.abs(m) <= 0.2 && x > 0) && (m = -m, x = -x);
  let w = h.mid.x - f.x, N = h.mid.y - f.y;
  const k = Math.hypot(w, N) || 1;
  return w /= k, N /= k, {
    edge: [h.mid.x, h.mid.y],
    out: [w, N],
    dir: [m, x],
    pxPerMm: v / p
  };
}
function Ok(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: o, sharpEdges: s, measure: a, bed: l, up: u, section: d, camera: f, settleKey: h, purge: p, explode: m, className: x } = e, [v, w] = V(!1), N = v || !!e.gridfinity, k = R(null), S = R(null), M = R(null), P = R(!1), A = R(null), C = R(null), L = R(null), y = R(e);
  y.current = e;
  const O = R(!1), W = R([]), $ = R([]), J = R(null), z = R([]), se = be(() => bv(e.sketch), [e.sketch?.id]), te = R(se);
  te.current = se;
  const G = e.anchors ?? [], F = e.sizes ?? [], K = [...G.map((b) => `${b.key}@${b.point.join(",")}`), ...F.map((b) => `${b.key}@${b.axis}:${b.feature?.center}`)].join("|");
  nt(() => {
    e.anchors?.length && M.current?.place();
  }, [e.anchors]), j(() => {
    M.current?.render();
  }, [K]), j(() => {
    const b = S.current;
    if (!b) return;
    const T = new ih();
    T.background = new Go(Bi().stage);
    const D = new rh(45, 1, 0.1, 1e4);
    D.up.set(0, 0, 1);
    const _ = new We(), ne = new We();
    _.add(ne), T.add(_);
    for (const re of kv()) T.add(re);
    const Z = Uv();
    T.add(Z);
    const E = {
      renderer: null,
      scene: T,
      camera: D,
      controls: null,
      plane: new sh(new X(0, 0, -1), Es),
      root: _,
      rims: new We(),
      marks: ne,
      cap: Z,
      part: null,
      fading: null,
      ghost: null,
      sketch: null,
      plate: null,
      floorGrid: e.floorGrid ?? !0,
      keptClear: e.keptClear,
      plateSize: null,
      pitch: _l,
      purge: null,
      writers: [],
      glows: [],
      previewing: !1,
      explode: 0,
      hardware: !0,
      lit: null,
      pieces: 0,
      eased: { shift: new X(), added: 0 },
      box: new Ct(),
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
    M.current = E, b.__nurbViewer = E;
    const we = document.createElement("canvas");
    we.addEventListener("webglcontextrestored", (re) => {
      E.renderer?.getContext().isContextLost() ? re.stopImmediatePropagation() : E.render();
    });
    try {
      E.renderer = new oh({ canvas: we, antialias: !0, stencil: !0 });
    } catch {
      b.setAttribute("data-nogl", "");
    }
    const ue = E.renderer?.domElement ?? null;
    let De;
    E.renderer && ue && (E.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), E.renderer.localClippingEnabled = !0, ue.className = "block h-full w-full", b.appendChild(ue), E.controls = new ov(D, ue), De = sv(ue, E.controls, () => {
      A.current = C.current = null;
    }));
    const Et = () => {
      if (E.raf = 0, !E.renderer || !E.controls) return;
      const re = E.controls.update();
      re || E.controls.stopMotion(), E.renderer.render(T, D), k.current && uv(k.current, D), E.place(), re && E.render();
    };
    E.place = () => {
      const re = E.part?.children.find((Pe) => Pe.isMesh && !hn(Pe.name));
      for (const [Pe, ke] of (y.current.anchors ?? []).entries()) {
        const ae = W.current[Pe];
        if (!ae) continue;
        const ge = re ? re.localToWorld(new X(...ke.point)).project(D) : null;
        if (!ge || ge.z > 1 || E.explode || E.loaded !== E.generation) {
          ae.style.visibility = "hidden";
          continue;
        }
        const Ze = (ge.x + 1) / 2 * E.lastW, Je = Ze > E.lastW - tw;
        ae.toggleAttribute("data-flip", Je), ae.style.visibility = "visible";
        const Oe = (1 - ge.y) / 2 * E.lastH;
        if (ke.keepVisible) {
          const Ue = Ze - (Je ? ae.offsetWidth : 0), mt = Math.max(10, Math.min(Ue, E.lastW - ae.offsetWidth - 10)), Yt = Oe + ae.offsetHeight + 24 < E.lastH, Xt = Ue === mt ? 0 : Yt ? 20 : -ae.offsetHeight - 10, Jn = Math.max(12, Math.min(Oe + Xt, E.lastH - ae.offsetHeight - 10));
          ae.style.setProperty("--pin-x", `${Ue - mt}px`), ae.style.setProperty("--pin-y", `${Oe - Jn}px`), ae.style.transform = `translate(${mt}px, ${Jn}px)`;
        } else
          ae.style.transform = `translate(${Ze}px, ${Oe}px)${Je ? " translateX(-100%)" : ""}`;
      }
      for (const [Pe, ke] of (y.current.sizes ?? []).entries()) {
        const ae = $.current[Pe];
        if (!ae) continue;
        const ge = !re || !E.localBox || E.explode ? null : ke.feature ? pw(re, ke.feature, D, E.lastW, E.lastH) : mw(re, E.localBox, ke.axis, D, E.lastW, E.lastH);
        if (!ge) {
          ae.style.visibility = "hidden";
          continue;
        }
        ae.style.visibility = "visible", ae.dataset.dx = String(ge.dir[0]), ae.dataset.dy = String(ge.dir[1]), ae.dataset.pxMm = String(ge.pxPerMm);
        const [Ze, Je] = ge.out, Oe = ae.offsetWidth / 2, Ue = ae.offsetHeight / 2, mt = hw + Math.min(Ze ? Oe / Math.abs(Ze) : 1 / 0, Je ? Ue / Math.abs(Je) : 1 / 0), Yt = ge.edge[0] + Ze * mt - Oe, Xt = ge.edge[1] + Je * mt - Ue;
        ae.style.transform = ke.feature ? `translate(${Math.max(4, Math.min(Yt, E.lastW - 2 * Oe - 4))}px, ${Math.max(4, Math.min(Xt, E.lastH - 2 * Ue - 4))}px)` : `translate(${Yt}px, ${Xt}px)`;
      }
      const $e = [];
      for (const [Pe, ke] of te.current.entries()) {
        const ae = z.current[Pe];
        if (!ae) continue;
        const ge = E.sketch?.visible ? E.sketch.localToWorld(ke.point.clone()).project(D) : null, [Ze, Je] = [ae.offsetWidth, ae.offsetHeight], Oe = ge ? (ge.x + 1) / 2 * E.lastW - Ze / 2 : 0, Ue = ge ? (1 - ge.y) / 2 * E.lastH - Je / 2 : 0, mt = !!ge && ge.z <= 1 && $e.every(([Yt, Xt, Jn, Of]) => Oe > Jn || Oe + Ze < Yt || Ue > Of || Ue + Je < Xt);
        ae.style.visibility = mt ? "visible" : "hidden", mt && (ae.style.transform = `translate(${Oe}px, ${Ue}px)`, $e.push([Oe - 4, Ue - 4, Oe + Ze + 4, Ue + Je + 4]));
      }
    }, E.render = () => {
      !E.renderer || E.raf || (E.raf = requestAnimationFrame(Et));
    };
    const Dt = (re, $e) => {
      const Pe = Math.floor(re), ke = Math.floor($e);
      !Pe || !ke || Pe === E.lastW && ke === E.lastH || (E.lastW = Pe, E.lastH = ke, E.renderer?.setSize(Pe, ke, !1), D.aspect = Pe / ke, D.updateProjectionMatrix(), E.render());
    }, pt = new ResizeObserver((re) => {
      const $e = re[re.length - 1].contentRect;
      Dt($e.width, $e.height);
    });
    pt.observe(b), Dt(b.clientWidth, b.clientHeight);
    const Qe = () => {
      E.camTimer = null, E.controls && y.current.onCamera?.({
        position: E.camera.position.toArray(),
        target: E.controls.target.toArray()
      });
    }, _e = () => {
      E.render(), !(E.quiet || !E.part && !E.sketch) && (E.camTimer && clearTimeout(E.camTimer), E.camTimer = setTimeout(Qe, 250));
    };
    E.controls?.addEventListener("change", _e);
    const ot = new MutationObserver(() => {
      T.background = new Go(Bi().stage), E.plateSize && Ft(E, E.plateSize), E.sketch && yv(E.sketch), E.render();
    });
    return ot.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      ot.disconnect(), pt.disconnect(), E.raf && cancelAnimationFrame(E.raf), E.nudgeRaf && cancelAnimationFrame(E.nudgeRaf), E.camTimer && (clearTimeout(E.camTimer), Qe()), E.generation++, E.targetGeneration++, Ee(E.rims), E.controls?.removeEventListener("change", _e), De?.(), E.controls?.dispose(), Cn(E), Ds(E);
      for (const re of ne.children) Ee(re);
      $r(E), E.part && Ee(E.part), E.sketch && Ee(E.sketch), E.ghost && (E.ghost.geometry.dispose(), E.ghost.material.dispose()), E.plate && Ee(E.plate), Ee(Z), E.renderer?.setAnimationLoop(null), E.renderer?.forceContextLoss(), E.renderer?.dispose(), ue?.remove(), delete b.__nurbViewer, M.current = null;
    };
  }, []), j(() => {
    const b = M.current;
    if (!b || !b.controls) return;
    const T = ++b.generation;
    $r(b);
    const D = () => {
      b.part && (b.root.remove(b.part), b.ghost && b.part.remove(b.ghost), Ee(b.part), b.part = null, b.localBox = null);
    };
    if (!t && !e.comparison) {
      D(), ee(b, null), b.pieces = 0, y.current.onPieces?.(0), Ft(b, y.current.bed), Yl(b), Cn(b), wn(b, [], null, null), vn(b, y.current.section);
      return;
    }
    const _ = new qo();
    (e.comparison ? _.parseAsync(Uint8Array.from(atob(e.comparison.glb), (Z) => Z.charCodeAt(0)).buffer, "") : _.loadAsync(t)).then((Z) => {
      if (T !== b.generation) {
        Ee(Z.scene);
        return;
      }
      const E = Lv(Z.scene, b.plane, Fe);
      if (b.loaded = T, b.loadedUrl = t ?? void 0, !E.children.length) {
        D(), Ee(E), Cn(b), wn(b, [], null, null), vn(b, y.current.section);
        return;
      }
      const we = b.part;
      we && b.ghost && we.remove(b.ghost), b.ghost && E.add(b.ghost), Zl(E, y.current.scenery ?? !0), y.current.comparison && Ql(E, y.current.comparison.layer), b.hardware = y.current.hardware ?? !0, b.root.add(E, b.rims), b.part = E, b.localBox = fw(E), ee(b, null), b.pieces = Rv(E), Kl(b, y.current.camera), Vr(b, y.current.explode ?? 0, y.current.up), ql(b, y.current.playback), y.current.onPieces?.(b.pieces), Ft(b, y.current.bed), Xl(b, y.current.purge, O), L.current = y.current.camera ?? null, Cn(b), vn(b, y.current.section), Or(b, y.current), wn(b, y.current.findings ?? [], y.current.highlight, y.current.sharpEdges, y.current.measure);
      const ue = b.sketch;
      Fr(b, y.current.sketch, null);
      const De = we && ue ? new We().add(we, ue) : we ?? ue;
      De && (b.root.add(De), Ir(b, De, E, !!y.current.instantSwap)), b.render();
    }).catch((Z) => {
      if (T !== b.generation) return;
      y.current.comparison?.failed();
      const E = b.sketch;
      Fr(b, y.current.sketch, null), Ir(b, E, b.sketch, !0), b.render(), console.warn(`ViewerIsland: could not load ${t}`, Z);
    });
  }, [t, e.comparison?.glb]), j(() => {
    const b = M.current;
    !b || !e.comparison || (Ql(b.part, e.comparison.layer), b.render());
  }, [e.comparison?.layer]), j(() => {
    const b = M.current;
    if (!b) return;
    const { sketch: T } = y.current;
    if (t && b.loaded !== b.generation || !T && !b.sketch) return;
    $r(b);
    const D = b.sketch;
    Fr(b, T, y.current.camera), b.part || Ft(b, y.current.bed), Ir(b, D, b.sketch, !1), b.render();
  }, [e.sketch?.id]);
  const ie = (i ?? [0, 0, 0]).join(",");
  j(() => {
    const b = M.current;
    if (!b || !b.controls) return;
    const T = ++b.targetGeneration;
    if (b.ghost && (b.ghost.parent?.remove(b.ghost), b.ghost.geometry.dispose(), b.ghost.material.dispose(), b.ghost = null), !n) {
      b.render();
      return;
    }
    new qo().loadAsync(n).then((D) => {
      if (T !== b.targetGeneration) {
        Ee(D.scene);
        return;
      }
      const _ = rw(D.scene);
      if (!_) return;
      _.attributes.normal || _.computeVertexNormals();
      const ne = new qe(
        _,
        new $s({
          color: Fe.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: _i,
          clippingPlanes: [b.plane]
        })
      );
      ne.name = "target";
      const Z = ie.split(",").map(Number);
      ne.position.set(Z[0], Z[1], Z[2]), b.ghost = ne, b.part?.add(ne), b.render();
    }).catch(() => {
    });
  }, [n, ie]), nt(() => {
    const b = M.current;
    b && Or(b, y.current);
  }, [t, e.holes, e.activeSize]), nt(() => {
    A.current = C.current = null, S.current && (S.current.style.cursor = "");
  }, [t, !!e.playback]), nt(() => {
    const b = M.current;
    b && ql(b, b.loadedUrl === t ? e.playback : void 0);
  }, [e.playback, t]), j(() => {
    const b = M.current;
    !b || b.loaded !== b.generation || wn(b, r ?? [], o, s, a);
  }, [r, o, s, a]), j(() => {
    const b = M.current;
    b && (Zl(b.part, e.scenery ?? !0), b.render());
  }, [e.scenery]), j(() => {
    const b = M.current;
    b && (b.hardware = e.hardware ?? !0, sr(b), b.render());
  }, [e.hardware]), j(() => {
    const b = M.current;
    b && (b.floorGrid = e.floorGrid ?? !0, b.keptClear = e.keptClear, b.floorGrid || Ds(b), Ft(b, l), Yl(b), b.render());
  }, [l?.[0], l?.[1], !l, e.floorGrid, JSON.stringify(e.keptClear)]);
  const me = R(h);
  j(() => {
    const b = M.current, T = me.current;
    me.current = h, !(!b || h === void 0 || h === T) && cw(b);
  }, [h]), j(() => {
    const b = M.current;
    b && Xl(b, p, O);
  }, [p, l?.[0], l?.[1]]), j(() => {
    let b = null;
    const T = () => {
      w(!0), b && clearTimeout(b), b = setTimeout(() => w(!1), Zv);
    };
    return window.addEventListener("nurb:gridfinity", T), () => {
      window.removeEventListener("nurb:gridfinity", T), b && clearTimeout(b);
    };
  }, []), j(() => {
    const b = M.current;
    b && (b.pitch = N ? Qv : _l, Ft(b, y.current.bed), b.render());
  }, [N]);
  const Xe = (u ?? [0, 0, 1]).join(",");
  j(() => {
    const b = M.current;
    if (!b) return;
    const T = new X(...Xe.split(",").map(Number)).normalize();
    b.root.quaternion.setFromUnitVectors(T, new X(0, 0, 1)), b.root.updateMatrixWorld(!0), b.part && (Kl(b, y.current.camera), Vr(b, b.explode, y.current.up), Ft(b, y.current.bed), vn(b, y.current.section), Or(b, y.current), wn(b, y.current.findings ?? [], y.current.highlight, y.current.sharpEdges, y.current.measure)), b.render();
  }, [Xe]), j(() => {
    const b = M.current;
    b && vn(b, d);
  }, [d]), j(() => {
    const b = M.current;
    b && Vr(b, m ?? 0, y.current.up);
  }, [m]);
  const ve = !!e.onPick;
  j(() => {
    const b = M.current;
    b && ve && ee(b, null);
  }, [ve]), j(() => {
    const b = M.current;
    if (!b || !(b.part || b.sketch) || !f || iw(f, L.current)) return;
    L.current = f, b.nudgeRaf && cancelAnimationFrame(b.nudgeRaf), b.nudgeRaf = 0, b.quiet = !0;
    const T = zo(b, f, b.box);
    b.quiet = !1, T && b.render();
  }, [f]);
  function ye(b) {
    const T = M.current;
    if (!(!T?.controls || !(T.part || T.sketch))) {
      if (T.nudgeRaf && cancelAnimationFrame(T.nudgeRaf), T.nudgeRaf = 0, T.quiet = !1, T.controls.stopMotion(), _o(T), b === "home")
        ir(T.camera, T.controls, T.box);
      else {
        const D = T.camera.position.distanceTo(T.controls.target);
        T.box.getCenter(T.controls.target), T.camera.position.fromArray(b), b[0] === 0 && b[1] === 0 && (T.camera.position.y = -1e-6), T.camera.position.setLength(D).add(T.controls.target), T.controls.update();
      }
      xf(T);
    }
  }
  const ce = (b, T) => {
    const D = S.current?.getBoundingClientRect();
    if (!D?.width || !D.height) return null;
    const _ = new ah();
    return _.setFromCamera(
      new cn((b.clientX - D.left) / D.width * 2 - 1, -((b.clientY - D.top) / D.height) * 2 + 1),
      T.camera
    ), _;
  };
  function B(b, T) {
    const D = y.current.playback;
    if (!D || !T || !b.part || b.loadedUrl !== t || b.loaded !== b.generation) return;
    const _ = T.intersectObjects(b.part.children.filter((E) => E.visible && E.isMesh), !1).find((E) => !b.cutting || b.plane.distanceToPoint(E.point) >= 0), ne = _?.object.userData.piece;
    if (!_ || !ne) return;
    const Z = D.tracks.findIndex((E) => E.pieces.includes(ne.index));
    if (Z >= 0) return { index: Z, piece: ne, point: _.point };
  }
  const ee = (b, T, D) => {
    const _ = J.current, ne = S.current?.getBoundingClientRect();
    _ && ne && T && D ? (_.textContent = `Open ${Ve(T)}`, _.style.transform = `translate(${D.clientX - ne.left + 14}px, ${D.clientY - ne.top + 14}px)`, _.style.visibility = "visible") : _ && (_.style.visibility = "hidden"), S.current && (S.current.style.cursor = T ? "pointer" : ""), !(T === b.lit || !b.part) && (b.lit = T, jv(b.part, T), b.render());
  };
  return /* @__PURE__ */ g(
    "div",
    {
      ref: S,
      className: I("relative block h-full w-full", e.onPick && "cursor-crosshair", x),
      onMouseDown: (b) => {
        P.current && b.preventDefault();
      },
      onPointerDown: (b) => {
        P.current = !1;
        const T = M.current, D = y.current.playback;
        if (A.current = null, C.current = b.isPrimary === !1 || T?.controls?.enabled === !1 ? null : [b.clientX, b.clientY], !C.current || !D || !T?.part || b.target !== T.renderer?.domElement || b.button !== 0 || b.shiftKey || b.ctrlKey || b.metaKey) return;
        const _ = B(T, ce(b, T));
        if (!_) return;
        T.controls?.stopMotion();
        const ne = D.tracks[_.index], { width: Z, height: E } = b.currentTarget.getBoundingClientRect();
        A.current = {
          id: b.pointerId,
          origin: new cn(b.clientX, b.clientY),
          index: _.index,
          active: !1,
          start: ne === D.track ? D.frame : ne.positions.indexOf(ne.at),
          path: rv(ne, _.piece.index, _.point, T.part, T.camera, Z, E)
        };
      },
      onLostPointerCapture: () => {
        A.current = null;
      },
      onPointerCancel: () => {
        A.current = C.current = null;
      },
      onPointerMove: (b) => {
        const T = M.current, D = A.current, { onPiece: _, onPick: ne, playback: Z } = y.current;
        if (D && Z && D.id === b.pointerId) {
          const ue = new cn(b.clientX, b.clientY).sub(D.origin);
          if (!D.active) {
            if (ue.length() <= 5) return b.stopPropagation();
            if (C.current = null, T && ee(T, null), Math.abs(ue.cross(D.path)) > Math.abs(ue.dot(D.path))) {
              A.current = null;
              return;
            }
            D.active = !0, b.currentTarget.style.cursor = "grabbing";
          }
          b.stopPropagation();
          const De = Z.tracks[D.index], Et = De.positions.length - 1, Dt = Math.round(ue.dot(D.path) / D.path.lengthSq() * Et);
          Z.seek(De, Math.max(0, Math.min(Et, D.start + Dt)), !0);
          return;
        }
        if (!T?.part || !T.pieces || !_ && !Z || ne || b.buttons) return;
        const E = ce(b, T), we = B(T, E);
        we ? (ee(T, we.piece.part || null, b), b.currentTarget.style.cursor = "grab", J.current && we.piece.part && (J.current.textContent = `Drag to move · Click to open ${Ve(we.piece.part)}`)) : ee(T, E && _ ? jl(T.part, E, T.plane, T.cutting) : null, b);
      },
      onPointerLeave: () => {
        const b = M.current;
        b && ee(b, null);
      },
      onPointerUp: (b) => {
        A.current && (b.currentTarget.style.cursor = ""), A.current = null;
        const T = C.current;
        C.current = null;
        const D = M.current, { onHighlight: _, onPick: ne, onPiece: Z, holes: E, faces: we, onFeature: ue } = y.current;
        if (!T || !D || !_ && !ne && !Z && !ue || Math.hypot(b.clientX - T[0], b.clientY - T[1]) > 5) return;
        const De = ce(b, D);
        if (!De) return;
        if (ne) {
          if (D.loaded !== D.generation) return;
          const pt = (D.part?.children ?? []).filter((re) => re.isMesh), Qe = (re) => !D.cutting || D.plane.distanceToPoint(re.point) >= 0, _e = De.intersectObjects(pt.filter((re) => !hn(re.name)), !1).find(Qe), ot = _e ?? De.intersectObjects(pt.filter((re) => re.name === "context" && re.visible), !1).find(Qe);
          if (ot?.face) {
            const re = ot.object.worldToLocal(ot.point.clone()), $e = ot.face.normal;
            ne({ point: [re.x, re.y, re.z], normal: [$e.x, $e.y, $e.z], on: _e ? "part" : "object" });
          }
          return;
        }
        const Et = D.marks.visible ? De.intersectObjects(D.glows, !1).find((pt) => !D.cutting || D.plane.distanceToPoint(pt.point) >= 0) : void 0;
        if (Et) {
          _?.(Et.object.userData.finding);
          return;
        }
        const Dt = Z && D.part ? jl(D.part, De, D.plane, D.cutting) : null;
        if (Dt && Z) {
          ee(D, null), Z(Dt);
          return;
        }
        if (ue && (E?.length || we?.length) && D.part && D.loadedUrl === t && D.loaded === D.generation && !D.explode && b.button === 0) {
          const pt = D.part.children.filter((_e) => _e.isMesh && _e.visible), Qe = De.intersectObjects(pt, !1).find((_e) => !D.cutting || D.plane.distanceToPoint(_e.point) >= 0);
          if (Qe?.face && !hn(Qe.object.name)) {
            const _e = Qe.object.worldToLocal(Qe.point.clone()), ot = Qe.face.normal, re = hv(E ?? [], _e, ot, D.size), $e = we?.filter(({ axis: ke, center: ae, sign: ge }) => ge * ot.getComponent(ke) > 0.999 && Math.abs(_e.getComponent(ke) - ae[ke]) < 1e-3), Pe = re ?? ($e?.length === 1 ? $e[0] : null);
            if (Pe) {
              P.current = b.pointerType === "touch", ue(Pe);
              return;
            }
          }
        }
        ue?.(null), _?.(null);
      },
      children: [
        G.map((b, T) => /* @__PURE__ */ c(
          "div",
          {
            ref: (D) => {
              W.current[T] = D;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (D) => D.stopPropagation(),
            onPointerUp: (D) => D.stopPropagation(),
            children: b.node
          },
          b.key
        )),
        F.map((b, T) => /* @__PURE__ */ c(
          "div",
          {
            ref: (D) => {
              $.current[T] = D;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (D) => {
              P.current = !1, D.stopPropagation();
            },
            onPointerUp: (D) => D.stopPropagation(),
            onWheel: (D) => S.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", D.nativeEvent)),
            children: b.node
          },
          b.key
        )),
        se.map(({ text: b }, T) => /* @__PURE__ */ c(
          "div",
          {
            ref: (D) => {
              z.current[T] = D;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-panel-edge bg-ground px-[7px] py-[2px] text-[12px] leading-4 font-medium whitespace-nowrap text-ink",
            style: { visibility: "hidden" },
            children: b
          },
          b
        )),
        /* @__PURE__ */ c(
          "div",
          {
            ref: J,
            className: "mono-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink",
            style: { visibility: "hidden" }
          }
        ),
        /* @__PURE__ */ g("div", { className: "pointer-events-none absolute bottom-4 left-2 z-20 flex flex-col items-center gap-1", children: [
          N && e.floorGrid !== !1 && /* @__PURE__ */ c("div", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: "GRID 42.0 MM" }),
          e.viewCube && /* @__PURE__ */ g("div", { className: "hidden rounded-[3px] bg-stage/90 px-1 text-center text-[12px] leading-4 text-on-stage-muted [@media(any-pointer:coarse)]:block", children: [
            "Two-finger pan",
            /* @__PURE__ */ c("br", {}),
            "Pinch to zoom"
          ] }),
          e.viewCube && /* @__PURE__ */ c(dv, { cube: k, snap: ye })
        ] })
      ]
    }
  );
}
const gw = fe.out, xw = { duration: Q.settle, ease: gw }, yw = { duration: 0 };
function bw({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = V("idle"), r = R("idle"), o = R(0), s = R(null), a = R(!0), l = R(e);
  l.current = e;
  const u = de(() => {
    s.current && clearTimeout(s.current), s.current = null;
  }, []), d = de(() => {
    if (r.current === "pending") return;
    u();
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
  }, [u, t]);
  return j(() => (a.current = !0, () => {
    a.current = !1, u();
  }), [u]), { status: n, run: d, pending: n === "pending" };
}
function vw({ still: e }) {
  return /* @__PURE__ */ g(
    q.svg,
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
        /* @__PURE__ */ c("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ c("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function Jl({ d: e, extra: t }) {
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
        /* @__PURE__ */ c("path", { d: e }),
        t ? /* @__PURE__ */ c("path", { d: t }) : null
      ]
    }
  );
}
function ww({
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
  const u = he(), { status: d, run: f, pending: h } = bw({ action: r, resetAfter: o }), p = u ? yw : xw, m = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ c(vw, { still: u === !0 || d !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ c(Jl, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ c(Jl, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], x = m.find((v) => v.key === d) ?? m[0];
  return /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c(
      xe,
      {
        variant: s,
        disabled: a,
        "aria-label": x.text,
        "aria-busy": h || void 0,
        "aria-disabled": h || void 0,
        className: l,
        onClick: () => {
          h || (At("press"), f());
        },
        children: /* @__PURE__ */ c("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: m.map((v) => /* @__PURE__ */ g(
          q.span,
          {
            initial: !1,
            animate: v.key === d ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 },
            transition: p,
            style: { color: v.color },
            className: "col-start-1 row-start-1 flex items-center justify-center gap-1.5 whitespace-nowrap",
            children: [
              v.icon,
              v.text
            ]
          },
          v.key
        )) })
      }
    ),
    /* @__PURE__ */ c("span", { role: "status", "aria-live": "polite", className: "sr-only", children: d === "success" ? n : d === "error" ? i : "" })
  ] });
}
function kn(e) {
  return Math.round(e * 1e6) / 1e6;
}
function kw({
  value: e,
  onValueChange: t,
  min: n,
  max: i,
  step: r,
  detents: o,
  pull: s
}) {
  const a = be(() => o.map((v) => typeof v == "number" ? { value: v } : v), [o]), l = s ?? (i - n) * 0.045, u = R(t);
  u.current = t;
  const d = be(() => a.findIndex((v) => kn(v.value) === kn(e)), [a, e]), f = R(d);
  f.current = d;
  const h = R(!1), p = de(
    (v) => {
      let w = -1, N = l;
      for (let k = 0; k < a.length; k += 1) {
        const S = Math.abs(v - a[k].value);
        S <= N && (N = S, w = k);
      }
      return w >= 0 ? a[w].value : n + Math.round((v - n) / r) * r;
    },
    [l, a, n, r]
  ), m = de(
    (v) => {
      const w = Number(v.target.value);
      if (!Number.isFinite(w)) return;
      const N = h.current;
      h.current = !1;
      const k = kn(Math.min(i, Math.max(n, N ? w : p(w)))), S = a.findIndex((M) => kn(M.value) === k);
      S >= 0 && S !== f.current && At("tick"), k !== kn(e) && u.current(k);
    },
    [a, i, n, p, e]
  ), x = de((v) => {
    (v.key.startsWith("Arrow") || v.key === "PageUp" || v.key === "PageDown") && (h.current = !0);
  }, []);
  return { onChange: m, onKeyDown: x, activeDetent: d, detents: a, activeLabel: a[d]?.label };
}
function Nw({
  detents: e,
  min: t,
  max: n,
  activeDetent: i,
  className: r
}) {
  const o = n - t;
  return (
    // Inset by half the 12px thumb, because that is the width the thumb's centre actually travels.
    /* @__PURE__ */ c("div", { "aria-hidden": !0, className: I("pointer-events-none absolute inset-x-[6px] bottom-0", r), children: e.map((s, a) => /* @__PURE__ */ c(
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
const Tw = 9, Br = /* @__PURE__ */ new Set();
function yf(e) {
  return `"nurb ${e.replace(/["\\]/g, "")}"`;
}
function bf(e, t) {
  return t?.kind === "installed" ? { fontFamily: `"${e.replace(/["\\]/g, "")}"`, fontWeight: t.weight } : { fontFamily: yf(e) };
}
function Sw({ name: e, font: t, className: n, children: i }) {
  const r = R(null), [o, s] = V(t?.kind !== "installed" || typeof IntersectionObserver > "u");
  return j(() => {
    if (o || !r.current) return;
    const a = new IntersectionObserver((l) => {
      l.some((u) => u.isIntersecting) && s(!0);
    });
    return a.observe(r.current), () => a.disconnect();
  }, [o]), /* @__PURE__ */ c("span", { ref: r, className: n, style: o ? bf(e, t) : void 0, children: i });
}
function Cw(e) {
  if (!(typeof FontFace > "u" || typeof document > "u" || !document.fonts))
    for (const t of e)
      !t.url || Br.has(t.name) || (Br.add(t.name), fetch(t.url).then((n) => {
        if (!n.ok) throw new Error(`${t.url} answered ${n.status}`);
        return n.arrayBuffer();
      }).then((n) => new FontFace(yf(t.name).slice(1, -1), n).load()).then((n) => document.fonts.add(n)).catch(() => Br.delete(t.name)));
}
function Aw({
  id: e,
  options: t,
  fonts: n,
  value: i,
  sample: r,
  onValue: o
}) {
  const [s, a] = V(!1), [l, u] = V(null), [d, f] = V(""), h = R(null), p = R(null), m = be(() => n.filter((C) => t.includes(C.name) || C.kind === "installed"), [n, t]), x = be(() => [...new Set(m.map((C) => C.kind))], [m]), v = m.length >= Tw && x.length > 1, w = d.trim().toLowerCase(), N = m.filter((C) => (!v || !l || C.kind === l) && (!w || C.name.toLowerCase().includes(w))), k = n.find((C) => C.name === i), S = n.length > 0 && !k;
  j(() => Cw(m), [m]), j(() => {
    if (!s) return;
    h.current?.scrollIntoView?.({ block: "nearest" }), p.current?.querySelector('[aria-selected="true"]')?.focus({ preventScroll: !0 });
    const C = (L) => {
      h.current?.contains(L.target) || a(!1);
    };
    return document.addEventListener("pointerdown", C), () => document.removeEventListener("pointerdown", C);
  }, [s]);
  const M = (C) => r.trim() || C, P = (C) => {
    C.error || (o(C.name), a(!1), h.current?.querySelector("button")?.focus());
  }, A = (C) => {
    const L = [...p.current?.querySelectorAll('[role="option"]') ?? []], y = L.indexOf(document.activeElement);
    if (C.key === "ArrowDown" || C.key === "ArrowUp") {
      C.preventDefault();
      const O = C.key === "ArrowDown" ? Math.min(y + 1, L.length - 1) : Math.max(y - 1, 0);
      L[O]?.focus();
    } else C.key === "Escape" && (C.preventDefault(), a(!1), h.current?.querySelector("button")?.focus());
  };
  return /* @__PURE__ */ g("div", { ref: h, className: "flex flex-col gap-1.5", children: [
    /* @__PURE__ */ g(
      "button",
      {
        id: e,
        type: "button",
        "aria-haspopup": "listbox",
        "aria-expanded": s,
        onClick: () => a((C) => !C),
        className: I(
          "flex w-full items-center gap-2 rounded-control border bg-raised px-2 py-1 text-left outline-none transition-colors focus-visible:border-accent",
          s ? "border-accent" : "border-line hover:border-ink-soft"
        ),
        children: [
          /* @__PURE__ */ c("span", { className: "min-w-0 flex-1 truncate text-lg leading-7 text-ink", style: bf(S ? "Standard" : i, k), children: M(i) }),
          /* @__PURE__ */ c("span", { className: "max-w-[60%] shrink-0 truncate text-xs text-muted", children: S ? `Not installed: ${i}` : i }),
          /* @__PURE__ */ c(H, { name: s ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ]
      }
    ),
    s ? /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-control border border-line bg-ground", onKeyDown: A, children: [
      v ? /* @__PURE__ */ c(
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
      v ? /* @__PURE__ */ c("div", { role: "group", "aria-label": "Kind of lettering", className: "flex flex-wrap gap-0.5 border-b border-line-soft p-1.5", children: [null, ...x].map((C) => /* @__PURE__ */ c(
        "button",
        {
          type: "button",
          "aria-pressed": l === C,
          onClick: () => u(C),
          className: I(
            "rounded-control px-2 py-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent",
            l === C ? "bg-ink font-medium text-ground" : "text-ink-soft hover:bg-raised hover:text-ink"
          ),
          children: C ? C[0].toUpperCase() + C.slice(1) : "All"
        },
        C ?? "all"
      )) }) : null,
      /* @__PURE__ */ g("div", { ref: p, role: "listbox", "aria-labelledby": `${e}-label`, className: "flex max-h-72 flex-col overflow-y-auto p-1", children: [
        N.length === 0 ? /* @__PURE__ */ c("p", { className: "px-2 py-3 text-sm text-muted", children: "No font is called that." }) : null,
        N.map((C, L) => {
          const y = C.name === i, O = C.kind === "installed" && N[L - 1]?.kind !== "installed" && L > 0;
          return /* @__PURE__ */ g("div", { role: "presentation", className: "flex flex-col", children: [
            O ? /* @__PURE__ */ c("p", { role: "presentation", className: "border-t border-line-soft px-2 pb-1 pt-2.5 text-xs text-muted", children: "Installed on this computer" }) : null,
            /* @__PURE__ */ g(
              "div",
              {
                role: "option",
                "aria-selected": y,
                "aria-disabled": C.error ? !0 : void 0,
                tabIndex: -1,
                onClick: () => P(C),
                onKeyDown: (W) => {
                  (W.key === "Enter" || W.key === " ") && (W.preventDefault(), P(C));
                },
                className: I(
                  "flex items-center gap-2 rounded-control px-2 py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  C.error ? "cursor-default" : "cursor-pointer",
                  y ? "bg-raised" : !C.error && "hover:bg-raised"
                ),
                children: [
                  /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-1 flex-col", children: [
                    /* @__PURE__ */ c(Sw, { name: C.name, font: C, className: I("truncate text-xl leading-8", C.error ? "text-muted" : "text-ink"), children: M(C.name) }),
                    /* @__PURE__ */ c("span", { className: I("text-xs leading-4", y ? "font-medium text-ink-soft" : "text-muted"), children: C.error ? `${C.name} · can't be used: ${C.error}` : C.name })
                  ] }),
                  /* @__PURE__ */ c("span", { className: "flex w-3.5 shrink-0 justify-center text-accent", children: y ? /* @__PURE__ */ c(H, { name: "check" }) : null })
                ]
              }
            )
          ] }, C.name);
        })
      ] })
    ] }) : null
  ] });
}
const vf = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", Uo = 12;
function Mw(e) {
  const t = e.replace(/\n/g, "/").split("/").map((i) => i.replace(/ /g, "")).filter(Boolean);
  if (t.length === 0 || t.some((i) => i.length !== t[0].length)) return null;
  const n = t.map((i) => [...i]);
  return n.flat().some((i) => !vf.includes(i)) ? null : Zn(n).every((i) => Ew(i).every(([r, o]) => n[o][r] === i.name)) ? n : null;
}
const Pw = (e) => e.map((t) => t.join("")).join("/");
function Zn(e) {
  const t = /* @__PURE__ */ new Map();
  return e.forEach(
    (n, i) => n.forEach((r, o) => {
      const s = t.get(r);
      t.set(r, s ? { c0: Math.min(s.c0, o), r0: Math.min(s.r0, i), c1: Math.max(s.c1, o), r1: Math.max(s.r1, i) } : { c0: o, r0: i, c1: o, r1: i });
    })
  ), [...t].map(([n, i]) => ({ name: n, col: i.c0, row: i.r0, cols: i.c1 - i.c0 + 1, rows: i.r1 - i.r0 + 1 }));
}
function Ew(e) {
  const t = [];
  for (let n = e.row; n < e.row + e.rows; n++) for (let i = e.col; i < e.col + e.cols; i++) t.push([i, n]);
  return t;
}
function wf(e, t) {
  let n = { c0: Math.min(t.c0, t.c1), r0: Math.min(t.r0, t.r1), c1: Math.max(t.c0, t.c1), r1: Math.max(t.r0, t.r1) };
  const i = Zn(e);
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
function Dw(e, t) {
  return Zn(e).filter((n) => n.col >= t.c0 && n.col + n.cols - 1 <= t.c1 && n.row >= t.r0 && n.row + n.rows - 1 <= t.r1);
}
function Lw(e, t) {
  const n = wf(e, t), i = e[n.r0][n.c0];
  return e.map((r, o) => r.map((s, a) => o >= n.r0 && o <= n.r1 && a >= n.c0 && a <= n.c1 ? i : s));
}
function Wo(e, t) {
  const n = new Set(e.flat()), i = [...vf].filter((r) => !n.has(r));
  return i.length >= t ? i.slice(0, t) : null;
}
function Rw(e, t) {
  const n = Zn(e).find((o) => o.name === t);
  if (!n) return e;
  const i = Wo(e, n.cols * n.rows - 1);
  if (!i) return null;
  let r = 0;
  return e.map(
    (o, s) => o.map((a, l) => a === t && !(s === n.row && l === n.col) ? i[r++] : a)
  );
}
function Vw(e, t) {
  const n = e[0].length;
  if (t < 1 || t > Uo) return null;
  if (t <= n) return e.map((o) => o.slice(0, t));
  const i = Wo(e, (t - n) * e.length);
  if (!i) return null;
  let r = 0;
  return e.map((o) => [...o, ...Array.from({ length: t - n }, () => i[r++])]);
}
function Fw(e, t) {
  const n = e.length;
  if (t < 1 || t > Uo) return null;
  if (t <= n) return e.slice(0, t);
  const i = Wo(e, (t - n) * e[0].length);
  if (!i) return null;
  let r = 0;
  return [...e, ...Array.from({ length: t - n }, () => e[0].map(() => i[r++]))];
}
const Iw = 256, $w = 220, at = 4;
function Ow({
  param: e,
  value: t,
  dirty: n,
  reset: i,
  footprint: r,
  sizes: o,
  onValue: s
}) {
  const a = be(() => Mw(t), [t]), [l, u] = V(null), d = R(null), f = R(null);
  if (j(() => u(null), [t]), !a)
    return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
      /* @__PURE__ */ c("span", { className: "mono-caption text-muted", children: e.name.replace(/_/g, " ") }),
      /* @__PURE__ */ c("p", { className: "text-xs leading-4 text-ink-soft", children: "This layout cannot be drawn. Ask in the chat to fix it, or reset it." }),
      i
    ] });
  const h = a[0].length, p = a.length, [m, x] = r && r[0] > 0 && r[1] > 0 ? r : [h, p], v = Math.min(Iw / m, $w / x), w = Math.round(m * v), N = Math.round(x * v), k = (w - at) / h, S = (N - at) / p, M = Zn(a), P = l ? wf(a, l) : null, A = P ? Dw(a, P) : [], C = A.length > 1, L = A.length === 1 && A[0].cols * A[0].rows > 1 ? A[0] : null, y = (F) => A.some((K) => K.name === F), O = (F) => {
    const K = o?.[F];
    return K ? `${Math.round(K[0])} × ${Math.round(K[1])}` : null;
  }, W = A.length === 1 ? O(A[0].name) : null, $ = (F) => {
    if (!F) return;
    u(null);
    const K = Pw(F);
    K !== t && s(K);
  }, J = (F) => {
    const K = f.current.getBoundingClientRect(), ie = Math.min(h - 1, Math.max(0, Math.floor((F.clientX - K.left - at / 2) / k))), me = Math.min(p - 1, Math.max(0, Math.floor((F.clientY - K.top - at / 2) / S)));
    return { col: ie, row: me };
  }, z = (F) => {
    if (F.button !== 0) return;
    const K = J(F), ie = F.shiftKey && l ? { col: l.c0, row: l.r0 } : K;
    d.current = ie, u({ c0: ie.col, r0: ie.row, c1: K.col, r1: K.row }), F.currentTarget.setPointerCapture?.(F.pointerId);
  }, se = (F) => {
    if (!d.current || !F.buttons) return;
    const K = J(F);
    u({ c0: d.current.col, r0: d.current.row, c1: K.col, r1: K.row });
  }, te = () => {
    d.current = null;
  }, G = (F, K, ie) => /* @__PURE__ */ g("div", { className: "flex flex-1 items-center justify-between rounded-control border border-line px-1 py-0.5 text-sm text-ink-soft", children: [
    /* @__PURE__ */ c(
      "button",
      {
        type: "button",
        "aria-label": `Fewer ${F}`,
        disabled: K <= 1,
        onClick: () => $(ie(K - 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "−"
      }
    ),
    /* @__PURE__ */ g("span", { className: "tabular-nums", children: [
      K,
      " ",
      F
    ] }),
    /* @__PURE__ */ c(
      "button",
      {
        type: "button",
        "aria-label": `More ${F}`,
        disabled: K >= Uo,
        onClick: () => $(ie(K + 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "+"
      }
    )
  ] });
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-2 px-4", role: "group", "aria-label": `${e.name.replace(/_/g, " ")}: ${M.length} compartments`, children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ c("span", { title: e.description, className: I("mono-caption min-w-0 truncate", n ? "font-medium text-ink" : "text-muted"), children: e.name.replace(/_/g, " ") }),
        i
      ] }),
      /* @__PURE__ */ g("span", { className: "mono-caption shrink-0 text-faint tabular-nums", children: [
        M.length,
        " ",
        M.length === 1 ? "compartment" : "compartments"
      ] })
    ] }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-1", children: [
      /* @__PURE__ */ c("span", { className: "text-[11px] leading-3 text-faint", children: "Back" }),
      /* @__PURE__ */ c(
        "div",
        {
          ref: f,
          "data-testid": "layout-plan",
          onPointerDown: z,
          onPointerMove: se,
          onPointerUp: te,
          onPointerCancel: te,
          onKeyDown: (F) => {
            F.key === "Escape" && u(null);
          },
          className: "relative touch-none select-none rounded-[6px] border-[1.5px] border-line bg-surface",
          style: { width: w + 3, height: N + 3 },
          children: M.map((F) => {
            const K = F.cols * k - at, ie = F.rows * S - at, me = O(F.name), Xe = me && K >= me.length * 6 + 8 && ie >= 18;
            return /* @__PURE__ */ c(
              "button",
              {
                type: "button",
                "aria-pressed": y(F.name),
                "aria-label": me ? `Compartment ${me} mm` : `Compartment ${F.cols} by ${F.rows} ${F.cols * F.rows === 1 ? "cell" : "cells"}`,
                onKeyDown: (ve) => {
                  if (ve.key !== "Enter" && ve.key !== " ") return;
                  ve.preventDefault();
                  const ye = { c0: F.col, r0: F.row, c1: F.col + F.cols - 1, r1: F.row + F.rows - 1 };
                  u(ve.shiftKey && l ? { c0: Math.min(l.c0, ye.c0), r0: Math.min(l.r0, ye.r0), c1: Math.max(l.c1, ye.c1), r1: Math.max(l.r1, ye.r1) } : ye);
                },
                className: I(
                  "absolute flex items-center justify-center rounded-[3px] text-[11px] leading-3 tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                  y(F.name) ? "border-[1.5px] border-accent bg-accent-wash text-ink" : "bg-raised text-muted hover:bg-line"
                ),
                style: {
                  left: at / 2 + F.col * k + at / 2,
                  top: at / 2 + F.row * S + at / 2,
                  width: K,
                  height: ie
                },
                children: Xe ? me : null
              },
              F.name
            );
          })
        }
      ),
      /* @__PURE__ */ c("span", { className: "text-[11px] leading-3 text-faint", children: "Front" })
    ] }),
    /* @__PURE__ */ g("div", { className: "flex gap-1.5", children: [
      /* @__PURE__ */ c(
        "button",
        {
          type: "button",
          disabled: !C,
          onClick: () => P && $(Lw(a, P)),
          className: I(
            "flex-1 rounded-control py-1.5 text-sm font-medium transition-colors",
            C ? "bg-ink text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: C ? `Join ${A.length}` : "Join"
        }
      ),
      /* @__PURE__ */ c(
        "button",
        {
          type: "button",
          disabled: !L,
          onClick: () => L && $(Rw(a, L.name)),
          className: I(
            "flex-1 rounded-control py-1.5 text-sm transition-colors",
            L ? "bg-ink font-medium text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: "Split"
        }
      )
    ] }),
    /* @__PURE__ */ g("div", { className: "flex gap-1.5", children: [
      G("across", h, (F) => Vw(a, F)),
      G("deep", p, (F) => Fw(a, F))
    ] }),
    W ? /* @__PURE__ */ g("p", { className: "text-xs leading-4 text-muted tabular-nums", children: [
      W,
      " mm inside"
    ] }) : null,
    P ? null : /* @__PURE__ */ c("p", { className: "text-xs leading-4 text-muted", children: "Drag across compartments to pick them. Sizes are inside, in mm." })
  ] });
}
const kf = fe.out, Nf = 2.5, ui = 20, Bw = 10;
function jw({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = V(0), [o, s] = V("idle"), a = R("idle"), l = R(!1), u = R(0), d = R(0), f = R(0), h = R(null), p = R(e);
  p.current = e;
  const m = de((k) => {
    a.current = k, s(k);
  }, []), x = de(() => {
    cancelAnimationFrame(f.current), f.current = 0, l.current = !1, u.current = 0, h.current = null, r(0), m("idle");
  }, [m]), v = de(
    (k) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = k ?? null, l.current = !0, m("holding"), At("press"), f.current)) return;
      d.current = performance.now();
      const S = (M) => {
        const P = Math.max(0, Math.min(64, M - d.current));
        if (d.current = M, u.current += l.current ? P : -P * Nf, u.current >= t) {
          f.current = 0, u.current = t, l.current = !1, h.current = null, r(ui), m("committed"), p.current();
          return;
        }
        if (u.current <= 0 && !l.current) {
          f.current = 0, u.current = 0, h.current = null, r(0), m("idle");
          return;
        }
        const A = Math.min(ui, Math.floor(u.current / t * ui));
        r((C) => C === A ? C : A), f.current = requestAnimationFrame(S);
      };
      f.current = requestAnimationFrame(S);
    },
    [n, t, m]
  ), w = de(() => {
    a.current === "holding" && (l.current = !1, h.current = null, m("releasing"));
  }, [m]);
  return j(() => {
    const k = () => w(), S = () => {
      document.hidden && w();
    };
    return window.addEventListener("blur", k), document.addEventListener("visibilitychange", S), () => {
      window.removeEventListener("blur", k), document.removeEventListener("visibilitychange", S), cancelAnimationFrame(f.current), f.current = 0;
    };
  }, [w]), { bind: {
    onPointerDown: (k) => {
      k.pointerType === "mouse" && k.button !== 0 || (k.currentTarget.setPointerCapture?.(k.pointerId), v({ x: k.clientX, y: k.clientY }));
    },
    onPointerMove: (k) => {
      const S = h.current;
      a.current !== "holding" || !S || Math.hypot(k.clientX - S.x, k.clientY - S.y) > Bw && w();
    },
    onPointerUp: w,
    onPointerCancel: w,
    onPointerLeave: w,
    onKeyDown: (k) => {
      if (k.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (k.preventDefault(), x());
        return;
      }
      k.repeat || (k.key === " " || k.key === "Enter") && (k.preventDefault(), v());
    },
    onKeyUp: (k) => {
      (k.key === " " || k.key === "Enter") && w();
    },
    onBlur: w,
    onClick: (k) => k.preventDefault(),
    onContextMenu: (k) => k.preventDefault()
  }, phase: o, progress: i / ui, reset: x };
}
function zw({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: o = !1,
  className: s
}) {
  const { bind: a, phase: l, reset: u } = jw({ onConfirm: i, holdMs: n, disabled: o }), d = he(), f = Ye(), h = l === "committed", p = Math.round(n / 100) / 10, m = vd(0), x = Hx(m, (v) => `inset(0 ${(1 - v) * 100}% 0 0)`);
  return j(() => {
    if (!h) return;
    const v = setTimeout(u, 1600);
    return () => clearTimeout(v);
  }, [h, u]), j(() => {
    if (d) {
      m.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const N = Pr(m, 1, { duration: Q.tick, ease: "linear" });
      return () => N.stop();
    }
    const v = m.get();
    if (l === "holding") {
      const N = Pr(m, 1, { duration: n * (1 - v) / 1e3, ease: "linear" });
      return () => N.stop();
    }
    const w = Pr(m, 0, { duration: n * v / Nf / 1e3, ease: kf });
    return () => w.stop();
  }, [l, n, d, m]), /* @__PURE__ */ g(
    xe,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": o || h,
      "aria-describedby": f,
      className: `relative isolate select-none overflow-hidden ${s ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ c(ec, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ c(
          q.span,
          {
            "aria-hidden": "true",
            style: { clipPath: x },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ c(ec, { committed: h, label: e, confirmLabel: t })
          }
        ),
        /* @__PURE__ */ g("span", { id: f, className: "sr-only", children: [
          "Press and hold for ",
          p,
          " seconds to confirm. Let go early and nothing happens."
        ] }),
        /* @__PURE__ */ c("span", { role: "status", "aria-live": "polite", className: "sr-only", children: h ? t : "" })
      ]
    }
  );
}
function ec({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: Q.settle, ease: kf };
  return /* @__PURE__ */ g("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
    /* @__PURE__ */ c(
      q.span,
      {
        initial: !1,
        animate: { opacity: e ? 0 : 1 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center whitespace-nowrap",
        children: t
      }
    ),
    /* @__PURE__ */ g(
      q.span,
      {
        initial: !1,
        animate: { opacity: e ? 1 : 0 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center gap-1.5 whitespace-nowrap",
        children: [
          /* @__PURE__ */ c(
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
              children: /* @__PURE__ */ c("path", { d: "M2.5 6.4 4.7 8.6 9.5 3.5" })
            }
          ),
          n
        ]
      }
    )
  ] });
}
const _w = fe.out;
function Uw({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: o
}) {
  const s = R(null), a = R(null);
  return j(() => {
    s.current?.showModal(), a.current?.focus();
  }, []), /* @__PURE__ */ g(
    q.dialog,
    {
      ref: s,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: Q.settle, ease: _w },
      onCancel: (l) => {
        l.preventDefault(), o();
      },
      onClick: (l) => {
        l.target === l.currentTarget && o();
      },
      className: "panel m-auto w-[320px] max-w-[calc(100vw-32px)] p-0 text-ink backdrop:bg-scrim/30 backdrop:transition-colors backdrop:duration-[240ms] starting:backdrop:bg-scrim/0",
      children: [
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4 pt-4 pb-3.5", children: [
          /* @__PURE__ */ c("h2", { id: "confirm-title", className: "font-display text-[16px] leading-5 font-bold tracking-[-0.02em] text-ink", children: e }),
          /* @__PURE__ */ c("p", { className: "text-xs leading-4 text-muted", children: t })
        ] }),
        /* @__PURE__ */ g("div", { className: "flex justify-end gap-1.5 border-t border-line-soft px-4 py-3", children: [
          /* @__PURE__ */ c(xe, { ref: a, variant: "outline", onClick: o, children: "Cancel" }),
          i ? (
            // The label says to hold, because a click does nothing and a person has no other way to know.
            /* @__PURE__ */ c(zw, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
          ) : /* @__PURE__ */ c(xe, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
function Bk({ variants: e, current: t, dirty: n, onPick: i, onDelete: r }) {
  const [o, s] = V(null);
  if (e.length === 0) return null;
  const a = t?.name ?? (n ? "Not saved" : "Defaults"), l = [
    { label: "Defaults", checked: !t && !n, onSelect: () => i(null) },
    ...e.map((u) => ({
      label: u.name,
      checked: t?.name === u.name,
      title: u.dropped.length ? `Saved with ${u.dropped.join(", ")}, which this part no longer has` : void 0,
      onSelect: () => i(u)
    })),
    ...t ? [{ label: `Delete ${t.name}`, tone: "danger", separated: !0, onSelect: () => s(t.name) }] : []
  ];
  return /* @__PURE__ */ g(Y, { children: [
    o ? /* @__PURE__ */ c(
      Uw,
      {
        title: `Delete ${o}?`,
        onCancel: () => s(null),
        onConfirm: () => {
          r(o), s(null);
        },
        children: "Its saved values are gone for good. The part and its other variants stay as they are."
      }
    ) : null,
    /* @__PURE__ */ c(
      nr,
      {
        label: "Pick a variant",
        items: l,
        align: "right",
        className: "-mr-1.5 max-w-[170px]",
        menuClassName: "min-w-[200px]",
        triggerClassName: "flex h-[22px] max-w-full items-center gap-1 rounded-[3px] px-1.5 transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent",
        trigger: (u) => /* @__PURE__ */ g(Y, { children: [
          /* @__PURE__ */ c("span", { className: I("min-w-0 truncate font-sans text-[12px] font-medium normal-case tracking-normal", t ? "text-ink" : "text-ink-soft"), children: a }),
          /* @__PURE__ */ c(H, { name: u ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ] })
      }
    )
  ] });
}
function Ww({ variants: e, onSave: t, onDone: n }) {
  const i = R(null), [r, o] = V(""), [s, a] = V(!1), [l, u] = V(null), d = r.trim(), f = e.some((p) => p.name === d);
  j(() => {
    l && i.current?.scrollIntoView?.({ block: "nearest" });
  }, [l]);
  const h = async (p) => {
    if (p.preventDefault(), !(!d || s)) {
      a(!0), u(null);
      try {
        await t(d), n();
      } catch (m) {
        u(m instanceof Error ? m.message : "That variant did not save."), a(!1);
      }
    }
  };
  return /* @__PURE__ */ g("form", { ref: i, className: "flex flex-col gap-1.5", onSubmit: (p) => {
    h(p);
  }, children: [
    /* @__PURE__ */ c("label", { htmlFor: "variant-name", className: "mono-caption text-accent-ink [letter-spacing:0.12em]", children: "Save these values as" }),
    /* @__PURE__ */ g("div", { className: "flex items-center gap-1.5", children: [
      /* @__PURE__ */ c(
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
      /* @__PURE__ */ c(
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
      /* @__PURE__ */ c("p", { role: "status", className: I("flex-1 text-xs leading-4", l ? "text-fail" : "text-ink-soft"), children: l ?? (f ? `${d} gets these values in place of the ones it has.` : "Pick it at the top of this panel later. The part's defaults stay as they are.") }),
      /* @__PURE__ */ c("button", { type: "button", onClick: n, className: "mono-label shrink-0 text-ink-soft hover:text-ink", children: "Cancel" })
    ] })
  ] });
}
function Hw(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -Sf(e));
  return { lo: mn(Math.floor(n / r) * r, r), hi: mn(Math.ceil(i / r) * r, r), step: r };
}
function Tf(e, t) {
  const n = Hw(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function Sf(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function mn(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const Gw = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function ji(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : Gw.has(e.kind);
}
const jr = 200;
function qw(e, t) {
  const n = {};
  for (const i of e) {
    if (!ji(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function jk(e, t, n, i) {
  const r = e.filter(ji), o = n.filter((s) => r.every((a) => (t[a.name] ?? a.default) === (s.values[a.name] ?? a.default)));
  return o.find((s) => s.name === i) ?? o[0] ?? null;
}
const Kw = /wall|thickness|lip|rim|shell/;
function Yw(e, t, n = 0.4, i = "default") {
  if (e.kind !== "float" || typeof e.default != "number") return [];
  const { lo: r, hi: o, step: s } = Tf(e, !1), a = (d) => Number.isFinite(d) && d >= r && d <= o, l = [{ value: e.default, label: i }];
  for (const d of t ?? [])
    a(d.value_mm) && l.push({ value: d.value_mm, label: "measured" });
  if (Kw.test(e.name.toLowerCase()) && n > 0)
    for (let d = 2; d * n <= o; d += 1) {
      const f = mn(d * n, 1e-3);
      a(f) && l.push({ value: f, label: `${d} lines` });
    }
  const u = /* @__PURE__ */ new Map();
  for (const d of l) {
    const f = mn(d.value, s);
    u.has(f) || u.set(f, d);
  }
  return [...u.values()].sort((d, f) => d.value - f.value);
}
const tc = "More";
function Xw(e) {
  if (!e.some((i) => i.group || i.main)) return { lead: e, folds: [] };
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const i of e)
    i.main || (i.group ? t.set(i.group, [...t.get(i.group) ?? [], i]) : n.push(i));
  return n.length && t.set(tc, [...t.get(tc) ?? [], ...n]), { lead: e.filter((i) => i.main), folds: [...t].map(([i, r]) => ({ name: i, params: r })) };
}
const Ls = fe.out, nc = "mm", ic = 4, Qw = 60, rc = 6;
function sc(e) {
  return e.map((t) => Math.round(t * 10) / 10).join(" × ") + " mm";
}
function Zt(e, t, n) {
  return String(t ? Math.round(e) : mn(e, n));
}
function Zw(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function Be(e) {
  return e.replace(/_/g, " ");
}
function di({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ c("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ c("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function Jw({
  fold: e,
  open: t,
  changed: n,
  onToggle: i,
  children: r
}) {
  const o = he(), s = Ye();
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
          /* @__PURE__ */ c("span", { className: "mono-caption min-w-0 truncate text-ink-soft [letter-spacing:0.12em]", children: e.name }),
          n && !t ? /* @__PURE__ */ c("span", { className: "size-1.5 shrink-0 rounded-full bg-accent", children: /* @__PURE__ */ c("span", { className: "sr-only", children: ", has changes" }) }) : null,
          /* @__PURE__ */ c("span", { className: "flex-1" }),
          /* @__PURE__ */ c("span", { className: "mono-caption text-faint tabular-nums", children: e.params.length }),
          /* @__PURE__ */ c("span", { className: I("text-faint transition-transform", !t && "-rotate-90"), children: /* @__PURE__ */ c(H, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ c(Me, { initial: !1, children: t ? /* @__PURE__ */ c(
      q.div,
      {
        id: s,
        initial: { height: 0, opacity: 0 },
        animate: { height: "auto", opacity: 1 },
        onAnimationComplete: () => {
          const a = document.activeElement;
          a?.matches(".param-slider[aria-describedby]") && document.getElementById(s)?.contains(a) && a.scrollIntoView?.({ block: "nearest" });
        },
        exit: { height: 0, opacity: 0 },
        transition: { duration: o ? 0 : Q.settle, ease: Ls },
        className: "overflow-hidden",
        children: /* @__PURE__ */ c("div", { className: "flex flex-col gap-3 pt-1 pb-3", children: r })
      }
    ) : null })
  ] });
}
function Kt({ param: e, onReset: t }) {
  return /* @__PURE__ */ c(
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
function e2({
  id: e,
  param: t,
  value: n,
  dirty: i,
  measurements: r,
  nozzle: o,
  restLabel: s,
  unit: a,
  invalid: l,
  holeCount: u,
  onSizeHighlight: d,
  onValue: f
}) {
  const h = t.kind === "int", p = Tf(t, h), m = Math.min(p.lo, n), x = Math.max(p.hi, n), v = h ? 1 : Math.min(p.step, 10 ** -Sf(n)), [w, N] = V(() => Zt(n, h, v)), k = R(!1);
  if (!k.current) {
    const B = Zt(n, h, v);
    B !== w && N(B);
  }
  const S = he(), M = be(
    () => Yw(t, r, o, s),
    [t, r, o, s]
  ), P = kw({
    value: n,
    onValueChange: f,
    min: m,
    max: x,
    step: v,
    detents: M,
    pull: (x - m) * 0.045
  }), [A, C] = V(null), [L, y] = V(0);
  j(() => {
    if (!A) return;
    y(A.end === "max" ? 3 : -3);
    const B = setTimeout(() => y(0), S ? 0 : Q.tick * 1e3), ee = setTimeout(() => C(null), 1200);
    return () => {
      clearTimeout(B), clearTimeout(ee);
    };
  }, [A, S]);
  const O = (B) => C({ end: B }), W = (B) => {
    if (h) {
      f(Math.round(Number(B.target.value)));
      return;
    }
    P.onChange(B);
  }, $ = R(!1), J = R(!1), z = (B) => {
    B.button === 0 && ($.current = !0, J.current = !1);
  }, se = (B) => {
    if (!$.current) return;
    const ee = B.currentTarget.getBoundingClientRect(), b = B.clientX > ee.right + rc ? "max" : B.clientX < ee.left - rc ? "min" : null;
    if (!b) {
      J.current = !1;
      return;
    }
    J.current || (b === "max" && n >= x ? (J.current = !0, O("max")) : b === "min" && n <= m && (J.current = !0, O("min")));
  }, te = () => {
    $.current = !1, J.current = !1;
  }, G = (B) => {
    const ee = B.key === "ArrowRight" || B.key === "ArrowUp" || B.key === "PageUp", b = B.key === "ArrowLeft" || B.key === "ArrowDown" || B.key === "PageDown";
    ee && n >= x ? O("max") : b && n <= m && O("min"), P.onKeyDown(B);
  }, F = () => {
    k.current = !1;
    const B = Number(w), ee = h ? Math.round(B) : B;
    if (w.trim() === "" || !Number.isFinite(B) || ee === n) {
      N(Zt(n, h, v));
      return;
    }
    f(ee);
  }, K = (B, ee, b) => {
    const T = h ? Math.round(B + ee * b) : mn(B + ee * b, b);
    return T !== n && f(T), T;
  }, ie = R(null), me = R(0), Xe = (B) => {
    B.button === 0 && (ie.current = { x: B.clientX, from: n, step: v, scrubbing: !1 });
  }, ve = (B) => {
    const ee = ie.current;
    if (!ee) return;
    const b = B.clientX - ee.x;
    if (!ee.scrubbing) {
      if (Math.abs(b) < ic) return;
      ee.scrubbing = !0, B.currentTarget.setPointerCapture?.(B.pointerId);
    }
    const T = n;
    if (K(ee.from, Math.round(b / ic), ee.step) === T) return;
    const _ = Date.now();
    _ - me.current >= Qw && (me.current = _, At("tick"));
  }, ye = (B) => {
    const ee = ie.current;
    ie.current = null, ee?.scrubbing && B.currentTarget.hasPointerCapture?.(B.pointerId) && B.currentTarget.releasePointerCapture(B.pointerId);
  }, ce = u ? `${e}-holes` : void 0;
  return /* @__PURE__ */ g(
    "div",
    {
      className: "flex flex-col gap-1 px-4",
      onFocus: () => d?.("focus", t.name),
      onBlur: (B) => {
        B.currentTarget.contains(B.relatedTarget) || d?.("focus");
      },
      onPointerEnter: (B) => {
        B.pointerType !== "touch" && d?.("hover", t.name);
      },
      onPointerLeave: (B) => {
        B.pointerType !== "touch" && d?.("hover");
      },
      children: [
        ce && /* @__PURE__ */ g("span", { className: "sr-only", id: ce, children: [
          "Sizes ",
          u === 1 ? "one through hole" : `${u} through holes`,
          "."
        ] }),
        /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
          /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
            /* @__PURE__ */ c(
              "label",
              {
                htmlFor: e,
                title: t.description,
                className: I("mono-caption min-w-0 truncate", l ? "text-fail" : i ? "font-medium text-ink" : "text-muted"),
                children: Be(t.name)
              }
            ),
            i ? /* @__PURE__ */ c(Kt, { param: t, onReset: () => f(t.default) }) : null
          ] }),
          /* @__PURE__ */ g("div", { className: "flex shrink-0 items-baseline gap-1.5", children: [
            P.activeLabel ? /* @__PURE__ */ c("span", { className: "mono-caption text-faint", children: P.activeLabel }) : null,
            /* @__PURE__ */ c(
              "input",
              {
                value: w,
                onChange: (B) => {
                  k.current = !0, N(B.target.value);
                },
                onBlur: F,
                onPointerDown: Xe,
                onPointerMove: ve,
                onPointerUp: ye,
                onPointerCancel: ye,
                onKeyDown: (B) => {
                  if (B.key === "Enter" && F(), B.key === "Escape") {
                    const ee = ie.current;
                    ie.current = null, k.current = !1, ee?.scrubbing ? f(ee.from) : N(Zt(n, h, v));
                  }
                  (B.key === "ArrowUp" || B.key === "ArrowDown") && (B.preventDefault(), K(n, (B.key === "ArrowUp" ? 1 : -1) * (B.shiftKey ? 10 : 1), v));
                },
                "aria-describedby": a ? `${e}-unit` : ce,
                "aria-invalid": l,
                inputMode: h ? "numeric" : "decimal",
                "aria-label": `${t.name} value`,
                className: I(
                  "mono-value w-16 cursor-ew-resize rounded-control border-0 bg-transparent p-0 text-right focus:bg-raised focus:outline-1 focus:outline-accent",
                  l ? "text-fail" : i ? "text-accent-ink" : "text-ink"
                )
              }
            ),
            a && /* @__PURE__ */ c("span", { id: `${e}-unit`, className: "mono-caption text-muted", children: a })
          ] })
        ] }),
        /* @__PURE__ */ g(
          q.div,
          {
            className: "relative",
            animate: { x: L },
            transition: { duration: S ? 0 : Q.tick, ease: Ls },
            children: [
              /* @__PURE__ */ c(
                "input",
                {
                  id: e,
                  type: "range",
                  "aria-describedby": ce,
                  min: m,
                  max: x,
                  step: v,
                  value: n,
                  onChange: W,
                  onKeyDown: G,
                  onPointerDown: z,
                  onPointerMove: se,
                  onPointerUp: te,
                  onPointerCancel: te,
                  onLostPointerCapture: te,
                  "aria-label": Be(t.name),
                  "aria-invalid": l,
                  "aria-valuetext": a ? `${n} ${a}` : `${n}`,
                  className: "param-slider w-full",
                  style: { "--pct": x === m ? 0 : (n - m) / (x - m) }
                }
              ),
              /* @__PURE__ */ c(Nw, { detents: P.detents, min: m, max: x, activeDetent: P.activeDetent })
            ]
          }
        ),
        /* @__PURE__ */ c(Me, { children: A ? /* @__PURE__ */ c(
          q.p,
          {
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: { duration: S ? 0 : Q.settle, ease: Ls },
            className: "mono-caption text-accent-ink",
            children: A.end === "max" ? `${Zt(x, h, v)} ${a ?? nc} · widest this will go` : `${Zt(m, h, v)} ${a ?? nc} · thinnest this will go`
          }
        ) : null })
      ]
    }
  );
}
function oc({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  return /* @__PURE__ */ g("div", { className: "flex items-center gap-2 px-4 py-1", children: [
    /* @__PURE__ */ c(
      "label",
      {
        htmlFor: e,
        title: t.description,
        className: I("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
        children: Be(t.name)
      }
    ),
    i ? /* @__PURE__ */ c(Kt, { param: t, onReset: () => r(t.default) }) : null,
    /* @__PURE__ */ c("span", { className: "flex-1" }),
    /* @__PURE__ */ c(
      "button",
      {
        id: e,
        type: "button",
        role: "switch",
        "aria-checked": n,
        "aria-label": Be(t.name),
        onClick: () => r(!n),
        className: I(
          "relative h-4 w-7 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          n ? "bg-accent" : "bg-line"
        ),
        children: /* @__PURE__ */ c(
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
function ac({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = R(n);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ c(
          "label",
          {
            htmlFor: e,
            title: t.description,
            className: I("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Be(t.name)
          }
        ),
        i ? /* @__PURE__ */ c(Kt, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      n.length > jr * 0.8 ? /* @__PURE__ */ g("span", { className: "mono-caption shrink-0 text-faint tabular-nums", children: [
        n.length,
        " / ",
        jr
      ] }) : null
    ] }),
    /* @__PURE__ */ c(
      "input",
      {
        id: e,
        type: "text",
        value: n,
        maxLength: jr,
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
function lc({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r,
  fonts: o,
  sample: s = ""
}) {
  const a = t.options ?? [], l = !!(t.font && o?.length), u = a.length <= 3 && a.every((d) => d.length <= 10);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
      /* @__PURE__ */ c(
        "label",
        {
          htmlFor: e,
          id: `${e}-label`,
          title: t.description,
          className: I("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
          children: Be(t.name)
        }
      ),
      i ? /* @__PURE__ */ c(Kt, { param: t, onReset: () => r(t.default) }) : null
    ] }),
    l ? /* @__PURE__ */ c(Aw, { id: e, options: a, fonts: o ?? [], value: n, sample: s, onValue: r }) : u ? /* @__PURE__ */ c(
      "div",
      {
        id: e,
        role: "radiogroup",
        "aria-labelledby": `${e}-label`,
        className: "grid overflow-hidden rounded-control border border-line",
        style: { gridTemplateColumns: `repeat(${a.length}, minmax(0, 1fr))` },
        children: a.map((d, f) => /* @__PURE__ */ c(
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
    ) : /* @__PURE__ */ c(
      "select",
      {
        id: e,
        value: n,
        onChange: (d) => r(d.target.value),
        className: "w-full rounded-control border border-line bg-raised px-2 py-1.5 text-sm text-ink outline-none focus:border-accent",
        children: a.map((d) => /* @__PURE__ */ c("option", { value: d, children: d }, d))
      }
    )
  ] });
}
const cc = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
];
function uc({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = n.toLowerCase(), s = cc.some((a) => a.hex === o);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ c(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: I("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Be(t.name)
          }
        ),
        i ? /* @__PURE__ */ c(Kt, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      /* @__PURE__ */ c("span", { className: I("mono-value shrink-0 uppercase", i ? "text-accent-ink" : "text-ink"), children: o })
    ] }),
    /* @__PURE__ */ g("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex items-center gap-1.5", children: [
      cc.map((a) => /* @__PURE__ */ c(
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
      /* @__PURE__ */ c(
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
          children: /* @__PURE__ */ c(
            "input",
            {
              id: e,
              type: "color",
              value: o,
              onChange: (a) => r(a.target.value),
              "aria-label": `${Be(t.name)}, any other color`,
              className: "absolute inset-0 cursor-pointer opacity-0"
            }
          )
        }
      )
    ] })
  ] });
}
function dc({
  id: e,
  param: t,
  value: n,
  dirty: i,
  source: r,
  onValue: o
}) {
  const [s, a] = V(!1), [l, u] = V(null), d = r?.kept ?? [], f = R(o);
  f.current = o;
  const h = R(!0);
  j(() => (h.current = !0, () => {
    h.current = !1;
  }), []);
  const p = async (x) => {
    const v = x.target.files?.[0];
    if (x.target.value = "", !(!v || !r)) {
      a(!0), u(null);
      try {
        const w = await r.onAdd(v);
        h.current && f.current(w);
      } catch (w) {
        h.current && u(`${v.name} was not added: ${w instanceof Error ? w.message : String(w)}`);
      } finally {
        h.current && a(!1);
      }
    }
  }, m = "flex size-12 shrink-0 items-center justify-center rounded-control border transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ c(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: I("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Be(t.name)
          }
        ),
        i ? /* @__PURE__ */ c(Kt, { param: t, onReset: () => o(t.default) }) : null
      ] }),
      /* @__PURE__ */ c("span", { className: I("mono-value min-w-0 truncate", i ? "text-accent-ink" : "text-ink"), children: Be(n) })
    ] }),
    /* @__PURE__ */ g("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex flex-wrap items-center gap-2", children: [
      d.map((x) => /* @__PURE__ */ c(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": x.name === n,
          "aria-label": Be(x.name),
          title: Be(x.name),
          onClick: () => {
            u(null), o(x.name);
          },
          className: I(
            m,
            // The outlines are black on white paper in either theme, like a printout.
            "border-line bg-white p-1.5",
            x.name === n && "ring-2 ring-ink ring-offset-2 ring-offset-ground"
          ),
          children: /* @__PURE__ */ c("img", { src: x.picture, alt: "", className: "size-full object-contain", draggable: !1 })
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
            /* @__PURE__ */ c(H, { name: "plus" }),
            /* @__PURE__ */ c(
              "input",
              {
                id: e,
                type: "file",
                accept: ".svg,.png,.jpg,.jpeg,image/svg+xml,image/png,image/jpeg",
                disabled: s,
                onChange: (x) => {
                  p(x);
                },
                "aria-label": `${Be(t.name)}, add a logo or drawing`,
                className: "sr-only"
              }
            )
          ]
        }
      ) : null
    ] }),
    l ? /* @__PURE__ */ c("p", { role: "alert", className: "text-xs leading-4 text-fail", children: l }) : null
  ] });
}
const t2 = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function zk({
  holes: e,
  revealSize: t,
  onSizeHighlight: n,
  params: i,
  measurements: r,
  nozzle: o,
  values: s,
  onChange: a,
  onRelease: l,
  onApply: u,
  building: d,
  stats: f,
  error: h,
  note: p,
  artwork: m,
  onSuggestColors: x,
  onChooseJoint: v,
  variants: w = [],
  onSaveVariant: N,
  fonts: k
}) {
  const S = be(() => i.filter(ji), [i]), M = be(() => i.filter((T) => !ji(T)), [i]), { lead: P, folds: A } = be(() => Xw(S), [S]), C = P.filter((T) => T.kind === "bool"), L = P.filter((T) => T.kind === "int" || T.kind === "float"), y = [
    ...P.filter((T) => T.kind === "layout"),
    ...P.filter((T) => T.kind === "artwork"),
    ...P.filter((T) => T.kind === "str"),
    ...P.filter((T) => T.kind === "choice")
  ], O = P.filter((T) => T.kind === "color"), [W, $] = V({}), J = (T) => W[T] ?? P.length === 0, z = S.find((T) => T.kind === "str" && T.name === "text") ?? S.find((T) => T.kind === "str"), se = z ? String(s[z.name] ?? z.default) : "", te = be(() => qw(i, s), [i, s]), G = Object.keys(te).length, [F, K] = V(!1), ie = F ? null : p, me = R(null), Xe = de((T) => {
    if (T)
      return () => {
        T.contains(document.activeElement) && queueMicrotask(() => {
          document.activeElement === document.body && me.current?.textContent && me.current.focus();
        });
      };
  }, []);
  F && G === 0 && K(!1);
  const ve = Ye(), ye = R(void 0);
  nt(() => {
    if (!t || ye.current === t) return;
    const T = A.find((_) => _.params.some((ne) => ne.name === t.param));
    if (T && !J(T.name)) {
      $((_) => ({ ..._, [T.name]: !0 }));
      return;
    }
    ye.current = t;
    const D = document.getElementById(ve + t.param);
    D?.focus({ preventScroll: !0 }), D?.scrollIntoView?.({ block: "nearest" });
  }, [t, A, W, ve]);
  const ce = (T, D) => {
    a({ ...s, [T]: D });
  }, B = f?.size_mm ? [f.size_mm[0], f.size_mm[1]] : null, ee = (T, D) => {
    const _ = String(s[T.name] ?? T.default);
    return /* @__PURE__ */ c(
      Ow,
      {
        param: T,
        value: _,
        dirty: D,
        footprint: B,
        sizes: f?.compartments?.find((ne) => ne.layout === _)?.cells ?? null,
        reset: D ? /* @__PURE__ */ c(Kt, { param: T, onReset: () => ce(T.name, T.default) }) : null,
        onValue: (ne) => ce(T.name, ne)
      },
      T.name
    );
  }, b = (T) => {
    const D = { id: `${ve}${T.name}`, param: T, dirty: T.name in te }, _ = s[T.name] ?? T.default;
    if (T.kind === "bool") return /* @__PURE__ */ c(oc, { ...D, value: _, onValue: (Z) => ce(T.name, Z) }, T.name);
    if (T.kind === "int" || T.kind === "float") {
      const Z = e?.filter((E) => E.param === T.name).length;
      return /* @__PURE__ */ c(
        e2,
        {
          ...D,
          holeCount: Z,
          onSizeHighlight: Z ? n : void 0,
          value: _,
          measurements: r,
          nozzle: o,
          onValue: (E) => ce(T.name, E)
        },
        T.name
      );
    }
    if (T.kind === "choice")
      return /* @__PURE__ */ c(lc, { ...D, value: String(_), onValue: (Z) => ce(T.name, Z), fonts: k, sample: se }, T.name);
    if (T.kind === "artwork")
      return /* @__PURE__ */ c(dc, { ...D, value: String(_), source: m, onValue: (Z) => ce(T.name, Z) }, T.name);
    if (T.kind === "layout") return ee(T, D.dirty);
    const ne = T.kind === "str" ? ac : uc;
    return /* @__PURE__ */ c(ne, { ...D, value: String(_), onValue: (Z) => ce(T.name, Z) }, T.name);
  };
  return S.length === 0 && !x ? null : /* @__PURE__ */ g("div", { className: "flex min-h-0 flex-1 flex-col", role: "group", "aria-label": "Part parameters", children: [
    h ? /* @__PURE__ */ g("div", { className: "border-b border-line-soft bg-fail-wash px-4 py-2.5", children: [
      /* @__PURE__ */ g("p", { className: "mono-label flex items-center gap-2 text-fail", children: [
        /* @__PURE__ */ c(H, { name: "warning" }),
        "Build failed at these values"
      ] }),
      /* @__PURE__ */ c("p", { className: "mt-1 text-xs leading-4 text-ink-soft", children: h }),
      /* @__PURE__ */ c("p", { className: "mt-0.5 text-xs leading-4 text-muted", children: "Showing the last part that built." })
    ] }) : null,
    /* @__PURE__ */ g(
      "div",
      {
        className: I("flex flex-1 flex-col overflow-y-auto pb-3", x ? "min-h-36" : "min-h-20"),
        onPointerUp: (T) => {
          T.target instanceof HTMLInputElement && T.target.type === "range" && l?.();
        },
        children: [
          M.length > 0 ? /* @__PURE__ */ g(Y, { children: [
            /* @__PURE__ */ c(di, { children: "Set by the plan" }),
            /* @__PURE__ */ c("dl", { className: "flex flex-col", children: M.map((T) => /* @__PURE__ */ g("div", { className: "flex items-center gap-[9px] px-4 py-1.5", title: T.description, children: [
              /* @__PURE__ */ c("span", { className: "text-muted", children: /* @__PURE__ */ c(H, { name: "lock" }) }),
              /* @__PURE__ */ c("dt", { className: "mono-id min-w-0 flex-1 truncate uppercase text-muted [letter-spacing:0.06em]", children: Be(T.name) }),
              /* @__PURE__ */ c("dd", { className: "mono-value text-muted", children: String(s[T.name] ?? T.default) })
            ] }, T.name)) })
          ] }) : null,
          y.length > 0 ? /* @__PURE__ */ g(Y, { children: [
            /* @__PURE__ */ c(di, { children: "Yours to set" }),
            /* @__PURE__ */ c("div", { className: "flex flex-col gap-3 pb-2", children: y.map((T) => {
              const D = {
                id: `${ve}${T.name}`,
                param: T,
                value: String(s[T.name] ?? T.default),
                dirty: T.name in te,
                onValue: (_) => ce(T.name, _)
              };
              return T.kind === "artwork" ? /* @__PURE__ */ c(dc, { ...D, source: m }, T.name) : T.kind === "layout" ? ee(T, D.dirty) : T.kind === "str" ? /* @__PURE__ */ c(ac, { ...D }, T.name) : /* @__PURE__ */ c(lc, { ...D, fonts: k, sample: se }, T.name);
            }) })
          ] }) : null,
          O.length > 0 || x ? /* @__PURE__ */ g(Y, { children: [
            /* @__PURE__ */ c(di, { children: "Colors" }),
            /* @__PURE__ */ g("div", { className: "flex flex-col gap-3 pb-2", children: [
              O.map((T) => /* @__PURE__ */ c(
                uc,
                {
                  id: `${ve}${T.name}`,
                  param: T,
                  value: String(s[T.name] ?? T.default),
                  dirty: T.name in te,
                  onValue: (D) => ce(T.name, D)
                },
                T.name
              )),
              x ? /* @__PURE__ */ c("div", { className: "flex flex-col gap-1 px-4", children: /* @__PURE__ */ g(
                "button",
                {
                  type: "button",
                  title: "Writes the request in the chat for you to send",
                  onClick: () => x(O.length > 0),
                  className: "mono-label flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
                  children: [
                    /* @__PURE__ */ c(H, { name: "chat" }),
                    O.length > 0 ? "Suggest other colors" : "Suggest colors"
                  ]
                }
              ) }) : null
            ] })
          ] }) : null,
          C.length + L.length > 0 ? /* @__PURE__ */ c(di, { children: "Yours to drag" }) : null,
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-3", children: [
            C.map((T) => /* @__PURE__ */ c(
              oc,
              {
                id: `${ve}${T.name}`,
                param: T,
                value: s[T.name] ?? T.default,
                dirty: T.name in te,
                onValue: (D) => ce(T.name, D)
              },
              T.name
            )),
            L.map(b)
          ] }),
          A.length > 0 ? /* @__PURE__ */ c("div", { className: I(P.length > 0 || M.length > 0 ? "mt-4" : "mt-1"), children: A.map((T) => /* @__PURE__ */ c(
            Jw,
            {
              fold: T,
              open: J(T.name),
              changed: T.params.some((D) => D.name in te),
              onToggle: () => $((D) => ({ ...D, [T.name]: !J(T.name) })),
              children: T.params.map(b)
            },
            T.name
          )) }) : null
        ]
      }
    ),
    f?.size_mm ? /* @__PURE__ */ g("div", { className: "chrome flex shrink-0 flex-col gap-0.5 border-t border-line-soft px-4 py-2", children: [
      f.finished_bbox ? /* @__PURE__ */ g("span", { className: "mono-caption text-muted", children: [
        "Finished ",
        sc(f.finished_bbox)
      ] }) : null,
      /* @__PURE__ */ g("span", { className: "mono-caption text-muted", children: [
        f.finished_bbox ? "With fins " : null,
        sc(f.size_mm),
        f.pieces && f.pieces > 1 ? ` · prints in ${f.pieces} pieces` : null,
        f.pieces && f.pieces > 1 && f.joint ? `, ${t2[f.joint]}` : null,
        d ? " · rebuilding" : null
      ] }),
      f.pieces && f.pieces > 1 && f.joint && v && !i.some((T) => T.name === "joint") ? (
        // A part that already offers the joint has its picker above; this is for one that does not.
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            title: "Writes the request in the chat for you to send",
            onClick: v,
            className: "mono-label mt-1 flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ c(H, { name: "chat" }),
              "Choose how the pieces join"
            ]
          }
        )
      ) : null,
      f.meshes?.length ? (
        // A part cut from an attached file is triangles, not a solid: say which
        // files, so the missing chamfers and STEP export have a visible reason.
        /* @__PURE__ */ g("span", { className: "text-xs leading-4 text-ink-soft", "data-testid": "mesh-sources", children: [
          "Made from ",
          Zw(f.meshes)
        ] })
      ) : null
    ] }) : null,
    /* @__PURE__ */ c(
      "p",
      {
        ref: me,
        tabIndex: -1,
        role: "status",
        className: ie ? "mx-4 mb-3 rounded-content bg-raised px-3 py-2 text-xs leading-4 text-ink-soft" : "sr-only",
        children: ie
      }
    ),
    G > 0 && F && N ? /* @__PURE__ */ c("div", { ref: Xe, className: "chrome mx-4 mb-3 rounded-content bg-accent-wash p-2 pl-3", children: /* @__PURE__ */ c(
      Ww,
      {
        variants: w,
        onSave: N,
        onDone: () => K(!1)
      }
    ) }) : G > 0 ? /* @__PURE__ */ g("div", { ref: Xe, className: "chrome mx-4 mb-3 flex flex-col gap-2 rounded-content bg-accent-wash p-2 pl-3", children: [
      /* @__PURE__ */ g("div", { className: "flex h-6 items-center gap-2", children: [
        /* @__PURE__ */ c("span", { className: "size-1.5 shrink-0 rounded-full bg-accent" }),
        /* @__PURE__ */ g("span", { className: "mono-id flex-1 whitespace-nowrap uppercase text-accent-ink tabular-nums [letter-spacing:0.08em]", children: [
          G,
          " ",
          G === 1 ? "change" : "changes"
        ] }),
        /* @__PURE__ */ c(
          "button",
          {
            type: "button",
            onClick: () => a({}),
            className: "mono-label shrink-0 rounded-control px-2 py-1 text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
            children: "Reset"
          }
        )
      ] }),
      /* @__PURE__ */ c("span", { className: "flex [&>*]:w-full", title: "Make these values the part's defaults, so it opens and downloads this way.", children: /* @__PURE__ */ c(
        ww,
        {
          label: "Save as default",
          pendingLabel: "Saving",
          successLabel: "Saved",
          errorLabel: "Try again",
          resetAfter: 1400,
          variant: "ink",
          onAction: () => u(te)
        }
      ) }),
      N ? /* @__PURE__ */ c(
        "button",
        {
          type: "button",
          title: "Keep these values under a name, and switch between them at the top of this panel.",
          onClick: () => K(!0),
          className: "mono-label -mt-1 h-7 rounded-control text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
          children: "Save as a variant"
        }
      ) : null
    ] }) : null
  ] });
}
const Cf = Is(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: o, children: s, ...a }, l) {
  const [u, d] = V(null), f = de(() => {
    const h = t.current?.getBoundingClientRect();
    if (!h) return;
    const p = i === "right" ? h.right - n : h.left;
    d({
      left: Math.max(8, Math.min(p, window.innerWidth - n - 8)),
      bottom: Math.max(8, window.innerHeight - h.top + r)
    });
  }, [t, n, i, r]);
  return nt(f, [f]), j(() => (window.addEventListener("resize", f), window.addEventListener("scroll", f, !0), () => {
    window.removeEventListener("resize", f), window.removeEventListener("scroll", f, !0);
  }), [f]), typeof document > "u" ? null : Cc(
    /* @__PURE__ */ c(
      "div",
      {
        ref: l,
        style: { position: "fixed", left: u?.left ?? 0, bottom: u?.bottom ?? 0, width: n },
        className: o,
        ...a,
        children: s
      }
    ),
    document.body
  );
}), Af = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
];
function n2(e) {
  if (e.state === "queued") return "Estimate · slicing…";
  if (e.state === "failed") return `Estimate · ${e.error ?? "unavailable"}`;
  const t = [
    e.grams ? `${Math.round(e.grams)} g` : null,
    e.seconds ? `${(e.seconds / 3600).toFixed(1)} hr` : null
  ].filter(Boolean);
  return `Estimate · ${t.length ? t.join(" · ") : "unavailable"}`;
}
const Mf = "nurb.exportFormat";
function i2() {
  try {
    const e = localStorage.getItem(Mf);
    if (Af.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function _k({ ref: e, partId: t, export: n, status: i, revision: r, runId: o, openIn: s, onComparePrint: a, onCopies: l }) {
  const [u, d] = V(i2), [f, h] = V(!1), [p, m] = V(null), [x, v] = V(null), w = R(null), N = R(null), k = R(null), S = R(null), M = R(0);
  Wf(e, () => ({
    open: () => {
      h(!0), requestAnimationFrame(() => k.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const P = R({ partId: t, revision: r, runId: o });
  j(() => {
    const y = P.current;
    y.partId === t && Object.is(y.revision, r) && Object.is(y.runId, o) || (P.current = { partId: t, revision: r, runId: o }, M.current += 1, m(null), v(null));
  }, [t, r, o]), j(() => {
    if (!f) return;
    const y = (W) => {
      const $ = W.target;
      w.current?.contains($) || S.current?.contains($) || h(!1);
    }, O = (W) => {
      if (W.key === "Escape") {
        h(!1), N.current?.focus();
        return;
      }
      if (W.key !== "ArrowDown" && W.key !== "ArrowUp") return;
      const $ = Array.from(k.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if ($.length === 0) return;
      W.preventDefault();
      const J = W.key === "ArrowDown" ? 1 : -1, z = $.indexOf(document.activeElement), se = z === -1 ? J === 1 ? 0 : $.length - 1 : (z + J + $.length) % $.length;
      $[se].focus();
    };
    return document.addEventListener("pointerdown", y), document.addEventListener("keydown", O), () => {
      document.removeEventListener("pointerdown", y), document.removeEventListener("keydown", O);
    };
  }, [f]);
  const A = async (y, O) => {
    const W = ++M.current;
    m(y), v(null);
    try {
      await O(), W === M.current && h(!1);
    } catch ($) {
      if (W !== M.current) return;
      v($ instanceof Error ? $.message : "The export did not finish."), h(!0);
    } finally {
      W === M.current && m(null);
    }
  }, C = (y) => A(y, () => n(y)), L = (y) => {
    d(y);
    try {
      localStorage.setItem(Mf, y);
    } catch {
    }
    C(y);
  };
  return /* @__PURE__ */ g("div", { ref: w, className: "relative flex-1", children: [
    /* @__PURE__ */ g("div", { className: "flex h-9 w-full overflow-hidden rounded-control bg-accent text-white", children: [
      /* @__PURE__ */ g(
        "button",
        {
          type: "button",
          disabled: p !== null,
          onClick: () => {
            C(u);
          },
          className: "chrome btn-label inline-flex flex-1 items-center justify-center gap-2 px-3 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white disabled:hover:bg-transparent",
          children: [
            /* @__PURE__ */ c(H, { name: "download" }),
            p ? "Preparing…" : `Download ${u.toUpperCase()}`
          ]
        }
      ),
      /* @__PURE__ */ c(
        "button",
        {
          ref: N,
          type: "button",
          "aria-haspopup": "menu",
          "aria-expanded": f,
          "aria-label": "More download options",
          title: "More download options",
          onClick: () => h((y) => !y),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-white/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white",
          children: /* @__PURE__ */ c(H, { name: "chevron-down" })
        }
      )
    ] }),
    f ? /* @__PURE__ */ g(
      Cf,
      {
        ref: S,
        anchor: N,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 overflow-hidden rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ c("span", { className: "mono-label text-muted", children: "File type" }),
            r != null ? /* @__PURE__ */ c("span", { className: "mono-caption text-muted", children: On(r) }) : null
          ] }),
          x ? /* @__PURE__ */ g("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ c("p", { className: "mono-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ c("p", { className: "mt-0.5", children: x })
          ] }) : null,
          /* @__PURE__ */ g(
            "div",
            {
              ref: k,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                Af.map((y) => {
                  const O = p === y.format, W = u === y.format;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: p !== null,
                      "aria-current": W || void 0,
                      onClick: () => L(y.format),
                      className: I(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        W && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ c("span", { className: "mono-value uppercase text-ink", children: y.format }),
                          W ? /* @__PURE__ */ c(H, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          O ? /* @__PURE__ */ g("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                            /* @__PURE__ */ c("span", { className: "size-1.5 rounded-full bg-accent" }),
                            "preparing"
                          ] }) : y.recommended ? /* @__PURE__ */ c("span", { className: "mono-caption ml-auto text-accent-ink", children: "Recommended" }) : null
                        ] }),
                        /* @__PURE__ */ c("span", { className: "text-xs leading-4 text-ink-soft", children: y.caption })
                      ]
                    },
                    y.format
                  );
                }),
                l ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: p !== null,
                    onClick: () => {
                      h(!1), l();
                    },
                    className: "mt-1 flex w-full flex-col gap-0.5 border-t border-line-soft px-3 pt-2.5 pb-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                    children: [
                      /* @__PURE__ */ c("span", { className: "mono-value uppercase text-ink", children: "Print several copies" }),
                      /* @__PURE__ */ c("span", { className: "text-xs leading-4 text-ink-soft", children: "Fill the print plate, or choose how many." })
                    ]
                  }
                ) : null,
                s ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: p !== null,
                    onClick: () => {
                      A("slicer", s.open);
                    },
                    className: "mt-1 flex w-full flex-col gap-0.5 border-t border-line-soft px-3 pt-2.5 pb-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                    children: [
                      /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ g("span", { className: "mono-value uppercase text-ink", children: [
                          "Open in ",
                          s.name
                        ] }),
                        p === "slicer" ? /* @__PURE__ */ g("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                          /* @__PURE__ */ c("span", { className: "size-1.5 rounded-full bg-accent" }),
                          "preparing"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ c("span", { className: "text-xs leading-4 text-ink-soft", children: "Saves a 3MF and opens it there." })
                    ]
                  }
                ) : null,
                /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: p !== null,
                    onClick: () => {
                      C("gif");
                    },
                    className: "mt-1 flex w-full flex-col gap-0.5 border-t border-line-soft px-3 pt-2.5 pb-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                    children: [
                      /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ c("span", { className: "mono-value uppercase text-ink", children: "Turntable GIF" }),
                        p === "gif" ? /* @__PURE__ */ g("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                          /* @__PURE__ */ c("span", { className: "size-1.5 rounded-full bg-accent" }),
                          "preparing"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ c("span", { className: "text-xs leading-4 text-ink-soft", children: "The part turning on a loop, to post with your print." })
                    ]
                  }
                ),
                a ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: p !== null,
                    className: "mt-1 flex items-center gap-2 border-t border-line-soft px-3 py-2.5 text-left text-[13px] font-medium text-ink hover:bg-raised focus-visible:bg-raised",
                    onClick: () => {
                      h(!1), a();
                    },
                    children: [
                      /* @__PURE__ */ c(H, { name: "ruler" }),
                      "Compare a print"
                    ]
                  }
                ) : null
              ]
            }
          ),
          i ? /* @__PURE__ */ c("div", { className: "chrome border-t border-line-soft bg-raised px-3 py-2", children: /* @__PURE__ */ c("span", { className: "mono-caption text-muted", children: n2(i) }) }) : null
        ]
      }
    ) : null
  ] });
}
function Uk({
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
  const u = R(null);
  return j(() => {
    const d = (h) => {
      const p = h.target;
      u.current?.contains(p) || a.current?.contains(p) || l();
    }, f = (h) => {
      h.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", d), document.addEventListener("keydown", f), () => {
      document.removeEventListener("pointerdown", d), document.removeEventListener("keydown", f);
    };
  }, [l, a]), /* @__PURE__ */ g(
    Cf,
    {
      ref: u,
      anchor: a,
      width: 254,
      align: "right",
      gap: 6,
      role: "menu",
      "aria-label": "Print on",
      className: "z-30 overflow-hidden rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
      children: [
        /* @__PURE__ */ g("div", { className: "flex h-6 items-center justify-between px-3 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: [
          /* @__PURE__ */ c("span", { children: "Print on" }),
          /* @__PURE__ */ c("span", { children: e ? "Whole project" : "This part" })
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
                /* @__PURE__ */ c("span", { className: "flex size-3 shrink-0 items-center justify-center", children: f ? /* @__PURE__ */ c(H, { name: "check" }) : null }),
                /* @__PURE__ */ c("span", { className: "min-w-0 flex-1 truncate", children: d.label }),
                d.name === i ? /* @__PURE__ */ c("span", { className: "shrink-0 rounded-[2px] border border-line px-1 font-mono text-[9px] leading-[14px] tracking-[0.08em] text-muted uppercase", children: "Default" }) : null
              ]
            },
            d.name
          );
        }),
        /* @__PURE__ */ c("div", { className: "border-t border-line-soft", role: "separator" }),
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: o,
            className: "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 text-accent-ink transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
            children: [
              /* @__PURE__ */ c("span", { className: "size-3 shrink-0" }),
              /* @__PURE__ */ c("span", { className: "min-w-0 flex-1 truncate", children: "+ Add a printer" })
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
              /* @__PURE__ */ c("span", { className: "min-w-0 flex-1 truncate", children: "Manage printers in Settings" }),
              /* @__PURE__ */ c("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ c(H, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function or({
  label: e,
  trailing: t,
  inset: n = 18
}) {
  return /* @__PURE__ */ g(
    "div",
    {
      className: `chrome flex h-[30px] shrink-0 items-center justify-between border-b border-line-soft ${n === 16 ? "px-4" : "px-[18px]"}`,
      children: [
        /* @__PURE__ */ c("div", { className: "mono-label shrink-0 text-muted", children: e }),
        t ? /* @__PURE__ */ c("div", { className: "mono-caption min-w-0 text-muted tabular-nums [letter-spacing:0.1em]", children: t }) : null
      ]
    }
  );
}
const Rs = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", Jt = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", fi = "font-mono text-[10px] leading-3 tracking-[0.08em] text-muted uppercase";
function Wk({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: o,
  onClose: s
}) {
  const [a, l] = V("catalog"), [u, d] = V(""), [f, h] = V(null), [p, m] = V(""), [x, v] = V("256"), [w, N] = V("256"), [k, S] = V("256"), [M, P] = V(""), [A, C] = V(""), [L, y] = V(null);
  j(() => {
    const z = (se) => {
      se.key === "Escape" && s();
    };
    return window.addEventListener("keydown", z), () => window.removeEventListener("keydown", z);
  }, [s]);
  const O = be(() => {
    const z = u.trim().toLowerCase(), se = z ? e.filter(
      (F) => F.label.toLowerCase().includes(z) || F.brand.toLowerCase().includes(z) || Rs(F.bed).toLowerCase().includes(z)
    ) : e, te = [], G = /* @__PURE__ */ new Map();
    for (const F of se)
      G.has(F.brand) || (G.set(F.brand, []), te.push(F.brand)), G.get(F.brand).push(F);
    return te.map((F) => ({ brand: F, rows: G.get(F) }));
  }, [e, u]), W = (z) => {
    z && !p.trim() && m(z.trim()), y(null), l("custom");
  }, $ = () => {
    if (!o) return;
    const z = p.trim();
    if (!z) {
      y("Give this printer a name.");
      return;
    }
    const se = [Number(x), Number(w), Number(k)];
    if (se.some((te) => !Number.isFinite(te) || te < 10 || te > 2e3)) {
      y("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    y(null), o({
      label: z,
      bed: [se[0], se[1], se[2]],
      ...M.trim() ? { slicer: M.trim() } : {},
      ...A ? { slicer_app: A } : {}
    });
  }, J = L || i;
  return /* @__PURE__ */ c(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (z) => z.target === z.currentTarget && s(),
      children: /* @__PURE__ */ g(
        "div",
        {
          className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Add a printer",
          children: [
            /* @__PURE__ */ c(
              or,
              {
                label: "Add a printer",
                inset: 16,
                trailing: /* @__PURE__ */ c(tr, { icon: "xmark", label: "Close", onClick: s, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ g("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ g("div", { className: "flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ c("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: a === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimetres. Checks and print plates use it immediately." }),
                o ? /* @__PURE__ */ c(
                  Ss,
                  {
                    label: "Printer source",
                    options: [
                      { value: "catalog", label: "Catalog" },
                      { value: "custom", label: "Custom" }
                    ],
                    value: a,
                    onValueChange: (z) => {
                      y(null), l(z);
                    },
                    className: "shrink-0"
                  }
                ) : null
              ] }),
              a === "catalog" ? /* @__PURE__ */ g("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
                /* @__PURE__ */ c("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ c(H, { name: "search" }) }),
                /* @__PURE__ */ c(
                  "input",
                  {
                    name: "printer-search",
                    "aria-label": "Search printers",
                    placeholder: "SEARCH PRINTERS OR BED SIZE",
                    value: u,
                    onChange: (z) => d(z.target.value),
                    autoFocus: !0,
                    className: "min-w-0 flex-1 bg-transparent font-mono text-[10.5px] tracking-[0.08em] text-ink uppercase placeholder:text-faint focus:outline-none"
                  }
                )
              ] }) : null
            ] }),
            a === "catalog" ? /* @__PURE__ */ g(Y, { children: [
              /* @__PURE__ */ c("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: O.length === 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
                /* @__PURE__ */ c("p", { className: "text-[13px] leading-[18px] text-muted", children: "No printer matches that." }),
                o ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    onClick: () => W(u),
                    className: "chrome mono-label self-start text-accent-ink transition-colors hover:text-accent",
                    children: [
                      "+ Add ",
                      u.trim() ? `"${u.trim()}"` : "a custom printer"
                    ]
                  }
                ) : null
              ] }) : O.map((z) => /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
                /* @__PURE__ */ c("div", { className: "flex h-6 items-center bg-raised px-5 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: z.brand }),
                z.rows.map((se) => {
                  const te = f === se.name;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      disabled: n,
                      "aria-pressed": te,
                      onClick: () => h(se.name),
                      className: I(
                        "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                        te ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                      ),
                      children: [
                        /* @__PURE__ */ c("span", { className: "flex size-3 shrink-0 items-center justify-center", children: te ? /* @__PURE__ */ c(H, { name: "check" }) : null }),
                        /* @__PURE__ */ c("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: se.label }),
                        /* @__PURE__ */ c("span", { className: "shrink-0 font-mono text-[10px] leading-4 tracking-[0.08em] text-muted tabular-nums", children: Rs(se.bed) })
                      ]
                    },
                    se.name
                  );
                })
              ] }, z.brand)) }),
              J ? /* @__PURE__ */ c("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: J }) : null,
              /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                o ? /* @__PURE__ */ g("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
                  "Not listed?",
                  " ",
                  /* @__PURE__ */ c(
                    "button",
                    {
                      type: "button",
                      onClick: () => W(u),
                      className: "chrome text-accent-ink underline underline-offset-2 transition-colors hover:text-accent",
                      children: "Add a custom printer"
                    }
                  )
                ] }) : /* @__PURE__ */ c("p", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: "Not listed? Pick the one with the closest bed size. That is all the checks use." }),
                /* @__PURE__ */ c(xe, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                /* @__PURE__ */ c(
                  xe,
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
                onSubmit: (z) => {
                  z.preventDefault(), $();
                },
                children: [
                  /* @__PURE__ */ g("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ c("span", { className: fi, children: "Printer name" }),
                      /* @__PURE__ */ c(
                        "input",
                        {
                          name: "custom-printer-name",
                          className: Jt,
                          placeholder: "e.g. Custom CoreXY 270",
                          value: p,
                          onChange: (z) => m(z.target.value),
                          autoFocus: !0
                        }
                      )
                    ] }),
                    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ c("span", { className: fi, children: "Build volume (mm)" }),
                      /* @__PURE__ */ g("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ c("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase", children: "Width (X)" }),
                          /* @__PURE__ */ c(
                            "input",
                            {
                              name: "bed-x",
                              inputMode: "decimal",
                              className: `${Jt} font-mono tabular-nums`,
                              value: x,
                              onChange: (z) => v(z.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ c("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase", children: "Depth (Y)" }),
                          /* @__PURE__ */ c(
                            "input",
                            {
                              name: "bed-y",
                              inputMode: "decimal",
                              className: `${Jt} font-mono tabular-nums`,
                              value: w,
                              onChange: (z) => N(z.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ c("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase", children: "Height (Z)" }),
                          /* @__PURE__ */ c(
                            "input",
                            {
                              name: "bed-z",
                              inputMode: "decimal",
                              className: `${Jt} font-mono tabular-nums`,
                              value: k,
                              onChange: (z) => S(z.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    t && t.length > 0 ? /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ c("span", { className: fi, children: "Preferred slicer" }),
                      /* @__PURE__ */ g(
                        "select",
                        {
                          name: "slicer-app",
                          className: Jt,
                          value: A,
                          onChange: (z) => C(z.target.value),
                          children: [
                            /* @__PURE__ */ c("option", { value: "", children: "Automatic" }),
                            t.map((z) => /* @__PURE__ */ c("option", { value: z.name, children: z.label }, z.name))
                          ]
                        }
                      )
                    ] }) : null,
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ c("span", { className: fi, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ c(
                        "input",
                        {
                          name: "slicer-profile",
                          className: Jt,
                          placeholder: "e.g. Voron 2.4 300",
                          value: M,
                          onChange: (z) => P(z.target.value)
                        }
                      ),
                      /* @__PURE__ */ c("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                    ] })
                  ] }),
                  J ? /* @__PURE__ */ c("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: J }) : null,
                  /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ c(xe, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                    /* @__PURE__ */ c(xe, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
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
const It = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", Nn = "font-mono text-[10px] leading-3 tracking-[0.08em] text-muted uppercase";
function Hk({
  printer: e,
  sharedModel: t,
  slicers: n,
  busy: i,
  error: r,
  onSave: o,
  onReset: s,
  onClose: a
}) {
  const l = e.id ? e.name : e.label, [u, d] = V(l), [f, h] = V(e.nozzle), [p, m] = V(String(e.bed[0] ?? 256)), [x, v] = V(String(e.bed[1] ?? 256)), [w, N] = V(String(e.bed[2] ?? 256)), [k, S] = V(e.slicer ?? ""), [M, P] = V(e.slicer_app ?? ""), [A, C] = V(null), [L, y] = V(l);
  j(() => {
    const $ = (J) => {
      J.key === "Escape" && a();
    };
    return window.addEventListener("keydown", $), () => window.removeEventListener("keydown", $);
  }, [a]);
  const O = () => {
    const $ = u.trim();
    if (!$) {
      C("Give this printer a name.");
      return;
    }
    const J = [Number(p), Number(x), Number(w)];
    if (J.some((z) => !Number.isFinite(z) || z < 10 || z > 2e3)) {
      C("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    C(null), y(u), o({
      ...e.id ? { name: $, nozzle: f } : { label: $ },
      bed: [J[0], J[1], J[2]],
      slicer: k.trim(),
      slicer_app: M
    });
  }, W = A || (L === u ? r : null);
  return /* @__PURE__ */ c(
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
            /* @__PURE__ */ c(
              or,
              {
                label: "Edit printer",
                inset: 16,
                trailing: /* @__PURE__ */ c(tr, { icon: "xmark", label: "Close", onClick: a, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ g(
              "form",
              {
                className: "flex min-h-0 flex-col",
                onSubmit: ($) => {
                  $.preventDefault(), O();
                },
                children: [
                  /* @__PURE__ */ g("div", { className: "flex flex-col gap-3.5 overflow-y-auto px-5 py-4", children: [
                    /* @__PURE__ */ g("div", { className: "flex items-end gap-2.5", children: [
                      /* @__PURE__ */ g("label", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
                        /* @__PURE__ */ c("span", { className: Nn, children: "Printer name" }),
                        /* @__PURE__ */ c(
                          "input",
                          {
                            name: "edit-printer-name",
                            className: It,
                            value: u,
                            maxLength: 80,
                            onChange: ($) => {
                              d($.target.value), C(null);
                            },
                            autoFocus: !0
                          }
                        )
                      ] }),
                      e.nozzles && /* @__PURE__ */ g("label", { className: "flex w-28 flex-col gap-1", children: [
                        /* @__PURE__ */ c("span", { className: Nn, children: "Nozzle" }),
                        /* @__PURE__ */ c("select", { name: "edit-nozzle", className: It, value: f, onChange: ($) => h($.target.value), children: e.nozzles.map(($) => /* @__PURE__ */ g("option", { value: $, children: [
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
                        /* @__PURE__ */ c("span", { className: Nn, children: "Build volume (mm)" }),
                        e.default_bed ? /* @__PURE__ */ g("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase tabular-nums", children: [
                          "Default ",
                          Rs(e.default_bed),
                          " mm"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ g("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ c("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase", children: "Width (X)" }),
                          /* @__PURE__ */ c(
                            "input",
                            {
                              name: "edit-bed-x",
                              inputMode: "decimal",
                              className: `${It} font-mono tabular-nums`,
                              value: p,
                              onChange: ($) => m($.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ c("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase", children: "Depth (Y)" }),
                          /* @__PURE__ */ c(
                            "input",
                            {
                              name: "edit-bed-y",
                              inputMode: "decimal",
                              className: `${It} font-mono tabular-nums`,
                              value: x,
                              onChange: ($) => v($.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ c("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase", children: "Height (Z)" }),
                          /* @__PURE__ */ c(
                            "input",
                            {
                              name: "edit-bed-z",
                              inputMode: "decimal",
                              className: `${It} font-mono tabular-nums`,
                              value: w,
                              onChange: ($) => N($.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ c("span", { className: Nn, children: "Preferred slicer" }),
                      /* @__PURE__ */ g(
                        "select",
                        {
                          name: "edit-slicer-app",
                          className: It,
                          value: M,
                          onChange: ($) => P($.target.value),
                          children: [
                            /* @__PURE__ */ c("option", { value: "", children: "Automatic" }),
                            (n ?? []).map(($) => /* @__PURE__ */ c("option", { value: $.name, children: $.label }, $.name))
                          ]
                        }
                      )
                    ] }),
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ c("span", { className: Nn, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ c(
                        "input",
                        {
                          name: "edit-slicer-profile",
                          className: It,
                          placeholder: "e.g. Elegoo Centauri Carbon",
                          value: k,
                          onChange: ($) => S($.target.value)
                        }
                      ),
                      /* @__PURE__ */ c("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight." })
                    ] })
                  ] }),
                  W ? /* @__PURE__ */ c("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: W }) : null,
                  /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center gap-3 border-t border-line-soft px-5 py-4", children: [
                    !e.custom && e.customized && s ? /* @__PURE__ */ c(
                      "button",
                      {
                        type: "button",
                        disabled: i,
                        onClick: s,
                        className: "chrome mono-label text-muted transition-colors hover:text-ink disabled:opacity-50",
                        children: "Reset model settings"
                      }
                    ) : null,
                    /* @__PURE__ */ c("div", { className: "flex-1" }),
                    /* @__PURE__ */ c(xe, { size: "md", className: "px-3.5", onClick: a, children: "Cancel" }),
                    /* @__PURE__ */ c(xe, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: i, children: i ? "Saving" : "Save" })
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
const r2 = "" + new URL("nurb-lockup.svg", import.meta.url).href, s2 = "" + new URL("nurb-mark-16.svg", import.meta.url).href, o2 = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, a2 = "" + new URL("nurb-mark-small.svg", import.meta.url).href, l2 = "" + new URL("favicon.svg", import.meta.url).href, c2 = "" + new URL("auth-plane.svg", import.meta.url).href, u2 = "" + new URL("ghost-bracket.svg", import.meta.url).href, d2 = "" + new URL("404-squiggle.svg", import.meta.url).href, Pf = { lockup: r2, mark: s2, markOutline: o2, markSmall: a2, favicon: l2, authPlane: c2, ghostBracket: u2, squiggle: d2 }, Ef = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), Tn = 240, hi = 148;
function St(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function Df({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((y) => y > 0) ? e : null, r = i ?? [1, 1, 1], o = Math.max(...r), [s, a, l] = r.map((y) => y / o), u = [
    St(0, 0, 0),
    St(s, 0, 0),
    St(s, a, 0),
    St(0, a, 0),
    St(0, 0, l),
    St(s, 0, l),
    St(s, a, l),
    St(0, a, l)
  ], d = u.map((y) => y[0]), f = u.map((y) => y[1]), h = Math.min(...d), p = Math.max(...d), m = Math.min(...f), x = Math.max(...f), v = Math.min((Tn - 60) / (p - h), (hi - 40) / (x - m)), w = Tn / 2 - (h + p) / 2 * v, N = hi / 2 - (m + x) / 2 * v, k = (y) => `${(u[y][0] * v + w).toFixed(1)},${(u[y][1] * v + N).toFixed(1)}`, S = `${k(4)} ${k(5)} ${k(6)} ${k(7)}`, M = `${k(3)} ${k(2)} ${k(6)} ${k(7)}`, P = `${k(1)} ${k(2)} ${k(6)} ${k(5)}`, A = Tn / 2, C = Math.max(...u.map((y) => y[1])) * v + N + 6, L = (p - h) * v / 2 + 8;
  return t || !i ? /* @__PURE__ */ c("svg", { viewBox: `0 0 ${Tn} ${hi}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ g("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ c("polygon", { points: S }),
    /* @__PURE__ */ c("polygon", { points: M }),
    /* @__PURE__ */ c("polygon", { points: P })
  ] }) }) : /* @__PURE__ */ g("svg", { viewBox: `0 0 ${Tn} ${hi}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ c("ellipse", { cx: A, cy: C, rx: L, ry: L * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ g("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ c("polygon", { points: S, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ c("polygon", { points: M, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ c("polygon", { points: P, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const f2 = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', h2 = f2.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function Gk({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-9 w-[130px]" }[e], i = /* @__PURE__ */ c(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: h2 }
    }
  );
  return t ? /* @__PURE__ */ c(
    "button",
    {
      type: "button",
      onClick: t,
      className: "inline-flex rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent",
      children: i
    }
  ) : /* @__PURE__ */ c("div", { className: "inline-flex", children: i });
}
const p2 = fe.out, m2 = { duration: 0 }, g2 = typeof window > "u" ? j : nt;
function x2({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = R(null), [r, o] = V({ status: "loading", instant: !1 }), s = R(t);
  s.current = t;
  const a = R(n);
  return a.current = n, g2(() => {
    const l = i.current, u = (m, x) => o((v) => v.status === m && v.instant === x ? v : { status: m, instant: x });
    if (!l || !e) {
      u("loading", !1);
      return;
    }
    let d = !0;
    const f = l.complete && l.naturalWidth > 0, h = () => {
      d && (u("ready", f), s.current?.());
    }, p = () => {
      d && (u("error", f), a.current?.());
    };
    return l.complete ? (f ? h() : p(), () => {
      d = !1;
    }) : (u("loading", !1), l.addEventListener("load", h), l.addEventListener("error", p), () => {
      d = !1, l.removeEventListener("load", h), l.removeEventListener("error", p);
    });
  }, [e]), { ref: i, status: r.status, instant: r.instant, loaded: r.status === "ready" };
}
function y2({
  src: e,
  alt: t,
  width: n,
  height: i,
  placeholder: r = "var(--color-accent-wash)",
  blur: o = 14,
  sizes: s,
  loading: a = "lazy",
  onReady: l,
  onError: u,
  className: d
}) {
  const f = he() === !0, { ref: h, status: p, instant: m } = x2({ src: e, onReady: l, onError: u }), x = p === "ready", v = f || m, w = v ? m2 : { duration: Q.arrive, ease: p2 };
  return /* @__PURE__ */ g(
    "div",
    {
      "aria-busy": p === "loading",
      "data-status": p,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: I("relative w-full overflow-hidden rounded-[6px]", d),
      children: [
        /* @__PURE__ */ c(
          q.img,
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
              v ? { opacity: x ? 1 : 0, filter: "blur(0px)", scale: 1 } : x ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: `blur(${o}px)`, scale: 1.06 }
            ),
            transition: w
          }
        ),
        p === "error" ? /* @__PURE__ */ c("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ c(H, { name: "image" }) }) : null
      ]
    }
  );
}
const fc = 3e4;
function b2(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = V(() => Date.now());
  return j(() => {
    if (!e || Number.isNaN(n)) return;
    const o = n + fc - Date.now();
    if (o <= 0) return;
    const s = setTimeout(() => r(Date.now()), o);
    return () => clearTimeout(s);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < fc : !1;
}
function qk({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const o = a1(e.bbox), s = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Sd(e.builtAt), l = e.status === "failed", u = e.status === "building", d = e.status === "draft", f = b2(u, e.buildingSince), h = nf(), p = Ec(), m = e.thumbnailUrl && p ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
  return /* @__PURE__ */ g(
    "div",
    {
      onContextMenu: (x) => h.open(x, i ? void 0 : n),
      className: "group relative flex flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]",
      children: [
        h.menu,
        /* @__PURE__ */ c(
          "button",
          {
            type: "button",
            onClick: t,
            "aria-label": `Open ${e.name}`,
            className: "absolute inset-0 z-10 rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          }
        ),
        /* @__PURE__ */ c(
          "div",
          {
            className: `relative h-[148px] overflow-hidden rounded-t-[6px] border-b border-line-soft ${d ? "bg-raised/60" : "bg-ground"}`,
            children: d ? null : e.thumbnailUrl ? (
              // The card owns the box, so the frame fills it instead of its own ratio,
              // and the whole part stays in frame rather than being cropped to it.
              /* @__PURE__ */ c(
                y2,
                {
                  src: m,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ c(Df, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ c("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ c(
          nr,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ c(v2, { name: e.name, onDone: (x) => r?.(x) }) : /* @__PURE__ */ c("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ c("span", { className: "text-warn", children: /* @__PURE__ */ c(H, { name: "warning" }) }) : u ? /* @__PURE__ */ c(
              "span",
              {
                "data-build": f ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${f ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "fix" ? /* @__PURE__ */ c("span", { className: "text-fail", role: "img", "aria-label": "Needs a fix before printing", children: /* @__PURE__ */ c(H, { name: "warning" }) }) : e.status === "built" ? /* @__PURE__ */ c("span", { className: "text-pass", children: /* @__PURE__ */ c(H, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ c("p", { className: "mono-caption truncate text-muted normal-case [letter-spacing:0.08em]", children: [o ? `${o} mm` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ g("div", { className: "mono-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted [letter-spacing:0.08em]", children: [
          d ? /* @__PURE__ */ g("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ c("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ c("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ c("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : s ?? (d ? "" : On(e.revision)) })
        ] })
      ]
    }
  );
}
function v2({ name: e, onDone: t }) {
  const [n, i] = V(e), r = R(!1), o = (s) => {
    r.current || (r.current = !0, t(s && s.trim() && s.trim() !== e ? s.trim() : null));
  };
  return /* @__PURE__ */ c(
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
function Kk({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = nf(), r = Ec(), o = Sd(e.builtAt), s = e.pictures.slice(0, 4);
  return /* @__PURE__ */ g("div", { onContextMenu: (a) => i.open(a, n), className: "group relative", children: [
    i.menu,
    /* @__PURE__ */ c("div", { "aria-hidden": "true", className: "absolute inset-x-4 -top-2 h-6 rounded-t-[6px] border border-line bg-raised" }),
    /* @__PURE__ */ c("div", { "aria-hidden": "true", className: "absolute inset-x-2 -top-1 h-6 rounded-t-[6px] border border-panel-edge bg-ground" }),
    /* @__PURE__ */ g("div", { className: "relative flex flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]", children: [
      /* @__PURE__ */ c(
        "button",
        {
          type: "button",
          onClick: t,
          "aria-label": `Open ${e.name}`,
          className: "absolute inset-0 z-10 rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        }
      ),
      /* @__PURE__ */ c(
        "div",
        {
          className: I(
            "grid h-[148px] gap-px overflow-hidden rounded-t-[6px] border-b border-line-soft bg-line-soft",
            s.length > 1 ? "grid-cols-2" : "grid-cols-1",
            s.length > 2 ? "grid-rows-2" : "grid-rows-1"
          ),
          children: s.length === 0 ? /* @__PURE__ */ c("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ c(H, { name: "folder" }) }) : (
            // Three pictures leave the fourth cell, which stays the card's own ground.
            [...s, ...s.length === 3 ? [null] : []].map((a, l) => /* @__PURE__ */ c("div", { className: "min-h-0 bg-ground", children: a ? a.thumbnailUrl ? /* @__PURE__ */ c(
              "img",
              {
                loading: "lazy",
                decoding: "async",
                src: r ? `${a.thumbnailUrl}&theme=dark` : a.thumbnailUrl,
                alt: "",
                className: "size-full object-contain p-1.5"
              }
            ) : /* @__PURE__ */ c(Df, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ c("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ c(
        nr,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ c("span", { className: "text-muted", children: /* @__PURE__ */ c(H, { name: "folder" }) }),
          /* @__PURE__ */ c("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name })
        ] }),
        /* @__PURE__ */ g("p", { className: "mono-caption truncate text-muted normal-case [letter-spacing:0.08em]", children: [
          e.parts,
          " ",
          e.parts === 1 ? "part" : "parts"
        ] })
      ] }),
      /* @__PURE__ */ g("div", { className: "mono-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted [letter-spacing:0.08em]", children: [
        /* @__PURE__ */ g("span", { className: "flex items-center gap-2", children: [
          e.designing ? /* @__PURE__ */ c("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
          e.designing ? "Being designed" : o ? `Built ${o}` : e.parts ? "Not built yet" : "No parts yet"
        ] }),
        /* @__PURE__ */ c("span", { children: "Project" })
      ] })
    ] })
  ] });
}
function Yk({
  caption: e = "Describe a part and it builds here, live.",
  firstRun: t = !1,
  primary: n,
  secondary: i,
  children: r
}) {
  return /* @__PURE__ */ g("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    r ? null : /* @__PURE__ */ c("span", { "aria-hidden": "true", style: Ef(Pf.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ c("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: "Empty shelf. What’s rattling around your bench?" }),
      /* @__PURE__ */ c("p", { className: "mono-caption text-on-stage-muted [letter-spacing:0.11em]", children: e }),
      t ? /* @__PURE__ */ c("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    n || i ? /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-3", children: [
      n ? /* @__PURE__ */ c(xe, { variant: "accent", size: "lg", icon: n.icon, onClick: n.onClick, children: n.label }) : null,
      i ? /* @__PURE__ */ c(xe, { variant: "outline", size: "md", icon: i.icon, onClick: i.onClick, disabled: i.disabled, children: i.label }) : null
    ] }) : null,
    r
  ] });
}
function Xk({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ g("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ c("span", { "aria-hidden": "true", style: Ef(Pf.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ c("p", { className: "mono-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ c("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
function Qk({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: o }) {
  return /* @__PURE__ */ g(
    "div",
    {
      className: I("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
      style: r == null ? i : { ...i, paddingTop: r },
      ...o ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        /* @__PURE__ */ c("div", { className: "flex min-h-0 flex-1 gap-4", children: t })
      ]
    }
  );
}
function w2({
  children: e,
  className: t,
  onContextMenu: n
}) {
  return /* @__PURE__ */ c(
    "div",
    {
      onContextMenu: n,
      className: I("relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden", t),
      children: e
    }
  );
}
function Zk({ children: e, className: t }) {
  return /* @__PURE__ */ c(w2, { className: I("items-center justify-center", t), children: e });
}
const hc = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, k2 = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function N2(e, t) {
  return k2.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
function Jk({ items: e, saved: t, onManage: n }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ c("ul", { className: "flex flex-col", children: e.map((i) => {
      const r = !!t?.length && !N2(i, t);
      return /* @__PURE__ */ g("li", { className: "flex items-start gap-2 border-t border-line-soft px-4 py-2", children: [
        /* @__PURE__ */ c("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ c(
          "span",
          {
            className: "size-2 rounded-full",
            style: i.kind === "oring" ? { border: `2px solid ${hc.oring}` } : { backgroundColor: hc[i.kind] ?? "#5A5E66" }
          }
        ) }),
        /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-1 flex-col gap-0.5", children: [
          /* @__PURE__ */ c("span", { className: "text-[13px] leading-[18px] text-ink-soft", children: i.name }),
          i.note ? /* @__PURE__ */ c("span", { className: "text-[12px] leading-4 text-muted", children: i.note }) : null,
          r ? /* @__PURE__ */ c("span", { className: "mono-caption text-warn", children: "Not in your hardware" }) : null
        ] }),
        /* @__PURE__ */ g("span", { className: "w-8 shrink-0 text-right font-mono text-[11px] leading-[18px] text-ink", children: [
          "×",
          i.count
        ] })
      ] }, i.name);
    }) }),
    n ? /* @__PURE__ */ c(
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
function e5(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const o = t.get(r.name), s = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, o ? { ...o, count: o.count + r.count } : { ...r, note: s ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function t5({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ g(
    "header",
    {
      className: "panel chrome flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        t,
        i,
        n ? /* @__PURE__ */ g(Y, { children: [
          /* @__PURE__ */ c("div", { className: "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function n5() {
  return /* @__PURE__ */ c("div", { className: "h-full w-px bg-line" });
}
function T2({ children: e, className: t }) {
  return /* @__PURE__ */ c("div", { className: I("flex h-full items-center px-4", t), children: e });
}
function i5({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ c(T2, { className: n, children: /* @__PURE__ */ g("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ c("span", { className: "mono-label text-[9px] leading-[10px] text-faint", children: e }),
    /* @__PURE__ */ c("span", { className: "mono-value text-ink", children: t })
  ] }) });
}
function r5({ children: e, className: t }) {
  return /* @__PURE__ */ c("div", { className: I("flex h-full items-center gap-1 px-3", t), children: e });
}
function s5({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: o }) {
  return /* @__PURE__ */ g("section", { className: "panel flex w-[372px] shrink-0 flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ c("div", { ...o ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ c(
      or,
      {
        label: e.label,
        inset: 16,
        trailing: t || e.trailing ? /* @__PURE__ */ g("span", { className: "flex items-center gap-2", children: [
          e.trailing,
          t
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ c("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ c("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
function S2(e) {
  const t = Math.max(0, Math.round(e / 60));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function zr({ value: e, unit: t }) {
  return /* @__PURE__ */ g("span", { className: "flex items-baseline gap-1", children: [
    /* @__PURE__ */ c("span", { className: "mono-value text-ink", children: e }),
    /* @__PURE__ */ c("span", { className: "mono-caption text-muted", children: t })
  ] });
}
function C2({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ c("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ c("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function o5({
  count: e,
  variantPicker: t,
  pinned: n,
  params: i,
  readouts: r,
  disclosures: o,
  actions: s
}) {
  return /* @__PURE__ */ g("aside", { className: "panel flex w-[288px] shrink-0 flex-col overflow-hidden", children: [
    /* @__PURE__ */ c(or, { label: "Parameters", inset: 16, trailing: t ?? e }),
    /* @__PURE__ */ g("div", { className: "flex min-h-[min(10rem,40%)] flex-1 flex-col overflow-y-auto", children: [
      n && n.length > 0 ? /* @__PURE__ */ g(Y, { children: [
        /* @__PURE__ */ c(C2, { children: "Set by the plan" }),
        /* @__PURE__ */ c("ul", { className: "flex flex-col gap-1.5 px-4 pb-1", children: n.map((a) => /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ c("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ c(H, { name: "lock" }) }),
          /* @__PURE__ */ c("span", { className: "mono-label truncate text-muted", children: Ve(a.name) }),
          /* @__PURE__ */ c("span", { className: "flex-1" }),
          /* @__PURE__ */ c("span", { className: "mono-value text-right text-ink", children: a.value })
        ] }, a.name)) })
      ] }) : null,
      i
    ] }),
    /* @__PURE__ */ g("div", { className: "min-h-0 overflow-y-auto border-t border-line bg-ground", children: [
      r ? /* @__PURE__ */ g("div", { className: "chrome flex items-center justify-between px-4 py-2.5", children: [
        /* @__PURE__ */ c(zr, { value: r.grams == null ? "-" : String(Math.round(r.grams)), unit: "g" }),
        /* @__PURE__ */ c(zr, { value: r.seconds == null ? "-" : S2(r.seconds), unit: "hr" }),
        /* @__PURE__ */ c(zr, { value: r.heightMm == null ? "-" : String(Math.round(r.heightMm)), unit: "mm" })
      ] }) : null,
      /* @__PURE__ */ c("div", { className: "h-px bg-line-soft" }),
      o,
      /* @__PURE__ */ c("div", { className: "flex gap-2 p-4", children: s })
    ] })
  ] });
}
const A2 = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, M2 = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function a5({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: o }) {
  const s = A2[n];
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-8 w-full items-center gap-2 px-4 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          s ? /* @__PURE__ */ c("span", { className: I("shrink-0", M2[n]), children: /* @__PURE__ */ c(H, { name: s }) }) : null,
          /* @__PURE__ */ c("span", { className: "mono-label text-ink", children: e }),
          /* @__PURE__ */ c("span", { className: "flex-1" }),
          t ? /* @__PURE__ */ c("span", { className: "mono-caption text-muted", children: t }) : null,
          /* @__PURE__ */ c("span", { className: I("shrink-0 text-muted transition-transform", i && "rotate-180"), children: /* @__PURE__ */ c(H, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ c("div", { hidden: !i, className: "max-h-48 overflow-y-auto border-t border-line-soft", children: o })
  ] });
}
function l5({ asked: e, kept: t, placed: n, shown: i, onToggle: r }) {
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
        /* @__PURE__ */ c("span", { className: I("mt-0.5 shrink-0", i ? "text-sharp" : "text-muted"), children: /* @__PURE__ */ c(H, { name: "eye" }) }),
        /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ g("span", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ g("span", { className: "mono-label text-ink", children: [
              o,
              " sharp ",
              o === 1 ? "edge" : "edges"
            ] }),
            /* @__PURE__ */ c("span", { className: "flex-1" }),
            /* @__PURE__ */ c("span", { className: "mono-caption text-accent-ink", children: i ? "Hide" : "Show" })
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
const Lf = fe.out, _r = 3;
function pc(e) {
  return typeof e == "boolean" ? e ? "on" : "off" : typeof e == "number" ? String(+e.toFixed(3)) : e;
}
function P2({ from: e, to: t }) {
  const [n, i] = [pc(e), pc(t)];
  return n.length + i.length > 24 ? "Changed" : `${n} → ${i}`;
}
function c5({
  open: e = !0,
  revision: t,
  shownRevision: n,
  error: i,
  changes: r = [],
  onUndo: o,
  onAsk: s
}) {
  const a = he();
  return /* @__PURE__ */ c(Me, { children: e ? /* @__PURE__ */ g(
    q.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: a ? 0 : Q.settle, ease: Lf },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ c("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ c(H, { name: "warning" }) }),
        /* @__PURE__ */ g("div", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ c("span", { className: "mono-label text-fail", children: r.length ? "These values don’t build" : `${On(t)} did not build` }),
          i ? /* @__PURE__ */ c("span", { className: "text-chat text-ink", children: i }) : null,
          n != null && n !== t ? /* @__PURE__ */ g("span", { className: "text-chat text-ink-soft", children: [
            "Showing ",
            On(n).toLowerCase(),
            ", the last one that built."
          ] }) : null,
          r.length ? /* @__PURE__ */ g("dl", { className: "flex flex-col gap-0.5 py-1", children: [
            r.slice(0, _r).map((l) => /* @__PURE__ */ g("div", { className: "mono-id flex justify-between gap-2", children: [
              /* @__PURE__ */ c("dt", { className: "min-w-0 truncate uppercase text-ink-soft [letter-spacing:0.06em]", children: l.name.replace(/_/g, " ") }),
              /* @__PURE__ */ c("dd", { className: "shrink-0 text-ink", children: P2(l) })
            ] }, l.name)),
            r.length > _r ? /* @__PURE__ */ g("div", { className: "mono-id text-ink-soft", children: [
              "and ",
              r.length - _r,
              " more"
            ] }) : null
          ] }) : null,
          r.length && o || s ? /* @__PURE__ */ g("div", { className: "flex flex-wrap gap-1.5 pt-1 pb-0.5", children: [
            r.length && o ? /* @__PURE__ */ c(xe, { variant: "ink", onClick: o, children: "Undo" }) : null,
            s ? /* @__PURE__ */ c(xe, { title: "Writes the request in the chat for you to send", onClick: s, children: "Ask for a fix" }) : null
          ] }) : null
        ] })
      ]
    }
  ) : null });
}
function u5({
  problems: e,
  highlight: t,
  onHighlight: n,
  onAsk: i
}) {
  const r = he(), o = t != null ? e[t]?.message : void 0;
  return /* @__PURE__ */ c(Me, { children: e.length > 0 ? /* @__PURE__ */ g(
    q.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: r ? 0 : Q.settle, ease: Lf },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ c("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ c(H, { name: "warning" }) }),
        /* @__PURE__ */ g("div", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ c("span", { className: "mono-label text-fail", children: "Fix before printing" }),
          /* @__PURE__ */ c("ul", { className: "-mx-1.5 flex flex-col", children: e.map((s, a) => (
            // Two regions can fail in the same words. One line says it, and both keep their marker.
            e.findIndex((l) => l.message === s.message) !== a ? null : /* @__PURE__ */ c("li", { children: /* @__PURE__ */ c(
              "button",
              {
                type: "button",
                "aria-pressed": s.message === o,
                disabled: !n,
                onClick: () => n?.(s.message === o ? null : a),
                className: I(
                  "w-full rounded-sm px-1.5 py-[3px] text-left text-chat text-ink enabled:hover:bg-fail/8 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
                  s.message === o && "bg-fail/8"
                ),
                children: s.message.charAt(0).toUpperCase() + s.message.slice(1)
              }
            ) }, `${s.rule}:${s.message}`)
          )) }),
          i ? /* @__PURE__ */ c("div", { className: "flex pt-1 pb-0.5", children: /* @__PURE__ */ c(xe, { title: "Writes the request in the chat for you to send", onClick: i, children: "Ask for a fix" }) }) : null
        ] })
      ]
    }
  ) : null });
}
function d5({ children: e, low: t = !1 }) {
  return /* @__PURE__ */ g("div", { className: `panel chrome absolute ${t ? "top-17" : "top-4"} left-4 flex h-7 items-center gap-2 rounded-full px-3`, children: [
    /* @__PURE__ */ c("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ c("span", { className: "mono-label text-ink", children: e })
  ] });
}
const E2 = fe.out;
function f5({ open: e, expected: t, label: n = "Rebuilding", low: i = !1 }) {
  return /* @__PURE__ */ c(Me, { children: e ? /* @__PURE__ */ c(D2, { expected: t ?? null, label: n, low: i }, "building") : null });
}
function D2({ expected: e, label: t, low: n }) {
  const i = he(), [r] = V(() => performance.now()), [o, s] = V(0), [a, l] = V(!1);
  return j(() => {
    const u = setInterval(() => s((performance.now() - r) / 1e3), 100), d = requestAnimationFrame(() => l(!0));
    return () => {
      clearInterval(u), cancelAnimationFrame(d);
    };
  }, [r]), /* @__PURE__ */ g(
    q.div,
    {
      role: "status",
      initial: { opacity: 0, y: i ? 0 : -6 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: i ? 0 : -6 },
      transition: { duration: Q.settle, ease: E2 },
      className: `panel chrome pointer-events-none absolute ${n ? "top-17" : "top-4"} left-1/2 z-10 flex h-8 -translate-x-1/2 items-center gap-2.5 overflow-hidden rounded-full pr-3.5 pl-3`,
      children: [
        /* @__PURE__ */ c(
          "span",
          {
            "aria-hidden": !0,
            className: "size-3 shrink-0 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin"
          }
        ),
        /* @__PURE__ */ c("span", { className: "mono-label whitespace-nowrap text-ink", children: t }),
        /* @__PURE__ */ c("span", { className: "mono-label w-9 text-right whitespace-nowrap text-muted tabular-nums", children: Xn(o) }),
        e ? /* @__PURE__ */ c("span", { "aria-hidden": !0, className: "absolute inset-x-0 bottom-0 h-0.5 bg-accent/15", children: /* @__PURE__ */ c(
          "span",
          {
            className: "block h-full origin-left bg-accent ease-out",
            style: {
              transform: `scaleX(${a ? 0.92 : 0})`,
              transitionProperty: "transform",
              transitionDuration: i ? "0ms" : `${Math.max(0.3, e) * 1e3}ms`
            }
          }
        ) }) : null
      ]
    }
  );
}
const L2 = fe.out, R2 = 3e3;
function h5({ who: e, doing: t, finished: n = !1, onStop: i }) {
  const r = he(), o = R(e), [s, a] = V(!1), [l, u] = V(!1);
  j(() => {
    const h = o.current;
    if (o.current = e, u(!1), e || !h || !n) return a(!1);
    a(!0);
    const p = setTimeout(() => a(!1), R2);
    return () => clearTimeout(p);
  }, [e]);
  const d = e ? "working" : s ? "finished" : null, f = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: r ? 0 : Q.settle, ease: L2 }
  };
  return /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c(Me, { children: e ? /* @__PURE__ */ c(
      q.div,
      {
        ...f,
        "aria-hidden": !0,
        "data-testid": "working-frame",
        className: "pointer-events-none absolute inset-2 z-10 rounded-[10px] border-[1.5px] border-accent/60"
      },
      "frame"
    ) : null }),
    /* @__PURE__ */ c("div", { role: "status", className: "pointer-events-none absolute inset-x-4 top-5 z-10 flex justify-center", children: /* @__PURE__ */ c(Me, { mode: "popLayout", initial: !1, children: d ? /* @__PURE__ */ c(
      q.div,
      {
        ...f,
        className: "panel chrome pointer-events-auto flex h-10 max-w-full items-center gap-2.5 rounded-[6px] pr-[5px] pl-3.5 text-[13px] leading-[18px]",
        children: d === "working" ? /* @__PURE__ */ g(Y, { children: [
          /* @__PURE__ */ c(
            "span",
            {
              "aria-hidden": !0,
              className: "size-3 shrink-0 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin"
            }
          ),
          /* @__PURE__ */ g("span", { className: "shrink-0 font-semibold whitespace-nowrap text-ink", children: [
            e,
            " is working"
          ] }),
          t ? /* @__PURE__ */ c("span", { className: "truncate text-muted max-sm:hidden", children: t }) : null,
          i ? /* @__PURE__ */ g(
            "button",
            {
              type: "button",
              disabled: l,
              onClick: () => {
                u(!0), i();
              },
              className: "ml-1 flex h-7 shrink-0 items-center gap-[7px] rounded-[3px] border border-line px-2.5 font-medium text-ink transition-colors hover:border-panel-edge hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:text-muted",
              children: [
                /* @__PURE__ */ c("span", { "aria-hidden": !0, className: "size-2 rounded-[1px] bg-current" }),
                l ? "Stopping" : "Stop"
              ]
            }
          ) : /* @__PURE__ */ c("span", { className: "w-1.5" })
        ] }) : /* @__PURE__ */ g(Y, { children: [
          /* @__PURE__ */ c("svg", { "aria-hidden": !0, width: "14", height: "14", viewBox: "0 0 14 14", fill: "none", className: "text-pass", children: /* @__PURE__ */ c("path", { d: "M2 7.5L5.5 11L12 3.5", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" }) }),
          /* @__PURE__ */ c("span", { className: "pr-2 font-semibold text-ink", children: "Finished" })
        ] })
      },
      d
    ) : null }) })
  ] });
}
const V2 = fe.out;
function p5({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const o = he() === !0, s = o ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ g(
    q.div,
    {
      ...s,
      transition: { duration: o ? 0 : Q.settle, ease: V2 },
      className: I("panel flex w-[260px] flex-col gap-2 p-4", r),
      role: "status",
      children: [
        /* @__PURE__ */ c("span", { className: "mono-caption text-muted", children: "Update" }),
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ g("h2", { className: "font-display text-[15px] leading-5 tracking-[-0.02em] text-ink", children: [
            "nurb ",
            e,
            " is ready"
          ] }),
          /* @__PURE__ */ c("p", { className: "text-[13px] leading-[18px] text-muted", children: t ? "Closing and reopening nurb." : "Downloaded. Restart to finish." })
        ] }),
        /* @__PURE__ */ g("div", { className: "mt-1 flex items-center gap-2", children: [
          t || !n ? null : /* @__PURE__ */ c(xe, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ c(xe, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const mc = fe.out;
function F2(e, t = 900) {
  const [n, i] = V({ direction: null, from: e, changeId: 0, flashing: !1 }), r = R(e), o = R(null);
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
function m5({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: o, flashing: s, changeId: a } = F2(e, i), l = he(), u = t ? t(e) : String(e), [d, f] = V(u);
  j(() => {
    const m = setTimeout(() => f(u), 700);
    return () => clearTimeout(m);
  }, [u]);
  const h = { duration: l ? 0 : Q.settle, ease: mc }, p = { duration: l ? 0 : Q.tick * 2, ease: mc };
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
        o ? /* @__PURE__ */ c(
          q.span,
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
        /* @__PURE__ */ c("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ c(Me, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ c(
          q.span,
          {
            initial: l ? { opacity: 0 } : { opacity: 0, y: o === "down" ? "-0.85em" : "0.85em" },
            animate: { opacity: 1, y: "0em" },
            exit: { opacity: 0, y: o === "down" ? "0.7em" : "-0.7em", transition: p },
            transition: p,
            className: "col-start-1 row-start-1",
            children: u
          },
          a
        ) }) }),
        /* @__PURE__ */ c("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ c(Me, { initial: !1, children: s && o ? /* @__PURE__ */ c(
          q.svg,
          {
            viewBox: "0 0 256 256",
            fill: "currentColor",
            initial: l ? { opacity: 0 } : { opacity: 0, scale: 0.4 },
            animate: { opacity: 1, scale: 1 },
            exit: { opacity: 0, transition: h },
            transition: h,
            className: "col-start-1 row-start-1 block size-[0.68em]",
            children: o === "up" ? /* @__PURE__ */ c("path", { d: "M128 68 L210 180 H46 Z" }) : /* @__PURE__ */ c("path", { d: "M128 188 L46 76 H210 Z" })
          },
          `${a}-${o}`
        ) : null }) }),
        /* @__PURE__ */ c("span", { className: "sr-only", "aria-live": "polite", children: n ? `${n}: ${d}` : d })
      ]
    }
  );
}
const I2 = fe.out, gc = [100, 93, 97, 88, 95, 91];
function $2(e, t) {
  return t > 1 && e === t - 1 ? 62 : gc[(e * 7 + 3) % gc.length];
}
function O2({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = V(!1), o = R(0);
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
function g5({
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
  const { showSkeleton: u } = O2({ loading: e, delay: o, minVisible: s }), d = he(), f = R(null), h = R(null), [p, m] = V(!1), x = r ?? n * i, v = { duration: d ? 0 : Q.settle, ease: I2 };
  return j(() => {
    const w = f.current;
    if (!w || typeof ResizeObserver > "u") return;
    const N = () => m(w.scrollHeight - w.clientHeight > 1);
    N();
    const k = new ResizeObserver(N);
    return k.observe(w), h.current && k.observe(h.current), () => k.disconnect();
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
        /* @__PURE__ */ c(
          q.div,
          {
            ref: h,
            className: "col-start-1 row-start-1 min-w-0",
            initial: !1,
            animate: { opacity: u ? 0 : 1 },
            transition: v,
            style: { pointerEvents: u ? "none" : void 0 },
            children: t
          }
        ),
        /* @__PURE__ */ c(Me, { initial: !1, children: u ? /* @__PURE__ */ c(
          q.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: v,
            children: Array.from({ length: n }, (w, N) => /* @__PURE__ */ c("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ c("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${$2(N, n)}%` } }) }, N))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ c("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const xc = fe.out, yc = 0.35, B2 = 2200;
function x5({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: o = "Complete",
  className: s
}) {
  const a = he(), l = Ye(), [u, d] = V(0), f = e === null;
  j(() => {
    if (!f || a) return;
    const k = performance.now();
    let S = requestAnimationFrame(function M() {
      const P = yc * (1 - Math.exp(-(performance.now() - k) / B2));
      d((A) => Math.max(A, P)), yc - P > 2e-3 && (S = requestAnimationFrame(M));
    });
    return () => cancelAnimationFrame(S);
  }, [f, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), p = Math.max(f ? u : 0, h), m = n ? Math.round(p * n) / n : p, x = Math.round(m * 100), v = !f && m >= 1, w = f ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${x}%` }, N = { duration: a ? 0 : Q.settle, ease: xc };
  return /* @__PURE__ */ g("div", { className: I("w-full", s), children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ c("span", { id: l, className: "mono-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ g("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ c(
          q.span,
          {
            className: "mono-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: f ? 1 : 0 },
            transition: N,
            children: r
          }
        ),
        /* @__PURE__ */ g(
          q.span,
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
    /* @__PURE__ */ c(
      "div",
      {
        role: "progressbar",
        "aria-labelledby": l,
        "aria-valuemin": 0,
        "aria-valuemax": t,
        ...w,
        className: "mt-2 h-[8px] overflow-hidden rounded-[3px] bg-raised",
        children: n ? /* @__PURE__ */ c("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (k, S) => /* @__PURE__ */ c(
          q.span,
          {
            "data-lit": S < Math.round(m * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: S < Math.round(m * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : Q.tick, ease: xc }
          },
          S
        )) }) : /* @__PURE__ */ c(
          q.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: m },
            transition: N
          }
        )
      }
    ),
    /* @__PURE__ */ c("span", { "aria-live": "polite", className: "sr-only", children: v ? o : f ? r : "" })
  ] });
}
const Ur = fe.out, bc = { duration: 0 }, vc = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function j2({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, o] = V(t), s = e ?? r, a = R(n);
  a.current = n;
  const l = R(i);
  l.current = i;
  const u = de((m) => {
    o(m), a.current?.(m);
  }, []), d = de(() => u("folded"), [u]), f = de(() => u("open"), [u]), h = de(() => u(s === "open" ? "folded" : "open"), [u, s]), p = de(() => {
    u("dismissed"), l.current?.();
  }, [u]);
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
function y5({
  title: e,
  description: t,
  children: n,
  action: i,
  tone: r = "neutral",
  dismissible: o = !0,
  state: s,
  defaultState: a = "open",
  onStateChange: l,
  onDismiss: u,
  dismissLabel: d = "Dismiss notice",
  className: f
}) {
  const h = he() === !0, p = Ye(), m = `${p}-body`, x = `${p}-title`, { state: v, open: w, dismissed: N, toggle: k, fold: S, dismiss: M } = j2({
    state: s,
    defaultState: a,
    onStateChange: l,
    onDismiss: u
  }), P = !!(t || n || i), A = { duration: h ? 0 : Q.settle, ease: Ur };
  return /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ c(
      q.div,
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
            className: I("rounded-[12px] border", vc[r].surface, f),
            children: [
              /* @__PURE__ */ g("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ c("span", { "aria-hidden": "true", className: I("flex shrink-0", vc[r].mark), children: /* @__PURE__ */ c(H, { name: r === "neutral" ? "box" : "warning" }) }),
                P ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    onClick: k,
                    onKeyDown: (C) => {
                      C.key !== "Escape" || !w || (C.stopPropagation(), S());
                    },
                    "aria-expanded": w,
                    "aria-controls": m,
                    className: "chrome group flex min-w-0 flex-1 items-center gap-2 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    children: [
                      /* @__PURE__ */ c("span", { id: x, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ c(
                        q.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: w ? 180 : 0 },
                          transition: h ? bc : { duration: Q.tick, ease: Ur },
                          children: /* @__PURE__ */ c(H, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ c("span", { id: x, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                o ? /* @__PURE__ */ c(tr, { icon: "xmark", label: d, onClick: M }) : null
              ] }),
              P ? /* @__PURE__ */ c(
                q.div,
                {
                  id: m,
                  inert: !w,
                  initial: !1,
                  animate: { height: w ? "auto" : 0, opacity: w ? 1 : 0 },
                  transition: h ? bc : { height: A, opacity: { duration: Q.tick, ease: Ur, delay: w ? 0.05 : 0 } },
                  style: { overflow: "hidden" },
                  children: /* @__PURE__ */ g("div", { className: "pr-2.5 pb-2.5 pl-[30px]", children: [
                    t ? /* @__PURE__ */ c("p", { className: "text-[12.5px] leading-relaxed text-muted", children: t }) : null,
                    n,
                    i ? /* @__PURE__ */ c("div", { className: "mt-2", children: i }) : null
                  ] })
                }
              ) : null
            ]
          }
        )
      }
    ),
    /* @__PURE__ */ c("span", { role: "status", "aria-live": "polite", className: "sr-only", children: v === "dismissed" ? "Notice dismissed." : "" })
  ] });
}
const z2 = fe.out, Rf = { duration: 0 }, _2 = { duration: Q.coast, ease: "linear", repeat: 1 / 0 };
function b5({ linger: e = 2e3 } = {}) {
  const [t, n] = V(null), i = R(0), r = R(null), o = de(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), s = de(
    (f) => {
      o(), i.current += 1;
      const h = `activity-${i.current}`;
      return n({ ...f, id: h, tone: "working" }), h;
    },
    [o]
  ), a = de((f) => {
    n((h) => h && { ...h, ...f });
  }, []), l = de(() => {
    o(), n(null);
  }, [o]), u = de(
    (f) => {
      n((h) => h && { ...h, ...f, tone: "done" }), o(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [o, e]
  ), d = de(
    (f) => {
      o(), n((h) => h && { ...h, ...f, tone: "fail" });
    },
    [o]
  );
  return j(() => o, [o]), { activity: t, start: s, update: a, succeed: u, fail: d, dismiss: l };
}
function v5({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = he() === !0, o = U2(e, r ? 0 : Q.settle * 1e3), s = !e && o !== null, [a, l] = V(""), u = R(/* @__PURE__ */ new Set()), d = o?.tone ?? "working";
  return j(() => {
    if (!e) return;
    const f = `${e.id}:${d}`;
    u.current.has(f) || (u.current.add(f), l(
      d === "working" ? `${e.title} started.` : d === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, d]), /* @__PURE__ */ g("div", { role: "region", "aria-label": n, className: I("pointer-events-none flex justify-center", i), children: [
    o ? /* @__PURE__ */ g(
      q.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: s ? r ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 } : { opacity: 1, y: 0, scale: 1 },
        transition: r ? Rf : { duration: Q.settle, ease: z2 },
        style: { transformOrigin: "50% 0%" },
        className: I(
          s ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          d === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ c(W2, { tone: d, reduced: r }),
          /* @__PURE__ */ g("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ c("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: o.title }),
            o.detail ? /* @__PURE__ */ c(
              "span",
              {
                className: I(
                  "block",
                  d === "fail" ? "text-[12px] leading-4 break-words text-ink-soft select-text" : "mono-caption truncate text-muted"
                ),
                children: o.detail
              }
            ) : null
          ] }),
          t && d !== "working" ? /* @__PURE__ */ c(tr, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      o.id
    ) : null,
    /* @__PURE__ */ c("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
function U2(e, t) {
  const [n, i] = V(e);
  return e && e !== n && i(e), j(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
function W2({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ c("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ c(H, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ c("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ c(H, { name: "warning" }) }) : /* @__PURE__ */ c(
    q.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? Rf : _2,
      children: /* @__PURE__ */ c(H, { name: "loader" })
    }
  );
}
const H2 = fe.out, wc = { duration: 0 }, G2 = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function w5({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = G2,
  className: r
}) {
  const o = he() === !0, [s, a] = V(0);
  j(() => {
    if (e === 0) {
      a(0);
      return;
    }
    const d = setTimeout(() => a(e), 700);
    return () => clearTimeout(d);
  }, [e]);
  const l = i(e), u = n === "bottom" ? 10 : -10;
  return /* @__PURE__ */ g(
    "div",
    {
      className: I(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ c(Me, { initial: !1, children: e > 0 ? /* @__PURE__ */ g(
          q.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: o ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: u },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: o ? { opacity: 0, transition: wc } : { opacity: 0, scale: 0.96, y: u * 0.5 },
            transition: o ? wc : { duration: Q.settle, ease: H2 },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ c("span", { "aria-hidden": "true", className: I("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ c(H, { name: "arrow-up" }) }),
              /* @__PURE__ */ c("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ c("span", { role: "status", "aria-live": "polite", className: "sr-only", children: s > 0 ? i(s) : "" })
      ]
    }
  );
}
const Vf = fe.out, nn = { duration: 0 };
function q2({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), o = r.find((a) => a.status === "active"), s = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : o ? `${o.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: s };
}
function K2({ reduced: e }) {
  return /* @__PURE__ */ c("svg", { viewBox: "0 0 256 256", width: "11", height: "11", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ c(
    q.polyline,
    {
      points: "216 72 104 184 48 128",
      stroke: "currentColor",
      strokeWidth: "26",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: e ? 0 : Q.settle, ease: Vf }
    }
  ) });
}
function Y2() {
  return /* @__PURE__ */ c("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ c("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function X2({ reduced: e }) {
  return /* @__PURE__ */ g(
    q.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? nn : { duration: Q.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ c("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ c("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const Q2 = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function k5({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: o, complete: s, sentence: a } = q2({ steps: e, current: t, failed: n }), l = he() === !0, [u, d] = V("");
  j(() => {
    if (!a) return;
    const h = setTimeout(() => d(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const f = { duration: l ? 0 : Q.settle, ease: Vf };
  return /* @__PURE__ */ g("div", { className: I("w-full", r), children: [
    /* @__PURE__ */ c("ol", { "aria-label": i, className: "space-y-0.5", children: o.map((h) => /* @__PURE__ */ g(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ c("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ c(Me, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ c(
            q.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: nn },
              transition: f,
              children: /* @__PURE__ */ c(K2, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ c(
            q.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: nn },
              transition: f,
              children: /* @__PURE__ */ c(Y2, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ c(
            q.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: nn },
              transition: f,
              children: /* @__PURE__ */ c(X2, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ c(
            q.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: nn },
              transition: nn
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ c("span", { className: I("mono-id min-w-0 flex-1 truncate transition-colors", Q2[h.status]), children: h.label }),
          h.meta ? /* @__PURE__ */ c(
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
    /* @__PURE__ */ c("span", { role: "status", className: "sr-only", children: u }),
    /* @__PURE__ */ c("span", { className: "sr-only", "aria-live": s || n ? "polite" : "off", children: s ? "Run complete" : n ? "Run failed" : "" })
  ] });
}
const Z2 = fe.out, Ff = /-?\d*\.?\d+/g, J2 = "12", ek = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function tk(e) {
  const t = e.match(Ff);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function nk(e, t) {
  const n = e.reduce((r, o) => Math.max(r, o.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, o) => {
    const s = i[o], a = e.find((u) => u[o] !== void 0)?.[o] ?? "", l = s ?? a.replace(Ff, J2);
    return { key: o, d: l, visible: !tk(l) };
  });
}
function N5({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: o
}) {
  const s = ek[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = be(() => nk(s, a), [s, a]), d = he() ? { duration: 0 } : { duration: Q.settle, ease: Z2 };
  return /* @__PURE__ */ c(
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
      children: l.map((f) => /* @__PURE__ */ c(
        q.path,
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
const If = fe.out;
function ik({ value: e }) {
  const t = he() === !0;
  return /* @__PURE__ */ c("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ c(Me, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ c(
    q.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : Q.tick, ease: If },
      children: e
    },
    e
  ) }) });
}
function T5({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = V(0), o = R(!1), s = e.length;
  j(() => {
    if (s === 0) {
      o.current = !1, r(0);
      return;
    }
    o.current || (o.current = !0, At("scan"));
  }, [s]);
  const a = Eo(!0), l = e[0];
  if (!l) return null;
  const u = i + s, d = Math.min(i + 1, u), f = (h) => {
    r((p) => p + 1), t(l.id, h);
  };
  return /* @__PURE__ */ g("div", { className: I("flex flex-col gap-2.5 rounded-[6px] bg-raised p-3", n), children: [
    u > 1 ? /* @__PURE__ */ g("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ g("span", { "aria-hidden": "true", className: "mono-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ c(ik, { value: d }),
        "of ",
        u
      ] }),
      /* @__PURE__ */ g("span", { className: "sr-only", children: [
        "Question ",
        d,
        " of ",
        u
      ] })
    ] }) : null,
    /* @__PURE__ */ c(q.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ c("div", { ref: a.ref, children: /* @__PURE__ */ c(Me, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ g(
      q.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: Q.settle, ease: If },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ c("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ c("p", { className: "mono-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ c("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((h) => /* @__PURE__ */ c(xe, { variant: h.variant ?? "outline", onClick: () => f(h.id), children: h.label }, h.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const rk = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function sk(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const o = e[r];
    o === "(" || o === "[" || o === "{" ? n++ : o === ")" || o === "]" || o === "}" ? n-- : o === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function kc(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(rk);
  if (!n) return t;
  for (const i of sk(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const o = i.slice(0, r).split(":")[0].trim(), s = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(o) || !s || t.set(o, s);
  }
  return t;
}
function ok(e, t) {
  const n = kc(e), i = kc(t), r = [];
  for (const [o, s] of i) {
    const a = n.get(o);
    a === void 0 ? r.push(`added ${o}`) : a !== s && r.push(`${o} ${a} to ${s}`);
  }
  for (const o of n.keys())
    i.has(o) || r.push(`removed ${o}`);
  return r;
}
function ak(e, t) {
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
function lk(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const Nc = 12;
function S5({ input: e, className: t }) {
  const [n, i] = V(null), [r, o] = V(!1), s = Eo(n !== null), a = lk(e), l = a?.before !== void 0 ? ok(a.before, a.after) : [];
  if (!a) return null;
  const u = l.length > 0 ? l : [`edited ${a.name}`], d = ak(a.before ?? "", a.after), f = r ? d : d.slice(0, Nc);
  return /* @__PURE__ */ g("div", { className: I("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ c("div", { className: "flex flex-wrap gap-1", children: u.map((h) => /* @__PURE__ */ c(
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
    /* @__PURE__ */ c(q.div, { style: s.style, animate: s.animate, transition: s.transition, onAnimationComplete: s.onAnimationComplete, children: /* @__PURE__ */ c("div", { ref: s.ref, children: n !== null && d.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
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
      !r && d.length > Nc ? /* @__PURE__ */ c(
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
const $f = fe.out;
function C5({ active: e, label: t = "Drop the photo here" }) {
  const n = he() === !0;
  return /* @__PURE__ */ c(Me, { initial: !1, children: e ? /* @__PURE__ */ c(
    q.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : Q.tick, ease: $f },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ c("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function A5({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, o] = V(0), s = he() === !0;
  return j(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => o((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ c("span", { "aria-hidden": "true", className: I("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ c(Me, { initial: !1, children: /* @__PURE__ */ c(
    q.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: s ? 0 : Q.settle, ease: $f },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function M5(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  Gb as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  Wk as AddPrinterDialog,
  T5 as ApprovalCard,
  Ek as AssistantMarkdown,
  y2 as BlurUpImage,
  Pk as BuildCard,
  c5 as BuildFailedBanner,
  xe as Button,
  s5 as ChatPanel,
  y5 as CollapsibleBanner,
  Uw as ConfirmDialog,
  A5 as CyclingPlaceholder,
  Vk as DesignsCard,
  Nw as DetentMarks,
  C5 as DropHint,
  S5 as EditChips,
  Hk as EditPrinterDialog,
  Xk as EmptyProject,
  Yk as EmptyShelf,
  _k as ExportMenu,
  Cf as Floating,
  t5 as FloatingHeader,
  Jk as HardwareList,
  T2 as HeaderCell,
  n5 as HeaderDivider,
  r5 as HeaderIcons,
  i5 as HeaderStack,
  zw as HoldToConfirm,
  H as Icon,
  tr as IconButton,
  N5 as IconMorph,
  Df as IsoBox,
  v5 as LiveActivity,
  ww as LoadingButton,
  Gk as Lockup,
  Lk as MeasurementCard,
  nr as Menu,
  w5 as NewItemsPill,
  or as PanelStrip,
  o5 as ParamRail,
  e2 as ParamSlider,
  zk as ParamsPanel,
  qk as PartCard,
  Uk as PrinterMenu,
  u5 as ProblemsBanner,
  x5 as ProgressBar,
  Kk as ProjectCard,
  a5 as RailDisclosure,
  Ss as SegmentedControl,
  l5 as SharpEdges,
  Ik as SizeCard,
  g5 as SkeletonSwap,
  Dk as SpecCard,
  Qk as Stage,
  f5 as StageBuilding,
  w2 as StageColumn,
  Zk as StageEmpty,
  d5 as StageNotice,
  h5 as StageWorking,
  k5 as TaskSteps,
  Md as ToolStepCard,
  m1 as ToolStepGroup,
  p5 as UpdateCard,
  m5 as ValueFlash,
  Bk as VariantPicker,
  Ok as ViewerIsland,
  ji as adjustable,
  Fk as askedSizes,
  Rs as bedLine,
  Pf as brand,
  ak as changedLines,
  Qb as changedSize,
  Td as clock,
  At as cue,
  jk as currentVariant,
  Sf as decimals,
  ok as diffDefaults,
  Xb as dimensionSource,
  qw as dirtyValues,
  Q as duration,
  fe as ease,
  Xn as elapsedLabel,
  a1 as formatBbox,
  Mk as initials,
  Us as isDark,
  kc as keywordDefaults,
  $k as motionUnit,
  M5 as photoDescription,
  Tf as rangeFor,
  vk as readSoundPrefs,
  Ch as readThemeChoice,
  Sd as relativeTime,
  On as rev,
  wk as setSoundEnabled,
  kk as setSoundVolume,
  Nk as setThemeChoice,
  Rk as settledDesigns,
  Hw as sliderRange,
  lk as sourceEdit,
  Ak as stackLabel,
  Tk as startTheme,
  mn as tidy,
  e5 as totalHardware,
  bw as useAsyncAction,
  Eo as useAutoHeight,
  x2 as useBlurUpImage,
  j2 as useCollapsibleBanner,
  nf as useContextMenu,
  Sk as useCopyToClipboard,
  jw as useHoldToConfirm,
  Ec as useIsDark,
  b5 as useLiveActivity,
  O2 as useSkeletonSwap,
  kw as useSliderDetents,
  q2 as useTaskSteps,
  F2 as useValueFlash,
  Ve as words
};
